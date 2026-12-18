/* Home page flight, fourth cut (2026-12-17). Micah, third round: "make everything that's not Brophy mountains ...
   every building that's not on campus, get rid of it ... the chapel animation phases through it. It should
   just drop after slowly tilting up and dropping at the same time. It shouldn't pause ... go closer to the
   signs ... the drones shouldn't fly in sync. Our motion shouldn't control the drones' motion as we scroll.
   There should just be drones flying along the path ... in front of Brophy for the first shot a forest, and
   when you pan around it looks down and it's a simpler pattern that becomes the background for the rest of
   the site."

   Reference: his Google Earth fly-around (Videos\Screen Recordings\Screen Recording 2026-12-07 235018.mp4)
   plus OpenStreetMap outlines (home/campus.json, built by home/tools/make_campus.py). Google's own 3D model
   may not be downloaded, so this is modelled by hand from that recording.
   Units are metres: x = east, z = south, origin near the chapel tower. Only the campus and Central Avenue are
   real; outside the KEEP rectangle it is invented pine forest and mountains. Dark scheme = dusk.

   Two separate things:
   - the drones' course (`pts`): in from the east, through the belfry arch, along the palm walk through five
     gates, out the street gate, up and away west. Drones fly it on the clock, each at its own speed. Scrolling
     never moves a drone.
   - the camera's rail (`cpts`), driven by scroll alone: high over the chapel looking down, dropping and
     tilting up past the tower (outside it, never through it), over the colonnade, along the walk through the
     gates and the street gate, up over Central, then it pans round to Brophy, tips down and the canvas fades
     into the page background (media/sheet-bg.svg, the same ridges and pines drawn flat).
   The camera turns toward each sign as it comes up. Signs are fixed; their words and links are real HTML
   mapped onto each sign with a matrix3d.

   Later the same day (Micah: "I still want to fly through the chapel, just make it smoother ... the landscape
   should disappear entirely and turn into the background"): the camera rail now goes through the tower's
   belfry arch, dead centre so nothing clips, and the ending is: pan round to Brophy, tilt up until only sky is
   left, fade the sky into the paper while the page background rises from below (--bg-rise in sheet.css).

   And last (Micah: "instead of flipping around, just make it transition when you fly over that second to last
   sign, and then put the last sign on flat"): no pan back. Climbing over the Fly-your-own sign on Central the
   camera tilts up to sky and fades; the Pilot Path sign is then a flat card on the page background.

   And then (Micah: "put the keep going sign still in the environment ... match the mountains in the scene for
   the last frame to the mountains when you scroll"): the Pilot Path sign is a tall 3D sign in the forest again.
   The rail ends level, due west, at 58 degrees; media/sheet-bg.svg is that exact view drawn flat
   (home/tools/make_ridges.py - rerun it if landH, KEEP or the last rail point change) and the sky is the page's
   own (sky.js), so over the last 7% of the scroll the canvas just fades out over a matching picture.

   No WebGL / no modules: #flight never gets .is-3d and stays a plain header (sheet.css). */
import * as THREE from '../vendor/three.module.min.js';

const sec = document.getElementById('flight');
const stage = sec && sec.querySelector('.fl-stage');
const canvas = sec && sec.querySelector('canvas');
if (sec && stage && canvas) fetch(new URL('./campus.json', import.meta.url)).then(r => { if (!r.ok) throw 0; return r.json(); }).then(start).catch(e => { if (e) console.error(e); });

