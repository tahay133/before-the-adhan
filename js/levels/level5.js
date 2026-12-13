/* Level 5 — Badshahi Mosque, Lahore, Pakistan.
   Twist: dusty gusts sweep the vast courtyard and push the rugs out of line. */
'use strict';
(function () {
  const B = window.BTA, T = 16;
  const A = () => B.Art;
  B.LEVELS = B.LEVELS || [];

  const MARBLE = '#efe8dc';
  const pal = {
    hallFloor: 'marble', hallA: '#ece6da', hallB: '#e2dbcd', hallLine: '#c2b9a8', vein: '#d6cec0',
    courtFloor: 'sandstone', courtA: '#b8644a', courtB: '#ad5b42', courtLine: '#9c4e3a',
    doorFloor: 'marble', threshold: '#8a4434',
    stepA: '#a85a42', stepB: '#94503a', stepL: '#c47458',
    wallTop: '#b35a40', wallTopL: '#cf7556', wallTopD: '#7e3826',
    faceStyle: 'blocks', face: '#b5553c', faceAlt: '#a94e37', mortar: '#8a3c2a', cornice: MARBLE, plinth: '#8a3c2a',
    niche: '#7a2e20', nicheFrame: MARBLE, archType: 'pointed', archK: 0.7,
    mihrabFrame: '#d8cfc0', mihrabPanel: '#f2ede4', mihrabTrim: '#c9a24a', mihrabNiche: '#8a7c68', mihrabBand: '#b5553c',
    water: '#4a7e8e', waterL: '#b8dce4', rim: MARBLE, poolWall: '#3a6070',
    rug: '#2a6e6a', rugDark: '#174442', rugBorder: '#e8c878', rugField: '#348480', fringe: '#efe6d2',
    lampStyle: 'brass', lampMetal: '#c9a54e', lampDark: '#6e5426', glassOff: '#4f4a3e', light: '#ffc078', chain: '#4a3a2a',
    wood: '#6e4630', woodD: '#45291b', woodL: '#8e6040',
    tapMetal: '#c8b070', pump: '#c4bcae',
    door: '#5a3424', doorFrame: '#3a2018',
  };
  const white = { base: '#efe9df', light: '#ffffff', shade: '#cfc6b8' };
  const tower = { body: '#b5553c', shade: '#943f2b', trim: MARBLE, band: MARBLE, dome: '#efe9df', domeS: '#cfc6b8', finial: '#d8b860' };

  // a bulbous Mughal dome of white marble
  function onion(g, cx, by, rx, h, C) {
    for (let y = 0; y <= h; y++) {
      const t = y / h;
      const w = Math.round(t < 0.35 ? rx * (0.84 + 0.16 * Math.sin((t / 0.35) * Math.PI / 2)) : rx * Math.pow(Math.cos(((t - 0.35) / 0.65) * Math.PI / 2), 0.85));
      const row = by - y;
      g.fillStyle = C.base; g.fillRect(cx - w, row, 2 * w + 1, 1);
      const sx = cx + Math.round(w * 0.3);
      g.fillStyle = C.shade; g.fillRect(sx, row, cx + w - sx + 1, 1);
      if (t > 0.1 && t < 0.8 && w > 2) { g.fillStyle = C.light; g.fillRect(cx - Math.round(w * 0.6), row, Math.max(1, Math.round(w * 0.2)), 1); }
    }
    B.rect(g, cx, by - h - 6, 1, 6, '#d8b860'); B.rect(g, cx - 1, by - h - 3, 3, 1, '#d8b860'); B.px(g, cx, by - h - 7, '#d8b860');
  }
  // a small domed kiosk (chhatri) on the roofline
  function chhatri(g, x, by) {
    B.rect(g, x - 4, by - 6, 1, 6, MARBLE); B.rect(g, x + 4, by - 6, 1, 6, MARBLE);
    B.rect(g, x - 5, by - 7, 11, 1, MARBLE);
    onion(g, x, by - 7, 4, 5, white);
  }
  function drawTower(g, o) {
    const x = o.x, base = o.y - 32;
    B.rect(g, x - 9, base - 6, 19, 22, '#b35a40'); B.rect(g, x + 3, base - 6, 7, 22, '#943f2b');
    B.rect(g, x - 10, base - 7, 21, 2, MARBLE);
    A().minaret(g, x, base - 6, o.data.h || 90, 'mughal', tower);
  }

  const theme = {
    backdrop(g, L) {
      const w = L.pw, cx = 18 * T;
      // trees of the old city beyond the walls
      for (let i = 0; i < 12; i++) { const x = 10 + i * 50 + (i % 3) * 9; B.circle(g, x, 40, 9 + (i % 3) * 2, '#55703a'); B.circle(g, x - 2, 38, 6, '#6a8848'); }
      // the long roof of the prayer hall with its marble kiosks and corner minarets
      B.rect(g, 24, 36, w - 48, 14, '#b0503a'); B.rect(g, 24, 36, w - 48, 1, MARBLE); B.rect(g, 24, 39, w - 48, 1, '#8a3c2a');
      for (let x = 60; x < w - 50; x += 40) if (Math.abs(x - cx) > 96) chhatri(g, x, 36);
      for (const x of [36, w - 36]) A().minaret(g, x, 48, 30, 'mughal', tower);
      // three white marble domes on red sandstone drums
      for (const s of [-1, 1]) {
        B.rect(g, cx + s * 70 - 13, 33, 27, 5, '#b5553c'); B.rect(g, cx + s * 70 - 13, 33, 27, 1, MARBLE);
        onion(g, cx + s * 70, 33, 14, 17, white);
      }
      B.rect(g, cx - 23, 30, 47, 8, '#b5553c'); B.rect(g, cx - 23, 30, 47, 1, MARBLE); B.rect(g, cx - 23, 34, 47, 1, MARBLE);
      onion(g, cx, 30, 23, 23, white);
    },
    sky(g, L, cx, cy) {
      // kites over Lahore, tugged by the wind
      const t = L.time, wn = L.windNow;
      const kites = [[90, 14, '#e8483a'], [250, 8, '#f2c23a'], [430, 18, '#3a8ae8'], [520, 6, '#e85aa8']];
      for (let i = 0; i < kites.length; i++) {
        const [kx, ky, col] = kites[i];
        const x = Math.round(kx - cx * 0.35 + Math.sin(t * 0.9 + i) * 3 + wn * 8), y = Math.round(ky - cy * 0.6 + Math.cos(t * 1.3 + i * 2) * 2);
        if (x < -10 || x > B.W + 10 || y < -10 || y > B.H) continue;
        g.fillStyle = col;
        g.fillRect(x, y - 3, 1, 1); g.fillRect(x - 1, y - 2, 3, 1); g.fillRect(x - 2, y - 1, 5, 1); g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y + 1, 1, 1);
        g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x, y - 2, 1, 3);
        g.fillStyle = 'rgba(60,50,60,0.45)';
        for (let k = 1; k < 6; k++) g.fillRect(x + Math.round(Math.sin(t * 3 + k + i) * 1.5) - Math.round(wn * k), y + 1 + k * 2, 1, 1);
      }
    },
    wallTop(g, x, y, tx, ty, L) {
      const P = pal;
      B.rect(g, x, y, 16, 16, P.wallTop);
      if (L.tile(tx, ty - 1) !== '#') B.rect(g, x, y, 16, 2, P.wallTopL);
      if (L.tile(tx, ty + 1) !== '#') B.rect(g, x, y + 13, 16, 3, P.wallTopD);
      if (L.tile(tx - 1, ty) !== '#' && L.tile(tx - 1, ty) !== '=') B.rect(g, x, y, 1, 16, P.wallTopD);
      if (L.tile(tx + 1, ty) !== '#' && L.tile(tx + 1, ty) !== '=') B.rect(g, x + 15, y, 1, 16, P.wallTopD);
      if (ty === 3 || ty === 9) {
        // white marble merlons (kanguras) along the parapet
        for (const k of [2, 10]) { B.rect(g, x + k, y + 3, 4, 3, MARBLE); B.rect(g, x + k + 1, y + 2, 2, 1, MARBLE); B.rect(g, x + k, y + 6, 4, 1, '#c9bfae'); }
      } else if (L.tile(tx - 1, ty) === '#' && L.tile(tx + 1, ty) === '#') {
        B.rect(g, x, y + 7, 16, 1, '#c86a4c');
      }
      return true;
    },
    niche(g, x, y, w, h, L, tx) {
      if (tx >= 16 && tx <= 18) return;
      B.rect(g, x + 5, y + 4, 22, 26, '#a94e37');
      A().archFrame(g, x + 9, y + 7, 14, h - 11, 'pointed', MARBLE, '#7a2e20', 0.7);
      B.rect(g, x + 5, y + 4, 22, 1, MARBLE); B.rect(g, x + 5, y + 4, 1, 26, MARBLE); B.rect(g, x + 26, y + 4, 1, 26, MARBLE);
      B.px(g, x + 16, y + 14, '#e8c878');
    },
    smallNiche(g, x, y, L, tx) {
      if (tx === 34) return;
      A().archFrame(g, x + 5, y + 4, 7, 10, 'pointed', MARBLE, '#5a2418', 0.7);
    },
    decor(g, L) {
      const cx = 18 * T;
      A().mihrab(g, cx - 14, 4 * T + 1, 28, 31, pal);
      // white marble frame of the great central portal (pishtaq) facing the courtyard
      const y0 = 9 * T, x0 = cx - 40;
      B.rect(g, x0, y0, 80, 3, MARBLE); B.rect(g, x0, y0 + 3, 80, 1, '#c9bfae');
      B.rect(g, x0, y0, 3, 32, MARBLE); B.rect(g, x0 + 77, y0, 3, 32, MARBLE);
      for (const dx of [6, 70]) { B.rect(g, x0 + dx, y0 + 7, 4, 10, '#7a2e20'); B.rect(g, x0 + dx, y0 + 7, 4, 1, MARBLE); }
    },
    column() { return B.canvas(1, 1); },
  };

  const W = 36;
  const map = ['', '', ''].map(() => ' '.repeat(W));
  map.push('#'.repeat(W));
  map.push('#' + '='.repeat(W - 2) + '#', '#' + '='.repeat(W - 2) + '#');
  for (let r = 6; r <= 8; r++) map.push('#' + '.'.repeat(W - 2) + '#');
  map.push('#'.repeat(16) + 'dddd' + '#'.repeat(16));
  map.push('#' + '='.repeat(15) + 'dddd' + '='.repeat(15) + '#');
  for (let r = 11; r <= 25; r++) map.push(r >= 18 && r <= 20 ? '#' + ','.repeat(14) + '~'.repeat(6) + ','.repeat(14) + '#' : '#' + ','.repeat(W - 2) + '#');
  map.push('#'.repeat(16) + '____' + '#'.repeat(16), '#'.repeat(16) + '____' + '#'.repeat(16));

  B.LEVELS[4] = {
    id: 'badshahi',
    name: 'Badshahi Mosque',
    short: 'Badshahi',
    place: 'Lahore, Pakistan',
    flag: 'PK',
    prayer: 'Asr',
    prayerNote: 'the afternoon prayer',
    time: 236,
    skyRows: 3,
    thumb: { x: 288, y: 2 },
    intro: 'So many are coming that the saffs will be laid out in the vast courtyard. Dusty gusts will push the rugs out of line, so straighten each one and weigh it down.',
    windToast: 'A dusty gust! It pushes the rugs out of line.',
    settleToast: 'You weigh the corners down with stones. That rug will stay.',
    readyText: 'Everything is ready. Climb the minaret.',
    doneText: { rugs: 'The saffs lie straight and weighed down.' },
    history: 'Built in 1671 to 1673 under the Mughal emperor Aurangzeb, the Badshahi Mosque in Lahore is faced with red sandstone and crowned by three white marble domes. Its vast courtyard can hold tens of thousands of worshippers.',
    map,
    start: [17, 23],
    entry: [17.5, 11],
    objects: [
      ['lamp', 'wall', 6, 5], ['lamp', 'wall', 12, 5], ['lamp', 'wall', 23, 5], ['lamp', 'wall', 29, 5],
      ['lamp', 'hang', 10, 7], ['lamp', 'hang', 25, 7],
      ['lamp', 'stand', 6, 16], ['lamp', 'stand', 29, 16],
      ['rug', 10, 13, 16], ['rug', 10, 15, 16],
      ['pile', 5, 13],
      ['tap', 14, 18, 'post'], ['tap', 21, 18, 'post'], ['tap', 14, 20, 'post'], ['tap', 21, 20, 'post'],
      ['minaret', 34, 10],
      ['decor', 35.5, 11, drawTower, { h: 92 }], ['decor', 0.5, 11, drawTower, { h: 92 }],
      ['decor', 0.5, 28, drawTower, { h: 96 }], ['decor', 35.5, 28, drawTower, { h: 96 }],
      ['rack', 13, 24, 2, 6], ['rack', 21, 24, 2, 6],
      ['shoes', 11.2, 22.6, 0], ['shoes', 14.4, 23.0, 1], ['shoes', 17.2, 22.4, 0], ['shoes', 20.6, 22.8, 1], ['shoes', 23.8, 22.6, 0],
      ['shoes', 12.0, 25.2, 1], ['shoes', 16.6, 25.4, 0], ['shoes', 19.4, 25.3, 1], ['shoes', 24.6, 25.0, 0],
    ],
    wind: { first: 5, every: [8, 12], strength: 1.1, rugs: 2, base: 0.35, settle: true, colors: ['#d8b890', '#c8a070', '#e6d0a8', '#b89060', '#7a9a40'] },
    clouds: 7,
    sky: [
      { p: 0, top: '#8fb8e0', bot: '#f2e2b8', amb: [1, 0.98, 0.93], cloud: '#f4ecdc', stars: 0 },
      { p: 0.5, top: '#86a6d4', bot: '#f0cc94', amb: [0.98, 0.92, 0.84], cloud: '#f0dcc0', stars: 0 },
      { p: 1, top: '#6a7eb8', bot: '#eaa872', amb: [0.9, 0.78, 0.7], cloud: '#e8c0a0', stars: 0 },
    ],
    sunIcon: 'sun',
    ambience(p) { return { wind: 0.45, birds: 0.45 - p * 0.2 }; },
    minaretScene: { style: 'mughal', body: '#b5553c', shade: '#943f2b', trim: MARBLE, cap: '#efe9df', top: '#5e72ae', bot: '#f0b070', sun: true, day: true },
    pal,
    theme,
  };
})();
