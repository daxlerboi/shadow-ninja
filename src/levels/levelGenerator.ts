import {
  LevelData,
  PlatformConfig,
  EnemyConfig,
  CollectibleConfig,
  HazardConfig,
  DestructibleConfig,
  BossConfig,
  WorldTheme,
} from '../types/game';

const WORLD_META: Record<number, { name: string; theme: WorldTheme; bossType: BossConfig['type']; bossName: string }> = {
  1: { name: 'Bamboo Forest', theme: 'bamboo', bossType: 'forest_guardian', bossName: 'Kodama Forest Guardian' },
  2: { name: 'Shadow Village', theme: 'village', bossType: 'rogue_samurai', bossName: 'Kurogami Rogue Samurai' },
  3: { name: 'Frozen Mountains', theme: 'snow', bossType: 'ice_demon', bossName: 'Yuki-Oni Ice Demon' },
  4: { name: 'Lava Fortress', theme: 'lava', bossType: 'flame_warrior', bossName: 'Kagutsuchi Flame Warrior' },
  5: { name: 'Dark Castle', theme: 'castle', bossType: 'shadow_lord', bossName: 'Lord Orochi — Shadow Lord' },
};

const LEVEL_SUBTITLES: Record<number, string[]> = {
  1: ['Misty Outskirts', 'Whispering Bridges', 'Canopy Ambush', 'Sunken Shrine', 'Heart of the Woods'],
  2: ['Silent Rooftops', 'Lantern Alley', 'Watchtower Climb', 'Courtyard of Blades', 'Dojo of Blood'],
  3: ['Frostbite Pass', 'Glacier Chasm', 'Frozen Spire', 'Icicle Caverns', 'Peak of the Oni'],
  4: ['Obsidian Gate', 'Molten Crossing', 'Chain Bridge', 'Crucible Gaol', 'Throne of Embers'],
  5: ['Outer Ramparts', 'Hall of Illusions', 'Ascent of Shadows', 'The Iron Gauntlet', 'Eclipse Sanctum'],
};

type SectionKind =
  | 'bamboo_run'
  | 'spike_bridge'
  | 'wall_chimney'
  | 'rooftop_split'
  | 'saw_gauntlet'
  | 'moving_chasm'
  | 'falling_bridges'
  | 'ice_slope'
  | 'lava_pillars'
  | 'icicle_cave'
  | 'shadow_vanish';

const WORLD_PATTERNS: Record<number, SectionKind[][]> = {
  1: [
    ['bamboo_run', 'spike_bridge', 'rooftop_split', 'bamboo_run'],
    ['bamboo_run', 'wall_chimney', 'spike_bridge', 'falling_bridges', 'bamboo_run'],
    ['rooftop_split', 'saw_gauntlet', 'wall_chimney', 'moving_chasm'],
    ['spike_bridge', 'falling_bridges', 'wall_chimney', 'saw_gauntlet', 'rooftop_split'],
    ['bamboo_run', 'wall_chimney', 'saw_gauntlet'],
  ],
  2: [
    ['rooftop_split', 'wall_chimney', 'saw_gauntlet', 'rooftop_split'],
    ['spike_bridge', 'rooftop_split', 'moving_chasm', 'saw_gauntlet'],
    ['wall_chimney', 'falling_bridges', 'rooftop_split', 'wall_chimney', 'saw_gauntlet'],
    ['saw_gauntlet', 'moving_chasm', 'rooftop_split', 'spike_bridge', 'saw_gauntlet'],
    ['rooftop_split', 'saw_gauntlet', 'wall_chimney'],
  ],
  3: [
    ['ice_slope', 'icicle_cave', 'moving_chasm', 'ice_slope'],
    ['ice_slope', 'wall_chimney', 'icicle_cave', 'falling_bridges'],
    ['icicle_cave', 'saw_gauntlet', 'ice_slope', 'moving_chasm'],
    ['wall_chimney', 'ice_slope', 'icicle_cave', 'saw_gauntlet', 'falling_bridges'],
    ['ice_slope', 'icicle_cave', 'moving_chasm'],
  ],
  4: [
    ['lava_pillars', 'moving_chasm', 'saw_gauntlet', 'lava_pillars'],
    ['falling_bridges', 'lava_pillars', 'wall_chimney', 'saw_gauntlet'],
    ['lava_pillars', 'saw_gauntlet', 'moving_chasm', 'lava_pillars', 'falling_bridges'],
    ['wall_chimney', 'lava_pillars', 'saw_gauntlet', 'falling_bridges', 'moving_chasm'],
    ['lava_pillars', 'moving_chasm', 'saw_gauntlet'],
  ],
  5: [
    ['shadow_vanish', 'saw_gauntlet', 'wall_chimney', 'rooftop_split'],
    ['lava_pillars', 'shadow_vanish', 'saw_gauntlet', 'wall_chimney', 'moving_chasm'],
    ['wall_chimney', 'shadow_vanish', 'falling_bridges', 'saw_gauntlet', 'shadow_vanish'],
    ['saw_gauntlet', 'shadow_vanish', 'wall_chimney', 'lava_pillars', 'saw_gauntlet'],
    ['shadow_vanish', 'wall_chimney', 'saw_gauntlet'],
  ],
};

