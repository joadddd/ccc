export class AudioEngine {
  constructor(settings) {
    this.settings = { ...settings };
    this.context = null;
    this.master = null;
    this.ready = false;
    this.bgmTimer = 0;
    this.noteIndex = 0;
  }

  async unlock() {
    if (this.ready) return;
    try {
      const AudioContextType = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextType) return;
      this.context = new AudioContextType();
      this.master = this.context.createGain();
      this.master.gain.value = this.settings.volume;
      this.master.connect(this.context.destination);
      this.ready = true;
      if (this.context.state === "suspended") await this.context.resume();
      if (this.settings.bgm) this.startBgm();
    } catch {
      this.context = null;
      this.master = null;
      this.ready = false;
    }
  }

  async resume() {
    await this.unlock();
    if (!this.context) return;
    try {
      if (this.context.state !== "running") await this.context.resume();
      if (this.settings.bgm) this.startBgm();
    } catch {
      // Audio is optional; gameplay remains available if the browser blocks it.
    }
  }

  suspend() {
    this.stopBgm();
    if (this.context && this.context.state === "running") {
      this.context.suspend().catch(() => {});
    }
  }

  setSettings(settings) {
    this.settings = { ...settings };
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(this.settings.volume, this.context.currentTime, 0.04);
    }
    if (this.settings.bgm && this.context && this.context.state === "running") this.startBgm();
    else this.stopBgm();
  }

  tone(frequency, duration, shape = "sine", volume = 0.08, bend = 0) {
    if (!this.context || !this.master || this.context.state !== "running") return;
    try {
      const now = this.context.currentTime;
      const oscillator = this.context.createOscillator();
      const envelope = this.context.createGain();
      oscillator.type = shape;
      oscillator.frequency.setValueAtTime(Math.max(35, frequency), now);
      if (bend !== 0) oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, frequency + bend), now + duration);
      envelope.gain.setValueAtTime(Math.max(0.0001, volume), now);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(envelope);
      envelope.connect(this.master);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.015);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
    } catch {
      // Ignore audio device errors without interrupting the game loop.
    }
  }

  playFlap() {
    if (this.settings.sfx) this.tone(460, 0.12, "triangle", 0.12, -180);
  }

  playScore() {
    if (!this.settings.sfx) return;
    this.tone(680, 0.11, "sine", 0.12, 100);
    window.setTimeout(() => this.tone(910, 0.15, "sine", 0.1, 70), 70);
  }

  playCrash() {
    if (!this.settings.sfx) return;
    this.tone(190, 0.22, "triangle", 0.16, -100);
    this.tone(92, 0.3, "sine", 0.12, -35);
  }

  startBgm() {
    if (!this.settings.bgm || !this.context || this.context.state !== "running" || this.bgmTimer) return;
    const notes = [392, 494, 587, 494, 440, 523, 659, 523];
    this.bgmTimer = window.setInterval(() => {
      if (!this.settings.bgm || !this.context || this.context.state !== "running") return;
      const note = notes[this.noteIndex % notes.length];
      this.noteIndex += 1;
      this.tone(note, 0.32, "sine", 0.022);
      if (this.noteIndex % 2 === 1) this.tone(note / 2, 0.46, "sine", 0.012);
    }, 390);
  }

  stopBgm() {
    if (this.bgmTimer) window.clearInterval(this.bgmTimer);
    this.bgmTimer = 0;
  }
}