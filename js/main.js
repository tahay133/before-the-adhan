/* Before the Adhan — boot, integer scaling and the main loop. */
'use strict';
(function () {
  const B = window.BTA;
  let canvas, g;

  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight;
    let s = Math.floor(Math.min(vw / B.W, vh / B.H));
    if (s < 1) s = Math.min(vw / B.W, vh / B.H); // very small screens: shrink rather than crop
    canvas.style.width = Math.round(B.W * s) + 'px';
    canvas.style.height = Math.round(B.H * s) + 'px';
  }

  function boot() {
    canvas = document.getElementById('game');
    g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    B.Save.load();
    B.Audio.muted = !!B.Save.data.muted;
    B.Sprites.init();
    B.Sprites.buildItems({ rug: '#9a2c2a', rugBorder: '#d6a24a', rugDark: '#5e1a1c' });
    B.Input.init(canvas);
    resize();
    window.addEventListener('resize', resize);
    B.Game.start();
    let last = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      let dt = (now - last) / 1000;
      last = now;
      if (dt > 0.1) dt = 0.1;
      if (dt < 0) dt = 0;
      B.Game.update(dt);
      g.imageSmoothingEnabled = false;
      B.Game.draw(g);
      B.Input.endFrame();
    }
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
