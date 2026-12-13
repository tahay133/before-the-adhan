/* Dev-only test harness (not included in the itch.io build).
   Load in the browser console:  var s=document.createElement('script');s.src='tools/dev-harness.js';document.body.appendChild(s)
   Then: BTA_TEST.reach(i)  -> reachability report for level i
         BTA_TEST.solve(i)  -> completes level i through the real interaction code */
'use strict';
(function () {
  const B = window.BTA;
  const fake = { k: {}, hits: {}, held(k) { return !!this.k[k]; }, hit(k) { return !!this.hits[k]; } };

  function start(i) {
    B.Game.set(new B.Scenes.Play(i));
    const s = B.Game.scene; s.mode = 'play'; s.fade = 0;
    return s;
  }
  function step(L, n, act) {
    for (let i = 0; i < (n || 1); i++) {
      fake.hits = act && i === 0 ? { act: true } : {};
      L.update(1 / 60, fake, false);
    }
    fake.hits = {};
  }
  function flood(L) {
    const S = 4, W = Math.ceil(L.pw / S), H = Math.ceil(L.ph / S);
    const seen = new Uint8Array(W * H), q = [];
    const sx = Math.floor(L.player.x / S), sy = Math.floor(L.player.y / S);
    seen[sy * W + sx] = 1; q.push([sx, sy]);
    while (q.length) {
      const [x, y] = q.pop();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen[ny * W + nx]) continue;
        if (L.blocked(nx * S + 2, ny * S + 2)) continue;
        seen[ny * W + nx] = 1; q.push([nx, ny]);
      }
    }
    return { S, W, H, seen };
  }
  function carryFor(o) {
    const n = o.constructor.name;
    if (n === 'RugSlot') return { type: 'rug' };
    if (n === 'Basin') return { type: 'bucket' };
    if (n === 'ShoeRack') return { type: 'shoes', n: 1, v: [0] };
    return null;
  }
  // Find a reachable spot from which o is the interaction target.
  function spotFor(L, F, o) {
    const z = o.zone();
    const P = L.player, keep = { x: P.x, y: P.y, dir: P.dir, carry: P.carry };
    let found = null;
    for (let y = Math.floor((z.y - 24) / F.S); y <= Math.ceil((z.y + z.h + 30) / F.S) && !found; y++) {
      for (let x = Math.floor((z.x - 24) / F.S); x <= Math.ceil((z.x + z.w + 24) / F.S) && !found; x++) {
        if (x < 0 || y < 0 || x >= F.W || y >= F.H || !F.seen[y * F.W + x]) continue;
        for (const dir of ['up', 'down', 'left', 'right']) {
          P.x = x * F.S + 2; P.y = y * F.S + 2; P.dir = dir; P.carry = carryFor(o);
          L.findTarget();
          if (L.target === o || (o === L.door && B.rectDist(P.x, P.y - 3, z) < 9)) { found = { x: P.x, y: P.y, dir }; break; }
        }
      }
    }
    Object.assign(P, keep);
    return found;
  }

  window.BTA_TEST = {
    reach(i) {
      const s = start(i), L = s.level, F = flood(L);
      const bad = [];
      for (const o of L.interactables) if (!spotFor(L, F, o)) bad.push(o.constructor.name + '@' + Math.round(o.zone().x / 16) + ',' + Math.round(o.zone().y / 16));
      return { level: i, objects: L.interactables.length, unreachable: bad };
    },
    solve(i) {
      const s = start(i), L = s.level, P = L.player, F = flood(L), log = [];
      let walk = 0;
      const go = (o) => { const sp = spotFor(L, F, o); if (!sp) { log.push('NO SPOT ' + o.constructor.name); return false; } walk += Math.abs(sp.x - P.x) + Math.abs(sp.y - P.y); P.x = sp.x; P.y = sp.y; P.dir = sp.dir; P.vx = P.vy = 0; step(L, 1); return true; };
      const act = (o) => { if (!go(o)) return; step(L, 1, true); step(L, 60); };
      for (const r of L.rugs) { act(L.pile); act(r); }
      for (const l of L.lamps) act(l);
      for (const o of L.objects) {
        const n = o.constructor.name;
        if (n === 'Basin') { const src = L.objects.find((q) => q.constructor.name === 'WaterSource'); while (o.level < o.need) { act(src); act(o); } }
        if (n === 'Tap' || (n === 'Leaf' && !o.gone)) act(o);
      }
      for (let pass = 0; pass < 3; pass++) {
        for (const p of L.pairs) {
          if (p.gone) continue;
          act(p);
          if (P.carry && P.carry.n >= 3) act(L.racks.find((r) => r.count < r.cap));
        }
        if (P.carry) for (const r of L.racks) if (P.carry && r.count < r.cap) act(r);
      }
      // straighten anything the wind disturbed meanwhile
      for (const r of L.rugs) if (r.mis) act(r);
      for (const l of L.leaves) if (!l.gone) act(l);
      const report = { level: i, rugs: L.units('rugs'), lamps: L.units('lamps'), wudu: L.units('wudu'), shoes: L.units('shoes'), allDone: L.allDone(), elapsed: L.elapsed.toFixed(1), limit: L.limit, walkPx: Math.round(walk), estSec: Math.round(L.elapsed + walk / 74), log };
      act(L.door);
      report.climbing = L.climbing;
      return report;
    },
  };
})();
