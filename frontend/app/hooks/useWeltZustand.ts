'use client';

import { useEffect, useState } from 'react';
import { weltZustandManager } from '@/app/lib/WeltZustandManager';
import WeltZustand from '@/app/types/websocket/WeltZustand';
import { SpielerSessionInfo } from '@/app/lib/actions';

const STORAGE_KEY = 'spieler-session';

export function useWeltZustand(nurSpieler: boolean = false) {
    const [weltZustand, setWeltZustand] = useState<WeltZustand | null>(null);
    const [spielerNummer, setSpielerNummer] = useState<string | null>(null);
    const [sessionId, setSessionId] = useState<string | null>(null);

    useEffect(() => {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                const me = JSON.parse(saved) as SpielerSessionInfo;
                setSessionId(me.sessionId);
                if (nurSpieler) {
                    setSpielerNummer(String(me.reedereiNummer));
                }
            } catch (e) {
                console.error('Failed to parse session from storage:', e);
            }
        }
    }, [nurSpieler]);

    useEffect(() => {
        if (!sessionId) {
            return;
        }

        weltZustandManager.connect(sessionId);
        const deabonnieren = weltZustandManager.subscribe((daten) => {
            if (nurSpieler && spielerNummer) {
                if (daten.reedereien) {
                    const gefilterteReedereien = daten.reedereien.filter((r) => String(r.nummer) === spielerNummer);

                    const spielerSchiffNummern = gefilterteReedereien.flatMap((r) => r.schiffe?.map((s) => s.nummer) || []);

                    const gefilterteAuftraege = daten.aktiveAuftraege?.filter((a) => spielerSchiffNummern.includes(a.schiffNummer));

                    setWeltZustand({
                        ...daten,
                        reedereien: gefilterteReedereien,
                        aktiveAuftraege: gefilterteAuftraege,
                    } as any);
                    return;
                }
            }
            setWeltZustand(daten);
        });

        return () => {
            deabonnieren();
        };
    }, [nurSpieler, spielerNummer, sessionId]);

    return weltZustand;
}
