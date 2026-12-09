import { SavedProgress, GameSettings, UpgradeLevels, LevelRecord } from '../types/game';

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
  graphicsQuality: 'high',
};

export const UPGRADE_COSTS = [0, 30, 75, 140, 240];

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

export class SaveSystem {
  public static loadProgress(): SavedProgress {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return { ...defaultProgress, upgrades: { ...defaultUpgrades } };

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return { ...defaultProgress, upgrades: { ...defaultUpgrades } };
      }

      const unlockedLevels: { [worldId: number]: number } = { 1: 1 };
      if (parsed.unlockedLevels && typeof parsed.unlockedLevels === 'object') {
        for (let w = 1; w <= 5; w++) {
          const val = parsed.unlockedLevels[w];
          if (typeof val === 'number' && Number.isFinite(val) && val >= 1) {
            unlockedLevels[w] = clampInt(val, 1, 5, 1);
          }
        }
      }

      const levelScores: { [key: string]: LevelRecord } = {};
      if (parsed.levelScores && typeof parsed.levelScores === 'object') {
        for (const [k, rec] of Object.entries(parsed.levelScores)) {
          if (!/^[1-5]-[1-5]$/.test(k) || !rec || typeof rec !== 'object') continue;
          const r = rec as Partial<LevelRecord>;
          levelScores[k] = {
            score: clampInt(r.score, 0, 9999999, 0),
            coins: clampInt(r.coins, 0, 99999, 0),
            scrolls: clampInt(r.scrolls, 0, 3, 0),
            crystals: clampInt(r.crystals, 0, 1, 0),
            guardians: clampInt(r.guardians, 0, 10, 0),
            completed: Boolean(r.completed),
          };
        }
      }

      const rawUpgrades = parsed.upgrades && typeof parsed.upgrades === 'object' ? parsed.upgrades : {};
      const upgrades: UpgradeLevels = {
        dashLevel: clampInt(rawUpgrades.dashLevel, 1, 5, 1),
        katanaLevel: clampInt(rawUpgrades.katanaLevel, 1, 5, 1),
        shurikenLevel: clampInt(rawUpgrades.shurikenLevel, 1, 5, 1),
        vitalityLevel: clampInt(rawUpgrades.vitalityLevel, 1, 5, 1),
      };

      return {
        unlockedLevels,
        levelScores,
        totalCoins: clampInt(parsed.totalCoins, 0, 9999999, 0),
        crystalsCollected: clampInt(parsed.crystalsCollected, 0, 5, 0),
        guardiansRescued: clampInt(parsed.guardiansRescued, 0, 25, 0),
        upgrades,
      };
    } catch (e) {
      console.error('Corrupted save data detected, falling back to default:', e);
      return { ...defaultProgress, upgrades: { ...defaultUpgrades } };
    }
  }

  public static saveProgress(progress: SavedProgress): void {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.error('Failed to save progress (storage may be full or restricted):', e);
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
  ): { progress: SavedProgress; coinsAddedToWallet: number } {
    const progress = this.loadProgress();
    const key = `${worldId}-${levelId}`;

    const existing: LevelRecord = progress.levelScores[key] || {
      score: 0,
      coins: 0,
      scrolls: 0,
      crystals: 0,
      guardians: 0,
      completed: false,
    };

    const safeCoins = Math.max(0, Math.floor(coinsEarned));
    const safeScrolls = Math.max(0, Math.min(3, Math.floor(scrollsFound)));
    const safeCrystals = Math.max(0, Math.min(1, Math.floor(crystalsEarned)));
    const safeGuardians = Math.max(0, Math.floor(guardiansRescued));

    // Only award the delta above previous best-run record to prevent replay farming
    const coinsDelta = Math.max(0, safeCoins - existing.coins);
    const crystalsDelta = Math.max(0, safeCrystals - existing.crystals);
    const guardiansDelta = Math.max(0, safeGuardians - existing.guardians);

    progress.levelScores[key] = {
      score: Math.max(existing.score, Math.max(0, Math.floor(score))),
      coins: Math.max(existing.coins, safeCoins),
      scrolls: Math.max(existing.scrolls, safeScrolls),
      crystals: Math.max(existing.crystals, safeCrystals),
      guardians: Math.max(existing.guardians, safeGuardians),
      completed: true,
    };

    progress.totalCoins += coinsDelta;
    progress.crystalsCollected = Math.min(5, progress.crystalsCollected + crystalsDelta);
    progress.guardiansRescued += guardiansDelta;

    const currentUnlocked = progress.unlockedLevels[worldId] || 1;
    if (levelId >= currentUnlocked && levelId < 5) {
      progress.unlockedLevels[worldId] = levelId + 1;
    } else if (levelId === 5 && worldId < 5) {
      if (!progress.unlockedLevels[worldId + 1]) {
        progress.unlockedLevels[worldId + 1] = 1;
      }
    }

    this.saveProgress(progress);
    return { progress, coinsAddedToWallet: coinsDelta };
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
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...defaultSettings };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return { ...defaultSettings };

      const quality =
        parsed.graphicsQuality === 'low' ||
        parsed.graphicsQuality === 'medium' ||
        parsed.graphicsQuality === 'high'
          ? parsed.graphicsQuality
          : 'high';

      return {
        masterVolume: clampNum(parsed.masterVolume, 0, 1, defaultSettings.masterVolume),
        sfxVolume: clampNum(parsed.sfxVolume, 0, 1, defaultSettings.sfxVolume),
        musicVolume: clampNum(parsed.musicVolume, 0, 1, defaultSettings.musicVolume),
        touchControlsOpacity: clampNum(parsed.touchControlsOpacity, 0.3, 1, defaultSettings.touchControlsOpacity),
        onScreenControls: typeof parsed.onScreenControls === 'boolean' ? parsed.onScreenControls : defaultSettings.onScreenControls,
        graphicsQuality: quality,
      };
    } catch (e) {
      console.error('Failed to load settings, using defaults:', e);
      return { ...defaultSettings };
    }
  }

  public static saveSettings(settings: GameSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
  }
}