function start(MAP) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xcfe0ee, 260, 2600);
  const cam = new THREE.PerspectiveCamera(55, 1, 0.4, 5000);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), P = (x, h, n) => new THREE.Vector3(x, h, -n);
  const UP = V(0, 1, 0);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const clamp = x => Math.min(1, Math.max(0, x)), smooth = x => x * x * (3 - 2 * x), sstep = (a, b, x) => smooth(clamp((x - a) / (b - a)));

  // ---- light: sun + sky; the dark scheme is dusk ----
  const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x8a7a5c, 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const shc = sun.shadow.camera; shc.left = -130; shc.right = 130; shc.top = 130; shc.bottom = -130; shc.near = 10; shc.far = 700; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.5;
  scene.add(sun); scene.add(sun.target);
  const skyC = document.createElement('canvas'); skyC.width = 256; skyC.height = 256; const skyT = new THREE.CanvasTexture(skyC); skyT.colorSpace = THREE.SRGBColorSpace; scene.background = skyT;
  const sunDir = V(0, 1, 0), lit = [];
  function mood() {
    const dusk = document.documentElement.getAttribute('data-theme') === 'dark';
    const g = skyC.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    const S = window.FPVSky && window.FPVSky.get();                                         // the page's own sky (sky.js), so the last frame can fade into it
    (S ? S.stops.map((c, i) => [S.at[i], c]) : dusk ? [[0, '#141f3d'], [0.5, '#4a4a78'], [0.72, '#d98a5e'], [1, '#f2c27a']] : [[0, '#2f78cf'], [0.5, '#86b9ea'], [0.75, '#cfe2f2'], [1, '#e6eef4']]).forEach(s => gr.addColorStop(s[0], s[1]));
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    if (S && S.glowA > 0) { g.save(); g.translate(128, 256 * 0.54); g.scale(0.46 * 256, 0.26 * 256); const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1); rg.addColorStop(0, 'rgba(' + S.glow + ',' + S.glowA + ')'); rg.addColorStop(1, 'rgba(' + S.glow + ',0)'); g.fillStyle = rg; g.fillRect(-3, -3, 6, 6); g.restore(); }
    skyT.needsUpdate = true;
    scene.fog.color.set(S ? S.stops[3] : dusk ? '#8d7286' : '#cfe0ee');
    hemi.color.set(dusk ? '#9aa4d8' : '#cfe6ff'); hemi.groundColor.set(dusk ? '#7a6258' : '#8a7a5c'); hemi.intensity = dusk ? 1.5 : 1.1;
    sun.color.set(dusk ? '#ffb070' : '#fff1d6'); sun.intensity = dusk ? 2.4 : 2.6; renderer.toneMappingExposure = dusk ? 1.15 : 1.0;
    sunDir.set(dusk ? -0.86 : -0.45, dusk ? 0.3 : 0.78, dusk ? 0.25 : 0.42).normalize();
    lit.forEach(m => { m.emissiveIntensity = dusk ? m.userData.night : m.userData.day; });
  }

  // ---- painted textures ----
  function tex(size, metres, draw) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); draw(g, size);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / metres, 1 / metres); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function speck(g, s, n, lo, hi) { for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(' + (rnd() < 0.5 ? '0,0,0,' : '255,255,255,') + (lo + rnd() * (hi - lo)).toFixed(3) + ')'; const r = 1 + rnd() * 2.5; g.fillRect(rnd() * s, rnd() * s, r, r); } }
  const T = {
    grass: tex(256, 14, (g, s) => { g.fillStyle = '#5a9a3c'; g.fillRect(0, 0, s, s); g.fillStyle = 'rgba(130,190,75,.28)'; for (let i = 0; i < 8; i += 2) g.fillRect(i * s / 8, 0, s / 8, s); speck(g, s, 2600, 0.03, 0.12); }),
    asphalt: tex(256, 10, (g, s) => { g.fillStyle = '#4c5056'; g.fillRect(0, 0, s, s); speck(g, s, 3000, 0.03, 0.1); }),
    concrete: tex(256, 8, (g, s) => { g.fillStyle = '#cdc6b6'; g.fillRect(0, 0, s, s); speck(g, s, 1500, 0.02, 0.07); g.strokeStyle = 'rgba(0,0,0,.12)'; g.strokeRect(0, 0, s / 2, s / 2); g.strokeRect(s / 2, s / 2, s / 2, s / 2); }),
    brick: tex(256, 4, (g, s) => { g.fillStyle = '#b4674a'; g.fillRect(0, 0, s, s); g.strokeStyle = 'rgba(70,35,25,.45)'; for (let y = 0; y < s; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke(); for (let x = (y / 16 % 2) * 16; x < s; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 16); g.stroke(); } } speck(g, s, 900, 0.03, 0.1); }),
    stucco: tex(256, 7, (g, s) => { g.fillStyle = '#eee2c9'; g.fillRect(0, 0, s, s); speck(g, s, 1800, 0.015, 0.05); }),
    plain: tex(256, 9, (g, s) => { g.fillStyle = '#e4dccb'; g.fillRect(0, 0, s, s); speck(g, s, 1600, 0.015, 0.05); }),
    roof: tex(256, 9, (g, s) => { g.fillStyle = '#d6d0c2'; g.fillRect(0, 0, s, s); speck(g, s, 1800, 0.02, 0.07); }),
    white: tex(256, 9, (g, s) => { g.fillStyle = '#f1eee6'; g.fillRect(0, 0, s, s); speck(g, s, 1400, 0.015, 0.05); }),
    tile: tex(256, 2.6, (g, s) => {                      // clay barrel tile: ribs down the slope, a shadow line at every course
      for (let x = 0; x < s; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, '#96452c'); gr.addColorStop(0.5, '#d87a52'); gr.addColorStop(1, '#96452c'); g.fillStyle = gr; g.fillRect(x, 0, 32, s); }
      for (let y = 0; y < s; y += 42) { g.fillStyle = 'rgba(60,20,10,.4)'; g.fillRect(0, y, s, 4); for (let x = 0; x < s; x += 32) { g.fillStyle = 'rgba(' + (rnd() < 0.5 ? '255,200,150,' : '80,30,15,') + (rnd() * 0.16).toFixed(2) + ')'; g.fillRect(x, y + 4, 32, 38); } } }),
    solar: tex(128, 3.2, (g, s) => { g.fillStyle = '#1b2c4c'; g.fillRect(0, 0, s, s); g.strokeStyle = '#4a6ea8'; g.lineWidth = 3; g.strokeRect(2, 2, s - 4, s / 2 - 4); g.strokeRect(2, s / 2 + 2, s - 4, s / 2 - 4); }),
  };
  const mat = o => new THREE.MeshLambertMaterial(o);
  const M = {
    grass: mat({ map: T.grass }), meadow: mat({ map: T.grass, color: '#a9bb8c' }), asphalt: mat({ map: T.asphalt }), concrete: mat({ map: T.concrete }), brick: mat({ map: T.brick }),
    stucco: mat({ map: T.stucco }), plain: mat({ map: T.plain }), roof: mat({ map: T.roof }), white: mat({ map: T.white }), tile: mat({ map: T.tile, side: THREE.DoubleSide }),
    solar: mat({ map: T.solar }), cream: mat({ color: '#eee2c9', side: THREE.DoubleSide }), bright: mat({ color: '#f6f2e8' }), dark: mat({ color: '#2a2f3a' }),
    trunk: mat({ color: '#8a6f52' }), palm: mat({ color: '#4f8a3c', side: THREE.DoubleSide }), leaf: [mat({ color: '#3f7f38', flatShading: true }), mat({ color: '#4f9143', flatShading: true }), mat({ color: '#5fa04a', flatShading: true })],
    water: mat({ color: '#6fb6d8' }), gold: mat({ color: '#e8c15a' }), rail: mat({ color: '#8d8f93' }), paint: mat({ color: '#f4f1e8' }),
    glass: mat({ color: '#27384f', emissive: '#ffd27a', emissiveIntensity: 0 }), sign: new THREE.MeshBasicMaterial({ color: '#fbf8f0' }), post: mat({ color: '#5a5f68' }),
    kase: mat({ color: '#3b424d' }), foam: mat({ color: '#22262e' }), red: mat({ color: '#b10312' }), blue: mat({ color: '#2a72c0' }), green: mat({ color: '#2f9a55' }), amber: mat({ color: '#f0a81e' }), violet: mat({ color: '#7a5fd0' }), frame: mat({ color: '#2b2f37' }), duct: mat({ color: '#f1efe8', side: THREE.DoubleSide })
  };
  M.glass.userData = { day: 0, night: 0.9 }; lit.push(M.glass);

  // ---- helpers ----
  function add(geo, m, x, y, z, parent, flat) { const o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.receiveShadow = true; if (!flat) o.castShadow = true; (parent || scene).add(o); return o; }
  const boxG = new THREE.BoxGeometry(1, 1, 1);
  function box(w, h, d, x, y, z, m, parent) { const o = add(boxG, m || M.stucco, x, y, z, parent); o.scale.set(w, h, d); return o; }
  function shapeOf(p) { const s = new THREE.Shape(); for (let i = 0; i < p.length; i += 2) i ? s.lineTo(p[i], p[i + 1]) : s.moveTo(p[i], p[i + 1]); s.closePath(); return s; }
  function patch(p, m, y) { const g = new THREE.ShapeGeometry(shapeOf(p)); g.rotateX(-Math.PI / 2); return add(g, m, 0, y, 0, scene, true); }
  function rect(x0, n0, x1, n1, m, y) { return patch([x0, n0, x1, n0, x1, n1, x0, n1], m, y); }
  function inside(p, x, n) { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > n) !== (p[j + 1] > n) && x < (p[j] - p[i]) * (n - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; }
  // a wall with round arches cut up from the floor, standing along x, centred
  function arcade(w, h, t, holes, m) {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h); s.lineTo(w / 2, h); s.lineTo(w / 2, 0);
    holes.slice().sort((a, b) => b.x - a.x).forEach(o => { const r = o.w / 2; s.lineTo(o.x + r, 0); s.lineTo(o.x + r, o.h - r); s.absarc(o.x, o.h - r, r, 0, Math.PI, false); s.lineTo(o.x - r, 0); });
    s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -t / 2);
    const o = new THREE.Mesh(g, m || M.stucco); o.castShadow = o.receiveShadow = true; return o;
  }
  // a clay tile gable roof: ridge along x (or z); uv in metres so the ribs run down the slope
  function gable(cx, cz, len, half, eave, rise, alongX) {
    const sl = Math.hypot(half, rise), L = len / 2, pos = [], uv = [], q = (x, y, z, u, v) => { pos.push(alongX ? x : z, y, alongX ? z : x); uv.push(u, v); };
    [1, -1].forEach(s => { q(-L, eave, s * half, 0, 0); q(L, eave, s * half, len, 0); q(L, eave + rise, 0, len, sl); q(-L, eave, s * half, 0, 0); q(L, eave + rise, 0, len, sl); q(-L, eave + rise, 0, 0, sl); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); add(g, M.tile, cx, 0, cz);
    const e = []; [-L + 0.5, L - 0.5].forEach(x => { const a = alongX ? [x, eave, -half + 0.4] : [-half + 0.4, eave, x], b = alongX ? [x, eave, half - 0.4] : [half - 0.4, eave, x], c = alongX ? [x, eave + rise - 0.3, 0] : [0, eave + rise - 0.3, x]; e.push.apply(e, a.concat(b, c)); });
    const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(e, 3)); eg.computeVertexNormals(); add(eg, M.cream, cx, 0, cz);
  }
  function cross(x, y, z, s, parent, turn) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = turn || 0; (parent || scene).add(g); box(0.24 * s, 2.7 * s, 0.24 * s, 0, 1.35 * s, 0, M.gold, g); box(1.5 * s, 0.24 * s, 0.24 * s, 0, 1.9 * s, 0, M.gold, g); }
  function finial(x, y, z, s, parent) { const f = add(new THREE.ConeGeometry(0.42 * s, 1.4 * s, 4), M.bright, x, y, z, parent); f.rotation.y = Math.PI / 4; }

  // ---- the land: flat inside KEEP (the campus and Central), pine hills right outside it, then mountains ----
  const KEEP = [-140, -162, 275, 145];                                                     // x0, n0, x1, n1
  function outD(x, z) { return Math.hypot(Math.max(KEEP[0] - x, 0, x - KEEP[2]), Math.max(KEEP[1] + z, 0, -z - KEEP[3])); }
  function landH(x, z) {
    const d = outD(x, z); if (!d) return 0;
    const m = 110 + 120 * Math.sin(x * 0.004 + 1.3) * Math.cos(z * 0.0035) + 80 * Math.sin(x * 0.011 + z * 0.007) + 45 * Math.sin(z * 0.019 - x * 0.013) + 24 * Math.sin(x * 0.04) * Math.sin(z * 0.037);
    return sstep(0, 170, d) * (16 + 10 * Math.sin(x * 0.021) * Math.cos(z * 0.026) + 5 * Math.sin(x * 0.05 + z * 0.04)) + sstep(140, 1000, d) * Math.max(0, m) * 1.7;
  }
  (function land() {
    const g = new THREE.PlaneGeometry(5600, 5600, 140, 140); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = [], c = new THREE.Color(), a = new THREE.Color('#4c7a40'), b = new THREE.Color('#8b7c6c'), s = new THREE.Color('#ecebe6');
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = landH(x, z); p.setY(i, h - 0.6);
      if (h < 150) c.copy(a).lerp(b, clamp((h - 60) / 90)); else c.copy(b).lerp(s, clamp((h - 230) / 90)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); add(g, mat({ vertexColors: true, flatShading: true }), 0, 0, 0, scene, true);
    // pines: all round, thickest to the west, in front of Brophy
    const N = 2600, tg = new THREE.ConeGeometry(1, 1, 6), im = new THREE.InstancedMesh(tg, mat({ color: '#ffffff', flatShading: true }), N), o = new THREE.Object3D(), cols = ['#2f5f35', '#3a6e3c', '#28542f', '#467a42'];
    for (let i = 0; i < N; i++) { let x, z, d, tries = 0; do { x = i % 5 < 3 ? -140 - rnd() * rnd() * 620 : -900 + rnd() * 2000; z = (rnd() - 0.5) * (i % 5 < 3 ? 1300 : 1900); d = outD(x, z); } while ((d < 9 || d > 600 || (x > -215 && x < -140 && Math.abs(z - 15) < 13)) && ++tries < 40);
      const hh = 9 + rnd() * 12; o.position.set(x, landH(x, z) + hh / 2 - 1, z); o.scale.set(hh * 0.26, hh, hh * 0.26); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, new THREE.Color(cols[i % 4])); }
    scene.add(im);
  })();

  // ---- ground ----
  rect(-142, -164, 277, 147, M.meadow, 0); rect(-46, -62, 170, 56, M.concrete, 0.01);   // meadow out to the trees, paving round the buildings
  MAP.areas.filter(a => a.k === 'parking').forEach(a => patch(a.p, M.asphalt, 0.02));
  (function roads() {
    const pos = [], uv = [];
    MAP.roads.forEach(r => { for (let i = 0; i + 3 < r.p.length; i += 2) { if (outD(r.p[i], -r.p[i + 1]) || outD(r.p[i + 2], -r.p[i + 3])) continue; const ax = r.p[i], an = r.p[i + 1], bx = r.p[i + 2], bn = r.p[i + 3], dx = bx - ax, dn = bn - an, len = Math.hypot(dx, dn) || 1, w = r.w * 0.62, nx = -dn / len * w, nn = dx / len * w;
      [[ax + nx, an + nn], [bx + nx, bn + nn], [bx - nx, bn - nn], [ax + nx, an + nn], [bx - nx, bn - nn], [ax - nx, an - nn]].forEach(q => { pos.push(q[0], 0.03, -q[1]); uv.push(q[0], q[1]); }); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); const m = M.asphalt.clone(); m.side = THREE.DoubleSide; add(g, m, 0, 0, 0, scene, true);
  })();
  rect(-138, -164, -106, 147, M.asphalt, 0.035);                                          // Central Avenue
  [-116.5, -127.5].forEach(x => { for (let n = -158; n < 140; n += 12) rect(x - 0.1, n, x + 0.1, n + 5, M.paint, 0.06); }); rect(-122.3, -164, -121.7, 147, mat({ color: '#e0b84a' }), 0.06);
  rect(-106, -66, -99, 50, M.brick, 0.05);                                                // the brick walk along Central
  rect(-99, -62, -42, 45, M.grass, 0.06);                                                 // the front lawn
  rect(-99, -15, -42, -11, M.concrete, 0.08);                                             // the walk through its middle
  rect(-42, -66, -30, 60, M.asphalt, 0.04);                                               // the drive in front of the colonnade
  rect(-27, -31, -4.5, 4.5, M.grass, 0.06); rect(-27, -14.5, -4.5, -11.5, M.concrete, 0.08);   // the chapel courtyard
  rect(-106, 45, -30, 60, M.asphalt, 0.04);
  [[36, -3, 46, 6], [20, -62, 36, -56], [95, -45, 125, -5], [-26, 28, 40, 36]].forEach(q => rect(q[0], q[1], q[2], q[3], M.grass, 0.06));
  MAP.areas.forEach(a => { if (a.k === 'field') patch(a.p, M.grass, 0.07); if (a.k === 'pool') patch(a.p, M.water, 0.08); });
  (function cars() {
    const spots = []; MAP.areas.filter(a => a.k === 'parking').forEach(a => { const xs = a.p.filter((v, i) => !(i % 2)), ns = a.p.filter((v, i) => i % 2);
      for (let n = Math.min.apply(0, ns) + 4; n < Math.max.apply(0, ns) - 3; n += 8.5) for (let x = Math.min.apply(0, xs) + 3; x < Math.max.apply(0, xs) - 3; x += 2.9) if (inside(a.p, x, n) && rnd() < 0.42) spots.push([x, n]); });
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 1.4, 4.4), mat({ color: '#ffffff' }), spots.length), o = new THREE.Object3D(), cols = ['#e3e3e0', '#3a3d43', '#8d949c', '#a9aeb4', '#6f7c8f', '#d9d4c4', '#5a6068', '#8a4a44'];
    spots.forEach((s, i) => { o.position.copy(P(s[0], 0.75, s[1])); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, new THREE.Color(cols[Math.floor(rnd() * cols.length)])); });
    im.castShadow = true; im.receiveShadow = true; scene.add(im);
  })();

  // ---- buildings: real outlines; clay tile where the recording shows it ----
  const occ = [], TILE = { 'Brophy Hall': 1, 'Loyola Hall': 1, 'Romley Hall': 1 }, SOLAR = { 'Keating Hall': 1, 'Eller Building': 1, 'Virginia G Piper Building': 1 }, winSpots = [];
  MAP.buildings.filter(b => b.k !== 'town' && !/Xavier/.test(b.name || '')).forEach(b => {
    const brophy = b.k !== 'town', chapel = b.name === 'Brophy Chapel', h = chapel ? 12 : b.h;
    const g = new THREE.ExtrudeGeometry(shapeOf(b.p), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, [chapel ? M.white : M.roof, brophy ? M.stucco : M.plain]); m.castShadow = m.receiveShadow = true; scene.add(m); occ.push(m);
    const xs = b.p.filter((v, i) => !(i % 2)), ns = b.p.filter((v, i) => i % 2), x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), n0 = Math.min.apply(0, ns), n1 = Math.max.apply(0, ns), ew = (x1 - x0) > (n1 - n0);
    if (TILE[b.name]) { const top = b.name === 'Brophy Hall' ? 10.4 : n0, span = (n1 - top) / 2 + 0.8; gable((x0 + x1) / 2, -(top + n1) / 2, x1 - x0 + 1.4, span, h, span * 0.42, true); }
    if (SOLAR[b.name]) for (let x = x0 + 5; x < x1 - 8; x += 13) for (let n = n0 + 5; n < n1 - 7; n += 10) if (inside(b.p, x, n) && inside(b.p, x + 9, n + 6)) rect(x, n, x + 9, n + 6, M.solar, h + 0.5).castShadow = true;
    if (brophy && !chapel) { const rows = h > 8 ? [2.6, 6.2] : [2.8]; for (let s = 2.5; s < (ew ? x1 - x0 : n1 - n0) - 2.5; s += 3.6) rows.forEach(y => [0, 1].forEach(side => { const x = ew ? x0 + s : (side ? x1 : x0), n = ew ? (side ? n1 : n0) : n0 + s; if (inside(b.p, x + (ew ? 0 : side ? -0.6 : 0.6), n + (ew ? (side ? -0.6 : 0.6) : 0))) winSpots.push([x, y, n, ew ? 0 : 1]); })); }
  });
  (function windows() { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, 1.9, 0.16), M.glass, winSpots.length), o = new THREE.Object3D(); winSpots.forEach((w, i) => { o.position.copy(P(w[0], w[1], w[2])); o.rotation.y = w[3] ? Math.PI / 2 : 0; o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); scene.add(im); })();

  // ---- the chapel: white, a pointed parapet, buttresses, tall windows, a cross on its south gable ----
  (function chapel() {
    for (let n = -30; n <= 3; n += 3) [-4.6, 16.6].forEach(x => finial(x, 12.9, -n, 1.7));
    for (let n = -28; n <= 0; n += 5.6) { box(0.9, 11, 1.1, -5, 5.5, -n, M.bright); box(0.16, 5.4, 1.5, -4.62, 6, -(n + 2.8), M.glass); }
    box(22, 0.5, 37, 6, 12.1, 13.5, M.bright); box(7, 4.6, 1, 6, 14.3, 31.3, M.bright); cross(6, 16.6, 31.3, 1.5); box(3.2, 4.4, 0.3, 6, 2.2, 31.9, M.dark);
    add(new THREE.CylinderGeometry(3.2, 3.4, 0.6, 20), M.bright, -15.5, 0.3, 13); add(new THREE.CylinderGeometry(2.9, 2.9, 0.1, 20), M.water, -15.5, 0.62, 13); add(new THREE.CylinderGeometry(0.4, 0.6, 2, 8), M.bright, -15.5, 1.3, 13);
  })();
  // ---- the bell tower: plain shaft, an open arched belfry (you fly through it), a second belfry, lantern, dome, cross ----
  const TX = 1, TN = 7.5, ARCH_Y = 22.4, tower = new THREE.Group(); tower.position.copy(P(TX, 0, TN)); scene.add(tower);
  (function () {
    occ.push(box(8, 19, 8, 0, 9.5, 0, M.stucco, tower)); box(9, 0.6, 9, 0, 19.3, 0, M.bright, tower); box(0.3, 3.8, 2.4, -4.05, 1.9, 0, M.dark, tower);
    [[7.6, 6.6, 19.6, [{ x: 0, w: 4, h: 5.4 }], 0], [5.4, 4.6, 26.8, [{ x: 0, w: 2.2, h: 3.7 }], 1]].forEach(st => {
      const w = st[0], h = st[1], y = st[2];
      [0, 1, 2, 3].forEach(k => { const a = arcade(w, h, 0.7, st[3]); a.rotation.y = k * Math.PI / 2; a.position.set(Math.sin(k * Math.PI / 2) * (w / 2 - 0.35), y, Math.cos(k * Math.PI / 2) * (w / 2 - 0.35)); tower.add(a); });
      if (st[4]) box(w - 1.5, h - 0.3, w - 1.5, 0, y + h / 2, 0, M.dark, tower);
      box(w + 0.8, 0.6, w + 0.8, 0, y + h + 0.3, 0, M.bright, tower); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => finial(q[0] * w / 2, y + h + 1.3, q[1] * w / 2, 1.1, tower));
    });
    const bell = add(new THREE.CylinderGeometry(0.35, 0.9, 1.3, 12), mat({ color: '#9a7a3c' }), 0, 24.9, 0, tower);
    add(new THREE.CylinderGeometry(2.3, 2.4, 2.4, 8), M.stucco, 0, 33.2, 0, tower); add(new THREE.SphereGeometry(2.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.bright, 0, 34.4, 0, tower);
    add(new THREE.CylinderGeometry(0.4, 0.5, 1.1, 8), M.bright, 0, 37.3, 0, tower); cross(0, 37.8, 0, 1.5, tower, Math.PI / 2);
  })();
  const CROSS = P(TX, 40.5, TN);
  // ---- the colonnade: thirteen arches, a tile coping, a finial over every pier ----
  (function () {
    const n = 13, w = 40, step = w / n, holes = []; for (let i = 0; i < n; i++) holes.push({ x: -w / 2 + step * (i + 0.5), w: step - 0.8, h: 3.9 });
    const a = arcade(w, 4.8, 0.8, holes); a.rotation.y = Math.PI / 2; a.position.copy(P(-27.5, 0, -13.5)); scene.add(a); occ.push(a);
    gable(-27.5, 13.5, w + 0.6, 1.5, 4.8, 0.8, false);
    for (let i = 0; i <= n; i++) [-1.3, 1.3].forEach(dx => finial(-27.5 + dx, 5.5, 13.5 - w / 2 + step * i, 0.9));
  })();
  // ---- the lawn's street side: a low brick wall, and the arched gate where the walk meets Central ----
  (function () {
    [[-62, -19.5], [-6.5, 45]].forEach(q => { box(0.5, 0.9, q[1] - q[0], -99.5, 0.45, -(q[0] + q[1]) / 2, M.brick); for (let n = q[0]; n <= q[1]; n += 10.5) box(0.9, 1.5, 0.9, -99.5, 0.75, -n, M.bright); });
    const a = arcade(12, 8.2, 1.4, [{ x: 0, w: 7.6, h: 6.8 }]); a.rotation.y = Math.PI / 2; a.position.copy(P(-99.5, 0, -13)); scene.add(a); occ.push(a);
    gable(-99.5, 13, 12.6, 1.3, 8.2, 0.7, false); [-6, 6].forEach(d => { box(1.6, 9, 1.6, -99.5, 4.5, 13 + d, M.bright); finial(-99.5, 9.7, 13 + d, 1.3); });
  })();
  // ---- trees ----
  const blob = new THREE.IcosahedronGeometry(1, 1), trunkG = new THREE.CylinderGeometry(0.22, 0.34, 1, 7);
  function tree(x, n, r) { const hgt = r * 1.25, t = add(trunkG, M.trunk, x, hgt / 2, -n); t.scale.set(1.4, hgt, 1.4); for (let i = 0; i < 5; i++) { const b = add(blob, M.leaf[i % 3], x + (rnd() - 0.5) * r * 1.1, hgt + r * (0.45 + rnd() * 0.5), -n + (rnd() - 0.5) * r * 1.1); b.scale.set(r * (0.75 + rnd() * 0.35), r * (0.6 + rnd() * 0.25), r * (0.75 + rnd() * 0.35)); b.rotation.y = rnd() * 6; } }
  const frondG = (function () { const g = new THREE.PlaneGeometry(1.1, 4.4, 1, 4); g.translate(0, 2.2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -y * y * 0.17); p.setX(i, p.getX(i) * (1 - y / 5.4)); } g.computeVertexNormals(); return g; })();
  function palm(x, n, h) { const t = add(trunkG, M.trunk, x, h / 2, -n); t.scale.y = h; const top = new THREE.Group(); top.position.copy(P(x, h - 0.2, n)); scene.add(top); for (let i = 0; i < 9; i++) { const piv = new THREE.Group(); piv.rotation.y = i / 9 * 6.2832 + x; top.add(piv); add(frondG, M.palm, 0, 0, 0, piv).rotation.x = 1.0 + (i % 2) * 0.3; } }
  [[-52, -30, 6], [-58, 2, 6], [-50, 8, 5.5], [-62, -32, 5.5], [-49, -42, 5], [-70, -30, 5], [-55, 20, 5], [-47, -1, 4.2], [-20, -22, 4], [-12, -4, 4], [-22, 0, 3.6], [-10, -26, 3.8], [-90, 36, 4.5], [-92, -54, 4.5], [38, -60, 4.5], [34, 30, 4], [60, 0, 4.5], [120, 40, 5], [160, -10, 4.5], [98, -60, 4], [172, -44, 5], [-20, 62, 4.5], [10, 58, 4], [140, -112, 4.5], [60, -104, 4.5], [110, -20, 4], [105, -36, 4.5]].forEach(q => tree(q[0], q[1], q[2]));
  for (let x = -94; x <= -46; x += 8) { palm(x, -7.6, 13); palm(x, -18.4, 13); }          // the row of palms along the walk
  [[-84, 22], [-74, 28], [-90, 8], [-70, 10], [-62, 30], [-86, -34], [-74, -44], [-64, -52], [-80, -54], [-46, 38], [-46, -56], [-33, 30], [-33, -44], [-22, -28]].forEach((q, i) => palm(q[0], q[1], 11 + (i % 3) * 1.5));
  for (let n = -150; n <= 135; n += 21) if (Math.abs(n + 13) > 9) palm(-103, n, 14);

  // ---- the drones' course (flown on the clock) ----
  const GX = [-49, -58, -67, -76, -85];                                                   // five gates on the walk = the five clearance parts
  const pts = [[420, 150, 60], [260, 110, 30], [120, 72, 14], [50, 50, 9], [20, 43, 8], [12, 36, 7.5], [8, 26, 7.5], [TX, ARCH_Y, TN], [-7, 21.4, 7.5], [-16, 16, 3], [-24, 10.5, -5], [-32, 6.6, -11], [-40, 4.4, -13]]
    .concat(GX.map(x => [x, 3.63, -13]), [[-93, 3.4, -13], [-99.5, 3.4, -13], [-108, 4.2, -13], [-120, 9.5, -14], [-134, 17, -15], [-158, 27, -20], [-186, 42, -26], [-220, 62, -34], [-262, 86, -44], [-330, 115, -60], [-430, 155, -90]]);
  const curve = new THREE.CatmullRomCurve3(pts.map(p => P(p[0], p[1], p[2])), false, 'catmullrom', 0.5), LEN = curve.getLength();
  // ---- the camera's rail (moved by scroll) ----
  const cpts = [[46, 135, 14], [34, 92, 10], [23, 57, 8], [13, 35, 7.5], [6.5, 24.2, 7.5], [TX, 22.2, TN], [-4.5, 21.6, 7.5], [-12, 18, 4.5], [-20, 12.6, -4], [-28, 8.6, -10.5], [-38, 6.2, -13], [-49, 5.3, -13], [-58, 5.3, -13], [-67, 5.3, -13], [-76, 5.3, -13], [-85, 5.3, -13], [-93, 5.2, -13], [-99.5, 5.1, -13], [-110, 6, -13],
    [-124, 11.5, -13.5], [-140, 19, -14], [-160, 28, -15], [-185, 43, -16]];
  const ccurve = new THREE.CatmullRomCurve3(cpts.map(p => P(p[0], p[1], p[2])), false, 'catmullrom', 0.5), LENC = ccurve.getLength();
  const t1 = V(0, 0, 0), t2 = V(0, 0, 0), t3 = V(0, 0, 0);
  function nearU(cv, x, n, y) { let best = 0, bd = 1e9; for (let i = 0; i <= 900; i++) { cv.getPointAt(i / 900, t1); const d = (t1.x - x) * (t1.x - x) + (t1.z + n) * (t1.z + n) + (y == null ? 0 : (t1.y - y) * (t1.y - y)); if (d < bd) { bd = d; best = i / 900; } } return best; }
  const cu = x => nearU(ccurve, x, -13);
  const UG = GX.map(x => nearU(curve, x, -13)), U_ARCH = nearU(curve, TX, TN, ARCH_Y), U_GATEWAY = nearU(curve, -99.5, -13), UD_CASE = nearU(curve, -91, -13);
  const CG = GX.map(cu), C_LID0 = cu(-66), C_OPEN = cu(-82), C_DOWN = cu(-128), C_IN = nearU(ccurve, 23, -8, 57);
  const bump = (u, a, b, f) => smooth(clamp((u - (a - f)) / f)) * smooth(clamp(((b + f) - u) / f));
  const tight = u => Math.max(bump(u, U_ARCH - 0.006, U_ARCH + 0.006, 0.015), bump(u, UG[0], U_GATEWAY + 0.003, 0.015));

  // ---- crystal gates: the real ring, lit from inside; five on the course, more around the map ----
  const gateM = c => new THREE.MeshStandardMaterial({ color: '#f4f8ff', emissive: c, emissiveIntensity: 0.7, roughness: 0.25, transparent: true, opacity: 0.85 });
  const gates = GX.map((x, i) => { const o = new THREE.Group(); o.position.copy(P(x, 3.63, -13)); o.rotation.y = Math.PI / 2; scene.add(o); return { o, m: gateM('#58a8ff') }; });
  const spare = [[-70, 6, 20, 0.4, '#ff5ca8'], [-82, 9, 30, 1.2, '#ffb02e'], [-64, 7, -38, 2, '#58a8ff'], [-80, 12, -46, 0.3, '#ff5ca8'], [200, 6, -90, 0, '#58a8ff'], [222, 9, -110, 0.5, '#ffb02e'], [244, 6, -128, 1, '#ff5ca8'], [60, 16, -28, 0.8, '#58a8ff'], [8, 20, 44, 1.57, '#ffb02e'], [110, 22, 12, 0.3, '#ff5ca8'],
    [-170, 0, 40, 1.2, '#58a8ff'], [-205, 0, -70, 0.6, '#ffb02e'], [-300, 0, 60, 1.3, '#ff5ca8'], [-340, 0, -40, 1.8, '#58a8ff'], [-400, 0, -150, 1.1, '#ffb02e'], [-430, 0, 120, 1.5, '#ff5ca8'], [-290, 0, -180, 0.9, '#58a8ff']]
    .map(s => { const o = new THREE.Group(), big = s[0] < -250; o.position.copy(P(s[0], s[1] || landH(s[0], -s[2]) + 26, s[2])); o.rotation.y = s[3]; o.scale.setScalar(big ? 2 : 1.1); scene.add(o); return { o, m: gateM(s[4]) }; });
  fetch(new URL('./gate.bin', import.meta.url)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(buf => {
    const dv = new DataView(buf), td = new TextDecoder(); if (td.decode(new Uint8Array(buf, 0, 4)) !== 'RLM1') throw 0;
    const n = dv.getUint32(4, true), radius = dv.getFloat32(8, true), padTo = k => (4 - (k % 4)) % 4; let o = 12; const geos = [];
    for (let k = 0; k < n; k++) { o += 12; const nv = dv.getUint32(o, true), ni = dv.getUint32(o + 4, true), isz = dv.getUint8(o + 8); o += 12;
      const q = new Int16Array(buf.slice(o, o + nv * 6)); o += nv * 6 + padTo(nv * 6);
      const idx = isz === 2 ? new Uint16Array(buf.slice(o, o + ni * 2)) : new Uint32Array(buf.slice(o, o + ni * 4)); o += ni * isz + padTo(ni * isz);
      const pos = new Float32Array(nv * 3); for (let i = 0; i < pos.length; i++) pos[i] = q[i] * 0.01;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); const ng = g.toNonIndexed(); ng.computeVertexNormals(); geos.push(ng); }
    gates.concat(spare).forEach(G => geos.forEach(g => { const m = new THREE.Mesh(g, G.m); m.scale.setScalar(3.3 / radius); m.castShadow = true; G.o.add(m); }));
  }).catch(() => gates.concat(spare).forEach(G => G.o.add(new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.3, 8, 32), G.m))));
  let nextGate = -1;
  function paintGates(n) { gates.forEach((G, i) => { G.m.emissive.set(i === n ? '#27e06a' : i < n ? '#ffffff' : '#58a8ff'); G.m.emissiveIntensity = i === n ? 1.6 : i < n ? 0.35 : 0.7; }); }

  // ---- drones ----
  const ductG = new THREE.CylinderGeometry(0.21, 0.21, 0.1, 14, 1, true), discG = new THREE.CircleGeometry(0.19, 14), armG = new THREE.BoxGeometry(0.78, 0.04, 0.07), canG = new THREE.BoxGeometry(0.22, 0.15, 0.32), motG = new THREE.CylinderGeometry(0.06, 0.06, 0.08, 8), bladeG = new THREE.BoxGeometry(0.36, 0.01, 0.045), camG = new THREE.BoxGeometry(0.1, 0.1, 0.06), ledG = new THREE.SphereGeometry(0.035, 8, 6);
  const discM = new THREE.MeshBasicMaterial({ color: '#c8d4e4', transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }), props = [];
  function drone(col, open, size) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.userData.body = body;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => { const x = q[0] * 0.27, z = q[1] * 0.27;
      if (open) add(motG, M.frame, x, 0.03, z, body); else add(ductG, M.duct, x, 0, z, body);
      add(discG, discM, x, open ? 0.09 : 0.03, z, body, true).rotation.x = -Math.PI / 2; props.push(add(bladeG, M.frame, x, open ? 0.085 : 0.025, z, body)); });
    [0.7854, -0.7854].forEach(a => { add(armG, M.frame, 0, 0, 0, body).rotation.y = a; });
    add(canG, col, 0, 0.1, 0, body); add(camG, M.dark, 0, 0.12, 0.18, body); add(ledG, new THREE.MeshBasicMaterial({ color: col.color }), 0, 0.1, -0.18, body, true);
    g.scale.setScalar(size); scene.add(g); return g;
  }
  // the stream: drones flying the course on the clock, each at its own speed. Three club drones wait in the case.
  const frac = x => x - Math.floor(x);
  const stream = [M.red, M.blue, M.amber, M.violet, M.red, M.blue, M.violet, M.amber, M.red, M.blue, M.amber, M.violet].map((c, i) => { const open = i % 4 === 3, size = open ? 2.6 : 2;
    return { d: drone(c, open, size), size, v: 15 + rnd() * 10, ph: i / 12 + rnd() * 0.05, lat: (rnd() - 0.5) * 4.6, up: rnd() * 1.7, roll: 0.25 + rnd() * 0.6 }; });
  const club = [0, 1, 2].map(k => ({ d: drone(M.green, false, 2), size: 2, v: 17 + k * 2.5, lat: (k - 1) * 1.8, up: 0.5 + k * 0.5, roll: 0.72 + k * 0.05 }));
  let unlockT = null;
  // everyone else out flying, each in its own way
  const others = [
    { d: drone(M.violet, false, 2.2), k: 'orbit', c: P(TX, 31, TN), r: 14, w: 0.5 }, { d: drone(M.amber, false, 2.2), k: 'orbit', c: P(TX, 44, TN), r: 9, w: -0.6, ph: 2 },
    { d: drone(M.blue, true, 2.8), k: 'loop', c: P(-80, 12, -46), r: 8, w: 1.1, yaw: 0.3 }, { d: drone(M.red, true, 2.8), k: 'eight', c: P(-72, 8, 24), r: 12, w: 0.6, ph: 1 },
    { d: drone(M.green, true, 2.8), k: 'eight', c: P(-64, 9, -38), r: 9, w: -0.55 }, { d: drone(M.amber, true, 2.8), k: 'line', a: P(-114, 9, -150), b: P(-114, 16, 130), w: 0.09 },
    { d: drone(M.violet, false, 2.2), k: 'hover', c: P(-15.5, 5, -13), w: 0.9 }, { d: drone(M.blue, false, 2.2), k: 'orbit', c: P(8, 22, 44), r: 18, w: 0.4, ph: 4 },
    { d: drone(M.red, false, 2.2), k: 'loop', c: P(60, 22, -28), r: 10, w: 0.8, yaw: 1.2 }, { d: drone(M.green, false, 2.4), k: 'eight', c: P(222, 12, -110), r: 34, w: 0.35 },
    { d: drone(M.amber, true, 4), k: 'eight', c: P(-320, 66, 10), r: 70, w: 0.25 }, { d: drone(M.blue, true, 4), k: 'orbit', c: P(-380, 82, -100), r: 60, w: 0.3 }, { d: drone(M.red, true, 3.4), k: 'loop', c: P(-205, 48, -70), r: 12, w: 0.9, yaw: 0.6 }, { d: drone(M.violet, true, 3.4), k: 'orbit', c: P(-170, 40, 40), r: 22, w: -0.45 }
  ];
  function fly(o, t, out) {
    const a = t * o.w + (o.ph || 0);
    if (o.k === 'orbit') return out.set(o.c.x + Math.cos(a) * o.r, o.c.y + Math.sin(a * 0.7) * 1.5, o.c.z + Math.sin(a) * o.r);
    if (o.k === 'eight') return out.set(o.c.x + Math.sin(a) * o.r, o.c.y + Math.sin(a * 2) * 2.5, o.c.z + Math.sin(a * 2) * o.r * 0.55);
    if (o.k === 'loop') return out.set(o.c.x + Math.cos(o.yaw) * Math.sin(a) * o.r, o.c.y - Math.cos(a) * o.r * 0.8, o.c.z + Math.sin(o.yaw) * Math.sin(a) * o.r);
    if (o.k === 'line') return out.lerpVectors(o.a, o.b, 0.5 - 0.5 * Math.cos(a * 2));
    return out.set(o.c.x + Math.sin(a * 0.6) * 1.2, o.c.y + Math.sin(a) * 1.4, o.c.z + Math.cos(a * 0.5) * 1.2);
  }

  // ---- the club drone case, beside the walk just inside the street gate ----
  const logoTex = new THREE.TextureLoader().load(new URL('../media/brophy-fpv-logo.svg', import.meta.url).href); logoTex.colorSpace = THREE.SRGBColorSpace;
  const logoM = new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const kase = new THREE.Group(), lid = new THREE.Group(); kase.position.copy(P(-91, 0.08, -22.5)); kase.rotation.y = Math.PI; scene.add(kase);
  box(7.4, 1.8, 5, 0, 0.9, 0, M.kase, kase); box(6.8, 0.1, 4.4, 0, 1.82, 0, M.foam, kase); lid.position.set(0, 1.8, -2.5); kase.add(lid); box(7.4, 0.7, 5, 0, 0.35, 2.5, M.kase, lid);
  add(new THREE.PlaneGeometry(3.6, 3.6), logoM, 0, 0.72, 2.5, lid, true).rotation.x = -Math.PI / 2; [-2.6, 2.6].forEach(x => box(0.7, 0.6, 0.2, x, 1.5, 2.6, M.red, kase));
  const lawnLogo = add(new THREE.PlaneGeometry(18, 18), logoM, 0, 0, 0, scene, true); lawnLogo.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); lawnLogo.position.copy(P(-70, 0.12, 22));   // reads right way up from the street

  // ---- billboards: fixed signs, on roofs and on the street gate. [centre, facing, width, post length] ----
  const BD = { sims: [P(3, 17.2, -3), V(0.8, 0.6, 0.05), 12, 2.2], clear: [P(-27.5, 10.6, -23), V(1, 0.3, -0.7), 12, 2.2], unlock: [P(-98.6, 12.6, -13), V(1, 0, 0), 10.5, 1], own: [P(-140, 9.8, -13), V(1, 0, 0), 13, 5.8], path: [P(-211, 36, -16), V(1, 0.2, 0), 11, 27] };
  const boards = [].slice.call(sec.querySelectorAll('.fl-board')).filter(el => BD[el.getAttribute('data-b')]).map(el => {
    const d = BD[el.getAttribute('data-b')], W = d[2], H = W * 0.6, g = new THREE.Group(); g.position.copy(d[0]); g.lookAt(t1.copy(d[0]).add(d[1])); scene.add(g);
    box(W, H, 0.3, 0, 0, 0, M.sign, g); box(W + 0.5, H + 0.5, 0.2, 0, 0, -0.12, M.post, g); [-W * 0.32, W * 0.32].forEach(x => box(0.35, d[3], 0.35, x, -H / 2 - d[3] / 2, -0.3, M.post, g));
    g.updateMatrixWorld(true); return { el, g, W, H, n: d[1].clone().normalize(), c: d[0] };
  });
  const ray = new THREE.Raycaster();

  // ---- progress rail ----
  const rail = sec.querySelector('.fl-prog'), STOPS = [['Sims', C_IN], ['Clearance', cu(-42)], ['Club drones', cu(-80)], ['Your drones', cu(-116)], ['Pilot Path', cu(-172)]];
  const END = 0.93, pOf = u => u * END;                                                     // the last 7% of the scroll the camera holds still while the canvas fades
  boards.forEach(b => { const k = b.el.getAttribute('data-b'), un = nearU(ccurve, b.c.x, -b.c.z, b.c.y);
    if (k === 'path') { b.a = cu(-150); b.b = 2; b.f = 0.03; b.pull = 0.5; b.keep = true; } else { b.a = un - 30 / LENC; b.b = un - 9 / LENC; b.f = 13 / LENC; b.pull = 0.72; } if (k === 'sims') { b.pull = 0.4; b.a = un - 44 / LENC; b.b = un - 16 / LENC; } });
  let mark = null; const stopEls = [];
  if (rail) {
    rail.innerHTML = '<i class="line"></i>';
    STOPS.forEach(s => { const a = document.createElement('button'); a.type = 'button'; a.className = 'stop'; a.style.top = (s[1] * 100) + '%'; a.innerHTML = '<span>' + s[0] + '</span>';
      a.addEventListener('click', () => { const span = sec.offsetHeight - stage.offsetHeight; window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY + span * pOf(s[1]) + 2 }); }); rail.appendChild(a); stopEls.push(a); });
    mark = document.createElement('i'); mark.className = 'me'; rail.appendChild(mark);
  }
  const checks = [].slice.call(sec.querySelectorAll('.fl-parts li')), lockEl = sec.querySelector('.fl-lock');

  // ---- camera ----
  const LOOK_0 = P(4, 14, -9), LOOK_Z = P(-12, 14, 0), WEST = V(-1, 0, 0);
  const cP = V(0, 0, 0), camL = V(0, 0, 0), pos = V(0, 0, 0), dir = V(0, 0, 0), side = V(0, 0, 0), from = V(0, 0, 0), look = V(0, 0, 0);
  const at = (u, out) => curve.getPointAt(clamp(u), out);
  let target = 0, cur = -1, raf = 0, visible = true, wide = true, gone = false, lastFade = -1;
  function progress() { const r = sec.getBoundingClientRect(), span = r.height - stage.offsetHeight; return span > 0 ? clamp(-r.top / span) : 0; }
  function setDrone(d, p, ahead, roll, t, i, pitch) { d.position.copy(p); look.copy(p).add(ahead); d.lookAt(look); d.userData.body.rotation.set(pitch == null ? 0.24 : pitch, 0, roll + Math.sin(t * 1.3 + i) * 0.06); }
  // one drone at `us` along the course; `ease` 0..1 fades its sideways wander in
  function place(s, us, t, i, ease) {
    at(us, pos); curve.getTangentAt(us, dir); side.crossVectors(UP, dir).normalize(); curve.getTangentAt(clamp(us + 0.004), t3);
    const turn = Math.max(-0.9, Math.min(0.9, (dir.x * t3.z - dir.z * t3.x) * 14)), sp = 1 - tight(us) * 0.9, e = ease == null ? 1 : ease;
    pos.addScaledVector(side, (s.lat + Math.sin(t * 0.7 + i * 2.1) * 1.1) * sp * e); pos.y += s.up * (0.3 + 0.7 * sp) + Math.sin(t * 1.1 + i * 1.7) * 0.45 * sp * e;
    s.d.scale.setScalar(Math.max(0.001, s.size * sstep(0, 0.02, us) * sstep(1, 0.98, us)));
    setDrone(s.d, pos, dir, turn + Math.PI * 2 * sstep(s.roll, s.roll + 0.03, us), t, i);
  }
  function draw(t) {
    const p = clamp(cur), u = clamp(p / END);
    stream.forEach((s, i) => place(s, frac(t * s.v / LEN + s.ph), t, i));
    const open = u > C_OPEN; if (!open) unlockT = null; else if (unlockT == null) unlockT = t;
    club.forEach((s, k) => {
      const tau = unlockT == null ? -1 : t - unlockT - 0.5 - k * 0.9;
      from.set((1 - k) * 2.2, 2.4, 0).applyAxisAngle(UP, kase.rotation.y).add(kase.position);
      if (tau < 0) { s.d.scale.setScalar(2); s.d.position.copy(from); s.d.rotation.set(0, Math.PI / 2, 0); s.d.userData.body.rotation.set(0, 0, 0); return; }
      if (tau < 1.8) { const j = smooth(tau / 1.8); at(UD_CASE, pos); curve.getTangentAt(UD_CASE, dir); pos.y += s.up * 0.3; pos.lerpVectors(from, pos, j); pos.y += Math.sin(j * Math.PI) * 4; s.d.scale.setScalar(2); setDrone(s.d, pos, dir, Math.PI * 2 * j, t, k + 20); return; }
      place(s, frac(UD_CASE + (tau - 1.8) * s.v / LEN), t, k + 20, clamp((tau - 1.8) / 1.5));
    });
    lid.rotation.x = -1.95 * sstep(C_LID0, C_OPEN, u);
    others.forEach((o, i) => { fly(o, t, pos); fly(o, t + 0.06 * Math.sign(o.w), t3).sub(pos).normalize(); setDrone(o.d, pos, t3, o.k === 'hover' ? 0 : 0.4 * Math.sign(o.w), t, i + 9, o.k === 'hover' ? 0 : 0.24); if (o.k === 'hover') o.d.rotation.y = t * o.w; });
    props.forEach((b, i) => { b.rotation.y = t * 40 * (i % 2 ? 1 : -1); });

    // camera: on its own rail. Looks where it is going; looks at the chapel at the start, turns to each sign as
    // it comes up, pans round to Brophy after the street gate, then tips down as the canvas fades out.
    ccurve.getPointAt(u, cP); const ua = Math.min(1, u + 14 / LENC);
    if (ua - u > 0.002) ccurve.getPointAt(ua, dir).sub(cP).normalize(); else ccurve.getTangentAt(1, dir);
    side.crossVectors(UP, dir).normalize();
    const kt = 0, kd = sstep(C_DOWN, 1, u), fade = sstep(END + 0.005, 0.995, p);
    t3.copy(LOOK_Z).sub(cP).normalize(); look.copy(dir).multiplyScalar(1 - kt).addScaledVector(t3, kt).addScaledVector(side, Math.sin(kt * Math.PI) * 0.9).normalize();
    camL.copy(cP).addScaledVector(look, 40); camL.lerp(LOOK_0, 1 - sstep(0, C_IN, u));
    boards.forEach(b => { const w = bump(u, b.a, b.b, b.f) * b.pull; if (w > 0) camL.lerp(b.c, w); });
    if (kd > 0) { look.copy(camL).sub(cP).normalize().lerp(WEST, sstep(0.3, 1, kd)).normalize(); if (kd === 1) look.copy(WEST); camL.copy(cP).addScaledVector(look, 40); }
    if (!wide) { const fv = 76 - 18 * sstep(0.4, 1, kd); if (fv !== cam.fov) { cam.fov = fv; cam.updateProjectionMatrix(); } }   // the still background is drawn for 58 degrees
    cam.position.copy(cP); cam.up.copy(UP); cam.lookAt(camL);
    ccurve.getPointAt(Math.min(1, u + 0.04), t1); sun.target.position.set(t1.x, 0, t1.z); sun.position.copy(sun.target.position).addScaledVector(sunDir, 300);
    canvas.style.opacity = fade > 0 ? (1 - fade).toFixed(3) : ''; gone = fade > 0.45;
    if (window.FPVSky) { window.FPVSky.hold = p < 0.999; window.FPVSky.anchor = sec.offsetTop + sec.offsetHeight - stage.offsetHeight; }   // the page's layers sit still, as drawn, until the flight is over

    let n = 0; while (n < 5 && u > CG[n] + 0.002) n++;
    if (n !== nextGate) { nextGate = n; paintGates(n); }
    checks.forEach((li, i) => li.classList.toggle('ok', i < n));
    if (lockEl) { lockEl.classList.toggle('open', open); lockEl.textContent = open ? 'Unlocked' : 'Locked'; }
    if (mark) mark.style.top = (u * 100) + '%';
    stopEls.forEach((el, i) => el.classList.toggle('past', u >= STOPS[i][1] - 0.004));

    renderer.render(scene, cam);

    // map each sign's HTML (a 400 x 240 px box) onto its board's four corners on screen
    const w = stage.clientWidth, h = stage.clientHeight;
    boards.forEach(b => {
      let on = (!gone || b.keep) && t1.copy(cam.position).sub(b.c).normalize().dot(b.n) > 0.2; const q = [];
      if (on) for (let i = 0; i < 4; i++) { t2.set((i % 2 ? 0.5 : -0.5) * b.W, (i < 2 ? 0.5 : -0.5) * b.H, 0.17).applyMatrix4(b.g.matrixWorld).project(cam); if (t2.z > 1 || Math.abs(t2.x) > 4 || Math.abs(t2.y) > 4) on = false; q.push((t2.x + 1) / 2 * w, (1 - t2.y) / 2 * h); }
      if (on && Math.hypot(q[2] - q[0], q[3] - q[1]) < 60) on = false;
      if (on) { const dist = cam.position.distanceTo(b.c); ray.set(cam.position, t1.copy(b.c).sub(cam.position).normalize()); ray.far = dist - 2; if (ray.intersectObjects(occ, false).length) on = false; }
      b.el.classList.toggle('on', on);
      if (on) b.el.style.transform = quad(400, 240, q);
    });
  }
  // CSS matrix3d that maps a w x h box onto four screen points (top-left, top-right, bottom-left, bottom-right)
  function quad(w, h, q) {
    const adj = m => [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]];
    const mm = (a, b) => { const c = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += a[3 * i + k] * b[3 * k + j]; c[3 * i + j] = s; } return c; };
    const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
    const basis = (x1, y1, x2, y2, x3, y3, x4, y4) => { const m = [x1, x2, x3, y1, y2, y3, 1, 1, 1], v = mv(adj(m), [x4, y4, 1]); return mm(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]); };
    const s = basis(0, 0, w, 0, 0, h, w, h), d = basis(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]), m = mm(d, adj(s)); for (let i = 0; i < 9; i++) m[i] /= m[8];
    return 'matrix3d(' + [m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, 1, 0, m[2], m[5], 0, m[8]].map(x => +x.toFixed(6)).join(',') + ')';
  }
  function tick(ms) { raf = 0; const d = target - cur; cur = Math.abs(d) < 0.0002 ? target : cur + d * 0.14; draw(ms / 1000); if (visible) raf = requestAnimationFrame(tick); }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function onScroll() { target = progress(); kick(); }
  function size() { const w = stage.clientWidth, h = stage.clientHeight; wide = w / h > 0.9; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = wide ? 58 : 76; cam.updateProjectionMatrix(); onScroll(); }

  mood(); sec.classList.add('is-3d'); size(); cur = target = progress(); kick();
  window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', size);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }).observe(sec);
  window.addEventListener('fpv:sky', () => { mood(); kick(); });
  new MutationObserver(() => { mood(); kick(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); sec.classList.remove('is-3d'); visible = false; });
}
