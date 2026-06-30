'use client';

import { SchmuggelAuftrag, RisikoStufe } from '@/app/types/schmuggel';
import { Coins, TrendingUp, MapPin, Package } from 'lucide-react';

interface SchmuggelAngebotKarteProps {
    auftrag: SchmuggelAuftrag;
    onClick: () => void;
}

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

export default function SchmuggelAngebotKarte({ auftrag, onClick }: SchmuggelAngebotKarteProps) {
    const config = RISIKO_CONFIG[auftrag.risikoStufe];

    return (
        <button
            onClick={onClick}
            className='relative w-full text-left transition-all hover:scale-[1.02] active:scale-[0.98] group'
        >
            {/* Pergament-Hintergrund mit Goldrand - GRÖSSER */}
            <div
                className='relative rounded-lg p-6 border-2'
                style={{
                    background: 'radial-gradient(ellipse at center, #f4e4b8 0%, #e8d5a0 100%)',
                    borderColor: '#8B6914',
                    boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
                }}
            >
                {/* Risiko-Badge oben rechts - GRÖSSER */}
                <div
                    className='absolute -top-3 -right-3 px-4 py-2 rounded-full border-2 font-bold text-base shadow-lg'
                    style={{
                        backgroundColor: config.color,
                        borderColor: config.borderColor,
                        color: '#fff',
                        textShadow: '0 1px 2px rgba(0,0,0,0.4)',
                    }}
                >
                    {config.badge} {config.label}
                </div>

                {/* Belohnung - GRÖSSER */}
                <div className='flex items-center gap-3 mb-4'>
                    <Coins className='w-8 h-8 text-amber-600' />
                    <span className='text-3xl font-bold text-amber-700'>{auftrag.belohnung.toLocaleString()} ₮</span>
                </div>

                {/* Details - GRÖSSER */}
                <div className='space-y-3 text-lg' style={{ color: '#2c1810' }}>
                    <div className='flex items-center gap-3'>
                        <MapPin className='w-6 h-6' />
                        <span>
                            Von {HAFEN_NAMEN[auftrag.vonHafenId] || `Hafen ${auftrag.vonHafenId}`} → {HAFEN_NAMEN[auftrag.zielHafenId] || `Hafen ${auftrag.zielHafenId}`}
                        </span>
                    </div>
                    <div className='flex items-center gap-3'>
                        <Package className='w-6 h-6' />
                        <span>{auftrag.warenMengeKg} kg Schmuggelware</span>
                    </div>
                </div>

                {/* Hover-Hinweis - GRÖSSER */}
                <div className='mt-4 text-sm opacity-0 group-hover:opacity-100 transition-opacity text-center' style={{ color: '#5c3317' }}>
                    Klicken für Details →
                </div>
            </div>
        </button>
    );
}
