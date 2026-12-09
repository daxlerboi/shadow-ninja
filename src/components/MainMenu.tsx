import React from 'react';
import { Play, Map, Swords, Settings, BookOpen } from 'lucide-react';
import { MenuBackdropCanvas } from './MenuBackdropCanvas';
import { audioManager } from '../game/AudioManager';

interface MainMenuProps {
  onStartGame: () => void;
  onOpenLevelSelect: () => void;
  onOpenUpgrades: () => void;
  onOpenSettings: () => void;
  onOpenCredits: () => void;
  hasSavedGame: boolean;
  totalCoins: number;
  crystalsCollected: number;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartGame,
  onOpenLevelSelect,
  onOpenUpgrades,
  onOpenSettings,
  onOpenCredits,
  hasSavedGame,
  totalCoins,
  crystalsCollected,
}) => {
  return (
    <div className="absolute inset-0 bg-[#050508] flex items-center text-stone-100 select-none overflow-hidden z-20">
      <MenuBackdropCanvas />
      {/* Contrast scrim on left for clear title typography */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent pointer-events-none" />

      <div className="relative z-10 w-full max-w-5xl mx-auto px-6 md:px-12 py-8 flex flex-col justify-between h-full max-h-[680px]">
        {/* Top quiet metadata bar */}
        <div className="flex items-center justify-between text-xs text-stone-400">
          <div className="flex items-center gap-3">
            <span>5 Worlds</span>
            <span aria-hidden="true">·</span>
            <span>25 Stages</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num text-amber-400">{totalCoins} Coins</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num text-purple-300">{crystalsCollected}/5 Crystals</span>
          </div>
          <button
            onClick={onOpenCredits}
            className="flex items-center gap-1.5 text-stone-400 hover:text-stone-100 transition-colors py-1 px-2 whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Story &amp; Credits</span>
          </button>
        </div>

        {/* Center Title & Action Stack */}
        <div className="max-w-md my-auto">
          <p className="text-xs font-semibold tracking-widest text-red-400 mb-2">
            Chronicles of Kai
          </p>
          <h1 className="font-display text-5xl sm:text-6xl font-black tracking-wide text-stone-50 leading-none mb-4">
            SHADOW NINJA
          </h1>
          <p className="text-sm text-stone-300 leading-relaxed mb-8">
            Slice through darkness with katana and shadow dash. Climb sheer cliffs, uncover hidden scrolls, and reclaim the five Sacred Crystals from the Shadow Lord.
          </p>

          <div className="flex flex-col gap-3 max-w-xs">
            <button
              onClick={() => {
                audioManager.startMusic();
                onStartGame();
              }}
              className="flex items-center justify-center gap-3 bg-red-700 hover:bg-red-600 text-white font-bold py-3.5 px-6 rounded-lg shadow-[0_6px_24px_rgba(185,28,28,0.45)] transition-transform active:scale-95 whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{hasSavedGame ? 'Continue Journey' : 'Play Adventure'}</span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  audioManager.startMusic();
                  onOpenLevelSelect();
                }}
                className="flex items-center justify-center gap-2 bg-stone-900/90 hover:bg-stone-800 border border-stone-700/80 text-stone-100 font-semibold py-3 px-4 rounded-lg transition-transform active:scale-95 whitespace-nowrap text-sm"
              >
                <Map className="w-4 h-4 text-amber-400" />
                <span>Stages</span>
              </button>

              <button
                onClick={() => {
                  audioManager.startMusic();
                  onOpenUpgrades();
                }}
                className="flex items-center justify-center gap-2 bg-stone-900/90 hover:bg-stone-800 border border-stone-700/80 text-stone-100 font-semibold py-3 px-4 rounded-lg transition-transform active:scale-95 whitespace-nowrap text-sm"
              >
                <Swords className="w-4 h-4 text-red-400" />
                <span>Dojo</span>
              </button>
            </div>

            <button
              onClick={onOpenSettings}
              className="flex items-center justify-center gap-2 bg-stone-950/75 hover:bg-stone-900 border border-stone-800 text-stone-300 font-medium py-2.5 px-4 rounded-lg transition-colors whitespace-nowrap text-sm"
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </div>
        </div>

        {/* Bottom concise controls guide */}
        <div className="hidden sm:flex items-center gap-4 text-xs text-stone-400">
          <span>Move: A / D or Arrows</span>
          <span aria-hidden="true">·</span>
          <span>Jump / Wall-Jump: Space / W</span>
          <span aria-hidden="true">·</span>
          <span>Katana: J</span>
          <span aria-hidden="true">·</span>
          <span>Shuriken: K</span>
          <span aria-hidden="true">·</span>
          <span>Shadow Dash: L / Shift</span>
        </div>
      </div>
    </div>
  );
};
