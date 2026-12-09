import React from 'react';
import { ArrowLeft, Zap, Sword, Disc, Heart } from 'lucide-react';
import { SavedProgress, UpgradeLevels } from '../types/game';
import { UPGRADE_COSTS } from '../game/SaveSystem';
import { audioManager } from '../game/AudioManager';

interface UpgradesMenuProps {
  progress: SavedProgress;
  onUpgrade: (key: keyof UpgradeLevels) => void;
  onBack: () => void;
}

const UPGRADE_ITEMS: {
  key: keyof UpgradeLevels;
  title: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    key: 'dashLevel',
    title: 'Shadow Dash',
    desc: 'Slices through enemies & chasms. Reduces cooldown and boosts dash damage.',
    icon: <Zap className="w-5 h-5 text-red-400" />,
  },
  {
    key: 'katanaLevel',
    title: 'Katana Mastery',
    desc: 'Increases melee blade damage and widens each crescent slash arc.',
    icon: <Sword className="w-5 h-5 text-amber-400" />,
  },
  {
    key: 'shurikenLevel',
    title: 'Shuriken Pouch',
    desc: 'Reduces throw cooldown and increases projectile lethality.',
    icon: <Disc className="w-5 h-5 text-sky-400" />,
  },
  {
    key: 'vitalityLevel',
    title: 'Shinobi Vitality',
    desc: 'Forges body resilience, granting +1 maximum Heart per rank.',
    icon: <Heart className="w-5 h-5 text-rose-500" />,
  },
];

export const UpgradesMenu: React.FC<UpgradesMenuProps> = ({ progress, onUpgrade, onBack }) => {
  return (
    <div className="absolute inset-0 bg-[#08070a] flex flex-col text-stone-100 select-none z-20 overflow-y-auto p-4 md:p-8">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 px-4 py-2 rounded-lg font-semibold text-sm transition whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="text-sm font-semibold text-amber-400 font-mono-num">
            {progress.totalCoins} Coins Available
          </div>
        </div>

        <h2 className="font-display text-3xl font-black text-stone-100 mb-1">Training Dojo</h2>
        <p className="text-sm text-stone-400 mb-6">
          Spend coins gathered from enemies, crates, and stages to sharpen Kai&apos;s ninja arts.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {UPGRADE_ITEMS.map((item) => {
            const level = progress.upgrades[item.key];
            const isMax = level >= 5;
            const cost = isMax ? 0 : UPGRADE_COSTS[level];
            const canAfford = !isMax && progress.totalCoins >= cost;

            return (
              <div
                key={item.key}
                className="bg-stone-900/70 border border-stone-800 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      {item.icon}
                      <h3 className="font-bold text-base text-stone-100">{item.title}</h3>
                    </div>
                    <span className="font-mono-num text-xs text-stone-400">
                      Rank {level} / 5
                    </span>
                  </div>

                  <p className="text-xs text-stone-400 leading-relaxed mb-3">{item.desc}</p>

                  {/* Rank bars */}
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((r) => (
                      <div
                        key={r}
                        className={`h-1.5 flex-1 rounded-sm ${
                          r <= level ? 'bg-red-600' : 'bg-stone-800'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <button
                  disabled={isMax || !canAfford}
                  onClick={() => {
                    audioManager.playGem();
                    onUpgrade(item.key);
                  }}
                  className={`py-2.5 px-4 rounded-lg text-sm font-bold transition whitespace-nowrap ${
                    isMax
                      ? 'bg-stone-800/60 text-stone-500 cursor-default'
                      : canAfford
                      ? 'bg-red-700 hover:bg-red-600 text-white active:scale-95'
                      : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  {isMax ? 'Mastered' : `Upgrade · ${cost} Coins`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
