/* Home page flight, second cut (2026-12-17, Micah: "more realistic, more detailed ... remake Brophy's
   campus ... more colorful ... focus on getting clearance, then unlocking club drones and flying your
   own ... a few other drones fly around ... follow a couple drones from well above Brophy ... past
   billboards with links ... a progress bar on the side ... I don't like being locked into a frame").

   The campus is the real one: building outlines, paths, roads, the field and the pool come from
   OpenStreetMap (home/campus.json, built by home/tools/make_campus.py). Scene units are metres,
   x = east, z = south, origin = the chapel tower. The camera sits above and AHEAD of the drones
   looking back at them, so the ground flows up the screen the same way the page does.
   The gate is the real 16 in Crystal Gate (home/gate.bin). Drones and gates are drawn far bigger
   than life so they read from the air.

   No WebGL / no modules: #flight never gets .is-3d and stays a plain header (sheet.css). */
import * as THREE from '../vendor/three.module.min.js';

const sec = document.getElementById('flight');
const stage = sec && sec.querySelector('.fl-stage');
const canvas = sec && sec.querySelector('canvas');
if (sec && stage && canvas) {
  fetch(new URL('./campus.json', import.meta.url)).then(r => { if (!r.ok) throw 0; return r.json(); }).then(start).catch(() => {});
}

