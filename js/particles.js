import { COLORS, randomBetween } from "./config.js?v=thanhhoa6";

export class ParticleSystem {
  constructor() {
    this.items = [];
    this.shake = 0;
    this.flash = 0;
  }

  clear() {
    this.items.length = 0;
    this.shake = 0;
    this.flash = 0;
  }

  emit(x, y, count = 5, burst = false) {
    for (let i = 0; i < count; i += 1) {
      const angle = randomBetween(0, Math.PI * 2);
      const speed = burst ? randomBetween(65, 220) : randomBetween(18, 62);
      const life = burst ? randomBetween(0.35, 0.72) : randomBetween(0.22, 0.45);
      this.items.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (burst ? 20 : 10),
        size: randomBetween(burst ? 2.5 : 1.4, burst ? 5.5 : 3.5),
        life,
        maxLife: life,
        color: COLORS.particle[Math.floor(Math.random() * COLORS.particle.length)]
      });
    }
    if (this.items.length > 150) this.items.splice(0, this.items.length - 150);
  }

  crash(x, y) {
    this.emit(x, y, 30, true);
    this.shake = 0.24;
    this.flash = 0.28;
  }

  update(dt) {
    for (const item of this.items) {
      item.life -= dt;
      item.vy += 105 * dt;
      item.x += item.vx * dt;
      item.y += item.vy * dt;
      item.vx *= Math.max(0, 1 - dt * 1.7);
    }
    this.items = this.items.filter(item => item.life > 0);
    this.shake = Math.max(0, this.shake - dt);
    this.flash = Math.max(0, this.flash - dt);
  }

  draw(ctx) {
    for (const item of this.items) {
      ctx.globalAlpha = Math.max(0, item.life / item.maxLife);
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  getShakeOffset() {
    if (this.shake <= 0) return { x: 0, y: 0 };
    const strength = this.shake / 0.24 * 7;
    return { x: randomBetween(-strength, strength), y: randomBetween(-strength, strength) };
  }
}