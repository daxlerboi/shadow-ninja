import React from 'react';
import { Heart, Trophy, Pause, Shield } from 'lucide-react';
import { PlayerStats, LevelData } from '../types/game';

interface GameHUDProps {
  stats: PlayerStats;
  levelData: LevelData;
  onPause: () => void;
  bossHealth?: { current: number; max: number; name: string };
}

export const GameHUD: React.FC<GameHUDProps> = ({
  stats,
  levelData,
  onPause,
  bossHealth,
}) => {
  return (
    <div className="absolute inset-x-0 top-0 p-4 flex flex-col justify-between pointer-events-none z-10 select-none">
      <div className="flex items-center justify-between w-full">
        {/* Player Stats */}
        <div className="flex items-center gap-4 bg-slate-900/80 backdrop-blur-md border border-slate-700/60 px-4 py-2 rounded-2xl shadow-lg pointer-events-auto">
          {/* Health Hearts */}
          <div className="flex items-center gap-1">
            {Array.from({ length: stats.maxHealth }).map((_, i) => (
              <Heart
                key={i}
                className={`w-5 h-5 ${
                  i < stats.health ? 'text-red-500 fill-red-500' : 'text-slate-600'
                }`}
              />
            ))}
          </div>

          <div className="h-4 w-[1px] bg-slate-700" />

          {/* Coins & Score */}
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Trophy className="w-4 h-4" />
            <span>{stats.coins}</span>
          </div>

          <div className="h-4 w-[1px] bg-slate-700" />

          <div className="text-xs text-slate-300 font-semibold">
            Score: <span className="text-white font-bold">{stats.score}</span>
          </div>
        </div>

        {/* Level Name & Pause Button */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:block bg-slate-900/80 backdrop-blur-md border border-slate-700/60 px-4 py-2 rounded-2xl text-xs font-bold text-indigo-300 shadow-lg">
            {levelData.name}
          </div>

          <button
            onClick={onPause}
            className="bg-slate-900/80 hover:bg-slate-800 backdrop-blur-md border border-slate-700/60 p-3 rounded-2xl text-white pointer-events-auto shadow-lg active:scale-95 transition"
          >
            <Pause className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Boss Health Bar if active */}
      {bossHealth && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 w-80 max-w-full px-4 flex flex-col items-center">
          <div className="text-xs text-red-400 font-bold mb-1 tracking-wider uppercase">{bossHealth.name}</div>
          <div className="w-full bg-slate-900/90 border border-red-900/60 h-4 rounded-full overflow-hidden p-0.5 shadow-lg">
            <div
              className="bg-gradient-to-r from-red-600 to-rose-500 h-full rounded-full transition-all duration-200"
              style={{ width: `${(bossHealth.current / bossHealth.max) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
