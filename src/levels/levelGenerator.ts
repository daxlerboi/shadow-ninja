import { LevelData, PlatformConfig, EnemyConfig, CollectibleConfig, HazardConfig } from '../types/game';

const worldThemes: { [key: number]: { name: string; theme: LevelData['theme'] } } = {
  1: { name: 'Bamboo Forest', theme: 'bamboo' },
  2: { name: 'Shadow Village', theme: 'village' },
  3: { name: 'Frozen Mountains', theme: 'snow' },
  4: { name: 'Lava Fortress', theme: 'lava' },
  5: { name: 'Dark Castle', theme: 'castle' },
};

export class LevelGenerator {
  public static getLevel(worldId: number, levelId: number): LevelData {
    const themeInfo = worldThemes[worldId] || worldThemes[1];
    const isBossLevel = levelId === 5;
    const width = 2400 + (levelId - 1) * 200;
    const height = 600;

    const platforms: PlatformConfig[] = [];
    const enemies: EnemyConfig[] = [];
    const collectibles: CollectibleConfig[] = [];
    const hazards: HazardConfig[] = [];

    // Ground floor
    platforms.push({ x: 0, y: 520, width: width, height: 80, type: 'solid' });

    // Generate procedural platforms, gaps, enemies, collectibles
    let currX = 300;
    while (currX < width - 400) {
      const platWidth = 120 + Math.floor(Math.random() * 80);
      const platY = 320 - Math.floor(Math.random() * 120);
      platforms.push({ x: currX, y: platY, width: platWidth, height: 24, type: 'solid' });

      // Add collectible on platform
      collectibles.push({
        id: `coin_${currX}`,
        type: Math.random() > 0.3 ? 'coin' : 'gem',
        x: currX + platWidth / 2 - 12,
        y: platY - 36,
      });

      // Add enemy on platform or ground
      if (Math.random() > 0.4 && !isBossLevel) {
        const enemyTypes: EnemyConfig['type'][] = worldId === 1 ? ['slime', 'ninja'] :
          worldId === 2 ? ['ninja', 'samurai'] :
          worldId === 3 ? ['ice', 'bat'] :
          worldId === 4 ? ['fire', 'warrior'] : ['warrior', 'ninja'];
        const eType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
        enemies.push({
          id: `enemy_${currX}`,
          type: eType,
          x: currX + 20,
          y: platY - 36,
          patrolDistance: platWidth - 40,
        });
      }

      // Add hazards on some levels
      if (worldId >= 3 && Math.random() > 0.6) {
        hazards.push({
          id: `hazard_${currX}`,
          type: worldId === 4 ? 'lava' : 'spikes',
          x: currX + platWidth + 20,
          y: 520 - 24,
          width: 80,
          height: 24,
        });
      }

      currX += platWidth + 140 + Math.floor(Math.random() * 60);
    }

    // Sacred crystal in level 5 of each world or scattered
    if (levelId === 5) {
      collectibles.push({
        id: `crystal_${worldId}`,
        type: 'crystal',
        x: width - 300,
        y: 200,
      });
    }

    // Boss configuration for level 5
    let bossConfig = undefined;
    if (isBossLevel) {
      const bossTypes: { [key: number]: any } = {
        1: { type: 'forest_guardian', health: 15, maxHealth: 15 },
        2: { type: 'rogue_samurai', health: 20, maxHealth: 20 },
        3: { type: 'ice_demon', health: 25, maxHealth: 25 },
        4: { type: 'flame_warrior', health: 30, maxHealth: 30 },
        5: { type: 'shadow_lord', health: 50, maxHealth: 50 },
      };
      bossConfig = {
        ...bossTypes[worldId],
        x: width - 400,
        y: 400,
      };
    }

    return {
      worldId,
      levelId,
      name: `${themeInfo.name} - Level ${levelId}`,
      theme: themeInfo.theme,
      width,
      height,
      playerStart: { x: 80, y: 440 },
      platforms,
      enemies,
      collectibles,
      hazards,
      checkpoints: [{ x: Math.floor(width / 2), y: 440 }],
      exitDoor: { x: width - 180, y: 420, width: 48, height: 100 },
      boss: bossConfig,
    };
  }
}
