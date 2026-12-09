import { SavedProgress, GameSettings, UpgradeLevels } from '../types/game';

const SAVE_KEY = 'shadow_ninja_arashi_save_v2';
const SETTINGS_KEY = 'shadow_ninja_arashi_settings_v2';

const defaultUpgrades: UpgradeLevels = {
  dashLevel: 1,
  katanaLevel: 1,
  shurikenLevel: 1,
  vitalityLevel: 1,
};

const defaultProgress: SavedProgress = {
  unlockedLevels: { 1: 1 },
  levelScores: {},
  totalCoins: 0,
  crystalsCollected: 0,
  guardiansRescued: 0,
  upgrades: { ...defaultUpgrades },
};

const defaultSettings: GameSettings = {
  masterVolume: 0.75,
  sfxVolume: 0.85,
  musicVolume: 0.55,
  touchControlsOpacity: 0.82,
  onScreenControls: true,
};

export const UPGRADE_COSTS = [0, 30, 75, 140, 240]; // cost to go to level 2, 3, 4, 5

export class SaveSystem {
  public static loadProgress(): SavedProgress {
    try {
      const data = localStorage.getItem(SAVE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        return {
          ...defaultProgress,
          ...parsed,
          upgrades: { ...defaultUpgrades, ...(parsed.upgrades || {}) },
        };
      }
    } catch (e) {
      console.error('Failed to load progress', e);
    }
    return { ...defaultProgress, upgrades: { ...defaultUpgrades } };
  }

  public static saveProgress(progress: SavedProgress): void {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.error('Failed to save progress', e);
    }
  }

  public static recordLevelComplete(
    worldId: number,
    levelId: number,
    score: number,
    coinsEarned: number,
    scrollsFound: number,
    crystalsEarned: number,
    guardiansRescued: number
  ): SavedProgress {
    const progress = this.loadProgress();
    const key = `${worldId}-${levelId}`;

    const existing = progress.levelScores[key] || {
      score: 0,
      coins: 0,
      scrolls: 0,
      crystals: 0,
      completed: false,
    };

    const newCrystalsDelta = Math.max(0, crystalsEarned - existing.crystals);

    progress.levelScores[key] = {
      score: Math.max(existing.score, score),
      coins: Math.max(existing.coins, coinsEarned),
      scrolls: Math.max(existing.scrolls, scrollsFound),
      crystals: Math.max(existing.crystals, crystalsEarned),
      completed: true,
    };

    progress.totalCoins += coinsEarned;
    progress.crystalsCollected = Math.min(5, progress.crystalsCollected + newCrystalsDelta);
    progress.guardiansRescued += guardiansRescued;

    const currentUnlocked = progress.unlockedLevels[worldId] || 1;
    if (levelId >= currentUnlocked && levelId < 5) {
      progress.unlockedLevels[worldId] = levelId + 1;
    } else if (levelId === 5 && worldId < 5) {
      if (!progress.unlockedLevels[worldId + 1]) {
        progress.unlockedLevels[worldId + 1] = 1;
      }
    }

    this.saveProgress(progress);
    return progress;
  }

  public static purchaseUpgrade(key: keyof UpgradeLevels): { success: boolean; progress: SavedProgress } {
    const progress = this.loadProgress();
    const currentLvl = progress.upgrades[key];
    if (currentLvl >= 5) {
      return { success: false, progress };
    }
    const cost = UPGRADE_COSTS[currentLvl];
    if (progress.totalCoins < cost) {
      return { success: false, progress };
    }

    progress.totalCoins -= cost;
    progress.upgrades[key] = currentLvl + 1;
    this.saveProgress(progress);
    return { success: true, progress };
  }

  public static resetProgress(): SavedProgress {
    const fresh: SavedProgress = {
      unlockedLevels: { 1: 1 },
      levelScores: {},
      totalCoins: 0,
      crystalsCollected: 0,
      guardiansRescued: 0,
      upgrades: { ...defaultUpgrades },
    };
    this.saveProgress(fresh);
    return fresh;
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
    return { ...defaultSettings };
  }

  public static saveSettings(settings: GameSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  }
}
