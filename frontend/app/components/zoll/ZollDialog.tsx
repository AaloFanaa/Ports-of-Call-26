'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ZollEvent, ZollStatus } from '@/app/types/zoll';
import { zollBestechen, zollStrafeAkzeptieren } from '@/app/lib/actions';
import { X, ChevronRight } from 'lucide-react';

interface ZollDialogProps {
    event: ZollEvent;
    sessionId: string;
    reedereiNummer: number;
    onClose: () => void;
}

type DialogPhase = 'begruessung' | 'kontrolle' | 'durchgewunken' | 'konfrontation' | 'strafe_ankuendigung' | 'bestechungs_versuch' | 'bestechung_angenommen' | 'bestechung_abgelehnt' | 'strafe_angenommen';

const DIALOG_SAETZE = {
    begruessung: [
        'Guten Tag!',
        'Allgemeine Zollkontrolle.'
    ],
    kontrolle: [
        '...'  // Suspense
    ],
    durchgewunken: [
        'Alles in Ordnung.',
        'Gute Fahrt, Kapitän!'
    ],
    konfrontation: [
        'Moment mal...',
        'Was haben wir denn hier?',
        'Ich muss eine gründliche Inspektion durchführen.'
    ],
    strafe_ankuendigung: (strafe: number) => [
        'Aha, hier haben wir den Beweis!',
        'Schmuggelware an Bord.',
        `Das wird Sie ${strafe.toLocaleString()} Taler kosten.`
    ],
    bestechung_angenommen: (betrag: number) => [
        'Hmpf, na gut.',
        `${betrag.toLocaleString()} Taler... ich habe nichts gesehen.`,
        'Verschwinden Sie, Kapitän.'
    ],
    bestechung_abgelehnt: (strafe: number) => [
        'Wie können Sie es wagen!',
        'Einen Beamten bestechen zu wollen?!',
        `Die Strafe wird hiermit auf ${strafe.toLocaleString()} Taler verdoppelt!`
    ],
    strafe_angenommen: (strafe: number) => [
        'Sehr vernünftig.',
        `${strafe.toLocaleString()} Taler wurden eingezogen.`,
        'Gute Fahrt.'
    ]
};

