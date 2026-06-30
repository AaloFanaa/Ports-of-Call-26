'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { SchmuggelAngebotEvent, SchmuggelAuftrag } from '@/app/types/schmuggel';
import SchmuggelAngebotKarte from './SchmuggelAngebotKarte';
import { schmuggelAuftragAnnehmen, schmuggelAuftragAblehnen } from '@/app/lib/actions';
import { X, ChevronRight } from 'lucide-react';

interface SchmuggelDialogProps {
    event: SchmuggelAngebotEvent;
    sessionId: string;
    reedereiNummer: number;
    onClose: () => void;
}

type DialogPhase = 'intro' | 'showing_offers' | 'offer_detail' | 'accepted' | 'declined' | 'max_reached';
type PatronMood = 'neutral' | 'lachend' | 'sauer';

// Hafennamen-Mapping
const HAFEN_NAMEN: Record<number, string> = {
    1: 'Hamburg',
    2: 'New York',
    3: 'Shanghai',
    4: 'Dakar',
    5: 'San Francisco',
    6: 'Kapstadt',
    7: 'Sydney',
    8: 'Buenos Aires',
};

// Dialog-Texte aufgeteilt in Sätze für Progression
const DIALOG_SAETZE = {
    intro: [
        'Psst! Du da, Kapitän...',
        'El Patrón hat ein Geschäft für dich.'
    ],
    showing_offers: [
        'Ich habe hier einige... "spezielle Waren", die schnell transportiert werden müssen.',
        'Diskret, versteht sich.',
        'Was sagst du?'
    ],
    accepted: [
        'Exzellent!',
        'Du hast die richtige Entscheidung getroffen, amigo.',
        'El Patrón vergisst Treue nicht.'
    ],
    declined: [
        'Hmph.',
        'Vielleicht hast du nicht das Rückgrat für dieses Geschäft.',
        'Aber El Patrón hat ein gutes Gedächtnis...'
    ],
    max_reached: [
        'Du bist ja ganz schön fleißig am verteilen, amigo!',
        'Aber selbst ich kann nur drei Aufträge gleichzeitig vermitteln.',
        'Komm zurück wenn du einen erledigt hast — dann reden wir.'
    ]
};

