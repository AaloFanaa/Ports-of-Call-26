'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useWeltZustand } from '@/app/hooks/useWeltZustand';
import LotsenModal from './LotsenModal';
import HafenMinispiel from './HafenMinispiel';
import { schadenMelden, talerAbziehen, schiffBewegen, pruefeSchmuggelAngebot, pruefeZollKontrolle } from '@/app/lib/actions';
import SchmuggelDialog from '../schmuggel/SchmuggelDialog';
import type { SchmuggelAngebotEvent } from '@/app/types/schmuggel';
import ZollDialog from '../zoll/ZollDialog';
import type { ZollEvent } from '@/app/types/zoll';
import { ZollStatus } from '@/app/types/zoll';

enum Schiffsstatus {
    AUF_SEE = 'AUF_SEE',
    IM_HAFEN = 'IM_HAFEN',
    BETANKEN = 'BETANKEN',
    REPARATUR = 'REPARATUR',
    BLOCKIERT = 'BLOCKIERT',
    ZERSTOERT = 'ZERSTOERT',
}

interface MinispielAuftrag {
    schiffNummer: number;
    schiffName: string;
    hafenId: number;
    hafenName: string;
    modus: 'einfahren' | 'ausfahren';
    initialerZustand: number;
    zielHafenId?: number;
}

const LOTSEN_KOSTEN = 12500;

