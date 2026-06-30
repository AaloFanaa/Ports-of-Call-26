'use client';

import { useEffect, useState } from 'react';
import { lobbyManager } from '@/app/lib/LobbyManager';
import { LobbyState } from '@/app/types/lobby';

export function useLobby(sessionId: string | null, reedereiNummer: number | null) {
    const [state, setState] = useState<LobbyState | null>(null);
    const [verbunden, setVerbunden] = useState(false);
    const [sendeStatus, setSendeStatus] = useState(false);
    const [fehler, setFehler] = useState<string | null>(null);

    useEffect(() => {
        if (!sessionId) {
            return;
        }

        let unsubscribe: (() => void) | null = null;

        const initConnection = async () => {
            try {
                console.log('Initializing lobby connection for session:', sessionId);
                await lobbyManager.connect(sessionId);
                setVerbunden(true);

                unsubscribe = lobbyManager.subscribe((neuerState) => {
                    console.log('Lobby state updated:', neuerState);
                    setState(neuerState);
                });
            } catch (error) {
                console.error('Failed to initialize lobby:', error);
                setFehler('Lobbyverbindung fehlgeschlagen');
            }
        };

        initConnection();

        return () => {
            if (unsubscribe) {
                unsubscribe();
            }
        };
    }, [sessionId]);

    const setReady = async (ready: boolean) => {
        try {
            setSendeStatus(true);
            setFehler(null);
            if (sessionId && reedereiNummer) {
                await lobbyManager.setReady(sessionId, reedereiNummer, ready);
            }
        } catch (e) {
            const errorMsg = e instanceof Error ? e.message : 'Ready-Status konnte nicht gesendet werden';
            console.error('Error setting ready:', errorMsg);
            setFehler(errorMsg);
        } finally {
            setSendeStatus(false);
        }
    };

    const eigenerSpieler = state?.players.find((p) => p.reedereiNummer === reedereiNummer) ?? null;

    return {
        state,
        verbunden,
        sendeStatus,
        fehler,
        eigenerSpieler,
        setReady,
    };
}
