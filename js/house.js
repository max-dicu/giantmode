'use strict';
// GIANT MODE – das riesige Haus. Einheiten: Spieler = 1,8 hoch; 10 Einheiten = 1 echter Meter.
// GM.build(scene) baut Räume, Möbel, Kollisionsboxen, Sammelobjekte, Riesen-Wege.
(function () {
  const T = THREE;
  const GM = window.GM = { gb: [], solids: [], dyn: [], movers: [], ramps: [], items: [], coins: [], figs: [], parts: [], lamps: [], deco: [], H: 26 };
  const H = 26, CELL = 10, hash = new Map();
  function addHash(b) { for (let i = Math.floor(b.x0 / CELL); i <= Math.floor(b.x1 / CELL); i++) for (let j = Math.floor(b.z0 / CELL); j <= Math.floor(b.z1 / CELL); j++) { const k = i * 1000 + j; let a = hash.get(k); if (!a) hash.set(k, a = []); a.push(b); } }
  function delHash(b) { hash.forEach((a) => { const i = a.indexOf(b); if (i >= 0) a.splice(i, 1); }); }
  GM.near = (x, z, r) => {
    const out = new Set();
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) { const a = hash.get(i * 1000 + j); if (a) for (const b of a) out.add(b); }
    for (const d of GM.dyn) out.add(d.b); for (const m of GM.movers) out.add(m.b); for (const g of GM.gb) out.add(g);
    return out;
  };
  // ---------- Zufall mit Startwert (Münzen liegen immer gleich) ----------
  let seed = 7331; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const R = (a, b) => a + rnd() * (b - a);
  // ---------- Texturen ----------
  function tex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; }
  const noise = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
  const TX = {
    parquet: tex(256, 256, (g) => { for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) { const l = 52 + Math.random() * 16; g.fillStyle = `hsl(28,45%,${l}%)`; const off = r % 2 ? 64 : 0; g.fillRect(c * 128 + off - (c && off ? 256 : 0), r * 32, 128, 32); g.fillRect(c * 128 + off, r * 32, 128, 32); } for (let r = 0; r < 8; r++) { g.fillStyle = 'rgba(60,30,10,.5)'; g.fillRect(0, r * 32, 256, 1.5); for (let c = 0; c < 3; c++) g.fillRect(c * 128 + (r % 2 ? 64 : 0), r * 32, 1.5, 32); } g.strokeStyle = 'rgba(90,50,20,.18)'; for (let i = 0; i < 60; i++) { g.beginPath(); const y = Math.random() * 256; g.moveTo(0, y); g.bezierCurveTo(80, y + 4, 160, y - 4, 256, y + 2); g.stroke(); } }),
    tiles: tex(128, 128, (g) => { g.fillStyle = '#e8ecef'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#c4ccd2'; for (let i = 0; i < 4; i++) { g.fillRect(i * 32, 0, 2, 128); g.fillRect(0, i * 32, 128, 2); } noise(g, 128, 128, 300, .05); }),
    checker: tex(128, 128, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#2e3a48' : '#e9e4d8'; g.fillRect(i * 32, j * 32, 32, 32); } noise(g, 128, 128, 400, .06); }),
    carpet: tex(128, 128, (g) => { g.fillStyle = '#8a2b3a'; g.fillRect(0, 0, 128, 128); noise(g, 128, 128, 3000, .15); g.strokeStyle = '#e2b860'; g.lineWidth = 3; g.strokeRect(8, 8, 112, 112); g.strokeStyle = '#2a3a6a'; g.strokeRect(18, 18, 92, 92); }),
    rugBlue: tex(64, 64, (g) => { g.fillStyle = '#3a6ab0'; g.fillRect(0, 0, 64, 64); noise(g, 64, 64, 1200, .18); }),
    wallLiving: tex(128, 128, (g) => { g.fillStyle = '#e9dcc4'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(180,140,90,.25)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) { g.beginPath(); g.arc(i * 16 + 8, j * 16 + 8, 3, 0, 7); g.fill(); } }),
    wallKitchen: tex(64, 64, (g) => { g.fillStyle = '#d7ead9'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(80,140,90,.18)'; g.fillRect(0, 0, 64, 2); g.fillRect(0, 0, 2, 64); }),
    wallHall: tex(64, 64, (g) => { g.fillStyle = '#e4e2dc'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(120,120,140,.14)'; for (let i = 0; i < 4; i++) g.fillRect(i * 16, 0, 6, 64); }),
    wallBed: tex(128, 128, (g) => { g.fillStyle = '#2d4a80'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#ffe28a'; for (let i = 0; i < 14; i++) { const x = Math.random() * 128, y = Math.random() * 128, r = 2 + Math.random() * 3; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, rr = k % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } }),
    wallBath: tex(64, 64, (g) => { g.fillStyle = '#d9f0f6'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#a8cdd8'; g.fillRect(0, 31, 64, 2); g.fillRect(31, 0, 2, 64); }),
    concrete: tex(128, 128, (g) => { g.fillStyle = '#8a8c90'; g.fillRect(0, 0, 128, 128); noise(g, 128, 128, 5000, .12); g.strokeStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.moveTo(10, 0); g.lineTo(40, 70); g.lineTo(30, 128); g.stroke(); }),
    outside: tex(64, 64, (g) => { g.fillStyle = '#b8563e'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#d8d0c4'; for (let r = 0; r < 4; r++) { g.fillRect(0, r * 16, 64, 2); for (let c = 0; c < 2; c++) g.fillRect(c * 32 + (r % 2 ? 16 : 0), r * 16, 2, 16); } noise(g, 64, 64, 400, .1); }),
    grass: tex(128, 128, (g) => { g.fillStyle = '#4e8a32'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 1600; i++) { g.fillStyle = `hsl(${90 + Math.random() * 30},${45 + Math.random() * 20}%,${25 + Math.random() * 25}%)`; g.fillRect(Math.random() * 128, Math.random() * 128, 1, 3 + Math.random() * 4); } }),
    sand: tex(64, 64, (g) => { g.fillStyle = '#e3cc8e'; g.fillRect(0, 0, 64, 64); noise(g, 64, 64, 1500, .2); }),
    wood: tex(128, 128, (g) => { g.fillStyle = '#9a6a3e'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(60,30,10,.3)'; for (let i = 0; i < 40; i++) { g.beginPath(); const y = Math.random() * 128; g.moveTo(0, y); g.bezierCurveTo(40, y + 6, 90, y - 6, 128, y); g.stroke(); } }),
    woodLight: tex(128, 128, (g) => { g.fillStyle = '#d8b884'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(120,80,30,.25)'; for (let i = 0; i < 40; i++) { g.beginPath(); const y = Math.random() * 128; g.moveTo(0, y); g.bezierCurveTo(40, y + 5, 90, y - 5, 128, y); g.stroke(); } }),
    fabric: tex(64, 64, (g) => { g.fillStyle = '#4a6a8a'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 64; i += 4) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(i, 0, 2, 64); g.fillRect(0, i, 64, 2); } }),
    blanket: tex(64, 64, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e86a5a' : '#fff1d6'; g.fillRect(i * 16, j * 16, 16, 16); } }),
    metal: tex(64, 64, (g) => { const gr = g.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, '#c8ccd2'); gr.addColorStop(1, '#8a9098'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); noise(g, 64, 64, 300, .08); }),
    books: tex(128, 64, (g) => { let x = 0; while (x < 128) { const w = 6 + Math.random() * 10; g.fillStyle = `hsl(${Math.random() * 360},45%,${30 + Math.random() * 25}%)`; g.fillRect(x, 64 - (44 + Math.random() * 20), w - 1, 64); g.fillStyle = 'rgba(255,230,160,.6)'; g.fillRect(x + 1, 20, w - 3, 2); x += w; } }),
  };
  const MATS = {};
  function M(key, color, s, extra) { const k = key + color + s; if (MATS[k]) return MATS[k]; const m = new T.MeshLambertMaterial(Object.assign({ color: color === undefined ? 0xffffff : color }, key ? { map: TX[key] } : {}, extra || {})); m.userData.s = s || 0; return (MATS[k] = m); }
  const C = (c, e) => new T.MeshLambertMaterial(Object.assign({ color: c }, e || {}));
  const geoU = new T.BoxGeometry(1, 1, 1);
  function boxGeo(w, h, d, s) { const g = new T.BoxGeometry(w, h, d); const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / s, uv.getY(i) * dims[f][1] / s); } return g; }
  let scene = null;
  function mesh(x0, y0, z0, x1, y1, z1, m, par) {
    const w = x1 - x0, h = y1 - y0, d = z1 - z0; const s = Array.isArray(m) ? m.reduce((a, q) => a || q.userData.s, 0) : m.userData.s;
    const o = s ? new T.Mesh(boxGeo(w, h, d, s), m) : new T.Mesh(geoU, m); if (!s) o.scale.set(w, h, d);
    o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); (par || scene).add(o); return o;
  }
  function B(x0, y0, z0, x1, y1, z1, m, o) { o = o || {}; const me = m ? mesh(x0, y0, z0, x1, y1, z1, m) : null; const b = { x0, y0, z0, x1, y1, z1, climb: !!o.climb, hot: !!o.hot, tag: o.tag || '', mesh: me, top: !!o.top }; if (!o.nocol) { GM.solids.push(b); addHash(b); } return b; }
  GM.addBox = B; GM.delBox = (b) => { const i = GM.solids.indexOf(b); if (i >= 0) GM.solids.splice(i, 1); delHash(b); if (b.mesh) b.mesh.parent.remove(b.mesh); };
  GM.addBoxRaw = (b) => { GM.solids.push(b); addHash(b); };
  function cyl(x, y, z, r, h, m, seg, par) { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, seg || 16), m); o.position.set(x, y + h / 2, z); (par || scene).add(o); return o; }
  const EDGE = C(0xd8d4cc);
  function wallZ(z, x0, x1, gaps, mNeg, mPos) { const mm = [EDGE, EDGE, EDGE, EDGE, mPos, mNeg]; let x = x0; for (const [a, b, t] of (gaps || []).sort((p, q) => p[0] - q[0])) { if (a > x) B(x, 0, z - .5, a, H, z + .5, mm); B(a, t, z - .5, b, H, z + .5, mm); x = b; } if (x < x1) B(x, 0, z - .5, x1, H, z + .5, mm); }
  function wallX(x, z0, z1, gaps, mNeg, mPos) { const mm = [mPos, mNeg, EDGE, EDGE, EDGE, EDGE]; let z = z0; for (const [a, b, t] of (gaps || []).sort((p, q) => p[0] - q[0])) { if (a > z) B(x - .5, 0, z, x + .5, H, a, mm); B(x - .5, t, a, x + .5, H, b, mm); z = b; } if (z < z1) B(x - .5, 0, z, x + .5, H, z1, mm); }
  function floor(x0, z0, x1, z1, m, y) { const g = new T.PlaneGeometry(x1 - x0, z1 - z0); const uv = g.attributes.uv; const s = m.userData.s || 10; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / s, uv.getY(i) * (z1 - z0) / s); const o = new T.Mesh(g, m); o.rotation.x = -Math.PI / 2; o.position.set((x0 + x1) / 2, y || 0, (z0 + z1) / 2); scene.add(o); return o; }
  function ceil(x0, z0, x1, z1, y, c) { const o = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0), C(c || 0xf4f1ea)); o.rotation.x = Math.PI / 2; o.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); scene.add(o); B(x0, y, z0, x1, y + 2, z1, null); }
  // Tisch: Platte + 4 Beine
  function table(x0, z0, x1, z1, h, th, m, mLeg) { B(x0, h - th, z0, x1, h, z1, m, { top: true }); const l = Math.min(1.2, (x1 - x0) * .08); for (const [x, z] of [[x0, z0], [x1 - l, z0], [x0, z1 - l], [x1 - l, z1 - l]]) B(x, 0, z, x + l, h - th, z + l, mLeg || m); }
  function chair(x0, z0, x1, z1, seat, back, side, m) { table(x0, z0, x1, z1, seat, .6, m); if (side === 'z0') B(x0, seat, z0, x1, back, z0 + .7, m); else if (side === 'z1') B(x0, seat, z1 - .7, x1, back, z1, m); else if (side === 'x0') B(x0, seat, z0, x0 + .7, back, z1, m); else B(x1 - .7, seat, z0, x1, back, z1, m); }
  // Fenster: leuchtende Fläche (Himmelsfarbe, wird im Spiel angepasst)
  GM.winMat = new T.MeshBasicMaterial({ color: 0x9fd0ff });
  function windowZ(z, x0, x1, y0, y1, dir) { const o = new T.Mesh(new T.PlaneGeometry(x1 - x0, y1 - y0), GM.winMat); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + dir * .56); if (dir < 0) o.rotation.y = Math.PI; scene.add(o); const fr = C(0xf8f8f8); mesh(x0 - .6, y0 - .6, z + dir * .5 - .3, x1 + .6, y0, z + dir * .5 + .3, fr); mesh(x0 - .6, y1, z + dir * .5 - .3, x1 + .6, y1 + .6, z + dir * .5 + .3, fr); mesh((x0 + x1) / 2 - .3, y0, z + dir * .5 - .2, (x0 + x1) / 2 + .3, y1, z + dir * .5 + .2, fr); B(x0 - .6, y0 - 1.2, Math.min(z + dir * .5, z + dir * 2.2), x1 + .6, y0 - .6, Math.max(z + dir * .5, z + dir * 2.2), fr, { top: true }); }
  function windowX(x, z0, z1, y0, y1, dir) { const o = new T.Mesh(new T.PlaneGeometry(z1 - z0, y1 - y0), GM.winMat); o.position.set(x + dir * .56, (y0 + y1) / 2, (z0 + z1) / 2); o.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(o); const fr = C(0xf8f8f8); mesh(x + dir * .5 - .3, y0 - .6, z0 - .6, x + dir * .5 + .3, y0, z1 + .6, fr); mesh(x + dir * .5 - .3, y1, z0 - .6, x + dir * .5 + .3, y1 + .6, z1 + .6, fr); mesh(x + dir * .5 - .2, y0, (z0 + z1) / 2 - .3, x + dir * .5 + .2, y1, (z0 + z1) / 2 + .3, fr); }
  // Lampe (Raum)
  function lamp(x, y, z, room, col) { const l = new T.PointLight(col || 0xffe2b0, 0, 95, 1.6); l.position.set(x, y, z); scene.add(l); const sh = new T.Mesh(new T.CylinderGeometry(1.2, 2.6, 1.8, 16, 1, true), new T.MeshLambertMaterial({ color: 0xf6efe0, side: T.DoubleSide, emissive: 0x000000 })); sh.position.set(x, y + .9, z); scene.add(sh); mesh(x - .08, y + 1.8, z - .08, x + .08, H, z + .08, C(0x333333)); const bulb = new T.Mesh(new T.SphereGeometry(.5, 10, 8), new T.MeshBasicMaterial({ color: 0x555555 })); bulb.position.set(x, y + .4, z); scene.add(bulb); GM.lamps.push({ l, bulb, sh, room, on: true, base: 1.25 }); }

  // ---------- Objekte zum Einsammeln ----------
  const coinGeo = new T.CylinderGeometry(.45, .45, .12, 18), coinMat = new T.MeshLambertMaterial({ color: 0xffc93a, emissive: 0x6a4a00 });
  function coin(x, y, z) { const m = new T.Mesh(coinGeo, coinMat); m.rotation.z = Math.PI / 2; m.position.set(x, y + .8, z); scene.add(m); GM.coins.push({ id: GM.coins.length, x, y: y + .8, z, m }); }
  const MATNAMES = { stift: 'Bleistift', tape: 'Klebeband', karton: 'Karton', lineal: 'Lineal', faden: 'Zahnseide', klammer: 'Büroklammer', gummi: 'Gummiband' };
  GM.MATNAMES = MATNAMES;
  function matMesh(k) {
    const g = new T.Group();
    if (k === 'stift') { mesh(-1.6, -.18, -.18, 1.4, .18, .18, C(0xffcf2a), g); const tip = new T.Mesh(new T.ConeGeometry(.2, .6, 6), C(0xe8c49a)); tip.rotation.z = -Math.PI / 2; tip.position.x = 1.7; g.add(tip); mesh(-1.9, -.19, -.19, -1.6, .19, .19, C(0xff8aa8), g); }
    else if (k === 'tape') { const t = new T.Mesh(new T.TorusGeometry(.6, .28, 8, 20), C(0xd8e8f0, { transparent: true, opacity: .85 })); t.rotation.x = Math.PI / 2; g.add(t); }
    else if (k === 'karton') { mesh(-1.6, -.1, -1.2, 1.6, .1, 1.2, M('', 0xb98a52), g); }
    else if (k === 'lineal') { mesh(-2.2, -.06, -.35, 2.2, .06, .35, C(0xf2e04a), g); for (let i = 0; i < 9; i++) mesh(-2 + i * .5, .06, .1, -1.95 + i * .5, .08, .35, C(0x222222), g); }
    else if (k === 'faden') { mesh(-.5, -.3, -.35, .5, .3, .35, C(0x6ad8b0), g); mesh(-.3, .3, -.2, .3, .36, .2, C(0xffffff), g); }
    else if (k === 'klammer') { const t = new T.Mesh(new T.TorusGeometry(.5, .06, 6, 16), C(0xc8ccd2)); t.scale.set(1.6, 1, 1); t.rotation.x = Math.PI / 2; g.add(t); }
    else if (k === 'gummi') { const t = new T.Mesh(new T.TorusGeometry(.55, .1, 6, 16), C(0xe23a3a)); t.rotation.x = Math.PI / 2; g.add(t); }
    return g;
  }
  function item(kind, id, x, y, z, extra) { let m = null; if (kind === 'mat') { m = matMesh(id); m.position.set(x, y + .4, z); scene.add(m); } const it = Object.assign({ kind, id, x, y, z, m, uid: kind + ':' + id + ':' + Math.round(x) + ':' + Math.round(z) }, extra || {}); GM.items.push(it); return it; }
  // Teile des Wachstums-Strahls
  const partMat = new T.MeshLambertMaterial({ color: 0x5af0ff, emissive: 0x1a8aa0 });
  function part(n, x, y, z) { const g = new T.Group(); const r = new T.Mesh(new T.TorusGeometry(.7, .18, 8, 20), partMat); g.add(r); const c = new T.Mesh(new T.OctahedronGeometry(.45), new T.MeshBasicMaterial({ color: 0xffffff })); g.add(c); const halo = new T.Mesh(new T.SphereGeometry(1.4, 12, 10), new T.MeshBasicMaterial({ color: 0x5af0ff, transparent: true, opacity: .15, depthWrite: false })); g.add(halo); g.position.set(x, y + 1.3, z); scene.add(g); GM.parts.push({ n, x, y: y + 1.3, z, m: g }); }
  // Monster-Figuren (Sammlung)
  function fig(kind, x, y, z, ry) { if (!window.MDM) return; const g = window.RICHMON && RICHMON.has(kind) ? RICHMON.build(kind) : MDM.build(kind); { const bb = new T.Box3().setFromObject(g); g.scale.setScalar(2.6 / Math.max(.3, bb.max.y - bb.min.y)); } g.position.set(x, y, z); g.rotation.y = ry || 0; scene.add(g); const base = new T.Mesh(new T.CylinderGeometry(.9, 1, .25, 16), C(0x2a2a30)); base.position.set(x, y + .12, z); scene.add(base); g.position.y += .25; GM.figs.push({ kind, x, y, z, m: g }); }
  // Schublade: bewegliche Box
  function drawer(x0, y0, z0, x1, y1, z1, axis, dir, content) {
    const g = new T.Group(); scene.add(g); const w = x1 - x0, h = y1 - y0, d = z1 - z0; const fr = mesh(-w / 2, -h / 2, -d / 2, w / 2, h / 2, d / 2, M('wood', 0xffffff, 6), g); void fr;
    const hd = new T.Mesh(geoU, C(0xd8dce2)); if (axis === 'x') { hd.scale.set(.5, .5, Math.min(3, d * .4)); hd.position.set(dir * (w / 2 + .25), 0, 0); } else { hd.scale.set(Math.min(3, w * .4), .5, .5); hd.position.set(0, 0, dir * (d / 2 + .25)); } g.add(hd);
    g.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const b = { x0, y0, z0, x1, y1, z1, tag: 'drawer', top: true }; const dr = { b, g, axis, dir, open: 0, want: 0, base: { x0, x1, z0, z1 }, len: 3.2, content, x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2 };
    GM.movers.push(dr); item('drawer', GM.movers.length - 1, dr.x + (axis === 'x' ? dir * (w / 2 + .5) : 0), dr.y - .8, dr.z + (axis === 'z' ? dir * (d / 2 + .5) : 0), { dr });
    if (content) { content.inDrawer = dr; }
    return dr;
  }
  // Rampe (statisch oder gebaut): Keil, steigt entlang Achse
  GM.makeRamp = function (x0, z0, x1, z1, axis, dir, hi, mat) {
    const L = axis === 'x' ? x1 - x0 : z1 - z0, W = axis === 'x' ? z1 - z0 : x1 - x0;
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(L, 0); sh.lineTo(L, hi); sh.lineTo(0, 0);
    const geo = new T.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false }); const m = new T.Mesh(geo, mat || M('wood', 0xffffff, 6));
    // Shape liegt in XY (x = Länge, y = Höhe), Extrusion entlang z (Breite)
    if (axis === 'x') { if (dir > 0) { m.position.set(x0, 0, z0); } else { m.rotation.y = Math.PI; m.position.set(x1, 0, z1); } }
    else { if (dir > 0) { m.rotation.y = -Math.PI / 2; m.position.set(x1, 0, z0); } else { m.rotation.y = Math.PI / 2; m.position.set(x0, 0, z1); } }
    scene.add(m); const r = { x0, z0, x1, z1, axis, dir, lo: 0, hi, m }; GM.ramps.push(r); return r;
  };
  GM.rampH = (r, x, z) => { const t = r.axis === 'x' ? (x - r.x0) / (r.x1 - r.x0) : (z - r.z0) / (r.z1 - r.z0); const u = r.dir > 0 ? t : 1 - t; return r.lo + (r.hi - r.lo) * Math.max(0, Math.min(1, u)); };
  // Schiebbare Box (Würfel, Bausteine, Schuhkarton …)
  function dyn(x, z, sx, sy, sz, m, name, y) { const me = mesh(-sx / 2, -sy / 2, -sz / 2, sx / 2, sy / 2, sz / 2, m); const d = { x, y: y || 0, z, hx: sx / 2, hy: sy, hz: sz / 2, vy: 0, mesh: me, name, b: { tag: 'dyn', top: true } }; d.b.dyn = d; GM.dyn.push(d); GM.syncDyn(d); return d; }
  GM.syncDyn = (d) => { const b = d.b; b.x0 = d.x - d.hx; b.x1 = d.x + d.hx; b.z0 = d.z - d.hz; b.z1 = d.z + d.hz; b.y0 = d.y; b.y1 = d.y + d.hy; d.mesh.position.set(d.x, d.y + d.hy / 2, d.z); };
  function diceMat() { const fs = [1, 6, 2, 5, 3, 4].map((n) => { const t = tex(64, 64, (g) => { g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#c0202a'; const P = { 1: [[32, 32]], 2: [[16, 16], [48, 48]], 3: [[14, 14], [32, 32], [50, 50]], 4: [[16, 16], [48, 16], [16, 48], [48, 48]], 5: [[16, 16], [48, 16], [32, 32], [16, 48], [48, 48]], 6: [[16, 14], [48, 14], [16, 32], [48, 32], [16, 50], [48, 50]] }[n]; for (const [x, y] of P) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } }); return new T.MeshLambertMaterial({ map: t }); }); return fs; }
  function blockMat(c) { const t = tex(64, 64, (g) => { g.fillStyle = c; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 0, 64, 4); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 60, 64, 4); }); return new T.MeshLambertMaterial({ map: t }); }
  function lego(x, z, c, y) { const d = dyn(x, z, 3.2, 2, 3.2, blockMat(c), 'Baustein', y); for (const [a, b] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) { const n = new T.Mesh(new T.CylinderGeometry(.45, .45, .35, 12), d.mesh.material); n.position.set(a, 1.15, b); d.mesh.add(n); } return d; }

  GM.ROOMS = [
    { id: 'wohn', n: 'Wohnzimmer', x0: -90, x1: -10, z0: 0, z1: 60, sp: [-60, 8] },
    { id: 'kueche', n: 'Küche', x0: -90, x1: -10, z0: -60, z1: 0, sp: [-50, -10] },
    { id: 'flur', n: 'Flur', x0: -10, x1: 10, z0: -60, z1: 60, sp: [0, 0] },
    { id: 'flur', n: 'Flur', x0: 10, x1: 50, z0: -60, z1: -30, sp: [25, -45] },
    { id: 'bad', n: 'Badezimmer', x0: 10, x1: 50, z0: -30, z1: 0, sp: [20, -14] },
    { id: 'garage', n: 'Garage', x0: 50, x1: 90, z0: -60, z1: 0, sp: [56, -30] },
    { id: 'kinder', n: 'Kinderzimmer', x0: 10, x1: 90, z0: 0, z1: 60, sp: [20, 26] },
    { id: 'garten', n: 'Garten', x0: -110, x1: 110, z0: 60, z1: 160, sp: [-76, 66] },
    { id: 'keller', n: 'Keller', x0: 255, x1: 345, z0: -45, z1: 45, sp: [300, -38] }
  ];
  GM.roomAt = (x, z) => { for (const r of GM.ROOMS) if (x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1) return r; return null; };

  GM.build = function (sc) {
    scene = sc;
    const wl = M('wallLiving', 0xffffff, 12), wk = M('wallKitchen', 0xffffff, 6), wh = M('wallHall', 0xffffff, 8), wb = M('wallBed', 0xffffff, 18), wba = M('wallBath', 0xffffff, 5), wg = M('concrete', 0xb0b0b0, 14), wo = M('outside', 0xffffff, 6);
    // Böden
    floor(-90, 0, -10, 60, M('parquet', 0xffffff, 16)); floor(-90, -60, -10, 0, M('checker', 0xffffff, 8)); floor(-10, -60, 10, 60, M('parquet', 0xe8d8c8, 16)); floor(10, -60, 50, -30, M('parquet', 0xe8d8c8, 16));
    floor(10, -30, 50, 0, M('tiles', 0xffffff, 6)); floor(50, -60, 90, 0, M('concrete', 0xffffff, 16)); floor(10, 0, 90, 60, M('parquet', 0xd8e0ff, 16));
    floor(-400, -400, 400, 400, M('grass', 0x6a8a5a, 20), -.05); floor(-110, 60, 110, 160, M('grass', 0xffffff, 14), .01);
    ceil(-90, -60, 90, 60, H); ceil(255, -45, 345, 45, 22, 0x6a6a6a);
    // Wände
    wallZ(60, -90, -10, [[-78, -74, 4.2]], wl, wo); wallZ(60, -10, 10, [], wh, wo); wallZ(60, 10, 90, [], wb, wo);
    wallZ(-60, -90, -10, [], wo, wk); wallZ(-60, -10, 50, [], wo, wh); wallZ(-60, 50, 90, [], wo, wg);
    wallX(-90, -60, 0, [], wo, wk); wallX(-90, 0, 60, [], wo, wl); wallX(90, -60, 0, [], wg, wo); wallX(90, 0, 60, [], wb, wo);
    wallX(-10, -60, 0, [[-30, -18, 20]], wk, wh); wallX(-10, 0, 60, [[20, 32, 20]], wl, wh);
    wallX(10, 0, 60, [[20, 32, 20]], wh, wb); wallX(10, -30, 0, [[-20, -8, 20]], wh, wba);
    wallZ(0, -90, -10, [[-40, -28, 20]], wk, wl); wallZ(0, 10, 50, [], wba, wb); wallZ(0, 50, 90, [], wg, wb);
    wallZ(-30, 10, 50, [], wh, wba); wallX(50, -60, -30, [[-55, -40, 20]], wh, wg); wallX(50, -30, 0, [], wba, wg);
    // Fußleisten
    const sk = C(0xf4f0e8); for (const [x0, z0, x1, z1] of [[-90, .5, -10, 1], [-90, 59, -10, 59.5], [10, 59, 90, 59.5], [10, .5, 90, 1]]) mesh(x0, 0, z0, x1, .8, z1, sk);
    // Fenster
    windowZ(60, -60, -40, 8, 20, -1); windowZ(60, 30, 50, 8, 20, -1); windowZ(60, 65, 85, 8, 20, -1); windowZ(-60, -75, -55, 13, 22, 1); windowX(-90, 20, 40, 8, 20, 1); windowX(90, 10, 25, 8, 20, -1); windowX(-90, -40, -20, 13, 22, 1);
    // Lampen
    lamp(-50, 19, 30, 'wohn'); lamp(-50, 19, -30, 'kueche', 0xfff0d0); lamp(0, 19, 30, 'flur'); lamp(0, 19, -30, 'flur'); lamp(30, 19, -45, 'flur'); lamp(30, 19, -15, 'bad', 0xe8f4ff); lamp(70, 19, -30, 'garage', 0xe0f0ff); lamp(50, 19, 30, 'kinder', 0xffd8a8); lamp(300, 16, 0, 'keller', 0xffb070);

    // ===== WOHNZIMMER =====
    const fab = M('fabric', 0xffffff, 4), wood = M('wood', 0xffffff, 8), wlt = M('woodLight', 0xffffff, 8);
    mesh(-75, 0, 14, -30, .15, 46, M('carpet', 0xffffff, 31)); B(-75, 0, 14, -30, .15, 46, null);
    B(-89.5, 0, 15, -80, 4.5, 45, fab, { top: true }); B(-89.5, 4.5, 15, -86, 9.5, 45, fab); B(-89.5, 4.5, 15, -80, 6.8, 17.5, fab); B(-89.5, 4.5, 42.5, -80, 6.8, 45, fab);
    for (const z of [19, 26, 33]) mesh(-86, 4.5, z, -84.6, 8.6, z + 6.5, C(0xe8c060));
    B(-80, 0, 28, -76, 2.2, 33.5, C(0xf08aa8), { top: true }); // Kissen auf dem Boden
    table(-62, 22, -48, 38, 4.6, .45, wood); B(-66.5, 0, 28, -63, 1.6, 32, C(0x5a7ab0), { top: true }); mesh(-66.5, 1.6, 28.3, -63.2, 1.7, 31.7, C(0xe84a3a));
    B(-70, 0, 55, -40, 5, 59.5, wood, { top: true }); const tv = mesh(-65, 5, 57, -45, 17, 58.5, C(0x111214)); void tv; GM.tvScreen = new T.Mesh(new T.PlaneGeometry(19, 11), new T.MeshBasicMaterial({ color: 0x223344 })); GM.tvScreen.position.set(-55, 11, 56.95); GM.tvScreen.rotation.y = Math.PI; scene.add(GM.tvScreen); B(-65, 5, 57, -45, 17, 58.5, null);
    // Bücherregal (Seiten klettern)
    B(-88.5, 0, 1, -87.5, 22, 5.5, wood); B(-71, 0, 1, -70, 22, 5.5, wood, { climb: true }); for (const y of [0, 5.5, 11, 16.5]) B(-87.5, y, 1, -71, y + .5, 5.5, wood, { top: true }); B(-88.5, 22, 1, -70, 22.6, 5.5, wood, { top: true });
    for (const y of [.5, 6, 11.5, 17]) { const bk = mesh(-87.4, y, 1.2, -80, y + 4.6, 5, M('books', 0xffffff, 0)); void bk; B(-87.4, y, 1.2, -80, y + 4.6, 5, null, { top: true }); }
    mesh(-70, 0, 1.6, -69.4, 22, 2, C(0xe8c060)); for (let y = 1.5; y < 22; y += 2) mesh(-69.5, y, 1.4, -68.8, y + .35, 5.2, C(0xe8c060)); // Leiter-Sprossen
    B(-30, 0, 48, -20, 4, 58, M('fabric', 0x9a5a4a, 4), { top: true }); B(-30, 4, 56, -20, 11, 58, M('fabric', 0x9a5a4a, 4)); B(-30, 4, 48, -28.5, 6.5, 56, M('fabric', 0x9a5a4a, 4)); B(-21.5, 4, 48, -20, 6.5, 56, M('fabric', 0x9a5a4a, 4));
    cyl(-16, 0, 54, .25, 16, C(0x333333)); B(-16.3, 0, 53.7, -15.7, 16, 54.3, null); const fl = new T.Mesh(new T.ConeGeometry(2.4, 3, 16, 1, true), C(0xfff0c8, { side: T.DoubleSide })); fl.position.set(-16, 17, 54); scene.add(fl);
    cyl(-85, 0, 55, 2.2, 4, C(0xb0603a)); B(-87.2, 0, 52.8, -82.8, 4, 57.2, null, { top: true }); for (let i = 0; i < 7; i++) { const lf = new T.Mesh(new T.ConeGeometry(1, 9, 5), C(0x3a8a3a)); lf.position.set(-85 + Math.cos(i) * 1.2, 8, 55 + Math.sin(i) * 1.2); lf.rotation.set(Math.sin(i * 2) * .4, 0, Math.cos(i * 3) * .4); scene.add(lf); }
    GM.flap = mesh(-78, .2, 59.9, -74, 4.1, 60.1, C(0x8a6a4a)); // Katzenklappe
    // ===== KÜCHE =====
    const cab = M('woodLight', 0xffffff, 8), top = C(0x3a3a40);
    B(-90, 0, -60, -84, 8.6, -5, cab); B(-90, 8.6, -60, -83.6, 9, -5, top, { top: true });
    B(-84, 0, -60, -40, 8.6, -54, cab); B(-84, 8.6, -60, -66, 9, -53.6, top, { top: true }); B(-52, 8.6, -60, -40, 9, -53.6, top, { top: true });
    const hot = B(-66, 8.6, -60, -52, 9.05, -53.6, C(0x1a1a1a), { hot: true, top: true }); GM.hot = hot;
    GM.hotRings = []; for (const [x, z] of [[-62.5, -57], [-55.5, -57]]) { const r = new T.Mesh(new T.TorusGeometry(2.2, .35, 8, 24), new T.MeshBasicMaterial({ color: 0xff3a10 })); r.rotation.x = -Math.PI / 2; r.position.set(x, 9.08, z); scene.add(r); GM.hotRings.push(r); }
    mesh(-66, 1, -53.9, -52, 7.5, -53.5, C(0x222428)); mesh(-64, 2, -53.95, -54, 6, -53.9, C(0x553322, { emissive: 0x220800 }));
    B(-40, 0, -60, -30, 19, -53, C(0xf2f4f6), { top: true }); mesh(-39.6, 11, -53.1, -39, 16, -52.6, C(0x999999)); mesh(-39.6, 4, -53.1, -39, 9, -52.6, C(0x999999));
    mesh(-80, 9, -59.8, -70, 9.05, -55, C(0x9aa4ae)); // Spüle (Deko)
    const towel = B(-84, .2, -9, -83.4, 8.6, -6, M('blanket', 0x9ad0ff, 3), { climb: true }); void towel;
    mesh(-74.6, 11, -59.6, -73, 13, -59.4, C(0xf8f8f8)); GM.switchK = { x: -73.8, y: 12, z: -59, room: 'kueche' };
    const kt = M('wood', 0xd0a070, 8); table(-78, -36, -60, -22, 7.6, .5, kt); chair(-76, -42, -70, -37, 4.4, 10, 'z0', kt); chair(-68, -42, -62, -37, 4.4, 10, 'z0', kt); chair(-76, -21, -70, -16, 4.4, 10, 'z1', kt); chair(-59, -32, -54, -26, 4.4, 10, 'x1', kt);
    mesh(-72, 7.6, -31, -66, 8.8, -27, C(0xffffff)); for (const [x, z, c] of [[-70, -29, 0xe83a3a], [-68, -30, 0xffd02a], [-68.6, -28, 0x7ac83a]]) { const f = new T.Mesh(new T.SphereGeometry(.9, 12, 10), C(c)); f.position.set(x, 9.6, z); scene.add(f); }
    // Kellertür
    mesh(-26, 0, -59.6, -14, 20, -59.2, M('wood', 0x8a6a4a, 8)); mesh(-16, 9, -59.2, -15, 10, -58.8, C(0xd8c070)); GM.cellarDoor = { x: -20, y: 0, z: -57 };
    // Schubladen (Westzeile, Front bei x = -84)
    const dK = [];
    for (const [z0, z1] of [[-50, -42], [-40, -32], [-30, -22], [-20, -12]]) { dK.push(drawer(-87, .8, z0, -84, 4, z1, 'x', 1)); dK.push(drawer(-87, 4.6, z0, -84, 7.9, z1, 'x', 1)); }
    // ===== FLUR =====
    mesh(-6, 0, -50, 6, .1, 50, M('rugBlue', 0xffffff, 8)); B(-6, 0, -50, 6, .1, 50, null);
    B(-9.5, 0, 40, -3, .5, 55, wood, { top: true }); B(-9.5, 3, 40, -3, 3.5, 55, wood, { top: true }); B(-9.5, 6, 40, -3, 6.5, 55, wood, { top: true }); B(-9.5, 0, 40, -3, 6.5, 40.6, wood); B(-9.5, 0, 54.4, -3, 6.5, 55, wood);
    for (let i = 0; i < 3; i++) { mesh(-9, .5, 41 + i * 4.5, -4, 2.6, 44 + i * 4.5, C([0x2a2a2a, 0xd83a3a, 0x3a6ad8][i])); }
    cyl(7, 0, 50, .4, 22, C(0x6a4a2a)); B(6.6, 0, 49.6, 7.4, 22, 50.4, null); for (let i = 0; i < 4; i++) { const c2 = new T.Mesh(new T.BoxGeometry(5, 10, 1.4), C([0x3a5a8a, 0x8a3a3a, 0x5a8a5a, 0xd8b04a][i])); c2.position.set(7 + Math.cos(i * 1.6) * 1.5, 15, 50 + Math.sin(i * 1.6) * 1.5); c2.rotation.y = i * 1.6; scene.add(c2); }
    mesh(-6, 0, -59.6, 6, 21, -59.2, M('wood', 0xffffff, 8)); mesh(3.5, 10, -59.2, 4.6, 11, -58.6, C(0xd8c070));
    mesh(-9.6, 8, 10, -9.4, 20, 18, C(0xbfe4ff, { emissive: 0x223344 })); // Spiegel
    B(40, 0, -59.5, 48, 14, -52, C(0xf6f6f8), { top: true }); const wm = new T.Mesh(new T.CylinderGeometry(2.6, 2.6, .3, 24), C(0x9ab8d0, { emissive: 0x112233 })); wm.rotation.x = Math.PI / 2; wm.position.set(44, 8, -51.9); scene.add(wm);
    B(14, 0, -59, 22, 7, -52, C(0xd8c8a0), { top: true });
    // ===== BAD =====
    B(30, 0, -29.5, 49.5, 1, -17, C(0xf8f8fa)); B(30, 1, -29.5, 31, 6, -17, C(0xf8f8fa), { top: true }); B(31, 1, -18, 49.5, 6, -17, C(0xf8f8fa), { top: true }); B(31, 1, -29.5, 49.5, 6, -28.8, C(0xf8f8fa)); B(48.8, 1, -28.8, 49.5, 6, -18, C(0xf8f8fa));
    const water = new T.Mesh(new T.PlaneGeometry(17.8, 10.8), new T.MeshLambertMaterial({ color: 0x7ac8f0, transparent: true, opacity: .55 })); water.rotation.x = -Math.PI / 2; water.position.set(39.9, 1.6, -23.4); scene.add(water);
    B(38, 1.2, -18.6, 42, 6, -18, M('blanket', 0xa0e0c0, 3), { climb: true });
    B(24, 0, -24, 29, 3.5, -19, C(0x3aa0d8), { top: true });
    B(11, 0, -29.5, 17, 4.2, -22, C(0xffffff), { top: true }); B(11, 4.2, -29.5, 17, 9, -27, C(0xffffff), { top: true });
    B(38, 0, -6, 49.5, 8.5, -.5, M('woodLight', 0xffffff, 6), { top: true }); mesh(40, 8.5, -5, 47, 8.8, -1.5, C(0xffffff)); mesh(38, 10, -.4, 49.5, 20, -.2, C(0xbfe4ff, { emissive: 0x223344 }));
    mesh(14, 0, -12, 26, .2, -4, C(0x7ad0c8)); B(14, 0, -12, 26, .2, -4, null);
    for (const [x, z] of [[36, -24], [44, -21]]) { const du = new T.Group(); const b1 = new T.Mesh(new T.SphereGeometry(.9, 12, 10), C(0xffd21a)); b1.scale.set(1.2, .8, 1); du.add(b1); const h1 = new T.Mesh(new T.SphereGeometry(.6, 12, 10), C(0xffd21a)); h1.position.set(.7, .8, 0); du.add(h1); const bk = new T.Mesh(new T.ConeGeometry(.25, .6, 8), C(0xff8a1a)); bk.rotation.z = -Math.PI / 2; bk.position.set(1.4, .75, 0); du.add(bk); du.position.set(x, 1.8, z); scene.add(du); GM.deco.push({ type: 'duck', m: du, ph: x }); }
    // ===== GARAGE =====
    const carM = C(0x2a5ad8), glass = C(0x223344, { transparent: true, opacity: .7 });
    B(60, 2.8, -52, 80, 8.5, -22, carM, { top: true }); B(62, 8.5, -45, 78, 14, -29, carM, { top: true }); mesh(62.2, 9, -45.1, 77.8, 13.4, -44.9, glass); mesh(62.2, 9, -29.1, 77.8, 13.4, -28.9, glass); mesh(61.9, 9, -44.5, 62, 13.4, -29.5, glass); mesh(78, 9, -44.5, 78.1, 13.4, -29.5, glass);
    for (const [x, z] of [[58.6, -47], [58.6, -27], [79.4, -47], [79.4, -27]]) { const w = new T.Mesh(new T.CylinderGeometry(3, 3, 3, 20), C(0x161616)); w.rotation.z = Math.PI / 2; w.position.set(x + (x < 70 ? 1.4 : -1.4), 3, z); scene.add(w); B(x - .2 + (x < 70 ? 0 : -2.6), 0, z - 3, x + 2.8 + (x < 70 ? 0 : -2.6), 6, z + 3, null); }
    for (const [x, z] of [[61, -22.3], [79, -22.3]]) mesh(x - 1.2, 5, z, x + 1.2, 6.2, z + .4, C(0xffffc0, { emissive: 0x888860 }));
    table(82, -45, 89.5, -15, 9.6, .6, wood); mesh(89, 9.6, -44, 89.5, 20, -16, C(0x5a4a3a)); for (let i = 0; i < 6; i++) mesh(89, 12 + (i % 2) * 3, -42 + i * 4.5, 88.6, 14 + (i % 2) * 3, -41 + i * 4.5, C(0x8a8a8a));
    const tireM = C(0x1c1c1c); for (const [x0, h] of [[66, 2.5], [72, 5]]) { for (let y = 0; y < h; y += 2.5) { const t = new T.Mesh(new T.TorusGeometry(2.1, .9, 10, 20), tireM); t.rotation.x = Math.PI / 2; t.position.set(x0 + 3, y + 1.25, -9); scene.add(t); } B(x0, 0, -12, x0 + 6, h, -6, null, { top: true }); }
    B(78, 0, -14, 83, 7.5, -6, C(0xc8202a), { top: true }); mesh(79, 7.5, -11, 82, 8.2, -9, C(0x222222));
    for (let i = 0; i < 3; i++) B(52, i * 7, -59.5, 70, i * 7 + .6, -54, wood, { top: true }); mesh(52, 0, -59.5, 52.6, 21, -54, wood); mesh(69.4, 0, -59.5, 70, 21, -54, wood);
    for (let i = 0; i < 5; i++) mesh(53 + i * 3.4, 7.6, -58, 55.5 + i * 3.4, 10 + (i % 3), -55, C([0xd83a3a, 0x3a8ad8, 0xe8c040, 0x5ab05a, 0x8a5ad8][i]));
    mesh(89.4, 0, -50, 89.6, 22, -10, C(0xc8ccd2)); for (let y = 2; y < 22; y += 2.5) mesh(89.3, y, -50, 89.4, y + .2, -10, C(0x9aa0a8));
    // ===== KINDERZIMMER =====
    const bedM = M('wood', 0xffffff, 8); for (const [x, z] of [[60, 30], [88.5, 30], [60, 58.5], [88.5, 58.5]]) B(x, 0, z, x + 1, 2.4, z + 1, bedM);
    B(60, 2.4, 30, 89.5, 5.6, 59.5, M('blanket', 0xffffff, 8), { top: true }); B(60, 5.6, 57, 89.5, 12, 59.5, bedM); mesh(64, 5.6, 51, 76, 7.2, 56, C(0xffffff));
    B(59.2, .4, 36, 60, 5.6, 50, M('blanket', 0xffffff, 8), { climb: true });
    table(12, 50, 32, 59.5, 8.2, .6, wlt); chair(18, 43, 25, 49, 4.9, 11, 'z0', C(0x3a8ad8));
    mesh(14, 8.2, 55, 20, 8.6, 58, C(0xffffff)); mesh(26, 8.2, 54, 31, 13, 58, C(0x3a3a3a)); mesh(26.3, 9, 53.9, 30.7, 12.4, 54, C(0x6ad0ff, { emissive: 0x2a6080 }));
    B(52, 0, 53, 58, 5.5, 59.5, wlt, { top: true }); B(12, 0, 1, 26, 23, 15, wlt, { top: true }); mesh(18.9, 2, 14.9, 19.1, 22, 15.1, C(0x8a6a3a));
    B(36, 0, 2, 46, 5, 9, C(0xe8b030), { top: true }); mesh(36, 5, 2, 46, 5.4, 9, C(0xd83a3a)); GM.toybox = { x: 41, y: 0, z: 10 };
    mesh(30, 0, 12, 70, .12, 40, M('rugBlue', 0x9ad0a0, 8)); B(30, 0, 12, 70, .12, 40, null);
    GM.makeRamp(30, 14, 40, 20, 'x', 1, 2.2, C(0xe8402a));
    for (let i = 0; i < 6; i++) { const ps = mesh(70 + i * 3, 12 + (i % 2) * 2, 59.3, 72.5 + i * 3, 16 + (i % 2) * 2, 59.4, C([0xff6a6a, 0x6aa0ff, 0xffd04a][i % 3])); void ps; }
    // ===== GARTEN =====
    const fence = M('wood', 0xd8c8b0, 6); for (const [x0, z0, x1, z1] of [[-110, 60, -109, 160], [109, 60, 110, 160], [-110, 159, 110, 160], [-110, 60, -90, 61], [90, 60, 110, 61]]) B(x0, 0, z0, x1, 14, z1, fence);
    for (let x = -108; x < 110; x += 6) mesh(x, 0, 159, x + 4, 15.5, 159.6, fence);
    cyl(44, 0, 114, 5, 80, M('wood', 0x8a6a4a, 10), 14); B(39.5, 0, 109.5, 48.5, 80, 118.5, null); for (let i = 0; i < 6; i++) { const cn = new T.Mesh(new T.SphereGeometry(18 - i, 12, 10), C(i % 2 ? 0x2a7a3a : 0x3a8a3a)); cn.position.set(44 + Math.cos(i * 2) * 10, 70 + i * 4, 114 + Math.sin(i * 2) * 10); scene.add(cn); }
    for (const [x0, z0, x1, z1] of [[-60, 100, -30, 101], [-60, 124, -30, 125], [-60, 100, -59, 125], [-31, 100, -30, 125]]) B(x0, 0, z0, x1, 2.5, z1, M('wood', 0xe8d8b0, 6), { top: true });
    floor(-59, 101, -31, 124, M('sand', 0xffffff, 6), .3); B(-59, 0, 101, -31, .3, 124, null);
    const pond = new T.Mesh(new T.CircleGeometry(14, 32), new T.MeshLambertMaterial({ color: 0x3a8ac8, transparent: true, opacity: .8 })); pond.rotation.x = -Math.PI / 2; pond.position.set(10, .06, 132); scene.add(pond); GM.pond = { x: 10, z: 132, r: 14 };
    for (let i = 0; i < 26; i++) { const x = R(-100, 100), z = R(66, 155); if (Math.hypot(x - 10, z - 132) < 18 || (x > -64 && x < -26 && z > 96 && z < 128) || Math.hypot(x - 44, z - 114) < 10 || (x < -70 && z < 72)) continue; const h = R(10, 24); cyl(x, 0, z, .35, h, C(0x3a8a2a), 6); B(x - .4, 0, z - .4, x + .4, h, z + .4, null); const hd = new T.Group(); for (let k = 0; k < 6; k++) { const p = new T.Mesh(new T.SphereGeometry(1.4, 8, 6), C([0xff5a8a, 0xffd23a, 0xffffff, 0xb05aff][i % 4])); p.scale.set(1, .35, .6); p.position.set(Math.cos(k) * 1.5, 0, Math.sin(k) * 1.5); p.rotation.y = -k; hd.add(p); } const ct = new T.Mesh(new T.SphereGeometry(1, 10, 8), C(0xffb020)); hd.add(ct); hd.position.set(x, h, z); hd.rotation.x = .3; scene.add(hd); GM.deco.push({ type: 'flower', m: hd, ph: i }); for (let k = 0; k < 2; k++) { const lf = new T.Mesh(new T.SphereGeometry(1.6, 8, 6), C(0x4a9a3a)); lf.scale.set(1.4, .15, .6); lf.position.set(x + (k ? 1.4 : -1.4), h * .4 + k * 2, z); lf.rotation.z = k ? -.4 : .4; scene.add(lf); } }
    const gn = new T.Group(); cyl(0, 0, 0, 3, 6, C(0x3a6ad8), 14, gn); const gh = new T.Mesh(new T.SphereGeometry(2.4, 14, 12), C(0xf0c8a0)); gh.position.y = 8; gn.add(gh); const gb = new T.Mesh(new T.ConeGeometry(2.2, 4, 14), C(0xffffff)); gb.position.set(0, 6.4, 1.2); gb.rotation.x = .9; gn.add(gb); const hat = new T.Mesh(new T.ConeGeometry(2.6, 6, 14), C(0xd82a2a)); hat.position.y = 12; gn.add(hat); gn.position.set(70, 0, 92); scene.add(gn); B(67, 0, 89, 73, 10, 95, null, { top: true });
    if (window.MDM) { const ca = MDM.build('mathilda'); ca.scale.setScalar(7); ca.position.set(-85, 0, 145); ca.rotation.y = .8; scene.add(ca); GM.deco.push({ type: 'cat', m: ca }); B(-92, 0, 138, -78, 10, 152, null); }
    for (let i = 0; i < 9; i++) mesh(-80 + i * 3, 0, 62 + i * 4, -77 + i * 3, .25, 64.5 + i * 4, C(0x9a9a9a));
    // ===== KELLER =====
    const kw = M('concrete', 0x8a8070, 12); B(254, 0, -46, 346, 22, -45, kw); B(254, 0, 45, 346, 22, 46, kw); B(254, 0, -45, 255, 22, 45, kw); B(345, 0, -45, 346, 22, 45, kw); floor(255, -45, 345, 45, M('concrete', 0x9a9080, 14), 0);
    for (let i = 0; i < 8; i++) mesh(294, i * 2.4, -45, 306, i * 2.4 + .4, -44.4, C(0x6a5a4a)); GM.cellarUp = { x: 300, y: 0, z: -42 };
    B(258, 0, -42, 270, 18, -30, C(0xb0603a)); cyl(264, 18, -36, .8, 4, C(0x777777));
    const crate = M('wood', 0xc8a070, 6); for (const [x0, z0, h] of [[320, 20, 3], [326, 20, 6], [332, 20, 9], [332, 26, 12]]) B(x0, 0, z0, x0 + 6, h, z0 + 6, crate, { top: true });
    for (const [x0, z0, h] of [[262, 26, 6], [268, 32, 4], [280, -40, 8], [262, 10, 5]]) B(x0, 0, z0, x0 + 6, h, z0 + 6, crate, { top: true });
    B(338, 0, -40, 344.5, 16, -10, wood); for (const y of [4, 8, 12]) B(338, y, -40, 344.5, y + .4, -10, wood, { top: true });
    // Spielzeugeisenbahn
    const trk = new T.Mesh(new T.TorusGeometry(14, .3, 6, 48), C(0x5a5a5a)); trk.rotation.x = Math.PI / 2; trk.scale.set(1.3, 1, 1); trk.position.set(300, .2, 5); scene.add(trk);
    const train = new T.Group(); for (let i = 0; i < 4; i++) { const w = new T.Mesh(geoU, C([0xd82a2a, 0x2a5ad8, 0x2aa05a, 0xe8c040][i])); w.scale.set(2.2, 2, 1.6); w.position.set(-i * 2.6, 1.2, 0); train.add(w); } const chim = new T.Mesh(new T.CylinderGeometry(.35, .35, 1.2, 8), C(0x222222)); chim.position.set(.6, 2.6, 0); train.add(chim); scene.add(train); GM.train = train;
    for (let i = 0; i < 14; i++) { const wbm = new T.Mesh(new T.PlaneGeometry(8, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .18, side: T.DoubleSide })); wbm.position.set(R(258, 342), R(16, 21.5), R(-40, 40)); wbm.rotation.set(R(-1, 1), R(0, 3), 0); scene.add(wbm); }
    // ===== Schiebbare Dinge =====
    GM.DYN0 = [];
    GM.DYN0.push(dyn(-56, -44, 2.4, 2.4, 2.4, diceMat(), 'Würfel')); GM.DYN0.push(dyn(-44, 8, 2.4, 2.4, 2.4, diceMat(), 'Würfel'));
    GM.DYN0.push(lego(26, 40, '#e8402a')); GM.DYN0.push(lego(34, 44, '#2a7ae8')); GM.DYN0.push(lego(46, 30, '#f2c21a')); GM.DYN0.push(lego(15, 22, '#2ab05a'));
    GM.DYN0.push(dyn(0, 10, 3.4, 2.4, 5.4, C(0xd8c8a8), 'Schuhkarton')); GM.DYN0.push(dyn(62, -4, 4, 3, 4, C(0x8a6a3a), 'Holzkiste'));
    GM.DYN0.push(dyn(-20, 90, 4, 4, 4, C(0xffffff), 'Fußball')); GM.DYN0.push(dyn(300, 30, 3, 3, 3, crate, 'Kiste'));
    // ===== Sammelsachen =====
    item('mat', 'stift', -50, 0, 50); item('mat', 'stift', 30, 0, 46); item('mat', 'stift', 36, 0, 50); item('mat', 'klammer', -55, 4.6, 30); item('mat', 'gummi', -6, 6.5, 47);
    item('mat', 'karton', 57, 0, -12); item('mat', 'karton', 86, 0, -55); item('mat', 'faden', 21, 0, -8); item('mat', 'karton', 290, 0, 20);
    const ruler = item('mat', 'lineal', 55, 1.8, 50, { hidden: true }); const tape = item('mat', 'tape', -85.5, 1.2, -36, { hidden: true }); const key = item('key', 'keller', -85.5, 1.2, -26, { hidden: true });
    dK[2].content = tape; dK[4].content = key; tape.inDrawer = dK[2]; key.inDrawer = dK[4];
    const dN = drawer(52.5, 1, 52.2, 57.5, 4.5, 53, 'z', -1); dN.content = ruler; ruler.inDrawer = dN;
    item('switch', 'kueche', GM.switchK.x, GM.switchK.y - 1, GM.switchK.z);
    item('door', 'keller', GM.cellarDoor.x, 0, GM.cellarDoor.z); item('door', 'hoch', GM.cellarUp.x, 0, GM.cellarUp.z);
    item('shop', 'toybox', GM.toybox.x, 0, GM.toybox.z);
    item('device', 'strahl', 22, 8.2, 55.5);
    { const dv = new T.Group(); const base = new T.Mesh(new T.CylinderGeometry(1.6, 2, 1, 16), C(0x444a56)); dv.add(base); const ar = new T.Mesh(new T.CylinderGeometry(.5, .8, 3.4, 12), C(0x8a92a0)); ar.position.set(0, 2, 0); ar.rotation.x = .6; dv.add(ar); const tip = new T.Mesh(new T.SphereGeometry(.7, 12, 10), new T.MeshBasicMaterial({ color: 0x5af0ff })); tip.position.set(0, 3.3, 1); dv.add(tip); dv.position.set(22, 8.7, 55.5); scene.add(dv); GM.device = { m: dv, tip }; }
    if (window.MDM) { const pl = MDM.plush(); pl.scale.setScalar(9); pl.position.set(80, 5.6, 48); pl.rotation.y = Math.PI * .85; scene.add(pl); GM.plush = { x: 80, y: 5.6, z: 48, m: pl }; item('plush', 'walross', 76, 5.6, 46); B(77, 5.6, 44, 83, 9, 52, null); }
    for (const [x, z] of [[-45, 112], [-80, 150], [95, 70]]) item('acorn', 'eichel', x, 0, z);
    for (const it of GM.items) if (it.kind === 'acorn') { const g = new T.Group(); const nut = new T.Mesh(new T.SphereGeometry(1, 12, 10), new T.MeshLambertMaterial({ color: 0xffcf3a, emissive: 0x7a5a00 })); nut.scale.set(.85, 1.1, .85); g.add(nut); const cap = new T.Mesh(new T.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), C(0x8a5a2a)); cap.position.y = .4; g.add(cap); g.position.set(it.x, 1.2, it.z); scene.add(g); it.m = g; }
    // Teile des Wachstums-Strahls
    part(1, -79, 22.6, 3.2); part(2, -46, 9, -57); part(3, 86, 9.6, -30); part(4, 84, 5.6, 36); part(5, 40, 1, -24); part(6, 335, 12, 29);
    // Figuren
    for (const [k, x, y, z, ry] of [['viktor', -77, 6, 3.2, 0], ['daniel', -75.5, 11.5, 3.2, 0], ['carolina', -76, 17, 3.2, 0], ['pusha', -66, 5, 57, Math.PI], ['masik', -44, 5, 57, Math.PI], ['nina', -88, 9, -40, Math.PI / 2], ['bernhard', -6, 6.5, 51, Math.PI / 2],
      ['mathilda', 15, 8.2, 52, 0], ['zeuge', 30, 8.2, 51.5, 0], ['kapitaen', 55, 5.5, 56, Math.PI], ['walross', 46, 8.5, -3, Math.PI], ['ruslan', 86, 9.6, -20, -Math.PI / 2], ['grimmel', -45, .3, 120, 0], ['stelzer', 341, 8.4, -30, -Math.PI / 2], ['mama', 341, 12.4, -20, -Math.PI / 2]]) fig(k, x, y, z, ry);
    // Münzen: verstreut auf Böden + auf Möbeln
    const floorSpots = [[-88, -12, 2, 58, 16], [-88, -12, -58, -2, 14], [-8, 8, -58, 58, 10], [12, 48, -58, -32, 6], [12, 48, -28, -2, 6], [52, 88, -58, -2, 12], [12, 88, 2, 58, 18], [-105, 105, 64, 155, 22], [258, 342, -42, 42, 12]];
    for (const [x0, x1, z0, z1, n] of floorSpots) { let k = 0, tries = 0; while (k < n && tries++ < 400) { const x = R(x0, x1), z = R(z0, z1); let bad = false; for (const b of GM.near(x, z, 1)) { if (b.y1 > .4 && b.y0 < 2 && x > b.x0 - .8 && x < b.x1 + .8 && z > b.z0 - .8 && z < b.z1 + .8) { bad = true; break; } } if (bad || (GM.pond && Math.hypot(x - GM.pond.x, z - GM.pond.z) < 15)) continue; let y = 0; for (const b of GM.near(x, z, 0)) if (b.y1 <= .4 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) y = Math.max(y, b.y1); coin(x, y, z); k++; } }
    for (const b of GM.solids) if (b.top && !b.hot && b.y1 > 2 && b.y1 < 60 && (b.x1 - b.x0) * (b.z1 - b.z0) > 10) { const n = Math.min(4, Math.floor((b.x1 - b.x0) * (b.z1 - b.z0) / 40) + 1); for (let i = 0; i < n; i++) { const x = R(b.x0 + 1, b.x1 - 1), z = R(b.z0 + 1, b.z1 - 1); let cov = false; for (const o of GM.near(x, z, 0)) if (o !== b && o.y0 >= b.y1 - .01 && o.y0 < b.y1 + 2 && x > o.x0 - .5 && x < o.x1 + .5 && z > o.z0 - .5 && z < o.z1 + .5) cov = true; if (!cov) coin(x, b.y1, z); } }
    // Riesen-Wege
    // Riesen: h = Höhe in Einheiten (Decke = 26). guard = bewacht einen Durchgang und läuft davor hin und her
    GM.GIANTS = [
      { kind: 'mama', when: 'always', h: 23, guard: true, spd: 2.2, path: [[0, 6], [0, 46]] },
      { kind: 'bernhard', when: 'always', h: 21, guard: true, spd: 1.8, path: [[44, -34], [44, -58]] },
      { kind: 'masik', when: 'always', h: 12, guard: true, spd: 2, path: [[3, -2], [3, -26]], after: 2 },
      { kind: 'carolina', when: 'day', h: 24, after: 1, spd: 2.6, path: [[-50, -45], [-34, -8], [-34, 8], [-45, 12], [-40, 40], [-60, 48], [-45, 12], [-34, -8], [-50, -45]] },
      { kind: 'daniel', when: 'day', h: 19, after: 7, spd: 2.6, path: [[30, 30], [50, 22], [52, 10], [30, 40], [20, 26]] },
      { kind: 'pusha', when: 'day', h: 20, guard: true, spd: 2.2, path: [[-80, 76], [-55, 76]], after: 10 },
      { kind: 'ruslan', when: 'night', h: 24, spd: 3, path: [[0, 40], [0, -50], [30, -45], [0, -45], [0, 26], [-30, 26], [-40, 40], [-34, 8], [-34, -8], [-50, -45], [-15, -24], [0, -24]] },
      { kind: 'viktor', when: 'night', h: 24, spd: 2.6, path: [[25, 26], [45, 22], [52, 12], [35, 38], [48, 45], [25, 26]] },
      { kind: 'kapitaen', when: 'night', h: 22, spd: 2.4, path: [[56, -50], [56, -8], [80, -4], [56, -8]] },
      { kind: 'grimmel', when: 'always', h: 46, spd: 3.2, path: [[-80, 85], [80, 85], [80, 150], [-80, 150]] },
      { kind: 'doll', when: 'night', h: 18, spd: 2.2, path: [[-60, -45], [-30, -12], [-60, -12], [-30, -45]] },
      { kind: 'zeuge', when: 'night', h: 60, spd: 2.5, path: [[-60, 140], [60, 140]] },
      { kind: 'stelzer', when: 'always', h: 20, spd: 2.4, path: [[270, -30], [330, -30], [330, 0], [270, 30], [300, 35]] },
      { kind: 'nina', when: 'always', h: 19, guard: true, spd: 1.8, path: [[285, -22], [315, -22]] }
    ];
    // ===== OBBYS =====
    GM.OBBY = [];
    const obMat = (c) => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .12 });
    const flagM = new T.MeshBasicMaterial({ color: 0x3ad86a }), goalM = new T.MeshLambertMaterial({ color: 0xffd23a, emissive: 0x7a5a00 });
    function course(id, name, pts, size, cols, opts) {
      const C = { id, name, plats: [], cps: [], goal: null };
      pts.forEach(([x, y, z, kind], i) => {
        const s = (kind === 'mini' ? size * .6 : size) / 2, th = .5; const col = cols[i % cols.length];
        const b = { x0: x - s, x1: x + s, z0: z - s, z1: z + s, y0: y - th, y1: y, tag: kind === 'move' ? 'obm' : 'ob', top: true, cx: x, cz: z, kind: kind || '', i, course: C };
        b.mesh = mesh(b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, obMat(col));
        if (kind === 'move' || kind === 'fade') { GM.gb.push(b); b.ph = i; b.ax = opts && opts.axis ? opts.axis(i) : 'x'; b.amp = opts && opts.amp || 2.2; } else { GM.solids.push(b); addHash(b); }
        if (i % 5 === 0) { const f = new T.Mesh(new T.ConeGeometry(.35, 1, 4), flagM); f.position.set(x, y + 1.2, z); scene.add(f); C.cps.push(i); b.flag = f; }
        C.plats.push(b);
      });
      GM.OBBY.push(C); return C;
    }
    // leicht: Bausteine-Treppe im Kinderzimmer bis auf den Kleiderschrank (oben: Pokal)
    { const P0 = [[50, 44], [46, 44], [42, 44], [38, 44], [34, 44], [30, 40], [30, 36], [34, 32], [38, 32], [42, 32], [46, 28], [50, 24], [50, 20], [46, 16], [42, 12], [38, 10], [34, 10], [30.5, 8]];
      const pts = P0.map(([x, z], i) => [x, 1.1 + i * 1.22, z]); const C = course('leicht', 'Bausteine-Obby (leicht)', pts, 3, [0xe8402a, 0x2a7ae8, 0xf2c21a, 0x2ab05a]);
      C.goal = { x: 19, y: 23, z: 8, r: 2.6 }; }
    // schwer: kleine Plattformen, bewegliche und verschwindende, rund ums Wohnzimmer hoch bis auf die Deckenlampe
    { const pts = []; const N = 17; let a = -Math.PI / 2, r = 15; for (let i = 0; i < N; i++) { const kind = i === 0 ? '' : i % 4 === 2 ? 'move' : i % 5 === 3 ? 'fade' : i % 3 === 1 ? 'mini' : ''; pts.push([-50 + Math.cos(a) * r, 2.6 + i * 1.04, 30 + Math.sin(a) * r, kind]); r = Math.max(3.8, r - .72); a += 4.3 / r; }
      const C = course('schwer', 'Deckenlampen-Obby (schwer)', pts, 1.8, [0xb05aff, 0xff5a8a, 0x3ad8d8], { amp: 2.4, axis: (i) => (i % 2 ? 'x' : 'z') });
      B(-52.6, 20.8, 27.4, -47.4, 21.2, 32.6, null, { top: true }); C.goal = { x: -50, y: 21.2, z: 30, r: 2.4 }; }
    for (const C of GM.OBBY) { const g = new T.Group(); const cup = new T.Mesh(new T.CylinderGeometry(.5, .25, .8, 14), goalM); cup.position.y = .9; g.add(cup); const st = new T.Mesh(new T.CylinderGeometry(.12, .12, .5, 8), goalM); st.position.y = .3; g.add(st); for (const s of [-1, 1]) { const hd = new T.Mesh(new T.TorusGeometry(.22, .05, 6, 12, Math.PI), goalM); hd.position.set(s * .52, 1, 0); hd.rotation.z = s * Math.PI / 2; g.add(hd); } g.position.set(C.goal.x, C.goal.y, C.goal.z); scene.add(g); C.cup = g;
      const p0 = C.plats[0]; const sign = new T.Mesh(new T.PlaneGeometry(4, 1.2), new T.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 76; const q = c.getContext('2d'); q.fillStyle = C.id === 'leicht' ? '#2ab05a' : '#b02a5a'; q.fillRect(0, 0, 256, 76); q.fillStyle = '#fff'; q.font = 'bold 30px Arial'; q.textAlign = 'center'; q.fillText(C.id === 'leicht' ? 'OBBY · LEICHT' : 'OBBY · SCHWER', 128, 48); return new T.CanvasTexture(c); })(), side: T.DoubleSide })); sign.position.set(p0.cx, p0.y1 + 2.6, p0.cz); scene.add(sign); C.sign = sign; }
    GM.spawn = { x: -60, y: 0, z: 8 };
  };
})();
