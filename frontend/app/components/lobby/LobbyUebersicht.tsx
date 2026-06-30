'use client';

import { LobbyPlayer } from '@/app/types/lobby';

interface LobbyUebersichtProps {
    sessionId: string;
    players: LobbyPlayer[];
    allPlayersReady: boolean;
    gameStarted: boolean;
    eigenerSpieler: LobbyPlayer | undefined;
    verbunden: boolean;
    fehler: string | null;
    sendeStatus: boolean;
    onSetReady: (ready: boolean) => void;
}

export default function LobbyUebersicht({
    sessionId,
    players,
    allPlayersReady,
    eigenerSpieler,
    verbunden,
    fehler,
    sendeStatus,
    onSetReady,
}: LobbyUebersichtProps) {
    const bereitText = eigenerSpieler?.isReady ? 'Nicht mehr bereit' : 'Bereit';

    return (
        <div className='paper-texture w-full max-w-2xl bg-cream-200 p-8 rounded-lg shadow-2xl border-4 border-wood-500'>
            <div className='text-center mb-4'>
                <h1 className='text-3xl font-bold text-wood-900 font-serif'>Lobby</h1>
                <p className='text-sm text-wood-600 font-serif italic'>
                    Warte auf alle Spieler. Das Spiel startet automatisch, sobald alle bereit sind.
                </p>
            </div>

            <div
                className='text-sm sm:text-base text-wood-900 mb-4 font-serif text-center 
                hover:brightness-125 cursor-pointer select-all  transition-all active:scale-98'
                title='Click to copy'
                onClick={() => {
                    navigator.clipboard.writeText(sessionId);
                }}>
                <span className='opacity-70 text-[10px] uppercase tracking-tighter block mb-1'>Session ID</span>
                <span className='font-bold border-b border-wood-900/30 pb-1'>{sessionId}</span>
            </div>

            <div className='flex items-center justify-center gap-2 mb-4'>
                <div className={verbunden ? 'w-3 h-3 rounded-full bg-status-success' : 'w-3 h-3 rounded-full bg-status-warning'} />
                <p className={verbunden ? 'text-xs font-serif text-status-success' : 'text-xs font-serif text-status-warning'}>
                    {verbunden ? 'Verbunden' : 'Verbindung wird hergestellt...'}
                </p>
            </div>

            {fehler && <p className='mb-4 text-sm text-status-danger text-center font-serif'>{fehler}</p>}

            <div className='flex items-center justify-center my-4'>
                <div className='flex-1 h-1 bg-linear-to-r from-transparent via-wood-500 to-transparent' />
            </div>

            <div className='rounded-md border-2 border-wood-500 divide-y-2 divide-wood-500 mb-6 bg-cream-50'>
                {(players ?? []).map((player) => (
                    <div key={player.reedereiNummer} className='flex items-center justify-between px-4 py-3'>
                        <div>
                            <p className='font-semibold text-wood-900 font-serif'>{player.reedereiName}</p>
                            <p className='text-xs text-wood-600 font-serif'>Inhaber: {player.inhaberName}</p>
                        </div>
                        <span
                            className={`text-xs font-semibold px-3 py-2 rounded font-serif border-2 ${
                                player.isReady
                                    ? 'bg-status-success text-status-success-soft border-status-success-strong'
                                    : 'bg-status-warning text-status-warning-soft border-status-warning-strong'
                            }`}>
                            {player.isReady ? 'Bereit' : 'Wartet'}
                        </span>
                    </div>
                ))}

                {!players?.length && <div className='px-4 py-3 text-sm text-wood-600 font-serif'>Verbinde mit Lobby...</div>}
            </div>

            <div className='flex items-center justify-center my-4'>
                <div className='flex-1 h-1 bg-linear-to-r from-transparent via-wood-500 to-transparent' />
            </div>

            <div className='flex items-center justify-between gap-4'>
                <button
                    type='button'
                    onClick={() => void onSetReady(!(eigenerSpieler?.isReady ?? false))}
                    disabled={sendeStatus}
                    className='flex-1 bg-wood-400 hover:bg-wood-600 disabled:bg-wood-500 text-cream-200 py-3 px-4 rounded-md font-semibold font-serif shadow-md transition-colors duration-300 border-2 border-wood-500'>
                    {sendeStatus ? '⏳ Sende...' : bereitText}
                </button>

                <div className='flex-1 text-sm text-wood-900 font-serif text-center p-3 bg-cream-50 rounded-md border-2 border-wood-500'>
                    {allPlayersReady ? (
                        <span className='text-status-success font-semibold'>Alle bereit. Starte Spiel...</span>
                    ) : (
                        <span className='text-status-warning'>Noch nicht Spieler alle bereit</span>
                    )}
                </div>
            </div>
        </div>
    );
}
