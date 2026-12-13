/* Level 1 — Sixty Dome Mosque (Shait Gumbad Masjid), Bagerhat, Bangladesh.
   Twist: monsoon rain makes the stones near the entrance slippery. */
'use strict';
(function () {
  const B = window.BTA, T = 16;
  const A = () => B.Art;
  B.LEVELS = B.LEVELS || [];

  const pal = {
    hallFloor: 'stone', hallA: '#a69a88', hallB: '#9b8f7d', hallLine: '#7b705f',
    courtFloor: 'brick', courtA: '#a66a4e', courtB: '#965d44', courtLine: '#6b3d2c',
    doorFloor: 'stone', doorArea: 'door', doorA: '#8a8178', doorB: '#7d756c', doorLine: '#5c554e',
    grassA: '#4f6e34', grassB: '#3f5c29', grassC: '#6a8a42',
    wallTop: '#b7623f', wallTopL: '#d07c55', wallTopD: '#7f3d27',
    faceStyle: 'brick', face: '#b45a3a', faceAlt: '#a34f33', mortar: '#7a3a28', cornice: '#c97350', plinth: '#8a4430',
    niche: '#6a3022', nicheFrame: '#d48a5e', archType: 'pointed', archK: 0.72,
    mihrabFrame: '#7a3526', mihrabPanel: '#b85e3d', mihrabTrim: '#e2a066', mihrabNiche: '#4e2418', mihrabBand: '#8a3f2b',
    water: '#3d6366', waterL: '#8fb9b4', rim: '#9a5a42', poolWall: '#2c4a4c',
    rug: '#9a2c2a', rugDark: '#5e1a1c', rugBorder: '#d6a24a', rugField: '#ab4036', fringe: '#efe3c8',
    lampStyle: 'brass', lampMetal: '#c49a48', lampDark: '#6a4c22', glassOff: '#4d3e33', light: '#ffbf76', chain: '#3d2c20',
    wood: '#6e4430', woodD: '#45291b', woodL: '#8e5e40',
    basin: '#b49a82', basinD: '#86705c', basinL: '#d2bca2',
    stepA: '#a58e76', stepB: '#8f7963', stepL: '#c8b298',
    door: '#5b3a28', doorFrame: '#3a2018',
    trunk: '#6f5038', trunkL: '#8c6a4a', palm: '#3e6e34', palmD: '#2a5226',
    trees: { trunk: '#5e4430', leaf: '#3c6a30', leafD: '#2a4f24', leafL: '#5a8a40', fruit: '#c9a23a' },
    dome: '#b9643f', domeL: '#d98a5e', domeS: '#8a432b',
  };

  const tower = { body: '#b45a3a', shade: '#8f4530', trim: '#d07c55', dome: '#b9643f', domeL: '#d98a5e', domeS: '#8a432b', finial: '#c9a14a' };

  const theme = {
    backdrop(g, L) {
      const w = L.pw;
      // coconut palms beyond the mosque
      const far = { trunk: '#55554a', trunkL: '#606052', palm: '#41604a', palmD: '#344d3d' };
      for (let i = 0; i < 7; i++) A().palm(g, 12 + i * 64 + (i % 2) * 20, 46, far, 0, 28 + (i % 3) * 7);
      // the flat roof and its many low domes (77 in the real building, in 7 rows of 11)
      B.rect(g, 8, 38, w - 16, 10, '#a3553a');
      B.rect(g, 8, 38, w - 16, 1, '#c06a48');
      const mid = Math.round(13 * T);
      for (let x = 20; x < w - 12; x += 14) {
        if (Math.abs(x - mid) < 16) continue;
        A().dome(g, x, 40, 6, 5, { base: '#a35a3c', light: '#bf7250', shade: '#844530' }, { col: '#6e3a24', h: 2 });
      }
      for (let x = 15; x < w - 8; x += 16) {
        if (Math.abs(x - mid) < 14) continue;
        A().dome(g, x, 47, 7, 6, { base: pal.dome, light: pal.domeL, shade: pal.domeS }, { col: '#6e3a24', h: 2 });
      }
      // the central nave is roofed with curved, hut-shaped (chauchala) vaults instead of domes
      for (let i = 0; i < 12; i++) {
        const hw = 14 - Math.round(Math.pow(i / 11, 1.6) * 12);
        B.rect(g, mid - hw, 47 - i, hw * 2, 1, i === 0 ? '#7a3826' : '#b05e3e');
        B.rect(g, mid + Math.round(hw * 0.3), 47 - i, hw - Math.round(hw * 0.3), 1, '#8c4630');
      }
      B.rect(g, mid - 15, 46, 30, 2, '#c97350');
    },
    wallTop(g, x, y, tx, ty, L) {
      B.rect(g, x, y, 16, 16, pal.wallTop);
      if (L.tile(tx, ty - 1) !== '#') { B.rect(g, x, y, 16, 2, pal.wallTopL); }
      if (L.tile(tx, ty + 1) !== '#') B.rect(g, x, y + 13, 16, 3, pal.wallTopD);
      if (L.tile(tx - 1, ty) !== '#' && L.tile(tx - 1, ty) !== '=') B.rect(g, x, y, 1, 16, pal.wallTopD);
      if (L.tile(tx + 1, ty) !== '#' && L.tile(tx + 1, ty) !== '=') B.rect(g, x + 15, y, 1, 16, pal.wallTopD);
      // terracotta rosette band along long wall runs
      if (L.tile(tx - 1, ty) === '#' && L.tile(tx + 1, ty) === '#') {
        for (const ox of [4, 12]) { B.px(g, x + ox, y + 7, '#e5a070'); B.px(g, x + ox - 1, y + 8, '#a04a30'); B.px(g, x + ox + 1, y + 8, '#a04a30'); B.px(g, x + ox, y + 9, '#e5a070'); }
      }
      return true;
    },
    niche(g, x, y, w, h, L, tx) {
      // blind arched niches recall the many mihrabs of the qibla wall
      A().archFrame(g, x + 8, y + 8, 16, h - 11, 'pointed', pal.nicheFrame, pal.niche, 0.72);
      A().arch(g, x + 11, y + 13, 10, h - 16, 'pointed', '#58281c', 0.72);
      B.px(g, x + 16, y + 6, '#e5a070'); B.px(g, x + 15, y + 5, '#e5a070'); B.px(g, x + 17, y + 5, '#e5a070');
    },
    decor(g, L) {
      // main mihrab at the centre of the qibla wall
      A().mihrab(g, 13 * T - 14, 4 * T + 1, 28, 31, pal);
      // corner towers; the right one holds the stair we climb
      A().minaret(g, 23 * T + 8, 4 * T + 2, 56, 'bengal', tower);
      A().minaret(g, 1 * T + 8, 4 * T + 2, 46, 'bengal', tower);
    },
    column() {
      const c = B.canvas(12, 38), g = c.g;
      B.rect(g, 1, 33, 10, 5, '#6f6a62'); B.rect(g, 1, 33, 10, 1, '#8f8a82');
      B.rect(g, 3, 8, 6, 25, '#7a766e'); B.rect(g, 3, 8, 1, 25, '#9d988f'); B.rect(g, 7, 8, 2, 25, '#5e5b55');
      for (const yy of [14, 21, 28]) B.rect(g, 3, yy, 6, 1, '#5e5b55');
      B.rect(g, 1, 4, 10, 4, '#a5553a'); B.rect(g, 0, 1, 12, 3, '#b8623f'); B.rect(g, 1, 4, 10, 1, '#c97350');
      B.outline(c, '#2a1a14');
      return c;
    },
  };

  B.LEVELS[0] = {
    id: 'bagerhat',
    name: 'Sixty Dome Mosque',
    short: 'Sixty Dome',
    place: 'Bagerhat, Bangladesh',
    flag: 'BD',
    prayer: 'Maghrib',
    prayerNote: 'the sunset prayer',
    time: 170,
    skyRows: 3,
    intro: 'Monsoon rain has made the stones by the entrance slippery. Step carefully.',
    slipToast: 'Careful, the wet stones are slippery!',
    waterHint: 'Fill a bucket at the pond steps',
    history: 'Built in the 15th century under Khan Jahan Ali, the Sixty Dome Mosque is the largest historic mosque in Bangladesh. Despite its name, its roof carries 77 low domes, and it is part of a UNESCO World Heritage Site.',
    map: [
      '                          ',
      '                          ',
      '                          ',
      '##########################',
      '#========================#',
      '#========================#',
      '#........................#',
      '#........................#',
      '#........................#',
      '#........................#',
      '#........................#',
      '#........................#',
      '#........................#',
      '###########dddd###########',
      '#==========dddd==========#',
      '#""",,,,,,;;;;;;;,,,,,,,"#',
      '#"",,,,,,;;;;;;;;;,~~~~~~#',
      '#",,,,""",;;;;;;;,,~~~~~~#',
      '#""""""""",,;;;;,,"~~~~~~#',
      '##########################',
    ],
    start: [6, 16],
    entry: [12, 12],
    objects: [
      ['lamp', 'wall', 4, 5], ['lamp', 'wall', 8, 5], ['lamp', 'wall', 17, 5], ['lamp', 'wall', 21, 5],
      ['lamp', 'hang', 8, 11], ['lamp', 'hang', 17, 11],
      ['rug', 9, 7, 8], ['rug', 9, 9, 8],
      ['pile', 2, 11],
      ['column', 5, 8], ['column', 20, 8], ['column', 5, 11], ['column', 20, 11],
      ['minaret', 23, 5],
      ['rack', 8, 15, 2, 6],
      ['shoes', 10.6, 15.8, 0], ['shoes', 12.4, 16.5, 1], ['shoes', 14.5, 15.7, 0], ['shoes', 15.9, 17.0, 1], ['shoes', 11.3, 17.7, 0],
      ['source', 'ghat', 18, 17],
      ['basin', 3, 17, 2, 3],
      ['tree', 1.7, 16.1, 'palm', 40], ['tree', 24.3, 15.9, 'palm', 44], ['tree', 6.5, 18.9, 'round', 16],
    ],
    rain: { count: 120, color: '#c3d1e4' },
    clouds: 8,
    sky: [
      { p: 0, top: '#7f8ea3', bot: '#cdbfae', amb: [0.93, 0.93, 0.96], cloud: '#9aa2ae', stars: 0 },
      { p: 0.45, top: '#6b7490', bot: '#d9a786', amb: [0.86, 0.8, 0.78], cloud: '#8d8a95', stars: 0 },
      { p: 0.75, top: '#454b6c', bot: '#c07a5e', amb: [0.62, 0.55, 0.64], cloud: '#6a6378', stars: 0.05 },
      { p: 1, top: '#22263d', bot: '#6a4a5c', amb: [0.42, 0.42, 0.57], cloud: '#3d3a4e', stars: 0.3 },
    ],
    sunIcon: 'sun',
    ambience(p) { return { rain: 0.85, birds: p < 0.55 ? 0.45 : 0.1, frogs: 0.2 + p * 0.8, crickets: p > 0.7 ? 0.4 : 0 }; },
    minaretScene: { style: 'bengal', body: '#b45a3a', shade: '#8f4530', trim: '#d07c55', cap: '#b9643f', top: '#1d2138', bot: '#b86a52', moon: true, rain: true },
    pal,
    theme,
  };
})();
