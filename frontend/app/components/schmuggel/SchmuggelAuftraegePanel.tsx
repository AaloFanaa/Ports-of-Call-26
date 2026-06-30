'use client';

import { useState, useEffect } from 'react';
import { useWeltZustand } from '@/app/hooks/useWeltZustand';
import { getAktiveSchmuggelAuftraege } from '@/app/lib/actions';
import { SchmuggelAuftrag, RisikoStufe } from '@/app/types/schmuggel';
import { Lock, MapPin, Package, Clock, AlertTriangle } from 'lucide-react';

const MAX_AUFTRAEGE = 3;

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

const RISIKO_CONFIG = {
    [RisikoStufe.GERING]: {
        label: 'Gering',
        badge: '🟢',
        color: '#22c55e',
        borderColor: '#16a34a',
    },
    [RisikoStufe.MITTEL]: {
        label: 'Mittel',
        badge: '🟡',
        color: '#eab308',
        borderColor: '#ca8a04',
    },
    [RisikoStufe.HOCH]: {
        label: 'Hoch',
        badge: '🟠',
        color: '#f97316',
        borderColor: '#ea580c',
    },
    [RisikoStufe.SEHR_HOCH]: {
        label: 'Sehr Hoch',
        badge: '🔴',
        color: '#ef4444',
        borderColor: '#dc2626',
    },
};

export default function SchmuggelAuftraegePanel() {
    const weltZustand = useWeltZustand(true);
    const [auftraege, setAuftraege] = useState<SchmuggelAuftrag[]>([]);
    const [loading, setLoading] = useState(true);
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

    const ladeAuftraege = async () => {
        if (!sessionId || reedereiNummer === null) return;

        try {
            const result = await getAktiveSchmuggelAuftraege(sessionId, reedereiNummer);
            setAuftraege(result || []);
        } catch (error) {
            console.error('Fehler beim Laden der Schmuggel-Aufträge:', error);
            setAuftraege([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        ladeAuftraege();
        // Reload alle 5 Sekunden (live update)
        const interval = setInterval(ladeAuftraege, 5000);
        return () => clearInterval(interval);
    }, [sessionId, reedereiNummer]);

    const aktuellerTag = weltZustand?.aktuellerTag || 0;

    if (loading) {
        return <div className='p-4 text-wood-500 text-sm italic'>Lade geheime Aufträge...</div>;
    }

    return (
        <div className='flex flex-col'>
            {/* Header */}
            <div className='border-b border-wood-500'>
                <div className='px-6 py-2 border-b bg-cream-50 border-wood-500 flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                        <Lock size={14} className='text-wood-600' />
                        <span className='text-[10px] font-bold text-wood-600 uppercase tracking-widest'>Geheime Aufträge</span>
                    </div>
                    <span className='text-xs font-bold text-wood-900'>({auftraege.length}/{MAX_AUFTRAEGE})</span>
                </div>
            </div>

            {/* Aufträge Liste */}
            <div className='p-4 space-y-3 bg-cream-50'>
                {auftraege.length === 0 ? (
                    <div className='text-sm text-wood-600 italic text-center py-6'>
                        Du hast aktuell keine Schmuggelaufträge.
                        <br />
                        El Patrón meldet sich sicher bald...
                    </div>
                ) : (
                    auftraege.map((auftrag) => {
                        const config = RISIKO_CONFIG[auftrag.risikoStufe];
                        const vonHafen = HAFEN_NAMEN[auftrag.vonHafenId] || `Hafen ${auftrag.vonHafenId}`;
                        const zielHafen = HAFEN_NAMEN[auftrag.zielHafenId] || `Hafen ${auftrag.zielHafenId}`;
                        const verbleibendeTage = (auftrag.frist || 0) - aktuellerTag;
                        const istKritisch = verbleibendeTage < 10;

                        return (
                            <div
                                key={auftrag.id}
                                className='relative rounded-lg p-3 border-2'
                                style={{
                                    background: 'radial-gradient(ellipse at center, #f4e4b8 0%, #e8d5a0 100%)',
                                    borderColor: '#8B6914',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                                }}
                            >
                                {/* Risiko-Badge */}
                                <div
                                    className='absolute -top-2 -right-2 px-2 py-1 rounded-full border-2 font-bold text-xs shadow-md'
                                    style={{
                                        backgroundColor: config.color,
                                        borderColor: config.borderColor,
                                        color: '#fff',
                                        textShadow: '0 1px 2px rgba(0,0,0,0.4)',
                                    }}
                                >
                                    {config.badge} {config.label}
                                </div>

                                {/* Route */}
                                <div className='flex items-center gap-2 mb-2'>
                                    <MapPin className='w-4 h-4 text-wood-700' />
                                    <span className='font-bold text-wood-900 text-sm'>
                                        {vonHafen} → {zielHafen}
                                    </span>
                                </div>

                                {/* Details */}
                                <div className='space-y-1 text-xs text-wood-800'>
                                    <div className='flex items-center gap-2'>
                                        <Package className='w-3 h-3' />
                                        <span>{auftrag.warenMengeKg} kg · {auftrag.belohnung.toLocaleString()} Taler</span>
                                    </div>

                                    <div className='flex items-center gap-2'>
                                        <Clock className='w-3 h-3' />
                                        <span className={istKritisch ? 'text-red-700 font-bold' : ''}>
                                            {istKritisch && <AlertTriangle className='w-3 h-3 inline mr-1' />}
                                            Frist: {verbleibendeTage} Tage
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}

                {/* Hinweise */}
                {auftraege.length < MAX_AUFTRAEGE && auftraege.length > 0 && (
                    <div className='text-xs text-wood-600 text-center pt-2 border-t border-wood-300'>
                        Du kannst noch {MAX_AUFTRAEGE - auftraege.length} Auftrag{MAX_AUFTRAEGE - auftraege.length !== 1 ? 'e' : ''} annehmen.
                    </div>
                )}

                {auftraege.length === MAX_AUFTRAEGE && (
                    <div className='text-xs text-red-700 font-bold text-center pt-2 border-t border-wood-300 flex items-center justify-center gap-1'>
                        <Lock className='w-3 h-3' />
                        Versteck voll — keine neuen Aufträge möglich
                    </div>
                )}
            </div>
        </div>
    );
}
