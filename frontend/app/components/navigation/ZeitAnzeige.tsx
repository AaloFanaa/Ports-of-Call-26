'use client';

import { useWeltZustand } from '@/app/hooks/useWeltZustand';

export default function ZeitAnzeige() {
    const weltZustand = useWeltZustand();

    if (!weltZustand) {
        return (
            <div className='w-full h-full flex items-center justify-center game-panel-bg game-text-secondary italic text-xs'>
                Navigationsinstrumente werden kalibriert...
            </div>
        );
    }

    const stunde = weltZustand.tickZaehler % 24;
    const tag = weltZustand.aktuellerTag;

    // 360 degrees / 24 hours = 15 degrees per tick
    const rotation = stunde * 15;

    return (
        <div className='w-full h-full flex items-stretch overflow-hidden border-t-4 border-wood-500'>
            <div className='w-1/2 flex items-center justify-center py-2'>
                <div className='relative h-full aspect-square rounded-full border-2 border-wood-500 shadow-inner bg-cream-100 flex items-center justify-center'>
                    <div className='absolute top-1 text-[10px] font-bold game-text-primary'>24</div>
                    <div className='absolute right-2 text-[10px] font-bold game-text-primary'>06</div>
                    <div className='absolute bottom-1 text-[10px] font-bold game-text-primary'>12</div>
                    <div className='absolute left-2 text-[10px] font-bold game-text-primary'>18</div>
                    <svg className='absolute inset-0 h-full w-full pointer-events-none' viewBox='0 0 100 100' aria-hidden='true'>
                        <g transform={`rotate(${rotation} 50 50)`}>
                            <rect x='49.5' y='18' width='1' height='32' rx='0.5' className='fill-wood-900' />
                            <rect
                                x='25'
                                y='25'
                                width='3.3'
                                height='3.3'
                                transform='rotate(45 50 50)'
                                className='fill-wood-400 stroke-wood-900/30'
                                strokeWidth='0.6'
                            />
                        </g>
                    </svg>

                    <div className='relative z-10 w-10 h-10 rounded-full bg-cream-50 border border-wood-500 flex flex-col items-center justify-center shadow-md'>
                        <span className='text-[14px] font-black game-text-primary leading-none'>{stunde.toString().padStart(2, '0')}</span>
                        <span className='text-[6px] uppercase tracking-tighter game-text-secondary font-bold'>Std</span>
                    </div>
                </div>
            </div>

            <div className='w-1/2 flex flex-col items-center justify-center game-panel-bg p-2'>
                <span className='text-[10px] uppercase tracking-[0.2em] game-text-secondary font-bold border-b border-wood-400 mb-1 px-3'>
                    Logbuch
                </span>
                <div className='flex flex-col items-center'>
                    <span className='text-[10px] italic game-text-secondary'>Tag</span>
                    <span className='text-4xl font-black game-text-primary leading-none'>{tag}</span>
                </div>
                <div className='mt-2 w-8 h-px bg-wood-400 opacity-50' />
            </div>
        </div>
    );
}
