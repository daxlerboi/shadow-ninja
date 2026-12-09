export class Camera {
  public x: number = 0;
  public y: number = 0;
  public width: number;
  public height: number;
  public shakeDuration: number = 0;
  public shakeIntensity: number = 0;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  public follow(targetX: number, targetY: number, worldWidth: number, worldHeight: number) {
    // Center target on screen
    let targetCamX = targetX - this.width / 2;
    let targetCamY = targetY - this.height / 2;

    // Clamp within world bounds
    targetCamX = Math.max(0, Math.min(targetCamX, worldWidth - this.width));
    targetCamY = Math.max(0, Math.min(targetCamY, worldHeight - this.height));

    // Smooth lerp
    this.x += (targetCamX - this.x) * 0.1;
    this.y += (targetCamY - this.y) * 0.1;

    // Apply screen shake
    if (this.shakeDuration > 0) {
      this.shakeDuration--;
      const offsetX = (Math.random() - 0.5) * this.shakeIntensity;
      const offsetY = (Math.random() - 0.5) * this.shakeIntensity;
      this.x += offsetX;
      this.y += offsetY;
    }
  }

  public shake(duration: number, intensity: number) {
    this.shakeDuration = duration;
    this.shakeIntensity = intensity;
  }
}
