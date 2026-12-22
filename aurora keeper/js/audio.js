// All music and sound effects are synthesised with the Web Audio API (no audio files needed).
// Music intensity (0..1) is set by the game: tempo, waveform, bass and hi-hats change with danger.
const AudioFX = {
  ctx: null, musicGain: null, sfxGain: null,
  intensity: 0, target: 0, step: 0, running: false, theme: 0, timer: null,
  scale: [0, 2, 4, 7, 9],           // major pentatonic
  roots: [196, 174.61, 220, 146.83], // one root note per theme

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  applyVolumes() {
    if (!this.ctx) return;
    const s = Store.settings();
    this.musicGain.gain.value = s.music / 10 * 0.35;
    this.sfxGain.gain.value = s.sfx / 10 * 0.6;
  },
  tone(freq, dur, type, vol, delay, slideTo, dest) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + (delay || 0);
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.sfxGain);
    o.start(t); o.stop(t + dur + 0.05);
  },
  noise(dur, vol, dest) {
    if (!this.ctx) return;
    const n = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const g = this.ctx.createGain(); g.gain.value = vol;
    src.connect(g); g.connect(dest || this.sfxGain); src.start();
  },
  sfx(name) {
    if (!this.ctx) return;
    switch (name) {
      case 'click': this.tone(520, 0.08, 'triangle', 0.3); break;
      case 'jump': this.tone(300, 0.18, 'square', 0.18, 0, 640); break;
      case 'star': this.tone(880, 0.1, 'triangle', 0.3); this.tone(1320, 0.12, 'triangle', 0.25, 0.07); break;
      case 'gem': [660, 880, 1100, 1320].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.3, i * 0.06)); break;
      case 'shard': [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.3, i * 0.08)); break;
      case 'pulse': this.tone(700, 0.25, 'sine', 0.3, 0, 200); break;
      case 'calm': this.tone(440, 0.4, 'sine', 0.3, 0, 330); this.tone(550, 0.4, 'sine', 0.2, 0.08, 400); break;
      case 'melt': this.noise(0.35, 0.25); this.tone(900, 0.3, 'sine', 0.2, 0, 300); break;
      case 'hurt': this.tone(200, 0.3, 'sawtooth', 0.3, 0, 70); this.noise(0.15, 0.2); break;
      case 'lose': [330, 262, 196, 131].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.3, i * 0.16)); break;
      case 'win': [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.3, i * 0.11)); break;
      case 'crumble': this.noise(0.4, 0.18); break;
    }
  },
  startMusic(theme) {
    this.theme = theme || 0;
    if (!this.ctx || this.running) return;
    this.running = true; this.tick();
  },
  setIntensity(v) { this.target = Math.max(0, Math.min(1, v)); },
  tick() {
    if (!this.running) return;
    this.intensity += (this.target - this.intensity) * 0.12;
    const i = this.intensity, root = this.roots[this.theme % this.roots.length];
    const pattern = [0, 2, 1, 3, 2, 4, 3, 1];
    const oct = (this.step % 16 >= 8) ? 2 : 1;
    const f = root * oct * Math.pow(2, this.scale[pattern[this.step % 8]] / 12);
    if (Store.settings().music > 0) {
      this.tone(f, 0.28, i > 0.5 ? 'sawtooth' : 'triangle', 0.22 + 0.18 * i, 0, null, this.musicGain);
      if (this.step % 4 === 0) {
        const bass = root / 2 * Math.pow(2, this.scale[(this.step / 4 | 0) % 5] / 12);
        this.tone(bass, 0.55, i > 0.3 ? 'square' : 'sine', 0.28, 0, null, this.musicGain);
      }
      if (i > 0.55) this.noise(0.05, 0.25, this.musicGain);              // hi-hat when danger is high
      if (i > 0.8 && this.step % 2 === 0) this.noise(0.1, 0.35, this.musicGain); // extra drive
      if (this.step % 16 === 0 && i < 0.35) this.tone(root * 2, 2, 'sine', 0.15, 0, null, this.musicGain); // calm pad
    }
    this.step++;
    const ms = (60 / (84 + i * 80)) / 2 * 1000;
    this.timer = setTimeout(() => this.tick(), ms);
  }
};