export default function MinispielManager() {
    const weltZustand = useWeltZustand(true);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [reedereiNummer, setReedereiNummer] = useState<number | null>(null);
    const [spielerTaler, setSpielerTaler] = useState(0);

    const previousStatusRef = useRef<Record<number, string>>({});
    const minispielQueueRef = useRef<MinispielAuftrag[]>([]);
    const [aktivesMinispiel, setAktivesMinispiel] = useState<MinispielAuftrag | null>(null);
    const [zeigeLotsModal, setZeigeLotsModal] = useState(false);
    const [zeigeMinispiel, setZeigeMinispiel] = useState(false);
    const aktuellePendingBewegung = useRef<{ schiffNummer: number; zielHafenId: number } | null>(null);
    const minispielAbgeschlossenRef = useRef(false); // Guard gegen doppelten Aufruf
    const [schmuggelEvent, setSchmuggelEvent] = useState<SchmuggelAngebotEvent | null>(null);
    const [zollEvent, setZollEvent] = useState<ZollEvent | null>(null);

    useEffect(() => {
        const saved = sessionStorage.getItem('spieler-session');
        if (saved) {
            const data = JSON.parse(saved);
            setSessionId(data.sessionId);
            setReedereiNummer(data.reedereiNummer);
        }
    }, []);

    useEffect(() => {
        if (weltZustand?.reedereien && weltZustand.reedereien.length > 0) {
            setSpielerTaler(weltZustand.reedereien[0].taler || 0);
        }
    }, [weltZustand]);

    const naechstesMinispielStarten = useCallback(() => {
        if (minispielQueueRef.current.length > 0 && !aktivesMinispiel) {
            const naechstes = minispielQueueRef.current.shift()!;
            setAktivesMinispiel(naechstes);
            setZeigeLotsModal(true);
        }
    }, [aktivesMinispiel]);

    const starteMinispiel = useCallback(
        (modus: 'einfahren' | 'ausfahren', schiff: any, hafen: any, zielHafenId?: number) => {
            const auftrag: MinispielAuftrag = {
                schiffNummer: schiff.nummer,
                schiffName: schiff.schiffName || 'Unbekannt',
                hafenId: hafen.nummer,
                hafenName: hafen.hafenName,
                modus,
                initialerZustand: schiff.zustand || 100,
                zielHafenId,
            };

            minispielQueueRef.current.push(auftrag);
            naechstesMinispielStarten();
        },
        [naechstesMinispielStarten]
    );

    // Trigger für Einfahren
    useEffect(() => {
        if (!weltZustand || !weltZustand.reedereien) return;

        const meineSchiffe = weltZustand.reedereien.find((r) => r.nummer === reedereiNummer)?.schiffe || [];

        meineSchiffe.forEach((schiff) => {
            const prevStatus = previousStatusRef.current[schiff.nummer!];

            if (prevStatus === Schiffsstatus.AUF_SEE && schiff.schiffsstatus === Schiffsstatus.IM_HAFEN) {
                const hafen = weltZustand.haefen?.find((h) => h.nummer === schiff.hafen);
                if (hafen) {
                    starteMinispiel('einfahren', schiff, hafen);
                }
            }

            previousStatusRef.current[schiff.nummer!] = schiff.schiffsstatus!;
        });
    }, [weltZustand, reedereiNummer, starteMinispiel]);

    const handleLotseBeauftragen = async () => {
        if (!sessionId || !reedereiNummer || !aktivesMinispiel) return;

        try {
            await talerAbziehen(sessionId, reedereiNummer, LOTSEN_KOSTEN);

            // Bei EINFAHREN mit Lotse: Zoll-Prüfung nach Lotsen-Beauftragung
            if (aktivesMinispiel.modus === 'einfahren') {
                console.log('Prüfe Zoll-Kontrolle nach Lotsen-Einfahrt:', {
                    schiffNummer: aktivesMinispiel.schiffNummer,
                    hafenId: aktivesMinispiel.hafenId,
                });

                try {
                    const result = await pruefeZollKontrolle(
                        sessionId,
                        reedereiNummer,
                        aktivesMinispiel.schiffNummer,
                        aktivesMinispiel.hafenId
                    );

                    console.log('Zoll-Prüfung Ergebnis (Lotse):', result);

                    if (result.status !== ZollStatus.DURCHGEWUNKEN) {
                        console.log('Zoll: ERWISCHT! (Lotse) Dialog wird gezeigt');
                        setZeigeLotsModal(false);
                        setZollEvent({
                            schiffNummer: aktivesMinispiel.schiffNummer,
                            hafenId: aktivesMinispiel.hafenId,
                            kontrolle: {
                                kontrolleId: result.kontrolleId,
                                status: result.status as ZollStatus,
                                erwischteAuftraege: result.erwischteAuftraege || [],
                                gesamtStrafe: result.gesamtStrafe,
                                bestechungsBetrag: result.bestechungsBetrag,
                            },
                        });
                        return; // Exit early
                    } else {
                        console.log('Zoll: DURCHGEWUNKEN (Lotse), kein Dialog');
                    }
                } catch (error) {
                    console.error('Fehler bei Zoll-Prüfung (Lotse):', error);
                }
            }

            if (aktivesMinispiel.modus === 'ausfahren' && aktivesMinispiel.zielHafenId) {
                // AUCH bei Lotsen: Prüfe auf Schmuggel-Angebot BEVOR Schiff lossegelt
                console.log('Prüfe Schmuggel-Angebot vor Abfahrt (Lotse):', {
                    schiffNummer: aktivesMinispiel.schiffNummer,
                    vonHafenId: aktivesMinispiel.hafenId,
                });

                try {
                    const result = await pruefeSchmuggelAngebot(
                        sessionId,
                        reedereiNummer,
                        aktivesMinispiel.schiffNummer,
                        aktivesMinispiel.hafenId
                    );

                    console.log('pruefeSchmuggelAngebot Response (Lotse):', result);
                    const { angebote, maxReached } = result;

                    if (maxReached) {
                        // MAX_REACHED → Dialog mit Info öffnen
                        console.log('MAX_REACHED: Spieler hat bereits 3 Aufträge');
                        setZeigeLotsModal(false);
                        setSchmuggelEvent({
                            schiffNummer: aktivesMinispiel.schiffNummer,
                            vonHafenId: aktivesMinispiel.hafenId,
                            angebote: [],
                            maxReached: true,
                        });
                        return; // Exit early
                    } else if (angebote && angebote.length > 0) {
                        // Schmuggel-Angebot gefunden → Dialog öffnen
                        console.log('Schmuggel-Angebote erhalten (Lotse):', angebote.length);
                        setZeigeLotsModal(false); // Lotsen-Modal schließen
                        setSchmuggelEvent({
                            schiffNummer: aktivesMinispiel.schiffNummer,
                            vonHafenId: aktivesMinispiel.hafenId,
                            angebote: angebote,
                        });
                        // Schiff segelt ERST nach Schmuggel-Dialog-Close
                        return; // Exit early
                    } else {
                        // Kein Angebot → direkt lossegeln
                        console.log('Kein Schmuggel-Angebot (Lotse) → segele direkt los');
                        await schiffBewegen(sessionId, reedereiNummer, aktivesMinispiel.schiffNummer, aktivesMinispiel.zielHafenId);
                    }
                } catch (error) {
                    console.error('Fehler beim Schmuggel-Check (Lotse):', error);
                    // Bei Fehler: trotzdem lossegeln
                    await schiffBewegen(sessionId, reedereiNummer, aktivesMinispiel.schiffNummer, aktivesMinispiel.zielHafenId);
                }
            }

            setZeigeLotsModal(false);
            setAktivesMinispiel(null);
            aktuellePendingBewegung.current = null;
            naechstesMinispielStarten();
        } catch (error) {
            console.error('Fehler beim Lotsen beauftragen:', error);
        }
    };

    const handleSelbstManoevrieren = () => {
        console.log('Spieler wählt: Selbst manövrieren');
        minispielAbgeschlossenRef.current = false; // Reset vor Minispiel-Start
        setZeigeLotsModal(false);
        setZeigeMinispiel(true);
    };

    const handleMinispielAbschliessen = async (schadenProzent: number, zustand: number) => {
        if (!sessionId || !reedereiNummer || !aktivesMinispiel) return;

        // Guard gegen doppelten Aufruf
        if (minispielAbgeschlossenRef.current) {
            console.warn('handleMinispielAbschliessen wurde bereits aufgerufen, überspringe...');
            return;
        }
        minispielAbgeschlossenRef.current = true;

        try {
            // Schaden melden
            console.log('Minispiel abgeschlossen:', {
                schadenProzent,
                zustand,
                initialerZustand: aktivesMinispiel.initialerZustand,
            });

            if (schadenProzent > 0) {
                console.log('Sende Schaden an Backend:', schadenProzent);
                await schadenMelden(sessionId, reedereiNummer, aktivesMinispiel.schiffNummer, schadenProzent);
            }

            // Bei EINFAHREN: Zoll-Prüfung NACH Minispiel
            if (aktivesMinispiel.modus === 'einfahren' && zustand > 0) {
                console.log('Prüfe Zoll-Kontrolle nach Einfahrt:', {
                    schiffNummer: aktivesMinispiel.schiffNummer,
                    hafenId: aktivesMinispiel.hafenId,
                });

                try {
                    const result = await pruefeZollKontrolle(
                        sessionId,
                        reedereiNummer,
                        aktivesMinispiel.schiffNummer,
                        aktivesMinispiel.hafenId
                    );

                    console.log('Zoll-Prüfung Ergebnis:', result);

                    // Nur Dialog zeigen wenn ERWISCHT
                    if (result.status !== ZollStatus.DURCHGEWUNKEN) {
                        console.log('Zoll: ERWISCHT! Dialog wird gezeigt');
                        setZollEvent({
                            schiffNummer: aktivesMinispiel.schiffNummer,
                            hafenId: aktivesMinispiel.hafenId,
                            kontrolle: {
                                kontrolleId: result.kontrolleId,
                                status: result.status as ZollStatus,
                                erwischteAuftraege: result.erwischteAuftraege || [],
                                gesamtStrafe: result.gesamtStrafe,
                                bestechungsBetrag: result.bestechungsBetrag,
                            },
                        });
                        // WICHTIG: Dialog muss geschlossen werden bevor cleanup
                        return; // Exit early
                    } else {
                        console.log('Zoll: DURCHGEWUNKEN, kein Dialog');
                    }
                } catch (error) {
                    console.error('Fehler bei Zoll-Prüfung:', error);
                }
            }

            // NUR bei Ausfahren UND wenn Schiff nicht zerstört
            if (aktivesMinispiel.modus === 'ausfahren' && aktivesMinispiel.zielHafenId && zustand > 0) {
                // ZUERST: Prüfe ob Schmuggel-Angebot existiert
                console.log('Prüfe Schmuggel-Angebot vor Abfahrt:', {
                    schiffNummer: aktivesMinispiel.schiffNummer,
                    vonHafenId: aktivesMinispiel.hafenId,
                });

                try {
                    console.log('Rufe pruefeSchmuggelAngebot auf mit:', {
                        sessionId,
                        reedereiNummer,
                        schiffNummer: aktivesMinispiel.schiffNummer,
                        vonHafenId: aktivesMinispiel.hafenId
                    });

                    const result = await pruefeSchmuggelAngebot(
                        sessionId,
                        reedereiNummer,
                        aktivesMinispiel.schiffNummer,
                        aktivesMinispiel.hafenId
                    );

                    console.log('pruefeSchmuggelAngebot Response:', result);
                    const { angebote, maxReached } = result;

                    if (maxReached) {
                        // MAX_REACHED → Dialog mit Info öffnen
                        console.log('MAX_REACHED: Spieler hat bereits 3 Aufträge');
                        setSchmuggelEvent({
                            schiffNummer: aktivesMinispiel.schiffNummer,
                            vonHafenId: aktivesMinispiel.hafenId,
                            angebote: [],
                            maxReached: true,
                        });
                        return; // Exit early
                    } else if (angebote && angebote.length > 0) {
                        // Schmuggel-Angebot gefunden → Dialog öffnen, Schiff segelt NOCH NICHT
                        console.log('Schmuggel-Angebote erhalten:', angebote.length);
                        setSchmuggelEvent({
                            schiffNummer: aktivesMinispiel.schiffNummer,
                            vonHafenId: aktivesMinispiel.hafenId,
                            angebote: angebote,
                        });
                        // WICHTIG: schiffBewegen wird ERST nach Schmuggel-Dialog-Close aufgerufen
                        // zielHafenId merken wir uns im aktuellePendingBewegung
                        return; // Exit early - Bewegung erfolgt nach Schmuggel-Entscheidung
                    } else {
                        // Kein Angebot → direkt lossegeln wie bisher
                        console.log('Kein Schmuggel-Angebot → segele direkt los');
                        await schiffBewegen(sessionId, reedereiNummer, aktivesMinispiel.schiffNummer, aktivesMinispiel.zielHafenId);
                        console.log('schiffBewegen erfolgreich abgeschlossen');
                    }
                } catch (error) {
                    console.error('Fehler beim Schmuggel-Check:', error);
                    // Bei Fehler: trotzdem lossegeln
                    try {
                        await schiffBewegen(sessionId, reedereiNummer, aktivesMinispiel.schiffNummer, aktivesMinispiel.zielHafenId);
                    } catch (moveError) {
                        console.error('Fehler beim Schiff bewegen nach Minispiel:', moveError);
                    }
                }
            }
        } catch (error) {
            console.error('Fehler beim Abschließen des Minispiels:', error);
        }

        setZeigeMinispiel(false);
        setAktivesMinispiel(null);
        aktuellePendingBewegung.current = null;
        minispielAbgeschlossenRef.current = false; // Reset für nächstes Minispiel
        naechstesMinispielStarten();
    };

    const handleSchmuggelDialogClose = async () => {
        console.log('Schmuggel-Dialog geschlossen, segele jetzt los');
        setSchmuggelEvent(null);

        // Jetzt ERST das Schiff bewegen (nachdem Spieler entschieden hat)
        if (sessionId && reedereiNummer !== null && aktuellePendingBewegung.current) {
            const { schiffNummer, zielHafenId } = aktuellePendingBewegung.current;
            try {
                await schiffBewegen(sessionId, reedereiNummer, schiffNummer, zielHafenId);
                console.log('schiffBewegen erfolgreich nach Schmuggel-Entscheidung');
            } catch (error) {
                console.error('Fehler beim Schiff bewegen nach Schmuggel-Dialog:', error);
            }
        }

        // Cleanup
        setZeigeMinispiel(false);
        setAktivesMinispiel(null);
        aktuellePendingBewegung.current = null;
        minispielAbgeschlossenRef.current = false;
        naechstesMinispielStarten();
    };

    const handleZollDialogClose = () => {
        console.log('Zoll-Dialog geschlossen');
        setZollEvent(null);

        // Cleanup nach Zoll-Kontrolle
        setZeigeMinispiel(false);
        setAktivesMinispiel(null);
        aktuellePendingBewegung.current = null;
        minispielAbgeschlossenRef.current = false;
        naechstesMinispielStarten();
    };

    const handleAbbrechen = () => {
        setZeigeMinispiel(false);
        setZeigeLotsModal(false);
        setAktivesMinispiel(null);
        aktuellePendingBewegung.current = null;
        naechstesMinispielStarten();
    };

    // Öffentliche API für Ausfahren-Trigger
    useEffect(() => {
        const handleSchiffBewegenRequest = (event: CustomEvent) => {
            const { schiffNummer, zielHafenId } = event.detail;
            console.log('Received schiff-bewegen-request event:', { schiffNummer, zielHafenId });

            if (!weltZustand) return;

            const meineSchiffe = weltZustand.reedereien.find((r) => r.nummer === reedereiNummer)?.schiffe || [];
            const schiff = meineSchiffe.find((s) => s.nummer === schiffNummer);

            if (!schiff || !schiff.hafen) {
                console.log('Schiff nicht gefunden oder nicht im Hafen');
                return;
            }

            const hafen = weltZustand.haefen?.find((h) => h.nummer === schiff.hafen);
            if (!hafen) {
                console.log('Hafen nicht gefunden');
                return;
            }

            console.log('Starting Ausfahren minigame for ship:', schiffNummer, 'to harbor:', zielHafenId);
            aktuellePendingBewegung.current = { schiffNummer, zielHafenId };
            starteMinispiel('ausfahren', schiff, hafen, zielHafenId);
        };

        window.addEventListener('schiff-bewegen-request' as any, handleSchiffBewegenRequest as any);
        return () => {
            window.removeEventListener('schiff-bewegen-request' as any, handleSchiffBewegenRequest as any);
        };
    }, [weltZustand, reedereiNummer, starteMinispiel]);

    return (
        <>
            {zeigeLotsModal && aktivesMinispiel && (
                <LotsenModal
                    hafenId={aktivesMinispiel.hafenId}
                    hafenName={aktivesMinispiel.hafenName}
                    modus={aktivesMinispiel.modus}
                    spielerTaler={spielerTaler}
                    onLotseBeauftragen={handleLotseBeauftragen}
                    onSelbstManoevrieren={handleSelbstManoevrieren}
                />
            )}

            {zeigeMinispiel && aktivesMinispiel && (
                <HafenMinispiel
                    schiffName={aktivesMinispiel.schiffName}
                    schiffNummer={aktivesMinispiel.schiffNummer}
                    hafenName={aktivesMinispiel.hafenName}
                    hafenId={aktivesMinispiel.hafenId}
                    modus={aktivesMinispiel.modus}
                    initialerZustand={aktivesMinispiel.initialerZustand}
                    onAbschließen={handleMinispielAbschliessen}
                    onAbbrechen={handleAbbrechen}
                />
            )}

            {schmuggelEvent && sessionId && reedereiNummer !== null && (
                <SchmuggelDialog
                    event={schmuggelEvent}
                    sessionId={sessionId}
                    reedereiNummer={reedereiNummer}
                    onClose={handleSchmuggelDialogClose}
                />
            )}

            {zollEvent && sessionId && reedereiNummer !== null && (
                <ZollDialog
                    event={zollEvent}
                    sessionId={sessionId}
                    reedereiNummer={reedereiNummer}
                    onClose={handleZollDialogClose}
                />
            )}
        </>
    );
}
