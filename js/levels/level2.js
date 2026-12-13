/* Level 2 — Pattani Central Mosque, Pattani, Thailand.
   Twist: monsoon gusts blow leaves into the pool and push the rugs out of line. */
'use strict';
(function () {
  const B = window.BTA, T = 16;
  const A = () => B.Art;
  B.LEVELS = B.LEVELS || [];

  const pal = {
    hallFloor: 'marble', hallA: '#e6e2d8', hallB: '#dad5c9', hallLine: '#b9b3a6', vein: '#cbc5b8',
    courtFloor: 'courtTile', courtA: '#d6cfbf', courtB: '#cbc3b1', courtLine: '#a59d8c',
    doorFloor: 'marble',
    grassA: '#5b8a3c', grassB: '#4a7531', grassC: '#76a34b',
    wallTop: '#e7e3da', wallTopL: '#ffffff', wallTopD: '#b5b0a4',
    faceStyle: 'plaster', face: '#efebe2', faceAlt: '#ddd8cc', cornice: '#2f7a4f', plinth: '#c4bfb2',
    niche: '#2a5644', nicheFrame: '#3c8a5c', archType: 'pointed', archK: 0.62,
    mihrabFrame: '#2f6e4a', mihrabPanel: '#e9e4d6', mihrabTrim: '#c8a24a', mihrabNiche: '#2d5a44', mihrabBand: '#2f6e4a',
    water: '#4a8a9a', waterL: '#c4e8ef', rim: '#e0dbd0', poolWall: '#3a6e7a',
    rug: '#2e6b4a', rugDark: '#1b4430', rugBorder: '#d8c27a', rugField: '#3b7e59', fringe: '#f1ead8',
    lampStyle: 'brass', lampMetal: '#c9a54e', lampDark: '#6e5426', glassOff: '#4f4a3e', light: '#ffc884', chain: '#4a4234',
    wood: '#7a5a3a', woodD: '#4a3422', woodL: '#9a7650',
    basin: '#d8d3c6', basinD: '#a9a395', basinL: '#f2eee4', tapMetal: '#c9b27a',
    door: '#2f6e4a', doorFrame: '#1d4632',
    trunk: '#7a6248', trunkL: '#98805e', palm: '#3f8a3e', palmD: '#2a642c',
    dome: '#2f8a55', domeL: '#62bd84', domeS: '#1d6a3e',
  };
  const green = { base: pal.dome, light: pal.domeL, shade: pal.domeS, drum: '#e4e0d6', rim: '#ffffff' };
  const tower = { body: '#efebe2', shade: '#cfcabe', trim: '#2f8a55', cap: '#2f8a55', win: '#2a5644', balc: [0.5, 0.82] };

  const theme = {
    backdrop(g, L) {
      const w = L.pw, cx = 14 * T;
      const far = { trunk: '#6a6a5e', trunkL: '#76766a', palm: '#4d7a55', palmD: '#3d6446' };
      for (let i = 0; i < 8; i++) A().palm(g, 10 + i * 58 + (i % 2) * 14, 47, far, 0, 26 + (i % 3) * 8);
      B.rect(g, 36, 36, w - 72, 12, '#e4e0d6'); B.rect(g, 36, 36, w - 72, 1, '#ffffff');
      for (let x = 40; x < w - 40; x += 6) B.rect(g, x, 34, 3, 2, '#e4e0d6');
      for (const dx of [-96, -56, 56, 96]) A().dome(g, cx + dx, 37, 9, 10, green, { col: '#d8b860', h: 4, crescent: true }, 4);
      A().dome(g, cx, 33, 27, 22, green, { col: '#d8b860', h: 7, crescent: true }, 9);
      for (let i = -3; i <= 3; i++) A().arch(g, cx + i * 7 - 2, 26, 4, 6, 'pointed', '#2a5644', 0.6);
      A().minaret(g, 25 * T + 8, 48, 60, 'modern', tower);
    },
    niche(g, x, y, w, h) {
      A().archFrame(g, x + 9, y + 7, 14, h - 10, 'pointed', pal.nicheFrame, pal.niche, 0.62);
      B.rect(g, x + 16, y + 12, 1, h - 15, '#e9e4d6');
      B.rect(g, x + 10, y + 18, 12, 1, '#e9e4d6');
      B.rect(g, x + 7, y + h - 4, 18, 2, '#3c8a5c');
    },
    smallNiche(g, x, y) {
      A().archFrame(g, x + 5, y + 5, 6, 8, 'pointed', pal.nicheFrame, pal.niche, 0.62);
    },
    decor(g, L) {
      A().mihrab(g, 14 * T - 14, 4 * T + 1, 28, 31, pal);
      A().minaret(g, 2 * T + 8, 4 * T + 2, 62, 'modern', tower);
    },
    column() {
      const c = B.canvas(10, 36), g = c.g;
      B.rect(g, 1, 31, 8, 5, '#d8d3c6'); B.rect(g, 2, 6, 6, 25, '#efebe2'); B.rect(g, 6, 6, 2, 25, '#cfcabe');
      B.rect(g, 0, 2, 10, 4, '#2f7a4f'); B.rect(g, 1, 6, 8, 1, '#c8a24a');
      B.outline(c, '#2a2a24');
      return c;
    },
  };

  const leafSpots = [[8.5, 16.55], [12.5, 16.55], [17, 16.55], [20.5, 16.55], [7.5, 18.55], [11, 18.55], [15.5, 18.55], [19.5, 18.55]];

  B.LEVELS[1] = {
    id: 'pattani',
    name: 'Pattani Central Mosque',
    short: 'Pattani Central',
    place: 'Pattani, Thailand',
    flag: 'TH',
    prayer: 'Asr',
    prayerNote: 'the afternoon prayer',
    time: 180,
    skyRows: 3,
    thumb: { x: 224, y: 4 },
    intro: 'Monsoon winds are rising. Gusts will blow leaves into the pool and push the rugs out of line.',
    windToast: 'A monsoon gust! Check the rugs and the pool.',
    readyText: 'Everything is ready. Climb the minaret.',
    doneText: { wudu: 'The pool is clear and the taps are flowing.' },
    history: 'Completed in the 1960s, Pattani Central Mosque is one of the largest mosques in Thailand. Its green domes rise above a long reflecting pool, and it is a centre of life for the Muslim community of the far south.',
    map: [
      '                            ',
      '                            ',
      '                            ',
      '############################',
      '#==========================#',
      '#==========================#',
      '#..........................#',
      '#..........................#',
      '#..........................#',
      '#..........................#',
      '#..........................#',
      '#..........................#',
      '############dddd############',
      '#===========dddd===========#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#""",,,,,,,,,,,,,,,,,,,,"""#',
      '#""",,~~~~~~~~~~~~~~~~,,"""#',
      '#""",,~~~~~~~~~~~~~~~~,,"""#',
      '#""",,~~~~~~~~~~~~~~~~,,"""#',
      '#""",,,,,,,,,,,,,,,,,,,,"""#',
      '############################',
    ],
    start: [14, 15],
    entry: [13, 11],
    objects: [
      ['lamp', 'wall', 5, 5], ['lamp', 'wall', 10, 5], ['lamp', 'wall', 17, 5], ['lamp', 'wall', 22, 5],
      ['lamp', 'stand', 5, 15], ['lamp', 'stand', 22, 15],
      ['rug', 8, 7, 12], ['rug', 8, 9, 12],
      ['pile', 2, 10],
      ['minaret', 2, 5],
      ['tap', 3, 13, 'wall'], ['tap', 5, 13, 'wall'], ['tap', 7, 13, 'wall'],
      ['leaf', 9, 16.55], ['leaf', 13.5, 18.55], ['leaf', 18.5, 16.55],
      ['rack', 10, 14, 1, 4], ['rack', 17, 14, 1, 4],
      ['shoes', 12.3, 14.7, 0], ['shoes', 15.6, 14.6, 1], ['shoes', 14.0, 15.5, 0], ['shoes', 8.6, 15.4, 1], ['shoes', 19.4, 15.5, 0], ['shoes', 11.0, 19.5, 1],
      ['tree', 2, 15.7, 'palm', 42], ['tree', 25.6, 15.7, 'palm', 46], ['tree', 2.2, 19.8, 'palm', 38], ['tree', 25.4, 19.8, 'palm', 40],
    ],
    wind: { first: 8, every: [11, 16], strength: 0.9, rugs: 1, base: 0.3, leaves: { max: 4, total: 4, spots: leafSpots } },
    clouds: 10,
    sky: [
      { p: 0, top: '#7fa6c2', bot: '#e2e6dc', amb: [0.99, 0.99, 0.98], cloud: '#bcc5cb', stars: 0 },
      { p: 0.5, top: '#6787a0', bot: '#d9d2b6', amb: [0.9, 0.89, 0.86], cloud: '#99a1ab', stars: 0 },
      { p: 0.8, top: '#4d637c', bot: '#d4b48a', amb: [0.75, 0.72, 0.72], cloud: '#7c7f90', stars: 0 },
      { p: 1, top: '#3a4864', bot: '#c7966f', amb: [0.62, 0.6, 0.65], cloud: '#626477', stars: 0 },
    ],
    sunIcon: 'sun',
    ambience(p) { return { wind: 0.55, birds: 0.5 - p * 0.3, crickets: p > 0.8 ? 0.3 : 0 }; },
    minaretScene: { style: 'modern', body: '#efebe2', shade: '#cfcabe', trim: '#2f8a55', cap: '#2f8a55', top: '#3a4a6a', bot: '#e0a070', sun: true, day: true },
    pal,
    theme,
  };
})();
