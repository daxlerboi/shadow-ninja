import React from 'react';
import { Play, Map, Settings, Award } from 'lucide-react';
import { audioManager } from '../game/AudioManager';

interface MainMenuProps {
  onStartGame: () => void;
  onOpenLevelSelect: () => void;
  onOpenSettings: () => void;
  hasSavedGame: boolean;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartGame,
  onOpenLevelSelect,
  onOpenSettings,
  hasSavedGame,
}) => {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 flex flex-col items-center justify-center text-white select-none overflow-hidden z-20">
      {/* Background ambient glowing moon & parallax stars */}
      <div className="absolute w-64 h-64 bg-amber-500/10 rounded-full blur-3xl top-12 left-1/2 -translate-x-1/2 pointer-events-none" />
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center max-w-md w-full px-6">
        <div className="mb-2 text-amber-400 font-bold tracking-widest uppercase text-xs">Shadow Kingdom Chronicles</div>
        <h1 className="text-5xl md:text-6xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-600 mb-2 text-center drop-shadow-[0_5px_15px_rgba(245,158,11,0.4)]">
          SHADOW NINJA
        </h1>
        <p className="text-slate-400 text-sm mb-10 text-center">
          Defeat the Shadow Lord, rescue the guardians, and recover the 5 Sacred Crystals!
        </p>

        <div className="flex flex-col gap-4 w-full">
          <button
            onClick={() => {
              audioManager.startMusic();
              onStartGame();
            }}
            className="flex items-center justify-center gap-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black py-4 px-8 rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.5)] transition-all transform active:scale-95 text-lg"
          >
            <Play className="w-6 h-6 fill-current" />
            {hasSavedGame ? 'CONTINUE ADVENTURE' : 'NEW GAME'}
          </button>

          <button
            onClick={() => {
              audioManager.startMusic();
              onOpenLevelSelect();
            }}
            className="flex items-center justify-center gap-3 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-white font-bold py-3.5 px-8 rounded-xl transition-all transform active:scale-95 shadow-lg"
          >
            <Map className="w-5 h-5 text-indigo-400" />
            SELECT LEVEL
          </button>

          <button
            onClick={onOpenSettings}
            className="flex items-center justify-center gap-3 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-white font-bold py-3.5 px-8 rounded-xl transition-all transform active:scale-95 shadow-lg"
          >
            <Settings className="w-5 h-5 text-slate-400" />
            SETTINGS
          </button>
        </div>

        <div className="mt-12 text-xs text-slate-500 text-center">
          Optimized for Mobile Touch & Desktop Keyboard
        </div>
      </div>
    </div>
  );
};
