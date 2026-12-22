/* 12/16 호: 들어온 사람에게 베타 테스트 중임을 알리고 의견 받기. "이쁘게, 사랑을 담아"
   맨 위 얇은 띠(페이지와 함께 올라감) + 내려가면 작은 하트 버튼 → 작은 창 → 인스타 DM */
(function () {
  if (document.getElementById('nkBetaTop')) return;
  var DM = 'https://ig.me/m/groundheaven.busan';
  var HEART = '<svg viewBox="0 0 24 22" width="W" height="H" aria-hidden="true"><path fill="#C8F52B" d="M12 21.2 2.6 11.9A5.9 5.9 0 0 1 11 3.6l1 1 1-1a5.9 5.9 0 0 1 8.4 8.3z"/></svg>';
  function heart(w) { return HEART.replace('W', w).replace('H', Math.round(w * 22 / 24)); }
  var F = '"Noto Sans KR",system-ui,sans-serif';
  var css = '#nkBetaTop{position:relative;z-index:45;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:40px;padding:6px 12px;box-sizing:border-box;border:0;background:#0B0B0B;color:#F7F7F4;font:500 13px/1.3 ' + F + ';cursor:pointer;word-break:keep-all;text-align:left}' +
    '#nkBetaTop i{flex:none;font-style:normal;font-weight:900;font-size:10px;letter-spacing:.08em;color:#0B0B0B;background:#C8F52B;padding:3px 5px;border-radius:3px}#nkBetaTop u{text-underline-offset:3px;font-weight:700;color:#C8F52B}' +
    '#nkBeta{position:fixed;left:12px;z-index:60;width:42px;height:42px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(247,247,244,.28);border-radius:50%;background:#0B0B0B;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3);opacity:0;pointer-events:none;transform:translateY(8px);transition:opacity .3s,transform .3s cubic-bezier(.2,.7,.2,1)}' +
    '#nkBeta.on{opacity:1;pointer-events:auto;transform:none}#nkBeta::after{content:"";position:absolute;inset:-4px}#nkBeta svg{animation:nkBeat 2.6s ease-in-out infinite}' +
    '@keyframes nkBeat{0%,60%,100%{transform:scale(1)}70%{transform:scale(1.18)}80%{transform:scale(1)}90%{transform:scale(1.1)}}@media (prefers-reduced-motion:reduce){#nkBeta svg{animation:none}}' +
    '#nkBetaS{position:fixed;inset:0;z-index:70;display:none;align-items:flex-end;justify-content:center;background:rgba(11,11,11,.55)}#nkBetaS.on{display:flex}' +
    '#nkBetaS>div{position:relative;width:100%;max-width:460px;box-sizing:border-box;padding:22px 18px calc(18px + env(safe-area-inset-bottom));border-radius:18px 18px 0 0;background:#F7F7F4;color:#0B0B0B;font-family:' + F + ';word-break:keep-all;animation:nkUp .32s cubic-bezier(.2,.7,.2,1)}@keyframes nkUp{from{transform:translateY(24px);opacity:0}}' +
    '#nkBetaS .hd{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:#0B0B0B;margin-bottom:12px}' +
    '#nkBetaS h3{margin:0 0 6px;font-size:21px;font-weight:900;letter-spacing:-.03em;line-height:1.3}#nkBetaS p{margin:0 0 14px;font-size:14px;line-height:1.65;color:#2b2b28}' +
    '#nkBetaS textarea{display:block;width:100%;box-sizing:border-box;min-height:88px;padding:12px;border:1px solid rgba(11,11,11,.3);border-radius:12px;background:#fff;font:inherit;font-size:16px;line-height:1.5;color:#0B0B0B}#nkBetaS textarea:focus{outline:2px solid #0B0B0B;outline-offset:1px}' +
    '#nkBetaS .go{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;margin-top:10px;border:0;border-radius:12px;background:#C8F52B;color:#0B0B0B;font:900 15px/1 ' + F + ';cursor:pointer;text-decoration:none}' +
    '#nkBetaS .x{position:absolute;right:8px;top:10px;width:44px;height:44px;border:0;background:none;font-size:22px;line-height:1;cursor:pointer;color:#0B0B0B}#nkBetaS small{display:block;margin-top:10px;font-size:12px;line-height:1.5;color:#5E5E58}#nkBetaS .sig{margin:14px 0 0;font-size:12px;font-weight:700;text-align:right;color:#0B0B0B}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var top = document.createElement('button'); top.type = 'button'; top.id = 'nkBetaTop';
  top.innerHTML = '<i>BETA</i><span>아직 다듬는 중이에요. <u>한마디 남기기</u></span>';
  var b = document.createElement('button'); b.type = 'button'; b.id = 'nkBeta'; b.setAttribute('aria-label', '베타 테스트 의견 남기기'); b.innerHTML = heart(20);
  var s = document.createElement('div'); s.id = 'nkBetaS'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', '베타 테스트 의견');
  var ASK = '<span class="hd">' + heart(22) + '</span><h3>먼저 와 주셔서 고마워요</h3><p>낙원동산은 지금 베타 테스트 중이에요. 써 보다 불편했던 점, 있었으면 하는 것을 한 줄만 들려주세요. 하나하나 읽고 고칠게요.</p><textarea id="nkBetaT" placeholder="예: 금액이 어디서 바뀌는지 모르겠어요"></textarea><a class="go" href="' + DM + '" target="_blank" rel="noopener">복사하고 인스타 DM으로 보내기</a><small>적은 글이 복사돼요. 열리는 DM 창에 붙여 넣어 보내 주세요.</small>';
  var THANKS = '<span class="hd">' + heart(22) + '</span><h3>고맙습니다</h3><p>보내 주신 한마디로 더 설레는 낙원동산을 만들게요.</p><p class="sig">낙원동산 드림</p>';
  function open() { s.innerHTML = '<div><button type="button" class="x" aria-label="닫기">×</button>' + ASK + '</div>'; s.classList.add('on'); }
  function close() { s.classList.remove('on'); }
  function place() {
    var off = 12, vh = window.innerHeight, all = document.body.getElementsByTagName('*'), i, e, r, cs;
    for (i = 0; i < all.length; i++) { e = all[i]; if (e === b || e === s || s.contains(e)) continue; cs = getComputedStyle(e); if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue; r = e.getBoundingClientRect(); if (r.width > window.innerWidth * 0.6 && r.height < vh * 0.3 && r.bottom > vh - 4 && r.top > vh * 0.5) off = Math.max(off, vh - r.top + 12); }
    b.style.bottom = 'calc(' + off + 'px + env(safe-area-inset-bottom))';
  }
  function liftGate() { var k = document.body.children, i, e, c, r, h = top.offsetHeight; for (i = 0; i < k.length; i++) { e = k[i]; if (e === top || e === s || e === b) continue; c = getComputedStyle(e); if (c.position !== 'fixed') continue; r = e.getBoundingClientRect(); if (r.top < 2 && r.height > window.innerHeight * 0.9 && c.display !== 'none') { e.style.top = h + 'px'; e.style.height = 'calc(100% - ' + h + 'px)'; } } }
  function liftHeader() { var h = document.querySelector('body > header, body > nav, header'); if (h && getComputedStyle(h).position === 'absolute') h.style.top = ((parseFloat(getComputedStyle(h).top) || 0) + top.offsetHeight) + 'px'; }
  function onScroll() { b.classList.toggle('on', (window.pageYOffset || document.documentElement.scrollTop) > 140); }
  top.addEventListener('click', open); b.addEventListener('click', open);
  s.addEventListener('click', function (e) {
    if (e.target === s || e.target.className === 'x') return close();
    if (e.target.className === 'go') {
      var t = document.getElementById('nkBetaT').value.trim(), page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
      try { if (navigator.clipboard) navigator.clipboard.writeText('[베타 의견 · ' + page + '] ' + t); } catch (err) {}
      setTimeout(function () { s.firstChild.innerHTML = '<button type="button" class="x" aria-label="닫기">×</button>' + THANKS; }, 250);
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  function init() { document.body.insertBefore(top, document.body.firstChild); document.body.appendChild(b); document.body.appendChild(s); liftHeader(); liftGate(); place(); setTimeout(place, 1500); onScroll(); window.addEventListener('resize', place); window.addEventListener('scroll', onScroll, { passive: true }); }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
