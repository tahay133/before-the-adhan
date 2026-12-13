/* Before the Adhan — level runtime: map, objects, player, tasks, weather, lighting, HUD. */
'use strict';
(function () {
  const B = window.BTA, T = 16;
  const Art = () => B.Art;
  const SOLID = new Set([' ', '#', '=', '~', 'g', 'x', 'b']);
  const EXTERIOR = new Set([' ', ',', ';', '"', '~', '_', '#', 'g', 'x']);
  const DIRV = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
  const CREAM = '#f6ead2', SHADOW = '#1a1210', DIM = '#bfae94', GOLD = '#f0c76e', GREEN = '#bfe58f';
  const TASKS = ['rugs', 'lamps', 'wudu', 'shoes'];

  // shared render targets
  const RT = {};
  function rt() {
    if (!RT.scene) {
      RT.scene = B.canvas(B.W, B.H);
      RT.mask = B.canvas(B.W, B.H);
      RT.light = B.canvas(B.W, B.H);
    }
    return RT;
  }

  // ======================================================================
  // Objects
  // ======================================================================
  class Obj {
    constructor(lvl) { this.lvl = lvl; this.sortY = 0; this.box = null; }
    zone() { return this.box || { x: this.x - 6, y: this.y - 6, w: 12, h: 12 }; }
    action() { return null; }
    hint() { return null; }
    act() {}
    update() {}
    drawFloor() {}
    draw() {}
    prompt() { const z = this.zone(); return { x: z.x + z.w / 2, y: z.y - 8 }; }
    light() { return null; }
  }

  class RugSlot extends Obj {
    constructor(lvl, tx, ty, len) {
      super(lvl);
      this.tx = tx; this.ty = ty; this.len = len;
      this.r = { x: tx * T, y: ty * T, w: len * T, h: T };
      this.state = 'empty'; this.prog = 0; this.mis = null; this.flash = 0;
      this.task = 'rugs';
    }
    units() { return [this.state === 'placed' && !this.mis ? 1 : 0, 1]; }
    zone() { return this.r; }
    prompt() { return { x: this.r.x + this.r.w / 2, y: this.r.y - 4 }; }
    action(p) {
      if (this.state === 'empty' && p.carry && p.carry.type === 'rug') return 'Unroll the rug';
      if (this.state === 'placed' && this.mis) return 'Straighten the rug';
      return null;
    }
    hint(p) {
      if (this.state === 'empty' && !p.carry) return 'Fetch a rolled rug from the pile';
      if (this.state === 'empty' && p.carry) return 'Your hands are full';
      return null;
    }
    act(p) {
      const L = this.lvl;
      if (this.state === 'empty') {
        this.state = 'unrolling'; this.prog = 0; p.carry = null;
        B.Audio.sfx('rug');
      } else if (this.mis) {
        this.mis = null; this.flash = 0.5;
        if (L.def.wind && L.def.wind.settle) {
          // weigh the corners down so this rug stays put
          this.settled = true;
          if (!L.settleNoted) { L.settleNoted = true; if (L.def.settleToast) L.toast(L.def.settleToast, 3.2); }
        }
        B.Audio.sfx('straighten');
        L.sparkle(this.r.x + this.r.w / 2, this.r.y + 8, 5);
        L.changed();
      }
    }
    update(dt) {
      if (this.state === 'unrolling') {
        this.prog += dt / 0.75;
        if (this.prog >= 1) { this.prog = 1; this.state = 'placed'; this.flash = 0.5; this.lvl.changed(); }
      }
      if (this.flash > 0) this.flash -= dt;
      if (this.mis) this.mis.t += dt;
    }
    drawFloor(g) {
      const L = this.lvl, r = this.r;
      const rug = L.rugCanvas(this.len);
      if (this.state === 'empty') {
        if (L.player.carry && L.player.carry.type === 'rug') {
          const a = 0.35 + 0.25 * Math.sin(L.time * 5);
          g.fillStyle = B.rgba(GOLD, a);
          for (let x = r.x + 1; x < r.x + r.w - 1; x += 3) { g.fillRect(x, r.y + 1, 2, 1); g.fillRect(x, r.y + 14, 2, 1); }
          for (let y = r.y + 1; y < r.y + 15; y += 3) { g.fillRect(r.x + 1, y, 1, 2); g.fillRect(r.x + r.w - 2, y, 1, 2); }
        }
        return;
      }
      if (this.state === 'unrolling') {
        const w = Math.max(1, Math.round(r.w * B.smooth(this.prog)));
        g.drawImage(rug, 0, 0, w, 16, r.x, r.y, w, 16);
        const roll = L.rollCanvas();
        g.drawImage(roll, Math.round(r.x + w - 4), r.y + 4);
        return;
      }
      if (this.mis) {
        const m = this.mis;
        const wob = m.t < 0.6 ? Math.round(Math.sin(m.t * 30) * (1 - m.t / 0.6) * 2) : 0;
        for (let sx = 0; sx < r.w; sx += 2) {
          const dy = Math.round(m.dy + m.slope * (sx / r.w)) + (sx > r.w / 2 ? wob : 0);
          g.drawImage(rug, sx, 0, 2, 16, r.x + m.dx + sx, r.y + dy, 2, 16);
        }
        // folded corner
        const fx = m.fold ? r.x + m.dx + r.w - 6 : r.x + m.dx + 1;
        const fy = r.y + Math.round(m.dy + (m.fold ? m.slope : 0)) + 1;
        g.fillStyle = L.P.rugBorder; g.fillRect(fx, fy, 5, 1); g.fillRect(fx + (m.fold ? 1 : 0), fy + 1, 4, 1);
        g.fillStyle = L.P.rugDark; g.fillRect(fx + (m.fold ? 2 : 0), fy + 2, 3, 1);
        if (Math.sin(L.time * 6) > 0) { g.fillStyle = B.rgba('#ffffff', 0.8); g.fillRect(fx + 2, fy - 3, 1, 1); }
        return;
      }
      g.drawImage(rug, r.x, r.y);
      if (this.settled) {
        for (const [sx, sy] of [[r.x + 2, r.y + 1], [r.x + r.w - 5, r.y + 1], [r.x + 2, r.y + 12], [r.x + r.w - 5, r.y + 12]]) {
          g.fillStyle = '#5c5650'; g.fillRect(sx, sy + 1, 3, 2); g.fillStyle = '#9a948a'; g.fillRect(sx, sy, 3, 2); g.fillStyle = '#c4beb2'; g.fillRect(sx, sy, 1, 1);
        }
      }
      if (this.flash > 0) { g.fillStyle = B.rgba('#fff2c8', this.flash * 0.6); g.fillRect(r.x + 1, r.y + 1, r.w - 2, 14); }
    }
  }

  class RugPile extends Obj {
    constructor(lvl, tx, ty, n) {
      super(lvl);
      this.x = tx * T + 8; this.y = ty * T + 14; this.n = n; this.max = n;
      this.box = { x: tx * T + 1, y: ty * T + 5, w: 14, h: 10 };
      this.sortY = this.y;
    }
    action(p) {
      if (!p.carry && this.n > 0) return 'Take a rolled rug';
      if (p.carry && p.carry.type === 'rug') return 'Put the rug back';
      return null;
    }
    hint(p) { if (p.carry && p.carry.type !== 'rug') return 'Your hands are full'; return null; }
    act(p) {
      if (!p.carry) { this.n--; p.carry = { type: 'rug' }; B.Audio.sfx('pickup'); }
      else { this.n++; p.carry = null; B.Audio.sfx('place'); }
    }
    prompt() { return { x: this.x, y: this.y - 20 }; }
    draw(g) {
      const roll = this.lvl.rollCanvas();
      // low wooden pallet
      B.rect(g, this.x - 8, this.y - 3, 16, 3, '#6b4430'); B.rect(g, this.x - 8, this.y - 3, 16, 1, '#8a5d3f');
      const pos = [[-7, -9], [-1, -9], [-4, -14], [-7, -4 - 15], [-1, -19], [-4, -24]];
      for (let i = 0; i < Math.min(this.n, pos.length); i++) g.drawImage(roll, this.x + pos[i][0] - 3, this.y + pos[i][1]);
    }
  }

  class Lamp extends Obj {
    constructor(lvl, kind, tx, ty, opt) {
      super(lvl);
      opt = opt || {};
      this.kind = kind; this.lit = false; this.ph = Math.random() * 10; this.flare = 0;
      this.task = 'lamps';
      const cx = tx * T + 8 + (opt.dx || 0);
      this.cx = cx;
      if (kind === 'wall') {
        this.top = ty * T + 4; this.y = (ty + 1) * T; this.x = cx;
        this.z = { x: tx * T, y: (ty + 1) * T, w: 16, h: 8 };
        this.ly = this.top + 6; this.radius = 42; this.floorLayer = true;
      } else if (kind === 'stand') {
        this.x = cx; this.y = ty * T + 13; this.top = this.y - 27;
        this.box = { x: cx - 3, y: this.y - 3, w: 6, h: 4 };
        this.z = { x: cx - 6, y: this.y - 8, w: 12, h: 10 };
        this.ly = this.top + 6; this.radius = 46;
      } else if (kind === 'ring') {
        this.x = cx; this.y = ty * T + 12; this.top = this.y - 34;
        this.z = { x: cx - 14, y: this.y - 10, w: 28, h: 14 };
        this.ly = this.top + 3; this.radius = 70; this.count = opt.count || 10; this.rx = opt.rx || 15; this.chainH = opt.chainH || 0;
      } else { // hang
        this.x = cx; this.y = ty * T + 12; this.top = this.y - 30 - (opt.h || 0);
        this.z = { x: cx - 8, y: this.y - 10, w: 16, h: 14 };
        this.ly = this.top + 6; this.radius = 50;
      }
      this.sortY = this.y;
      if (opt.radius) this.radius = opt.radius;
    }
    units() { return [this.lit ? 1 : 0, 1]; }
    zone() { return this.z; }
    prompt() { return { x: this.cx, y: this.top - 6 }; }
    action() { return this.lit ? null : 'Light the lamp'; }
    act(p) {
      this.lit = true; this.flare = 1;
      B.Audio.sfx('lamp');
      this.lvl.sparkle(this.cx, this.ly, 6);
      this.lvl.changed();
    }
    update(dt) { if (this.flare > 0) this.flare = Math.max(0, this.flare - dt * 1.5); }
    flick() { const t = this.lvl.time + this.ph; return 0.5 + 0.5 * Math.sin(t * 9 + Math.sin(t * 2.3) * 3); }
    light() {
      if (!this.lit) return null;
      const f = this.flick();
      return { x: this.cx, y: this.ly, r: this.radius, a: 0.86 + 0.1 * f + this.flare * 0.3, kind: this.kind };
    }
    drawFloor(g) { if (this.floorLayer) this.drawLamp(g); }
    draw(g) { if (!this.floorLayer) this.drawLamp(g); }
    drawLamp(g) {
      const P = this.lvl.P, f = this.flick();
      if (this.kind === 'wall') {
        B.rect(g, this.cx - 3, this.top - 2, 7, 1, P.lampDark || '#6c4f22');
        B.rect(g, this.cx, this.top - 1, 1, 1, P.lampDark || '#6c4f22');
        Art().lantern(g, this.cx, this.top, P, this.lit, f);
      } else if (this.kind === 'stand') {
        B.ellipse(g, this.cx, this.y, 5, 2, 'rgba(0,0,0,0.25)');
        B.rect(g, this.cx - 3, this.y - 2, 7, 2, P.lampDark || '#5a4020');
        B.rect(g, this.cx, this.top + 11, 1, this.y - this.top - 12, P.lampDark || '#5a4020');
        B.rect(g, this.cx - 1, this.top + 11, 3, 1, P.lampMetal || '#b8913f');
        Art().lantern(g, this.cx, this.top, P, this.lit, f);
      } else if (this.kind === 'ring') {
        B.ellipse(g, this.cx, this.y, 8, 2, 'rgba(0,0,0,0.18)');
        const cy = this.top + 2;
        for (let i = 0; i < 4; i++) B.line(g, this.cx, this.top - 34 - this.chainH, this.cx + Math.round(Math.cos(i * Math.PI / 2 + 0.6) * this.rx), cy + Math.round(Math.sin(i * Math.PI / 2 + 0.6) * 3), P.chain || '#3d3226');
        g.fillStyle = P.lampMetal || '#b8913f';
        for (let a = 0; a < Math.PI * 2; a += 0.08) g.fillRect(Math.round(this.cx + Math.cos(a) * this.rx), Math.round(cy + Math.sin(a) * 3), 1, 1);
        for (let i = 0; i < this.count; i++) {
          const a = (i / this.count) * Math.PI * 2;
          const lx = Math.round(this.cx + Math.cos(a) * this.rx), ly = Math.round(cy + Math.sin(a) * 3);
          const col = this.lit ? ((i + Math.floor(this.lvl.time * 3)) % 4 === 0 ? '#fff4cf' : '#ffd98a') : (P.glassOff || '#4d4038');
          B.rect(g, lx - 1, ly + 1, 3, 2, col); B.px(g, lx, ly + 3, P.lampMetal || '#b8913f');
        }
      } else {
        B.ellipse(g, this.cx, this.y, 4, 1, 'rgba(0,0,0,0.18)');
        Art().chain(g, this.cx, this.top - 40, 40, P.chain || '#3d3226');
        Art().lantern(g, this.cx, this.top, P, this.lit, f);
      }
    }
  }

  class WaterSource extends Obj {
    constructor(lvl, kind, tx, ty, w) {
      super(lvl);
      this.kind = kind; this.tx = tx; this.ty = ty; this.w = w || 1;
      this.x = tx * T + 8 * this.w; this.y = ty * T + 14;
      this.box = { x: tx * T + 1, y: ty * T + 3, w: this.w * T - 2, h: 12 };
      this.sortY = this.y; this.ripple = 0;
    }
    action(p) { return !p.carry ? 'Fill a bucket' : null; }
    hint(p) { if (p.carry && p.carry.type === 'bucket') return 'Carry the water to the wudu basin'; if (p.carry) return 'Your hands are full'; return null; }
    act(p) {
      p.carry = { type: 'bucket' }; this.ripple = 1;
      B.Audio.sfx('fill');
      this.lvl.splash(this.x, this.y - 6, 5);
    }
    update(dt) { if (this.ripple > 0) this.ripple -= dt; }
    prompt() { return { x: this.x, y: this.y - 26 }; }
    draw(g) {
      const P = this.lvl.P, x = this.tx * T, y = this.ty * T;
      if (this.kind === 'ghat') {
        // stone steps down to the water with a resting bucket
        for (let i = 0; i < 4; i++) B.rect(g, x + 1 + i, y + 3 + i * 3, 14 - i, 3, i % 2 ? P.stepA || '#b8a890' : P.stepB || '#a08f78');
        B.rect(g, x + 1, y + 2, 14, 1, P.stepL || '#d6c8ae');
        g.drawImage(B.Sprites.items.bucketEmpty, x + 2, y - 4);
      } else if (this.kind === 'well') {
        B.ellipse(g, x + 8, y + 10, 8, 4, P.wellStone || '#9a8a78');
        B.ellipse(g, x + 8, y + 9, 6, 3, '#2a3a44');
        B.rect(g, x + 1, y + 10, 15, 5, P.wellStone || '#9a8a78'); B.rect(g, x + 1, y + 14, 15, 1, '#6a5a48');
        B.rect(g, x + 1, y - 10, 2, 20, '#6b4430'); B.rect(g, x + 13, y - 10, 2, 20, '#6b4430');
        B.rect(g, x, y - 12, 16, 2, '#8a5d3f'); B.rect(g, x + 7, y - 10, 2, 6, '#3d3226');
        g.drawImage(B.Sprites.items.bucketEmpty, x + 3, y - 2);
      } else { // pump / spout
        B.rect(g, x + 5, y - 10, 6, 22, P.pump || '#8f979c'); B.rect(g, x + 9, y - 10, 2, 22, '#6e767b');
        B.rect(g, x + 2, y - 8, 4, 2, P.pump || '#8f979c');
        B.rect(g, x + 3, y + 8, 11, 5, '#5c6a70'); B.rect(g, x + 4, y + 9, 9, 2, '#5aa0c0');
        if (this.ripple > 0) B.rect(g, x + 3, y - 6, 1, 14, '#9fd4ee');
      }
    }
  }

  class Basin extends Obj {
    constructor(lvl, tx, ty, w, need) {
      super(lvl);
      this.tx = tx; this.ty = ty; this.w = w; this.need = need; this.level = 0; this.shown = 0;
      this.x = tx * T + (w * T) / 2; this.y = ty * T + 15;
      this.box = { x: tx * T + 1, y: ty * T + 4, w: w * T - 2, h: 11 };
      this.sortY = this.y; this.task = 'wudu';
    }
    units() { return [this.level, this.need]; }
    action(p) { return p.carry && p.carry.type === 'bucket' && this.level < this.need ? 'Pour into the wudu basin' : null; }
    hint(p) {
      if (this.level >= this.need) return null;
      if (!p.carry) return this.lvl.def.waterHint || 'Fill a bucket with water first';
      if (p.carry.type !== 'bucket') return 'Your hands are full';
      return null;
    }
    act(p) {
      this.level++; p.carry = null;
      B.Audio.sfx('pour');
      this.lvl.splash(this.x, this.y - 10, 8);
      this.lvl.changed();
    }
    update(dt) { this.shown = B.approach(this.shown, this.level, dt * 1.2); }
    prompt() { return { x: this.x, y: this.y - 22 }; }
    draw(g) {
      const P = this.lvl.P, x = this.tx * T, y = this.ty * T, w = this.w * T;
      const stone = P.basin || '#b9ab95', stoneD = P.basinD || '#8a7c68', stoneL = P.basinL || '#d8ccb6';
      // seats in front
      for (let sx = x + 4; sx < x + w - 2; sx += 9) { B.rect(g, sx, y + 15, 5, 2, stoneD); }
      B.rect(g, x + 1, y + 4, w - 2, 11, stone);
      B.rect(g, x + 1, y + 4, w - 2, 1, stoneL);
      B.rect(g, x + 1, y + 13, w - 2, 2, stoneD);
      B.rect(g, x + 3, y + 5, w - 6, 5, '#3c3a36');
      const f = this.shown / this.need;
      if (f > 0) {
        const wh = Math.max(1, Math.round(5 * f));
        B.rect(g, x + 3, y + 10 - wh, w - 6, wh, P.waterL || '#5fa9c9');
        B.rect(g, x + 3, y + 10 - wh, w - 6, 1, '#a9e1f4');
        if (f >= 1 && Math.sin(this.lvl.time * 3) > 0.6) B.px(g, x + 5 + ((this.lvl.time * 7) | 0) % (w - 10), y + 6, '#ffffff');
      }
      // spouts
      for (let sx = x + 6; sx < x + w - 4; sx += 9) { B.rect(g, sx, y + 3, 2, 2, P.lampMetal || '#b8913f'); }
      // pips showing buckets still needed
      for (let i = 0; i < this.need; i++) B.px(g, x + 3 + i * 3, y + 16, i < this.level ? '#9fd4ee' : '#3a2a22');
    }
  }

  class Tap extends Obj {
    constructor(lvl, tx, ty, kind) {
      super(lvl);
      this.tx = tx; this.ty = ty; this.kind = kind || 'post';
      this.on = false; this.fill = 0; this.task = 'wudu';
      this.x = tx * T + 8;
      if (this.kind === 'wall') { this.y = (ty + 1) * T; this.z = { x: tx * T, y: (ty + 1) * T, w: 16, h: 8 }; this.floorLayer = true; }
      else { this.y = ty * T + 14; this.box = { x: tx * T + 3, y: ty * T + 6, w: 10, h: 9 }; this.z = this.box; }
      this.sortY = this.y;
    }
    units() { return [this.on ? 1 : 0, 1]; }
    zone() { return this.z; }
    action() { return this.on ? null : 'Open the tap'; }
    act() { this.on = true; B.Audio.sfx('tap'); this.lvl.changed(); }
    update(dt) { if (this.on) this.fill = Math.min(1, this.fill + dt * 0.7); }
    prompt() { return { x: this.x, y: this.kind === 'wall' ? this.ty * T : this.y - 24 }; }
    drawFloor(g) { if (this.floorLayer) this.drawTap(g); }
    draw(g) { if (!this.floorLayer) this.drawTap(g); }
    drawTap(g) {
      const P = this.lvl.P, x = this.tx * T, t = this.lvl.time;
      const metal = P.tapMetal || '#c4b07a';
      if (this.kind === 'wall') {
        const y = this.ty * T;
        B.rect(g, x + 2, y + 11, 12, 5, P.basinD || '#8a7c68'); B.rect(g, x + 3, y + 12, 10, 2, '#3c3a36');
        if (this.fill > 0) B.rect(g, x + 3, y + 13 - Math.round(this.fill), 10, 1 + Math.round(this.fill), '#6fb6d8');
        B.rect(g, x + 7, y + 3, 3, 2, metal); B.rect(g, x + 7, y + 5, 2, 2, metal); B.px(g, x + 8, y + 2, metal);
        if (this.on) for (let i = 0; i < 5; i++) B.px(g, x + 7 + ((i + (t * 20 | 0)) % 2), y + 7 + i, i % 2 ? '#bfe8fa' : '#7fc4e4');
        return;
      }
      const y = this.ty * T;
      B.rect(g, x + 2, y + 11, 12, 4, P.basinD || '#8a7c68'); B.rect(g, x + 3, y + 11, 10, 2, '#3c3a36');
      if (this.fill > 0) B.rect(g, x + 3, y + 12 - Math.round(this.fill), 10, 1 + Math.round(this.fill), '#6fb6d8');
      B.rect(g, x + 6, y - 6, 4, 17, P.basin || '#b9ab95'); B.rect(g, x + 9, y - 6, 1, 17, P.basinD || '#8a7c68');
      B.rect(g, x + 4, y - 3, 3, 2, metal); B.px(g, x + 4, y - 1, metal); B.rect(g, x + 6, y - 5, 3, 1, metal);
      if (this.on) for (let i = 0; i < 11; i++) B.px(g, x + 4, y + i, (i + (t * 24 | 0)) % 3 ? '#9fd4ee' : '#e6f7ff');
    }
  }

  class Leaf extends Obj {
    constructor(lvl, x, y) {
      super(lvl);
      this.x = x; this.y = y; this.gone = false; this.ph = Math.random() * 6; this.task = 'wudu';
      this.dropIn = 1;
    }
    units() { return [this.gone ? 1 : 0, 1]; }
    zone() { return { x: this.x - 8, y: this.y - 8, w: 16, h: 16 }; }
    action() { return this.gone ? null : 'Skim out the leaves'; }
    act() { this.gone = true; B.Audio.sfx('leaf'); this.lvl.splash(this.x, this.y, 3); this.lvl.changed(); }
    update(dt) { if (this.dropIn > 0) this.dropIn = Math.max(0, this.dropIn - dt * 1.5); }
    drawFloor(g) {
      if (this.gone) return;
      const bob = Math.round(Math.sin(this.lvl.time * 2 + this.ph));
      const yy = this.y + bob - Math.round(this.dropIn * 12);
      g.drawImage(B.Sprites.icons.leaf, Math.round(this.x - 4), Math.round(yy - 4));
      if (this.dropIn <= 0 && Math.sin(this.lvl.time * 1.5 + this.ph) > 0.7) { B.rect(g, this.x - 5, this.y + 4, 3, 1, 'rgba(220,240,255,0.5)'); }
    }
  }

  class ShoePair extends Obj {
    constructor(lvl, x, y, v) {
      super(lvl);
      this.x = x; this.y = y; this.v = v || 0; this.gone = false;
    }
    zone() { return { x: this.x - 7, y: this.y - 5, w: 14, h: 10 }; }
    prompt() { return { x: this.x, y: this.y - 10 }; }
    action(p) {
      if (this.gone) return null;
      if (!p.carry || (p.carry.type === 'shoes' && p.carry.n < 3)) return 'Pick up the shoes';
      return null;
    }
    hint(p) { if (!this.gone && p.carry && p.carry.type !== 'shoes') return 'Your hands are full'; if (!this.gone && p.carry) return 'Carry these to the rack first'; return null; }
    act(p) {
      this.gone = true;
      if (!p.carry) p.carry = { type: 'shoes', n: 1, v: [this.v] }; else { p.carry.n++; p.carry.v.push(this.v); }
      B.Audio.sfx('pickup');
    }
    drawFloor(g) {
      if (this.gone) return;
      const spr = this.v ? B.Sprites.items.shoesAlt : B.Sprites.items.shoes;
      g.drawImage(spr, Math.round(this.x - 5), Math.round(this.y - 3));
    }
  }

  class ShoeRack extends Obj {
    constructor(lvl, tx, ty, w, cap) {
      super(lvl);
      this.tx = tx; this.ty = ty; this.w = w; this.cap = cap; this.count = 0; this.vs = [];
      this.x = tx * T + (w * T) / 2; this.y = ty * T + 15;
      this.box = { x: tx * T + 1, y: ty * T + 6, w: w * T - 2, h: 9 };
      this.sortY = this.y;
    }
    action(p) { return p.carry && p.carry.type === 'shoes' && this.count < this.cap ? 'Place the shoes in the rack' : null; }
    hint(p) {
      if (p.carry && p.carry.type === 'shoes' && this.count >= this.cap) return 'This rack is full';
      if (!p.carry && this.lvl.units('shoes')[0] < this.lvl.shoeTotal) return 'Gather the scattered shoes';
      return null;
    }
    act(p) {
      const n = Math.min(p.carry.n, this.cap - this.count);
      for (let i = 0; i < n; i++) this.vs.push(p.carry.v[i]);
      this.count += n;
      if (n >= p.carry.n) p.carry = null;
      else { p.carry.n -= n; p.carry.v = p.carry.v.slice(n); }
      B.Audio.sfx('shoes');
      this.lvl.changed();
    }
    prompt() { return { x: this.x, y: this.ty * T - 14 }; }
    draw(g) {
      const P = this.lvl.P, x = this.tx * T, y = this.ty * T, w = this.w * T;
      const wood = P.wood || '#7a4e33', woodD = P.woodD || '#4e2f1f', woodL = P.woodL || '#9a6a48';
      B.rect(g, x + 1, y - 8, w - 2, 23, woodD);
      B.rect(g, x + 2, y - 7, w - 4, 21, wood);
      B.rect(g, x + 2, y - 7, w - 4, 1, woodL);
      const cols = this.w * 2, rows = Math.ceil(this.cap / cols);
      const cw = Math.floor((w - 4) / cols), ch = Math.floor(20 / rows);
      let i = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = x + 2 + c * cw, cy = y - 6 + r * ch;
          B.rect(g, cx + 1, cy + 1, cw - 2, ch - 2, '#2e1d14');
          if (i < this.count) {
            const spr = this.vs[i] ? B.Sprites.items.shoesAlt : B.Sprites.items.shoes;
            g.drawImage(spr, 0, 0, 10, 6, cx + Math.floor((cw - 8) / 2) - 1, cy + ch - 7, 10, 6);
          }
          i++;
        }
      }
      B.rect(g, x + 1, y + 14, w - 2, 1, '#2a1a12');
    }
  }

  class MinaretDoor extends Obj {
    constructor(lvl, tx, ty) {
      super(lvl);
      this.tx = tx; this.ty = ty; this.x = tx * T + 8; this.y = (ty + 1) * T;
      this.z = { x: tx * T, y: (ty + 1) * T, w: 16, h: 8 };
      this.floorLayer = true; this.open = 0;
    }
    zone() { return this.z; }
    prompt() { return { x: this.x, y: this.ty * T - 4 }; }
    action() { return this.lvl.allDone() ? 'Climb the minaret' : null; }
    hint() { return this.lvl.allDone() ? null : 'Prepare the mosque first'; }
    act() { this.lvl.startClimb(this); }
    update(dt) { if (this.lvl.climbing) this.open = Math.min(1, this.open + dt * 3); }
    drawFloor(g) {
      const P = this.lvl.P, x = this.tx * T, y = this.ty * T;
      const ready = this.lvl.allDone();
      Art().archFrame(g, x + 3, y + 1, 10, 15, P.archType || 'pointed', P.doorFrame || '#3a2418', P.door || '#6b4430', P.archK);
      if (this.open > 0) Art().arch(g, x + 3, y + 1, 10, 15, P.archType || 'pointed', '#120c0a', P.archK);
      else { B.rect(g, x + 8, y + 6, 1, 10, P.doorFrame || '#3a2418'); B.px(g, x + 6, y + 10, GOLD); B.px(g, x + 10, y + 10, GOLD); }
      if (ready) {
        const a = 0.35 + 0.3 * Math.sin(this.lvl.time * 4);
        g.fillStyle = B.rgba('#ffe7a8', a);
        g.fillRect(x + 2, y + 15, 12, 1); g.fillRect(x + 2, y + 4, 1, 11); g.fillRect(x + 13, y + 4, 1, 11);
      }
    }
  }

  class Column extends Obj {
    constructor(lvl, tx, ty, dx, dy) {
      super(lvl);
      this.x = tx * T + 8 + (dx || 0); this.y = ty * T + 13 + (dy || 0);
      this.box = { x: this.x - 4, y: this.y - 5, w: 8, h: 6 };
      this.sortY = this.y;
    }
    draw(g) {
      const spr = this.lvl.columnSprite();
      g.drawImage(spr, Math.round(this.x - spr.width / 2), Math.round(this.y - spr.height + 1));
    }
  }

  class Tree extends Obj {
    constructor(lvl, x, y, kind, h) {
      super(lvl);
      this.x = x; this.y = y; this.kind = kind; this.h = h; this.ph = Math.random() * 6;
      this.box = { x: x - 3, y: y - 4, w: 6, h: 5 };
      this.sortY = y;
    }
    draw(g) {
      const L = this.lvl, P = L.P;
      const sway = Math.sin(L.time * 1.3 + this.ph) * 0.8 + L.windNow * 3;
      B.ellipse(g, this.x, this.y, 7, 2, 'rgba(0,0,0,0.2)');
      if (this.kind === 'palm') Art().palm(g, this.x, this.y, P, sway, this.h);
      else if (this.kind === 'cypress') Art().cypress(g, this.x, this.y, P, sway * 0.5, this.h);
      else Art().roundTree(g, this.x, this.y, P.trees || P, sway * 0.6, this.h, P.treeR);
    }
  }

  class Decor extends Obj {
    // generic sorted prop drawn by a level painter
    constructor(lvl, x, y, fn, box, data) {
      super(lvl);
      this.x = x; this.y = y; this.fn = fn; this.box = box || null; this.sortY = y; this.data = data || {};
    }
    draw(g) { this.fn(g, this, this.lvl); }
  }

  // ======================================================================
  // Player
  // ======================================================================
  class Player {
    constructor(lvl, x, y) {
      this.lvl = lvl; this.x = x; this.y = y; this.vx = 0; this.vy = 0;
      this.dir = 'up'; this.carry = null; this.walkDist = 0; this.stepDist = 0;
      this.interactT = 0; this.blinkT = 2.5; this.blink = 0; this.moving = false; this.hidden = false;
      this.slipNoted = false;
    }
    get sortY() { return this.y; }
    update(dt, inp, frozen) {
      const L = this.lvl;
      let ix = 0, iy = 0;
      if (!frozen && this.interactT < 0.12) {
        ix = (inp.held('right') ? 1 : 0) - (inp.held('left') ? 1 : 0);
        iy = (inp.held('down') ? 1 : 0) - (inp.held('up') ? 1 : 0);
      }
      const len = Math.hypot(ix, iy);
      if (len) { ix /= len; iy /= len; }
      const speed = 74;
      const slip = L.isSlippery(this.x, this.y);
      const acc = slip ? 150 : 1100, dec = slip ? 55 : 1400;
      if (len) {
        this.vx = B.approach(this.vx, ix * speed, acc * dt);
        this.vy = B.approach(this.vy, iy * speed, acc * dt);
        if (Math.abs(ix) > Math.abs(iy) + 0.01) this.dir = ix > 0 ? 'right' : 'left';
        else if (iy) this.dir = iy > 0 ? 'down' : 'up';
      } else {
        this.vx = B.approach(this.vx, 0, dec * dt);
        this.vy = B.approach(this.vy, 0, dec * dt);
      }
      if (slip && !this.slipNoted && Math.hypot(this.vx, this.vy) > 30) {
        this.slipNoted = true;
        if (L.def.slipToast) L.toast(L.def.slipToast);
        B.Audio.sfx('slip');
      }
      this.move(this.vx * dt, 0, dt);
      this.move(0, this.vy * dt, dt);
      const sp = Math.hypot(this.vx, this.vy);
      this.moving = len > 0 && sp > 6;
      if (this.moving) {
        this.walkDist += sp * dt;
        this.stepDist += sp * dt;
        if (this.stepDist > 15) { this.stepDist = 0; B.Audio.sfx('step', slip || L.isWet(this.x, this.y)); }
      }
      this.blinkT -= dt;
      if (this.blinkT <= 0) { if (this.blink) { this.blink = 0; this.blinkT = B.rand(2.2, 4.8); } else { this.blink = 1; this.blinkT = 0.13; } }
      if (this.interactT > 0) this.interactT -= dt;
    }
    move(dx, dy, dt) {
      if (!dx && !dy) return;
      const L = this.lvl;
      const nx = this.x + dx, ny = this.y + dy;
      if (!L.blocked(nx, ny)) { this.x = nx; this.y = ny; return; }
      // gentle corner assist so doorways and gaps feel forgiving
      for (let s = 1; s <= 6; s++) {
        for (const sg of [-1, 1]) {
          const ox = dx ? 0 : s * sg, oy = dy ? 0 : s * sg;
          if (!L.blocked(nx + ox, ny + oy) && !L.blocked(this.x + ox, this.y + oy)) {
            const step = Math.min(s, 70 * dt);
            if (dx) this.y += sg * step; else this.x += sg * step;
            return;
          }
        }
      }
      if (dx) this.vx *= L.isSlippery(this.x, this.y) ? -0.25 : 0;
      if (dy) this.vy *= L.isSlippery(this.x, this.y) ? -0.25 : 0;
    }
    pose() {
      if (this.interactT > 0) return ['interact', this.interactT > 0.15 ? 0 : 1];
      const f = Math.floor(this.walkDist / 7) % 4;
      if (this.carry) return ['carry', this.moving ? f : 0];
      if (this.moving) return ['walk', f];
      return ['idle', this.lvl.time % 2.2 > 1.6 ? 1 : 0];
    }
    drawSprite(g) {
      if (this.hidden) return;
      const [pose, fr] = this.pose();
      const spr = B.Sprites.caretakerFrame(this.dir, pose, fr, this.blink);
      const sx = Math.round(this.x) - 12, sy = Math.round(this.y) - 31;
      const bob = (pose === 'carry' || pose === 'walk') && fr % 2 === 1 ? -1 : 0;
      const item = this.carryItem();
      if (item && this.dir === 'up') this.drawItem(g, item, sx, sy + bob);
      g.drawImage(spr, sx, sy);
      if (item && this.dir !== 'up') this.drawItem(g, item, sx, sy + bob);
    }
    carryItem() {
      if (!this.carry) return null;
      if (this.carry.type === 'rug') return { spr: this.lvl.rollCanvas(), kind: 'rug' };
      if (this.carry.type === 'bucket') return { spr: B.Sprites.items.bucket, kind: 'bucket' };
      if (this.carry.type === 'shoes') return { kind: 'shoes', n: this.carry.n, v: this.carry.v };
      return null;
    }
    drawItem(g, it, sx, sy) {
      const d = this.dir;
      if (it.kind === 'rug') {
        const x = d === 'left' ? sx - 3 : d === 'right' ? sx + 13 : sx + 5;
        const y = d === 'up' ? sy + 15 : sy + 18;
        g.drawImage(it.spr, x, y);
      } else if (it.kind === 'bucket') {
        const x = d === 'left' ? sx + 1 : d === 'right' ? sx + 13 : sx + 7;
        const y = d === 'up' ? sy + 14 : sy + 19;
        g.drawImage(it.spr, x, y);
      } else {
        const x = d === 'left' ? sx + 2 : d === 'right' ? sx + 12 : sx + 7;
        const y = d === 'up' ? sy + 14 : sy + 19;
        for (let i = 0; i < it.n; i++) {
          const spr = it.v[i] ? B.Sprites.items.shoesAlt : B.Sprites.items.shoes;
          g.drawImage(spr, x, y - i * 3);
        }
      }
    }
    draw(g) {
      if (this.hidden) return;
      B.ellipse(g, Math.round(this.x), Math.round(this.y), 6, 2, 'rgba(0,0,0,0.25)');
      this.drawSprite(g);
    }
  }

  // ======================================================================
  // Worshippers (end of level)
  // ======================================================================
  class Worshipper {
    constructor(lvl, sx, sy, tx, ty, delay, type, ci) {
      this.lvl = lvl; this.x = sx; this.y = sy; this.tx = tx; this.ty = ty; this.delay = delay;
      this.type = type; this.ci = ci; this.phase = 0; this.dist = 0; this.alpha = 0;
      this.aisle = ty + 16;
    }
    get sortY() { return this.y; }
    update(dt) {
      if (this.delay > 0) { this.delay -= dt; return; }
      this.alpha = Math.min(1, this.alpha + dt * 2.5);
      const sp = 42 * dt;
      let gx, gy;
      if (this.phase === 0) { gx = this.x; gy = this.aisle; if (Math.abs(this.y - gy) < 1) this.phase = 1; }
      if (this.phase === 1) { gx = this.tx; gy = this.aisle; if (Math.abs(this.x - gx) < 1) this.phase = 2; }
      if (this.phase === 2) { gx = this.tx; gy = this.ty; if (Math.abs(this.y - gy) < 1) { this.phase = 3; this.x = this.tx; this.y = this.ty; } }
      if (this.phase < 3) {
        const dx = gx - this.x, dy = gy - this.y, d = Math.hypot(dx, dy) || 1;
        const m = Math.min(sp, d);
        this.x += (dx / d) * m; this.y += (dy / d) * m; this.dist += m;
      }
    }
    draw(g) {
      if (this.delay > 0) return;
      const fr = this.phase < 3 ? 1 + (Math.floor(this.dist / 6) % 2) : 0;
      const spr = B.Sprites.worshipper(this.type, this.ci, fr);
      g.globalAlpha = this.alpha;
      B.ellipse(g, Math.round(this.x), Math.round(this.y), 5, 2, 'rgba(0,0,0,0.18)');
      g.drawImage(spr, Math.round(this.x) - 10, Math.round(this.y) - 27);
      g.globalAlpha = 1;
    }
  }

  // ======================================================================
  // Level
  // ======================================================================
  class Level {
    constructor(def, index) {
      this.def = def; this.index = index; this.P = def.pal;
      const width = Math.max(...def.map.map((r) => r.length));
      this.map = def.map.map((r) => r.padEnd(width, ' '));
      this.tw = width; this.th = this.map.length;
      this.pw = this.tw * T; this.ph = this.th * T;
      this.skyH = (def.skyRows || 3) * T;
      this.time = 0; this.elapsed = 0; this.limit = def.time;
      this.objects = []; this.floorObjs = []; this.sortObjs = []; this.solids = []; this.interactables = [];
      this.particles = []; this.toasts = []; this.npcs = [];
      this.rugs = []; this.racks = []; this.pairs = []; this.leaves = []; this.lamps = [];
      this.windNow = 0; this.gust = null; this.gustTimer = def.wind ? B.rand(def.wind.first || 6, (def.wind.first || 6) + 3) : 0;
      this.climbing = false; this.state = 'play';
      this.prevDone = {}; this.prevRows = {}; this.rowFlash = {};
      this.target = null; this.targetLabel = ''; this.hintLabel = '';
      this.drops = []; this.stars = [];
      this._rugCanvases = {};
      for (const o of def.objects) this.addFromDef(o);
      this.finalizePile();
      this.shoeTotal = this.pairs.length;
      const st = def.start;
      this.player = new Player(this, st[0] * T + 8, st[1] * T + 12);
      this.cam = { x: 0, y: 0 };
      this.snapCam();
      this.bake();
      this.buildRainClip();
      this.initSky();
      this.saffs = {};
      for (const r of this.rugs) (this.saffs[r.ty] = this.saffs[r.ty] || []).push(r);
      for (const k of TASKS) this.prevDone[k] = this.taskDone(k);
      this.allWasDone = false;
      if (def.init) def.init(this);
    }

    addFromDef(o) {
      const [type, a, b, c, d] = o;
      let obj = null;
      switch (type) {
        case 'rug': {
          // split long runs into segments of at most 4 tiles
          let len = c, x = a;
          while (len > 0) {
            const l = Math.min(4, len);
            const r = new RugSlot(this, x, b, l);
            this.rugs.push(r); this.add(r, 'floor');
            x += l; len -= l;
          }
          return;
        }
        case 'pile': obj = new RugPile(this, a, b, c === undefined ? null : c); this.add(obj, 'sort'); this.pile = obj; break;
        case 'lamp': obj = new Lamp(this, a, b, c, d); this.lamps.push(obj); this.add(obj, obj.floorLayer ? 'floor' : 'sort'); break;
        case 'source': obj = new WaterSource(this, a, b, c, d); this.add(obj, 'sort'); break;
        case 'basin': obj = new Basin(this, a, b, c, d); this.add(obj, 'sort'); break;
        case 'tap': obj = new Tap(this, a, b, c); this.add(obj, obj.floorLayer ? 'floor' : 'sort'); break;
        case 'leaf': obj = new Leaf(this, a * T, b * T); this.leaves.push(obj); this.add(obj, 'floor'); break;
        case 'shoes': obj = new ShoePair(this, a * T, b * T, c); this.pairs.push(obj); this.add(obj, 'floor'); break;
        case 'rack': obj = new ShoeRack(this, a, b, c, d); this.racks.push(obj); this.add(obj, 'sort'); break;
        case 'minaret': obj = new MinaretDoor(this, a, b); this.door = obj; this.add(obj, 'floor'); break;
        case 'column': obj = new Column(this, a, b, c, d); this.add(obj, 'sort'); break;
        case 'tree': obj = new Tree(this, a * T, b * T, c, d); this.add(obj, 'sort'); break;
        case 'decor': obj = new Decor(this, a * T, b * T, c, d && d.box ? d.box(a * T, b * T) : null, d); this.add(obj, 'sort'); break;
        default: break;
      }
    }
    add(obj, layer) {
      this.objects.push(obj);
      if (layer === 'floor') this.floorObjs.push(obj); else this.sortObjs.push(obj);
      if (obj.box) this.solids.push(obj);
      if (obj.action !== Obj.prototype.action) this.interactables.push(obj);
    }
    finalizePile() { if (this.pile && this.pile.n === null) { this.pile.n = this.rugs.length; this.pile.max = this.rugs.length; } }

    // ---------------- map queries ----------------
    tile(tx, ty) { if (tx < 0 || ty < 0 || tx >= this.tw || ty >= this.th) return ' '; return this.map[ty][tx]; }
    solidTile(tx, ty) { return SOLID.has(this.tile(tx, ty)); }
    blocked(x, y) {
      const x0 = x - 5, x1 = x + 5, y0 = y - 5, y1 = y + 1;
      for (let ty = Math.floor(y0 / T); ty <= Math.floor((y1 - 0.01) / T); ty++) {
        for (let tx = Math.floor(x0 / T); tx <= Math.floor((x1 - 0.01) / T); tx++) if (this.solidTile(tx, ty)) return true;
      }
      const r = { x: x0, y: y0, w: 10, h: 6 };
      for (const o of this.solids) if (o.box && B.overlap(r, o.box)) return true;
      return false;
    }
    isSlippery(x, y) { return this.tile(Math.floor(x / T), Math.floor((y - 1) / T)) === ';'; }
    isWet(x, y) { return !!this.def.rain && EXTERIOR.has(this.tile(Math.floor(x / T), Math.floor((y - 1) / T))); }

    // ---------------- cached art ----------------
    rugCanvas(len) { return this._rugCanvases[len] || (this._rugCanvases[len] = B.Art.rug(len, this.P)); }
    rollCanvas() { return this._roll || (this._roll = B.Art.rugRoll(this.P)); }
    columnSprite() { return this._col || (this._col = this.def.theme.column(this)); }

    // ---------------- baking the static background ----------------
    bake() {
      const c = B.canvas(this.pw, this.ph), g = c.g, P = this.P, th = this.def.theme;
      if (th.backdrop) th.backdrop(g, this);
      for (let ty = 0; ty < this.th; ty++) {
        for (let tx = 0; tx < this.tw; tx++) {
          const ch = this.map[ty][tx], x = tx * T, y = ty * T;
          if (th.tile && th.tile(g, ch, x, y, tx, ty, this)) continue;
          switch (ch) {
            case ' ': break;
            case '.': case 'o': B.Art.floor(g, x, y, tx, ty, P.hallFloor, P, 'hall'); break;
            case ',': B.Art.floor(g, x, y, tx, ty, P.courtFloor, P, 'court'); break;
            case ';': B.Art.floor(g, x, y, tx, ty, P.courtFloor, P, 'court'); B.Art.wet(g, x, y, tx, ty, P); break;
            case '"': B.Art.floor(g, x, y, tx, ty, 'grass', P); break;
            case 'g': B.Art.floor(g, x, y, tx, ty, 'grass', P); this.bakeBed(g, x, y, tx, ty); break;
            case 'd': this.bakeThreshold(g, x, y, tx, ty); break;
            case '_': for (let i = 0; i < 4; i++) B.rect(g, x, y + i * 4, 16, 4, i % 2 ? P.stepA || '#b8a890' : P.stepB || '#a08f78'); break;
            case '~': this.bakeWater(g, x, y, tx, ty); break;
            case '#': this.bakeWallTop(g, x, y, tx, ty); break;
            case '=': this.bakeFace(g, x, y, tx, ty); break;
            case 'x': B.Art.floor(g, x, y, tx, ty, P.courtFloor, P, 'court'); break;
            case 'b': B.Art.floor(g, x, y, tx, ty, P.hallFloor, P); break;
            default: B.Art.floor(g, x, y, tx, ty, P.hallFloor, P);
          }
        }
      }
      this.bakeNiches(g);
      this.bakeDoorArches(g);
      if (th.decor) th.decor(g, this);
      this.bg = c;
    }
    faceRun(tx, ty) {
      let t0 = ty; while (this.tile(tx, t0 - 1) === '=') t0--;
      let t1 = ty; while (this.tile(tx, t1 + 1) === '=') t1++;
      return { top: t0, h: t1 - t0 + 1, idx: ty - t0 };
    }
    bakeWallTop(g, x, y, tx, ty) {
      const P = this.P, th = this.def.theme;
      if (th.wallTop && th.wallTop(g, x, y, tx, ty, this)) return;
      B.rect(g, x, y, 16, 16, P.wallTop);
      const r = B.rng(tx * 31 + ty * 17);
      for (let i = 0; i < 4; i++) B.px(g, x + Math.floor(r() * 16), y + Math.floor(r() * 16), P.wallTopD);
      if (this.tile(tx, ty - 1) !== '#') B.rect(g, x, y, 16, 2, P.wallTopL);
      if (this.tile(tx, ty + 1) !== '#') B.rect(g, x, y + 14, 16, 2, P.wallTopD);
      if (this.tile(tx - 1, ty) !== '#' && this.tile(tx - 1, ty) !== '=') B.rect(g, x, y, 1, 16, P.wallTopD);
      if (this.tile(tx + 1, ty) !== '#' && this.tile(tx + 1, ty) !== '=') B.rect(g, x + 15, y, 1, 16, P.wallTopD);
    }
    bakeFace(g, x, y, tx, ty) {
      const P = this.P, th = this.def.theme, fr = this.faceRun(tx, ty);
      if (th.face && th.face(g, x, y, tx, ty, fr, this)) return;
      const style = P.faceStyle || 'brick';
      if (style === 'brick') B.Art.bricks(g, x, y, 16, 16, P.face, P.faceAlt, P.mortar, 6, 3, tx * 7 + ty * 13);
      else if (style === 'blocks') B.Art.blocks(g, x, y, 16, 16, P.face, P.faceAlt, P.mortar, 16, 8, tx * 7 + ty * 13);
      else { B.rect(g, x, y, 16, 16, P.face); B.dither(g, x, y + 10, 16, 6, P.faceAlt, 0.3); }
      if (fr.idx === 0) { B.rect(g, x, y, 16, 3, P.cornice || P.wallTopD); B.rect(g, x, y + 3, 16, 1, B.shade(P.face, 0.7)); }
      if (fr.idx === fr.h - 1) { B.rect(g, x, y + 13, 16, 3, P.plinth || B.shade(P.face, 0.75)); }
    }
    bakeNiches(g) {
      const P = this.P, th = this.def.theme;
      for (let ty = 0; ty < this.th; ty++) {
        for (let tx = 0; tx < this.tw; tx++) {
          if (this.tile(tx, ty) !== '=') continue;
          const fr = this.faceRun(tx, ty);
          if (fr.idx !== 0) continue;
          if (fr.h >= 2) {
            if ((tx + (P.nichePhase || 0)) % 2 !== 0) continue;
            if (this.tile(tx + 1, ty) !== '=' || this.faceRun(tx + 1, ty).h !== fr.h) continue;
            if (th.niche) th.niche(g, tx * T, ty * T, 32, fr.h * T, this, tx, ty);
            else B.Art.archFrame(g, tx * T + 7, ty * T + 8, 18, fr.h * T - 11, P.archType || 'pointed', P.nicheFrame, P.niche, P.archK);
          } else {
            if (tx % 2 !== 0) continue;
            if (th.smallNiche) th.smallNiche(g, tx * T, ty * T, this, tx, ty);
            else B.Art.archFrame(g, tx * T + 5, ty * T + 5, 6, 8, P.archType || 'pointed', P.nicheFrame, P.niche, P.archK);
          }
        }
      }
    }
    bakeDoorArches(g) {
      const P = this.P;
      for (let ty = 0; ty < this.th; ty++) {
        for (let tx = 0; tx < this.tw; tx++) {
          if (this.tile(tx, ty) !== 'd' || this.tile(tx - 1, ty) !== '=') continue;
          let n = 0; while (this.tile(tx + n, ty) === 'd') n++;
          const x = tx * T, y = ty * T, w = n * T;
          // jambs
          B.rect(g, x, y, 2, 16, P.nicheFrame); B.rect(g, x + w - 2, y, 2, 16, P.nicheFrame);
          // spandrel with an arch cut-out across the top of the opening
          const tmp = B.canvas(w, 12);
          B.rect(tmp.g, 0, 0, w, 12, P.face);
          B.rect(tmp.g, 0, 0, w, 3, P.cornice || P.wallTopD);
          tmp.g.globalCompositeOperation = 'destination-out';
          B.Art.arch(tmp.g, 2, 3, w - 4, 30, P.doorArch || P.archType || 'pointed', '#000', Math.min(0.9, (P.archK || 0.8)));
          tmp.g.globalCompositeOperation = 'source-over';
          g.drawImage(tmp, x, y);
        }
      }
    }
    bakeThreshold(g, x, y, tx, ty) {
      const P = this.P;
      B.Art.floor(g, x, y, tx, ty, P.doorFloor || P.hallFloor, P, P.doorArea || 'hall');
      if (this.tile(tx, ty - 1) !== 'd') B.rect(g, x, y, 16, 2, P.threshold || P.wallTopD);
      if (this.tile(tx, ty + 1) !== 'd') B.rect(g, x, y + 14, 16, 2, P.threshold || P.wallTopD);
    }
    bakeWater(g, x, y, tx, ty) {
      const P = this.P;
      B.rect(g, x, y, 16, 16, P.water);
      const W = (a, b) => this.tile(a, b) === '~';
      if (!W(tx, ty - 1)) { B.rect(g, x, y, 16, 3, P.rim); B.rect(g, x, y + 3, 16, 4, P.poolWall || B.shade(P.water, 0.6)); }
      if (!W(tx, ty + 1)) B.rect(g, x, y + 14, 16, 2, P.rim);
      if (!W(tx - 1, ty)) B.rect(g, x, y, 2, 16, P.rim);
      if (!W(tx + 1, ty)) B.rect(g, x + 14, y, 2, 16, P.rim);
    }
    bakeBed(g, x, y, tx, ty) {
      const P = this.P, r = B.rng(tx * 97 + ty * 13);
      B.rect(g, x + 1, y + 1, 14, 14, P.bed || '#5a4030');
      for (let i = 0; i < 4; i++) {
        const px = x + 3 + Math.floor(r() * 10), py = y + 3 + Math.floor(r() * 10);
        B.circle(g, px, py, 2, P.grassB); B.px(g, px, py - 1, P.flower || '#e8c060');
      }
      if (this.tile(tx, ty - 1) !== 'g') B.rect(g, x, y, 16, 1, P.rim || '#b8a890');
      if (this.tile(tx, ty + 1) !== 'g') B.rect(g, x, y + 15, 16, 1, P.rim || '#b8a890');
    }

    buildRainClip() {
      this.extRects = [];
      for (let ty = 0; ty < this.th; ty++) {
        let start = -1;
        for (let tx = 0; tx <= this.tw; tx++) {
          const ch = this.tile(tx, ty);
          let ext = tx < this.tw && (EXTERIOR.has(ch) || (ch === '=' && EXTERIOR.has(this.tile(tx, this.faceRun(tx, ty).top + this.faceRun(tx, ty).h))));
          if (ty < (this.def.skyRows || 3)) ext = tx < this.tw;
          if (ext && start < 0) start = tx;
          if (!ext && start >= 0) { this.extRects.push({ x: start * T, y: ty * T, w: (tx - start) * T, h: T }); start = -1; }
        }
      }
      this.waterTiles = [];
      for (let ty = 0; ty < this.th; ty++) for (let tx = 0; tx < this.tw; tx++) if (this.tile(tx, ty) === '~') this.waterTiles.push([tx, ty]);
      this.wetTiles = [];
      for (let ty = 0; ty < this.th; ty++) for (let tx = 0; tx < this.tw; tx++) if (this.tile(tx, ty) === ';' || this.tile(tx, ty) === '~') this.wetTiles.push([tx, ty]);
    }
    initSky() {
      const r = B.rng(this.index * 1000 + 7);
      for (let i = 0; i < 60; i++) this.stars.push({ x: r() * this.pw, y: r() * (this.skyH + 10), p: r() * 6, b: r() < 0.2 });
      this.clouds = [];
      if (this.def.clouds) for (let i = 0; i < this.def.clouds; i++) this.clouds.push({ x: r() * (this.pw + 120) - 60, y: 4 + r() * (this.skyH - 14), w: 30 + r() * 50, s: 2 + r() * 4, seed: r() * 1000 });
      this.updateSky();
    }

    // ---------------- sky & time ----------------
    progress() { return B.clamp(this.elapsed / this.limit, 0, 1); }
    updateSky() {
      const keys = this.def.sky, p = this.skyP !== undefined ? this.skyP : this.progress();
      let a = keys[0], b = keys[keys.length - 1];
      for (let i = 0; i < keys.length - 1; i++) if (p >= keys[i].p && p <= keys[i + 1].p) { a = keys[i]; b = keys[i + 1]; break; }
      const t = b.p === a.p ? 0 : (p - a.p) / (b.p - a.p);
      this.sky = {
        top: B.mix(a.top, b.top, t), bot: B.mix(a.bot, b.bot, t),
        amb: [0, 1, 2].map((i) => B.lerp(a.amb[i], b.amb[i], t)),
        stars: B.lerp(a.stars || 0, b.stars || 0, t),
        cloud: B.mix(a.cloud || '#8a8f9a', b.cloud || '#8a8f9a', t),
        p,
      };
    }

    // ---------------- tasks ----------------
    units(task) {
      if (task === 'shoes') { let n = 0; for (const r of this.racks) n += r.count; return [n, this.shoeTotal]; }
      let d = 0, t = 0;
      for (const o of this.objects) if (o.task === task) { const [a, b] = o.units(); d += a; t += b; }
      return [d, t];
    }
    taskDone(task) { const [d, t] = this.units(task); return t === 0 || d >= t; }
    hasTask(task) { return this.units(task)[1] > 0; }
    allDone() { return TASKS.every((k) => this.taskDone(k)); }
    changed() {
      // rows
      for (const ty in this.saffs) {
        const ok = this.saffs[ty].every((r) => r.state === 'placed' && !r.mis);
        if (ok && !this.prevRows[ty]) { this.rowFlash[ty] = 1; B.Audio.sfx('row'); }
        this.prevRows[ty] = ok;
      }
      for (const k of TASKS) {
        const d = this.taskDone(k);
        if (d && !this.prevDone[k] && this.hasTask(k)) {
          B.Audio.sfx('task');
          this.toast(this.def.doneText && this.def.doneText[k] ? this.def.doneText[k] : DONE_TEXT[k]);
          this.taskFlash = this.taskFlash || {}; this.taskFlash[k] = 1;
        }
        this.prevDone[k] = d;
      }
      const all = this.allDone();
      if (all && !this.allWasDone) {
        setTimeout(() => B.Audio.sfx('alldone'), 500);
        this.toast(this.def.readyText || 'Everything is ready. Climb the minaret.', 3.5);
        if (this.def.wind && this.gust) this.gust.calm = true;
        if (this.def.onAllDone) this.def.onAllDone(this);
      }
      this.allWasDone = all;
    }
    toast(text, dur) {
      if (this.toasts.length && this.toasts[this.toasts.length - 1].text === text) return;
      this.toasts.push({ text, t: 0, dur: dur || 2.6 });
    }

    // ---------------- events ----------------
    startClimb() {
      if (this.climbing) return;
      this.climbing = true; this.climbT = 0;
      B.Audio.sfx('door');
      this.player.dir = 'up';
    }
    sparkle(x, y, n) {
      for (let i = 0; i < n; i++) this.particles.push({ type: 'spark', x: x + B.rand(-6, 6), y: y + B.rand(-4, 4), vx: B.rand(-8, 8), vy: B.rand(-22, -8), life: 0, max: B.rand(0.6, 1.1) });
    }
    splash(x, y, n) {
      for (let i = 0; i < n; i++) this.particles.push({ type: 'drop', x: x + B.rand(-4, 4), y, vx: B.rand(-20, 20), vy: B.rand(-40, -15), life: 0, max: 0.5, g: 140 });
    }
    spawnCongregation() {
      const spots = [];
      const tys = Object.keys(this.saffs).map(Number).sort((a, b) => a - b);
      tys.forEach((ty, row) => {
        for (const r of this.saffs[ty]) for (let i = 0; i < r.len; i++) spots.push({ x: (r.tx + i) * T + 8, y: ty * T + 11, row, last: row === tys.length - 1 && tys.length > 1 });
      });
      const e = this.def.entry;
      let k = 0;
      // fill front rows first, from the centre outwards
      spots.sort((a, b) => a.row - b.row || Math.abs(a.x - e[0] * T) - Math.abs(b.x - e[0] * T));
      for (const s of spots) {
        const type = s.last ? 'hijab' : B.pick(this.def.worshipperTypes || ['kufi', 'kufi', 'hair']);
        this.npcs.push(new Worshipper(this, e[0] * T + 8 + B.rand(-10, 10), e[1] * T + 8, s.x, s.y, k * 0.16, type, k * 3 + this.index));
        k++;
      }
    }

    // ---------------- per-frame update ----------------
    update(dt, inp, frozen) {
      this.time += dt;
      const playing = this.state === 'play' && !frozen && !this.climbing;
      if (playing) this.elapsed += dt;
      this.updateSky();
      for (const o of this.objects) o.update(dt);
      this.player.update(dt, inp, !playing);
      if (playing) {
        this.findTarget();
        if (inp.hit('act')) {
          if (this.target) {
            this.target.act(this.player);
            this.player.interactT = 0.3;
            if (this.target !== this.door) this.player.dir = this.faceToward(this.target);
          } else if (this.hintLabel) B.Audio.sfx('deny');
        }
      } else { this.target = null; this.hintLabel = ''; }
      if (this.climbing) {
        this.climbT += dt;
        if (this.climbT > 0.35) this.player.hidden = true;
      }
      for (const n of this.npcs) n.update(dt);
      this.updateWeather(dt, playing);
      this.updateParticles(dt);
      // camera
      const tx = B.clamp(this.player.x - B.W / 2, 0, Math.max(0, this.pw - B.W));
      const ty = B.clamp(this.player.y - 16 - B.H / 2, 0, Math.max(0, this.ph - B.H));
      const k = Math.min(1, dt * 6);
      if (this.camTarget) { this.cam.x += (this.camTarget.x - this.cam.x) * Math.min(1, dt * 2); this.cam.y += (this.camTarget.y - this.cam.y) * Math.min(1, dt * 2); }
      else { this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k; }
      if (this.pw < B.W) this.cam.x = -(B.W - this.pw) / 2;
      // toasts
      if (this.toasts.length) { const t = this.toasts[0]; t.t += dt; if (t.t > t.dur) this.toasts.shift(); }
      for (const ty in this.rowFlash) this.rowFlash[ty] = Math.max(0, this.rowFlash[ty] - dt * 0.8);
      if (this.taskFlash) for (const k2 in this.taskFlash) this.taskFlash[k2] = Math.max(0, this.taskFlash[k2] - dt);
      if (playing && this.elapsed >= this.limit) this.state = 'timeout';
      if (this.def.update) this.def.update(this, dt);
    }
    snapCam() {
      this.cam.x = B.clamp(this.player.x - B.W / 2, 0, Math.max(0, this.pw - B.W));
      this.cam.y = B.clamp(this.player.y - 16 - B.H / 2, 0, Math.max(0, this.ph - B.H));
    }
    faceToward(o) {
      const z = o.zone(), p = this.player;
      const cx = z.x + z.w / 2, cy = z.y + z.h / 2;
      if (B.rectDist(p.x, p.y - 3, z) < 1) return p.dir;
      const dx = cx - p.x, dy = cy - (p.y - 3);
      if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
      return dy > 0 ? 'down' : 'up';
    }
    findTarget() {
      const p = this.player, dv = DIRV[p.dir];
      const fx = p.x + dv[0] * 9, fy = p.y - 3 + dv[1] * 9;
      let best = null, bd = 1e9, bl = '', hint = '', hd = 1e9;
      for (const o of this.interactables) {
        if (o.gone) continue;
        const z = o.zone();
        const d = Math.min(B.rectDist(fx, fy, z), B.rectDist(p.x, p.y - 3, z) + 3);
        if (d > 9) continue;
        const a = o.action(p);
        if (a) { if (d < bd) { bd = d; best = o; bl = a; } }
        else { const h = o.hint(p); if (h && d < hd) { hd = d; hint = h; } }
      }
      this.target = best; this.targetLabel = bl; this.hintLabel = best ? '' : hint;
    }

    updateWeather(dt, playing) {
      const def = this.def;
      // wind gusts
      const base = def.wind ? def.wind.base || 0.25 : 0;
      let wn = base * (0.6 + 0.4 * Math.sin(this.time * 0.5));
      if (def.wind && playing) {
        this.gustTimer -= dt;
        if (this.gustTimer <= 0 && !this.gust) {
          const dir = def.wind.dir || (Math.random() < 0.5 ? -1 : 1);
          this.gust = { t: 0, dur: 2.8, dir, hit: false, calm: this.allDone() };
          this.gustTimer = B.rand(def.wind.every[0], def.wind.every[1]);
          B.Audio.gust(def.wind.strength || 0.8, 2.8);
          if (!this.gustNoted && !this.gust.calm) { this.gustNoted = true; if (def.windToast) this.toast(def.windToast, 3); }
        }
      }
      if (this.gust) {
        const G = this.gust;
        G.t += dt;
        const s = Math.sin(Math.PI * Math.min(1, G.t / G.dur));
        wn += s * (def.wind.strength || 0.8) * G.dir;
        if (!G.hit && G.t > G.dur * 0.45) {
          G.hit = true;
          if (!G.calm && !this.allDone()) {
            const placed = this.rugs.filter((r) => r.state === 'placed' && !r.mis && !r.settled);
            for (let i = 0; i < (def.wind.rugs || 1) && placed.length; i++) {
              const r = placed.splice(Math.floor(Math.random() * placed.length), 1)[0];
              r.mis = { dx: G.dir * B.randi(2, 5), dy: B.randi(-3, 2), slope: B.pick([-4, -3, 3, 4]), fold: Math.random() < 0.5, t: 0 };
              B.Audio.sfx('straighten');
            }
            if (def.wind.leaves && this.leaves.filter((l) => !l.gone).length < def.wind.leaves.max && (this.leafSpawns || 0) < def.wind.leaves.total) {
              const spots = def.wind.leaves.spots;
              const s2 = B.pick(spots);
              const lf = new Leaf(this, s2[0] * T + B.rand(-3, 3), s2[1] * T + B.rand(-2, 2));
              this.leaves.push(lf); this.add(lf, 'floor');
              this.leafSpawns = (this.leafSpawns || 0) + 1;
            }
            this.changed();
          }
        }
        if (G.t >= G.dur) this.gust = null;
        // blown leaves (visual)
        if (Math.random() < dt * 30 * s) {
          this.particles.push({ type: 'leaf', x: this.cam.x + (G.dir > 0 ? -8 : B.W + 8), y: this.cam.y + B.rand(20, B.H), vx: G.dir * B.rand(90, 150), vy: B.rand(-10, 20), life: 0, max: 4, ph: Math.random() * 6, col: B.pick(def.wind.colors || ['#6f9a40', '#9aa848', '#c79a3e', '#5d8a3a']) });
        }
      }
      this.windNow = wn;
      // rain
      if (def.rain) {
        const n = def.rain.count || 110;
        while (this.drops.length < n) this.drops.push(this.newDrop(true));
        for (const d of this.drops) {
          d.x += (d.vx + this.windNow * 60) * dt; d.y += d.vy * dt;
          if (d.y >= d.gy) {
            const wx = d.x + this.cam.x, wy = d.y + this.cam.y;
            const ch = this.tile(Math.floor(wx / T), Math.floor(wy / T));
            if (ch === '~' || ch === ';') this.particles.push({ type: 'ripple', x: wx, y: wy, life: 0, max: 0.45 });
            else if (ch === ',' || ch === '"' || ch === '_' || ch === '#') this.particles.push({ type: 'splash', x: wx, y: wy, life: 0, max: 0.18 });
            Object.assign(d, this.newDrop(false));
          }
        }
      }
    }
    newDrop(init) {
      return { x: B.rand(-20, B.W + 20), y: init ? B.rand(-10, B.H) : B.rand(-24, -4), vx: -25, vy: B.rand(230, 300), gy: B.rand(10, B.H + 10) };
    }
    updateParticles(dt) {
      const ps = this.particles;
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.life += dt;
        if (p.life >= p.max) { ps.splice(i, 1); continue; }
        if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; }
        if (p.g) p.vy += p.g * dt;
        if (p.type === 'leaf') { p.vy += Math.sin(this.time * 6 + p.ph) * 40 * dt; }
      }
      if (ps.length > 400) ps.splice(0, ps.length - 400);
      // ambient dust motes in lamp light, and ripples on open water
      if (this.waterTiles.length && Math.random() < dt * 3) {
        const [tx, ty] = B.pick(this.waterTiles);
        ps.push({ type: 'ripple', x: tx * T + B.rand(3, 13), y: ty * T + B.rand(6, 14), life: 0, max: 0.8 });
      }
    }

    // ---------------- rendering ----------------
    lights() {
      const out = [];
      for (const l of this.lamps) { const L = l.light(); if (L) out.push(L); }
      if (this.def.extraLights) this.def.extraLights(this, out);
      return out;
    }
    drawSky(g, cx, cy) {
      const s = this.sky;
      g.fillStyle = s.bot; g.fillRect(0, 0, B.W, B.H);
      const top = -cy, h = this.skyH + 40;
      if (top + h > 0) B.bands(g, 0, top, B.W, h, s.top, s.bot, 3);
      if (s.stars > 0.02) {
        for (const st of this.stars) {
          const x = Math.round((((st.x - cx * 0.3) % this.pw) + this.pw) % this.pw), y = Math.round(st.y - cy);
          if (y < -2 || y > B.H || x > B.W) continue;
          const tw = 0.6 + 0.4 * Math.sin(this.time * 2 + st.p);
          g.fillStyle = B.rgba('#fff6dc', s.stars * tw * (st.b ? 1 : 0.6));
          g.fillRect(x, y, 1, 1);
          if (st.b && s.stars > 0.6) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
        }
      }
      if (this.def.theme.sky) this.def.theme.sky(g, this, cx, cy);
      if (this.clouds.length) {
        for (const c of this.clouds) {
          const x = Math.round(((c.x + this.time * c.s) % (this.pw + 160)) - 80 - cx * 0.5), y = Math.round(c.y - cy);
          if (x > B.W + 60 || x + c.w < -60) continue;
          this.drawCloud(g, x, y, c);
        }
      }
    }
    drawCloud(g, x, y, c) {
      const col = this.sky.cloud, dark = B.shade(col, 0.85);
      const r = B.rng(c.seed | 0);
      const n = Math.max(3, Math.round(c.w / 12));
      for (let i = 0; i < n; i++) {
        const bx = x + (i / n) * c.w, by = y + r() * 4;
        const rr = 4 + Math.floor(r() * 5);
        B.circle(g, bx, by + 2, rr, dark);
        B.circle(g, bx, by, rr, col);
      }
    }

    draw(g) {
      const R = rt();
      const cx = Math.round(this.cam.x), cy = Math.round(this.cam.y);
      this.drawSky(g, cx, cy);
      const sg = R.scene.g;
      sg.clearRect(0, 0, B.W, B.H);
      sg.drawImage(this.bg, -cx, -cy);
      sg.save();
      sg.translate(-cx, -cy);
      this.drawWater(sg, cx, cy);
      for (const o of this.floorObjs) o.drawFloor(sg);
      this.drawGuides(sg);
      // ripples & splashes on the ground
      for (const p of this.particles) {
        if (p.type === 'ripple') {
          const k = p.life / p.max, rr = 1 + Math.round(k * 4);
          sg.fillStyle = B.rgba('#d8ecff', 0.55 * (1 - k));
          sg.fillRect(Math.round(p.x - rr), Math.round(p.y), rr * 2 + 1, 1);
          sg.fillRect(Math.round(p.x - rr + 1), Math.round(p.y - 1), rr * 2 - 1, 1);
          sg.fillRect(Math.round(p.x - rr + 1), Math.round(p.y + 1), rr * 2 - 1, 1);
        } else if (p.type === 'splash') {
          sg.fillStyle = 'rgba(220,235,250,0.6)';
          sg.fillRect(Math.round(p.x - 1), Math.round(p.y - 1), 1, 1); sg.fillRect(Math.round(p.x + 1), Math.round(p.y - 1), 1, 1);
        }
      }
      const list = [];
      for (const o of this.sortObjs) {
        if (o.x !== undefined && (o.x < cx - 48 || o.x > cx + B.W + 48 || o.sortY < cy - 16 || o.sortY > cy + B.H + 80)) continue;
        list.push(o);
      }
      list.push(this.player);
      for (const n of this.npcs) list.push(n);
      list.sort((a, b) => a.sortY - b.sortY);
      for (const o of list) o.draw(sg);
      if (!this.player.hidden) { sg.globalAlpha = 0.3; this.player.drawSprite(sg); sg.globalAlpha = 1; }
      // falling particles drawn in world, before lighting
      for (const p of this.particles) {
        if (p.type === 'drop') { sg.fillStyle = '#bfe6fa'; sg.fillRect(Math.round(p.x), Math.round(p.y), 1, 2); }
        else if (p.type === 'leaf') {
          sg.fillStyle = p.col; const x = Math.round(p.x), y = Math.round(p.y);
          sg.fillRect(x, y, 2, 1); sg.fillRect(x + (Math.sin(this.time * 9 + p.ph) > 0 ? 1 : 0), y + 1, 2, 1);
        }
      }
      sg.restore();
      // rain, clipped to open-air areas
      if (this.def.rain) {
        sg.save();
        sg.beginPath();
        for (const r of this.extRects) if (r.x - cx < B.W && r.x + r.w - cx > 0 && r.y - cy < B.H && r.y + r.h - cy > 0) sg.rect(r.x - cx, r.y - cy, r.w, r.h);
        sg.clip();
        sg.fillStyle = this.def.rain.color || '#c6d4e6';
        sg.globalAlpha = 0.75;
        for (const d of this.drops) { const x = Math.round(d.x), y = Math.round(d.y); sg.fillRect(x, y, 1, 3); sg.fillRect(x - 1, y + 3, 1, 2); }
        sg.globalAlpha = 1;
        sg.restore();
      }
      // ---- lighting ----
      const Lg = R.light.g;
      const a = this.sky.amb;
      Lg.globalCompositeOperation = 'source-over';
      Lg.fillStyle = 'rgb(' + Math.round(a[0] * 255) + ',' + Math.round(a[1] * 255) + ',' + Math.round(a[2] * 255) + ')';
      Lg.fillRect(0, 0, B.W, B.H);
      Lg.globalCompositeOperation = 'lighter';
      const lights = this.lights();
      const warm = this.P.light || '#ffc47a';
      for (const l of lights) {
        const spr = B.Sprites.light(l.r, l.col || warm);
        Lg.globalAlpha = B.clamp(l.a, 0, 1);
        Lg.drawImage(spr, Math.round(l.x - cx - l.r), Math.round(l.y - cy - l.r));
      }
      Lg.globalAlpha = 1;
      Lg.globalCompositeOperation = 'source-over';
      const Mg = R.mask.g;
      Mg.clearRect(0, 0, B.W, B.H);
      Mg.drawImage(R.scene, 0, 0);
      sg.globalCompositeOperation = 'multiply';
      sg.drawImage(R.light, 0, 0);
      sg.globalCompositeOperation = 'destination-in';
      sg.drawImage(R.mask, 0, 0);
      sg.globalCompositeOperation = 'source-over';
      g.drawImage(R.scene, 0, 0);
      // bloom
      g.globalCompositeOperation = 'lighter';
      const night = 1 - (a[0] + a[1] + a[2]) / 3;
      for (const l of lights) {
        const hr = l.kind === 'ring' ? 16 : 9;
        const h = B.Sprites.halo(hr, warm);
        g.globalAlpha = B.clamp(0.25 + night * 0.9, 0, 0.85) * B.clamp(l.a, 0, 1);
        g.drawImage(h, Math.round(l.x - cx - hr), Math.round(l.y - cy - hr));
      }
      g.globalAlpha = 1;
      // sparkles
      for (const p of this.particles) {
        if (p.type !== 'spark') continue;
        const k = 1 - p.life / p.max;
        g.fillStyle = B.rgba('#ffe9a8', k);
        const x = Math.round(p.x - cx), y = Math.round(p.y - cy);
        g.fillRect(x, y, 1, 1);
        if (k > 0.5) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
      }
      g.globalCompositeOperation = 'source-over';
      // interaction prompt
      if (this.target && this.state === 'play' && !this.climbing) {
        const pp = this.target.prompt();
        const bob = Math.round(Math.sin(this.time * 5) * 1.5);
        g.drawImage(B.Sprites.icons.key, Math.round(pp.x - cx - 5), Math.round(pp.y - cy - 12 + bob));
      }
    }
    drawWater(g, cx, cy) {
      if (!this.waterTiles.length) return;
      const P = this.P, t = this.time;
      const refl = B.mix(this.sky.top, P.water, 0.55);
      for (const [tx, ty] of this.waterTiles) {
        const x = tx * T, y = ty * T;
        if (x > cx + B.W || x + T < cx || y > cy + B.H || y + T < cy) continue;
        const topEdge = this.tile(tx, ty - 1) !== '~';
        const y0 = topEdge ? y + 7 : y;
        g.fillStyle = B.rgba(refl, 0.45); g.fillRect(x + (this.tile(tx - 1, ty) !== '~' ? 2 : 0), y0, 16 - (this.tile(tx - 1, ty) !== '~' ? 2 : 0) - (this.tile(tx + 1, ty) !== '~' ? 2 : 0), y + 16 - y0 - (this.tile(tx, ty + 1) !== '~' ? 2 : 0));
        for (let i = 0; i < 3; i++) {
          const sx = x + ((tx * 5 + i * 7 + Math.floor(t * 6 + ty * 3 + i * 2)) % 12) + 2;
          const sy = y0 + 2 + ((i * 5 + ty * 3) % Math.max(1, y + 12 - y0));
          g.fillStyle = B.rgba(P.waterL || '#9fd0e0', 0.5 + 0.3 * Math.sin(t * 3 + i + tx));
          g.fillRect(sx, sy, 3, 1);
        }
      }
    }
    drawGuides(g) {
      const carrying = this.player.carry && this.player.carry.type === 'rug';
      for (const ty in this.saffs) {
        const row = this.saffs[ty];
        const x0 = Math.min(...row.map((r) => r.r.x)), x1 = Math.max(...row.map((r) => r.r.x + r.r.w));
        const y = Number(ty) * T + 15;
        if (this.prevRows[ty]) {
          const fl = this.rowFlash[ty] || 0;
          g.fillStyle = B.rgba(GOLD, 0.45 + 0.1 * Math.sin(this.time * 2) + fl * 0.5);
          g.fillRect(x0 - 2, y + 1, x1 - x0 + 4, 1);
          if (fl > 0) { const sx = x0 + (x1 - x0) * (1 - fl); g.fillStyle = B.rgba('#fff4cc', fl); g.fillRect(Math.round(sx) - 3, y, 7, 2); }
        } else if (carrying) {
          g.fillStyle = B.rgba(GOLD, 0.22);
          for (let x = x0 - 2; x < x1 + 2; x += 4) g.fillRect(x, y + 1, 2, 1);
        }
      }
    }

    // ---------------- HUD ----------------
    drawHUD(g, opts) {
      const F = B.Font, I = B.Sprites.icons, def = this.def;
      opts = opts || {};
      // level name and flag
      const nameW = F.width(def.name);
      const items = ['rugs', 'lamps', 'wudu', 'shoes'].filter((k) => this.hasTask(k));
      // each slot fits its widest label (e.g. "11/11") so two-digit counts never touch the next icon
      const slotW = items.map((k) => { const t = this.units(k)[1]; return Math.max(32, 11 + F.width(t + '/' + t) + 5); });
      const rowW = slotW.reduce((a, b) => a + b, 0) + 14;
      const pw = Math.max(nameW + 28, rowW + 4);
      panel(g, 2, 2, pw, 29);
      g.drawImage(B.Sprites.flags[def.flag], 4, 4);
      F.draw(g, def.name, 26, 6, CREAM, { shadow: SHADOW });
      let x = 5;
      const iconFor = { rugs: 'rug', lamps: 'lamp', wudu: 'drop', shoes: 'shoes' };
      items.forEach((k, i) => {
        const [d, t] = this.units(k);
        const done = d >= t;
        const fl = this.taskFlash && this.taskFlash[k] ? this.taskFlash[k] : 0;
        g.drawImage(I[iconFor[k]], x, 20 - Math.round(fl * 2));
        if (done) g.drawImage(I.check, x + 10, 20);
        else F.draw(g, d + '/' + t, x + 11, 20, CREAM, { shadow: SHADOW });
        x += slotW[i];
      });
      const ready = this.allDone();
      g.globalAlpha = ready ? 1 : 0.45;
      g.drawImage(I.minaret, x, 20);
      g.globalAlpha = 1;
      if (!ready) g.drawImage(I.lock, x + 9, 20);
      else if (Math.sin(this.time * 4) > 0) B.rect(g, x + 4, 18, 1, 1, GOLD);
      // sky clock
      const bx = B.W - 58, by = 3, bw = 40, bh = 14;
      panel(g, bx - 2, by - 1, bw + 4, bh + 12);
      const s = this.sky;
      B.bands(g, bx, by + 1, bw, bh - 2, s.top, s.bot, 2);
      const p = this.progress();
      const sun = def.sunIcon || 'sun';
      const sx = Math.round(bx + 3 + p * (bw - 7)), sy = Math.round(by + 3 + Math.sin(p * Math.PI) * -1 + (sun === 'sun' ? p * 7 : (1 - p) * 7));
      if (sun === 'sun') { B.circle(g, sx, sy + 2, 2, p > 0.8 ? '#f2a35a' : '#ffe39a'); }
      else { B.circle(g, sx, sy + 2, 2, '#f4f1e2'); B.circle(g, sx + 1, sy + 1, 2, s.top); }
      B.rect(g, bx, by + bh - 3, bw, 2, '#1d1712');
      const left = Math.max(0, this.limit - this.elapsed);
      const mm = Math.floor(left / 60), ss = Math.floor(left % 60);
      F.draw(g, mm + ':' + (ss < 10 ? '0' : '') + ss, bx + bw / 2, by + bh + 1, left < 20 ? '#ffd38a' : CREAM, { shadow: SHADOW, align: 'center' });
      // pause & mute buttons
      panel(g, B.W - 15, 2, 13, 12); g.drawImage(I.pause, B.W - 13, 4);
      panel(g, B.W - 15, 16, 13, 12); g.drawImage(B.Audio.muted ? I.soundOff : I.soundOn, B.W - 13, 17);
      // prompt or hint
      if (!opts.noPrompt) {
        if (this.target && !this.climbing) {
          const label = this.targetLabel;
          const w = F.width(label) + 18;
          panel(g, Math.round(B.W / 2 - w / 2), B.H - 17, w, 14);
          g.drawImage(I.key, Math.round(B.W / 2 - w / 2) + 3, B.H - 16);
          F.draw(g, label, Math.round(B.W / 2 - w / 2) + 16, B.H - 14, CREAM, { shadow: SHADOW });
        } else if (this.hintLabel && !this.climbing) {
          F.draw(g, this.hintLabel, B.W / 2, B.H - 14, DIM, { outline: SHADOW, align: 'center' });
        }
      }
      // toast
      if (this.toasts.length) {
        const t = this.toasts[0];
        const a = Math.min(1, t.t * 4, (t.dur - t.t) * 3);
        const w = F.width(t.text) + 12;
        g.globalAlpha = a;
        panel(g, Math.round(B.W / 2 - w / 2), 38, w, 14);
        F.draw(g, t.text, B.W / 2, 41, '#fff1cf', { shadow: SHADOW, align: 'center' });
        g.globalAlpha = 1;
      }
    }
  }

  const DONE_TEXT = {
    rugs: 'The saffs are straight.',
    lamps: 'Every lamp is glowing.',
    wudu: 'The wudu water is ready.',
    shoes: 'The shoes are neatly racked.',
  };

  function panel(g, x, y, w, h) {
    g.fillStyle = 'rgba(22,15,13,0.62)';
    g.fillRect(x + 1, y, w - 2, h);
    g.fillRect(x, y + 1, w, h - 2);
    g.fillStyle = 'rgba(255,236,200,0.10)';
    g.fillRect(x + 1, y, w - 2, 1);
  }

  B.World = { Level, Obj, Decor, panel, TASKS, CREAM, SHADOW, DIM, GOLD, GREEN, rt };
})();
