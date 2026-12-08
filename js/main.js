'use strict';
// GIANT MODE – Spiellogik: Winzling-Physik (Klettern, Hochziehen, Schieben), Kamera ohne Clipping, Riesen, Bauen, Fahrzeuge, Missionen.
(function () {
  const T = THREE, $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
  const DEBUG = /debug/.test(location.search);
  // ---------- Speicher ----------
  const KEY = 'giantmode-v1';
  const DEF = () => ({ coins: 0, coinT: {}, taken: {}, parts: [], figs: [], mats: {}, build: { bruecke: 0, rampe: 0, tramp: 0 }, tools: {}, placed: [], up: {}, skins: ['classic'], skin: 'classic', mis: 0, flags: {}, time: .1, day: 1, pos: null, acorns: 0, cp: 'wohn', got: 0, set: { q: 1, sens: 1, vol: .7, fov: 72 } });
  let SV = DEF(); try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) SV = Object.assign(DEF(), o, { set: Object.assign(DEF().set, o.set || {}) }); } catch (e) { /* neu */ }
  const save = () => { try { if (S.state === 'play' || S.state === 'pause') SV.pos = { x: P.x, y: P.y, z: P.z }; localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) { /* voll */ } };
  // ---------- Renderer ----------
  const canvas = $('c');
  const R = new T.WebGLRenderer({ canvas, antialias: SV.set.q > 0 });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, SV.set.q > 1 ? 2 : SV.set.q > 0 ? 1.25 : .8));
  R.outputEncoding = T.sRGBEncoding;
  const scene = new T.Scene(); scene.background = new T.Color(0x9fd0ff); scene.fog = new T.Fog(0x9fd0ff, 220, 700);
  const camera = new T.PerspectiveCamera(SV.set.fov, 1, .08, 1500);
  const hemi = new T.HemisphereLight(0xe8f0ff, 0x7a6a58, .8); scene.add(hemi);
  const amb = new T.AmbientLight(0xffffff, .22); scene.add(amb);
  const sun = new T.DirectionalLight(0xfff0d8, .4); sun.position.set(-60, 140, 220); scene.add(sun);
  function resize() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();
  GM.build(scene);
  // ---------- Zustand ----------
  const S = { state: 'menu', t: 0, room: null, toastT: 0, shake: 0, camMode: 0, placing: null, veh: null, inv: 0, hearts: 3, saveT: 0, plushT: 0, finalT: 0 };
  const P = { x: GM.spawn.x, y: 0, z: GM.spawn.z, vx: 0, vz: 0, vy: 0, face: 0, ground: true, sup: null, climb: null, mantle: null, zip: null, walkT: 0, airT: 0, fallV: 0 };
  const PR = .38, PH = 1.8, STEP = .6, G = 24;
  const jumpV = () => (SV.up.sprung ? 10.4 : 8.6), maxHearts = () => (SV.up.herz ? 4 : 3);
  // ---------- Spielfigur ----------
  const SKINS = {
    classic: { n: 'Winzling', body: 0xe8402a, legs: 0x2a4a8a, skin: 0xf0c8a0, hair: 0x4a2a1a },
    ninja: { n: 'Ninja', body: 0x1a1a22, legs: 0x1a1a22, skin: 0xf0c8a0, hair: 0x1a1a22, band: 0xd82a2a, price: 150 },
    astronaut: { n: 'Astronaut', body: 0xf2f4f8, legs: 0xf2f4f8, skin: 0xf0c8a0, hair: 0x4a2a1a, helmet: true, price: 300 },
    dino: { n: 'Dino', body: 0x4ab04a, legs: 0x3a8a3a, skin: 0x4ab04a, hair: 0x4ab04a, spikes: true, price: 400 },
    santa: { n: 'Weihnachtswichtel', body: 0xd8202a, legs: 0xd8202a, skin: 0xf0c8a0, hair: 0xffffff, hat: 'santa', adv: true },
    walrossk: { n: 'Walross-Kostüm', body: 0x9a7454, legs: 0x7a5a3a, skin: 0x9a7454, hair: 0x9a7454, tusks: true, adv: true },
    lebkuchen: { n: 'Lebkuchen', body: 0xb0703a, legs: 0xb0703a, skin: 0xb0703a, hair: 0xffffff, icing: true, adv: true },
    rentier: { n: 'Rentier', body: 0x8a5a3a, legs: 0x6a4a2a, skin: 0x8a5a3a, hair: 0x6a4a2a, antlers: true, adv: true },
    gold: { n: 'Goldener Winzling', body: 0xffc93a, legs: 0xe8a820, skin: 0xffd86a, hair: 0xffc93a, glow: true, adv: true }
  };
  const L = (c, e) => new T.MeshLambertMaterial(Object.assign({ color: c }, e || {}));
  function bx(par, w, h, d, m, x, y, z) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); par.add(o); return o; }
  function pivot(par, x, y, z) { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; }
  function buildPlayer(id) {
    const s = SKINS[id] || SKINS.classic, g = new T.Group(), em = s.glow ? { emissive: 0x6a4a00 } : {};
    const mb = L(s.body, em), ml = L(s.legs, em), ms = L(s.skin, em), mh = L(s.hair, em);
    const legL = pivot(g, -.13, .8, 0), legR = pivot(g, .13, .8, 0); bx(legL, .2, .8, .22, ml, 0, -.4, 0); bx(legR, .2, .8, .22, ml, 0, -.4, 0); bx(legL, .22, .12, .3, L(0x222222), 0, -.78, .04); bx(legR, .22, .12, .3, L(0x222222), 0, -.78, .04);
    const body = bx(g, .48, .62, .3, mb, 0, 1.1, 0);
    const armL = pivot(g, -.32, 1.36, 0), armR = pivot(g, .32, 1.36, 0); bx(armL, .15, .6, .16, mb, 0, -.28, 0); bx(armR, .15, .6, .16, mb, 0, -.28, 0); bx(armL, .13, .13, .13, ms, 0, -.62, 0); bx(armR, .13, .13, .13, ms, 0, -.62, 0);
    const head = pivot(g, 0, 1.45, 0); const hd = new T.Mesh(new T.SphereGeometry(.22, 16, 12), ms); hd.position.y = .2; head.add(hd); bx(head, .4, .1, .4, mh, 0, .38, -.02).scale.set(1, 1, 1);
    for (const sx of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(.035, 8, 6), L(0x111111)); e.position.set(sx * .08, .23, .19); head.add(e); }
    if (s.band) bx(head, .46, .07, .46, L(s.band), 0, .28, 0);
    if (s.helmet) { const hm = new T.Mesh(new T.SphereGeometry(.32, 16, 12), L(0xbfe4ff, { transparent: true, opacity: .45 })); hm.position.y = .2; head.add(hm); bx(g, .4, .45, .2, L(0xc8ccd2), 0, 1.15, -.24); }
    if (s.spikes) for (let i = 0; i < 4; i++) { const c = new T.Mesh(new T.ConeGeometry(.07, .18, 6), L(0xffd23a)); c.position.set(0, 1.5 - i * .2, -.18 - (i ? 0 : 0)); c.rotation.x = -.8; g.add(c); }
    if (s.hat === 'santa') { const h = new T.Mesh(new T.ConeGeometry(.2, .45, 12), L(0xd8202a)); h.position.set(0, .6, -.03); h.rotation.x = -.3; head.add(h); const p = new T.Mesh(new T.SphereGeometry(.07, 8, 6), L(0xffffff)); p.position.set(0, .82, -.12); head.add(p); bx(head, .44, .07, .44, L(0xffffff), 0, .4, 0); }
    if (s.tusks) for (const sx of [-1, 1]) { const t = new T.Mesh(new T.ConeGeometry(.03, .2, 6), L(0xfff8e8)); t.position.set(sx * .06, .06, .2); t.rotation.x = Math.PI; head.add(t); }
    if (s.icing) for (const y of [.95, 1.25]) bx(g, .5, .04, .31, L(0xffffff), 0, y, 0);
    if (s.antlers) for (const sx of [-1, 1]) { const a = bx(head, .04, .3, .04, L(0x5a3a1a), sx * .14, .5, 0); a.rotation.z = -sx * .4; bx(a, .15, .03, .03, L(0x5a3a1a), sx * .05, .06, 0); const n = new T.Mesh(new T.SphereGeometry(.05, 8, 6), L(0xff2020)); n.position.set(0, .18, .22); head.add(n); }
    g.userData = { legL, legR, armL, armR, head, body };
    return g;
  }
  let PM = buildPlayer(SV.skin); scene.add(PM);
  const blob = new T.Mesh(new T.CircleGeometry(.45, 16), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .3, depthWrite: false })); blob.rotation.x = -Math.PI / 2; scene.add(blob);
  function setSkin(id) { scene.remove(PM); PM = buildPlayer(id); scene.add(PM); SV.skin = id; save(); }
  // ---------- Kollision ----------
  function groundAt(x, z, r, yMax, skip) {
    let h = 0, sb = null; const rr = r * .55;
    for (const b of GM.near(x, z, r + 1)) { if (b === skip) continue; if (b.y1 <= yMax + 1e-3 && b.y1 > h && x > b.x0 - rr && x < b.x1 + rr && z > b.z0 - rr && z < b.z1 + rr) { h = b.y1; sb = b; } }
    for (const rp of GM.ramps) { if (x > rp.x0 - rr && x < rp.x1 + rr && z > rp.z0 - rr && z < rp.z1 + rr) { const y = GM.rampH(rp, clamp(x, rp.x0, rp.x1), clamp(z, rp.z0, rp.z1)); if (y <= yMax + 1e-3 && y > h) { h = y; sb = rp; } } }
    return { h, b: sb };
  }
  function free(x, z, r, y0, y1, skip) { for (const b of GM.near(x, z, r + 1)) { if (b === skip || b.y1 <= y0 || b.y0 >= y1) continue; const cx = clamp(x, b.x0, b.x1), cz = clamp(z, b.z0, b.z1); if ((x - cx) ** 2 + (z - cz) ** 2 < r * r * .8) return false; } return true; }
  function collideXZ(o, r, feet, hgt, step, push) {
    const hits = [];
    for (const b of GM.near(o.x, o.z, r + 1)) {
      if (b.y1 <= feet + step || b.y0 >= feet + hgt) continue;
      const cx = clamp(o.x, b.x0, b.x1), cz = clamp(o.z, b.z0, b.z1); const dx = o.x - cx, dz = o.z - cz, d2 = dx * dx + dz * dz; if (d2 >= r * r) continue;
      let px, pz;
      if (d2 > 1e-8) { const d = Math.sqrt(d2); px = dx / d * (r - d); pz = dz / d * (r - d); }
      else { const l = o.x - b.x0, rr = b.x1 - o.x, t = o.z - b.z0, bb = b.z1 - o.z, m = Math.min(l, rr, t, bb); if (m === l) { px = -(l + r); pz = 0; } else if (m === rr) { px = rr + r; pz = 0; } else if (m === t) { px = 0; pz = -(t + r); } else { px = 0; pz = bb + r; } }
      if (b.dyn && push) { const [mx, mz] = pushDyn(b.dyn, -px, -pz); px += mx; pz += mz; }
      o.x += px; o.z += pz; const nl = Math.hypot(px, pz) || 1; hits.push({ b, nx: px / nl, nz: pz / nl });
    }
    return hits;
  }
  function pushDyn(d, dx, dz) {
    if (P.sup === d.b) return [0, 0];
    const ox = d.x, oz = d.z; const k = .8; d.x += dx * k; d.z += dz * k;
    for (let it = 0; it < 2; it++) for (const b of GM.near(d.x, d.z, Math.max(d.hx, d.hz) + 1)) {
      if (b === d.b || b.y1 <= d.y + .05 || b.y0 >= d.y + d.hy - .05) continue;
      const ox0 = Math.min(d.x + d.hx, b.x1) - Math.max(d.x - d.hx, b.x0), oz0 = Math.min(d.z + d.hz, b.z1) - Math.max(d.z - d.hz, b.z0); if (ox0 <= 0 || oz0 <= 0) continue;
      if (ox0 < oz0) d.x += (d.x < (b.x0 + b.x1) / 2 ? -ox0 : ox0); else d.z += (d.z < (b.z0 + b.z1) / 2 ? -oz0 : oz0);
    }
    GM.syncDyn(d); const mx = d.x - ox, mz = d.z - oz; if (Math.hypot(mx, mz) > .01) { S.pushSnd = (S.pushSnd || 0) - 1; if (S.pushSnd <= 0) { SFX.scrape(); S.pushSnd = 14; } }
    return [mx, mz];
  }
  function stepDyn(dt) {
    for (const d of GM.dyn) {
      let sup = 0; for (const b of GM.near(d.x, d.z, Math.max(d.hx, d.hz) + 1)) { if (b === d.b) continue; if (b.y1 <= d.y + .35 && b.y1 > sup && d.x + d.hx - .2 > b.x0 && d.x - d.hx + .2 < b.x1 && d.z + d.hz - .2 > b.z0 && d.z - d.hz + .2 < b.z1) sup = b.y1; }
      if (d.y > sup + .001 || d.vy > 0) { d.vy -= G * dt; d.y += d.vy * dt; if (d.y <= sup) { if (d.vy < -6) SFX.thud(.25); d.y = sup; d.vy = 0; } GM.syncDyn(d); }
      else if (d.y < sup) { d.y = sup; GM.syncDyn(d); }
    }
  }
  function covered(x, y, z) { for (const b of GM.near(x, z, 1)) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y0 >= y + 1.7 && b.y0 < y + 14) return true; return false; }
  function rayBox(ox, oy, oz, dx, dy, dz, b) {
    let t0 = 0, t1 = 1e9; const o = [ox, oy, oz], d = [dx, dy, dz], mn = [b.x0, b.y0, b.z0], mx = [b.x1, b.y1, b.z1]; let ax = -1;
    for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) { if (o[i] < mn[i] || o[i] > mx[i]) return null; continue; } let a = (mn[i] - o[i]) / d[i], c = (mx[i] - o[i]) / d[i]; if (a > c) [a, c] = [c, a]; if (a > t0) { t0 = a; ax = i; } if (c < t1) t1 = c; if (t0 > t1) return null; }
    return { t: t0, ax };
  }
  function segBlock(ax, ay, az, bx2, by, bz, list) { const dx = bx2 - ax, dy = by - ay, dz = bz - az; let best = 1; for (const b of list) { if (b.tag === 'drawer') continue; const h = rayBox(ax, ay, az, dx, dy, dz, b); if (h && h.t > 0 && h.t < best) best = h.t; } return best; }
  // ---------- Eingabe ----------
  const keys = {}; let jumpEdge = false, useEdge = false, mouseLook = false, dragging = null;
  const CAM = { yaw: Math.PI, pitch: .25, dist: 4.4, cur: 4.4 };
  addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    if (e.code === 'Tab') e.preventDefault(); if (e.code === 'Space' && S.state === 'play') e.preventDefault();
    if (!e.repeat) { if (e.code === 'Space') jumpEdge = true; if (e.code === 'KeyE') useEdge = true; }
    keys[e.code] = true; initAudio();
    if (S.state === 'play' && !e.repeat) {
      if (e.code === 'KeyC') { S.camMode = (S.camMode + 1) % 3; toast(['📷 Kamera: Schulter', '📷 Kamera: Weit', '📷 Kamera: Ego-Sicht'][S.camMode], 1.4); }
      if (e.code === 'Tab') toggleCraft();
      if (e.code === 'Digit1') startPlace('bruecke'); if (e.code === 'Digit2') startPlace('rampe'); if (e.code === 'Digit3') startPlace('tramp');
      if (e.code === 'KeyR' && S.placing) S.placing.rot = (S.placing.rot + 1) % 4;
      if ((e.code === 'KeyQ' || e.code === 'Escape') && S.placing) { cancelPlace(); return; }
      if (e.code === 'KeyG') grapple();
      if (e.code === 'Escape' || e.code === 'KeyP') { if (!$('craft').classList.contains('hide')) toggleCraft(); else pause(); }
    } else if (S.state === 'pause' && (e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) resume();
    else if (S.state === 'craft' && (e.code === 'Tab' || e.code === 'Escape') && !e.repeat) toggleCraft();
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  canvas.addEventListener('click', () => { if (S.state === 'play' && !isTouch) { if (S.placing) { confirmPlace(); return; } if (!document.pointerLockElement) try { canvas.requestPointerLock(); } catch (e) { /* egal */ } } });
  canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); if (S.state === 'play') grapple(); });
  document.addEventListener('pointerlockchange', () => { mouseLook = !!document.pointerLockElement; });
  addEventListener('mousemove', (e) => { if (!mouseLook || S.state !== 'play') return; CAM.yaw -= e.movementX * .0026 * SV.set.sens; CAM.pitch = clamp(CAM.pitch + e.movementY * .0022 * SV.set.sens, -1.2, 1.35); });
  canvas.addEventListener('mousedown', (e) => { if (!mouseLook && !isTouch) dragging = { x: e.clientX, y: e.clientY }; });
  addEventListener('mouseup', () => { dragging = null; });
  addEventListener('mousemove', (e) => { if (!dragging || mouseLook) return; CAM.yaw -= (e.clientX - dragging.x) * .005 * SV.set.sens; CAM.pitch = clamp(CAM.pitch + (e.clientY - dragging.y) * .004, -1.2, 1.35); dragging.x = e.clientX; dragging.y = e.clientY; });
  addEventListener('wheel', (e) => { if (S.state === 'play') CAM.dist = clamp(CAM.dist + Math.sign(e.deltaY) * .6, 2.4, 12); }, { passive: true });
  // Touch
  const isTouch = (matchMedia('(pointer:coarse)').matches || (navigator.maxTouchPoints > 1 && /Macintosh|iPad/.test(navigator.userAgent)));
  const TJ = { id: null, x: 0, y: 0, dx: 0, dy: 0 }, TL = { id: null, x: 0, y: 0 };
  if (isTouch) {
    $('touch').classList.remove('hide');
    // Zwei-Finger-Zoom (Pinch) wie bei Roblox
    const TP = new Map(); let PIN = null;
    const pinStart = (a, b) => { const A = TP.get(a), B = TP.get(b); PIN = { a, b, d0: Math.max(30, Math.hypot(A.x - B.x, A.y - B.y)), z0: CAM.dist }; if (TJ.id === a || TJ.id === b) { TJ.id = null; TJ.dx = TJ.dy = 0; $('joy').style.display = 'none'; $('joyK').style.transform = ''; } if (TL.id === a || TL.id === b) TL.id = null; };
    canvas.addEventListener('touchstart', (e) => { for (const t of e.changedTouches) { const now = performance.now(); TP.set(t.identifier, { x: t.clientX, y: t.clientY, x0: t.clientX, y0: t.clientY, t0: now }); if (!PIN) { const all = [...TP.keys()].filter((k) => k !== t.identifier), free = all.filter((k) => k !== TJ.id); if (all.length === 1) { const o = TP.get(all[0]); if (now - o.t0 < 300 && Math.hypot(o.x - o.x0, o.y - o.y0) < 14) { pinStart(all[0], t.identifier); continue; } } if (free.length === 1 && free[0] === TL.id && (t.clientX >= innerWidth * .45 || TJ.id !== null)) { pinStart(TL.id, t.identifier); continue; } } if (PIN) continue; if (t.clientX < innerWidth * .45 && TJ.id === null) { TJ.id = t.identifier; TJ.x = t.clientX; TJ.y = t.clientY; TJ.dx = TJ.dy = 0; $('joy').style.cssText = `display:block;left:${t.clientX - 50}px;top:${t.clientY - 50}px`; } else if (TL.id === null) { TL.id = t.identifier; TL.x = t.clientX; TL.y = t.clientY; } } e.preventDefault(); }, { passive: false });
    canvas.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) { const q = TP.get(t.identifier); if (q) { q.x = t.clientX; q.y = t.clientY; } } if (PIN) { const A = TP.get(PIN.a), B = TP.get(PIN.b); if (A && B) CAM.dist = clamp(PIN.z0 + (PIN.d0 - Math.hypot(A.x - B.x, A.y - B.y)) / 30, 2.4, 12); e.preventDefault(); return; } for (const t of e.changedTouches) { if (t.identifier === TJ.id) { TJ.dx = clamp((t.clientX - TJ.x) / 50, -1, 1); TJ.dy = clamp((t.clientY - TJ.y) / 50, -1, 1); $('joyK').style.transform = `translate(${TJ.dx * 30}px,${TJ.dy * 30}px)`; } else if (t.identifier === TL.id) { CAM.yaw -= (t.clientX - TL.x) * .006 * SV.set.sens; CAM.pitch = clamp(CAM.pitch + (t.clientY - TL.y) * .005, -1.2, 1.35); TL.x = t.clientX; TL.y = t.clientY; } } e.preventDefault(); }, { passive: false });
    const end = (e) => { for (const t of e.changedTouches) { TP.delete(t.identifier); if (PIN && (t.identifier === PIN.a || t.identifier === PIN.b)) PIN = null; if (t.identifier === TJ.id) { TJ.id = null; TJ.dx = TJ.dy = 0; $('joy').style.display = 'none'; $('joyK').style.transform = ''; } if (t.identifier === TL.id) TL.id = null; } };
    canvas.addEventListener('touchend', end); canvas.addEventListener('touchcancel', end);
    const tb = (id, dn, up) => { const b = $(id); b.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); initAudio(); dn(); }, { passive: false }); if (up) b.addEventListener('touchend', (e) => { e.preventDefault(); up(); }); };
    tb('tJump', () => { jumpEdge = true; keys.Space = true; }, () => { keys.Space = false; }); tb('tUse', () => { if (S.placing) confirmPlace(); else useEdge = true; }); tb('tRun', () => { keys.ShiftLeft = !keys.ShiftLeft; $('tRun').classList.toggle('on', keys.ShiftLeft); });
    tb('tCam', () => { S.camMode = (S.camMode + 1) % 3; }); tb('tCraft', () => toggleCraft()); tb('tHook', () => grapple()); tb('tPause', () => pause());
  }
  // ---------- Audio ----------
  let AC = null, MV = null;
  function initAudio() { if (AC) { if (AC.state === 'suspended') AC.resume(); return; } try { AC = new (window.AudioContext || window.webkitAudioContext)(); MV = AC.createGain(); MV.gain.value = SV.set.vol; MV.connect(AC.destination); } catch (e) { AC = null; } }
  function tone(f, d, o) { if (!AC) return; o = o || {}; const t = AC.currentTime + (o.delay || 0); const os = AC.createOscillator(), g = AC.createGain(); os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.slide) os.frequency.exponentialRampToValueAtTime(Math.max(20, f * o.slide), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol || .2, t + (o.a || .008)); g.gain.exponentialRampToValueAtTime(.0001, t + d); os.connect(g); g.connect(MV); os.start(t); os.stop(t + d + .05); }
  let NB = null; function noiseB() { if (!NB) { NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const a = NB.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } return NB; }
  function nz(d, o) { if (!AC) return; o = o || {}; const t = AC.currentTime + (o.delay || 0); const s = AC.createBufferSource(); s.buffer = noiseB(); const f = AC.createBiquadFilter(); f.type = o.ft || 'lowpass'; f.frequency.value = o.f || 1200; const g = AC.createGain(); g.gain.setValueAtTime(o.vol || .2, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(g); g.connect(MV); s.start(t); s.stop(t + d + .05); }
  const SFX = {
    step: () => nz(.05, { f: 900 + Math.random() * 400, vol: .05 }), jump: () => tone(380, .18, { type: 'triangle', slide: 1.8, vol: .12 }), land: (v) => nz(.1, { f: 500, vol: Math.min(.3, .05 + v * .02) }),
    coin: () => { tone(988, .09, { type: 'square', vol: .07 }); tone(1319, .2, { type: 'square', vol: .07, delay: .07 }); }, pick: () => { tone(520, .1, { type: 'triangle', vol: .15 }); tone(780, .16, { type: 'triangle', vol: .15, delay: .08 }); },
    part: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, { type: 'triangle', vol: .16, delay: i * .09 })), drawer: () => nz(.35, { f: 400, vol: .18 }), click: () => tone(1400, .04, { type: 'square', vol: .1 }),
    hurt: () => { tone(220, .3, { type: 'sawtooth', slide: .5, vol: .18 }); nz(.2, { f: 700, vol: .2 }); }, thud: (v) => { tone(70, .35, { vol: v || .4, slide: .6 }); nz(.25, { f: 220, vol: (v || .4) * .7 }); },
    roar: () => { tone(110, .9, { type: 'sawtooth', slide: .7, vol: .18, a: .15 }); tone(165, .8, { type: 'sawtooth', slide: .6, vol: .1, a: .15 }); }, craft: () => { for (let i = 0; i < 4; i++) nz(.06, { f: 2500, ft: 'highpass', vol: .12, delay: i * .09 }); tone(660, .25, { type: 'triangle', vol: .12, delay: .4 }); },
    place: () => { tone(300, .1, { type: 'square', vol: .08 }); nz(.15, { f: 600, vol: .15 }); }, zip: () => tone(300, .5, { type: 'sawtooth', slide: 3, vol: .08 }), scrape: () => nz(.18, { f: 300, vol: .08 }),
    win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .5, { type: 'triangle', vol: .14, delay: i * .12 })), boing: () => tone(200, .4, { type: 'sine', slide: 3, vol: .2 }), splash: () => nz(.5, { f: 1500, vol: .25 }), deny: () => tone(160, .2, { type: 'square', vol: .1 })
  };
  // Musik: sanfte Arpeggien, nachts tiefer
  let musT = 0, musI = 0; const SC = [0, 2, 4, 7, 9, 12, 14, 16];
  function music(dt) { if (!AC || S.state !== 'play') return; musT -= dt; if (musT > 0) return; const night = !isDay(); musT = night ? .5 : .32; const base = night ? 196 : 262; const ch = [0, 5, 3, 4][Math.floor(musI / 8) % 4]; const n = SC[(musI * 3 + ch) % SC.length] + ch; tone(base * Math.pow(2, n / 12), night ? .9 : .5, { type: 'triangle', vol: night ? .025 : .03, a: .03 }); if (musI % 8 === 0) tone(base / 2 * Math.pow(2, ch / 12), 2.4, { type: 'sine', vol: .04, a: .2 }); musI++; }
  let ENG = null; function engine(on, spd) { if (!AC) return; if (on && !ENG) { const o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = .05; o.connect(f); f.connect(g); g.connect(MV); o.start(); ENG = { o, g }; } if (!on && ENG) { ENG.g.gain.setTargetAtTime(0, AC.currentTime, .05); const e = ENG; setTimeout(() => e.o.stop(), 300); ENG = null; } if (ENG) ENG.o.frequency.setTargetAtTime(60 + Math.abs(spd) * 9, AC.currentTime, .05); }
  // ---------- UI-Helfer ----------
  function toast(t, d) { const el = $('toast'); el.textContent = t; el.classList.add('on'); S.toastT = d || 2.2; }
  function banner(t) { const el = $('room'); el.textContent = t; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); }
  // ---------- Tag & Nacht ----------
  const DAYLEN = 420; const isDay = () => SV.time < .72;
  const skyDay = new T.Color(0x9fd0ff), skyEve = new T.Color(0xff9a6a), skyNight = new T.Color(0x24345e);
  function dayNight(dt) {
    if (S.state === 'play') { SV.time += dt / DAYLEN; if (SV.time >= 1) { SV.time -= 1; SV.day++; toast('☀️ Tag ' + SV.day, 2.5); } }
    const t = SV.time; let k; // 1 = Tag, 0 = Nacht
    if (t < .05) k = t / .05; else if (t < .66) k = 1; else if (t < .74) k = 1 - (t - .66) / .08; else if (t < .97) k = 0; else k = (t - .97) / .03;
    const sky = new T.Color().copy(skyNight).lerp(t > .5 && t < .8 ? skyEve : skyDay, Math.min(1, k * 1.4)).lerp(skyDay, k > .8 ? (k - .8) * 5 : 0);
    scene.background.copy(sky); scene.fog.color.copy(sky); GM.winMat.color.copy(sky).multiplyScalar(k > .2 ? 1.05 : .9);
    hemi.intensity = .5 + k * .3; sun.intensity = .12 + k * .26; amb.intensity = .24 + k * .06;
    for (const l of GM.lamps) { const on = l.room === 'keller' ? true : l.room === 'kueche' ? !!SV.flags.lightK : !isDay() || l.room === 'flur' || l.room === 'bad' || l.room === 'garage'; l.l.intensity = on ? (l.room === 'keller' ? .9 + Math.sin(S.t * 13) * .15 * (Math.random() < .05 ? 4 : 1) : l.base * (isDay() ? .55 : 1)) : 0; l.bulb.material.color.setHex(on ? 0xfff2c0 : 0x555555); }
    const hh = Math.floor((6 + t * 24) % 24), mm = Math.floor(((6 + t * 24) * 60) % 60);
    $('clock').textContent = `${isDay() ? '☀️' : '🌙'} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} · Tag ${SV.day}`;
  }
  // ---------- Missionen ----------
  const hasPart = (n) => SV.parts.includes(n);
  const MIS = [
    { t: 'Wo bin ich?', d: 'Du wurdest geschrumpft! Sammle 5 Münzen.', done: () => SV.got >= 5 },
    { t: 'Gipfelstürmer', d: 'Klettere auf das Sofa. Tipp: Das Kissen auf dem Boden ist eine Stufe – spring und halt W gedrückt, dann ziehst du dich hoch.', done: () => SV.flags.sofa, tg: () => [-82, 4.5, 30] },
    { t: 'Teil 1', d: 'Oben auf dem Bücherregal glitzert ein Teil des Wachstums-Strahls. Lauf gegen die Leiter an der Seite und halt W!', done: () => hasPart(1), tg: () => [-70, 0, 3.5] },
    { t: 'Licht an!', d: 'Geh in die Küche, kletter am Handtuch auf die Arbeitsplatte und drück den Lichtschalter.', done: () => SV.flags.lightK, tg: () => (P.y > 8 ? [GM.switchK.x, 9, GM.switchK.z] : [-83, 0, -7.5]) },
    { t: 'Schubladen-Detektiv', d: 'Öffne die unteren Küchenschubladen (E). Irgendwo liegen ein Schlüssel und Klebeband.', done: () => SV.flags.key && (SV.mats.tape > 0 || SV.flags.bridge), tg: () => [-83, 0, -30] },
    { t: 'Brückenbauer', d: 'Sammle 2 Bleistifte (Wohnzimmer, Kinderzimmer) und baue mit TAB eine Brücke.', done: () => SV.flags.bridge, tg: () => nearestMat('stift') },
    { t: 'Heiße Herdplatte', d: 'Teil 2 liegt hinter dem glühenden Herd. Taste 1: Brücke über die Herdplatte legen!', done: () => hasPart(2), tg: () => [-59, 9, -57] },
    { t: 'Ab in die Garage', d: 'Durch den Flur in die Garage. Teil 3 liegt auf der Werkbank – Reifen und Werkzeugkiste sind deine Treppe.', done: () => hasPart(3), tg: () => [69, 0, -9] },
    { t: 'Rampenprofi', d: 'Lineal (Nachttisch-Schublade) + Karton (Garage) = Rampe. Flieg mit einem Spielzeugauto 1 Sekunde durch die Luft!', done: () => SV.flags.air, tg: () => (SV.mats.lineal || SV.flags.ramp ? [40, 0, 25] : [55, 0, 51]) },
    { t: 'Das Walross-Bett', d: 'Teil 4 liegt auf dem Bett beim Plüsch-Walross. Die Bettdecke hängt runter – kletter hoch!', done: () => hasPart(4), tg: () => [58.8, 0, 43] },
    { t: 'Badewanne', d: 'Teil 5 liegt in der Badewanne. Über den Hocker kommst du rein, am Handtuch wieder raus.', done: () => hasPart(5), tg: () => [26.5, 0, -21] },
    { t: 'Garten-Expedition', d: 'Kriech durch die Katzenklappe im Wohnzimmer und finde 3 goldene Eicheln.', done: () => SV.acorns >= 3, tg: () => (P.z < 60 ? [-76, 0, 58] : nearestKind('acorn')) },
    { t: 'Kellergeheimnis', d: 'Schließ mit dem Schlüssel die Kellertür in der Küche auf. Teil 6 liegt auf den Kisten. Pass auf den Stelzer auf!', done: () => hasPart(6), tg: () => (P.x > 200 ? [323, 0, 23] : [GM.cellarDoor.x, 0, GM.cellarDoor.z]) },
    { t: 'Wachse!', d: 'Bring alle 6 Teile zum Wachstums-Strahl auf dem Schreibtisch im Kinderzimmer. Der Stuhl hilft – und die Bausteine!', done: () => SV.flags.grown, tg: () => [22, 8.2, 55] },
    { t: 'Freies Spiel', d: 'Du hast es geschafft! Schaff die zwei Obbys (leicht im Kinderzimmer, schwer im Wohnzimmer), sammle alle Münzen und 15 Monster-Figuren.', done: () => false }
  ];
  function nearestMat(id) { let b = null, bd = 1e9; for (const it of GM.items) if (it.kind === 'mat' && it.id === id && !SV.taken[it.uid] && !it.hidden) { const d = Math.hypot(it.x - P.x, it.z - P.z); if (d < bd) { bd = d; b = [it.x, it.y, it.z]; } } return b; }
  function nearestKind(k) { let b = null, bd = 1e9; for (const it of GM.items) if (it.kind === k && !SV.taken[it.uid]) { const d = Math.hypot(it.x - P.x, it.z - P.z); if (d < bd) { bd = d; b = [it.x, it.y, it.z]; } } return b; }
  function missions() {
    let m = MIS[SV.mis]; let guard = 0;
    while (m && m.done() && SV.mis < MIS.length - 1 && guard++ < 20) { SV.mis++; SV.coins += 50; SFX.part(); toast('✅ Mission geschafft! +50 🪙', 2.6); m = MIS[SV.mis]; save(); }
    $('misT').textContent = `${Math.min(SV.mis + 1, MIS.length)}/${MIS.length} · ${m.t}`; $('misD').textContent = m.d;
    const tg = m.tg ? m.tg() : null; S.target = tg;
  }
  // Zielmarkierung (durch Wände sichtbar)
  const BEAC = (() => { const g = new T.Group(); const a = new T.Mesh(new T.ConeGeometry(.6, 1.2, 4), new T.MeshBasicMaterial({ color: 0xffd23a, depthTest: false, transparent: true, opacity: .9 })); a.rotation.x = Math.PI; a.renderOrder = 10; g.add(a); const ring = new T.Mesh(new T.TorusGeometry(1.2, .08, 6, 32), new T.MeshBasicMaterial({ color: 0xffd23a, depthTest: false, transparent: true, opacity: .6 })); ring.rotation.x = Math.PI / 2; ring.renderOrder = 10; g.add(ring); g.userData = { a, ring }; scene.add(g); return g; })();
  // ---------- Sammeln & Interaktion ----------
  const keyMesh = (() => { const g = new T.Group(); const m = L(0xffd23a, { emissive: 0x5a4000 }); const r = new T.Mesh(new T.TorusGeometry(.45, .12, 8, 16), m); g.add(r); const s = new T.Mesh(new T.BoxGeometry(1.3, .18, .18), m); s.position.x = 1; g.add(s); const t = new T.Mesh(new T.BoxGeometry(.18, .4, .18), m); t.position.set(1.5, -.2, 0); g.add(t); return g; })();
  for (const it of GM.items) { if (it.kind === 'key') { it.m = keyMesh; scene.add(keyMesh); } if (it.m && (it.hidden || SV.taken[it.uid])) it.m.visible = false; if (SV.taken[it.uid] && it.inDrawer) it.hidden = false; }
  for (const c of GM.coins) if (SV.coinT[c.id]) c.m.visible = false;
  for (const p of GM.parts) if (hasPart(p.n)) p.m.visible = false;
  const figHalo = []; for (const f of GM.figs) { const h = new T.Mesh(new T.RingGeometry(1.1, 1.35, 24), new T.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .7, side: T.DoubleSide })); h.rotation.x = -Math.PI / 2; h.position.set(f.x, f.y + .3, f.z); scene.add(h); f.halo = h; if (SV.figs.includes(f.kind)) h.visible = false; }
  function interactables() {
    const out = [];
    for (const it of GM.items) {
      if (SV.taken[it.uid] || it.hidden) continue;
      if (it.kind === 'acorn') continue;
      let label = null, can = true;
      if (it.kind === 'mat') label = 'E: ' + GM.MATNAMES[it.id] + ' aufheben';
      else if (it.kind === 'key') label = 'E: Kellerschlüssel nehmen';
      else if (it.kind === 'drawer') label = it.dr.want ? 'E: Schublade schließen' : 'E: Schublade öffnen';
      else if (it.kind === 'switch') label = SV.flags.lightK ? 'E: Licht aus' : 'E: Lichtschalter drücken';
      else if (it.kind === 'door' && it.id === 'keller') { label = SV.flags.key ? 'E: Kellertür öffnen' : '🔒 Abgeschlossen – du brauchst den Kellerschlüssel'; can = !!SV.flags.key; }
      else if (it.kind === 'door') label = 'E: Nach oben';
      else if (it.kind === 'shop') label = 'E: Spielzeugkiste öffnen (Upgrades & Outfits)';
      else if (it.kind === 'device') label = SV.parts.length >= 6 ? (SV.flags.grown ? 'E: Strahl ansehen' : 'E: WACHSTUMS-STRAHL STARTEN!') : `Wachstums-Strahl: ${SV.parts.length}/6 Teile`;
      else if (it.kind === 'plush') label = 'E: Walross knuddeln 🦭';
      if (label) out.push({ x: it.x, y: it.y + .6, z: it.z, label, can, it, r: it.kind === 'door' ? 5 : it.kind === 'device' || it.kind === 'plush' ? 4.5 : it.kind === 'switch' ? 3.6 : 3.3 });
    }
    for (const f of GM.figs) if (!SV.figs.includes(f.kind)) out.push({ x: f.x, y: f.y + 1.2, z: f.z, label: 'E: Figur ansehen – ' + (MDM.NAMES[f.kind] || f.kind), can: true, fig: f, r: 3.2 });
    for (const v of VEH) if (!S.veh) out.push({ x: v.x, y: v.y + 1, z: v.z, label: 'E: Einsteigen – ' + v.n, can: true, veh: v, r: 3.6 });
    for (const p of PLACED) out.push({ x: p.cx, y: p.cy, z: p.cz, label: 'E: ' + BUILD[p.type].n + ' abbauen', can: true, placed: p, r: 3 });
    return out;
  }
  let CUR = null;
  function updateInteract() {
    CUR = null; if (S.placing || P.mantle || P.zip) { $('prompt').classList.add('hide'); return; }
    if (S.veh) { $('prompt').textContent = 'E: Aussteigen · Leertaste: Handbremse'; $('prompt').classList.remove('hide'); if (useEdge) exitVeh(); return; }
    let bd = 1e9; const cy = P.y + .9;
    for (const o of interactables()) { const d = Math.hypot(o.x - P.x, (o.y - cy) * .8, o.z - P.z); if (d < o.r && d < bd) { bd = d; CUR = o; } }
    const el = $('prompt'); if (!CUR) { el.classList.add('hide'); return; } el.textContent = CUR.label; el.classList.remove('hide'); el.classList.toggle('no', !CUR.can);
    if (useEdge) { if (!CUR.can) { SFX.deny(); return; } use(CUR); }
  }
  function use(o) {
    const it = o.it;
    if (o.fig) { SV.figs.push(o.fig.kind); o.fig.halo.visible = false; SV.coins += 25; SFX.pick(); toast(`🧸 Figur gefunden: ${MDM.NAMES[o.fig.kind]} (${SV.figs.length}/15) +25 🪙`, 2.8); save(); return; }
    if (o.veh) { enterVeh(o.veh); return; }
    if (o.placed) { removePlaced(o.placed); return; }
    if (it.kind === 'mat') { SV.taken[it.uid] = 1; SV.mats[it.id] = (SV.mats[it.id] || 0) + 1; it.m.visible = false; SFX.pick(); toast('🎒 ' + GM.MATNAMES[it.id] + ' eingesammelt', 2); save(); }
    else if (it.kind === 'key') { SV.taken[it.uid] = 1; SV.flags.key = 1; it.m.visible = false; SFX.part(); toast('🗝️ Kellerschlüssel gefunden!', 2.5); save(); }
    else if (it.kind === 'drawer') { it.dr.want = it.dr.want ? 0 : 1; SFX.drawer(); }
    else if (it.kind === 'switch') { SV.flags.lightK = SV.flags.lightK ? 0 : 1; SFX.click(); save(); }
    else if (it.kind === 'door') { fade(() => { if (it.id === 'keller') { P.x = 300; P.z = -38; P.y = 0; CAM.yaw = Math.PI; banner('Keller'); } else { P.x = GM.cellarDoor.x; P.z = GM.cellarDoor.z + 3; P.y = 0; CAM.yaw = Math.PI; } P.vx = P.vz = P.vy = 0; }); }
    else if (it.kind === 'shop') openShop();
    else if (it.kind === 'device') { if (SV.parts.length >= 6 && !SV.flags.grown) startFinal(); else if (SV.flags.grown) toast('Der Strahl summt zufrieden.', 2); else { SFX.deny(); toast(`Es fehlen noch ${6 - SV.parts.length} Teile!`, 2); } }
    else if (it.kind === 'plush') { if (S.plushT > 0) { toast('Das Walross schläft gerade 💤', 1.8); return; } S.plushT = 30; S.hearts = maxHearts(); SFX.boing(); toast('🦭 Das Walross knuddelt zurück. Alle Herzen voll!', 2.6); }
  }
  function fade(fn) { const f = $('fade'); f.classList.add('on'); setTimeout(() => { fn(); setTimeout(() => f.classList.remove('on'), 120); }, 380); }
  function collect(dt) {
    const mag = SV.up.magnet ? 4.5 : 1.4, cy = P.y + .9;
    for (const c of GM.coins) { if (SV.coinT[c.id]) continue; c.m.rotation.y += dt * 3; const d = Math.hypot(c.x - P.x, c.y - cy, c.z - P.z); if (d < mag) { if (d > 1.2) { c.x += (P.x - c.x) * dt * 8; c.y += (cy - c.y) * dt * 8; c.z += (P.z - c.z) * dt * 8; c.m.position.set(c.x, c.y, c.z); continue; } SV.coinT[c.id] = 1; c.m.visible = false; SV.coins++; SV.got++; SFX.coin(); } }
    for (const p of GM.parts) { if (hasPart(p.n)) continue; p.m.rotation.y += dt * 1.5; p.m.position.y = p.y + Math.sin(S.t * 2 + p.n) * .25; if (Math.hypot(p.x - P.x, p.y - cy, p.z - P.z) < 2) { SV.parts.push(p.n); p.m.visible = false; SFX.part(); S.shake = .3; toast(`⚡ Teil ${p.n} des Wachstums-Strahls! (${SV.parts.length}/6)`, 3); save(); } }
    for (const it of GM.items) if (it.kind === 'acorn' && !SV.taken[it.uid]) { it.m.rotation.y += dt * 2; it.m.position.y = 1.2 + Math.sin(S.t * 2) * .3; if (Math.hypot(it.x - P.x, it.z - P.z) < 2.2 && P.y < 3) { SV.taken[it.uid] = 1; SV.acorns++; it.m.visible = false; SV.coins += 30; SFX.part(); toast(`🌰 Goldene Eichel ${SV.acorns}/3 +30 🪙`, 2.5); save(); } }
  }
  // ---------- Bauen ----------
  const BUILD = {
    bruecke: { n: 'Brücke', need: { stift: 2, tape: 1 }, icon: '🌉', d: 'Lange Planke – überbrückt Lücken und heiße Herdplatten.' },
    rampe: { n: 'Rampe', need: { karton: 1, lineal: 1 }, icon: '📐', d: 'Schräge zum Hochlaufen und für Sprünge mit Autos.' },
    tramp: { n: 'Trampolin', need: { gummi: 1, karton: 1 }, icon: '🔵', d: 'Katapultiert dich sehr hoch.' },
    haken: { n: 'Enterhaken', need: { faden: 1, klammer: 1 }, icon: '🪝', d: 'Werkzeug: Ziel anvisieren, G oder Rechtsklick – zieht dich auf Kanten.', tool: true }
  };
  const PLACED = [];
  function canCraft(k) { const n = BUILD[k].need; for (const m in n) if ((SV.mats[m] || 0) < n[m]) return false; return !(BUILD[k].tool && SV.tools[k]); }
  function craft(k) { if (!canCraft(k)) { SFX.deny(); return; } const n = BUILD[k].need; for (const m in n) SV.mats[m] -= n[m]; if (BUILD[k].tool) SV.tools[k] = 1; else SV.build[k]++; if (k === 'bruecke') SV.flags.bridge = 1; if (k === 'rampe') SV.flags.ramp = 1; SFX.craft(); toast('🔨 ' + BUILD[k].n + ' gebaut!' + (BUILD[k].tool ? ' (G / Rechtsklick)' : ` (Taste ${{ bruecke: 1, rampe: 2, tramp: 3 }[k]} zum Platzieren)`), 3); save(); renderCraft(); }
  function renderCraft() {
    const g = $('craftL'); g.innerHTML = '';
    for (const k in BUILD) { const b = BUILD[k], ok = canCraft(k); const d = document.createElement('div'); d.className = 'rc' + (ok ? ' ok' : ''); d.innerHTML = `<div class="ri">${b.icon}</div><div class="rt"><b>${b.n}</b><span>${b.d}</span><em>${Object.entries(b.need).map(([m, n]) => `${GM.MATNAMES[m]} ${Math.min(SV.mats[m] || 0, n)}/${n}`).join(' · ')}</em></div>`; const bt = document.createElement('button'); bt.textContent = b.tool && SV.tools[k] ? '✓' : 'BAUEN'; bt.disabled = !ok; bt.onclick = () => craft(k); d.appendChild(bt); g.appendChild(d); }
    $('craftM').innerHTML = Object.keys(GM.MATNAMES).map((m) => `<span>${GM.MATNAMES[m]}: <b>${SV.mats[m] || 0}</b></span>`).join('');
  }
  function toggleCraft() { const c = $('craft'); if (c.classList.contains('hide')) { if (S.state !== 'play') return; renderCraft(); c.classList.remove('hide'); S.state = 'craft'; if (document.exitPointerLock) document.exitPointerLock(); } else { c.classList.add('hide'); S.state = 'play'; } }
  $('craftX').onclick = () => toggleCraft();
  const ghostMat = new T.MeshBasicMaterial({ color: 0x5aff8a, transparent: true, opacity: .45, depthWrite: false });
  function dimsOf(type, rot) { const along = rot % 2 === 0; if (type === 'bruecke') return along ? [3, 16] : [16, 3]; if (type === 'rampe') return along ? [4.5, 9] : [9, 4.5]; return [5, 5]; }
  function startPlace(type) { if (S.veh) return; if (!SV.build[type]) { SFX.deny(); toast(`Du hast keine ${BUILD[type].n}. Bau eine mit TAB!`, 2.2); return; } cancelPlace(); const yaw = CAM.yaw; const rot = Math.round(((-yaw / (Math.PI / 2)) % 4 + 4) % 4) % 4; S.placing = { type, rot, ok: false, g: new T.Mesh(new T.BoxGeometry(1, 1, 1), ghostMat) }; scene.add(S.placing.g); toast('Platzieren: Klick/E · R drehen · Q abbrechen', 3); }
  function cancelPlace() { if (S.placing) { scene.remove(S.placing.g); S.placing = null; } }
  function placeCalc() {
    const pl = S.placing; const r = pl.rot; const dir = [[0, -1], [1, 0], [0, 1], [-1, 0]][r]; // Blickrichtung (gerundet)
    const [w, d] = dimsOf(pl.type, r); const len = pl.type === 'bruecke' ? 16 : pl.type === 'rampe' ? 9 : 5;
    const cx = P.x + dir[0] * (len / 2 + .8), cz = P.z + dir[1] * (len / 2 + .8);
    let y; if (pl.type === 'bruecke') y = P.y; else y = groundAt(cx, cz, 1, P.y + .6).h;
    const h = pl.type === 'bruecke' ? .4 : pl.type === 'rampe' ? 3 : .8;
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
    let ok = true; for (const b of GM.near(cx, cz, len)) { if (b.y1 <= y + .05 || b.y0 >= y + h + 1.5) continue; if (b.x1 > x0 + .3 && b.x0 < x1 - .3 && b.z1 > z0 + .3 && b.z0 < z1 - .3) { ok = false; break; } }
    return { x0, x1, z0, z1, y, h, ok, dir, cx, cz };
  }
  function confirmPlace() { const pl = S.placing; if (!pl) return; const c = placeCalc(); if (!c.ok) { SFX.deny(); toast('Hier ist kein Platz.', 1.4); return; } const rec = { type: pl.type, x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1, y: c.y, dir: c.dir }; SV.build[pl.type]--; SV.placed.push(rec); makePlaced(rec); SFX.place(); cancelPlace(); save(); }
  function makePlaced(rec) {
    const p = Object.assign({}, rec); p.cx = (p.x0 + p.x1) / 2; p.cz = (p.z0 + p.z1) / 2; p.cy = p.y + 1;
    if (p.type === 'bruecke') { const m = new T.MeshLambertMaterial({ color: 0xffcf2a }); p.b = GM.addBox(p.x0, p.y, p.z0, p.x1, p.y + .4, p.z1, m, { top: true, tag: 'built' }); const along = Math.abs(p.dir[0]) > 0 ? 'x' : 'z'; for (let i = 0; i < 2; i++) { const t = new T.Mesh(new T.BoxGeometry(along === 'x' ? 1.2 : 3.2, .1, along === 'x' ? 3.2 : 1.2), new T.MeshLambertMaterial({ color: 0xc8dce8 })); t.position.set(along === 'x' ? p.x0 + 2 + i * (p.x1 - p.x0 - 4) : p.cx, p.y + .45, along === 'z' ? p.z0 + 2 + i * (p.z1 - p.z0 - 4) : p.cz); scene.add(t); p.extra = (p.extra || []).concat(t); } }
    else if (p.type === 'rampe') { const axis = Math.abs(p.dir[0]) > 0 ? 'x' : 'z', dd = axis === 'x' ? p.dir[0] : p.dir[1]; const r = GM.makeRamp(p.x0, p.z0, p.x1, p.z1, axis, dd, 3, new T.MeshLambertMaterial({ color: 0xc89a5a })); r.lo = p.y; r.hi = p.y + 3; r.m.position.y = p.y; p.r = r; }
    else { p.b = GM.addBox(p.x0 + .3, p.y, p.z0 + .3, p.x1 - .3, p.y + .8, p.z1 - .3, null, { top: true, tag: 'tramp' }); const g = new T.Group(); const pad = new T.Mesh(new T.CylinderGeometry(2.3, 2.3, .2, 24), new T.MeshLambertMaterial({ color: 0x2a6ae8 })); pad.position.y = .7; g.add(pad); const rim = new T.Mesh(new T.TorusGeometry(2.4, .2, 6, 24), new T.MeshLambertMaterial({ color: 0xe8402a })); rim.rotation.x = Math.PI / 2; rim.position.y = .75; g.add(rim); for (let i = 0; i < 4; i++) { const l = new T.Mesh(new T.BoxGeometry(.2, .7, .2), new T.MeshLambertMaterial({ color: 0x333333 })); l.position.set(Math.cos(i * 1.57) * 2, .35, Math.sin(i * 1.57) * 2); g.add(l); } g.position.set(p.cx, p.y, p.cz); scene.add(g); p.g = g; }
    PLACED.push(p); return p;
  }
  function removePlaced(p) { if (p.b) GM.delBox(p.b); if (p.r) { scene.remove(p.r.m); GM.ramps.splice(GM.ramps.indexOf(p.r), 1); } if (p.g) scene.remove(p.g); (p.extra || []).forEach((m) => scene.remove(m)); PLACED.splice(PLACED.indexOf(p), 1); const i = SV.placed.findIndex((q) => q.x0 === p.x0 && q.z0 === p.z0 && q.type === p.type); if (i >= 0) SV.placed.splice(i, 1); SV.build[p.type]++; SFX.pick(); toast(BUILD[p.type].n + ' wieder eingepackt', 1.6); save(); }
  for (const rec of SV.placed) makePlaced(rec);
  function updatePlace() { const pl = S.placing; if (!pl) return; const c = placeCalc(); pl.g.scale.set(c.x1 - c.x0, c.h, c.z1 - c.z0); pl.g.position.set(c.cx, c.y + c.h / 2, c.cz); ghostMat.color.setHex(c.ok ? 0x5aff8a : 0xff5a5a); if (useEdge) confirmPlace(); }
  // ---------- Enterhaken ----------
  const rope = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]), new T.LineBasicMaterial({ color: 0xffffff })); rope.visible = false; scene.add(rope);
  function grapple() {
    if (S.state !== 'play' || S.veh || P.zip || P.mantle) return; if (!SV.tools.haken) { SFX.deny(); toast('Du brauchst einen Enterhaken (TAB: Zahnseide + Büroklammer).', 2.6); return; }
    const o = camera.position, d = new T.Vector3(); camera.getWorldDirection(d); let best = null;
    for (const b of GM.solids) { if (b.tag === 'drawer') continue; const h = rayBox(o.x, o.y, o.z, d.x, d.y, d.z, b); if (h && h.t > .5 && h.t < 45 && (!best || h.t < best.t)) best = { t: h.t, b }; }
    if (!best) { SFX.deny(); toast('Kein Ziel in Reichweite', 1.3); return; }
    const hx = o.x + d.x * best.t, hz = o.z + d.z * best.t, b = best.b; const tx = clamp(hx, b.x0 + .7, b.x1 - .7), tz = clamp(hz, b.z0 + .7, b.z1 - .7); const ty = b.y1;
    if (b.y1 > 60 || !free(tx, tz, PR, ty + .05, ty + PH) || Math.hypot(tx - P.x, tz - P.z) > 45) { SFX.deny(); toast('Da kann der Haken nicht greifen', 1.4); return; }
    const dist = Math.hypot(tx - P.x, ty - P.y, tz - P.z); P.zip = { t: 0, dur: clamp(dist / 28, .35, 1.4), x0: P.x, y0: P.y, z0: P.z, x1: tx, y1: ty, z1: tz }; P.climb = null; SFX.zip();
  }
  // ---------- Fahrzeuge ----------
  const VEH = [];
  function mkVeh(id, n, x, z, o) {
    const g = new T.Group(), body = L(o.col), dark = L(0x1a1a1a);
    if (id === 'flitzer') { bx(g, 1.7, .5, 3.2, body, 0, .55, 0); bx(g, 1.3, .45, 1.4, L(0x223344, { transparent: true, opacity: .8 }), 0, 1.0, -.2); bx(g, 1.8, .12, .5, body, 0, .95, 1.45); for (const s of [-1, 1]) bx(g, .1, .25, .3, L(0xffffc0, { emissive: 0x888860 }), s * .6, .6, -1.62); }
    else { bx(g, 2.2, .9, 3.4, body, 0, 1.6, 0); bx(g, 1.8, .8, 1.6, L(0x223344, { transparent: true, opacity: .8 }), 0, 2.4, .1); bx(g, 2.4, .2, 3.6, L(0x333333), 0, 1.1, 0); for (const s of [-1, 1]) bx(g, .1, .3, .3, L(0xffffc0, { emissive: 0x888860 }), s * .7, 1.7, -1.72); }
    const wr = id === 'flitzer' ? .38 : .85, wheels = [];
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const w = new T.Mesh(new T.CylinderGeometry(wr, wr, id === 'flitzer' ? .3 : .7, 14), dark); w.rotation.z = Math.PI / 2; const pv = pivot(g, sx * (id === 'flitzer' ? .9 : 1.3), wr, sz * (id === 'flitzer' ? 1.1 : 1.25)); pv.add(w); wheels.push({ pv, w, front: sz < 0 }); }
    g.position.set(x, 0, z); scene.add(g);
    const v = Object.assign({ id, n, x, y: 0, z, h: o.h || 0, spd: 0, vy: 0, ground: true, air: 0, g, wheels, r: id === 'flitzer' ? 1.3 : 1.9, hgt: id === 'flitzer' ? 1.2 : 2.6, step: id === 'flitzer' ? .55 : 1.3, vmax: id === 'flitzer' ? 24 : 17, acc: id === 'flitzer' ? 22 : 16 }, o);
    VEH.push(v); return v;
  }
  mkVeh('flitzer', 'Flitzer', 40, 26, { col: 0xe82a2a, h: Math.PI / 2 }); mkVeh('truck', 'Monstertruck', 56, -14, { col: 0x2ab05a, h: 0 });
  function enterVeh(v) { S.veh = v; P.climb = null; PM.visible = false; toast('🏎️ ' + v.n + ' – WASD fahren, E aussteigen', 2.5); }
  function exitVeh() { const v = S.veh; if (!v) return; S.veh = null; engine(false); PM.visible = true; const sx = Math.cos(v.h) * (v.r + .8), sz = -Math.sin(v.h) * (v.r + .8); P.x = v.x + sx; P.z = v.z + sz; P.y = v.y + .2; P.vx = P.vz = P.vy = 0; collideXZ(P, PR, P.y, PH, STEP, false); }
  function stepVeh(v, dt, inp) {
    const thr = inp ? -inp.my : 0, st = inp ? inp.mx : 0;
    if (v.ground) { v.spd += thr * v.acc * dt * (thr * v.spd < 0 ? 1.8 : 1); v.spd *= 1 - dt * (thr ? .25 : 1.2); if (inp && keys.Space) v.spd *= 1 - dt * 3; v.spd = clamp(v.spd, -v.vmax * .45, v.vmax * (SV.up.turbo ? 1.15 : 1)); v.h -= st * dt * clamp(Math.abs(v.spd) / 6, 0, 1) * 2.2 * Math.sign(v.spd || 1); }
    const fx = -Math.sin(v.h), fz = -Math.cos(v.h); const ox = v.x, oz = v.z; v.x += fx * v.spd * dt; v.z += fz * v.spd * dt;
    const hits = collideXZ(v, v.r, v.y, v.hgt, v.step, false); if (hits.length) { const m = Math.hypot(v.x - ox, v.z - oz) / Math.max(1e-3, Math.abs(v.spd) * dt); if (m < .6 && Math.abs(v.spd) > 6) { SFX.thud(.2); S.shake = Math.max(S.shake, .15); } v.spd *= .4 + m * .5; }
    const g = groundAt(v.x, v.z, v.r * .7, v.y + (v.ground ? v.step : .1));
    if (v.ground) { if (g.h >= v.y - .9) { const vyG = clamp((g.h - v.y) / Math.max(dt, .008), -30, Math.abs(v.spd) * .55); v.vy = vyG; v.y = g.h; v.air = 0; } else { v.ground = false; v.vy = Math.max(0, v.vy); } }
    if (!v.ground) { v.vy -= G * .75 * dt; v.y += v.vy * dt; v.air += dt; const g2 = groundAt(v.x, v.z, v.r * .7, v.y + .3); if (v.y <= g2.h) { if (v.air > .25) { SFX.thud(.3); S.shake = .2; } if (v.air >= 1 && !SV.flags.air) { SV.flags.air = 1; toast('🛫 ' + v.air.toFixed(1) + ' s in der Luft!', 2.5); } else if (v.air > .6) toast('🛫 ' + v.air.toFixed(1) + ' s Flug!', 1.4); v.y = g2.h; v.vy = 0; v.ground = true; } }
    // Neigung aus dem Boden
    const fh = groundAt(v.x + fx * 1.2, v.z + fz * 1.2, .3, v.y + 1.5).h, bh = groundAt(v.x - fx * 1.2, v.z - fz * 1.2, .3, v.y + 1.5).h;
    v.pitch = lerp(v.pitch || 0, v.ground ? Math.atan2(fh - bh, 2.4) : (v.pitch || 0) - dt * .3, Math.min(1, dt * 8));
    v.g.position.set(v.x, v.y, v.z); v.g.rotation.set(0, v.h, 0); v.g.rotateX(v.pitch);
    for (const w of v.wheels) { w.w.rotation.x += v.spd * dt / .5; if (w.front) w.pv.rotation.y = -st * .45; }
    if (v.x > 200 || v.y < -5) { v.x = v.id === 'flitzer' ? 40 : 56; v.z = v.id === 'flitzer' ? 26 : -14; v.y = 0; }
  }
  // ---------- Obby ----------
  let OB = null; SV.obby = SV.obby || {};
  function updateObby(dt) {
    for (const C of GM.OBBY || []) { C.sign.lookAt(camera.position.x, C.sign.position.y, camera.position.z); C.cup.rotation.y += dt * 1.5;
      for (const b of C.plats) { if (b.kind === 'move') { const o = Math.sin(S.t * 1.1 + b.ph) * b.amp, ox = b.ax === 'x' ? o : 0, oz = b.ax === 'z' ? o : 0; const nx0 = b.cx + ox - (b.x1 - b.x0) / 2, nz0 = b.cz + oz - (b.z1 - b.z0) / 2; b.dx = nx0 - b.x0; b.dz = nz0 - b.z0; const w = b.x1 - b.x0, d = b.z1 - b.z0; b.x0 = nx0; b.x1 = nx0 + w; b.z0 = nz0; b.z1 = nz0 + d; b.mesh.position.x = (b.x0 + b.x1) / 2; b.mesh.position.z = (b.z0 + b.z1) / 2; }
        else if (b.kind === 'fade') { if (b.gone > 0) { b.gone -= dt; if (b.gone <= 0) { b.y0 = b.oy0; b.y1 = b.oy1; b.mesh.visible = true; b.mesh.material.opacity = 1; } } else if (P.sup === b) { b.st = (b.st || 0) + dt; b.mesh.material.transparent = true; b.mesh.material.opacity = 1 - b.st * .7; if (b.st > 1.1) { b.oy0 = b.oy0 ?? b.y0; b.oy1 = b.oy1 ?? b.y1; b.y0 = -900; b.y1 = -899; b.mesh.visible = false; b.gone = 3; b.st = 0; } } else if (b.st) b.st = Math.max(0, b.st - dt); } } }
    // auf einer beweglichen Plattform mitfahren
    if (P.ground && P.sup && P.sup.tag === 'obm' && P.sup.dx !== undefined) { P.x += P.sup.dx; P.z += P.sup.dz; }
    // Start / Checkpoints / Ziel
    if (P.ground && P.sup && P.sup.course) { const b = P.sup, C = b.course; if (!OB || OB.C !== C) { if (b.i === 0) { OB = { C, cp: 0, t: 0, falls: 0 }; toast('🏁 ' + C.name + ' gestartet! Fällst du runter, geht es am letzten grünen Fähnchen weiter.', 3.5); SFX.part(); } }
      else if (C.cps.includes(b.i) && b.i > OB.cp) { OB.cp = b.i; SFX.coin(); toast('🚩 Checkpoint ' + (C.cps.indexOf(b.i) + 1) + '/' + C.cps.length, 1.5); } }
    if (!OB) { $('obHud').classList.add('hide'); return; }
    OB.t += dt; const C = OB.C, cpB = C.plats[OB.cp];
    $('obHud').classList.remove('hide'); $('obHud').textContent = '🏁 ' + C.name + ' · ' + OB.t.toFixed(1) + ' s · Stürze: ' + OB.falls;
    if (Math.hypot(P.x - C.goal.x, P.z - C.goal.z) < C.goal.r && Math.abs(P.y - C.goal.y) < 1) { const first = !SV.obby[C.id]; const best = SV.obby[C.id] ? Math.min(SV.obby[C.id], OB.t) : OB.t; SV.obby[C.id] = best; const rw = C.id === 'leicht' ? 150 : 500; SV.coins += first ? rw : Math.round(rw / 5); SFX.win(); toast('🏆 ' + C.name + ' geschafft in ' + OB.t.toFixed(1) + ' s! ' + (first ? '+' + rw : '+' + Math.round(rw / 5)) + ' 🪙 · Bestzeit ' + best.toFixed(1) + ' s', 5); OB = null; save(); return; }
    if (P.ground && P.y < cpB.y1 - 2.5 && !(P.sup && P.sup.course)) { OB.falls++; fade(() => { P.x = cpB.cx; P.z = cpB.cz; P.y = cpB.y1 + .1; P.vx = P.vz = P.vy = 0; }); }
    if (Math.hypot(P.x - cpB.cx, P.z - cpB.cz) > 60) { OB = null; toast('Obby abgebrochen', 1.5); }
  }
  // ---------- Riesen ----------
  const GIANTS = (GM.GIANTS || []).map((d) => { const m = window.RICHMON && RICHMON.has(d.kind) ? RICHMON.build(d.kind) : MDM.build(d.kind); const bb = new T.Box3().setFromObject(m), sz = bb.getSize(new T.Vector3()); d.sc = d.h / Math.max(.5, sz.y); d.w = Math.min(Math.max(sz.x, sz.z) * d.sc * .55, d.h * .45); m.scale.setScalar(d.sc); scene.add(m); const box = { x0: 0, x1: 0, y0: 0, y1: 0, z0: 0, z1: 0, tag: 'giant' }; GM.gb.push(box); d.box = box; const sh = new T.Mesh(new T.CircleGeometry(d.w * 1.1, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .25, depthWrite: false })); sh.rotation.x = -Math.PI / 2; scene.add(sh); return Object.assign({}, d, { m, sh, x: d.path[0][0], z: d.path[0][1], i: 1, st: 'walk', t: 0, hd: 0, cd: 0, an: Math.random() * 9, stepT: 0, wait: 0, home: d.path[0] }); });
  const tall = GM.solids.filter((b) => b.y1 >= 19 && b.y0 < 4);
  function sees(g) { const dx = P.x - g.x, dz = P.z - g.z, d = Math.hypot(dx, dz); if (d > 30 + g.h * .3 || covered(P.x, P.y, P.z)) return false; const f = (Math.sin(g.hd) * dx + Math.cos(g.hd) * dz) / (d || 1); if (f < .25 && d > g.w + 5) return false; return segBlock(g.x, 10, g.z, P.x, P.y + 1, P.z, tall) >= 1; }
  function updateGiants(dt) {
    for (const g of GIANTS) {
      const act = (g.when === 'always' || (g.when === 'day' ? isDay() : !isDay())) && SV.mis >= (g.after || 0);
      g.m.visible = g.sh.visible = act; const B = g.box;
      if (!act) { g.st = 'walk'; B.y0 = 900; B.y1 = 901; continue; }
      const d = Math.hypot(P.x - g.x, P.z - g.z); let tx = g.x, tz = g.z, spd = 0; g.cd -= dt;
      const leash = g.guard ? 26 : 70; const fromHome = Math.hypot(g.x - g.home[0], g.z - g.home[1]);
      if (g.st === 'walk') {
        if (g.wait > 0) { g.wait -= dt; g.look = (g.look || 0) + dt; }
        else { const w = g.path[g.i % g.path.length]; tx = w[0]; tz = w[1]; spd = g.spd; if (Math.hypot(tx - g.x, tz - g.z) < 1.5) { g.i++; if (g.guard) g.wait = rnd(1.5, 3.5); } }
        if (g.cd <= 0 && S.inv <= 0 && !S.veh && sees(g)) { g.st = 'alert'; g.t = .9; SFX.roar(); S.shake = .5; toast('😱 ' + MDM.NAMES[g.kind] + ' hat dich gesehen! Versteck dich unter Möbeln!', 2.6); }
      } else if (g.st === 'alert') { g.t -= dt; tx = P.x; tz = P.z; if (g.t <= 0) { g.st = 'chase'; g.t = 9; g.lost = 0; } }
      else if (g.st === 'chase') { g.t -= dt; tx = P.x; tz = P.z; spd = g.spd * 1.4; if (!sees(g)) g.lost += dt; else g.lost = 0; if (g.t <= 0 || g.lost > 2.4 || fromHome > leash) { g.st = 'walk'; g.cd = 4; g.i = 0; toast('😮‍💨 ' + MDM.NAMES[g.kind] + ' hat dich verloren', 1.6); } g.sw = (g.sw || 0) - dt; if (d < g.w + 4 && P.y < 10 && g.sw <= 0) { g.st = 'stomp'; g.t = .8; } }
      else if (g.st === 'stomp') { g.t -= dt; tx = P.x; tz = P.z; if (g.t <= 0) { stomp(g); g.st = 'chase'; g.t = 4; g.cd = 2.5; g.sw = 2.6; } }
      if (spd > 0 || g.st !== 'walk') { const dx = tx - g.x, dz = tz - g.z, dd = Math.hypot(dx, dz) || 1; if (spd > 0 && dd > g.w * .6) { g.x += dx / dd * spd * dt; g.z += dz / dd * spd * dt; } let a = Math.atan2(dx, dz) - g.hd; while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; g.hd += a * Math.min(1, dt * 3); }
      else if (g.wait > 0) g.hd += Math.sin(g.look * 1.2) * dt * .9; // Wächter schaut sich um
      g.an += dt * (spd ? spd * .3 : .35); g.m.userData.anim && g.m.userData.anim(g.an);
      const hop = g.st === 'stomp' ? Math.sin(clamp(1 - g.t / .8, 0, 1) * Math.PI) * g.h * .12 : 0;
      g.m.position.set(g.x, hop, g.z); g.m.rotation.y = g.hd; g.sh.position.set(g.x, .05, g.z);
      // massiver Körper: man kommt nicht hindurch
      if (S.inv <= 0 && !S.veh && P.y < g.h * .5 && Math.hypot(P.x - g.x, P.z - g.z) < g.w * 1.15 + .6) { hurt(g.x, g.z, MDM.NAMES[g.kind] || 'Riese'); g.st = 'walk'; g.cd = 3; }
      B.x0 = g.x - g.w; B.x1 = g.x + g.w; B.z0 = g.z - g.w; B.z1 = g.z + g.w; B.y0 = 0; B.y1 = g.h * .9;
      if (spd > 0) { g.stepT -= dt; if (g.stepT <= 0) { g.stepT = clamp(g.h / 40, .45, 1.1); if (d < 70) { SFX.thud(clamp(.5 - d / 140, .05, .45)); S.shake = Math.max(S.shake, clamp(.35 - d / 120, 0, .3)); } } }
    }
  }
  function stomp(g) {
    SFX.thud(.8); S.shake = 1; const d = Math.hypot(P.x - g.x, P.z - g.z);
    if (P.y < 10 && !covered(P.x, P.y, P.z)) { if (d < g.w + 4.5) hurt(g.x, g.z, MDM.NAMES[g.kind]); else if (d < g.w + 14 && P.ground) { const k = 1 - (d - g.w - 4.5) / 9.5; P.vx = (P.x - g.x) / d * 14 * k; P.vz = (P.z - g.z) / d * 14 * k; P.vy = 6 * k; P.ground = false; P.climb = null; toast('💥 Die Druckwelle schleudert dich weg!', 1.4); } }
  }
  function hurt(fx, fz, who) {
    if (S.inv > 0) return; S.hearts--; S.inv = 1.6; SFX.hurt(); S.shake = .6; const dx = P.x - fx, dz = P.z - fz, d = Math.hypot(dx, dz) || 1; P.vx = dx / d * 12; P.vz = dz / d * 12; P.vy = 7; P.ground = false; P.climb = null;
    $('dmg').classList.remove('on'); void $('dmg').offsetWidth; $('dmg').classList.add('on');
    if (S.hearts <= 0) { const lost = Math.floor(SV.coins * .1); SV.coins -= lost; toast(`💫 ${who || 'Autsch'}! Du wachst in der Nähe wieder auf. −${lost} 🪙`, 3.4); fade(() => respawn()); }
  }
  function respawn() { const r = GM.ROOMS.find((q) => q.id === SV.cp) || GM.ROOMS[0]; P.x = r.sp[0]; P.z = r.sp[1]; P.y = 0; P.vx = P.vz = P.vy = 0; P.climb = P.mantle = P.zip = null; S.hearts = maxHearts(); S.inv = 2; for (const g of GIANTS) { g.st = 'walk'; g.cd = 6; g.x = g.home[0]; g.z = g.home[1]; g.i = 1; } if (S.veh) exitVeh(); }
  // ---------- Spieler-Physik ----------
  function stepPlayer(dt, inp) {
    if (P.zip) { const z = P.zip; z.t += dt / z.dur; const u = Math.min(1, z.t), e = u * u * (3 - 2 * u); P.x = lerp(z.x0, z.x1, e); P.z = lerp(z.z0, z.z1, e); P.y = lerp(z.y0, z.y1, e) + Math.sin(u * Math.PI) * 2; rope.visible = true; rope.geometry.setFromPoints([new T.Vector3(P.x, P.y + 1.2, P.z), new T.Vector3(z.x1, z.y1, z.z1)]); if (u >= 1) { P.zip = null; rope.visible = false; P.y = z.y1; P.vy = 0; P.vx = P.vz = 0; P.ground = true; SFX.land(3); } return; }
    if (P.mantle) { const m = P.mantle; m.t += dt / m.dur; const u = Math.min(1, m.t); P.y = lerp(m.y0, m.y1, Math.min(1, u / .6)); const v = clamp((u - .45) / .55, 0, 1); P.x = lerp(m.x0, m.x1, v); P.z = lerp(m.z0, m.z1, v); if (u >= 1) { P.mantle = null; P.ground = true; P.vy = 0; P.vx = P.vz = 0; } return; }
    const cs = Math.sin(CAM.yaw), cc = Math.cos(CAM.yaw); let wx = -cs * -inp.my + cc * inp.mx, wz = -cc * -inp.my - cs * inp.mx; const wl = Math.hypot(wx, wz); if (wl > 1) { wx /= wl; wz /= wl; }
    const inWater = GM.pond && Math.hypot(P.x - GM.pond.x, P.z - GM.pond.z) < GM.pond.r && P.y < .5;
    const spd = (inp.run ? 10 : 6.4) * (SV.up.turbo ? 1.18 : 1) * (inWater ? .45 : 1);
    if (P.climb) {
      const c = P.climb; P.vx = P.vz = 0; const push = -(wx * c.nx + wz * c.nz);
      if (jumpEdge) { P.climb = null; P.vx = c.nx * 5; P.vz = c.nz * 5; P.vy = 6.5; SFX.jump(); }
      else if (inp.my > .3 && push < .2) { P.climb = null; }
      else { if (push > .3 || inp.my < -.3) { P.y += 4.2 * dt; P.walkT += dt * 6; if (Math.random() < dt * 4) SFX.step(); } P.vy = 0;
        const b = c.b; const cx = clamp(P.x, b.x0, b.x1), cz = clamp(P.z, b.z0, b.z1); if (Math.hypot(P.x - cx, P.z - cz) > PR + .35) P.climb = null;
        if (P.climb && P.y >= b.y1 - .35) { const tx = P.x - c.nx * 1.3, tz = P.z - c.nz * 1.3; const g = groundAt(tx, tz, PR, b.y1 + 2.2); if (g.h >= b.y1 - .7 && free(tx, tz, PR, g.h + .05, g.h + PH)) { P.climb = null; P.mantle = { t: 0, dur: .4, x0: P.x, y0: P.y, z0: P.z, x1: tx, y1: g.h, z1: tz }; } else P.y = b.y1 - .35; }
        if (P.climb && !free(P.x, P.z, PR * .8, P.y + PH - .1, P.y + PH + .1)) P.y -= 4.2 * dt; }
      if (P.climb) return;
    }
    const acc = P.ground ? 14 : 3.2; P.vx += (wx * spd - P.vx) * Math.min(1, dt * acc); P.vz += (wz * spd - P.vz) * Math.min(1, dt * acc);
    if (wl > .1) { let a = Math.atan2(wx, wz) - P.face; while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; P.face += a * Math.min(1, dt * 12); }
    if (jumpEdge && (P.ground || P.coyote > 0)) { P.vy = jumpV(); P.ground = false; P.coyote = 0; SFX.jump(); }
    P.vy -= G * dt; if (P.vy < -40) P.vy = -40;
    const oy = P.y; P.y += P.vy * dt;
    // Kopf an Decke
    if (P.vy > 0) for (const b of GM.near(P.x, P.z, PR + 1)) { if (b.y0 >= oy + PH - .05 && b.y0 < P.y + PH && P.x > b.x0 - PR * .7 && P.x < b.x1 + PR * .7 && P.z > b.z0 - PR * .7 && P.z < b.z1 + PR * .7) { P.y = b.y0 - PH; P.vy = 0; } }
    P.x += P.vx * dt; P.z += P.vz * dt;
    const hits = collideXZ(P, PR, P.y, PH, P.ground ? STEP : .15, P.ground);
    // Boden
    const g = groundAt(P.x, P.z, PR, Math.max(oy, P.y) + (P.ground ? STEP : .05));
    const wasG = P.ground;
    if (P.vy <= 0 && (P.y <= g.h || (wasG && P.y - g.h < .75))) {
      if (!wasG) { const v = -P.vy; if (v > 4) SFX.land(v); if (g.b && g.b.tag === 'tramp' && v > 2) { P.y = g.h; P.vy = 17; SFX.boing(); return; } if (v > 26) hurt(P.x + .1, P.z, 'Zu tief gefallen'); }
      P.y = g.h; P.vy = 0; P.ground = true; P.sup = g.b; P.coyote = .12;
    } else { if (wasG) P.coyote = .12; P.ground = false; P.coyote = (P.coyote || 0) - dt; P.sup = null; }
    if (P.ground && P.sup && P.sup.tag === 'tramp') { P.vy = 15; P.ground = false; SFX.boing(); }
    if (P.ground && P.sup && P.sup.hot && P.y >= P.sup.y1 - .01) { const s = P.sup; hurt(P.x < (s.x0 + s.x1) / 2 ? s.x1 + 6 : s.x0 - 6, P.z, 'Die Herdplatte ist heiß'); P.vy = 9; P.ground = false; toast('🔥 HEISS! Bau eine Brücke darüber (Taste 1)!', 2.4); }
    if (inWater && Math.random() < dt * 2 && wl > .1) SFX.splash();
    // Klettern / Hochziehen
    for (const h of hits) {
      const push = -(wx * h.nx + wz * h.nz); if (push < .45) continue; const b = h.b;
      if (b.climb && P.y < b.y1 - .5) { P.climb = { b, nx: h.nx, nz: h.nz }; P.vy = 0; P.vx = P.vz = 0; break; }
      const dh = b.y1 - P.y; const reach = P.ground ? 1.05 : 1.95;
      if (dh > STEP - .05 && dh <= reach && !P.mantle) { const tx = P.x - h.nx * (PR + .5), tz = P.z - h.nz * (PR + .5); const gg = groundAt(tx, tz, PR * .6, b.y1 + .05); if (Math.abs(gg.h - b.y1) < .1 && free(tx, tz, PR, b.y1 + .05, b.y1 + PH)) { P.mantle = { t: 0, dur: P.ground ? .22 : .38, x0: P.x, y0: P.y, z0: P.z, x1: tx, y1: b.y1, z1: tz }; P.vy = 0; P.vx = P.vz = 0; break; } }
    }
    if (P.ground && wl > .1) { P.walkT += dt * Math.hypot(P.vx, P.vz) * 1.4; if (Math.floor(P.walkT / Math.PI) !== P.lastStep) { P.lastStep = Math.floor(P.walkT / Math.PI); SFX.step(); } }
    if (P.y < -10) respawn();
  }
  function animPlayer(dt) {
    const u = PM.userData, sp = Math.hypot(P.vx, P.vz); PM.position.set(P.x, P.y, P.z); PM.rotation.y = P.face;
    if (P.climb) { PM.rotation.y = Math.atan2(-P.climb.nx, -P.climb.nz); const s = Math.sin(P.walkT); u.armL.rotation.x = -2.6 + s * .4; u.armR.rotation.x = -2.6 - s * .4; u.legL.rotation.x = -.4 + s * .4; u.legR.rotation.x = -.4 - s * .4; }
    else if (P.mantle || P.zip) { u.armL.rotation.x = u.armR.rotation.x = -2.8; u.legL.rotation.x = -.8; u.legR.rotation.x = .2; }
    else if (!P.ground) { u.armL.rotation.x = u.armR.rotation.x = -2.2; u.legL.rotation.x = -.6; u.legR.rotation.x = .3; }
    else { const s = Math.sin(P.walkT) * Math.min(1, sp / 5) * .9; u.legL.rotation.x = s; u.legR.rotation.x = -s; u.armL.rotation.x = -s * .8; u.armR.rotation.x = s * .8; u.body.position.y = 1.1 + Math.abs(Math.cos(P.walkT)) * .04 * Math.min(1, sp / 5); }
    PM.visible = !S.veh && S.camMode !== 2 && !(S.inv > 0 && Math.floor(S.t * 12) % 2 === 0 && S.hearts > 0);
    const gh = groundAt(P.x, P.z, .2, P.y + .1).h; blob.position.set(P.x, gh + .03, P.z); blob.visible = !S.veh; blob.material.opacity = clamp(.35 - (P.y - gh) * .04, .05, .35);
  }
  // ---------- Kamera (ohne Clipping) ----------
  const camT = new T.Vector3(); let camInit = false;
  function updateCamera(dt) {
    const tgt = S.veh ? new T.Vector3(S.veh.x, S.veh.y + (S.veh.id === 'truck' ? 2.6 : 1.4), S.veh.z) : new T.Vector3(P.x, P.y + (S.camMode === 2 ? 1.62 : 1.45), P.z);
    if (!camInit) { camT.copy(tgt); camInit = true; } camT.lerp(tgt, Math.min(1, dt * (S.camMode === 2 ? 30 : 14)));
    if (S.veh) { let a = (S.veh.h) - CAM.yaw; while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; if (!mouseLook && TL.id === null && !dragging) CAM.yaw += a * Math.min(1, dt * 2.5); }
    const want = S.camMode === 2 && !S.veh ? 0 : S.veh ? (S.veh.id === 'truck' ? 9 : 7) : S.camMode === 1 ? CAM.dist * 2.1 : CAM.dist;
    const cp = Math.cos(CAM.pitch), dir = new T.Vector3(Math.sin(CAM.yaw) * cp, Math.sin(CAM.pitch), Math.cos(CAM.yaw) * cp);
    let dist = want;
    if (want > 0) {
      const ex = camT.x + dir.x * want, ey = camT.y + dir.y * want, ez = camT.z + dir.z * want;
      const list = GM.near((camT.x + ex) / 2, (camT.z + ez) / 2, want / 2 + 2); const near = []; for (const b of list) { if (b.tag === 'drawer' || b.tag === 'giant') continue; near.push({ x0: b.x0 - .25, y0: b.y0 - .25, z0: b.z0 - .25, x1: b.x1 + .25, y1: b.y1 + .25, z1: b.z1 + .25 }); }
      const t = segBlock(camT.x, camT.y, camT.z, ex, ey, ez, near); dist = Math.max(.35, want * t - .15);
    }
    CAM.cur = dist < CAM.cur ? dist : lerp(CAM.cur, dist, Math.min(1, dt * 4));
    const sh = S.shake * .25; camera.position.set(camT.x + dir.x * CAM.cur + rnd(-sh, sh), camT.y + dir.y * CAM.cur + rnd(-sh, sh), camT.z + dir.z * CAM.cur + rnd(-sh, sh));
    if (camera.position.y < .3) camera.position.y = .3;
    if (S.camMode === 2 && !S.veh) { camera.rotation.set(-CAM.pitch, CAM.yaw, 0, 'YXZ'); P.face = CAM.yaw + Math.PI; }
    else camera.lookAt(camT.x, camT.y + .15, camT.z);
    $('cross').classList.toggle('hide', !(SV.tools.haken && S.camMode !== 1));
  }
  // ---------- Animation der Welt ----------
  function animWorld(dt) {
    for (const d of GM.movers) { d.open += (d.want - d.open) * Math.min(1, dt * 6); const o = d.open * d.len * d.dir; const b = d.b; if (d.axis === 'x') { b.x0 = d.base.x0 + o; b.x1 = d.base.x1 + o; d.g.position.x = (b.x0 + b.x1) / 2; } else { b.z0 = d.base.z0 + o; b.z1 = d.base.z1 + o; d.g.position.z = (b.z0 + b.z1) / 2; }
      const c = d.content; if (c && !SV.taken[c.uid]) { if (d.open > .6 && c.hidden) { c.hidden = false; c.m.visible = true; toast('✨ In der Schublade liegt etwas!', 1.8); } if (!c.hidden) { c.x = (b.x0 + b.x1) / 2; c.z = (b.z0 + b.z1) / 2; c.y = b.y1; c.m.position.set(c.x, c.y + .5, c.z); c.m.rotation.y += dt; } } }
    if (GM.train) { const a = S.t * .5; GM.train.position.set(300 + Math.cos(a) * 18.2, 0, 5 + Math.sin(a) * 14); GM.train.rotation.y = -a; }
    for (const r of GM.hotRings || []) r.material.color.setHSL(.03, 1, .45 + Math.sin(S.t * 4) * .08);
    if (GM.tvScreen) GM.tvScreen.material.color.setHSL((S.t * .05) % 1, .5, .25 + Math.random() * .04);
    for (const dc of GM.deco) { if (dc.type === 'duck') { dc.m.position.y = 1.7 + Math.sin(S.t * 1.5 + dc.ph) * .08; dc.m.rotation.y = Math.sin(S.t * .3 + dc.ph) * .6; } else if (dc.type === 'flower') dc.m.rotation.z = Math.sin(S.t * .8 + dc.ph) * .05; else if (dc.type === 'cat' && dc.m.userData.anim) dc.m.userData.anim(S.t * .2); }
    if (GM.flap) { const d = Math.hypot(P.x + 76, P.z - 60); GM.flap.rotation.x = d < 3 ? (P.z > 60 ? -1 : 1) * (1 - d / 3) : 0; }
    if (GM.plush) GM.plush.m.scale.setScalar(9 + Math.sin(S.t * 1.2) * .12);
    if (GM.device) GM.device.tip.material.color.setHSL(.5, 1, .4 + SV.parts.length * .06 + Math.sin(S.t * 3) * .05);
    if (S.target) { BEAC.visible = true; const [x, y, z] = S.target; const d = Math.hypot(x - P.x, z - P.z); BEAC.visible = d > 3; BEAC.position.set(x, y + 3 + Math.sin(S.t * 3) * .3, z); BEAC.userData.a.rotation.y += dt * 2; BEAC.userData.ring.position.y = -2.8; const sc = clamp(d / 25, 1, 3); BEAC.scale.setScalar(sc); } else BEAC.visible = false;
  }
  // ---------- HUD ----------
  function hud() {
    $('coins').textContent = SV.coins; $('parts').textContent = SV.parts.length + '/6'; $('figs').textContent = SV.figs.length + '/15';
    $('hearts').textContent = '❤️'.repeat(Math.max(0, S.hearts)) + '🖤'.repeat(Math.max(0, maxHearts() - S.hearts));
    const inv = []; for (const k of ['bruecke', 'rampe', 'tramp']) inv.push(`<div class="slot${SV.build[k] ? '' : ' off'}"><i>${BUILD[k].icon}</i><b>${SV.build[k] || 0}</b><small>${{ bruecke: 1, rampe: 2, tramp: 3 }[k]}</small></div>`);
    inv.push(`<div class="slot${SV.tools.haken ? '' : ' off'}"><i>🪝</i><small>G</small></div>`);
    const html = inv.join(''); if ($('inv').innerHTML !== html) $('inv').innerHTML = html;
  }
  // ---------- Hauptschleife ----------
  let last = performance.now();
  function loop(now) {
    requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    if (S.state === 'play') {
      S.t += dt; S.inv = Math.max(0, S.inv - dt); S.plushT -= dt;
      let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + TJ.dx, my = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + TJ.dy;
      const inp = { mx: clamp(mx, -1, 1), my: clamp(my, -1, 1), run: keys.ShiftLeft || keys.ShiftRight };
      if (S.veh) { stepVeh(S.veh, dt, inp); P.x = S.veh.x; P.y = S.veh.y; P.z = S.veh.z; engine(true, S.veh.spd); } else stepPlayer(dt, inp);
      for (const v of VEH) if (v !== S.veh) stepVeh(v, dt, null);
      stepDyn(dt); updateGiants(dt); updateObby(dt); collect(dt); updatePlace(); updateInteract(); missions();
      const r = GM.roomAt(P.x, P.z); if (r && r !== S.room) { if (S.room) banner(r.n); S.room = r; SV.cp = r.id; }
      if (P.y >= 4.4 && P.x < -79 && P.z > 15 && P.z < 45) SV.flags.sofa = 1;
      S.saveT -= dt; if (S.saveT <= 0) { S.saveT = 4; save(); }
      music(dt); hud();
    } else if (S.state === 'final') runFinal(dt);
    else if (S.state === 'menu') { S.t += dt; CAM.yaw += dt * .06; CAM.pitch = .18; }
    jumpEdge = false; useEdge = false; S.toastT -= dt; if (S.toastT <= 0) $('toast').classList.remove('on');
    S.shake = Math.max(0, S.shake - dt * 1.5);
    dayNight(S.state === 'play' ? dt : 0); animWorld(dt); if (S.state !== 'final') animPlayer(dt); updateCamera(dt);
    R.render(scene, camera);
  }
  // ---------- Finale ----------
  function startFinal() { SV.flags.grown = 1; S.state = 'final'; S.finalT = 0; SFX.win(); $('hud').classList.add('hide'); if (document.exitPointerLock) document.exitPointerLock(); save(); }
  function runFinal(dt) {
    S.finalT += dt; const t = S.finalT; CAM.yaw += dt * .5; CAM.pitch = .2; const sc = 1 + Math.min(1, Math.max(0, (t - 1.5) / 3)) ** 2 * 7;
    PM.visible = true; PM.position.set(P.x, P.y, P.z); PM.scale.setScalar(sc); CAM.dist = 4.4 * sc; if (t > 1.4 && t < 1.6) { $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on'); S.shake = 1; SFX.thud(.8); }
    if (t > 5 && $('final').classList.contains('hide')) { $('final').classList.remove('hide'); SV.coins += 1000; save(); }
  }
  $('fGo').onclick = () => { $('final').classList.add('hide'); PM.scale.setScalar(1); CAM.dist = 4.4; S.state = 'play'; $('hud').classList.remove('hide'); toast('Winzig ist doch eigentlich ganz cool …', 3); };
  // ---------- Menüs ----------
  function showMenu() { S.state = 'menu'; $('menu').classList.remove('hide'); $('hud').classList.add('hide'); $('pause').classList.add('hide'); $('mProg').textContent = SV.mis > 0 || SV.got > 0 ? `Mission ${SV.mis + 1}/${MIS.length} · ${SV.parts.length}/6 Teile · ${SV.coins} 🪙` : 'Du bist 2 cm groß. Das Haus ist riesig.'; $('bPlay').textContent = SV.mis > 0 || SV.got > 0 ? '▶ WEITERSPIELEN' : '▶ SPIELEN'; if (document.exitPointerLock) document.exitPointerLock(); engine(false); }
  function play() {
    initAudio(); $('menu').classList.add('hide'); $('hud').classList.remove('hide'); S.state = 'play'; S.hearts = maxHearts(); S.inv = 1.5;
    if (SV.pos && SV.pos.y < 40) { P.x = SV.pos.x; P.y = SV.pos.y; P.z = SV.pos.z; } else { P.x = GM.spawn.x; P.y = 0; P.z = GM.spawn.z; }
    if (!SV.intro) { SV.intro = 1; toast('Du wurdest geschrumpft! WASD laufen · Leertaste springen · gegen Kanten springen + W = hochziehen', 6); }
    if (!isTouch) try { canvas.requestPointerLock(); } catch (e) { /* egal */ }
    last = performance.now();
  }
  function pause() { if (S.state !== 'play') return; S.state = 'pause'; $('pause').classList.remove('hide'); if (document.exitPointerLock) document.exitPointerLock(); engine(false); save(); }
  function resume() { $('pause').classList.add('hide'); $('shop').classList.add('hide'); $('set').classList.add('hide'); S.state = 'play'; last = performance.now(); if (!isTouch) try { canvas.requestPointerLock(); } catch (e) { /* egal */ } }
  $('bPlay').onclick = play;
  $('bNew').onclick = () => { if ((SV.got > 0 || SV.mis > 0) && !confirm('Wirklich neu anfangen? Dein Fortschritt geht verloren (gekaufte Outfits bleiben).')) return; const keep = { skins: SV.skins, skin: SV.skin, set: SV.set, adv: SV.adv }; localStorage.removeItem(KEY); SV = Object.assign(DEF(), keep); location.reload(); };
  $('bShop').onclick = () => openShop(); $('bSet').onclick = () => openSet(); $('bHelp').onclick = () => $('help').classList.remove('hide');
  $('pRes').onclick = resume; $('pMenu').onclick = () => { save(); showMenu(); }; $('pShop').onclick = () => openShop(); $('pSet').onclick = () => openSet();
  document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => { b.closest('.panel').classList.add('hide'); if (S.state === 'shop') { S.state = 'play'; resume(); } }; });
  // Spielzeugkiste (Shop)
  const UPS = [['sprung', '🦘 Sprungfedern', 'Springe viel höher', 150], ['turbo', '👟 Turbo-Sneaker', '+18 % Tempo, auch im Auto', 200], ['magnet', '🧲 Münzmagnet', 'Münzen fliegen zu dir', 250], ['herz', '❤️ Extra-Herz', '4 statt 3 Herzen', 300]];
  function openShop() {
    if (S.state === 'play') { S.state = 'shop'; if (document.exitPointerLock) document.exitPointerLock(); }
    const el = $('shopL'); el.innerHTML = '';
    const sec = (t) => { const h = document.createElement('h3'); h.textContent = t; el.appendChild(h); };
    sec('Upgrades');
    for (const [id, n, d, pr] of UPS) { const has = SV.up[id]; const b = document.createElement('button'); b.className = 'si' + (has ? ' own' : ''); b.innerHTML = `<b>${n}</b><span>${d}</span><em>${has ? '✓ gekauft' : pr + ' 🪙'}</em>`; b.onclick = () => { if (has) return; if (SV.coins < pr) { SFX.deny(); toast('Zu wenig Münzen', 1.5); return; } SV.coins -= pr; SV.up[id] = 1; if (id === 'herz') S.hearts = maxHearts(); SFX.part(); save(); openShop(); }; el.appendChild(b); }
    sec('Outfits');
    for (const id in SKINS) { const s = SKINS[id]; const own = SV.skins.includes(id); if (s.adv && !own) continue; const b = document.createElement('button'); b.className = 'si' + (own ? ' own' : '') + (SV.skin === id ? ' eq' : ''); b.innerHTML = `<b>${s.adv ? '🎄 ' : ''}${s.n}</b><span>${SV.skin === id ? 'angezogen' : own ? 'antippen zum Anziehen' : ''}</span><em>${own ? '' : s.price + ' 🪙'}</em>`; b.onclick = () => { if (!own) { if (SV.coins < s.price) { SFX.deny(); toast('Zu wenig Münzen', 1.5); return; } SV.coins -= s.price; SV.skins.push(id); SFX.part(); } setSkin(id); openShop(); }; el.appendChild(b); }
    $('shopC').textContent = SV.coins + ' 🪙'; $('shop').classList.remove('hide');
  }
  function openSet() {
    $('set').classList.remove('hide'); const q = $('sQ'), se = $('sSens'), v = $('sVol'), f = $('sFov');
    q.value = SV.set.q; se.value = SV.set.sens; v.value = SV.set.vol; f.value = SV.set.fov;
    q.onchange = () => { SV.set.q = +q.value; save(); R.setPixelRatio(Math.min(devicePixelRatio || 1, SV.set.q > 1 ? 2 : SV.set.q > 0 ? 1.25 : .8)); resize(); };
    se.oninput = () => { SV.set.sens = +se.value; save(); }; v.oninput = () => { SV.set.vol = +v.value; if (MV) MV.gain.value = SV.set.vol; save(); }; f.oninput = () => { SV.set.fov = +f.value; camera.fov = SV.set.fov; camera.updateProjectionMatrix(); save(); };
  }
  $('pause').addEventListener('click', (e) => { if (e.target.id === 'pause') resume(); });
  // ---------- API für Adventskalender ----------
  const ADV = [{ id: 'santa', n: 'Weihnachtswichtel' }, { id: 'walrossk', n: 'Walross-Kostüm' }, { id: 'lebkuchen', n: 'Lebkuchen-Winzling' }, { id: 'rentier', n: 'Rentier' }, { id: 'gold', n: 'Goldener Winzling' }];
  window.GIANT = { ADV, getCoins: () => SV.coins, addCoins: (n) => { SV.coins += n; save(); }, grant: (id) => { if (!SV.skins.includes(id)) SV.skins.push(id); save(); }, equip: (id) => setSkin(id), equipped: () => SV.skin, owns: (id) => SV.skins.includes(id), pause: () => { if (S.state === 'play') pause(); } };
  if (DEBUG) window.GMD = { S, P, SV, GIANTS, VEH, PLACED, play, craft, startPlace, confirmPlace, grapple, stepPlayer, CAM, missions, MIS, startFinal, groundAt, setT: (t) => { SV.time = t; } };
  showMenu(); requestAnimationFrame(loop);
})();
