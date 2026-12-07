/* 낙원동산 무드 음악 — 웹 오디오로 직접 합성한 짧은 루프 4가지 (외부 음원·샘플 없음) */
(function () {
  var MOODS = {
    house: { name: '하우스', bpm: 124 },
    techno: { name: '테크노', bpm: 132 },
    lounge: { name: '재즈 라운지', bpm: 86 },
    strings: { name: '웨딩 스트링', bpm: 72 }
  };
  var AC = null, out = null, comp = null, noise = null, timer = 0, nextT = 0, step = 0, cur = null, lastBeat = 0, vol = 0.8;
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function init() {
    if (AC) return true;
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    AC = new C(); comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    out = AC.createGain(); out.gain.value = 0.0001; out.connect(comp); comp.connect(AC.destination);
    noise = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }
  function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  function kick(t, v) { var o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(155, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.13); env(g, t, 0.002, v, 0.3); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.35); lastBeat = t; }
  function nz(t, v, type, f, dec, q) { var n = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); n.buffer = noise; fl.type = type; fl.frequency.value = f; if (q) fl.Q.value = q; env(g, t, 0.001, v, dec); n.connect(fl); fl.connect(g); g.connect(out); n.start(t, Math.random() * 0.3); n.stop(t + dec + 0.05); }
  function tone(t, m, type, v, a, dec, cut, det) {
    var g = AC.createGain(), f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut || 4000; env(g, t, a, v, dec); f.connect(g); g.connect(out);
    (det ? [-det, det] : [0]).forEach(function (dd) { var o = AC.createOscillator(); o.type = type; o.frequency.value = hz(m); o.detune.value = dd; o.connect(f); o.start(t); o.stop(t + a + dec + 0.05); });
    return f;
  }
  function chord(t, ms, type, v, a, dec, cut, det) { ms.forEach(function (m) { tone(t, m, type, v / ms.length, a, dec, cut, det); }); }
  /* 패턴 (직접 만든 진행) */
  var HOUSE_CH = [[57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71]], HOUSE_BS = [45, 50, 43, 48];
  var TECH_RIFF = [45, 45, 57, 45, 48, 45, 52, 45, 45, 57, 45, 55, 45, 48, 57, 50];
  var LOUNGE_CH = [[50, 53, 57, 60, 64], [55, 59, 62, 65, 69], [48, 52, 55, 59, 62], [57, 60, 64, 67, 71]], LOUNGE_BS = [[38, 41, 45, 43], [43, 47, 50, 49], [36, 40, 43, 45], [45, 48, 52, 50]];
  var STR_CH = [[50, 57, 62, 66], [45, 52, 57, 61], [47, 54, 59, 62], [43, 50, 55, 59]], STR_ARP = [0, 1, 2, 3, 2, 1, 2, 3];
  function play16(t, s, bar) {
    var k = cur, i = s % 16;
    if (k === 'house') {
      if (i % 4 === 0) kick(t, 0.9); if (i % 4 === 2) nz(t, 0.22, 'highpass', 7000, 0.12); if (i === 4 || i === 12) nz(t, 0.35, 'bandpass', 1500, 0.14, 0.8);
      if (i === 3 || i === 6 || i === 11) chord(t, HOUSE_CH[bar % 4], 'square', 0.22, 0.005, 0.22, 2200);
      if (i % 4 === 2 || i === 0) tone(t, HOUSE_BS[bar % 4], 'sawtooth', 0.22, 0.005, 0.18, 380);
    } else if (k === 'techno') {
      if (i % 4 === 0) kick(t, 1); nz(t, i % 2 ? 0.09 : 0.05, 'highpass', 8500, 0.04); if (i % 4 === 2) nz(t, 0.16, 'highpass', 6000, 0.2);
      if (i % 4 !== 0) tone(t, 33, 'sine', 0.18, 0.004, 0.12, 200);
      var sw = 500 + 1600 * (0.5 + 0.5 * Math.sin((bar * 16 + i) / 24)); tone(t, TECH_RIFF[i] + 12, 'sawtooth', 0.1, 0.003, 0.11, sw);
    } else if (k === 'lounge') {
      var sw8 = i % 4 === 2 ? 0.02 : 0;
      if (i % 4 === 0 || i % 4 === 2) nz(t + sw8, i % 4 === 0 ? 0.06 : 0.035, 'bandpass', 3200, 0.16, 0.6);
      if (i === 0 || i === 8) { if (i === 0) lastBeat = t; nz(t, 0.08, 'lowpass', 180, 0.18); }
      if (i === 0 || i === 7 || i === 10) chord(t + sw8, LOUNGE_CH[bar % 4], 'triangle', i === 0 ? 0.32 : 0.2, 0.01, 1.2, 1800);
      if (i % 4 === 0) tone(t, LOUNGE_BS[bar % 4][i / 4], 'triangle', 0.3, 0.01, 0.42, 700);
      if (i % 4 === 0) lastBeat = t;
    } else if (k === 'strings') {
      if (i === 0) { chord(t, STR_CH[bar % 4], 'sawtooth', 0.2, 0.9, 3.2, 1300, 9); tone(t, STR_CH[bar % 4][0] - 12, 'sine', 0.2, 0.4, 3.2, 600); }
      if (i % 2 === 0) { var c = STR_CH[bar % 4], n = c[STR_ARP[(i / 2) % 8]] + 12; tone(t, n, 'triangle', 0.13, 0.004, 0.9, 3000); }
      if (i % 4 === 0) lastBeat = t;
    }
  }
  function sched() {
    if (!AC || !cur) return;
    var st = 60 / MOODS[cur].bpm / 4;
    while (nextT < AC.currentTime + 0.15) { play16(nextT, step, Math.floor(step / 16)); nextT += st; step++; }
  }
  var api = {
    moods: MOODS,
    current: function () { return cur; },
    play: function (k) {
      if (!MOODS[k]) return false; if (!init()) return false;
      AC.resume(); cur = k; step = 0; nextT = AC.currentTime + 0.06;
      out.gain.cancelScheduledValues(AC.currentTime); out.gain.setTargetAtTime(vol, AC.currentTime, 0.15);
      clearInterval(timer); timer = setInterval(sched, 25); return true;
    },
    stop: function () { cur = null; clearInterval(timer); if (AC) { out.gain.cancelScheduledValues(AC.currentTime); out.gain.setTargetAtTime(0.0001, AC.currentTime, 0.08); setTimeout(function () { if (!cur && AC) AC.suspend(); }, 500); } },
    beat: function () { if (!AC || !cur) return 1; var p = (AC.currentTime - lastBeat) / (60 / MOODS[cur].bpm); return p < 0 ? 1 : Math.min(1, p); }
  };
  document.addEventListener('visibilitychange', function () { if (document.hidden && cur) { api.stop(); if (api.onstop) api.onstop(); } });
  window.NKMood = api;
})();
