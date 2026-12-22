const config = {
  type: Phaser.AUTO,
  width: W,
  height: H,
  parent: 'game',
  backgroundColor: '#050816',
  physics: { default: 'arcade', arcade: { gravity: { y: 800 }, debug: false } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, MenuScene, StoryScene, MapScene, GameScene, HelpScene, SettingsScene, ScoresScene, EndingScene]
};

TouchInput.init();
const game = new Phaser.Game(config);

// Browsers only allow audio after a user gesture
['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, () => {
  AudioFX.init(); AudioFX.startMusic(AudioFX.theme);
}, { passive: true }));
