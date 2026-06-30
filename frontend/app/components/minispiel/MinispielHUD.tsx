import React from 'react';
import { MinispielModus } from './useMinispielPhysics';

interface MinispielHUDProps {
    schiffName: string;
    zustand: number;
    hafenName: string;
    modus: MinispielModus;
    onAbbrechen: () => void;
}

export default function MinispielHUD({ schiffName, zustand, hafenName, modus, onAbbrechen }: MinispielHUDProps) {
    const zustandFarbe = zustand > 60 ? '#22c55e' : zustand > 30 ? '#f59e0b' : '#ef4444';
    const zustandTextFarbe = zustand > 60 ? 'text-green-400' : zustand > 30 ? 'text-yellow-400' : 'text-red-400';

    return (
        <div
            className='bg-gradient-to-b from-[#0a1628]/95 to-[#0a1628]/80 p-4 rounded-lg border-2 border-[#c9a84c] shadow-2xl'
            style={{ width: '1000px' }}>
            <div className='max-w-full'>
                <div className='flex items-center justify-between mb-3'>
                    <div className='flex items-center gap-3'>
                        <span className='text-3xl'>🚢</span>
                        <div>
                            <div className='text-[#c9a84c] font-bold text-lg'>{schiffName}</div>
                            <div className='text-sm text-gray-300'>
                                ⚓ {modus === 'einfahren' ? 'Einfahrt' : 'Ausfahrt'} <span className='font-semibold'>{hafenName}</span>
                            </div>
                        </div>
                    </div>

                    <div className='flex items-center gap-4'>
                        <button
                            onClick={onAbbrechen}
                            className='px-4 py-2 rounded bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-all shadow-lg'>
                            ✕ Abbrechen
                        </button>
                    </div>
                </div>

                {/* Zustandsbalken */}
                <div className='mb-3 bg-[#0a1628]/80 rounded-lg p-3 border border-[#1a4a7a]'>
                    <div className='flex items-center justify-between mb-2'>
                        <span className='text-xs text-gray-400 font-semibold uppercase tracking-wide'>Schiffszustand</span>
                        <span className={`text-lg font-bold ${zustandTextFarbe}`}>{Math.round(zustand)}%</span>
                    </div>
                    <div className='w-full bg-gray-700/50 rounded-full h-3 overflow-hidden border border-gray-600'>
                        <div
                            className='h-full transition-all duration-300 rounded-full shadow-lg'
                            style={{
                                width: `${zustand}%`,
                                backgroundColor: zustandFarbe,
                                boxShadow: `0 0 10px ${zustandFarbe}`,
                            }}
                        />
                    </div>
                </div>

                {/* Steuerungshinweise */}
                <div className='bg-[#1a4a7a]/50 rounded-lg px-4 py-2 text-xs text-gray-300 border border-[#1a4a7a]'>
                    <div className='flex justify-center gap-8'>
                        <span className='font-semibold'>W Vorwärts</span>
                        <span className='font-semibold'>S Rückwärts</span>
                        <span className='font-semibold'>A Links</span>
                        <span className='font-semibold'>D Rechts</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
