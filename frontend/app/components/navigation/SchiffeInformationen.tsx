'use client';

import { useWeltZustand } from '@/app/hooks/useWeltZustand';
import SchiffAccordion from './SchiffAccordion';

export default function SchiffeInformationen() {
    const { reedereien, haefen } = useWeltZustand(true) || {};
    const reederei = reedereien?.[0];

    if (!reederei) {
        return <div className='p-4 text-wood-500 text-sm italic'>Lade Schiffe...</div>;
    }

    return (
        <div className='flex flex-col'>
            <div className='px-6 py-2 border-b bg-cream-50 border-wood-500'>
                <span className='text-[10px] font-bold text-wood-600 uppercase tracking-widest'>Schiffe ({reederei.schiffe?.length || 0})</span>
            </div>
            {reederei.schiffe?.map((s) => (
                <SchiffAccordion
                    key={s.nummer}
                    schiff={s}
                    haefen={haefen}
                    reedereiNummer={reederei.nummer!}
                    verkaufsFaktor={reederei.verkaufsFaktor ?? 0.75}
                />
            ))}
        </div>
    );
}
