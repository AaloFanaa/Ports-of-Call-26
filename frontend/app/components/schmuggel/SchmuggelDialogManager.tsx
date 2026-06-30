'use client';

import { useEffect, useState } from 'react';
import { schmuggelManager } from '@/app/lib/SchmuggelManager';
import { SchmuggelAngebotEvent } from '@/app/types/schmuggel';
import SchmuggelDialog from './SchmuggelDialog';

export default function SchmuggelDialogManager() {
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [reedereiNummer, setReedereiNummer] = useState<number | null>(null);
    const [currentEvent, setCurrentEvent] = useState<SchmuggelAngebotEvent | null>(null);

    // Load session info from sessionStorage
    useEffect(() => {
        const saved = sessionStorage.getItem('spieler-session');
        if (saved) {
            const data = JSON.parse(saved);
            setSessionId(data.sessionId);
            setReedereiNummer(data.reedereiNummer);
        }
    }, []);

    // Connect to WebSocket when session info is available
    useEffect(() => {
        if (sessionId && reedereiNummer !== null) {
            console.log('SchmuggelDialogManager: Connecting to WebSocket', sessionId, reedereiNummer);
            schmuggelManager.connect(sessionId, reedereiNummer);

            const unsubscribe = schmuggelManager.subscribe((event: SchmuggelAngebotEvent) => {
                console.log('SchmuggelDialogManager: Received event', event);
                setCurrentEvent(event);
            });

            return () => {
                unsubscribe();
                schmuggelManager.disconnect();
            };
        }
    }, [sessionId, reedereiNummer]);

    const handleClose = () => {
        setCurrentEvent(null);
    };

    if (!currentEvent || !sessionId || reedereiNummer === null) {
        return null;
    }

    return (
        <SchmuggelDialog
            event={currentEvent}
            sessionId={sessionId}
            reedereiNummer={reedereiNummer}
            onClose={handleClose}
        />
    );
}
