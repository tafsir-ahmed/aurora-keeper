const W = 960, H = 540;
const FONT = '"Trebuchet MS", Arial, sans-serif';

/* ---------- helpers ---------- */
// Scene change with a fade transition
function go(scene, key, data) {
  if (scene._leaving) return;
  scene._leaving = true;
  scene.events.once('shutdown', () => { scene._leaving = false; });
  scene.cameras.main.fadeOut(350, 0, 0, 0);
  scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(key, data));
}
function makeButton(s, x, y, label, cb) {
  const t = s.add.text(x, y, label, { fontFamily: FONT, fontSize: '26px', color: '#ffffff',
    backgroundColor: '#2b3a67', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
  t.on('pointerover', () => t.setBackgroundColor('#4f6bd6'));
  t.on('pointerout', () => t.setBackgroundColor('#2b3a67'));
  t.on('pointerup', () => { AudioFX.init(); AudioFX.sfx('click'); cb(); });
  return t;
}
function title(s, text, y) {
  return s.add.text(W / 2, y, text, { fontFamily: FONT, fontSize: '44px', color: '#8dffd0',
    stroke: '#06201a', strokeThickness: 6 }).setOrigin(0.5);
}
function auroraBands(s, alpha) {
  return [0x34f5a0, 0x5ab8ff, 0xff6ad5].map((c, i) => {
    const b = s.add.image(W / 2, 90 + i * 50, 'band').setDisplaySize(W * 1.3, 110).setTint(c)
      .setBlendMode(Phaser.BlendModes.ADD).setAlpha(alpha).setScrollFactor(0);
    s.tweens.add({ targets: b, y: b.y + 20, scaleY: b.scaleY * 1.4, duration: 2500 + i * 700,
      yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return b;
  });
}
function backdrop(s, color) {
  s.cameras.main.setBackgroundColor(color || 0x0a1030);
  for (let i = 0; i < 70; i++) {
    const st = s.add.circle(Phaser.Math.Between(0, W), Phaser.Math.Between(0, H), Phaser.Math.Between(1, 2), 0xffffff,
      Phaser.Math.FloatBetween(0.4, 1));
    s.tweens.add({ targets: st, alpha: 0.15, duration: Phaser.Math.Between(800, 2500), yoyo: true, repeat: -1 });
  }
  return auroraBands(s, 0.22);
}
function showNameEntry(score, done) {
  const box = document.getElementById('nameBox'), input = document.getElementById('nameInput'),
        ok = document.getElementById('nameOk');
  document.getElementById('nameScore').textContent = 'Final score: ' + score;
  input.value = Store.get('lastName', '');
  box.classList.remove('hidden');
  setTimeout(() => input.focus(), 50);
  const stop = e => e.stopPropagation();           // keep Phaser from capturing typing
  ['keydown', 'keyup', 'keypress'].forEach(n => input.addEventListener(n, stop));
  const save = () => {
    const name = (input.value.trim() || 'Lumi').slice(0, 12);
    Store.set('lastName', name); Store.addScore(name, score);
    box.classList.add('hidden'); ok.onclick = null; input.onkeydown = null;
    done();
  };
  ok.onclick = save;
  input.onkeydown = e => { if (e.key === 'Enter') save(); };
}

/* ---------- Boot: generates all graphics in code, loads weather ---------- */
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    this.add.text(W / 2, H / 2, 'Loading...', { fontFamily: FONT, fontSize: '28px', color: '#fff' }).setOrigin(0.5);
    const mk = (key, w, h, fn) => { const g = this.make.graphics({ x: 0, y: 0, add: false }); fn(g); g.generateTexture(key, w, h); g.destroy(); };
    mk('player', 32, 40, g => {
      g.fillStyle(0xff9a3c, 1); g.fillTriangle(16, 0, 11, 9, 21, 9);
      g.fillStyle(0xffd84a, 1); g.fillRoundedRect(4, 7, 24, 31, 11);
      g.fillStyle(0xfff3a6, 1); g.fillCircle(16, 17, 9);
      g.fillStyle(0x222233, 1); g.fillCircle(12, 16, 2.4); g.fillCircle(21, 16, 2.4);
    });
    mk('star', 18, 18, g => {
      g.fillStyle(0xffe14d, 1); const pts = [];
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 9, a = -Math.PI / 2 + i * Math.PI / 5; pts.push({ x: 9 + r * Math.cos(a), y: 9 + r * Math.sin(a) }); }
      g.fillPoints(pts, true);
    });
    mk('gem', 22, 22, g => {
      g.fillStyle(0x3be8ff, 1); g.fillPoints([{x:11,y:0},{x:22,y:9},{x:11,y:22},{x:0,y:9}], true);
      g.fillStyle(0xbdf6ff, 1); g.fillPoints([{x:11,y:3},{x:17,y:9},{x:11,y:9}], true);
    });
    mk('shard', 26, 36, g => {
      g.fillStyle(0x34f5a0, 1); g.fillPoints([{x:13,y:0},{x:26,y:14},{x:13,y:36},{x:0,y:14}], true);
      g.fillStyle(0xff6ad5, 1); g.fillPoints([{x:13,y:0},{x:26,y:14},{x:13,y:16}], true);
      g.fillStyle(0xffffff, 0.7); g.fillPoints([{x:13,y:4},{x:8,y:14},{x:13,y:14}], true);
    });
    mk('cloud', 56, 40, g => {
      g.fillStyle(0x6c7a99, 1); g.fillCircle(14, 24, 12); g.fillCircle(28, 17, 15); g.fillCircle(42, 24, 12); g.fillRect(14, 24, 28, 12);
      g.lineStyle(3, 0x1c2236, 1); g.lineBetween(17, 13, 26, 18); g.lineBetween(39, 13, 30, 18);
      g.fillStyle(0x1c2236, 1); g.fillCircle(23, 23, 2.6); g.fillCircle(33, 23, 2.6);
      g.beginPath(); g.arc(28, 36, 6, Math.PI * 1.1, Math.PI * 1.9); g.strokePath();
    });
    mk('plat', 32, 32, g => {
      g.fillStyle(0xffffff, 1); g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x000000, 0.28); g.fillRect(0, 8, 32, 24);
      g.fillStyle(0xffffff, 1); g.fillRect(0, 0, 32, 6);
    });
    mk('frost', 40, 192, g => {
      g.fillStyle(0xbfe9ff, 0.9); g.fillRect(0, 0, 40, 192);
      g.lineStyle(2, 0xffffff, 0.7);
      for (let y = 20; y < 192; y += 40) { g.lineBetween(0, y, 40, y + 18); g.lineBetween(40, y + 10, 0, y + 28); }
      g.lineStyle(3, 0x7cc8ff, 1); g.strokeRect(1, 1, 38, 190);
    });
    mk('pulse', 18, 18, g => {
      g.fillStyle(0xff9a3c, 0.35); g.fillCircle(9, 9, 9); g.fillStyle(0xffd84a, 0.7); g.fillCircle(9, 9, 6);
      g.fillStyle(0xffffff, 1); g.fillCircle(9, 9, 3);
    });
    mk('portal', 52, 84, g => {
      g.fillStyle(0x34f5a0, 0.25); g.fillEllipse(26, 42, 52, 84);
      g.fillStyle(0x5ab8ff, 0.45); g.fillEllipse(26, 42, 38, 68);
      g.fillStyle(0xffffff, 0.8); g.fillEllipse(26, 42, 18, 40);
    });
    mk('flake', 6, 6, g => { g.fillStyle(0xffffff, 1); g.fillCircle(3, 3, 3); });

    let t = this.textures.createCanvas('band', 4, 128), c = t.getContext();
    let gr = c.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 4, 128); t.refresh();
    t = this.textures.createCanvas('vig', W, H); c = t.getContext();
    gr = c.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.85);
    gr.addColorStop(0, 'rgba(255,0,0,0)'); gr.addColorStop(1, 'rgba(255,30,30,0.95)');
    c.fillStyle = gr; c.fillRect(0, 0, W, H); t.refresh();

    Weather.load().then(() => this.scene.start('Menu'));
  }
}

