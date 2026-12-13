/* Level 6 — Masjid an-Nabawi, Madinah, Saudi Arabia. The final level.
   Fajr: fewer tasks and a gentle pace. The great umbrellas open as the dawn comes. */
'use strict';
(function () {
  const B = window.BTA, T = 16;
  const A = () => B.Art;
  B.LEVELS = B.LEVELS || [];

  const GOLD = '#c9a24a';
  const pal = {
    hallFloor: 'marble', hallA: '#eeebe4', hallB: '#e4e0d8', hallLine: '#c8c2b6', vein: '#d8d2c6',
    courtFloor: 'courtTile', courtA: '#e6e2da', courtB: '#dcd7cd', courtLine: '#bcb4a6',
    doorFloor: 'marble', threshold: '#b4ad9e',
    wallTop: '#e2ddd2', wallTopL: '#f6f3ec', wallTopD: '#b4ad9e',
    faceStyle: 'blocks', face: '#e6e1d6', faceAlt: '#ddd7cb', mortar: '#c4bdae', cornice: GOLD, plinth: '#cfc8b8',
    niche: '#7a7262', nicheFrame: GOLD, archType: 'round', archK: 0.8,
    mihrabFrame: '#b8a070', mihrabPanel: '#efe9dc', mihrabTrim: GOLD, mihrabNiche: '#6e6452', mihrabBand: '#2f7a55',
    rug: '#8a1e2a', rugDark: '#58121a', rugBorder: '#d8b060', rugField: '#a02a36', fringe: '#f1ead8',
    lampStyle: 'brass', lampMetal: '#d0aa52', lampDark: '#6e5426', glassOff: '#4f4a3e', light: '#ffd08e', chain: '#6e5a36',
    wood: '#6e4a2c', woodD: '#45291b', woodL: '#94683e',
    tapMetal: '#d0b870',
    door: '#6a4a2a', doorFrame: GOLD,
    trunk: '#7a6248', trunkL: '#98805e', palm: '#3f7a3e', palmD: '#2a5a2c',
  };
  const green = { base: '#2f8a55', light: '#5cb880', shade: '#1d6a3e', drum: '#e6e1d6', rim: '#f6f3ec' };
  const stoneDome = { base: '#d8d4cc', light: '#f2f0ea', shade: '#b4aea2', rim: '#f6f3ec' };
  const tower = { body: '#e8e4da', shade: '#c8c2b4', trim: GOLD, cap: '#d4cec2', win: '#8a8270', balc: [0.42, 0.7, 0.9] };

  // ---- the great umbrellas of the courtyard ----
  function drawUmbrella(g, o, L) {
    const d = o.data, x = o.x, y = o.y;
    const u = B.smooth(B.clamp(((L.umbrellaOpen || 0) - d.i * 0.065) / 0.35, 0, 1));
    const p = L.player;
    const behind = p.y < y - 1 && p.y > y - 60 && Math.abs(p.x - x) < 30;
    d.a = B.approach(d.a === undefined ? 1 : d.a, behind ? 0.4 : 1, 0.06);
    if (u > 0.05) B.ellipse(g, x, y - 1, Math.round(20 * u), Math.max(1, Math.round(5 * u)), B.rgba('#5a5040', 0.12 * u));
    g.globalAlpha = d.a;
    // pole and base
    B.rect(g, x - 3, y - 4, 7, 4, '#cfc8b8'); B.rect(g, x - 3, y - 4, 7, 1, '#e6e1d6');
    B.rect(g, x - 2, y - 44, 5, 40, '#7e786c'); B.rect(g, x - 1, y - 44, 3, 40, '#f4f0e8'); B.rect(g, x + 1, y - 44, 1, 40, '#c8c2b4');
    const top = y - 46;
    if (u < 0.02) {
      // furled canopy wrapped round the pole
      for (let i = 0; i < 22; i++) { const w = Math.round(1 + 2.4 * Math.sin((i / 22) * Math.PI)); B.rect(g, x - w, top + i, w * 2 + 1, 1, i % 4 === 0 ? '#d4cfc4' : '#f2efe8'); }
    } else {
      const hw = Math.round(4 + 20 * u), lift = Math.round(18 * (1 - u));
      // canopy: four points out, seen from the front
      for (let i = 0; i <= 9; i++) {
        const t = i / 9, w = Math.round(hw * (0.15 + 0.85 * t));
        const yy = top + lift * (1 - t) * 0.5 + i;
        const ry = Math.round(yy);
        B.rect(g, x - w, ry, w * 2 + 1, 1, i < 2 ? '#ffffff' : '#fbf8f0');
        B.rect(g, x + Math.round(w * 0.35), ry, Math.max(0, w - Math.round(w * 0.35)), 1, '#e4dfd2');
        B.px(g, x - w - 1, ry, '#7e786c'); B.px(g, x + w + 1, ry, '#7e786c');
        if (i === 0) B.rect(g, x - w, ry - 1, w * 2 + 1, 1, '#7e786c');
      }
      const by = Math.round(top + 9);
      B.rect(g, x - hw - 1, by + 1, hw * 2 + 3, 1, '#7e786c');
      B.rect(g, x - hw, by + 2, hw * 2 + 1, 1, '#c9c2b2');
      for (const k of [-1, -0.5, 0.5, 1]) B.line(g, x, by + 8 - Math.round(8 * u), x + Math.round(k * hw * 0.9), by + 2, '#9a9486');
      B.px(g, x - hw - 1, by + 2, '#7e786c'); B.px(g, x + hw + 1, by + 2, '#7e786c');
    }
    B.rect(g, x, top - 3, 1, 3, GOLD);
    g.globalAlpha = 1;
  }

  // ---- pigeons pecking on the marble; they flutter off if you come close ----
  function drawPigeon(g, o, L) {
    const d = o.data, p = L.player;
    const near = Math.hypot(p.x - o.x, p.y - o.y) < 26 && !L.climbing;
    d.f = B.clamp((d.f || 0) + (near ? 0.03 : -0.006), 0, 1);
    if (near && !d.flew && d.f > 0.05) { d.flew = true; d.dir = p.x < o.x ? 1 : -1; }
    if (d.f <= 0) d.flew = false;
    const k = d.f, dir = d.dir || 1;
    const x = Math.round(o.x + dir * k * 40), y = Math.round(o.y - k * 46 - Math.sin(k * Math.PI) * 6);
    const t = L.time + d.ph;
    if (k < 0.02) {
      const peck = Math.sin(t * 3) > 0.7 ? 1 : 0;
      B.px(g, x, y, 'rgba(0,0,0,0.15)'); B.px(g, x + 1, y, 'rgba(0,0,0,0.15)');
      B.rect(g, x - 1, y - 3, 4, 2, '#8e9098'); B.rect(g, x - 1, y - 3, 4, 1, '#a8aab2');
      B.px(g, x + (d.side ? -2 : 3), y - 4 + peck, '#6e7280'); B.px(g, x + (d.side ? -2 : 3), y - 3 + peck, '#5a8a6a');
    } else {
      g.globalAlpha = 1 - Math.max(0, k - 0.7) / 0.3;
      const flap = Math.sin(t * 20) > 0 ? 1 : 0;
      B.rect(g, x - 1, y - 1, 3, 2, '#8e9098');
      B.px(g, x - 2, y - 1 - flap, '#a8aab2'); B.px(g, x + 2, y - 1 - flap, '#a8aab2');
      g.globalAlpha = 1;
    }
  }

  function drawTower(g, o) {
    const x = o.x, base = o.y - 32;
    B.rect(g, x - 9, base - 6, 19, 22, '#ddd7cb'); B.rect(g, x + 3, base - 6, 7, 22, '#c4bdae');
    B.rect(g, x - 10, base - 7, 21, 2, '#f6f3ec');
    A().minaret(g, x, base - 6, o.data.h || 100, 'modern', tower);
  }

  const theme = {
    backdrop(g, L) {
      const w = L.pw, cx = 16 * T;
      // date palms of Madinah
      const far = { trunk: '#5a5a58', trunkL: '#666662', palm: '#3a5a4a', palmD: '#2e4a3c' };
      for (let i = 0; i < 9; i++) A().palm(g, 8 + i * 60 + (i % 2) * 18, 46, far, 0, 24 + (i % 3) * 7);
      // the long roof with rows of low domes
      B.rect(g, 16, 38, w - 32, 12, '#d6d0c4'); B.rect(g, 16, 38, w - 32, 1, '#f6f3ec');
      for (let x = 30; x < w - 24; x += 22) { if (Math.abs(x - (cx + 56)) < 24) continue; A().dome(g, x, 39, 7, 5, stoneDome, { col: GOLD, h: 2 }); }
      // the Green Dome
      A().dome(g, cx + 56, 37, 15, 16, green, { col: GOLD, h: 6, crescent: true }, 7);
      for (const dx of [-9, -4, 0, 4, 9]) B.line(g, cx + 56 + dx, 29, cx + 56 + Math.round(dx * 0.35), 18, '#257048');
      // tall minarets at the corners of the roof
      for (const x of [34, w - 34]) A().minaret(g, x, 49, 34, 'modern', tower);
    },
    sky(g, L, cx, cy) {
      const s = L.sky, p = s.p;
      // the first light along the horizon
      const glow = B.clamp((p - 0.2) / 0.8, 0, 1);
      if (glow > 0) { g.fillStyle = B.rgba('#ffd6a0', 0.22 * glow); g.fillRect(0, Math.round(26 - cy), B.W, 24); g.fillStyle = B.rgba('#ffe8c0', 0.2 * glow); g.fillRect(0, Math.round(38 - cy), B.W, 12); }
      // the morning star and a thin old moon, fading as it gets light
      const fade = 1 - B.clamp((p - 0.55) / 0.45, 0, 1);
      if (fade > 0) {
        const vx = Math.round(120 - cx * 0.2), vy = Math.round(22 - cy * 0.5);
        g.fillStyle = B.rgba('#fff8e8', fade); g.fillRect(vx, vy, 1, 1);
        g.fillStyle = B.rgba('#fff8e8', 0.5 * fade); g.fillRect(vx - 1, vy, 3, 1); g.fillRect(vx, vy - 1, 1, 3);
        const mx = Math.round(400 - cx * 0.2), my = Math.round(16 - cy * 0.5);
        B.circle(g, mx, my, 5, B.rgba('#f1e8c8', 0.9 * fade));
        B.circle(g, mx - 2, my - 1, 5, s.top);
      }
    },
    niche(g, x, y, w, h, L, tx) {
      if (tx >= 14 && tx <= 17) return;
      A().archFrame(g, x + 9, y + 6, 14, h - 9, 'round', GOLD, '#8a8270', 0.8);
      A().arch(g, x + 11, y + 9, 10, h - 12, 'round', '#e9e4d8', 0.8);
      for (let j = 0; j < 3; j++) B.rect(g, x + 13, y + 13 + j * 5, 6, 1, '#c9b894');
    },
    smallNiche(g, x, y, L, tx) {
      if ([2, 4, 28, 30].includes(tx)) return;
      A().archFrame(g, x + 5, y + 4, 6, 9, 'round', GOLD, '#7a7262', 0.8);
    },
    decor(g, L) {
      A().mihrab(g, 16 * T - 14, 4 * T + 1, 28, 31, pal);
    },
    column() {
      const c = B.canvas(10, 30), g = c.g;
      B.rect(g, 1, 26, 8, 4, '#d8d2c4'); B.rect(g, 1, 26, 8, 1, '#eee9df');
      B.rect(g, 2, 6, 6, 20, '#f0ece4'); B.rect(g, 6, 6, 2, 20, '#d0cabe');
      B.rect(g, 0, 1, 10, 5, GOLD); B.rect(g, 1, 4, 8, 1, '#9a7a34'); B.px(g, 2, 2, '#f0d890'); B.px(g, 6, 2, '#f0d890');
      B.outline(c, '#3a3024');
      return c;
    },
  };

  const umbrellas = [[4.5, 17], [10.5, 17], [21.5, 17], [27.5, 17], [4.5, 21.4], [10.5, 21.4], [21.5, 21.4], [27.5, 21.4]];
  const order = [1, 2, 0, 3, 5, 6, 4, 7];
  const objects = [
    ['lamp', 'wall', 6, 5], ['lamp', 'wall', 25, 5],
    ['lamp', 'ring', 9, 9, { dx: 8, count: 10, rx: 14, radius: 70, chainH: 30 }],
    ['lamp', 'ring', 21, 9, { dx: 8, count: 10, rx: 14, radius: 70, chainH: 30 }],
    ['rug', 12, 7, 8], ['rug', 12, 9, 8],
    ['pile', 3, 8],
    ['column', 5, 7], ['column', 26, 7], ['column', 5, 10], ['column', 26, 10],
    ['minaret', 30, 12],
    ['decor', 31.5, 13, drawTower, { h: 104 }], ['decor', 0.5, 13, drawTower, { h: 104 }],
    ['tap', 3, 12, 'wall'], ['tap', 28, 12, 'wall'],
    ['rack', 11, 13, 1, 4],
    ['shoes', 13.0, 15.0, 0], ['shoes', 19.4, 14.6, 1], ['shoes', 8.2, 18.2, 0], ['shoes', 23.6, 18.8, 1],
  ];
  umbrellas.forEach(([x, y], i) => objects.push(['decor', x, y, drawUmbrella, { i: order[i], box: (px, py) => ({ x: px - 3, y: py - 4, w: 7, h: 4 }) }]));
  [[15.2, 19.4], [16.4, 19.9], [17.3, 19.2], [7.5, 14.6], [24.4, 21.4]].forEach(([x, y], i) => objects.push(['decor', x, y, drawPigeon, { ph: i * 1.7, side: i % 2 }]));

  B.LEVELS[5] = {
    id: 'madinah',
    name: 'Masjid an-Nabawi',
    short: 'an-Nabawi',
    place: 'Madinah, Saudi Arabia',
    flag: 'SA',
    prayer: 'Fajr',
    prayerNote: 'the dawn prayer',
    time: 240,
    skyRows: 3,
    thumb: { x: 300, y: 8 },
    intro: 'Madinah, before dawn. The night is quiet and there is time. Prepare the mosque gently as the first light comes.',
    readyText: 'All is ready. Climb the minaret and call the dawn prayer.',
    umbrellaToast: 'The great umbrellas begin to open.',
    history: 'Founded by the Prophet Muhammad (peace be upon him) in 622, Masjid an-Nabawi in Madinah is the second holiest mosque in Islam. It has been enlarged many times, and today giant umbrellas shade the worshippers in its courtyards.',
    map: [
      '                                ',
      '                                ',
      '                                ',
      '################################',
      '#==============================#',
      '#==============================#',
      '#..............................#',
      '#..............................#',
      '#..............................#',
      '#..............................#',
      '#..............................#',
      '######dd######dddd######dd######',
      '#=====dd======dddd======dd=====#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '################################',
    ],
    start: [15, 14],
    entry: [15.5, 10],
    objects,
    init(L) { L.umbrellaOpen = 0; L.umbrellaNoted = false; },
    update(L, dt) {
      // the umbrellas open with the coming light and as the mosque is made ready
      let d = 0, t = 0;
      for (const k of ['rugs', 'lamps', 'wudu', 'shoes']) { const u = L.units(k); d += u[0]; t += u[1]; }
      const target = L.allDone() || L.climbing ? 1 : Math.max(L.progress() * 1.1, (d / t) * 0.8);
      L.umbrellaOpen = B.approach(L.umbrellaOpen, target, dt * 0.12);
      if (!L.umbrellaNoted && L.umbrellaOpen > 0.06 && L.state === 'play' && !L.climbing) { L.umbrellaNoted = true; L.toast(L.def.umbrellaToast, 3); B.Audio.sfx('task'); }
      // after the call, the dawn keeps breaking while the worshippers gather
      if (L.climbing) L.skyP = B.approach(L.skyP === undefined ? L.progress() : L.skyP, 1, dt * 0.06);
    },
    sky: [
      { p: 0, top: '#0c1030', bot: '#1e2448', amb: [0.4, 0.42, 0.6], cloud: '#262a48', stars: 1 },
      { p: 0.45, top: '#16204a', bot: '#4a4472', amb: [0.5, 0.5, 0.66], cloud: '#3a3a60', stars: 0.75 },
      { p: 0.8, top: '#34508e', bot: '#d0947e', amb: [0.72, 0.66, 0.7], cloud: '#8a7488', stars: 0.2 },
      { p: 1, top: '#6a90c8', bot: '#f2c89a', amb: [0.92, 0.86, 0.82], cloud: '#e8c8b8', stars: 0 },
    ],
    clouds: 4,
    sunIcon: 'moon',
    ambience(p) { return { crickets: Math.max(0, 0.45 - p * 0.6), birds: Math.max(0, p - 0.35) * 0.9, wind: 0.08 }; },
    minaretScene: { style: 'modern', body: '#e8e4da', shade: '#c8c2b4', trim: GOLD, cap: '#d4cec2', top: '#5a80c0', bot: '#f4c890', dawn: true, fajrLine: true },
    pal,
    theme,
  };
})();
