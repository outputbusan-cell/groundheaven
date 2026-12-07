/* 낙원동산 12/2: 어디서 누르든 3D 세팅룸으로 이어지게. 행사·장비·견적 링크를 그 상태의 3D로 바꾸고, 3D 바로가기 버튼을 띄움. */
(function () {
  var IMG = { 'gear-dj-booth': 'add=dj', 'gear-dj-beam': 'add=dj,light', 'gear-event-sound': 'add=large', 'gear-small-sound': 'add=small', 'gear-house-set': 'pre=party', 'gear-backline': 'add=band', 'gear-stage-light': 'add=light', 'gear-strobe-haze': 'add=haze', 'gear-beam-only': 'add=light', 'gear-led': 'add=led', 'gear-stage': 'add=stage_m', 'gear-truss': 'add=truss_box', 'gear-conf': 'add=interp,intercom', 'gear-stagecar': 'add=car', 'gear-projector': 'add=projector', 'gear-screen': 'add=projector', 'gear-mapping': 'map=wall', 'gear-mapping-op': 'map=wall&add=mapop', 'gear-laptop': 'add=laptop', 'gear-tech': 'add=tech' };
  var NAME = { 'DJ 부스 세트': 'add=dj', '하우스 파티 장비 세트': 'pre=party', '스피커 세트': 'add=small', '행사 음향 시스템': 'add=large', '밴드 백라인': 'add=band', '무대조명 세트': 'add=light', '스트로브·헤이즈': 'add=haze', 'LED 스크린': 'add=led', '무대 단상': 'add=stage_m', '트러스': 'add=truss_box', '회의용 마이크·동시통역': 'add=interp,intercom', '무대차량 올인원': 'add=car', '빔프로젝터 연출': 'add=projector', '빔프로젝터만 (안시별)': 'add=projector', 'DJ + 빔 세트': 'add=dj,projector', '프로젝션 맵핑': 'map=wall', '테크니션 붙이기': 'add=tech', '거실 레이브': 'space=hall&pre=rave', '루프탑 선셋': 'pre=party&space=rooftop', '해변 애프터': 'pre=party&space=beach' };
  var page = (location.pathname.split('/').pop() || 'index.html');
  function room(q) { return 'room.html' + (q ? '?' + q : ''); }
  function links() {
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
      if (a.closest('.allpages,#nk-intro .card') && !/gear\.html#ask/.test(a.getAttribute('href'))) return;
      var h = a.getAttribute('href');
      if (/^gear\.html#ask/.test(h)) { a.setAttribute('href', room('go=quote')); return; }
      if (/^room\.html#pre-/.test(h)) { a.setAttribute('href', room('pre=' + h.split('#pre-')[1])); return; }
      if (h === 'gear.html' && page !== 'gear.html') {
        var im = a.querySelector('img'), key = im && (im.getAttribute('src') || '').replace(/^.*\/|\.jpg$/g, '');
        if (key && IMG[key]) { a.setAttribute('href', room(IMG[key])); return; }
        if (/매핑/.test(a.textContent)) { a.setAttribute('href', room('map=wall')); return; }
        if (/장비|담기|맡기는/.test(a.textContent)) { a.setAttribute('href', room('go=g-sound')); }
      }
    });
  }
  function gearButtons() {
    Array.prototype.forEach.call(document.querySelectorAll('h3'), function (h) {
      var q = NAME[(h.textContent || '').trim()]; if (!q || h.__nk3d) return; h.__nk3d = 1;
      var a = document.createElement('a'); a.href = room(q); a.className = 'nk3d-in'; a.textContent = '3D로 보기 →';
      h.insertAdjacentElement('afterend', a);
    });
  }
  function pill() {
    if (document.querySelector('.nk3d-pill') || page === 'room.html' || page === 'wedding.html') return;
    var a = document.createElement('a'); a.className = 'nk3d-pill'; a.href = room(page === 'package.html' ? 'pre=party' : ''); a.textContent = '3D로 조립해 보기';
    document.body.appendChild(a);
  }
  var css = document.createElement('style');
  css.textContent = '.allpages{padding-bottom:96px!important}.nk3d-in{display:inline-flex;align-items:center;min-height:40px;margin-top:6px;font:700 13px "Noto Sans KR",system-ui,sans-serif;color:#0B0B0B;text-decoration:underline;text-underline-offset:4px;text-decoration-color:#C8F52B;text-decoration-thickness:3px}' +
    '.nk3d-pill{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:60;display:inline-flex;align-items:center;min-height:48px;padding:0 18px;border-radius:999px;background:#C8F52B;color:#0B0B0B;font:800 14px "Noto Sans KR",system-ui,sans-serif;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.25)}';
  document.head.appendChild(css);
  function lift() {
    var pl = document.querySelector('.nk3d-pill'); if (!pl) return; var vh = innerHeight, off = 0;
    Array.prototype.forEach.call(document.querySelectorAll('body *'), function (e) {
      if (e === pl || e.closest('#nk-intro')) return; var cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'sticky') return;
      var r = e.getBoundingClientRect(); if (r.height > 0 && r.height < vh * 0.4 && r.bottom >= vh - 2 && r.top > vh * 0.5) off = Math.max(off, vh - r.top);
    });
    pl.style.bottom = 'calc(' + (14 + off) + 'px + env(safe-area-inset-bottom))';
    var dup = Array.prototype.some.call(document.querySelectorAll('a[href^="room.html"]'), function (e) { if (e === pl || e.closest('#nk-intro,.allpages')) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < vh && getComputedStyle(e).visibility !== 'hidden'; });
    pl.style.opacity = dup ? '0' : '1'; pl.style.pointerEvents = dup ? 'none' : 'auto'; pl.style.transition = 'opacity .25s';
  }
  function run() { links(); gearButtons(); pill(); lift(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', function () { setTimeout(run, 50); }); window.addEventListener('resize', lift); window.addEventListener('scroll', function () { clearTimeout(window.__nkl); window.__nkl = setTimeout(lift, 150); }, { passive: true });
  if (window.MutationObserver) { var t = 0; new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 120); }).observe(document.documentElement, { childList: true, subtree: true }); }
})();
