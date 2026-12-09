import React from 'react';
import { ArrowRight, Map, Swords, ScrollText } from 'lucide-react';

interface VictoryScreenProps {
  score: number;
  coins: number;
  walletCoinsAdded: number;
  scrollsFound: number;
  totalScrolls: number;
  crystals: number;
  onNextLevel: () => void;
  onOpenDojo: () => void;
  onLevelSelect: () => void;
  hasNextLevel: boolean;
}

export const VictoryScreen: React.FC<VictoryScreenProps> = ({
  score,
  coins,
  walletCoinsAdded,
  scrollsFound,
  totalScrolls,
  crystals,
  onNextLevel,
  onOpenDojo,
  onLevelSelect,
  hasNextLevel,
}) => {
  return (
    <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center text-stone-100 select-none z-30 p-4">
      <div className="bg-stone-950 border border-amber-600/50 p-7 rounded-xl shadow-2xl flex flex-col items-center max-w-sm w-full">
        <h2 className="font-display text-3xl font-black mb-1 text-amber-400">
          Stage Cleared
        </h2>
        <p className="text-stone-400 text-xs mb-6 text-center">
          You passed through the Torii gate victorious.
        </p>

        <div className="bg-stone-900/80 border border-stone-800 rounded-lg p-4 w-full flex flex-col gap-2.5 mb-6 text-sm">
          <div className="flex justify-between">
            <span className="text-stone-400">Run Score</span>
            <span className="font-mono-num font-bold text-stone-100">{score}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400">Run Coins</span>
            <span className="font-mono-num font-bold text-amber-400">
              {coins} {walletCoinsAdded > 0 ? `(+${walletCoinsAdded} wallet)` : '(Best met)'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400 flex items-center gap-1.5">
              <ScrollText className="w-3.5 h-3.5 text-amber-300" />
              Scrolls Found
            </span>
            <span className="font-mono-num font-bold text-amber-200">
              {scrollsFound} / {totalScrolls}
            </span>
          </div>
          {crystals > 0 && (
            <div className="flex justify-between border-t border-stone-800 pt-2">
              <span className="text-stone-400">Sacred Crystal</span>
              <span className="font-bold text-purple-300">Recovered</span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2.5 w-full">
          {hasNextLevel && (
            <button
              onClick={onNextLevel}
              className="flex items-center justify-center gap-2 bg-red-700 hover:bg-red-600 text-white font-bold py-3.5 px-6 rounded-lg transition active:scale-95 whitespace-nowrap"
            >
              <span>Next Stage</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={onOpenDojo}
              className="flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-100 font-semibold py-2.5 px-4 rounded-lg transition active:scale-95 text-sm whitespace-nowrap"
            >
              <Swords className="w-4 h-4 text-red-400" />
              <span>Dojo</span>
            </button>

            <button
              onClick={onLevelSelect}
              className="flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-100 font-semibold py-2.5 px-4 rounded-lg transition active:scale-95 text-sm whitespace-nowrap"
            >
              <Map className="w-4 h-4 text-amber-400" />
              <span>Stages</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
