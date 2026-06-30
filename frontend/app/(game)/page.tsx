'use client';

import { useEffect, useState } from 'react';
import Weltkarte from '@/app/components/karte/Weltkarte';
import SchiffDefinitionen from '../components/karte/SchiffDefinitionen';
import Schiff from '../components/karte/Schiff';
import Kurs from '../components/karte/Kurs';
import { useWeltZustand } from '../hooks/useWeltZustand';

export default function Home() {
    const [refreshKey, setRefreshKey] = useState(0);
    const weltZustand = useWeltZustand();
    const aktiveAuftraege = weltZustand?.aktiveAuftraege || [];
    const bewegungsAuftraege = aktiveAuftraege.filter((a) => a.typ === 'SchiffBewegenTask');

    useEffect(() => {
        const handleFocus = () => {
            setRefreshKey((prev) => prev + 1);
        };

        window.addEventListener('focus', handleFocus);
        return () => window.removeEventListener('focus', handleFocus);
    }, []);

    return (
        <div key={refreshKey} className="w-full h-full overflow-hidden">
            <Weltkarte
                className="w-full h-full object-cover object-center bg-right bg-no-repeat bg-cover bg-[url('/laurinland.svg')]"
                width="100%"
                height="100%"
                id="weltkarte"
                preserveAspectRatio="xMaxYMid slice">

                <SchiffDefinitionen />

                {/* Zuerst alle Kurse zeichnen, damit sie unter den Schiffen liegen */}
                <g id="aktive-kurse">
                    {bewegungsAuftraege.map((auftrag) => (
                        <Kurs key={`kurs-${auftrag.schiffName}-${auftrag.schiffNummer}-${auftrag.route?.nummer}-${auftrag.totalTimeInSeconds}`} auftrag={auftrag} />
                    ))}
                </g>

                {/* Dann alle Schiffe zeichnen, damit sie über den Kursen liegen */}
                <g id="aktive-schiffe">
                    {bewegungsAuftraege.map((auftrag) => (
                        <Schiff key={`schiff-${auftrag.schiffName}-${auftrag.schiffNummer}-${auftrag.route?.nummer}-${auftrag.totalTimeInSeconds}`} auftrag={auftrag} />
                    ))}
                </g>
            </Weltkarte>
        </div>
    );
}