export default function ZollDialog({ event, sessionId, reedereiNummer, onClose }: ZollDialogProps) {
    const [phase, setPhase] = useState<DialogPhase>('begruessung');
    const [dialogIndex, setDialogIndex] = useState(0);
    const [loading, setLoading] = useState(false);
    const [finalStrafe, setFinalStrafe] = useState(0);

    // Auto-transition: begruessung → kontrolle
    useEffect(() => {
        if (phase === 'begruessung' && dialogIndex >= DIALOG_SAETZE.begruessung.length - 1) {
            const timer = setTimeout(() => {
                setPhase('kontrolle');
                setDialogIndex(0);
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [phase, dialogIndex]);

    // Auto-transition: kontrolle → durchgewunken/konfrontation
    useEffect(() => {
        if (phase === 'kontrolle' && dialogIndex >= DIALOG_SAETZE.kontrolle.length - 1) {
            const timer = setTimeout(() => {
                if (event.kontrolle.status === ZollStatus.DURCHGEWUNKEN) {
                    setPhase('durchgewunken');
                } else {
                    setPhase('konfrontation');
                }
                setDialogIndex(0);
            }, 2000); // Suspense
            return () => clearTimeout(timer);
        }
    }, [phase, dialogIndex, event.kontrolle.status]);

    // Auto-transition: konfrontation → strafe_ankuendigung
    useEffect(() => {
        if (phase === 'konfrontation' && dialogIndex >= DIALOG_SAETZE.konfrontation.length - 1) {
            const timer = setTimeout(() => {
                setPhase('strafe_ankuendigung');
                setDialogIndex(0);
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [phase, dialogIndex]);

    const handleFortfahren = () => {
        const currentSaetze = getCurrentDialogSaetze();
        if (dialogIndex < currentSaetze.length - 1) {
            setDialogIndex(dialogIndex + 1);
        }
    };

    const handleBestechungsversuch = async () => {
        if (!event.kontrolle.kontrolleId) return;
        setLoading(true);
        setPhase('bestechungs_versuch');
        setDialogIndex(0);

        try {
            const result = await zollBestechen(sessionId, event.kontrolle.kontrolleId);

            if (result.angenommen) {
                setPhase('bestechung_angenommen');
                setDialogIndex(0);
                setTimeout(() => {
                    onClose();
                }, 4000);
            } else {
                setFinalStrafe(result.finalerAbzug);
                setPhase('bestechung_abgelehnt');
                setDialogIndex(0);
                setTimeout(() => {
                    onClose();
                }, 5000);
            }
        } catch (error) {
            console.error('Fehler beim Bestechungsversuch:', error);
            setLoading(false);
        }
    };

    const handleStrafeAkzeptieren = async () => {
        if (!event.kontrolle.kontrolleId) return;
        setLoading(true);

        try {
            const result = await zollStrafeAkzeptieren(sessionId, event.kontrolle.kontrolleId);
            setFinalStrafe(result.strafe);
            setPhase('strafe_angenommen');
            setDialogIndex(0);
            setTimeout(() => {
                onClose();
            }, 4000);
        } catch (error) {
            console.error('Fehler beim Akzeptieren der Strafe:', error);
            setLoading(false);
        }
    };

    const getCurrentDialogSaetze = (): string[] => {
        switch (phase) {
            case 'begruessung':
                return DIALOG_SAETZE.begruessung;
            case 'kontrolle':
                return DIALOG_SAETZE.kontrolle;
            case 'durchgewunken':
                return DIALOG_SAETZE.durchgewunken;
            case 'konfrontation':
                return DIALOG_SAETZE.konfrontation;
            case 'strafe_ankuendigung':
                return DIALOG_SAETZE.strafe_ankuendigung(event.kontrolle.gesamtStrafe);
            case 'bestechungs_versuch':
                return ['...'];
            case 'bestechung_angenommen':
                return DIALOG_SAETZE.bestechung_angenommen(event.kontrolle.bestechungsBetrag);
            case 'bestechung_abgelehnt':
                return DIALOG_SAETZE.bestechung_abgelehnt(finalStrafe);
            case 'strafe_angenommen':
                return DIALOG_SAETZE.strafe_angenommen(finalStrafe);
        }
    };

    const currentSaetze = getCurrentDialogSaetze();
    const currentText = currentSaetze[dialogIndex] || '';
    const hasMoreText = dialogIndex < currentSaetze.length - 1;

    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-200'>
            {/* Landscape Modal Container - VERGRÖSSERT */}
            <div
                className='relative w-full max-w-[1400px] mx-4 rounded-lg border-4 shadow-2xl'
                style={{
                    background: 'radial-gradient(ellipse at center, #2a1810 0%, #1a0f08 100%)',
                    borderColor: '#8B6914',
                }}
            >
                {/* Horizontal Layout - VERGRÖSSERT */}
                <div className='flex gap-8 p-8 items-stretch' style={{ minHeight: '700px' }}>
                    {/* Character display - LEFT SIDE - GRÖSSER */}
                    <div
                        className='flex-shrink-0 flex items-center justify-center animate-in zoom-in duration-300'
                        style={{
                            flex: '0 0 360px',
                            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.6))',
                        }}
                    >
                        <Image
                            src='/characters/zoll-beamter.png'
                            alt='Zoll-Beamter'
                            width={360}
                            height={540}
                            priority
                            className='object-contain w-full h-auto'
                        />
                    </div>

                    {/* Content Container - RIGHT SIDE (70%) */}
                    <div className='flex-1 flex flex-col gap-4'>
                        {/* Speech bubble */}
                        <div className='relative flex-1'>
                            <div
                                className='relative rounded-lg p-8 border-2 h-full flex flex-col animate-in slide-in-from-right duration-300'
                                style={{
                                    background: 'radial-gradient(ellipse at center, #f4e4b8 0%, #e8d5a0 100%)',
                                    borderColor: '#8B6914',
                                    boxShadow: '0 8px 16px rgba(0,0,0,0.4)',
                                }}
                            >
                                {/* Header Label - GRÖSSER */}
                                <div className='text-base font-bold uppercase tracking-wider mb-4' style={{ color: '#8B6914' }}>
                                    Zoll-Beamter
                                </div>

                                {/* Dialog Text - GRÖSSER */}
                                <div className='flex-1 flex items-center'>
                                    <p
                                        className='text-3xl font-serif leading-relaxed'
                                        style={{
                                            color: '#2c1810',
                                            fontFamily: "'Cinzel', serif",
                                            lineHeight: '1.6',
                                        }}
                                    >
                                        {currentText}
                                    </p>
                                </div>

                                {/* Fortfahren Button - GRÖSSER */}
                                {hasMoreText && phase !== 'bestechungs_versuch' && (
                                    <div className='flex justify-end mt-6'>
                                        <button
                                            onClick={handleFortfahren}
                                            className='flex items-center gap-3 px-6 py-3 rounded-lg border-2 font-bold text-lg transition-all hover:scale-105 active:scale-95'
                                            style={{
                                                background: 'linear-gradient(180deg, #8B6914 0%, #5c3317 100%)',
                                                color: '#f4e4b8',
                                                borderColor: '#5c3317',
                                                fontFamily: "'Cinzel', serif",
                                            }}
                                        >
                                            Weiter
                                            <ChevronRight className='w-5 h-5' />
                                        </button>
                                    </div>
                                )}

                                {/* Speech bubble pointer - pointing left */}
                                <div
                                    className='absolute top-12 -left-4 w-0 h-0'
                                    style={{
                                        borderTop: '20px solid transparent',
                                        borderBottom: '20px solid transparent',
                                        borderRight: '20px solid #8B6914',
                                    }}
                                />
                                <div
                                    className='absolute top-12 -left-3 w-0 h-0'
                                    style={{
                                        borderTop: '18px solid transparent',
                                        borderBottom: '18px solid transparent',
                                        borderRight: '18px solid #f4e4b8',
                                    }}
                                />
                            </div>
                        </div>

                        {/* Buttons */}
                        {phase === 'durchgewunken' && !hasMoreText && (
                            <button
                                onClick={onClose}
                                className='py-4 rounded-lg border-2 font-bold text-lg transition-all hover:scale-[1.02] active:scale-[0.98]'
                                style={{
                                    background: 'linear-gradient(180deg, #2d6e3a 0%, #1e4d28 100%)',
                                    color: '#fff',
                                    borderColor: '#15381d',
                                    fontFamily: "'Cinzel', serif",
                                }}
                            >
                                Danke
                            </button>
                        )}

                        {phase === 'strafe_ankuendigung' && !hasMoreText && (
                            <div className='space-y-4'>
                                <button
                                    onClick={handleBestechungsversuch}
                                    disabled={loading}
                                    className='w-full py-4 rounded-lg border-2 font-bold text-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50'
                                    style={{
                                        background: 'linear-gradient(180deg, #8B6914 0%, #5c3317 100%)',
                                        color: '#f4e4b8',
                                        borderColor: '#5c3317',
                                        fontFamily: "'Cinzel', serif",
                                    }}
                                >
                                    Bestechungsversuch ({event.kontrolle.bestechungsBetrag.toLocaleString()} Taler anbieten)
                                </button>
                                <button
                                    onClick={handleStrafeAkzeptieren}
                                    disabled={loading}
                                    className='w-full py-4 rounded-lg border-2 font-bold text-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50'
                                    style={{
                                        background: 'linear-gradient(180deg, #8a2418 0%, #6b1c12 100%)',
                                        color: '#fff',
                                        borderColor: '#4d130d',
                                        fontFamily: "'Cinzel', serif",
                                    }}
                                >
                                    Strafe akzeptieren
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
