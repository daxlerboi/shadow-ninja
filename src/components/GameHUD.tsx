import React from 'react';
import { Heart, Pause, ScrollText, Coins } from 'lucide-react';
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
    <div className="absolute inset-x-0 top-0 p-3 sm:p-4 flex flex-col gap-2 pointer-events-none z-10 select-none">
      <div className="flex items-start justify-between w-full">
        {/* Left: Health Hearts, Lives, Coins & Scrolls */}
        <div className="flex flex-wrap items-center gap-3 bg-black/60 backdrop-blur-sm border border-white/10 px-3.5 py-2 rounded-lg">
          <div className="flex items-center gap-1">
            {Array.from({ length: stats.maxHealth }).map((_, i) => (
              <Heart
                key={i}
                className={`w-4 h-4 ${
                  i < stats.health ? 'text-red-500 fill-red-500' : 'text-stone-700'
                }`}
              />
            ))}
          </div>

          <span className="text-xs font-mono-num text-stone-300 font-bold">
            ×{stats.lives}
          </span>

          <span className="text-stone-600" aria-hidden="true">|</span>

          <div className="flex items-center gap-1 text-amber-400 text-xs font-mono-num font-bold">
            <Coins className="w-3.5 h-3.5" />
            <span>{stats.coins}</span>
          </div>

          <div className="flex items-center gap-1 text-amber-200 text-xs font-mono-num font-bold">
            <ScrollText className="w-3.5 h-3.5" />
            <span>{stats.scrollsFound}/{stats.totalScrolls}</span>
          </div>

          {stats.comboCount > 1 && (
            <span className="text-xs font-bold text-red-400 font-mono-num">
              {stats.comboCount} Hit
            </span>
          )}
        </div>

        {/* Right: Stage Name + Pause */}
        <div className="flex items-center gap-2.5">
          <div className="hidden md:flex flex-col items-end bg-black/55 backdrop-blur-sm border border-white/10 px-3 py-1.5 rounded-lg">
            <span className="text-xs font-semibold text-stone-200">{levelData.name}</span>
            <span className="text-[11px] text-stone-400">{levelData.subtitle}</span>
          </div>

          <button
            onClick={onPause}
            aria-label="Pause Game"
            className="w-10 h-10 bg-black/65 hover:bg-stone-900 border border-white/15 rounded-lg flex items-center justify-center text-stone-100 pointer-events-auto active:scale-95 transition"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Boss Health Bar */}
      {bossHealth && (
        <div className="mx-auto w-72 sm:w-96 max-w-full flex flex-col items-center">
          <div className="text-xs font-display font-bold text-red-400 tracking-wider mb-1 drop-shadow">
            {bossHealth.name}
          </div>
          <div className="w-full bg-black/80 border border-red-900/70 h-3 rounded-sm overflow-hidden p-0.5">
            <div
              className="bg-gradient-to-r from-red-700 to-red-500 h-full transition-all duration-150"
              style={{ width: `${Math.max(0, (bossHealth.current / bossHealth.max) * 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
