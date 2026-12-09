import React from 'react';
import { Play, RotateCcw, Settings, Home } from 'lucide-react';

interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onReturnMenu: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  onResume,
  onRestart,
  onOpenSettings,
  onReturnMenu,
}) => {
  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center text-stone-100 select-none z-30 p-4">
      <div className="bg-stone-950 border border-stone-800 p-7 rounded-xl shadow-2xl flex flex-col items-center max-w-xs w-full">
        <h2 className="font-display text-2xl font-black mb-6 text-stone-100 tracking-wide">
          Paused
        </h2>

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={onResume}
            className="flex items-center justify-center gap-2.5 bg-red-700 hover:bg-red-600 text-white font-bold py-3 px-5 rounded-lg transition active:scale-95 whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Resume</span>
          </button>

          <button
            onClick={onRestart}
            className="flex items-center justify-center gap-2.5 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-100 font-semibold py-2.5 px-5 rounded-lg transition active:scale-95 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart Stage</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="flex items-center justify-center gap-2.5 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-100 font-semibold py-2.5 px-5 rounded-lg transition active:scale-95 whitespace-nowrap"
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>

          <button
            onClick={onReturnMenu}
            className="flex items-center justify-center gap-2.5 bg-transparent hover:bg-stone-900 border border-stone-800 text-stone-300 font-medium py-2.5 px-5 rounded-lg transition active:scale-95 mt-2 whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
