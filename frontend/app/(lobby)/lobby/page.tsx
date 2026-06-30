'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { SpielerSessionInfo, erstelleSession, spielBeitreten } from '@/app/lib/actions';
import { useLobby } from '@/app/hooks/useLobby';
import LobbyUebersicht from '@/app/components/lobby/LobbyUebersicht';
import LobbyHandler from '@/app/components/lobby/LobbyHandler';

type AuthView = 'initial' | 'create' | 'join';

const STORAGE_KEY = 'spieler-session';

export default function LobbyPage() {
    const router = useRouter();

    const [view, setView] = useState<AuthView>('initial');
    const [reedereiName, setReedereiName] = useState('');
    const [inhaberName, setInhaberName] = useState('');
    const [sessionIdInput, setSessionIdInput] = useState('');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const [spieler, setSpieler] = useState<SpielerSessionInfo | null>(null);

    useEffect(() => {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved) as SpielerSessionInfo;
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setSpieler(parsed);
            } catch {
                sessionStorage.removeItem(STORAGE_KEY);
            }
        }
    }, []);

    const lobby = useLobby(spieler?.sessionId ?? null, spieler?.reedereiNummer ?? null);

    useEffect(() => {
        if (lobby.state?.gameStarted) {
            router.push('/');
        }
    }, [lobby.state?.gameStarted, router]);

    const handleCreateSession = () => {
        startTransition(async () => {
            setErrorMessage(null);
            const result = await erstelleSession();

            if (result.error) {
                setErrorMessage(result.error);
                return;
            }

            if (result.data) {
                setView('create');
                setSessionIdInput(result.data.sessionId);
            }
        });
    };

    const handleJoinWithId = () => {
        if (!sessionIdInput.trim()) {
            setErrorMessage('Bitte geben Sie eine Session-ID ein.');
            return;
        }
        setView('join');
        setErrorMessage(null);
    };

    const handleSubmitCreateSession = (e: React.FormEvent) => {
        e.preventDefault();
        if (!reedereiName.trim() || !inhaberName.trim()) {
            setErrorMessage('Bitte füllen Sie alle Felder aus.');
            return;
        }
        startTransition(async () => {
            const result = await spielBeitreten(sessionIdInput, { reedereiName, inhaberName });

            if (result.error) {
                setErrorMessage(result.error);
                return;
            }

            if (result.data) {
                setSpieler(result.data);
                sessionStorage.setItem(STORAGE_KEY, JSON.stringify(result.data));
                setErrorMessage(null);
            }
        });
    };

    const handleSubmitJoinSession = (e: React.FormEvent) => {
        e.preventDefault();
        if (!reedereiName.trim() || !inhaberName.trim()) {
            setErrorMessage('Bitte füllen Sie alle Felder aus.');
            return;
        }
        startTransition(async () => {
            const result = await spielBeitreten(sessionIdInput, { reedereiName, inhaberName });

            if (result.error) {
                setErrorMessage(result.error);
                return;
            }

            if (result.data) {
                setSpieler(result.data);
                sessionStorage.setItem(STORAGE_KEY, JSON.stringify(result.data));
                setErrorMessage(null);
            }
        });
    };

    const handleBackToInitial = () => {
        setView('initial');
        setReedereiName('');
        setInhaberName('');
        setSessionIdInput('');
        setErrorMessage(null);
    };

    const eigenerSpieler = lobby.state?.players?.find((p) => p.reedereiNummer === spieler?.reedereiNummer);

    return (
        <>
            {spieler ? (
                <LobbyUebersicht
                    sessionId={spieler.sessionId}
                    players={lobby.state?.players ?? []}
                    allPlayersReady={lobby.state?.allPlayersReady ?? false}
                    gameStarted={lobby.state?.gameStarted ?? false}
                    eigenerSpieler={eigenerSpieler}
                    verbunden={lobby.verbunden}
                    fehler={lobby.fehler}
                    sendeStatus={lobby.sendeStatus}
                    onSetReady={(ready) => void lobby.setReady(ready)}
                />
            ) : (
                <LobbyHandler
                    view={view}
                    reedereiName={reedereiName}
                    inhaberName={inhaberName}
                    sessionIdInput={sessionIdInput}
                    errorMessage={errorMessage}
                    isPending={isPending}
                    onReedereiNameChange={setReedereiName}
                    onInhaberNameChange={setInhaberName}
                    onSessionIdChange={setSessionIdInput}
                    onCreateSession={handleCreateSession}
                    onJoinWithId={handleJoinWithId}
                    onSubmitCreate={handleSubmitCreateSession}
                    onSubmitJoin={handleSubmitJoinSession}
                    onBackToInitial={handleBackToInitial}
                />
            )}
        </>
    );
}
