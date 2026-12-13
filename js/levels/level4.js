/* Level 4 — The Great Mosque of Córdoba, in al-Andalus (10th century).
   Twist: a forest of columns and arcades fills the prayer hall; weave between them. */
'use strict';
(function () {
  const B = window.BTA, T = 16;
  const A = () => B.Art;
  B.LEVELS = B.LEVELS || [];

  const RED = '#a33a2a', CREAM = '#ecdcb4';
  const pal = {
    hallFloor: 'stone', hallA: '#b9a382', hallB: '#ae9877', hallLine: '#8c7858',
    courtFloor: 'flag', courtA: '#a8916e', courtB: '#9c8564', courtLine: '#7a6648',
    doorFloor: 'stone', threshold: '#7a6648',
    grassA: '#4f6a34', grassB: '#3f5629', grassC: '#68844a', bed: '#5e4030', flower: '#f0a030', rim: '#9c8564',
    wallTop: '#cdb48a', wallTopL: '#e6d0a6', wallTopD: '#9a8058',
    faceStyle: 'blocks', face: '#d4bc90', faceAlt: '#c9b084', mortar: '#a8906a', cornice: RED, plinth: '#b09670',
    niche: '#4a3426', nicheFrame: '#b89a6a', archType: 'horseshoe', archK: 0.8, doorArch: 'round',
    mihrabFrame: '#b89a6a', mihrabPanel: '#e6d3a0', mihrabTrim: '#d9b44a', mihrabNiche: '#3a2418', mihrabBand: '#2f4f6a',
    rug: '#2e3f6e', rugDark: '#1b2648', rugBorder: '#c9a24a', rugField: '#3e5288', fringe: '#ece2cc',
    lampStyle: 'bronze', lampMetal: '#b5803a', lampDark: '#5a3a1a', glassOff: '#4a3a2a', light: '#ffb868', chain: '#3a2a1e',
    wood: '#6e4a30', woodD: '#45291b', woodL: '#8e6444',
    basin: '#b8a27c', basinD: '#8a7454', basinL: '#d6c098', wellStone: '#a89070',
    door: '#5a3a24', doorFrame: RED,
    trees: { trunk: '#5a4030', leaf: '#2f6a30', leafD: '#1f4a22', leafL: '#4a8a3e', fruit: '#f08a24' }, treeR: 8,
    dome: '#c9b48a', domeL: '#e2d0a8', domeS: '#a08a64',
  };
  const tower = { body: '#d8c39a', shade: '#b8a27a', trim: RED, cap: '#c9a24a', win: '#3a2a22', finial: '#d8b860' };

  // ---- the arcades: rows of columns joined by red-and-white horseshoe arches ----
  const COLS = []; for (let i = 0; i < 14; i++) COLS.push(32 + i * 32);
  function buildArcade(xs) {
    const ox = xs[0] - 20, W = xs[xs.length - 1] - xs[0] + 40;
    const c = B.canvas(W, 48), g = c.g;
    const by = 48; // canvas bottom = floor line of the arcade
    const l = xs[0] - ox - 5, r = xs[xs.length - 1] - ox + 6;
    // the wall the arches are cut through
    B.rect(g, l, by - 46, r - l, 24, '#e0cca4');
    B.rect(g, l, by - 46, r - l, 2, '#b89a6a'); B.rect(g, l, by - 44, r - l, 1, RED);
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < xs.length - 1; i++) A().arch(g, xs[i] - ox + 6, by - 42, 20, 19, 'horseshoe', '#000');
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < xs.length - 1; i++) A().stripedArch(g, xs[i] - ox + 6, by - 42, 20, 19, 'horseshoe', RED, CREAM, null, 0.8, 3);
    for (const x of xs) { B.rect(g, x - ox - 5, by - 24, 11, 3, '#c9b080'); B.rect(g, x - ox - 5, by - 22, 11, 1, '#8c7450'); }
    return { c, ox };
  }
  function drawArcade(g, o, L) {
    const d = o.data;
    if (!d.art) d.art = buildArcade(d.xs);
    const p = L.player;
    const behind = !L.climbing && p.y < d.base - 1 && p.y > d.base - 66 && p.x > d.xs[0] - 12 && p.x < d.xs[d.xs.length - 1] + 12;
    d.a = B.approach(d.a === undefined ? 1 : d.a, behind ? 0.35 : 1, 0.06);
    g.globalAlpha = d.a;
    g.drawImage(d.art.c, d.art.ox, d.base - 47);
    g.globalAlpha = 1;
  }
  // the square minaret of the courtyard, rising from the corner wall
  function drawTower(g, o) {
    const x = o.x, base = o.y - 32;
    B.rect(g, x - 9, base - 6, 19, 22, '#cdb48a'); B.rect(g, x + 3, base - 6, 7, 22, '#b09670');
    B.rect(g, x - 10, base - 7, 21, 2, '#e6d0a6');
    A().minaret(g, x, base - 6, o.data.h || 70, 'square', tower);
  }

  const theme = {
    backdrop(g, L) {
      const w = L.pw, cx = 15 * T;
      // the hills beyond the city, with a few lit windows
      g.fillStyle = '#1e2342';
      for (let x = 0; x < w; x++) { const h = Math.round(10 + 4 * Math.sin(x * 0.017) + 3 * Math.sin(x * 0.045 + 2)); g.fillRect(x, 44 - h, 1, h + 4); }
      const r = B.rng(44);
      for (let i = 0; i < 26; i++) B.px(g, Math.floor(r() * w), 34 + Math.floor(r() * 10), r() < 0.5 ? '#ffd890' : '#f0b060');
      // the parallel gabled roofs that cover each aisle
      for (let x = 14; x < w - 14; x += 22) {
        for (let i = 0; i < 9; i++) {
          const hw = 11 - Math.round(i * 11 / 9);
          B.rect(g, x - hw, 46 - i, hw * 2 + 1, 1, '#9a4a34');
          B.rect(g, x, 46 - i, hw + 1, 1, '#7e3a28');
        }
      }
      B.rect(g, 8, 46, w - 16, 3, '#8a4430');
      // the ribbed dome over the bay in front of the mihrab
      A().dome(g, cx, 42, 13, 11, { base: pal.dome, light: pal.domeL, shade: pal.domeS, drum: '#d4bc90', rim: '#e6d0a6' }, { col: '#d8b860', h: 4, ball: true }, 4);
      for (const dx of [-8, -4, 0, 4, 8]) B.line(g, cx + dx, 38, cx + Math.round(dx * 0.3), 29, '#a08a64');
    },
    sky(g, L, cx, cy) {
      const s = L.sky;
      const mx = Math.round(370 - cx * 0.2), my = Math.round(14 - cy * 0.5);
      if (my > -10) {
        B.circle(g, mx, my, 9, B.rgba('#f4ecd0', 0.12));
        B.circle(g, mx, my, 6, '#f1e8c8');
        B.circle(g, mx + 3, my - 2, 6, s.top);
      }
    },
    wallTop(g, x, y, tx, ty, L) {
      const P = pal;
      B.rect(g, x, y, 16, 16, P.wallTop);
      if (L.tile(tx, ty - 1) !== '#') B.rect(g, x, y, 16, 2, P.wallTopL);
      if (L.tile(tx, ty + 1) !== '#') B.rect(g, x, y + 13, 16, 3, P.wallTopD);
      if (L.tile(tx - 1, ty) !== '#' && L.tile(tx - 1, ty) !== '=') B.rect(g, x, y, 1, 16, P.wallTopD);
      if (L.tile(tx + 1, ty) !== '#' && L.tile(tx + 1, ty) !== '=') B.rect(g, x + 15, y, 1, 16, P.wallTopD);
      if (ty === 3 || ty === 17) {
        // stepped merlons along the parapet
        for (const k of [1, 9]) { B.rect(g, x + k, y + 3, 6, 3, P.wallTopL); B.rect(g, x + k + 1, y + 1, 4, 2, P.wallTopL); B.rect(g, x + k, y + 6, 6, 1, P.wallTopD); }
      }
      return true;
    },
    niche(g, x, y, w, h, L, tx) {
      if (tx >= 12 && tx <= 16) return;
      B.rect(g, x + 6, y + 5, 20, 1, '#b89a6a'); B.rect(g, x + 6, y + 5, 1, 25, '#b89a6a'); B.rect(g, x + 25, y + 5, 1, 25, '#b89a6a');
      A().stripedArch(g, x + 10, y + 10, 12, 20, 'horseshoe', RED, CREAM, '#4a3426', 0.8, 2);
    },
    smallNiche(g, x, y, L, tx) {
      if ([12, 28].includes(tx)) return;
      A().stripedArch(g, x + 5, y + 5, 6, 9, 'horseshoe', RED, CREAM, '#3a2a20', 0.8, 1);
    },
    decor(g, L) {
      const cx = 15 * T, y = 4 * T;
      // blind arches of the maqsura on either side of the mihrab
      for (const s of [-1, 1]) A().stripedArch(g, cx + s * 27 - 7, y + 9, 14, 22, 'horseshoe', RED, CREAM, '#4a3426', 0.8, 2);
      // the mihrab: a horseshoe arch of gold and green voussoirs inside a rectangular frame
      B.rect(g, cx - 15, y + 1, 31, 31, pal.mihrabPanel);
      B.rect(g, cx - 15, y + 1, 31, 1, pal.mihrabTrim); B.rect(g, cx - 15, y + 1, 1, 31, pal.mihrabTrim); B.rect(g, cx + 15, y + 1, 1, 31, pal.mihrabTrim);
      A().frieze(g, cx - 13, y + 3, 27, 3, pal.mihrabTrim, pal.mihrabBand, 11);
      A().stripedArch(g, cx - 8, y + 10, 17, 22, 'horseshoe', '#d9b44a', '#2f7a5a', '#3a2418', 0.8, 3);
      B.px(g, cx, y + 22, '#ffe7a0');
      B.rect(g, cx - 16, y + 30, 33, 2, '#b89a6a');
    },
    column() {
      const c = B.canvas(10, 22), g = c.g;
      B.rect(g, 1, 19, 8, 3, '#c9b48a'); B.rect(g, 1, 19, 8, 1, '#e0cca4');
      B.rect(g, 2, 4, 6, 15, '#8a8e96'); B.rect(g, 2, 4, 1, 15, '#a9adb4'); B.rect(g, 6, 4, 2, 15, '#6c7078');
      B.rect(g, 0, 0, 10, 4, '#e2cc94'); B.rect(g, 1, 3, 8, 1, '#b89a5a');
      for (const xx of [2, 5, 7]) B.px(g, xx, 1, '#b89a5a');
      B.outline(c, '#2a1c14');
      return c;
    },
  };

  const objects = [
    ['lamp', 'wall', 4, 5], ['lamp', 'wall', 8, 5], ['lamp', 'wall', 21, 5], ['lamp', 'wall', 25, 5],
    ['lamp', 'hang', 5, 7], ['lamp', 'hang', 24, 7], ['lamp', 'hang', 5, 11], ['lamp', 'hang', 24, 11],
    ['lamp', 'ring', 14, 12, { dx: 8, count: 12, rx: 16, radius: 74, chainH: 40 }],
    ['rug', 11, 6, 8], ['rug', 11, 10, 8], ['rug', 11, 14, 8],
    ['pile', 2, 15],
    ['minaret', 28, 18],
    ['decor', 29.5, 19, drawTower, { h: 72 }],
    ['basin', 2, 19, 2, 2], ['basin', 26, 19, 2, 2],
    ['source', 'well', 14, 21],
    ['rack', 11, 19, 1, 4], ['rack', 18, 19, 1, 4],
    ['tree', 4.5, 21, 'round', 10], ['tree', 8.5, 21, 'round', 11], ['tree', 21.5, 21, 'round', 11], ['tree', 25.5, 21, 'round', 10],
    ['tree', 4.5, 23, 'round', 11], ['tree', 8.5, 23, 'round', 10], ['tree', 21.5, 23, 'round', 10], ['tree', 25.5, 23, 'round', 11],
    ['shoes', 6.2, 19.6, 0], ['shoes', 12.4, 21.6, 1], ['shoes', 16.6, 20.6, 0], ['shoes', 18.8, 22.4, 1],
    ['shoes', 23.4, 19.7, 0], ['shoes', 11.0, 23.5, 1], ['shoes', 27.0, 21.6, 0],
  ];
  for (const ty of [9, 13]) {
    for (let i = 0; i < COLS.length; i++) objects.push(['column', 2 * i + 1, ty, 8]);
    const base = ty * T + 13;
    objects.push(['decor', 15, (base + 0.5) / T, drawArcade, { xs: COLS, base }]);
  }

  B.LEVELS[3] = {
    id: 'cordoba',
    name: 'Great Mosque of Córdoba',
    short: 'Córdoba',
    place: 'Córdoba, al-Andalus',
    flag: 'ES',
    prayer: 'Isha',
    prayerNote: 'the night prayer',
    time: 228,
    skyRows: 3,
    thumb: { x: 240, y: 14 },
    intro: 'Córdoba, in the tenth century. A forest of columns and arches fills the prayer hall. Weave between them to lay the rugs and light the lamps.',
    readyText: 'Everything is ready. Climb the minaret.',
    waterHint: 'Draw water from the well',
    doneText: { rugs: 'The saffs run straight beneath the arches.' },
    history: 'Begun in 785 under Abd al-Rahman I and enlarged over the next two centuries, the Great Mosque of Córdoba is famous for its forest of columns and red-and-white double arches. Its mihrab, built in the 960s, shines with gold mosaic.',
    map: [
      '                              ',
      '                              ',
      '                              ',
      '##############################',
      '#============================#',
      '#============================#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#############dddd#############',
      '#============dddd============#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,g,,,g,,,,,,,,,,,,g,,,g,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,g,,,g,,,,,,,,,,,,g,,,g,,,#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '##############################',
    ],
    start: [14, 19],
    entry: [14.5, 16],
    objects,
    sky: [
      { p: 0, top: '#2e3a6e', bot: '#b87266', amb: [0.72, 0.66, 0.74], cloud: '#5a5070', stars: 0.25 },
      { p: 0.4, top: '#222a58', bot: '#7a4a6a', amb: [0.56, 0.53, 0.66], cloud: '#3e3a58', stars: 0.55 },
      { p: 0.75, top: '#161c40', bot: '#3e3458', amb: [0.44, 0.43, 0.58], cloud: '#2c2a44', stars: 0.85 },
      { p: 1, top: '#0e1230', bot: '#262446', amb: [0.37, 0.37, 0.52], cloud: '#20203a', stars: 1 },
    ],
    clouds: 3,
    sunIcon: 'moon',
    ambience(p) { return { crickets: 0.45 + p * 0.25, wind: 0.1, birds: p < 0.2 ? 0.15 : 0 }; },
    minaretScene: { style: 'square', body: '#d8c39a', shade: '#b8a27a', trim: RED, cap: '#c9a24a', top: '#0e1230', bot: '#3a3256', moon: true, arch: 'horseshoe' },
    pal,
    theme,
  };
})();
