/* Before the Adhan — scenes: title, level select, play (intro/pause/retry/ending/card), finale. */
'use strict';
(function () {
  const B = window.BTA;
  const W = B.W, H = B.H;
  const F = () => B.Font;
  const In = () => B.Input;
  const CREAM = '#f6ead2', SHADOW = '#1a1210', DIM = '#bfae94', GOLD = '#f0c76e';
  const panel = (g, x, y, w, h, a) => {
    g.fillStyle = 'rgba(22,15,13,' + (a || 0.72) + ')';
    g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2);
    g.fillStyle = 'rgba(255,236,200,0.12)'; g.fillRect(x + 1, y, w - 2, 1);
  };
  const actPressed = () => In().hit('act');

  const Game = {
    scene: null,
    set(s) { this.scene = s; if (s.enter) s.enter(); },
    start() { this.set(new Title()); },
    update(dt) {
      if (In().hit('mute')) this.toggleMute();
      B.Audio.update(dt);
      this.scene.update(dt);
    },
    draw(g) {
      this.scene.draw(g);
      // keyboard input is going elsewhere (e.g. the player clicked outside the game on itch.io)
      if (!In().focused && !In().usingTouch) {
        const msg = 'Click the game to use the keyboard', w = F().width(msg) + 12;
        panel(g, Math.round((W - w) / 2), 145, w, 13, 0.9);
        F().draw(g, msg, W / 2, 148, '#fff1cf', { shadow: SHADOW, align: 'center' });
      }
    },
    toggleMute() {
      const m = B.Audio.toggleMute();
      B.Save.data.muted = m; B.Save.write();
    },
  };

  // ---------------------------------------------------------------- title
  class Title {
    constructor() { this.t = 0; this.stars = []; const r = B.rng(42); for (let i = 0; i < 80; i++) this.stars.push([r() * W, r() * 110, r() * 6]); }
    enter() { B.Audio.stopAdhan(); B.Audio.setAmbience({ crickets: 0.6, wind: 0.15 }); }
    update(dt) {
      this.t += dt;
      if (In().clickIn({ x: W - 16, y: 2, w: 14, h: 14 })) Game.toggleMute();
      if (this.t > 0.3 && (actPressed() || In().anyClick())) { B.Audio.sfx('uiselect'); Game.set(new Select()); }
    }
    draw(g) {
      const t = this.t;
      B.bands(g, 0, 0, W, 80, '#0e1228', '#3a3058', 3);
      B.bands(g, 0, 78, W, 74, '#3a3058', '#c9805e', 3);
      for (const [x, y, p] of this.stars) { g.fillStyle = B.rgba('#fff6dc', 0.4 + 0.4 * Math.sin(t * 2 + p)); g.fillRect(x | 0, y | 0, 1, 1); }
      // crescent moon
      B.circle(g, 262, 30, 9, '#f6eccc'); B.circle(g, 266, 27, 8, '#1b1d3a');
      // a gentle, generic mosque silhouette with warm windows
      const base = 150, s = '#1c1426', s2 = '#241a30';
      B.rect(g, 0, base, W, H - base, '#160f1d');
      B.rect(g, 92, base - 34, 136, 34, s);
      B.Art.dome(g, 160, base - 34, 30, 28, { base: s, light: s2, shade: '#170f1f' }, { col: '#c9a14a', h: 7, crescent: true }, 4);
      for (const x of [112, 208]) B.Art.dome(g, x, base - 34, 10, 9, { base: s, light: s2, shade: '#170f1f' }, { col: '#c9a14a', h: 3 });
      for (const x of [74, 246]) {
        B.rect(g, x - 4, base - 92, 9, 92, s);
        B.rect(g, x - 6, base - 70, 13, 2, s2); B.rect(g, x - 6, base - 40, 13, 2, s2);
        for (let i = 0; i < 12; i++) { const ww = Math.max(0, Math.round(4 - i / 3)); B.rect(g, x - ww, base - 92 - i, ww * 2 + 1, 1, s); }
        B.rect(g, x, base - 108, 1, 5, '#c9a14a');
      }
      for (let i = 0; i < 6; i++) {
        const x = 104 + i * 20;
        const on = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
        B.Art.arch(g, x, base - 24, 8, 16, 'pointed', B.mix('#7a4a2a', '#ffcf7a', on), 0.8);
      }
      g.globalCompositeOperation = 'lighter';
      const h = B.Sprites.halo(14, '#ffb862');
      g.globalAlpha = 0.5;
      for (let i = 0; i < 6; i++) g.drawImage(h, 104 + i * 20 - 10, base - 30);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // birds
      for (let i = 0; i < 3; i++) {
        const bx = ((t * 12 + i * 70) % (W + 40)) - 20, by = 70 + i * 9 + Math.sin(t + i) * 3;
        const f = Math.sin(t * 8 + i) > 0 ? 1 : 0;
        g.fillStyle = '#1a1428'; g.fillRect(bx | 0, by | 0, 1, 1); g.fillRect((bx - 1) | 0, (by - f) | 0, 1, 1); g.fillRect((bx + 1) | 0, (by - f) | 0, 1, 1);
      }
      F().draw(g, 'Before the Adhan', W / 2, 24, '#f7d58c', { scale: 2, shadow: '#3a1e14', align: 'center' });
      F().draw(g, 'A calm game about preparing a mosque for prayer', W / 2, 48, '#e9d9bd', { shadow: SHADOW, align: 'center' });
      if (Math.sin(t * 3) > -0.3) F().draw(g, In().usingTouch ? 'Tap to begin' : 'Press E or Space to begin', W / 2, 164, CREAM, { shadow: SHADOW, align: 'center' });
      g.drawImage(B.Audio.muted ? B.Sprites.icons.soundOff : B.Sprites.icons.soundOn, W - 13, 4);
    }
  }

  // ---------------------------------------------------------------- level select
  const thumbs = {};
  function thumb(i) {
    if (thumbs[i]) return thumbs[i];
    const def = B.LEVELS[i];
    const c = B.canvas(96, 40);
    if (!def) { B.rect(c.g, 0, 0, 96, 40, '#2a2230'); return (thumbs[i] = c); }
    const lvl = new B.World.Level(def, i);
    const k = def.sky[Math.max(0, def.sky.length - 2)];
    B.bands(c.g, 0, 0, 96, 40, k.top, k.bot, 2);
    const door = lvl.door ? lvl.door.x : lvl.pw / 2;
    const th = def.thumb;
    const sx = B.clamp(Math.round((th ? th.x : door - 12) - 48), 0, Math.max(0, lvl.pw - 96));
    c.g.drawImage(lvl.bg, sx, th ? th.y : Math.max(0, lvl.skyH - 34), 96, 40, 0, 0, 96, 40);
    c.g.fillStyle = 'rgba(30,20,40,0.15)'; c.g.fillRect(0, 0, 96, 40);
    return (thumbs[i] = c);
  }

  class Select {
    constructor(cursor) { this.t = 0; this.cursor = cursor !== undefined ? cursor : Math.min(B.Save.data.unlocked - 1, 5); this.msg = ''; this.msgT = 0; }
    enter() { B.Audio.stopAdhan(); B.Audio.setAmbience({ crickets: 0.4, wind: 0.12 }); }
    rect(i) { return { x: 10 + (i % 3) * 102, y: 28 + Math.floor(i / 3) * 70, w: 96, h: 64 }; }
    update(dt) {
      this.t += dt; this.msgT -= dt;
      const I = In();
      let c = this.cursor;
      if (I.hit('left')) c = (c + 5) % 6;
      if (I.hit('right')) c = (c + 1) % 6;
      if (I.hit('up') || I.hit('down')) c = (c + 3) % 6;
      if (c !== this.cursor) { this.cursor = c; B.Audio.sfx('uimove'); }
      if (I.hit('pause')) { Game.set(new Title()); return; }
      if (I.clickIn({ x: 4, y: H - 16, w: 60, h: 14 })) { Game.set(new Title()); return; }
      for (let i = 0; i < 6; i++) if (I.clickIn(this.rect(i))) { this.cursor = i; this.choose(); return; }
      if (I.hit('act') && this.t > 0.2) this.choose();
    }
    choose() {
      const i = this.cursor;
      if (!B.LEVELS[i]) { this.msg = 'This mosque is still being prepared.'; this.msgT = 2; B.Audio.sfx('deny'); return; }
      if (i + 1 > B.Save.data.unlocked) { this.msg = 'Complete the previous mosque to unlock this one.'; this.msgT = 2.2; B.Audio.sfx('deny'); return; }
      B.Audio.sfx('uiselect');
      Game.set(new Play(i));
    }
    draw(g) {
      B.bands(g, 0, 0, W, H, '#151a33', '#5a3d52', 3);
      F().draw(g, 'Choose a mosque', W / 2, 9, '#f7d58c', { shadow: SHADOW, align: 'center' });
      for (let i = 0; i < 6; i++) {
        const r = this.rect(i), def = B.LEVELS[i];
        const locked = !def || i + 1 > B.Save.data.unlocked;
        panel(g, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 0.6);
        g.drawImage(thumb(i), r.x, r.y);
        if (def) g.drawImage(B.Sprites.flags[def.flag], r.x + 2, r.y + 2);
        F().draw(g, def ? def.short : '...', r.x + r.w / 2, r.y + 44, locked ? DIM : CREAM, { shadow: SHADOW, align: 'center' });
        F().draw(g, def ? def.place.split(',').pop().trim() : '', r.x + r.w / 2, r.y + 54, DIM, { shadow: SHADOW, align: 'center' });
        if (locked) {
          g.fillStyle = 'rgba(12,8,16,0.55)'; g.fillRect(r.x, r.y, r.w, 40);
          g.drawImage(B.Sprites.icons.lock, r.x + r.w / 2 - 4, r.y + 15);
        } else if (B.Save.data.done[i]) {
          panel(g, r.x + r.w - 13, r.y + 1, 12, 11, 0.7);
          g.drawImage(B.Sprites.icons.check, r.x + r.w - 12, r.y + 2);
        }
        if (i === this.cursor) {
          const a = 0.6 + 0.4 * Math.sin(this.t * 5);
          g.fillStyle = B.rgba(GOLD, a);
          g.fillRect(r.x - 3, r.y - 3, r.w + 6, 1); g.fillRect(r.x - 3, r.y + r.h + 2, r.w + 6, 1);
          g.fillRect(r.x - 3, r.y - 3, 1, r.h + 6); g.fillRect(r.x + r.w + 2, r.y - 3, 1, r.h + 6);
        }
      }
      if (this.msgT > 0) F().draw(g, this.msg, W / 2, H - 13, '#ffd9a0', { shadow: SHADOW, align: 'center' });
      else F().draw(g, In().usingTouch ? 'Tap a mosque to begin' : 'Arrows: choose   E: begin   Esc: back', W / 2, H - 13, DIM, { shadow: SHADOW, align: 'center' });
      F().draw(g, '< Back', 6, H - 13, DIM, { shadow: SHADOW });
    }
  }

  // ---------------------------------------------------------------- play
  class Play {
    constructor(index, retry) {
      this.index = index; this.def = B.LEVELS[index];
      this.level = new B.World.Level(this.def, index);
      this.mode = retry ? 'play' : 'intro';
      this.t = 0; this.fade = 1; this.pauseSel = 0;
      this.retry = !!retry;
      B.Audio.preloadAdhan();
    }
    enter() { B.Audio.stopAdhan(); this.applyAmbience(); }
    applyAmbience() {
      const p = this.level.progress();
      const a = this.def.ambience ? this.def.ambience(p) : {};
      if (this.mode === 'minaret') { a.wind = Math.max(a.wind || 0, 0.35); a.rain = (a.rain || 0) * 0.5; }
      B.Audio.setAmbience(a);
    }
    update(dt) {
      const L = this.level, I = In();
      this.t += dt;
      this.fade = Math.max(0, this.fade - dt * 2);
      this.applyAmbience();
      if (this.mode !== 'minaret' && this.mode !== 'card') {
        if (I.clickIn({ x: W - 15, y: 16, w: 13, h: 12 })) Game.toggleMute();
      }
      // pause gently if keyboard focus leaves the game, so the clock doesn't run while keys can't reach it
      if (this.mode === 'play' && !I.focused && !I.usingTouch) { this.mode = 'pause'; this.pauseSel = 0; }
      switch (this.mode) {
        case 'intro':
          L.update(dt, I, true);
          if (this.t > 0.4 && (actPressed() || I.anyClick())) { this.mode = 'play'; this.t = 0; B.Audio.sfx('uiselect'); }
          break;
        case 'play':
          if (I.hit('pause') || I.clickIn({ x: W - 15, y: 2, w: 13, h: 12 })) { this.mode = 'pause'; this.pauseSel = 0; B.Audio.sfx('uimove'); break; }
          L.update(dt, I, false);
          if (L.state === 'timeout') { this.mode = 'timeout'; this.t = 0; }
          else if (L.climbing && L.climbT > 0.5) { this.mode = 'climb'; this.t = 0; B.Audio.sfx('climb'); }
          break;
        case 'pause': this.updatePause(dt); break;
        case 'timeout':
          L.update(dt, I, true);
          if ((this.t > 1.2 && (actPressed() || I.anyClick())) || this.t > 4.5) Game.set(new Play(this.index, true));
          break;
        case 'climb':
          L.update(dt, I, true);
          if (this.t > 0.9) {
            this.mode = 'minaret'; this.t = 0; this.skyStart = { top: L.sky.top, bot: L.sky.bot };
            B.Save.complete(this.index);
          }
          break;
        case 'minaret':
          if (this.t > 0.9 && !this.adhanTried) { this.adhanTried = true; B.Audio.playAdhan(); }
          if (this.t > 5 && (actPressed() || I.anyClick())) {
            // the adhan keeps going while the worshippers gather; it fades when you leave the level
            this.mode = 'gather'; this.t = 0;
            L.spawnCongregation();
            const rs = L.rugs;
            const x0 = Math.min(...rs.map((r) => r.r.x)), x1 = Math.max(...rs.map((r) => r.r.x + r.r.w));
            const y0 = Math.min(...rs.map((r) => r.r.y));
            L.camTarget = { x: B.clamp((x0 + x1) / 2 - W / 2, 0, Math.max(0, L.pw - W)), y: B.clamp(y0 - 70, 0, Math.max(0, L.ph - H)) };
            L.cam.x = L.camTarget.x; L.cam.y = L.camTarget.y;
            L.player.hidden = true;
            this.fade = 1;
          }
          break;
        case 'gather':
          L.update(dt, I, true);
          if (!this.seated && L.npcs.every((n) => n.phase === 3)) this.seated = this.t;
          if ((this.t > 1.5 && (actPressed() || I.anyClick())) || (this.seated && this.t > this.seated + 2.5) || this.t > 14) { this.mode = 'card'; this.t = 0; B.Audio.sfx('uiselect'); }
          break;
        case 'card':
          L.update(dt, I, true);
          if (this.t > 0.6 && (actPressed() || I.anyClick())) {
            if (this.index >= 5) Game.set(new Finale());
            else Game.set(new Select(this.index + 1));
          }
          break;
        default: break;
      }
    }
    pauseItems() { return ['Resume', 'Restart this mosque', 'Choose another mosque', 'Sound: ' + (B.Audio.muted ? 'off' : 'on')]; }
    updatePause() {
      const I = In(), items = this.pauseItems();
      if (I.hit('up')) { this.pauseSel = (this.pauseSel + items.length - 1) % items.length; B.Audio.sfx('uimove'); }
      if (I.hit('down')) { this.pauseSel = (this.pauseSel + 1) % items.length; B.Audio.sfx('uimove'); }
      if (I.hit('pause') || I.clickIn({ x: W - 15, y: 2, w: 13, h: 12 })) { this.mode = 'play'; return; }
      let chosen = -1;
      for (let i = 0; i < items.length; i++) if (I.clickIn({ x: 90, y: 66 + i * 14, w: 140, h: 13 })) chosen = i;
      if (I.hit('act')) chosen = this.pauseSel;
      if (chosen === 0) this.mode = 'play';
      else if (chosen === 1) Game.set(new Play(this.index, true));
      else if (chosen === 2) Game.set(new Select(this.index));
      else if (chosen === 3) { Game.toggleMute(); this.pauseSel = 3; }
    }

    draw(g) {
      const L = this.level;
      if (this.mode === 'minaret') { this.drawMinaret(g); this.drawFade(g); return; }
      L.draw(g);
      if (this.mode === 'play' || this.mode === 'pause' || this.mode === 'intro' || this.mode === 'timeout' || this.mode === 'climb') L.drawHUD(g, { noPrompt: this.mode !== 'play' });
      if (this.mode === 'intro') this.drawIntro(g);
      if (this.mode === 'pause') this.drawPause(g);
      if (this.mode === 'timeout') this.drawTimeout(g);
      if (this.mode === 'climb') { g.fillStyle = 'rgba(8,6,12,' + B.clamp(this.t / 0.9, 0, 1) + ')'; g.fillRect(0, 0, W, H); }
      if (this.mode === 'gather') {
        const a = B.clamp(this.t - 0.8, 0, 1);
        panel(g, 30, H - 30, W - 60, 22, 0.6 * a);
        F().draw(g, this.def.name + ' is ready for prayer.', W / 2, H - 23, CREAM, { shadow: SHADOW, align: 'center', alpha: a });
      }
      if (this.mode === 'card') this.drawCard(g);
      if (this.retry && this.mode === 'play' && this.t < 2.2) {
        const a = B.clamp(Math.min(this.t * 3, (2.2 - this.t) * 2), 0, 1);
        F().draw(g, "Let's try again.", W / 2, 60, '#fff1cf', { outline: SHADOW, align: 'center', alpha: a });
      }
      this.drawFade(g);
    }
    drawFade(g) { if (this.fade > 0) { g.fillStyle = 'rgba(8,6,12,' + this.fade + ')'; g.fillRect(0, 0, W, H); } }

    drawIntro(g) {
      const def = this.def;
      g.fillStyle = 'rgba(10,8,14,0.45)'; g.fillRect(0, 0, W, H);
      const x = 30, y = 34, w = W - 60, h = 118;
      panel(g, x, y, w, h, 0.85);
      g.drawImage(B.Sprites.flags[def.flag], x + 8, y + 8);
      F().draw(g, def.name, x + 32, y + 8, '#f7d58c', { shadow: SHADOW });
      F().draw(g, def.place, x + 32, y + 19, DIM, { shadow: SHADOW });
      F().draw(g, def.prayer + ' · ' + def.prayerNote, x + 8, y + 34, CREAM, { shadow: SHADOW });
      let yy = y + 48;
      for (const line of F().wrap(def.intro, w - 16)) { F().draw(g, line, x + 8, yy, '#e9dcc3', { shadow: SHADOW }); yy += 10; }
      yy += 3;
      for (const line of F().wrap('Lay the rugs, light the lamps, ready the wudu water and tidy the shoes. Then climb the minaret before the adhan.', w - 16)) { F().draw(g, line, x + 8, yy, DIM, { shadow: SHADOW }); yy += 10; }
      if (this.index === 0) F().draw(g, In().usingTouch ? 'Move with the pad, act with E' : 'Move: WASD / arrows   Act: E / Space   Pause: Esc', x + 8, yy + 2, '#cfe0b0', { shadow: SHADOW });
      if (Math.sin(this.t * 4) > -0.4) F().draw(g, In().usingTouch ? 'Tap to begin' : 'Press E to begin', W / 2, y + h - 12, CREAM, { shadow: SHADOW, align: 'center' });
    }
    drawPause(g) {
      g.fillStyle = 'rgba(10,8,14,0.5)'; g.fillRect(0, 0, W, H);
      panel(g, 80, 40, 160, 100, 0.88);
      F().draw(g, 'Paused', W / 2, 48, '#f7d58c', { shadow: SHADOW, align: 'center' });
      const items = this.pauseItems();
      items.forEach((it, i) => {
        const sel = i === this.pauseSel;
        if (sel) { g.fillStyle = 'rgba(240,199,110,0.18)'; g.fillRect(90, 66 + i * 14, 140, 12); }
        F().draw(g, (sel ? '> ' : '  ') + it, 98, 68 + i * 14, sel ? '#fff1cf' : DIM, { shadow: SHADOW });
      });
    }
    drawTimeout(g) {
      const a = B.clamp(this.t / 1.2, 0, 1);
      g.fillStyle = 'rgba(14,10,24,' + 0.55 * a + ')'; g.fillRect(0, 0, W, H);
      F().draw(g, 'The time for prayer has come.', W / 2, 74, '#e9dcc3', { shadow: SHADOW, align: 'center', alpha: a });
      F().draw(g, "Let's try again.", W / 2, 90, '#fff1cf', { shadow: SHADOW, align: 'center', alpha: B.clamp(this.t - 0.8, 0, 1) });
    }
    drawCard(g) {
      const def = this.def;
      const a = B.clamp(this.t * 3, 0, 1);
      g.globalAlpha = a;
      g.fillStyle = 'rgba(10,8,14,0.55)'; g.fillRect(0, 0, W, H);
      const x = 24, y = 22, w = W - 48, h = 136;
      panel(g, x, y, w, h, 0.9);
      g.drawImage(B.Sprites.flags[def.flag], x + 8, y + 8);
      F().draw(g, def.name, x + 32, y + 8, '#f7d58c', { shadow: SHADOW });
      F().draw(g, def.place, x + 32, y + 19, DIM, { shadow: SHADOW });
      B.rect(g, x + 8, y + 33, w - 16, 1, 'rgba(240,199,110,0.35)');
      let yy = y + 40;
      for (const line of F().wrap(def.history, w - 16)) { F().draw(g, line, x + 8, yy, '#efe2c8', { shadow: SHADOW }); yy += 11; }
      F().draw(g, this.index >= 5 ? 'Journey complete' : 'Mosque prepared', x + 8, y + h - 14, '#cfe0b0', { shadow: SHADOW });
      if (Math.sin(this.t * 4) > -0.4) F().draw(g, In().usingTouch ? 'Tap to continue' : 'E to continue', x + w - 8, y + h - 14, CREAM, { shadow: SHADOW, align: 'right' });
      g.globalAlpha = 1;
    }

    // the end-of-level moment on the minaret
    drawMinaret(g) {
      const def = this.def, M = def.minaretScene, t = this.t, L = this.level;
      const k = B.smooth(Math.min(1, t / 6));
      const st = this.skyStart || { top: M.top, bot: M.bot };
      const top = B.mix(st.top, M.top, k), bot = B.mix(st.bot, M.bot, k);
      B.bands(g, 0, 0, W, H, top, bot, 3);
      // stars or dawn glow
      const r = B.rng(9);
      const starA = M.day ? 0 : M.dawn ? 1 - k : k;
      for (let i = 0; i < 70; i++) {
        const x = r() * W, y = r() * 110, p = r() * 6;
        g.fillStyle = B.rgba('#fff6dc', starA * (0.35 + 0.35 * Math.sin(t * 2 + p)));
        g.fillRect(x | 0, y | 0, 1, 1);
      }
      if (M.moon) { B.circle(g, 292, 22, 6, B.rgba('#f4ecd0', 0.4 + 0.6 * k)); B.circle(g, 295, 20, 6, top); }
      if (M.sun) { const sy = Math.round(B.lerp(112, 150, k)); B.circle(g, 70, sy, 9, '#ffbf6a'); B.circle(g, 70, sy, 7, '#ffd890'); }
      if (M.dawn) { g.fillStyle = B.rgba('#ffd6a0', 0.35 * k); g.fillRect(0, 120, W, 60); }
      // distant view of this mosque, as a soft silhouette
      const cropW = W, srcX = B.clamp(Math.round((L.door ? L.door.x : L.pw / 2) - W * 0.62), 0, Math.max(0, L.pw - W));
      const view = this._view || (this._view = (() => {
        const c = B.canvas(W, L.skyH + 34);
        c.g.drawImage(L.bg, srcX, 0, cropW, L.skyH + 34, 0, 0, cropW, L.skyH + 34);
        c.g.globalCompositeOperation = 'source-atop';
        c.g.fillStyle = 'rgba(20,16,36,0.55)'; c.g.fillRect(0, 0, c.width, c.height);
        return c;
      })());
      g.drawImage(view, 0, H - view.height + 6);
      B.rect(g, 0, H - 8, W, 8, '#140e18');
      // rain keeps falling softly
      if (M.rain) { g.fillStyle = 'rgba(200,214,232,0.35)'; for (let i = 0; i < 50; i++) { const x = (i * 53 + t * 40) % W, y = (i * 37 + t * 220) % H; g.fillRect(x | 0, y | 0, 1, 3); } }
      // close-up of the minaret balcony
      const mx = 222, by = 122;
      const body = M.body, shade = M.shade, trim = M.trim;
      B.rect(g, mx - 16, by + 6, 32, H - by - 6, body); B.rect(g, mx + 6, by + 6, 10, H - by - 6, shade);
      for (let y = by + 18; y < H; y += 14) B.rect(g, mx - 16, y, 32, 1, trim);
      B.rect(g, mx - 15, by - 46, 30, 46, body); B.rect(g, mx + 6, by - 46, 9, 46, shade);
      B.Art.arch(g, mx - 6, by - 24, 12, 24, M.arch || 'pointed', '#1a1018', 0.8);
      this.drawCap(g, mx, by - 46, M);
      // the caretaker calling the adhan
      const blink = (t % 3.3) > 3.15;
      g.drawImage(B.Sprites.caretakerFrame('down', 'adhan', 0, blink), mx - 12, by - 30);
      // balcony and railing in front of him
      B.rect(g, mx - 30, by, 60, 4, trim); B.rect(g, mx - 30, by + 4, 60, 1, B.shade(trim, 0.7));
      for (let i = 0; i < 7; i++) B.rect(g, mx - 27 + i * 8, by + 5, 5, 2 + (i % 2), shade);
      B.rect(g, mx - 30, by - 10, 60, 2, trim);
      for (let x = mx - 29; x < mx + 30; x += 4) B.rect(g, x, by - 8, 1, 8, B.shade(trim, 0.8));
      // a warm lamp on the balcony
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.55 + 0.1 * Math.sin(t * 7);
      g.drawImage(B.Sprites.halo(16, '#ffb862'), mx + 25 - 16, by - 16 - 16);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      B.Art.lantern(g, mx + 25, by - 22, def.pal, true, Math.sin(t * 9) * 0.5 + 0.5);
      // birds circling
      for (let i = 0; i < 4; i++) {
        const a = t * 0.4 + i * 1.7, bx = 120 + Math.cos(a) * 70, byy = 70 + Math.sin(a * 1.3) * 18;
        const f = Math.sin(t * 9 + i) > 0 ? 1 : 0;
        g.fillStyle = '#20182a'; g.fillRect(bx | 0, byy | 0, 1, 1); g.fillRect((bx - 1) | 0, (byy - f) | 0, 1, 1); g.fillRect((bx + 1) | 0, (byy - f) | 0, 1, 1);
      }
      // the words of the call
      const a1 = B.clamp((t - 1.6) / 1.4, 0, 1), a2 = B.clamp((t - 2.8) / 1.2, 0, 1);
      F().draw(g, "Hayya 'ala as-salah", W / 2 - 40, 18, '#fbe3a4', { scale: 2, shadow: '#2a1a24', align: 'center', alpha: a1 });
      F().draw(g, 'Come to prayer', W / 2 - 40, 42, '#efe2c8', { shadow: '#2a1a24', align: 'center', alpha: a2 });
      if (M.fajrLine) {
        const a3 = B.clamp((t - 4.2) / 1.2, 0, 1);
        F().draw(g, 'As-salatu khayrun min an-nawm', W / 2 - 40, 58, '#fbe3a4', { shadow: '#2a1a24', align: 'center', alpha: a3 });
        F().draw(g, 'Prayer is better than sleep', W / 2 - 40, 69, '#efe2c8', { shadow: '#2a1a24', align: 'center', alpha: a3 });
      }
      if (t > 5 && Math.sin(t * 4) > -0.4) F().draw(g, In().usingTouch ? 'Tap to continue' : 'E to continue', 8, H - 18, CREAM, { shadow: SHADOW });
      // fade from black
      if (t < 1) { g.fillStyle = 'rgba(8,6,12,' + (1 - t) + ')'; g.fillRect(0, 0, W, H); }
    }
    drawCap(g, mx, y, M) {
      const cap = M.cap || M.trim, trim = M.trim;
      B.rect(g, mx - 17, y - 3, 34, 3, trim);
      if (M.style === 'pencil' || M.style === 'modern') {
        for (let i = 0; i < 38; i++) { const ww = Math.max(0, Math.round(14 - i / 2.75)); B.rect(g, mx - ww, y - 3 - i, ww * 2 + 1, 1, cap); B.rect(g, mx + Math.round(ww * 0.3), y - 3 - i, Math.max(0, ww - Math.round(ww * 0.3)), 1, B.shade(cap, 0.8)); }
        B.rect(g, mx, y - 48, 1, 7, '#e0bf6a'); B.px(g, mx - 1, y - 49, '#e0bf6a'); B.px(g, mx + 1, y - 49, '#e0bf6a');
      } else if (M.style === 'square') {
        B.rect(g, mx - 11, y - 16, 22, 13, M.body); B.rect(g, mx + 4, y - 16, 7, 13, M.shade);
        B.Art.arch(g, mx - 3, y - 14, 6, 9, 'horseshoe', '#1a1018');
        B.rect(g, mx - 13, y - 18, 26, 2, trim);
        B.Art.dome(g, mx, y - 18, 8, 6, { base: cap, light: B.mix(cap, '#fff', 0.3), shade: B.shade(cap, 0.75) }, { col: '#e0bf6a', h: 4, ball: true });
      } else {
        // dome or chhatri
        if (M.style === 'mughal') { for (const dx of [-14, -1, 12]) B.rect(g, mx + dx, y - 12, 2, 9, M.body); B.rect(g, mx - 16, y - 14, 32, 2, trim); y -= 11; }
        B.Art.dome(g, mx, y - 3, 15, 13, { base: cap, light: B.mix(cap, '#fff', 0.25), shade: B.shade(cap, 0.75) }, { col: '#e0bf6a', h: 6, crescent: true });
      }
    }
  }

  // ---------------------------------------------------------------- finale
  class Finale {
    constructor() { this.t = 0; }
    enter() { B.Audio.setAmbience({ birds: 0.6, wind: 0.15 }); if (!B.Audio.adhanPlaying()) B.Audio.sfx('alldone'); }
    update(dt) {
      this.t += dt;
      if (this.t > 2 && (actPressed() || In().anyClick())) Game.set(new Title());
    }
    draw(g) {
      const k = B.smooth(Math.min(1, this.t / 6));
      B.bands(g, 0, 0, W, H, B.mix('#1d2346', '#6f86b8', k), B.mix('#6d4a66', '#ffd2a0', k), 3);
      const lines = [
        ['Your journey is complete.', '#fbe3a4', 1.0],
        ['From Bagerhat to Madinah, six houses of prayer', '#efe2c8', 2.0],
        ['were made ready, one quiet task at a time.', '#efe2c8', 2.4],
        ['Thank you for playing.', '#cfe0b0', 3.6],
      ];
      lines.forEach(([s, c, d], i) => F().draw(g, s, W / 2, 52 + i * 16 + (i > 0 ? 6 : 0), c, { shadow: SHADOW, align: 'center', alpha: B.clamp((this.t - d) / 1.2, 0, 1) }));
      if (this.t > 4.5 && Math.sin(this.t * 4) > -0.4) F().draw(g, In().usingTouch ? 'Tap to return' : 'E to return to the title', W / 2, H - 18, CREAM, { shadow: SHADOW, align: 'center' });
    }
  }

  B.Game = Game;
  B.Scenes = { Title, Select, Play, Finale };
})();
