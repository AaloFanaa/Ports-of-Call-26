'use client';

import { useState, useEffect } from 'react';
import { useWeltZustand } from '@/app/hooks/useWeltZustand';
import { Coins } from 'lucide-react';
import { cn } from '@sglara/cn';

export default function MitspielerInformationen() {
    const weltZustand = useWeltZustand(false);
    const [myNumber, setMyNumber] = useState<number | null>(null);

    useEffect(() => {
        const saved = sessionStorage.getItem('spieler-session');
        if (saved) {
            const data = JSON.parse(saved);
            setMyNumber(data.reedereiNummer);
        }
    }, []);

    const sortedReedereien = [...(weltZustand?.reedereien || [])].sort((a, b) => (b.taler || 0) - (a.taler || 0));

    return (
        <div className='flex flex-col h-full'>
            <div className='px-6 py-2 border-b bg-cream-50 border-wood-500'>
                <span className='text-[10px] font-bold text-wood-600 uppercase tracking-widest'>Rangliste</span>
            </div>
            <div className='flex-1 overflow-y-auto'>
                {sortedReedereien.length === 0 ? (
                    <div className='p-6 text-center text-gray-500'>
                        <span className='text-xs'>Keine Spieler vorhanden</span>
                    </div>
                ) : (
                    <div className='divide-y divide-gray-200'>
                        {sortedReedereien.map((reederei, index) => (
                            <div
                                key={reederei.nummer}
                                className={cn('flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors', myNumber === reederei.nummer && 'bg-blue-50')}>
                                <div className='flex items-center justify-center w-8 font-bold'>
                                    <span className='text-sm text-gray-400'>#{index + 1}</span>
                                </div>
                                <div className='flex-1 min-w-0'>
                                    <div className='flex items-center gap-2'>
                                        <span className='text-sm font-semibold text-gray-800 truncate'>{reederei.reedereiName}</span>
                                        {myNumber === reederei.nummer && <span className='text-xs px-2 py-0.5 bg-blue-200 text-blue-800 rounded font-semibold'>Du</span>}
                                    </div>
                                    <span className='text-[10px] text-gray-500'>{reederei.inhaberName}</span>
                                </div>
                                <div className='flex items-center gap-2 shrink-0'>
                                    <Coins size={16} className='text-yellow-600' />
                                    <span className='text-sm font-bold text-yellow-700'>{reederei.taler?.toLocaleString()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
