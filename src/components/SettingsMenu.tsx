import React, { useState } from 'react';
import { ArrowLeft, Volume2, Sliders } from 'lucide-react';
import { GameSettings } from '../types/game';
import { audioManager } from '../game/AudioManager';

interface SettingsMenuProps {
  settings: GameSettings;
  onSaveSettings: (settings: GameSettings) => void;
  onBack: () => void;
}

export const SettingsMenu: React.FC<SettingsMenuProps> = ({
  settings,
  onSaveSettings,
  onBack,
}) => {
  const [currentSettings, setCurrentSettings] = useState<GameSettings>(settings);

  const handleChange = (key: keyof GameSettings, value: any) => {
    const updated = { ...currentSettings, [key]: value };
    setCurrentSettings(updated);
    onSaveSettings(updated);
    audioManager.setVolumes(updated.masterVolume, updated.sfxVolume, updated.musicVolume);
  };

  return (
    <div className="absolute inset-0 bg-slate-950 flex flex-col text-white select-none z-30 p-4 md:p-8 overflow-y-auto">
      <div className="max-w-md mx-auto w-full flex flex-col flex-1">
        <div className="flex items-center mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg font-bold text-sm transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        </div>

        <h2 className="text-3xl font-black mb-8 text-center text-amber-400">SETTINGS</h2>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col gap-6">
          {/* Master Volume */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm font-bold">
              <span className="flex items-center gap-2"><Volume2 className="w-4 h-4 text-amber-400" /> Master Volume</span>
              <span>{Math.round(currentSettings.masterVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={currentSettings.masterVolume}
              onChange={(e) => handleChange('masterVolume', parseFloat(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          {/* SFX Volume */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm font-bold">
              <span>SFX Volume</span>
              <span>{Math.round(currentSettings.sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={currentSettings.sfxVolume}
              onChange={(e) => handleChange('sfxVolume', parseFloat(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          {/* Music Volume */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm font-bold">
              <span>Music Volume</span>
              <span>{Math.round(currentSettings.musicVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={currentSettings.musicVolume}
              onChange={(e) => handleChange('musicVolume', parseFloat(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          <div className="h-[1px] bg-slate-800 my-2" />

          {/* Touch Controls Opacity */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm font-bold">
              <span className="flex items-center gap-2"><Sliders className="w-4 h-4 text-indigo-400" /> Touch Controls Opacity</span>
              <span>{Math.round(currentSettings.touchControlsOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="1"
              step="0.05"
              value={currentSettings.touchControlsOpacity}
              onChange={(e) => handleChange('touchControlsOpacity', parseFloat(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
