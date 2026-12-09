export interface AABB {
  x: number;
  y: number;
  width: number;
  height: number;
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
    entity: { x: number; y: number; width: number; height: number; vx: number; vy: number; isGrounded: boolean },
    platforms: AABB[]
  ) {
    entity.isGrounded = false;

    // Horizontal movement & collision
    entity.x += entity.vx;
    for (const plat of platforms) {
      if (this.checkCollision(entity, plat)) {
        if (entity.vx > 0) {
          entity.x = plat.x - entity.width;
        } else if (entity.vx < 0) {
          entity.x = plat.x + plat.width;
        }
        entity.vx = 0;
      }
    }

    // Vertical movement & collision
    entity.y += entity.vy;
    for (const plat of platforms) {
      if (this.checkCollision(entity, plat)) {
        if (entity.vy > 0) {
          // Landing on top
          entity.y = plat.y - entity.height;
          entity.vy = 0;
          entity.isGrounded = true;
        } else if (entity.vy < 0) {
          // Hitting ceiling
          entity.y = plat.y + plat.height;
          entity.vy = 0;
        }
      }
    }
  }
}
