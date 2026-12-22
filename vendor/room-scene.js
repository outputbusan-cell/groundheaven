/* 낙원동산 3D room scene · 12/1 오픈판
   needs three.min.js r128 + three-fx.js (Reflector, EffectComposer, UnrealBloomPass) loaded first.
   눈높이 광각 카메라 · 밤 창고 · 반사 바닥 · 빛 번짐 · 매핑(벽/바닥/산/바다/건물 외벽) 분리 */
(function () {
  'use strict';
  function makeScene(view, canvas, S, opts) {
    opts = opts || {};
    var T = window.THREE;
    var FX = !!(T.EffectComposer && T.UnrealBloomPass && T.RenderPass && T.ShaderPass && T.GammaCorrectionShader);
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
    var DPR = Math.min(window.devicePixelRatio || 1, 2); renderer.setPixelRatio(DPR);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    renderer.outputEncoding = FX ? T.LinearEncoding : T.sRGBEncoding;
    var scene = new T.Scene(), LIME = 0xC8F52B;
    var BASE = new T.Color('#101114'), NIGHT = new T.Color('#030304');
    scene.background = BASE.clone(); scene.fog = new T.FogExp2(0x101114, 0.018);
    var cam = new T.PerspectiveCamera(70, 1, 0.1, 400);
    var hemi = new T.HemisphereLight(0xbfc6d6, 0x2a2622, 0.42); scene.add(hemi);
    var sun = new T.DirectionalLight(0xdfe6ff, 0.55); sun.position.set(9, 18, 12); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); var sc = sun.shadow.camera; sc.left = -20; sc.right = 20; sc.top = 20; sc.bottom = -20; sc.near = 1; sc.far = 60; sun.shadow.bias = -0.0006;
    scene.add(sun);
    var fill = new T.PointLight(0xffe2c0, 0.35, 40, 1.6); fill.position.set(0, 9, 8); scene.add(fill);

    /* ---------- textures made in code (no photos needed) ---------- */
    function cvTex(w, h, draw, rep) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = renderer.capabilities.getMaxAnisotropy ? Math.min(16, renderer.capabilities.getMaxAnisotropy()) : 4; return t; }
    var R = (function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(11);
    function speckle(g, w, h, base, n, lo, hi, sz) { g.fillStyle = base; g.fillRect(0, 0, w, h); for (var i = 0; i < n; i++) { var v = Math.round(lo + R() * (hi - lo)); g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (0.05 + R() * 0.12).toFixed(2) + ')'; var s2 = 1 + R() * sz; g.fillRect(R() * w, R() * h, s2, s2); } }
    var concreteTex = cvTex(512, 512, function (g, w, h) {
      speckle(g, w, h, '#4a4a4a', 9000, 20, 140, 3);
      for (var i = 0; i < 26; i++) { var x = R() * w, y = R() * h, r = 20 + R() * 90, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(20,20,20,' + (0.12 + R() * 0.2).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(20,20,20,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      g.strokeStyle = 'rgba(15,15,15,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    }, [14, 14]);
    var sandTex = cvTex(512, 512, function (g, w, h) { speckle(g, w, h, '#8f846c', 14000, 60, 220, 2); }, [18, 18]);
    var grassTex = cvTex(512, 512, function (g, w, h) { speckle(g, w, h, '#2f3a2a', 14000, 10, 110, 2); }, [16, 16]);
    var wallTex = cvTex(512, 512, function (g, w, h) {
      speckle(g, w, h, '#3a3a3a', 6000, 20, 120, 3);
      g.strokeStyle = 'rgba(10,10,10,.5)'; g.lineWidth = 3; for (var y = 0; y <= h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (var x = 0; x <= w; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    }, [6, 2]);
    var gradTex = cvTex(4, 256, function (g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.25, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    gradTex.encoding = T.LinearEncoding;
    var radialTex = cvTex(256, 256, function (g, w, h) { var gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, '#fff'); gr.addColorStop(0.6, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    radialTex.encoding = T.LinearEncoding;
    var hazeTex = cvTex(256, 256, function (g, w, h) { for (var i = 0; i < 60; i++) { var x = R() * w, y = R() * h, r = 20 + R() * 70, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,' + (0.05 + R() * 0.08).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } var m = g.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w / 2); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = m; g.fillRect(0, 0, w, h); });
    hazeTex.encoding = T.LinearEncoding;

    var mat = function (c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6, metalness: 0.15 }, o || {})); };
    var BLK = mat('#0e0e0f', { roughness: 0.45, metalness: 0.35 }), DRK = mat('#1c1c1e', { roughness: 0.55 }), MID = mat('#6b6b66'), WHT = mat('#d9d9d4', { roughness: 0.5 });
    var LIM = mat('#C8F52B', { emissive: '#C8F52B', emissiveIntensity: 0.9, roughness: 0.4 }), STEEL = mat('#4a4c50', { metalness: 0.85, roughness: 0.32 }), GLOW = new T.MeshBasicMaterial({ color: LIME, toneMapped: false });
    function box(w, h, d, m, x, y, z) { var b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x || 0, y || 0, z || 0); b.castShadow = true; b.receiveShadow = true; return b; }
    function cyl(r1, r2, h, m, x, y, z, seg) { var c = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg || 24), m); c.position.set(x || 0, y || 0, z || 0); c.castShadow = true; c.receiveShadow = true; return c; }
    function grp() { var g = new T.Group(); for (var i = 0; i < arguments.length; i++) g.add(arguments[i]); return g; }
    function addMat(o) { return new T.MeshBasicMaterial(Object.assign({ transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false, toneMapped: false }, o || {})); }
    /* a person silhouette (lathe) — 군중·운용 기사 모두 같은 몸 */
    var PROFILE = [[0, 0], [0.13, 0], [0.15, 0.5], [0.13, 0.86], [0.21, 1.0], [0.23, 1.28], [0.18, 1.42], [0.07, 1.47], [0.065, 1.52], [0.11, 1.58], [0.115, 1.7], [0.07, 1.79], [0, 1.81]].map(function (p) { return new T.Vector2(p[0], p[1]); });
    var personGeo = new T.LatheGeometry(PROFILE, 12);
    function mergeG(list) { var pos = [], nor = []; list.forEach(function (g) { g = g.index ? g.toNonIndexed() : g; pos.push.apply(pos, g.attributes.position.array); nor.push.apply(nor, g.attributes.normal.array); }); var o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); o.computeBoundingSphere(); return o; }
    function gC(rt, rb, h, x, y, z, rz) { var g = new T.CylinderGeometry(rt, rb, h, 9); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g; }
    function gS(r, x, y, z, sy, half) { var g = new T.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, half ? Math.PI * 0.55 : Math.PI); g.scale(1, sy || 1, 1); g.translate(x, y, z); return g; }
    var HUMAN = {
      skin: mergeG([gS(0.105, 0, 1.6, 0, 1.12), gC(0.045, 0.05, 0.12, 0, 1.47, 0), gC(0.038, 0.034, 0.3, -0.235, 1.05, 0.02, 0.06), gC(0.038, 0.034, 0.3, 0.235, 1.05, 0.02, -0.06), gS(0.042, -0.245, 0.88, 0.03), gS(0.042, 0.245, 0.88, 0.03)]),
      top: mergeG([gC(0.175, 0.15, 0.52, 0, 1.16, 0), gS(0.18, 0, 1.4, 0, 0.45), gC(0.05, 0.045, 0.3, -0.215, 1.3, 0.0, 0.12), gC(0.05, 0.045, 0.3, 0.215, 1.3, 0.0, -0.12)]),
      bottom: mergeG([gC(0.155, 0.16, 0.16, 0, 0.88, 0), gC(0.072, 0.06, 0.82, -0.085, 0.45, 0), gC(0.072, 0.06, 0.82, 0.085, 0.45, 0), gC(0.06, 0.07, 0.07, -0.085, 0.035, 0.04), gC(0.06, 0.07, 0.07, 0.085, 0.035, 0.04)]),
      hair: mergeG([gS(0.112, 0, 1.63, -0.008, 1.08, true)])
    };
    var SKINS = ['#f3d1b5', '#e8b996', '#d9a079', '#c68642', '#a86b43', '#8d5524', '#6b4226', '#4a2c1a', '#f5dcc8', '#b98a63'];
    var HAIRS = ['#0d0b0a', '#1c140f', '#3b2416', '#5a3a20', '#b9894a', '#d8b66a', '#7a2a12', '#9a9a9a', '#c8f52b', '#ff5fa2', '#3fa7ff'];
    var CLOTH = ['#ff3b3b', '#ff8a1f', '#ffd21f', '#57e34a', '#1fd1c8', '#2f7bff', '#7a4bff', '#ff4fd8', '#ffffff', '#c8f52b', '#ff6f61', '#1a1a1a', '#f2f2ee', '#3d3d3f'];
    var PANTS = ['#1b2533', '#222222', '#3a3f4a', '#2c3e5c', '#5a4a3a', '#e8e4da', '#101010', '#4b5d3a'];
    var humanMats = {}; ['skin', 'top', 'bottom', 'hair'].forEach(function (k) { humanMats[k] = new T.MeshStandardMaterial({ color: 0xffffff, roughness: k === 'hair' ? 0.55 : 0.78, metalness: 0 }); });
    function pick(a, r) { return a[Math.floor(r * a.length) % a.length]; }
    var skinMat = mat('#151517', { roughness: 0.7, metalness: 0.1 });
    function person(x, z, c, ry) { var p = new T.Group(), sd = Math.abs(Math.sin(x * 12.9 + z * 78.2)) ; [['skin', pick(SKINS, sd)], ['top', pick(CLOTH, (sd * 7.3) % 1)], ['bottom', pick(PANTS, (sd * 3.1) % 1)], ['hair', pick(HAIRS.slice(0, 8), (sd * 5.7) % 1)]].forEach(function (q) { var m = new T.Mesh(HUMAN[q[0]], new T.MeshStandardMaterial({ color: q[1], roughness: 0.75 })); m.castShadow = true; p.add(m); }); p.position.set(x, 0, z); p.rotation.y = ry || 0; return p; }

    /* ---------- floor: rough concrete over a soft mirror (젖은 콘크리트) ---------- */
    var reflector = null;
    if (T.Reflector) {
      try { reflector = new T.Reflector(new T.PlaneGeometry(160, 160), { textureWidth: 1024, textureHeight: 1024, color: 0x6f7378, clipBias: 0.003 }); reflector.rotation.x = -Math.PI / 2; reflector.position.y = -0.01; scene.add(reflector); } catch (e) { reflector = null; }
    }
    var floorMat = mat('#9a9a96', { map: concreteTex, roughness: 0.62, metalness: 0.05, transparent: !!reflector, opacity: reflector ? 0.8 : 1 });
    var floor = new T.Mesh(new T.PlaneGeometry(160, 160), floorMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    /* 12/15 호: 줄여 봐도 땅이 끊기지 않게 지평선까지 깐 바깥 땅 */
    var outerMat = mat('#7f8c78', { roughness: 0.95, metalness: 0 }), outerMaps = {};
    var outer = new T.Mesh(new T.CircleGeometry(184, 72), outerMat); outer.rotation.x = -Math.PI / 2; outer.position.y = -0.06; outer.receiveShadow = false; outer.visible = false; scene.add(outer);
    var OUTER = { beach: 1, plaza: 1, field: 1 }, DAYFLOOR = { plaza: new T.Color('#9fb58a'), field: new T.Color('#a8bd90'), beach: new T.Color('#c9b891') }, floorC = new T.Color('#9a9a96');

    /* ---------- sky dome for outdoor spaces ---------- */
    var skyU = { top: { value: new T.Color('#04060c') }, hor: { value: new T.Color('#1c2436') }, glow: { value: new T.Color('#3a2a2a') }, mw: { value: 0 }, moonOn: { value: 0 }, dayK: { value: 0 }, moonDir: { value: new T.Vector3(0.18, 0.2, -1).normalize() } };
    var sky = new T.Mesh(new T.SphereGeometry(220, 32, 16), new T.ShaderMaterial({ uniforms: skyU, side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 glow; uniform float mw; uniform float moonOn; uniform float dayK; uniform vec3 moonDir; varying vec3 vP; float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h2(i),h2(i+vec2(1.0,0.0)),f.x), mix(h2(i+vec2(0.0,1.0)),h2(i+vec2(1.0,1.0)),f.x), f.y); } float fbm(vec2 p){ return vn(p)*0.5 + vn(p*2.03)*0.25 + vn(p*4.1)*0.125 + vn(p*8.3)*0.0625; } float hs(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); } void main(){ vec3 d = normalize(vP); float h = clamp(d.y,0.0,1.0); vec3 c = mix(hor, top, pow(h,0.45)); c += glow * pow(1.0-h, 8.0) * 0.6; float bd = dot(d, normalize(vec3(0.75,0.35,0.56))); float band = exp(-bd*bd*30.0) * smoothstep(0.02,0.3,h); float n = hs(floor(d*140.0)) * 0.6 + hs(floor(d*36.0)) * 0.4; c += vec3(0.62,0.66,0.78) * band * (0.025 + 0.07*n) * mw; float md = max(dot(d, moonDir), 0.0); c += vec3(1.0,0.95,0.86) * (smoothstep(0.99955,0.99972,md) * 1.6 + pow(md,600.0)*0.35 + pow(md,24.0)*0.05) * moonOn; if (dayK > 0.01) { vec2 cp = d.xz / (d.y + 0.16) * 1.15; float cl = smoothstep(0.56, 0.84, fbm(cp + vec2(3.7, 1.3))) * smoothstep(0.03, 0.22, d.y) * (1.0 - smoothstep(0.75, 1.0, d.y) * 0.5); c = mix(c, vec3(0.90, 0.93, 0.96), cl * 0.6 * dayK); float sd = max(dot(d, normalize(vec3(-0.78, 0.55, -0.3))), 0.0); c += vec3(1.0, 0.94, 0.8) * (pow(sd, 1400.0) * 0.5 + pow(sd, 90.0) * 0.07) * dayK; } gl_FragColor = vec4(c,1.0); }' }));
    sky.visible = false; scene.add(sky);
    var starG = new T.BufferGeometry(), starP = new Float32Array(600 * 3); for (var si = 0; si < 600; si++) { var th = R() * Math.PI * 2, ph = 0.08 + R() * 1.3, rr = 200; starP[si * 3] = Math.cos(th) * Math.cos(ph) * rr; starP[si * 3 + 1] = Math.sin(ph) * rr; starP[si * 3 + 2] = Math.sin(th) * Math.cos(ph) * rr; }
    starG.setAttribute('position', new T.BufferAttribute(starP, 3)); var stars = new T.Points(starG, new T.PointsMaterial({ color: 0xffffff, size: 0.9, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.7 })); stars.visible = false; scene.add(stars);

    /* ---------- spaces ---------- */
    var sets = {};
    /* 실내 홀 = 큰 창고: 콘크리트 벽, 기둥, 지붕 트러스, 작은 작업등 */
    var WALLM = mat('#6e6e6c', { map: wallTex, roughness: 0.85, metalness: 0.05 });
    var hall = grp(), HW = 16, HB = -9.6, HF = 22, HH = 12;
    var back = box(HW * 2, HH, 0.4, WALLM, 0, HH / 2, HB); var left = box(0.4, HH, HF - HB, WALLM, -HW, HH / 2, (HF + HB) / 2); var right = left.clone(); right.position.x = HW; var front = box(HW * 2, HH, 0.4, WALLM, 0, HH / 2, HF);
    hall.add(back, left, right, front, box(HW * 2, 0.3, HF - HB, mat('#121213', { roughness: 0.9 }), 0, HH + 0.15, (HF + HB) / 2));
    for (var cz = HB + 3; cz < HF; cz += 6.2) { hall.add(box(0.7, HH, 0.7, mat('#2b2b2c'), -HW + 0.6, HH / 2, cz), box(0.7, HH, 0.7, mat('#2b2b2c'), HW - 0.6, HH / 2, cz)); }
    function roofTruss(z) { var g = grp(), L = HW * 2 - 1, n = 18; g.add(box(L, 0.12, 0.12, STEEL, 0, 0, 0), box(L, 0.12, 0.12, STEEL, 0, -1.1, 0)); for (var i = 0; i <= n; i++) { var x = -L / 2 + (L / n) * i, d = box(0.06, 1.5, 0.06, STEEL, x + L / n / 2, -0.55, 0); d.rotation.z = (i % 2 ? 1 : -1) * 0.75; if (i < n) g.add(d); g.add(box(0.06, 1.1, 0.06, STEEL, x, -0.55, 0)); } g.position.set(0, HH - 0.6, z); return g; }
    for (var tz = HB + 2.5; tz < HF; tz += 5) hall.add(roofTruss(tz));
    var workLamps = []; [[-10, -6], [10, -6], [-10, 8], [10, 8], [0, 14]].forEach(function (p) { var bulb = new T.Mesh(new T.SphereGeometry(0.12, 10, 8), new T.MeshBasicMaterial({ color: 0xffd9a8, toneMapped: false })); bulb.position.set(p[0], HH - 2.2, p[1]); var cone = cyl(0.05, 0.35, 0.3, BLK, p[0], HH - 2.0, p[1], 12); var cord = cyl(0.01, 0.01, 1.6, BLK, p[0], HH - 1.1, p[1], 4); hall.add(bulb, cone, cord); workLamps.push(bulb); });
    /* 홀 배경: 높은 창(밤하늘 빛) + 뒷벽 셔터 */
    var nightWin = new T.MeshBasicMaterial({ color: 0x1d2c46, toneMapped: false });
    for (var wz = HB + 5.6; wz < HF - 2; wz += 6.2) { hall.add(box(0.06, 1.3, 4.2, nightWin, -HW + 0.24, HH - 2.4, wz), box(0.06, 1.3, 4.2, nightWin, HW - 0.24, HH - 2.4, wz)); for (var mi = -1; mi <= 1; mi++) { hall.add(box(0.08, 1.3, 0.06, BLK, -HW + 0.26, HH - 2.4, wz + mi * 1.4), box(0.08, 1.3, 0.06, BLK, HW - 0.26, HH - 2.4, wz + mi * 1.4)); } }
    var shutterTex = cvTex(256, 256, function (g, w, h) { g.fillStyle = '#3a3b3d'; g.fillRect(0, 0, w, h); for (var y = 0; y < h; y += 8) { g.fillStyle = '#2a2b2d'; g.fillRect(0, y, w, 2); g.fillStyle = '#4a4b4e'; g.fillRect(0, y + 2, w, 1); } });
    [-11, 11].forEach(function (sx) { hall.add(box(6, 7, 0.1, mat('#ffffff', { map: shutterTex, roughness: 0.6, metalness: 0.4 }), sx, 3.5, HB + 0.26), box(6.4, 0.5, 0.5, mat('#1d1d1f'), sx, 7.2, HB + 0.4)); });
    sets.hall = hall;
    /* 루프탑: 난간 + 밤 도시 (불 켜진 창) */
    var winTex = cvTex(256, 512, function (g, w, h) { g.fillStyle = '#0b0c10'; g.fillRect(0, 0, w, h); for (var y = 8; y < h; y += 22) for (var x = 8; x < w; x += 20) { if (R() < 0.42) { g.fillStyle = R() < 0.85 ? 'rgba(255,214,160,' + (0.35 + R() * 0.6).toFixed(2) + ')' : 'rgba(190,220,255,.8)'; g.fillRect(x, y, 11, 12); } } });
    var city = grp(); for (var bi = 0; bi < 26; bi++) { var bw = 4 + R() * 6, bh = 10 + R() * 34, bx = -70 + bi * 5.6 + R() * 3, bz = -38 - R() * 30; var bt = winTex.clone(); bt.needsUpdate = true; bt.wrapS = bt.wrapT = T.RepeatWrapping; bt.repeat.set(bw / 6, bh / 14); var bm = new T.MeshStandardMaterial({ color: 0x111216, roughness: 0.6, emissive: 0xffffff, emissiveMap: bt, emissiveIntensity: 0.9 }); var b = new T.Mesh(new T.BoxGeometry(bw, bh, bw), bm); b.position.set(bx, bh / 2 - 2, bz); city.add(b); }
    var glassRail = mat('#9fb6c2', { transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.3 });
    sets.rooftop = grp(box(36, 1.1, 0.15, glassRail, 0, 0.55, -12), box(0.15, 1.1, 30, glassRail, -18, 0.55, 3), box(0.15, 1.1, 30, glassRail, 18, 0.55, 3), box(36, 0.08, 0.1, STEEL, 0, 1.12, -12), city);
    /* 해변: 어두운 바다, 수평선 불빛, 먼 다리 불빛 */
    var seaMat = mat('#0b1622', { roughness: 0.18, metalness: 0.65 });
    var sea = new T.Mesh(new T.PlaneGeometry(400, 160, 60, 20), seaMat); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.05, -92);
    var seaPos = sea.geometry.attributes.position, seaBase = new Float32Array(seaPos.array);
    var foam = new T.Mesh(new T.PlaneGeometry(400, 0.8), new T.MeshBasicMaterial({ color: 0x8aa0ad, transparent: true, opacity: 0.35, toneMapped: false })); foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.07, -12.2);
    var bridge = grp(); var bLights = new T.BufferGeometry(), bl = []; for (var bx2 = -110; bx2 <= 110; bx2 += 2.2) { var sag = 0.0016 * (Math.abs(bx2) - 55) * (Math.abs(bx2) - 55); bl.push(bx2, 12, -150, bx2, Math.min(30, 12 + sag * 0.35 + (Math.abs(bx2) < 55 ? 18 - sag * 0.35 : 0) * 0), -150); }
    var deck = []; for (var dx = -120; dx <= 120; dx += 1.6) deck.push(dx, 11, -150);
    bLights.setAttribute('position', new T.Float32BufferAttribute(deck, 3)); bridge.add(new T.Points(bLights, new T.PointsMaterial({ color: 0xbfe0ff, size: 0.9, fog: false, toneMapped: false })));
    [-48, 48].forEach(function (x) { bridge.add(box(1.6, 34, 1.6, mat('#1a1d22'), x, 17, -150)); var tl2 = new T.Mesh(new T.SphereGeometry(0.5, 8, 6), new T.MeshBasicMaterial({ color: 0xff5a4a, toneMapped: false })); tl2.position.set(x, 34.4, -150); bridge.add(tl2); });
    var cab = []; [-1, 1].forEach(function () {}); for (var cx = -110; cx <= 110; cx += 1.4) { var a = Math.abs(cx); var y = a < 48 ? 11 + 23 * Math.pow(a / 48, 2) * 0 + (34 - 23 * (1 - Math.pow(a / 48, 2))) : 34 - (a - 48) * 0.33; cab.push(cx, Math.max(11.2, y), -150); }
    var cabG = new T.BufferGeometry(); cabG.setAttribute('position', new T.Float32BufferAttribute(cab, 3)); bridge.add(new T.Points(cabG, new T.PointsMaterial({ color: 0xffffff, size: 0.55, fog: false, toneMapped: false, transparent: true, opacity: 0.75 })));
    var umb = grp(); [[-12, 4], [12.5, 6], [-14, -4]].forEach(function (p, i) { umb.add(cyl(0.05, 0.05, 2.4, WHT, p[0], 1.2, p[1], 8), cyl(1.6, 0.05, 0.6, i ? WHT : LIM, p[0], 2.5, p[1], 12)); });
    sets.beach = grp(sea, foam, bridge, umb);
    /* 야외 광장: 잔디, 나무, 가로등, 먼 산 능선 */
    var trees = grp(); [[-15, -8], [-16, 0], [-15, 8], [15, -8], [16, 0], [15, 8], [-19, -14], [19, -14]].forEach(function (p) { trees.add(cyl(0.18, 0.24, 2.4, mat('#2a221b'), p[0], 1.2, p[1], 8), cyl(0, 1.8, 4.4, mat('#1d281c', { roughness: 0.9 }), p[0], 4.4, p[1], 10)); });
    var lamps = grp(); [[-11, 12], [11, 12], [-11, -9], [11, -9]].forEach(function (p) { lamps.add(cyl(0.06, 0.08, 4.2, STEEL, p[0], 2.1, p[1], 8)); var hd = new T.Mesh(new T.SphereGeometry(0.22, 12, 8), new T.MeshBasicMaterial({ color: 0xffd9a8, toneMapped: false })); hd.position.set(p[0], 4.3, p[1]); lamps.add(hd); });
    var benches = grp(); [[-8, 14], [8, 14], [-13, 4], [13, 4]].forEach(function (p) { benches.add(box(2.2, 0.08, 0.5, mat('#3b2f24'), p[0], 0.45, p[1]), box(0.08, 0.45, 0.4, STEEL, p[0] - 0.9, 0.22, p[1]), box(0.08, 0.45, 0.4, STEEL, p[0] + 0.9, 0.22, p[1])); });
    var paving = new T.Mesh(new T.RingGeometry(9, 9.3, 64), mat('#55554f', { roughness: 0.8 })); paving.rotation.x = -Math.PI / 2; paving.position.set(0, 0.02, 3);
    sets.plaza = grp(trees, lamps, benches, paving, box(36, 0.3, 0.6, mat('#3a3a38'), 0, 0.15, -11));
    /* 루프탑 디테일: 실외기, 물탱크, 줄 전구 */
    var bulbs = new T.BufferGeometry(), bp = []; [[-17, -11, 17, -11], [-17, 16, -17, -11], [17, 16, 17, -11]].forEach(function (l) { for (var q = 0; q <= 40; q++) { var u = q / 40, x = l[0] + (l[2] - l[0]) * u, z = l[1] + (l[3] - l[1]) * u; bp.push(x, 3.2 - Math.sin(u * Math.PI * 4) * 0.35, z); } });
    bulbs.setAttribute('position', new T.Float32BufferAttribute(bp, 3));
    sets.rooftop.add(new T.Points(bulbs, new T.PointsMaterial({ color: 0xffd39a, size: 0.22, toneMapped: false })), box(2.4, 1.4, 1.2, mat('#5d5f63'), -14, 0.7, 12), box(2.4, 1.4, 1.2, mat('#5d5f63'), -11, 0.7, 12), cyl(1.4, 1.4, 3, mat('#6c6f72'), 14, 2.1, 12, 20), box(0.1, 3.2, 0.1, STEEL, -17, 1.6, -11), box(0.1, 3.2, 0.1, STEEL, 17, 1.6, -11));
    /* 해변 디테일: 모래 언덕, 산책로, 감시탑 */
    var walk = box(60, 0.12, 2.2, mat('#4a3c2e', { roughness: 0.8 }), 0, 0.06, 18);
    var tower = grp(box(2.2, 0.15, 2.2, mat('#d9d4c6'), 0, 3.0, 0), box(0.12, 3, 0.12, mat('#d9d4c6'), -1, 1.5, -1), box(0.12, 3, 0.12, mat('#d9d4c6'), 1, 1.5, -1), box(0.12, 3, 0.12, mat('#d9d4c6'), -1, 1.5, 1), box(0.12, 3, 0.12, mat('#d9d4c6'), 1, 1.5, 1), box(2.4, 0.12, 2.4, mat('#b24a3a'), 0, 4.3, 0)); tower.position.set(18, 0, 2);
    sets.beach.add(walk, tower);
    /* 페스티벌 부지: 넓은 잔디, 펜스, 깃발, 텐트, 푸드트럭 */
    var field = grp();
    var fenceM = mat('#8a8d91', { metalness: 0.6, roughness: 0.4, transparent: true, opacity: 0.55 });
    for (var fx2 = -60; fx2 <= 60; fx2 += 3.4) { field.add(box(3.3, 2, 0.04, fenceM, fx2, 1, 48)); field.add(box(0.06, 2.1, 0.06, STEEL, fx2 - 1.65, 1.05, 48)); }
    for (var fz2 = -40; fz2 <= 48; fz2 += 3.4) { [-60, 60].forEach(function (x) { field.add(box(0.04, 2, 3.3, fenceM, x, 1, fz2)); }); }
    function tent(x, z, s, c) { var g = grp(box(4 * s, 2.4, 4 * s, mat(c || '#e8e6df', { roughness: 0.8 }), 0, 1.2, 0)); var roof = new T.Mesh(new T.ConeGeometry(3 * s, 1.6, 4), mat(c || '#e8e6df', { roughness: 0.8 })); roof.position.y = 3.2; roof.rotation.y = Math.PI / 4; g.add(roof); g.position.set(x, 0, z); return g; }
    [[-40, 30], [-46, 22], [-40, 14], [40, 30], [46, 22], [40, 14]].forEach(function (p, i) { field.add(tent(p[0], p[1], 1, i % 3 === 0 ? '#C8F52B' : null)); });
    function truck(x, z, ry) { var g = grp(box(5, 2.6, 2.2, mat('#e3e1da'), 0, 1.6, 0), box(1.6, 1.8, 2.1, mat('#2b2e33'), 3.2, 1.2, 0), box(3, 0.9, 0.05, new T.MeshBasicMaterial({ color: 0xffd9a8, toneMapped: false }), -0.3, 1.9, 1.11)); [[-1.6, 1], [-1.6, -1], [2.8, 1], [2.8, -1]].forEach(function (w) { var wh = cyl(0.45, 0.45, 0.3, BLK, w[0], 0.45, w[1], 14); wh.rotation.x = Math.PI / 2; g.add(wh); }); g.position.set(x, 0, z); g.rotation.y = ry; return g; }
    field.add(truck(-34, 40, 0.3), truck(-26, 43, 0.1), truck(30, 41, -0.2));
    for (var fl2 = -50; fl2 <= 50; fl2 += 10) { var pole = cyl(0.05, 0.05, 7, STEEL, fl2, 3.5, -30, 6); var flag = new T.Mesh(new T.PlaneGeometry(1.2, 2.6), mat(fl2 % 20 === 0 ? '#C8F52B' : '#e8e6df', { side: T.DoubleSide, roughness: 0.9 })); flag.position.set(fl2 + 0.6, 5.6, -30); field.add(pole, flag); }
    sets.field = field;
    /* 공간별 먼 배경: 원통 파노라마 (도시 · 먼 해안 · 겹친 능선) */
    function pano(draw) { var tx = cvTex(2048, 512, draw); tx.wrapS = T.RepeatWrapping; tx.repeat.set(2, 1); var m = new T.Mesh(new T.CylinderGeometry(185, 185, 70, 72, 1, true), new T.MeshBasicMaterial({ map: tx, transparent: true, side: T.BackSide, fog: false, depthWrite: false })); m.position.y = 33; m.renderOrder = -1; return m; }
    function dayPano(k, draw) { var d = pano(draw); d.material.opacity = 0; d.userData.dayPano = 1; PANO[k].userData.day = d; sets[k].add(d); }
    function hazeP(g, w, h, col, top) { var gr = g.createLinearGradient(0, PY(-2, h), 0, PY(top, h)); gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(0, PY(top, h), w, h); }
    function skylineDay(g, w, h, o) { var x = 0; while (x < w) { var bw = o.wmin + R() * o.wvar, bh = o.hmin + Math.pow(R(), 1.6) * o.hvar, top = PY(o.base + bh, h), bot = PY(o.base, h) + 2, v = 150 + Math.floor(R() * 50); g.fillStyle = 'rgb(' + (v - 8) + ',' + (v + 2) + ',' + (v + 14) + ')'; g.fillRect(x, top, bw, bot - top); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x, top, bw * 0.35, bot - top); g.fillStyle = 'rgba(70,90,110,.28)'; for (var yy = top + 3; yy < bot - 2; yy += o.step) g.fillRect(x + 1, yy, bw - 2, 1); x += bw + (R() < 0.3 ? R() * 8 : 0); } }
    function PY(y, h) { return h * (1 - (y + 2) / 70); }
    function hillsP(g, w, h, layers) { layers.forEach(function (L) { g.fillStyle = L.c; g.beginPath(); g.moveTo(0, h); for (var x = 0; x <= w; x += 8) { var u = x / w * Math.PI * 2; var y = L.y + Math.sin(u * L.f + L.o) * L.a + Math.sin(u * L.f * 2.7 + L.o * 2) * L.a * 0.45 + Math.sin(u * L.f * 6.3) * L.a * 0.12; g.lineTo(x, PY(y, h)); } g.lineTo(w, h); g.closePath(); g.fill(); }); }
    function glowP(g, w, h, col, top) { var gr = g.createLinearGradient(0, h, 0, PY(top, h)); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, PY(top, h), w, h); }
    function skylineP(g, w, h, o) { var x = 0; while (x < w) { var bw = o.wmin + R() * o.wvar, bh = o.hmin + Math.pow(R(), 1.6) * o.hvar, top = PY(o.base + bh, h), bot = PY(o.base, h) + 2; g.fillStyle = o.c; g.fillRect(x, top, bw, bot - top); if (R() < 0.25) g.fillRect(x + bw * 0.4, top - 10, 2, 10); for (var yy = top + 3; yy < bot - 2; yy += o.step) for (var xx = x + 2; xx < x + bw - 2; xx += o.step) if (R() < o.lit) { g.fillStyle = R() < 0.82 ? 'rgba(255,205,150,' + (0.4 + R() * 0.5).toFixed(2) + ')' : 'rgba(200,225,255,.75)'; g.fillRect(xx, yy, o.step * 0.45, o.step * 0.5); } g.fillStyle = o.c; if (bh > o.hvar * 0.55 && R() < 0.5) { g.fillStyle = 'rgba(255,60,50,.9)'; g.fillRect(x + bw / 2 - 1, top - 2, 3, 3); g.fillStyle = o.c; } x += bw + (R() < 0.3 ? R() * 8 : 0); } }
    var PANO = {
      rooftop: pano(function (g, w, h) { glowP(g, w, h, 'rgba(255,150,80,.22)', 30); hillsP(g, w, h, [{ c: '#0a0d14', y: 16, a: 7, f: 3, o: 1 }]); skylineP(g, w, h, { c: '#07080c', base: -2, wmin: 10, wvar: 34, hmin: 4, hvar: 30, step: 5, lit: 0.32 }); }),
      beach: pano(function (g, w, h) { hillsP(g, w, h, [{ c: '#0b0f17', y: 9, a: 5, f: 2, o: 2 }]); glowP(g, w, h, 'rgba(255,170,110,.12)', 12); skylineP(g, w, h, { c: '#080a0f', base: -1, wmin: 6, wvar: 18, hmin: 1, hvar: 9, step: 4, lit: 0.3 }); }),
      plaza: pano(function (g, w, h) { hillsP(g, w, h, [{ c: '#0c1019', y: 20, a: 9, f: 2, o: 0.5 }, { c: '#080b11', y: 10, a: 5, f: 4, o: 2 }]); glowP(g, w, h, 'rgba(255,170,100,.14)', 14); skylineP(g, w, h, { c: '#06070a', base: -2, wmin: 8, wvar: 22, hmin: 2, hvar: 12, step: 4, lit: 0.26 }); }),
      field: pano(function (g, w, h) { glowP(g, w, h, 'rgba(120,140,180,.08)', 18); hillsP(g, w, h, [{ c: '#0e131c', y: 24, a: 10, f: 2, o: 0.3 }, { c: '#0a0e15', y: 15, a: 7, f: 3, o: 1.7 }, { c: '#06080c', y: 7, a: 4, f: 5, o: 3 }]); for (var i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,200,140,' + (0.3 + R() * 0.5).toFixed(2) + ')'; g.fillRect(R() * w, PY(1 + R() * 3, h), 2, 2); } })
    };
    Object.keys(PANO).forEach(function (k) { sets[k].add(PANO[k]); });
    dayPano('rooftop', function (g, w, h) { hillsP(g, w, h, [{ c: '#b4c6d6', y: 16, a: 7, f: 3, o: 1 }]); skylineDay(g, w, h, { base: -2, wmin: 10, wvar: 34, hmin: 4, hvar: 30, step: 5 }); hazeP(g, w, h, 'rgba(226,236,243,.4)', 9); });
    dayPano('beach', function (g, w, h) { hillsP(g, w, h, [{ c: '#a9bdcf', y: 9, a: 5, f: 2, o: 2 }]); skylineDay(g, w, h, { base: -1, wmin: 6, wvar: 18, hmin: 1, hvar: 9, step: 4 }); hazeP(g, w, h, 'rgba(226,236,243,.4)', 5); });
    dayPano('plaza', function (g, w, h) { hillsP(g, w, h, [{ c: '#b7c8d8', y: 20, a: 9, f: 2, o: 0.5 }, { c: '#93ab9c', y: 10, a: 5, f: 4, o: 2 }]); skylineDay(g, w, h, { base: -2, wmin: 8, wvar: 22, hmin: 2, hvar: 12, step: 4 }); hazeP(g, w, h, 'rgba(226,236,243,.4)', 7); });
    dayPano('field', function (g, w, h) { hillsP(g, w, h, [{ c: '#bccbdb', y: 24, a: 10, f: 2, o: 0.3 }, { c: '#9db3ad', y: 15, a: 7, f: 3, o: 1.7 }, { c: '#7f9c7e', y: 7, a: 4, f: 5, o: 3 }]); for (var i = 0; i < 260; i++) { var tx2 = R() * w, ty2 = 1.5 + R() * 5.5; g.fillStyle = R() < 0.5 ? '#6c8a6c' : '#789a76'; g.beginPath(); g.arc(tx2, PY(ty2, h), 3 + R() * 4, 0, 6.3); g.fill(); } hazeP(g, w, h, 'rgba(226,236,243,.45)', 6); });
    /* 12/15 호: 먼 배경은 Higgsfield로 만든 이미지(낮·밤). 좌우를 거울로 이어 붙인 원통, 위쪽은 하늘 돔으로 녹임 */
    var BG = { field: { ar: 0.4092, d: ['#81aee5', '#bed4eb'], n: ['#080e1c', '#282d42'] }, plaza: { ar: 0.4178, d: ['#7ea6de', '#ccccd1'], n: ['#09142a', '#4d4353'] }, beach: { ar: 0.3962, d: ['#74abee', '#bdd6f0'], n: ['#000c21', '#354468'] }, rooftop: { ar: 0.4286, d: ['#81aae3', '#c5d3e3'], n: ['#0c1a33', '#4a4250'] } };
    var bgFade = cvTex(4, 256, function (g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h * 0.34); gr.addColorStop(0, '#000'); gr.addColorStop(1, '#fff'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = gr; g.fillRect(0, 0, w, h * 0.34); });
    var bgC1 = new T.Color(), bgC2 = new T.Color();
    function loadBg(sp) {
      var B = BG[sp]; if (!B || B.req || opts.white || opts.noBg) return; B.req = 1; B.m = {};
      ['day', 'night'].forEach(function (tod) {
        new T.TextureLoader().load((opts.bgBase || 'assets/bg/') + sp + '_' + tod + '.jpg', function (tx) {
          tx.encoding = T.sRGBEncoding; tx.wrapS = T.RepeatWrapping; tx.repeat.set(2, 1); tx.anisotropy = renderer.capabilities.getMaxAnisotropy ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
          var H = 2 * Math.PI * 185 / 4 * B.ar;
          var m = new T.Mesh(new T.CylinderGeometry(185, 185, H, 96, 1, true), new T.MeshBasicMaterial({ map: tx, alphaMap: bgFade, transparent: true, opacity: 0, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false }));
          m.position.y = H / 2 - 1.2; m.renderOrder = -1; sets[sp].add(m); B.m[tod] = m;
        });
      });
    }
    var SKYX = { rooftop: { mw: 0, moon: 0, st: 0.25 }, beach: { mw: 0.4, moon: 1, st: 0.7 }, plaza: { mw: 0.15, moon: 0, st: 0.5 }, field: { mw: 1, moon: 0, st: 1 } };
    /* 해변: 달빛 길 */
    var moonPathTex = cvTex(64, 512, function (g, w, h) { for (var i = 0; i < 260; i++) { var y = R() * h, a = Math.pow(1 - y / h, 0.6) * (0.25 + R() * 0.6), ww = 4 + R() * 26 * (1 - y / h * 0.7); g.fillStyle = 'rgba(255,245,225,' + a.toFixed(2) + ')'; g.fillRect(w / 2 - ww / 2 + (R() - 0.5) * 18 * (y / h), y, ww, 1 + R() * 2); } });
    var moonPath = new T.Mesh(new T.PlaneGeometry(9, 150), new T.MeshBasicMaterial({ map: moonPathTex, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
    moonPath.rotation.set(-Math.PI / 2, -0.178, 0, 'YXZ'); moonPath.position.set(19, 0.2, -105); sets.beach.add(moonPath);
    Object.keys(sets).forEach(function (k) { sets[k].visible = false; scene.add(sets[k]); });
    /* 산 능선 (야외 광장 배경 + 산 매핑 대상) */
    function noise2(x, z) { return Math.sin(x * 0.07) * 0.6 + Math.sin(x * 0.17 + z * 0.05) * 0.3 + Math.sin(x * 0.031 + 1.7) * 0.9 + Math.sin(x * 0.41 + z * 0.3) * 0.08; }
    var terrGeo = new T.PlaneGeometry(220, 60, 110, 30); terrGeo.rotateX(-Math.PI / 2);
    var tp = terrGeo.attributes.position, tuv = terrGeo.attributes.uv;
    for (var ti = 0; ti < tp.count; ti++) { var x = tp.getX(ti), z = tp.getZ(ti), d = (z + 30) / 60; var hgt = Math.max(0, (noise2(x, z) + 1.6) * 9 * Math.pow(1 - Math.abs(d - 0.45) * 1.7, 1.4)); tp.setY(ti, isNaN(hgt) ? 0 : hgt); tuv.setXY(ti, (x + 110) / 44, hgt / 24); }
    terrGeo.computeVertexNormals();
    var mountain = new T.Mesh(terrGeo, mat('#0a0c0b', { roughness: 1, metalness: 0 })); mountain.position.set(0, -0.5, -70); mountain.receiveShadow = true; scene.add(mountain); mountain.visible = false;
    var FLOORS = { hall: { map: concreteTex, c: '#9a9a96', refl: true }, rooftop: { map: concreteTex, c: '#7d8086', refl: true }, beach: { map: sandTex, c: '#8c8068', refl: false }, plaza: { map: grassTex, c: '#74806e', refl: false }, field: { map: grassTex, c: '#7f8c78', refl: false } };
    var SKY = { rooftop: ['#03050b', '#1d2438', '#4a2f2a'], beach: ['#02040a', '#152132', '#2d2a3a'], plaza: ['#03050a', '#18202c', '#2a2a24'], field: ['#02040a', '#141c2a', '#3a2c26'] };

    /* ---------- items ---------- */
    var items = {};
    function reg(key, g) { g.userData.key = key; g.visible = false; g.scale.setScalar(0.001); scene.add(g); items[key] = { g: g, t: 0, on: false, baseY: g.position.y, baseZ: g.position.z }; return g; }
    function speaker(w, h, d) { var g = grp(box(w, h, d, BLK, 0, h / 2, 0)); var n = h > 1.2 ? 2 : 1; for (var i = 0; i < n; i++) { var c = new T.Mesh(new T.CircleGeometry(w * 0.3, 24), DRK); c.position.set(0, h * (n === 2 ? (i ? 0.3 : 0.72) : 0.5), d / 2 + 0.01); g.add(c); var r = new T.Mesh(new T.RingGeometry(w * 0.3, w * 0.33, 32), GLOW); r.position.copy(c.position); r.position.z += 0.002; g.add(r); } return g; }
    var small = grp(); [-1, 1].forEach(function (s) { var sp = speaker(0.8, 1.3, 0.7); sp.position.set(s * 4.6, 1.5, -1.2); sp.rotation.y = -s * 0.25; small.add(sp, cyl(0.05, 0.05, 1.5, STEEL, s * 4.6, 0.75, -1.2, 10), cyl(0.5, 0.5, 0.05, STEEL, s * 4.6, 0.03, -1.2, 3)); });
    reg('small', small);
    var large = grp(); [-1, 1].forEach(function (s) { var st = grp(box(1.5, 1.2, 1.3, BLK, 0, 0.6, 0), box(1.5, 1.2, 1.3, BLK, 0, 1.8, 0)); for (var i = 0; i < 4; i++) { var a = speaker(1.3, 0.55, 0.8); a.position.set(0, 2.45 + i * 0.58, 0.05 + i * 0.04); a.rotation.x = 0.05 * (3 - i); st.add(a); } st.position.set(s * 6.2, 0, -1.6); st.rotation.y = -s * 0.2; large.add(st); });
    reg('large', large);
    var platter1 = cyl(0.28, 0.28, 0.04, LIM, -0.72, 1.12, 0, 32), platter2 = cyl(0.28, 0.28, 0.04, LIM, 0.72, 1.12, 0, 32);
    var djP = person(0, -0.8, skinMat, Math.PI); djP.scale.setScalar(1.02);
    var dj = grp(box(2.8, 0.95, 1, BLK, 0, 0.475, 0), box(2.8, 0.06, 0.03, GLOW, 0, 0.8, 0.52), box(0.7, 0.1, 0.7, DRK, -0.72, 1.05, 0), box(0.7, 0.1, 0.7, DRK, 0.72, 1.05, 0), box(0.5, 0.12, 0.7, STEEL, 0, 1.06, 0), platter1, platter2, djP);
    dj.position.set(0, 0, -3.2); reg('dj', dj);
    var band = grp(cyl(0.5, 0.5, 0.45, BLK, -2.9, 0.5, -0.9, 24), cyl(0.3, 0.3, 0.3, WHT, -3.5, 0.9, -0.5, 20), cyl(0.3, 0.3, 0.3, WHT, -2.3, 0.9, -0.5, 20), cyl(0.36, 0.36, 0.03, mat('#b59a4a', { metalness: 0.9, roughness: 0.25 }), -3.8, 1.5, -1, 24), cyl(0.36, 0.36, 0.03, mat('#b59a4a', { metalness: 0.9, roughness: 0.25 }), -2, 1.55, -1, 24), cyl(0.02, 0.02, 1.5, STEEL, -3.8, 0.75, -1, 8), cyl(0.02, 0.02, 1.55, STEEL, -2, 0.78, -1, 8), box(0.9, 1.1, 0.5, BLK, 2.6, 0.55, -1), box(0.8, 0.05, 0.02, GLOW, 2.6, 1.0, -0.74), box(1.1, 1.3, 0.55, BLK, 3.9, 0.65, -1), cyl(0.02, 0.02, 1.5, STEEL, 0, 0.75, 0.6, 8), box(0.1, 0.1, 0.22, DRK, 0, 1.5, 0.66), person(-1, -0.2, skinMat, Math.PI), person(1.2, 0.1, skinMat, Math.PI));
    band.position.set(0, 0, -3.6); reg('band', band);
    /* 재미 요소: 공룡 인형옷 · 목마 탄 아이 · 강아지 · 풍선 */
    var funM = function (c) { return new T.MeshStandardMaterial({ color: c, roughness: 0.65 }); };
    var dGreen = funM('#5fbf4a'), dBelly = funM('#f2e6a0'), dEye = funM('#111111'), dWhite = funM('#ffffff');
    var dino = grp(); (function () {
      var body = new T.Mesh(new T.SphereGeometry(0.42, 18, 14), dGreen); body.scale.set(1, 1.35, 0.95); body.position.y = 0.95; dino.add(body);
      var belly = new T.Mesh(new T.SphereGeometry(0.3, 16, 12), dBelly); belly.scale.set(1, 1.4, 0.6); belly.position.set(0, 0.92, 0.2); dino.add(belly);
      var head = new T.Mesh(new T.SphereGeometry(0.3, 18, 14), dGreen); head.scale.set(1, 0.9, 1.25); head.position.set(0, 1.72, 0.12); dino.add(head);
      [-1, 1].forEach(function (sd) { var e = new T.Mesh(new T.SphereGeometry(0.07, 10, 8), dWhite); e.position.set(sd * 0.13, 1.82, 0.38); dino.add(e); var pu = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), dEye); pu.position.set(sd * 0.13, 1.82, 0.44); dino.add(pu); dino.add(cyl(0.09, 0.07, 0.5, dGreen, sd * 0.18, 0.25, 0)); var arm = cyl(0.06, 0.05, 0.3, dGreen, sd * 0.38, 1.15, 0.18); arm.rotation.x = -0.9; dino.add(arm); });
      var tail = new T.Mesh(new T.ConeGeometry(0.22, 0.9, 12), dGreen); tail.rotation.x = -1.2; tail.position.set(0, 0.55, -0.62); dino.add(tail);
      for (var k = 0; k < 5; k++) { var sp = new T.Mesh(new T.ConeGeometry(0.07, 0.16, 4), funM('#f2a03b')); sp.position.set(0, 1.95 - k * 0.3, -0.18 - k * 0.1); sp.rotation.x = -0.5 - k * 0.15; dino.add(sp); }
    })();
    dino.position.set(-2.4, 0, 4.4); dino.rotation.y = Math.PI + 0.35; dino.scale.setScalar(1.2);
    var dad = person(0, 0, skinMat, Math.PI); dad.scale.setScalar(1.08); var kidP = person(0, 0, skinMat, Math.PI); kidP.scale.setScalar(0.5); kidP.position.set(0, 1.6, -0.05);
    var shoulder = grp(dad, kidP); shoulder.position.set(1.9, 0, 2.3);
    var dog = grp(); (function () { var dc = funM('#c98a4b'), dk = funM('#3b2a1e'); var b = new T.Mesh(new T.SphereGeometry(0.2, 14, 10), dc); b.scale.set(0.8, 0.75, 1.5); b.position.y = 0.32; dog.add(b); var h = new T.Mesh(new T.SphereGeometry(0.14, 12, 10), dc); h.position.set(0, 0.5, 0.3); dog.add(h); var sn = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), dk); sn.position.set(0, 0.47, 0.44); dog.add(sn); [-1, 1].forEach(function (sd) { var ear = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), dk); ear.scale.set(0.6, 1.4, 0.6); ear.position.set(sd * 0.11, 0.55, 0.26); dog.add(ear); [0.18, -0.18].forEach(function (zz) { dog.add(cyl(0.035, 0.03, 0.22, dc, sd * 0.09, 0.11, zz, 6)); }); }); var tl = cyl(0.025, 0.015, 0.22, dc, 0, 0.42, -0.3, 6); tl.rotation.x = -0.8; dog.add(tl); dog.userData.tail = tl; })();
    dog.position.set(-0.7, 0, 3.6); dog.rotation.y = Math.PI * 0.85;
    var balloonP = person(0, 0, skinMat, Math.PI); var bal = grp(balloonP); ['#ff5a5a', '#ffd23f', '#4fc3f7'].forEach(function (c, bi) { var bx = (bi - 1) * 0.28, bm = new T.Mesh(new T.SphereGeometry(0.2, 14, 12), new T.MeshStandardMaterial({ color: c, roughness: 0.25, metalness: 0.1 })); bm.scale.set(1, 1.15, 1); bm.position.set(0.28 + bx, 2.75 + (bi % 2) * 0.25, 0); bal.add(bm); var str = cyl(0.004, 0.004, 1.85 + (bi % 2) * 0.25, BLK, 0.28 + bx * 0.5, 1.82 + (bi % 2) * 0.12, 0, 4); str.rotation.z = -bx * 0.15; bal.add(str); });
    bal.position.set(2.7, 0, 3.8);
    var fun = grp(dino, shoulder, dog, bal); [dino, shoulder, dog, bal].forEach(function (o) { o.userData.bx = o.userData.bx0 = o.position.x; o.userData.bz = o.userData.bz0 = o.position.z; }); fun.visible = false; scene.add(fun);
    /* 보컬: 마이크를 든 가수 + 마이크 스탠드 + 모니터 2 + 바닥 링 */
    var vocP = person(0, 0, skinMat, Math.PI); vocP.scale.setScalar(1.04);
    var vArm = cyl(0.045, 0.04, 0.5, skinMat, 0.2, 1.3, 0.18); vArm.rotation.x = -1.1; vArm.rotation.z = 0.35;
    var vMic = grp(cyl(0.022, 0.016, 0.2, BLK, 0, 0, 0, 10), new T.Mesh(new T.SphereGeometry(0.045, 12, 10), STEEL)); vMic.children[1].position.y = 0.11; vMic.position.set(0.12, 1.5, 0.33); vMic.rotation.x = 0.9;
    var vStand = grp(cyl(0.02, 0.02, 1.35, STEEL, 0, 0.68, 0, 8), cyl(0.25, 0.25, 0.03, STEEL, 0, 0.02, 0, 3), cyl(0.012, 0.012, 0.35, STEEL, 0, 1.4, 0.12, 6)); vStand.children[2].rotation.x = 0.8; vStand.position.set(-0.55, 0, 0.5);
    var vRing = new T.Mesh(new T.RingGeometry(0.75, 0.82, 40), GLOW); vRing.rotation.x = -Math.PI / 2; vRing.position.y = 0.02;
    var vocal = grp(vocP, vArm, vMic, vStand, vRing);
    [-1, 1].forEach(function (s2) { var w = box(0.6, 0.32, 0.45, BLK, s2 * 0.75, 0.16, 1.05); w.rotation.x = -0.35; w.rotation.y = -s2 * 0.3; vocal.add(w); });
    vocal.position.set(0, 0, -1.2); reg('vocal', vocal);
    var stage = grp(box(10, 0.7, 5.6, DRK, 0, 0.35, 0), box(10, 0.06, 5.6, mat('#1a1a1a', { roughness: 0.3, metalness: 0.4 }), 0, 0.73, 0), box(10, 0.05, 0.03, GLOW, 0, 0.62, 2.83), box(1.4, 0.23, 0.5, DRK, 0, 0.115, 3.3), box(1.4, 0.46, 0.5, DRK, 0, 0.23, 2.95));
    stage.position.set(0, 0, -3.8); reg('stage', stage);
    var ledCv = document.createElement('canvas'); ledCv.width = 1024; ledCv.height = 512; var ledCx = ledCv.getContext('2d'); ledCx.scale(2, 2); var ledTex = new T.CanvasTexture(ledCv); ledTex.encoding = T.sRGBEncoding;
    var ledMat = new T.MeshBasicMaterial({ map: ledTex, fog: false, toneMapped: false });
    var ledScreen = new T.Mesh(new T.PlaneGeometry(7.4, 3.5), ledMat); ledScreen.position.set(0, 3.15, 0.09);
    var ledSpill = new T.Mesh(new T.PlaneGeometry(14, 9), addMat({ map: radialTex, color: 0x8fa83a })); ledSpill.position.set(0, 3.2, -0.2);
    var led = grp(box(7.6, 3.7, 0.16, BLK, 0, 3.15, 0), ledScreen, ledSpill, box(0.14, 1.4, 0.14, STEEL, -3.2, 0.7, 0), box(0.14, 1.4, 0.14, STEEL, 3.2, 0.7, 0));
    led.position.set(0, 0, -6.2); reg('led', led);

    /* projector item: 옆 스크린 + 빔 + 운용 기사 (매핑과는 따로) */
    var pjCv = document.createElement('canvas'); pjCv.width = 512; pjCv.height = 300; var pjCx = pjCv.getContext('2d'); var pjTex = new T.CanvasTexture(pjCv); pjTex.encoding = T.sRGBEncoding;
    var pjScreen = new T.Mesh(new T.PlaneGeometry(4.2, 2.5), new T.MeshBasicMaterial({ map: pjTex, fog: false, toneMapped: false })); pjScreen.position.set(0, 2.55, 0.06);
    var scr = grp(box(4.4, 2.7, 0.08, BLK, 0, 2.55, 0), pjScreen, box(0.1, 1.25, 0.1, STEEL, -1.9, 0.62, 0), box(0.1, 1.25, 0.1, STEEL, 1.9, 0.62, 0));
    scr.position.set(7.4, 0, -4.6); scr.rotation.y = -0.6;
    var pjUnit = grp(box(0.7, 0.26, 0.9, WHT, 0, 1.55, 0), cyl(0.11, 0.11, 0.16, BLK, 0, 1.55, -0.5, 16), cyl(0.04, 0.04, 1.4, STEEL, 0, 0.7, 0, 8), cyl(0.32, 0.36, 0.06, BLK, 0, 0.03, 0, 16));
    pjUnit.children[1].rotation.x = Math.PI / 2; pjUnit.position.set(5.2, 0, 1.8);
    function beamTo(from, to, r, col) { var len = from.distanceTo(to), g = new T.ConeGeometry(r, len, 18, 1, true); g.translate(0, -len / 2, 0); var m = addMat({ color: col || 0xffffff, alphaMap: gradTex }); var b = new T.Mesh(g, m); b.position.copy(from); b.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), to.clone().sub(from).normalize()); return b; }
    var pjBeam = beamTo(new T.Vector3(5.2, 1.55, 1.3), new T.Vector3(7.4, 2.55, -4.6), 1.6); pjBeam.material.opacity = 0.18;
    var projector = grp(scr, pjUnit, person(6.1, 2.3, skinMat, -0.4)); scene.add(pjBeam); pjBeam.visible = false; reg('projector', projector);
    function drawPj(t) { var g = pjCx, W = 512, H = 300; g.fillStyle = '#060606'; g.fillRect(0, 0, W, H); for (var i = 0; i < 14; i++) { var y = (i / 14) * H + Math.sin(t * 1.3 + i) * 6; g.fillStyle = i % 4 === 0 ? '#C8F52B' : 'rgba(255,255,255,.75)'; g.fillRect(0, y, W * (0.3 + 0.7 * Math.abs(Math.sin(t * 0.8 + i * 0.6))), 6); } pjTex.needsUpdate = true; }
    var tech = grp(box(1.9, 0.9, 0.8, BLK, 0, 0.45, 0), box(1.5, 0.1, 0.55, STEEL, 0, 0.95, 0), box(1.5, 0.02, 0.2, GLOW, 0, 1.01, -0.12), person(0, 0.75, skinMat, Math.PI));
    tech.position.set(-5.6, 0, 3.4); tech.rotation.y = 0.5; reg('tech', tech);
    var GLS = mat('#cfe3e8', { transparent: true, opacity: 0.25, roughness: 0.08, metalness: 0.2 });
    function booth(x) { var b = grp(box(2.0, 0.12, 1.7, DRK, 0, 0.06, 0), box(2.0, 2.2, 0.08, WHT, 0, 1.2, -0.8), box(0.08, 2.2, 1.7, WHT, -1.0, 1.2, 0), box(0.08, 2.2, 1.7, WHT, 1.0, 1.2, 0), box(2.0, 0.08, 1.7, WHT, 0, 2.3, 0), box(1.84, 1.2, 0.04, GLS, 0, 1.55, 0.82), box(1.5, 0.06, 0.5, STEEL, 0, 0.95, 0.35), box(1.5, 0.02, 0.04, GLOW, 0, 1.0, 0.6), cyl(0.12, 0.12, 0.04, BLK, -0.4, 1.0, 0.32), cyl(0.12, 0.12, 0.04, BLK, 0.4, 1.0, 0.32), person(0, -0.2, skinMat, 0)); b.position.x = x; return b; }
    var interpG = grp(booth(-1.1), booth(1.1)); interpG.position.set(6.4, 0, 1.2); interpG.rotation.y = -0.55; reg('interp', interpG);
    var packs = grp(); [-0.6, -0.2, 0.2, 0.6].forEach(function (x) { packs.add(box(0.26, 0.4, 0.12, BLK, x, 0.22, 0), box(0.2, 0.02, 0.02, GLOW, x, 0.36, 0.07)); });
    var icTable = grp(box(2.2, 0.08, 0.9, STEEL, 0, 0.95, 0), box(0.08, 0.95, 0.08, STEEL, -1.0, 0.47, -0.35), box(0.08, 0.95, 0.08, STEEL, 1.0, 0.47, -0.35), box(0.08, 0.95, 0.08, STEEL, -1.0, 0.47, 0.35), box(0.08, 0.95, 0.08, STEEL, 1.0, 0.47, 0.35), box(1.0, 0.18, 0.5, BLK, -0.5, 1.08, 0), box(0.8, 0.02, 0.04, GLOW, -0.5, 1.18, 0.2));
    packs.position.set(0.5, 0.99, 0.05); packs.scale.setScalar(0.7); icTable.add(packs);
    [-0.7, 0.9].forEach(function (x) { icTable.add(cyl(0.16, 0.16, 0.03, BLK, x, 1.01, 0.28, 20), box(0.04, 0.2, 0.04, BLK, x + 0.14, 1.12, 0.28)); });
    icTable.position.set(4.6, 0, 4.6); icTable.rotation.y = -0.4; reg('intercom', icTable);
    /* rental: chairs, round tables, tent, generators (대행 품목) */
    var CHR = mat('#e9e9e4', { roughness: 0.55 });
    function chair(x, z, ry) { var c = grp(box(0.46, 0.05, 0.44, CHR, 0, 0.46, 0), box(0.46, 0.5, 0.05, CHR, 0, 0.72, -0.2), box(0.04, 0.46, 0.04, STEEL, -0.2, 0.23, 0.18), box(0.04, 0.46, 0.04, STEEL, 0.2, 0.23, 0.18), box(0.04, 0.46, 0.04, STEEL, -0.2, 0.23, -0.18), box(0.04, 0.46, 0.04, STEEL, 0.2, 0.23, -0.18)); c.position.set(x, 0, z); c.rotation.y = ry || 0; return c; }
    var chairsG = grp(); for (var cr = 0; cr < 3; cr++) for (var cc = 0; cc < 8; cc++) chairsG.add(chair(-2.8 + cc * 0.8 + (cc > 3 ? 0.6 : 0), cr * 0.9, Math.PI));
    chairsG.position.set(0, 0, 6.2); reg('chairs', chairsG);
    var tablesG = grp(); [[-0.0, 0], [2.6, 0.4], [1.2, 2.4]].forEach(function (p) { var t = grp(cyl(0.8, 0.8, 0.05, CHR, 0, 0.75, 0, 28), cyl(0.06, 0.06, 0.72, STEEL, 0, 0.37, 0, 8), cyl(0.82, 0.8, 0.5, mat('#f4f4ef'), 0, 0.5, 0, 28)); for (var a = 0; a < 6; a++) { var an = a / 6 * Math.PI * 2; t.add(chair(Math.sin(an) * 1.2, Math.cos(an) * 1.2, an + Math.PI)); } t.position.set(p[0], 0, p[1]); tablesG.add(t); });
    tablesG.position.set(-9.2, 0, 1.6); reg('tables', tablesG);
    var TENT = mat('#f2f2ee', { roughness: 0.7, side: T.DoubleSide });
    var roof = new T.Mesh(new T.ConeGeometry(2.4, 1.3, 4, 1, true), TENT); roof.rotation.y = Math.PI / 4; roof.position.y = 3.05; roof.castShadow = true;
    var tentG = grp(roof, box(3.3, 0.3, 0.04, TENT, 0, 2.3, 1.66), box(3.3, 0.3, 0.04, TENT, 0, 2.3, -1.66), box(0.04, 0.3, 3.3, TENT, 1.66, 2.3, 0), box(0.04, 0.3, 3.3, TENT, -1.66, 2.3, 0));
    [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(function (o) { tentG.add(cyl(0.05, 0.05, 2.4, STEEL, o[0], 1.2, o[1], 8)); });
    tentG.add(box(1.6, 0.05, 0.7, CHR, 0, 0.75, 0), box(0.05, 0.72, 0.6, STEEL, -0.7, 0.37, 0), box(0.05, 0.72, 0.6, STEEL, 0.7, 0.37, 0));
    tentG.position.set(-8.6, 0, 7.4); reg('tent', tentG);
    function genset(x, z) { var g = grp(box(1.3, 0.8, 0.75, mat('#d6d6d0', { roughness: 0.5 }), 0, 0.42, 0), box(0.7, 0.45, 0.02, DRK, -0.2, 0.45, 0.38), box(0.14, 0.3, 0.02, GLOW, 0.4, 0.5, 0.38), box(0.12, 0.12, 0.12, STEEL, 0.5, 0.9, -0.2), cyl(0.12, 0.12, 0.06, BLK, -0.55, 0.04, 0.3, 12), cyl(0.12, 0.12, 0.06, BLK, 0.55, 0.04, 0.3, 12)); g.position.set(x, 0, z); return g; }
    var genG = grp(genset(0, 0), genset(1.5, 0), genset(0.75, 1.1));
    var cable = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0.6, 0.05, 0.4), new T.Vector3(-1.5, 0.05, -1.0), new T.Vector3(-4.5, 0.05, -3.5), new T.Vector3(-7.5, 0.05, -6.5)]), 40, 0.04, 6), GLOW); genG.add(cable);
    genG.position.set(9.6, 0, 6.2); reg('gen', genG);

    function truss(len, vert) { var g = grp(), n = Math.round(len / 0.8); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(function (o) { g.add(box(vert ? 0.06 : len, vert ? len : 0.06, 0.06, STEEL, vert ? o[0] : 0, vert ? 0 : o[0], o[1])); }); for (var i = 0; i <= n; i++) { var p = -len / 2 + (len / n) * i; g.add(box(vert ? 0.46 : 0.04, vert ? 0.04 : 0.46, 0.04, STEEL, vert ? 0 : p, vert ? p : 0, 0.2), box(0.04, 0.04, 0.46, STEEL, vert ? -0.2 : p, vert ? p : -0.2, 0)); } return g; }
    var trussG = grp(); var tl = truss(6.4, true); tl.position.set(-5.6, 3.2, 0); var tr = truss(6.4, true); tr.position.set(5.6, 3.2, 0); var tt = truss(11.6, false); tt.position.set(0, 6.5, 0); trussG.add(tl, tr, tt);
    var trussBox = grp(); var fl = truss(6.4, true); fl.position.set(-5.6, 3.2, 4.4); var fr = truss(6.4, true); fr.position.set(5.6, 3.2, 4.4); var ft = truss(11.6, false); ft.position.set(0, 6.5, 4.4);
    var sl = truss(4.4, false); sl.rotation.y = Math.PI / 2; sl.position.set(-5.6, 6.5, 2.2); var sr = truss(4.4, false); sr.rotation.y = Math.PI / 2; sr.position.set(5.6, 6.5, 2.2); trussBox.add(fl, fr, ft, sl, sr); trussG.add(trussBox);
    trussG.position.set(0, 0, -5.4); reg('truss', trussG);
    var light = grp(); var lightStands = grp(cyl(0.05, 0.05, 6.4, STEEL, -5.0, 3.2, 0, 8), cyl(0.05, 0.05, 6.4, STEEL, 5.0, 3.2, 0, 8), box(10.2, 0.08, 0.08, STEEL, 0, 6.42, 0), cyl(0.5, 0.55, 0.05, BLK, -5.0, 0.03, 0, 16), cyl(0.5, 0.55, 0.05, BLK, 5.0, 0.03, 0, 16)); light.add(lightStands);
    var heads = [], beamGeo = new T.ConeGeometry(1.6, 11, 28, 1, true); beamGeo.translate(0, -5.5, 0);
    for (var h = 0; h < 6; h++) {
      var hx = -4.4 + h * 1.76, pivot = new T.Group(); pivot.position.set(hx, 6.1, 0);
      var body = box(0.36, 0.42, 0.36, BLK, 0, -0.05, 0), lens = new T.Mesh(new T.CircleGeometry(0.15, 16), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); lens.rotation.x = Math.PI / 2; lens.position.y = -0.27;
      var isLime = h % 2 === 0, bm = addMat({ color: isLime ? LIME : 0xffffff, alphaMap: gradTex });
      var beam = new T.Mesh(beamGeo, bm); beam.position.y = -0.3;
      var spot = new T.SpotLight(isLime ? LIME : 0xffffff, 0, 26, 0.32, 0.55, 1.2); spot.position.set(0, -0.3, 0); var tgt = new T.Object3D(); tgt.position.set(0, -8, 0); pivot.add(tgt); spot.target = tgt;
      pivot.add(body, lens, beam, spot); light.add(pivot); heads.push({ pivot: pivot, beam: bm, spot: spot, lens: lens, ph: h * 1.05, hx: hx });
    }
    light.position.set(0, 0, -5.4); reg('light', light);
    /* haze: soft drifting clouds that make beams visible */
    var hazeG = grp(), hazeMats = [];
    for (var z = 0; z < 9; z++) { var hm = new T.MeshBasicMaterial({ map: hazeTex, color: 0xd8dde6, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: T.AdditiveBlending, toneMapped: false }); var hp = new T.Mesh(new T.PlaneGeometry(18, 9), hm); hp.position.set((R() - 0.5) * 12, 2.6 + R() * 3, -6 + z * 1.6); hp.userData.ph = R() * 6; hazeG.add(hp); hazeMats.push(hp); }
    hazeG.add(box(0.7, 0.4, 0.5, BLK, -4.9, 0.2, -4.6), box(0.7, 0.4, 0.5, BLK, 4.9, 0.2, -4.6)); reg('haze', hazeG);
    var strobe = new T.PointLight(0xffffff, 0, 40); strobe.position.set(0, 6, -3); scene.add(strobe);
    var carScreen = new T.Mesh(new T.PlaneGeometry(3.4, 1.9), ledMat); carScreen.position.set(0.6, 3.0, -1.02);
    var car = grp(box(2.1, 2.2, 2.3, WHT, -4.2, 1.6, 0), box(1.9, 0.9, 0.05, mat('#20282c', { roughness: 0.1, metalness: 0.6 }), -4.2, 2.1, 1.16), box(6.2, 0.35, 2.4, DRK, 0.2, 0.85, 0), box(6, 0.12, 4.4, mat('#1a1a1a', { roughness: 0.3, metalness: 0.4 }), 0.6, 1.5, 1.1), box(6, 2.6, 0.12, BLK, 0.6, 2.85, -1.1), carScreen, box(6, 0.12, 3.4, WHT, 0.6, 4.2, 0.5), box(0.1, 2.6, 0.1, STEEL, -2.3, 2.85, 3.2), box(0.1, 2.6, 0.1, STEEL, 3.5, 2.85, 3.2), box(6, 0.05, 0.03, GLOW, 0.6, 1.4, 3.31));
    [[-4.2, 1.1], [-4.2, -1.1], [1.6, 1.1], [1.6, -1.1], [2.9, 1.1], [2.9, -1.1]].forEach(function (w) { var wh = cyl(0.5, 0.5, 0.35, BLK, w[0], 0.5, w[1], 20); wh.rotation.x = Math.PI / 2; car.add(wh); });
    car.position.set(-12, 0, 5); car.rotation.y = 1.1; reg('car', car);

    /* ---------- 대형 조명 리그: 트러스 격자 + 무빙 24 + 블라인더 + 레이저 ---------- */
    var bigRig = grp(), rigHeads = [], rigBeamGeo = new T.ConeGeometry(0.9, 13, 16, 1, true); rigBeamGeo.translate(0, -6.5, 0);
    [-3.5, 1].forEach(function (z) { var t1 = truss(24, false); t1.position.set(0, 0, z); bigRig.add(t1); });
    [-12, -4, 4, 12].forEach(function (x) { var t2 = truss(4.5, false); t2.rotation.y = Math.PI / 2; t2.position.set(x, 0, -1.25); bigRig.add(t2); });
    for (var rh = 0; rh < 24; rh++) {
      var row = rh < 12 ? -3.5 : 1, rx = -11 + (rh % 12) * 2, pv = new T.Group(); pv.position.set(rx, -0.45, row);
      var yoke = box(0.5, 0.08, 0.3, BLK, 0, 0.15, 0), hd2 = box(0.34, 0.4, 0.34, BLK, 0, -0.15, 0), ln = new T.Mesh(new T.CircleGeometry(0.13, 12), new T.MeshBasicMaterial({ color: rh % 3 === 0 ? LIME : 0xffffff, toneMapped: false })); ln.rotation.x = Math.PI / 2; ln.position.y = -0.36;
      var bm2 = addMat({ color: rh % 3 === 0 ? LIME : 0xffffff, alphaMap: gradTex }); var b2 = new T.Mesh(rigBeamGeo, bm2); b2.position.y = -0.36;
      pv.add(yoke, hd2, ln, b2); bigRig.add(pv); rigHeads.push({ p: pv, m: bm2, ph: rh * 0.37 });
    }
    var blinders = []; for (var bl2 = 0; bl2 < 8; bl2++) { var bb = new T.Mesh(new T.PlaneGeometry(0.9, 0.5), new T.MeshBasicMaterial({ color: 0xffc58a, toneMapped: false, transparent: true })); bb.position.set(-10.5 + bl2 * 3, 0.5, 1.25); bigRig.add(bb, box(1, 0.6, 0.2, BLK, -10.5 + bl2 * 3, 0.5, 1.12)); blinders.push(bb); }
    var lasers = []; for (var lz = 0; lz < 6; lz++) { var lg = new T.BufferGeometry(), lp = []; for (var q2 = 0; q2 < 9; q2++) lp.push(0, 0, 0, 0, 0, 0); lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); var lm = new T.LineBasicMaterial({ color: lz % 2 ? 0x7dff4f : LIME, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }); var ls = new T.LineSegments(lg, lm); ls.frustumCulled = false; ls.visible = lz % 2 === 0; lg.setDrawRange(0, 8); var em = box(0.4, 0.25, 0.4, BLK, -10 + lz * 4, 0.3, -3.5); bigRig.add(em, ls); lasers.push({ g: lg, m: lm, x: -10 + lz * 4, ph: lz }); }
    bigRig.position.set(0, 9.5, -5); reg('rig', bigRig);

    /* ---------- 페스티벌 무대 전체 건설: 데크 · 지붕 · 윙 LED · 플라잉 PA · 딜레이 · FOH ---------- */
    var fest = grp(), FD = 2.2;
    var deckM = mat('#141415', { roughness: 0.5, metalness: 0.3 });
    fest.add(box(28, FD, 12, deckM, 0, FD / 2, -9), box(28, 0.05, 0.05, GLOW, 0, FD - 0.05, -2.98));
    for (var sx = -13; sx <= 13; sx += 2.6) fest.add(box(0.12, FD, 0.12, STEEL, sx, FD / 2, -3.1));
    var towerH = 19; [[-14.5, -14.5], [14.5, -14.5], [-14.5, -3.5], [14.5, -3.5]].forEach(function (p) { var tw = truss(towerH, true); tw.scale.set(2, 1, 2); tw.position.set(p[0], towerH / 2, p[1]); fest.add(tw); });
    var roofF = grp(); [-14.5, -9, -3.5].forEach(function (z) { var rt2 = truss(29, false); rt2.scale.set(1, 2, 2); rt2.position.set(0, towerH, z); roofF.add(rt2); }); [-14.5, -7, 0, 7, 14.5].forEach(function (x) { var rt3 = truss(11, false); rt3.rotation.y = Math.PI / 2; rt3.scale.set(1, 1.6, 1.6); rt3.position.set(x, towerH, -9); roofF.add(rt3); });
    var canopy = new T.Mesh(new T.PlaneGeometry(31, 13), mat('#0c0c0d', { side: T.DoubleSide, roughness: 0.9 })); canopy.rotation.x = -Math.PI / 2 + 0.08; canopy.position.set(0, towerH + 1.4, -9); roofF.add(canopy); fest.add(roofF);
    var mainLed = new T.Mesh(new T.PlaneGeometry(24, 10), ledMat); mainLed.position.set(0, FD + 5.6, -14.2); fest.add(box(24.6, 10.6, 0.3, BLK, 0, FD + 5.6, -14.45), mainLed);
    var ledGrid = new T.Mesh(new T.PlaneGeometry(24, 10, 24, 10), new T.MeshBasicMaterial({ color: 0x000000, wireframe: true, transparent: true, opacity: 0.35 })); ledGrid.position.set(0, FD + 5.6, -14.18); fest.add(ledGrid);
    [-1, 1].forEach(function (s) {
      var wing = grp(box(7, 11, 0.3, BLK, 0, 5.5, 0)); var wl2 = new T.Mesh(new T.PlaneGeometry(6.6, 10.6), ledMat); wl2.position.set(0, 5.5, 0.17); wing.add(wl2); var sc2 = truss(11, true); sc2.position.set(0, 5.5, -1); wing.add(sc2); wing.position.set(s * 20, 0.2, -6); wing.rotation.y = -s * 0.35; fest.add(wing);
      var pa = grp(); for (var pi = 0; pi < 12; pi++) { var bx3 = box(1.5, 0.48, 1.0, BLK, 0, -pi * 0.5, pi * 0.03); bx3.rotation.x = pi * 0.025; pa.add(bx3); } pa.add(box(1.8, 0.1, 1.2, STEEL, 0, 0.35, 0), cyl(0.02, 0.02, 3, STEEL, 0, 1.9, 0, 4)); pa.position.set(s * 16.2, 15.5, -3); pa.rotation.y = -s * 0.25; fest.add(pa);
      fest.add(box(3.6, 1.2, 1.4, BLK, s * 11, 0.6, -1.5), box(3.6, 1.2, 1.4, BLK, s * 11, 1.8, -1.5));
      var dl = grp(); var dt2 = truss(9, true); dt2.scale.set(2.2, 1, 2.2); dt2.position.y = 4.5; dl.add(dt2); for (var di = 0; di < 6; di++) dl.add(box(1.2, 0.42, 0.8, BLK, 0, 8.6 - di * 0.44, 0.6)); dl.position.set(s * 16, 0, 20); fest.add(dl);
    });
    for (var bz = -24; bz <= 24; bz += 1.25) fest.add(box(1.2, 1.2, 0.5, mat('#9a9c9f', { metalness: 0.7, roughness: 0.35 }), bz, 0.6, -1.4));
    var foh = grp(box(8, 0.2, 6, DRK, 0, 0.1, 0), box(8, 3.4, 0.1, mat('#1b1b1c'), 0, 1.7, -3), box(7, 1, 1.2, BLK, 0, 0.7, -0.6), box(6.4, 0.04, 0.6, GLOW, 0, 1.22, -0.6), person(-1.5, 0.6, skinMat, Math.PI), person(1.4, 0.6, skinMat, Math.PI));
    var fohRoof = new T.Mesh(new T.ConeGeometry(6, 1.8, 4), mat('#e8e6df', { roughness: 0.8 })); fohRoof.rotation.y = Math.PI / 4; fohRoof.position.y = 4.4; foh.add(fohRoof, box(0.1, 3.6, 0.1, STEEL, -3.9, 1.8, 2.9), box(0.1, 3.6, 0.1, STEEL, 3.9, 1.8, 2.9), box(0.1, 3.6, 0.1, STEEL, -3.9, 1.8, -2.9), box(0.1, 3.6, 0.1, STEEL, 3.9, 1.8, -2.9));
    foh.position.set(0, 0, 26); fest.add(foh);
    var flames = []; [-12, -6, 6, 12].forEach(function (x) { var fm = new T.Mesh(new T.ConeGeometry(0.5, 4, 10, 1, true), addMat({ color: 0xff8a3a, alphaMap: gradTex })); fm.rotation.x = Math.PI; fm.position.set(x, FD + 2.2, -3.6); fest.add(fm, box(0.6, 0.4, 0.6, BLK, x, FD + 0.2, -3.6)); flames.push(fm); });
    reg('fest', fest);
    /* ---------- 레이저쇼: 무대 앞 8대 · 관객 위 부채 · 터널 · 하늘 · 시트 ---------- */
    var laserG = grp(), laserIn = new T.Group(), lzr = [], LB = 5; laserG.add(laserIn);
    for (var le = 0; le < 8; le++) {
      var lx0 = -7 + le * 2, lgeo = new T.BufferGeometry();
      lgeo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(LB * 6), 3)); lgeo.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(LB * 6), 3));
      var lmat = new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
      var lseg = new T.LineSegments(lgeo, lmat); lseg.frustumCulled = false; lseg.visible = le % 2 === 0;
      var lhead = box(0.5, 0.32, 0.5, BLK, lx0, 0.16, 0), llens = new T.Mesh(new T.CircleGeometry(0.09, 12), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); llens.position.set(lx0, 0.18, 0.26);
      laserIn.add(lhead, llens, lseg); lzr.push({ x: lx0, g: lgeo, m: lmat, head: lhead, lens: llens, ph: le * 0.7 });
    }
    laserG.position.set(0, 0, -1.6); reg('laser', laserG);
    var LMODES = ['fan', 'tunnel', 'sky', 'sheet'], lcol = new T.Color();
    function updLaser(t, amp) {
      var mode = LMODES[Math.floor(t / 8) % 4], spread = 1 + st.fest * 1.2;
      lzr.forEach(function (L, li) {
        var x = L.x * spread, P = L.g.attributes.position.array, C = L.g.attributes.color.array; L.head.position.x = x; L.lens.position.x = x;
        for (var q = 0; q < LB; q++) {
          var u = q / (LB - 1), ex, ey, ez, ang;
          if (mode === 'fan') { ang = -0.95 + u * 1.9 + Math.sin(t * 0.9 + L.ph) * 0.35; ex = x + Math.sin(ang) * 45; ey = 3.2 + Math.sin(t * 1.3 + L.ph + u * 3) * 1.6; ez = Math.cos(ang) * 45; }
          else if (mode === 'tunnel') { ang = u * Math.PI * 2 + t * 0.8; ex = Math.cos(ang) * 7; ey = 7 + Math.sin(ang) * 6; ez = 42; }
          else if (mode === 'sky') { ang = -0.6 + u * 1.2 + Math.sin(t * 0.6 + li) * 0.2; ex = x + Math.sin(ang) * 30; ey = 60; ez = -6 + Math.cos(t * 0.7 + li) * 12; }
          else { ex = x + (u - 0.5) * 70; ey = 4.2 + Math.sin(t * 1.6) * 2.6; ez = 44; }
          P[q * 6] = x; P[q * 6 + 1] = 0.18; P[q * 6 + 2] = 0.2; P[q * 6 + 3] = ex; P[q * 6 + 4] = ey; P[q * 6 + 5] = ez;
          lcol.setHSL((li / 8 + u * 0.12 + t * 0.05) % 1, 0.85, 0.58); C[q * 6] = lcol.r * 0.9; C[q * 6 + 1] = lcol.g * 0.9; C[q * 6 + 2] = lcol.b * 0.9; C[q * 6 + 3] = lcol.r * 0.15; C[q * 6 + 4] = lcol.g * 0.15; C[q * 6 + 5] = lcol.b * 0.15;
        }
        L.g.attributes.position.needsUpdate = true; L.g.attributes.color.needsUpdate = true;
        L.m.opacity = amp * (0.85 + 0.15 * Math.sin(t * 0.7 + li)); L.lens.material.color.setHSL((li / 8 + t * 0.09) % 1, 1, 0.7);
      });
    }

    /* ---------- 초대형 페스티벌 확장 (이름·디자인은 우리 것): 사이드 스테이지 · LED 기둥 · 서치라이트 · 불꽃 · 드론쇼 · 대관람차 ---------- */
    var mega = grp(), searchL = [], wheelR = null, wheelCabs = [], pylonL = [];
    [-1, 1].forEach(function (s) {
      var ss = grp(box(16, 1.6, 9, mat('#141415', { roughness: 0.5, metalness: 0.3 }), 0, 0.8, 0), box(16, 0.05, 0.05, GLOW, 0, 1.56, 4.5));
      [[-7.5, -4], [7.5, -4], [-7.5, 4], [7.5, 4]].forEach(function (p) { var tw = truss(12, true); tw.position.set(p[0], 6, p[1]); ss.add(tw); });
      var rt = truss(16, false); rt.position.set(0, 12, -4); ss.add(rt); var rt2b = truss(16, false); rt2b.position.set(0, 12, 4); ss.add(rt2b);
      var sl = new T.Mesh(new T.PlaneGeometry(12, 6), ledMat); sl.position.set(0, 6.4, -4.2); ss.add(box(12.4, 6.4, 0.25, BLK, 0, 6.4, -4.4), sl);
      for (var pi = 0; pi < 8; pi++) ss.add(box(1.2, 0.42, 0.8, BLK, s * -8.6, 10.5 - pi * 0.45, 3.4));
      ss.position.set(s * 46, 0, -2); ss.rotation.y = -s * 0.55; mega.add(ss);
      var py = grp(box(3.2, 28, 3.2, BLK, 0, 14, 0)); var pl = new T.Mesh(new T.PlaneGeometry(2.8, 27), ledMat); pl.position.set(0, 14, 1.62); py.add(pl);
      var crown = new T.Mesh(new T.BoxGeometry(4, 0.4, 4), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); crown.position.y = 28.3; py.add(crown); pylonL.push(crown);
      py.position.set(s * 31, 0, -10); py.rotation.y = -s * 0.2; mega.add(py);
    });
    var sGeo = new T.CylinderGeometry(0.25, 1.7, 90, 14, 1, true); sGeo.translate(0, 45, 0);
    for (var si = 0; si < 12; si++) {
      var sm = addMat({ color: 0xffffff, alphaMap: gradTex }); var sb = new T.Mesh(sGeo, sm); var sx2 = -66 + si * 12; sb.position.set(sx2, 0.5, -34 - (si % 3) * 6);
      mega.add(sb, cyl(0.9, 1.1, 1, BLK, sx2, 0.5, -34 - (si % 3) * 6, 12)); searchL.push({ m: sb, mat: sm, ph: si * 0.9 });
    }
    /* 불꽃 */
    var FW = 900, fwGeo = new T.BufferGeometry(), fwP = new Float32Array(FW * 3), fwC = new Float32Array(FW * 3), fwV = [], fwBursts = [], FB = 6, fwCol = new T.Color();
    for (var f0 = 0; f0 < FW; f0++) { fwP[f0 * 3 + 1] = -99; var th = Math.random() * Math.PI * 2, ph2 = Math.acos(2 * Math.random() - 1), sp2 = 9 + Math.random() * 5; fwV.push([Math.sin(ph2) * Math.cos(th) * sp2, Math.cos(ph2) * sp2, Math.sin(ph2) * Math.sin(th) * sp2]); }
    for (var b0 = 0; b0 < FB; b0++) fwBursts.push({ t: -b0 * 0.7, c: [0, 0, 0], h: 0 });
    fwGeo.setAttribute('position', new T.BufferAttribute(fwP, 3)); fwGeo.setAttribute('color', new T.BufferAttribute(fwC, 3));
    var fwMat = new T.PointsMaterial({ size: 0.9, vertexColors: true, transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
    var fireworks = new T.Points(fwGeo, fwMat); fireworks.frustumCulled = false; mega.add(fireworks);
    /* 드론쇼: 브랜드 두 원 */
    var DN = 260, drGeo = new T.BufferGeometry(), drP = new Float32Array(DN * 3), drC = new Float32Array(DN * 3);
    drGeo.setAttribute('position', new T.BufferAttribute(drP, 3)); drGeo.setAttribute('color', new T.BufferAttribute(drC, 3));
    var drones = new T.Points(drGeo, new T.PointsMaterial({ size: 0.75, vertexColors: true, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); drones.frustumCulled = false; mega.add(drones);
    /* 대관람차 */
    var wheel = grp(); wheelR = grp(); var WR = 15;
    var rimM = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    wheelR.add(new T.Mesh(new T.TorusGeometry(WR, 0.25, 8, 80), rimM), new T.Mesh(new T.TorusGeometry(WR * 0.55, 0.15, 8, 60), rimM));
    for (var wsp = 0; wsp < 16; wsp++) { var a3 = wsp / 16 * Math.PI * 2, spk = box(0.12, WR, 0.12, STEEL, Math.cos(a3) * WR / 2, Math.sin(a3) * WR / 2, 0); spk.rotation.z = a3 - Math.PI / 2; wheelR.add(spk);
      var cab = new T.Mesh(new T.BoxGeometry(1.6, 1.8, 1.6), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); wheel.add(cab); wheelCabs.push({ m: cab, a: a3 }); }
    wheelR.position.y = WR + 3; wheel.add(wheelR);
    [-1, 1].forEach(function (s) { var lg2 = box(0.5, WR + 4, 0.5, STEEL, s * 5, (WR + 3) / 2, 0); lg2.rotation.z = s * 0.3; wheel.add(lg2); });
    wheel.position.set(78, 0, -38); wheel.rotation.y = -0.7; mega.add(wheel);
    reg('mega', mega);
    function updMega(t, dt, amp) {
      searchL.forEach(function (s) { s.m.rotation.z = Math.sin(t * 0.35 + s.ph) * 0.45; s.m.rotation.x = Math.cos(t * 0.28 + s.ph * 1.3) * 0.3; s.mat.opacity = amp * (0.03 + st.night * 0.04); s.mat.color.setHSL((s.ph * 0.1 + t * 0.03) % 1, 0.6, 0.75); });
      pylonL.forEach(function (c, i) { c.material.color.setHSL((t * 0.2 + i * 0.5) % 1, 1, 0.6); });
      wheelR.rotation.z = t * 0.06; rimM.color.setHSL((t * 0.07) % 1, 1, 0.62);
      wheelCabs.forEach(function (c, i) { var a = c.a + t * 0.06; c.m.position.set(Math.cos(a) * WR, WR + 3 + Math.sin(a) * WR - 1.1, 0); c.m.material.color.setHSL((i / 16 + t * 0.05) % 1, 1, 0.55); });
      /* 불꽃 */
      var per = FW / FB;
      for (var b = 0; b < FB; b++) {
        var B = fwBursts[b]; B.t += dt; if (B.t > 3.2) { B.t = 0; B.c = [(Math.random() - 0.5) * 120, 38 + Math.random() * 30, -40 - Math.random() * 40]; B.h = Math.random(); }
        var on2 = B.t > 0 && amp > 0.3, fade = Math.max(0, 1 - B.t / 3.2);
        for (var j = 0; j < per; j++) { var id = b * per + j, v = fwV[id]; if (!on2) { fwP[id * 3 + 1] = -99; continue; } var tt = B.t; fwP[id * 3] = B.c[0] + v[0] * tt * 0.9; fwP[id * 3 + 1] = B.c[1] + v[1] * tt * 0.9 - 2.2 * tt * tt; fwP[id * 3 + 2] = B.c[2] + v[2] * tt * 0.9; fwCol.setHSL((B.h + (j % 3) * 0.06) % 1, 1, 0.6); fwC[id * 3] = fwCol.r * fade * 1.5; fwC[id * 3 + 1] = fwCol.g * fade * 1.5; fwC[id * 3 + 2] = fwCol.b * fade * 1.5; }
      }
      fwGeo.attributes.position.needsUpdate = true; fwGeo.attributes.color.needsUpdate = true;
      /* 드론: 두 원(브랜드) ↔ 큰 파도 */
      var m2 = (Math.sin(t * 0.25) + 1) / 2, morph = m2 * m2 * (3 - 2 * m2);
      for (var d = 0; d < DN; d++) { var half = d < DN / 2, a4 = (d % (DN / 2)) / (DN / 2) * Math.PI * 2, lx1 = (half ? -11 : 11) + Math.cos(a4) * 10, ly1 = 52 + Math.sin(a4) * 10, wx = -40 + d / DN * 80, wy = 50 + Math.sin(d * 0.15 + t * 1.5) * 6;
        drP[d * 3] = lx1 * morph + wx * (1 - morph); drP[d * 3 + 1] = ly1 * morph + wy * (1 - morph); drP[d * 3 + 2] = -70;
        fwCol.setHSL(morph > 0.6 ? (half ? 0.22 : 0.15) : (d / DN + t * 0.1) % 1, 1, morph > 0.6 ? 0.62 : 0.6); drC[d * 3] = fwCol.r; drC[d * 3 + 1] = fwCol.g; drC[d * 3 + 2] = fwCol.b; }
      drGeo.attributes.position.needsUpdate = true; drGeo.attributes.color.needsUpdate = true;
    }

    /* ---------- 레이브인럽 웨딩 세트 (운영 마스터 시트 기준): 트러스 15×15×8 · 데이베드 · 버진로드 · VIP · 부스 · 드롭 ---------- */
    var rwed = grp(), RC = 2, wedBeams = [], co2 = [];
    [[-7.5, -5.5], [7.5, -5.5], [-7.5, 9.5], [7.5, 9.5]].forEach(function (p) { var tw = truss(8, true); tw.scale.set(1.6, 1, 1.6); tw.position.set(p[0], 4, p[1]); rwed.add(tw, box(1.2, 0.1, 1.2, STEEL, p[0], 0.05, p[1])); });
    [-5.5, -0.5, 4.5, 9.5].forEach(function (z) { var h1 = truss(15, false); h1.position.set(0, 8, z); rwed.add(h1); });
    [-7.5, -2.5, 2.5, 7.5].forEach(function (x) { var h2 = truss(15, false); h2.rotation.y = Math.PI / 2; h2.position.set(x, 8, RC); rwed.add(h2); });
    [-1, 1].forEach(function (s) { var la = grp(); for (var li2 = 0; li2 < 6; li2++) { var lb = box(1.1, 0.36, 0.7, BLK, 0, -li2 * 0.38, li2 * 0.03); lb.rotation.x = li2 * 0.04; la.add(lb); } la.add(box(1.3, 0.08, 0.9, STEEL, 0, 0.28, 0)); la.position.set(s * 6.2, 7.3, -5.2); la.rotation.y = -s * 0.2; rwed.add(la, box(0.9, 0.9, 0.9, BLK, s * 6.2, 0.45, -4.6)); });
    var wStage = grp(box(9, 0.6, 3.2, DRK, 0, 0.3, 0), box(9, 0.04, 0.04, GLOW, 0, 0.58, 1.6)); wStage.position.set(0, 0, -3.6); rwed.add(wStage);
    var dbM = mat('#f4efe6', { roughness: 0.6 });
    var daybed = grp(cyl(2.6, 2.8, 0.55, dbM, 0, 0.275, 0, 48), cyl(2.0, 2.0, 0.28, mat('#fbf7ef', { roughness: 0.9 }), 0, 0.69, 0, 40), new T.Mesh(new T.TorusGeometry(2.7, 0.05, 8, 64), GLOW));
    daybed.children[2].rotation.x = Math.PI / 2; daybed.children[2].position.y = 0.56;
    var bride = person(-0.45, 0.1, skinMat, 0), groom = person(0.45, 0.1, skinMat, 0); bride.children[1].material = bride.children[1].material.clone(); bride.children[1].material.color.set('#f6f3ec'); bride.children[2].material = bride.children[2].material.clone(); bride.children[2].material.color.set('#f6f3ec'); groom.children[1].material = groom.children[1].material.clone(); groom.children[1].material.color.set('#16161a'); groom.children[2].material = groom.children[2].material.clone(); groom.children[2].material.color.set('#16161a');
    bride.position.y = groom.position.y = 0.83; daybed.add(bride, groom); daybed.position.set(0, 0, RC); rwed.add(daybed);
    var road = new T.Mesh(new T.PlaneGeometry(1.8, 13), mat('#f2efe8', { roughness: 0.8 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.025, RC + 2.8 + 6.5); road.receiveShadow = true; rwed.add(road);
    var FLW = ['#ffb3c7', '#ffffff', '#ffd2a8', '#f7a1d8', '#fff1b8', '#c8f52b'];
    function bouquet(x, z, sc) { var g = grp(cyl(0.18 * sc, 0.24 * sc, 0.5 * sc, mat('#2d2a26'), 0, 0.25 * sc, 0, 10)); for (var fb = 0; fb < 9; fb++) { var ff = new T.Mesh(new T.SphereGeometry(0.16 * sc, 10, 8), mat(FLW[(fb + Math.round(x * 3 + z)) % FLW.length], { roughness: 0.7, emissive: '#2a1a20', emissiveIntensity: 0.4 })); ff.position.set((Math.random() - 0.5) * 0.45 * sc, (0.55 + Math.random() * 0.35) * sc, (Math.random() - 0.5) * 0.45 * sc); g.add(ff); } g.position.set(x, 0, z); return g; }
    for (var fz = RC + 3.4; fz < RC + 15.5; fz += 1.6) { rwed.add(bouquet(-1.25, fz, 1), bouquet(1.25, fz, 1)); }
    [-3.4, -1.7, 1.7, 3.4].forEach(function (x) { rwed.add(bouquet(x, -2.0, 1.3)); });
    [-1, 1].forEach(function (s) { var vip = grp(box(3.4, 0.55, 2.6, DRK, 0, 0.275, 0), box(3.4, 0.04, 0.04, GLOW, 0, 0.55, -1.3)); for (var cx = -1.1; cx <= 1.2; cx += 1.1) vip.add(box(0.6, 0.5, 0.6, mat('#e9e3d6'), cx, 0.8, 0.3), box(0.6, 0.6, 0.12, mat('#e9e3d6'), cx, 1.15, 0.6)); vip.position.set(s * 4.8, 0, RC + 4.6); vip.rotation.y = s * 0.55 + Math.PI; rwed.add(vip); });
    var wood = mat('#8a6440', { roughness: 0.85 });
    [-1, 1].forEach(function (s) { var bth = grp(box(3.4, 1.1, 1.3, wood, 0, 0.55, 0), box(3.6, 0.08, 1.5, mat('#5e4128'), 0, 1.14, 0), box(0.1, 2.6, 0.1, wood, -1.65, 1.3, -0.6), box(0.1, 2.6, 0.1, wood, 1.65, 1.3, -0.6), box(3.6, 0.5, 0.1, wood, 0, 2.6, -0.6), box(3.2, 0.06, 0.02, GLOW, 0, 2.6, -0.54)); bth.position.set(s * 11.5, 0, RC + 3); bth.rotation.y = -s * Math.PI / 2; rwed.add(bth); });
    var gift = grp(box(1.8, 1.0, 0.9, mat('#efe9dc'), 0, 0.5, 0), box(1.8, 0.04, 0.04, GLOW, 0, 1.0, 0.45)); gift.position.set(3.2, 0, RC + 15); rwed.add(gift);
    var arch = new T.Mesh(new T.TorusGeometry(1.9, 0.12, 8, 40, Math.PI), mat('#f4efe6')); arch.position.set(-8.5, 0, RC + 12); arch.rotation.y = 0.6; rwed.add(arch);
    for (var ab = 0; ab < 9; ab++) { var aa2 = ab / 8 * Math.PI, bq = bouquet(-8.5 + Math.cos(aa2) * 1.9 * Math.cos(0.6), RC + 12 - Math.cos(aa2) * 1.9 * Math.sin(0.6), 0.8); bq.position.y = Math.sin(aa2) * 1.9 - 0.3; rwed.add(bq); }
    var fspot = beamTo(new T.Vector3(0, 7.8, RC + 7.5), new T.Vector3(0, 0.9, RC), 1.5, 0xfff4e0); rwed.add(fspot);
    for (var wb = 0; wb < 8; wb++) { var wx2 = -6 + (wb % 4) * 4, wz2 = wb < 4 ? -0.5 : 4.5, bm3 = addMat({ color: 0xffffff, alphaMap: gradTex }), bpv = new T.Group(), bc = new T.Mesh(rigBeamGeo, bm3); bc.scale.set(0.7, 0.62, 0.7); bpv.add(bc, box(0.3, 0.3, 0.3, BLK, 0, 0, 0)); bpv.position.set(wx2, 7.6, wz2); rwed.add(bpv); wedBeams.push({ p: bpv, m: bm3, ph: wb * 0.8 }); }
    [[-7.5, -5.5], [7.5, -5.5], [-7.5, 9.5], [7.5, 9.5]].forEach(function (p) { var cm = new T.Mesh(new T.ConeGeometry(0.9, 5.5, 12, 1, true), addMat({ color: 0xffffff, alphaMap: gradTex })); cm.rotation.x = Math.PI; cm.position.set(p[0], 2.9, p[1]); rwed.add(cm, box(0.5, 0.3, 0.5, BLK, p[0], 0.15, p[1])); co2.push(cm); });
    reg('rwed', rwed);
    var dropK = 0, dropFired = false;
    function updWed(t, amp) {
      var cyc = t % 16, black = cyc > 12 && cyc < 13, flash = cyc >= 13 && cyc < 15;
      dropK = black ? 1 : (flash ? -Math.max(0, 1 - (cyc - 13) / 2) : 0);
      if (cyc >= 13 && !dropFired && amp > 0.6) { dropFired = true; confT = 3.6; for (var c4 = 0; c4 < CN; c4++) { cPos[c4 * 3] = (Math.random() - 0.5) * 10; cPos[c4 * 3 + 1] = 7.5 + Math.random() * 1.5; cPos[c4 * 3 + 2] = RC + (Math.random() - 0.5) * 10; cVel[c4] = [(Math.random() - 0.5) * 6, Math.random() * 3, (Math.random() - 0.5) * 6]; } confetti.material.color.setHSL(Math.random(), 1, 0.65); }
      if (cyc < 12) dropFired = false;
      wedBeams.forEach(function (b, i) { b.p.rotation.z = Math.sin(t * 0.8 + b.ph) * 0.5; b.p.rotation.x = Math.cos(t * 0.6 + b.ph) * 0.4; b.m.opacity = amp * (black ? 0 : (flash ? 0.3 : 0.08 + st.haze * 0.06)) * (0.4 + 0.6 * st.night); b.m.color.setHSL((i / 8 + t * 0.07) % 1, 1, 0.62); });
      fspot.material.opacity = amp * (black ? 0 : 0.16 + st.night * 0.1);
      co2.forEach(function (c) { var on3 = flash && (cyc - 13) < 1.4; c.material.opacity = on3 ? amp * 0.55 : 0; c.scale.y = on3 ? 1 + Math.random() * 0.2 : 0.01; c.position.y = 0.3 + 2.75 * c.scale.y; });
    }

    /* ---------- projection mapping: 어디든 쏜다 (벽 · 바닥 · 산 · 바다 · 건물 외벽) ---------- */
    var mapCv = document.createElement('canvas'); mapCv.width = 2048; mapCv.height = 1024; var mapCx = mapCv.getContext('2d'); mapCx.scale(2, 2); mapCx.fillStyle = '#000'; mapCx.fillRect(0, 0, 1024, 512);
    var mapTex = new T.CanvasTexture(mapCv); mapTex.encoding = T.sRGBEncoding; mapTex.wrapS = T.RepeatWrapping;
    var MODES = ['rings', 'grid', 'contour', 'kaleido', 'sweep', 'stars', 'logo', 'spiral', 'bars'];
    var flow = []; for (var fi = 0; fi < 420; fi++) flow.push({ x: Math.random() * 1024, y: Math.random() * 512, h: Math.random() * 360 });
    function hs(hh, a) { return 'hsla(' + Math.round(((hh % 360) + 360) % 360) + ',100%,62%,' + a + ')'; }
    /* ---------- 영상 무드 두 벌: 베를린(흑백 정밀 기하 + 천천히 도는 한 가지 포인트 색) / 유니콘(파스텔 무지개) ---------- */
    var BMODES = ['moire', 'tunnel', 'squares', 'scan', 'halftone', 'strobe'], UMODES = ['aurora', 'sparkle', 'arcs', 'bubbles', 'logo'];
    function acc(t, a) { return hs(t * 9, a); }
    function pastel(h, a) { return 'hsla(' + Math.round(((h % 360) + 360) % 360) + ',95%,80%,' + a + ')'; }
    function drawBerlin(g, W, H, t) {
      var mi = Math.floor(t / 7) % BMODES.length, mode = BMODES[mi], k = (t % 7) / 7, fade = Math.min(1, Math.min(k, 1 - k) * 10), beat = Math.pow(1 - ((t * 2.1) % 1), 3);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = mode === 'halftone' ? 'rgba(0,0,0,.5)' : '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = fade;
      if (mode === 'moire') {
        for (var i = 0; i < 2; i++) { g.lineWidth = 2; g.strokeStyle = i ? acc(t, 0.85) : 'rgba(255,255,255,.9)'; g.beginPath(); for (var x = 0; x < W; x += 9) { g.moveTo(x + Math.sin(t * 0.7 + x * 0.004 + i * 2) * (20 + i * 14), 0); for (var y = 0; y <= H; y += 32) g.lineTo(x + Math.sin(t * (0.7 + i * 0.2) + x * 0.004 + y * 0.011 + i * 2) * (20 + i * 14), y); } g.stroke(); }
      } else if (mode === 'tunnel') {
        var cx = W / 2, cy = H / 2; g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,255,255,.85)';
        for (var r = 0; r < 14; r++) { var d = ((r + t * 1.2) % 14) / 14, s = Math.pow(d, 2.2) * W * 0.9; g.globalAlpha = fade * d; g.strokeStyle = r % 5 === 0 ? acc(t, 1) : 'rgba(255,255,255,.9)'; g.strokeRect(cx - s, cy - s * 0.5, s * 2, s); }
        g.globalAlpha = fade * 0.5; g.strokeStyle = 'rgba(255,255,255,.6)'; g.beginPath(); for (var a = 0; a < 24; a++) { var an = a / 24 * Math.PI * 2 + t * 0.05; g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an) * W, cy + Math.sin(an) * W * 0.5); } g.stroke();
      } else if (mode === 'squares') {
        var n = 8, cw = W / n / 2; for (var gx = 0; gx < n * 2; gx++) for (var gy = 0; gy < n; gy++) { var v = Math.sin(t * 2.4 - Math.hypot(gx - n, gy - n / 2) * 0.6), sz = Math.max(0, v) * cw * 0.82; g.fillStyle = (gx * 7 + gy * 3 + Math.floor(t)) % 23 === 0 ? acc(t, 1) : 'rgba(255,255,255,' + (0.35 + 0.65 * Math.max(0, v)).toFixed(2) + ')'; g.fillRect(gx * cw + cw / 2 - sz / 2, gy * (H / n) + H / n / 2 - sz / 2, sz, sz); }
      } else if (mode === 'scan') {
        for (var l = 0; l < 64; l++) { var yy = (l * 8 + t * 60) % H, w2 = W * (0.2 + 0.8 * Math.abs(Math.sin(l * 1.7 + Math.floor(t * 4)))); g.fillStyle = l % 13 === 0 ? acc(t, 0.9) : 'rgba(255,255,255,' + (0.15 + 0.5 * ((l * 37) % 10) / 10).toFixed(2) + ')'; g.fillRect((l * 97) % (W - w2), yy, w2, l % 4 ? 1.5 : 4); }
        g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(0, (t * 140) % H, W, 2);
      } else if (mode === 'halftone') {
        for (var hx = 0; hx < 64; hx++) for (var hy = 0; hy < 32; hy++) { var z = Math.sin(hx * 0.18 + t * 1.3) + Math.cos(hy * 0.25 - t * 0.9) + Math.sin((hx + hy) * 0.1 + t), rr2 = Math.max(0, z + 1.2) * 2.4; if (rr2 < 0.4) continue; g.fillStyle = z > 1.6 ? acc(t, 1) : '#fff'; g.beginPath(); g.arc(hx * 16 + 8, hy * 16 + 8, rr2, 0, 6.283); g.fill(); }
      } else {
        var cols = 16, on = Math.floor(t * 4.2); for (var c = 0; c < cols; c++) { var lit = ((c * 5 + on * 3) % 7) < 2; if (!lit) continue; g.fillStyle = (c + on) % 11 === 0 ? acc(t, 1) : 'rgba(255,255,255,' + (0.5 + beat * 0.5).toFixed(2) + ')'; g.fillRect(c * W / cols + 2, 0, W / cols - 4, H); }
      }
      g.globalAlpha = 1;
    }
    var sparks = []; for (var sp0 = 0; sp0 < 90; sp0++) sparks.push({ x: Math.random(), y: Math.random(), s: 0.5 + Math.random(), p: Math.random() * 6.28 });
    function star(g, x, y, r) { g.beginPath(); for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2, rr = i % 2 ? r * 0.28 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
    function drawUnicorn(g, W, H, t) {
      var mi = Math.floor(t / 7) % UMODES.length, mode = UMODES[mi], k = (t % 7) / 7, fade = Math.min(1, Math.min(k, 1 - k) * 10);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      var bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#1b1030'); bg.addColorStop(1, '#0d1a2c'); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.globalAlpha = fade;
      if (mode === 'aurora') {
        for (var b = 0; b < 6; b++) { g.fillStyle = pastel(b * 55 + t * 30, 0.55); g.beginPath(); g.moveTo(0, H); for (var x = 0; x <= W; x += 16) g.lineTo(x, H * (0.25 + b * 0.1) + Math.sin(x * 0.006 + t * 0.8 + b) * 50 + Math.sin(x * 0.017 - t * 1.3) * 16); g.lineTo(W, H); g.closePath(); g.fill(); }
      } else if (mode === 'sparkle') {
        sparks.forEach(function (s, i) { var tw = 0.5 + 0.5 * Math.sin(t * 3 + s.p); g.fillStyle = pastel(i * 37 + t * 40, 0.4 + 0.6 * tw); star(g, s.x * W, ((s.y + t * 0.03 * s.s) % 1) * H, (6 + 14 * s.s) * (0.6 + 0.4 * tw)); });
      } else if (mode === 'arcs') {
        g.lineWidth = 18; for (var a = 0; a < 7; a++) { g.strokeStyle = pastel(a * 50 + t * 25, 0.9); g.beginPath(); g.arc(W / 2, H * 1.05, 140 + a * 20 + Math.sin(t * 1.6) * 8, Math.PI, 0); g.stroke(); }
        g.fillStyle = 'rgba(255,255,255,.9)'; [[-1, 0], [1, 0]].forEach(function (q) { for (var c = 0; c < 4; c++) { g.beginPath(); g.arc(W / 2 + q[0] * (290 + c * 26), H * 0.98 - (c % 2) * 18, 30 + c * 5, 0, 6.283); g.fill(); } });
      } else if (mode === 'bubbles') {
        for (var i = 0; i < 40; i++) { var bx = (i * 131) % W, by = H - ((t * (30 + (i % 7) * 9) + i * 53) % (H + 80)) + 40, br = 12 + (i % 5) * 8; g.strokeStyle = pastel(i * 29 + t * 50, 0.9); g.lineWidth = 3; g.beginPath(); g.arc(bx + Math.sin(t + i) * 12, by, br, 0, 6.283); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(bx + Math.sin(t + i) * 12 - br * 0.35, by - br * 0.35, br * 0.18, 0, 6.283); g.fill(); }
      } else {
        var pu = 1 + 0.06 * Math.sin(t * 3.2); for (var c2 = 0; c2 < 2; c2++) for (var r = 6; r >= 0; r--) { g.fillStyle = pastel(r * 50 + t * 40 + c2 * 60, r ? 0.35 : 1); g.beginPath(); g.arc(W / 2 + (c2 ? 70 : -70), H / 2, (90 + r * 16) * pu, 0, 6.283); g.fill(); }
        g.fillStyle = '#C8F52B'; g.beginPath(); g.arc(W / 2 + 70, H / 2 - 30, 46 * pu, 0, 6.283); g.fill();
      }
      g.globalAlpha = 1;
    }
    function drawMap(t) { var g = mapCx; if (cur.vis === 'unicorn') drawUnicorn(g, 1024, 512, t); else drawBerlin(g, 1024, 512, t); mapTex.needsUpdate = true; }
    var maps = {};
    function overlay(geo, opa) { var m = new T.Mesh(geo, addMat({ map: mapTex, side: T.FrontSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.userData.max = opa || 1; m.renderOrder = 2; return m; }
    function rig(at, to, col, hang) {
      var g = grp(), head = grp(box(0.8, 0.45, 1.0, WHT, 0, 0, 0), cyl(0.14, 0.14, 0.18, BLK, 0, 0, -0.55, 16)); head.children[1].rotation.x = Math.PI / 2; head.position.copy(at); head.lookAt(to); g.add(head);
      if (hang) g.add(cyl(0.02, 0.02, 12 - at.y, STEEL, at.x, at.y + (12 - at.y) / 2, at.z, 4));
      else { var th = at.y - 0.3; g.add(box(1.4, th, 1.4, mat('#1d1d1f', { roughness: 0.8 }), at.x, th / 2, at.z)); for (var yy = 1; yy < th; yy += 1.2) g.add(box(1.5, 0.05, 1.5, STEEL, at.x, yy, at.z)); }
      var bm = beamTo(at.clone(), to, hang ? 1.2 : Math.max(1.6, at.distanceTo(to) * 0.2), col); bm.userData.beam = true; bm.userData.max = hang ? 0.025 : 0.07; return { body: g, beam: bm };
    }
    function mapGroup(key, surfaces, rigs, scenery) {
      var g = grp(); g.userData.key = 'mapping'; surfaces.forEach(function (s) { g.add(s); }); rigs.forEach(function (r) { g.add(r.body); g.add(r.beam); });
      g.visible = false; scene.add(g); maps[key] = { g: g, t: 0, surfaces: surfaces, rigs: rigs, scenery: scenery || null };
    }
    /* 벽: 홀이면 양옆·뒷벽, 야외면 세운 매핑 월 */
    var wl = overlay(new T.PlaneGeometry(22, 9)); wl.position.set(-HW + 0.25, 4.8, 3); wl.rotation.y = Math.PI / 2;
    var wr = overlay(new T.PlaneGeometry(22, 9)); wr.position.set(HW - 0.25, 4.8, 3); wr.rotation.y = -Math.PI / 2;
    var wb = overlay(new T.PlaneGeometry(30, 10.5)); wb.position.set(0, 5.6, HB + 0.25);
    var outWall = grp(box(20, 9, 0.5, mat('#1a1a1b', { roughness: 0.9 }), 0, 4.5, 0)); outWall.position.set(0, 0, -11); var wo = overlay(new T.PlaneGeometry(20, 9)); wo.position.set(0, 4.5, -10.7);
    mapGroup('wall', [wl, wr, wb, wo], [rig(new T.Vector3(-5, 7.5, 12), new T.Vector3(-HW, 4.8, 3)), rig(new T.Vector3(5, 7.5, 12), new T.Vector3(HW, 4.8, 3))], outWall);
    /* 바닥 */
    var fo = overlay(new T.PlaneGeometry(22, 16)); fo.rotation.x = -Math.PI / 2; fo.position.set(0, 0.03, 3); fo.material.alphaMap = radialTex; fo.userData.max = 0.9;
    mapGroup('floor', [fo], [rig(new T.Vector3(-3, 10.8, 9), new T.Vector3(0, 0, 3), 0xffffff, true)]);
    /* 산: 능선 전체에 */
    var mo = overlay(terrGeo); mo.position.copy(mountain.position); mo.position.y += 0.08;
    mapGroup('mountain', [mo], [rig(new T.Vector3(-8, 4, 8), new T.Vector3(-25, 12, -70)), rig(new T.Vector3(8, 4, 8), new T.Vector3(25, 12, -70))]);
    /* 바다: 수면 + 워터 스크린 */
    var so = overlay(new T.PlaneGeometry(70, 26)); so.rotation.x = -Math.PI / 2; so.position.set(0, 0.12, -26); so.material.alphaMap = radialTex;
    var mist = overlay(new T.PlaneGeometry(26, 11)); mist.position.set(0, 5.4, -20); mist.material.alphaMap = hazeTex; mist.userData.max = 0.95;
    var mistBase = grp(box(26, 0.4, 0.8, BLK, 0, 0.1, -20));
    mapGroup('sea', [so, mist], [rig(new T.Vector3(0, 6, 10), new T.Vector3(0, 5, -20))], mistBase);
    /* 건물 외벽 */
    var facWin = winTex.clone(); facWin.needsUpdate = true; facWin.wrapS = facWin.wrapT = T.RepeatWrapping; facWin.repeat.set(4, 2);
    var building = grp(new T.Mesh(new T.BoxGeometry(26, 15, 8), new T.MeshStandardMaterial({ color: 0x1b1c20, roughness: 0.8, emissive: 0xffffff, emissiveMap: facWin, emissiveIntensity: 0.25 })));
    building.children[0].position.y = 7.5; building.position.set(0, 0, -22);
    var fa = overlay(new T.PlaneGeometry(26, 15)); fa.position.set(0, 7.5, -17.9);
    mapGroup('facade', [fa], [rig(new T.Vector3(-9, 3.2, 2), new T.Vector3(0, 7.5, -18)), rig(new T.Vector3(9, 3.2, 2), new T.Vector3(0, 7.5, -18))], building);
    Object.keys(maps).forEach(function (k) { var s = maps[k].scenery; if (s) { s.visible = false; scene.add(s); } });

    /* focus marker */
    var mk = { t: 0, m: new T.Mesh(new T.RingGeometry(0.85, 1.05, 48), addMat({ color: LIME })) };
    mk.m.rotation.x = -Math.PI / 2; mk.m.position.y = 0.06; scene.add(mk.m);
    /* crowd (사람 실루엣), sound rings, confetti */
    /* crowd: 패션피플 4가지 (롱코트 · 크롭 · 슬립 드레스 · 스트릿) × 영상 분위기별 옷 색 */
    function gB(w, h, d, x, y, z) { var g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); return g; }
    function gT(r, t, x, y, z, rx) { var g = new T.TorusGeometry(r, t, 6, 18); g.rotateX(rx || 0); g.translate(x, y, z); return g; }
    var HEAD = function () { return [gS(0.105, 0, 1.6, 0, 1.12), gC(0.045, 0.05, 0.12, 0, 1.47, 0)]; }, HANDS = function () { return [gS(0.042, -0.245, 0.88, 0.03), gS(0.042, 0.245, 0.88, 0.03)]; };
    var ARMS = function () { return [gC(0.038, 0.034, 0.3, -0.235, 1.05, 0.02, 0.06), gC(0.038, 0.034, 0.3, 0.235, 1.05, 0.02, -0.06)]; };
    var SHADES = function () { return [gB(0.2, 0.045, 0.03, 0, 1.615, 0.098)]; };
    var STY = [
      { skin: HEAD().concat(HANDS()), top: [gC(0.19, 0.25, 0.98, 0, 1.0, 0), gS(0.2, 0, 1.4, 0, 0.45), gC(0.06, 0.055, 0.55, -0.24, 1.15, 0, 0.08), gC(0.06, 0.055, 0.55, 0.24, 1.15, 0, -0.08), gC(0.075, 0.095, 0.07, 0, 1.46, 0)],
        bottom: [gC(0.075, 0.09, 0.5, -0.085, 0.27, 0), gC(0.075, 0.09, 0.5, 0.085, 0.27, 0), gB(0.1, 0.07, 0.21, -0.085, 0.035, 0.04), gB(0.1, 0.07, 0.21, 0.085, 0.035, 0.04)],
        hair: [gS(0.112, 0, 1.63, -0.008, 1.08, true)], acc: SHADES().concat([gB(0.17, 0.13, 0.06, 0.22, 0.83, 0.12)]) },
      { skin: HEAD().concat(HANDS(), ARMS(), [gC(0.14, 0.145, 0.13, 0, 1.13, 0)]), top: [gC(0.16, 0.145, 0.2, 0, 1.3, 0), gS(0.175, 0, 1.4, 0, 0.45)],
        bottom: [gC(0.145, 0.165, 0.24, 0, 0.95, 0), gC(0.07, 0.115, 0.86, -0.085, 0.43, 0), gC(0.07, 0.115, 0.86, 0.085, 0.43, 0), gB(0.11, 0.1, 0.21, -0.085, 0.05, 0.04), gB(0.11, 0.1, 0.21, 0.085, 0.05, 0.04)],
        hair: [gS(0.114, 0, 1.63, -0.008, 1.1, true), gC(0.1, 0.12, 0.46, 0, 1.4, -0.07)], acc: [gT(0.085, 0.01, 0, 1.43, 0.02, Math.PI / 2.4), gB(0.12, 0.09, 0.05, -0.22, 0.98, 0.06)] },
      { skin: HEAD().concat(HANDS(), ARMS(), [gC(0.05, 0.042, 0.4, -0.08, 0.52, 0), gC(0.05, 0.042, 0.4, 0.08, 0.52, 0)]), top: [gC(0.15, 0.28, 0.82, 0, 1.02, 0), gS(0.16, 0, 1.38, 0, 0.4)],
        bottom: [gC(0.058, 0.066, 0.36, -0.08, 0.18, 0), gC(0.058, 0.066, 0.36, 0.08, 0.18, 0), gB(0.09, 0.06, 0.17, -0.08, 0.03, 0.05), gB(0.09, 0.06, 0.17, 0.08, 0.03, 0.05)],
        hair: [gS(0.12, 0, 1.6, -0.005, 1.15, true), gC(0.12, 0.13, 0.15, 0, 1.52, -0.01)], acc: SHADES().concat([gT(0.022, 0.006, -0.11, 1.55, 0, 0), gT(0.022, 0.006, 0.11, 1.55, 0, 0), gB(0.16, 0.08, 0.04, 0.25, 0.9, 0.05)]) },
      { skin: HEAD().concat(HANDS(), [gC(0.045, 0.04, 0.36, -0.09, 0.32, 0), gC(0.045, 0.04, 0.36, 0.09, 0.32, 0)]), top: [gC(0.21, 0.2, 0.58, 0, 1.15, 0), gS(0.215, 0, 1.42, 0, 0.4), gS(0.11, 0, 1.47, -0.12, 0.8), gC(0.07, 0.065, 0.48, -0.26, 1.1, 0, 0.1), gC(0.07, 0.065, 0.48, 0.26, 1.1, 0, -0.1)],
        bottom: [gC(0.165, 0.18, 0.12, 0, 0.86, 0), gC(0.085, 0.095, 0.3, -0.09, 0.68, 0), gC(0.085, 0.095, 0.3, 0.09, 0.68, 0), gB(0.13, 0.11, 0.25, -0.09, 0.055, 0.04), gB(0.13, 0.11, 0.25, 0.09, 0.055, 0.04)],
        hair: [gS(0.112, 0, 1.63, -0.008, 1.08, true)], acc: [gC(0.17, 0.17, 0.02, 0, 1.69, 0), gC(0.1, 0.12, 0.13, 0, 1.76, 0)] }
    ];
    var PARTS = ['skin', 'top', 'bottom', 'hair', 'acc'];
    var accMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.7 }); humanMats.acc = accMat;
    var MAXC = 2600, PER = MAXC / 4, crowdSty = STY.map(function (sty, si) { return PARTS.map(function (k) { var im = new T.InstancedMesh(mergeG(sty[k]), humanMats[k], PER); im.castShadow = k === 'top'; im.frustumCulled = false; scene.add(im); return im; }); });
    var crowdParts = [].concat.apply([], crowdSty);
    var colTmp = new T.Color(), crowdVis = '';
    var PAL = {
      berlin: { top: ['#0b0b0b', '#111111', '#161616', '#222222', '#0b0b0b', '#2e2e30', '#e9e6df', '#0b0b0b', '#3d3d3f', '#C8F52B'], bottom: ['#0a0a0a', '#121212', '#1c1c1c', '#262626', '#0a0a0a', '#34343a'], acc: ['#c9c9c9', '#0a0a0a', '#e2e2e2', '#8a8a8a', '#C8F52B'], hair: HAIRS.slice(0, 8).concat(['#e8e8e8', '#0d0b0a']) },
      unicorn: { top: ['#ffb3d9', '#b8e3ff', '#d9c2ff', '#fff1a8', '#b9f5d0', '#ffd1b3', '#ffffff', '#ff8fd1', '#9fd8ff', '#f7c6ff'], bottom: ['#f7d6ff', '#c9f0ff', '#ffffff', '#ffe3f0', '#e0d4ff', '#d6f5e3', '#fff6c9'], acc: ['#ffd700', '#ff7ad9', '#7ae7ff', '#ffffff', '#C8F52B', '#c9a7ff'], hair: HAIRS.slice(0, 6).concat(['#ff9fd6', '#9fd8ff', '#d7b8ff', '#fff1a8', '#ff5fa2']) }
    };
    function paintCrowd(v) {
      crowdVis = v; var P = PAL[v] || PAL.berlin, rr = (function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(31);
      crowdSty.forEach(function (parts) { for (var j = 0; j < PER; j++) { parts[0].setColorAt(j, colTmp.set(pick(SKINS, rr()))); parts[1].setColorAt(j, colTmp.set(pick(P.top, rr()))); parts[2].setColorAt(j, colTmp.set(pick(P.bottom, rr()))); parts[3].setColorAt(j, colTmp.set(pick(P.hair, rr()))); parts[4].setColorAt(j, colTmp.set(pick(P.acc, rr()))); } parts.forEach(function (im) { if (im.instanceColor) im.instanceColor.needsUpdate = true; }); });
    }
    paintCrowd(S.vis || 'berlin');
    var PH = 400, phGeo = new T.BufferGeometry(), phP = new Float32Array(PH * 3); for (var ph0 = 0; ph0 < PH; ph0++) phP[ph0 * 3 + 1] = -99; phGeo.setAttribute('position', new T.BufferAttribute(phP, 3));
    var phones = new T.Points(phGeo, new T.PointsMaterial({ color: 0xffffff, size: 0.11, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); phones.frustumCulled = false; scene.add(phones);
    var ppl = [], rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(7);
    for (var i = 0; i < MAXC; i++) { var big0 = i >= 180, rr = big0 ? 3 + Math.sqrt(rnd()) * 44 : 1.6 + Math.sqrt(rnd()) * 9.2, aa = (rnd() - 0.5) * (big0 ? 1.5 : 1.75); var kid = i % 9 === 4 && i > 0, pv = ppl[i - 1]; ppl.push({ x: kid ? pv.x + 0.42 : Math.sin(aa) * rr * (big0 ? 1.2 : 1.1), z: kid ? pv.z + 0.12 : (big0 ? 1 : 0.4) + Math.cos(aa) * rr * 0.8, ph: rnd() * 6.28, sp: 0.8 + rnd() * 0.5, s: kid ? 0.56 + rnd() * 0.12 : 0.86 + rnd() * 0.28, ry: Math.PI + (rnd() - 0.5) * 0.8, dn: kid ? 3 : Math.floor(rnd() * 5), t: 0 }); }
    ppl.sort(function (a, b) { return (a.x * a.x + a.z * a.z) - (b.x * b.x + b.z * b.z); }); /* 앞줄부터 채워져요 */
    var dummy = new T.Object3D();
    var rings = []; [-1, 1].forEach(function (s) { for (var k = 0; k < 3; k++) { var rm = addMat({ color: LIME }); var r = new T.Mesh(new T.RingGeometry(0.9, 0.95, 48), rm); r.position.set(s * 4.8, 1.9, -0.6); r.rotation.y = -s * 0.25; scene.add(r); rings.push({ m: r, mat: rm, off: k / 3, s: s }); } });
    var CN = 260, cGeo = new T.BufferGeometry(), cPos = new Float32Array(CN * 3), cVel = []; for (var c = 0; c < CN; c++) { cPos[c * 3 + 1] = -50; cVel.push([0, 0, 0]); }
    cGeo.setAttribute('position', new T.BufferAttribute(cPos, 3)); var confetti = new T.Points(cGeo, new T.PointsMaterial({ color: LIME, size: 0.16, fog: false, toneMapped: false })); confetti.frustumCulled = false; scene.add(confetti); var confT = 0;

    /* ---------- post: bloom (빛 번짐) ---------- */
    var composer = null, bloom = null;
    if (FX) {
      try {
        var msRT = null; if (renderer.capabilities.isWebGL2 && T.WebGLMultisampleRenderTarget) { msRT = new T.WebGLMultisampleRenderTarget(256, 256, { format: T.RGBAFormat }); msRT.samples = 4; }
        composer = msRT ? new T.EffectComposer(renderer, msRT) : new T.EffectComposer(renderer); composer.addPass(new T.RenderPass(scene, cam));
        bloom = new T.UnrealBloomPass(new T.Vector2(256, 256), 0.8, 0.55, 0.6); composer.addPass(bloom);
        composer.addPass(new T.ShaderPass(T.GammaCorrectionShader));
      } catch (e) { composer = null; renderer.outputEncoding = T.sRGBEncoding; }
    }

    /* ---------- camera: 눈높이 광각이 기본 ---------- */
    var HOME = { az: 0.32, pol: 1.56, rad: 15, x: 0, y: 2.6, z: -3.2 };
    var az = HOME.az, pol = HOME.pol, rad = HOME.rad, tAz = az, tPol = pol, tRad = rad, look = new T.Vector3(HOME.x, HOME.y, HOME.z), tLook = look.clone(), focusOn = false, lastMove = 0, dragging = false, px = 0, py = 0, reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ZM0 = (view.clientWidth < view.clientHeight * 1.2) ? 1.15 : 1.4, zm = ZM0, tZm = ZM0, pts = {}, pinch0 = 0, clampZ = function (v) { return Math.max(0.45, Math.min(2.6, v)); }; /* 12/7 호: 처음 시점 더 멀리, + − 로 확대 축소 */
    function pdist() { var k = Object.keys(pts); if (k.length < 2) return 0; var a = pts[k[0]], b = pts[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y); }
    var downX = 0, downY = 0, moved = 0, plan = false, ray = new T.Raycaster(), ndc = new T.Vector2(), curSpace = S.space || 'hall', mapAim = null;
    if (!opts.demo) view.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('button,a,.pick')) return; pts[e.pointerId] = { x: e.clientX, y: e.clientY }; if (Object.keys(pts).length > 1) { dragging = false; moved = 99; pinch0 = pdist(); return; } dragging = true; px = downX = e.clientX; py = downY = e.clientY; moved = 0; view.classList.add('drag'); });
    function pickAt(cx, cy) {
      var r = renderer.domElement.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam);
      var objs = []; Object.keys(items).forEach(function (k) { if (items[k].g.visible && items[k].t > 0.5) objs.push(items[k].g); });
      Object.keys(maps).forEach(function (k) { if (maps[k].g.visible && maps[k].t > 0.5) maps[k].rigs.forEach(function (rg) { objs.push(rg.body); }); });
      var hits = ray.intersectObjects(objs, true);
      for (var i = 0; i < hits.length; i++) {
        var o = hits[i].object, m = o.material; if (!o.isMesh || (m && m.transparent && m.opacity < 0.3) || (m && m.blending === T.AdditiveBlending)) continue;
        while (o && !o.userData.key) o = o.parent; if (o) return o.userData.key;
        return 'mapping';
      }
      return null;
    }
    window.addEventListener('pointermove', function (e) { if (pts[e.pointerId]) { pts[e.pointerId].x = e.clientX; pts[e.pointerId].y = e.clientY; } if (Object.keys(pts).length > 1) { var d = pdist(); if (pinch0 && d) tZm = clampZ(tZm * pinch0 / d); pinch0 = d; lastMove = performance.now(); return; } if (!dragging) return; var dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; moved += Math.abs(dx) + Math.abs(dy); if (plan) return; tAz -= dx * 0.006; if (e.pointerType === 'mouse') tPol = Math.max(0.6, Math.min(1.62, tPol - dy * 0.004)); lastMove = performance.now(); });
    window.addEventListener('pointerup', function (e) { delete pts[e.pointerId]; pinch0 = 0; var was = dragging; dragging = false; view.classList.remove('drag'); if (was && moved < 8 && opts.onPick) { var k = pickAt(e.clientX, e.clientY); opts.onPick(k); if (k) focusKey(k, true); } });
    window.addEventListener('pointercancel', function (e) { delete pts[e.pointerId]; pinch0 = 0; dragging = false; view.classList.remove('drag'); });

    /* ---------- 자유 배치: 무엇이든 꺼내 놓고 옮기고 돌리기 ---------- */
    var buildG = new T.Group(); scene.add(buildG); var built = [], sel = null, grab = null, bLights = [], gPlane = new T.Plane(new T.Vector3(0, 1, 0), 0), gHit = new T.Vector3(), gOff = new T.Vector3();
    var selRing = new T.Mesh(new T.RingGeometry(0.9, 1.05, 48), new T.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); selRing.rotation.x = -Math.PI / 2; selRing.position.y = 0.03; selRing.visible = false; scene.add(selRing);
    var WOOD = mat('#8a6a48', { roughness: 0.7 }), CRM = mat('#efeee8', { roughness: 0.6 }), CLOTH2 = mat('#f4f4ef', { roughness: 0.8 }), PNK = mat('#f2b8cc', { roughness: 0.8 }), GRN = mat('#4f7a3a', { roughness: 0.8 });
    function bChair() { return grp(box(0.46, 0.05, 0.44, CRM, 0, 0.46, 0), box(0.46, 0.5, 0.05, CRM, 0, 0.72, -0.2), box(0.04, 0.46, 0.04, STEEL, -0.2, 0.23, 0.18), box(0.04, 0.46, 0.04, STEEL, 0.2, 0.23, 0.18), box(0.04, 0.46, 0.04, STEEL, -0.2, 0.23, -0.18), box(0.04, 0.46, 0.04, STEEL, 0.2, 0.23, -0.18)); }
    function beamCone(col, len, r) { var g = new T.ConeGeometry(r, len, 20, 1, true); g.translate(0, -len / 2, 0); var m = addMat({ color: col, alphaMap: gradTex }); m.opacity = 0.16; return new T.Mesh(g, m); }
    function movingHead(col, h) { var g = grp(cyl(0.04, 0.04, h, STEEL, 0, h / 2, 0, 8), cyl(0.35, 0.4, 0.05, BLK, 0, 0.03, 0, 16)); var piv = new T.Group(); piv.position.y = h + 0.1; piv.add(box(0.32, 0.36, 0.32, BLK, 0, 0, 0)); var b = beamCone(col, 9, 1.1); b.rotation.x = Math.PI; piv.add(b); var lens = new T.Mesh(new T.CircleGeometry(0.12, 16), new T.MeshBasicMaterial({ color: col, toneMapped: false })); lens.rotation.x = -Math.PI / 2; lens.position.y = 0.19; piv.add(lens); g.add(piv); bLights.push({ p: piv, ph: Math.random() * 6 }); return g; }
    var BUILD = {
      spk: function () { var g = speaker(0.6, 1.0, 0.5); g.position.y = 1.4; return grp(g, cyl(0.04, 0.04, 1.4, STEEL, 0, 0.7, 0, 8), cyl(0.4, 0.4, 0.04, STEEL, 0, 0.02, 0, 3)); },
      line: function () { var g = grp(box(0.1, 4.2, 0.1, STEEL, 0, 2.1, -0.3), box(0.9, 0.5, 0.6, BLK, 0, 0.25, 0)); for (var i = 0; i < 6; i++) { var b = box(0.9, 0.3, 0.6, BLK, 0, 3.9 - i * 0.32, 0.04 * i); b.rotation.x = i * 0.04; g.add(b, box(0.8, 0.02, 0.02, GLOW, 0, 3.9 - i * 0.32, 0.31 + 0.04 * i)); } return g; },
      sub: function () { return speaker(1.0, 0.7, 0.8); },
      mon: function () { var g = grp(box(0.7, 0.35, 0.5, BLK, 0, 0.18, 0)); g.children[0].rotation.x = -0.5; g.add(box(0.5, 0.02, 0.02, GLOW, 0, 0.3, 0.18)); return g; },
      desk: function () { return grp(box(1.8, 0.9, 0.8, BLK, 0, 0.45, 0), box(1.5, 0.12, 0.6, STEEL, 0, 0.96, 0), box(1.3, 0.02, 0.25, GLOW, 0, 1.03, -0.1)); },
      mover: function () { return movingHead(LIME, 2.6); },
      wash: function () { return movingHead(0xff6fae, 2.0); },
      laser: function () { var g = grp(box(0.4, 0.25, 0.4, BLK, 0, 0.13, 0)); var b = beamCone(0x7dff4f, 10, 0.05); b.rotation.x = -Math.PI / 2.4; b.position.y = 0.2; g.add(b); bLights.push({ p: b, ph: 1, laser: 1 }); return g; },
      truss: function () { var g = truss(3, false); g.position.y = 3; return grp(g, (function () { var v = truss(3, true); v.position.set(-1.5, 1.5, 0); return v; })(), (function () { var v = truss(3, true); v.position.set(1.5, 1.5, 0); return v; })()); },
      led: function () { var sc = new T.Mesh(new T.PlaneGeometry(3.2, 1.8), new T.MeshBasicMaterial({ color: 0x9fd61e, toneMapped: false })); sc.position.set(0, 2.1, 0.07); return grp(box(3.4, 2.0, 0.12, BLK, 0, 2.1, 0), sc, box(0.1, 1.1, 0.1, STEEL, -1.4, 0.55, 0), box(0.1, 1.1, 0.1, STEEL, 1.4, 0.55, 0)); },
      tv: function () { var sc = new T.Mesh(new T.PlaneGeometry(1.4, 0.8), new T.MeshBasicMaterial({ color: 0x223040, toneMapped: false })); sc.position.set(0, 1.5, 0.04); return grp(box(1.5, 0.9, 0.06, BLK, 0, 1.5, 0), sc, cyl(0.04, 0.04, 1.1, STEEL, 0, 0.55, 0, 8), box(0.8, 0.04, 0.5, BLK, 0, 0.02, 0)); },
      deck: function () { return grp(box(2.0, 0.6, 1.0, DRK, 0, 0.3, 0), box(2.0, 0.02, 0.02, GLOW, 0, 0.6, 0.5)); },
      stairs: function () { return grp(box(1.0, 0.2, 0.3, DRK, 0, 0.1, 0.3), box(1.0, 0.4, 0.3, DRK, 0, 0.2, 0), box(1.0, 0.6, 0.3, DRK, 0, 0.3, -0.3)); },
      podium: function () { return grp(box(0.6, 1.1, 0.45, WOOD, 0, 0.55, 0), box(0.7, 0.05, 0.5, WOOD, 0, 1.12, 0.02)); },
      chair: function () { return bChair(); },
      rtable: function () { var t = grp(cyl(0.8, 0.8, 0.05, CRM, 0, 0.75, 0, 28), cyl(0.82, 0.8, 0.5, CLOTH2, 0, 0.5, 0, 28)); for (var a = 0; a < 6; a++) { var an = a / 6 * Math.PI * 2, c = bChair(); c.userData.seat = 1; c.position.set(Math.sin(an) * 1.2, 0, Math.cos(an) * 1.2); c.rotation.y = an + Math.PI; t.add(c); } return t; },
      dura: function () { return grp(box(1.8, 0.04, 0.8, CRM, 0, 0.74, 0), box(0.04, 0.72, 0.7, STEEL, -0.8, 0.36, 0), box(0.04, 0.72, 0.7, STEEL, 0.8, 0.36, 0)); },
      stand: function () { return grp(box(1.2, 0.04, 0.6, BLK, 0, 1.0, 0), box(0.05, 1.0, 0.05, BLK, -0.55, 0.5, -0.25), box(0.05, 1.0, 0.05, BLK, 0.55, 0.5, -0.25), box(0.05, 1.0, 0.05, BLK, -0.55, 0.5, 0.25), box(0.05, 1.0, 0.05, BLK, 0.55, 0.5, 0.25)); },
      sofa: function () { return grp(box(1.5, 0.4, 0.8, mat('#2b2b2d'), 0, 0.3, 0), box(1.5, 0.45, 0.18, mat('#2b2b2d'), 0, 0.72, -0.31), box(0.16, 0.3, 0.8, STEEL, -0.75, 0.55, 0), box(0.16, 0.3, 0.8, STEEL, 0.75, 0.55, 0)); },
      bean: function () { var m = new T.Mesh(new T.SphereGeometry(0.45, 20, 14), mat('#c23b3b', { roughness: 0.9 })); m.scale.y = 0.6; m.position.y = 0.27; m.castShadow = true; return grp(m); },
      show: function () { var GL2 = mat('#cfe3e8', { transparent: true, opacity: 0.3, roughness: 0.05 }); return grp(box(0.9, 0.5, 0.45, CRM, 0, 0.25, 0), box(0.9, 0.4, 0.45, GL2, 0, 0.7, 0)); },
      banner: function () { var b = new T.Mesh(new T.PlaneGeometry(0.6, 1.8), new T.MeshStandardMaterial({ color: 0xC8F52B, side: T.DoubleSide, roughness: 0.6 })); b.position.y = 1.0; return grp(b, cyl(0.02, 0.02, 1.9, STEEL, 0, 0.95, -0.02, 6), box(0.5, 0.04, 0.3, BLK, 0, 0.02, 0)); },
      fridge: function () { return grp(box(0.6, 1.8, 0.6, mat('#dcdcd8'), 0, 0.9, 0), box(0.5, 1.5, 0.02, mat('#a8c8d8', { transparent: true, opacity: 0.5 }), 0, 1.0, 0.31)); },
      plant: function () { var g = grp(box(0.6, 0.5, 0.25, CRM, 0, 0.75, 0), box(0.04, 0.5, 0.04, STEEL, -0.28, 0.25, 0), box(0.04, 0.5, 0.04, STEEL, 0.28, 0.25, 0)); for (var i = 0; i < 6; i++) { var l = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), GRN); l.position.set(-0.22 + i * 0.09, 1.1 + (i % 2) * 0.08, 0); g.add(l); } return g; },
      cherry: function () { var g = grp(cyl(0.08, 0.12, 1.8, WOOD, 0, 0.9, 0, 8)); for (var i = 0; i < 9; i++) { var l = new T.Mesh(new T.SphereGeometry(0.45, 10, 8), PNK); l.position.set(Math.sin(i * 2.1) * 0.6, 1.9 + (i % 3) * 0.25, Math.cos(i * 2.1) * 0.6); g.add(l); } return g; },
      gen: function () { return grp(box(1.3, 0.8, 0.75, mat('#d6d6d0'), 0, 0.42, 0), box(0.7, 0.45, 0.02, DRK, -0.2, 0.45, 0.38), box(0.14, 0.3, 0.02, GLOW, 0.4, 0.5, 0.38)); },
      tent: function () { var TT = mat('#f2f2ee', { roughness: 0.7, side: T.DoubleSide }); var r = new T.Mesh(new T.ConeGeometry(2.4, 1.3, 4, 1, true), TT); r.rotation.y = Math.PI / 4; r.position.y = 3.05; var g = grp(r); [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(function (o) { g.add(cyl(0.05, 0.05, 2.4, STEEL, o[0], 1.2, o[1], 8)); }); return g; },
      para: function () { var c = new T.Mesh(new T.ConeGeometry(1.3, 0.5, 12, 1, true), mat('#f2f2ee', { side: T.DoubleSide })); c.position.y = 2.3; return grp(c, cyl(0.03, 0.03, 2.3, STEEL, 0, 1.15, 0, 6)); },
      wc: function () { return grp(box(1.1, 2.2, 1.1, mat('#3c6fb0'), 0, 1.1, 0), box(1.15, 0.1, 1.15, CRM, 0, 2.25, 0)); },
      person: function () { return person(0, 0, skinMat, Math.PI); }
    };
    function bScreen(cx, cy) { var r = renderer.domElement.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); }
    function bSelect(o) { sel = o; selRing.visible = !!o; if (o) { var b = new T.Box3().setFromObject(o), sz = b.getSize(new T.Vector3()); var r = Math.max(0.6, Math.max(sz.x, sz.z) * 0.6); selRing.scale.set(r, r, 1); } if (opts.onBuildSel) opts.onBuildSel(o ? o.userData.btype : null, built.length); }
    function buildTick(t) { bLights.forEach(function (L) { if (!L.p.parent) return; if (L.laser) { L.p.rotation.z = Math.sin(t * 2 + L.ph) * 0.6; return; } L.p.rotation.y = Math.sin(t * 0.7 + L.ph) * 0.8; L.p.rotation.x = Math.sin(t * 0.9 + L.ph) * 0.35; }); if (sel) { selRing.position.x = sel.position.x; selRing.position.z = sel.position.z; selRing.material.opacity = 0.6 + Math.sin(t * 5) * 0.3; } }

    function place(key, arr) { var g = grp(); arr.forEach(function (a) { var o = BUILD[a[0]](); o.position.set(a[1], 0, a[2]); o.rotation.y = a[3] || 0; g.add(o); }); reg(key, g); }
    place('linearr', [['line', -6.6, -4.6, 0.35], ['line', 6.6, -4.6, -0.35]]);
    place('mover', [['mover', -7.6, -1.2], ['mover', 7.6, -1.2], ['wash', -7.6, 3], ['wash', 7.6, 3]]);
    place('monitor', [['mon', -1.6, -3.3, Math.PI], ['mon', 1.6, -3.3, Math.PI]]);
    place('podium', [['podium', 3.6, -3.0, -0.3]]);
    place('tv', [['tv', -8.6, -4.6, 0.5], ['tv', 8.6, -4.6, -0.5]]);
    place('lounge', [['sofa', -11, 9.5, 0.4], ['sofa', -8.6, 10.6, 0], ['bean', -9.8, 8.4], ['bean', -11.6, 7.6]]);
    place('standt', [['stand', 3.4, 10], ['stand', 5.4, 10.4], ['stand', 7.4, 10]]);
    place('bar', [['fridge', 11.6, 8.6, -0.8], ['fridge', 12.4, 7.6, -0.8], ['dura', 10.4, 9.8, -0.8]]);
    place('showcase', [['show', -12.6, -1.5, 1.57], ['show', -12.6, 0, 1.57], ['show', -12.6, 1.5, 1.57]]);
    place('banner', [['banner', -2.4, 12.5, Math.PI], ['banner', 0, 12.8, Math.PI], ['banner', 2.4, 12.5, Math.PI]]);
    place('plants', [['plant', -9.6, -6.2], ['plant', 9.6, -6.2], ['plant', -4, 12.4, Math.PI], ['plant', 4, 12.4, Math.PI]]);
    place('cherry', [['cherry', -11.5, -7.5], ['cherry', 11.5, -7.5]]);
    place('para', [['para', 12.5, 1.5], ['para', 14.2, 3.8], ['dura', 12.5, 1.5], ['dura', 14.2, 3.8]]);
    place('wc', [['wc', 15, 10.5, -1.2], ['wc', 15.8, 8.9, -1.2]]);
    /* ---------- 행사별 세팅 (오픈식·기공식·시상식·세미나·체육대회·돌잔치·플리마켓·포토부스) ---------- */
    var RED = mat('#b8242c', { roughness: 0.7 }), GOLD = mat('#c9a24a', { roughness: 0.35, metalness: 0.6 }), SAND = mat('#b89a6e', { roughness: 1 }), WHT2 = mat('#f7f7f4', { roughness: 0.6 }), BLUE = mat('#2f5f9e', { roughness: 0.7 });
    function lite() { var c = grp(box(0.46, 0.05, 0.44, CRM, 0, 0.46, 0), box(0.46, 0.46, 0.05, CRM, 0, 0.7, -0.2), box(0.36, 0.44, 0.36, STEEL, 0, 0.22, 0)); c.userData.seat = 1; return c; }
    function rowsOf(g, rows, per, x0, gap, z0, dz, aisle) { for (var r = 0; r < rows; r++) for (var c = 0; c < per; c++) { var ch = lite(), x = x0 + c * gap + (c >= per / 2 ? aisle : 0); ch.position.set(x, 0, z0 + r * dz); ch.rotation.y = Math.PI; g.add(ch); } }
    BUILD.ribbon = function () { var g = grp(); [-2.6, 2.6].forEach(function (x) { g.add(cyl(0.04, 0.04, 1.05, GOLD, x, 0.52, 0, 8), cyl(0.18, 0.2, 0.04, GOLD, x, 0.02, 0, 16), cyl(0.07, 0.07, 0.06, GOLD, x, 1.06, 0, 10)); }); g.add(box(5.2, 0.09, 0.015, RED, 0, 1.0, 0)); for (var i = 0; i < 5; i++) { var f = new T.Mesh(new T.SphereGeometry(0.13, 10, 8), RED); f.position.set(-1.8 + i * 0.9, 1.0, 0.02); g.add(f); g.add(person(-1.8 + i * 0.9, -0.45, null, 0)); } return g; };
    BUILD.shovel = function () { var g = grp(box(4.6, 0.22, 0.9, WOOD, 0, 0.11, 0)); var s = new T.Mesh(new T.BoxGeometry(4.4, 0.18, 0.75), SAND); s.position.y = 0.3; g.add(s); for (var i = 0; i < 5; i++) { var x = -1.8 + i * 0.9, h = grp(cyl(0.02, 0.02, 1.0, WOOD, 0, 0.5, 0, 6), box(0.2, 0.26, 0.02, GOLD, 0, 0.02, 0), box(0.16, 0.04, 0.04, GOLD, 0, 1.0, 0)); h.position.set(x, 0.32, 0.12); h.rotation.x = -0.35; g.add(h); g.add(person(x, -0.6, null, 0)); } return g; };
    BUILD.award = function () { var g = grp(box(1.2, 0.8, 1.0, WHT2, 0, 0.4, 0), box(1.2, 0.55, 1.0, WHT2, -1.25, 0.28, 0), box(1.2, 0.35, 1.0, WHT2, 1.25, 0.18, 0), box(0.3, 0.3, 0.02, GOLD, 0, 0.45, 0.51)); [[0, 0.8], [-1.25, 0.55], [1.25, 0.35]].forEach(function (p, i) { var t = grp(cyl(0.06, 0.1, 0.12, GOLD, 0, 0.06, 0, 12), cyl(0.15, 0.05, 0.25, GOLD, 0, 0.25, 0, 14)); t.position.set(p[0] + 0.35, p[1], 0.25); g.add(t); }); return g; };
    BUILD.booth = function () { var CUR = mat('#1b1b1d', { roughness: 0.9 }); var g = grp(box(1.8, 2.2, 0.06, WHT2, 0, 1.1, -0.9), box(0.06, 2.2, 1.8, WHT2, -0.9, 1.1, 0), box(1.86, 0.08, 1.86, WHT2, 0, 2.24, 0), box(0.06, 2.2, 1.8, CUR, 0.9, 1.1, 0)); var k = grp(box(0.45, 1.3, 0.35, BLK, 0, 0.65, 0), box(0.36, 0.26, 0.02, GLOW, 0, 1.1, 0.18)); k.position.set(1.4, 0, 0.6); g.add(k, box(0.5, 0.02, 0.3, GLOW, 0, 2.2, 0.9)); return g; };
    BUILD.pwall = function () { var g = grp(box(3.6, 2.4, 0.08, WHT2, 0, 1.3, 0), box(3.6, 0.1, 0.5, BLK, 0, 0.05, 0)); for (var i = 0; i < 6; i++) for (var j = 0; j < 4; j++) g.add(box(0.36, 0.14, 0.01, (i + j) % 2 ? DRK : GLOW, -1.5 + i * 0.6, 0.6 + j * 0.5, 0.05)); return g; };
    BUILD.wreath = function () { var g = grp(cyl(0.02, 0.02, 1.4, WOOD, -0.25, 0.7, 0, 6), cyl(0.02, 0.02, 1.4, WOOD, 0.25, 0.7, 0, 6)); var r = new T.Mesh(new T.TorusGeometry(0.42, 0.13, 8, 18), PNK); r.position.y = 1.55; g.add(r); var c = new T.Mesh(new T.CircleGeometry(0.3, 18), WHT2); c.position.set(0, 1.55, 0.02); g.add(c, box(0.14, 0.9, 0.01, RED, 0, 0.8, 0.03)); return g; };
    BUILD.arch = function () { var g = grp(), cols = [PNK, WHT2, GOLD, CRM]; for (var i = 0; i <= 20; i++) { var a = i / 20 * Math.PI, b = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), cols[i % 4]); b.position.set(-Math.cos(a) * 2.0, Math.sin(a) * 2.6, 0); g.add(b); } return g; };
    BUILD.recep = function () { return grp(box(1.8, 0.75, 0.6, WHT2, 0, 0.38, 0), box(1.8, 0.04, 0.62, CRM, 0, 0.77, 0), box(1.7, 0.3, 0.01, GLOW, 0, 0.5, 0.31), lite()); };
    BUILD.carpet = function () { var c = new T.Mesh(new T.PlaneGeometry(1.4, 11), RED); c.rotation.x = -Math.PI / 2; c.position.set(0, 0.015, 0); c.receiveShadow = true; return grp(c); };
    BUILD.dol = function () { var g = grp(box(2.2, 0.7, 0.9, WOOD, 0, 0.35, 0), box(2.3, 0.04, 1.0, RED, 0, 0.72, 0)); for (var i = 0; i < 7; i++) { var d = cyl(0.12, 0.14, 0.2 + (i % 3) * 0.12, i % 2 ? WHT2 : PNK, -0.9 + i * 0.3, 0.84 + (i % 3) * 0.06, 0.1 * (i % 2), 12); g.add(d); } var bk = grp(box(3.2, 2.2, 0.06, CRM, 0, 1.1, -0.8)); for (var j = 0; j <= 14; j++) { var a = j / 14 * Math.PI, b = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), j % 2 ? PNK : WHT2); b.position.set(-Math.cos(a) * 1.5, 1.0 + Math.sin(a) * 1.2, -0.7); bk.add(b); } g.add(bk); return g; };
    BUILD.mbooth = function () { var c = new T.Mesh(new T.ConeGeometry(1.75, 0.7, 4, 1, true), mat('#f2f2ee', { side: T.DoubleSide })); c.rotation.y = Math.PI / 4; c.position.y = 2.55; var g = grp(c, box(2.2, 0.04, 0.7, CRM, 0, 0.74, 0.6), box(2.2, 0.7, 0.04, WHT2, 0, 0.37, 0.95)); [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(function (o) { g.add(cyl(0.03, 0.03, 2.2, STEEL, o[0], 1.1, o[1], 6)); }); for (var i = 0; i < 4; i++) g.add(box(0.3, 0.18 + (i % 2) * 0.1, 0.25, i % 2 ? PNK : GRN, -0.75 + i * 0.5, 0.85, 0.6)); return g; };
    BUILD.desk2 = function () { var g = grp(box(1.8, 0.04, 0.5, CRM, 0, 0.74, 0), box(0.04, 0.72, 0.45, STEEL, -0.85, 0.36, 0), box(0.04, 0.72, 0.45, STEEL, 0.85, 0.36, 0)); for (var i = 0; i < 3; i++) { var c = lite(); c.position.set(-0.6 + i * 0.6, 0, 0.55); c.rotation.y = Math.PI; g.add(c); } return g; };
    BUILD.track = function () { var g = grp(), LN = new T.MeshBasicMaterial({ color: 0xf7f7f4 }); [[8.5, 5.2], [9.6, 6.3]].forEach(function (r) { var c = new T.EllipseCurve(0, 0, r[0], r[1], 0, Math.PI * 2), pts = c.getPoints(90).map(function (p) { return new T.Vector3(p.x, 0.02, p.y); }); g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0xf7f7f4 }))); }); var rope = cyl(0.05, 0.05, 9, mat('#d8c39a'), 0, 0.6, 0, 8); rope.rotation.z = Math.PI / 2; g.add(rope); for (var i = 0; i < 4; i++) { g.add(person(-4.2 + i * 0.6, 0.3, null, -Math.PI / 2), person(2.4 + i * 0.6, -0.3, null, Math.PI / 2)); } var fl = new T.Mesh(new T.PlaneGeometry(0.12, 1.2), LN); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.02, 0); g.add(fl); [[-9, 0, RED], [9, 0, BLUE]].forEach(function (f) { g.add(cyl(0.02, 0.02, 2.2, STEEL, f[0], 1.1, f[1], 6), box(0.02, 0.5, 0.8, f[2], f[0], 1.9, f[1] + 0.4)); }); return g; };
    function rtab(n) { var r = n > 8 ? 0.95 : 0.8, t = grp(cyl(r, r, 0.05, CRM, 0, 0.75, 0, 28), cyl(r + 0.02, r, 0.5, CLOTH2, 0, 0.5, 0, 28)); for (var a = 0; a < n; a++) { var an = a / n * Math.PI * 2, c = lite(); c.position.set(Math.sin(an) * (r + 0.45), 0, Math.cos(an) * (r + 0.45)); c.rotation.y = an + Math.PI; t.add(c); } return t; }
    function tset(key, n, xs, zs, cnt) { var g = grp(), i = 0; zs.forEach(function (z) { xs.forEach(function (x) { if (i++ >= cnt) return; var t = rtab(n); t.position.set(x, 0, z); g.add(t); }); }); reg(key, g); }
    tset('tset30', 8, [-2.2, 2.2], [4.2, 7.6], 4);
    tset('tset50', 10, [-4.4, 0, 4.4], [4.2, 7.8], 5);
    tset('tset100', 10, [-8.8, -4.4, 0, 4.4, 8.8], [4.2, 8.0], 10);
    tset('tset200', 10, [-7.4, -3.7, 0, 3.7, 7.4], [3.4, 6.6, 9.8, 13.0], 20);
    BUILD.sail = function () { var g = grp(); [[-2.6, 0, 3.2], [2.6, 0, 3.6], [0, 2.8, 2.6]].forEach(function (q) { g.add(cyl(0.05, 0.06, q[2], STEEL, q[0], q[2] / 2, q[1], 8)); }); var gm = new T.BufferGeometry(); gm.setAttribute('position', new T.Float32BufferAttribute([-2.6, 3.1, 0, 2.6, 3.5, 0, 0, 2.5, 2.8], 3)); gm.computeVertexNormals(); var sl = new T.Mesh(gm, mat('#ecebe4', { side: T.DoubleSide, roughness: 0.8 })); sl.castShadow = true; g.add(sl); return g; };
    var ftG = grp(); [-1, 1].forEach(function (sd) { [12, 18, 24, 30].forEach(function (z) { [40, 46].forEach(function (x) { var t = BUILD.tent(); t.scale.setScalar(1.4); t.position.set(sd * x, 0, z); ftG.add(t); }); }); }); reg('ftent', ftG);
    var shG = grp(); [-1, 1].forEach(function (sd) { [13, 19, 25].forEach(function (z, i) { var sh = BUILD.sail(); sh.position.set(sd * (23 + (i % 2) * 2), 0, z); sh.rotation.y = sd * 0.5 + i * 0.4; shG.add(sh); }); }); reg('shade', shG);
    var rowsG = grp(); rowsOf(rowsG, 7, 14, -5.6, 0.72, 2.6, 0.95, 1.0); reg('rows', rowsG);
    var schoolG = grp(); for (var sr = 0; sr < 5; sr++) for (var sc2 = 0; sc2 < 2; sc2++) { var d2 = BUILD.desk2(); d2.position.set(sc2 ? 2.3 : -2.3, 0, 2.6 + sr * 1.4); d2.rotation.y = Math.PI; schoolG.add(d2); } reg('school', schoolG);
    place('round', [['rtable', -6.6, 4.2], ['rtable', -2.2, 4.2], ['rtable', 2.2, 4.2], ['rtable', 6.6, 4.2], ['rtable', -6.6, 8.2], ['rtable', -2.2, 8.2], ['rtable', 2.2, 8.2], ['rtable', 6.6, 8.2]]);
    place('ribbon', [['ribbon', 0, 1.0]]);
    place('shovel', [['shovel', 0, 1.6]]);
    place('award', [['award', -3.8, -1.6]]);
    place('booth', [['booth', 10.6, 5.2, -Math.PI / 2]]);
    place('pwall', [['pwall', -11.6, 4.4, Math.PI / 2]]);
    place('wreath', [['wreath', -5.2, 12.0, Math.PI], ['wreath', -6.4, 12.0, Math.PI], ['wreath', -7.6, 12.0, Math.PI], ['wreath', 5.2, 12.0, Math.PI], ['wreath', 6.4, 12.0, Math.PI], ['wreath', 7.6, 12.0, Math.PI]]);
    place('arch', [['arch', 0, 11.4]]);
    place('recep', [['recep', -4.4, 10.4, Math.PI]]);
    place('carpet', [['carpet', 0, 6.6]]);
    place('dol', [['dol', 0, 0.6]]);
    place('market', [['mbooth', -7.5, 5.2], ['mbooth', -4.5, 5.2], ['mbooth', -1.5, 5.2], ['mbooth', 1.5, 5.2], ['mbooth', 4.5, 5.2], ['mbooth', 7.5, 5.2]]);
    place('track', [['track', 0, 4.6]]);
    /* ---------- 음식 (케이터링 대행): 방식 · 인원에 맞춰 뷔페 라인 · 원탁 · 스탠딩 테이블 ---------- */
    var SILV = mat('#c9ccd0', { roughness: 0.25, metalness: 0.8 }), WINE = mat('#5a1626', { roughness: 0.3 }), GLS = mat('#dfeef2', { transparent: true, opacity: 0.45, roughness: 0.05 }), FOODC = [mat('#e8a23b'), mat('#7fa34a'), mat('#c4513a'), mat('#f2dfb0'), mat('#8a5a3c')];
    BUILD.buffet = function () { var g = grp(box(4.4, 0.05, 0.9, CLOTH2, 0, 0.76, 0), box(4.42, 0.7, 0.92, CLOTH2, 0, 0.38, 0)); for (var i = 0; i < 5; i++) { var x = -1.76 + i * 0.88; g.add(box(0.6, 0.06, 0.4, SILV, x, 0.82, 0)); var d = new T.Mesh(new T.SphereGeometry(0.26, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), SILV); d.scale.y = 0.6; d.position.set(x, 0.85, 0); g.add(d); } g.add(box(4.4, 0.03, 0.3, GLOW, 0, 0.79, 0.32)); return g; };
    BUILD.finger = function () { var g = grp(box(3.0, 0.05, 0.8, CLOTH2, 0, 0.76, 0), box(3.02, 0.7, 0.82, CLOTH2, 0, 0.38, 0)); for (var i = 0; i < 6; i++) for (var j = 0; j < 3; j++) g.add(box(0.12, 0.07, 0.12, FOODC[(i + j) % 5], -1.25 + i * 0.5, 0.82, -0.25 + j * 0.25)); [-1, 1].forEach(function (s) { var t = grp(cyl(0.02, 0.02, 0.5, SILV, 0, 0.25, 0, 6), cyl(0.22, 0.22, 0.02, SILV, 0, 0.2, 0, 16), cyl(0.16, 0.16, 0.02, SILV, 0, 0.42, 0, 16)); t.position.set(s * 1.3, 0.78, 0.15); g.add(t); }); return g; };
    BUILD.cocktail = function () { return grp(cyl(0.34, 0.34, 0.04, CLOTH2, 0, 1.08, 0, 20), cyl(0.36, 0.5, 1.06, CLOTH2, 0, 0.53, 0, 20), cyl(0.03, 0.03, 0.18, GLS, 0.12, 1.19, 0.05, 8), cyl(0.03, 0.03, 0.18, GLS, -0.12, 1.19, -0.05, 8)); };
    BUILD.winebar = function () { var g = grp(box(3.2, 1.05, 0.7, BLK, 0, 0.53, 0), box(3.3, 0.05, 0.8, WOOD, 0, 1.08, 0), box(3.2, 0.03, 0.02, GLOW, 0, 0.9, 0.36)); for (var i = 0; i < 6; i++) g.add(cyl(0.045, 0.045, 0.32, WINE, -1.3 + i * 0.22, 1.27, -0.15, 8)); for (var k = 0; k < 8; k++) g.add(cyl(0.035, 0.03, 0.16, GLS, 0.1 + k * 0.17, 1.19, 0.12, 8)); g.add(person(0, -0.7, null, 0)); return g; };
    BUILD.dessert = function () { var g = grp(cyl(0.9, 0.9, 0.05, CLOTH2, 0, 0.76, 0, 28), cyl(0.92, 0.9, 0.7, CLOTH2, 0, 0.38, 0, 28)); [[0, 0, 0.5], [-0.5, 0.3, 0.3], [0.5, -0.25, 0.3]].forEach(function (c, i) { g.add(cyl(0.02, 0.02, c[2], SILV, c[0], 0.78 + c[2] / 2, c[1], 6)); g.add(cyl(0.24, 0.24, 0.02, SILV, c[0], 0.8 + c[2], c[1], 16)); for (var j = 0; j < 4; j++) g.add(box(0.08, 0.06, 0.08, j % 2 ? PNK : FOODC[3], c[0] - 0.1 + (j % 2) * 0.2, 0.85 + c[2], c[1] - 0.1 + (j > 1 ? 0.2 : 0))); }); return g; };
    BUILD.boxes = function () { var g = grp(box(1.8, 0.04, 0.8, CRM, 0, 0.74, 0), box(0.04, 0.72, 0.7, STEEL, -0.8, 0.36, 0), box(0.04, 0.72, 0.7, STEEL, 0.8, 0.36, 0)); for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++) { g.add(box(0.34, 0.1, 0.26, WHT2, -0.6 + i * 0.4, 0.81 + j * 0.11, 0)); g.add(box(0.06, 0.105, 0.27, i % 2 ? PNK : GRN, -0.6 + i * 0.4, 0.81 + j * 0.11, 0)); } return g; };
    BUILD.server = function () { var p = person(0, 0, null, 0); p.add(cyl(0.22, 0.22, 0.02, SILV, 0.3, 1.25, 0.15, 14)); return p; };
    BUILD.center = function () { var g = grp(); for (var i = 0; i < 5; i++) { var f = new T.Mesh(new T.SphereGeometry(0.08, 8, 6), i % 2 ? PNK : WHT2); f.position.set(Math.sin(i * 1.3) * 0.1, 0.86 + (i % 2) * 0.05, Math.cos(i * 1.3) * 0.1); g.add(f); } return g; };
    var foodG = grp(); reg('food', foodG); var foodSig = '';
    function grid(n, cols, x0, dx, z0, dz) { var a = []; for (var i = 0; i < n; i++) a.push([x0 + (i % cols) * dx, z0 + Math.floor(i / cols) * dz]); return a; }
    function foodBuild(s) {
      var fpp = s.fpp || 30000, lv = fpp < 45000 ? 1 : fpp < 65000 ? 2 : fpp < 85000 ? 3 : 4; var sig = (s.food || '') + '|' + (s.food ? s.people : 0) + '|' + !!s.fstyle + '|' + lv; if (sig === foodSig) return; foodSig = sig;
      while (foodG.children.length) foodG.remove(foodG.children[0]);
      var f = s.food; if (!f) return; var n = s.people || 60, add = function (t, x, z, r) { var o = BUILD[t](); o.userData.ft = t; o.position.set(x, 0, z); o.rotation.y = r || 0; o.traverse(function (c) { if (c.isMesh) c.castShadow = true; }); foodG.add(o); return o; };
      var lines = Math.max(1, Math.min(4, Math.ceil(n / 80)));
      if (f === 'stand' || f === 'sitbuf') for (var i = 0; i < lines; i++) add('buffet', i % 2 ? 12.6 : -12.6, 4 + Math.floor(i / 2) * 5.4, Math.PI / 2 * (i % 2 ? -1 : 1));
      if (f === 'stand') { var k = Math.max(3, Math.min(18, Math.ceil(n / 10))); grid(k, 6, -7.5, 3, 4.5, 3).forEach(function (p) { add('cocktail', p[0], p[1]); }); }
      if (f === 'serve' || f === 'sitbuf') { var t = Math.max(2, Math.min(24, Math.ceil(n / 8))), cols = t > 12 ? 6 : 4, dx = cols === 6 ? 3.6 : 4.2; grid(t, cols, -(cols - 1) * dx / 2, dx, 3.6, 3.6).forEach(function (p) { var o = add('rtable', p[0], p[1]); if (s.fstyle) o.add(BUILD.center()); }); }
      if (f === 'serve') { add('dura', -12.4, 4, Math.PI / 2); add('dura', -12.4, 6.2, Math.PI / 2); for (var j = 0; j < Math.max(2, Math.min(8, Math.ceil(n / 25))); j++) add('server', -10.4 + (j % 2) * 0.8, 3.2 + j * 1.4, Math.PI / 2); }
      if (f === 'wine') { add('winebar', 0, 13.6, Math.PI); for (var w = 0; w < Math.max(1, Math.min(3, Math.ceil(n / 60))); w++) add('finger', w % 2 ? 11.8 : -11.8, 4.5 + Math.floor(w / 2) * 4.5, Math.PI / 2 * (w % 2 ? -1 : 1)); var c2 = Math.max(3, Math.min(14, Math.ceil(n / 12))); grid(c2, 5, -6, 3, 4, 2.8).forEach(function (p) { add('cocktail', p[0], p[1]); }); add('sofa', -9.6, 11.6, 0.3); add('sofa', 9.6, 11.6, -0.3); }
      /* 12/7 호: 1인 금액이 오를수록 음식이 위로 쌓임 (코스=자리마다 접시 층, 뷔페=층층 접시탑) */
      var FC = [mat('#d98a3a', { roughness: 0.8 }), mat('#7aa344', { roughness: 0.8 }), mat('#9a4f2e', { roughness: 0.8 }), mat('#e9d2a0', { roughness: 0.8 }), mat('#c9433b', { roughness: 0.8 })];
      var tower = function (tiers, r0) { var g = grp(), y = 0; for (var i = 0; i < tiers; i++) { var r = r0 * (1 - i * 0.18); g.add(cyl(r, r, 0.025, WHT2, 0, y + 0.012, 0, 20)); for (var j = 0; j < 4 + (tiers - i); j++) { var an = j / (4 + tiers - i) * Math.PI * 2, fb = new T.Mesh(new T.SphereGeometry(r * 0.22, 8, 6), FC[(i + j) % FC.length]); fb.scale.y = 0.7; fb.position.set(Math.sin(an) * r * 0.62, y + 0.06, Math.cos(an) * r * 0.62); g.add(fb); } if (i < tiers - 1) g.add(cyl(0.015, 0.015, 0.16, SILV, 0, y + 0.1, 0, 6)); y += 0.17; } return g; };
      var plateStack = function (k) { var g = grp(); for (var i = 0; i < k; i++) { var pl = cyl(0.17 - i * 0.012, 0.15 - i * 0.012, 0.022, WHT2, 0, 0.012 + i * 0.045, 0, 14); g.add(pl); } var top = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), FC[k % FC.length]); top.scale.y = 0.6; top.position.y = k * 0.045 + 0.01; g.add(top); return g; };
      foodG.children.slice().forEach(function (o) {
        var tp = o.userData.ft; if (!tp) return;
        if (tp === 'rtable') {
          if (f === 'serve') { for (var a = 0; a < 6; a++) { var an = a / 6 * Math.PI * 2, ps = plateStack(2 + lv); ps.position.set(Math.sin(an) * 0.56, 0.78, Math.cos(an) * 0.56); o.add(ps); } if (!s.fstyle || lv > 1) { var tw0 = tower(Math.max(1, lv - 1), 0.26); tw0.position.y = 0.78; if (s.fstyle) tw0.position.y = 0.95; o.add(tw0); } }
          else { var tw = tower(lv, 0.3); tw.position.y = s.fstyle ? 0.95 : 0.78; o.add(tw); }
        } else if (tp === 'buffet') { for (var b = 0; b < 4; b++) { var tb = tower(lv, 0.24); tb.position.set(-1.32 + b * 0.88, 0.79, -0.2); o.add(tb); } }
        else if (tp === 'finger' || tp === 'winebar' || tp === 'cocktail') { if (lv > 1 && tp !== 'cocktail') { var tf = tower(lv, 0.22); tf.position.set(0, 1.0, 0); o.add(tf); } }
      });
      if (s.fstyle && (f === 'stand' || f === 'wine')) foodG.children.forEach(function (o) { if (o.children.length && o.children[0].geometry && o.children[0].geometry.type === 'CylinderGeometry' && o.children.length <= 4) { var c = BUILD.center(); c.position.y = 0.3; o.add(c); } });
    }
    BUILD.dmic = function () { return grp(box(0.2, 0.05, 0.14, BLK, 0, 0.78, 0), cyl(0.008, 0.008, 0.35, STEEL, 0, 0.95, -0.03, 6), box(0.03, 0.03, 0.06, GLOW, 0, 1.12, 0.02)); };
    var confG = grp(); [-3.2, 0, 3.2].forEach(function (x) { var d = BUILD.desk2(); d.position.set(x, 0, 2.4); d.rotation.y = Math.PI; confG.add(d); [-0.6, 0, 0.6].forEach(function (dx) { var m = BUILD.dmic(); m.position.set(x + dx, 0, 2.4); confG.add(m); }); }); reg('conf', confG);
    BUILD.part = function () { return grp(box(1.2, 1.5, 0.05, mat('#cfd0cc'), 0, 0.75, 0), box(0.3, 0.04, 0.4, STEEL, -0.5, 0.02, 0), box(0.3, 0.04, 0.4, STEEL, 0.5, 0.02, 0)); };
    place('office', [['dura', -10.8, -2.2, 1.57], ['dura', -9.6, -2.2, 1.57], ['part', -11.6, 0.2], ['part', -10.4, 0.2]]);
    BUILD.bell = function () { var g = grp(box(1.6, 1.0, 0.05, WHT2, 0, 1.2, 0), box(0.05, 0.7, 0.05, STEEL, -0.7, 0.35, 0), box(0.05, 0.7, 0.05, STEEL, 0.7, 0.35, 0)); var b = new T.Mesh(new T.SphereGeometry(0.22, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), GOLD); b.position.set(1.3, 0.02, 0.3); g.add(b, box(0.4, 0.4, 0.4, GLS, -1.3, 0.2, 0.3)); return g; };
    place('props', [['bell', 9.8, -2.4, -0.4]]);
    place('fdessert', [['dessert', 9.4, 12.4]]);
    place('fbox', [['boxes', -9.4, 12.6, Math.PI], ['boxes', -7.2, 12.6, Math.PI]]);
    place('fdrink', [['cocktail', -1.6, 15.6], ['cocktail', 1.6, 15.6], ['dura', 0, 16.4, Math.PI]]);
    place('fstaff', [['server', -3, 11, Math.PI], ['server', 3, 11, Math.PI], ['server', 0, 9.4, Math.PI]]);
    /* ---------- 12/8 자리 배치기: 무엇을 얼마나 골라도 겹치지 않게 ----------
       구역: 무대(그대로) · 무대 앞 줄(테이프 커팅·시삽·돌상·시상대) · 객석(원탁·칵테일·의자·강의석·마켓·트랙) · 왼쪽 벽 · 오른쪽 벽 · 입구 쪽.
       같은 역할의 원탁은 한 벌만(식사 원탁이 있으면 원탁 세트는 그 자리로 합침). 사람·재미 요소는 물건을 피해 섬. */
    var LAY = { sig: '', hide: {}, obs: [] }, WALLX = HW - 0.5;
    function fpOf(o) {
      if (o.userData.fp) return o.userData.fp;
      var p = o.parent, px = o.position.x, pz = o.position.z, ry = o.rotation.y, sc = o.scale.clone();
      if (p) p.remove(o);
      o.position.x = 0; o.position.z = 0; o.rotation.y = 0; o.scale.set(1, 1, 1); o.updateMatrixWorld(true);
      var b = new T.Box3();
      o.traverse(function (c) { if (c.isMesh && c.geometry && c.geometry.type !== 'TubeGeometry' && !(c.material && c.material.blending === T.AdditiveBlending)) { c.geometry.computeBoundingBox && !c.geometry.boundingBox && c.geometry.computeBoundingBox(); var bb = c.geometry.boundingBox.clone().applyMatrix4(c.matrixWorld); b.union(bb); } });
      o.position.x = px; o.position.z = pz; o.rotation.y = ry; o.scale.copy(sc);
      if (p) p.add(o);
      var fp = b.isEmpty() ? { w: 1, d: 1, cx: 0, cz: 0 } : { w: Math.min(30, b.max.x - b.min.x), d: Math.min(30, b.max.z - b.min.z), cx: (b.max.x + b.min.x) / 2, cz: (b.max.z + b.min.z) / 2 };
      o.userData.fp = fp; return fp;
    }
    function put(o, X, Z, th, solid) {
      var f = fpOf(o), c = Math.cos(th), s = Math.sin(th); o.rotation.y = th;
      o.position.x = X - (f.cx * c + f.cz * s); o.position.z = Z - (-f.cx * s + f.cz * c);
      var sw = Math.abs(s) > 0.5; if (solid !== false) LAY.obs.push({ x: X, z: Z, hw: (sw ? f.d : f.w) / 2, hd: (sw ? f.w : f.d) / 2 });
    }
    function setHallDepth(fz) { front.position.z = fz; var len = fz - HB; left.scale.z = right.scale.z = len / (HF - HB); left.position.z = right.position.z = (fz + HB) / 2; var roof = hall.children[4]; roof.scale.z = len / (HF - HB); roof.position.z = (fz + HB) / 2; LAY.hf = fz; }
    function layOn(s, k) { return k === 'truss' ? !!s.truss && s.truss !== 'none' : (k === 'small' || k === 'large' ? s.sound === k : !!s[k]); }
    function relayout(s) {
      var act = Object.keys(items).filter(function (k) { return layOn(s, k); }).sort().join(','), sig = act + '|' + foodSig + '|' + foodG.children.length;
      if (sig === LAY.sig) return; LAY.sig = sig;
      var FZ = HF; for (var tr = 0; tr < 8; tr++) { var over = layPass(s, FZ); if (over <= 0.01) break; FZ += over + 0.4; }
      setHallDepth(FZ); LAY.fz = FZ; peopleAvoid();
    }
    function layPass(s, FZ) {
      LAY.obs = []; LAY.hide = {}; var BACKZ = FZ - 0.5, overflow = 0;
      var A = function (k) { return !!items[k] && layOn(s, k); }, kids = function (k) { return items[k] ? items[k].g.children.slice() : []; };
      var L = [], R = [], B = [], F = [], tabs = [], cock = [], bi = 0;
      /* 음식 */
      foodG.children.slice().forEach(function (o) { var t = o.userData.ft;
        if (t === 'rtable') tabs.push(o); else if (t === 'cocktail') cock.push(o);
        else if (t === 'winebar') B.push({ o: o, r: 1 });
        else if (t === 'buffet' || t === 'finger') (bi++ % 2 ? R : L).push({ o: o, r: 1 });
        else if (t === 'sofa') (bi++ % 2 ? R : L).push({ o: o, r: 1 });
        else L.push({ o: o, r: 1 }); });
      /* 원탁은 한 벌만 */
      var ts = ['tset200', 'tset100', 'tset50', 'tset30'].filter(A);
      if (tabs.length) ts.forEach(function (k) { LAY.hide[k] = 1; });
      else if (ts.length) { ts.slice(1).forEach(function (k) { LAY.hide[k] = 1; }); tabs = kids(ts[0]); }
      if (A('round')) { if (tabs.length) LAY.hide.round = 1; else tabs = kids('round'); }
      /* 무대 앞 줄 */
      ['ribbon', 'shovel', 'dol', 'award'].forEach(function (k) { if (A(k)) kids(k).forEach(function (o) { F.push(o); }); });
      /* 벽 · 입구 */
      if (A('pwall')) kids('pwall').forEach(function (o) { L.push({ o: o, r: 1 }); });
      if (A('booth')) kids('booth').forEach(function (o) { R.push({ o: o, r: 1 }); });
      if (A('fdessert')) kids('fdessert').forEach(function (o) { R.push({ o: o, r: 1 }); });
      if (A('showcase')) kids('showcase').forEach(function (o) { L.push({ o: o, r: 1 }); });
      if (A('fbox')) kids('fbox').forEach(function (o) { L.push({ o: o, r: 1 }); });
      [['tech', R], ['interp', R], ['intercom', R], ['bar', R], ['tables', L], ['lounge', L], ['tent', L], ['gen', R], ['para', R], ['car', L], ['wc', R]].forEach(function (a) { if (A(a[0])) a[1].push({ o: items[a[0]].g, r: 0 }); });
      if (A('arch')) kids('arch').forEach(function (o) { B.push({ o: o, r: 1 }); });
      if (A('recep')) kids('recep').forEach(function (o) { B.push({ o: o, r: 1 }); });
      [['fdrink', 0], ['standt', 0], ['banner', 0], ['fstaff', 0]].forEach(function (a) { if (A(a[0])) B.push({ o: items[a[0]].g, r: 0 }); });
      if (A('plants')) kids('plants').slice(2).forEach(function (o) { B.push({ o: o, r: 1 }); });
      if (A('wreath')) kids('wreath').forEach(function (o) { B.push({ o: o, r: 1 }); });
      /* 입구 쪽: 가운데부터 좌우로 번갈아, 넘치면 한 줄 앞으로 */
      var rowZ = BACKZ, rowD = 0, xr = 0, xl = 0, first = true, backFront = BACKZ;
      function backPut(u) {
        var f = fpOf(u.o), th = u.r ? Math.PI : 0, w = f.w, d = f.d;
        if (first) { put(u.o, 0, rowZ - d / 2, th); xr = w / 2 + 0.6; xl = -w / 2 - 0.6; first = false; }
        else {
          var goR = xr <= -xl; if (goR && xr + w > WALLX) goR = false; if (!goR && xl - w < -WALLX) { if (xr + w <= WALLX) goR = true; else { rowZ -= rowD + 0.8; rowD = 0; first = true; return backPut(u); } }
          if (goR) { put(u.o, xr + w / 2, rowZ - d / 2, th); xr += w + 0.6; } else { put(u.o, xl - w / 2, rowZ - d / 2, th); xl -= w + 0.6; }
        }
        rowD = Math.max(rowD, d); backFront = Math.min(backFront, rowZ - rowD);
      }
      B.forEach(backPut);
      /* 왼쪽 · 오른쪽 벽: 무대 옆에서 입구 쪽으로 */
      var depth = { '-1': 0, '1': 0 }, spill = [];
      [[L, -1], [R, 1]].forEach(function (a) {
        var z = 1.0, sd = a[1], th = sd < 0 ? Math.PI / 2 : -Math.PI / 2;
        a[0].forEach(function (u) { var f = fpOf(u.o), len = u.r ? f.w : f.d, dep = u.r ? f.d : f.w;
          if (z + len > backFront - 0.6) { spill.push(u); return; }
          put(u.o, sd * (WALLX - dep / 2), z + len / 2, u.r ? th : 0); z += len + 0.6; depth[sd] = Math.max(depth[sd], dep); });
      });
      if (spill.length) { rowZ = backFront - 0.8; rowD = 0; first = true; xr = xl = 0; spill.forEach(backPut); }
      /* 무대 앞 줄 */
      var zc = 2.6, xAud = WALLX - Math.max(depth['-1'], depth['1']) - (Math.max(depth['-1'], depth['1']) > 0 ? 1.0 : 0.5), zMax = backFront - 1.0;
      if (F.length) { var tw = 0; F.forEach(function (o) { tw += fpOf(o).w + 0.8; }); var x = -tw / 2 + 0.4, fd = 0; F.forEach(function (o) { var f = fpOf(o); put(o, x + f.w / 2, 0.6 + f.d / 2, 0); x += f.w + 0.8; fd = Math.max(fd, f.d); }); zc = Math.max(zc, 0.6 + fd + 1.2); }
      /* 객석 */
      var aisle = A('carpet') ? 2.0 : 0;
      function gridBlock(units) {
        var n = units.length; if (!n) return; var f0 = fpOf(units[0]), u0 = Math.max(f0.w, f0.d), gap = 0.7, sp = u0 + gap;
        var maxC = Math.max(1, Math.floor((2 * xAud - aisle + gap) / sp)), cols = Math.min(maxC, Math.max(2, Math.ceil(Math.sqrt(n * 1.7))), n);
        var rows = Math.ceil(n / cols); while (zc + rows * sp - gap > zMax && cols < maxC) { cols++; rows = Math.ceil(n / cols); }
        while (zc + rows * sp - gap > zMax && gap > 0.25) { gap -= 0.15; sp = u0 + gap; }
        units.forEach(function (o, i) { var r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols), x = (c - (inRow - 1) / 2) * sp; if (aisle) x += (c < inRow / 2 ? -1 : 1) * aisle / 2; put(o, x, zc + r * sp + u0 / 2, 0); });
        zc += rows * sp - gap + 1.2;
      }
      gridBlock(tabs); gridBlock(cock);
      ['chairs', 'rows', 'school', 'conf', 'market', 'track'].forEach(function (k) { if (!A(k)) return; var g = items[k].g, f = fpOf(g); put(g, 0, zc + f.d / 2, 0, k !== 'track'); zc += f.d + 1.2; });
      if (A('carpet')) kids('carpet').forEach(function (o) { var f = fpOf(o); put(o, 0, Math.max(1.4, zc - 1.2) - f.d / 2 + 0.2, 0, false); });
      if (zc - 1.2 > zMax) overflow = zc - 1.2 - zMax;
      return overflow;
    }
    function peopleAvoid() {
      ['shade', 'ftent'].forEach(function (k) { if (!items[k] || !layOn(cur || {}, k)) return; var g = items[k].g, sc = g.scale.clone(); g.scale.set(1, 1, 1); g.position.y = 0; g.updateMatrixWorld(true); g.children.forEach(function (c) { var b = new T.Box3().setFromObject(c); if (!b.isEmpty()) LAY.obs.push({ x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2, hw: (b.max.x - b.min.x) / 2, hd: (b.max.z - b.min.z) / 2 }); }); g.scale.copy(sc); });
      /* 사람 · 재미 요소는 물건을 피해서 */
      function avoid(x, z, m) { for (var it = 0; it < 6; it++) { var hit = null; for (var j = 0; j < LAY.obs.length; j++) { var o = LAY.obs[j], dx = x - o.x, dz = z - o.z, ox = o.hw + m - Math.abs(dx), oz = o.hd + m - Math.abs(dz); if (ox > 0 && oz > 0) { hit = [dx, dz, ox, oz]; break; } } if (!hit) break; if (hit[2] < hit[3]) x += (hit[0] < 0 ? -1 : 1) * (hit[2] + 0.02); else z += (hit[1] < 0 ? -1 : 1) * (hit[3] + 0.02); } return [x, z]; }
      ppl.forEach(function (p) { var a = avoid(p.x, p.z, 0.32); p.ax = a[0]; p.az = a[1]; });
      /* 12/16 호: 테이블(의자)이 있으면 사람들은 서 있지 않고 의자에 앉아요 */
      var seats = [], sq = new T.Quaternion(), sv = new T.Vector3(), se = new T.Euler(), sn = 0;
      ['tset30', 'tset50', 'tset100', 'tset200', 'round', 'food', 'school', 'rows'].forEach(function (k) { if (!items[k] || !layOn(cur || {}, k) || LAY.hide[k]) return; var g = items[k].g, sc = g.scale.clone(); g.scale.set(1, 1, 1); g.position.y = 0; g.updateMatrixWorld(true);
        (function walk(o) { if (o !== g && !o.visible) return; if (o.userData.seat) { o.getWorldPosition(sv); o.getWorldQuaternion(sq); se.setFromQuaternion(sq, 'YXZ'); seats.push({ x: sv.x, z: sv.z, ry: se.y, o: (k === 'rows' || k === 'school' ? 1000 : 0) + o.parent.children.indexOf(o) * 1.0 + (sn++) * 0.0001 }); return; } o.children.forEach(walk); })(g);
        g.scale.copy(sc); });
      seats.sort(function (a, b) { return a.o - b.o; }); LAY.seats = seats.length;
      ppl.forEach(function (p, i) { p.seat = seats[i] || null; });
      [dino, shoulder, dog, bal].forEach(function (o) { var a = avoid(o.userData.bx0, o.userData.bz0, 1.0); o.userData.bx = a[0]; o.userData.bz = a[1]; });
    }
    var buildApi = {
      add: function (type) { var f = BUILD[type]; if (!f) return null; var o = f(); o.userData.btype = type; var n = built.length; o.position.set(look.x + ((n % 5) - 2) * 1.6, 0, look.z + 3 + Math.floor(n / 5) % 4 * 1.4); o.traverse(function (c) { if (c.isMesh) c.castShadow = true; }); buildG.add(o); built.push(o); bSelect(o); return o; },
      rotate: function () { if (sel) sel.rotation.y += Math.PI / 4; },
      remove: function () { if (!sel) return; buildG.remove(sel); built.splice(built.indexOf(sel), 1); bSelect(null); },
      clear: function () { built.forEach(function (o) { buildG.remove(o); }); built = []; bSelect(null); },
      count: function () { return built.length; },
      list: function () { return built.map(function (o) { return o.userData.btype; }); },
      types: function () { return Object.keys(BUILD); },
      where: function () { return built.map(function (o) { var v = o.position.clone().project(cam), r = renderer.domElement.getBoundingClientRect(); return { x: o.position.x, z: o.position.z, sx: r.left + (v.x + 1) / 2 * r.width, sy: r.top + (1 - v.y) / 2 * r.height }; }); }
    };
    if (!opts.demo) view.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); tZm = clampZ(tZm * Math.exp(e.deltaY * 0.01)); lastMove = performance.now(); }, { passive: false });
    var VW = 1, VH = 1;
    function resize() { var w = view.clientWidth, h = view.clientHeight; if (!w || !h) return; VW = w; VH = h; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1 ? 78 : 60; cam.updateProjectionMatrix(); if (composer) { composer.setPixelRatio ? composer.setPixelRatio(renderer.getPixelRatio()) : 0; composer.setSize(w, h); } if (bloom) bloom.setSize(w * 0.5, h * 0.5); if (reflector && reflector.getRenderTarget) { var rt = reflector.getRenderTarget(); rt.setSize(Math.round(w * renderer.getPixelRatio() * 0.75), Math.round(h * renderer.getPixelRatio() * 0.75)); } }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(view); window.addEventListener('resize', resize); resize();
    function focusKey(k, soft) {
      var g = k === 'mapping' ? null : items[k] && items[k].g; if (k === 'mapping' && mapAim) { setFocus(mapAim); return; } if (!g) return;
      var sc0 = g.scale.clone(), v0 = g.visible; g.scale.set(1, 1, 1); g.visible = true; g.updateMatrixWorld(true); var b = new T.Box3().setFromObject(g); g.scale.copy(sc0); g.visible = v0; g.updateMatrixWorld(true); if (b.isEmpty()) return; var c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()), m = Math.min(14, Math.max(s.x, s.y, s.z));
      mk.m.position.x = c.x; mk.m.position.z = c.z; mk.t = 2.4;
      if (soft && plan) return;
      setFocus({ az: az, pol: 1.22, rad: Math.max(8, m * 1.3 + 5), x: c.x, y: Math.max(1.2, c.y), z: c.z });
    }
    function setFocus(f) { focusOn = true; tAz = az + Math.atan2(Math.sin(f.az - az), Math.cos(f.az - az)); tPol = f.pol; tRad = f.rad; tLook.set(f.x, f.y, f.z); lastMove = performance.now() + 3000; }

    var FEST_HIDE = { stage: 1, truss: 1, led: 1, small: 1 }, FEST_MOVE = { dj: -5.6, band: -5.4, vocal: -5.2, light: -3.6, rig: -4, laser: -2 }, RWED_HIDE = { stage: 1, truss: 1 };
    var beatFn = null, st = { dusk: 0, night: 0, haze: 0, stageY: 0, sound: 0, party: 0, out: 0, fest: 0 }, cur = S, prev = performance.now(), clock = 0, running = true;
    var easeBack = function (x) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
    function drawLed(t) {
      var g = ledCx, uni = cur.vis === 'unicorn';
      if (uni) drawUnicorn(g, 512, 256, t + 3); else drawBerlin(g, 512, 256, t * 1.0 + 3.5);
      g.globalAlpha = 1; g.fillStyle = uni ? 'rgba(20,10,40,.55)' : 'rgba(0,0,0,.82)'; g.fillRect(0, 98, 512, 60);
      g.fillStyle = uni ? '#ffffff' : '#C8F52B'; g.font = "44px Anton, Impact, 'Arial Narrow', sans-serif"; g.textBaseline = 'middle';
      var txt = '낙원동산  /  HEAVEN GROUND  /  ', w = g.measureText(txt).width || 480, off = (t * 70) % w; for (var x = -off; x < 512; x += w) g.fillText(txt, x, 129);
      if (!uni) { g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 97, 512, 1); g.fillRect(0, 158, 512, 1); }
      ledTex.needsUpdate = true;
    }
    /* quality guard: 느린 휴대폰이면 반사·번짐을 줄여요 */
    var fpsN = 0, fpsT = 0, lowQ = false, HQ = /[?&]hq=1/.test(location.search);
    var qStep = 0; function midQuality() { qStep = 1; renderer.setPixelRatio(Math.min(DPR, 1.25)); sun.shadow.mapSize.set(1024, 1024); resize(); }
    function lowQuality() { if (lowQ) return; lowQ = true; if (reflector) { reflector.visible = false; floorMat.transparent = false; floorMat.opacity = 1; floorMat.needsUpdate = true; } if (bloom) bloom.enabled = false; renderer.setPixelRatio(1); resize(); }
    var whiteDone = false;
    var mapDrawT = 0, lpV = new T.Vector3(), lzQ = new T.Quaternion(), lzE = new T.Euler();
    heads.forEach(function (h) { h.rx = 0.45; h.rz = 0; });
    function lposHead(m, i, hx) {
      var hallBack = curSpace === 'hall' ? 13 : 16;
      if (m === 'top') return [hx * 1.6, 7.2, 9.4, 0, 0];
      if (m === 'side') { var L = i < 3, k = i % 3; return [L ? -10 : 10, 5, 3.4 + k * 3.2, 0, L ? 0.9 : -0.9]; }
      if (m === 'back') return [hx * 1.8, 5.5, 5.4 + hallBack, 0.95, 0];
      return [hx, 6.1, 0, 0.45, 0];
    }
    var LZP = { front: [0, 0, 0, 0, 0], top: [0, 7.5, 6, 0.9, 0], side: [-12, 2.5, 6, 0, Math.PI / 2], back: [0, 3, 15, 0, Math.PI] };
    var MTDAY = new T.Color('#34452f'); var DUSK = new T.Color(0x15171c); var DAYBG = new T.Color('#cfd5da'), DAYTOP = new T.Color('#5d9fd6'), DAYHOR = new T.Color('#d8e9f3'), DAYGLOW = new T.Color('#fff1d6');
    function frame(now) {
      if (!running) return; requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - prev) / 1000); prev = now; clock += dt; buildTick(clock);
      if (!lowQ && !HQ && fpsT < 6) { fpsT += dt; fpsN++; if (fpsT > 2 && fpsN / fpsT < 28) { if (qStep === 0) { midQuality(); fpsT = 0; fpsN = 0; } else lowQuality(); } }
      var k = 1 - Math.pow(0.001, dt), on = cur;
      st.night += ((on.light ? 1 : 0) - st.night) * k * 0.9; st.haze += ((on.haze ? 1 : 0) - st.haze) * k * 0.7;
      st.stageY += ((on.stage ? 0.76 : 0) - st.stageY) * k * 1.4; st.sound += ((on.sound !== 'none' ? 1 : 0) - st.sound) * k;
      st.party += (((on.sound !== 'none' && (on.dj || on.band)) ? 1 : 0) - st.party) * k; st.fest += ((on.fest ? 1 : 0) - st.fest) * k * 0.8;
      Object.keys(items).forEach(function (key) {
        var it = items[key], want = key === 'small' || key === 'large' ? on.sound === key : (key === 'truss' ? !!on.truss && on.truss !== 'none' : !!on[key]); if (FEST_HIDE[key] && on.fest) want = false; if (LAY.hide[key]) want = false; if (RWED_HIDE[key] && on.rwed && !on.fest) want = false;
        it.t += ((want ? 1 : 0) - it.t) * Math.min(1, dt * (want ? 4.2 : 7));
        if (it.t < 0.004 && !want) { it.g.visible = false; return; }
        it.g.visible = true; var e = Math.max(0.001, want ? easeBack(Math.min(1, it.t * 1.02)) : it.t); var SZ = { s: [0.5, 0.55], m: [1, 1], l: [1.3, 1.18] }[on.stageSize || 'm'] || [1, 1]; if (key === 'stage') it.g.scale.set(e * SZ[0], e, e * SZ[1]); else it.g.scale.setScalar(e);
        var rwT = items.rwed.t * (1 - st.fest), lift = (key === 'laser') ? st.stageY * (1 - rwT) * (1 - st.fest) + rwT * 0.6 + st.fest * FD : (key === 'dj' || key === 'band' || key === 'vocal') ? st.stageY * (1 - rwT) + rwT * 0.6 + st.fest * (FD - st.stageY * (1 - rwT) - rwT * 0.6) : (key === 'led' ? st.stageY * 0.5 : (key === 'light' ? st.fest * 8.5 : (key === 'rig' ? st.fest * 6.5 : 0)));
        it.g.position.y = it.baseY + lift + (1 - Math.min(1, it.t)) * 3.5; if (FEST_MOVE[key]) it.g.position.z = it.baseZ + st.fest * FEST_MOVE[key];
      });
      pjBeam.visible = items.projector.t > 0.3; pjBeam.material.opacity = 0.14 * items.projector.t;
      trussBox.visible = on.truss === 'box'; lightStands.visible = !on.truss || on.truss === 'none';
      /* mood */
      var outdoor = curSpace !== 'hall'; st.out += ((outdoor ? 1 : 0) - st.out) * k;
      scene.background.copy(BASE).lerp(NIGHT, st.night); scene.fog.color.copy(scene.background); scene.fog.density = (outdoor ? 0.006 : 0.016) * (1 - st.night * 0.4) + st.haze * 0.007;
      hemi.intensity = 0.62 - st.night * 0.48; sun.intensity = (outdoor ? 0.5 : 0.32) * (1 - st.night * 0.85); fill.intensity = 0.55 - st.night * 0.4;
      st.day = (st.day || 0) + ((on.day ? 1 : 0) - (st.day || 0)) * k * 0.8; var dd = opts.white ? 0 : st.day;
      if (dd > 0.001) { scene.background.lerp(DAYBG, dd); scene.fog.color.copy(scene.background); scene.fog.density *= (1 - dd * 0.6); hemi.intensity += (1.05 - hemi.intensity) * dd; sun.intensity += ((outdoor ? 1.3 : 0.85) - sun.intensity) * dd; fill.intensity += (0.5 - fill.intensity) * dd; }
      if (sky.visible && SKY[curSpace]) { var skc = SKY[curSpace], skx = SKYX[curSpace] || { mw: 0, moon: 0, st: 1 }; skyU.top.value.set(skc[0]).lerp(DAYTOP, dd); skyU.hor.value.set(skc[1]).lerp(DAYHOR, dd); skyU.glow.value.set(skc[2]).lerp(DAYGLOW, dd); stars.material.opacity = 0.75 * skx.st * (1 - dd); skyU.moonOn.value = skx.moon * (1 - dd); skyU.mw.value = skx.mw * (1 - dd); }
      moonPath.visible = dd < 0.5;
      skyU.dayK.value = sky.visible ? dd : 0;
      var BGc = BG[curSpace], bgOn = BGc && BGc.m && BGc.m.day && BGc.m.night && !opts.white;
      if (bgOn) { BGc.k = Math.min(1, (BGc.k || 0) + dt * 1.5); BGc.m.day.material.opacity = dd * BGc.k; BGc.m.day.visible = dd > 0.01; BGc.m.night.material.opacity = (1 - dd) * BGc.k; BGc.m.night.visible = dd < 0.99;
        bgC1.set(BGc.n[0]).lerp(bgC2.set(BGc.d[0]), dd); skyU.top.value.lerp(bgC1, BGc.k); skyU.hor.value.lerp(bgC1, BGc.k); skyU.glow.value.multiplyScalar(1 - BGc.k); skyU.mw.value *= (1 - BGc.k); skyU.moonOn.value *= (1 - BGc.k); skyU.dayK.value *= (1 - BGc.k); stars.material.opacity *= (1 - BGc.k * 0.6);
        bgC1.set(BGc.n[1]).lerp(bgC2.set(BGc.d[1]), dd); scene.fog.color.lerp(bgC1, BGc.k * (0.12 + 0.88 * dd)); }
      var PN = PANO[curSpace]; if (PN && PN.userData.day) { if (bgOn && BGc.k >= 1) { PN.visible = false; PN.userData.day.visible = false; } else { PN.material.opacity = 1 - dd; PN.visible = dd < 0.99; PN.userData.day.material.opacity = dd; PN.userData.day.visible = dd > 0.01; } }
      var DF = DAYFLOOR[curSpace]; if (DF && !opts.white) { floorMat.color.copy(floorC).lerp(DF, dd); outerMat.color.copy(floorMat.color); }
      if (outdoor && dd > 0.001 && !bgOn) { scene.fog.color.lerp(DAYHOR, dd * 0.8); scene.fog.density += 0.0016 * dd; } else if (outdoor && bgOn) scene.fog.density += 0.0016 * dd;
      mountain.material.color.set('#0a0c0b').lerp(MTDAY, dd);
      if (opts.white) { var WB = opts.white === 'garden' ? 0xe8efe9 : 0xf3f3f0; st.dusk += ((on.dusk ? 1 : 0) - st.dusk) * k * 0.8; var dk = st.dusk; scene.background.set(WB); if (dk > 0.001) scene.background.lerp(DUSK, dk); scene.fog.color.copy(scene.background); scene.fog.density = 0.012; hemi.intensity = 1.15 - dk * 0.85; sun.intensity = 0.9 * (1 - dk * 0.85); fill.intensity = 0.6 - dk * 0.42; sky.visible = false; stars.visible = false; outer.visible = false; if (!whiteDone) { whiteDone = true; Object.keys(sets).forEach(function (kk) { sets[kk].traverse(function (o) { if (o.renderOrder === -1) o.visible = false; }); }); floorMat.color.set(opts.white === 'garden' ? 0xe4f0d2 : 0xdedcd6); if (reflector) reflector.visible = false; floorMat.transparent = false; floorMat.opacity = 1; floorMat.needsUpdate = true; } }
      workLamps.forEach(function (l) { l.material.color.setScalar(1 - st.night * 0.85); });
      var lt = items.light.t, bt = beatFn ? Math.pow(1 - beatFn(), 2) : 0;
      heads.forEach(function (hd, i) {
        var LP = lposHead(on.lpos || 'front', i, hd.hx); lpV.set(LP[0], LP[1], LP[2]); hd.pivot.position.lerp(lpV, Math.min(1, dt * 3)); hd.rx += (LP[3] - hd.rx) * Math.min(1, dt * 3); hd.rz += (LP[4] - hd.rz) * Math.min(1, dt * 3); hd.pivot.rotation.z = hd.rz + Math.sin(clock * 0.9 + hd.ph) * 0.4; hd.pivot.rotation.x = hd.rx + Math.cos(clock * 0.7 + hd.ph * 1.3) * 0.3;
        hd.beam.opacity = lt * (0.05 + st.haze * 0.28 + st.night * 0.08) * (0.8 + 0.2 * Math.sin(clock * 3 + i) + bt * 0.4); hd.spot.intensity = lt * (1.4 + st.night * 2.6); var hu = (i / 6 + clock * 0.06) % 1; hd.beam.color.setHSL(hu, 1, 0.6); hd.spot.color.setHSL(hu, 1, 0.6); hd.lens.material.color.setHSL(hu, 1, 0.75);
      });
      hazeMats.forEach(function (m, i) { m.material.opacity = st.haze * items.haze.t * (0.024 + 0.014 * Math.sin(clock * 0.5 + m.userData.ph)) * (0.3 + 0.7 * st.night) * (plan ? 0 : 1); m.position.x += Math.sin(clock * 0.2 + m.userData.ph) * dt * 0.3; m.quaternion.copy(cam.quaternion); });
      strobe.intensity = (on.haze && st.night > 0.5 && (clock % 2.4) < 0.5 && Math.floor(clock * 14) % 2 === 0) ? 3 : 0;
      platter1.rotation.y += dt * 3.4; platter2.rotation.y -= dt * 3.4; djP.position.y = Math.abs(Math.sin(clock * 4.2)) * 0.05 * st.sound;
      ledSpill.material.opacity = 0.16 * items.led.t * (0.4 + st.night * 0.6);
      if (items.led.t > 0.01 || items.car.t > 0.01 || items.fest.t > 0.01) drawLed(clock);
      if (items.projector.t > 0.01) drawPj(clock);
      if (items.rig.t > 0.01) {
        rigHeads.forEach(function (h, i) { h.p.rotation.z = Math.sin(clock * 1.1 + h.ph) * 0.7; h.p.rotation.x = 0.35 + Math.cos(clock * 0.8 + h.ph * 1.7) * 0.45; h.m.opacity = items.rig.t * (0.04 + st.haze * 0.14 + st.night * 0.04) * (0.7 + 0.3 * Math.sin(clock * 4 + i) + bt * 0.5); h.m.color.setHSL((i / 24 + clock * 0.05) % 1, 1, 0.6); });
        var bon = (Math.floor(clock * 2) % 8 === 0) || bt > 0.85; blinders.forEach(function (b, i) { b.material.color.setRGB(1, 0.77, 0.54).multiplyScalar(bon ? 1.6 : 0.12); });
        lasers.forEach(function (L) { var a = L.g.attributes.position.array, sw = Math.sin(clock * 0.9 + L.ph) * 0.6; for (var q = 0; q < 9; q++) { var ang = -0.7 + q * 0.175 + sw; a[q * 6] = L.x; a[q * 6 + 1] = 0.3; a[q * 6 + 2] = -3.5; a[q * 6 + 3] = L.x + Math.sin(ang) * 30; a[q * 6 + 4] = 0.3 - 9 - Math.cos(clock * 0.5 + q) * 3; a[q * 6 + 5] = -3.5 + Math.cos(ang) * 30; } L.g.attributes.position.needsUpdate = true; L.m.opacity = items.rig.t * st.night * (0.07 + 0.03 * Math.sin(clock * 0.8 + L.ph)); L.m.color.setHSL((L.ph * 0.13 + clock * 0.08) % 1, 1, 0.55); });
      }
      if (items.fest.t > 0.01) { flames.forEach(function (f, i) { var fire = (Math.floor(clock * 1.25 + i * 0.5) % 6 === 0) || bt > 0.92; f.material.opacity = fire ? 0.9 : 0; f.scale.y = fire ? 1 + Math.random() * 0.4 : 0.01; }); }
      if (items.laser.t > 0.01) { var LZ = LZP[on.lpos] || LZP.front; lpV.set(LZ[0], LZ[1], curSpace === 'hall' && on.lpos === 'back' ? 13 : LZ[2]); laserIn.position.lerp(lpV, Math.min(1, dt * 3)); lzQ.setFromEuler(lzE.set(LZ[3], LZ[4], 0)); laserIn.quaternion.slerp(lzQ, Math.min(1, dt * 3)); }
      if (items.laser.t > 0.01) updLaser(clock, items.laser.t * (0.1 + 0.14 * st.night));
      if (items.mega.t > 0.01) updMega(clock, dt, items.mega.t);
      if (items.rwed.t > 0.01) updWed(clock, items.rwed.t); else dropK = 0;
      renderer.toneMappingExposure = 1.15 * (items.rwed.t > 0.5 && !plan ? (dropK > 0 ? 0.16 : (dropK < 0 ? 1 - dropK * 0.45 : 1)) : 1);
      /* mapping */
      var mt = on.mapping && on.mapping !== 'none' ? on.mapping : null, anyMap = false;
      Object.keys(maps).forEach(function (key) {
        var M = maps[key], want = mt === key || (on.mapAll && key === 'floor'); M.t += ((want ? 1 : 0) - M.t) * Math.min(1, dt * (want ? 2.2 : 4));
        var vis = M.t > 0.004; M.g.visible = vis; if (M.scenery) { M.scenery.visible = vis && !(key === 'wall' && curSpace === 'hall'); if (M.scenery.visible) M.scenery.scale.set(1, Math.max(0.001, Math.min(1, M.t * 1.4)), 1); }
        if (!vis) return; anyMap = true;
        var e2 = Math.max(0, Math.min(1, (M.t - 0.3) / 0.7));
        M.surfaces.forEach(function (s) { var hallWall = (s === wl || s === wr || s === wb), outW = s === wo; s.visible = key !== 'wall' || (curSpace === 'hall' ? hallWall : outW); s.material.opacity = e2 * (s.userData.max || 1) * (0.75 + 0.25 * st.night + bt * 0.25) * (1 - (st.day || 0) * 0.72); });
        M.rigs.forEach(function (r) { r.body.visible = !(key === 'wall' && curSpace !== 'hall'); r.beam.visible = false; r.beam.material.opacity = e2 * r.beam.userData.max * (0.6 + st.haze * 0.8); });
      });
      mountain.visible = curSpace === 'plaza' || (maps.mountain.t > 0.004);
      if (anyMap) { mapDrawT += dt; if (mapDrawT > 1 / 30) { mapDrawT = 0; drawMap(clock); } }
      /* sea waves */
      if (sets.beach.visible) { var sp = seaPos.array; for (var w = 0; w < sp.length; w += 3) sp[w + 2] = seaBase[w + 2] + Math.sin(seaBase[w] * 0.08 + clock * 1.2) * 0.25 + Math.cos(seaBase[w + 1] * 0.11 + clock * 0.8) * 0.2; seaPos.needsUpdate = true; }
      var big = on.sound === 'large';
      rings.forEach(function (r) { var p = (clock * 0.55 + r.off) % 1, sc2 = 0.5 + p * (big ? 3.2 : 2.1); r.m.scale.setScalar(sc2); r.m.position.x = r.s * (big ? 6.2 : 4.6); r.m.position.y = big ? 3 : 1.9; r.m.position.z = -0.6 + p * 2.2; r.mat.opacity = st.sound * (1 - p) * 0.07 * (1 - st.night * 0.5); });
      /* 재미 요소 */
      var funW = on.people >= 30 && !on.fest && curSpace !== 'field' ? 1 : 0; fun.userData.t = (fun.userData.t || 0) + (funW - (fun.userData.t || 0)) * Math.min(1, dt * 4); fun.visible = fun.userData.t > 0.01;
      if (fun.visible) { var fb = beatFn ? Math.pow(1 - beatFn(), 2) : Math.abs(Math.sin(clock * 3.6)) * 0.6, ft = fun.userData.t; fun.scale.setScalar(Math.max(0.001, ft)); var wo = items.rwed.t; [dino, shoulder, dog, bal].forEach(function (o) { o.position.x = o.userData.bx + (o.userData.bx < 0 ? -2.6 : 2.6) * wo; o.position.z = o.userData.bz + 3.5 * wo; }); dino.position.y = fb * 0.22 * (0.3 + st.party); dino.rotation.z = Math.sin(clock * 2.4) * 0.12; kidP.rotation.y = Math.PI + Math.sin(clock * 1.7) * 0.6; kidP.position.y = 1.6 + fb * 0.08; dog.userData.tail.rotation.z = Math.sin(clock * 14) * 0.6; dog.position.y = Math.abs(Math.sin(clock * 5)) * 0.06; bal.children.forEach(function (c, ci) { if (ci > 0 && c.geometry.type === 'SphereGeometry') c.position.x += Math.sin(clock * 1.3 + ci) * 0.0015; }); }
      /* crowd */
      var target = Math.max(6, Math.min(MAXC, on.people <= 1000 ? Math.round(on.people / 5.6) : on.people <= 10000 ? Math.round(180 + (on.people - 1000) / 12) : Math.round(930 + (on.people - 10000) / 24)));
      if (LAY.seats) target = LAY.seats >= on.people * 0.5 ? Math.min(MAXC, LAY.seats, Math.round(on.people)) : Math.min(MAXC, Math.max(target, LAY.seats)); /* 자리가 넉넉하면 모두 앉고, 큰 행사에 테이블 몇 개면 앉은 사람 + 서 있는 사람 */
      var wedOn = items.rwed.t > 0.2; var crowdK = 1 + 1.25 * (items.mega ? items.mega.t : 0) * (curSpace === 'field' ? 1 : 0);
      for (var i2 = 0; i2 < MAXC; i2++) {
        var p2 = ppl[i2], want2 = i2 < target ? 1 : 0; p2.t += (want2 - p2.t) * Math.min(1, dt * 5);
        var s2 = p2.t * p2.s, bob = (beatFn ? Math.pow(1 - beatFn(), 2) * (0.6 + 0.4 * Math.sin(p2.ph + i2)) * 0.18 : Math.abs(Math.sin(clock * 4.2 * p2.sp + p2.ph)) * 0.12) * st.party;
        var px = (p2.ax !== undefined ? p2.ax : p2.x) * crowdK, pz = (p2.az !== undefined ? p2.az : p2.z) * crowdK + (crowdK - 1) * 6; if (wedOn) { var ddx = px, ddz = pz - RC, dd = Math.sqrt(ddx * ddx + ddz * ddz); if (dd < 3.8) { var kf = 3.8 / Math.max(0.3, dd); px = ddx * kf; pz = RC + ddz * kf; } if (pz > RC + 2.4 && Math.abs(px) < 1.7) px = (px < 0 ? -1 : 1) * (1.7 + Math.abs(px) * 0.6); } var dn = p2.dn, dph = clock * 2.1 * p2.sp + p2.ph, lean = 0, tw = 0; if (dn === 1) lean = Math.sin(dph) * 0.12 * st.party; else if (dn === 2) tw = Math.sin(dph * 0.7) * 0.5 * st.party; else if (dn === 3) bob *= 1.9; else if (dn === 4) bob *= 0.35; var st2 = p2.seat; if (st2) { px = st2.x; pz = st2.z; dummy.position.set(px, 0.5 - 0.9 * p2.s + bob * 0.12, pz); dummy.scale.setScalar(Math.max(0.0001, s2)); dummy.rotation.set(0, st2.ry + tw * 0.25, 0); } else { dummy.position.set(px, bob, pz); dummy.scale.setScalar(Math.max(0.0001, s2)); dummy.rotation.set(0, p2.ry + tw, lean); } dummy.updateMatrix(); var cs = crowdSty[i2 % 4], sl = (i2 / 4) | 0; for (var cp = 0; cp < 5; cp++) cs[cp].setMatrixAt(sl, dummy.matrix); if (i2 % 7 === 0 && (i2 / 7) < PH) { var pi3 = (i2 / 7) * 3, upn = want2 && p2.t > 0.6 && ((i2 * 13 + Math.floor(clock * 0.25)) % 5 === 0); phP[pi3] = px + 0.2; phP[pi3 + 1] = upn && !st2 ? 2.02 + bob : -99; phP[pi3 + 2] = pz + 0.05; }
      }
      crowdParts.forEach(function (im) { im.instanceMatrix.needsUpdate = true; });
      phGeo.attributes.position.needsUpdate = true; phones.material.opacity = st.night * st.party * (0.55 + 0.45 * Math.sin(clock * 9));
      if ((on.vis || 'berlin') !== crowdVis) paintCrowd(on.vis || 'berlin');
      if (confT > 0) { confT -= dt; for (var c2 = 0; c2 < CN; c2++) { var v = cVel[c2]; v[1] -= 6 * dt; cPos[c2 * 3] += v[0] * dt; cPos[c2 * 3 + 1] += v[1] * dt; cPos[c2 * 3 + 2] += v[2] * dt; } cGeo.attributes.position.needsUpdate = true; if (confT <= 0) for (var c3 = 0; c3 < CN; c3++) cPos[c3 * 3 + 1] = -50; }
      /* camera */
      if (!plan && !dragging && !reduce && now - lastMove > 2500) tAz += dt * (focusOn ? 0.025 : (opts.demo ? 0.08 : 0.04));
      var kk = Math.min(1, dt * (focusOn ? 2.2 : 6));
      az += (tAz - az) * kk; pol += (tPol - pol) * kk; rad += (tRad - rad) * Math.min(1, dt * 2.2); zm += (tZm - zm) * Math.min(1, dt * 6); look.lerp(tLook, Math.min(1, dt * 2.2));
      var rz = Math.min(rad * zm, 150); var cx2 = look.x + Math.sin(az) * Math.sin(pol) * rz, cy2 = look.y + Math.cos(pol) * rz, cz2 = look.z + Math.cos(az) * Math.sin(pol) * rz;
      if (curSpace === 'hall' && !plan) { cx2 = Math.max(-HW + 0.8, Math.min(HW - 0.8, cx2)); cz2 = Math.max(HB + 0.8, Math.min((LAY.hf || HF) - 0.8, cz2)); cy2 = Math.min(HH - 1.2, cy2); }
      cam.position.set(cx2, Math.max(0.6, cy2), cz2); cam.lookAt(look);
      hall.children[4].visible = !plan; /* 위에서 볼 때는 지붕을 걷어요 */
      if (mk.t > 0) { mk.t -= dt; var mp = 1 - (mk.t % 1.2) / 1.2; mk.m.scale.setScalar(0.6 + mp * 1.8); mk.m.material.opacity = (1 - mp) * Math.min(1, mk.t) * 0.9; } else mk.m.material.opacity = 0;
      if (bloom) { bloom.strength = (0.38 + st.night * 0.42 + (anyMap ? 0.1 : 0)) * (1 - (st.day || 0) * 0.6); bloom.threshold = 0.74 - st.night * 0.1 + (st.day || 0) * 0.15; bloom.radius = 0.5; }
      if (composer) composer.render(); else renderer.render(scene, cam);
    }
    requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', function () { var vis = !document.hidden; if (vis && !running) { running = true; prev = performance.now(); requestAnimationFrame(frame); } else if (!vis) running = false; });
    function setSpace(sp) {
      curSpace = sp; loadBg(sp); Object.keys(sets).forEach(function (kk) { sets[kk].visible = kk === sp; });
      var F = FLOORS[sp] || FLOORS.hall; floorMat.map = F.map; floorMat.color.set(F.c); floorC.set(F.c); floorMat.needsUpdate = true; outer.visible = !!OUTER[sp]; if (OUTER[sp]) { if (!outerMaps[sp]) { var om = F.map.clone(); om.repeat.set(F.map.repeat.x * 2.3, F.map.repeat.y * 2.3); om.needsUpdate = true; outerMaps[sp] = om; } outerMat.map = outerMaps[sp]; outerMat.color.set(F.c); outerMat.needsUpdate = true; } if (reflector && !lowQ) { reflector.visible = F.refl; floorMat.transparent = F.refl; floorMat.opacity = F.refl ? 0.8 : 1; }
      var sk = SKY[sp], sx = SKYX[sp]; sky.visible = !!sk; stars.visible = !!sk; if (sk) { skyU.top.value.set(sk[0]); skyU.hor.value.set(sk[1]); skyU.glow.value.set(sk[2]); skyU.mw.value = sx.mw; skyU.moonOn.value = sx.moon; stars.material.opacity = 0.75 * sx.st; scene.background = null; } else scene.background = BASE.clone();
      if (!scene.background) scene.background = new T.Color(0, 0, 0);
    }
    var MAPAIM = { wall: { az: 0.9, pol: 1.5, rad: 16, x: 0, y: 4.5, z: 0 }, floor: { az: 0.3, pol: 1.05, rad: 17, x: 0, y: 0.5, z: 2.5 }, mountain: { az: 0.15, pol: 1.52, rad: 34, x: 0, y: 9, z: -32 }, sea: { az: 0.2, pol: 1.5, rad: 22, x: 0, y: 3.5, z: -10 }, facade: { az: 0.2, pol: 1.5, rad: 24, x: 0, y: 6.5, z: -8 } };
    return {
      apply: function (s, changed) {
        cur = s;
        foodBuild(s);
        relayout(s);
        if (changed === 'space' || changed === undefined || s.space !== curSpace) setSpace(s.space);
        if (changed && items[changed] && s[changed]) lastMove = performance.now() - 1500;
        mapAim = s.mapping && MAPAIM[s.mapping] ? MAPAIM[s.mapping] : null;
        if (changed === 'mapping' && mapAim && !plan) setFocus(mapAim);
      },
      zoom: function (k) { tZm = clampZ(k ? tZm * k : ZM0); lastMove = performance.now(); },
      focus: function (f) {
        if (plan) return;
        if (!f) { focusOn = false; tRad = HOME.rad; tPol = HOME.pol; tLook.set(HOME.x, HOME.y, HOME.z); return; }
        setFocus(f);
        if (f.mx !== undefined) { mk.m.position.x = f.mx; mk.m.position.z = f.mz; mk.t = 6; }
      },
      focusItem: function (k) { focusKey(k, false); },
      build: buildApi,
      plan: function (on) {
        plan = !!on;
        if (plan) { focusOn = true; tAz = Math.round(az / (2 * Math.PI)) * 2 * Math.PI; tPol = 0.06; tRad = 26; tLook.set(0, 0, -1.5); }
        else { focusOn = false; tPol = HOME.pol; tRad = HOME.rad; tLook.set(HOME.x, HOME.y, HOME.z); }
      },
      labels: function () {
        var out = [], r = renderer.domElement.getBoundingClientRect();
        Object.keys(items).forEach(function (k) {
          var it = items[k]; if (!it.g.visible || it.t < 0.6) return;
          var b = new T.Box3().setFromObject(it.g); if (b.isEmpty()) return; var c = b.getCenter(new T.Vector3()); c.y = b.max.y;
          var v = c.project(cam); if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) return; out.push({ key: k, x: (v.x + 1) / 2 * r.width, y: (1 - v.y) / 2 * r.height });
        });
        return out;
      },
      spots: function () { return this.labels(); },
      quality: function () { return { low: lowQ, bloom: !!(bloom && bloom.enabled), reflect: !!(reflector && reflector.visible) }; },
      bbs: function () { var o = {}; ['fest', 'tech', 'shade', 'ftent', 'mega'].forEach(function (k) { var g = items[k].g; g.updateMatrixWorld(true); o[k] = g.children.map(function (c) { var b = new T.Box3().setFromObject(c); return [b.min.x, b.max.x, b.min.z, b.max.z].map(function (v) { return Math.round(v); }).join(','); }).slice(0, 80); }); return o; },
      layDump: function () { return { obs: LAY.obs.map(function (o) { return [o.x.toFixed(1), o.z.toFixed(1), o.hw.toFixed(1), o.hd.toFixed(1)].join('/'); }), hide: Object.keys(LAY.hide) }; },
      overlaps: function () { /* 점검용: 보이는 물건끼리 바닥 면적이 겹치는지 */
        var STG = { podium: 1, stage: 1, truss: 1, light: 1, led: 1, dj: 1, large: 1, small: 1, linearr: 1, mover: 1, monitor: 1, haze: 1, rig: 1, laser: 1, band: 1, vocal: 1, fest: 1, mega: 1, rwed: 1, projector: 1, carpet: 1, track: 1, mapping: 1 };
        var U = [];
        Object.keys(items).forEach(function (k) { var it = items[k]; if (!it.g.visible || it.t < 0.9) return; var parts = it.g.children.length > 1 && !it.g.userData.whole ? it.g.children : [it.g];
          parts.forEach(function (o, i) { var b = new T.Box3(); o.updateMatrixWorld(true); o.traverse(function (c) { if (c.isMesh && c.geometry && c.geometry.type !== 'TubeGeometry' && !(c.material && c.material.blending === T.AdditiveBlending) && c.visible) { if (!c.geometry.boundingBox) c.geometry.computeBoundingBox(); b.union(c.geometry.boundingBox.clone().applyMatrix4(c.matrixWorld)); } }); if (!b.isEmpty() && b.max.y - b.min.y > 0.05 && b.min.y < 1.5) U.push({ k: k, i: i, b: b }); }); });
        var out = [];
        for (var a = 0; a < U.length; a++) for (var c = a + 1; c < U.length; c++) { var A = U[a], B = U[c]; if (A.k === B.k) continue; if (STG[A.k] && STG[B.k]) continue; var ox = Math.min(A.b.max.x, B.b.max.x) - Math.max(A.b.min.x, B.b.min.x), oz = Math.min(A.b.max.z, B.b.max.z) - Math.max(A.b.min.z, B.b.min.z); if (ox > 0.15 && oz > 0.15) out.push(A.k + '#' + A.i + ' x ' + B.k + '#' + B.i + ' ' + ox.toFixed(1) + 'x' + oz.toFixed(1)); }
        var pc = 0; ppl.forEach(function (p, i) { if (p.t < 0.5) return; var x = p.ax !== undefined ? p.ax : p.x, z = p.az !== undefined ? p.az : p.z; for (var j = 0; j < U.length; j++) { var b = U[j].b; if (STG[U[j].k]) continue; if (x > b.min.x + 0.1 && x < b.max.x - 0.1 && z > b.min.z + 0.1 && z < b.max.z - 0.1) { pc++; break; } } });
        return { pairs: out, peopleInside: pc, units: U.length };
      },
      setBeat: function (f) { beatFn = f; },
      pause: function (p) { if (p) { running = false; } else if (!running) { running = true; prev = performance.now(); requestAnimationFrame(frame); } },
      celebrate: function () { confT = 3.2; for (var c4 = 0; c4 < CN; c4++) { cPos[c4 * 3] = (Math.random() - 0.5) * 6; cPos[c4 * 3 + 1] = 5 + Math.random() * 2; cPos[c4 * 3 + 2] = -3 + (Math.random() - 0.5) * 3; cVel[c4] = [(Math.random() - 0.5) * 9, 3 + Math.random() * 7, (Math.random() - 0.5) * 7 + 2]; } }
    };
  }
  window.makeRoomScene = makeScene;
})();
