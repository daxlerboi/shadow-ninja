import React from 'react';
import { ArrowLeft, ArrowRight, ChevronUp, Zap, Target } from 'lucide-react';
import { InputManager } from '../game/InputManager';

interface MobileControlsProps {
  inputManager: InputManager;
  opacity: number;
}

export const MobileControls: React.FC<MobileControlsProps> = ({ inputManager, opacity }) => {
  return (
    <div
      className="absolute inset-x-0 bottom-0 p-6 flex justify-between items-end pointer-events-none z-10 select-none"
      style={{ opacity }}
    >
      {/* Left side: Movement */}
      <div className="flex gap-4 pointer-events-auto">
        <button
          onTouchStart={() => inputManager.setTouchButton('left', true)}
          onTouchEnd={() => inputManager.setTouchButton('left', false)}
          onMouseDown={() => inputManager.setTouchButton('left', true)}
          onMouseUp={() => inputManager.setTouchButton('left', false)}
          onMouseLeave={() => inputManager.setTouchButton('left', false)}
          className="w-16 h-16 rounded-2xl bg-slate-800/80 backdrop-blur border border-slate-700/80 flex items-center justify-center text-white active:bg-indigo-600 shadow-xl transition-transform active:scale-95"
        >
          <ArrowLeft className="w-8 h-8" />
        </button>

        <button
          onTouchStart={() => inputManager.setTouchButton('right', true)}
          onTouchEnd={() => inputManager.setTouchButton('right', false)}
          onMouseDown={() => inputManager.setTouchButton('right', true)}
          onMouseUp={() => inputManager.setTouchButton('right', false)}
          onMouseLeave={() => inputManager.setTouchButton('right', false)}
          className="w-16 h-16 rounded-2xl bg-slate-800/80 backdrop-blur border border-slate-700/80 flex items-center justify-center text-white active:bg-indigo-600 shadow-xl transition-transform active:scale-95"
        >
          <ArrowRight className="w-8 h-8" />
        </button>
      </div>

      {/* Right side: Actions (Jump, Attack, Shuriken) */}
      <div className="flex items-end gap-3 pointer-events-auto">
        <button
          onTouchStart={() => inputManager.setTouchButton('shuriken', true)}
          onTouchEnd={() => inputManager.setTouchButton('shuriken', false)}
          onMouseDown={() => inputManager.setTouchButton('shuriken', true)}
          onMouseUp={() => inputManager.setTouchButton('shuriken', false)}
          onMouseLeave={() => inputManager.setTouchButton('shuriken', false)}
          className="w-14 h-14 rounded-2xl bg-sky-900/80 backdrop-blur border border-sky-700/80 flex items-center justify-center text-sky-200 active:bg-sky-700 shadow-xl transition-transform active:scale-95 mb-6"
        >
          <Target className="w-6 h-6" />
        </button>

        <button
          onTouchStart={() => inputManager.setTouchButton('attack', true)}
          onTouchEnd={() => inputManager.setTouchButton('attack', false)}
          onMouseDown={() => inputManager.setTouchButton('attack', true)}
          onMouseUp={() => inputManager.setTouchButton('attack', false)}
          onMouseLeave={() => inputManager.setTouchButton('attack', false)}
          className="w-16 h-16 rounded-2xl bg-red-900/80 backdrop-blur border border-red-700/80 flex items-center justify-center text-red-200 active:bg-red-700 shadow-xl transition-transform active:scale-95 mb-2"
        >
          <Zap className="w-7 h-7" />
        </button>

        <button
          onTouchStart={() => inputManager.setTouchButton('jump', true)}
          onTouchEnd={() => inputManager.setTouchButton('jump', false)}
          onMouseDown={() => inputManager.setTouchButton('jump', true)}
          onMouseUp={() => inputManager.setTouchButton('jump', false)}
          onMouseLeave={() => inputManager.setTouchButton('jump', false)}
          className="w-20 h-20 rounded-2xl bg-amber-600/90 backdrop-blur border border-amber-500/80 flex items-center justify-center text-slate-950 active:bg-amber-500 shadow-xl transition-transform active:scale-95"
        >
          <ChevronUp className="w-10 h-10 stroke-[3]" />
        </button>
      </div>
    </div>
  );
};