export default function SchmuggelDialog({ event, sessionId, reedereiNummer, onClose }: SchmuggelDialogProps) {
    const [phase, setPhase] = useState<DialogPhase>(event.maxReached ? 'max_reached' : 'intro');
    const [mood, setMood] = useState<PatronMood>('neutral');
    const [selectedOffer, setSelectedOffer] = useState<SchmuggelAuftrag | null>(null);
    const [loading, setLoading] = useState(false);
    const [dialogIndex, setDialogIndex] = useState(0);

    // Auto-transition from intro to showing_offers nach allen Sätzen
    useEffect(() => {
        if (phase === 'intro' && dialogIndex >= DIALOG_SAETZE.intro.length - 1) {
            const timer = setTimeout(() => {
                setPhase('showing_offers');
                setDialogIndex(0);
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [phase, dialogIndex]);

    const handleOfferClick = (auftrag: SchmuggelAuftrag) => {
        setSelectedOffer(auftrag);
        setPhase('offer_detail');
        setDialogIndex(0);
    };

    const handleAccept = async () => {
        if (!selectedOffer) return;
        setLoading(true);
        try {
            await schmuggelAuftragAnnehmen(sessionId, reedereiNummer, event.schiffNummer, selectedOffer.id);
            setMood('lachend');
            setPhase('accepted');
            setDialogIndex(0);
            setTimeout(() => {
                onClose();
            }, 4000);
        } catch (error) {
            console.error('Fehler beim Annehmen:', error);
            setLoading(false);
        }
    };

    const handleDecline = async () => {
        if (!selectedOffer) return;
        setLoading(true);
        try {
            await schmuggelAuftragAblehnen(sessionId, reedereiNummer, selectedOffer.id);
            setMood('sauer');
            setPhase('declined');
            setDialogIndex(0);
            setTimeout(() => {
                onClose();
            }, 4000);
        } catch (error) {
            console.error('Fehler beim Ablehnen:', error);
            setLoading(false);
        }
    };

    const handleDeclineAll = () => {
        setMood('sauer');
        setPhase('declined');
        setDialogIndex(0);
        setTimeout(() => {
            onClose();
        }, 4000);
    };

    const handleBack = () => {
        setSelectedOffer(null);
        setPhase('showing_offers');
        setDialogIndex(0);
    };

    const handleFortfahren = () => {
        const currentSaetze = getCurrentDialogSaetze();
        if (dialogIndex < currentSaetze.length - 1) {
            setDialogIndex(dialogIndex + 1);
        }
    };

    // Hole aktuellen Dialog-Text
    const getCurrentDialogSaetze = (): string[] => {
        switch (phase) {
            case 'intro':
                return DIALOG_SAETZE.intro;
            case 'showing_offers':
                return DIALOG_SAETZE.showing_offers;
            case 'offer_detail':
                if (!selectedOffer) return [];
                const vonHafen = HAFEN_NAMEN[selectedOffer.vonHafenId] || `Hafen ${selectedOffer.vonHafenId}`;
                const zielHafen = HAFEN_NAMEN[selectedOffer.zielHafenId] || `Hafen ${selectedOffer.zielHafenId}`;
                return [
                    `Ah, eine gute Wahl!`,
                    `${selectedOffer.warenMengeKg}kg Schmuggelware von ${vonHafen} nach ${zielHafen}.`,
                    `Belohnung: ${selectedOffer.belohnung} Taler.`,
                    `Aber denke daran - die Frist ist 50 Tage.`,
                    `Sonst... verdoppelt sich deine Schuld.`
                ];
            case 'accepted':
                return DIALOG_SAETZE.accepted;
            case 'declined':
                return DIALOG_SAETZE.declined;
            case 'max_reached':
                return DIALOG_SAETZE.max_reached;
        }
    };

    const currentSaetze = getCurrentDialogSaetze();
    const currentText = currentSaetze[dialogIndex] || '';
    const hasMoreText = dialogIndex < currentSaetze.length - 1;

    // Character sprite paths based on mood
    const getCharacterSpritePath = (): string => {
        switch (mood) {
            case 'neutral':
                return '/characters/el-patron-neutral.png';
            case 'lachend':
                return '/characters/el-patron-lachend.png';
            case 'sauer':
                return '/characters/el-patron-sauer.png';
        }
    };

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
                {/* Close button - GRÖSSER */}
                {phase === 'showing_offers' && (
                    <button
                        onClick={onClose}
                        className='absolute top-6 right-6 p-3 rounded-full hover:bg-white/10 transition-colors z-10'
                        style={{ color: '#f4e4b8' }}
                    >
                        <X className='w-8 h-8' />
                    </button>
                )}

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
                            src={getCharacterSpritePath()}
                            alt='El Patrón'
                            width={360}
                            height={540}
                            priority
                            className='object-contain w-full h-auto'
                        />
                    </div>

                    {/* Content Container - RIGHT SIDE (70%) */}
                    <div className='flex-1 flex flex-col gap-4'>
                        {/* Speech bubble OR Content */}
                        {(phase === 'intro' || phase === 'offer_detail' || phase === 'accepted' || phase === 'declined' || phase === 'max_reached') && (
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
                                        El Patrón
                                    </div>

                                    {/* Dialog Text - GRÖSSER */}
                                    <div className='flex-1 flex items-center'>
                                        <p
                                            className='text-3xl font-serif italic leading-relaxed'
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
                                    {hasMoreText && (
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
                                                Fortfahren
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
                        )}

                        {phase === 'showing_offers' && (
                            <div className='flex-1 flex flex-col'>
                                {/* Speech bubble für Angebots-Phase - GRÖSSER */}
                                <div className='relative mb-6'>
                                    <div
                                        className='relative rounded-lg p-8 border-2 animate-in slide-in-from-right duration-300'
                                        style={{
                                            background: 'radial-gradient(ellipse at center, #f4e4b8 0%, #e8d5a0 100%)',
                                            borderColor: '#8B6914',
                                            boxShadow: '0 8px 16px rgba(0,0,0,0.4)',
                                        }}
                                    >
                                        <div className='text-base font-bold uppercase tracking-wider mb-4' style={{ color: '#8B6914' }}>
                                            El Patrón
                                        </div>

                                        <p
                                            className='text-2xl font-serif italic leading-relaxed'
                                            style={{
                                                color: '#2c1810',
                                                fontFamily: "'Cinzel', serif",
                                                lineHeight: '1.6',
                                            }}
                                        >
                                            {currentText}
                                        </p>

                                        {hasMoreText && (
                                            <div className='flex justify-end mt-6'>
                                                <button
                                                    onClick={handleFortfahren}
                                                    className='flex items-center gap-3 px-6 py-3 rounded-lg border-2 font-bold text-lg transition-all hover:scale-105'
                                                    style={{
                                                        background: 'linear-gradient(180deg, #8B6914 0%, #5c3317 100%)',
                                                        color: '#f4e4b8',
                                                        borderColor: '#5c3317',
                                                        fontFamily: "'Cinzel', serif",
                                                    }}
                                                >
                                                    Fortfahren
                                                    <ChevronRight className='w-5 h-5' />
                                                </button>
                                            </div>
                                        )}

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

                                {/* Angebot Karte - nur zeigen wenn alle Sätze durch sind */}
                                {!hasMoreText && event.angebote.length > 0 && (
                                    <div className='mb-6'>
                                        <SchmuggelAngebotKarte
                                            auftrag={event.angebote[0]}
                                            onClick={() => handleOfferClick(event.angebote[0])}
                                        />
                                    </div>
                                )}

                                {/* Ablehnen Button - GRÖSSER */}
                                {!hasMoreText && (
                                    <button
                                        onClick={handleDeclineAll}
                                        className='py-4 rounded-lg border-2 font-bold text-lg transition-all hover:scale-[1.02] active:scale-[0.98]'
                                        style={{
                                            background: 'linear-gradient(180deg, #5c3317 0%, #3d1f0a 100%)',
                                            color: '#f4e4b8',
                                            borderColor: '#3d1f0a',
                                            fontFamily: "'Cinzel', serif",
                                        }}
                                    >
                                        Nicht interessiert
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Buttons für offer_detail phase - GRÖSSER */}
                        {phase === 'offer_detail' && !hasMoreText && selectedOffer && (
                            <div className='space-y-4'>
                                <div className='flex gap-6'>
                                    <button
                                        onClick={handleAccept}
                                        disabled={loading}
                                        className='flex-1 py-4 rounded-lg border-2 font-bold text-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50'
                                        style={{
                                            background: 'linear-gradient(180deg, #2d6e3a 0%, #1e4d28 100%)',
                                            color: '#fff',
                                            borderColor: '#15381d',
                                            fontFamily: "'Cinzel', serif",
                                        }}
                                    >
                                        {loading ? 'Wird angenommen...' : 'Deal annehmen'}
                                    </button>
                                    <button
                                        onClick={handleDecline}
                                        disabled={loading}
                                        className='flex-1 py-4 rounded-lg border-2 font-bold text-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50'
                                        style={{
                                            background: 'linear-gradient(180deg, #8a2418 0%, #6b1c12 100%)',
                                            color: '#fff',
                                            borderColor: '#4d130d',
                                            fontFamily: "'Cinzel', serif",
                                        }}
                                    >
                                        {loading ? 'Wird abgelehnt...' : 'Ablehnen'}
                                    </button>
                                </div>
                                <button
                                    onClick={handleBack}
                                    disabled={loading}
                                    className='py-3 px-6 rounded-lg border-2 font-bold text-base transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50'
                                    style={{
                                        background: 'transparent',
                                        color: '#f4e4b8',
                                        borderColor: '#8B6914',
                                        fontFamily: "'Cinzel', serif",
                                    }}
                                >
                                    ← Zurück zur Übersicht
                                </button>
                            </div>
                        )}

                        {/* Button für max_reached phase */}
                        {phase === 'max_reached' && !hasMoreText && (
                            <div className='flex justify-center'>
                                <button
                                    onClick={onClose}
                                    className='py-4 px-12 rounded-lg border-2 font-bold text-lg transition-all hover:scale-[1.02] active:scale-[0.98]'
                                    style={{
                                        background: 'linear-gradient(180deg, #8B6914 0%, #5c3317 100%)',
                                        color: '#f4e4b8',
                                        borderColor: '#5c3317',
                                        fontFamily: "'Cinzel', serif",
                                    }}
                                >
                                    Verstanden
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
