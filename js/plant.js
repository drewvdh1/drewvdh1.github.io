// 3D nuclear plant viewer.
// Large PWR (AP1000 style, two loops) built around my reactor vessel and steam generator STLs,
// plus an integral PWR SMR plant (six module, NuScale style layout).
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

const ACCENT = 0x3d91ff;
const FLOW = { hot: 0xff7043, cold: 0x3d91ff, steam: 0xf2f5f8, feed: 0x6fd3ff, circ: 0x4aa8a0, warm: 0xd8955b };

// ---------- materials ----------
const M = {
  concrete: () => new THREE.MeshStandardMaterial({ color: 0xa3a9b0, roughness: 0.88, metalness: 0.02 }),
  concreteDark: () => new THREE.MeshStandardMaterial({ color: 0x7c838b, roughness: 0.9, metalness: 0.02 }),
  steel: () => new THREE.MeshStandardMaterial({ color: 0xbfc3c7, roughness: 0.3, metalness: 0.78 }),
  steelDark: () => new THREE.MeshStandardMaterial({ color: 0x6f767e, roughness: 0.42, metalness: 0.7 }),
  pipe: () => new THREE.MeshStandardMaterial({ color: 0xd2d6da, roughness: 0.35, metalness: 0.6 }),
  paintBlue: () => new THREE.MeshStandardMaterial({ color: 0x3b6ea8, roughness: 0.5, metalness: 0.35 }),
  paintGreen: () => new THREE.MeshStandardMaterial({ color: 0x4f7f6a, roughness: 0.55, metalness: 0.3 }),
  paintGray: () => new THREE.MeshStandardMaterial({ color: 0x8d949c, roughness: 0.55, metalness: 0.35 }),
  fuel: () => new THREE.MeshStandardMaterial({ color: 0x9fb4c8, roughness: 0.35, metalness: 0.5, emissive: 0x2a7fff, emissiveIntensity: 0.55 }),
  rods: () => new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.5, metalness: 0.6 }),
  water: () => new THREE.MeshStandardMaterial({ color: 0x2a74c4, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.38, emissive: 0x0b2a55, emissiveIntensity: 0.4 }),
  glass: () => new THREE.MeshStandardMaterial({ color: 0x9fb2c6, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.16, side: THREE.DoubleSide }),
  frame: () => new THREE.MeshStandardMaterial({ color: 0x59626c, roughness: 0.6, metalness: 0.4 })
};

