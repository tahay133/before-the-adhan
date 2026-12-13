/* Level 3 — Süleymaniye Mosque, Istanbul, Türkiye.
   Twist: a vast prayer hall with many more lamps to light before sunset fades. */
'use strict';
(function () {
  const B = window.BTA, T = 16;
  const A = () => B.Art;
  B.LEVELS = B.LEVELS || [];

  const pal = {
    hallFloor: 'stone', hallA: '#cdc4b2', hallB: '#c3baa7', hallLine: '#a39985',
    courtFloor: 'marble', courtA: '#dcd8d0', courtB: '#d0cbc1', courtLine: '#aca79c', vein: '#c2bdb2',
    doorFloor: 'marble', doorArea: 'court', threshold: '#8f877a',
    grassA: '#55703c', grassB: '#465f31', grassC: '#6c8a4a',
    wallTop: '#bbb4a6', wallTopL: '#d9d3c7', wallTopD: '#8a8376',
    faceStyle: 'blocks', face: '#cbc4b5', faceAlt: '#c0b8a8', mortar: '#a19986', cornice: '#8f877a', plinth: '#a69e8e',
    niche: '#2a3550', nicheFrame: '#8a8274', archType: 'pointed', archK: 0.7,
    mihrabFrame: '#a49b8a', mihrabPanel: '#e9e3d6', mihrabTrim: '#c9a24a', mihrabNiche: '#6a6458', mihrabBand: '#2f6f8f',
    water: '#3e5a78', waterL: '#c8d8ec', rim: '#c9c2b2', poolWall: '#2c3e52',
    rug: '#8e1c2c', rugDark: '#55101a', rugBorder: '#3c6e9a', rugField: '#a82a38', fringe: '#efe6d2',
    lampStyle: 'kandil', lampMetal: '#b08a40', lampDark: '#5a4422', glassOff: '#3e4a4a', glassLit: '#ffe2a6', light: '#ffcc86', chain: '#3a3430',
    wood: '#6a4630', woodD: '#42291b', woodL: '#8a6244',
    tapMetal: '#c8b070',
    door: '#5a3e2a', doorFrame: '#3a281c',
    trunk: '#5a4636', trunkL: '#6e5844', palm: '#3a5a34', palmD: '#2a4426',
    dome: '#8c95a0', domeL: '#b4bcc6', domeS: '#68707c',
  };
  const lead = { base: pal.dome, light: pal.domeL, shade: pal.domeS, drum: '#c4bdae', rim: '#d6d0c4' };
  const tower = { body: '#d9d3c5', shade: '#b3ab9b', trim: '#c4bcac', cap: '#7f8994', finial: '#d8b860', balconies: 3 };
  const GLASS = ['#d8503e', '#3f7fd6', '#e8c04a', '#4aa86a', '#e8e0f0'];

  // Ottoman pencil minaret rising from the wall line of the courtyard.
  function drawTower(g, o) {
    const x = o.x, base = o.y - 32;
    B.rect(g, x - 8, base - 6, 17, 22, '#cdc6b6'); B.rect(g, x + 3, base - 6, 6, 22, '#b1a998');
    B.rect(g, x - 9, base - 7, 19, 2, '#e2dccf');
    A().minaret(g, x, base - 6, o.data.h || 76, 'pencil', tower);
  }
  // Marble minbar (pulpit) beside the mihrab, with its tall pointed hood.
  function drawMinbar(g, o) {
    const x = o.x, y = o.y;
    B.ellipse(g, x, y, 9, 2, 'rgba(0,0,0,0.2)');
    B.rect(g, x - 7, y - 24, 15, 24, '#e6e0d2'); B.rect(g, x + 3, y - 24, 5, 24, '#c9c2b2');
    A().arch(g, x - 3, y - 15, 7, 15, 'pointed', '#5c574e', 0.7);
    B.rect(g, x - 8, y - 26, 17, 2, '#c9a24a');
    B.rect(g, x - 6, y - 44, 13, 18, '#ece7da'); B.rect(g, x + 3, y - 44, 4, 18, '#cfc8b9');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) B.px(g, x - 4 + i * 3, y - 41 + j * 4, '#a8a090');
    for (const dx of [-5, -1, 3, 6]) B.rect(g, x + dx, y - 52, 1, 8, '#ddd6c8');
    B.rect(g, x - 6, y - 53, 13, 1, '#c9a24a');
    for (let i = 0; i < 16; i++) { const w = Math.max(0, Math.round(6 - i / 2.6)); B.rect(g, x - w, y - 54 - i, w * 2 + 1, 1, i % 5 === 4 ? '#c9a24a' : '#8c95a0'); B.rect(g, x + Math.round(w * 0.3), y - 54 - i, Math.max(0, w - Math.round(w * 0.3)), 1, '#68707c'); }
    B.rect(g, x, y - 73, 1, 3, '#d8b860');
  }
  // One of the four great piers that carry the central dome.
  function drawPier(g, o) {
    const x = o.x, y = o.y, h = 54;
    B.ellipse(g, x, y, 13, 3, 'rgba(0,0,0,0.22)');
    B.rect(g, x - 11, y - 6, 23, 7, '#b5ad9d'); B.rect(g, x - 11, y - 6, 23, 1, '#d2cbbd');
    B.rect(g, x - 9, y - h, 19, h - 6, '#cbc4b5'); B.rect(g, x - 9, y - h, 2, h - 6, '#ddd7ca'); B.rect(g, x + 4, y - h, 6, h - 6, '#aba392');
    for (let yy = y - h + 8; yy < y - 8; yy += 9) B.rect(g, x - 9, yy, 19, 1, '#b2aa99');
    // muqarnas-like capital
    B.rect(g, x - 11, y - h - 4, 23, 4, '#ddd7ca');
    for (let i = 0; i < 6; i++) B.rect(g, x - 10 + i * 4, y - h - 1, 2, 2, '#9f9786');
    B.rect(g, x - 12, y - h - 6, 25, 2, '#2f6f8f');
  }
  // Marble ablution fountain (şadırvan) at the centre of the courtyard.
  function drawFountain(g, o) {
    const x = o.x, y = o.y;
    B.ellipse(g, x, y + 1, 22, 4, 'rgba(0,0,0,0.2)');
    B.rect(g, x - 19, y - 14, 39, 15, '#e3ddd0'); B.rect(g, x - 19, y - 14, 39, 1, '#f4f0e6'); B.rect(g, x + 10, y - 14, 10, 15, '#cdc6b6');
    for (let i = 0; i < 6; i++) { A().arch(g, x - 16 + i * 6, y - 11, 4, 8, 'pointed', '#8a8476', 0.7); B.px(g, x - 15 + i * 6, y - 3, '#c9b070'); }
    B.rect(g, x - 21, y - 17, 43, 3, '#cfc8b9'); B.rect(g, x - 21, y - 17, 43, 1, '#ece7dc');
    B.rect(g, x - 15, y - 21, 31, 4, '#d8d2c4'); B.rect(g, x - 13, y - 20, 27, 2, '#4e6e8e');
    if (Math.sin(o.lvl.time * 3) > 0.2) B.px(g, x - 8 + ((o.lvl.time * 9) | 0) % 18, y - 20, '#cfe4f4');
  }

  const theme = {
    backdrop(g, L) {
      const w = L.pw, cx = 17 * T;
      // the roof mass of the mosque with its buttress turrets
      B.rect(g, 30, 36, w - 60, 14, '#b2ab9c'); B.rect(g, 30, 36, w - 60, 1, '#d2ccbf');
      for (let x = 44; x < w - 40; x += 34) {
        if (Math.abs(x - cx) < 70) continue;
        B.rect(g, x - 3, 28, 7, 9, '#c4bdae'); B.rect(g, x + 1, 28, 3, 9, '#a69e8e');
        A().dome(g, x, 28, 4, 4, lead, { col: '#d8b860', h: 2 });
      }
      // cascade of half-domes and small domes up to the great central dome
      for (const s of [-1, 1]) {
        A().dome(g, cx + s * 108, 38, 11, 8, lead, { col: '#d8b860', h: 3 }, 3);
        A().dome(g, cx + s * 80, 38, 13, 10, lead, { col: '#d8b860', h: 3 }, 3);
        A().dome(g, cx + s * 46, 38, 24, 15, lead, null, 2);
      }
      A().dome(g, cx, 40, 42, 27, lead, { col: '#d8b860', h: 5, crescent: true }, 7);
      for (let i = -6; i <= 6; i++) B.rect(g, cx + i * 6, 35, 2, 3, '#4a4a58');
    },
    sky(g, L, cx, cy) {
      const s = L.sky, p = s.p;
      // the sun going down over the water
      const sx = Math.round(430 - cx * 0.25), sy = Math.round(14 + p * 46 - cy);
      if (sy < L.skyH + 10) {
        const col = B.mix('#fff0c4', '#ff8a5a', p);
        B.circle(g, sx, sy, 12, B.rgba(col, 0.22));
        B.circle(g, sx, sy, 9, B.rgba(col, 0.35));
        B.circle(g, sx, sy, 6, col);
      }
      // gulls
      const t = L.time;
      for (let i = 0; i < 5; i++) {
        const gx = Math.round(((i * 137 + t * (6 + i)) % (B.W + 60)) - 30), gy = Math.round(10 + ((i * 23) % 26) + Math.sin(t * 0.8 + i) * 3 - cy * 0.6);
        if (gy < -4 || gy > B.H) continue;
        const f = Math.sin(t * 6 + i * 2) > 0 ? 1 : 0;
        g.fillStyle = B.mix('#f4f0e8', s.top, p * 0.6);
        g.fillRect(gx, gy, 1, 1); g.fillRect(gx - 2, gy - f, 2, 1); g.fillRect(gx + 1, gy - f, 2, 1);
      }
      // the view over the parapet: hills across the water, the water, cypress tops
      const y0 = 23 * T - cy;
      if (y0 < B.H) {
        const hz = y0 + 12;
        const hill = B.mix(s.bot, '#3a3050', 0.55), hill2 = B.mix(s.bot, '#2e2842', 0.7);
        for (let x = 0; x < B.W; x++) {
          const hx = x + cx * 0.6;
          const h1 = Math.round(6 + 3 * Math.sin(hx * 0.021) + 2 * Math.sin(hx * 0.057 + 1));
          g.fillStyle = hill; g.fillRect(x, hz - h1, 1, h1);
        }
        for (const mx of [120, 260, 420, 560]) {
          const x = Math.round(mx - cx * 0.6);
          if (x < -10 || x > B.W + 10) continue;
          B.ellipse(g, x, hz - 6, 5, 4, hill2);
          g.fillStyle = hill2; g.fillRect(x - 8, hz - 16, 1, 10); g.fillRect(x + 8, hz - 16, 1, 10);
        }
        const wa = B.mix(s.top, '#1e2c44', 0.45), wb = B.mix(s.bot, '#2a3450', 0.55);
        B.bands(g, 0, hz, B.W, B.H - hz, wa, wb, 3);
        // sun glitter on the water
        const gl = B.mix('#fff0c4', '#ff9a6a', p);
        for (let i = 0; i < 9; i++) {
          const yy = hz + 2 + i * 2;
          if (yy > y0 + 32) break;
          const w = 9 - i + ((Math.sin(t * 3 + i) * 2) | 0);
          g.fillStyle = B.rgba(gl, (0.75 - i * 0.06) * (1 - p * 0.6));
          g.fillRect(sx - Math.round(w / 2) + ((Math.sin(t * 2 + i * 1.7) * 2) | 0), yy, Math.max(1, w), 1);
        }
        for (let i = 0; i < 14; i++) {
          const xx = ((i * 41 + (t * 5 | 0)) % B.W), yy = hz + 3 + ((i * 7) % 18);
          g.fillStyle = B.rgba('#e8eef8', 0.25); g.fillRect(xx, yy, 3, 1);
        }
        // a ferry crossing
        const fx = Math.round(((t * 5) % (B.W + 80)) - 40), fy = hz + 7;
        g.fillStyle = '#2a2a36'; g.fillRect(fx, fy, 12, 2); g.fillRect(fx + 3, fy - 2, 6, 2); g.fillRect(fx + 6, fy - 4, 1, 2);
        if (p > 0.6) { g.fillStyle = '#ffd890'; g.fillRect(fx + 4, fy - 2, 1, 1); g.fillRect(fx + 7, fy - 2, 1, 1); }
        // dark cypresses below the terrace
        g.fillStyle = B.mix('#1e2a24', s.bot, 0.15);
        for (const tx of [30, 92, 150, 330, 398, 470, 520]) {
          const x = Math.round(tx - cx), h = 10 + (tx % 7);
          if (x < -6 || x > B.W + 6) continue;
          for (let i = 0; i < h; i++) { const ww = Math.max(1, Math.round(3 * Math.sin((i / h) * Math.PI) + 0.5)); g.fillRect(x - ww, y0 + 32 - i, ww * 2 + 1, 1); }
        }
      }
    },
    niche(g, x, y, w, h, L, tx) {
      if (tx >= 12 && tx <= 20) return; // mihrab, minbar and candlesticks
      // stained-glass window above a panel of blue-and-white tiles
      A().archFrame(g, x + 9, y + 4, 14, 14, 'pointed', '#8a8274', '#2a3550', 0.7);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        if (j === 0 && (i === 0 || i === 3)) continue;
        B.px(g, x + 11 + i * 3, y + 7 + j * 3, GLASS[(i + j * 2 + tx) % GLASS.length]);
      }
      B.rect(g, x + 7, y + 19, 18, 10, '#e8eef0'); B.rect(g, x + 7, y + 19, 18, 1, '#2f6f8f'); B.rect(g, x + 7, y + 28, 18, 1, '#2f6f8f');
      for (let i = 0; i < 4; i++) { B.px(g, x + 9 + i * 4, y + 22, '#2f6f8f'); B.px(g, x + 10 + i * 4, y + 23, '#2f6f8f'); B.px(g, x + 9 + i * 4, y + 25, '#c0392b'); }
    },
    smallNiche(g, x, y, L, tx) {
      if ([4, 6, 14, 18, 32].includes(tx)) return;
      A().archFrame(g, x + 5, y + 4, 6, 9, 'pointed', '#8a8274', '#2a3550', 0.7);
      B.px(g, x + 8, y + 9, GLASS[tx % GLASS.length]);
    },
    decor(g, L) {
      A().mihrab(g, 17 * T - 14, 4 * T + 1, 28, 31, pal);
      // a small rose of coloured glass above the mihrab
      B.circle(g, 17 * T, 4 * T - 6, 5, '#8a8274');
      B.circle(g, 17 * T, 4 * T - 6, 4, '#2a3550');
      for (let i = 0; i < 6; i++) B.px(g, 17 * T + Math.round(Math.cos(i) * 2.5), 4 * T - 6 + Math.round(Math.sin(i) * 2.5), GLASS[i % GLASS.length]);
      B.px(g, 17 * T, 4 * T - 6, '#fff0c0');
    },
    column() {
      const c = B.canvas(10, 34), g = c.g;
      B.rect(g, 1, 29, 8, 5, '#d8d2c6'); B.rect(g, 1, 29, 8, 1, '#ece7dc');
      B.rect(g, 2, 7, 6, 22, '#b4a59c'); B.rect(g, 2, 7, 1, 22, '#cbbdb4'); B.rect(g, 6, 7, 2, 22, '#968780');
      B.rect(g, 0, 2, 10, 5, '#e8e2d6'); B.rect(g, 1, 5, 8, 1, '#b8b0a2'); B.rect(g, 2, 3, 1, 1, '#b8b0a2'); B.rect(g, 7, 3, 1, 1, '#b8b0a2');
      B.rect(g, 0, 0, 10, 2, '#d2cbbd');
      B.outline(c, '#2a2420');
      return c;
    },
  };

  B.LEVELS[2] = {
    id: 'suleymaniye',
    name: 'Süleymaniye Mosque',
    short: 'Süleymaniye',
    place: 'Istanbul, Türkiye',
    flag: 'TR',
    prayer: 'Maghrib',
    prayerNote: 'the sunset prayer',
    time: 215,
    skyRows: 3,
    thumb: { x: 272, y: 2 },
    intro: 'The prayer hall is vast, and many lamps wait under the great dome. Light them all before the sun sets over the water.',
    readyText: 'Every lamp is glowing. Climb the minaret.',
    doneText: { lamps: 'The great hall is full of warm light.' },
    history: 'Built between 1550 and 1557 for Sultan Süleyman, the Süleymaniye Mosque was designed by the architect Mimar Sinan. Its great dome and four minarets crown one of the hills of Istanbul above the Golden Horn.',
    map: [
      '                                  ',
      '                                  ',
      '                                  ',
      '##################################',
      '#================================#',
      '#================================#',
      '#................................#',
      '#................................#',
      '#................................#',
      '#................................#',
      '#................................#',
      '#................................#',
      '#................................#',
      '#................................#',
      '#................................#',
      '###############dddd###############',
      '#==============dddd==============#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '##################################',
      '                                  ',
      '                                  ',
    ],
    start: [16, 17],
    entry: [16, 14],
    objects: [
      // lamps: wall kandils, the two great candlesticks by the mihrab, hanging kandils, and the great ring chandelier
      ['lamp', 'wall', 4, 5], ['lamp', 'wall', 7, 5], ['lamp', 'wall', 26, 5], ['lamp', 'wall', 29, 5],
      ['lamp', 'stand', 13, 6], ['lamp', 'stand', 20, 6],
      ['lamp', 'hang', 6, 10], ['lamp', 'hang', 27, 10], ['lamp', 'hang', 6, 13], ['lamp', 'hang', 27, 13],
      ['lamp', 'ring', 16, 12, { dx: 8, count: 16, rx: 24, radius: 92, chainH: 90 }],
      ['rug', 11, 7, 12], ['rug', 11, 9, 12],
      ['pile', 4, 9],
      ['decor', 9.5, 8.8, drawPier, { box: (x, y) => ({ x: x - 10, y: y - 7, w: 21, h: 8 }) }],
      ['decor', 24.5, 8.8, drawPier, { box: (x, y) => ({ x: x - 10, y: y - 7, w: 21, h: 8 }) }],
      ['decor', 9.5, 12.8, drawPier, { box: (x, y) => ({ x: x - 10, y: y - 7, w: 21, h: 8 }) }],
      ['decor', 24.5, 12.8, drawPier, { box: (x, y) => ({ x: x - 10, y: y - 7, w: 21, h: 8 }) }],
      ['decor', 18.5, 6.85, drawMinbar, { box: (x, y) => ({ x: x - 7, y: y - 6, w: 15, h: 6 }) }],
      ['minaret', 32, 16],
      ['decor', 33.5, 17, drawTower, { h: 80 }],
      ['decor', 0.5, 17, drawTower, { h: 80 }],
      ['tap', 4, 16, 'wall'], ['tap', 6, 16, 'wall'], ['tap', 27, 16, 'wall'], ['tap', 29, 16, 'wall'],
      ['rack', 12, 17, 1, 4], ['rack', 21, 17, 1, 4],
      ['decor', 17, 19.9, drawFountain, { box: (x, y) => ({ x: x - 20, y: y - 12, w: 41, h: 13 }) }],
      ['column', 3, 18], ['column', 3, 20], ['column', 30, 18], ['column', 30, 20],
      ['shoes', 8.4, 18.6, 0], ['shoes', 11.2, 20.4, 1], ['shoes', 14.2, 18.4, 0], ['shoes', 20.0, 18.4, 1],
      ['shoes', 23.0, 20.6, 0], ['shoes', 25.8, 18.9, 1], ['shoes', 9.6, 21.4, 1], ['shoes', 21.2, 21.5, 0],
    ],
    clouds: 6,
    sky: [
      { p: 0, top: '#8db0d4', bot: '#f3dcae', amb: [1, 0.97, 0.92], cloud: '#f0dcc6', stars: 0 },
      { p: 0.45, top: '#7d8cc0', bot: '#f5b27a', amb: [0.92, 0.82, 0.75], cloud: '#eaa88a', stars: 0 },
      { p: 0.75, top: '#4c4c8a', bot: '#e5785a', amb: [0.7, 0.57, 0.62], cloud: '#b8687a', stars: 0.05 },
      { p: 1, top: '#232650', bot: '#9a4a62', amb: [0.44, 0.4, 0.56], cloud: '#5a4060', stars: 0.35 },
    ],
    sunIcon: 'sun',
    ambience(p) { return { wind: 0.18, birds: 0.5 - p * 0.4, crickets: p > 0.75 ? 0.25 : 0 }; },
    minaretScene: { style: 'pencil', body: '#d9d3c5', shade: '#b3ab9b', trim: '#c4bcac', cap: '#7f8994', top: '#262a58', bot: '#e8845e', sun: true },
    pal,
    theme,
  };
})();
