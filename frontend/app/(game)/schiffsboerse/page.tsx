'use client';

import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { Anchor, CalendarDays, Coins, Filter, Gauge, ShieldAlert, Ship, TimerReset, Waves } from 'lucide-react';
import { useWeltZustand } from '@/app/hooks/useWeltZustand';
import { getSchiffsangebote, kaufeSchiff } from '@/app/lib/schiffsboerseApi';
import type { SchiffsangebotDto } from '@/app/types/schiffsboerse';
import Schiffsklasse from '@/app/types/websocket/Schiffsklasse';

const STORAGE_KEY = 'spieler-session';
const SCHIFFSKLASSEN = ['ALLE', ...Object.values(Schiffsklasse)] as const;

function formatNumber(value?: number) {
    if (value === undefined || value === null) {
        return '-';
    }

    return new Intl.NumberFormat('de-DE').format(value);
}

function formatValue(value: unknown) {
    if (value === undefined || value === null || value === '') {
        return '-';
    }

    if (typeof value === 'boolean') {
        return value ? 'Ja' : 'Nein';
    }

    return String(value);
}

function formatSchiffsklasse(value: string) {
    switch (value) {
        case 'ALLE':
            return 'Alle';
        case 'BILLIGKLASSE':
            return 'Billigklasse';
        case 'MITTELKLASSE':
            return 'Mittelklasse';
        case 'TOPKLASSE':
            return 'Topklasse';
        default:
            return value;
    }
}

