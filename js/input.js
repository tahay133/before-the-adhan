/* Before the Adhan — keyboard, pointer and on-screen touch controls. */
'use strict';
(function () {
  const B = window.BTA;
  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    KeyE: 'act', Space: 'act', Enter: 'act', NumpadEnter: 'act',
    Escape: 'pause', KeyP: 'pause', KeyM: 'mute',
  };
  const DIRS = ['up', 'down', 'left', 'right'];

  const I = {
    down: {},
    pressed: {},
    touch: { up: false, down: false, left: false, right: false, act: false },
    clicks: [],
    usingTouch: false,
    focused: true, // false while keyboard input goes somewhere else (another window, the itch.io page)

    init(canvas) {
      this.canvas = canvas;
      try { this.focused = document.hasFocus(); } catch (e) { this.focused = true; }
      // The pointer handlers below call preventDefault(), which also stops the browser from moving
      // keyboard focus into the game. Inside an iframe (itch.io) that left the keys going to the
      // host page after any mouse click, so take focus explicitly on every press inside the game.
      const focusGame = () => {
        try { window.focus(); canvas.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
        this.focused = true;
      };
      window.addEventListener('pointerdown', focusGame, true);
      window.addEventListener('focus', () => { this.focused = true; });
      document.addEventListener('visibilitychange', () => { if (document.hidden) { this.down = {}; this.clearTouch(); } });
      window.addEventListener('keydown', (e) => {
        this.focused = true;
        const k = KEYMAP[e.code] || (e.key === ' ' ? 'act' : null);
        if (B.Audio) B.Audio.unlock();
        if (!k) return;
        e.preventDefault();
        if (!e.repeat) this.pressed[k] = true;
        this.down[k] = true;
      }, { passive: false });
      window.addEventListener('keyup', (e) => {
        const k = KEYMAP[e.code] || (e.key === ' ' ? 'act' : null);
        if (k) { this.down[k] = false; e.preventDefault(); }
      });
      window.addEventListener('blur', () => { this.focused = false; this.down = {}; this.clearTouch(); });

      canvas.addEventListener('pointerdown', (e) => {
        if (B.Audio) B.Audio.unlock();
        const r = canvas.getBoundingClientRect();
        this.clicks.push({ x: ((e.clientX - r.left) / r.width) * B.W, y: ((e.clientY - r.top) / r.height) * B.H });
        if (e.pointerType === 'touch') this.enableTouch();
        e.preventDefault();
      });
      canvas.addEventListener('contextmenu', (e) => e.preventDefault());

      const dpad = document.getElementById('dpad');
      const act = document.getElementById('btnAct');
      if (dpad) {
        const update = (e) => {
          const r = dpad.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
          const d = Math.hypot(dx, dy);
          const st = { up: false, down: false, left: false, right: false };
          if (d > r.width * 0.1) {
            st.right = dx > 0.38 * d; st.left = dx < -0.38 * d;
            st.down = dy > 0.38 * d; st.up = dy < -0.38 * d;
          }
          for (const k of DIRS) {
            if (st[k] && !this.touch[k]) this.pressed[k] = true;
            this.touch[k] = st[k];
          }
          dpad.dataset.dir = (st.up ? 'u' : '') + (st.down ? 'd' : '') + (st.left ? 'l' : '') + (st.right ? 'r' : '');
        };
        dpad.addEventListener('pointerdown', (e) => {
          if (B.Audio) B.Audio.unlock();
          this.enableTouch();
          try { dpad.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          update(e); e.preventDefault();
        });
        dpad.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') update(e); });
        const end = () => { for (const k of DIRS) this.touch[k] = false; dpad.dataset.dir = ''; };
        dpad.addEventListener('pointerup', end);
        dpad.addEventListener('pointercancel', end);
        dpad.addEventListener('lostpointercapture', end);
      }
      if (act) {
        act.addEventListener('pointerdown', (e) => {
          if (B.Audio) B.Audio.unlock();
          this.enableTouch();
          this.pressed.act = true; this.touch.act = true;
          act.classList.add('on');
          e.preventDefault();
        });
        const up = () => { this.touch.act = false; act.classList.remove('on'); };
        act.addEventListener('pointerup', up);
        act.addEventListener('pointercancel', up);
        act.addEventListener('pointerleave', up);
      }
      try {
        if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) this.enableTouch();
      } catch (e) { /* ignore */ }
      window.addEventListener('touchstart', () => this.enableTouch(), { passive: true });
    },
    enableTouch() {
      if (this.usingTouch) return;
      this.usingTouch = true;
      document.body.classList.add('touch');
    },
    clearTouch() { for (const k in this.touch) this.touch[k] = false; },
    held(k) { return !!(this.down[k] || this.touch[k]); },
    hit(k) { return !!this.pressed[k]; },
    // Returns the first click inside rect r (and consumes it), or null.
    clickIn(r) {
      for (let i = 0; i < this.clicks.length; i++) {
        const c = this.clicks[i];
        if (c.x >= r.x && c.x < r.x + r.w && c.y >= r.y && c.y < r.y + r.h) { this.clicks.splice(i, 1); return c; }
      }
      return null;
    },
    anyClick() { if (this.clicks.length) { this.clicks.length = 0; return true; } return false; },
    endFrame() { this.pressed = {}; this.clicks.length = 0; },
  };
  B.Input = I;
})();
