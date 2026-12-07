/* 낙원동산 모션 기준 (11/29). 전 페이지 공통. 기준 문서: nakwon/00_디자인기준_1129.md '모션 기준'.
   - 속도 곡선 두 개: 나오기·누르기 = cubic-bezier(.2,.7,.2,1) / 화면 안에서 옮기기 = cubic-bezier(.65,0,.35,1)
   - 길이: 누름 0.2초 · 작은 바뀜 0.28초 · 등장 0.7초 · 주인공 한 단계 0.8초 · 순서 간격 0.08초(최대 4칸)
   - 움직이는 것은 위치(transform)와 투명도(opacity)만. 첫 화면에 이미 보이는 글은 숨기지 않음(첫 화면 시간 그대로).
   - 한 번만: 나타난 것은 다시 숨지 않음. 반복·떠다니는 장식 없음.
   - '움직임 줄이기' 기기: 아무것도 숨기지 않고 바로 보임. 모션 중에도 버튼은 늘 눌림(pointer-events를 막지 않음). */
(function () {
  if (window.__nkMotion) return;
  window.__nkMotion = 1;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var E = 'cubic-bezier(.2,.7,.2,1)';
  window.NK_M = { ease: E, move: 'cubic-bezier(.65,0,.35,1)', press: 200, small: 280, enter: 700, step: 800, gap: 80, reduce: reduce };

  var css = document.createElement('style');
  css.textContent =
    ':root{--m-ease:' + E + ';--m-move:cubic-bezier(.65,0,.35,1);--m-press:.2s;--m-small:.28s;--m-enter:.7s;--m-step:.8s}' +
    '.m-press{transition:transform var(--m-press) var(--m-ease)!important;-webkit-tap-highlight-color:transparent}' +
    '.m-press:active{transform:scale(.97)!important}' +
    '.m-wait{opacity:0;transform:translate3d(0,16px,0)}' +
    '.m-go{opacity:1;transform:none;transition:opacity var(--m-enter) var(--m-ease),transform var(--m-enter) var(--m-ease)}' +
    '.m-hero{animation:mHero var(--m-enter) var(--m-ease) both}' +
    '@keyframes mHero{from{opacity:0;transform:translate3d(0,.45em,0)}to{opacity:1;transform:none}}' +
    '@media (prefers-reduced-motion:reduce){.m-wait{opacity:1!important;transform:none!important}.m-go,.m-press,.m-hero{transition:none!important;animation:none!important}.m-press:active{transform:none!important}}';
  document.head.appendChild(css);

  /* 주인공(첫 화면): 제목 줄이 순서대로 올라옴. 위치·투명도만, 0.7초, 0.08초 간격. */
  window.nkHeroLines = function (els) {
    if (reduce) return;
    Array.prototype.forEach.call(els, function (el, i) {
      el.style.display = el.style.display || 'block';
      el.style.animationDelay = (i * 80) + 'ms';
      el.classList.add('m-hero');
    });
  };

  function pressables(root) {
    var list = root.querySelectorAll('a,button,[role="button"],label.opt,summary');
    Array.prototype.forEach.call(list, function (el) {
      if (el.closest('canvas,[data-no-press]') || el.classList.contains('m-press')) return;
      var cs = getComputedStyle(el);
      if (cs.display === 'inline' && el.tagName !== 'BUTTON') return; /* 문장 속 링크는 그대로 */
      if (el.offsetWidth > 700 && el.offsetHeight > 300) return; /* 화면만 한 큰 덩어리는 누름 반응 대신 그대로 */
      el.classList.add('m-press');
    });
  }

  /* 스크롤 등장: 첫 화면 아래에 있는 덩어리만, 한 번만. */
  var SEL = 'main section h2, main section h2 + p, section h2, section h2 + p, section li, section article, section figure, section dl > div, section table, section details, section .grid > *, [data-m]';
  function reveals(root) {
    if (reduce || !window.IntersectionObserver) return;
    var vh = window.innerHeight || 800, seen = [];
    Array.prototype.forEach.call(root.querySelectorAll(SEL), function (el) {
      if (el.closest('[data-m-skip],header,nav,footer,.m-wait,.m-go,#nk-intro') && !el.hasAttribute('data-m')) return;
      if (el.closest('.m-wait,.m-go')) return;
      if (el.getBoundingClientRect().top < vh * 0.92) return; /* 이미 보이는 것은 숨기지 않음 */
      if (el.offsetParent === null) return;
      seen.push(el);
    });
    /* 바깥 덩어리가 이미 대상이면 안쪽은 빼서 두 번 움직이지 않게 */
    seen = seen.filter(function (el) { return !seen.some(function (o) { return o !== el && o.contains(el); }); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target; io.unobserve(el);
        var sib = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList.contains('m-wait') || c.classList.contains('m-go'); });
        var i = Math.min(4, Math.max(0, sib.indexOf(el)));
        var d = el.__mRow ? 0 : i * 80;
        el.style.transitionDelay = d + 'ms';
        el.classList.add('m-go'); el.classList.remove('m-wait');
        setTimeout(function () { el.style.transitionDelay = ''; el.classList.remove('m-go'); }, 700 + d + 60);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    seen.forEach(function (el) { el.classList.add('m-wait'); io.observe(el); });
  }

  /* 순서 막대: [data-m-fill] 막대가 왼쪽부터 하나씩 차오름(0.8초씩). 시간·단계의 순서를 보여 줄 때만. */
  function fills(root) {
    var bars = root.querySelectorAll('[data-m-fill]');
    if (!bars.length || reduce || !window.IntersectionObserver) return;
    var groups = [];
    Array.prototype.forEach.call(bars, function (b) {
      var g = b.closest('[data-m-fills]') || b.parentNode.parentNode;
      if (groups.indexOf(g) < 0) groups.push(g);
    });
    groups.forEach(function (g) {
      var bs = g.querySelectorAll('[data-m-fill]');
      if (g.getBoundingClientRect().top < (window.innerHeight || 800) * 0.92) return;
      Array.prototype.forEach.call(bs, function (b) { b.style.transformOrigin = '0 50%'; b.style.transform = 'scaleX(0)'; });
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; io.disconnect();
        Array.prototype.forEach.call(bs, function (b, i) {
          b.style.transition = 'transform .8s ' + E + ' ' + (300 + i * 800) + 'ms';
          b.style.transform = 'scaleX(1)';
        });
      }, { threshold: 0.3 });
      io.observe(g);
    });
  }

  function init() {
    var root = document.getElementById('app') || document.body;
    pressables(document.body);
    reveals(root);
    fills(root);
  }
  window.nkMotionRefresh = function () { pressables(document.body); };
  if (document.readyState === 'complete') setTimeout(init, 30);
  else window.addEventListener('load', function () { setTimeout(init, 30); });
})();
