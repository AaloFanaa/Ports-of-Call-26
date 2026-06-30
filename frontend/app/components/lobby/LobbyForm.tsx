'use client';

interface LobbyFormProps {
    reedereiName: string;
    inhaberName: string;
    onReedereiNameChange: (value: string) => void;
    onInhaberNameChange: (value: string) => void;
    onSubmit: (e: React.FormEvent) => void;
    isPending: boolean;
    submitLabel: string;
    sessionId: string;
    onBack: () => void;
    errorMessage: string | null;
}

export function LobbyForm({
    reedereiName,
    inhaberName,
    onReedereiNameChange,
    onInhaberNameChange,
    onSubmit,
    isPending,
    submitLabel,
    sessionId,
    onBack,
    errorMessage,
}: LobbyFormProps) {
    return (
        <form onSubmit={onSubmit} className='paper-texture w-full max-w-md bg-cream-200 p-8 rounded-lg shadow-2xl border-4 border-wood-500'>
            <h1 className='text-3xl font-bold mb-2 text-wood-900 font-serif text-center'>Reederei-Informationen</h1>
            <p className='text-xs text-wood-600 mb-4 text-center font-serif italic'>Session ID: {sessionId}</p>

            <div className='mb-4'>
                <label htmlFor='reedereiName' className='block text-sm font-semibold text-wood-900 mb-2 font-serif'>
                    Reederei Name
                </label>
                <input
                    type='text'
                    id='reedereiName'
                    value={reedereiName}
                    onChange={(e) => onReedereiNameChange(e.target.value)}
                    className='w-full px-4 py-2 bg-cream-50 border-2 border-wood-500 rounded-md focus:outline-none focus:ring-2 focus:ring-wood-400 text-wood-900 font-serif'
                    required
                />
            </div>

            <div className='mb-6'>
                <label htmlFor='inhabername' className='block text-sm font-semibold text-wood-900 mb-2 font-serif'>
                    Inhabername
                </label>
                <input
                    type='text'
                    id='inhabername'
                    value={inhaberName}
                    onChange={(e) => onInhaberNameChange(e.target.value)}
                    className='w-full px-4 py-2 bg-cream-50 border-2 border-wood-500 rounded-md focus:outline-none focus:ring-2 focus:ring-wood-400 text-wood-900 font-serif'
                    required
                />
            </div>

            <div className='flex items-center justify-center my-6'>
                <div className='flex-1 h-1 bg-linear-to-r from-transparent via-wood-500 to-transparent' />
            </div>

            <button
                type='submit'
                disabled={isPending}
                className='w-full bg-wood-400 hover:bg-wood-600 disabled:bg-wood-500 text-cream-200 py-3 px-4 rounded-md mb-3 font-semibold font-serif shadow-md transition-colors duration-300 border-2 border-wood-500'>
                {isPending ? 'Wird verarbeitet...' : submitLabel}
            </button>

            <button
                type='button'
                onClick={onBack}
                className='w-full bg-wood-600 hover:bg-wood-900 text-cream-200 py-3 px-4 rounded-md font-semibold font-serif shadow-md transition-colors duration-300 border-2 border-wood-900'>
                Zurück
            </button>

            {errorMessage && <p className='mt-4 text-sm text-status-danger text-center font-serif'>{errorMessage}</p>}
        </form>
    );
}
