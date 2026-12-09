import React from 'react';
import { RotateCcw, Map } from 'lucide-react';

interface GameOverProps {
  onRetry: () => void;
  onLevelSelect: () => void;
}

export const GameOver: React.FC<GameOverProps> = ({ onRetry, onLevelSelect }) => {
  return (
    <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center text-stone-100 select-none z-30 p-4">
      <div className="bg-stone-950 border border-red-900/60 p-8 rounded-xl shadow-2xl flex flex-col items-center max-w-xs w-full">
        <h2 className="font-display text-3xl font-black mb-2 text-red-500 tracking-wider">
          Fallen in Shadow
        </h2>
        <p className="text-stone-400 text-xs mb-7 text-center">
          Kai succumbed to the darkness. Rise again and sharpen your blade.
        </p>

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={onRetry}
            className="flex items-center justify-center gap-2.5 bg-red-700 hover:bg-red-600 text-white font-bold py-3.5 px-6 rounded-lg transition active:scale-95 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry Stage</span>
          </button>

          <button
            onClick={onLevelSelect}
            className="flex items-center justify-center gap-2.5 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-200 font-semibold py-3 px-6 rounded-lg transition active:scale-95 whitespace-nowrap"
          >
            <Map className="w-4 h-4" />
            <span>Stage Select</span>
          </button>
        </div>
      </div>
    </div>
  );
};
