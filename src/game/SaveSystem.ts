import { SavedProgress, GameSettings } from '../types/game';

const SAVE_KEY = 'shadow_ninja_save_v1';
const SETTINGS_KEY = 'shadow_ninja_settings_v1';

const defaultProgress: SavedProgress = {
  unlockedLevels: { 1: 1 }, // World 1, Level 1 unlocked by default
  levelScores: {},
  totalCoins: 0,
  crystalsCollected: 0,
};

const defaultSettings: GameSettings = {
  masterVolume: 0.7,
  sfxVolume: 0.8,
  musicVolume: 0.5,
  touchControlsOpacity: 0.8,
  onScreenControls: true,
};

export class SaveSystem {
  public static loadProgress(): SavedProgress {
    try {
      const data = localStorage.getItem(SAVE_KEY);
      if (data) {
        return { ...defaultProgress, ...JSON.parse(data) };
      }
    } catch (e) {
      console.error('Failed to load progress', e);
    }
    return defaultProgress;
  }

  public static saveProgress(progress: SavedProgress): void {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.error('Failed to save progress', e);
    }
  }

  public static recordLevelComplete(worldId: number, levelId: number, score: number, coins: number, crystals: number) {
    const progress = this.loadProgress();
    const key = `${worldId}-${levelId}`;
    
    const existing = progress.levelScores[key] || { score: 0, coins: 0, crystals: 0, completed: false };
    progress.levelScores[key] = {
      score: Math.max(existing.score, score),
      coins: Math.max(existing.coins, coins),
      crystals: Math.max(existing.crystals, crystals),
      completed: true,
    };

    progress.totalCoins += coins;
    progress.crystalsCollected += crystals;

    // Unlock next level
    const currentUnlocked = progress.unlockedLevels[worldId] || 1;
    if (levelId >= currentUnlocked && levelId < 5) {
      progress.unlockedLevels[worldId] = levelId + 1;
    } else if (levelId === 5 && worldId < 5) {
      // Unlock next world level 1
      if (!progress.unlockedLevels[worldId + 1]) {
        progress.unlockedLevels[worldId + 1] = 1;
      }
    }

    this.saveProgress(progress);
    return progress;
  }

  public static loadSettings(): GameSettings {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      if (data) {
        return { ...defaultSettings, ...JSON.parse(data) };
      }
    } catch (e) {
      console.error('Failed to load settings', e);
    }
    return defaultSettings;
  }

  public static saveSettings(settings: GameSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  }
}
