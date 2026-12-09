import React, { useRef, useEffect } from 'react';
import { ArrowLeft, ArrowRight, ChevronUp, Sword, Disc, Zap } from 'lucide-react';
import { InputManager, TouchAction } from '../game/InputManager';

interface MobileControlsProps {
  inputManager: InputManager;
  opacity: number;
  dashCooldownRatio: number;
  shurikenCooldownRatio: number;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  inputManager,
  opacity,
  dashCooldownRatio,
  shurikenCooldownRatio,
}) => {
  const activePointersRef = useRef<Map<TouchAction, Set<number>>>(new Map());

  useEffect(() => {
    const pointersMap = activePointersRef.current;
    return () => {
      pointersMap.clear();
      inputManager.resetTouch();
    };
  }, [inputManager]);

  const setPointerActive = (action: TouchAction, pointerId: number, down: boolean) => {
    let set = activePointersRef.current.get(action);
    if (!set) {
      set = new Set<number>();
      activePointersRef.current.set(action, set);
    }
    if (down) {
      set.add(pointerId);
    } else {
      set.delete(pointerId);
    }
    inputManager.setTouchButton(action, set.size > 0);
  };

  const bindPointer = (action: TouchAction) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture unsupported
      }
      setPointerActive(action, e.pointerId, true);
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setPointerActive(action, e.pointerId, false);
    },
    onPointerCancel: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      setPointerActive(action, e.pointerId, false);
    },
    onLostPointerCapture: (e: React.PointerEvent<HTMLButtonElement>) => {
      setPointerActive(action, e.pointerId, false);
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  return (
    <div
      className="mobile-controls absolute inset-x-0 bottom-0 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6 flex justify-between items-end pointer-events-none z-10 select-none"
      style={{ opacity }}
    >
      {/* Left Thumb Pad: Move Left / Right */}
      <div className="flex gap-3 pointer-events-auto">
        <button
          {...bindPointer('left')}
          aria-label="Move Left"
          className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-black/55 border border-white/20 flex items-center justify-center text-stone-100 active:bg-red-800/75 active:scale-95 transition-transform touch-none"
        >
          <ArrowLeft className="w-7 h-7" />
        </button>

        <button
          {...bindPointer('right')}
          aria-label="Move Right"
          className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-black/55 border border-white/20 flex items-center justify-center text-stone-100 active:bg-red-800/75 active:scale-95 transition-transform touch-none"
        >
          <ArrowRight className="w-7 h-7" />
        </button>
      </div>

      {/* Right Thumb Cluster: Shuriken, Katana, Shadow Dash, Jump */}
      <div className="relative w-52 h-40 sm:w-56 sm:h-44 pointer-events-auto">
        <button
          {...bindPointer('shuriken')}
          aria-label="Throw Shuriken"
          className="absolute left-0 bottom-16 w-14 h-14 rounded-full bg-black/60 border border-sky-400/40 flex items-center justify-center text-sky-200 active:bg-sky-700/80 active:scale-95 transition-transform overflow-hidden touch-none"
        >
          <Disc className="w-6 h-6" />
          {shurikenCooldownRatio > 0 && (
            <div
              className="absolute inset-x-0 bottom-0 bg-black/70 pointer-events-none"
              style={{ height: `${Math.min(100, shurikenCooldownRatio * 100)}%` }}
            />
          )}
        </button>

        <button
          {...bindPointer('attack')}
          aria-label="Katana Slash"
          className="absolute left-12 bottom-0 w-16 h-16 rounded-full bg-black/60 border border-amber-400/50 flex items-center justify-center text-amber-200 active:bg-amber-700/80 active:scale-95 transition-transform touch-none"
        >
          <Sword className="w-7 h-7" />
        </button>

        <button
          {...bindPointer('dash')}
          aria-label="Shadow Dash"
          className="absolute right-18 bottom-20 w-14 h-14 rounded-full bg-red-950/75 border border-red-500/60 flex items-center justify-center text-red-200 active:bg-red-700 active:scale-95 transition-transform overflow-hidden touch-none"
        >
          <Zap className="w-6 h-6" />
          {dashCooldownRatio > 0 && (
            <div
              className="absolute inset-x-0 bottom-0 bg-black/75 pointer-events-none"
              style={{ height: `${Math.min(100, dashCooldownRatio * 100)}%` }}
            />
          )}
        </button>

        <button
          {...bindPointer('jump')}
          aria-label="Jump"
          className="absolute right-0 bottom-1 w-20 h-20 rounded-full bg-red-800/75 border border-red-400/60 flex items-center justify-center text-white active:bg-red-600 active:scale-95 transition-transform shadow-[0_0_18px_rgba(185,28,28,0.4)] touch-none"
        >
          <ChevronUp className="w-9 h-9 stroke-[2.8]" />
        </button>
      </div>
    </div>
  );
};
