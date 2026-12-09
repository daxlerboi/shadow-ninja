import { InputState } from '../game/InputManager';
import { Physics, AABB } from '../game/Physics';
import { audioManager } from '../game/AudioManager';

export class Player {
  public x: number;
  public y: number;
  public width: number = 32;
  public height: number = 44;
  public vx: number = 0;
  public vy: number = 0;
  public speed: number = 4.5;
  public jumpForce: number = -11;
  public isGrounded: boolean = false;
  public facing: 'left' | 'right' = 'right';
  public isAttacking: boolean = false;
  public attackCooldown: number = 0;
  public isInvincible: boolean = false;
  public invincibleTimer: number = 0;
  public hasDoubleJump: boolean = true;
  public canDoubleJump: boolean = true;
  public isWallSliding: boolean = false;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  public update(input: InputState, platforms: AABB[]) {
    // Horizontal movement
    if (input.left) {
      this.vx = -this.speed;
      this.facing = 'left';
    } else if (input.right) {
      this.vx = this.speed;
      this.facing = 'right';
    } else {
      this.vx = 0;
    }

    // Gravity
    this.vy += 0.55;
    if (this.vy > 12) this.vy = 12; // terminal velocity

    // Jump & Double Jump
    if (input.jumpPressed) {
      if (this.isGrounded) {
        this.vy = this.jumpForce;
        this.isGrounded = false;
        this.canDoubleJump = true;
        audioManager.playJump();
      } else if (this.canDoubleJump) {
        this.vy = this.jumpForce * 0.9;
        this.canDoubleJump = false;
        audioManager.playJump();
      }
    }

    // Attack cooldown
    if (this.attackCooldown > 0) {
      this.attackCooldown--;
      if (this.attackCooldown === 0) {
        this.isAttacking = false;
      }
    }

    if (input.attackPressed && !this.isAttacking) {
      this.isAttacking = true;
      this.attackCooldown = 15; // 15 frames attack animation
      audioManager.playSlash();
    }

    // Invincibility timer
    if (this.isInvincible) {
      this.invincibleTimer--;
      if (this.invincibleTimer <= 0) {
        this.isInvincible = false;
      }
    }

    // Physics resolution
    const prevGrounded = this.isGrounded;
    Physics.resolveCollisions(this, platforms);
    if (!prevGrounded && this.isGrounded) {
      audioManager.playLand();
    }
  }

  public hit() {
    if (this.isInvincible) return false;
    this.isInvincible = true;
    this.invincibleTimer = 60; // 1 second invincibility
    this.vy = -6; // knockback
    audioManager.playHit();
    return true;
  }

  public draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    const rx = Math.floor(this.x - cameraX);
    const ry = Math.floor(this.y - cameraY);

    if (this.isInvincible && Math.floor(Date.now() / 80) % 2 === 0) {
      return; // Flash effect when invincible
    }

    // Draw procedural pixel-art ninja (Kai)
    // Dark navy outfit
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(rx + 6, ry + 14, 20, 26);

    // Head / Hood
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(rx + 8, ry + 4, 16, 14);

    // Red Scarf
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(rx + (this.facing === 'right' ? 14 : 2), ry + 12, 16, 6);
    // Scarf tail
    ctx.fillRect(rx + (this.facing === 'right' ? 24 : -6), ry + 14, 8, 4);

    // Expressive Eyes (White/Yellow)
    ctx.fillStyle = '#facc15';
    if (this.facing === 'right') {
      ctx.fillRect(rx + 18, ry + 8, 4, 3);
    } else {
      ctx.fillRect(rx + 10, ry + 8, 4, 3);
    }

    // Katana blade if attacking
    if (this.isAttacking) {
      ctx.fillStyle = '#e2e8f0';
      if (this.facing === 'right') {
        ctx.fillRect(rx + 26, ry + 16, 22, 6);
      } else {
        ctx.fillRect(rx - 16, ry + 16, 22, 6);
      }
    }

    // Legs
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(rx + 8, ry + 40, 6, 4);
    ctx.fillRect(rx + 18, ry + 40, 6, 4);
  }
}
