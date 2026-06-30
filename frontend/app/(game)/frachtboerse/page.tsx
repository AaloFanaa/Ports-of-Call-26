'use client';

import { useEffect, useState } from 'react';
import { useWeltZustand } from '@/app/hooks/useWeltZustand';
import {
    getFrachtboerseZustand,
    frachtboerseSlotAktualisieren,
    frachtboerseAuftragAnnehmen,
    frachtboerseAuftragAbschliessen,
    frachtboerseAuftragAbbrechen,
} from '@/app/lib/frachtboerseApi';
import { AuftragSlotDto, FrachtboerseZustandDto, Schwierigkeit } from '@/app/types/frachtboerse';
import { Package, RefreshCw, CheckCircle, XCircle, Coins, TrendingUp, TrendingDown, Ship, Weight, AlertCircle, Anchor } from 'lucide-react';
import { cn } from '@sglara/cn';
import Head from 'next/head';

const SCHWIERIGKEIT_CONFIG = {
    LEICHT: {
        label: 'Leicht',
        seal: '🟢',
        sealColor: '#22c55e',
    },
    MITTEL: {
        label: 'Mittel',
        seal: '🟡',
        sealColor: '#eab308',
    },
    SCHWER: {
        label: 'Schwer',
        seal: '🔴',
        sealColor: '#ef4444',
    },
};

interface SlotCardProps {
    slot: AuftragSlotDto;
    sessionId: string;
    reedereiNummer: number;
    onRefresh: () => void;
}

// Aktualisierungen als Punkte anzeigen
function AktualisierungenAnzeige({ aktualisierungen }: { aktualisierungen: number }) {
    return (
        <div className='flex gap-1.5 items-center'>
            {[0, 1, 2].map((i) => (
                <div
                    key={i}
                    className='w-3 h-3 rounded-full border-2'
                    style={{
                        backgroundColor: i < aktualisierungen ? '#5c3317' : 'transparent',
                        borderColor: '#5c3317',
                    }}
                />
            ))}
        </div>
    );
}