export class LevelGenerator {
  public static getLevel(worldId: number, levelId: number): LevelData {
    const meta = WORLD_META[worldId] || WORLD_META[1];
    const theme = meta.theme;
    const isBossLevel = levelId === 5;
    const subtitle = LEVEL_SUBTITLES[worldId]?.[levelId - 1] || `Stage ${levelId}`;

    const platforms: PlatformConfig[] = [];
    const enemies: EnemyConfig[] = [];
    const collectibles: CollectibleConfig[] = [];
    const hazards: HazardConfig[] = [];
    const destructibles: DestructibleConfig[] = [];
    const checkpoints: { x: number; y: number }[] = [];

    const height = 760;
    const baseGroundY = 560;

    let cursorX = 0;
    let uid = 0;
    const nextId = (prefix: string) => `${prefix}_${worldId}_${levelId}_${uid++}`;

    const worldEnemyPool: EnemyConfig['type'][] =
      worldId === 1
        ? ['slime', 'ninja', 'bat']
        : worldId === 2
        ? ['ninja', 'samurai', 'bat']
        : worldId === 3
        ? ['ice', 'bat', 'samurai']
        : worldId === 4
        ? ['fire', 'warrior', 'bat']
        : ['warrior', 'samurai', 'fire', 'ninja'];

    const pickEnemy = (idx: number): EnemyConfig['type'] => worldEnemyPool[idx % worldEnemyPool.length];

    // Starting safe sanctuary terrace + destructible jars
    platforms.push({ x: -80, y: 200, width: 80, height: 500, type: 'wall' }); // left boundary wall
    platforms.push({ x: 0, y: baseGroundY, width: 420, height: 220, type: 'solid' });
    destructibles.push({ id: nextId('jar'), type: 'jar', x: 250, y: baseGroundY - 32, drop: 'coin' });
    collectibles.push({ id: nextId('c'), type: 'coin', x: 180, y: baseGroundY - 34 });
    collectibles.push({ id: nextId('c'), type: 'coin', x: 215, y: baseGroundY - 34 });
    cursorX = 420;

    const sections = WORLD_PATTERNS[worldId]?.[levelId - 1] || WORLD_PATTERNS[1][0];
    let scrollsPlaced = 0;

    sections.forEach((sec, sIdx) => {
      // Mid-level lantern checkpoint before second half
      if (sIdx === Math.floor(sections.length / 2)) {
        platforms.push({ x: cursorX, y: baseGroundY, width: 220, height: 220, type: 'solid' });
        checkpoints.push({ x: cursorX + 95, y: baseGroundY - 54 });
        collectibles.push({ id: nextId('heart'), type: 'heart', x: cursorX + 155, y: baseGroundY - 38 });
        cursorX += 220;
      }

      if (sec === 'bamboo_run') {
        // Classic undulating ground with elevated bamboo platforms & crates
        platforms.push({ x: cursorX, y: baseGroundY, width: 320, height: 220, type: 'solid' });
        platforms.push({ x: cursorX + 110, y: baseGroundY - 105, width: 140, height: 18, type: 'bridge' });
        enemies.push({
          id: nextId('e'),
          type: pickEnemy(sIdx),
          x: cursorX + 160,
          y: baseGroundY - 40,
          patrolDistance: 90,
        });
        collectibles.push({ id: nextId('c'), type: 'coin', x: cursorX + 140, y: baseGroundY - 140 });
        collectibles.push({ id: nextId('c'), type: 'coin', x: cursorX + 185, y: baseGroundY - 140 });
        destructibles.push({ id: nextId('crate'), type: 'crate', x: cursorX + 275, y: baseGroundY - 32, drop: 'gem' });

        // Small pit gap into elevated shelf
        cursorX += 430;
        platforms.push({ x: cursorX, y: baseGroundY - 50, width: 280, height: 270, type: 'solid' });
        enemies.push({
          id: nextId('e'),
          type: pickEnemy(sIdx + 1),
          x: cursorX + 120,
          y: baseGroundY - 90,
          patrolDistance: 85,
        });
        if (scrollsPlaced < 3 && sIdx === 0) {
          platforms.push({ x: cursorX + 50, y: baseGroundY - 165, width: 120, height: 18, type: 'bridge' });
          collectibles.push({ id: nextId('scroll'), type: 'scroll', x: cursorX + 98, y: baseGroundY - 200 });
          scrollsPlaced++;
        }
        cursorX += 280;
      } else if (sec === 'spike_bridge') {
        // Pit with spikes below and narrow wooden bridges + flying tengu bat
        platforms.push({ x: cursorX, y: baseGroundY, width: 120, height: 220, type: 'solid' });
        platforms.push({ x: cursorX + 120, y: baseGroundY + 75, width: 340, height: 145, type: 'solid' });
        hazards.push({
          id: nextId('sp'),
          type: 'spikes',
          x: cursorX + 124,
          y: baseGroundY + 51,
          width: 332,
          height: 24,
        });
        platforms.push({ x: cursorX + 150, y: baseGroundY - 10, width: 110, height: 16, type: 'bridge' });
        platforms.push({ x: cursorX + 315, y: baseGroundY - 30, width: 110, height: 16, type: 'bridge' });
        enemies.push({ id: nextId('bat'), type: 'bat', x: cursorX + 260, y: baseGroundY - 140 });
        collectibles.push({ id: nextId('c'), type: 'coin', x: cursorX + 195, y: baseGroundY - 46 });
        collectibles.push({ id: nextId('c'), type: 'coin', x: cursorX + 360, y: baseGroundY - 66 });
        cursorX += 460;
        platforms.push({ x: cursorX, y: baseGroundY, width: 160, height: 220, type: 'solid' });
        cursorX += 160;
      } else if (sec === 'wall_chimney') {
        // Signature Ninja Arashi Wall-Jump Climb & Descent!
        platforms.push({ x: cursorX, y: baseGroundY, width: 160, height: 220, type: 'solid' });
        // Left wall and right wall forming a climb shaft
        platforms.push({ x: cursorX + 140, y: baseGroundY - 290, width: 40, height: 290, type: 'wall' });
        platforms.push({ x: cursorX + 290, y: baseGroundY - 350, width: 40, height: 350, type: 'wall' });
        // Top exit ledge to the right
        platforms.push({ x: cursorX + 330, y: baseGroundY - 240, width: 230, height: 460, type: 'solid' });

        // Entry step on left of shaft
        platforms.push({ x: cursorX + 30, y: baseGroundY - 95, width: 90, height: 18, type: 'bridge' });
        // Secret high alcove atop the left wall holding a Hidden Scroll!
        if (scrollsPlaced < 3) {
          collectibles.push({ id: nextId('scroll'), type: 'scroll', x: cursorX + 148, y: baseGroundY - 328 });
          scrollsPlaced++;
        } else {
          collectibles.push({ id: nextId('gem'), type: 'gem', x: cursorX + 148, y: baseGroundY - 328 });
        }

        // Coins guiding the wall-jump zig-zag
        collectibles.push({ id: nextId('c'), type: 'coin', x: cursorX + 210, y: baseGroundY - 110 });
        collectibles.push({ id: nextId('c'), type: 'coin', x: cursorX + 210, y: baseGroundY - 210 });
        enemies.push({
          id: nextId('e'),
          type: pickEnemy(sIdx + 2),
          x: cursorX + 430,
          y: baseGroundY - 285,
          patrolDistance: 70,
        });

        cursorX += 560;
        // Step down back toward baseGroundY
        platforms.push({ x: cursorX + 90, y: baseGroundY - 120, width: 150, height: 340, type: 'solid' });
        cursorX += 240;
      } else if (sec === 'rooftop_split') {
        // High rooftop path (Scroll / Gem) + Low path (Guardian / Coins / Samurai)
        platforms.push({ x: cursorX, y: baseGroundY, width: 480, height: 220, type: 'solid' });
        // Upper rooftops
        platforms.push({ x: cursorX + 40, y: baseGroundY - 110, width: 130, height: 18, type: 'bridge' });
        platforms.push({ x: cursorX + 230, y: baseGroundY - 165, width: 170, height: 20, type: 'solid' });

        if (scrollsPlaced < 3) {
          collectibles.push({ id: nextId('scroll'), type: 'scroll', x: cursorX + 300, y: baseGroundY - 205 });
          scrollsPlaced++;
        }
        // Caged Guardian on lower path
        if (sIdx === 2) {
          collectibles.push({ id: nextId('guard'), type: 'guardian', x: cursorX + 340, y: baseGroundY - 42 });
        }

        enemies.push({
          id: nextId('e1'),
          type: worldId >= 2 ? 'samurai' : 'ninja',
          x: cursorX + 220,
          y: baseGroundY - 46,
          patrolDistance: 120,
        });
        enemies.push({
          id: nextId('e2'),
          type: 'bat',
          x: cursorX + 310,
          y: baseGroundY - 240,
        });
        destructibles.push({ id: nextId('crate'), type: 'crate', x: cursorX + 90, y: baseGroundY - 32, drop: 'coin' });
        cursorX += 480;
      } else if (sec === 'saw_gauntlet') {
        // Deadly spinning saw blades sweeping over stone platforms
        platforms.push({ x: cursorX, y: baseGroundY, width: 520, height: 220, type: 'solid' });
        hazards.push({
          id: nextId('saw1'),
          type: 'saw',
          x: cursorX + 150,
          y: baseGroundY - 26,
          width: 44,
          height: 44,
          moveRange: { dx: 85, dy: 0, speed: 1.4 },
        });
        hazards.push({
          id: nextId('saw2'),
          type: 'saw',
          x: cursorX + 360,
          y: baseGroundY - 110,
          width: 44,
          height: 44,
          moveRange: { dx: 0, dy: 75, speed: 1.6 },
        });
        platforms.push({ x: cursorX + 220, y: baseGroundY - 95, width: 110, height: 18, type: 'bridge' });
        collectibles.push({ id: nextId('gem'), type: 'gem', x: cursorX + 262, y: baseGroundY - 135 });
        enemies.push({
          id: nextId('e'),
          type: pickEnemy(sIdx),
          x: cursorX + 440,
          y: baseGroundY - 46,
          patrolDistance: 50,
        });
        cursorX += 520;
      } else if (sec === 'moving_chasm') {
        // Wide chasm with moving platforms + hazard floor below
        platforms.push({ x: cursorX, y: baseGroundY, width: 120, height: 220, type: 'solid' });
        hazards.push({
          id: nextId('pit'),
          type: worldId === 4 ? 'lava' : worldId === 1 ? 'poison' : 'spikes',
          x: cursorX + 120,
          y: baseGroundY + 95,
          width: 420,
          height: 45,
        });
        platforms.push({
          x: cursorX + 200,
          y: baseGroundY - 20,
          width: 100,
          height: 18,
          type: 'moving',
          moveRange: { dx: 70, dy: 0, speed: 1.1 },
        });
        platforms.push({
          x: cursorX + 380,
          y: baseGroundY - 60,
          width: 100,
          height: 18,
          type: 'moving',
          moveRange: { dx: 0, dy: 55, speed: 1.3 },
        });
        collectibles.push({ id: nextId('c1'), type: 'coin', x: cursorX + 238, y: baseGroundY - 60 });
        collectibles.push({ id: nextId('c2'), type: 'coin', x: cursorX + 418, y: baseGroundY - 125 });
        cursorX += 540;
        platforms.push({ x: cursorX, y: baseGroundY, width: 150, height: 220, type: 'solid' });
        cursorX += 150;
      } else if (sec === 'falling_bridges') {
        // Crumbling rickety bridges over chasm! Keep moving!
        platforms.push({ x: cursorX, y: baseGroundY, width: 100, height: 220, type: 'solid' });
        for (let f = 0; f < 3; f++) {
          platforms.push({
            x: cursorX + 145 + f * 145,
            y: baseGroundY - f * 22,
            width: 90,
            height: 18,
            type: 'falling',
          });
          collectibles.push({
            id: nextId('fc'),
            type: 'coin',
            x: cursorX + 178 + f * 145,
            y: baseGroundY - f * 22 - 34,
          });
        }
        cursorX += 580;
        platforms.push({ x: cursorX, y: baseGroundY - 40, width: 160, height: 260, type: 'solid' });
        cursorX += 160;
      } else if (sec === 'ice_slope') {
        // Slippery glacial ledges with Frost Stalkers
        platforms.push({ x: cursorX, y: baseGroundY, width: 440, height: 220, type: 'ice' });
        hazards.push({
          id: nextId('sp'),
          type: 'spikes',
          x: cursorX + 185,
          y: baseGroundY - 22,
          width: 70,
          height: 22,
        });
        platforms.push({ x: cursorX + 150, y: baseGroundY - 105, width: 140, height: 18, type: 'ice' });
        enemies.push({ id: nextId('ice'), type: 'ice', x: cursorX + 320, y: baseGroundY - 38, patrolDistance: 75 });
        collectibles.push({ id: nextId('c'), type: 'gem', x: cursorX + 208, y: baseGroundY - 140 });
        cursorX += 440;
      } else if (sec === 'icicle_cave') {
        // Ceiling with falling icicles!
        platforms.push({ x: cursorX, y: baseGroundY, width: 460, height: 220, type: 'solid' });
        platforms.push({ x: cursorX, y: baseGroundY - 260, width: 460, height: 40, type: 'solid' }); // cave roof
        for (let ic = 0; ic < 3; ic++) {
          hazards.push({
            id: nextId('icicle'),
            type: 'icicle',
            x: cursorX + 100 + ic * 120,
            y: baseGroundY - 220,
            width: 22,
            height: 36,
          });
        }
        if (scrollsPlaced < 3) {
          collectibles.push({ id: nextId('scroll'), type: 'scroll', x: cursorX + 220, y: baseGroundY - 38 });
          scrollsPlaced++;
        }
        cursorX += 460;
      } else if (sec === 'lava_pillars') {
        // Molten magma lake with obsidian stepping pillars
        platforms.push({ x: cursorX, y: baseGroundY, width: 100, height: 220, type: 'solid' });
        hazards.push({
          id: nextId('lava'),
          type: 'lava',
          x: cursorX + 100,
          y: baseGroundY + 60,
          width: 440,
          height: 80,
        });
        for (let p = 0; p < 3; p++) {
          const px = cursorX + 145 + p * 135;
          const py = baseGroundY - 30 - (p % 2) * 45;
          platforms.push({ x: px, y: py, width: 80, height: 240, type: 'solid' });
          if (p === 1) {
            enemies.push({ id: nextId('fire'), type: 'fire', x: px + 26, y: py - 42, patrolDistance: 10 });
          }
          collectibles.push({ id: nextId('c'), type: 'coin', x: px + 28, y: py - 38 });
        }
        cursorX += 540;
        platforms.push({ x: cursorX, y: baseGroundY, width: 140, height: 220, type: 'solid' });
        cursorX += 140;
      } else if (sec === 'shadow_vanish') {
        // Phasing Dark Castle shadow ledges
        platforms.push({ x: cursorX, y: baseGroundY, width: 110, height: 220, type: 'solid' });
        for (let v = 0; v < 3; v++) {
          platforms.push({
            x: cursorX + 150 + v * 135,
            y: baseGroundY - 40 - (v % 2) * 45,
            width: 92,
            height: 18,
            type: 'disappearing',
            cycleOffset: v * 60,
          });
          collectibles.push({
            id: nextId('vc'),
            type: v === 1 ? 'gem' : 'coin',
            x: cursorX + 184 + v * 135,
            y: baseGroundY - 80 - (v % 2) * 45,
          });
        }
        cursorX += 565;
        platforms.push({ x: cursorX, y: baseGroundY, width: 140, height: 220, type: 'solid' });
        cursorX += 140;
      }
    });

    // Ensure every level has 3 scrolls placed
    while (scrollsPlaced < 3) {
      collectibles.push({
        id: nextId('scroll_bonus'),
        type: 'scroll',
        x: Math.max(300, cursorX - 240 - scrollsPlaced * 180),
        y: baseGroundY - 120,
      });
      scrollsPlaced++;
    }

    // Boss Arena or Final Exit Sanctuary
    let bossConfig: BossConfig | undefined;
    if (isBossLevel) {
      const arenaStart = cursorX;
      const arenaWidth = 720;
      platforms.push({ x: arenaStart, y: baseGroundY, width: arenaWidth, height: 220, type: 'solid' });
      // Side walls + elevated tactical perches for boss dodging
      platforms.push({ x: arenaStart + 120, y: baseGroundY - 115, width: 120, height: 18, type: 'bridge' });
      platforms.push({ x: arenaStart + arenaWidth - 260, y: baseGroundY - 115, width: 120, height: 18, type: 'bridge' });
      checkpoints.push({ x: arenaStart + 40, y: baseGroundY - 54 });
      collectibles.push({ id: nextId('boss_heart'), type: 'heart', x: arenaStart + 168, y: baseGroundY - 150 });
      collectibles.push({ id: nextId('crystal'), type: 'crystal', x: arenaStart + arenaWidth - 150, y: baseGroundY - 45 });

      const bossHp = 18 + worldId * 8;
      bossConfig = {
        type: meta.bossType,
        name: meta.bossName,
        x: arenaStart + arenaWidth - 220,
        y: baseGroundY - 80,
        arenaMinX: arenaStart + 30,
        arenaMaxX: arenaStart + arenaWidth - 30,
        health: bossHp,
        maxHealth: bossHp,
      };
      cursorX += arenaWidth;
    } else {
      platforms.push({ x: cursorX, y: baseGroundY, width: 300, height: 220, type: 'solid' });
      cursorX += 300;
    }

    // Right boundary wall
    platforms.push({ x: cursorX, y: 150, width: 80, height: 610, type: 'wall' });

    return {
      worldId,
      levelId,
      name: `${meta.name} · Stage ${levelId}`,
      subtitle,
      theme,
      width: cursorX + 80,
      height,
      playerStart: { x: 70, y: baseGroundY - 60 },
      platforms,
      enemies,
      collectibles,
      hazards,
      destructibles,
      checkpoints,
      exitDoor: { x: cursorX - 110, y: baseGroundY - 96, width: 64, height: 96 },
      boss: bossConfig,
    };
  }
}
