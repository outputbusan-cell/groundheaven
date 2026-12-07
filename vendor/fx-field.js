/* 낙원동산 dot field: a grid of dots behind a hero. A soft ring trails the pointer,
   pushes the dots it crosses outward and tints them lime, then they settle back.
   No pointer for a while -> the ring drifts on its own. Self-written, no dependencies. */
(function () {
  function start(target) {
    if (!target) return;
    var st = document.createElement('style'); st.textContent = 'body{background:#F7F7F4}#app>div{background:transparent!important}@media(max-width:640px){.nk-field{opacity:.4}}'; document.head.appendChild(st);
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var wrap = document.createElement('div');
    wrap.setAttribute('aria-hidden', 'true'); wrap.className = 'nk-field';
    wrap.style.cssText = 'position:absolute;left:0;top:0;width:100%;pointer-events:none;z-index:-1;overflow:hidden';
    var cv = document.createElement('canvas');
    cv.style.cssText = 'display:block;width:100%;height:100%';
    wrap.appendChild(cv);
    document.body.appendChild(wrap);
    if (getComputedStyle(document.body).position === 'static') document.body.style.position = 'relative';
    var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = 0, H = 0, pts = [], GAP = 22;
    var ptr = { x: -9999, y: -9999, tx: -9999, ty: -9999, last: 0 }, R = 0;

    function layout() {
      var r = target.getBoundingClientRect(), top = r.top + window.scrollY;
      wrap.style.top = top + 'px'; wrap.style.height = r.height + 'px';
      if (Math.abs(W - r.width) < 1 && Math.abs(H - r.height) < 1 && pts.length) return;
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      GAP = W < 600 ? 18 : 22;
      pts = [];
      for (var y = GAP / 2; y < H; y += GAP) for (var x = GAP / 2; x < W; x += GAP) pts.push({ x: x, y: y, ox: x, oy: y, vx: 0, vy: 0, h: 0 });
    }
    function local(e) {
      var r = wrap.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    window.addEventListener('pointermove', function (e) {
      var p = local(e);
      if (p.y < -80 || p.y > H + 80) return;
      ptr.tx = p.x; ptr.ty = p.y; ptr.last = performance.now();
    }, { passive: true });
    window.addEventListener('resize', layout);
    new ResizeObserver(layout).observe(target);

    var t0 = performance.now(), running = true;
    function frame(now) {
      if (!running) return;
      var t = (now - t0) / 1000;
      if (now - ptr.last > 2500) {          // idle: drift on a slow figure-eight
        ptr.tx = W * (0.5 + 0.42 * Math.sin(t * 0.3));
        ptr.ty = H * (0.5 + 0.3 * Math.sin(t * 0.7));
      }
      ptr.x += (ptr.tx - ptr.x) * 0.12; ptr.y += (ptr.ty - ptr.y) * 0.12;
      if (ptr.x < -5000) { ptr.x = ptr.tx; ptr.y = ptr.ty; }
      R = Math.min(W, H) * 0.16 + Math.sin(t * 1.6) * 10;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], dx = p.ox - ptr.x, dy = p.oy - ptr.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        var band = Math.exp(-Math.pow((d - R) / 26, 2));            // strongest on the ring
        if (band > 0.02) { p.vx += dx / d * band * 1.6; p.vy += dy / d * band * 1.6; p.h = Math.max(p.h, band); }
        p.vx += (p.ox - p.x) * 0.06; p.vy += (p.oy - p.y) * 0.06;  // spring home
        p.vx *= 0.82; p.vy *= 0.82;
        p.x += p.vx; p.y += p.vy; p.h *= 0.94;
        if (p.h > 0.08) {
          ctx.fillStyle = 'rgba(200,245,43,' + Math.min(1, p.h * 1.3).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(p.x, p.y, 1.6 + p.h * 2.4, 0, 6.2832); ctx.fill();
          ctx.fillStyle = 'rgba(11,11,11,' + (0.55 * p.h).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(p.x, p.y, 1, 0, 6.2832); ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(11,11,11,0.13)';
          ctx.fillRect(p.x - 0.8, p.y - 0.8, 1.6, 1.6);
        }
      }
      requestAnimationFrame(frame);
    }
    layout();
    if (reduce) {                              // one still frame, no motion
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = 'rgba(11,11,11,0.13)';
      pts.forEach(function (p) { ctx.fillRect(p.x - 0.8, p.y - 0.8, 1.6, 1.6); });
      return;
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) running = false; else if (!running) { running = true; requestAnimationFrame(frame); }
    });
    requestAnimationFrame(frame);
  }
  window.nkField = start;
})();
