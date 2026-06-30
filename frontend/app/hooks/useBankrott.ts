'use client';

import { useEffect, useState } from 'react';
import { bankrottManager, BankrottEvent } from '@/app/lib/BankrottManager';
import { SpielerSessionInfo } from '@/app/lib/actions';
import { useWeltZustand } from './useWeltZustand';

const STORAGE_KEY = 'spieler-session';

export function useBankrott() {
    const [ichBinBankrott, setIchBinBankrott] = useState(false);
    const [andereReedereiNummern, setAndereReedereiNummern] = useState<number[]>([]);
    const [meineReedereiNummer, setMeineReedereiNummer] = useState<number | null>(null);
    const [sessionId, setSessionId] = useState<string | null>(null);

    // Hole WeltZustand um Bankrott-Status aus Backend zu lesen
    const weltZustand = useWeltZustand();

    // Lade Session-Info beim Mount
    useEffect(() => {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                const me = JSON.parse(saved) as SpielerSessionInfo;
                setSessionId(me.sessionId);
                setMeineReedereiNummer(me.reedereiNummer);
            } catch (e) {
                console.error('Failed to parse session from storage:', e);
            }
        }
    }, []);

    // Prüfe Backend-Status aus WeltZustand (Source of Truth!)
    useEffect(() => {
        if (!weltZustand || meineReedereiNummer === null) {
            return;
        }

        // Finde eigene Reederei im WeltZustand
        const meineReederei = weltZustand.reedereien?.find(
            (r) => r.nummer === meineReedereiNummer
        );

        if (meineReederei && meineReederei.bankrott) {
            console.warn('Backend-Status: Eigene Reederei ist bankrott!');
            setIchBinBankrott(true);
        }

        // Finde andere bankrotte Reedereien
        const andereBankrott = weltZustand.reedereien
            ?.filter((r) => r.nummer !== meineReedereiNummer && r.bankrott)
            .map((r) => r.nummer) || [];

        if (andereBankrott.length > 0) {
            setAndereReedereiNummern(andereBankrott);
        }
    }, [weltZustand, meineReedereiNummer]);

    // Verbinde WebSocket für LIVE-Updates wenn sessionId verfügbar ist
    useEffect(() => {
        if (!sessionId) {
            return;
        }

        bankrottManager.connect(sessionId);
        const deabonnieren = bankrottManager.subscribe((event: BankrottEvent) => {
            console.log('Bankrott-Event empfangen:', event);

            if (meineReedereiNummer !== null && event.reedereiNummer === meineReedereiNummer) {
                console.warn('Eigene Reederei ist bankrott!');
                setIchBinBankrott(true);
            } else {
                console.info(`Reederei ${event.reedereiNummer} ist bankrott`);
                setAndereReedereiNummern(prev => {
                    if (!prev.includes(event.reedereiNummer)) {
                        return [...prev, event.reedereiNummer];
                    }
                    return prev;
                });
            }
        });

        return () => {
            deabonnieren();
        };
    }, [sessionId, meineReedereiNummer]);

    return { ichBinBankrott, andereReedereiNummern };
}
