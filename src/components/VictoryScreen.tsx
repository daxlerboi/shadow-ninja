import React from 'react';
import { Trophy, ArrowRight, Map, Star } from 'lucide-react';

interface VictoryScreenProps {
  score: number;
  coins: number;
  crystals: number;
  onNextLevel: () => void;
  onLevelSelect: () => void;
  hasNextLevel: boolean;
}

export const VictoryScreen: React.FC<VictoryScreenProps> = ({
  score,
  coins,
  crystals,
  onNextLevel,
  onLevelSelect,
  hasNextLevel,
}) => {
  return (
    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center text-white select-none z-30">
      <div className="bg-slate-900 border border-amber-500/50 p-8 rounded-3xl shadow-[0_0_30px_rgba(245,158,11,0.2)] flex flex-col items-center max-w-sm w-full mx-4">
        <div className="w-16 h-16 bg-amber-500/20 border border-amber-500 rounded-2xl flex items-center justify-center text-amber-400 mb-4 shadow-[0_0_15px_rgba(245,158,11,0.4)]">
          <Trophy className="w-8 h-8" />
        </div>

        <h2 className="text-3xl font-black mb-1 text-amber-400">VICTORY!</h2>
        <p className="text-slate-400 text-xs mb-6 text-center">Level cleared successfully!</p>

        <div className="flex gap-2 text-yellow-400 mb-6">
          <Star className="w-8 h-8 fill-current" />
          <Star className="w-8 h-8 fill-current" />
          <Star className="w-8 h-8 fill-current" />
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 w-full flex flex-col gap-3 mb-6">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Score</span>
            <span className="font-black text-white">{score}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Coins Collected</span>
            <span className="font-black text-amber-400">+{coins}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Sacred Crystal</span>
            <span className="font-black text-purple-400">{crystals > 0 ? 'Recovered' : 'None'}</span>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full">
          {hasNextLevel && (
            <button
              onClick={onNextLevel}
              className="flex items-center justify-center gap-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black py-4 px-6 rounded-xl transition shadow-[0_0_20px_rgba(245,158,11,0.4)] active:scale-95"
            >
              NEXT LEVEL <ArrowRight className="w-5 h-5 stroke-[3]" />
            </button>
          )}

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
