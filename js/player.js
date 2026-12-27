import { WORLD, COLORS, clamp } from "./config.js";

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

  draw(ctx, time, idle = false) {
    const bob = idle ? Math.sin(time * 2.8) * 6 : 0;
    const wingWave = Math.sin(this.wingTime * 15 + time * 2) * 0.28;
    ctx.save();
    ctx.translate(this.x, this.y + bob);
    ctx.rotate(this.angle);
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "#477a71";
    ctx.beginPath();
    ctx.ellipse(-1, 21, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = "#f6be7c";
    ctx.beginPath();
    ctx.ellipse(-16, 2, 8, 5, -0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(-8, 4);
    ctx.rotate(wingWave - 0.1);
    ctx.fillStyle = "#f3bc78";
    ctx.strokeStyle = "#eaa761";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-1, 0, 8, 5, -0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const body = ctx.createLinearGradient(-15, -17, 15, 17);
    body.addColorStop(0, "#fff0bd");
    body.addColorStop(0.55, COLORS.player);
    body.addColorStop(1, COLORS.playerShade);
    ctx.fillStyle = body;
    ctx.strokeStyle = "#fff8dd";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff8db";
    ctx.beginPath();
    ctx.ellipse(2, 9, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#3c5552";
    ctx.beginPath();
    ctx.arc(5, -3, 2.1, 0, Math.PI * 2);
    ctx.arc(13, -3, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(5.7, -3.8, 0.7, 0, Math.PI * 2);
    ctx.arc(13.7, -3.8, 0.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f4a184";
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(2, 3.5, 2.2, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = "#f0a95f";
    ctx.beginPath();
    ctx.moveTo(8, 1);
    ctx.lineTo(13, 3);
    ctx.lineTo(8, 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fff9e6";
    ctx.beginPath();
    ctx.arc(-7, -9, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  getCircle() {
    return { x: this.x, y: this.y, radius: this.radius };
  }
}