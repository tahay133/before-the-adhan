/* Before the Adhan — ambient sound and effects, all synthesised with the Web Audio API.
   No music. The only recorded audio is the optional adhan at assets/adhan.mp3 (see README). */
'use strict';
(function () {
  const B = window.BTA;
  const ADHAN_SRC = 'assets/adhan.mp3'; // <-- ADHAN HOOK: drop a properly licensed recording here.
  const ADHAN_VOL = 0.75;

  const A = {
    ctx: null,
    muted: false,
    levels: { rain: 0, wind: 0, birds: 0, crickets: 0, frogs: 0 },
    gustAmt: 0,
    gustT: 0,
    gustDur: 0,
    gustPeak: 0,
    timers: { bird: 1.5, cricket: 0.6, frog: 1.2, drop: 0.3, param: 0 },
    t: 0,
    adhan: null,
    adhanState: 'unknown', // unknown | missing | playing | stopped

    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try { this.build(new AC()); } catch (e) { this.ctx = null; return; }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    },

    build(ctx) {
      this.ctx = ctx;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.25;
      comp.connect(ctx.destination);
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(comp);
      this.ambBus = ctx.createGain(); this.ambBus.gain.value = 1; this.ambBus.connect(this.master);
      this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = 1; this.sfxBus.connect(this.master);

      // noise buffers
      const len = ctx.sampleRate * 2;
      this.white = ctx.createBuffer(1, len, ctx.sampleRate);
      const w = this.white.getChannelData(0);
      for (let i = 0; i < len; i++) w[i] = Math.random() * 2 - 1;
      this.brown = ctx.createBuffer(1, len, ctx.sampleRate);
      const b = this.brown.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; b[i] = last * 3.5; }

      // rain bed
      const rs = ctx.createBufferSource(); rs.buffer = this.white; rs.loop = true;
      const rhp = ctx.createBiquadFilter(); rhp.type = 'highpass'; rhp.frequency.value = 900;
      const rlp = ctx.createBiquadFilter(); rlp.type = 'lowpass'; rlp.frequency.value = 6500;
      const rhi = ctx.createGain(); rhi.gain.value = 0.10;
      rs.connect(rhp); rhp.connect(rlp); rlp.connect(rhi);
      const rs2 = ctx.createBufferSource(); rs2.buffer = this.brown; rs2.loop = true;
      const rlo = ctx.createBiquadFilter(); rlo.type = 'lowpass'; rlo.frequency.value = 700;
      const rlg = ctx.createGain(); rlg.gain.value = 0.5;
      rs2.connect(rlo); rlo.connect(rlg);
      this.rainGain = ctx.createGain(); this.rainGain.gain.value = 0;
      rhi.connect(this.rainGain); rlg.connect(this.rainGain); this.rainGain.connect(this.ambBus);
      rs.start(); rs2.start();

      // wind bed
      const ws = ctx.createBufferSource(); ws.buffer = this.brown; ws.loop = true; ws.playbackRate.value = 0.8;
      this.windBP = ctx.createBiquadFilter(); this.windBP.type = 'bandpass'; this.windBP.frequency.value = 420; this.windBP.Q.value = 0.8;
      this.windGain = ctx.createGain(); this.windGain.gain.value = 0;
      ws.connect(this.windBP); this.windBP.connect(this.windGain); this.windGain.connect(this.ambBus);
      ws.start();
    },

    setMuted(m) {
      this.muted = !!m;
      if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.05);
      if (this.adhan && this.adhanState !== 'fading') this.adhan.volume = this.muted ? 0 : ADHAN_VOL;
    },
    toggleMute() { this.setMuted(!this.muted); return this.muted; },

    // Target ambience levels 0..1: {rain, wind, birds, crickets, frogs}
    setAmbience(o) {
      for (const k in this.levels) this.levels[k] = o && o[k] ? o[k] : 0;
    },
    gust(strength, dur) {
      this.gustPeak = strength; this.gustDur = dur; this.gustT = 0;
    },

    update(dt) {
      this.t += dt;
      if (this.gustDur > 0) {
        this.gustT += dt;
        const k = this.gustT / this.gustDur;
        this.gustAmt = k >= 1 ? 0 : this.gustPeak * Math.sin(Math.PI * k);
        if (k >= 1) this.gustDur = 0;
      }
      if (!this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const L = this.levels;
      this.timers.param -= dt;
      if (this.timers.param <= 0) {
        this.timers.param = 0.1;
        this.rainGain.gain.setTargetAtTime(L.rain * 0.55, now, 0.6);
        const slow = 0.65 + 0.35 * Math.sin(this.t * 0.37) * Math.sin(this.t * 0.11 + 1);
        const wv = L.wind * slow * 0.30 + this.gustAmt * 0.45;
        this.windGain.gain.setTargetAtTime(wv, now, 0.25);
        this.windBP.frequency.setTargetAtTime(320 + 180 * slow + 700 * this.gustAmt, now, 0.3);
      }
      const T = this.timers;
      if (L.birds > 0 && (T.bird -= dt) <= 0) { T.bird = B.rand(1.2, 4.5) / Math.max(0.3, L.birds); this.chirp(0.035 * L.birds); }
      if (L.crickets > 0 && (T.cricket -= dt) <= 0) { T.cricket = B.rand(0.5, 1.4); this.cricket(0.012 * L.crickets); }
      if (L.frogs > 0 && (T.frog -= dt) <= 0) { T.frog = B.rand(1.5, 4); this.frog(0.035 * L.frogs); }
      if (L.rain > 0 && (T.drop -= dt) <= 0) { T.drop = B.rand(0.05, 0.4); this.tone({ f0: B.rand(1800, 3200), f1: B.rand(900, 1400), dur: 0.035, vol: 0.012 * L.rain, bus: 'amb' }); }
    },

    // ---------- primitives ----------
    pan() {
      if (!this.ctx.createStereoPanner) return null;
      const p = this.ctx.createStereoPanner(); p.pan.value = B.rand(-0.7, 0.7); return p;
    },
    out(bus) { return bus === 'amb' ? this.ambBus : this.sfxBus; },
    noise(o) {
      if (!this.ctx) return;
      const ctx = this.ctx, t = ctx.currentTime + (o.delay || 0);
      const src = ctx.createBufferSource(); src.buffer = o.brown ? this.brown : this.white;
      src.playbackRate.value = o.rate || 1;
      const f = ctx.createBiquadFilter(); f.type = o.type || 'lowpass'; f.Q.value = o.q || 0.7;
      f.frequency.setValueAtTime(o.f0 || 1000, t);
      if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(o.vol, t + (o.attack || 0.005));
      g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
      src.connect(f); f.connect(g); g.connect(this.out(o.bus));
      src.start(t, Math.random() * 1.5); src.stop(t + o.dur + 0.05);
    },
    tone(o) {
      if (!this.ctx) return;
      const ctx = this.ctx, t = ctx.currentTime + (o.delay || 0);
      const osc = ctx.createOscillator(); osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(o.f0, t);
      if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(o.vol, t + (o.attack || 0.005));
      g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
      osc.connect(g);
      let node = g;
      if (o.pan) { const p = this.pan(); if (p) { g.connect(p); node = p; } }
      node.connect(this.out(o.bus));
      osc.start(t); osc.stop(t + o.dur + 0.05);
    },
    bell(freq, vol, delay) {
      if (!this.ctx) return;
      const parts = [[1, 1, 1.8], [2.76, 0.3, 0.9], [5.4, 0.1, 0.4], [2, 0.18, 1.2]];
      for (const [m, gv, d] of parts) this.tone({ f0: freq * m, dur: d, vol: vol * gv, attack: 0.004, delay: delay || 0 });
    },

    // ---------- ambience voices ----------
    chirp(vol) {
      const ctx = this.ctx, t0 = ctx.currentTime;
      const n = B.randi(2, 4), base = B.rand(2600, 4300);
      const p = this.pan();
      const dest = p || this.ambBus;
      if (p) p.connect(this.ambBus);
      let st = t0;
      for (let i = 0; i < n; i++) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        const f0 = base * B.rand(0.92, 1.08);
        o.frequency.setValueAtTime(f0, st);
        o.frequency.exponentialRampToValueAtTime(f0 * B.rand(1.15, 1.5), st + 0.06);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.exponentialRampToValueAtTime(vol, st + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 0.075);
        o.connect(g); g.connect(dest);
        o.start(st); o.stop(st + 0.09);
        st += B.rand(0.08, 0.13);
      }
    },
    cricket(vol) {
      const ctx = this.ctx, t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = B.rand(4200, 4700);
      g.gain.setValueAtTime(0, t);
      const n = B.randi(2, 4);
      for (let k = 0; k < n; k++) {
        const st = t + k * 0.05;
        g.gain.setValueAtTime(0, st);
        g.gain.linearRampToValueAtTime(vol, st + 0.008);
        g.gain.linearRampToValueAtTime(0, st + 0.032);
      }
      const p = this.pan();
      o.connect(g);
      if (p) { g.connect(p); p.connect(this.ambBus); } else g.connect(this.ambBus);
      o.start(t); o.stop(t + n * 0.05 + 0.05);
    },
    frog(vol) {
      const ctx = this.ctx, t = ctx.currentTime;
      const o = ctx.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(B.rand(150, 230), t);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; f.Q.value = 4;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t);
      const n = B.randi(1, 3);
      for (let k = 0; k < n; k++) {
        const st = t + k * 0.16;
        g.gain.setValueAtTime(0, st);
        g.gain.linearRampToValueAtTime(vol, st + 0.02);
        g.gain.linearRampToValueAtTime(0, st + 0.11);
      }
      const p = this.pan();
      o.connect(f); f.connect(g);
      if (p) { g.connect(p); p.connect(this.ambBus); } else g.connect(this.ambBus);
      o.start(t); o.stop(t + n * 0.16 + 0.1);
    },

    // ---------- effects ----------
    sfx(name, arg) {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const R = B.rand;
      switch (name) {
        case 'step':
          if (arg) { // wet
            this.noise({ type: 'bandpass', f0: R(1800, 2600), f1: 800, q: 1.2, dur: 0.09, vol: 0.07, rate: R(0.8, 1.2) });
          } else {
            this.noise({ type: 'lowpass', f0: R(600, 900), dur: 0.05, vol: 0.10, rate: R(0.8, 1.2) });
          }
          break;
        case 'pickup': this.tone({ f0: 520, f1: 780, dur: 0.09, vol: 0.05 }); break;
        case 'place': this.tone({ f0: 700, f1: 470, dur: 0.1, vol: 0.05 }); break;
        case 'deny': this.tone({ f0: 300, f1: 260, dur: 0.12, vol: 0.035 }); break;
        case 'rug':
          this.noise({ type: 'lowpass', f0: 300, f1: 2400, dur: 0.6, attack: 0.2, vol: 0.09 });
          this.tone({ f0: 120, f1: 70, dur: 0.15, vol: 0.07, delay: 0.55 });
          break;
        case 'straighten': this.noise({ type: 'bandpass', f0: 1600, f1: 600, q: 1, dur: 0.2, vol: 0.08 }); break;
        case 'lamp':
          this.noise({ type: 'bandpass', f0: 300, f1: 1500, q: 0.9, dur: 0.4, attack: 0.08, vol: 0.10 });
          this.bell(1568, 0.018, 0.08);
          break;
        case 'pour':
          this.noise({ type: 'bandpass', f0: 700, f1: 1500, q: 2, dur: 0.9, attack: 0.1, vol: 0.09 });
          for (let i = 0; i < 4; i++) this.tone({ f0: R(1200, 2200), f1: R(700, 1000), dur: 0.05, vol: 0.02, delay: R(0.1, 0.9) });
          break;
        case 'fill': this.noise({ type: 'bandpass', f0: 1400, f1: 600, q: 1.5, dur: 0.7, attack: 0.05, vol: 0.08 }); break;
        case 'tap':
          this.tone({ f0: 1400, f1: 1750, dur: 0.08, vol: 0.025 });
          this.noise({ type: 'bandpass', f0: 1100, q: 1.4, dur: 1.4, attack: 0.15, vol: 0.07, delay: 0.08 });
          break;
        case 'shoes':
          this.tone({ f0: 170, f1: 90, dur: 0.08, vol: 0.12 });
          this.tone({ f0: 150, f1: 85, dur: 0.08, vol: 0.10, delay: 0.11 });
          break;
        case 'leaf': this.noise({ type: 'highpass', f0: 2500, dur: 0.18, vol: 0.05, attack: 0.03 }); break;
        case 'row': this.bell(880, 0.06); this.bell(1318.5, 0.03, 0.09); break;
        case 'task': this.bell(587.3, 0.07); this.bell(880, 0.07, 0.13); break;
        case 'alldone': [587.3, 740, 880, 1174.7].forEach((f, i) => this.bell(f, 0.07, i * 0.2)); break;
        case 'door': this.noise({ type: 'lowpass', f0: 500, f1: 200, dur: 0.4, vol: 0.08, brown: true }); break;
        case 'climb': for (let i = 0; i < 6; i++) this.noise({ type: 'lowpass', f0: 700, dur: 0.05, vol: 0.07, delay: i * 0.16 }); break;
        case 'uimove': this.tone({ f0: 660, dur: 0.04, vol: 0.025 }); break;
        case 'uiselect': this.bell(987.8, 0.05); break;
        case 'slip': this.noise({ type: 'bandpass', f0: 2600, f1: 1200, q: 1.2, dur: 0.25, vol: 0.05 }); break;
        default: break;
      }
    },

    // ---------- optional adhan recording ----------
    // Create the audio element early so a long recording has time to buffer.
    preloadAdhan() {
      if (this.adhan || this.adhanState === 'missing') return;
      try {
        const el = new Audio();
        el.preload = 'auto';
        el.addEventListener('error', () => { this.adhanState = 'missing'; this.duck(false); });
        el.addEventListener('ended', () => { this.adhanState = 'stopped'; this.duck(false); });
        el.src = ADHAN_SRC;
        this.adhan = el;
      } catch (e) { this.adhanState = 'missing'; }
    },
    adhanPlaying() { return this.adhanState === 'playing'; },
    playAdhan() {
      if (this.adhanState === 'missing') return false;
      try {
        this.preloadAdhan();
        if (!this.adhan) return false;
        const el = this.adhan;
        if (this.adhanFade) { clearInterval(this.adhanFade); this.adhanFade = null; }
        el.volume = this.muted ? 0 : ADHAN_VOL;
        try { el.currentTime = 0; } catch (e) { /* not loaded yet */ }
        const p = el.play();
        this.adhanState = 'playing';
        this.duck(true);
        if (p && p.catch) p.catch(() => { this.adhanState = 'missing'; this.duck(false); });
        return true;
      } catch (e) {
        this.adhanState = 'missing';
        return false;
      }
    },
    // Fade the recording out gently (it is never cut off abruptly).
    stopAdhan(seconds) {
      const el = this.adhan;
      if (!el || this.adhanState !== 'playing') return;
      this.adhanState = 'fading';
      this.duck(false);
      const steps = Math.max(1, Math.round(((seconds || 3) * 1000) / 60));
      const dv = el.volume / steps;
      let v = el.volume;
      this.adhanFade = setInterval(() => {
        v -= dv;
        if (v <= 0.001) {
          clearInterval(this.adhanFade); this.adhanFade = null;
          try { el.pause(); } catch (e) { /* ignore */ }
          el.volume = this.muted ? 0 : ADHAN_VOL;
          this.adhanState = 'stopped';
        } else el.volume = Math.max(0, v);
      }, 60);
    },
    duck(on) {
      if (this.ctx) this.ambBus.gain.setTargetAtTime(on ? 0.35 : 1, this.ctx.currentTime, 0.4);
    },
  };
  B.Audio = A;
})();
