export type GameScreen = 'menu' | 'levelSelect' | 'playing' | 'paused' | 'settings' | 'gameOver' | 'victory';

export interface GameSettings {
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  touchControlsOpacity: number;
  onScreenControls: boolean;
}

export interface PlayerStats {
  health: number;
  maxHealth: number;
  lives: number;
  score: number;
  coins: number;
  crystalsCollected: number;
}

export interface LevelData {
  worldId: number;
  levelId: number;
  name: string;
  theme: 'bamboo' | 'village' | 'snow' | 'lava' | 'castle';
  width: number;
  height: number;
  playerStart: { x: number; y: number };
  platforms: PlatformConfig[];
  enemies: EnemyConfig[];
  collectibles: CollectibleConfig[];
  hazards: HazardConfig[];
  checkpoints: { x: number; y: number }[];
  exitDoor: { x: number; y: number; width: number; height: number };
  boss?: BossConfig;
}

export interface PlatformConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'solid' | 'moving' | 'falling' | 'ice' | 'disappearing';
  moveRange?: { minX: number; maxX: number; minY: number; maxY: number; speed: number };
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
  type: 'coin' | 'gem' | 'crystal' | 'heart' | 'life';
  x: number;
  y: number;
}

export interface HazardConfig {
  id: string;
  type: 'spikes' | 'lava' | 'trap' | 'icicle';
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BossConfig {
  type: 'forest_guardian' | 'rogue_samurai' | 'ice_demon' | 'flame_warrior' | 'shadow_lord';
  x: number;
  y: number;
  health: number;
  maxHealth: number;
}

export interface SavedProgress {
  unlockedLevels: { [worldId: number]: number }; // max unlocked level per world
  levelScores: { [key: string]: { score: number; coins: number; crystals: number; completed: boolean } };
  totalCoins: number;
  crystalsCollected: number;
}
