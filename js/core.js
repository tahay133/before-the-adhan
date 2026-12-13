/* Before the Adhan — core helpers: maths, colour, pixel drawing, save data. */
'use strict';
(function () {
  const B = (window.BTA = window.BTA || {});

  B.W = 320;          // internal resolution
  B.H = 180;
  B.T = 16;           // tile size

  // ---------- maths ----------
  B.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  B.lerp = (a, b, t) => a + (b - a) * t;
  B.smooth = (t) => { t = B.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  B.approach = (v, target, d) => (v < target ? Math.min(v + d, target) : Math.max(v - d, target));
  B.rand = (a, b) => a + Math.random() * (b - a);
  B.randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  B.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  B.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  B.rectDist = function (px, py, r) {
    const dx = Math.max(r.x - px, 0, px - (r.x + r.w));
    const dy = Math.max(r.y - py, 0, py - (r.y + r.h));
    return Math.sqrt(dx * dx + dy * dy);
  };
  B.overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  // ---------- colour ----------
  const rgbCache = {};
  B.rgb = function (hex) {
    if (rgbCache[hex]) return rgbCache[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgbCache[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]);
  };
  B.hex = function (r, g, b) {
    const c = (v) => B.clamp(Math.round(v), 0, 255);
    return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1);
  };
  B.mix = function (a, b, t) {
    const A = B.rgb(a), C = B.rgb(b);
    return B.hex(A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t, A[2] + (C[2] - A[2]) * t);
  };
  B.shade = function (c, f) { const A = B.rgb(c); return B.hex(A[0] * f, A[1] * f, A[2] * f); };
  B.rgba = function (c, a) { const A = B.rgb(c); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'; };

  // ---------- canvases & pixel drawing ----------
  B.canvas = function (w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, w | 0);
    c.height = Math.max(1, h | 0);
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    c.g = g;
    return c;
  };
  B.px = function (g, x, y, c) { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); };
  B.rect = function (g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  B.circle = function (g, cx, cy, r, c) {
    g.fillStyle = c;
    for (let y = -r; y <= r; y++) {
      const w = Math.floor(Math.sqrt(Math.max(0, r * r - y * y)) + 0.35);
      g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1);
    }
  };
  B.ellipse = function (g, cx, cy, rx, ry, c) {
    g.fillStyle = c;
    for (let y = -ry; y <= ry; y++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
      g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1);
    }
  };
  B.line = function (g, x0, y0, x1, y1, c) {
    g.fillStyle = c;
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (let i = 0; i < 2000; i++) {
      g.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  };
  // Draw a character grid. rows: array of strings, map: char -> colour.
  B.grid = function (g, rows, map, ox, oy) {
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const col = map[row[x]];
        if (col) { g.fillStyle = col; g.fillRect(ox + x, oy + y, 1, 1); }
      }
    }
  };
  // Add a 1px outline around every opaque shape on a canvas.
  B.outline = function (c, col, diagonal) {
    const g = c.g || c.getContext('2d');
    const w = c.width, h = c.height;
    const id = g.getImageData(0, 0, w, h);
    const d = id.data;
    const out = new Uint8ClampedArray(d);
    const C = B.rgb(col);
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (d[i + 3] !== 0) continue;
        let n = at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1);
        if (!n && diagonal) n = at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1);
        if (n) { out[i] = C[0]; out[i + 1] = C[1]; out[i + 2] = C[2]; out[i + 3] = 255; }
      }
    }
    g.putImageData(new ImageData(out, w, h), 0, 0);
    return c;
  };
  B.flipH = function (src) {
    const c = B.canvas(src.width, src.height);
    c.g.translate(src.width, 0);
    c.g.scale(-1, 1);
    c.g.drawImage(src, 0, 0);
    return c;
  };
  // Vertical banded gradient (retro look).
  B.bands = function (g, x, y, w, h, top, bottom, step) {
    step = step || 2;
    const n = Math.max(1, Math.ceil(h / step));
    for (let i = 0; i < n; i++) {
      g.fillStyle = B.mix(top, bottom, n === 1 ? 0 : i / (n - 1));
      g.fillRect(x, y + i * step, w, Math.min(step, h - i * step));
    }
  };
  // Checker dither of colour c over a rectangle (density 0..1 in 4 steps).
  B.dither = function (g, x, y, w, h, c, density) {
    g.fillStyle = c;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const xx = x + i, yy = y + j;
        const m = ((xx & 1) + ((yy & 1) << 1));
        const th = [0, 2, 3, 1][m] / 4;
        if (density > th) g.fillRect(xx, yy, 1, 1);
      }
    }
  };

  // ---------- save data ----------
  B.Save = {
    key: 'beforeTheAdhan.v1',
    data: { unlocked: 1, done: [], muted: false },
    load() {
      try {
        const s = window.localStorage.getItem(this.key);
        if (s) {
          const d = JSON.parse(s);
          if (d && typeof d === 'object') {
            if (typeof d.unlocked === 'number') this.data.unlocked = B.clamp(d.unlocked | 0, 1, 6);
            if (Array.isArray(d.done)) this.data.done = d.done.map(Boolean);
            if (typeof d.muted === 'boolean') this.data.muted = d.muted;
          }
        }
      } catch (e) { /* storage unavailable: play without saving */ }
    },
    write() {
      try { window.localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { /* ignore */ }
    },
    complete(i) {
      this.data.done[i] = true;
      this.data.unlocked = Math.max(this.data.unlocked, Math.min(6, i + 2));
      this.write();
    },
  };
})();