/* ---------- Menu ---------- */
class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    backdrop(this); this.cameras.main.fadeIn(500, 0, 0, 0);
    AudioFX.setIntensity(0); AudioFX.startMusic(0);
    const t = title(this, 'Aurora Keeper', 120); t.setFontSize('64px');
    this.tweens.add({ targets: t, y: 132, yoyo: true, repeat: -1, duration: 1800, ease: 'Sine.easeInOut' });
    this.add.text(W / 2, 186, 'A gentle platformer about relighting the northern lights', { fontFamily: FONT, fontSize: '20px', color: '#cfe3ff' }).setOrigin(0.5);
    this.add.image(120, 440, 'player').setScale(2);
    this.add.image(840, 430, 'cloud').setScale(1.6).setTint(0x8fb8ff).setAlpha(0.7);
    makeButton(this, W / 2, 262, 'Play', () => go(this, Store.get('storySeen', false) ? 'Map' : 'Story',
      Store.get('storySeen', false) ? {} : { lines: STORY, next: ['Map', {}], mark: true }));
    makeButton(this, W / 2, 324, 'Scoreboard', () => go(this, 'Scores'));
    makeButton(this, W / 2, 386, 'Settings', () => go(this, 'Settings'));
    makeButton(this, W / 2, 448, 'How to play', () => go(this, 'Help'));
    this.add.text(W / 2, H - 16, Weather.text(), { fontFamily: FONT, fontSize: '16px', color: '#9fd3ff' }).setOrigin(0.5);
  }
}

