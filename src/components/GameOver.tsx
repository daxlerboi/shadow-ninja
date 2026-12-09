import React from 'react';
import { RotateCcw, Map } from 'lucide-react';

interface GameOverProps {
  onRetry: () => void;
  onLevelSelect: () => void;
}

export const GameOver: React.FC<GameOverProps> = ({ onRetry, onLevelSelect }) => {
  return (
    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center text-white select-none z-30">
      <div className="bg-slate-900 border border-red-900/60 p-8 rounded-3xl shadow-2xl flex flex-col items-center max-w-sm w-full mx-4">
        <h2 className="text-4xl font-black mb-2 text-red-500 tracking-wider">GAME OVER</h2>
        <p className="text-slate-400 text-sm mb-8 text-center">Kai fell in battle against the shadows...</p>

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={onRetry}
            className="flex items-center justify-center gap-3 bg-red-600 hover:bg-red-500 text-white font-black py-4 px-6 rounded-xl transition shadow-[0_0_20px_rgba(239,68,68,0.4)] active:scale-95"
          >
            <RotateCcw className="w-5 h-5" /> RETRY LEVEL
          </button>

          <button
            onClick={onLevelSelect}
            className="flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3.5 px-6 rounded-xl transition shadow-lg active:scale-95"
          >
            <Map className="w-5 h-5" /> LEVEL SELECT
          </button>
        </div>
      </div>
    </div>
  );
};
