import React, { useState } from 'react';
import { ArrowLeft, Lock, Star, Trophy, Shield } from 'lucide-react';
import { SavedProgress } from '../types/game';

interface LevelSelectorProps {
  progress: SavedProgress;
  onSelectLevel: (worldId: number, levelId: number) => void;
  onBack: () => void;
}

const worlds = [
  { id: 1, name: 'World 1: Bamboo Forest', theme: 'bamboo', color: 'from-emerald-900 to-green-950 border-emerald-700' },
  { id: 2, name: 'World 2: Shadow Village', theme: 'village', color: 'from-amber-950 to-orange-950 border-amber-700' },
  { id: 3, name: 'World 3: Frozen Mountains', theme: 'snow', color: 'from-cyan-950 to-blue-950 border-cyan-700' },
  { id: 4, name: 'World 4: Lava Fortress', theme: 'lava', color: 'from-red-950 to-rose-950 border-red-700' },
  { id: 5, name: 'World 5: Dark Castle', theme: 'castle', color: 'from-purple-950 to-slate-950 border-purple-700' },
];

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  progress,
  onSelectLevel,
  onBack,
}) => {
  const [selectedWorld, setSelectedWorld] = useState<number>(1);

  const maxUnlockedLevel = progress.unlockedLevels[selectedWorld] || 1;

  return (
    <div className="absolute inset-0 bg-slate-950 flex flex-col text-white select-none z-20 overflow-y-auto p-4 md:p-8">
      <div className="flex items-center justify-between max-w-4xl mx-auto w-full mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg font-bold text-sm transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Menu
        </button>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-amber-400 font-bold">
            <Trophy className="w-5 h-5" /> {progress.totalCoins} Coins
          </div>
          <div className="flex items-center gap-2 text-purple-400 font-bold">
            <Shield className="w-5 h-5" /> {progress.crystalsCollected}/5 Crystals
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto w-full flex flex-col flex-1">
        <h2 className="text-2xl md:text-3xl font-black mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-yellow-500">
          SELECT WORLD & LEVEL
        </h2>

        {/* World Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
          {worlds.map((w) => {
            const isSelected = selectedWorld === w.id;
            const isUnlocked = progress.unlockedLevels[w.id] !== undefined;
            return (
              <button
                key={w.id}
                onClick={() => setSelectedWorld(w.id)}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                  isSelected ? 'bg-indigo-900 border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.4)]' : 'bg-slate-900 border-slate-800 hover:bg-slate-850'
                } ${!isUnlocked && 'opacity-50'}`}
              >
                <div className="font-bold text-sm text-center">World {w.id}</div>
                <div className="text-xs text-slate-400 text-center truncate w-full">{w.name.split(': ')[1]}</div>
              </button>
            );
          })}
        </div>

        {/* Level Grid */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl mb-8">
          <h3 className="text-xl font-bold mb-4 text-amber-300">
            {worlds.find((w) => w.id === selectedWorld)?.name}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((levelId) => {
              const isUnlocked = levelId <= maxUnlockedLevel;
              const key = `${selectedWorld}-${levelId}`;
              const levelScore = progress.levelScores[key];

              return (
                <button
                  key={levelId}
                  disabled={!isUnlocked}
                  onClick={() => onSelectLevel(selectedWorld, levelId)}
                  className={`h-32 rounded-xl border flex flex-col items-center justify-between p-4 transition-all ${
                    isUnlocked
                      ? 'bg-gradient-to-br from-slate-800 to-slate-900 border-indigo-500/50 hover:border-indigo-400 hover:shadow-[0_0_15px_rgba(99,102,241,0.3)] cursor-pointer active:scale-95'
                      : 'bg-slate-950 border-slate-900 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-black text-lg">Lvl {levelId}</span>
                    {levelId === 5 && <span className="text-xs bg-red-950 text-red-400 px-2 py-0.5 rounded border border-red-800">BOSS</span>}
                  </div>

                  {isUnlocked ? (
                    <div className="flex flex-col items-center gap-1 w-full">
                      <div className="text-xs text-amber-400 font-semibold">
                        Score: {levelScore ? levelScore.score : 0}
                      </div>
                      <div className="flex gap-1 text-yellow-400">
                        <Star className={`w-3.5 h-3.5 ${levelScore?.completed ? 'fill-current' : 'text-slate-600'}`} />
                        <Star className={`w-3.5 h-3.5 ${levelScore?.coins && levelScore.coins > 0 ? 'fill-current' : 'text-slate-600'}`} />
                        <Star className={`w-3.5 h-3.5 ${levelScore?.crystals && levelScore.crystals > 0 ? 'fill-current' : 'text-slate-600'}`} />
                      </div>
                    </div>
                  ) : (
                    <Lock className="w-6 h-6 text-slate-600" />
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
