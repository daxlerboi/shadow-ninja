export class Camera {
  public x: number = 0;
  public y: number = 0;
  public width: number;
  public height: number;
  public shakeDuration: number = 0;
  public shakeIntensity: number = 0;
  private lookAheadX: number = 0;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  public snapTo(targetX: number, targetY: number, worldWidth: number, worldHeight: number) {
    this.x = Math.max(0, Math.min(targetX - this.width / 2, Math.max(0, worldWidth - this.width)));
    this.y = Math.max(0, Math.min(targetY - this.height * 0.56, Math.max(0, worldHeight - this.height)));
  }

  public follow(
    targetX: number,
    targetY: number,
    facing: 'left' | 'right',
    worldWidth: number,
    worldHeight: number,
    dtScale: number = 1
  ) {
    const desiredLook = facing === 'right' ? 90 : -90;
    this.lookAheadX += (desiredLook - this.lookAheadX) * Math.min(1, 0.06 * dtScale);

    let targetCamX = targetX + this.lookAheadX - this.width / 2;
    let targetCamY = targetY - this.height * 0.56;

    const maxCamX = Math.max(0, worldWidth - this.width);
    const maxCamY = Math.max(0, worldHeight - this.height);

    targetCamX = Math.max(0, Math.min(targetCamX, maxCamX));
    targetCamY = Math.max(0, Math.min(targetCamY, maxCamY));

    const lerpX = Math.min(1, 0.14 * dtScale);
    const lerpY = Math.min(1, 0.12 * dtScale);
    this.x += (targetCamX - this.x) * lerpX;
    this.y += (targetCamY - this.y) * lerpY;

    if (this.shakeDuration > 0) {
      this.shakeDuration -= dtScale;
    }
  }

  public getRenderOffset(): { x: number; y: number } {
    if (this.shakeDuration > 0) {
      const mag = this.shakeIntensity * Math.min(1, this.shakeDuration / 10);
      return {
        x: this.x + (Math.random() - 0.5) * mag * 2,
        y: this.y + (Math.random() - 0.5) * mag * 2,
      };
    }
    return { x: this.x, y: this.y };
  }

  public shake(duration: number, intensity: number) {
    this.shakeDuration = Math.max(this.shakeDuration, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }
}
