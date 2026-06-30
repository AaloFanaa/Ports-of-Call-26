'use client';

import { useBankrott } from '@/app/hooks/useBankrott';

export default function BankrottBanner() {
    const { ichBinBankrott } = useBankrott();

    if (!ichBinBankrott) {
        return null;
    }

    return (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-900 border-b-4 border-red-600 shadow-2xl">
            <div className="container mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex-1">
                        <h2 className="text-2xl font-bold text-white mb-1">
                            BANKROTT — Du hast verloren
                        </h2>
                        <p className="text-red-200 text-sm">
                            Deine Reederei kann keine Schiffe mehr bewegen oder Geschäfte abschließen.
                        </p>
                    </div>
                    <div className="ml-4">
                        <button
                            onClick={() => {
                                sessionStorage.removeItem('spieler-session');
                                window.location.href = '/lobby';
                            }}
                            className="px-4 py-2 bg-red-700 hover:bg-red-600 text-white rounded-md transition-colors"
                        >
                            Zurück zur Lobby
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
