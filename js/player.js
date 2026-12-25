import { WORLD, clamp } from "./config.js?v=px1";
import { drawBirdPixel } from "./artStyle.js?v=px1";

export class Player {
  constructor() {
    this.radius = 14;
    this.reset();
  }

  reset() {
    this.x = WORLD.playerX;
    this.y = WORLD.playerStartY;
    this.vy = 0;
    this.angle = 0;
    this.wingTime = 0;
  }

  flap(strength) {
    this.vy = strength;
    this.wingTime += 0.22;
  }

  update(dt, gravity) {
    this.vy = Math.min(480, this.vy + gravity * dt);
    this.y += this.vy * dt;
    if (this.y - this.radius < 8) {
      this.y = 8 + this.radius;
      this.vy = Math.max(0, this.vy);
    }
    const targetAngle = clamp(this.vy / 520, -0.55, 0.95);
    this.angle += (targetAngle - this.angle) * Math.min(1, dt * 9);
    this.wingTime += dt;
  }

  draw(ctx, time, idle = false, stunned = false) {
    drawBirdPixel(ctx, {
      x: this.x,
      y: this.y,
      angle: this.angle,
      wingTime: this.wingTime,
      time,
      idle,
      stunned
    });
  }

  getCircle() {
    return { x: this.x, y: this.y, radius: this.radius };
  }
}