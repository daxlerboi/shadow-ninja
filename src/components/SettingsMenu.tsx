import React, { useState } from 'react';
import { ArrowLeft, Volume2, Sliders, Trash2, Monitor } from 'lucide-react';
import { GameSettings } from '../types/game';
import { audioManager } from '../game/AudioManager';

interface SettingsMenuProps {
  settings: GameSettings;
  onSaveSettings: (settings: GameSettings) => void;
  onResetProgress: () => void;
  onBack: () => void;
}

export const SettingsMenu: React.FC<SettingsMenuProps> = ({
  settings,
  onSaveSettings,
  onResetProgress,
  onBack,
}) => {
  const [currentSettings, setCurrentSettings] = useState<GameSettings>(settings);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleChange = <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    const updated = { ...currentSettings, [key]: value };
    setCurrentSettings(updated);
    onSaveSettings(updated);
    audioManager.setVolumes(updated.masterVolume, updated.sfxVolume, updated.musicVolume);
  };

  return (
    <div className="absolute inset-0 bg-[#08070a] flex flex-col text-stone-100 select-none z-30 p-4 md:p-8 overflow-y-auto">
      <div className="max-w-md mx-auto w-full flex flex-col flex-1">
        <div className="flex items-center mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 px-4 py-2 rounded-lg font-semibold text-sm transition whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        </div>

        <h2 className="font-display text-3xl font-black mb-6 text-stone-100">Settings</h2>

        <div className="bg-stone-900/70 border border-stone-800 rounded-xl p-6 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm font-semibold">
              <span className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-red-400" />
                Master Volume
              </span>
              <span className="font-mono-num">{Math.round(currentSettings.masterVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={currentSettings.masterVolume}
              onChange={(e) => handleChange('masterVolume', parseFloat(e.target.value))}
              className="w-full accent-red-600 cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm font-semibold">
              <span>Sound Effects</span>
              <span className="font-mono-num">{Math.round(currentSettings.sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={currentSettings.sfxVolume}
              onChange={(e) => handleChange('sfxVolume', parseFloat(e.target.value))}
              className="w-full accent-red-600 cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm font-semibold">
              <span>Music Volume</span>
              <span className="font-mono-num">{Math.round(currentSettings.musicVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={currentSettings.musicVolume}
              onChange={(e) => handleChange('musicVolume', parseFloat(e.target.value))}
              className="w-full accent-red-600 cursor-pointer"
            />
          </div>

          <div className="h-[1px] bg-stone-800 my-1" />

          {/* Graphics Quality */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold flex items-center gap-2">
              <Monitor className="w-4 h-4 text-stone-400" />
              Graphics Quality
            </span>
            <div className="flex items-center gap-1 p-1 bg-stone-950 border border-stone-800 rounded-lg">
              {(['low', 'medium', 'high'] as const).map((q) => (
                <button
                  key={q}
                  onClick={() => handleChange('graphicsQuality', q)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md capitalize transition ${
                    currentSettings.graphicsQuality === q
                      ? 'bg-red-700 text-white'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">On-Screen Touch Controls</span>
            <button
              onClick={() => handleChange('onScreenControls', !currentSettings.onScreenControls)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${
                currentSettings.onScreenControls
                  ? 'bg-red-700 text-white'
                  : 'bg-stone-800 text-stone-400'
              }`}
            >
              {currentSettings.onScreenControls ? 'Enabled' : 'Hidden'}
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm font-semibold">
              <span className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                Touch Opacity
              </span>
              <span className="font-mono-num">{Math.round(currentSettings.touchControlsOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="1"
              step="0.05"
              value={currentSettings.touchControlsOpacity}
              onChange={(e) => handleChange('touchControlsOpacity', parseFloat(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          <div className="h-[1px] bg-stone-800 my-1" />

          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="flex items-center justify-center gap-2 text-xs font-semibold text-stone-400 hover:text-red-400 py-2 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Saved Progress</span>
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 bg-red-950/40 border border-red-900/60 p-3 rounded-lg">
              <span className="text-xs text-red-200">Erase all stages &amp; upgrades?</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 text-xs bg-stone-800 rounded text-stone-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="px-2.5 py-1 text-xs bg-red-700 hover:bg-red-600 rounded text-white font-bold"
                >
                  Erase
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