function StatCard({ label, value, icon: Icon, emphasis = false }: { label: string; value: unknown; icon: ComponentType<{ size?: number }>; emphasis?: boolean }) {
    return (
        <div
            className={`rounded-2xl border-2 px-3 py-3 shadow-[0_4px_14px_rgba(44,24,16,0.08)] ${
                emphasis ? 'border-status-warning-strong bg-status-warning-soft/60' : 'border-wood-500 bg-cream-50'
            }`}>
            <div className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] ${emphasis ? 'text-wood-900' : 'text-wood-600'}`}>
                <Icon size={12} />
                {label}
            </div>
            <div className={`mt-1 wrap-break-word text-sm font-semibold ${emphasis ? 'text-wood-900' : 'text-wood-900'}`}>{formatValue(value)}</div>
        </div>
    );
}

export default function SchiffsboersePage() {
    const weltZustand = useWeltZustand(false);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [reedereiNummer, setReedereiNummer] = useState<number | null>(null);
    const [angebote, setAngebote] = useState<SchiffsangebotDto[]>([]);
    const [selectedSchiffsklasse, setSelectedSchiffsklasse] = useState<string>('ALLE');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [purchaseError, setPurchaseError] = useState<string | null>(null);
    const [purchasingAngebotNummer, setPurchasingAngebotNummer] = useState<number | null>(null);

    useEffect(() => {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (!saved) {
            return;
        }

        try {
            const parsed = JSON.parse(saved) as { sessionId?: string; reedereiNummer?: number };
            setSessionId(parsed.sessionId ?? null);
            setReedereiNummer(parsed.reedereiNummer ?? null);
        } catch {
            setSessionId(null);
            setReedereiNummer(null);
        }
    }, []);

    useEffect(() => {
        if (!sessionId || weltZustand?.aktuellerTag === undefined) {
            setAngebote([]);
            return;
        }

        let active = true;

        const laden = async () => {
            setLoading(true);
            setError(null);

            try {
                const daten = await getSchiffsangebote(sessionId, weltZustand.aktuellerTag!);
                if (active) {
                    setAngebote(daten);
                }
            } catch (err) {
                if (active) {
                    setError(err instanceof Error ? err.message : 'Fehler beim Laden der Schiffsangebote');
                    setAngebote([]);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        void laden();

        return () => {
            active = false;
        };
    }, [sessionId, weltZustand?.aktuellerTag]);

    const aktuellerTag = weltZustand?.aktuellerTag;
    const aktuelleReederei = useMemo(() => weltZustand?.reedereien?.find((reederei) => reederei.nummer === reedereiNummer) ?? null, [reedereiNummer, weltZustand?.reedereien]);

    const schiffsklassenCounts = useMemo(
        () =>
            angebote.reduce<Record<string, number>>((accumulator, angebot) => {
                accumulator[angebot.schiffsklasse] = (accumulator[angebot.schiffsklasse] ?? 0) + 1;
                return accumulator;
            }, {}),
        [angebote]
    );

    const sichtbareAngebote = useMemo(
        () => (selectedSchiffsklasse === 'ALLE' ? angebote : angebote.filter((angebot) => angebot.schiffsklasse === selectedSchiffsklasse)),
        [angebote, selectedSchiffsklasse]
    );

    async function handleKaufen(angebot: SchiffsangebotDto) {
        if (!sessionId) {
            setPurchaseError('Session ist nicht verfügbar.');
            return;
        }

        if (reedereiNummer === undefined || reedereiNummer === null) {
            setPurchaseError('Reederei ist nicht verfügbar.');
            return;
        }

        const schiffPreis = angebot.schiff.preis ?? null;
        const verfuegbaresKapital = aktuelleReederei?.taler ?? null;

        if (schiffPreis === null || verfuegbaresKapital === null) {
            setPurchaseError('Kontostand oder Schiffspreis sind nicht verfügbar.');
            return;
        }

        if (verfuegbaresKapital < schiffPreis) {
            setPurchaseError(`Nicht genug Taler: Du hast ${formatNumber(verfuegbaresKapital)} und das Schiff kostet ${formatNumber(schiffPreis)}.`);
            return;
        }

        setPurchaseError(null);
        setPurchasingAngebotNummer(angebot.angebotNummer);

        try {
            await kaufeSchiff(sessionId, reedereiNummer, angebot.angebotNummer);
        } catch (err) {
            setPurchaseError(err instanceof Error ? err.message : 'Fehler beim Kauf des Schiffs');
        } finally {
            setPurchasingAngebotNummer((current) => (current === angebot.angebotNummer ? null : current));
        }
    }

    return (
        <div className='min-h-full bg-[radial-gradient(circle_at_top,rgba(255,248,220,0.98),rgba(244,228,188,0.94)_40%,rgba(232,212,184,0.98)_100%)] text-wood-900  font-serif'>
            <div className='mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8'>
                <div className='paper-texture rounded-3xl border-4 border-wood-500 bg-cream-200 p-6 shadow-2xl'>
                    <div className='flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between'>
                        <div className='space-y-3'>
                            <div className='inline-flex items-center gap-2 rounded-full border-2 border-wood-500 bg-cream-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-wood-900'>
                                <Anchor size={12} />
                                Schiffsbörse
                            </div>
                            <div>
                                <h1 className='text-3xl font-black tracking-tight sm:text-4xl'>Aktuelle Schiffsangebote</h1>
                                <p className='mt-2 max-w-2xl text-sm text-wood-600 sm:text-base'>
                                    Filtere die verfügbaren Schiffe nach Klasse. Aber aufgepasst: Sei schnell, die anderen können die Angebote auch sehen!
                                </p>
                            </div>

                            <div className='inline-flex items-center gap-2 rounded-full border-2 border-wood-500 bg-cream-50 px-3 py-1 text-sm font-bold text-wood-900'>
                                <Coins size={14} />
                                Kontostand: {formatNumber(aktuelleReederei?.taler)} Taler
                            </div>
                        </div>

                        <div className='grid gap-3 sm:grid-cols-2'></div>
                    </div>
                </div>

                <div className='paper-texture rounded-3xl border-4 border-wood-500 bg-cream-200 p-5 shadow-2xl'>
                    <div className='flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between'>
                        <div className='space-y-2'>
                            <div className='flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-wood-600'>
                                <Filter size={12} />
                                Filter
                            </div>
                            <div>
                                <h2 className='text-xl font-black text-wood-900'>Schiffsklassen</h2>
                                <p className='mt-1 text-sm text-wood-600'>
                                    {sichtbareAngebote.length} von {angebote.length} Angeboten werden angezeigt.
                                </p>
                            </div>
                        </div>

                        <div className='flex flex-wrap gap-2'>
                            {SCHIFFSKLASSEN.map((klasse) => {
                                const active = selectedSchiffsklasse === klasse;
                                const count = klasse === 'ALLE' ? angebote.length : schiffsklassenCounts[klasse] ?? 0;

                                return (
                                    <button
                                        key={klasse}
                                        type='button'
                                        onClick={() => setSelectedSchiffsklasse(klasse)}
                                        aria-pressed={active}
                                        className={`rounded-full border-2 px-4 py-2 text-sm font-bold transition-colors duration-200 ${
                                            active ? 'border-wood-900 bg-wood-900 text-cream-50' : 'border-wood-500 bg-cream-50 text-wood-900 hover:bg-cream-100'
                                        }`}>
                                        {formatSchiffsklasse(klasse)} <span className='opacity-75'>({count})</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {purchaseError ? (
                    <div className='rounded-3xl border-4 border-status-danger-strong bg-status-danger-soft p-6 text-center text-status-danger-strong shadow-2xl'>
                        <ShieldAlert className='mx-auto' size={32} />
                        <h2 className='mt-4 text-xl font-bold'>Kauf fehlgeschlagen</h2>
                        <p className='mt-2 text-sm'>{purchaseError}</p>
                    </div>
                ) : null}

                {!sessionId || aktuellerTag === undefined ? (
                    <div className='paper-texture rounded-3xl border-4 border-wood-500 bg-cream-200 p-8 text-center shadow-2xl'>
                        <TimerReset className='mx-auto text-wood-500' size={32} />
                        <h2 className='mt-4 text-xl font-bold'>Warte auf Spielzustand</h2>
                        <p className='mt-2 text-sm text-wood-600'>Session oder aktueller Tag sind noch nicht verfügbar.</p>
                    </div>
                ) : loading ? (
                    <div className='paper-texture rounded-3xl border-4 border-wood-500 bg-cream-200 p-8 text-center shadow-2xl'>
                        <TimerReset className='mx-auto animate-spin text-wood-500' size={32} />
                        <p className='mt-4 text-sm font-semibold text-wood-700'>Schiffsangebote werden geladen...</p>
                    </div>
                ) : error ? (
                    <div className='rounded-3xl border-4 border-status-danger-strong bg-status-danger-soft p-8 text-center text-status-danger-strong shadow-2xl'>
                        <ShieldAlert className='mx-auto' size={32} />
                        <h2 className='mt-4 text-xl font-bold'>Fehler beim Laden</h2>
                        <p className='mt-2 text-sm'>{error}</p>
                    </div>
                ) : angebote.length === 0 ? (
                    <div className='paper-texture rounded-3xl border-4 border-wood-500 bg-cream-200 p-8 text-center shadow-2xl'>
                        <Ship className='mx-auto text-wood-500' size={32} />
                        <h2 className='mt-4 text-xl font-bold'>Keine Angebote vorhanden</h2>
                        <p className='mt-2 text-sm text-wood-600'>Für den aktuellen Tag liegen gerade keine Schiffsangebote vor.</p>
                    </div>
                ) : sichtbareAngebote.length === 0 ? (
                    <div className='paper-texture rounded-3xl border-4 border-wood-500 bg-cream-200 p-8 text-center shadow-2xl'>
                        <Filter className='mx-auto text-wood-500' size={32} />
                        <h2 className='mt-4 text-xl font-bold'>Keine Schiffe in dieser Klasse</h2>
                        <p className='mt-2 text-sm text-wood-600'>Wähle eine andere Schiffsklasse oder zeige wieder alle Angebote an.</p>
                        <button
                            type='button'
                            onClick={() => setSelectedSchiffsklasse('ALLE')}
                            className='mt-5 rounded-full border-2 border-wood-500 bg-cream-50 px-4 py-2 text-sm font-bold text-wood-900 transition-colors hover:bg-cream-100'>
                            Filter zurücksetzen
                        </button>
                    </div>
                ) : (
                    <div className='space-y-4 pb-24 lg:max-h-[calc(100vh-22rem)] lg:overflow-y-auto lg:pb-28 lg:pr-2 lg:scroll-pb-28'>
                        {sichtbareAngebote.map((angebot) =>
                            (() => {
                                const gekauft = angebot.gekauft;

                                return (
                                    <article
                                        key={angebot.angebotNummer}
                                        className={`overflow-hidden rounded-3xl border-4 shadow-2xl ${
                                            gekauft ? 'border-status-success-strong bg-status-success-soft/30' : 'border-wood-500 bg-cream-50 opacity-80'
                                        }`}>
                                        <div className='bg-cream-200 px-5 py-4'>
                                            <div className='flex flex-col gap-3 md:flex-row md:items-start md:justify-between'>
                                                <div className='space-y-2'>
                                                    <div className='flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-wood-600'>
                                                        <Ship size={12} />
                                                        Angebot #{angebot.angebotNummer}
                                                    </div>
                                                    <h2 className={`text-2xl font-black text-wood-900 ${gekauft ? 'line-through opacity-75' : ''}`}>
                                                        {angebot.schiff.name ?? 'Unbenanntes Schiff'}
                                                    </h2>
                                                </div>

                                                <div className='flex flex-wrap items-center gap-2'>
                                                    {gekauft ? (
                                                        <div className='rounded-full border-2 border-status-success-strong bg-status-success-soft px-3 py-1 text-sm font-bold text-status-success-strong'>
                                                            Bereits gekauft
                                                        </div>
                                                    ) : null}

                                                    <div className='rounded-full border-2 border-wood-500 bg-cream-50 px-3 py-1 text-sm font-bold text-wood-900'>
                                                        {formatSchiffsklasse(angebot.schiffsklasse)}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className='grid gap-4 p-5 '>
                                            <div className='space-y-4'>
                                                <div className='grid grid-cols-2 gap-3 text-sm'>
                                                    <StatCard label='Preis' value={formatNumber(angebot.schiff.preis)} icon={Coins} emphasis />
                                                    <StatCard label='Kapazität' value={formatNumber(angebot.schiff.kapazitaet)} icon={Waves} />
                                                    <StatCard label='Tankkapazität' value={formatNumber(angebot.schiff.tankKapazitaet)} icon={CalendarDays} />
                                                    <StatCard label='Geschwindigkeit' value={formatNumber(angebot.schiff.geschwindigkeit)} icon={Gauge} />
                                                </div>
                                            </div>
                                        </div>

                                        <div className='border-t-2 border-wood-500 bg-cream-200 px-5 py-4'>
                                            {angebot.schiff.preis !== undefined && aktuelleReederei?.taler !== undefined && aktuelleReederei.taler < angebot.schiff.preis ? (
                                                <p className='mb-3 rounded-2xl border-2 border-status-warning-strong bg-status-warning-soft px-3 py-2 text-center text-sm font-semibold text-wood-900'>
                                                    Nicht genug Taler für diesen Kauf.
                                                </p>
                                            ) : null}
                                            <button
                                                type='button'
                                                onClick={() => void handleKaufen(angebot)}
                                                disabled={
                                                    purchasingAngebotNummer === angebot.angebotNummer ||
                                                    gekauft ||
                                                    angebot.schiff.preis === undefined ||
                                                    aktuelleReederei?.taler === undefined ||
                                                    aktuelleReederei.taler < angebot.schiff.preis
                                                }
                                                className='w-full rounded-full border-2 border-wood-500 bg-wood-900 px-4 py-3 text-sm font-bold text-cream-50 transition-opacity disabled:cursor-not-allowed disabled:opacity-70'>
                                                {gekauft
                                                    ? 'Bereits gekauft'
                                                    : angebot.schiff.preis !== undefined && aktuelleReederei?.taler !== undefined && aktuelleReederei.taler < angebot.schiff.preis
                                                    ? 'Zu teuer'
                                                    : purchasingAngebotNummer === angebot.angebotNummer
                                                    ? 'Kauf läuft...'
                                                    : `Schiff kaufen (${formatNumber(angebot.schiff.preis)})`}
                                            </button>
                                        </div>
                                    </article>
                                );
                            })()
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
