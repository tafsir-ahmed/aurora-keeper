// Small wrapper around localStorage (safe if storage is blocked, e.g. private mode)
const Store = {
  get(key, def) {
    try { const v = localStorage.getItem('ak_' + key); return v === null ? def : JSON.parse(v); }
    catch (e) { return def; }
  },
  set(key, val) { try { localStorage.setItem('ak_' + key, JSON.stringify(val)); } catch (e) {} },
  settings() { return Object.assign({ music: 6, sfx: 7, touch: 'auto' }, this.get('settings', {})); },
  saveSettings(s) { this.set('settings', s); },
  scores() { return this.get('scores', []); },
  addScore(name, score) {
    const list = this.scores();
    list.push({ name: name, score: score, date: new Date().toISOString().slice(0, 10) });
    list.sort((a, b) => b.score - a.score);
    this.set('scores', list.slice(0, 10));
  }
};
