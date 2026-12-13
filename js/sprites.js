/* Before the Adhan — procedurally drawn sprites: the caretaker, worshippers, items, icons, flags, lights. */
'use strict';
(function () {
  const B = window.BTA;
  const S = {};

  // ---------------- the caretaker (khadim) ----------------
  const HEAD_FRONT = [
    '....wwwwww....',
    '..wwwwwwwwww..',
    '.wwwwwwwwwwww.',
    '.wwpwpwwpwpww.',
    '.WWWWWWWWWWWW.',
    '..dssssssssd..',
    '..dbbssssbbd..',
    '.sdsessssesds.',
    '.SssessssessS.',
    '..scsssssscs..',
    '..sssmssmsss..',
    '..BsssmmsssB..',
    '...BBssssBB...',
    '....BBBBBB....',
  ];
  const HEAD_FRONT_BLINK = HEAD_FRONT.slice();
  HEAD_FRONT_BLINK[7] = '.sdssssssssds.';
  HEAD_FRONT_BLINK[8] = '.SseesssseesS.';
  const HEAD_BACK = [
    '....wwwwww....',
    '..wwwwwwwwww..',
    '.wwwwwwwwwwww.',
    '.wwpwpwwpwpww.',
    '.WWWWWWWWWWWW.',
    '..dddddddddd..',
    '..dddddddddd..',
    '.sdddddddddds.',
    '.SddddddddddS.',
    '..dddddddddd..',
    '...dSSSSSSd...',
    '....SSSSSS....',
  ];
  const HEAD_SIDE = [
    '....wwwwww....',
    '..wwwwwwwwww..',
    '.wwwwwwwwwwww.',
    '.wpwwpwwpwwpw.',
    '.WWWWWWWWWWWW.',
    '.sssssssdddd..',
    '.sbbssssdddd..',
    '.ssesssSsddd..',
    'sssesssSsddd..',
    '.scssssssdd...',
    '.mmssssssd....',
    '.BsssssBB.....',
    '..BBBBBB......',
  ];
  const HEAD_SIDE_BLINK = HEAD_SIDE.slice();
  HEAD_SIDE_BLINK[7] = '.ssssssSsddd..';
  HEAD_SIDE_BLINK[8] = 'sseesssSsddd..';

  const C = {
    w: '#f6f2e6', W: '#d3c8b0', p: '#c9a45a', d: '#2e2019', b: '#3a261a', e: '#1b1210',
    s: '#c08355', S: '#9a6140', c: '#d4785b', m: '#7a3627', B: '#4a3225',
    T: '#efe8d8', U: '#cdbfa5', V: '#a8977c', L: '#d6ccb8', f: '#704a32', F: '#47301f', g: '#c99f4a',
    k: '#2a1a14',
  };
  S.CARETAKER_COLORS = C;

  function sprite(dir, pose, frame, blink) {
    const cv = B.canvas(24, 32);
    const g = cv.g;
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const moving = pose === 'walk' || pose === 'carry';
    let bob = 0;
    if (moving && (frame === 1 || frame === 3)) bob = -1;
    let headBob = bob;
    if (pose === 'idle' && frame === 1) headBob = 1;
    const y0 = bob;
    const side = dir === 'left' || dir === 'right';
    const back = dir === 'up';

    // ----- legs & feet (never bob) -----
    const step = moving ? frame : 0;
    if (!side) {
      R(8, 26, 3, 3, C.L); R(13, 26, 3, 3, C.L);
      const foot = (x, lifted) => {
        if (lifted) { R(x, 29, 3, 1, C.F); return; }
        if (back) { R(x, 29, 3, 1, C.f); R(x, 30, 3, 1, C.F); }
        else { R(x, 29, 3, 1, C.s); R(x + 1, 29, 1, 1, C.f); R(x, 30, 3, 1, C.F); }
      };
      foot(8, step === 1); foot(13, step === 3);
    } else {
      if (step === 0 || step === 2) {
        R(10, 26, 4, 3, C.L);
        R(8, 29, 1, 1, C.s); R(9, 29, 4, 1, C.f); R(8, 30, 6, 1, C.F);
      } else {
        const fx = step === 1 ? 5 : 6, bx = step === 1 ? 13 : 12;
        R(fx + 2, 26, 3, 3, C.L); R(bx, 26, 3, 3, C.L);
        R(fx, 29, 1, 1, C.s); R(fx + 1, 29, 4, 1, C.f); R(fx, 30, 6, 1, C.F);
        R(bx + 1, 29, 3, 1, C.f); R(bx, 30, 5, 1, C.F);
      }
    }

    // ----- torso -----
    if (!side) {
      R(7, 16 + y0, 10, 10, C.T);
      R(6, 26 + y0, 12, 3, C.T);
      R(15, 17 + y0, 2, 9, C.U); R(16, 26 + y0, 2, 3, C.U);
      R(6, 28 + y0, 12, 1, C.U);
      if (!back) {
        R(10, 16 + y0, 4, 1, C.S); R(11, 17 + y0, 2, 1, C.S);
        R(9, 16 + y0, 1, 1, C.U); R(14, 16 + y0, 1, 1, C.U);
        R(12, 18 + y0, 1, 6, C.U);
        R(11, 19 + y0, 1, 1, C.g); R(11, 22 + y0, 1, 1, C.g);
        R(7, 27 + y0, 10, 1, C.U); // embroidered hem line
        for (let x = 7; x < 17; x += 2) R(x, 27 + y0, 1, 1, C.g);
      } else {
        R(10, 14, 4, 2, C.S); // neck
        R(11, 17 + y0, 1, 9, C.U);
      }
    } else {
      R(9, 15, 3, 1, C.S);
      R(8, 16 + y0, 8, 10, C.T);
      const wide = moving && (frame === 1 || frame === 3);
      if (wide) R(6, 26 + y0, 12, 3, C.T); else R(7, 26 + y0, 10, 3, C.T);
      R(14, 17 + y0, 2, 9, C.U); R(wide ? 16 : 15, 26 + y0, 2, 3, C.U);
      R(wide ? 6 : 7, 28 + y0, wide ? 12 : 10, 1, C.U);
      R(8, 16 + y0, 2, 1, C.S);
      R(9, 17 + y0, 1, 5, C.U);
    }

    // ----- head -----
    let rows;
    if (back) rows = HEAD_BACK;
    else if (side) rows = blink ? HEAD_SIDE_BLINK : HEAD_SIDE;
    else rows = blink ? HEAD_FRONT_BLINK : HEAD_FRONT;
    B.grid(g, rows, C, 5, 2 + headBob);

    // ----- arms -----
    const arm = (x0, ya, x1, yb, col, shade, handCol) => {
      // thick (2px) arm from shoulder to wrist, then a 2x2 hand
      const n = Math.max(Math.abs(x1 - x0), Math.abs(yb - ya), 1);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(B.lerp(x0, x1, i / n)), y = Math.round(B.lerp(ya, yb, i / n));
        R(x, y, 2, 1, col);
        R(x + 1, y, 1, 1, shade);
      }
      R(x1, yb + 1, 2, 2, handCol);
    };
    if (!side) {
      const Ls = [5, 17 + y0], Rs = [17, 17 + y0];
      let lh = [5, 24 + y0], rh = [17, 24 + y0];
      if (pose === 'walk' && frame === 1) { lh = [5, 23 + y0]; rh = [17, 25 + y0]; }
      if (pose === 'walk' && frame === 3) { lh = [5, 25 + y0]; rh = [17, 23 + y0]; }
      if (pose === 'carry') {
        if (back) { R(5, 17 + y0, 2, 5, C.T); R(6, 17 + y0, 1, 5, C.U); R(17, 17 + y0, 2, 5, C.U); }
        else { arm(5, 17 + y0, 8, 20 + y0, C.T, C.U, C.s); arm(17, 17 + y0, 14, 20 + y0, C.U, C.V, C.S); }
      } else if (pose === 'interact') {
        if (back) {
          const hy = frame ? 8 : 10;
          arm(5, 16 + y0, 4, hy, C.T, C.U, C.s); arm(17, 16 + y0, 18, hy, C.U, C.V, C.S);
          R(4, hy - 1, 2, 2, C.s); R(18, hy - 1, 2, 2, C.S);
        } else {
          const hy = frame ? 15 : 17;
          arm(5, 17 + y0, 8, hy + y0, C.T, C.U, C.s); arm(17, 17 + y0, 14, hy + y0, C.U, C.V, C.S);
        }
      } else if (pose === 'adhan') {
        arm(5, 17 + y0, 4, 11 + y0, C.T, C.U, C.s); arm(17, 17 + y0, 18, 11 + y0, C.U, C.V, C.S);
        R(4, 9 + y0, 2, 2, C.s); R(18, 9 + y0, 2, 2, C.S);
      } else {
        arm(Ls[0], Ls[1], lh[0], lh[1], C.T, C.U, C.s);
        arm(Rs[0], Rs[1], rh[0], rh[1], C.U, C.U, C.S);
      }
      R(6, 16 + y0, 1, 1, C.T); R(17, 16 + y0, 1, 1, C.U);
    } else {
      const sh = [11, 17 + y0];
      let hand = [11, 24 + y0];
      if (pose === 'walk' && frame === 1) hand = [8, 23 + y0];
      if (pose === 'walk' && frame === 3) hand = [14, 23 + y0];
      if (pose === 'carry') hand = [6, 19 + y0];
      if (pose === 'interact') hand = frame ? [4, 15 + y0] : [5, 19 + y0];
      if (pose === 'carry' || pose === 'interact') R(hand[0] + 2, hand[1] + 2, 1, 1, C.S); // far hand peeking
      arm(sh[0], sh[1], hand[0], hand[1], C.T, C.U, C.s);
    }
    B.outline(cv, C.k);
    return cv;
  }

  // Build all frames. Keys: dir|pose|frame|blink
  S.buildCaretaker = function () {
    const frames = {};
    const poses = { idle: 2, walk: 4, carry: 4, interact: 2, adhan: 1 };
    for (const dir of ['down', 'up', 'left']) {
      for (const pose in poses) {
        if (pose === 'adhan' && dir !== 'down') continue;
        for (let f = 0; f < poses[pose]; f++) {
          for (const bl of [0, 1]) {
            if (bl && dir === 'up') continue;
            const key = dir + '|' + pose + '|' + f + '|' + bl;
            frames[key] = sprite(dir, pose, f, !!bl);
            if (dir === 'left') frames['right|' + pose + '|' + f + '|' + bl] = B.flipH(frames[key]);
          }
        }
      }
    }
    S.caretaker = frames;
  };
  S.caretakerFrame = function (dir, pose, frame, blink) {
    if (dir === 'up') blink = 0;
    if (pose === 'adhan') dir = 'down';
    return S.caretaker[dir + '|' + pose + '|' + frame + '|' + (blink ? 1 : 0)] || S.caretaker['down|idle|0|0'];
  };

  // ---------------- worshippers (soft, simple, seen from behind) ----------------
  const W_ROBES = ['#cfd6d6', '#c3cbb9', '#d8cdb8', '#b9c1cc', '#e2ddd0', '#c9c0b0', '#b6c4bd'];
  const W_SCARF = ['#8f7f9c', '#6f8f8b', '#ad8f7e', '#7e889e', '#9a8a6f', '#8a6f78'];
  const wCache = {};
  S.worshipper = function (type, colorIdx, frame) {
    const key = type + colorIdx + '_' + frame;
    if (wCache[key]) return wCache[key];
    const cv = B.canvas(20, 28), g = cv.g;
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const robe = type === 'hijab' ? W_SCARF[colorIdx % W_SCARF.length] : W_ROBES[colorIdx % W_ROBES.length];
    const robeS = B.shade(robe, 0.84);
    const skin = ['#b07b55', '#8f5f40', '#c99a72', '#7a5038'][colorIdx % 4];
    // feet
    const fo = frame === 1 ? 1 : frame === 2 ? -1 : 0;
    R(6, 25 + (fo > 0 ? -1 : 0), 3, 2, '#5b4636'); R(11, 25 + (fo < 0 ? -1 : 0), 3, 2, '#5b4636');
    // body
    R(5, 11, 10, 14, robe); R(4, 18, 12, 7, robe);
    R(12, 12, 3, 13, robeS); R(13, 18, 3, 7, robeS);
    // arms
    R(3, 12, 2, 9, robe); R(15, 12, 2, 9, robeS);
    // head
    if (type === 'hijab') {
      B.circle(g, 10, 7, 5, robe); R(5, 8, 10, 6, robe); R(11, 4, 4, 9, robeS);
    } else {
      R(8, 10, 4, 2, skin);
      B.circle(g, 10, 6, 4, type === 'scarf' ? '#f1ede4' : '#2f2620');
      if (type === 'kufi') { R(6, 2, 9, 4, '#f1ede4'); R(7, 1, 7, 1, '#f1ede4'); }
      if (type === 'scarf') { R(5, 6, 10, 7, '#f1ede4'); R(12, 3, 3, 10, '#d9d3c6'); }
      R(5, 6, 1, 2, skin); R(15, 6, 1, 2, skin);
    }
    B.outline(cv, B.shade(robe, 0.55));
    return (wCache[key] = cv);
  };

  // ---------------- items ----------------
  S.items = {};
  S.buildItems = function (pal) {
    const rugA = pal.rug, rugB = pal.rugBorder, rugD = pal.rugDark;
    // rolled rug, 18x7
    const roll = B.canvas(18, 7), g = roll.g;
    B.rect(g, 3, 1, 14, 5, rugA);
    B.rect(g, 3, 1, 14, 1, B.mix(rugA, '#ffffff', 0.25));
    B.rect(g, 3, 5, 14, 1, rugD);
    B.rect(g, 7, 1, 1, 5, rugB); B.rect(g, 12, 1, 1, 5, rugB);
    B.ellipse(g, 3, 3, 2, 2, rugB);
    B.px(g, 3, 3, rugD); B.px(g, 2, 3, rugA); B.px(g, 3, 2, rugA);
    B.rect(g, 17, 2, 1, 3, '#e8dcc0'); // fringe
    B.outline(roll, '#2a1a14');
    S.items.rug = roll;
    // bucket (full / empty) 9x9
    const mk = (full) => {
      const c = B.canvas(10, 10), q = c.g;
      B.line(q, 2, 3, 4, 0, '#6d6d72'); B.line(q, 4, 0, 6, 0, '#6d6d72'); B.line(q, 6, 0, 8, 3, '#6d6d72');
      B.rect(q, 1, 3, 9, 1, '#9fa3a8');
      B.rect(q, 2, 4, 7, 5, '#8b8f95'); B.rect(q, 7, 4, 2, 5, '#6f7378'); B.rect(q, 2, 5, 7, 1, '#a9adb2');
      if (full) { B.rect(q, 2, 3, 7, 1, '#6fb6d8'); B.px(q, 4, 3, '#d4f0ff'); }
      B.outline(c, '#2a1a14');
      return c;
    };
    S.items.bucket = mk(true);
    S.items.bucketEmpty = mk(false);
    // pair of sandals (seen from the front-top), 9x5
    const sh = B.canvas(10, 6), q = sh.g;
    for (const x of [1, 6]) {
      B.rect(q, x, 1, 3, 4, '#b98a5c'); B.rect(q, x, 2, 3, 1, '#5a3a26'); B.rect(q, x, 4, 3, 1, '#8a6040');
    }
    B.outline(sh, '#2a1a14');
    S.items.shoes = sh;
    S.items.shoesAlt = (function () {
      const c = B.canvas(10, 6), r = c.g;
      for (const x of [1, 6]) { B.rect(r, x, 1, 3, 4, '#3f4a5a'); B.rect(r, x, 1, 3, 1, '#6a7890'); B.rect(r, x, 4, 3, 1, '#e8e2d4'); }
      B.outline(c, '#1d1a18');
      return c;
    })();
  };

  // ---------------- HUD icons (9x9) ----------------
  const ICONS = {
    rug: [['.ggggggg.', '.grrrrrg.', '.grrdrrg.', '.grdrdrg.', '.grdrdrg.', '.grrrrrg.', '.grrrrrg.', '.ggggggg.', '.f.f.f.f.'],
      { g: '#e0b155', r: '#b33a32', d: '#6e1d1d', f: '#efe4cc' }],
    lamp: [['....k....', '...kkk...', '..kyyyk..', '..kyoyk..', '..kyoyk..', '..kyyyk..', '...kkk...', '....k....', '.........'],
      { k: '#c9a14a', y: '#f6d68a', o: '#ff9b3d' }],
    drop: [['....b....', '....b....', '...bbb...', '..bbbbb..', '..bblbb..', '.bbblbbb.', '.bbbbbbb.', '..bbbbb..', '...bbb...'],
      { b: '#5aa9d6', l: '#d8f0ff' }],
    shoes: [['.........', '.bb...bb.', 'bssb.bssb', 'bffb.bffb', 'bssb.bssb', 'bssb.bssb', '.bb...bb.', '.........', '.........'],
      { b: '#6f4a30', s: '#d0a473', f: '#4a2f20' }],
    minaret: [['....y....', '...www...', '...www...', '..wwwww..', '...wdw...', '...www...', '...wdw...', '..wwwww..', '..wwdww..'],
      { w: '#eadfc4', d: '#6b4a35', y: '#e0b155' }],
    check: [['.........', '.......g.', '......gg.', '.g...gg..', '.gg.gg...', '..ggg....', '...g.....', '.........', '.........'],
      { g: '#a9e07a' }],
    lock: [['...kkk...', '..k...k..', '..k...k..', '.kkkkkkk.', '.kyyyyyk.', '.kyykyyk.', '.kyykyyk.', '.kyyyyyk.', '.kkkkkkk.'],
      { k: '#3a2a20', y: '#c9a14a' }],
    soundOn: [['....k....', '...kk..k.', 'kkkkk.k..', 'kkkkk..k.', 'kkkkk.k..', 'kkkkk..k.', '...kk....', '....k....', '.........'],
      { k: '#f3e8d2' }],
    soundOff: [['....k....', '...kk....', 'kkkkk.k.k', 'kkkkk..k.', 'kkkkk.k.k', 'kkkkk....', '...kk....', '....k....', '.........'],
      { k: '#f3e8d2' }],
    pause: [['.........', '.kk..kk..', '.kk..kk..', '.kk..kk..', '.kk..kk..', '.kk..kk..', '.kk..kk..', '.........', '.........'],
      { k: '#f3e8d2' }],
    leaf: [['.......g.', '.....ggg.', '...ggGg..', '..gGgg...', '.gGgg....', '.Ggg.....', 'G........', '.........', '.........'],
      { g: '#7aa04a', G: '#4d6e2c' }],
  };
  S.icons = {};
  S.buildIcons = function () {
    for (const k in ICONS) {
      const [rows, map] = ICONS[k];
      const c = B.canvas(9, 9);
      B.grid(c.g, rows, map, 0, 0);
      S.icons[k] = c;
    }
    // key-cap prompt
    const kc = B.canvas(11, 12), g = kc.g;
    B.rect(g, 1, 0, 9, 11, '#2a1a14');
    B.rect(g, 0, 1, 11, 9, '#2a1a14');
    B.rect(g, 1, 1, 9, 9, '#f3e8d2');
    B.rect(g, 1, 9, 9, 1, '#c9b89a');
    B.Font.draw(g, 'E', 3, 2, '#2a1a14');
    S.icons.key = kc;
  };

  // ---------------- flags (18x12) ----------------
  S.flags = {};
  S.buildFlags = function () {
    const mk = (fn) => { const c = B.canvas(18, 12); fn(c.g); return c; };
    S.flags.BD = mk((g) => { B.rect(g, 0, 0, 18, 12, '#006a4e'); B.circle(g, 8, 6, 4, '#f42a41'); });
    S.flags.TH = mk((g) => {
      B.rect(g, 0, 0, 18, 12, '#a51931'); B.rect(g, 0, 2, 18, 8, '#f4f5f8'); B.rect(g, 0, 4, 18, 4, '#2d2a4a');
    });
    const crescent = (g, cx, cy, r, off, fg, bg, dx, dy) => {
      B.circle(g, cx, cy, r, fg); B.circle(g, cx + (dx || 1) * off, cy + (dy || 0) * off, r - 1, bg);
    };
    const star = (g, x, y, c) => { B.rect(g, x - 1, y, 3, 1, c); B.rect(g, x, y - 1, 1, 3, c); };
    S.flags.TR = mk((g) => { B.rect(g, 0, 0, 18, 12, '#e30a17'); crescent(g, 7, 6, 4, 1, '#ffffff', '#e30a17'); star(g, 12, 6, '#ffffff'); });
    S.flags.ES = mk((g) => {
      B.rect(g, 0, 0, 18, 12, '#aa151b'); B.rect(g, 0, 3, 18, 6, '#f1bf00');
      B.rect(g, 4, 4, 3, 4, '#ad1519'); B.rect(g, 5, 5, 1, 2, '#c8a000');
    });
    S.flags.PK = mk((g) => {
      B.rect(g, 0, 0, 18, 12, '#01411c'); B.rect(g, 0, 0, 5, 12, '#ffffff');
      crescent(g, 11, 6, 4, 1, '#ffffff', '#01411c', 1, -1); star(g, 14, 4, '#ffffff');
    });
    S.flags.SA = mk((g) => {
      B.rect(g, 0, 0, 18, 12, '#006c35');
      // stylised (not literal) inscription strokes and sword, as on small flag renderings
      const w = '#ffffff';
      B.rect(g, 4, 3, 2, 1, w); B.rect(g, 7, 2, 1, 3, w); B.rect(g, 9, 3, 3, 1, w); B.rect(g, 13, 2, 1, 3, w); B.rect(g, 5, 5, 8, 1, w);
      B.rect(g, 4, 8, 10, 1, w); B.rect(g, 12, 7, 1, 3, w);
    });
    for (const k in S.flags) {
      const c = S.flags[k];
      const o = B.canvas(20, 14); o.g.fillStyle = '#1a1210'; o.g.fillRect(0, 0, 20, 14); o.g.drawImage(c, 1, 1);
      S.flags[k] = o;
    }
  };

  // ---------------- light sprites (banded radial) ----------------
  const lightCache = {};
  S.light = function (r, color) {
    const key = r + color;
    if (lightCache[key]) return lightCache[key];
    const c = B.canvas(r * 2 + 1, r * 2 + 1), g = c.g;
    const [cr, cg, cb] = B.rgb(color);
    const id = g.createImageData(c.width, c.height);
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const d = Math.hypot(x - r, y - r) / r;
        if (d >= 1) continue;
        let v = d < 0.3 ? 1 : d < 0.55 ? 0.72 : d < 0.8 ? 0.42 : 0.17;
        // ordered dither on band edges for a soft but pixel-crisp falloff
        const m = ((x & 1) + ((y & 1) << 1));
        const edge = [0.3, 0.55, 0.8, 1].find((b) => d < b);
        if (edge - d < 0.05 && m % 3 === 0) v *= 0.75;
        const i = (y * c.width + x) * 4;
        id.data[i] = cr * v; id.data[i + 1] = cg * v; id.data[i + 2] = cb * v; id.data[i + 3] = 255;
      }
    }
    g.putImageData(id, 0, 0);
    return (lightCache[key] = c);
  };
  // soft additive halo for bloom
  S.halo = function (r, color) {
    const key = 'h' + r + color;
    if (lightCache[key]) return lightCache[key];
    const c = B.canvas(r * 2 + 1, r * 2 + 1);
    const [cr, cg, cb] = B.rgb(color);
    const id = c.g.createImageData(c.width, c.height);
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const d = Math.hypot(x - r, y - r) / r;
        if (d >= 1) continue;
        const v = d < 0.35 ? 0.55 : d < 0.7 ? 0.28 : 0.1;
        const i = (y * c.width + x) * 4;
        id.data[i] = cr; id.data[i + 1] = cg; id.data[i + 2] = cb; id.data[i + 3] = 255 * v;
      }
    }
    c.g.putImageData(id, 0, 0);
    return (lightCache[key] = c);
  };

  S.init = function () {
    S.buildCaretaker();
    S.buildIcons();
    S.buildFlags();
  };
  B.Sprites = S;
})();