/* ---------- Story (plot: start and end) ---------- */
class StoryScene extends Phaser.Scene {
  constructor() { super('Story'); }
  init(d) { this.d = d; }
  create() {
    backdrop(this, 0x070b22); this.cameras.main.fadeIn(400, 0, 0, 0);
    const lines = this.d.lines; let i = 0;
    const txt = this.add.text(W / 2, H / 2 - 20, '', { fontFamily: FONT, fontSize: '28px', color: '#ffffff', align: 'center',
      wordWrap: { width: 760 }, lineSpacing: 8 }).setOrigin(0.5);
    const hint = this.add.text(W / 2, H - 50, 'Click, tap or press Space to continue', { fontFamily: FONT, fontSize: '18px', color: '#9fd3ff' }).setOrigin(0.5);
    this.tweens.add({ targets: hint, alpha: 0.3, yoyo: true, repeat: -1, duration: 700 });
    const show = () => { txt.setText(lines[i]).setAlpha(0); this.tweens.add({ targets: txt, alpha: 1, duration: 500 }); };
    const next = () => {
      AudioFX.sfx('click'); i++;
      if (i >= lines.length) { if (this.d.mark) Store.set('storySeen', true); go(this, this.d.next[0], this.d.next[1]); } else show();
    };
    show();
    this.input.on('pointerup', next);
    this.input.keyboard.on('keydown-SPACE', next);
  }
}

/* ---------- Map (level select) ---------- */
class MapScene extends Phaser.Scene {
  constructor() { super('Map'); }
  create() {
    backdrop(this, 0x08122e); this.cameras.main.fadeIn(400, 0, 0, 0);
    AudioFX.setIntensity(0); AudioFX.startMusic(0);
    title(this, 'Choose a land', 60);
    const pos = [{ x: 190, y: 340 }, { x: 480, y: 230 }, { x: 770, y: 340 }];
    const unlocked = Store.get('unlocked', 1);
    const g = this.add.graphics(); g.lineStyle(4, 0x8dffd0, 0.5);
    for (let i = 0; i < 2; i++) for (let k = 0; k < 12; k += 2) {
      const a = Phaser.Math.Linear(pos[i].x, pos[i + 1].x, k / 12), b = Phaser.Math.Linear(pos[i].y, pos[i + 1].y, k / 12);
      const a2 = Phaser.Math.Linear(pos[i].x, pos[i + 1].x, (k + 1) / 12), b2 = Phaser.Math.Linear(pos[i].y, pos[i + 1].y, (k + 1) / 12);
      g.lineBetween(a, b, a2, b2);
    }
    LEVELS.forEach((L, i) => {
      const open = i < unlocked;
      const c = this.add.circle(pos[i].x, pos[i].y, 46, open ? L.tint : 0x444a66, open ? 1 : 0.6).setStrokeStyle(4, 0xffffff, open ? 0.9 : 0.3);
      this.add.text(pos[i].x, pos[i].y, open ? String(i + 1) : '🔒', { fontFamily: FONT, fontSize: '40px', color: '#0b1233' }).setOrigin(0.5);
      this.add.text(pos[i].x, pos[i].y + 72, L.name, { fontFamily: FONT, fontSize: '22px', color: open ? '#fff' : '#8890aa' }).setOrigin(0.5);
      if (open) {
        c.setInteractive({ useHandCursor: true });
        this.tweens.add({ targets: c, scale: 1.1, yoyo: true, repeat: -1, duration: 900 + i * 150 });
        c.on('pointerup', () => { AudioFX.init(); AudioFX.sfx('click'); go(this, 'Game', { level: i, score: 0 }); });
      }
    });
    makeButton(this, 110, H - 40, '← Menu', () => go(this, 'Menu'));
  }
}

