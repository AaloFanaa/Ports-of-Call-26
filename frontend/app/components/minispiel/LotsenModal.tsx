import React, { useState } from 'react';

const LOTSEN_KOSTEN = 12500;

const LOTSEN_CHANCEN: Record<number, number> = {
  1: 0.90,  // Hamburg
  2: 0.75,  // New York
  3: 0.70,  // Shanghai
  4: 0.40,  // Dakar
  5: 0.65,  // San Francisco
  6: 0.55,  // Kapstadt
  7: 0.60,  // Sydney
  8: 0.50,  // Buenos Aires
};

interface LotsenModalProps {
  hafenId: number;
  hafenName: string;
  modus: 'einfahren' | 'ausfahren';
  spielerTaler: number;
  onLotseBeauftragen: () => void;
  onSelbstManoevrieren: () => void;
}

export default function LotsenModal({
  hafenId,
  hafenName,
  modus,
  spielerTaler,
  onLotseBeauftragen,
  onSelbstManoevrieren,
}: LotsenModalProps) {
  const lotsenChance = LOTSEN_CHANCEN[hafenId] || 0;
  const [lotseVerfuegbar] = useState(() => Math.random() < lotsenChance);
  const kannLotsenBezahlen = spielerTaler >= LOTSEN_KOSTEN;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-gradient-to-br from-[#0a1628] to-[#0d2137] border-2 border-[#c9a84c] rounded-lg p-8 max-w-md w-full shadow-2xl">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">⚓</div>
          <h2 className="text-2xl font-bold text-[#c9a84c] mb-2">
            Lotse beauftragen?
          </h2>
          <p className="text-gray-300 mb-4">
            {modus === 'einfahren' ? 'Einfahrt' : 'Ausfahrt'} {hafenName}
          </p>
        </div>

        {lotseVerfuegbar ? (
          <>
            <div className="bg-[#1a4a7a]/30 border border-[#1a4a7a] rounded p-4 mb-6">
              <p className="text-gray-200 mb-3">
                Möchten Sie einen Lotsen beauftragen?
                Damit können Sie das Manöver-Minispiel überspringen!
              </p>
              <p className="text-[#c9a84c] font-bold text-lg">
                Kosten: {LOTSEN_KOSTEN.toLocaleString()} Taler
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={onLotseBeauftragen}
                disabled={!kannLotsenBezahlen}
                className={`flex-1 py-3 px-4 rounded font-semibold transition-all ${
                  kannLotsenBezahlen
                    ? 'bg-[#c9a84c] hover:bg-[#b89739] text-[#0a1628]'
                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                }`}
              >
                {kannLotsenBezahlen ? (
                  <>Lotse beauftragen - {LOTSEN_KOSTEN.toLocaleString()} Taler</>
                ) : (
                  <>Nicht genug Taler</>
                )}
              </button>

              <button
                onClick={onSelbstManoevrieren}
                className="flex-1 py-3 px-4 rounded font-semibold bg-[#1a4a7a] hover:bg-[#2a5a9a] text-white transition-all border border-[#c9a84c]"
              >
                Selbst {modus === 'einfahren' ? 'einparken' : 'ausparken'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="bg-red-900/30 border border-red-600 rounded p-4 mb-6">
              <p className="text-red-300 font-semibold mb-2">
                Kein Lotse verfügbar!
              </p>
              <p className="text-gray-300 text-sm">
                In diesem Hafen ist momentan kein Lotse verfügbar.
                Sie müssen das Manöver selbst durchführen.
              </p>
            </div>

            <button
              onClick={onSelbstManoevrieren}
              className="w-full py-3 px-4 rounded font-semibold bg-[#1a4a7a] hover:bg-[#2a5a9a] text-white transition-all border border-[#c9a84c]"
            >
              Selbst {modus === 'einfahren' ? 'einparken' : 'ausparken'}
            </button>
          </>
        )}

        {lotseVerfuegbar && (
          <div className="mt-4 text-center text-xs text-gray-400">
            Verfügbarkeit: {Math.round(lotsenChance * 100)}%
          </div>
        )}
      </div>
    </div>
  );
}
