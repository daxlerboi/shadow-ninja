export type GameScreen =
  | 'menu'
  | 'levelSelect'
  | 'upgrades'
  | 'playing'
  | 'paused'
  | 'settings'
  | 'credits'
  | 'gameOver'
  | 'victory';

export type WorldTheme = 'bamboo' | 'village' | 'snow' | 'lava' | 'castle';

export interface GameSettings {
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  touchControlsOpacity: number;
  onScreenControls: boolean;
  graphicsQuality: 'low' | 'medium' | 'high';
}

export interface UpgradeLevels {
  dashLevel: number;     // 1-5: reduces dash cooldown & increases dash slash damage
  katanaLevel: number;   // 1-5: increases katana damage & slash arc reach
  shurikenLevel: number; // 1-5: reduces shuriken cooldown & increases damage
  vitalityLevel: number; // 1-5: increases max health hearts (3 -> 7)
}

export interface PlayerStats {
  health: number;
  maxHealth: number;
  lives: number;
  score: number;
  coins: number;
  scrollsFound: number;
  totalScrolls: number;
  crystalsCollected: number;
  guardiansRescued: number;
  dashCooldownRatio: number;     // 0 = ready, 1 = full cooldown
  shurikenCooldownRatio: number; // 0 = ready, 1 = full cooldown
  comboCount: number;
}

export interface PlatformConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'solid' | 'wall' | 'moving' | 'falling' | 'ice' | 'disappearing' | 'bridge';
  moveRange?: {
    dx: number;
    dy: number;
    speed: number;
  };
  cycleOffset?: number;
}

export interface EnemyConfig {
  id: string;
  type: 'slime' | 'ninja' | 'samurai' | 'bat' | 'fire' | 'ice' | 'warrior';
  x: number;
  y: number;
  patrolDistance?: number;
}

export interface CollectibleConfig {
  id: string;
  type: 'coin' | 'gem' | 'scroll' | 'crystal' | 'heart' | 'life' | 'guardian';
  x: number;
  y: number;
}

export interface HazardConfig {
  id: string;
  type: 'spikes' | 'lava' | 'saw' | 'icicle' | 'poison';
  x: number;
  y: number;
  width: number;
  height: number;
  moveRange?: {
    dx: number;
    dy: number;
    speed: number;
  };
}

export interface DestructibleConfig {
  id: string;
  type: 'crate' | 'jar';
  x: number;
  y: number;
  drop: 'coin' | 'gem' | 'heart' | 'none';
}

export interface BossConfig {
  type: 'forest_guardian' | 'rogue_samurai' | 'ice_demon' | 'flame_warrior' | 'shadow_lord';
  name: string;
  x: number;
  y: number;
  arenaMinX: number;
  arenaMaxX: number;
  health: number;
  maxHealth: number;
}

export interface LevelData {
  worldId: number;
  levelId: number;
  name: string;
  subtitle: string;
  theme: WorldTheme;
  width: number;
  height: number;
  playerStart: { x: number; y: number };
  platforms: PlatformConfig[];
  enemies: EnemyConfig[];
  collectibles: CollectibleConfig[];
  hazards: HazardConfig[];
  destructibles: DestructibleConfig[];
  checkpoints: { x: number; y: number }[];
  exitDoor: { x: number; y: number; width: number; height: number };
  boss?: BossConfig;
}

export interface LevelRecord {
  score: number;
  coins: number;
  scrolls: number;
  crystals: number;
  guardians: number;
  completed: boolean;
}

export interface SavedProgress {
  unlockedLevels: { [worldId: number]: number };
  levelScores: { [key: string]: LevelRecord };
  totalCoins: number;
  crystalsCollected: number;
  guardiansRescued: number;
  upgrades: UpgradeLevels;
}