// Fresnel "x-ray" glow drawn on top of everything (depthTest off) so a part shows through walls.
function makeXrayMaterial(color = ACCENT) {
  return new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(color) }, opacity: { value: 0 } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 color; uniform float opacity; varying vec3 vN; varying vec3 vV;
      void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        float a = (0.16 + 0.7 * pow(f, 1.5)) * opacity;
        gl_FragColor = vec4(color * (0.75 + 0.7 * f), a); }`,
    transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide
  });
}

// Smooth pipe path: straight runs with rounded corners.
function roundedPath(pts, r = 8) {
  const v = pts.map(p => new THREE.Vector3(...p));
  const path = new THREE.CurvePath();
  let start = v[0].clone();
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i - 1], b = v[i], c = v[i + 1];
    const d1 = b.clone().sub(a), d2 = c.clone().sub(b);
    const rr = Math.min(r, d1.length() / 2, d2.length() / 2);
    const p1 = b.clone().sub(d1.normalize().multiplyScalar(rr));
    const p2 = b.clone().add(d2.normalize().multiplyScalar(rr));
    if (start.distanceTo(p1) > 0.01) path.add(new THREE.LineCurve3(start, p1));
    path.add(new THREE.QuadraticBezierCurve3(p1, b.clone(), p2));
    start = p2;
  }
  path.add(new THREE.LineCurve3(start, v[v.length - 1]));
  return path;
}

function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

export class PlantViewer {
  constructor(container, cb = {}) {
    this.container = container;
    this.cb = cb;
    this.mode = "pwr";
    this.xray = false;
    this.flowOn = true;
    this.hovered = null;
    this.highlighted = null;
    this.isolated = null;
    this.isolatedRoots = new Set();
    this.parts = {};
    this.meshes = [];
    this.decor = [];
    this.flows = [];
    this.plumes = [];
    this.clock = new THREE.Clock();
    this.camAnim = null;
    this.autoSpin = true;
    this.interactive = true;
    this.shift = 0;
    this.pending = 2;

    this._initRenderer();
    this._initScene();
    this.roots = { pwr: new THREE.Group(), smr: new THREE.Group() };
    this.scene.add(this.roots.pwr, this.roots.smr);
    this.xrayMats = { blue: makeXrayMaterial(ACCENT), red: makeXrayMaterial(0xff3b3b), green: makeXrayMaterial(0x2fd27a) };
    this.xrayMat = this.xrayMats.blue;
    this.xrayOpacity = 0;
    this.hoverColor = "blue";
    this.marks = {};

    this._buildPWR();
    this._buildSMR();
    this._bindPointer();
    this.resize();
    this._frameMode(true);
    this.renderer.setAnimationLoop(() => this._tick());
  }

  // ---------- setup ----------
  _initRenderer() {
    const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    this.container.appendChild(r.domElement);
    this.renderer = r;
  }

  _initScene() {
    const s = new THREE.Scene();
    s.background = new THREE.Color(0x0f1113);
    s.fog = new THREE.Fog(0x0f1113, 1400, 3400);
    const pm = new THREE.PMREMGenerator(this.renderer);
    s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene = s;

    this.camera = new THREE.PerspectiveCamera(40, 1, 1, 6000);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.minDistance = 40;
    this.controls.maxDistance = 2600;
    this.controls.autoRotateSpeed = 0.45;
    this.controls.addEventListener("start", () => { this.camAnim = null; this.autoSpin = false; });

    s.add(new THREE.HemisphereLight(0xdfe8f5, 0x1a1d21, 0.55));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(450, 900, 380);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -800; sc.right = 900; sc.top = 700; sc.bottom = -700; sc.near = 100; sc.far = 2400;
    sun.shadow.bias = -0.0004;
    sun.target.position.set(200, 0, 0);
    s.add(sun, sun.target);
    const fill = new THREE.PointLight(ACCENT, 0.6, 1800, 0);
    fill.position.set(-300, 260, 400);
    s.add(fill);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(3200, 64),
      new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(220, -0.5, 0);
    ground.receiveShadow = true;
    s.add(ground);
    const grid = new THREE.GridHelper(2400, 60, 0x2a2f35, 0x1d2126);
    grid.position.set(220, 0, 0);
    grid.material.transparent = true; grid.material.opacity = 0.55;
    s.add(grid);
  }

  // ---------- part registry ----------
  _part(mode, id, opts = {}) {
    const p = {
      id, mode, roots: [], meshes: [], level: opts.level ?? 1,
      xrayOpacity: opts.xrayOpacity ?? 1, composite: opts.composite || null, focusRoots: null
    };
    this.parts[id] = p;
    return p;
  }

  _root(p, parent) {
    const g = new THREE.Group();
    g.userData.part = p;
    g.userData.home = new THREE.Vector3();
    g.userData.offset = new THREE.Vector3();
    (parent || this.roots[p.mode]).add(g);
    p.roots.push(g);
    return g;
  }

  _mesh(root, geo, mat, { shadow = true, edges = false } = {}) {
    const m = new THREE.Mesh(geo, mat);
    root.add(m);
    this._register(m, root);
    m.castShadow = shadow;
    m.receiveShadow = true;
    if (edges) {
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30),
        new THREE.LineBasicMaterial({ color: 0x8fb8e8, transparent: true, opacity: 0 }));
      m.add(e);
      this.decor.push({ obj: e, kind: "edge", part: root.userData.part, cur: 0 });
    }
    return m;
  }

  _register(m, root) {
    const p = root.userData.part;
    m.material = m.material.clone();
    m.userData.part = p;
    m.userData.root = root;
    m.userData.base = m.material.transparent ? m.material.opacity : 1;
    m.userData.cur = p.mode === this.mode ? m.userData.base : 0;
    const ov = new THREE.Mesh(m.geometry, this.xrayMat);
    ov.renderOrder = 999;
    ov.visible = false;
    ov.raycast = () => {};
    m.add(ov);
    m.userData.overlay = ov;
    p.meshes.push(m);
    this.meshes.push(m);
  }

  _pipe(root, pts, radius, mat, flow) {
    const curve = roundedPath(pts, radius * 2.4);
    const len = curve.getLength();
    const m = this._mesh(root, new THREE.TubeGeometry(curve, Math.max(24, Math.round(len / 3)), radius, 14, false), mat);
    if (flow) this._flow(root.userData.part.mode, curve, len, flow, radius);
    return m;
  }

  _flow(mode, curve, len, color, radius) {
    const n = Math.max(3, Math.round(len / 26));
    const geo = new THREE.SphereGeometry(Math.max(2.2, radius * 1.3), 12, 10);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false });
    const im = new THREE.InstancedMesh(geo, mat, n);
    im.frustumCulled = false;
    im.renderOrder = 5;
    this.roots[mode].add(im);
    const f = { mode, curve, len, n, im, mat, cur: 0, phase: Math.random() };
    this.flows.push(f);
  }

  // ---------- Large PWR ----------
  _buildPWR() {
    const P = (id, o) => this._part("pwr", id, o);
    const loader = new STLLoader();

    // Containment: cylinder + dome on a base slab
    const cont = P("containment", { level: 0, xrayOpacity: 0.07 });
    const cr = this._root(cont);
    const R = 150, H = 210;
    const contGeo = mergeGeometries([
      new THREE.CylinderGeometry(R, R, H, 72, 1, true).translate(0, H / 2, 0),
      new THREE.SphereGeometry(R, 72, 24, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, H, 0)
    ]);
    this._mesh(cr, contGeo, M.concrete(), { edges: true });
    this._mesh(cr, new THREE.CylinderGeometry(R + 12, R + 12, 6, 72).translate(0, 3, 0), M.concreteDark());
    // ring band detail
    this._mesh(cr, new THREE.TorusGeometry(R + 0.5, 1.6, 8, 96).rotateX(Math.PI / 2).translate(0, H, 0), M.concreteDark());

    // ---- Layout (all from the remodeled STLs, see tools/remodel.py) ----
    // Vessel: file z -> world y = z + 40. Nozzle belt at file z 60 -> world y 100.
    const VB = 26;                 // vessel bottom
    const NY = 100;                // hot and cold leg nozzle elevation
    const HOT_R = 31, COLD_R = 30.5;
    const C45 = COLD_R / Math.SQRT2;
    const CRDM = [[0.1, -15.9], [0.1, 16.1], [11.4, 11.4], [11.4, -11.2], [-11.2, 11.5], [-11.2, -11.3], [-15.9, 0.1], [16.1, 0.1],
      [0, 0], [4.2, -6.8], [8, 0.2], [3.8, 7], [-4.2, 6.8], [-8, -0.2], [-3.8, -7]];
    // Steam generator local points (right SG; left SG is rotated 180 degrees)
    const SGB = 108, SGX = 88;
    this.sgX = SGX;
    const SGP = { inlet: [-20.74, 2.67], out1: [20.53, 3.46, 0], out2: [0, 3.46, -20.53], feed: [39, 93.54], steam: 132.54 };
    const FEED_Y = SGB + SGP.feed[1];

    // Reactor vessel (my STL, with hot and cold leg nozzles added)
    const ves = P("vessel", { level: 1, xrayOpacity: 0.28 });
    const vr = this._root(ves);
    loader.load("models/reactor_vessel.stl", geo => {
      geo.rotateX(-Math.PI / 2);
      geo.computeBoundingBox();
      geo.translate(0, -geo.boundingBox.min.y, 0);
      geo = toCreasedNormals(geo, Math.PI / 5);
      const m = this._mesh(vr, geo, M.steel());
      m.position.y = VB;
      this._applyStateInstant();
      this._loaded();
    }, undefined, () => {
      const m = this._mesh(vr, new THREE.CapsuleGeometry(22, 80, 8, 32).translate(0, 62, 0), M.steel());
      m.position.y = VB;
      this._loaded();
    });
    // support skirt on the cavity floor
    this._mesh(vr, new THREE.CylinderGeometry(26, 28, 8, 40).translate(0, VB - 4, 0), M.concreteDark());

    // Core: fuel assemblies + Cherenkov glow (below the nozzle belt)
    const core = P("core", { level: 2 });
    const corer = this._root(core);
    const boxes = [];
    const pitch = 4.1;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      if (Math.hypot(i, j) * pitch > 17.5) continue;
      boxes.push(new THREE.BoxGeometry(pitch * 0.86, 40, pitch * 0.86).translate(i * pitch, 0, j * pitch));
    }
    this._mesh(corer, mergeGeometries(boxes).translate(0, VB + 48, 0), M.fuel());

    // Control rods: one rod cluster under each of the 15 drive tubes on the vessel head
    const rods = P("rods", { level: 2 });
    const rr = this._root(rods);
    const rg = [];
    const coreTop = VB + 68;
    for (const [x, z] of CRDM) {
      rg.push(new THREE.CylinderGeometry(0.6, 0.6, 50, 6).translate(x, coreTop + 25 + 2, z));          // drive shaft up to the head
      rg.push(new THREE.BoxGeometry(3.6, 0.8, 0.8).translate(x, coreTop + 2, z));                     // spider
      rg.push(new THREE.BoxGeometry(0.8, 0.8, 3.6).translate(x, coreTop + 2, z));
      for (const [dx, dz] of [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]])
        rg.push(new THREE.CylinderGeometry(0.42, 0.42, 22, 6).translate(x + dx, coreTop - 9, z + dz));  // rodlets, half inserted
    }
    this._mesh(rr, mergeGeometries(rg), M.rods());

    // Steam generators (my STL, rotated so its hot inlet faces the vessel, plus a second pump nozzle)
    const sg = P("sg", { level: 1 });
    const sgRoot = this._root(sg);
    loader.load("models/Steam_Generator.stl", geo => {
      geo.rotateX(-Math.PI / 2);
      geo.computeBoundingBox();
      geo.translate(0, -geo.boundingBox.min.y, 0);
      geo = toCreasedNormals(geo, Math.PI / 5);
      for (const sx of [1, -1]) {
        const m = this._mesh(sgRoot, geo, M.steel());
        m.position.set(sx * SGX, SGB, 0);
        m.rotation.y = sx > 0 ? 0 : Math.PI;
      }
      this._applyStateInstant();
      this._loaded();
    }, undefined, () => {
      for (const sx of [1, -1]) this._mesh(sgRoot, new THREE.CapsuleGeometry(22, 90, 8, 32).translate(sx * SGX, SGB + 67, 0), M.steel());
      this._loaded();
    });
    // SG supports
    const sup = [];
    for (const sx of [1, -1]) for (const [dx, dz] of [[14, 14], [-14, 14], [14, -14], [-14, -14]])
      sup.push(new THREE.CylinderGeometry(1.6, 1.6, SGB - 6, 8).translate(sx * SGX + dx, (SGB - 6) / 2 + 6, dz));
    this._mesh(sgRoot, mergeGeometries(sup), M.steelDark());

    // Mirror helper for the left loop (180 degree rotation about the vertical axis)
    const L = (p, sx) => (sx > 0 ? p : [-p[0], p[1], -p[2]]);

    // Pressurizer, with its surge line into the right hot leg
    const pzr = P("pressurizer", { level: 1 });
    const pr = this._root(pzr);
    this._mesh(pr, new THREE.CapsuleGeometry(12, 62, 8, 32).translate(48, 168, -72), M.steel());
    this._mesh(pr, new THREE.CylinderGeometry(16, 16, 4, 32).translate(48, 131, -72), M.steelDark());
    this._mesh(pr, new THREE.CylinderGeometry(1.4, 1.4, 12, 8).translate(52, 216, -70), M.steelDark()); // relief valve line
    this._pipe(pr, [[48, 125, -72], [48, 116, -72], [48, 116, -16], [44, 116, 0], [44, NY + 6, 0]], 2.4, M.pipe());

    // Reactor coolant pumps: canned motor pumps hung from each SG's channel head
    const rcp = P("rcp", { level: 1 });
    const rcr = this._root(rcp);
    const pumps = [];
    for (const sx of [1, -1]) {
      for (const key of ["out1", "out2"]) {
        const o = SGP[key];
        const dir = [Math.sign(o[0]), 0, Math.sign(o[2])];
        const c = L([SGX + o[0] + dir[0] * 4, SGB + o[1] - 4, o[2] + dir[2] * 4], sx);
        pumps.push({ c, sx, key });
        this._mesh(rcr, new THREE.SphereGeometry(7.5, 24, 16).translate(c[0], c[1], c[2]), M.paintBlue());
        this._mesh(rcr, new THREE.CylinderGeometry(6.2, 6.2, 22, 24).translate(c[0], c[1] - 16, c[2]), M.paintBlue());
        this._mesh(rcr, new THREE.CylinderGeometry(7.4, 7.4, 2.4, 24).translate(c[0], c[1] - 27, c[2]), M.steelDark());
      }
    }

    // Primary loop: hot legs (vessel -> SG inlet) and cold legs (pumps -> vessel)
    const loop = P("loop", { level: 1 });
    const lr = this._root(loop);
    const inX = SGX + SGP.inlet[0], inY = SGB + SGP.inlet[1];
    for (const sx of [1, -1]) {
      const rise = inY - NY;
      this._pipe(lr, [L([HOT_R - 1, NY, 0], sx), L([inX - rise, NY, 0], sx), L([inX + 1.5, inY + 1.5, 0], sx)], 6.5, M.pipe(), FLOW.hot);
    }
    for (const p of pumps) {
      const [x, y, z] = p.c;
      const s = p.sx;
      const nz = p.key === "out1" ? 1 : -1;              // which cold nozzle this pump feeds
      const end = [s * (C45 - 0.5), NY, s * nz * (C45 - 0.5)];
      const app = [s * (C45 + 8), NY, s * nz * (C45 + 8)];
      if (p.key === "out1") {
        this._pipe(lr, [[x, y, z], [x, y, z + s * 34], [s * 40, y, s * 34], app, end], 4.8, M.pipe(), FLOW.cold);
      } else {
        this._pipe(lr, [[x, y, z], [x - s * 22, y, z], [s * 42, y, z], app, end], 4.8, M.pipe(), FLOW.cold);
      }
    }

    // Main steam lines: SG top nozzles -> out through containment -> HP turbine
    const msl = P("steamline", { level: 1 });
    const mr = this._root(msl);
    const sgTop = SGB + SGP.steam;
    this._pipe(mr, [[SGX, sgTop - 1, 0], [SGX, sgTop + 12, 0], [SGX + 30, sgTop + 12, 0], [190, sgTop + 12, 10], [250, sgTop + 12, 10], [250, 112, 10], [264, 112, 10]], 4.6, M.pipe(), FLOW.steam);
    this._pipe(mr, [[-SGX, sgTop - 1, 0], [-SGX, sgTop + 24, 0], [-SGX, sgTop + 24, -12], [190, sgTop + 24, -12], [240, sgTop + 24, -12], [240, 112, -12], [264, 112, -12]], 4.6, M.pipe(), FLOW.steam);

    // Turbine hall (glass shell, structure only)
    const hall = P("hall", { level: 0, xrayOpacity: 0.35 });
    hall.hidden = true;
    const hr = this._root(hall);
    const hallGeo = new THREE.BoxGeometry(300, 140, 150).translate(380, 70, 0);
    this._mesh(hr, hallGeo, M.glass(), { shadow: false, edges: true });
    const frames = [];
    for (let x = 230; x <= 530; x += 50) {
      frames.push(new THREE.BoxGeometry(3, 140, 3).translate(x, 70, 75), new THREE.BoxGeometry(3, 140, 3).translate(x, 70, -75),
        new THREE.BoxGeometry(3, 3, 150).translate(x, 140, 0));
    }
    frames.push(new THREE.BoxGeometry(300, 3, 3).translate(380, 140, 75), new THREE.BoxGeometry(300, 3, 3).translate(380, 140, -75));
    this._mesh(hr, mergeGeometries(frames), M.frame());
    this._mesh(hr, new THREE.BoxGeometry(300, 4, 150).translate(380, 2, 0), M.concreteDark());

    // Turbine: HP + two LP casings on a pedestal
    const tur = P("turbine", { level: 1 });
    const tr = this._root(tur);
    const TY = 92;
    this._mesh(tr, new THREE.BoxGeometry(250, 14, 60).translate(385, 62, 0), M.concreteDark());
    const casing = (x0, len, r0, r1) => {
      const prof = [new THREE.Vector2(0.1, 0), new THREE.Vector2(r0, 0), new THREE.Vector2(r1, len * 0.5), new THREE.Vector2(r0, len), new THREE.Vector2(0.1, len)];
      return new THREE.LatheGeometry(prof, 40).rotateZ(-Math.PI / 2).translate(x0, TY, 0);
    };
    this._mesh(tr, casing(268, 44, 13, 19), M.paintGreen());
    this._mesh(tr, casing(322, 54, 20, 29), M.paintGreen());
    this._mesh(tr, casing(386, 54, 20, 29), M.paintGreen());
    this._mesh(tr, new THREE.CylinderGeometry(3, 3, 200, 12).rotateZ(Math.PI / 2).translate(380, TY, 0), M.steel());

    // Moisture separator reheaters: dry and reheat HP exhaust before the LP turbines
    const msr = P("msr", { level: 1 });
    const msrr = this._root(msr);
    this._mesh(msrr, new THREE.CapsuleGeometry(9, 70, 8, 24).rotateZ(Math.PI / 2).translate(342, 100, -52), M.paintGray());
    for (const x of [318, 366]) this._mesh(msrr, new THREE.BoxGeometry(4, 30, 14).translate(x, 76, -52), M.steelDark());
    this._pipe(msrr, [[292, TY + 17, 0], [292, 128, 0], [292, 128, -52], [304, 128, -52], [304, 107, -52]], 3.6, M.pipe(), FLOW.steam);
    this._pipe(msrr, [[372, 107, -52], [372, 132, -52], [349, 132, -52], [349, 132, 0], [349, TY + 27, 0]], 3.6, M.pipe(), FLOW.steam);
    this._pipe(msrr, [[380, 107, -52], [380, 138, -52], [413, 138, -52], [413, 138, 0], [413, TY + 27, 0]], 3.6, M.pipe(), FLOW.steam);

    // Generator
    const gen = P("generator", { level: 1 });
    const gr = this._root(gen);
    this._mesh(gr, new THREE.CylinderGeometry(21, 21, 52, 40).rotateZ(Math.PI / 2).translate(470, TY, 0), M.paintGray());
    this._mesh(gr, new THREE.CylinderGeometry(12, 12, 14, 32).rotateZ(Math.PI / 2).translate(505, TY, 0), M.paintGray());
    this._mesh(gr, new THREE.BoxGeometry(52, 8, 44).translate(470, TY - 22, 0), M.steelDark());

    // Condenser under the LP turbines
    const cond = P("condenser", { level: 1 });
    const cnr = this._root(cond);
    this._mesh(cnr, new THREE.BoxGeometry(120, 46, 56).translate(378, 30, 0), M.paintGray());
    this._mesh(cnr, new THREE.BoxGeometry(124, 4, 60).translate(378, 54, 0), M.steelDark());
    for (const z of [-14, 14]) this._mesh(cnr, new THREE.CylinderGeometry(9, 9, 6, 24).rotateZ(Math.PI / 2).translate(441, 30, z), M.steelDark()); // water boxes

    // Condensate + main feedwater pumps, and the feedwater header and lines back to the SGs
    const fw = P("feedpump", { level: 1 });
    const fr = this._root(fw);
    const vpump = (x, z) => {
      this._mesh(fr, new THREE.CylinderGeometry(5, 5, 16, 20).translate(x, 10, z), M.paintBlue());
      this._mesh(fr, new THREE.CylinderGeometry(4, 4, 10, 20).translate(x, 23, z), M.steelDark());
    };
    vpump(458, 40); vpump(472, 40);                                   // condensate pumps
    for (const z of [50, 66]) {                                       // main feedwater pumps
      this._mesh(fr, new THREE.CylinderGeometry(6.5, 6.5, 18, 20).rotateZ(Math.PI / 2).translate(300, 12, z), M.paintBlue());
      this._mesh(fr, new THREE.BoxGeometry(14, 10, 12).translate(316, 9, z), M.steelDark());
    }
    this._pipe(fr, [[410, 8, 28], [410, 4, 40], [465, 4, 40], [465, 6, 40]], 2.4, M.pipe(), FLOW.feed);            // hotwell -> condensate pumps
    this._pipe(fr, [[465, 26, 40], [465, 26, 58], [446, 26, 58]], 2.4, M.pipe(), FLOW.feed);                           // -> LP heaters
    this._pipe(fr, [[364, 24, 58], [340, 24, 58], [326, 12, 58], [323, 12, 50]], 2.4, M.pipe(), FLOW.feed);            // -> feed pumps
    this._pipe(fr, [[326, 12, 58], [323, 12, 66]], 2.4, M.pipe());
    this._pipe(fr, [[291, 12, 50], [280, 12, 50], [280, 34, 52]], 2.6, M.pipe(), FLOW.feed);                           // -> HP heaters
    this._pipe(fr, [[291, 12, 66], [280, 12, 66], [280, 34, 64]], 2.6, M.pipe());
    // header outside the turbine hall, then one line to each SG feedwater nozzle
    this._pipe(fr, [[238, 40, 58], [215, 40, 58], [215, 40, -40]], 3.2, M.pipe(), FLOW.feed);
    this._pipe(fr, [[215, 40, 20], [215, FEED_Y, 20], [142, FEED_Y, 20], [142, FEED_Y, 0], [SGX + SGP.feed[0] - 1, FEED_Y, 0]], 3, M.pipe(), FLOW.feed);
    this._pipe(fr, [[215, 40, -40], [215, FEED_Y + 14, -40], [-140, FEED_Y + 14, -40], [-140, FEED_Y + 14, 0], [-140, FEED_Y, 0], [-(SGX + SGP.feed[0] - 1), FEED_Y, 0]], 3, M.pipe(), FLOW.feed);

    // Feedwater heaters: LP heaters after the condensate pumps, HP heaters after the feed pumps
    const fwh = P("fwheaters", { level: 1 });
    const fhr = this._root(fwh);
    this._mesh(fhr, new THREE.CapsuleGeometry(7, 70, 8, 20).rotateZ(Math.PI / 2).translate(405, 24, 58), M.paintGray());
    this._mesh(fhr, new THREE.CapsuleGeometry(8, 42, 8, 20).rotateZ(Math.PI / 2).translate(262, 40, 58), M.paintGray());
    for (const [x, y] of [[385, 14], [425, 14], [250, 26], [274, 26]]) this._mesh(fhr, new THREE.BoxGeometry(3, y === 14 ? 12 : 28, 12).translate(x, y === 14 ? 9 : 14, 58), M.steelDark());


    // AP1000 emergency heat removal: passive residual heat removal (PRHR) heat exchanger in the
    // in-containment refueling water storage tank (IRWST). Standby, so no flow dots.
    const prhr = P("prhr", { level: 1 });
    const phr = this._root(prhr);
    const IX = -20, IZ = 92;
    this._mesh(phr, new THREE.BoxGeometry(96, 40, 44).translate(IX, 132, IZ), M.water(), { shadow: false });
    const tankWalls = [
      new THREE.BoxGeometry(100, 44, 2).translate(IX, 132, IZ - 23), new THREE.BoxGeometry(100, 44, 2).translate(IX, 132, IZ + 23),
      new THREE.BoxGeometry(2, 44, 46).translate(IX - 49, 132, IZ), new THREE.BoxGeometry(2, 44, 46).translate(IX + 49, 132, IZ),
      new THREE.BoxGeometry(100, 2, 46).translate(IX, 110, IZ)
    ];
    this._mesh(phr, mergeGeometries(tankWalls), (() => { const mm = M.steel(); mm.transparent = true; mm.opacity = 0.35; return mm; })());
    const cTubes = [];
    for (let k = 0; k < 5; k++) {
      const z = IZ - 10 + k * 5;
      const c = roundedPath([[IX - 30, 146, z], [IX + 26, 146, z], [IX + 26, 118, z], [IX - 30, 118, z]], 7);
      cTubes.push(new THREE.TubeGeometry(c, 80, 1.1, 8, false));
    }
    cTubes.push(new THREE.CylinderGeometry(3, 3, 32, 12).translate(IX - 30, 132, IZ));
    this._mesh(phr, mergeGeometries(cTubes), M.steel());
    this._pipe(phr, [[-44, NY + 6, 0], [-44, 158, 0], [-44, 158, IZ - 10], [IX - 30, 158, IZ - 10], [IX - 30, 148, IZ - 10]], 2.6, M.pipe());
    this._pipe(phr, [[IX - 30, 116, IZ], [IX - 30, 70, IZ], [-96, 70, 60], [-96, 70, 10], [-96, 98, 6], [-93, 106, 4]], 2.6, M.pipe());

    // Startup feedwater pumps and condensate storage tank (AP1000's active, non safety backup feed)
    const sufw = P("sufw", { level: 1 });
    const sfr = this._root(sufw);
    this._mesh(sfr, new THREE.CylinderGeometry(22, 22, 58, 40).translate(176, 29, 128), M.paintGray());
    this._mesh(sfr, new THREE.CylinderGeometry(23, 23, 2, 40).translate(176, 59, 128), M.steelDark());
    for (const x of [206, 222]) {
      this._mesh(sfr, new THREE.CylinderGeometry(5.5, 5.5, 14, 20).rotateZ(Math.PI / 2).translate(x, 9, 104), M.paintBlue());
      this._mesh(sfr, new THREE.BoxGeometry(10, 8, 10).translate(x, 6, 114), M.steelDark());
    }
    this._pipe(sfr, [[190, 8, 118], [190, 8, 104], [199, 9, 104]], 2.4, M.pipe());
    this._pipe(sfr, [[229, 9, 104], [234, 9, 104], [234, 70, 104], [234, 70, 20], [218, 70, 20]], 2.4, M.pipe());
    this._pipe(sfr, [[234, 70, 20], [234, 70, -40], [218, 70, -40]], 2.4, M.pipe());

    // Cooling tower (hyperboloid) + circulating water system
    const tow = P("tower", { level: 1 });
    const twr = this._root(tow);
    const TX = 720, TZ = -60;
    const prof = [];
    for (let i = 0; i <= 24; i++) {
      const y = (i / 24) * 300;
      const r = 66 + 52 * Math.pow((y - 215) / 215, 2) * (y < 215 ? 1 : 0.55);
      prof.push(new THREE.Vector2(r, y));
    }
    const towerGeo = new THREE.LatheGeometry(prof, 72);
    towerGeo.translate(TX, 0, TZ);
    const tmat = M.concrete(); tmat.side = THREE.DoubleSide;
    this._mesh(twr, towerGeo, tmat);
    const legs = [];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      legs.push(new THREE.CylinderGeometry(1.6, 1.6, 16, 6).translate(TX + Math.cos(a) * 116, 8, TZ + Math.sin(a) * 116));
    }
    this._mesh(twr, mergeGeometries(legs), M.concreteDark());
    this._mesh(twr, new THREE.CylinderGeometry(122, 122, 3, 72).translate(TX, 1.5, TZ), M.water());                   // cold water basin
    this._mesh(twr, new THREE.TorusGeometry(58, 2.2, 8, 72).rotateX(Math.PI / 2).translate(TX, 58, TZ), M.paintGray()); // hot water spray ring
    this._mesh(twr, mergeGeometries([0, 1, 2, 3].map(k => new THREE.CylinderGeometry(1.8, 1.8, 116, 8).rotateZ(Math.PI / 2).rotateY(k * Math.PI / 4).translate(TX, 58, TZ))), M.paintGray());
    // warm water: condenser -> tower spray ring
    this._pipe(twr, [[444, 36, 14], [454, 36, 14], [454, 36, 44], [620, 36, 44], [690, 36, -20], [TX, 36, TZ], [TX, 56, TZ]], 5, M.paintGray(), FLOW.warm);
    // cooled water: basin -> circulating water pumps -> condenser
    this._pipe(twr, [[640, 4, -30], [590, 4, -46], [470, 4, -46], [454, 4, -14], [454, 22, -14], [444, 22, -14]], 5, M.paintGray(), FLOW.circ);
    for (const x of [540, 560]) {
      this._mesh(twr, new THREE.CylinderGeometry(6, 6, 14, 20).translate(x, 9, -46), M.paintBlue());
      this._mesh(twr, new THREE.CylinderGeometry(4.5, 4.5, 12, 20).translate(x, 22, -46), M.steelDark());
    }
    this._plume("pwr", new THREE.Vector3(TX, 300, TZ), 62, 1.0);

    // Spent fuel pool inside a fuel handling building
    const fp = P("fuelpool", { level: 2 });
    const fpr = this._root(fp);
    const FX = -10, FZ = -250;
    this._mesh(fpr, new THREE.BoxGeometry(96, 46, 66).translate(FX, 23, FZ), M.water());
    const racks = [];
    for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) racks.push(new THREE.BoxGeometry(7, 22, 7).translate(FX + i * 9.5, 12, FZ + j * 10));
    this._mesh(fpr, mergeGeometries(racks), M.steelDark());
    const fbld = P("fuelbldg", { level: 0, xrayOpacity: 0.08 });
    fbld.hidden = true;
    const fbr = this._root(fbld);
    this._mesh(fbr, new THREE.BoxGeometry(130, 90, 100).translate(FX, 45, FZ), M.concrete(), { edges: true });
    this._mesh(fbr, new THREE.BoxGeometry(30, 70, 70).translate(FX, 35, FZ + 82), M.concrete(), { edges: true });

    this.pwrPartOrder = ["containment", "vessel", "core", "rods", "sg", "pressurizer", "rcp", "loop", "steamline", "turbine", "msr", "generator", "condenser", "feedpump", "fwheaters", "sufw", "prhr", "tower", "fuelpool"];
  }

  // ---------- SMR (integral PWR, six modules in a shared pool) ----------
  _buildSMR() {
    const P = (id, o) => this._part("smr", id, o);
    const xs = [-90, 0, 90], zs = [-34, 34];
    const modules = [];
    for (const z of zs) for (const x of xs) modules.push([x, z]);

    const bld = P("smr_building", { level: 0, xrayOpacity: 0.07 });
    const br = this._root(bld);
    this._mesh(br, new THREE.BoxGeometry(340, 210, 190).translate(0, 105, 0), M.concrete(), { edges: true });
    this._mesh(br, new THREE.BoxGeometry(352, 8, 202).translate(0, 214, 0), M.concreteDark());
    this._mesh(br, new THREE.BoxGeometry(360, 5, 210).translate(0, 2.5, 0), M.concreteDark());
    const ribs = [];
    for (let x = -150; x <= 150; x += 50) for (const z of [-96, 96]) ribs.push(new THREE.BoxGeometry(7, 210, 4).translate(x, 105, z));
    for (let z = -60; z <= 60; z += 60) for (const x of [-171, 171]) ribs.push(new THREE.BoxGeometry(4, 210, 7).translate(x, 105, z));
    this._mesh(br, mergeGeometries(ribs), M.concreteDark());
    this._mesh(br, new THREE.BoxGeometry(200, 26, 120).translate(-40, 230, 0), M.concrete());

    const pool = P("smr_pool", { level: 0, xrayOpacity: 0.55 });
    const plr = this._root(pool);
    this._mesh(plr, new THREE.BoxGeometry(290, 148, 136).translate(0, 79, 0), M.water(), { shadow: false });
    const walls = [
      new THREE.BoxGeometry(300, 154, 5).translate(0, 82, 70.5), new THREE.BoxGeometry(300, 154, 5).translate(0, 82, -70.5),
      new THREE.BoxGeometry(5, 154, 136).translate(147.5, 82, 0), new THREE.BoxGeometry(5, 154, 136).translate(-147.5, 82, 0)
    ];
    this._mesh(plr, mergeGeometries(walls), M.concreteDark());

    const ids = ["smr_cnv", "smr_rpv", "smr_pzr", "smr_core", "smr_riser", "smr_sg", "smr_crdm"];
    const cfg = { smr_cnv: { level: 1, xrayOpacity: 0.2 }, smr_rpv: { level: 2, xrayOpacity: 0.3 }, smr_pzr: { level: 3 },
      smr_core: { level: 3 }, smr_riser: { level: 3 }, smr_sg: { level: 3 }, smr_crdm: { level: 2 } };
    for (const id of ids) P(id, cfg[id]);

    const helix = (r, y0, y1, turns) => {
      const pts = [];
      const n = turns * 40;
      for (let i = 0; i <= n; i++) {
        const t = i / n, a = t * turns * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, y0 + (y1 - y0) * t, Math.sin(a) * r));
      }
      return new THREE.CatmullRomCurve3(pts);
    };
    const sgGeo = mergeGeometries([0, 1, 2].map(k => new THREE.TubeGeometry(helix(5.6 + k * 1.05, 74, 114, 7), 560, 0.42, 6, false)));
    const fuelBoxes = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) fuelBoxes.push(new THREE.BoxGeometry(3.4, 24, 3.4).translate(i * 3.9, 0, j * 3.9));
    for (const [i, j] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) fuelBoxes.push(new THREE.BoxGeometry(3.4, 24, 3.4).translate(i * 3.9, 0, j * 3.9));
    const fuelGeo = mergeGeometries(fuelBoxes).translate(0, 40, 0);
    const crdmGeo = mergeGeometries([
      ...[[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3], [2.2, 2.2], [-2.2, -2.2]].map(([a, b]) => new THREE.CylinderGeometry(0.75, 0.75, 18, 8).translate(a, 171, b)),
      new THREE.CylinderGeometry(6, 6, 2, 20).translate(0, 163, 0)
    ]);

    modules.forEach(([x, z], k) => {
      const mk = id => { const r = this._root(this.parts[id]); r.position.set(x, 0, z); r.userData.home.set(x, 0, z); return r; };
      this._mesh(mk("smr_cnv"), new THREE.CapsuleGeometry(14, 122, 10, 36).translate(0, 85, 0), M.steel());
      this._mesh(mk("smr_rpv"), new THREE.CapsuleGeometry(9.4, 102, 10, 32).translate(0, 84, 0), M.steelDark());
      const pz = mk("smr_pzr");
      this._mesh(pz, new THREE.CylinderGeometry(9.8, 9.8, 16, 32).translate(0, 127, 0), M.paintBlue());
      this._mesh(pz, new THREE.SphereGeometry(9.8, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 135, 0), M.paintBlue());
      this._mesh(mk("smr_core"), fuelGeo, M.fuel());
      this._mesh(mk("smr_riser"), new THREE.CylinderGeometry(3.1, 3.1, 66, 20, 1, true).translate(0, 85, 0), (() => { const mm = M.steel(); mm.side = THREE.DoubleSide; return mm; })());
      this._mesh(mk("smr_sg"), sgGeo, (() => { const mm = M.steel(); mm.color.set(0xd9a066); return mm; })());
      this._mesh(mk("smr_crdm"), crdmGeo, M.rods());
    });

    // composite "Power Modules" part: all module internals; isolates module 1
    const mod = P("smr_module", { level: 9 });
    mod.composite = ids;

    // Turbine generators, one per module
    const tg = P("smr_tg", { level: 1 });
    const tgr = this._root(tg);
    const cnd = P("smr_condenser", { level: 1 });
    const cdr = this._root(cnd);
    const txs = [250, 330, 410], tzs = [-36, 36];
    this._mesh(tgr, new THREE.BoxGeometry(260, 4, 150).translate(330, 2, 0), M.concreteDark());
    modules.forEach(([mx, mz], k) => {
      const tx = txs[k % 3], tz = tzs[Math.floor(k / 3)];
      const prof = [new THREE.Vector2(0.1, 0), new THREE.Vector2(8, 0), new THREE.Vector2(12, 14), new THREE.Vector2(9, 30), new THREE.Vector2(0.1, 30)];
      this._mesh(tgr, new THREE.LatheGeometry(prof, 32).rotateZ(-Math.PI / 2).translate(tx - 30, 52, tz), M.paintGreen());
      this._mesh(tgr, new THREE.CylinderGeometry(10, 10, 26, 32).rotateZ(Math.PI / 2).translate(tx + 16, 52, tz), M.paintGray());
      this._mesh(tgr, new THREE.BoxGeometry(66, 8, 26).translate(tx - 6, 36, tz), M.steelDark());
      this._mesh(cdr, new THREE.BoxGeometry(34, 30, 24).translate(tx - 14, 17, tz), M.paintGray());
      const hy = 186 + (k % 3) * 6 + Math.floor(k / 3) * 3;
      const dx = 196 + k * 5;
      this._pipe(tgr, [[mx, 174, mz], [mx, hy, mz], [dx, hy, mz], [dx, hy, tz], [dx, 64, tz], [tx - 30, 64, tz], [tx - 30, 60, tz]], 2, M.pipe(), FLOW.steam);
    });
    // turbine hall glass
    const hall = P("smr_hall", { level: 0, xrayOpacity: 0.35 });
    hall.hidden = true;
    const hr = this._root(hall);
    this._mesh(hr, new THREE.BoxGeometry(260, 100, 150).translate(330, 50, 0), M.glass(), { shadow: false, edges: true });
    const fr = [];
    for (let x = 200; x <= 460; x += 52) fr.push(new THREE.BoxGeometry(3, 100, 3).translate(x, 50, 75), new THREE.BoxGeometry(3, 100, 3).translate(x, 50, -75), new THREE.BoxGeometry(3, 3, 150).translate(x, 100, 0));
    this._mesh(hr, mergeGeometries(fr), M.frame());

    // Mechanical draft cooling tower
    const tw = P("smr_tower", { level: 1 });
    const twr = this._root(tw);
    this._mesh(twr, new THREE.BoxGeometry(170, 46, 64).translate(640, 23, 0), M.concrete());
    for (let i = 0; i < 4; i++) {
      const x = 640 - 63 + i * 42;
      this._mesh(twr, new THREE.CylinderGeometry(15, 13, 16, 32, 1, true).translate(x, 54, 0), (() => { const mm = M.concreteDark(); mm.side = THREE.DoubleSide; return mm; })());
      this._plume("smr", new THREE.Vector3(x, 62, 0), 14, 0.5);
    }
    this._pipe(twr, [[440, 12, 0], [540, 12, 0], [555, 12, 0]], 4, M.paintGray(), FLOW.circ);

    this.smrPartOrder = ["smr_building", "smr_pool", "smr_module", "smr_cnv", "smr_rpv", "smr_core", "smr_riser", "smr_sg", "smr_pzr", "smr_crdm", "smr_tg", "smr_condenser", "smr_tower"];
  }

  _plume(mode, origin, spread, scale) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    grd.addColorStop(0, "rgba(235,240,245,0.55)");
    grd.addColorStop(1, "rgba(235,240,245,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    const n = 14;
    for (let i = 0; i < n; i++) {
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false });
      const s = new THREE.Sprite(mat);
      this.roots[mode].add(s);
      this.plumes.push({ s, mode, origin, spread, scale, t: i / n, seed: Math.random() * 10, cur: 0 });
    }
  }

  _loaded() { if (--this.pending === 0 && this.cb.onLoaded) this.cb.onLoaded(); }

  // ---------- public API ----------
  pause() { this.renderer.setAnimationLoop(null); this.clock.stop(); }
  resume() { if (!this.clock.running) this.clock.start(); this.renderer.setAnimationLoop(() => this._tick()); }
  setInteractive(on) { this.interactive = on; this.controls.enabled = on; if (!on) this._setHover(null); }
  setShift(f) { this.shift = f; this.resize(); }
  moveTo(host) {
    if (this.renderer.domElement.parentElement !== host) host.appendChild(this.renderer.domElement);
    this.container = host;
    this.resize();
  }
  getPart(id) { return this.parts[id]; }
  partOrder(mode = this.mode) { return mode === "pwr" ? this.pwrPartOrder : this.smrPartOrder; }

  setMode(mode) {
    if (mode === this.mode) return;
    this.isolate(null, true);
    this.mode = mode;
    this.highlight(null);
    this._frameMode(false);
  }

  setXray(on) { this.xray = on; }
  setFlow(on) { this.flowOn = on; }
  setAutoSpin(on) { this.autoSpin = on; }

  highlight(id) {
    if (id === this.highlighted) return;
    this.highlighted = id;
    this.xrayOpacity = 0;
  }

  _partMeshes(p) {
    if (p.composite) return p.composite.flatMap(id => this.parts[id].meshes);
    return p.meshes;
  }
  _partRoots(p) {
    if (p.composite) return p.composite.flatMap(id => this.parts[id].roots);
    return p.roots;
  }
  _focusRoots(p) {
    if (p.composite) return p.composite.map(id => this.parts[id].roots[0]);
    return p.roots.length > 1 ? [p.roots[0]] : p.roots;
  }

  isolate(id, instant = false) {
    for (const r of this.isolatedRoots) r.userData.offset.set(0, 0, 0);
    this.isolatedRoots.clear();
    this.isolated = id;
    if (!id) {
      if (!instant) this._frameMode(false);
      return;
    }
    const p = this.parts[id];
    const roots = this._focusRoots(p);
    roots.forEach(r => this.isolatedRoots.add(r));
    const box = new THREE.Box3();
    roots.forEach(r => { r.updateMatrixWorld(true); r.traverse(o => { if (o.isMesh && o.userData.part) box.expandByObject(o); }); });
    if (box.isEmpty()) return;
    const size = box.getSize(new THREE.Vector3());
    const lift = Math.min(120, 30 + size.y * 0.35);
    const off = new THREE.Vector3(0, lift, 0);
    roots.forEach(r => r.userData.offset.copy(off));
    box.translate(off);
    this._flyToBox(box, 0.85);
  }

  setHoverColor(c) { this.hoverColor = c; }
  setFlowHidden(on) { this.flowHidden = on; }
  setMark(id, color) { if (color) this.marks[id] = color; else delete this.marks[id]; }
  clearMarks() { this.marks = {}; }

  // Fly to a part where it sits in the plant (no pulling it out).
  focusPart(id, k = 1.7) {
    const p = this.parts[id];
    if (!p) return;
    const box = new THREE.Box3();
    for (const r of this._partRoots(p)) { r.updateMatrixWorld(true); r.traverse(o => { if (o.isMesh && o.userData.part) box.expandByObject(o); }); }
    if (!box.isEmpty()) this._flyToBox(box, k);
  }

  resetView(scale = 1) { this.autoSpin = true; this._frameMode(false, scale); }

  _frameMode(instant, scale = 1) {
    const p = this.mode === "pwr" ? { c: [300, 110, -20], d: [0.5, 0.52, 1], r: 760 } : { c: [260, 80, 0], d: [0.5, 0.55, 1], r: 600 };
    const target = new THREE.Vector3(...p.c);
    const pos = target.clone().add(new THREE.Vector3(...p.d).normalize().multiplyScalar(p.r * 1.75 * scale));
    if (instant) {
      this.camera.position.copy(pos); this.controls.target.copy(target); this.controls.update();
    } else this._animateCam(pos, target, 1.4);
  }

  _flyToBox(box, k = 1) {
    const center = box.getCenter(new THREE.Vector3());
    const radius = box.getSize(new THREE.Vector3()).length() / 2;
    const vfov = this.camera.fov * Math.PI / 180;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * this.camera.aspect);
    const dist = Math.max(radius / Math.sin(vfov / 2), radius / Math.sin(hfov / 2), 170) * k;
    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
    dir.y = Math.min(Math.max(dir.y, 0.25), 0.55);
    dir.normalize();
    // keep the part left of the description panel
    this._animateCam(center.clone().add(dir.multiplyScalar(dist)), center, 1.2);
  }

  _animateCam(pos, target, dur) {
    this.camAnim = { p0: this.camera.position.clone(), t0: this.controls.target.clone(), p1: pos, t1: target, t: 0, dur };
  }

  // ---------- pointer ----------
  _bindPointer() {
    const el = this.renderer.domElement;
    this.ray = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    let down = null;
    // Custom zoom: proportional to how far you scroll or pinch (OrbitControls r160 zooms a fixed step per event).
    this.controls.enableZoom = false;
    el.addEventListener("wheel", e => {
      if (!this.interactive) return;
      e.preventDefault();
      this.camAnim = null;
      this.autoSpin = false;
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16; else if (e.deltaMode === 2) dy *= 400;
      const k = e.ctrlKey ? 0.01 : 0.0022; // ctrlKey = trackpad pinch
      const off = this.camera.position.clone().sub(this.controls.target);
      const len = THREE.MathUtils.clamp(off.length() * Math.exp(dy * k), this.controls.minDistance, this.controls.maxDistance);
      this.camera.position.copy(this.controls.target).add(off.setLength(len));
    }, { passive: false });
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      this.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this._pointer = { x: e.clientX, y: e.clientY, inside: true };
      this._needPick = true;
    });
    el.addEventListener("pointerleave", () => { this._pointer = null; this._setHover(null); });
    el.addEventListener("pointerdown", e => { down = [e.clientX, e.clientY]; });
    el.addEventListener("pointerup", e => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]);
      down = null;
      if (moved < 6 && this.hovered && !this.isolated && this.cb.onSelect) this.cb.onSelect(this.hovered);
    });
  }

  _pick() {
    if (!this._pointer || this.isolated || !this.interactive) { this._setHover(null); return; }
    this.ray.setFromCamera(this.ndc, this.camera);
    const cands = this.meshes.filter(m => m.visible && m.userData.cur > 0.04 && m.userData.part.mode === this.mode);
    const hits = this.ray.intersectObjects(cands, false);
    let best = null;
    if (this.xray) {
      for (const h of hits) {
        const p = h.object.userData.part;
        if (p.hidden) continue;
        if (!best || p.level > best.level) best = p;
      }
    } else {
      for (const h of hits) { const p = h.object.userData.part; if (p.hidden) continue; best = p; break; }
    }
    this._setHover(best ? best.id : null);
  }

  _setHover(id) {
    if (id === this.hovered) return;
    this.hovered = id;
    this.renderer.domElement.style.cursor = id ? "pointer" : "grab";
    if (this.cb.onHover) this.cb.onHover(id, this._pointer);
  }

  // ---------- frame loop ----------
  _applyStateInstant() { for (const m of this.meshes) { m.userData.cur = this._targetOpacity(m); this._applyOpacity(m); } }

  _targetOpacity(m) {
    const p = m.userData.part;
    const base = m.userData.base;
    if (p.mode !== this.mode) return 0;
    if (this.isolated) {
      if (!this.isolatedRoots.has(m.userData.root)) return 0;
      // whole module view: show it as a cutaway so the internals are visible
      if (this.parts[this.isolated].composite && p.xrayOpacity < 1) return Math.min(base, p.xrayOpacity + 0.08);
      return base;
    }
    if (this.xray) return Math.min(base, p.xrayOpacity);
    return base;
  }

  _applyOpacity(m) {
    const c = m.userData.cur;
    const mat = m.material;
    mat.opacity = c;
    const tr = c < 0.995;
    if (mat.transparent !== tr) { mat.transparent = tr; mat.needsUpdate = true; }
    mat.depthWrite = c > 0.5;
    m.visible = c > 0.01;
    m.castShadow = c > 0.6;
  }

  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    if (this.shift) this.camera.setViewOffset(w, h, -w * this.shift, 0, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const time = this.clock.elapsedTime;
    const k = 1 - Math.exp(-dt * 6);

    if (this._needPick) { this._needPick = false; this._pick(); }

    for (const m of this.meshes) {
      const t = this._targetOpacity(m);
      if (Math.abs(t - m.userData.cur) > 0.002) { m.userData.cur += (t - m.userData.cur) * k; this._applyOpacity(m); }
      else if (m.userData.cur !== t) { m.userData.cur = t; this._applyOpacity(m); }
      const pid = m.userData.part.id;
      const hl = this.highlighted || this.hovered;
      let col = this.marks[pid] || null;
      if (!col && hl && (this.parts[hl]?.composite ? this.parts[hl].composite.includes(pid) : pid === hl)) col = this.hoverColor;
      const ov = m.userData.overlay;
      ov.visible = !!col && !this.isolated && m.userData.part.mode === this.mode;
      if (col && ov.material !== this.xrayMats[col]) ov.material = this.xrayMats[col];
    }
    this.xrayOpacity += (1 - this.xrayOpacity) * (1 - Math.exp(-dt * 8));
    const pulse = 0.85 + 0.15 * Math.sin(time * 4);
    this.xrayMats.blue.uniforms.opacity.value = this.xrayOpacity * pulse;
    this.xrayMats.red.uniforms.opacity.value = 0.75 + 0.25 * Math.sin(time * 5);
    this.xrayMats.green.uniforms.opacity.value = 0.9;

    // moving parts (isolate lift)
    for (const p of Object.values(this.parts)) for (const r of p.roots) {
      const goal = r.userData.home.clone().add(r.userData.offset);
      r.position.lerp(goal, 1 - Math.exp(-dt * 4.5));
    }

    for (const d of this.decor) {
      if (d.kind === "edge") {
        const want = d.part.mode === this.mode && this.xray && !this.isolated ? 0.28 : 0;
        d.cur += (want - d.cur) * k;
        d.obj.material.opacity = d.cur;
        d.obj.visible = d.cur > 0.01;
      }
    }

    for (const f of this.flows) {
      const want = this.flowOn && !this.flowHidden && f.mode === this.mode && !this.isolated ? 0.95 : 0;
      f.cur += (want - f.cur) * k;
      f.mat.opacity = f.cur;
      f.im.visible = f.cur > 0.01;
      if (!f.im.visible) continue;
      const mtx = new THREE.Matrix4();
      const speed = 38 / f.len;
      for (let i = 0; i < f.n; i++) {
        const u = (i / f.n + time * speed + f.phase) % 1;
        mtx.makeTranslation(f.curve.getPointAt(u));
        f.im.setMatrixAt(i, mtx);
      }
      f.im.instanceMatrix.needsUpdate = true;
    }

    for (const pl of this.plumes) {
      const want = pl.mode === this.mode && !this.isolated ? 1 : 0;
      pl.cur += (want - pl.cur) * k;
      const u = (pl.t + time * 0.05 * (pl.scale > 0.8 ? 1 : 1.6)) % 1;
      const s = pl.s;
      const sz = (pl.spread * 1.4 + u * pl.spread * 2.4);
      s.scale.set(sz, sz, 1);
      s.position.set(pl.origin.x + Math.sin(pl.seed + u * 3) * pl.spread * 0.25 + u * 40 * pl.scale,
        pl.origin.y + u * 220 * pl.scale, pl.origin.z + Math.cos(pl.seed + u * 2) * pl.spread * 0.2);
      s.material.opacity = pl.cur * Math.sin(Math.PI * u) * 0.55;
      s.visible = s.material.opacity > 0.01;
    }

    if (this.camAnim) {
      const a = this.camAnim;
      a.t = Math.min(1, a.t + dt / a.dur);
      const e = easeInOut(a.t);
      this.camera.position.lerpVectors(a.p0, a.p1, e);
      this.controls.target.lerpVectors(a.t0, a.t1, e);
      if (a.t >= 1) this.camAnim = null;
    }
    this.controls.autoRotate = (this.autoSpin && !this.camAnim) || (!!this.isolated && !this.camAnim);
    this.controls.autoRotateSpeed = this.isolated ? 1.1 : 0.35;
    this.controls.update();
    if (this.cb.onFrame) this.cb.onFrame();
    this.renderer.render(this.scene, this.camera);
  }
}
