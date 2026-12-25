/* ───────────────────────── GRAFICA: costruttore, materiali, modelli ───────────────────────── */
// Safari meno recente
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
if (!Array.prototype.at) Object.defineProperty(Array.prototype, 'at', { value(i) { return this[i < 0 ? this.length + i : i]; } });
const T3 = THREE, V3 = T3.Vector3, M4 = T3.Matrix4;
const LANE = 2.1, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
function seeded(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const U = { bend: { value: new T3.Vector2(0, .0012) }, rim: { value: new T3.Color('#7f9cff') } };

// Ogni materiale passa di qui: curva il mondo, aggiunge la luce "dipinta" nei vertici e il bordo di luna.
function patch(mat, kind) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uBend = U.bend; sh.uniforms.uRim = U.rim;
    const lit = kind === 'lit' || kind === 'actor';
    sh.vertexShader = 'uniform vec2 uBend;\n' + (lit ? 'attribute vec3 aGlow;varying vec3 vGlow;\n' : '') + sh.vertexShader.replace('#include <project_vertex>', `
      vec4 mvPosition = vec4(transformed,1.0);
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      float bd = max(0.0, -mvPosition.z - 7.0);
      mvPosition.y -= bd*bd*uBend.y; mvPosition.x += bd*bd*uBend.x;
      gl_Position = projectionMatrix * mvPosition;` + (lit ? 'vGlow = aGlow;' : ''));
    if (lit) sh.fragmentShader = 'varying vec3 vGlow;uniform vec3 uRim;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `
      totalEmissiveRadiance += vGlow;
      float rimF = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)),0.0,1.0), 3.0);
      totalEmissiveRadiance += uRim * rimF * ${kind === 'actor' ? '.55' : '.10'} * (.25 + diffuseColor.rgb);`);
    if (kind === 'add') sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', `
      #ifdef USE_FOG
        gl_FragColor.rgb *= 1.0 - smoothstep(fogNear, fogFar, vFogDepth);
      #endif`);
  };
  mat.customProgramCacheKey = () => 'fuga-' + kind;
  return mat;
}
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T3.CanvasTexture(c); if (srgb) t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; return t;
}
const TEX = {
  halo: canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,255,255,.55)'); r.addColorStop(.5, 'rgba(255,255,255,.14)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }),
  blob: canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(5,3,20,.75)'); r.addColorStop(.55, 'rgba(5,3,20,.5)'); r.addColorStop(1, 'rgba(5,3,20,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }),
  ring: canvasTex(128, 128, g => { g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 52, 0, TAU); g.stroke(); g.globalAlpha = .28; g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 48, 0, TAU); g.fill(); }),
  // basoli di pietra lavica
  street: canvasTex(512, 512, (g, w) => {
    const R = seeded(7); g.fillStyle = '#23213a'; g.fillRect(0, 0, w, w);
    const rows = 8, h = w / rows;
    for (let r = 0; r < rows; r++) { let x = r % 2 ? -40 : 0; while (x < w) { const bw = [128, 96, 160][(r * 3 + Math.round(x / 40)) % 3]; const l = 27 + R() * 9;
      for (const ox of [0, w]) { const X = x - (x < 0 && ox ? -w : 0); if (ox && x >= 0) continue;
        g.fillStyle = `hsl(${240 + (l - 30) * 3},17%,${l}%)`; g.beginPath(); g.roundRect(X + 3, r * h + 3, bw - 6, h - 6, 7); g.fill();
        g.fillStyle = 'rgba(190,200,255,.13)'; g.beginPath(); g.roundRect(X + 6, r * h + 4, bw - 12, 5, 3); g.fill();
        g.fillStyle = 'rgba(0,0,20,.22)'; g.beginPath(); g.roundRect(X + 6, r * h + h - 10, bw - 12, 6, 3); g.fill(); }
      for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(${R() > .5 ? '220,220,255' : '0,0,20'},.07)`; g.fillRect(x + 8 + R() * (bw - 20), r * h + 8 + R() * (h - 18), 3 + R() * 9, 2 + R() * 3); }
      x += bw; } }
  }),
  napkin: canvasTex(128, 128, g => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#d9304a'; g.lineWidth = 9; g.strokeRect(10, 10, 108, 108); g.lineWidth = 3; g.strokeRect(22, 22, 84, 84);
    g.fillStyle = 'rgba(214,72,30,.75)'; for (const [x, y, r] of [[58, 70, 8], [76, 58, 5], [66, 86, 4]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }),
};
TEX.street.wrapS = TEX.street.wrapT = T3.RepeatWrapping;

const MAT = {
  world: patch(new T3.MeshLambertMaterial({ vertexColors: true }), 'lit'),
  actor: patch(new T3.MeshLambertMaterial({ vertexColors: true }), 'actor'),
  street: patch(new T3.MeshLambertMaterial({ map: TEX.street }), 'plain'),
  cloth: patch(new T3.MeshLambertMaterial({ map: TEX.napkin, side: T3.DoubleSide, emissive: '#3a3030' }), 'plain'),
  halo: patch(new T3.MeshBasicMaterial({ map: TEX.halo, vertexColors: true, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide }), 'add'),
  blob: patch(new T3.MeshBasicMaterial({ map: TEX.blob, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 'plain'),
  ring: patch(new T3.MeshBasicMaterial({ map: TEX.ring, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 'add'),
  bits: patch(new T3.MeshBasicMaterial({}), 'plain'),
};

const _g = {}, geo = (k, f) => _g[k] || (_g[k] = f());
const _c = new T3.Color(), _v = new V3(), _n3 = new T3.Matrix3(), _e = new T3.Euler(), _q = new T3.Quaternion();

// Costruttore: accumula forme colorate e le fonde in un'unica geometria.
class Build {
  constructor() { this.P = []; this.N = []; this.C = []; this.G = []; this.I = []; this.m = new M4(); this.st = []; this.lamps = []; this.H = []; }
  push(x = 0, y = 0, z = 0, o = {}) { this.st.push(this.m.clone()); this.m.multiply(this.mat(x, y, z, o)); return this; }
  pop() { this.m = this.st.pop(); return this; }
  mat(x, y, z, o) { const s = o.s || 1; return new M4().compose(new V3(x, y, z), new T3.Quaternion().setFromEuler(new T3.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new V3(s * (o.sx || 1), s * (o.sy || 1), s * (o.sz || 1))); }
  add(g, col, x, y, z, o = {}) {
    const m = new M4().multiplyMatrices(this.m, this.mat(x, y, z, o)), b = this.P.length / 3, p = g.attributes.position, n = g.attributes.normal; _n3.getNormalMatrix(m); _c.set(col);
    const r = _c.r, gg = _c.g, bb = _c.b, k = o.glow || 0;
    for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i).applyMatrix4(m); this.P.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(n, i).applyMatrix3(_n3).normalize(); this.N.push(_v.x, _v.y, _v.z); this.C.push(r, gg, bb); this.G.push(r * k, gg * k, bb * k); }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.I.push(b + g.index.array[i]); else for (let i = 0; i < p.count; i++) this.I.push(b + i);
    return this;
  }
  box(c, x, y, z, w, h, d, o = {}) { return this.add(geo('box', () => new T3.BoxGeometry(1, 1, 1)), c, x, y, z, { ...o, sx: w, sy: h, sz: d }); }
  rbox(c, x, y, z, w, h, d, r = .08, o = {}) { return this.add(geo(`rb${w},${h},${d},${r}`, () => new T3.RoundedBoxGeometry(w, h, d, r < .06 ? 1 : 3, r)), c, x, y, z, o); }
  ball(c, x, y, z, rx, ry = rx, rz = rx, o = {}) { const d = o.d || 14; return this.add(geo('sp' + d, () => new T3.SphereGeometry(1, d, Math.max(4, Math.round(d * .7)))), c, x, y, z, { ...o, sx: rx, sy: ry, sz: rz }); }
  cyl(c, x, y, z, r1, r2, h, o = {}) { const d = o.d || 14; return this.add(geo(`cy${r1},${r2},${d}`, () => new T3.CylinderGeometry(r1, r2, 1, d)), c, x, y, z, { ...o, sy: h }); }
  cap(c, x, y, z, r, l, o = {}) { return this.add(geo(`ca${r},${l}`, () => new T3.CapsuleGeometry(r, l, 4, 10)), c, x, y, z, o); }
  tor(c, x, y, z, R, r, o = {}) { return this.add(geo(`to${R},${r},${o.d || 18},${o.arc || 0}`, () => new T3.TorusGeometry(R, r, 7, o.d || 18, o.arc || TAU)), c, x, y, z, o); }
  lathe(c, x, y, z, pts, o = {}) { return this.add(new T3.LatheGeometry(pts.map(p => new T3.Vector2(p[0], p[1])), o.d || 18), c, x, y, z, o); }
  wall(c, x, y, z, w, h, o = {}) { const a = Math.max(1, Math.round(w)), b = Math.max(1, Math.round(h)); return this.add(geo(`w${w},${h}`, () => new T3.PlaneGeometry(w, h, a, b)), c, x, y, z, o); }
  // una lampada: illumina i vertici vicini e lascia un alone
  lamp(col, x, y, z, r = 5, i = 1.2, halo = 1.6) { const p = new V3(x, y, z).applyMatrix4(this.m); this.lamps.push({ p, r, i, c: new T3.Color(col) }); if (halo) this.halo(col, p, halo, .55); return this; }
  halo(col, p, s, i, flat) { this.H.push({ c: new T3.Color(col).multiplyScalar(i), p: p.clone(), s, flat }); return this; }
  geom(ao = 0) {
    const { P, N, C, G } = this;
    for (let i = 0; i < P.length; i += 3) {
      if (ao) { const k = lerp(1 - ao, 1, smooth(P[i + 1] / 4)); C[i] *= k; C[i + 1] *= k; C[i + 2] *= k; }
      for (const L of this.lamps) { const dx = L.p.x - P[i], dy = L.p.y - P[i + 1], dz = L.p.z - P[i + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 > L.r * L.r) continue;
        const d = Math.sqrt(d2) || .01, nl = Math.max(.15, (dx * N[i] + dy * N[i + 1] + dz * N[i + 2]) / d), a = L.i * nl * (1 - d / L.r) ** 2;
        G[i] += C[i] * L.c.r * a; G[i + 1] += C[i + 1] * L.c.g * a; G[i + 2] += C[i + 2] * L.c.b * a; }
    }
    const g = new T3.BufferGeometry();
    g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); g.setAttribute('aGlow', new T3.Float32BufferAttribute(G, 3)); g.setIndex(this.I);
    g.computeBoundingSphere(); g.boundingSphere.radius += 14; return g;
  }
  haloGeom() {
    const p = [], c = [], u = [], ix = []; for (const h of this.H) { const b = p.length / 3, s = h.s; for (const [a, d] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { h.flat ? p.push(h.p.x + a * s, .03, h.p.z - d * s) : p.push(h.p.x + a * s, h.p.y + d * s, h.p.z + .1); c.push(h.c.r, h.c.g, h.c.b); u.push((a + 1) / 2, (d + 1) / 2); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeBoundingSphere(); g.boundingSphere.radius += 14; return g;
  }
}
const mk = (f, mat = MAT.actor) => { const b = new Build(); f(b); return new T3.Mesh(b.geom(), mat); };
const mg = f => { const b = new Build(); f(b); return b.geom(); };

/* ── personaggi ── */
const SKIN = '#f3b98c', SKIN2 = '#e08f6a';
function eyes(b, y, z, dx, r, ink = '#2a1420') { for (const s of [-1, 1]) { b.ball('#fffdf6', s * dx, y, z, r, r * 1.25, r * .5); b.ball(ink, s * dx, y - r * .1, z - r * .38, r * .52, r * .7, r * .3, { d: 8 }); } }
function pivot(parent, x, y, z) { const g = new T3.Group(); g.position.set(x, y, z); parent.add(g); return g; }

const brows = (b, col, y = .118, tilt = -.18, w = .1) => { for (const s of [-1, 1]) b.box(col, s * .095, y, -.222, w, .028, .03, { rz: s * tilt }); };
const mouth = b => { b.ball('#7a2230', 0, -.125, -.205, .06, .035, .03); b.ball('#fff', 0, -.112, -.216, .045, .013, .02); };
const nose = (b, r = .045, c = SKIN2) => b.ball(c, 0, -.04, -.245, r, r * .9, r * .9);
const hoop = (b, c, y, R, r = .022) => b.tor(c, 0, y, 0, R, r, { rx: Math.PI / 2, sy: .83 });
// Il cast. lane = tempo per cambiare corsia, jump = altezza del salto, food = panza per piatto
const CAST = [
  { id: 'ciro', name: 'Ciro', perk: 'Equilibrato. Per quanto può esserlo un nipote.', lane: 1, jump: 1, food: 15,
    shirt: '#d7263d', sleeve: '#c01f35', cuff: '#fff3d9', pants: '#2f6f9f', shoe: '#fffaf0', sole: '#d7263d',
    torso: b => {
    b.tor('#fff3d9', 0, .1, 0, .283, .022, { rx: Math.PI / 2, sy: .83 }); b.tor('#1f8a5b', 0, .03, 0, .297, .022, { rx: Math.PI / 2, sy: .83 }); b.tor('#fff3d9', 0, -.04, 0, .297, .022, { rx: Math.PI / 2, sy: .83 });
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.ball('#fff3d9', Math.cos(a) * .285, -.13, Math.sin(a) * .238, .022, .03, .02, { d: 6 }); }
    },
    head: b => { brows(b, '#4a2716'); b.ball('#4a2716', 0, .02, .045, .258, .25, .225, { d: 18 }); nose(b); mouth(b); b.tor('#fffaf0', 0, .165, .02, .225, .062, { rx: Math.PI / 2 - .12 }); b.lathe('#d7263d', 0, .17, .02, [[.235, 0], [.225, .09], [.16, .2], [.08, .27], [0, .29]], { rx: .12 }); },
    swing: b => { b.cap('#d7263d', 0, .02, .08, .085, .14, { rx: 1.2 }); b.cap('#c01f35', 0, -.03, .22, .06, .12, { rx: 1.8 }); b.ball('#fffaf0', 0, -.09, .32, .085); } },
  { id: 'nunzia', name: 'Nunzia', fem: true, perk: 'Svelta: cambia corsia in un lampo. Ma ’e struffole ’a tentano.', lane: .68, jump: 1, food: 17,
    shirt: '#128a86', sleeve: '#0e726f', cuff: '#ffcf4a', pants: '#5b2d6e', shoe: '#ffcf4a', sole: '#fffaf0',
    torso: b => { hoop(b, '#ffcf4a', .1, .283); hoop(b, '#fff3d9', -.13, .283); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.ball(i % 2 ? '#ff8fa3' : '#fff3d9', Math.cos(a) * .3, -.015, Math.sin(a) * .25, .032, .032, .02, { d: 7 }); } },
    head: b => { brows(b, '#241019', .125, .1, .085); nose(b, .036); b.ball('#c4233c', 0, -.125, -.212, .055, .032, .03); b.ball('#fff', 0, -.115, -.232, .036, .01, .015);
      for (const s of [-1, 1]) { b.box('#241019', s * .15, .075, -.215, .055, .016, .02, { rz: s * .5 }); b.tor('#ffcf4a', s * .265, -.115, .01, .035, .01, { ry: Math.PI / 2 }); }
      b.ball('#2b141d', 0, .045, .05, .275, .255, .235, { d: 18 }); for (let i = 0; i < 15; i++) { const a = i / 14 * Math.PI; b.ball('#2b141d', Math.cos(a) * .265, -.02 + Math.sin(a) * .25, -.045 + Math.sin(a * 3) * .02, .075, .075, .08, { d: 9 }); }
      b.tor('#d7263d', 0, .02, .02, .285, .024, { arc: Math.PI }); for (const s of [-1, 1]) { b.push(s * .13, .29, .02, { rz: s * -.35 }); b.cap('#a86a32', 0, .1, 0, .025, .2); b.cap('#a86a32', s * .06, .13, 0, .02, .09, { rz: s * -.9 }); b.cap('#a86a32', s * -.03, .2, 0, .018, .06, { rz: s * .7 }); b.pop(); } },
    swingAt: [0, .1, .24], swing: b => { b.tor('#ffcf4a', 0, 0, .03, .07, .03); b.ball('#2b141d', 0, -.05, .13, .12, .12, .12); b.ball('#2b141d', 0, -.19, .19, .115, .14, .11); b.ball('#2b141d', 0, -.34, .2, .085, .12, .08); b.ball('#2b141d', 0, -.46, .18, .045, .07, .045); } },
  { id: 'tonino', name: 'Zio Tonino', perk: 'Stommaco ’e fierro: ingrassa meno. Però zompa poco.', lane: 1, jump: .93, food: 10, girth: 1.18,
    shirt: '#2e6b3f', sleeve: '#f4ecdc', shirt2: '#fffaf0', cuff: '#d9cdb8', pants: '#5a4636', shoe: '#6b2f1c', sole: '#2a1420',
    torso: b => { b.ball('#fffaf0', 0, .13, -.1, .15, .2, .165); for (let i = 0; i < 3; i++) b.ball('#ffcf4a', 0, -.06 - i * .085, -.248 + i * i * .012, .02, .02, .015, { d: 7 }); for (const s of [-1, 1]) b.rbox('#245532', s * .15, -.12, -.205, .11, .03, .03, .012, { ry: s * -.5 }); b.box('#ffcf4a', .1, -.09, -.235, .1, .012, .012, { rz: .4 }); },
    head: b => { brows(b, '#8d8a96', .12, .16, .11); nose(b, .068, '#e2604e'); for (const s of [-1, 1]) { b.ball('#a9a6b4', s * .06, -.105, -.232, .075, .034, .035, { rz: s * .3 }); b.ball('#a9a6b4', s * .13, -.09, -.21, .035, .022, .025, { rz: s * -.5 }); b.ball('#a9a6b4', s * .215, .02, .05, .07, .12, .13); b.rbox('#d7263d', s * .07, -.235, -.21, .1, .085, .04, .015, { rz: s * .2 }); } b.ball('#a9a6b4', 0, 0, .1, .235, .19, .17); b.ball('#a01c30', 0, -.235, -.225, .028, .028, .028);
      b.ball('#7a5c3e', 0, .17, .02, .285, .12, .275, { d: 18 }); b.ball('#8d6c4a', 0, .2, .01, .25, .11, .24, { d: 18 }); b.ball('#6a4e33', 0, .13, -.21, .19, .028, .12); b.ball('#6a4e33', 0, .31, .01, .03, .02, .03); } },
  { id: 'pulcinella', name: 'Pulcinella', perk: 'Zompa cchiù in alto ’e tutte. Ma tene famme ’a quattuciento anne.', lane: 1, jump: 1.15, food: 18,
    shirt: '#fbf7ee', sleeve: '#efe8da', cuff: '#e4dccb', pants: '#f3ecdf', shoe: '#2a1a1e', sole: '#120b10',
    torso: b => { b.lathe('#efe8da', 0, -.4, 0, [[.34, 0], [.325, .06], [.27, .2]], { sz: .85 }); hoop(b, '#2a1a1e', -.17, .283, .024); for (let i = 0; i < 3; i++) b.ball('#d7263d', 0, .13 - i * .1, -.245 - (i === 1 ? .008 : 0), .03, .03, .02, { d: 8 }); },
    head: b => { b.ball('#1c1318', 0, .035, -.06, .245, .125, .2, { d: 18 }); eyes(b, .035, -.243, .09, .046); b.push(0, -.015, -.27, { rx: -.55 }); b.ball('#1c1318', 0, 0, 0, .042, .05, .085); b.pop(); b.ball('#1c1318', 0, -.065, -.325, .024, .042, .028); b.ball('#1c1318', .075, .125, -.225, .024, .024, .02, { d: 8 }); mouth(b);
      b.ball('#fbf7ee', 0, .04, .07, .262, .24, .215, { d: 18 }); b.tor('#e4dccb', 0, .165, .02, .215, .045, { rx: Math.PI / 2 - .12 }); b.lathe('#fbf7ee', 0, .17, .02, [[.225, 0], [.215, .13], [.17, .27], [.125, .36]], { rx: .12 }); },
    swingAt: [0, .5, .065], swing: b => { b.cap('#fbf7ee', 0, .03, .03, .115, .1, { rx: .5 }); b.ball('#efe8da', 0, .06, .13, .085, .07, .09); } },
];

function makeActor(L) {
  const R = new T3.Group(), body = pivot(R, 0, 0, 0), C = { root: R, body, girth: L.girth || 1 };
  C.torso = pivot(body, 0, .86, 0);
  C.torso.add(mk(b => {
    b.ball(L.shirt, 0, 0, 0, .3, .35, .25, { d: 24 }); L.torso(b);
  }));
  C.skin = mk(b => b.ball(SKIN, 0, 0, 0, .29, .16, .25, { d: 20 })); C.skin.position.y = -.2; C.torso.add(C.skin);
  C.neck = pivot(body, 0, 1.2, 0);
  C.head = pivot(C.neck, 0, .2, 0);
  C.head.add(mk(b => {
    b.ball(SKIN, 0, 0, 0, .25, .25, .235, { d: 22 });
    for (const s of [-1, 1]) { b.ball(SKIN, s * .25, -.02, .01, .05, .07, .04); b.ball('#ee8f78', s * .15, -.08, -.185, .05, .035, .03); }
    eyes(b, .03, -.215, .09, .055); L.head(b);
  }));
  C.hat = pivot(C.head, ...(L.swingAt || [0, .39, .06])); if (L.swing) C.hat.add(mk(L.swing));
  C.arms = [-1, 1].map(s => { const a = pivot(body, s * .27, 1.1, 0); a.add(mk(b => b.cap(L.sleeve, 0, -.13, 0, .078, .2))); const f = pivot(a, 0, -.27, 0); f.add(mk(b => { b.cap(L.shirt2 || L.shirt, 0, -.09, 0, .068, .15); b.tor(L.cuff, 0, -.18, 0, .06, .022, { rx: Math.PI / 2 }); b.ball(SKIN, 0, -.25, 0, .075); })); return { a, f, s }; });
  C.legs = [-1, 1].map(s => { const a = pivot(body, s * .13, .64, 0); a.add(mk(b => b.cap(L.pants, 0, -.13, 0, .1, .18))); const f = pivot(a, 0, -.29, 0); f.add(mk(b => { b.cap(L.pants, 0, -.1, 0, .08, .15); b.rbox(L.shoe, 0, -.27, -.05, .17, .12, .32, .055); b.rbox(L.sole, 0, -.325, -.05, .18, .05, .34, .02); })); return { a, f, s }; });
  // il tovagliolo ancora al collo, che svolazza come un mantello
  const cg = new T3.PlaneGeometry(.62, .78, 5, 6); cg.translate(0, -.39, 0); C.cape = new T3.Mesh(cg, MAT.cloth); C.cape.position.set(0, 1.23, .2); C.cape.frustumCulled = false; body.add(C.cape); C.cape0 = cg.attributes.position.array.slice();
  body.add(mk(b => { b.tor('#fffaf0', 0, 1.2, 0, .17, .05, { rx: Math.PI / 2 }); b.ball('#fffaf0', 0, 1.2, .2, .07); }));
  C.shield = new T3.Mesh(mg(b => horn(b)), MAT.actor); C.shield.scale.setScalar(.6); C.shield.visible = false; R.add(C.shield);
  return C;
}
function horn(b, d = 10) { for (let i = 0; i < 9; i++) { const t = i / 8; b.ball('#e01e37', Math.sin(t * 2.6) * .13, .32 - t * .75, 0, lerp(.15, .02, t), .1, lerp(.13, .02, t), { d, glow: .25 }); } if (d < 8) return; b.cyl('#ffcf4a', 0, .42, 0, .13, .15, .13, { glow: .3 }); b.tor('#ffcf4a', 0, .53, 0, .06, .022, { glow: .3 }); }

function makeNonna() {
  const R = new T3.Group(), body = pivot(R, 0, 0, 0), N = { root: R, body };
  body.add(mk(b => {
    b.lathe('#3d2a5c', 0, .22, 0, [[.0, 0], [.46, 0], [.47, .06], [.42, .4], [.36, .62]]); b.ball('#3d2a5c', 0, .98, 0, .38, .4, .33, { d: 20 });
    // grembiule a fiori
    for (const [y, r, h] of [[.5, .435, .5], [.95, .375, .42]]) b.add(new T3.CylinderGeometry(r - .04, r + .015, h, 12, 1, true, Math.PI * .68, Math.PI * .64), '#fff3d9', 0, y, 0);
    for (const [x, y, z] of [[-.16, .4, -.43], [.13, .52, -.42], [-.05, .7, -.4], [.18, .3, -.45], [.02, 1.0, -.37], [-.2, .85, -.33]]) { b.ball('#e14b62', x, y, z, .04, .04, .02, { d: 8 }); b.ball('#ffcf4a', x, y, z - .015, .016, .016, .016, { d: 6 }); }
    b.tor('#fff3d9', 0, .78, 0, .37, .03, { rx: Math.PI / 2 }); b.ball('#fff3d9', .09, .78, .38, .1, .06, .04); b.ball('#fff3d9', -.09, .78, .38, .1, .06, .04);
    // scialle
    b.ball('#a8324a', 0, 1.2, .03, .37, .17, .31, { d: 18 }); b.lathe('#a8324a', 0, .95, .03, [[.42, 0], [.38, .16], [.24, .32]]); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; b.cap('#d8627a', Math.cos(a) * .41, .92, .03 + Math.sin(a) * .41, .015, .06); }
  }));
  N.head = pivot(body, 0, 1.5, 0); N.head.add(mk(b => {
    b.ball('#efb48c', 0, 0, 0, .25, .24, .235, { d: 20 }); b.ball('#dfe0ea', 0, .05, .05, .265, .235, .22, { d: 18 }); b.ball('#dfe0ea', 0, .16, -.1, .19, .09, .12); b.ball('#eef0f7', 0, .23, .14, .14, .12, .14); b.tor('#c9cbda', 0, .23, .14, .1, .03, { rx: 1.1 });
    b.cap('#ffcf4a', 0, .25, .14, .012, .4, { rz: 1.2 });
    for (const s of [-1, 1]) { b.tor('#3a2430', s * .1, .015, -.235, .078, .014); b.ball('#fffdf6', s * .1, .01, -.215, .065, .065, .03); b.ball('#2a1420', s * .1, 0, -.243, .028, .032, .015, { d: 8 }); b.box('#b9bccb', s * .1, .115, -.235, .13, .03, .03, { rz: s * .38 }); b.ball('#ee8f78', s * .16, -.075, -.18, .05, .04, .03); b.ball('#ffcf4a', s * .255, -.07, 0, .025); }
    b.ball('#e09a74', 0, -.04, -.255, .05, .045, .05); b.ball('#6e1c2c', 0, -.135, -.2, .085, .05, .04); b.box('#fff', 0, -.112, -.232, .1, .022, .015);
  }));
  N.arms = [-1, 1].map(s => { const a = pivot(body, s * .34, 1.2, 0); a.add(mk(b => { b.cap('#3d2a5c', 0, -.14, 0, .1, .2); b.cap('#efb48c', 0, -.38, 0, .07, .2); b.ball('#efb48c', 0, -.55, 0, .085); if (s > 0) { b.cap('#b9793f', 0, -.6, -.35, .032, .8, { rx: Math.PI / 2 }); b.ball('#b9793f', 0, -.6, -.86, .13, .05, .18); b.ball('#8d5527', 0, -.57, -.86, .1, .03, .14); } })); return { a, s }; });
  N.legs = [-1, 1].map(s => { const a = pivot(body, s * .15, .34, 0); a.add(mk(b => { b.cap('#cfa58c', 0, -.13, 0, .075, .14); b.rbox('#e14b62', 0, -.28, -.05, .19, .11, .32, .05); b.ball('#fff3d9', 0, -.22, -.15, .05); })); return { a, s }; });
  return N;
}

const ZIE = [['#c23b8f', '#ffd27a', '#5a2c1a'], ['#1f8a7a', '#f2f2f2', '#b5442a'], ['#e2742c', '#3a2430', '#e8d9b0'], ['#6b45b8', '#f6b6c9', '#2b1a22']];
const ziaGeo = ZIE.map(([coat, fur, hair]) => mg(b => { // guarda verso il giocatore (+z)
  b.cap('#caa08a', -.15, .2, 0, .07, .2); b.cap('#caa08a', .15, .2, 0, .07, .2); for (const s of [-1, 1]) { b.rbox('#2a1420', s * .15, .06, .05, .16, .1, .3, .045); }
  b.lathe(coat, 0, .28, 0, [[0, 0], [.5, 0], [.5, .05], [.42, .45], [.36, .75]]); b.ball(coat, 0, 1.08, 0, .4, .38, .35, { d: 18 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.ball(fur, Math.cos(a) * .24, 1.4, Math.sin(a) * .22, .11, .1, .11, { d: 8 }); b.ball(fur, Math.cos(a) * .47, .32, Math.sin(a) * .47, .09, .07, .09, { d: 7 }); }
  for (let i = 0; i < 3; i++) b.ball('#ffcf4a', 0, .6 + i * .22, .42 - i * .02, .04, .04, .025, { d: 8 });
  b.ball(SKIN, 0, 1.68, 0, .26, .25, .24, { d: 20 });
  const R = seeded(coat.length * 91 + 3); for (let i = 0; i < 26; i++) { const a = R() * TAU, e = R() * 1.1 + .15; const z = Math.sin(a) * Math.cos(e) * .25 - .05; b.ball(hair, Math.cos(a) * Math.cos(e) * .28, 1.72 + Math.sin(e) * .25, z, .1, .1, .1, { d: 8 }); } b.ball(hair, 0, 1.76, -.07, .28, .24, .22);
  for (const s of [-1, 1]) { b.ball('#fffdf6', s * .1, 1.7, .215, .06, .07, .03); b.ball('#2a1420', s * .1, 1.69, .243, .03, .038, .015, { d: 8 }); b.ball('#4aa0d8', s * .1, 1.765, .215, .07, .025, .03); b.ball('#f27a86', s * .17, 1.6, .18, .055, .045, .03); b.ball('#ffcf4a', s * .27, 1.58, 0, .04); }
  b.ball('#e8a078', 0, 1.65, .25, .04, .04, .04); b.ball('#e01e37', 0, 1.555, .225, .085, .055, .06); b.ball('#7a1020', 0, 1.555, .275, .04, .022, .02);
}));
const ziaArm = ZIE.map(([coat, fur]) => mg(b => { b.cap(coat, 0, -.2, 0, .1, .3); b.ball(fur, 0, -.42, 0, .12, .08, .12, { d: 8 }); b.ball(SKIN, 0, -.53, 0, .085); }));
const bagGeo = mg(b => { b.rbox('#7a2030', 0, -.78, 0, .34, .26, .16, .05); b.tor('#ffcf4a', 0, -.62, 0, .11, .018); b.box('#ffcf4a', 0, -.75, .085, .08, .06, .02); });
function makeZia(i) { const g = new T3.Group(); g.add(new T3.Mesh(ziaGeo[i], MAT.actor)); g.arms = [-1, 1].map(s => { const a = pivot(g, s * .34, 1.3, 0); a.add(new T3.Mesh(ziaArm[i], MAT.actor)); if (s < 0) a.add(new T3.Mesh(bagGeo, MAT.actor)); a.s = s; return a; }); return g; }

/* ── piatti ── */
let plateOff = false; // per avere il cibo senza il piatto
function plate(b, r = .5) { if (plateOff) return; b.lathe('#fffaf0', 0, -.16, 0, [[0, .02], [r * .55, 0], [r * .7, .03], [r, .12], [r * .98, .14], [r * .66, .06], [0, .05]], { d: 24 }); b.tor('#3f7fc4', 0, -.03, 0, r * .9, .016, { rx: Math.PI / 2, d: 24 }); }
const FOODS = [
  ['vongole', '’E vermicielle cu ’e vongole', b => { plate(b); for (let i = 0; i < 7; i++) b.tor('#ffd65c', Math.cos(i) * .1, .0 + i * .03, Math.sin(i * 2) * .08, .26 - i * .025, .035, { rx: Math.PI / 2 + Math.sin(i * 3) * .25, ry: Math.cos(i * 2) * .2 }); for (let i = 0; i < 6; i++) { const a = i * 1.05; b.ball('#d9c6b4', Math.cos(a) * .27, .12, Math.sin(a) * .25, .11, .05, .09, { rx: .6, ry: a }); b.ball('#f08a4b', Math.cos(a) * .27, .16, Math.sin(a) * .25, .05, .035, .05, { d: 8 }); } for (let i = 0; i < 9; i++) b.box('#2f9e4f', Math.cos(i * 2.4) * .2, .2, Math.sin(i * 2.4) * .2, .045, .02, .03, { ry: i }); }],
  ['scarole', '’A pizza ’e scarole', b => { plate(b); b.cyl('#d98a35', 0, .05, 0, .4, .37, .2, { d: 24 }); b.tor('#eda94c', 0, .15, 0, .36, .06, { rx: Math.PI / 2, d: 22 }); b.cyl('#eebb62', 0, .16, 0, .34, .34, .04, { d: 24 }); for (let i = 0; i < 9; i++) b.ball(i % 3 ? '#2f7d3b' : '#2a1420', Math.cos(i * 2.4) * .21, .19, Math.sin(i * 2.4) * .21, .06, .025, .05, { d: 8 }); }],
  ['struffoli', '’E struffole', b => { plate(b); let n = 0; for (let l = 0; l < 5; l++) { const c = [12, 9, 6, 4, 1][l], r = [.31, .23, .15, .08, 0][l]; for (let i = 0; i < c; i++) { const a = i / c * TAU + l; b.ball(['#f2a92c', '#ffc146', '#e08f1e'][n++ % 3], Math.cos(a) * r, .02 + l * .11, Math.sin(a) * r, .085, .085, .085, { d: 9 }); } } for (let i = 0; i < 26; i++) { const a = i * 2.4, t = i / 26; b.ball(['#e01e37', '#3fa7d6', '#fff', '#2f9e4f'][i % 4], Math.cos(a) * (.4 - t * .34), .09 + t * .47, Math.sin(a) * (.4 - t * .34), .022, .022, .022, { d: 6 }); } }],
  ['roccoco', '’O roccocò', b => { plate(b); b.tor('#b06a2c', 0, .1, 0, .24, .12, { rx: Math.PI / 2, d: 14 }); for (let i = 0; i < 9; i++) { const a = i * .7; b.ball('#f3dcae', Math.cos(a) * .24, .21, Math.sin(a) * .24, .055, .03, .03, { ry: -a, d: 8 }); } }],
  ['baccala', '’O baccalà fritto', b => { plate(b); b.lathe('#6fae3c', 0, -.05, 0, [[.4, 0], [.42, .05], [.2, .06]], { d: 9 }); for (let i = 0; i < 6; i++) b.rbox(i % 2 ? '#e79a2b' : '#f2b346', Math.cos(i * 1.1) * .17, .08 + (i > 3 ? .13 : 0), Math.sin(i * 1.1) * .15, .3, .13, .18, .055, { ry: i * .9, rz: .1 }); b.ball('#ffe14a', .28, .1, .22, .13, .05, .12, { rx: .5 }); }],
  ['rinforzo', '’A ’nzalata ’e rinforzo', b => { plate(b); for (let i = 0; i < 11; i++) b.ball('#fff6df', Math.cos(i * 2.4) * (.06 + i * .022), .22 - i * .012, Math.sin(i * 2.4) * (.06 + i * .022), .1, .09, .1, { d: 7 }); for (let i = 0; i < 5; i++) { b.rbox('#e01e37', Math.cos(i * 1.3) * .24, .17, Math.sin(i * 1.3) * .24, .2, .04, .07, .018, { ry: i, rz: .3 }); b.ball(i % 2 ? '#2a1420' : '#7a9d2c', Math.cos(i * 1.3 + .6) * .28, .13, Math.sin(i * 1.3 + .6) * .28, .055, .05, .05, { d: 8 }); } }],
  ['capitone', '’O capitone fritto', b => { plate(b); for (let i = 0; i < 3; i++) b.ball('#3d7a3f', Math.cos(i * 2.1 + .4) * .33, .05, Math.sin(i * 2.1 + .4) * .31, .13, .015, .055, { ry: -i * 2.1 }); for (let i = 0; i < 7; i++) { const a = i * 1.05, t = i > 4, r = t ? .1 : .21; b.push(Math.cos(a) * r, .1 + (t ? .16 : 0), Math.sin(a) * r, { rx: -.75 + Math.sin(i * 3) * .3, ry: a, rz: Math.cos(i * 2) * .3 }); b.cyl('#d98a35', 0, 0, 0, .125, .125, .17, { d: 12 }); b.tor('#b9691f', 0, .08, 0, .115, .022, { rx: Math.PI / 2, d: 12 }); b.cyl('#fff0cf', 0, .087, 0, .1, .1, .012, { d: 12 }); b.ball('#e3c08a', 0, .095, 0, .026, .012, .026, { d: 6 }); b.pop(); } b.ball('#ffe14a', -.3, .1, -.2, .13, .05, .12, { rx: -.5 }); }],
  ['mustacciuoli', '’E mustacciuole', b => { plate(b); for (let i = 0; i < 5; i++) b.rbox(i % 2 ? '#5b2c17' : '#6e371d', Math.cos(i * 1.6) * .15, .03 + i * .055, Math.sin(i * 1.6) * .13, .32, .08, .32, .035, { ry: Math.PI / 4 + i * .3 }); b.ball('#fff6df', 0, .33, 0, .06, .02, .06); }],
];
const foodGeo = FOODS.map(f => mg(f[2]));

/* ── ostacoli ── */
const OG = {
  T: mg(b => { // tavolata
    b.rbox('#fff3e2', 0, .74, 0, LANE + .02, .1, 1.15, .03); for (const s of [-1, 1]) { b.box('#fff3e2', 0, .5, s * .57, LANE + .02, .42, .03); for (let i = 0; i < 7; i++) b.box('#d7263d', -LANE / 2 + .15 + i * .3, .5, s * .575, .13, .42, .032); b.box('#d7263d', 0, .33, s * .577, LANE + .02, .07, .034); }
    for (let i = 0; i < 7; i++) b.box('#d7263d', -LANE / 2 + .15 + i * .3, .775, 0, .13, .035, 1.16);
    for (const x of [-.8, .8]) for (const z of [-.45, .45]) b.cyl('#6b3e22', x, .2, z, .05, .05, .42);
    b.push(-.55, .97, .05, { s: .62 }); FOODS[2][2](b); b.pop(); b.push(.5, .97, .1, { s: .62 }); FOODS[6][2](b); b.pop();
    b.cyl('#2c6b3f', -.02, .98, -.2, .07, .08, .36); b.cyl('#2c6b3f', -.02, 1.22, -.2, .028, .04, .16); b.box('#fff3d9', -.02, .97, -.12, .1, .13, .02);
    for (const x of [-.95, .95]) { b.cyl('#fff', x, .9, -.3, .03, .03, .24); b.ball('#ffc04a', x, 1.07, -.3, .03, .06, .03, { glow: 2, d: 8 }); }
  }),
  C: mg(b => { // vasca dei capitoni
    b.cyl('#2f8fd0', 0, .32, 0, .92, .74, .6, { d: 22 }); b.tor('#7cc7f2', 0, .62, 0, .92, .055, { rx: Math.PI / 2, d: 24 }); b.cyl('#1b4f7d', 0, .6, 0, .88, .88, .04, { d: 22, glow: .15 });
    for (let i = 0; i < 4; i++) b.tor('#51633a', Math.cos(i * 1.7) * .4, .62, Math.sin(i * 1.7) * .4, .2, .055, { rx: Math.PI / 2 + .25, d: 12 });
    b.box('#fff3d9', 0, .3, .87, .8, .26, .04, { rx: -.28 });
  }),
  K: mg(b => { // bancarella
    for (let i = 0; i < 3; i++) { b.box('#8a5a30', 0, .25 + i * .3, .4 - i * .25, 1.75, .26, .5); b.box('#c98b4e', 0, .36 + i * .3, .66 - i * .25, 1.78, .06, .04); b.box('#c98b4e', 0, .2 + i * .3, .66 - i * .25, 1.78, .06, .04);
      for (let k = 0; k < 7; k++) b.ball([['#ff8c1a', '#ffa032'], ['#e01e37', '#c01530'], ['#ffd23c', '#f2b81e']][i][k % 2], -.72 + k * .24, .44 + i * .3, .42 - i * .25, .13, .12, .13, { d: 9 }); }
    for (const x of [-.88, .88]) b.cyl('#6b3e22', x, 1.2, -.2, .035, .035, 2.4);
    for (let i = 0; i < 7; i++) b.box(i % 2 ? '#fff3e2' : '#d7263d', -.84 + i * .28, 2.35, .15, .28, .05, 1.3, { rx: .32 }); for (let i = 0; i < 7; i++) b.ball(i % 2 ? '#fff3e2' : '#d7263d', -.84 + i * .28, 2.13, .76, .14, .1, .03, { d: 10 });
    b.ball('#ffe2a0', 0, 1.95, .1, .09, .11, .09, { glow: 2.4 }); b.lamp('#ffb45a', 0, 1.9, .5, 3, 1.5, 0);
  }),
  B: mg(b => { // batteria di botti
    b.rbox('#d7263d', 0, .24, 0, 1.3, .46, .8, .04); b.box('#ffcf4a', 0, .24, .405, 1.1, .2, .02, { glow: .2 }); for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) b.cyl(['#3fa7d6', '#ffcf4a', '#2f9e4f'][(i + k) % 3], -.46 + i * .23, .52, -.23 + k * .23, .08, .08, .16);
  }),
  M: mg(b => { // motorino in contromano (guarda verso +z)
    for (const z of [-.62, .62]) { b.tor('#1d1826', 0, .28, z, .2, .09, { ry: Math.PI / 2 }); b.cyl('#c9cbda', 0, .28, z, .13, .13, .1, { rz: Math.PI / 2 }); }
    b.rbox('#3fb6a8', 0, .55, -.45, .5, .5, .85, .2); b.rbox('#3fb6a8', 0, .32, .1, .42, .1, .7, .04); b.rbox('#3fb6a8', 0, .75, .52, .5, .85, .14, .06, { rx: -.2 }); b.rbox('#3fb6a8', 0, .47, .64, .24, .14, .4, .06); b.rbox('#5a2c1a', 0, .84, -.4, .36, .12, .75, .06);
    b.rbox('#3fb6a8', 0, 1.2, .42, .32, .22, .24, .09); b.ball('#fff6cf', 0, 1.21, .54, .1, .1, .05, { glow: 3 }); b.cap('#2a1420', 0, 1.24, .4, .03, .7, { rz: Math.PI / 2 });
    // guidatore con casco (miracolo)
    b.ball('#2b4d8f', 0, 1.25, -.25, .3, .38, .25); for (const s of [-1, 1]) { b.cap('#2b4d8f', s * .3, 1.35, .05, .08, .45, { rx: 1.35 }); b.ball(SKIN, s * .33, 1.25, .36, .08); b.cap('#3a3044', s * .2, .82, -.02, .1, .4, { rx: 1.3 }); b.cap('#3a3044', s * .2, .55, .22, .08, .3); b.ball('#fffdf6', s * .09, 1.78, -.01, .055, .07, .03); b.ball('#2a1420', s * .09, 1.78, .02, .028, .035, .015, { d: 8 }); }
    b.ball(SKIN, 0, 1.75, -.22, .23, .23, .22); b.ball('#ffcf4a', 0, 1.84, -.25, .27, .22, .27); b.ball('#7a2230', 0, 1.63, -.02, .07, .05, .03);
    b.rbox('#e8e0d0', 0, 1.15, -.85, .62, .55, .5, .04); b.box('#d7263d', 0, 1.15, -.59, .4, .2, .02);
  }),
  E: null, L: null,
};
OG.L = mg(b => { // panni stesi
  b.cap('#e8e0d0', 0, 1.98, 0, .02, LANE * 3 + 4.2, { rz: Math.PI / 2 });
  const cloth = (c, x, w, h) => { b.rbox(c, x, 1.95 - h / 2, 0, w, h, .05, .02); for (const s of [-1, 1]) b.box('#e7b25a', x + s * w * .36, 2, 0, .04, .13, .07); };
  const under = (x, c) => { b.rbox(c, x, 1.78, 0, .8, .3, .06, .03); b.rbox(c, x - .24, 1.52, 0, .3, .32, .06, .03, { rz: -.25 }); b.rbox(c, x + .24, 1.52, 0, .3, .32, .06, .03, { rz: .25 }); b.box('#fff', x, 1.92, 0, .8, .05, .07); for (const s of [-1, 1]) b.box('#e7b25a', x + s * .3, 2, 0, .04, .13, .07); };
  const sock = (x, c) => { b.rbox(c, x, 1.68, 0, .16, .5, .06, .03); b.rbox(c, x + .08, 1.42, 0, .32, .15, .06, .03); };
  const shirt = (x, c) => { b.rbox(c, x, 1.6, 0, .62, .72, .06, .03); for (const s of [-1, 1]) b.rbox(c, x + s * .4, 1.78, 0, .3, .24, .06, .03, { rz: s * -.35 }); };
  cloth('#fff3e2', -3.2, .9, .95); under(-2.1, '#e01e37'); sock(-1.45, '#2f9e4f'); sock(-1.08, '#2f9e4f'); cloth('#8fc7ea', -.35, .85, .92); under(.65, '#fff6e8'); shirt(1.65, '#ffcf4a'); sock(2.35, '#e14b62'); sock(2.7, '#e14b62'); cloth('#f6c1cf', 3.4, .8, .9);
});
const eelSeg = mg(b => b.ball('#5f7a35', 0, 0, 0, .13, .12, .15, { d: 10 })), eelHead = mg(b => { b.ball('#6f8d3e', 0, 0, 0, .16, .13, .22); for (const s of [-1, 1]) { b.ball('#fffdf6', s * .1, .09, .08, .05, .05, .05, { d: 8 }); b.ball('#1a1020', s * .11, .1, .115, .025, .03, .02, { d: 6 }); } b.ball('#e9ddb0', 0, -.05, .05, .12, .07, .17); });
function makeEel() { const g = new T3.Group(); g.seg = []; for (let i = 0; i < 9; i++) { const m = new T3.Mesh(i ? eelSeg : eelHead, MAT.actor); if (i) m.scale.setScalar(lerp(1, .35, i / 8)); g.add(m); g.seg.push(m); } return g; }

const PWR = { eff: ['Effervescente', '#6fe3ff'], amaro: ['Amaro', '#ffae4a'], caffe: ['Caffè', '#ffd9a0'], corno: ['Curniciello', '#ff5a6e'] };
const panaroGeo = mg(b => { b.lathe('#c98b3d', 0, -.28, 0, [[0, 0], [.34, 0], [.38, .08], [.46, .4], [.43, .42], [.35, .1], [0, .06]], { d: 16 }); for (let i = 0; i < 4; i++) b.tor(i % 2 ? '#a86a28' : '#e2a957', 0, -.22 + i * .1, 0, .37 + i * .027, .035, { rx: Math.PI / 2 }); b.tor('#f0c274', 0, .13, 0, .455, .045, { rx: Math.PI / 2 }); b.tor('#a86a28', 0, .13, 0, .44, .03, { arc: Math.PI }); b.cap('#e8d9b0', 0, 4.6, 0, .018, 8); b.ball('#d7263d', 0, .6, 0, .1, .07, .05); });
const itemGeo = {
  eff: mg(b => { b.cyl('#dff6ff', 0, .1, 0, .16, .13, .42, { glow: .35 }); b.cyl('#8fe6ff', 0, .06, 0, .15, .125, .3, { glow: .7 }); b.cyl('#fff', 0, .24, 0, .1, .1, .06, { rx: .5 }); for (let i = 0; i < 6; i++) b.ball('#fff', Math.sin(i * 2) * .1, .3 + i * .05, Math.cos(i * 2) * .08, .03, .03, .03, { d: 6, glow: .8 }); }),
  amaro: mg(b => { b.cyl('#3d1c12', 0, .1, 0, .13, .13, .4, { glow: .2 }); b.cyl('#3d1c12', 0, .38, 0, .045, .11, .16); b.cyl('#ffcf4a', 0, .49, 0, .055, .055, .08, { glow: .4 }); b.cyl('#ffcf4a', 0, .1, 0, .134, .134, .2, { glow: .35 }); }),
  caffe: mg(b => { b.lathe('#fffaf0', 0, 0, 0, [[0, 0], [.13, 0], [.2, .24], [.17, .24], [0, .2]]); b.cyl('#3d1c12', 0, .21, 0, .17, .17, .02); b.tor('#fffaf0', .21, .13, 0, .075, .025); b.lathe('#fffaf0', 0, -.04, 0, [[0, 0], [.28, .05], [.27, .07], [0, .03]]); b.ball('#fff', 0, .4, 0, .04, .09, .03, { glow: .6 }); b.ball('#fff', .06, .52, 0, .035, .08, .03, { glow: .6 }); }),
  corno: mg(b => { b.push(0, .2, 0, { s: .8 }); horn(b); b.pop(); }),
};
const pedestalGeo = null;

/* ── l'Ape di Nonna ── */
function makeApe() {
  const g = new T3.Group(); g.add(mk(b => {
    b.rbox('#4f9d5b', 0, 1.25, -1.35, 1.5, 1.5, 1.15, .2); b.box('#bfe4f5', 0, 1.62, -.765, 1.0, .45, .03, { glow: .15 }); b.rbox('#3f8a4c', 0, .72, .6, 1.8, .14, 2.7, .04);
    for (const s of [-1, 1]) { b.rbox('#4f9d5b', s * .87, 1.0, .6, .08, .5, 2.7, .03); b.box('#fff3d9', s * .915, 1.0, .6, .01, .12, 2.6); b.tor('#1d1826', s * .8, .33, 1.1, .22, .12, { ry: Math.PI / 2 }); b.cyl('#c9cbda', s * .8, .33, 1.1, .14, .14, .16, { rz: Math.PI / 2 }); b.ball('#ff3b3b', s * .7, .82, 1.97, .08, .08, .03, { glow: 2.5 }); }
    b.rbox('#4f9d5b', 0, .95, 1.93, 1.8, .4, .07, .03); b.rbox('#fff3d9', 0, .5, 1.95, .62, .2, .04, .02); b.tor('#1d1826', 0, .33, -1.7, .2, .1, { ry: Math.PI / 2 });
    // pentolone
    b.cyl('#c9cbda', -.45, 1.2, .9, .4, .38, .75, { d: 22 }); b.tor('#eef0f7', -.45, 1.57, .9, .4, .035, { rx: Math.PI / 2 }); b.cyl('#c4261d', -.45, 1.55, .9, .37, .37, .03, { glow: .25 }); for (const s of [-1, 1]) b.tor('#8c8fa3', -.45 + s * .43, 1.35, .9, .07, .02);
    for (let i = 0; i < 12; i++) b.ball(['#ffcf4a', '#ff5a6e', '#6fe3ff', '#7be08a'][i % 4], -.85 + i * .155, 1.24 + Math.abs(Math.sin(i * .8)) * .02, 1.97, .035, .045, .035, { glow: 2, d: 7 });
  })); return g;
}
const endTable = () => mk(b => { b.push(0, 0, 0, { sx: 1.35 }); b.rbox('#fff3e2', 0, .74, 0, 2.2, .1, 1.15, .03); for (let i = 0; i < 8; i++) b.box(i % 2 ? '#d7263d' : '#fff3e2', -.98 + i * .28, .45, -.57, .28, .56, .03); b.pop(); let k = 0; for (const [x, z, s] of [[0, 0, 1.25], [-.85, .1, .85], [.85, .05, .85], [-1.25, -.3, .6], [1.25, -.3, .6], [-.45, -.38, .6], [.45, -.38, .6]]) { b.push(x, .79 + .16 * s, z, { s }); FOODS[[0, 6, 2, 3, 4, 7, 5][k++]][2](b); b.pop(); } });

/* ── gettoni della tombola ── */
const NUMS = { 1: 'l’Italia', 3: '’a gatta', 4: '’o puorco', 5: '’a mano', 7: '’o vasillo', 10: '’e fasule', 11: '’e suricille', 13: 'Sant’Antonio', 14: '’o mbriaco', 19: '’a resata', 20: '’a festa', 22: '’o pazzo', 24: '’e gguardie', 25: 'Natale', 32: '’o capitone', 34: '’a capa', 42: '’o ccafè', 45: '’o vino buono', 46: '’e denare', 50: '’o ppane', 52: '’a mamma', 55: '’a museca', 57: '’o scartellato', 60: '’o lamento', 72: '’a maraviglia', 75: 'Pulecenella', 80: '’a vocca', 82: '’a tavula ’mbandita', 85: 'll’aneme ’o priatorio', 88: '’e casecavalle', 89: '’a vecchia', 90: '’a paura' };
const NK = Object.keys(NUMS); // 32 numeri → atlante 8×4
TEX.nums = canvasTex(1024, 512, g => { NK.forEach((n, i) => { const x = i % 8 * 128, y = (i >> 3) * 128; g.fillStyle = '#ffe9b8'; g.fillRect(x, y, 128, 128); g.strokeStyle = '#d7263d'; g.lineWidth = 8; g.beginPath(); g.arc(x + 64, y + 64, 50, 0, TAU); g.stroke(); g.fillStyle = '#8f1226'; g.font = '900 62px Chango, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x + 64, y + 68, 80); }); });
MAT.nums = patch(new T3.MeshBasicMaterial({ map: TEX.nums }), 'plain');
const tokGeo = mg(b => { b.cyl('#f0b64a', 0, 0, 0, .33, .33, .13, { rx: Math.PI / 2, d: 22, glow: .45 }); b.tor('#ffcf4a', 0, 0, .055, .32, .035, { d: 22, glow: .5 }); b.tor('#ffcf4a', 0, 0, -.055, .32, .035, { d: 22, glow: .5 }); });
const numGeo = NK.map((n, i) => { const a = new T3.CircleGeometry(.3, 20); a.translate(0, 0, .08); const u = a.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, (i % 8 + u.getX(k)) / 8, 1 - ((i >> 3) + 1 - u.getY(k)) / 4); return a; });
function makeToken(i) { const g = new T3.Group(); g.add(new T3.Mesh(tokGeo, MAT.actor)); g.add(new T3.Mesh(numGeo[i], MAT.nums)); return g; }

/* ── fumetti ── */
const bubbles = {};
function bubble(text) {
  if (bubbles[text]) return bubbles[text];
  const fs = 54, c = document.createElement('canvas'), g = c.getContext('2d'); g.font = `700 ${fs}px "Barlow Condensed"`; const words = text.split(' '), lines = ['']; for (const w of words) { const t = (lines.at(-1) + ' ' + w).trim(); if (g.measureText(t).width > 380 && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = t; }
  const w = Math.max(...lines.map(l => g.measureText(l).width)) + 64, h = lines.length * 56 + 40; c.width = w; c.height = h + 34;
  g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill(); g.beginPath(); g.moveTo(w / 2 - 24, h - 2); g.lineTo(w / 2 + 24, h - 2); g.lineTo(w / 2, h + 32); g.fill();
  g.fillStyle = '#2a1420'; g.font = `700 ${fs}px "Barlow Condensed"`; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, w / 2, 50 + i * 56));
  const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; const m = patch(new T3.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthTest: false }), 'plain');
  const ge = new T3.PlaneGeometry(w / 170, c.height / 170); ge.translate(0, c.height / 340, 0); return bubbles[text] = { ge, m };
}
