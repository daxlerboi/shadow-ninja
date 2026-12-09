import { PlatformConfig } from '../types/game';

export interface AABB {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PlatformInstance extends AABB {
  type: PlatformConfig['type'];
  baseX: number;
  baseY: number;
  dx: number;
  dy: number;
  moveRange?: PlatformConfig['moveRange'];
  phase: number;
  visible: boolean;
  fallingState: 'idle' | 'shaking' | 'fallen';
  fallTimer: number;
  shakeX: number;
  cycleTimer: number;
}

export interface PhysicsBody extends AABB {
  vx: number;
  vy: number;
  isGrounded: boolean;
  touchingLeftWall?: boolean;
  touchingRightWall?: boolean;
  onIce?: boolean;
  standingPlatform?: PlatformInstance | null;
}

export class Physics {
  public static checkCollision(a: AABB, b: AABB): boolean {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  public static resolveCollisions(
    entity: PhysicsBody,
    platforms: PlatformInstance[],
    dtScale: number = 1
  ) {
    entity.isGrounded = false;
    entity.touchingLeftWall = false;
    entity.touchingRightWall = false;
    entity.onIce = false;
    entity.standingPlatform = null;

    // Sub-step high-speed motion (e.g. Shadow Dash or 30fps falls) so entities never tunnel through 18px bridges
    const maxStepDist = Math.max(Math.abs(entity.vx * dtScale), Math.abs(entity.vy * dtScale));
    const steps = Math.max(1, Math.min(4, Math.ceil(maxStepDist / 9)));
    const subDt = dtScale / steps;

    for (let s = 0; s < steps; s++) {
      // Horizontal movement & collision
      entity.x += entity.vx * subDt;
      for (const plat of platforms) {
        if (!plat.visible) continue;
        if (this.checkCollision(entity, plat)) {
          if (entity.vx > 0) {
            entity.x = plat.x - entity.width;
            entity.touchingRightWall = true;
          } else if (entity.vx < 0) {
            entity.x = plat.x + plat.width;
            entity.touchingLeftWall = true;
          }
          entity.vx = 0;
        }
      }

      // Vertical movement & collision
      entity.y += entity.vy * subDt;
      for (const plat of platforms) {
        if (!plat.visible) continue;
        if (this.checkCollision(entity, plat)) {
          if (entity.vy > 0) {
            entity.y = plat.y - entity.height;
            entity.vy = 0;
            entity.isGrounded = true;
            entity.standingPlatform = plat;
            if (plat.type === 'ice') {
              entity.onIce = true;
            }
            if (plat.type === 'falling' && plat.fallingState === 'idle') {
              plat.fallingState = 'shaking';
              plat.fallTimer = 28;
            }
          } else if (entity.vy < 0) {
            entity.y = plat.y + plat.height;
            entity.vy = 0;
          }
        }
      }
    }

    // Check subtle wall proximity (2px) for reliable wall-slide
    if (!entity.touchingLeftWall || !entity.touchingRightWall) {
      for (const plat of platforms) {
        if (!plat.visible) continue;
        const overlapY = entity.y + entity.height > plat.y + 6 && entity.y < plat.y + plat.height - 6;
        if (!overlapY) continue;
        if (Math.abs(entity.x + entity.width - plat.x) <= 2) {
          entity.touchingRightWall = true;
        }
        if (Math.abs(entity.x - (plat.x + plat.width)) <= 2) {
          entity.touchingLeftWall = true;
        }
      }
    }
  }
}
