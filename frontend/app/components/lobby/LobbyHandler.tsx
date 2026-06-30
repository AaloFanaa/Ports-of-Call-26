'use client';

import { LobbyForm } from './LobbyForm';

type AuthView = 'initial' | 'create' | 'join';

interface LobbyHandlerProps {
    view: AuthView;
    reedereiName: string;
    inhaberName: string;
    sessionIdInput: string;
    errorMessage: string | null;
    isPending: boolean;
    onReedereiNameChange: (value: string) => void;
    onInhaberNameChange: (value: string) => void;
    onSessionIdChange: (value: string) => void;
    onCreateSession: () => void;
    onJoinWithId: () => void;
    onSubmitCreate: (e: React.FormEvent) => void;
    onSubmitJoin: (e: React.FormEvent) => void;
    onBackToInitial: () => void;
}

export default function LobbyHandler({
    view,
    reedereiName,
    inhaberName,
    sessionIdInput,
    errorMessage,
    isPending,
    onReedereiNameChange,
    onInhaberNameChange,
    onSessionIdChange,
    onCreateSession,
    onJoinWithId,
    onSubmitCreate,
    onSubmitJoin,
    onBackToInitial,
}: LobbyHandlerProps) {
    if (view === 'initial') {
        return (
            <div className='paper-texture w-full max-w-md bg-cream-200 p-8 rounded-lg shadow-2xl border-4 border-wood-500'>
                <div className='text-center mb-8'>
                    <h1 className='text-4xl font-bold text-wood-900 font-serif mb-1'>Ports of Call 26</h1>
                    <p className='text-wood-500 text-sm font-serif italic'>Produziert von Navis</p>
                </div>

                <div className='space-y-4'>
                    <button
                        onClick={onCreateSession}
                        disabled={isPending}
                        className='w-full bg-status-success hover:bg-status-success-strong disabled:bg-status-success-strong text-cream-200 py-3 px-4 rounded-md font-semibold font-serif shadow-md transition-colors duration-300 border-2 border-status-success-strong'>
                        {isPending ? 'Erstelle Session...' : 'Neue Session erstellen'}
                    </button>

                    <div className='flex items-center justify-center py-2'>
                        <div className='flex-1 h-px bg-wood-500' />
                        <span className='px-3 text-wood-500 font-serif text-sm'>oder</span>
                        <div className='flex-1 h-px bg-wood-500' />
                    </div>

                    <div>
                        <label htmlFor='sessionId' className='block text-sm font-semibold text-wood-900 mb-2 font-serif'>
                            Session ID eingeben
                        </label>
                        <input
                            type='text'
                            id='sessionId'
                            value={sessionIdInput}
                            onChange={(e) => onSessionIdChange(e.target.value)}
                            placeholder='z.B. 550e8400-e29b-41d4-a716-446655440000'
                            className='w-full px-4 py-2 bg-cream-50 border-2 border-wood-500 rounded-md focus:outline-none focus:ring-2 focus:ring-wood-400 text-wood-900 font-serif text-sm'
                        />
                    </div>

                    <button
                        onClick={onJoinWithId}
                        disabled={!sessionIdInput.trim() || isPending}
                        className='w-full bg-status-info hover:bg-status-info-strong disabled:bg-status-info-strong text-cream-200 py-3 px-4 rounded-md font-semibold font-serif shadow-md transition-colors duration-300 border-2 border-status-info-strong'>
                        Session beitreten
                    </button>
                </div>

                {errorMessage && <p className='mt-4 text-sm text-status-danger text-center font-serif'>{errorMessage}</p>}
            </div>
        );
    }

    if (view === 'create') {
        return (
            <LobbyForm
                reedereiName={reedereiName}
                inhaberName={inhaberName}
                onReedereiNameChange={onReedereiNameChange}
                onInhaberNameChange={onInhaberNameChange}
                onSubmit={onSubmitCreate}
                isPending={isPending}
                submitLabel='Session erstellen und beitreten'
                sessionId={sessionIdInput}
                onBack={onBackToInitial}
                errorMessage={errorMessage}
            />
        );
    }

    if (view === 'join') {
        return (
            <LobbyForm
                reedereiName={reedereiName}
                inhaberName={inhaberName}
                onReedereiNameChange={onReedereiNameChange}
                onInhaberNameChange={onInhaberNameChange}
                onSubmit={onSubmitJoin}
                isPending={isPending}
                submitLabel='Session beitreten'
                sessionId={sessionIdInput}
                onBack={onBackToInitial}
                errorMessage={errorMessage}
            />
        );
    }

    return null;
}