/* ---------- Help ---------- */
class HelpScene extends Phaser.Scene {
  constructor() { super('Help'); }
  create() {
    backdrop(this); title(this, 'How to play', 60);
    const lines = [
      'Move: ← → or A D        Jump: ↑, W or Space',
      'Aim with the MOUSE and click (or tap the screen) to send a warm pulse.',
      'Pulses calm grumpy storm clouds for a few seconds and melt ice walls.',
      'Collect every aurora shard, then step into the glowing portal.',
      'Stars = 10, gems = 50, shards = 100. Crumbling platforms fall - keep moving!',
      'The real weather changes the game: more clouds when it is cloudy, snow when it is cold.',
      'Esc returns to the map.  Touch devices get on-screen buttons.'
    ];
    this.add.text(W / 2, 270, lines.join('\n\n'), { fontFamily: FONT, fontSize: '20px', color: '#fff', align: 'center',
      wordWrap: { width: 840 } }).setOrigin(0.5);
    makeButton(this, W / 2, H - 40, '← Back', () => go(this, 'Menu'));
  }
}

/* ---------- Settings ---------- */
class SettingsScene extends Phaser.Scene {
  constructor() { super('Settings'); }
  create() {
    backdrop(this); title(this, 'Settings', 70);
    this.s = Store.settings();
    this.rows = [];
    const addRow = (y, label, getTxt, onMinus, onPlus) => {
      this.add.text(250, y, label, { fontFamily: FONT, fontSize: '26px', color: '#fff' }).setOrigin(0, 0.5);
      const val = this.add.text(660, y, '', { fontFamily: FONT, fontSize: '26px', color: '#8dffd0' }).setOrigin(0.5);
      makeButton(this, 570, y, '−', () => { onMinus(); this.save(); });
      makeButton(this, 750, y, '+', () => { onPlus(); this.save(); });
      this.rows.push(() => val.setText(getTxt()));
    };
    addRow(170, 'Music volume', () => String(this.s.music), () => this.s.music = Math.max(0, this.s.music - 1), () => this.s.music = Math.min(10, this.s.music + 1));
    addRow(240, 'Sound effects', () => String(this.s.sfx), () => this.s.sfx = Math.max(0, this.s.sfx - 1), () => this.s.sfx = Math.min(10, this.s.sfx + 1));
    const modes = ['auto', 'on', 'off'];
    const cyc = d => { this.s.touch = modes[(modes.indexOf(this.s.touch) + d + 3) % 3]; };
    addRow(310, 'Touch buttons', () => this.s.touch, () => cyc(-1), () => cyc(1));
    makeButton(this, W / 2, 390, 'Clear scoreboard', () => { Store.set('scores', []); this.flash.setText('Scoreboard cleared'); });
    this.flash = this.add.text(W / 2, 436, '', { fontFamily: FONT, fontSize: '18px', color: '#ffd84a' }).setOrigin(0.5);
    makeButton(this, W / 2, H - 40, '← Back', () => go(this, 'Menu'));
    this.refresh();
  }
  save() { Store.saveSettings(this.s); AudioFX.applyVolumes(); AudioFX.sfx('star'); this.refresh(); }
  refresh() { this.rows.forEach(f => f()); }
}

/* ---------- Scoreboard ---------- */
class ScoresScene extends Phaser.Scene {
  constructor() { super('Scores'); }
  create() {
    backdrop(this); title(this, 'Scoreboard', 60);
    const list = Store.scores();
    if (!list.length) this.add.text(W / 2, 260, 'No scores yet - finish the game to get your name here!', { fontFamily: FONT, fontSize: '22px', color: '#cfe3ff' }).setOrigin(0.5);
    list.forEach((s, i) => {
      const y = 130 + i * 34, col = i === 0 ? '#ffd84a' : '#ffffff';
      this.add.text(250, y, (i + 1) + '.', { fontFamily: FONT, fontSize: '24px', color: col });
      this.add.text(300, y, s.name, { fontFamily: FONT, fontSize: '24px', color: col });
      this.add.text(560, y, String(s.score), { fontFamily: FONT, fontSize: '24px', color: col });
      this.add.text(680, y + 4, s.date, { fontFamily: FONT, fontSize: '16px', color: '#9fb0d6' });
    });
    makeButton(this, W / 2, H - 40, '← Back', () => go(this, 'Menu'));
  }
}

/* ---------- Ending ---------- */
class EndingScene extends Phaser.Scene {
  constructor() { super('Ending'); }
  init(d) { this.d = d; }
  create() {
    const bands = backdrop(this, 0x070b22); bands.forEach(b => b.setAlpha(0.6));
    this.cameras.main.fadeIn(600, 0, 0, 0);
    AudioFX.setIntensity(0); AudioFX.sfx('win');
    title(this, 'The aurora is back!', 150);
    this.add.text(W / 2, 250, 'Final score: ' + this.d.score, { fontFamily: FONT, fontSize: '36px', color: '#fff' }).setOrigin(0.5);
    const emit = this.add.particles('pulse').createEmitter({ x: { min: 0, max: W }, y: H + 10, speedY: { min: -160, max: -60 },
      lifespan: 4000, scale: { start: 1.2, end: 0 }, frequency: 90, blendMode: 'ADD' });
    this.time.delayedCall(900, () => showNameEntry(this.d.score, () => { emit.stop(); go(this, 'Scores'); }));
  }
}