function start(MAP) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffffff, 120, 420);
  const cam = new THREE.PerspectiveCamera(46, 1, 1, 1200);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const P = (x, h, n) => new THREE.Vector3(x, h, -n);          // east, height, north -> scene

  // ---- colour: coloured-pencil fills under ink lines; the dark scheme dims every fill ----
  const fills = [], inks = [];
  let BG = new THREE.Color(), INK = new THREE.Color(), SOFT = new THREE.Color(), dark = false;
  function fill(hex, opt) { const m = new THREE.MeshBasicMaterial(Object.assign({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide }, opt || {})); fills.push([m, hex]); return m; }
  function ink(hex, opt) { const m = new THREE.LineBasicMaterial(opt || {}); inks.push([m, hex]); return m; }
  const C = {
    stucco: fill('#efe3ca'), tile: fill('#c8694a'), flat: fill('#ddd3bf'), town: fill('#e9e2d3'), townroof: fill('#ded6c5'),
    lawn: fill('#bcd3a0'), field: fill('#9fc888'), road: fill('#cdc8be'), park: fill('#dcd7cc'), pool: fill('#8fc6e0'),
    trunk: fill('#b39673'), leaf: fill('#8db878'), board: fill('paper'), post: fill('#b39673'), cased: fill('#4a525e'), foam: fill('#2f3540'),
    red: fill('#b10312'), blue: fill('#2a72a0'), green: fill('#2d7a45'), amber: fill('#e0a11a'), violet: fill('#6c57b8'), white: fill('#f7f4ec'), body: fill('#3c4452')
  };
  const L = { ink: ink('ink'), soft: ink('soft'), frond: ink('#4f8a48'), red: ink('#b10312'), white: ink('#ffffff'), green: ink('#2d7a45'), gate: ink('soft') };
  function tokens() {
    const cs = getComputedStyle(document.documentElement), g = (n, d) => new THREE.Color((cs.getPropertyValue(n) || d).trim() || d);
    BG = g('--paper', '#f8f5ee'); INK = g('--ink', '#2d4565'); SOFT = g('--ink-soft', '#62768e');
    dark = document.documentElement.getAttribute('data-theme') === 'dark';
    scene.fog.color.copy(BG);
    fills.forEach(f => { if (f[1] === 'paper') f[0].color.copy(g('--glass-2', '#ffffff')); else { f[0].color.set(f[1]); if (dark) f[0].color.multiplyScalar(0.5).lerp(BG, 0.22); } });
    inks.forEach(f => { if (f[1] === 'ink') f[0].color.copy(INK); else if (f[1] === 'soft') f[0].color.copy(SOFT); else { f[0].color.set(f[1]); if (dark) f[0].color.lerp(new THREE.Color('#ffffff'), 0.25); } });
  }

  // ---- drawing helpers ----
  function solid(geo, mat, line, thr) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, mat));
    if (line !== null) g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, thr || 28), line || L.ink));
    return g;
  }
  function box(w, h, d, x, y, z, mat, parent, line) { const b = solid(new THREE.BoxGeometry(w, h, d), mat || C.stucco, line); b.position.set(x, y, z); (parent || scene).add(b); return b; }
  function shapeOf(p) { const s = new THREE.Shape(); for (let i = 0; i < p.length; i += 2) i ? s.lineTo(p[i], p[i + 1]) : s.moveTo(p[i], p[i + 1]); s.closePath(); return s; }
  // a flat patch on the ground (x, north pairs)
  function patch(p, mat, y, outline) {
    const geo = new THREE.ShapeGeometry(shapeOf(p)); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, mat); m.position.y = y; scene.add(m);
    if (outline) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), outline); e.position.y = y + 0.02; scene.add(e); }
  }
  // a wall standing on the ground with arches cut up from the floor
  function wall(w, h, t, holes, mat, parent, x, y, z, ry) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h); s.lineTo(w / 2, h); s.lineTo(w / 2, 0);
    holes.slice().sort((a, b) => b.x - a.x).forEach(o => { const r = o.w / 2; s.lineTo(o.x + r, 0); s.lineTo(o.x + r, o.h - r); s.absarc(o.x, o.h - r, r, 0, Math.PI, false); s.lineTo(o.x - r, 0); });
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 10 }); geo.translate(0, 0, -t / 2);
    const m = solid(geo, mat); m.position.set(x, y, z); if (ry) m.rotation.y = ry; (parent || scene).add(m); return m;
  }
  function segs(pts, mat, parent) { const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), mat || L.ink); (parent || scene).add(l); return l; }

  // ---- ground: lawn, roads, paths, parking, the field and the pool (from the map) ----
  patch([-100, -62, -30, -62, -30, 56, -100, 56], C.lawn, 0.02, L.soft);                    // the front lawn
  patch([30, -3, 37, -3, 37, 3, 30, 3], C.lawn, 0.02);
  MAP.areas.forEach(a => patch(a.p, a.k === 'field' ? C.field : a.k === 'pool' ? C.pool : C.park, a.k === 'parking' ? 0.03 : 0.05, a.k === 'parking' ? null : L.ink));
  (function roads() {
    const pos = [];
    MAP.roads.forEach(r => {
      for (let i = 0; i + 3 < r.p.length; i += 2) {
        const ax = r.p[i], an = r.p[i + 1], bx = r.p[i + 2], bn = r.p[i + 3], dx = bx - ax, dn = bn - an, len = Math.hypot(dx, dn) || 1, nx = -dn / len * r.w / 2, nn = dx / len * r.w / 2;
        const a = [ax + nx, an + nn], b = [bx + nx, bn + nn], c = [bx - nx, bn - nn], d = [ax - nx, an - nn];
        [a, b, c, a, c, d].forEach(q => pos.push(q[0], 0.04, -q[1]));
      }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); scene.add(new THREE.Mesh(g, C.road));
    const p = []; MAP.paths.forEach(q => { for (let i = 0; i + 3 < q.length; i += 2) p.push(P(q[i], 0.07, q[i + 1]), P(q[i + 2], 0.07, q[i + 3])); });
    segs(p, L.soft);
    const rail = []; [-121.2, -119.2].forEach(x => rail.push(P(x, 0.08, -175), P(x, 0.08, 150))); segs(rail, L.ink);   // light rail down Central
    const f = MAP.areas.filter(a => a.k === 'field')[0];
    if (f) { const xs = f.p.filter((v, i) => !(i % 2)), ns = f.p.filter((v, i) => i % 2), x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), n0 = Math.min.apply(0, ns), n1 = Math.max.apply(0, ns), mid = (n0 + n1) / 2, w = [];
      w.push(P(x0 + 4, 0.09, mid), P(x1 - 4, 0.09, mid));
      for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, b = (i + 1) / 28 * 6.2832; w.push(P((x0 + x1) / 2 + Math.cos(a) * 9, 0.09, mid + Math.sin(a) * 9), P((x0 + x1) / 2 + Math.cos(b) * 9, 0.09, mid + Math.sin(b) * 9)); }
      segs(w, L.white); }
  })();

  // ---- buildings: real outlines; Brophy's own in cream stucco, the 1928 ones with clay tile roofs ----
  MAP.buildings.forEach(b => {
    const sh = shapeOf(b.p), brophy = b.k !== 'town';
    const geo = new THREE.ExtrudeGeometry(sh, { depth: b.h, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
    scene.add(solid(geo, brophy ? C.stucco : C.town, brophy ? L.ink : L.soft));
    const cap = new THREE.ShapeGeometry(sh); cap.rotateX(-Math.PI / 2);
    const top = new THREE.Mesh(cap, b.k === 'tile' ? C.tile : brophy ? C.flat : C.townroof); top.position.y = b.h + 0.03; scene.add(top);
    const xs = b.p.filter((v, i) => !(i % 2)), ns = b.p.filter((v, i) => i % 2), x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), n0 = Math.min.apply(0, ns), n1 = Math.max.apply(0, ns);
    if (b.k === 'tile') {                                  // a gable along the long side
      const ew = (x1 - x0) > (n1 - n0), span = (ew ? n1 - n0 : x1 - x0) * 0.5 + 0.6, len = (ew ? x1 - x0 : n1 - n0) + 1, rise = Math.min(4.2, span * 0.5);
      const g = new THREE.Shape(); g.moveTo(-span, 0); g.lineTo(0, rise); g.lineTo(span, 0); g.closePath();
      const rg = new THREE.ExtrudeGeometry(g, { depth: len, bevelEnabled: false }); rg.translate(0, 0, -len / 2); if (ew) rg.rotateY(Math.PI / 2);
      const r = solid(rg, C.tile); r.position.set((x0 + x1) / 2, b.h + 0.05, -(n0 + n1) / 2); scene.add(r);
    }
    if (brophy && b.p.length <= 22) {                      // two rows of windows on the long faces
      const w = [], rows = b.h > 8 ? [3, 6.4] : [3], ew = (x1 - x0) > (n1 - n0);
      for (let s = 3; s < (ew ? x1 - x0 : n1 - n0) - 3; s += 4.2) rows.forEach(y => [0, 1].forEach(side => {
        const q = (a, yy) => ew ? P(x0 + a, yy, side ? n1 + 0.06 : n0 - 0.06) : P(side ? x1 + 0.06 : x0 - 0.06, yy, n0 + a);
        w.push(q(s, y - 1), q(s, y + 1), q(s, y + 1), q(s + 1.5, y + 1), q(s + 1.5, y + 1), q(s + 1.5, y - 1), q(s + 1.5, y - 1), q(s, y - 1));
      }));
      segs(w, L.soft);
    }
  });

  // ---- the chapel tower (from the photo: square shaft, arched belfry, eight-sided drum, dome, cross) ----
  const tower = new THREE.Group(); tower.position.copy(P(-7.5, 0, 0)); scene.add(tower);
  box(7, 22, 7, 0, 11, 0, C.stucco, tower); box(7.9, 0.5, 7.9, 0, 22.25, 0, C.stucco, tower);
  const two = [{ x: -1.45, w: 1.9, h: 4.6 }, { x: 1.45, w: 1.9, h: 4.6 }];
  wall(6.4, 6, 0.5, two, C.stucco, tower, 0, 22.5, 2.95); wall(6.4, 6, 0.5, two, C.stucco, tower, 0, 22.5, -2.95);
  wall(5.4, 6, 0.5, two, C.stucco, tower, 2.95, 22.5, 0, Math.PI / 2); wall(5.4, 6, 0.5, two, C.stucco, tower, -2.95, 22.5, 0, Math.PI / 2);
  box(7.2, 0.45, 7.2, 0, 28.72, 0, C.stucco, tower);
  [[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2], [3.2, 3.2]].forEach(q => { const f = solid(new THREE.ConeGeometry(0.42, 1.5, 4), C.stucco); f.position.set(q[0], 29.7, q[1]); tower.add(f); });
  const drum = solid(new THREE.CylinderGeometry(2.5, 2.6, 4, 8), C.stucco, L.ink, 20); drum.position.y = 30.95; tower.add(drum);
  const dome = solid(new THREE.SphereGeometry(2.7, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), C.tile, L.ink, 1); dome.position.y = 32.95; tower.add(dome);
  const lant = solid(new THREE.CylinderGeometry(0.45, 0.5, 1.2, 6), C.stucco); lant.position.y = 36.2; tower.add(lant);
  box(0.18, 2, 0.18, 0, 37.8, 0, C.stucco, tower); box(1.1, 0.18, 0.18, 0, 38.1, 0, C.stucco, tower);

  // ---- the colonnade in front of the halls: a row of arches with a finial on every pier ----
  (function colonnade() {
    const n = 11, w = 78, step = w / n, holes = [];
    for (let i = 0; i < n; i++) holes.push({ x: -w / 2 + step * (i + 0.5), w: step - 1.5, h: 6.3 });
    wall(w, 7.7, 0.9, holes, C.stucco, scene, -37, 0, 13, Math.PI / 2);
    for (let i = 0; i <= n; i++) { const f = solid(new THREE.ConeGeometry(0.5, 1.6, 6), C.stucco); f.position.set(-37, 8.5, 13 - w / 2 + step * i); scene.add(f); }
    patch([-36, -52, -27, -52, -27, 26, -36, 26], C.park, 0.03);
  })();

  // ---- trees: palms down Central and the lawn, round trees around the halls ----
  const palmGeo = new THREE.CylinderGeometry(0.28, 0.42, 1, 6);
  function palm(x, n, h) {
    const t = solid(palmGeo, C.trunk, L.soft); t.scale.y = h; t.position.copy(P(x, h / 2, n)); scene.add(t);
    const p = [], o = P(x, h, n);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + x, c = new THREE.QuadraticBezierCurve3(o, V(o.x + Math.cos(a) * 2.2, h + 1.6, o.z + Math.sin(a) * 2.2), V(o.x + Math.cos(a) * 4.4, h - 1.4, o.z + Math.sin(a) * 4.4)), q = c.getPoints(5); for (let k = 0; k < 5; k++) p.push(q[k], q[k + 1]); }
    segs(p, L.frond);
  }
  for (let n = -160; n <= 140; n += 17) { palm(-104, n, 13 + (n % 3)); palm(-137, n + 8, 12 + (n % 2)); }
  for (let n = -56; n <= 50; n += 15) palm(-44, n, 11);
  const treeGeo = new THREE.IcosahedronGeometry(3.4, 0);
  [[-92, 44], [-88, 22], [-94, -50], [-60, 48], [36, -62], [34, 30], [60, 0], [120, 40], [160, -10], [98, -60], [172, -44], [-20, 62], [10, 58], [140, -112], [60, -104], [-90, -2]].forEach((q, i) => {
    const t = solid(treeGeo, C.leaf, L.soft, 1); t.position.copy(P(q[0], 5.2, q[1])); t.rotation.y = i; t.scale.setScalar(0.85 + (i % 3) * 0.15); scene.add(t);
    box(0.5, 3.4, 0.5, q[0], 1.7, -q[1], C.trunk, scene, L.soft);
  });

  // ---- the course ----
  const GN = [-4, -17, -30, -43, -56];                                   // five gates down the lawn = the five clearance parts
  const curve = new THREE.CatmullRomCurve3([
    P(-7.5, 43, 0), P(-22, 35, -2), P(-42, 19, 2), P(-60, 9, 7), P(-71, 5.6, 6),
    P(-74, 5.1, GN[0]), P(-74, 5.1, GN[1]), P(-74, 5.1, GN[2]), P(-74, 5.1, GN[3]), P(-74, 5.1, GN[4]),
    P(-69, 6, -64), P(-52, 8, -62), P(-28, 10, -61), P(6, 14, -60), P(42, 17, -57), P(95, 18, -58), P(135, 17, -70),
    P(170, 11, -90), P(205, 7.5, -104), P(230, 7.5, -122), P(236, 7.5, -142)
  ], false, 'catmullrom', 0.5);
  const LEN = curve.getLength();
  const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), UP = V(0, 1, 0);
  function nearestU(x, n) { let best = 0, bd = 1e9; for (let i = 0; i <= 400; i++) { curve.getPointAt(i / 400, tmp); const d = (tmp.x - x) * (tmp.x - x) + (tmp.z + n) * (tmp.z + n); if (d < bd) { bd = d; best = i / 400; } } return best; }
  function dirAt(u, out) { curve.getTangentAt(Math.max(0, Math.min(1, u)), out); out.y = 0; return out.normalize(); }
  // the travel direction the camera uses: averaged, so turns swing the view gently
  const hs = V(0, 0, 0);
  function heading(u, out) { out.set(0, 0, 0); for (let k = -3; k <= 3; k++) out.add(dirAt(u + k * 0.012, hs)); return out.normalize(); }

  // ---- gates ----
  const gates = GN.map(n => { const g = new THREE.Group(); g.position.copy(P(-74, 5.1, n)); scene.add(g); return { g, z: -n, line: new THREE.LineBasicMaterial(), glow: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }) }; });
  fetch(new URL('./gate.bin', import.meta.url)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(buf => {
    const pack = parsePack(buf), s = 4.7 / pack.radius;
    gates.forEach(G => Object.keys(pack.parts).forEach(k => {
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(pack.parts[k], 22), G.line), f = new THREE.Mesh(pack.parts[k], G.glow);
      e.scale.setScalar(s); f.scale.setScalar(s); G.g.add(f); G.g.add(e);
    }));
    paintGates();
  }).catch(() => { gates.forEach(G => G.g.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.TorusGeometry(4.7, 0.3, 6, 28), 1), G.line))); paintGates(); });
  function parsePack(buf) {                                // "RLM1" pack, same reader as the Crystal Gates site
    const dv = new DataView(buf), td = new TextDecoder();
    if (td.decode(new Uint8Array(buf, 0, 4)) !== 'RLM1') throw 0;
    const n = dv.getUint32(4, true), radius = dv.getFloat32(8, true), parts = {}; let o = 12; const padTo = k => (4 - (k % 4)) % 4;
    for (let k = 0; k < n; k++) {
      const name = td.decode(new Uint8Array(buf, o, 12)).replace(/\0+$/, ''); o += 12;
      const nv = dv.getUint32(o, true), ni = dv.getUint32(o + 4, true), isz = dv.getUint8(o + 8); o += 12;
      const q = new Int16Array(buf.slice(o, o + nv * 6)); o += nv * 6 + padTo(nv * 6);
      const idx = isz === 2 ? new Uint16Array(buf.slice(o, o + ni * 2)) : new Uint32Array(buf.slice(o, o + ni * 4)); o += ni * isz + padTo(ni * isz);
      const pos = new Float32Array(nv * 3); for (let i = 0; i < pos.length; i++) pos[i] = q[i] * 0.01;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); parts[name] = g;
    }
    return { parts, radius };
  }
  let nextGate = 0;
  function paintGates() {
    const green = new THREE.Color(dark ? '#5fbd7d' : '#2d7a45');
    gates.forEach((G, i) => { const next = i === nextGate; G.line.color.copy(next ? green : (i < nextGate ? INK : SOFT)); G.glow.color.copy(green); G.glow.visible = next; });
  }

  // ---- drones ----
  const ductGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.1, 12, 1, true), propGeo = new THREE.BufferGeometry().setFromPoints([V(-0.18, 0, 0), V(0.18, 0, 0), V(0, 0, -0.18), V(0, 0, 0.18)]);
  const armGeo = new THREE.BoxGeometry(0.78, 0.04, 0.07), canGeo = new THREE.BoxGeometry(0.22, 0.15, 0.32), lensGeo = new THREE.BoxGeometry(0.1, 0.1, 0.06), motGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.08, 8);
  const ringPts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, b = (i + 1) / 16 * 6.2832; ringPts.push(V(Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2), V(Math.cos(b) * 0.2, 0, Math.sin(b) * 0.2)); }
  const discGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
  const allProps = [];
  function drone(colour, open, size) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.userData.body = body;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => {
      if (open) { const m = solid(motGeo, C.body, L.ink); m.position.set(q[0] * 0.27, 0.03, q[1] * 0.27); body.add(m); const d = new THREE.LineSegments(discGeo, L.soft); d.position.set(q[0] * 0.27, 0.08, q[1] * 0.27); body.add(d); }
      else { const d = solid(ductGeo, C.white, L.ink, 30); d.position.set(q[0] * 0.27, 0, q[1] * 0.27); body.add(d); }
      const p = new THREE.LineSegments(propGeo, L.ink); p.position.set(q[0] * 0.27, open ? 0.08 : 0.02, q[1] * 0.27); body.add(p); allProps.push(p);
    });
    [0.7854, -0.7854].forEach(a => { const arm = solid(armGeo, C.body, L.ink); arm.rotation.y = a; body.add(arm); });
    const can = solid(canGeo, colour, L.ink); can.position.y = 0.1; body.add(can);
    const lens = solid(lensGeo, C.body, L.ink); lens.position.set(0, 0.12, -0.18); body.add(lens);
    g.scale.setScalar(size); scene.add(g); return g;
  }
  // the squad: two leaders the whole way, three club drones from the case, three of "your own" at the end
  const U_UNLOCK = nearestU(-72, -62), U_OWN = nearestU(150, -80), U_SIMS = nearestU(-58, 8), U_CLEAR = nearestU(-74, -24), U_PATH = nearestU(234, -136);
  const squad = [
    { d: drone(C.red, false, 3.6), lat: -2.2, back: 0 }, { d: drone(C.blue, false, 3.6), lat: 2.6, back: 5 },
    { d: drone(C.green, false, 3.6), lat: -6.5, back: 10, from: U_UNLOCK, club: 0 }, { d: drone(C.green, false, 3.6), lat: 0.4, back: 12, from: U_UNLOCK + 0.012, club: 1 }, { d: drone(C.green, false, 3.6), lat: 7, back: 10, from: U_UNLOCK + 0.024, club: 2 },
    { d: drone(C.amber, true, 5.2), lat: -11, back: 3, from: U_OWN, own: P(120, 40, -150) }, { d: drone(C.violet, true, 4.2), lat: 11, back: 6, from: U_OWN + 0.015, own: P(210, 44, -20) }, { d: drone(C.amber, false, 2.8), lat: 0, back: -6, from: U_OWN + 0.03, own: P(250, 36, -160) }
  ];
  // others just out flying: round the tower, over the lawn, over the field, down Central
  const others = [
    { d: drone(C.violet, false, 3), c: P(-7.5, 31, 0), rx: 15, rz: 15, w: 0.45, ph: 0 }, { d: drone(C.amber, false, 3), c: P(-7.5, 27, 0), rx: 19, rz: 19, w: -0.36, ph: 2 },
    { d: drone(C.blue, true, 4.4), c: P(-66, 9, 34), rx: 20, rz: 15, w: 0.6, ph: 1 }, { d: drone(C.red, true, 4.4), c: P(-66, 12, 34), rx: 20, rz: 15, w: 0.6, ph: 4.2 },
    { d: drone(C.green, true, 4.4), c: P(220, 12, -106), rx: 34, rz: 22, w: 0.5, ph: 0, eight: true }, { d: drone(C.violet, false, 3), c: P(220, 16, -106), rx: 34, rz: 22, w: 0.5, ph: 3.1, eight: true }, { d: drone(C.blue, false, 3), c: P(215, 9, -120), rx: 16, rz: 26, w: -0.7, ph: 1 },
    { d: drone(C.amber, true, 4.4), c: P(-120, 16, -10), rx: 4, rz: 120, w: 0.22, ph: 0 }
  ];

  // ---- the club drone case: opens when the clearance gates are behind you ----
  const logoTex = new THREE.TextureLoader().load(new URL('../media/brophy-fpv-logo.svg', import.meta.url).href, () => { needDraw = true; }); logoTex.colorSpace = THREE.SRGBColorSpace;
  const logoMat = new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const kase = new THREE.Group(), lid = new THREE.Group(); scene.add(kase);
  box(11, 2.6, 7.6, 0, 1.3, 0, C.cased, kase); box(10.2, 0.2, 6.8, 0, 2.62, 0, C.foam, kase, null);
  lid.position.set(0, 2.6, -3.8); kase.add(lid); box(11, 1, 7.6, 0, 0.5, 3.8, C.cased, lid);
  const lidLogo = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), logoMat); lidLogo.rotation.x = -Math.PI / 2; lidLogo.position.set(0, 1.03, 3.8); lid.add(lidLogo);
  [-4, 4].forEach(x => box(1, 0.9, 0.3, x, 2.2, 3.95, C.red, kase));
  const lawnLogo = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), logoMat); lawnLogo.rotation.x = -Math.PI / 2; lawnLogo.position.copy(P(-66, 0.1, 34)); scene.add(lawnLogo);

  // ---- billboards: a board on two posts in the scene, its words and links are real HTML laid over it ----
  const boards = [].slice.call(sec.querySelectorAll('.fl-board')).map(el => {
    const g = new THREE.Group(); scene.add(g);
    const face = new THREE.Group(); g.add(face);
    box(1, 1, 0.3, 0, 0, 0, C.board, face); [-0.42, 0.42].forEach(x => { const p = box(0.035, 1, 0.2, x, -0.9, -0.3, C.post, face); p.scale.y = 1; });
    return { el, g, face, key: el.getAttribute('data-b') };
  });
  const BU = { sims: U_SIMS, clear: U_CLEAR, unlock: U_UNLOCK, own: U_OWN, path: U_PATH }, SIDE = { sims: 1, clear: -1, unlock: 1, own: -1, path: 1 };
  let wide = true;
  function rig(u, k, pos) {                                // camera position for course fraction u (k = 0 high overview .. 1 following)
    curve.getPointAt(u, tmp); heading(u, tmp2);
    const H = 250 + (40 - 250) * k, D = 6 + (wide ? 25 : 20) * k;
    return pos.copy(tmp).addScaledVector(tmp2, D).addScaledVector(UP, H);
  }
  function place() {                                       // boards, the case: beside the course on a wide screen, on it on a phone
    const side = V(0, 0, 0), cp = V(0, 0, 0);
    boards.forEach(b => {
      const u = BU[b.key]; curve.getPointAt(u, tmp); heading(u, tmp2); side.crossVectors(UP, tmp2).normalize();
      const W = wide ? 21 : 19, Hh = W * 0.62;
      b.W = W; b.g.position.copy(tmp).addScaledVector(side, SIDE[b.key] * (wide ? 19 : 0)).addScaledVector(tmp2, wide ? 0 : 6); b.g.position.y = Math.max(8, tmp.y - (wide ? 0 : 6)) + (wide ? 2 : -3);
      b.face.scale.set(W, Hh, 1);
    });
    curve.getPointAt(U_UNLOCK, tmp); heading(U_UNLOCK, tmp2); side.crossVectors(UP, tmp2).normalize();
    kase.position.copy(tmp).addScaledVector(side, wide ? -13 : -9).addScaledVector(tmp2, 4); kase.position.y = 0; kase.rotation.y = Math.atan2(tmp2.x, tmp2.z);
  }

  // ---- progress rail ----
  const rail = sec.querySelector('.fl-prog'), STOPS = [['Sims', U_SIMS], ['Clearance', U_CLEAR], ['Club drones', U_UNLOCK], ['Your drones', U_OWN], ['Pilot Path', U_PATH]];
  const smooth = x => x * x * (3 - 2 * x), clamp = x => Math.min(1, Math.max(0, x));
  const uOf = p => smooth(clamp((p - 0.1) / 0.86));
  function pOf(u) { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (smooth(m) < u) a = m; else b = m; } return 0.1 + 0.86 * (a + b) / 2; }
  let mark = null; const stopEls = [];
  if (rail) {
    rail.innerHTML = '<i class="line"></i>';
    STOPS.forEach(s => { const a = document.createElement('button'); a.type = 'button'; a.className = 'stop'; a.style.top = (s[1] * 100) + '%'; a.innerHTML = '<span>' + s[0] + '</span>';
      a.addEventListener('click', () => { const span = sec.offsetHeight - stage.offsetHeight; window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY + span * pOf(Math.max(0, s[1] - 0.012)) }); }); rail.appendChild(a); stopEls.push(a); });
    mark = document.createElement('i'); mark.className = 'me'; rail.appendChild(mark);
  }
  const checks = [].slice.call(sec.querySelectorAll('.fl-parts li')), lockEl = sec.querySelector('.fl-lock');

  // ---- frame ----
  let target = 0, cur = -1, raf = 0, visible = true, needDraw = true, last = 0;
  const pos = V(0, 0, 0), dir = V(0, 0, 0), sideV = V(0, 0, 0), look = V(0, 0, 0), from = V(0, 0, 0), camPos = V(0, 0, 0), CENTER = P(40, 0, -30), a3 = V(0, 0, 0), b3 = V(0, 0, 0);
  function progress() { const r = sec.getBoundingClientRect(), span = r.height - stage.offsetHeight; return span > 0 ? clamp(-r.top / span) : 0; }
  function setDrone(d, p, ahead, roll, t, i) {
    d.position.copy(p); d.position.y += Math.sin(t * 1.7 + i * 1.9) * 0.35;
    look.copy(p).add(ahead); look.y = d.position.y; d.lookAt(look);
    d.userData.body.rotation.set(-0.2, 0, roll + Math.sin(t * 1.3 + i) * 0.05);
  }
  function draw(t) {
    const p = Math.max(0, cur), u = uOf(p), k = smooth(clamp(p / 0.12));
    // the squad
    const turn = (function () { dirAt(u, a3); dirAt(Math.min(1, u + 0.01), b3); return Math.max(-0.6, Math.min(0.6, (a3.x * b3.z - a3.z * b3.x) * 6)); })();
    squad.forEach((s, i) => {
      const us = clamp(u - s.back / LEN); curve.getPointAt(us, pos); dirAt(us, a3); sideV.crossVectors(UP, a3).normalize(); pos.addScaledVector(sideV, s.lat);
      let j = 1;
      if (s.from != null) {
        j = smooth(clamp((u - s.from) / 0.03)); s.d.visible = s.club != null ? true : j > 0;
        if (s.club != null) { from.set((s.club - 1) * 3.1, 3.4, 0).applyAxisAngle(UP, kase.rotation.y).add(kase.position); pos.lerpVectors(from, pos, j); pos.y += Math.sin(j * Math.PI) * 6; }
        else pos.lerpVectors(s.own, pos, j);
      }
      setDrone(s.d, pos, a3, j < 1 && s.club != null ? 0 : turn, t, i);
      if (s.club != null && j === 0) { s.d.rotation.set(0, kase.rotation.y, 0); s.d.userData.body.rotation.set(0, 0, 0); s.d.position.copy(from); }
    });
    lid.rotation.x = -1.9 * smooth(clamp((u - (U_UNLOCK - 0.03)) / 0.03));
    others.forEach((o, i) => {
      const a = t * o.w + o.ph, f = (aa, out) => out.set(o.c.x + Math.cos(aa) * o.rx, o.c.y, o.c.z + (o.eight ? Math.sin(aa * 2) * o.rz * 0.6 : Math.sin(aa) * o.rz));
      f(a, pos); f(a + 0.05 * Math.sign(o.w), a3).sub(pos).normalize(); setDrone(o.d, pos, a3, 0.35 * Math.sign(o.w), t, i + 9);
    });
    allProps.forEach((pr, i) => { pr.rotation.y = t * 38 * (i % 2 ? 1 : -1); });

    // camera: from high over the campus down to "above and ahead of the squad, looking back"
    curve.getPointAt(u, pos); rig(u, k, camPos); cam.position.copy(camPos); heading(u, dir);
    look.copy(CENTER).lerp(pos, k); cam.up.copy(dir).negate(); cam.lookAt(look);          // screen-up = where we came from
    scene.fog.near = 120 + (1 - k) * 260; scene.fog.far = 430 + (1 - k) * 500;

    // gates, checklist, lock
    let n = 0; const done = u >= U_CLEAR - 0.2; while (n < gates.length && done && pos.z > gates[n].z + 1) n++;
    if (n !== nextGate || cur < 0) { nextGate = n; paintGates(); }
    checks.forEach((li, i) => li.classList.toggle('ok', i < n));
    if (lockEl) { const open = u > U_UNLOCK - 0.012; lockEl.classList.toggle('open', open); lockEl.textContent = open ? 'Unlocked' : 'Locked'; }
    if (mark) mark.style.top = (u * 100) + '%';
    stopEls.forEach((el, i) => el.classList.toggle('past', u >= STOPS[i][1] - 0.012));

    renderer.render(scene, cam);

    // lay each board's HTML over its board
    const w = stage.clientWidth, h = stage.clientHeight;
    boards.forEach(b => {
      b.g.quaternion.copy(cam.quaternion);                    // boards always face the camera squarely, so the HTML sits on them exactly
      a3.copy(b.g.position).project(cam);
      b3.set(b.W / 2, 0, 0).applyQuaternion(b.g.quaternion).add(b.g.position).project(cam);
      const px = Math.abs(b3.x - a3.x) * w, sc = px / 300, on = a3.z < 1 && k > 0.6 && sc > 0.55 && Math.abs(u - BU[b.key]) < 0.1 && a3.y > -1.6 && a3.y < 1.6;
      b.g.visible = on;
      b.el.classList.toggle('on', on);
      if (on) b.el.style.transform = 'translate(-50%,-50%) translate(' + ((a3.x + 1) / 2 * w).toFixed(1) + 'px,' + ((1 - a3.y) / 2 * h).toFixed(1) + 'px) scale(' + Math.min(1.25, sc).toFixed(3) + ')';
    });
  }
  function tick(ms) {
    raf = 0; const t = ms / 1000;
    const d = target - cur; cur = Math.abs(d) < 0.0003 ? target : cur + d * 0.16;
    draw(t); last = ms;
    if (visible) raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function onScroll() { target = progress(); kick(); }
  function size() {
    const w = stage.clientWidth, h = stage.clientHeight; wide = w / h > 0.9;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = wide ? 46 : 62; cam.updateProjectionMatrix();
    place(); onScroll();
  }

  tokens(); sec.classList.add('is-3d');
  size(); cur = target = progress(); paintGates(); kick();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', size);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }).observe(sec);
  new MutationObserver(() => { tokens(); paintGates(); kick(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); sec.classList.remove('is-3d'); visible = false; });
}
