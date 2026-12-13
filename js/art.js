/* Before the Adhan — shared pixel-art painters for architecture, floors, rugs, lamps and plants. */
'use strict';
(function () {
  const B = window.BTA;
  const Art = {};

  // ---------- arches ----------
  // Fills an arch-shaped opening with bounding box (x, y, w, h).
  // type: 'pointed' (k: 0.5 round .. 1 equilateral), 'round', 'horseshoe', 'ogee', 'cusped'
  Art.arch = function (g, x, y, w, h, type, col, k) {
    g.fillStyle = col;
    const half = w / 2, cx = x + half;
    let ah;
    k = k || 0.8;
    if (type === 'round') ah = half;
    else if (type === 'horseshoe') ah = half * 1.86;
    else if (type === 'ogee') ah = half * 1.5;
    else { const R = w * k; ah = Math.sqrt(R * R - (R - half) * (R - half)); }
    ah = Math.min(ah, h);
    for (let r = 0; r < h; r++) {
      const dy = ah - (r + 0.5);
      let hw;
      if (dy <= 0) hw = half;
      else if (type === 'round') hw = Math.sqrt(Math.max(0, half * half - dy * dy));
      else if (type === 'horseshoe') {
        const R = half * 1.2, c = Math.sqrt(R * R - half * half);
        const d = dy - c;
        hw = Math.sqrt(Math.max(0, R * R - d * d));
      } else if (type === 'ogee') {
        const t = dy / ah; // 1 at apex, 0 at spring
        hw = half * (t < 0.5 ? 1 - 0.35 * Math.pow(t / 0.5, 2) : 0.65 * Math.pow((1 - t) / 0.5, 0.8));
      } else {
        const R = w * k;
        const xl = x + R - Math.sqrt(Math.max(0, R * R - dy * dy));
        hw = Math.max(0, cx - xl);
      }
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      if (x1 > x0) g.fillRect(x0, y + r, x1 - x0, 1);
    }
  };
  // Arch with a frame of thickness t.
  Art.archFrame = function (g, x, y, w, h, type, frameCol, innerCol, k, t) {
    t = t || 1;
    Art.arch(g, x - t, y - t, w + 2 * t, h + t, type, frameCol, k);
    Art.arch(g, x, y, w, h, type, innerCol, k);
  };
  // Alternating voussoirs (Córdoba red-and-white): draws a striped arch ring.
  Art.stripedArch = function (g, x, y, w, h, type, colA, colB, inner, k, t) {
    t = t || 3;
    const tmp = B.canvas(w + 2 * t + 2, h + t + 2);
    Art.arch(tmp.g, 1, 1, w + 2 * t, h + t, type, colA, k);
    // stripes: radial wedges approximated by vertical-ish bands across the ring
    const cx = 1 + t + w / 2, cy = 1 + t + Math.min(h, w * 0.5);
    const id = tmp.g.getImageData(0, 0, tmp.width, tmp.height);
    const B2 = B.rgb(colB);
    for (let yy = 0; yy < tmp.height; yy++) {
      for (let xx = 0; xx < tmp.width; xx++) {
        const i = (yy * tmp.width + xx) * 4;
        if (!id.data[i + 3]) continue;
        const a = Math.atan2(yy - cy, xx - cx);
        const band = Math.floor((a + Math.PI) / (Math.PI / 9));
        if (band % 2) { id.data[i] = B2[0]; id.data[i + 1] = B2[1]; id.data[i + 2] = B2[2]; }
      }
    }
    tmp.g.putImageData(id, 0, 0);
    tmp.g.globalCompositeOperation = 'destination-out';
    Art.arch(tmp.g, 1 + t, 1 + t, w, h, type, '#000', k);
    tmp.g.globalCompositeOperation = 'source-over';
    if (inner) Art.arch(g, x, y, w, h, type, inner, k);
    g.drawImage(tmp, x - t - 1, y - t - 1);
  };

  // ---------- domes ----------
  // P: {base, light, shade, rim?}; finial: {col, h, crescent}
  Art.dome = function (g, cx, by, rx, ry, P, finial, drumH) {
    if (drumH) {
      B.rect(g, cx - rx + 1, by - drumH + 1, rx * 2 - 1, drumH, P.drum || P.shade);
      B.rect(g, cx - rx + 1, by - drumH + 1, rx * 2 - 1, 1, P.rim || P.light);
      by -= drumH;
    }
    for (let y = 0; y <= ry; y++) {
      const t = y / ry;
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - t * t)));
      const row = by - y;
      g.fillStyle = P.base; g.fillRect(cx - w, row, 2 * w + 1, 1);
      const sx = cx + Math.round(w * 0.3);
      g.fillStyle = P.shade; g.fillRect(sx, row, cx + w - sx + 1, 1);
      if (t > 0.2 && t < 0.85 && w > 2) {
        g.fillStyle = P.light; g.fillRect(cx - Math.round(w * 0.62), row, Math.max(1, Math.round(w * 0.22)), 1);
      }
    }
    if (P.rim) B.rect(g, cx - rx, by, rx * 2 + 1, 1, P.rim);
    if (finial) {
      const fh = finial.h || 4;
      B.rect(g, cx, by - ry - fh, 1, fh, finial.col);
      if (finial.crescent) { B.px(g, cx - 1, by - ry - fh - 1, finial.col); B.px(g, cx + 1, by - ry - fh - 1, finial.col); B.px(g, cx - 1, by - ry - fh, finial.col); }
      else B.px(g, cx, by - ry - fh - 1, finial.col);
      if (finial.ball) B.rect(g, cx - 1, by - ry - 2, 3, 2, finial.col);
    }
  };

  // ---------- masonry ----------
  Art.bricks = function (g, x, y, w, h, a, b, mortar, bw, bh, seed) {
    bw = bw || 6; bh = bh || 3;
    const r = B.rng(seed || 7);
    B.rect(g, x, y, w, h, mortar);
    for (let yy = 0, row = 0; yy < h; yy += bh, row++) {
      const off = row % 2 ? Math.floor(bw / 2) : 0;
      for (let xx = -off; xx < w; xx += bw) {
        const x0 = Math.max(0, xx), x1 = Math.min(w, xx + bw - 1);
        if (x1 <= x0) continue;
        g.fillStyle = r() < 0.5 ? a : b;
        if (r() < 0.12) g.fillStyle = B.mix(a, mortar, 0.25);
        g.fillRect(x + x0, y + yy, x1 - x0, Math.min(bh - 1, h - yy));
      }
    }
  };
  Art.blocks = function (g, x, y, w, h, a, b, line, bw, bh, seed) {
    bw = bw || 16; bh = bh || 8;
    const r = B.rng(seed || 3);
    B.rect(g, x, y, w, h, line);
    for (let yy = 0, row = 0; yy < h; yy += bh, row++) {
      const off = row % 2 ? Math.floor(bw / 2) : 0;
      for (let xx = -off; xx < w; xx += bw) {
        const x0 = Math.max(0, xx), x1 = Math.min(w, xx + bw - 1);
        if (x1 <= x0) continue;
        g.fillStyle = r() < 0.5 ? a : b;
        g.fillRect(x + x0, y + yy, x1 - x0, Math.min(bh - 1, h - yy));
      }
    }
  };

  // Abstract calligraphy-like frieze (decorative strokes, deliberately not legible text).
  Art.frieze = function (g, x, y, w, h, fg, bg, seed) {
    B.rect(g, x, y, w, h, bg);
    const r = B.rng(seed || 11);
    const base = y + h - 3;
    for (let xx = x + 2; xx < x + w - 2; xx++) {
      if (r() < 0.75) B.px(g, xx, base, fg);
      if (r() < 0.16) { const hh = 2 + Math.floor(r() * (h - 4)); B.rect(g, xx, base - hh, 1, hh, fg); }
      if (r() < 0.08) B.px(g, xx, y + 1 + Math.floor(r() * 2), fg);
      if (r() < 0.07) { B.px(g, xx, base - 1, fg); B.px(g, xx + 1, base - 2, fg); }
    }
  };

  // ---------- floors ----------
  Art.floor = function (g, x, y, tx, ty, kind, P, area) {
    area = area || 'hall';
    const r = B.rng((tx * 73856093) ^ (ty * 19349663) ^ 0x5bd1e995);
    const A = P[area + 'A'] || P.hallA, Bc = P[area + 'B'] || P.hallB, Ln = P[area + 'Line'] || P.hallLine;
    switch (kind) {
      case 'brick': {
        B.rect(g, x, y, 16, 16, Ln);
        for (let j = 0; j < 4; j++) {
          const off = (ty * 4 + j) % 2 ? 4 : 0;
          for (let i = -1; i < 3; i++) {
            const bx = i * 8 + off;
            const x0 = Math.max(0, bx), x1 = Math.min(16, bx + 7);
            if (x1 <= x0) continue;
            g.fillStyle = r() < 0.5 ? A : Bc;
            g.fillRect(x + x0, y + j * 4, x1 - x0, 3);
          }
        }
        break;
      }
      case 'stone': {
        g.fillStyle = (tx + ty) % 2 ? A : Bc; g.fillRect(x, y, 16, 16);
        B.rect(g, x, y + 15, 16, 1, Ln); B.rect(g, x + 15, y, 1, 16, Ln);
        if (r() < 0.5) B.px(g, x + 2 + Math.floor(r() * 12), y + 2 + Math.floor(r() * 12), Ln);
        break;
      }
      case 'marble': {
        B.rect(g, x, y, 16, 16, (tx + ty) % 2 ? A : Bc);
        B.rect(g, x, y + 15, 16, 1, Ln); B.rect(g, x + 15, y, 1, 16, Ln);
        let vx = x + Math.floor(r() * 16), vy = y;
        for (let i = 0; i < 10; i++) { if (r() < 0.6) B.px(g, vx, vy, P.vein || Ln); vx += r() < 0.5 ? 1 : 0; vy += 2; if (vx > x + 14 || vy > y + 14) break; }
        break;
      }
      case 'tile': {
        for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
          B.rect(g, x + i * 8, y + j * 8, 8, 8, Ln);
          B.rect(g, x + i * 8, y + j * 8, 7, 7, r() < 0.5 ? A : Bc);
        }
        break;
      }
      case 'sandstone': {
        B.rect(g, x, y, 16, 16, Ln);
        B.rect(g, x, y, 15, 7, r() < 0.5 ? A : Bc);
        B.rect(g, x, y + 8, 7, 7, r() < 0.5 ? A : Bc);
        B.rect(g, x + 8, y + 8, 7, 7, r() < 0.5 ? A : Bc);
        break;
      }
      case 'grass': {
        B.rect(g, x, y, 16, 16, P.grassA);
        for (let i = 0; i < 9; i++) {
          const gx = x + Math.floor(r() * 16), gy = y + Math.floor(r() * 15);
          B.px(g, gx, gy, P.grassB); if (r() < 0.5) B.px(g, gx, gy + 1, P.grassB);
          if (r() < 0.15) B.px(g, gx, gy, P.grassC || P.grassA);
        }
        break;
      }
      case 'earth': {
        B.rect(g, x, y, 16, 16, A);
        for (let i = 0; i < 6; i++) B.px(g, x + Math.floor(r() * 16), y + Math.floor(r() * 16), r() < 0.5 ? Bc : Ln);
        break;
      }
      case 'flag': {
        B.rect(g, x, y, 16, 16, Ln);
        const s = (tx * 3 + ty * 5) % 3;
        if (s === 0) { B.rect(g, x, y, 9, 7, A); B.rect(g, x + 10, y, 6, 7, Bc); B.rect(g, x, y + 8, 5, 8, Bc); B.rect(g, x + 6, y + 8, 10, 8, A); }
        else if (s === 1) { B.rect(g, x, y, 6, 9, Bc); B.rect(g, x + 7, y, 9, 5, A); B.rect(g, x + 7, y + 6, 9, 10, Bc); B.rect(g, x, y + 10, 6, 6, A); }
        else { B.rect(g, x, y, 15, 7, A); B.rect(g, x, y + 8, 8, 8, A); B.rect(g, x + 9, y + 8, 7, 7, Bc); }
        break;
      }
      case 'courtTile': {
        B.rect(g, x, y, 16, 16, (tx + ty) % 2 ? A : Bc);
        B.rect(g, x, y + 15, 16, 1, Ln); B.rect(g, x + 15, y, 1, 16, Ln);
        break;
      }
      case 'sand': {
        B.rect(g, x, y, 16, 16, A);
        for (let i = 0; i < 5; i++) B.px(g, x + Math.floor(r() * 16), y + Math.floor(r() * 16), Bc);
        break;
      }
      default: B.rect(g, x, y, 16, 16, '#777');
    }
  };
  // Wet overlay: darker, glossy streaks.
  Art.wet = function (g, x, y, tx, ty, P) {
    const r = B.rng((tx * 9301) ^ (ty * 49297));
    g.fillStyle = 'rgba(20,30,50,0.28)'; g.fillRect(x, y, 16, 16);
    for (let i = 0; i < 3; i++) {
      const sx = x + Math.floor(r() * 12), sy = y + Math.floor(r() * 15);
      g.fillStyle = 'rgba(210,225,240,0.35)'; g.fillRect(sx, sy, 2 + Math.floor(r() * 4), 1);
    }
    if (r() < 0.45) {
      const px = x + 3 + Math.floor(r() * 6), py = y + 4 + Math.floor(r() * 7);
      g.fillStyle = 'rgba(40,60,90,0.35)'; g.fillRect(px, py, 6, 3); g.fillRect(px + 1, py - 1, 4, 5);
    }
  };

  // ---------- mihrab ----------
  Art.mihrab = function (g, x, y, w, h, P) {
    const type = P.archType || 'pointed', k = P.archK;
    B.rect(g, x - 1, y, w + 2, h, P.mihrabFrame);
    B.rect(g, x, y + 1, w, h - 1, P.mihrabPanel);
    if (P.mihrabBand) Art.frieze(g, x + 2, y + 2, w - 4, 5, P.mihrabTrim, P.mihrabBand, 31);
    const top = P.mihrabBand ? 9 : 4;
    Art.archFrame(g, x + 4, y + top, w - 8, h - top, type, P.mihrabTrim, P.mihrabNiche, k, 2);
    Art.arch(g, x + 7, y + top + 4, w - 14, h - top - 4, type, B.shade(P.mihrabNiche, 0.78), k);
    const cx = x + Math.floor(w / 2);
    B.rect(g, cx, y + top + 5, 1, 4, P.mihrabTrim);
    B.rect(g, cx - 1, y + top + 9, 3, 3, P.mihrabTrim);
    B.px(g, cx, y + top + 10, '#fff1c4');
    // spandrel rosettes
    B.px(g, x + 3, y + top, P.mihrabTrim); B.px(g, x + w - 4, y + top, P.mihrabTrim);
    B.rect(g, x - 2, y + h - 2, w + 4, 2, P.mihrabFrame);
  };

  // ---------- saff runner rug ----------
  Art.rug = function (len, P) {
    const w = len * 16;
    const c = B.canvas(w, 16), g = c.g;
    B.rect(g, 1, 1, w - 2, 14, P.rugBorder);
    B.rect(g, 2, 2, w - 4, 12, P.rugDark);
    B.rect(g, 3, 3, w - 6, 10, P.rug);
    for (let i = 0; i < len; i++) {
      const sx = i * 16;
      if (i > 0) B.rect(g, sx, 2, 1, 12, P.rugBorder);
      Art.arch(g, sx + 4, 4, 8, 9, 'pointed', P.rugDark, 0.85);
      Art.arch(g, sx + 5, 5, 6, 8, 'pointed', P.rugField || B.mix(P.rug, '#ffffff', 0.12), 0.85);
      B.px(g, sx + 8, 7, P.rugBorder);
      B.rect(g, sx + 6, 11, 4, 1, P.rugDark);
    }
    for (let yy = 2; yy < 14; yy += 2) { B.px(g, 0, yy, P.fringe || '#ece2cc'); B.px(g, w - 1, yy, P.fringe || '#ece2cc'); }
    return c;
  };
  Art.rugRoll = function (P) {
    const c = B.canvas(14, 7), g = c.g;
    B.rect(g, 2, 1, 12, 5, P.rug);
    B.rect(g, 2, 1, 12, 1, B.mix(P.rug, '#ffffff', 0.25));
    B.rect(g, 2, 5, 12, 1, P.rugDark);
    B.rect(g, 6, 1, 1, 5, P.rugBorder); B.rect(g, 10, 1, 1, 5, P.rugBorder);
    B.ellipse(g, 2, 3, 2, 2, P.rugBorder); B.px(g, 2, 3, P.rugDark);
    B.outline(c, '#2a1a14');
    return c;
  };

  // ---------- lamps ----------
  // Draws a lantern whose top-centre is (cx, top). Returns the light centre y.
  Art.lantern = function (g, cx, top, P, lit, flick, style) {
    style = style || P.lampStyle || 'brass';
    const metal = P.lampMetal || '#b8913f', dark = P.lampDark || '#6c4f22';
    const glass = lit ? (P.glassLit || '#ffd98a') : (P.glassOff || '#4d4038');
    const core = lit ? (flick > 0.5 ? '#fff6d6' : '#ffe8a8') : (P.glassOff2 || '#3a302a');
    if (style === 'kandil') {
      // Ottoman-style glass oil lamp bowl
      B.rect(g, cx - 3, top + 2, 7, 1, metal);
      B.rect(g, cx - 3, top + 3, 7, 3, glass);
      B.rect(g, cx - 2, top + 6, 5, 1, glass);
      B.px(g, cx, top + 7, metal);
      B.px(g, cx, top + 4, core);
      if (lit) B.px(g, cx, top + 3, core);
      B.rect(g, cx - 3, top + 3, 1, 3, B.shade(glass, 0.8));
      return top + 4;
    }
    if (style === 'bronze') {
      B.px(g, cx, top, dark);
      B.rect(g, cx - 1, top + 1, 3, 1, metal);
      B.rect(g, cx - 2, top + 2, 5, 2, metal);
      B.rect(g, cx - 3, top + 4, 7, 4, metal);
      B.px(g, cx - 2, top + 5, glass); B.px(g, cx, top + 5, glass); B.px(g, cx + 2, top + 5, glass);
      B.px(g, cx - 1, top + 6, core); B.px(g, cx + 1, top + 6, core);
      B.rect(g, cx - 4, top + 8, 9, 1, dark);
      B.px(g, cx, top + 9, dark);
      return top + 5;
    }
    // 'brass' cage lantern (default) and 'modern'
    B.px(g, cx, top, dark);
    B.rect(g, cx - 1, top + 1, 3, 1, metal);
    B.rect(g, cx - 2, top + 2, 5, 1, metal);
    B.rect(g, cx - 3, top + 3, 7, 1, dark);
    B.rect(g, cx - 3, top + 4, 7, 5, metal);
    B.rect(g, cx - 2, top + 4, 5, 5, glass);
    B.rect(g, cx, top + 4, 1, 5, style === 'modern' ? glass : metal);
    if (lit) { B.rect(g, cx - 1, top + 5, 3, 3, core); B.px(g, cx, top + 5 + (flick > 0.5 ? 0 : 1), '#ffffff'); }
    else B.rect(g, cx - 1, top + 6, 3, 2, core);
    B.rect(g, cx - 3, top + 9, 7, 1, dark);
    B.rect(g, cx - 1, top + 10, 3, 1, metal);
    B.px(g, cx, top + 11, dark);
    return top + 6;
  };
  Art.chain = function (g, cx, top, len, col) {
    for (let i = 0; i < len; i++) {
      if (i % 2 === 0) B.px(g, cx, top + i, col);
    }
  };

  // ---------- plants ----------
  Art.palm = function (g, x, y, P, sway, h) {
    h = h || 34;
    const trunk = P.trunk || '#7a5a3c', tl = P.trunkL || '#9a7650';
    for (let i = 0; i < h; i++) {
      const bend = Math.round(Math.sin((i / h) * 1.6) * 3 + (sway || 0) * (i / h));
      B.rect(g, x - 1 + bend, y - i, 3, 1, i % 3 === 0 ? tl : trunk);
    }
    const topX = x + Math.round(Math.sin(1.6) * 3 + (sway || 0)), topY = y - h;
    const leaf = P.palm || '#3f7a3a', leafD = P.palmD || '#2b5a2a';
    const fronds = [[-14, 4], [-10, -4], [-3, -8], [5, -7], [12, -3], [15, 5], [-8, 7], [9, 8]];
    for (const [fx, fy] of fronds) {
      const ex = topX + fx + (sway || 0) * 0.5, ey = topY + fy;
      const n = 14;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const px = topX + (ex - topX) * t, py = topY + (ey - topY) * t + Math.sin(t * Math.PI) * -2 + t * t * 3;
        B.px(g, px, py, leaf); B.px(g, px, py + 1, leafD);
        if (i % 2 === 0 && i > 2) B.px(g, px + (fx > 0 ? -1 : 1), py + 2, leafD);
      }
    }
    B.rect(g, topX - 1, topY - 1, 3, 3, leafD);
    B.px(g, topX - 1, topY + 2, '#6a4a2a'); B.px(g, topX + 1, topY + 2, '#6a4a2a');
  };
  Art.roundTree = function (g, x, y, P, sway, h, r) {
    h = h || 14; r = r || 9;
    B.rect(g, x - 1, y - h, 3, h, P.trunk || '#6a4a30');
    const cx = x + Math.round(sway || 0), cy = y - h - r + 3;
    B.circle(g, cx, cy, r, P.leafD || '#2f5a2a');
    B.circle(g, cx - 1, cy - 1, r - 1, P.leaf || '#3f7a35');
    B.circle(g, cx - 3, cy - 3, Math.max(2, r - 5), P.leafL || '#5a9a45');
    if (P.fruit) for (let i = 0; i < 5; i++) B.px(g, cx - r + 3 + ((i * 7) % (2 * r - 5)), cy - 2 + ((i * 5) % r), P.fruit);
  };
  Art.cypress = function (g, x, y, P, sway, h) {
    h = h || 40;
    B.rect(g, x - 1, y - 4, 3, 4, P.trunk || '#5a4030');
    for (let i = 0; i < h; i++) {
      const t = i / h;
      const w = Math.round(5 * Math.sin(Math.min(1, t * 1.2) * Math.PI * 0.95) + 1);
      const s = Math.round((sway || 0) * t);
      B.rect(g, x - w + s, y - 4 - i, w * 2 + 1, 1, P.leafD || '#25452a');
      B.rect(g, x - w + s, y - 4 - i, Math.max(1, w), 1, P.leaf || '#35603a');
    }
  };

  // ---------- minarets (backdrop) ----------
  // Draws a minaret centred at x with its base at baseY.
  Art.minaret = function (g, x, baseY, h, style, P) {
    const body = P.body, shade = P.shade, trim = P.trim, cap = P.cap || P.trim;
    if (style === 'pencil') {
      // Ottoman: slender cylinder, balconies, tall lead cone
      const w = 7;
      B.rect(g, x - 4, baseY - 10, 9, 10, body); B.rect(g, x + 2, baseY - 10, 3, 10, shade);
      B.rect(g, x - 3, baseY - h, w, h - 10, body); B.rect(g, x + 1, baseY - h, 3, h - 10, shade);
      const balcs = P.balconies || 2;
      for (let i = 1; i <= balcs; i++) {
        const by = baseY - Math.round((h - 6) * (0.35 + 0.55 * (i - 1) / Math.max(1, balcs - 1 || 1)));
        B.rect(g, x - 5, by, 11, 2, trim); B.rect(g, x - 4, by + 2, 9, 1, shade);
      }
      for (let i = 0; i < 16; i++) { const ww = Math.max(0, Math.round(4 - i / 4)); B.rect(g, x - ww, baseY - h - i, ww * 2 + 1, 1, cap); }
      B.rect(g, x, baseY - h - 20, 1, 4, P.finial || '#d8b860');
      return;
    }
    if (style === 'mughal') {
      // octagonal sandstone shaft with white bands and a chhatri (small domed pavilion) on top
      B.rect(g, x - 5, baseY - h, 11, h, body); B.rect(g, x + 2, baseY - h, 4, h, shade);
      for (let yy = baseY - h + 6; yy < baseY; yy += 9) B.rect(g, x - 5, yy, 11, 1, P.band || '#e9dfcf');
      for (const f of [0.3, 0.62, 0.9]) { const by = baseY - Math.round(h * f); B.rect(g, x - 7, by, 15, 2, trim); B.rect(g, x - 6, by + 2, 13, 1, shade); }
      B.rect(g, x - 5, baseY - h - 6, 1, 6, body); B.rect(g, x + 5, baseY - h - 6, 1, 6, body); B.rect(g, x, baseY - h - 6, 1, 6, body);
      Art.dome(g, x, baseY - h - 6, 6, 5, { base: P.dome || '#efe8dc', light: '#ffffff', shade: P.domeS || '#c9c0b0' }, { col: P.finial || '#d8b860', h: 3 });
      B.rect(g, x - 7, baseY - h - 7, 15, 1, trim);
      return;
    }
    if (style === 'square') {
      // Andalusian square tower with paired arched windows
      B.rect(g, x - 7, baseY - h, 15, h, body); B.rect(g, x + 3, baseY - h, 5, h, shade);
      for (let yy = baseY - h + 8; yy < baseY - 6; yy += 14) {
        Art.arch(g, x - 4, yy, 3, 7, 'horseshoe', P.win || '#3a2a22'); Art.arch(g, x + 1, yy, 3, 7, 'horseshoe', P.win || '#3a2a22');
      }
      B.rect(g, x - 8, baseY - h - 2, 17, 2, trim);
      B.rect(g, x - 4, baseY - h - 12, 9, 10, body); B.rect(g, x + 1, baseY - h - 12, 4, 10, shade);
      Art.arch(g, x - 2, baseY - h - 10, 5, 7, 'horseshoe', P.win || '#3a2a22');
      B.rect(g, x - 5, baseY - h - 13, 11, 1, trim);
      Art.dome(g, x, baseY - h - 13, 3, 3, { base: cap, light: B.mix(cap, '#fff', 0.3), shade: B.shade(cap, 0.8) }, { col: P.finial || '#d8b860', h: 3, ball: true });
      return;
    }
    if (style === 'bengal') {
      // round tapering corner tower with a small cupola (as at Bagerhat)
      for (let i = 0; i < h; i++) {
        const w = Math.round(6 - (i / h) * 1.5);
        B.rect(g, x - w, baseY - i, w * 2 + 1, 1, i % 6 === 0 ? trim : body);
        B.rect(g, x + Math.round(w * 0.35), baseY - i, w - Math.round(w * 0.35) + 1, 1, i % 6 === 0 ? B.shade(trim, 0.85) : shade);
      }
      B.rect(g, x - 6, baseY - h - 1, 13, 2, trim);
      Art.dome(g, x, baseY - h - 1, 5, 5, { base: P.dome || body, light: P.domeL || trim, shade: P.domeS || shade }, { col: P.finial || '#c9a14a', h: 2 });
      return;
    }
    // 'modern' slender minaret with balconies and a pointed cap (Pattani, Madinah)
    B.rect(g, x - 4, baseY - h, 9, h, body); B.rect(g, x + 2, baseY - h, 3, h, shade);
    for (let yy = baseY - h + 10; yy < baseY - 4; yy += 12) B.rect(g, x - 1, yy, 3, 5, P.win || '#5a6a60');
    for (const f of P.balc || [0.45, 0.82]) { const by = baseY - Math.round(h * f); B.rect(g, x - 6, by, 13, 2, trim); B.rect(g, x - 5, by + 2, 11, 1, shade); for (let k = -5; k <= 5; k += 2) B.px(g, x + k, by - 1, trim); }
    B.rect(g, x - 3, baseY - h - 6, 7, 6, body); B.rect(g, x + 1, baseY - h - 6, 3, 6, shade);
    for (let i = 0; i < 10; i++) { const ww = Math.max(0, Math.round(4 - i / 2.4)); B.rect(g, x - ww, baseY - h - 6 - i, ww * 2 + 1, 1, cap); }
    B.rect(g, x, baseY - h - 19, 1, 3, P.finial || '#d8b860');
    B.px(g, x - 1, baseY - h - 20, P.finial || '#d8b860'); B.px(g, x + 1, baseY - h - 20, P.finial || '#d8b860');
  };

  B.Art = Art;
})();
