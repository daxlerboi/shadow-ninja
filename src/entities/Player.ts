import { InputState } from '../game/InputManager';
import { Physics, PhysicsBody, PlatformInstance, AABB } from '../game/Physics';
import { ParticleSystem } from '../game/ParticleSystem';
import { UpgradeLevels } from '../types/game';
import { audioManager } from '../game/AudioManager';

interface ScarfNode {
  x: number;
  y: number;
}

interface Afterimage {
  x: number;
  y: number;
  facing: 'left' | 'right';
  alpha: number;
}

export class Player implements PhysicsBody {
  public x: number;
  public y: number;
  public width: number = 28;
  public height: number = 46;
  public vx: number = 0;
  public vy: number = 0;
  public isGrounded: boolean = false;
  public touchingLeftWall: boolean = false;
  public touchingRightWall: boolean = false;
  public onIce: boolean = false;
  public standingPlatform: PlatformInstance | null = null;

  public facing: 'left' | 'right' = 'right';
  public maxSpeed: number = 5.2;
  public jumpForce: number = -11.4;

  // Jump feel
  private coyoteTimer: number = 0;
  private jumpBufferTimer: number = 0;
  private canDoubleJump: boolean = true;
  private wallJumpLockTimer: number = 0;
  public isWallSliding: boolean = false;
  private spinAngle: number = 0;

  // Combat & Abilities
  public isAttacking: boolean = false;
  public attackTimer: number = 0;
  public attackCooldown: number = 0;
  public comboStep: number = 0;
  private comboResetTimer: number = 0;
  private hitEnemiesThisSwing: Set<string> = new Set();

  public isDashing: boolean = false;
  public dashTimer: number = 0;
  public dashCooldown: number = 0;
  public dashMaxCooldown: number = 110;
  private hitEnemiesThisDash: Set<string> = new Set();

  public shurikenCooldown: number = 0;
  public shurikenMaxCooldown: number = 28;

  public katanaDamage: number = 2;
  public katanaReach: number = 42;
  public dashDamage: number = 4;

  // Invincibility & Juice
  public isInvincible: boolean = false;
  public invincibleTimer: number = 0;
  public isDead: boolean = false;
  private runCycle: number = 0;
  private scaleX: number = 1;
  private scaleY: number = 1;

  // Flowing Ninja Arashi Crimson Scarf & Dash Afterimages
  private scarf: ScarfNode[] = [];
  private afterimages: Afterimage[] = [];

  constructor(x: number, y: number, upgrades?: UpgradeLevels) {
    this.x = x;
    this.y = y;

    if (upgrades) {
      this.dashMaxCooldown = Math.max(55, 120 - (upgrades.dashLevel - 1) * 16);
      this.dashDamage = 3 + upgrades.dashLevel;
      this.katanaDamage = 1 + upgrades.katanaLevel;
      this.katanaReach = 38 + (upgrades.katanaLevel - 1) * 6;
      this.shurikenMaxCooldown = Math.max(12, 30 - (upgrades.shurikenLevel - 1) * 4);
    }

    for (let i = 0; i < 8; i++) {
      this.scarf.push({ x: x + 14, y: y + 14 });
    }
  }

  public respawnAt(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.isDead = false;
    this.isDashing = false;
    this.isAttacking = false;
    this.isInvincible = true;
    this.invincibleTimer = 90;
    this.afterimages = [];
    for (let i = 0; i < this.scarf.length; i++) {
      this.scarf[i] = { x: x + 14, y: y + 14 };
    }
  }