function SlotCard({ slot, sessionId, reedereiNummer, onRefresh }: SlotCardProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedSchiff, setSelectedSchiff] = useState<number | null>(null);

    const weltZustand = useWeltZustand(true);
    const reederei = weltZustand?.reedereien?.[0];
    const auftrag = slot.auftrag;
    const config = SCHWIERIGKEIT_CONFIG[slot.schwierigkeit as Schwierigkeit];

    const handleAktualisieren = async () => {
        setLoading(true);
        setError(null);
        try {
            await frachtboerseSlotAktualisieren(sessionId, reedereiNummer, slot.schwierigkeit);
            await onRefresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Fehler beim Aktualisieren');
        } finally {
            setLoading(false);
        }
    };

    const handleAnnehmen = async () => {
        if (!auftrag?.id) return;
        setLoading(true);
        setError(null);
        try {
            await frachtboerseAuftragAnnehmen(sessionId, reedereiNummer, auftrag.id);
            await onRefresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Fehler');
        } finally {
            setLoading(false);
        }
    };

    const handleAbschliessen = async () => {
        if (!auftrag?.id || !selectedSchiff) return;
        setLoading(true);
        setError(null);
        try {
            await frachtboerseAuftragAbschliessen(sessionId, reedereiNummer, auftrag.id, selectedSchiff);
            await onRefresh();
            setSelectedSchiff(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Fehler');
        } finally {
            setLoading(false);
        }
    };

    const handleAbbrechen = async () => {
        if (!auftrag?.id) return;
        setLoading(true);
        setError(null);
        try {
            await frachtboerseAuftragAbbrechen(sessionId, reedereiNummer, auftrag.id);
            await onRefresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Fehler');
        } finally {
            setLoading(false);
        }
    };

    const imZielhafen = auftrag && reederei?.schiffe?.some((s) => s.hafen === auftrag.zielHafenId);
    const schiffeImZielhafen = reederei?.schiffe?.filter((s) => s.hafen === auftrag?.zielHafenId) || [];

    // Schriftrollen-Style
    const scrollStyle = {
        background: 'radial-gradient(ellipse at center, #f4e4b8 0%, #e8d5a0 100%)',
        border: '2px solid #8B6914',
        boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
        color: '#2c1810',
    };

    const rollstabStyle = {
        height: '20px',
        background: 'linear-gradient(180deg, #8B6914 0%, #5c3317 50%, #8B6914 100%)',
        borderRadius: '10px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.5)',
        margin: '-1px -8px',
    };

    const buttonBaseStyle = {
        background: 'linear-gradient(180deg, #8B6914 0%, #5c3317 100%)',
        color: '#f4e4b8',
        border: '2px solid #3d1f0a',
        fontFamily: "'Cinzel', serif",
        padding: '8px 16px',
        borderRadius: '4px',
        cursor: 'pointer',
        boxShadow: '0 2px 4px rgba(0,0,0,0.4)',
    };

    const buttonGreenStyle = {
        background: 'linear-gradient(180deg, #16a34a 0%, #166534 100%)',
        color: '#f4e4b8',
        border: '2px solid #14532d',
        fontFamily: "'Cinzel', serif",
        padding: '8px 16px',
        borderRadius: '4px',
        cursor: 'pointer',
        boxShadow: '0 2px 4px rgba(0,0,0,0.4)',
    };

    const buttonRedStyle = {
        background: 'linear-gradient(180deg, #dc2626 0%, #991b1b 100%)',
        color: '#f4e4b8',
        border: '2px solid #7f1d1d',
        fontFamily: "'Cinzel', serif",
        padding: '8px 16px',
        borderRadius: '4px',
        cursor: 'pointer',
        boxShadow: '0 2px 4px rgba(0,0,0,0.4)',
    };

    return (
        <div className='relative' style={{ padding: '8px' }}>
            {/* Oberer Rollstab */}
            <div style={rollstabStyle}></div>

            {/* Schriftrolle */}
            <div style={scrollStyle} className='p-6'>
                {/* Header mit Siegel */}
                <div className='flex items-start justify-between mb-4'>
                    <div className='flex items-center gap-3'>
                        <span style={{ fontSize: '32px' }}>{config.seal}</span>
                        <div>
                            <h3 style={{ fontFamily: "'Cinzel', serif", fontSize: '20px', fontWeight: 'bold', color: '#2c1810' }}>
                                {config.label}
                            </h3>
                            <div className='flex items-center gap-2 mt-1'>
                                <AktualisierungenAnzeige aktualisierungen={slot.aktualisierungen} />
                                <span style={{ fontSize: '10px', color: '#5c3317' }}>
                                    {slot.aktualisierungen}/3 verwendet
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className='space-y-4 min-h-[450px] flex flex-col'>
                    {!auftrag ? (
                        <div className='flex-1 flex flex-col items-center justify-center text-center space-y-4'>
                            <Package size={48} style={{ color: '#8B6914', opacity: 0.4 }} />
                            <div>
                                <p style={{ fontSize: '14px', fontWeight: '600', color: '#5c3317' }}>Kein Auftrag vorhanden</p>
                                <p style={{ fontSize: '12px', color: '#8B6914', marginTop: '4px' }}>
                                    Klicke auf &quot;Generieren&quot; für einen neuen Auftrag
                                </p>
                            </div>
                            {slot.aktualisierungen < 3 && (
                                <button
                                    onClick={handleAktualisieren}
                                    disabled={loading}
                                    style={buttonBaseStyle}
                                    className='disabled:opacity-50 hover:opacity-90 transition-opacity w-full'>
                                    <RefreshCw size={16} className={cn('inline mr-2', loading ? 'animate-spin' : '')} />
                                    {loading ? 'Generiere...' : 'Auftrag generieren'}
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            {/* Status Badge */}
                            <div className='flex items-center justify-between'>
                                <span
                                    className='inline-block px-3 py-1 rounded text-xs font-bold uppercase'
                                    style={{
                                        backgroundColor: auftrag.status === 'VERFUEGBAR' ? '#dbeafe' : auftrag.status === 'ANGENOMMEN' ? '#dcfce7' : '#f3f4f6',
                                        color: auftrag.status === 'VERFUEGBAR' ? '#1e40af' : auftrag.status === 'ANGENOMMEN' ? '#166534' : '#4b5563',
                                    }}>
                                    {auftrag.status === 'VERFUEGBAR' ? 'Verfügbar' : auftrag.status === 'ANGENOMMEN' ? 'Angenommen' : 'Abgeschlossen'}
                                </span>
                                <div className='flex items-center gap-1' style={{ fontSize: '18px', fontWeight: 'bold', color: '#ca8a04' }}>
                                    <Coins size={18} />
                                    <span>{auftrag.belohnung.toLocaleString()}</span>
                                </div>
                            </div>

                            {/* Beschreibung */}
                            <div
                                className='rounded p-3'
                                style={{ backgroundColor: 'rgba(139, 105, 20, 0.1)', border: '1px solid #8B6914' }}>
                                <p style={{ fontSize: '14px', lineHeight: '1.5', fontStyle: 'italic' }}>{auftrag.beschreibung}</p>
                            </div>

                            {/* Details Grid */}
                            <div className='grid grid-cols-2 gap-3'>
                                <div className='rounded p-3' style={{ backgroundColor: 'rgba(139, 105, 20, 0.1)', border: '1px solid #8B6914' }}>
                                    <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#5c3317', textTransform: 'uppercase', marginBottom: '4px' }}>
                                        Zielhafen
                                    </div>
                                    <p style={{ fontSize: '14px', fontWeight: 'bold' }}>{auftrag.zielHafenName}</p>
                                </div>
                                <div className='rounded p-3' style={{ backgroundColor: 'rgba(139, 105, 20, 0.1)', border: '1px solid #8B6914' }}>
                                    <div className='flex items-center gap-1' style={{ fontSize: '10px', fontWeight: 'bold', color: '#5c3317', textTransform: 'uppercase', marginBottom: '4px' }}>
                                        <Weight size={10} />
                                        <span>Gewicht</span>
                                    </div>
                                    <p style={{ fontSize: '14px', fontWeight: 'bold' }}>{auftrag.gesamtGewicht}t</p>
                                </div>
                            </div>

                            {/* Güter */}
                            <div className='rounded p-3' style={{ backgroundColor: 'rgba(139, 105, 20, 0.1)', border: '1px solid #8B6914' }}>
                                <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#5c3317', textTransform: 'uppercase', marginBottom: '8px' }}>
                                    Benötigte Güter
                                </div>
                                <div className='flex flex-wrap gap-2'>
                                    {auftrag.benoetigteGueter.map((gut, idx) => (
                                        <span
                                            key={idx}
                                            className='px-2 py-1 rounded text-xs font-semibold'
                                            style={{ backgroundColor: '#f4e4b8', border: '1px solid #8B6914' }}>
                                            {gut.menge}t {gut.gutName}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Belohnung/Strafe */}
                            <div className='grid grid-cols-2 gap-3'>
                                <div className='rounded p-3' style={{ backgroundColor: '#dcfce7', border: '1px solid #16a34a' }}>
                                    <div className='flex items-center gap-1' style={{ fontSize: '10px', fontWeight: 'bold', color: '#166534', textTransform: 'uppercase', marginBottom: '4px' }}>
                                        <TrendingUp size={10} />
                                        <span>Belohnung</span>
                                    </div>
                                    <div className='flex items-center gap-1' style={{ fontSize: '16px', fontWeight: 'bold', color: '#166534' }}>
                                        <Coins size={14} />
                                        <span>{auftrag.belohnung.toLocaleString()}</span>
                                    </div>
                                </div>
                                <div className='rounded p-3' style={{ backgroundColor: '#fee2e2', border: '1px solid #dc2626' }}>
                                    <div className='flex items-center gap-1' style={{ fontSize: '10px', fontWeight: 'bold', color: '#991b1b', textTransform: 'uppercase', marginBottom: '4px' }}>
                                        <TrendingDown size={10} />
                                        <span>Strafe</span>
                                    </div>
                                    <div className='flex items-center gap-1' style={{ fontSize: '16px', fontWeight: 'bold', color: '#991b1b' }}>
                                        <Coins size={14} />
                                        <span>{auftrag.strafe.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Error Message */}
                            {error && (
                                <div className='rounded p-3 flex items-start gap-2' style={{ backgroundColor: '#fee2e2', border: '1px solid #dc2626' }}>
                                    <AlertCircle size={16} style={{ color: '#dc2626', marginTop: '2px', flexShrink: 0 }} />
                                    <p style={{ fontSize: '12px', color: '#991b1b' }}>{error}</p>
                                </div>
                            )}

                            {/* Actions */}
                            <div className='space-y-2 mt-auto'>
                                {auftrag.status === 'VERFUEGBAR' && (
                                    <>
                                        {auftrag.kannAktualisieren && (
                                            <button
                                                onClick={handleAktualisieren}
                                                disabled={loading}
                                                style={buttonBaseStyle}
                                                className='w-full disabled:opacity-50 hover:opacity-90 transition-opacity'>
                                                <RefreshCw size={16} className={cn('inline mr-2', loading && 'animate-spin')} />
                                                Aktualisieren ({3 - slot.aktualisierungen} übrig)
                                            </button>
                                        )}
                                        <button
                                            onClick={handleAnnehmen}
                                            disabled={loading}
                                            style={buttonGreenStyle}
                                            className='w-full disabled:opacity-50 hover:opacity-90 transition-opacity'>
                                            <CheckCircle size={16} className='inline mr-2' />
                                            {auftrag.mussAnnehmen ? '⚠️ Zwingend annehmen!' : 'Auftrag annehmen'}
                                        </button>
                                    </>
                                )}

                                {auftrag.status === 'ANGENOMMEN' && (
                                    <>
                                        {imZielhafen ? (
                                            <div className='space-y-2'>
                                                <select
                                                    onChange={(e) => setSelectedSchiff(e.target.value ? parseInt(e.target.value) : null)}
                                                    value={selectedSchiff || ''}
                                                    className='w-full px-3 py-2 text-sm rounded focus:outline-none'
                                                    style={{ backgroundColor: '#f4e4b8', border: '2px solid #8B6914' }}
                                                    disabled={loading}>
                                                    <option value=''>Schiff wählen...</option>
                                                    {schiffeImZielhafen.map((s) => (
                                                        <option key={s.nummer} value={s.nummer}>
                                                            {s.schiffName} ({s.kapazitaet}t)
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    onClick={handleAbschliessen}
                                                    disabled={loading || !selectedSchiff}
                                                    style={buttonGreenStyle}
                                                    className='w-full disabled:opacity-50 hover:opacity-90 transition-opacity'>
                                                    <CheckCircle size={16} className='inline mr-2' />
                                                    Auftrag abschließen
                                                </button>
                                            </div>
                                        ) : (
                                            <div className='rounded p-3 text-center' style={{ backgroundColor: '#dbeafe', border: '1px solid #3b82f6' }}>
                                                <Ship size={16} className='inline mr-2' style={{ color: '#1e40af' }} />
                                                <span style={{ fontSize: '12px', color: '#1e40af', fontWeight: '500' }}>
                                                    Navigiere zum {auftrag.zielHafenName}er Hafen
                                                </span>
                                            </div>
                                        )}
                                        <button
                                            onClick={handleAbbrechen}
                                            disabled={loading}
                                            style={buttonRedStyle}
                                            className='w-full disabled:opacity-50 hover:opacity-90 transition-opacity'>
                                            <XCircle size={16} className='inline mr-2' />
                                            Abbrechen (Strafe: {auftrag.strafe.toLocaleString()})
                                        </button>
                                    </>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Unterer Rollstab */}
            <div style={rollstabStyle}></div>
        </div>
    );
}

export default function FrachtboersePage() {
    const [zustand, setZustand] = useState<FrachtboerseZustandDto | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [reedereiNummer, setReedereiNummer] = useState<number | null>(null);

    useEffect(() => {
        const saved = sessionStorage.getItem('spieler-session');
        if (saved) {
            const data = JSON.parse(saved);
            setSessionId(data.sessionId);
            setReedereiNummer(data.reedereiNummer);
        }
    }, []);

    const laden = async () => {
        if (!sessionId || !reedereiNummer) return;
        setLoading(true);
        setError(null);
        try {
            const data = await getFrachtboerseZustand(sessionId, reedereiNummer);
            setZustand(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Fehler beim Laden');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (sessionId && reedereiNummer) {
            laden();
        }
    }, [sessionId, reedereiNummer]);

    // Holzbrett-Hintergrund Style (vertikale Bretter)
    const woodBackgroundStyle = {
        backgroundColor: '#3d1f0a',
        backgroundImage: `
            repeating-linear-gradient(
                90deg,
                transparent 0px,
                transparent 120px,
                rgba(0,0,0,0.15) 120px,
                rgba(0,0,0,0.15) 123px,
                transparent 123px,
                transparent 240px
            ),
            repeating-linear-gradient(
                0deg,
                transparent 0px,
                transparent 4px,
                rgba(255,255,255,0.02) 4px,
                rgba(255,255,255,0.02) 5px
            )
        `,
        minHeight: '100vh',
    };

    const holztafelStyle = {
        background: 'linear-gradient(180deg, #5c3317 0%, #3d1f0a 50%, #5c3317 100%)',
        border: '3px solid #8B6914',
        borderRadius: '8px',
        padding: '16px 32px',
        boxShadow: '0 8px 16px rgba(0,0,0,0.5)',
        textAlign: 'center' as const,
        fontFamily: "'Cinzel Decorative', serif",
        fontSize: '36px',
        fontWeight: 'bold',
        color: '#f4e4b8',
        textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
    };

    if (loading && !zustand) {
        return (
            <div style={woodBackgroundStyle} className='p-8 flex items-center justify-center'>
                <div className='text-center'>
                    <RefreshCw size={48} className='animate-spin mx-auto mb-4' style={{ color: '#f4e4b8' }} />
                    <p style={{ color: '#f4e4b8', fontWeight: '500' }}>Lade Frachtbörse...</p>
                </div>
            </div>
        );
    }

    if (error && !zustand) {
        return (
            <div style={woodBackgroundStyle} className='p-8'>
                <div className='max-w-md mx-auto rounded-lg p-6 text-center' style={{ backgroundColor: '#fee2e2', border: '2px solid #dc2626' }}>
                    <AlertCircle size={48} className='mx-auto mb-4' style={{ color: '#dc2626' }} />
                    <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#7f1d1d', marginBottom: '8px' }}>Fehler beim Laden</h2>
                    <p style={{ color: '#991b1b', marginBottom: '16px' }}>{error}</p>
                    <button
                        onClick={laden}
                        style={{
                            background: 'linear-gradient(180deg, #dc2626 0%, #991b1b 100%)',
                            color: '#f4e4b8',
                            border: '2px solid #7f1d1d',
                            padding: '10px 24px',
                            borderRadius: '4px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                        }}
                        className='hover:opacity-90 transition-opacity'>
                        Erneut versuchen
                    </button>
                </div>
            </div>
        );
    }

    const sortedSlots =
        zustand?.slots.sort((a, b) => {
            const order = { LEICHT: 1, MITTEL: 2, SCHWER: 3 };
            return order[a.schwierigkeit as Schwierigkeit] - order[b.schwierigkeit as Schwierigkeit];
        }) || [];

    return (
        <>
            <Head>
                <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Cinzel+Decorative:wght@400;700&display=swap" rel="stylesheet" />
            </Head>
            <div style={woodBackgroundStyle} className='p-8'>
                <div className='max-w-[1600px] mx-auto'>
                    {/* Header - Holztafel */}
                    <div className='mb-12 flex justify-center'>
                        <div style={holztafelStyle}>
                            <Anchor className='inline mr-3' size={36} />
                            Frachtbörse
                        </div>
                    </div>

                    {/* 3 Schriftrollen nebeneinander */}
                    <div className='grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12'>
                        {sortedSlots.map((slot) => (
                            <SlotCard key={slot.id} slot={slot} sessionId={sessionId!} reedereiNummer={reedereiNummer!} onRefresh={laden} />
                        ))}
                    </div>

                    {/* Info Box - Kleine Schriftrolle */}
                    <div className='max-w-3xl mx-auto' style={{ padding: '8px' }}>
                        {/* Oberer Rollstab */}
                        <div
                            style={{
                                height: '16px',
                                background: 'linear-gradient(180deg, #8B6914 0%, #5c3317 50%, #8B6914 100%)',
                                borderRadius: '8px',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.5)',
                                margin: '-1px -8px',
                            }}></div>

                        <div
                            style={{
                                background: 'radial-gradient(ellipse at center, #f4e4b8 0%, #e8d5a0 100%)',
                                border: '2px solid #8B6914',
                                boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
                                padding: '24px',
                            }}>
                            <h3
                                style={{
                                    fontFamily: "'Cinzel', serif",
                                    fontSize: '14px',
                                    fontWeight: 'bold',
                                    color: '#2c1810',
                                    textTransform: 'uppercase',
                                    marginBottom: '12px',
                                }}
                                className='flex items-center gap-2'>
                                <AlertCircle size={16} />
                                Wie funktioniert die Frachtbörse?
                            </h3>
                            <ul className='space-y-2' style={{ fontSize: '13px', color: '#2c1810' }}>
                                <li className='flex items-start gap-2'>
                                    <span style={{ color: '#8B6914', fontWeight: 'bold' }}>•</span>
                                    <span>Jeder Slot kann bis zu 3x aktualisiert werden</span>
                                </li>
                                <li className='flex items-start gap-2'>
                                    <span style={{ color: '#8B6914', fontWeight: 'bold' }}>•</span>
                                    <span>Nach 3 Aktualisierungen muss der Auftrag zwingend angenommen werden</span>
                                </li>
                                <li className='flex items-start gap-2'>
                                    <span style={{ color: '#8B6914', fontWeight: 'bold' }}>•</span>
                                    <span>Du kannst nur einen aktiven Auftrag gleichzeitig haben</span>
                                </li>
                                <li className='flex items-start gap-2'>
                                    <span style={{ color: '#8B6914', fontWeight: 'bold' }}>•</span>
                                    <span>Dein Schiff muss genug Kapazität für das Gesamtgewicht haben</span>
                                </li>
                                <li className='flex items-start gap-2'>
                                    <span style={{ color: '#8B6914', fontWeight: 'bold' }}>•</span>
                                    <span>Navigiere zum Zielhafen und schließe den Auftrag ab um die Belohnung zu erhalten</span>
                                </li>
                                <li className='flex items-start gap-2'>
                                    <span style={{ color: '#8B6914', fontWeight: 'bold' }}>•</span>
                                    <span style={{ fontWeight: '600' }}>Bei Abbruch wird die Strafe von deinen Talern abgezogen!</span>
                                </li>
                            </ul>
                        </div>

                        {/* Unterer Rollstab */}
                        <div
                            style={{
                                height: '16px',
                                background: 'linear-gradient(180deg, #8B6914 0%, #5c3317 50%, #8B6914 100%)',
                                borderRadius: '8px',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.5)',
                                margin: '-1px -8px',
                            }}></div>
                    </div>
                </div>
            </div>
        </>
    );
}