/* ---------- Game ---------- */
class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }
  init(d) { this.levelIndex = d.level || 0; this.score = d.score || 0; }

  create() {
    const L = this.L = LEVELS[this.levelIndex], wx = Weather.data;
    this.startScore = this.score; this.shards = 0; this.hp = 5; this.invuln = 0; this.lastPulse = 0;
    this.done = false; this.hintAt = 0; this.safe = { x: 80, y: 410 }; this.startTime = this.time.now;

    this.physics.world.setBounds(0, -200, L.width, H + 600);
    this.physics.world.setBoundsCollision(true, true, false, false);
    this.cameras.main.setBounds(0, 0, L.width, H).setBackgroundColor(L.sky);
    this.cameras.main.fadeIn(450, 0, 0, 0);

    // --- background: hills, stars, aurora (brightens with every shard) ---
    const hills = this.add.graphics().setScrollFactor(0.3);
    hills.fillStyle(L.hill, 1);
    for (let x = -100; x < L.width * 0.3 + W + 300; x += 260) hills.fillTriangle(x - 200, H, x, H - 170 - (x % 90), x + 200, H);
    for (let i = 0; i < 60; i++) this.add.circle(Phaser.Math.Between(0, W), Phaser.Math.Between(0, 300), 1.5, 0xffffff, 0.8).setScrollFactor(0.05);
    this.bands = auroraBands(this, 0.08);

    // --- platforms (static) ---
    this.statics = this.physics.add.staticGroup();
    L.platforms.forEach(p => this.statics.create(p.x + p.w / 2, p.y + 16, 'plat').setDisplaySize(p.w, 32).setTint(L.tint).refreshBody());

    // --- crumbling platforms (dynamic, fall after being stepped on, then come back) ---
    this.crumbles = this.physics.add.group({ allowGravity: false, immovable: true });
    L.crumbles.forEach(p => this.makeCrumble(p));

    // --- moving platforms ---
    this.movers = this.physics.add.group({ allowGravity: false, immovable: true });
    L.movers.forEach(m => {
      const o = this.movers.create(m.x + m.w / 2, m.y + 16, 'plat').setDisplaySize(m.w, 32).setTint(0xffd84a);
      o.def = m; o.dir = 1;
      if (m.axis === 'x') { o.minC = m.min + m.w / 2; o.maxC = m.max + m.w / 2; o.setVelocityX(m.speed); }
      else { o.minC = m.min + 16; o.maxC = m.max + 16; o.setVelocityY(m.speed); }
    });

    // --- frost walls ---
    this.frosts = this.physics.add.staticGroup();
    L.frost.forEach(f => { const o = this.frosts.create(f.x, f.y - 96, 'frost'); o.hits = 0; o.need = wx.temp > 0 ? 1 : 2; });

    // --- collectibles: stars (10), gems (50), shards (100, required) ---
    this.items = this.physics.add.group({ allowGravity: false });
    const addItem = (a, key, kind, glow) => a.forEach(p => {
      const it = this.items.create(p.x, p.y, key); it.kind = kind;
      this.tweens.add({ targets: it, y: p.y - 6, yoyo: true, repeat: -1, duration: 700 + Math.random() * 400 });
      if (glow) this.tweens.add({ targets: it, scale: 1.25, yoyo: true, repeat: -1, duration: 600 });
    });
    addItem(L.stars, 'star', 'star'); addItem(L.gems, 'gem', 'gem', true); addItem(L.shardsAt, 'shard', 'shard', true);
    L.shards = L.shardsAt.length;

    // --- enemies: grumpy storm clouds (live weather: cloud cover adds clouds, wind speeds them up) ---
    this.enemies = this.physics.add.group({ allowGravity: false, immovable: true });
    const windMul = 1 + Math.min(wx.wind, 12) / 16;
    const extra = Phaser.Math.Clamp(Math.round(wx.cloud / 35), 0, L.extra.length);
    L.enemies.concat(L.extra.slice(0, extra)).forEach(e => {
      const c = this.enemies.create(e.x, e.y, 'cloud').setDepth(5);
      c.body.setSize(44, 30); c.sp = e.speed * windMul; c.x1 = e.x1; c.x2 = e.x2; c.dir = 1; c.calmUntil = 0;
      this.tweens.add({ targets: c, angle: 5, yoyo: true, repeat: -1, duration: 900 });
    });
    this.extraClouds = extra;

    // --- portal ---
    this.portal = this.physics.add.staticImage(L.portal.x, L.portal.y, 'portal').setDepth(2);
    this.tweens.add({ targets: this.portal, alpha: 0.6, yoyo: true, repeat: -1, duration: 800 });

    // --- player ---
    this.player = this.physics.add.sprite(80, 410, 'player').setDepth(6).setCollideWorldBounds(true);
    this.player.body.setSize(22, 36).setOffset(5, 4);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.pulses = this.physics.add.group({ allowGravity: false });

    // --- collisions ---
    this.physics.add.collider(this.player, this.statics, (pl) => { if (pl.body.touching.down) this.safe = { x: pl.x, y: pl.y - 8 }; });
    this.physics.add.collider(this.player, this.frosts);
    this.physics.add.collider(this.player, this.movers);
    this.physics.add.collider(this.player, this.crumbles, (pl, c) => { if (pl.body.touching.down) this.startCrumble(c); });
    this.physics.add.overlap(this.player, this.items, (pl, it) => this.collect(it));
    this.physics.add.overlap(this.player, this.enemies, (pl, c) => {
      if (this.time.now < c.calmUntil || this.time.now < this.invuln || this.done) return;
      this.hurt(c.x);
    });
    this.physics.add.overlap(this.player, this.portal, () => this.reachPortal());
    this.physics.add.overlap(this.pulses, this.enemies, (b, c) => { b.destroy(); this.calm(c); });
    this.physics.add.overlap(this.pulses, this.frosts, (b, f) => { b.destroy(); this.melt(f); });
    this.physics.add.collider(this.pulses, this.statics, b => b.destroy());

    // --- input: keyboard + mouse (aim and click) + touch ---
    this.cur = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,D,SPACE,ESC');
    this.input.addPointer(2);
    this.input.on('pointerdown', ptr => this.firePulse(ptr));
    TouchInput.show(true);
    this.events.once('shutdown', () => { TouchInput.show(false); AudioFX.setIntensity(0); });

    // --- adaptive graphics: red vignette when warmth is low ---
    this.vig = this.add.image(W / 2, H / 2, 'vig').setScrollFactor(0).setDepth(90).setAlpha(0);

    // --- weather effect: snow when cold or precipitation ---
    if (wx.temp <= 0 || wx.precip > 0) {
      // snow is spawned in world space just above the camera view so it works with a scrolling camera
      const snow = this.add.particles('flake').setDepth(40);
      this.snowEmitter = snow.createEmitter({ x: 0, y: -10, lifespan: 5000, speedY: { min: 50, max: 110 },
        speedX: { min: -20 - wx.wind * 6, max: 10 + wx.wind * 4 }, scale: { min: 0.5, max: 1.3 }, alpha: 0.8, frequency: 90 });
    }

    // --- HUD ---
    const st = { fontFamily: FONT, fontSize: '20px', color: '#fff', stroke: '#000', strokeThickness: 4 };
    this.hud = this.add.text(14, 10, '', st).setScrollFactor(0).setDepth(100);
    this.add.text(W - 14, 10, Weather.text(), { fontFamily: FONT, fontSize: '14px', color: '#bfe6ff', stroke: '#000', strokeThickness: 3 })
      .setOrigin(1, 0).setScrollFactor(0).setDepth(100);
    this.updateHud();
    const banner = this.add.text(W / 2, 120, L.name, { fontFamily: FONT, fontSize: '48px', color: '#fff', stroke: '#000', strokeThickness: 6 })
      .setOrigin(0.5).setScrollFactor(0).setDepth(100);
    this.tweens.add({ targets: banner, alpha: 0, delay: 1600, duration: 700 });
    if (this.levelIndex === 0) {
      const tip = this.add.text(W / 2, H - 40, 'Move: arrows / WASD · Jump: Space · Aim with the mouse and click (or tap) to send a warm pulse',
        { fontFamily: FONT, fontSize: '16px', color: '#ffffff', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setScrollFactor(0).setDepth(100);
      this.tweens.add({ targets: tip, alpha: 0, delay: 7000, duration: 800 });
    }
    AudioFX.startMusic(L.theme);
    AudioFX.theme = L.theme;
  }

  /* ----- platform behaviours ----- */
  makeCrumble(p) {
    const c = this.crumbles.create(p.x + p.w / 2, p.y + 16, 'plat').setDisplaySize(p.w, 32).setTint(0xb9a68a);
    c.pdef = p; c.cr = false;
  }
  startCrumble(c) {
    if (c.cr) return; c.cr = true;
    AudioFX.sfx('crumble');
    this.tweens.add({ targets: c, alpha: 0.5, yoyo: true, repeat: 5, duration: 70 });
    this.time.delayedCall(900, () => {
      if (!c.body) return;
      c.body.setAllowGravity(true); c.body.setImmovable(false); c.body.setVelocityY(40);
      this.time.delayedCall(260, () => { if (c.body) c.body.checkCollision.none = true; });
    });
    this.time.delayedCall(3000, () => { const p = c.pdef; c.destroy(); this.makeCrumble(p); });
  }

  /* ----- actions ----- */
  firePulse(ptr) {
    const now = this.time.now;
    if (this.done || now < this.lastPulse + 350) return;
    this.lastPulse = now;
    const wp = this.cameras.main.getWorldPoint(ptr.x, ptr.y);
    const a = Phaser.Math.Angle.Between(this.player.x, this.player.y, wp.x, wp.y);
    const b = this.pulses.create(this.player.x, this.player.y, 'pulse').setBlendMode(Phaser.BlendModes.ADD).setDepth(7);
    this.physics.velocityFromRotation(a, 560, b.body.velocity);
    this.tweens.add({ targets: b, scale: 2.2, alpha: 0.2, duration: 650 });
    this.time.delayedCall(650, () => b.destroy());
    AudioFX.sfx('pulse');
  }
  calm(c) {
    c.calmUntil = this.time.now + 4500;
    AudioFX.sfx('calm');
    if (!c.counted) { c.counted = true; this.score += 20; this.floatText(c.x, c.y - 30, '+20 calm'); this.updateHud(); }
  }
  melt(f) {
    f.hits++; f.setAlpha(1 - f.hits / (f.need + 0.5)); AudioFX.sfx('melt');
    if (f.hits >= f.need) {
      this.score += 30; this.floatText(f.x, f.y - 60, '+30 melted'); this.updateHud();
      f.disableBody(true, true);
    }
  }
  collect(it) {
    const k = it.kind, x = it.x, y = it.y; it.destroy();
    if (k === 'star') { this.score += 10; AudioFX.sfx('star'); this.floatText(x, y, '+10'); }
    else if (k === 'gem') { this.score += 50; AudioFX.sfx('gem'); this.floatText(x, y, '+50'); }
    else {
      this.score += 100; this.shards++; AudioFX.sfx('shard'); this.floatText(x, y, 'Shard ' + this.shards + '/' + this.L.shards);
      this.bands.forEach(b => this.tweens.add({ targets: b, alpha: 0.08 + 0.4 * this.shards / this.L.shards, duration: 800 }));
    }
    this.updateHud();
  }
  hurt(srcX) {
    this.hp--; this.invuln = this.time.now + 1300;
    const p = this.player;
    p.setVelocity((p.x < srcX ? -1 : 1) * 260, -280);
    AudioFX.sfx('hurt'); this.cameras.main.shake(180, 0.008);
    this.tweens.add({ targets: p, alpha: 0.3, yoyo: true, repeat: 6, duration: 90, onComplete: () => p.setAlpha(1) });
    this.updateHud();
    if (this.hp <= 0) this.die();
  }
  die() {
    if (this.done) return; this.done = true;
    AudioFX.sfx('lose'); this.player.setTint(0x8fb8ff);
    this.add.text(W / 2, H / 2, 'Too cold! Try again', { fontFamily: FONT, fontSize: '44px', color: '#fff', stroke: '#000', strokeThickness: 6 })
      .setOrigin(0.5).setScrollFactor(0).setDepth(110);
    this.time.delayedCall(1200, () => go(this, 'Game', { level: this.levelIndex, score: this.startScore }));
  }
  reachPortal() {
    if (this.done) return;
    if (this.shards < this.L.shards) {
      if (this.time.now > this.hintAt) {
        this.hintAt = this.time.now + 1500;
        this.floatText(this.portal.x, this.portal.y - 70, 'Collect all ' + this.L.shards + ' shards first!');
      }
      return;
    }
    this.done = true;
    const secs = (this.time.now - this.startTime) / 1000, bonus = Math.max(0, Math.round(300 - secs * 2));
    this.score += bonus; this.updateHud();
    AudioFX.sfx('win'); this.physics.pause();
    this.add.text(W / 2, H / 2, 'Land cleared!\nTime bonus +' + bonus, { fontFamily: FONT, fontSize: '40px', color: '#fff', align: 'center',
      stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setScrollFactor(0).setDepth(110);
    Store.set('unlocked', Math.max(Store.get('unlocked', 1), this.levelIndex + 2));
    const last = this.levelIndex >= LEVELS.length - 1;
    this.time.delayedCall(1700, () => go(this, 'Story', last
      ? { lines: END_STORY, next: ['Ending', { score: this.score }] }
      : { lines: this.L.after, next: ['Game', { level: this.levelIndex + 1, score: this.score }] }));
  }
  floatText(x, y, msg) {
    const t = this.add.text(x, y, msg, { fontFamily: FONT, fontSize: '18px', color: '#fff', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setDepth(60);
    this.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 1000, onComplete: () => t.destroy() });
  }
  updateHud() {
    this.hud.setText('Score ' + this.score + '   Shards ' + this.shards + '/' + this.L.shards +
      '   Warmth ' + '♥'.repeat(Math.max(0, this.hp)) + '♡'.repeat(Math.max(0, 5 - this.hp)));
  }

  /* ----- main loop ----- */
  update(time) {
    if (this.done) return;
    const p = this.player, onGround = p.body.blocked.down || p.body.touching.down;
    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) { go(this, 'Map'); return; }

    const left = this.cur.left.isDown || this.keys.A.isDown || TouchInput.left;
    const right = this.cur.right.isDown || this.keys.D.isDown || TouchInput.right;
    let vx = 0; if (left && !right) vx = -220; else if (right && !left) vx = 220;
    if (time > this.invuln - 1000 || onGround) p.setVelocityX(vx);   // brief knockback before control returns
    if (vx) p.setFlipX(vx < 0);
    const jump = Phaser.Input.Keyboard.JustDown(this.cur.up) || Phaser.Input.Keyboard.JustDown(this.keys.W) ||
                 Phaser.Input.Keyboard.JustDown(this.keys.SPACE) || TouchInput.consumeJump();
    if (jump && onGround) { p.setVelocityY(-480); AudioFX.sfx('jump'); }

    // moving platforms bounce between their limits
    this.movers.children.iterate(m => {
      if (!m) return;
      if (m.def.axis === 'x') { if (m.x >= m.maxC) m.dir = -1; else if (m.x <= m.minC) m.dir = 1; m.setVelocityX(m.dir * m.def.speed); }
      else { if (m.y >= m.maxC) m.dir = -1; else if (m.y <= m.minC) m.dir = 1; m.setVelocityY(m.dir * m.def.speed); }
    });

    // cloud patrols; calm clouds go sleepy and harmless
    let nearest = 9999;
    this.enemies.children.iterate(c => {
      if (!c) return;
      if (c.x <= c.x1) c.dir = 1; else if (c.x >= c.x2) c.dir = -1;
      const calm = time < c.calmUntil;
      c.setVelocityX(c.dir * c.sp * (calm ? 0.2 : 1)); c.setFlipX(c.dir < 0);
      if (calm && !c.isCalm) { c.isCalm = true; c.setTint(0x8fb8ff).setAlpha(0.65); }
      else if (!calm && c.isCalm) { c.isCalm = false; c.clearTint().setAlpha(1); }
      if (!calm) nearest = Math.min(nearest, Phaser.Math.Distance.Between(p.x, p.y, c.x, c.y));
    });

    // fell into a gap: lose warmth, return to last safe ground
    if (p.y > H + 70) {
      this.hp--; this.updateHud(); AudioFX.sfx('hurt');
      if (this.hp <= 0) { this.die(); return; }
      p.setPosition(this.safe.x, this.safe.y); p.setVelocity(0, 0); this.invuln = time + 1300;
    }

    // adaptive sound: music gets faster and heavier near clouds and when warmth is low
    const prox = Phaser.Math.Clamp(1 - nearest / 320, 0, 1);
    const low = Phaser.Math.Clamp((3 - this.hp) / 3, 0, 1);
    AudioFX.setIntensity(Math.max(prox * 0.85, low) + (time < this.lastPulse + 1200 ? 0.15 : 0));

    if (this.snowEmitter) {
      const cam = this.cameras.main;
      this.snowEmitter.setPosition({ min: cam.scrollX - 40, max: cam.scrollX + W + 40 }, cam.scrollY - 10);
    }

    // adaptive graphics: pulsing red edges when warmth is 2 or less
    const pulse = 0.65 + 0.35 * Math.sin(time / 180);
    const target = this.hp <= 1 ? 0.8 * pulse : this.hp <= 2 ? 0.45 * pulse : 0;
    this.vig.alpha += (target - this.vig.alpha) * 0.1;
  }
}