  public update(
    input: InputState,
    platforms: PlatformInstance[],
    particles: ParticleSystem,
    dtScale: number = 1
  ): { spawnedShuriken: boolean } {
    let spawnedShuriken = false;

    if (this.isDead) {
      this.updateScarf(dtScale);
      return { spawnedShuriken: false };
    }

    // Carry player on moving platform
    if (this.isGrounded && this.standingPlatform && this.standingPlatform.type === 'moving') {
      this.x += this.standingPlatform.dx;
      this.y += this.standingPlatform.dy;
    }

    // Timers
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dtScale);
    if (this.shurikenCooldown > 0) this.shurikenCooldown = Math.max(0, this.shurikenCooldown - dtScale);
    if (this.attackCooldown > 0) this.attackCooldown = Math.max(0, this.attackCooldown - dtScale);
    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dtScale;
      if (this.comboResetTimer <= 0) this.comboStep = 0;
    }
    if (this.wallJumpLockTimer > 0) this.wallJumpLockTimer = Math.max(0, this.wallJumpLockTimer - dtScale);

    if (this.isInvincible) {
      this.invincibleTimer -= dtScale;
      if (this.invincibleTimer <= 0) this.isInvincible = false;
    }

    // Recover squash & stretch smoothly
    this.scaleX += (1 - this.scaleX) * Math.min(1, 0.22 * dtScale);
    this.scaleY += (1 - this.scaleY) * Math.min(1, 0.22 * dtScale);

    // Fade afterimages
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].alpha -= 0.08 * dtScale;
      if (this.afterimages[i].alpha <= 0) this.afterimages.splice(i, 1);
    }

    // Trigger Shadow Dash
    if (input.dashPressed && this.dashCooldown <= 0 && !this.isDashing) {
      this.isDashing = true;
      this.dashTimer = 10;
      this.dashCooldown = this.dashMaxCooldown;
      this.isAttacking = false;
      this.hitEnemiesThisDash.clear();
      this.vy = 0;
      this.vx = (this.facing === 'right' ? 1 : -1) * 16.5;
      this.scaleX = 1.35;
      this.scaleY = 0.72;
      audioManager.playDash();
      particles.emitSlash(
        this.x + this.width / 2,
        this.y + this.height / 2,
        this.facing,
        50,
        '#ef4444',
        'dash',
        160
      );
      particles.emit(this.x + this.width / 2, this.y + this.height / 2, '#dc2626', 10, 4, {
        shape: 'spark',
        gravity: 0,
      });
    }

    if (this.isDashing) {
      this.dashTimer -= dtScale;
      this.vy = 0;
      this.vx = (this.facing === 'right' ? 1 : -1) * 16.5;
      this.afterimages.push({
        x: this.x,
        y: this.y,
        facing: this.facing,
        alpha: 0.65,
      });
      if (this.dashTimer <= 0) {
        this.isDashing = false;
        this.vx *= 0.38;
      }
    } else {
      // Standard Horizontal Movement
      const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (this.wallJumpLockTimer <= 0) {
        if (moveDir !== 0) {
          this.facing = moveDir > 0 ? 'right' : 'left';
          const accel = this.onIce ? 0.35 : this.isGrounded ? 1.15 : 0.75;
          const targetVx = moveDir * this.maxSpeed;
          this.vx += (targetVx - this.vx) * Math.min(1, accel * 0.45 * dtScale);
        } else {
          const friction = this.onIce ? 0.96 : this.isGrounded ? 0.72 : 0.88;
          this.vx *= Math.pow(friction, dtScale);
          if (Math.abs(this.vx) < 0.15) this.vx = 0;
        }
      }

      // Coyote & Jump Buffer
      if (this.isGrounded) {
        this.coyoteTimer = 6;
        this.canDoubleJump = true;
        this.spinAngle = 0;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dtScale);
      }

      if (input.jumpPressed) {
        this.jumpBufferTimer = 7;
      } else {
        this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dtScale);
      }

      // Wall Slide detection
      const pressingLeft = input.left && this.touchingLeftWall;
      const pressingRight = input.right && this.touchingRightWall;
      this.isWallSliding = !this.isGrounded && this.vy > 0 && (pressingLeft || pressingRight);

      if (this.isWallSliding) {
        this.vy = Math.min(this.vy + 0.3 * dtScale, 2.3);
        this.canDoubleJump = true;
        this.spinAngle = 0;
        if (Math.random() < 0.35 * dtScale) {
          const wallX = this.touchingLeftWall ? this.x : this.x + this.width;
          particles.emit(wallX, this.y + 18, '#e2e8f0', 1, 1.5, { gravity: 0.08, size: 2 });
        }
      } else {
        this.vy += 0.54 * dtScale;
        if (this.vy > 13) this.vy = 13;
      }

      // Execute Jump (Ground/Coyote, Wall Jump, or Double Jump)
      if (this.jumpBufferTimer > 0) {
        if (this.coyoteTimer > 0) {
          this.vy = this.jumpForce;
          this.isGrounded = false;
          this.coyoteTimer = 0;
          this.jumpBufferTimer = 0;
          this.scaleX = 0.78;
          this.scaleY = 1.24;
          audioManager.playJump();
          particles.emit(this.x + this.width / 2, this.y + this.height, '#94a3b8', 5, 2.2, {
            gravity: 0.05,
            size: 2.5,
          });
        } else if (this.isWallSliding || (!this.isGrounded && (this.touchingLeftWall || this.touchingRightWall))) {
          const kickDir = this.touchingLeftWall ? 1 : -1;
          this.vx = kickDir * 6.8;
          this.vy = -10.8;
          this.facing = kickDir > 0 ? 'right' : 'left';
          this.wallJumpLockTimer = 9;
          this.jumpBufferTimer = 0;
          this.isWallSliding = false;
          this.scaleX = 0.8;
          this.scaleY = 1.2;
          audioManager.playJump();
          particles.emit(
            this.touchingLeftWall ? this.x : this.x + this.width,
            this.y + this.height * 0.5,
            '#cbd5e1',
            7,
            3
          );
        } else if (this.canDoubleJump) {
          this.vy = this.jumpForce * 0.92;
          this.canDoubleJump = false;
          this.jumpBufferTimer = 0;
          this.spinAngle = 0.01;
          this.scaleX = 0.84;
          this.scaleY = 1.18;
          audioManager.playJump();
          particles.emitRing(this.x + this.width / 2, this.y + this.height - 4, '#f8fafc', 22);
        }
      }

      // Variable jump height (short hop when jump released early)
      if (input.jumpReleased && this.vy < -4.2) {
        this.vy *= 0.52;
      }

      // Katana Melee Attack
      if (input.attackPressed && this.attackCooldown <= 0) {
        this.isAttacking = true;
        this.attackTimer = 11;
        this.attackCooldown = 14;
        this.comboStep = (this.comboStep + 1) % 3;
        this.comboResetTimer = 36;
        this.hitEnemiesThisSwing.clear();

        if (this.isGrounded) {
          this.vx += (this.facing === 'right' ? 1 : -1) * 2.4;
        }
        audioManager.playSlash(this.comboStep);
        particles.emitSlash(
          this.x + this.width / 2 + (this.facing === 'right' ? 10 : -10),
          this.y + 22,
          this.facing,
          this.katanaReach,
          this.comboStep === 2 ? '#ef4444' : '#f8fafc',
          'katana'
        );
      }

      // Shuriken Throw
      if (input.shurikenPressed && this.shurikenCooldown <= 0) {
        this.shurikenCooldown = this.shurikenMaxCooldown;
        spawnedShuriken = true;
        audioManager.playShuriken();
      }
    }

    if (this.isAttacking) {
      this.attackTimer -= dtScale;
      if (this.attackTimer <= 0) {
        this.isAttacking = false;
      }
    }

    // Spin animation on double jump
    if (this.spinAngle > 0) {
      this.spinAngle += 0.48 * dtScale;
      if (this.spinAngle >= Math.PI * 2) this.spinAngle = 0;
    }

    // Run cycle
    if (this.isGrounded && Math.abs(this.vx) > 0.6) {
      this.runCycle += Math.abs(this.vx) * 0.085 * dtScale;
      if (Math.random() < 0.14 * dtScale) {
        particles.emit(this.x + this.width / 2, this.y + this.height, '#64748b', 1, 1.2, {
          gravity: 0.04,
          size: 2,
        });
      }
    } else {
      this.runCycle = 0;
    }

    // Physics resolution
    const prevGrounded = this.isGrounded;
    const prevVy = this.vy;
    Physics.resolveCollisions(this, platforms, dtScale);

    if (!prevGrounded && this.isGrounded && prevVy > 4) {
      this.scaleX = 1.24;
      this.scaleY = 0.78;
      audioManager.playLand();
      particles.emit(this.x + this.width / 2, this.y + this.height, '#94a3b8', 6, 2.5, {
        gravity: 0.08,
        size: 2.5,
      });
    }

    this.updateScarf(dtScale);
    return { spawnedShuriken };
  }

  private updateScarf(dtScale: number) {
    const anchorX = this.x + this.width / 2 + (this.facing === 'right' ? -4 : 4);
    const anchorY = this.y + 15;
    this.scarf[0].x = anchorX;
    this.scarf[0].y = anchorY;

    const windX = this.facing === 'right' ? -1.4 : 1.4;
    for (let i = 1; i < this.scarf.length; i++) {
      const prev = this.scarf[i - 1];
      const curr = this.scarf[i];
      // Subtle wind & gravity flutter
      curr.x += (windX - this.vx * 0.15) * dtScale;
      curr.y += (0.35 + Math.sin(Date.now() * 0.012 + i * 0.9) * 0.45) * dtScale;

      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const dist = Math.hypot(dx, dy) || 1;
      const segLen = 5.5;
      if (dist > segLen) {
        curr.x = prev.x + (dx / dist) * segLen;
        curr.y = prev.y + (dy / dist) * segLen;
      }
    }
  }

  public getMeleeHitbox(): AABB | null {
    if (!this.isAttacking || this.attackTimer < 3) return null;
    const reach = this.katanaReach;
    return {
      x: this.facing === 'right' ? this.x + this.width * 0.4 : this.x + this.width * 0.6 - reach,
      y: this.y - 4,
      width: reach,
      height: this.height + 8,
    };
  }

  public canHitInCurrentSwing(targetId: string): boolean {
    if (this.hitEnemiesThisSwing.has(targetId)) return false;
    this.hitEnemiesThisSwing.add(targetId);
    return true;
  }

  public canHitInCurrentDash(targetId: string): boolean {
    if (this.hitEnemiesThisDash.has(targetId)) return false;
    this.hitEnemiesThisDash.add(targetId);
    return true;
  }

  public hit(knockbackDir: number = 0): boolean {
    if (this.isInvincible || this.isDashing || this.isDead) return false;
    this.isInvincible = true;
    this.invincibleTimer = 70;
    this.vy = -7;
    if (knockbackDir !== 0) {
      this.vx = knockbackDir * 5;
      this.wallJumpLockTimer = 10;
    }
    this.scaleX = 1.2;
    this.scaleY = 0.8;
    audioManager.playHit();
    return true;
  }

  public draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    // Draw dash afterimages
    for (const img of this.afterimages) {
      this.drawSilhouetteBody(
        ctx,
        img.x - cameraX,
        img.y - cameraY,
        img.facing,
        img.alpha * 0.55,
        '#7f1d1d',
        false
      );
    }

    if (this.isDead) return;
    if (this.isInvincible && Math.floor(Date.now() / 65) % 2 === 0) return;

    // Draw flowing crimson scarf behind Kai
    ctx.save();
    ctx.strokeStyle = '#dc2626';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < this.scarf.length - 1; i++) {
      ctx.lineWidth = Math.max(2, 6.5 - i * 0.65);
      ctx.beginPath();
      ctx.moveTo(this.scarf[i].x - cameraX, this.scarf[i].y - cameraY);
      ctx.lineTo(this.scarf[i + 1].x - cameraX, this.scarf[i + 1].y - cameraY);
      ctx.stroke();
    }
    ctx.restore();

    const rx = this.x - cameraX;
    const ry = this.y - cameraY;

    ctx.save();
    ctx.translate(rx + this.width / 2, ry + this.height);
    if (this.spinAngle > 0) {
      ctx.translate(0, -this.height / 2);
      ctx.rotate(this.facing === 'right' ? this.spinAngle : -this.spinAngle);
      ctx.translate(0, this.height / 2);
    }
    ctx.scale(this.scaleX, this.scaleY);
    ctx.translate(-(rx + this.width / 2), -(ry + this.height));

    this.drawSilhouetteBody(ctx, rx, ry, this.facing, 1, '#050508', true);
    ctx.restore();
  }

  private drawSilhouetteBody(
    ctx: CanvasRenderingContext2D,
    rx: number,
    ry: number,
    facing: 'left' | 'right',
    alpha: number,
    bodyColor: string,
    drawDetails: boolean
  ) {
    const dir = facing === 'right' ? 1 : -1;
    const cx = rx + this.width / 2;
    const lean = this.isDashing ? dir * 7 : this.isGrounded ? Math.min(4, Math.abs(this.vx) * 0.7) * dir : 0;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Katana scabbard strapped across back
    if (drawDetails) {
      ctx.strokeStyle = '#27272a';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx - dir * 13, ry + 6);
      ctx.lineTo(cx + dir * 9, ry + 34);
      ctx.stroke();
      // Hilt gold tsuba
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cx - dir * 14, ry + 5, 4, 4);
    }

    // Legs (animated stride)
    const stride = this.isGrounded && Math.abs(this.vx) > 0.6 ? Math.sin(this.runCycle) * 7 : this.isGrounded ? 0 : 4;
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    // Back leg
    ctx.beginPath();
    ctx.moveTo(cx, ry + 29);
    ctx.lineTo(cx - stride * dir - dir * 2, ry + 44);
    ctx.stroke();
    // Front leg
    ctx.beginPath();
    ctx.moveTo(cx + lean * 0.3, ry + 29);
    ctx.lineTo(cx + stride * dir + dir * 3, ry + 44);
    ctx.stroke();

    // Torso silhouette
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(cx - 8 + lean * 0.5, ry + 13);
    ctx.lineTo(cx + 8 + lean * 0.5, ry + 13);
    ctx.lineTo(cx + 6, ry + 31);
    ctx.lineTo(cx - 6, ry + 31);
    ctx.closePath();
    ctx.fill();

    // Crimson sash belt
    if (drawDetails) {
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(cx - 6, ry + 27, 12, 3);
    }

    // Head & ninja hood
    const headX = cx + lean * 0.8;
    const headY = ry + 8;
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(headX, headY, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Pointed ninja hood / headband knot
    ctx.beginPath();
    ctx.moveTo(headX - dir * 7, headY - 2);
    ctx.lineTo(headX - dir * 14, headY - 5);
    ctx.lineTo(headX - dir * 8, headY + 3);
    ctx.closePath();
    ctx.fill();

    // Fierce glowing Ninja Arashi eyes
    if (drawDetails) {
      ctx.fillStyle = '#fef3c7';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      if (facing === 'right') {
        ctx.moveTo(headX + 2, headY - 2);
        ctx.lineTo(headX + 7, headY - 3);
        ctx.lineTo(headX + 6, headY + 1);
      } else {
        ctx.moveTo(headX - 2, headY - 2);
        ctx.lineTo(headX - 7, headY - 3);
        ctx.lineTo(headX - 6, headY + 1);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Active Katana Arm & Blade when slashing or dashing
      if (this.isAttacking || this.isDashing) {
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx + dir * 4, ry + 18);
        ctx.lineTo(cx + dir * 28, ry + (this.comboStep === 1 ? 8 : 20));
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}
