/* Fluid mask on the hero portrait.
   The portrait is a cut-out figure. Behind it, a slow liquid field of soft
   colour moves inside the frame, so the figure sits in changing light.
   Plain JavaScript, no library. If anything fails, the frame keeps its
   plain background colour. */
(function () {
  'use strict';

  var figure = document.querySelector('.hero-portrait');
  if (!figure) return;
  var img = figure.querySelector('img');
  if (!img) return;

  var canvas = document.createElement('canvas');
  canvas.className = 'fluid-mask';
  canvas.setAttribute('aria-hidden', 'true');
  figure.insertBefore(canvas, figure.firstChild);

  var ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.parentNode.removeChild(canvas);
    return;
  }

  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w = 0;
  var h = 0;
  var rafId = 0;
  var lastTime = 0;
  var carry = 0;
  var inView = true;
  var started = 0;

  // Soft colour pools. Values are fractions of the portrait box.
  var POOLS = [
    { x: 0.30, y: 0.72, r: 0.62, vx: 0.010, vy: -0.006, color: '193, 43, 53', alpha: 0.18 },
    { x: 0.72, y: 0.38, r: 0.55, vx: -0.008, vy: 0.009, color: '193, 43, 53', alpha: 0.12 },
    { x: 0.55, y: 0.86, r: 0.50, vx: 0.006, vy: 0.005, color: '36, 33, 31', alpha: 0.06 },
    { x: 0.14, y: 0.30, r: 0.46, vx: 0.007, vy: 0.008, color: '240, 218, 211', alpha: 0.34 }
  ];

  var pools = POOLS.map(function (p) {
    return { x: p.x, y: p.y, r: p.r, vx: p.vx, vy: p.vy, color: p.color, alpha: p.alpha };
  });

  function measure() {
    var rect = figure.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    draw(0);
  }

  function draw(dt) {
    if (!w || !h) return;
    var base = Math.min(w, h);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#e2ecea';
    ctx.fillRect(0, 0, w, h);

    for (var i = 0; i < pools.length; i++) {
      var p = pools[i];
      if (dt > 0) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < -0.4) p.x = 1.4;
        if (p.x > 1.4) p.x = -0.4;
        if (p.y < -0.4) p.y = 1.4;
        if (p.y > 1.4) p.y = -0.4;
      }
      var cx = p.x * w;
      var cy = p.y * h;
      var radius = p.r * base;
      var grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, 'rgba(' + p.color + ',' + p.alpha + ')');
      grad.addColorStop(0.55, 'rgba(' + p.color + ',' + (p.alpha * 0.45).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(' + p.color + ',0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
  }

  function loop(now) {
    rafId = window.requestAnimationFrame(loop);
    if (!started) started = now;
    if (!inView) {
      lastTime = now;
      return;
    }
    if (!lastTime) lastTime = now;
    carry += Math.min(now - lastTime, 120);
    lastTime = now;
    // Calm and slow: about 24 frames per second is plenty.
    if (carry < 42) return;
    var step = Math.min(carry, 120) / 1000;
    carry = 0;
    draw(step);
  }

  function start() {
    if (reduceQuery.matches) {
      draw(0);
      return;
    }
    if (!rafId) rafId = window.requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
    lastTime = 0;
    carry = 0;
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(measure).observe(figure);
  } else {
    window.addEventListener('resize', measure);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
    }, { rootMargin: '120px' }).observe(figure);
  }

  if (reduceQuery.addEventListener) {
    reduceQuery.addEventListener('change', function () {
      if (reduceQuery.matches) {
        stop();
        draw(0);
      } else {
        started = 0;
        start();
      }
    });
  }

  measure();
  start();
  window.addEventListener('pagehide', stop);
})();
