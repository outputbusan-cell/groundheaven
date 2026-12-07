/* 낙원동산 첫 화면 (12/4 호): 세팅룸 실제 화면 영상(집들이→페스티벌)을 화면 가득 자동재생 → '3D로 무대 만들어 보기' → 디렉터 이력·프로덕션 한 줄.
   링크로 들어오면 언제나 보임, 사이트 안 이동(같은 사이트에서 온 이동, #주소)으로 홈에 오면 안 보임. ?intro=1 이면 항상 보임. */
(function () {
  var force = /[?&]intro=1/.test(location.search);
  var inside = false; try { inside = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
  if (!force && (inside || /^#./.test(location.hash))) return;
  if (window.__PRERENDER) return;
  var css = document.createElement('style');
  css.textContent =
    'html.nk-lock,html.nk-lock body{overflow:hidden}' +
    '#nk-intro{position:fixed;inset:0;z-index:9999;background:#0B0B0B;color:#F7F7F4;font-family:"Noto Sans KR",system-ui,sans-serif;word-break:keep-all;overflow:hidden;-webkit-font-smoothing:antialiased;transition:opacity .45s ease}' +
    '#nk-intro.out{opacity:0}#nk-intro *{box-sizing:border-box}' +
    '#nk-intro .vid{position:absolute;inset:0;background:#0B0B0B url(assets/making-room.jpg) center 30%/cover no-repeat}' +
    '#nk-intro .vid video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%}' +
    '#nk-intro .fade{position:absolute;left:0;right:0;bottom:0;height:64%;pointer-events:none;background:linear-gradient(180deg,rgba(11,11,11,0) 0%,rgba(11,11,11,.8) 30%,#0B0B0B 60%)}' +
    '#nk-intro .topfade{position:absolute;left:0;right:0;top:0;height:110px;pointer-events:none;background:linear-gradient(180deg,rgba(11,11,11,.85),rgba(11,11,11,0))}' +
    '#nk-intro .top{position:absolute;left:0;right:0;top:0;z-index:3;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 12px 0 16px}' +
    '#nk-intro .k{margin:0;flex:1;min-width:0}#nk-intro .k span{display:inline-block;padding:5px 10px;border-radius:6px;background:rgba(11,11,11,.72);color:#F7F7F4;font:600 12px/1.3 "Noto Sans KR",sans-serif}' +
    '#nk-intro .top button{min-height:44px;padding:0 14px;border:0;border-radius:999px;background:rgba(11,11,11,.6);color:#F7F7F4;font:700 13px "Noto Sans KR",sans-serif;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}' +
    '#nk-intro .snd[aria-pressed="true"]{background:#C8F52B;color:#0B0B0B}' +
    '#nk-intro .play{position:absolute;left:50%;top:40%;z-index:2;transform:translate(-50%,-50%);display:none;align-items:center;gap:8px;min-height:48px;padding:0 18px 0 14px;border:0;border-radius:999px;background:rgba(11,11,11,.72);color:#F7F7F4;font:700 14px "Noto Sans KR",sans-serif;cursor:pointer}#nk-intro .play.on{display:flex}#nk-intro .play i{font-style:normal;color:#C8F52B;font-size:16px}' +
    '#nk-intro .txt{position:absolute;left:0;right:0;bottom:0;z-index:3;display:flex;flex-direction:column;align-items:center;gap:10px;padding:0 20px calc(16px + env(safe-area-inset-bottom));text-align:center}' +
    '#nk-intro .lead{margin:0;font:400 clamp(14px,3.9vw,17px)/1.6 "Noto Serif KR",serif;color:#E4E4DE;text-shadow:0 2px 12px rgba(0,0,0,.6)}' +
    '#nk-intro h1{margin:0;font:700 clamp(22px,6.2vw,36px)/1.25 "Noto Serif KR",serif;letter-spacing:-.03em;text-shadow:0 2px 16px rgba(0,0,0,.6)}' +
    '#nk-intro .go{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;max-width:460px;min-height:62px;margin-top:4px;padding:0 22px;background:#C8F52B;color:#0B0B0B;font:900 clamp(18px,5vw,22px) "Noto Sans KR",sans-serif;letter-spacing:-.03em;text-decoration:none;border-radius:999px;animation:nkGo 1.8s ease-out infinite}' +
    '@keyframes nkGo{0%{box-shadow:0 0 0 0 rgba(200,245,43,.45)}70%{box-shadow:0 0 0 14px rgba(200,245,43,0)}100%{box-shadow:0 0 0 0 rgba(200,245,43,0)}}@media (prefers-reduced-motion:reduce){#nk-intro .go{animation:none}}' +
    '#nk-intro .who{width:100%;max-width:460px;display:flex;align-items:center;gap:10px;text-align:left}' +
    '#nk-intro .who img{flex:0 0 36px;width:36px;height:36px;border-radius:50%;object-fit:cover;object-position:50% 22%;filter:grayscale(1)}' +
    '#nk-intro .who b{display:block;font-size:13px;font-weight:700}#nk-intro .who span{display:block;margin-top:1px;font-size:11px;line-height:1.4;color:#A9A9A2}' +
    '#nk-intro .prod{margin:0;width:100%;max-width:460px;text-align:left;font-size:10px;color:#8E8E87}' +
    '@media (min-aspect-ratio:1/1){#nk-intro .vid{background-size:contain}#nk-intro .vid video{object-fit:contain}#nk-intro .fade{height:42%}}';
  document.head.appendChild(css);

  var el = document.createElement('div');
  el.id = 'nk-intro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '낙원동산 시작 화면');
  el.innerHTML =
    '<div class="vid"><video autoplay muted playsinline webkit-playsinline loop preload="auto" disablepictureinpicture disableremoteplayback poster="assets/making-room.jpg" aria-label="세팅룸 실제 화면: 집들이 30명부터 페스티벌 50,000명까지 무대가 커지는 영상"><source src="assets/making-room.mp4" type="video/mp4"><source src="assets/making-room.webm" type="video/webm"></video></div>' +
    '<div class="topfade" aria-hidden="true"></div><div class="fade" aria-hidden="true"></div>' +
    '<button class="play" type="button"><i aria-hidden="true">▶</i>영상 재생</button>' +
    '<div class="top"><p class="k"><span>세팅룸 실제 화면</span></p><button class="snd" type="button" aria-pressed="false">소리 켜기</button><button class="skip" type="button" data-close="1">건너뛰기</button></div>' +
    '<div class="txt">' +
      '<p class="lead">설레지 않는 건 만들지 않습니다.<br>그래서 무엇이든 설레게 만듭니다.</p>' +
      '<h1>집들이부터 페스티벌까지, 낙원동산.</h1>' +
      '<a class="go" href="room.html" data-seen="1">3D로 무대 만들어 보기 <span aria-hidden="true">→</span></a>' +
      '<a class="who" href="director/" style="color:inherit;text-decoration:none"><img src="assets/director-minho.jpg" alt="크리에이티브 디렉터 김민호"><div><b>크리에이티브 디렉터 김민호 · 작업 보기 ↗</b><span>2011년부터 · 부산국제영화제 VIP 행사 · 콘크리트 정글 · 부산시립미술관 뮤지엄 나잇</span></div></a>' +
      '<p class="prod">진행 (주)어썸패밀리 · 프로덕션 사운드앤미디어</p>' +
    '</div>';
  function seen() { try { sessionStorage.setItem('nk_intro_seen', '1'); } catch (e) {} }
  var alive = true;
  function close() {
    alive = false; seen(); el.classList.add('out');
    try { v.pause(); } catch (e) {}
    document.documentElement.classList.remove('nk-lock');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 480);
  }
  document.body.appendChild(el);
  document.documentElement.classList.add('nk-lock');

  /* 소리 없는 자동재생을 최대한 먼저: 속성 + 코드로 다시 걸고, 준비될 때마다·화면이 보일 때·첫 터치/스크롤에서 다시 재생.
     그래도 OS가 막으면(저전력 모드 등) 작은 '영상 재생' 버튼만 띄움. */
  var v = el.querySelector('video'), pb = el.querySelector('.play'), sb = el.querySelector('.snd');
  v.muted = true; v.defaultMuted = true; v.playsInline = true; v.autoplay = true;
  function tryPlay() {
    if (!alive || !v.paused) return;
    var p; try { p = v.play(); } catch (e) { return; }
    if (p && p.then) p.then(function () { pb.classList.remove('on'); }, function () {});
  }
  v.addEventListener('playing', function () { pb.classList.remove('on'); });
  ['loadedmetadata', 'loadeddata', 'canplay', 'canplaythrough', 'suspend', 'stalled'].forEach(function (n) { v.addEventListener(n, tryPlay); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tryPlay(); });
  ['touchstart', 'pointerdown', 'scroll', 'wheel', 'keydown'].forEach(function (n) { window.addEventListener(n, tryPlay, { passive: true, capture: true }); });
  tryPlay(); setTimeout(tryPlay, 300); setTimeout(tryPlay, 1000);
  setTimeout(function () { if (alive && v.paused) pb.classList.add('on'); }, 2500);
  pb.addEventListener('click', function (e) { e.stopPropagation(); tryPlay(); });
  sb.addEventListener('click', function (e) { e.stopPropagation(); var on = v.muted; v.muted = !on; sb.setAttribute('aria-pressed', on ? 'true' : 'false'); sb.textContent = on ? '소리 끄기' : '소리 켜기'; tryPlay(); });
  el.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) { close(); return; }
    if (e.target.closest('[data-seen]')) seen();
  });
  document.addEventListener('keydown', function (e) { if (el.parentNode && e.key === 'Escape') close(); });
})();
