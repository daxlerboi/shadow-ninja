import React, { useState } from 'react';
import { ArrowLeft, Lock, ScrollText, CheckCircle2 } from 'lucide-react';
import { SavedProgress } from '../types/game';

interface LevelSelectorProps {
  progress: SavedProgress;
  onSelectLevel: (worldId: number, levelId: number) => void;
  onBack: () => void;
}

const WORLDS = [
  { id: 1, name: 'Bamboo Forest', subtitle: 'World 1' },
  { id: 2, name: 'Shadow Village', subtitle: 'World 2' },
  { id: 3, name: 'Frozen Mountains', subtitle: 'World 3' },
  { id: 4, name: 'Lava Fortress', subtitle: 'World 4' },
  { id: 5, name: 'Dark Castle', subtitle: 'World 5' },
];

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  progress,
  onSelectLevel,
  onBack,
}) => {
  const [selectedWorld, setSelectedWorld] = useState<number>(1);
  const maxUnlockedLevel = progress.unlockedLevels[selectedWorld] || 0;

  return (
    <div className="absolute inset-0 bg-[#08070a] flex flex-col text-stone-100 select-none z-20 overflow-y-auto p-4 md:p-8">
      <div className="max-w-4xl mx-auto w-full flex flex-col flex-1">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 px-4 py-2 rounded-lg font-semibold text-sm transition whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-4 text-xs text-stone-300 font-mono-num">
            <span className="text-amber-400">{progress.totalCoins} Coins</span>
            <span aria-hidden="true">·</span>
            <span className="text-purple-300">{progress.crystalsCollected}/5 Crystals</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400">{progress.guardiansRescued} Guardians</span>
          </div>
        </div>

        <h2 className="font-display text-3xl font-black text-stone-100 mb-6">
          Select Stage
        </h2>

        {/* World Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-6">
          {WORLDS.map((w) => {
            const isSelected = selectedWorld === w.id;
            const isWorldUnlocked = (progress.unlockedLevels[w.id] || 0) >= 1;
            return (
              <button
                key={w.id}
                onClick={() => setSelectedWorld(w.id)}
                className={`p-3 rounded-lg border text-left transition ${
                  isSelected
                    ? 'bg-red-950/60 border-red-600 text-white'
                    : 'bg-stone-900/70 border-stone-800 text-stone-300 hover:bg-stone-900'
                } ${!isWorldUnlocked ? 'opacity-50' : ''}`}
              >
                <div className="text-xs text-stone-400">{w.subtitle}</div>
                <div className="font-bold text-sm truncate">{w.name}</div>
              </button>
            );
          })}
        </div>

        {/* Stages Grid */}
        <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-xl font-bold text-amber-300">
              {WORLDS.find((w) => w.id === selectedWorld)?.name}
            </h3>
            {maxUnlockedLevel === 0 && (
              <span className="text-xs text-stone-500">Clear the previous world to unlock</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3.5">
            {[1, 2, 3, 4, 5].map((levelId) => {
              const isUnlocked = levelId <= maxUnlockedLevel;
              const record = progress.levelScores[`${selectedWorld}-${levelId}`];

              return (
                <button
                  key={levelId}
                  disabled={!isUnlocked}
                  onClick={() => onSelectLevel(selectedWorld, levelId)}
                  className={`h-32 rounded-lg border flex flex-col justify-between p-4 text-left transition ${
                    isUnlocked
                      ? 'bg-stone-950/90 border-stone-700 hover:border-red-500 active:scale-95 cursor-pointer'
                      : 'bg-stone-950/40 border-stone-900 opacity-45 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-display font-bold text-base">
                      {levelId === 5 ? 'Boss' : `Stage ${levelId}`}
                    </span>
                    {record?.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : !isUnlocked ? (
                      <Lock className="w-4 h-4 text-stone-600" />
                    ) : null}
                  </div>

                  {isUnlocked ? (
                    <div className="flex flex-col gap-1 text-xs">
                      <span className="font-mono-num text-stone-300">
                        Best: {record ? record.score : 0}
                      </span>
                      <span className="flex items-center gap-1 text-amber-400 font-mono-num">
                        <ScrollText className="w-3.5 h-3.5" />
                        {record ? record.scrolls : 0}/3 Scrolls
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-stone-600">Locked</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
