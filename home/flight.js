/* Home page flight (2026-12-17, Micah: "a nice scrolling animation similar to the RC Club one, but
   just drones ... a drone race, a couple crystal gates ... an exaggerated Brophy tour ... 3D").

   Scrolling flies the club whoop through five Crystal Gates: out of the IC (the sims), down the
   cloister, through the chapel bell tower and onto the front lawn. Everything is drawn like the
   rest of the site: paper-coloured faces that hide what is behind them, pencil edges on top.
   The gate is the real 16 in ring (home/gate.bin, the mesh pack from the Crystal Gates site).

   No WebGL / no module support: #flight never gets .is-3d and stays a plain header (sheet.css). */
import * as THREE from '../vendor/three.module.min.js';

const sec = document.getElementById('flight');
const stage = sec && sec.querySelector('.fl-stage');
const canvas = sec && sec.querySelector('canvas');
if (sec && stage && canvas) start();

function start() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));   // 1 px lines: a lower cap keeps them from going hairline

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffffff, 28, 120);
  const cam = new THREE.PerspectiveCamera(62, 1, 0.1, 700);

  // ---- pencil materials: every colour comes from the page's own tokens (light + dark) ----
  const M = {
    face: new THREE.MeshBasicMaterial({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide }),
    far:  new THREE.MeshBasicMaterial({ fog: false }),
    ink:  new THREE.LineBasicMaterial(),
    soft: new THREE.LineBasicMaterial(),
    grid: new THREE.LineBasicMaterial({ transparent: true, opacity: 0.5 }),
    farl: new THREE.LineBasicMaterial({ fog: false }),
    rust: new THREE.LineBasicMaterial()
  };
  const C = {};
  function tokens() {
    const cs = getComputedStyle(document.documentElement);
    const get = (n, d) => new THREE.Color((cs.getPropertyValue(n) || d).trim() || d);
    C.bg = get('--glass', '#f3eee2'); C.ink = get('--ink', '#2d4565'); C.soft = get('--ink-soft', '#62768e');
    C.rust = get('--rust', '#b0532a'); C.green = get('--green', '#2d7045');
    M.face.color.copy(C.bg); M.far.color.copy(C.bg); scene.fog.color.copy(C.bg);
    M.ink.color.copy(C.ink); M.soft.color.copy(C.soft); M.rust.color.copy(C.rust);
    M.grid.color.copy(C.soft).lerp(C.bg, 0.55); M.farl.color.copy(C.soft).lerp(C.bg, 0.35);
  }
  tokens();

  // ---- drawing helpers ----
  function solid(geo, line, thr) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, M.face));
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, thr || 28), line || M.ink));
    return g;
  }
  function box(w, h, d, x, y, z, line) { const b = solid(new THREE.BoxGeometry(w, h, d), line); b.position.set(x, y, z); scene.add(b); return b; }
  // a wall standing on the ground, facing z, with openings cut up from the floor ({x,w,h,arch})
  function wall(w, h, t, holes, x, y, z, ry) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h); s.lineTo(w / 2, h); s.lineTo(w / 2, 0);
    holes.slice().sort((a, b) => b.x - a.x).forEach(o => {
      const r = o.w / 2;
      s.lineTo(o.x + r, 0);
      if (o.arch) { s.lineTo(o.x + r, o.h - r); s.absarc(o.x, o.h - r, r, 0, Math.PI, false); }
      else { s.lineTo(o.x + r, o.h); s.lineTo(o.x - r, o.h); }
      s.lineTo(o.x - r, 0);
    });
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 14 });
    geo.translate(0, 0, -t / 2);
    const m = solid(geo);
    m.position.set(x, y, z); if (ry) m.rotation.y = ry;
    scene.add(m); return m;
  }
  function lines(pts, mat) { const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), mat || M.ink); scene.add(l); return l; }
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---- ground: the paper's own grid, a launch pad and a landing pad ----
  const grid = new THREE.GridHelper(720, 180); grid.material = M.grid; grid.position.set(0, 0, -150); scene.add(grid);
  function pad(z) {
    const p = [], r = 1.5;
    [[-r, -r, r, -r], [r, -r, r, r], [r, r, -r, r], [-r, r, -r, -r]].forEach(q => p.push(V(q[0], 0.02, z + q[1]), V(q[2], 0.02, z + q[3])));
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, b = (i + 1) / 24 * 6.2832; p.push(V(Math.cos(a) * 0.9, 0.02, z + Math.sin(a) * 0.9), V(Math.cos(b) * 0.9, 0.02, z + Math.sin(b) * 0.9)); }
    lines(p, M.rust);
  }
  pad(10); pad(-192);

  // ---- 1. the IC: two sim computers, flown straight through ----
  wall(22, 7, 0.5, [{ x: 0, w: 7, h: 5 }], 0, 0, -4);
  wall(22, 7, 0.5, [{ x: 0, w: 7, h: 5 }], 0, 0, -24);
  box(0.5, 7, 20, -11, 3.5, -14); box(0.5, 7, 20, 11, 3.5, -14);
  box(23.4, 0.4, 21.4, 0, 7.2, -14);
  [-4.6, 4.6].forEach(x => {
    box(3.2, 0.12, 1.5, x, 1.0, -14);                                             // desk top
    box(0.12, 1, 1.3, x - 1.5, 0.5, -14); box(0.12, 1, 1.3, x + 1.5, 0.5, -14);   // legs
    const mon = box(1.9, 1.05, 0.08, x, 1.75, -14, M.rust); mon.rotation.y = x < 0 ? 1.15 : -1.15;
    box(0.5, 0.5, 0.5, x * 0.62, 0.25, -14);                                      // stool
  });

  // ---- 2. the cloister: six arches in a row ----
  for (let i = 0; i < 6; i++) wall(8, 6.2, 0.8, [{ x: 0, w: 5, h: 5.1, arch: true }], 0, 0, -36 - i * 6);
  box(8.8, 0.45, 31.6, 0, 6.42, -51);
  box(0.5, 6.2, 30.8, -4.25, 3.1, -51);

  // ---- 3. the chapel and its bell tower (the gate hangs where the bell would) ----
  const TX = -9, TZ = -112;
  box(6, 15, 6, TX, 7.5, TZ);
  wall(6, 5.5, 0.6, [{ x: 0, w: 3.6, h: 4.5, arch: true }], TX, 15, TZ + 2.7);
  wall(6, 5.5, 0.6, [{ x: 0, w: 3.6, h: 4.5, arch: true }], TX, 15, TZ - 2.7);
  wall(4.8, 5.5, 0.6, [{ x: 0, w: 2.6, h: 4.2, arch: true }], TX - 2.7, 15, TZ, Math.PI / 2);
  wall(4.8, 5.5, 0.6, [{ x: 0, w: 2.6, h: 4.2, arch: true }], TX + 2.7, 15, TZ, Math.PI / 2);
  box(6.8, 0.4, 6.8, TX, 20.7, TZ);
  const dome = solid(new THREE.SphereGeometry(2.7, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2), M.ink, 1); dome.position.set(TX, 20.9, TZ); scene.add(dome);
  box(0.16, 1.7, 0.16, TX, 24.4, TZ); box(0.9, 0.16, 0.16, TX, 24.7, TZ);
  // nave with a gable roof, beside the tower
  box(12, 9, 24, TX - 9, 4.5, TZ - 6);
  const gable = new THREE.Shape(); gable.moveTo(-6, 0); gable.lineTo(0, 3.4); gable.lineTo(6, 0); gable.closePath();
  const roof = solid(new THREE.ExtrudeGeometry(gable, { depth: 24, bevelEnabled: false })); roof.position.set(TX - 9, 9, TZ - 18); scene.add(roof);
  const rose = []; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832, b = (i + 1) / 20 * 6.2832; rose.push(V(TX - 9 + Math.cos(a) * 1.5, 6.4 + Math.sin(a) * 1.5, TZ + 6.03), V(TX - 9 + Math.cos(b) * 1.5, 6.4 + Math.sin(b) * 1.5, TZ + 6.03)); }
  lines(rose);
  wall(3.2, 4.2, 0.1, [{ x: 0, w: 2.4, h: 3.7, arch: true }], TX - 9, 0, TZ + 6.04);

  // ---- 4. the front lawn: two rows of palms, Camelback far behind ----
  function palm(x, z, h) {
    const t = solid(new THREE.CylinderGeometry(0.16, 0.24, h, 6)); t.position.set(x, h / 2, z); scene.add(t);
    const p = [];
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * 6.2832 + x, c = new THREE.QuadraticBezierCurve3(V(x, h, z), V(x + Math.cos(a) * 1.5, h + 1.1, z + Math.sin(a) * 1.5), V(x + Math.cos(a) * 2.9, h - 0.9, z + Math.sin(a) * 2.9));
      const q = c.getPoints(6); for (let k = 0; k < 6; k++) p.push(q[k], q[k + 1]);
    }
    lines(p);
  }
  for (let i = 0; i < 6; i++) { palm(-7.5, -136 - i * 10, 7.5 + (i % 2)); palm(7.5, -136 - i * 10, 8 - (i % 2)); }
  const lawn = []; [[-5.5, -130, 5.5, -130], [5.5, -130, 5.5, -196], [5.5, -196, -5.5, -196], [-5.5, -196, -5.5, -130]].forEach(q => lawn.push(V(q[0], 0.02, q[1]), V(q[2], 0.02, q[3])));
  lines(lawn, M.soft);
  const cb = new THREE.Shape();
  [[-120, 0], [-104, 9], [-90, 20], [-76, 24], [-64, 17], [-50, 13], [-30, 26], [-6, 43], [18, 40], [44, 24], [78, 9], [120, 0]].forEach((p, i) => i ? cb.lineTo(p[0], p[1]) : cb.moveTo(p[0], p[1]));
  cb.closePath();
  const cbg = new THREE.ShapeGeometry(cb);
  const camel = new THREE.Group(); camel.add(new THREE.Mesh(cbg, M.far)); camel.add(new THREE.LineSegments(new THREE.EdgesGeometry(cbg), M.farl));
  camel.position.set(14, 0, -360); scene.add(camel);

  // ---- the course ----
  const GATES = [V(0, 2.1, -3), V(0, 2.1, -32), V(TX, 17.1, TZ), V(0, 2.1, -148), V(0, 2.1, -178)];
  const curve = new THREE.CatmullRomCurve3([
    V(0, 0.45, 10), V(0, 1.7, 5), GATES[0], V(0, 2.2, -14), V(0, 2.2, -26), GATES[1], V(0, 2.4, -51), V(0, 2.6, -68),
    V(-2.2, 6.2, -82), V(-6.6, 12.6, -96), V(TX, 16.9, TZ + 5), GATES[2], V(TX + 0.6, 16.2, TZ - 7), V(-4, 7.4, -134),
    GATES[3], V(1.6, 2.7, -163), GATES[4], V(0, 1.5, -186), V(0, 0.45, -192)
  ], false, 'catmullrom', 0.5);
  const LEN = curve.getLength();

  // ---- the gates: the real ring; next one green, passed ones plain pencil ----
  const gates = GATES.map(p => { const g = new THREE.Group(); g.position.copy(p); scene.add(g); return { g, z: p.z, line: new THREE.LineBasicMaterial(), glow: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }) }; });
  fetch(new URL('./gate.bin', import.meta.url)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(buf => {
    const pack = parsePack(buf), s = 1.95 / pack.radius;
    gates.forEach(G => {
      Object.keys(pack.parts).forEach(k => {
        const geo = pack.parts[k];
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 22), G.line), f = new THREE.Mesh(geo, G.glow);
        e.scale.setScalar(s); f.scale.setScalar(s); G.g.add(f); G.g.add(e);
      });
    });
    paint(); draw();
  }).catch(() => {                                   // no mesh: a plain hoop still marks each gate
    gates.forEach(G => { const t = new THREE.TorusGeometry(1.95, 0.13, 6, 28); G.g.add(new THREE.LineSegments(new THREE.EdgesGeometry(t, 1), G.line)); });
    paint(); draw();
  });
  function parsePack(buf) {                           // "RLM1" pack, same reader as the Crystal Gates site
    const dv = new DataView(buf), td = new TextDecoder();
    if (td.decode(new Uint8Array(buf, 0, 4)) !== 'RLM1') throw 0;
    const n = dv.getUint32(4, true), radius = dv.getFloat32(8, true), parts = {};
    let o = 12; const padTo = k => (4 - (k % 4)) % 4;
    for (let k = 0; k < n; k++) {
      const name = td.decode(new Uint8Array(buf, o, 12)).replace(/\0+$/, ''); o += 12;
      const nv = dv.getUint32(o, true), ni = dv.getUint32(o + 4, true), isz = dv.getUint8(o + 8); o += 12;
      const q = new Int16Array(buf.slice(o, o + nv * 6)); o += nv * 6 + padTo(nv * 6);
      const idx = isz === 2 ? new Uint16Array(buf.slice(o, o + ni * 2)) : new Uint32Array(buf.slice(o, o + ni * 4)); o += ni * isz + padTo(ni * isz);
      const pos = new Float32Array(nv * 3); for (let i = 0; i < pos.length; i++) pos[i] = q[i] * 0.01;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
      parts[name] = g;
    }
    return { parts, radius };
  }

  // ---- the drone: a whoop (four ducts, X frame, canopy) ----
  const drone = new THREE.Group(), body = new THREE.Group(); drone.add(body); scene.add(drone);
  const props = [];
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => {
    const d = solid(new THREE.CylinderGeometry(0.21, 0.21, 0.1, 14, 1, true), M.ink, 30); d.position.set(q[0] * 0.27, 0, q[1] * 0.27); body.add(d);
    const p = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([V(-0.18, 0, 0), V(0.18, 0, 0), V(0, 0, -0.18), V(0, 0, 0.18)]), M.rust);
    p.position.set(q[0] * 0.27, 0.02, q[1] * 0.27); body.add(p); props.push(p);
  });
  [0.7854, -0.7854].forEach(a => { const arm = solid(new THREE.BoxGeometry(0.78, 0.04, 0.07)); arm.rotation.y = a; body.add(arm); });
  const can = solid(new THREE.BoxGeometry(0.2, 0.14, 0.3)); can.position.y = 0.09; body.add(can);
  const lens = solid(new THREE.BoxGeometry(0.1, 0.1, 0.06), M.rust); lens.position.set(0, 0.11, -0.17); body.add(lens);
  drone.scale.setScalar(1.25);

  // ---- captions + gate counter ----
  const caps = [].slice.call(sec.querySelectorAll('[data-z]')).map(el => { const z = el.getAttribute('data-z').split(' ').map(Number); return { el, a: z[0], b: z[1] }; });
  const count = sec.querySelector('.fl-count b');

  function paint() {
    gates.forEach((G, i) => {
      const next = i === nextGate, col = next ? C.green : (i < nextGate ? C.ink : C.soft);
      G.line.color.copy(col); G.glow.color.copy(C.green); G.glow.opacity = next ? 0.2 : 0; G.glow.visible = next;
    });
  }

  // ---- scroll -> flight ----
  let target = 0, cur = -1, nextGate = 0, raf = 0;
  const tmp = V(0, 0, 0), tan = V(0, 0, 0), tan2 = V(0, 0, 0), look = V(0, 0, 0), up = V(0, 1, 0);
  const smooth = x => x * x * (3 - 2 * x);
  function progress() {
    const r = sec.getBoundingClientRect(), span = r.height - stage.offsetHeight;
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
  }
  function draw() {
    const p = Math.max(0, cur), u = smooth(Math.min(1, Math.max(0, (p - 0.04) / 0.93)));
    curve.getPointAt(u, drone.position);
    curve.getTangentAt(u, tan); curve.getTangentAt(Math.min(1, u + 0.012), tan2);
    look.copy(drone.position).add(tan); drone.lookAt(look);
    const turn = tan.x * tan2.z - tan.z * tan2.x;                       // + = turning left
    const moving = u > 0.002 && u < 0.998 ? 1 : 0;
    body.rotation.set(-0.22 * moving, 0, Math.max(-0.7, Math.min(0.7, turn * 9)));
    props.forEach((pr, i) => { pr.rotation.y = p * 260 * (i % 3 ? 1 : -1); });

    // chase camera: a few metres back along the course, a little above, looking past the drone
    const back = 4.6 / LEN, cu = u - back;
    if (cu >= 0) curve.getPointAt(cu, cam.position); else cam.position.set(0, 0.45, 10 + (-cu * LEN));
    cam.position.y += 0.95 + (1 - moving) * 0.5;
    if (u < 0.002) cam.position.x += 1.6;                                // the title frame: a three-quarter view
    curve.getPointAt(Math.min(1, u + 3 / LEN), tmp);
    look.copy(drone.position).lerp(tmp, 0.45); cam.up.copy(up); cam.lookAt(look);

    let n = 0; while (n < gates.length && drone.position.z < gates[n].z - 0.4) n++;
    if (n !== nextGate || cur < 0) { nextGate = n; paint(); if (count) count.textContent = Math.min(n, gates.length) + ' / ' + gates.length; }
    const z = drone.position.z;
    caps.forEach(c => c.el.classList.toggle('on', z <= c.a && z >= c.b));
    renderer.render(scene, cam);
  }
  function tick() {
    raf = 0;
    const d = target - cur;
    cur = Math.abs(d) < 0.0004 ? target : cur + d * 0.14;
    draw();
    if (cur !== target) raf = requestAnimationFrame(tick);
  }
  function onScroll() { target = progress(); if (!raf) raf = requestAnimationFrame(tick); }
  function size() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 78 : 62; cam.updateProjectionMatrix();
    onScroll();
  }

  sec.classList.add('is-3d');
  size(); cur = target = progress(); paint(); draw();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', size);
  new MutationObserver(() => { tokens(); paint(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); sec.classList.remove('is-3d'); });
}
