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
    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center text-white select-none z-30">
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl flex flex-col items-center max-w-sm w-full mx-4">
        <h2 className="text-3xl font-black mb-6 text-amber-400">GAME PAUSED</h2>

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={onResume}
            className="flex items-center justify-center gap-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3 px-6 rounded-xl transition shadow-lg active:scale-95"
          >
            <Play className="w-5 h-5 fill-current" /> RESUME
          </button>

          <button
            onClick={onRestart}
            className="flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-lg active:scale-95"
          >
            <RotateCcw className="w-5 h-5" /> RESTART LEVEL
          </button>

          <button
            onClick={onOpenSettings}
            className="flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-lg active:scale-95"
          >
            <Settings className="w-5 h-5" /> SETTINGS
          </button>

          <button
            onClick={onReturnMenu}
            className="flex items-center justify-center gap-3 bg-red-950/60 hover:bg-red-900/60 border border-red-800 text-red-200 font-bold py-3 px-6 rounded-xl transition shadow-lg active:scale-95 mt-4"
          >
            <Home className="w-5 h-5" /> MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
};
