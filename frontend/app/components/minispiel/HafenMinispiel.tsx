import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import MinispielHUD from './MinispielHUD';
import { useMinispielPhysics, MinispielModus, CANVAS_BREITE, CANVAS_HOEHE } from './useMinispielPhysics';
import {
    generiereLabyrinth,
    waehleSchwierigkeit,
    berechneParkbox,
    pruefeLabyrinthKollision,
    pruefeGeparkt,
    pruefeAusgefahren,
    LabyrinthZelle,
    Parkbox,
    LabyrinthMitAusgang,
} from './labyrinth';

interface HafenMinispielProps {
    schiffName: string;
    schiffNummer?: number;
    hafenName: string;
    hafenId?: number;
    modus: MinispielModus;
    initialerZustand: number;
    onAbschließen: (schadenProzent: number, zustand: number) => void;
    onAbbrechen: () => void;
}

const SCHADEN_PRO_KOLLISION = 15;
const UNVERWUNDBARKEIT_MS = 1500;
const WAND_DICKE = 6;

export default function HafenMinispiel({ schiffName, hafenName, modus, initialerZustand, onAbschließen, onAbbrechen }: HafenMinispielProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationFrameRef = useRef<number | null>(null);
    const startZeitRef = useRef<number>(0);
    const letzteKollisionZeitRef = useRef<number>(0);
    const kollisionFeedbackRef = useRef<number>(0);

    const [zustand, setZustand] = useState(initialerZustand);
    const [gesamtSchaden, setGesamtSchaden] = useState(0);
    const abgeschlossenRef = useRef(false);

    // Initialize start time once
    useEffect(() => {
        startZeitRef.current = Date.now();
    }, []);

    // Generiere Labyrinth nur einmal
    const { labyrinth, ausgangSpalte, parkbox, startX, startY, startWinkel, zellenBreite, zellenHoehe, offsetX, offsetY, spalten, reihen } =
        useMemo(() => {
            const schwierigkeit = waehleSchwierigkeit();
            const { spalten, reihen } = schwierigkeit;
            const labyrinthMitAusgang = generiereLabyrinth(spalten, reihen);
            const labyrinth = labyrinthMitAusgang.grid;
            const ausgangSpalte = labyrinthMitAusgang.ausgangSpalte;

            // Berechne Layout - nutze vollen Canvas
            const padding = 40;
            const zellenBreite = Math.floor((CANVAS_BREITE - padding * 2) / spalten);
            const zellenHoehe = Math.floor((CANVAS_HOEHE - padding * 2) / reihen);
            const offsetX = (CANVAS_BREITE - spalten * zellenBreite) / 2;
            const offsetY = padding;

            const parkbox = berechneParkbox(spalten, zellenBreite, zellenHoehe, offsetX, offsetY, WAND_DICKE);

            let startX: number, startY: number, startWinkel: number;

            if (modus === 'einfahren') {
                // Start unten, Ziel oben (Parkbox)
                startX = offsetX + Math.floor(spalten / 2) * zellenBreite + zellenBreite / 2;
                startY = offsetY + reihen * zellenHoehe - zellenHoehe / 2;
                startWinkel = 0; // Nach oben
            } else {
                // Start in Parkbox, Ziel unten
                startX = parkbox.x + parkbox.breite / 2;
                startY = parkbox.y + parkbox.hoehe / 2;
                startWinkel = 180; // Nach unten
            }

            return {
                labyrinth,
                ausgangSpalte,
                parkbox,
                startX,
                startY,
                startWinkel,
                zellenBreite,
                zellenHoehe,
                offsetX,
                offsetY,
                spalten,
                reihen,
            };
        }, [modus]);

    // Kollisionsprüfung
    const kollisionPruefen = useCallback(
        (x: number, y: number) => {
            return pruefeLabyrinthKollision(x, y, labyrinth, zellenBreite, zellenHoehe, offsetX, offsetY);
        },
        [labyrinth, zellenBreite, zellenHoehe, offsetX, offsetY]
    );

    // Erfolgsprüfung
    const erfolgPruefen = useCallback(
        (x: number, y: number, geschwindigkeit: number) => {
            if (modus === 'einfahren') {
                return pruefeGeparkt(x, y, geschwindigkeit, parkbox);
            } else {
                return pruefeAusgefahren(y, offsetY, reihen, zellenHoehe);
            }
        },
        [modus, parkbox, offsetY, reihen, zellenHoehe]
    );

    const { schiffRef, neueKollision, setNeueKollision, erfolgreich, updatePhysik } = useMinispielPhysics({
        modus,
        startX,
        startY,
        startWinkel,
        kollisionPruefen,
        erfolgPruefen,
    });

    // Schaden bei Kollisionen mit Unverwundbarkeit
    useEffect(() => {
        if (neueKollision) {
            const aktuelleZeit = Date.now();

            if (aktuelleZeit - letzteKollisionZeitRef.current >= UNVERWUNDBARKEIT_MS) {
                letzteKollisionZeitRef.current = aktuelleZeit;
                kollisionFeedbackRef.current = aktuelleZeit;

                // eslint-disable-next-line react-hooks/set-state-in-effect
                setGesamtSchaden((prev) => prev + SCHADEN_PRO_KOLLISION);

                setZustand((prev) => {
                    const neuerZustand = Math.max(0, prev - SCHADEN_PRO_KOLLISION);
                    const neuerGesamtSchaden = gesamtSchaden + SCHADEN_PRO_KOLLISION;
                    if (neuerZustand <= 0 && !abgeschlossenRef.current) {
                        abgeschlossenRef.current = true;
                        setTimeout(() => {
                            onAbschließen(neuerGesamtSchaden, 0);
                        }, 100);
                    }
                    return neuerZustand;
                });
            }

            // Reset das Flag nachdem wir den Schaden verarbeitet haben
            setNeueKollision(false);
        }
    }, [neueKollision, setNeueKollision, gesamtSchaden, onAbschließen]);

    // Erfolgreich abgeschlossen
    useEffect(() => {
        if (erfolgreich && !abgeschlossenRef.current) {
            abgeschlossenRef.current = true;
            setTimeout(() => {
                onAbschließen(gesamtSchaden, zustand);
            }, 500);
        }
    }, [erfolgreich, zustand, gesamtSchaden, onAbschließen]);

    // Zeichne Labyrinth
    const zeichneLabyrinth = (ctx: CanvasRenderingContext2D) => {
        for (let r = 0; r < reihen; r++) {
            for (let s = 0; s < spalten; s++) {
                const zelle = labyrinth[r][s];
                const x = offsetX + s * zellenBreite;
                const y = offsetY + r * zellenHoehe;

                // Boden
                ctx.fillStyle = '#1a4a7a';
                ctx.fillRect(x, y, zellenBreite, zellenHoehe);

                // Wände als dicke graue Blöcke
                ctx.fillStyle = '#666666';

                if (zelle.oben) {
                    ctx.fillRect(x, y, zellenBreite, WAND_DICKE);
                }
                if (zelle.rechts) {
                    ctx.fillRect(x + zellenBreite - WAND_DICKE, y, WAND_DICKE, zellenHoehe);
                }
                if (zelle.unten) {
                    ctx.fillRect(x, y + zellenHoehe - WAND_DICKE, zellenBreite, WAND_DICKE);
                }
                if (zelle.links) {
                    ctx.fillRect(x, y, WAND_DICKE, zellenHoehe);
                }
            }
        }
    };

    // Zeichne Parkbox (Einfahren) oder Ausgang (Ausfahren)
    const zeichneZielMarkierung = (ctx: CanvasRenderingContext2D) => {
        const puls = Math.sin(Date.now() * 0.005) * 0.5 + 0.5;

        if (modus === 'einfahren') {
            // Parkbox oben
            ctx.fillStyle = 'rgba(0, 255, 0, 0.2)';
            ctx.fillRect(parkbox.x, parkbox.y, parkbox.breite, parkbox.hoehe);

            ctx.strokeStyle = `rgba(0, 255, 0, ${0.5 + puls * 0.5})`;
            ctx.lineWidth = 4;
            ctx.strokeRect(parkbox.x, parkbox.y, parkbox.breite, parkbox.hoehe);

            ctx.fillStyle = '#00ff00';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('⚓ ZIEL: HIER PARKEN', parkbox.x + parkbox.breite / 2, parkbox.y + parkbox.hoehe / 2 + 6);
        } else {
            // Nur die echte Ausgangs-Zelle markieren
            const ausgangX = offsetX + ausgangSpalte * zellenBreite;
            const ausgangY = offsetY + reihen * zellenHoehe;

            // Grüner Bereich an der Ausgangs-Zelle
            ctx.fillStyle = 'rgba(0, 255, 0, 0.4)';
            ctx.fillRect(ausgangX, ausgangY - zellenHoehe, zellenBreite, zellenHoehe);

            ctx.strokeStyle = `rgba(0, 255, 0, ${0.5 + puls * 0.5})`;
            ctx.lineWidth = 5;
            ctx.strokeRect(ausgangX, ausgangY - zellenHoehe, zellenBreite, zellenHoehe);

            // Pfeil nach unten an der Ausgangs-Position
            ctx.fillStyle = '#00ff00';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('⬇', ausgangX + zellenBreite / 2, ausgangY - zellenHoehe / 2 + 8);

            ctx.font = 'bold 14px Arial';
            ctx.fillText('AUSGANG', ausgangX + zellenBreite / 2, ausgangY - 10);
        }
    };

    // Zeichne Schiff
    const zeichneSchiff = (ctx: CanvasRenderingContext2D) => {
        const schiff = schiffRef.current;
        ctx.save();
        ctx.translate(schiff.x, schiff.y);
        ctx.rotate((schiff.winkel * Math.PI) / 180);

        // Rumpf
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.bezierCurveTo(10, -15, 12, 0, 10, 15);
        ctx.lineTo(5, 20);
        ctx.lineTo(-5, 20);
        ctx.lineTo(-10, 15);
        ctx.bezierCurveTo(-12, 0, -10, -15, 0, -20);
        ctx.closePath();
        ctx.fillStyle = '#8B7355';
        ctx.fill();
        ctx.strokeStyle = '#3d1f0a';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Aufbau
        ctx.fillStyle = '#5c3317';
        ctx.fillRect(-4, -5, 8, 10);

        // Mast
        ctx.beginPath();
        ctx.arc(0, -2, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#2c1810';
        ctx.fill();

        // Bugwelle
        ctx.beginPath();
        ctx.moveTo(-8, -14);
        ctx.lineTo(8, -14);
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    };

    // Game Loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const gameLoop = () => {
            updatePhysik();

            // Hintergrund
            ctx.fillStyle = '#0d2137';
            ctx.fillRect(0, 0, CANVAS_BREITE, CANVAS_HOEHE);

            // Labyrinth
            zeichneLabyrinth(ctx);

            // Ziel-Markierung (Parkbox oder Ausgang)
            zeichneZielMarkierung(ctx);

            // Schiff
            zeichneSchiff(ctx);

            // Kollisions-Feedback
            const timeSinceCollision = Date.now() - kollisionFeedbackRef.current;
            if (timeSinceCollision < 200) {
                ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
                ctx.fillRect(0, 0, CANVAS_BREITE, CANVAS_HOEHE);
            }

            animationFrameRef.current = requestAnimationFrame(gameLoop);
        };

        gameLoop();

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [updatePhysik, labyrinth, parkbox, reihen, spalten, zellenBreite, zellenHoehe, offsetX, offsetY, modus, ausgangSpalte]);

    return (
        <div className='fixed inset-0 bg-black/90 flex items-center justify-center z-50'>
            <div className='flex flex-col gap-4'>
                {/* HUD außerhalb des Canvas */}
                <MinispielHUD schiffName={schiffName} zustand={zustand} hafenName={hafenName} modus={modus} onAbbrechen={onAbbrechen} />

                {/* Canvas Container */}
                <div className='relative' style={{ width: `${CANVAS_BREITE}px`, height: `${CANVAS_HOEHE}px` }}>
                    <canvas ref={canvasRef} width={CANVAS_BREITE} height={CANVAS_HOEHE} className='border-2 border-[#c9a84c] rounded shadow-2xl' />

                    {zustand <= 0 && (
                        <div className='absolute inset-0 bg-black/80 flex items-center justify-center'>
                            <div className='bg-red-900/90 border-2 border-red-600 rounded-lg p-8 text-center'>
                                <div className='text-6xl mb-4'>💥</div>
                                <h2 className='text-2xl font-bold text-white mb-2'>Schiff zerstört!</h2>
                                <p className='text-red-200'>Das Schiff hat zu viel Schaden erlitten.</p>
                            </div>
                        </div>
                    )}

                    {erfolgreich && (
                        <div className='absolute inset-0 bg-black/70 flex items-center justify-center'>
                            <div className='bg-green-900/90 border-2 border-green-500 rounded-lg p-8 text-center'>
                                <div className='text-6xl mb-4'>✅</div>
                                <h2 className='text-2xl font-bold text-white mb-2'>Manöver erfolgreich!</h2>
                                <p className='text-green-200'>Erlittener Schaden: {Math.round(gesamtSchaden)}%</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
