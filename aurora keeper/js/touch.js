// On-screen buttons for touch devices (the DOM buttons live in index.html)
const TouchInput = {
  left: false, right: false, jumpQueued: false,
  init() {
    const bind = (id, down, up) => {
      const el = document.getElementById(id);
      const on = e => { e.preventDefault(); down(); el.classList.add('down'); };
      const off = e => { e.preventDefault(); up(); el.classList.remove('down'); };
      el.addEventListener('pointerdown', on);
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => el.addEventListener(n, off));
      el.addEventListener('contextmenu', e => e.preventDefault());
    };
    bind('tLeft', () => this.left = true, () => this.left = false);
    bind('tRight', () => this.right = true, () => this.right = false);
    bind('tJump', () => this.jumpQueued = true, () => {});
  },
  wanted() {
    const mode = Store.settings().touch;
    if (mode === 'on') return true;
    if (mode === 'off') return false;
    return ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  },
  show(on) {
    document.getElementById('touch').classList.toggle('hidden', !(on && this.wanted()));
    if (!on) { this.left = false; this.right = false; this.jumpQueued = false; }
  },
  consumeJump() { const j = this.jumpQueued; this.jumpQueued = false; return j; }
};
