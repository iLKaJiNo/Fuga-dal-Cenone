/* ───────────────────────── GIOCO ───────────────────────── */
const $ = id => document.getElementById(id);
const store = { get(k, d) { try { const v = localStorage.getItem('fugacenone.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('fugacenone.' + k, JSON.stringify(v)); } catch (e) { } } };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };

// battute con due forme: maschile|femminile
const g = s => { const [m, f] = s.split('|'); return f && C0.fem ? f : m; };
const ZQ = ['Ma quando ti sposi?', 'E ’o posto fisso?', 'Quanto guadagni?', 'E ’nu figlio, quanno?', 'Te veco sciupato!|Te veco sciupata!', 'Vien’ ccà, fatte vasà!', 'T’aggio visto nascere!', 'E ’a fidanzata?|E ’o fidanzato?', 'Comme si’ fatto gruosso!|Comme si’ fatta grossa!', 'Tuo cugino s’è laureato!', 'Nun me chiamme maje!', 'Ancora in affitto staje?', 'Te ricuorde ’e me?', 'Ma che lavoro è, ’o digitale?'];
const NQ = { start: ['Addò vaje?! Nun he mangiato niente!', 'Assettate! Avimmo appena accumminciato!'], chase: ['’O sicondo se fa friddo!', 'Nu poco sulo! Assaggia!', 'T’aggio fatto ’o capitone!', 'Chi nun magna fa peccato!', 'Statte ccà ca t’acchiappo!'], boss: ['Nun he mangiato niente!', 'E ’o bis? ’O bis nun ’o vuò?', 'MAGNA, GUAGLIÒ!|MAGNA, PICCERÈ!'] };
const HITQ = { Z: 'M’ha fatt’ na capa tanta!', C: 'Maronna, ’o capitone!', E: 'Maronna, ’o capitone!', T: '’O servizio buono!', K: '’E mandarine!', B: 'Chi l’ha miso ccà?!', M: 'Vaje contromano!', L: '’E mutande d’ ’a nonna!' };
const EATQ = ['Gnam. Tradito dalla forchetta.|Gnam. Tradita dalla forchetta.', 'E chi ’o digerisce, mo’?', 'Uno ne tira n’ato.', '’A cinta ha chiesto pietà.', 'Era pure buono, mannaggia.'];

// Schemi: 3 corsie | gettoni (o = a terra, a = ad arco sopra il salto). Ogni riga ha sempre almeno una via d'uscita.
const ROWS = [
  [0, '.F.|o..'], [0, 'F.F|.o.'], [0, 'F..|..o'], [0, '..F|.o.'], [0, 'TT.|..o'], [0, '.TT|o..'], [0, 'TTT|.a.'], [0, 'LLL|.o.'], [0, 'K.F|.o.'], [0, '.K.|o..'], [0, 'Z..|..o'], [0, '..Z|o..'], [0, 'FFF|a..'],
  [1, 'K.K|.o.'], [1, 'ZF.|..o'], [1, '.CF|o..'], [1, 'C.K|.o.'], [1, 'E..|.a.'], [1, '..E|a..'], [1, 'KTK|.a.'], [1, 'M..|..o'], [1, '.M.|o..'], [1, '..M|.o.'], [1, 'FTF|.a.'], [1, 'Z.K|.o.'], [1, 'HHH|.o.'], [1, 'CCF|a..'],
  [2, 'Z.Z|.o.'], [2, 'KFT|..a'], [2, 'M.K|.o.'], [2, 'ZLL|..o'], [2, 'KLL|.o.'], [2, 'TKT|a..'], [2, 'MF.|..o'], [2, 'HTZ|.a.'], [2, 'F.M|.o.'], [2, 'KZC|..a'], [2, 'FHF|.o.'],
  [3, 'BBB|.a.'], [3, 'KBZ|.a.'], [3, 'B.M|.o.'], [3, 'ZKT|..a'], [3, 'M.M|.o.'], [3, 'LLK|o..'], [3, 'FBH|.a.'], [3, 'KHK|.o.'], [3, 'MBK|.a.'], [3, 'TFH|a..'],
];
const TOP = { F: 1.1, H: 2.2, T: .82, C: .72, B: .6, E: .45, K: 9, Z: 9, M: 9, L: 2.6 }, BOT = { H: 1.05, L: 1.0 }, HZ = { T: .55, C: .75, B: .4, E: .35, K: .7, Z: .45, M: .85, L: .1, F: .4, H: .4 }, HX = { T: 1.05, C: .85, B: .7, E: .4, K: .88, Z: .6, M: .45, L: 9, F: .5, H: .5 };

/* scena */
const canvas = $('c'), ren = new T3.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
ren.toneMapping = T3.NoToneMapping; ren.info.autoReset = true;
const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(60, 1, .1, 400); scene.fog = new T3.Fog('#5c3f82', 26, 105);
const hemi = new T3.HemisphereLight('#8f97ff', '#5a3450', 2.0), moon = new T3.DirectionalLight('#dfe4ff', 1.5), warm = new T3.DirectionalLight('#ffb26a', .95); moon.position.set(-4, 8, 5); warm.position.set(5, 3, -2); scene.add(hemi, moon, warm);
const sky = makeSky(); scene.add(sky);
const street = new T3.Mesh(new T3.PlaneGeometry(14, 190, 2, 95), MAT.street); street.rotation.x = -Math.PI / 2; street.position.set(1.8, 0, -45); street.frustumCulled = false; scene.add(street); TEX.street.repeat.set(3, 190 / 14 * 3);
const lanesG = new T3.Group(); scene.add(lanesG);

const chunks = STAGES.map((_, s) => [0, 1, 2].map(v => chunk(s, v)));
const live = new Map();
function placeChunks() { const a = Math.floor((G.dist - 62) / CL), z = Math.floor((G.dist + 118) / CL); for (const [k, m] of live) if (k < a || k > z) { scene.remove(m); live.delete(k); }
  for (let k = a; k <= z; k++) { let m = live.get(k); if (!m) { const c = chunks[stageAt(k * CL + CL / 2)][((k * 7) % 3 + 3) % 3]; m = new T3.Group(); m.add(new T3.Mesh(c.g, MAT.world)); const h = new T3.Mesh(c.h, MAT.halo); h.renderOrder = 3; m.add(h); scene.add(m); live.set(k, m); } m.position.z = -(k * CL + CL / 2 - G.dist); } }
const ENDS = []; { let a = 0; for (const s of STAGES) ENDS.push(a += s.len); } const STORY = ENDS[3];
function stageAt(d) { if (d < 0) return 0; if (G.mode === 'endless') return Math.floor(d / 500) % 4; if (d >= STORY) return 3; return ENDS.findIndex(e => d < e); }

// ombre a macchia e anelli colorati
const flat = new T3.PlaneGeometry(1, 1); flat.rotateX(-Math.PI / 2);
const blobs = new T3.InstancedMesh(flat, MAT.blob, 90), rings = new T3.InstancedMesh(flat, MAT.ring, 60); for (const m of [blobs, rings]) { m.frustumCulled = false; scene.add(m); } rings.setColorAt(0, new T3.Color()); blobs.renderOrder = 1; rings.renderOrder = 2;
let nb = 0, nr = 0; const tm = new M4(), tq = new T3.Quaternion(), tv = new V3(), ts = new V3(), tc = new T3.Color();
const blob = (x, z, w, d = w) => { if (nb < 90) blobs.setMatrixAt(nb++, tm.compose(tv.set(x, .02, z), tq.identity(), ts.set(w, 1, d))); };
const ring = (x, z, w, c) => { if (nr < 60) { rings.setMatrixAt(nr, tm.compose(tv.set(x, .035, z), tq.identity(), ts.set(w, 1, w))); rings.setColorAt(nr++, tc.set(c)); } };

// briciole e scintille
const NB = 200, bits = new T3.InstancedMesh(new T3.BoxGeometry(1, 1, 1), MAT.bits, NB), BP = Array.from({ length: NB }, () => ({ l: 0 })); bits.frustumCulled = false; for (let i = 0; i < NB; i++) { bits.setColorAt(i, tc.set('#fff')); bits.setMatrixAt(i, tm.makeScale(0, 0, 0)); } scene.add(bits); let bi = 0;
function crumbs(x, y, z, cols, n, pw = 4, s = .1, up = 3) { for (let i = 0; i < n; i++) { const p = BP[bi]; p.x = x; p.y = y; p.z = z; p.vx = rnd(-pw, pw); p.vy = rnd(0, pw) + up; p.vz = rnd(-pw, pw); p.l = p.m = rnd(.5, 1.1); p.s = rnd(.5, 1) * s; p.r = rnd(9); bits.setColorAt(bi, tc.set(pick(cols))); bi = (bi + 1) % NB; } bits.instanceColor.needsUpdate = true; }
const NS = 900, SP = { p: new Float32Array(NS * 3), v: new Float32Array(NS * 3), c: new Float32Array(NS * 3), a: new Float32Array(NS), l: new Float32Array(NS), g: new Float32Array(NS), z: new Float32Array(NS) }, sg = new T3.BufferGeometry(); let si = 0;
sg.setAttribute('position', new T3.BufferAttribute(SP.p, 3)); sg.setAttribute('color', new T3.BufferAttribute(SP.c, 3)); sg.setAttribute('a', new T3.BufferAttribute(SP.a, 1)); sg.setAttribute('sz', new T3.BufferAttribute(SP.z, 1));
const sparksM = new T3.Points(sg, new T3.ShaderMaterial({ transparent: true, depthWrite: false, blending: T3.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: 'attribute vec3 color;attribute float a;attribute float sz;varying vec4 c;uniform float k;void main(){c=vec4(color,a);vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=a>0.?sz*k/max(.5,-m.z):0.;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float f=smoothstep(1.,.0,d);gl_FragColor=vec4(c.rgb*(f*f*1.6+smoothstep(.35,.0,d)),1.)*min(1.,c.a);}' })); sparksM.frustumCulled = false; sparksM.renderOrder = 5; scene.add(sparksM);
function spark(x, y, z, vx, vy, vz, col, life, size, grav = 0) { const i = si; si = (si + 1) % NS; SP.p.set([x, y, z], i * 3); SP.v.set([vx, vy, vz], i * 3); tc.set(col); SP.c.set([tc.r, tc.g, tc.b], i * 3); SP.l[i] = life; SP.a[i] = 1; SP.g[i] = grav; SP.z[i] = size; }
function burst(x, y, z, col, n = 20, pw = 4, size = .35) { for (let i = 0; i < n; i++) spark(x, y, z, rnd(-pw, pw), rnd(-pw * .4, pw), rnd(-pw, pw), col, rnd(.35, .8), size, 5); }
function firework(x, y, z, s = 1) { const c = pick(BULB), c2 = pick(BULB), n = 64; for (let i = 0; i < n; i++) { const a = Math.acos(1 - 2 * (i + .5) / n), b = i * 2.4, v = (i % 3 ? 11 : 6) * s; spark(x, y, z, Math.sin(a) * Math.cos(b) * v, Math.cos(a) * v, Math.sin(a) * Math.sin(b) * v, i % 3 ? c : c2, rnd(1.1, 1.8), 2.6 * s, 3.2); } spark(x, y, z, 0, 0, 0, '#fff', .25, 16 * s); }

/* personaggi in scena */
const heroes = CAST.map(makeActor); let who = Math.max(0, CAST.findIndex(c => c.id === store.get('chi', 'ciro'))), hero = heroes[who], C0 = CAST[who];
const nonna = makeNonna(), ape = makeApe(), nonnaApe = makeNonna(), table = endTable();
scene.add(...heroes.map(h => h.root), nonna.root, ape, table); ape.add(nonnaApe.root); nonnaApe.root.position.set(.4, .8, .75); nonnaApe.root.rotation.y = Math.PI; ape.scale.setScalar(1.2); ape.visible = table.visible = false;
const nonnaSay = new T3.Mesh(new T3.PlaneGeometry(.01, .01), MAT.halo); nonnaSay.visible = false; nonnaSay.renderOrder = 9; scene.add(nonnaSay); let sayT = 0;
function nonnaSays(t, d = 2) { const b = bubble(g(t)); nonnaSay.geometry = b.ge; nonnaSay.material = b.m; nonnaSay.visible = true; sayT = d; }

/* stato */
const G = { state: 'title', mode: 'story', dist: 0, time: 0, speed: 0 };
const save = { best: store.get('best', 0), bestE: store.get('bestE', 0), bestT: store.get('bestT', 0), done: store.get('done', false), seen: store.get('seen', false) }; Snd.music = store.get('music', true); Snd.fx = store.get('fx', true);
let objs = [], P = {}, camPose = { p: new V3(1.5, 1.35, -4.6), l: new V3(-.1, 1.15, 1.5) }, shake = 0, timeScale = 1;

function clearObjs() { for (const o of objs) scene.remove(o.m); objs = []; }
function reset(mode) {
  clearObjs(); $('bossbar').hidden = true; Object.assign(G, { state: 'run', mode, dist: 0, time: 0, speed: 11.5, panza: 0, vis: 0, threat: 1, threatHold: 1.2, score: 0, mult: 1, row: [], cinq: 0, ate: 0, dodged: 0, toks: 0, stage: -1, nextRow: 44, nextPan: 210, tut: 0, last: '', boss: 0, bossT: 0, shot: 0, shots: 0, wave: 0, caffe: 0, corno: false, inv: 0, slow: 0, endT: 0, end: '', lines: 0, lastNum: -1, hintsLeft: true });
  Object.assign(P, { lane: 1, x: 0, fromX: 0, lt: 1, y: 0, vy: 0, air: false, slide: 0, buf: 0, bufS: 0, squash: 0, flash: 0, changed: 9, tilt: 0 });
  ape.visible = table.visible = false; wear(); nonna.root.visible = true; hero.root.rotation.set(0, 0, 0); hero.torso.scale.setScalar(1); for (const [, m] of live) scene.remove(m); live.clear(); timeScale = 1; hudAll(); nonnaSays(pick(NQ.start), 2.2);
}

/* ostacoli */
const laneX = l => (l - 1) * LANE;
function put(t, lane, s, ex = {}) {
  let m; const o = { t, lane, s, x: laneX(lane), y: 0, age: rnd(6), ...ex };
  if (t === 'F' || t === 'H') { o.n = ex.n ?? Math.floor(rnd(8)); m = new T3.Mesh(foodGeo[o.n], MAT.actor); m.scale.setScalar(1.25); o.y = t === 'F' ? .72 : 1.72; }
  else if (t === 'Z') { o.v = Math.floor(rnd(4)); m = makeZia(o.v); o.q = g(pick(ZQ)); const b = bubble(o.q), bm = new T3.Mesh(b.ge, b.m); bm.position.set(0, 2.15, .1); bm.renderOrder = 8; bm.visible = false; m.add(bm); m.bub = bm; }
  else if (t === 'E') { m = makeEel(); o.ph = lane === 0 ? 0 : Math.PI; }
  else if (t === 'P') { m = new T3.Group(); m.add(new T3.Mesh(panaroGeo, MAT.actor)); const it = m.it = new T3.Mesh(itemGeo[o.k], MAT.actor); it.position.y = .12; it.scale.setScalar(1.15); m.add(it); o.y = 2.55; }
  else if (t === 'o') { let i; do i = Math.floor(rnd(NK.length)); while (i === G.lastNum); G.lastNum = i; o.i = i; m = makeToken(i); o.y = ex.y || .85; }
  else m = new T3.Mesh(OG[t], MAT.actor);
  o.m = m; scene.add(m); objs.push(o); return o;
}
const diff = () => G.mode === 'endless' ? clamp(G.dist / 1400, 0, 1) : clamp(G.dist / STORY, 0, 1);
function rowGap() { return Math.max(13, G.speed * lerp(1.22, .86, diff())); }
function putRow(str, s) { const [r, c] = str.split('|'); if (r === 'LLL') put('L', 1, s); else for (let l = 0; l < 3; l++) { const k = r[l]; if (k === '.') continue; if (k === 'L') { if (!objs.some(o => o.t === 'L' && o.s === s)) put('L', 1, s); } else if (k === 'M') put('M', l, s + 15); else put(k, l, s); }
  if (c) for (let l = 0; l < 3; l++) { if (c[l] === 'o') for (let i = 0; i < 5; i++) put('o', l, s - 3 + i * 1.7); if (c[l] === 'a') for (let i = 0; i < 5; i++) put('o', l, s - 3.4 + i * 1.7, { y: .95 + Math.sin((i + .5) / 5 * Math.PI) * 1.35 }); } }
function panType() { const r = Math.random(); return G.panza > 55 ? (r < .65 ? 'eff' : r < .8 ? 'amaro' : 'corno') : r < .3 ? 'eff' : r < .52 ? 'amaro' : r < .8 ? 'caffe' : 'corno'; }
const TUT = [['.F.', 'Scorri di lato: schiva il cibo', '⟷'], ['TTT|.a.', 'Scorri in su: salta la tavolata', '↑'], ['LLL|.o.', 'Scorri in giù: scivola sotto i panni', '↓'], ['.P.', 'Salta contro ’o panaro!', '↑'], ['ZKF|...', '', '']];
function direct() {
  const lim = G.mode === 'story' ? STORY - 30 : 1e9;
  while (G.nextRow < G.dist + 112 && G.nextRow < lim) {
    const s = G.nextRow;
    if (G.tut < 4) { const T = TUT[G.tut++]; if (T[0] === '.P.') { const o = put('P', 1, s, { k: 'corno' }); o.hint = T; } else { const n = objs.length; putRow(T[0], s); objs[n].hint = T; } G.nextRow += 25; continue; }
    const st = stageAt(s); if (G.mode === 'story' && ENDS.some(e => s > e - 14 && s < e + 26)) { G.nextRow += 14; continue; }
    if (s > G.nextPan) { G.nextPan = s + rnd(150, 210); const l = Math.floor(rnd(3)); put('P', l, s, { k: panType() }); const o = (l + 1 + Math.floor(rnd(2))) % 3; put('F', o, s); G.nextRow += rowGap(); continue; }
    const tier = G.mode === 'endless' ? 3 : st, pool = ROWS.filter(r => r[0] <= tier && r[1] !== G.last && (r[0] === tier || Math.random() < .55)); const r = pick(pool)[1]; G.last = r; const moto = r.includes('M'); if (moto) G.nextRow += 7; putRow(r, G.nextRow); G.nextRow += rowGap() + (moto ? 9 : 0);
  }
}

/* comandi */
function act(a) {
  if (G.state === 'title' && $('ios').hidden && $('info').hidden && $('bigl').hidden && (a === 'left' || a === 'right')) return choose(a === 'left' ? 1 : -1);
  if (G.state !== 'run') return;
  if (a === 'left' || a === 'right') { const n = clamp(P.lane + (a === 'left' ? -1 : 1), 0, 2); if (n !== P.lane) { P.fromX = P.x; P.lane = n; P.lt = 0; P.changed = 0; Snd.play('lane'); } else P.tilt = a === 'left' ? .2 : -.2; }
  if (a === 'up') { if (P.air) P.buf = .18; else jump(); }
  if (a === 'down') { if (P.air) { P.vy = Math.min(P.vy, -15); P.bufS = .35; } else slide(); }
}
function jumpSpec() { const f = G.panza / 100, H = lerp(2.0, 1.45, f) * C0.jump, T = lerp(.72, .64, f) * Math.sqrt(C0.jump); return { g: 8 * H / T / T, v: 4 * H / T }; }
function jump() { const j = jumpSpec(); P.vy = j.v; P.g = j.g; P.air = true; P.slide = 0; P.squash = -.18; Snd.play('jump'); }
function slide() { P.slide = .68; Snd.play('slide'); }
{
  let sx, sy, id = null, done; const el = $('stage');
  el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; id = e.pointerId; sx = e.clientX; sy = e.clientY; done = false; });
  el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - sx, dy = e.clientY - sy, m = 24; if (Math.max(Math.abs(dx), Math.abs(dy)) < m) return; if (done && performance.now() - done < 110) return; act(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down')); sx = e.clientX; sy = e.clientY; id = null; });
  for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => id = null);
  for (const t of ['touchmove', 'touchstart']) el.addEventListener(t, e => { if (e.cancelable && !e.target.closest('button,.scroll,#lnk')) e.preventDefault(); }, { passive: false });
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { const k = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ' ': 'up', ArrowDown: 'down', s: 'down' }[e.key]; if (e.key === 'Escape' || e.key === 'p') { G.state === 'pause' ? resume() : pause(); return; } if (G.state === 'title' && $('ios').hidden && $('info').hidden && $('bigl').hidden && (k === 'left' || k === 'right') && !e.target.closest?.('.sheet')) { e.preventDefault(); choose(k === 'left' ? -1 : 1); return; } if (k && G.state === 'run') { e.preventDefault(); if (!e.repeat) act(k); } });
}

/* interfaccia */
let keyb = false; addEventListener('keydown', () => keyb = true, true); addEventListener('pointerdown', () => keyb = false, true);
let toastT = 0, popT = 0, cardT = 0, hintT = 0;
function anim(el, c) { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); }
function toast(a, b = '', c = '') { const e = $('toast'); $('ta').textContent = a; $('tb').textContent = b; e.dataset.c = c; e.hidden = false; anim(e, 'in'); toastT = 1.7; }
function card(k, n, d) { $('ck').textContent = k; $('cn').textContent = n; $('cd').textContent = d; $('card').hidden = false; anim($('card'), 'in'); cardT = 2.9; }
function hint(T) { $('ht').textContent = T[1]; $('hi').textContent = T[2]; $('hint').hidden = false; hintT = 2.1; }
const H = {}; function set(id, k, v) { if (H[id + k] !== v) { H[id + k] = v; k === 'w' ? $(id).style.setProperty('--v', v) : $(id).textContent = v; } }
function clock() { if (G.mode === 'endless') return Math.floor(G.dist) + ' m'; if (G.end === 'win') return '00:00'; if (G.boss) return '23:59'; const m = 20 * 60 + 30 + Math.floor(G.dist / STORY * 209); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }
function hudAll() { H.x = 0; hud(); slots(); power(); }
function hud() { set('clk', 't', clock()); set('sc', 't', Math.floor(G.score).toLocaleString('it-IT')); set('mx', 't', '×' + G.mult); set('belt', 'w', (G.vis / 100).toFixed(3)); set('pz', 't', Math.round(G.panza) + '%'); $('belt').classList.toggle('hot', G.panza >= 70); }
function slots() { $('slots').innerHTML = [0, 1, 2, 3, 4].map(i => `<i class="${G.row[i] ? 'on' : ''}">${G.row[i] || ''}</i>`).join(''); }
function power() { const e = $('pw'); const t = G.caffe > 0 ? '’O ccafè!' : G.corno ? 'Curniciello pronto' : ''; e.hidden = !t; e.textContent = t; e.className = G.caffe > 0 ? 'caffe' : 'corno'; }

/* eventi di gioco */
function eat(o) {
  G.ate++; G.panza = Math.min(100, G.panza + C0.food); G.inv = .45; P.squash = .35; P.gnam = .5; Snd.play('eat'); buzz(30); crumbs(P.x, P.y + 1.3, -.4, ['#ffcf4a', '#fff3d9', '#d7263d', '#2f9e4f'], 14, 2.5, .09, 1.5); toast(FOODS[o.n][1], g(pick(EATQ)), 'bad'); hud();
  if (G.panza >= 100) finish('burst');
}
function stumble(o) {
  if (G.corno) { G.corno = false; power(); G.inv = 1; smash(o); toast('Tiè!', '’O curniciello t’ha salvato', 'good'); Snd.play('five'); burst(P.x, 1.2, 0, '#ff5a6e', 40, 6); return; }
  const t = o.t; if (t === 'Z') { Snd.play('kiss'); anim($('kiss'), 'in'); } else Snd.play('hit'); buzz([60, 40, 60]); shake = calm ? 0 : .5; G.inv = 1.4; G.slow = 1; G.row = []; slots(); G.mult = Math.max(1, G.mult - 1);
  if (t === 'B') { Snd.play('boom'); for (let i = 0; i < 3; i++) firework(o.x + rnd(-2, 2), rnd(3, 7), -6 - i * 3, .5); }
  if (t !== 'Z') smash(o, true); else { o.dead = false; o.hit = true; }
  if (t === 'T') { G.panza = Math.min(99, G.panza + 6); }
  toast(HITQ[t], G.threat > .04 ? '' : 'Nonna se sta avvicinanno…', 'bad');
  if (G.threat > .04) return finish('caught'); G.threat = 1; G.threatHold = 3; setTimeout(() => G.state === 'run' && nonnaSays(pick(NQ.chase), 1.8), 500);
}
function smash(o, soft) { o.dead = true; const c = { T: ['#fff3e2', '#d7263d', '#ffcf4a'], C: ['#7cc7f2', '#cfeeff', '#5f7a35'], K: ['#ff8c1a', '#e01e37', '#ffd23c'], L: ['#fff3e2', '#8fc7ea', '#e01e37'], M: ['#3fb6a8', '#ffcf4a'], Z: ['#ff9ad5', '#fff'], B: ['#ffcf4a', '#ff5a5f'] }[o.t] || ['#ffcf4a', '#fff3d9']; crumbs(o.t === 'L' ? P.x : o.x, 1, o.z - .3, c, 26, 5, .16); if (!soft) Snd.play('smash'); }
function token(o) {
  G.toks++; G.score += 10 * G.mult; const n = NK[o.i]; Snd.play('tok', G.row.length); G.row.push(n); burst(o.x, o.py, o.z, '#ffcf4a', 7, 2.4, .22); const k = G.row.length; $('pn').textContent = n; $('pt').textContent = NUMS[n]; $('pop').hidden = false; anim($('pop'), 'in'); popT = 1.1;
  if (k === 5) { G.cinq++; G.row = []; if (G.cinq % 3 === 0) { G.score += 1000; G.panza = Math.max(0, G.panza - 10); G.mult = Math.min(8, G.mult + 1); toast('TOMBOLA!', '+1.000 punti e panza −10%', 'good'); Snd.play('five'); Snd.play('power'); crumbs(P.x, 2, -1.5, BULB, 40, 5, .13); } else { G.mult = Math.min(8, G.mult + 1); toast('Cinquina!', 'Punti ×' + G.mult, 'good'); Snd.play('five'); } }
  slots();
}
function take(o) {
  o.used = true; o.m.it.visible = false; G.score += 50 * G.mult; crumbs(o.x, 2.6, o.z, ['#e2a957', '#c98b3d'], 12, 3, .08); burst(o.x, 2.6, o.z, PWR[o.k][1], 26, 4.5, .4); buzz(20);
  if (o.k === 'eff') { G.panza = Math.max(0, G.panza - 25); Snd.play('burp'); shake = calm ? 0 : .35; P.gnam = .9; let n = 0; for (const f of objs) if ((f.t === 'F' || f.t === 'H') && f.z < 0 && f.z > -34) { f.dead = true; n++; crumbs(f.x, f.y, f.z, ['#ffcf4a', '#fff3d9', '#8fe6ff'], 10, 4, .1); } for (let i = 0; i < 50; i++) spark(P.x, 1.6, -.4, rnd(-5, 5), rnd(-1, 4), rnd(-26, -8), i % 2 ? '#8fe6ff' : '#fff', rnd(.4, .9), .5); toast('BUUURP!', n ? 'Panza −25% e strada libera' : 'Effervescente: panza −25%', 'good'); }
  if (o.k === 'amaro') { G.panza = Math.max(0, G.panza - 15); G.score += 150 * G.mult; Snd.play('power'); toast('Amaro d’ ’o nonno', 'Panza −15%', 'good'); }
  if (o.k === 'caffe') { G.caffe = 5.5; G.threat = 0; Snd.play('power'); toast('’O ccafè!', 'Sfonna tutto!', 'good'); }
  if (o.k === 'corno') { G.corno = true; Snd.play('power'); toast('Curniciello', 'Para il prossimo guaio', 'good'); }
  power(); hud();
}
function finish(kind) { G.end = kind; G.state = 'end'; G.endT = 0; G.shown = false; P.slide = 0; for (const e of ['toast', 'hint', 'pop', 'card']) $(e).hidden = true; $('hud').classList.add('off'); Snd.mode = kind === 'win' ? 'run' : 'idle'; if (kind === 'burst') Snd.play('burst'); if (kind === 'caught') Snd.play('lose'); if (kind === 'win') { Snd.play('bell'); Snd.play('five'); } for (const o of objs) if (o.z > -14) o.dead = true; }

const RANKS = [[10, 'L’incubo delle nonne'], [30, 'Il fuggitivo del cenone|La fuggitiva del cenone'], [50, 'Nu bravo guaglione|Na brava guagliona'], [70, '’Na bona furchetta'], [101, 'Miracolato di Natale|Miracolata di Natale']];
// il titolo del conto sta sempre su una riga: se è lungo si rimpicciolisce
function fitTitle() { const h = $('bt'); h.style.fontSize = ''; const max = Math.min(innerWidth - 24, h.parentElement.clientWidth - 24), wide = innerWidth > innerHeight && innerHeight < 560 ? 356 : max, w = h.scrollWidth; if (w > wide) h.style.fontSize = Math.floor(parseFloat(getComputedStyle(h).fontSize) * wide / w * 10) / 10 + 'px'; }
addEventListener('resize', () => { if (!$('bill').hidden) fitTitle(); });
function fillBill({ w, tot, key, title, sub, lines, note }) {
  // le due modalità si rincorrono: chi perde la fuga può sedersi a tavola, chi è a tavola può alzarsi e scappare
  const tav = G.mode === 'table', to = tav ? 'story' : w ? '' : 'table', L = $('link'); L.hidden = !to; L.dataset.to = to; L.className = tav ? 'rosso' : 'gold'; L.textContent = tav ? 'E mo’ fuje!' : 'E mo’ assettate!'; $('bill').classList.toggle('lega', !!to); $('again').classList.toggle('gold', tav);
  const rec = tot > save[key]; if (rec) store.set(key, save[key] = tot); $('bt').textContent = g(title); $('bs').textContent = g(sub);
  $('bl').innerHTML = lines.map(([a, b]) => `<li><span>${g(a)}</span><b>${b}</b></li>`).join(''); $('btot').textContent = tot.toLocaleString('it-IT'); $('brec').textContent = rec ? 'Nuovo record!' : 'Record: ' + save[key].toLocaleString('it-IT');
  $('bn').textContent = note; $('bill').hidden = false; fitTitle(); anim($('bill'), 'in'); nonnaSay.visible = false; if (keyb) $('again').focus({ preventScroll: true });
}
function bill() {
  const w = G.end === 'win', f = Math.round(G.panza), bonus = w ? 5000 + (100 - f) * 40 : 0; if (w) store.set('done', save.done = true);
  const where = G.mode === 'endless' ? `dopo ${Math.floor(G.dist)} metri.` : G.boss ? 'a un minuto da mezzanotte.' : `alle ${clock()}, durante il ${STAGES[G.stage].name.toLowerCase()}.`.replace('il antipasto', 'l’antipasto');
  fillBill({ w, tot: Math.floor(G.score) + bonus, key: G.mode === 'story' ? 'best' : 'bestE', title: w ? 'Si’ asciuto vivo!|Si’ asciuta viva!' : G.end === 'burst' ? 'Aggia scuppià!' : 'Assettate e magna!',
    sub: w ? RANKS.find(r => f <= r[0])[1] : G.end === 'burst' ? 'Il bottone dei pantaloni è stato ritrovato a Pozzuoli.' : `Nonna t’ha acchiappato ${where}|Nonna t’ha acchiappata ${where}`,
    lines: [['Metri di fuga', Math.floor(G.dist).toLocaleString('it-IT')], ['Piatti mangiati', G.ate], ['Zie scansate', G.dodged], ['Numeri di tombola', G.toks], ['Panza finale', f + '%'], ...(w ? [['Mancia di mezzanotte', '+' + bonus.toLocaleString('it-IT')]] : [])],
    note: w ? 'Ma dimane ce sta ’o pranzo ’e Natale: tredici portate.' : 'Coperto, pane e sensi di colpa inclusi.' });
}
// tasto indietro del telefono: in partita mette in pausa, sul conto torna al menù; dalla pausa o dal menù si esce
let deep = false;
function dive() { if (!deep) try { history.pushState({ gioco: 1 }, ''); deep = true; } catch (e) {} }
addEventListener('popstate', () => { if (!deep) return; deep = false; if (G.state === 'run' || G.state === 'table') pause(); else if (G.state !== 'title') home(); });
function start(mode) { dive(); Snd.init(); Snd.mode = 'run'; Snd.up = 0; Snd.tempo = 1; Snd.step = 0; Snd.muffle(false); if (room && room.visible) tableScene(false); reset(mode); if (mode === 'table') tableStart(); for (const e of ['title', 'bill', 'pause']) $(e).hidden = true; $('hud').classList.remove('off'); $('hud').hidden = false; G.tut = 0; store.set('seen', true); }
function pause() { if (G.state !== 'run' && G.state !== 'table') return; if (G.state === 'table') release(); G.was = G.state; G.state = 'pause'; Snd.muffle(true); $('go').textContent = G.was === 'table' ? 'Torna a tavola' : 'Continua a fuì'; $('pause').hidden = false; if (keyb) $('go').focus({ preventScroll: true }); }
function resume() { dive(); G.state = G.was || 'run'; Snd.init(); Snd.muffle(false); $('pause').hidden = true; }
function home() { shake = 0; if (deep) { deep = false; history.back(); } if (room && room.visible) tableScene(false); reset('story'); G.state = 'title'; $('hud').hidden = true; for (const e of ['bill', 'pause', 'toast', 'card', 'hint', 'pop', 'pw']) $(e).hidden = true; $('title').hidden = false; titleInfo(); Snd.mode = 'title'; Snd.muffle(true); nonnaSay.visible = false; camPose.snap = true; }
let turn = 0;
function wear() { hero = heroes[who]; C0 = CAST[who]; heroes.forEach((h, i) => h.root.visible = i === who); $('hn').textContent = C0.name; $('hp').textContent = C0.perk; [...$('dots').children].forEach((d, i) => d.classList.toggle('on', i === who)); }
function choose(d) { who = (who + d + CAST.length) % CAST.length; store.set('chi', CAST[who].id); wear(); turn = d; P.squash = -.3; if (Snd.ac) Snd.play('lane'); burst(P.x, 1, -.2, '#ffcf4a', 16, 3.5, .3); anim($('plate'), 'in'); }
$('dots').innerHTML = CAST.map(() => '<i></i>').join(''); $('prev').onclick = () => choose(-1); $('next').onclick = () => choose(1);
function titleInfo() { wear();  $('rec').textContent = save.best ? 'Record: ' + save.best.toLocaleString('it-IT') + (save.bestT ? ' · A tavola: ' + save.bestT.toLocaleString('it-IT') : '') : save.bestT ? 'Record a tavola: ' + save.bestT.toLocaleString('it-IT') : ''; }
function togg() { for (const [id, k, on, off] of [['mus', 'music', 'Musica: sì', 'Musica: no'], ['sfx', 'fx', 'Effetti: sì', 'Effetti: no']]) { $(id).textContent = Snd[k] ? on : off; $(id).setAttribute('aria-pressed', Snd[k]); }  const on = Snd.music || Snd.fx; $('vol').setAttribute('aria-pressed', on); $('vol').setAttribute('aria-label', on ? 'Spegni l’audio' : 'Accendi l’audio'); $('vol').classList.toggle('no', !on); }
$('vol').onclick = () => { const on = !(Snd.music || Snd.fx); Snd.music = Snd.fx = on; store.set('music', on); store.set('fx', on); Snd.vol(); togg(); };
$('play').onclick = () => start('story'); $('endless').onclick = () => start('endless'); $('again').onclick = () => start(G.mode); $('link').onclick = () => start($('link').dataset.to); $('restart').onclick = () => start(G.mode); $('home').onclick = $('home2').onclick = home; $('pb').onclick = pause; $('go').onclick = resume;
$('mus').onclick = () => { Snd.music = !Snd.music; store.set('music', Snd.music); Snd.vol(); togg(); }; $('sfx').onclick = () => { Snd.fx = !Snd.fx; store.set('fx', Snd.fx); Snd.vol(); togg(); };
// su iPhone l'audio può restare sospeso dopo una telefonata o un cambio app: lo risveglia il primo tocco
// e nel menù la musica parte col primo tocco qualsiasi, già ovattata: prima il browser non lo permette
const wake = () => { if (!Snd.ac) { Snd.init(); if (Snd.ac && G.state === 'title') Snd.lp.frequency.value = 480; } else if (Snd.ac.state !== 'running') Snd.ac.resume().catch(() => {}); };
for (const e of ['pointerup', 'touchend', 'keydown']) document.addEventListener(e, wake);
for (const e of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(e, x => x.preventDefault(), { passive: false });
addEventListener('pagehide', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Snd.ac && Snd.ac.suspend().catch(() => {}); } else Snd.ac && Snd.ac.resume().catch(() => {}); });

/* finale: Nonna sull'Ape */
function bossStep(dt) {
  G.bossT += dt; const T = 34, w = Math.min(3, 1 + Math.floor(G.bossT / (T / 3)));
  if (w !== G.wave) { G.wave = w; nonnaSays(NQ.boss[w - 1], 2.6); if (w > 1) put('P', Math.floor(rnd(3)), G.dist + 46, { k: w === 2 ? 'eff' : 'corno' }); Snd.up = w; Snd.tempo = 1.14 + w * .05; G.shot = 1.6; }
  $('bossbar').style.setProperty('--v', clamp(1 - G.bossT / T, 0, 1));
  G.apeX = lerp(G.apeX, Math.sin(G.bossT * (.8 + w * .25)) * 1.9, Math.min(1, dt * 3)); G.apeZ = lerp(G.apeZ, -19, Math.min(1, dt * 1.6));
  G.shot -= dt; if (G.shot <= 0 && G.bossT < T - 2) {
    const n = G.shots++, a = Math.floor(rnd(3)); let ls = w === 1 ? [P.lane] : w === 2 ? (n % 3 === 1 ? [P.lane] : [P.lane, (P.lane + 1 + n % 2) % 3]) : n % 4 === 3 ? [0, 1, 2] : [P.lane, (P.lane + 1 + a % 2) % 3];
    for (const l of ls) put(w === 3 && n % 5 === 4 ? 'H' : 'F', l, G.dist + 19, { thrown: true, rel: lerp(13, 16.5, (w - 1) / 2), z: -18.5, fx: G.apeX + .8, age: 0 }); Snd.play('throw'); G.throwA = 1; G.shot = [1.35, 1.12, .98][w - 1];
  }
  if (G.bossT > T) { finish('win'); }
}

/* aggiornamento */
function update(dt) {
  G.time += dt; const run = G.state === 'run';
  if (run) {
    const d = diff(), base = G.boss ? 18 : G.mode === 'endless' ? lerp(12.5, 23, clamp(G.dist / 3200, 0, 1)) : lerp(11.5, 18.5, d ** .8); G.slow = Math.max(0, G.slow - dt * .9); const target = base * (G.caffe > 0 ? 1.4 : 1) * (1 - G.slow * .45); G.speed = lerp(G.speed, target, Math.min(1, dt * 4)); G.dist += G.speed * dt; G.score += G.speed * dt * G.mult * .8;
    for (const k of ['inv', 'threatHold']) G[k] = Math.max(0, G[k] - dt); if (!G.threatHold) G.threat = Math.max(0, G.threat - dt / 4.5); if (G.caffe > 0) { G.caffe -= dt; if (G.caffe <= 0) { G.inv = 1; power(); } } G.panza = Math.max(0, G.panza - dt * .45);
    const st = stageAt(G.dist); if (st !== G.stage) { G.stage = st; const S = STAGES[st]; if (!G.boss) card(S.name, S.place, S.dish); Snd.up = [0, 0, 2, 3][st]; Snd.tempo = [1, 1.05, 1.09, 1.14][st]; }
    if (G.mode === 'story' && !G.boss && G.dist >= STORY) { G.boss = 1; G.bossT = 0; G.wave = 0; G.apeX = 0; G.apeZ = -60; G.shot = 2; ape.visible = true; $('bossbar').hidden = false; Snd.play('horn'); card('Ammazzacaffè', 'Nonna Assunta', 'Resisti fino a mezzanotte!'); }
    if (G.boss) bossStep(dt); else direct(); if (G.state !== 'run') return;
    // chi corre
    P.changed += dt; P.lt = Math.min(1, P.lt + dt / (lerp(.15, .23, G.panza / 100) * C0.lane)); P.x = lerp(P.fromX, laneX(P.lane), smooth(P.lt)); P.buf = Math.max(0, P.buf - dt); P.bufS = Math.max(0, P.bufS - dt);
    if (P.air) { P.vy -= P.g * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.air = false; P.squash = .14 + G.panza * .002; if (P.bufS) { P.bufS = 0; slide(); } else if (P.buf) { P.buf = 0; jump(); } else if (G.panza > 60) shake = calm ? 0 : Math.max(shake, .14); crumbs(P.x, .1, .1, ['#8a84a6', '#6d6480'], 4, 1.4, .07, .8); } }
    if (P.slide > 0) { P.slide -= dt; if (rnd() < .5) spark(P.x + rnd(-.3, .3), .1, .2, rnd(-1, 1), rnd(.5, 2), rnd(2, 6), '#ffd28a', .3, .16, 6); }
    if (G.caffe > 0) for (let i = 0; i < 2; i++) spark(P.x + rnd(-.4, .4), P.y + rnd(.2, 1.7), .4, 0, rnd(0, 1), rnd(6, 14), pick(['#ffd9a0', '#ff9a3c']), .4, .3);
  }
  G.vis = lerp(G.vis, G.panza, Math.min(1, dt * 7)); P.gnam = Math.max(0, (P.gnam || 0) - dt); P.squash = lerp(P.squash, 0, Math.min(1, dt * 9)); P.tilt = lerp(P.tilt, 0, Math.min(1, dt * 7)); shake = Math.max(0, shake - dt * 1.4);
  if (run) { collide(dt); if (G.state === 'run') hud(); }
}
function collide(dt) {
  const y0 = P.y, y1 = P.y + (P.slide > 0 ? .85 : 1.65);
  for (const o of objs) {
    o.age += dt; const pz = o.z ?? -(o.s - G.dist);
    if (o.thrown) { o.rel += dt * 1.5; o.z += o.rel * dt; const t = clamp((o.z + 18.5) / 9, 0, 1), end = o.t === 'F' ? .72 : 1.72; o.py = lerp(2.3, end, t) + Math.sin(t * Math.PI) * 1.8; o.xx = lerp(o.fx, o.x, smooth(t)); }
    else { if (o.t === 'M') { const d = o.s - G.dist; if (d < 62) { if (!o.go) o.go = 1; o.s -= 7.5 * dt; if (d < 36 && !o.honk) { o.honk = 1; Snd.play('horn'); } } } o.z = -(o.s - G.dist); o.xx = o.t === 'E' ? Math.cos(o.age0 = (o.age0 || o.ph) + dt * 1.5) * -LANE : o.x; o.py = o.y; }
    if (o.dead) continue;
    if (o.hint && o.z > -23) { if (o.hint[1]) hint(o.hint); o.hint = null; }
    const dx = Math.abs(P.x - o.xx), near = o.z > -1.6 && o.z < 1;
    if (o.t === 'o') { if (near && Math.abs(o.z) < .9 && dx < .95 && Math.abs(P.y + .85 - o.py) < 1.05) { token(o); o.dead = true; } continue; }
    if (o.t === 'P') { if (!o.used && Math.abs(o.z) < 1.0 && dx < 1.0 && P.y > .75) take(o); continue; }
    if (o.t === 'Z' && o.m.bub) o.m.bub.visible = o.z > -30 && o.z < 0;
    if (o.t === 'B' && o.z > -40 && rnd() < .5) spark(o.x + .5, .65, o.z, rnd(-1, 1), rnd(1, 3), rnd(-1, 1), pick(['#ffe27a', '#ff9a3c']), .35, .22, 4);
    const hz = HZ[o.t] + .22; if (o.hit || o.passed) continue;
    const hit = o.z > -hz && pz < hz && dx < HX[o.t] + .27 && y0 < TOP[o.t] && y1 > (BOT[o.t] || 0);
    if (hit) {
      if (G.caffe > 0) { smash(o); G.score += 25 * G.mult; shake = calm ? 0 : .18; continue; }
      if (G.inv > 0) continue;
      if (o.t === 'F' || o.t === 'H') { o.dead = true; eat(o); } else stumble(o); if (G.state !== 'run') return; continue;
    }
    if (o.z > hz && !o.passed) { o.passed = true; if (o.t === 'Z') { G.dodged++; if (P.changed < .5 && dx < 3) { G.score += 100 * G.mult; toast('Scanzata ’a zia!', '+' + 100 * G.mult, 'good'); } } else if ((o.t === 'M' || o.t === 'K') && P.changed < .38 && dx < 2.8) { G.score += 50 * G.mult; toast('Pe’ nu pilo!', '+' + 50 * G.mult, 'good'); } }
  }
}
function sweep() { objs = objs.filter(o => { const gone = o.dead || o.z > 9; if (gone) scene.remove(o.m); return !gone; }); }

/* animazione dei personaggi */
function animHero(dt) {
  const f = G.vis / 100, t = G.time, w = t * lerp(13, 10, f) * clamp(G.speed / 14, .75, 1.35), C = hero, end = G.state === 'end', R = C.root;
  R.position.set(P.x, P.y, 0); const sq = P.squash, big = G.end === 'burst' && end ? lerp(1, 1.55, smooth(G.endT / .9)) * (1 + Math.sin(G.endT * 22) * .04 * Math.max(0, 1 - G.endT)) : 1;
  C.torso.scale.set(C.girth * lerp(1, 2.05, f) * (1 + sq * .3) * big, lerp(1, 1.32, f) * (1 - sq * .3) * lerp(1, big, .5), C.girth * lerp(1, 2.15, f) * (1 + sq * .3) * big); C.torso.position.set(0, .88 + f * .03, -f * .1); C.skin.position.y = lerp(-.12, -.235, f); C.skin.scale.set(lerp(.9, .95, f), 1, lerp(.9, .95, f));
  C.head.scale.setScalar(1 + f * .13); C.neck.position.y = 1.22 + f * .06 + (big > 1 ? (big - 1) * .3 : 0); const sp = f * .27 + (C.girth - 1) * .28; C.arms.forEach(a => a.a.position.x = a.s * (.27 + sp)); C.legs.forEach(l => l.a.position.x = l.s * (.13 + f * .09)); C.body.scale.set(1 + sq * .15, 1 - sq * .22, 1 + sq * .15);
  let bob = Math.abs(Math.sin(w)) * .09, lean = -.16, lr = 0; C.root.rotation.set(0, 0, 0);
  if (end && G.end === 'win' && G.endT > 1.2) { const j = Math.abs(Math.sin(G.endT * 6)); bob = j * .4; lean = 0; C.arms.forEach(a => { a.a.rotation.set(0, 0, a.s * (2.6 + Math.sin(G.endT * 12) * .2)); a.f.rotation.set(0, 0, 0); }); C.legs.forEach(l => { l.a.rotation.set(0, 0, l.s * j * .3); l.f.rotation.set(0, 0, 0); }); }
  else if (end && G.endT > .9 && G.end !== 'win') { lean = 0; bob = .12 + f * .22 + Math.sin(t * 2.2) * .012; C.arms.forEach(a => { a.a.rotation.set(.9, 0, a.s * .35); a.f.rotation.set(.8, 0, 0); }); C.legs.forEach(l => { l.a.rotation.set(1.45, 0, 0); l.f.rotation.set(-1.4, 0, 0); }); }
  else if (P.slide > 0) { const k = smooth(Math.min(1, P.slide / .12, (.68 - P.slide) / .08)); lr = k; C.legs.forEach(l => { l.a.rotation.set(1.5 - (l.s > 0 ? .25 : 0), 0, 0); l.f.rotation.set(l.s > 0 ? -.5 : 0, 0, 0); }); C.arms.forEach(a => { a.a.rotation.set(-.7, 0, a.s * .7); a.f.rotation.set(.5, 0, 0); }); bob = 0; }
  else if (P.air) { const u = clamp(P.vy / 8, -1, 1); bob = 0; C.legs.forEach(l => { l.a.rotation.set(l.s > 0 ? 1.15 : -.35, 0, 0); l.f.rotation.set(l.s > 0 ? -1.3 : -.9, 0, 0); }); C.arms.forEach(a => { a.a.rotation.set(-.2 + u * .4, 0, a.s * (1.3 + u * .5)); a.f.rotation.set(.4, 0, 0); }); }
  else { C.legs.forEach(l => { const a = Math.sin(w + (l.s > 0 ? 0 : Math.PI)); l.a.rotation.set(a * lerp(.95, .6, f), 0, 0); l.f.rotation.set(-Math.max(0, Math.cos(w + (l.s > 0 ? 0 : Math.PI))) * 1.35 - .15, 0, 0); }); C.arms.forEach(a => { const s = Math.sin(w + (a.s > 0 ? Math.PI : 0)); a.a.rotation.set(s * .9, 0, a.s * (.18 + f * .5)); a.f.rotation.set(1.35, 0, 0); }); }
  C.body.position.set(0, bob - lr * .42, 0); C.body.rotation.set(lean + lr * 1.15, 0, Math.sin(w) * lerp(.03, .09, f)); const vx = (laneX(P.lane) - P.x); C.root.rotation.z = clamp(-vx * .16, -.3, .3) + P.tilt; C.root.rotation.y = clamp(-vx * .22, -.45, .45);
  if (G.state === 'title') { turn *= Math.max(0, 1 - dt * 6); C.root.rotation.y += turn * Math.PI * 1.2; }
  C.head.rotation.set(-lean * .7 - lr * .75, Math.sin(w * .5) * .06, 0); C.hat.rotation.set(-.35 + Math.sin(w * 2) * .16 - clamp(P.vy * .05, -.5, .5) * (P.air ? 1 : 0), Math.sin(w) * .25, 0);
  R.visible = !(G.state === 'run' && G.inv > .5 && G.caffe <= 0 && Math.floor(t * 14) % 2);
  // tovagliolo
  const a = C.cape.geometry.attributes.position, o = C.cape0, lift = end && G.endT > .9 ? .1 : G.state === 'title' ? .8 : .72; for (let i = 0; i < a.count; i++) { const x = o[i * 3], d = -o[i * 3 + 1], k = d / .78; const wv = Math.sin(t * 15 - k * 5 + x * 4) * .07 * k; a.setXYZ(i, x * (1 + k * .35), -d * Math.cos(lift * (.4 + k * .6)) + wv, d * Math.sin(lift * (.4 + k * .6)) + wv * .6 + Math.abs(x) * -.18 * (1 - k)); } a.needsUpdate = true; C.cape.geometry.computeVertexNormals(); C.cape.position.z = .2 + f * .16 + (C.girth - 1) * .12;
  C.shield.visible = !!G.corno && !end; if (G.corno) { C.shield.position.set(Math.cos(t * 3) * .95, 1.35 + Math.sin(t * 5) * .1, Math.sin(t * 3) * .7); C.shield.rotation.y = t * 4; }
}
function animNonna(N, dt, mode) { const t = G.time, w = t * 11; if (mode === 'run') { N.legs.forEach(l => l.a.rotation.x = Math.sin(w + (l.s > 0 ? 0 : Math.PI)) * .8); N.body.position.y = Math.abs(Math.sin(w)) * .1; N.body.rotation.set(-.14, 0, Math.sin(w) * .07); N.arms[0].a.rotation.set(1.6 + Math.sin(w) * .3, 0, -.2); N.arms[1].a.rotation.set(2.1 + Math.sin(t * 9) * .55, 0, .15); } else if (mode === 'throw') { const k = G.throwA = Math.max(0, (G.throwA || 0) - dt * 2.6); N.body.position.y = Math.abs(Math.sin(t * 7)) * .05; N.arms[0].a.rotation.set(.7 + Math.sin(k * Math.PI) * 2.1, 0, -.3); N.arms[1].a.rotation.set(1.9 + Math.sin(t * 8) * .4, 0, .3); N.body.rotation.set(Math.sin(k * Math.PI) * -.25, 0, Math.sin(t * 5) * .05); } else { N.legs.forEach(l => l.a.rotation.x = 0); N.body.position.y = Math.abs(Math.sin(t * 4)) * .05; N.body.rotation.set(0, 0, Math.sin(t * 4) * .05); N.arms[0].a.rotation.set(1.2, 0, .3); N.arms[1].a.rotation.set(2 + Math.sin(t * 7) * .35, 0, .2); } N.head.rotation.z = Math.sin(t * 5) * .06; }

const cp = new V3(), cl = new V3(), cA = new T3.Color(), cB = new T3.Color(); let skyS = null, aspect = 1;
function scenery(dt) {
  // colori della portata, sfumati
  const S = STAGES[G.state === 'title' ? 0 : stageAt(G.dist + 14)], k = skyS ? Math.min(1, dt * .9) : 1; skyS = S; const u = sky.u; [u.top, u.mid, u.hor].forEach((x, i) => x.value.lerp(cA.set(S.sky[i]), k)); scene.fog.color.lerp(cA.set(S.fog), k); hemi.color.lerp(cA.set(S.hemi[0]), k); hemi.groundColor.lerp(cA.set(S.hemi[1]), k); U.rim.value.lerp(cA.set(S.rim), k); u.t.value = G.time;
  const front = G.state === 'title' || (G.state === 'end' && G.endT > .6); U.bend.value.y = lerp(U.bend.value.y, front ? .0006 : .0016, Math.min(1, dt * 2)); U.bend.value.x = lerp(U.bend.value.x, front ? 0 : Math.sin(G.dist * .006) * .0013, Math.min(1, dt * 2));
  TEX.street.offset.y = (G.dist / 14 * 3) % 1; sky.vesuvio.position.x = 18 + Math.sin(G.dist * .006) * 28;
}
// spazio libero fra il titolo e il nome: la camera ci fa stare i personaggi interi
let band = null, shiftY = 0;
function freeBand() { if (band && G.time - band.at < .4 && G.time >= band.at && band.w === innerWidth && band.h === innerHeight) return band; const t = ($('rec').textContent ? $('rec') : document.querySelector('#title .sub')).getBoundingClientRect().bottom + 8, b = $('plate').getBoundingClientRect().top - 12; band = { at: G.time, w: innerWidth, h: innerHeight, t, b }; $('title').style.setProperty('--ay', Math.round(t + (b - t) * .56) + 'px'); return band; }
function shiftView(y) { shiftY = y; if (Math.abs(y) < .5) { shiftY = 0; if (cam.view && cam.view.enabled) cam.clearViewOffset(); } else cam.setViewOffset(innerWidth, innerHeight, 0, y, innerWidth, innerHeight); }
function camera(dt) {
  const pt = aspect < .8, nar = clamp(1 - aspect, 0, .6); let shy = 0, fov = lerp(52, 66, nar / .55), k = Math.min(1, dt * 3.2);
  if (G.state === 'title') { const a = Math.sin(G.time * .35) * .35; cp.set((pt ? .9 : 1.3) + a, 1.2, pt ? -5.6 : -4.6); cl.set(pt ? .5 : 1.7, pt ? 1.6 : 1.25, 1); fov = pt ? 58 : 46; k = 1; if (pt) { const B = freeBand(), f = innerHeight / 2 / Math.tan(fov * Math.PI / 360), d = Math.max(2.3 * f / Math.max(120, B.b - B.t), 2.45 * f / (innerWidth * .8)); cp.set(.53 + a * .3, 1.05, -d); cl.set(.53, 1.05, 1); shy = innerHeight / 2 - (B.b - 1.05 * f / d - ((B.b - B.t) - 2.3 * f / d) * .5); } else if (innerHeight < 560) { cl.x = -1.5; cl.y = 1.75; } }
  else if (G.state === 'end' && G.endT > .5) { const a = Math.sin(G.time * .4) * .5; cp.set(P.x * .5 + a, G.end === 'win' ? 1.5 : 2.35, pt ? -7.4 : -5.6); cl.set(P.x * .5, pt ? (G.end === 'win' ? .1 : lerp(.1, -.75, smooth((G.endT - 2) / 1.2))) : .9, 0); k = Math.min(1, dt * 2.6); fov = 56; }
  else { const c = G.caffe > 0 ? 1 : 0; const fx = pt ? .84 : .62; cp.set(P.x * fx, 3.75 + P.y * .22, 6.1 + c * .4); cl.set(P.x * (pt ? .8 : .78), 1.25 + P.y * .25, -6.5); fov += c * 9; k = Math.min(1, dt * (G.time < 1.6 ? 3.4 : 11)); }
  if (camPose.snap) { k = 1; camPose.snap = false; }
  camPose.p.lerp(cp, k); camPose.l.lerp(cl, k); if (Math.abs(cam.fov - fov) > .05) { cam.fov = lerp(cam.fov, fov, Math.min(1, dt * 5)); cam.updateProjectionMatrix(); }
  if (shiftY || shy) shiftView(lerp(shiftY, shy, k));
  // passando da davanti a dietro la camera gira attorno a chi corre invece di attraversarlo
  cam.position.copy(camPose.p); const r = Math.hypot(cam.position.x - P.x, cam.position.z); if (r < 3.2) { cam.position.x += Math.sqrt(3.2 * 3.2 - Math.min(10, cam.position.z ** 2)) * .9; cam.position.y += (3.2 - r) * .4; }
  if (shake > 0) { cam.position.x += rnd(-1, 1) * shake * .28; cam.position.y += rnd(-1, 1) * shake * .28; } cam.lookAt(camPose.l); sky.position.copy(cam.position);
}
function present(dt) { // tutto ciò che si vede ma non decide
  nb = nr = 0; const t = G.time, end = G.state === 'end';
  placeChunks(); scenery(dt); animHero(dt); blob(P.x, .05 - (end ? .1 : 0), lerp(1.1, 1.9, G.vis / 100) * (1 - P.y * .16));
  // Nonna
  const front = G.state === 'title'; let nv = true;
  if (front) { nonna.root.position.set(1.15, 0, 2.1 + Math.sin(t * .8) * .25); nonna.root.rotation.y = .1; animNonna(nonna, dt, 'run'); }
  else if (end && G.end !== 'win') { const k = smooth(G.endT / 1); nonna.root.position.set(lerp(nonna.root.position.x, P.x + 1.35, k), 0, lerp(nonna.root.position.z, .35, k)); nonna.root.rotation.y = lerp(0, .3, k); animNonna(nonna, dt, G.endT < .8 ? 'run' : 'stand'); }
  else { const th = G.boss ? 0 : G.threat; nv = th > .01; nonna.root.position.set(lerp(nonna.root.position.x, P.x + (P.lane === 2 ? -.98 : .98), Math.min(1, dt * 4)), 0, lerp(7.5, 1.75, smooth(th * 1.6))); nonna.root.rotation.y = 0; animNonna(nonna, dt, 'run'); }
  nonna.root.visible = nv; if (nv) blob(nonna.root.position.x, nonna.root.position.z, 1.5);
  // Ape
  if (ape.visible) { if (end) { G.apeZ -= dt * 16; G.apeX += dt * 2; if (G.apeZ < -110) ape.visible = false; if (rnd() < .4) spark(G.apeX, .6, G.apeZ + 2, rnd(-1, 1), 2, 2, '#9aa', .8, 1.6); } ape.position.set(G.apeX, Math.abs(Math.sin(t * 16)) * .04, G.apeZ); ape.rotation.set(0, Math.cos(G.bossT * 1.2) * -.12, Math.sin(t * 9) * .015); animNonna(nonnaApe, dt, 'throw'); blob(G.apeX, G.apeZ + .2, 3, 4.6); }
  if (nonnaSay.visible) { sayT -= dt; if (sayT <= 0) nonnaSay.visible = false; const s = ape.visible ? 3.6 : end ? 1 : .5; if (ape.visible) nonnaSay.position.set(clamp(G.apeX, -1.1, 1.1), 3.9, G.apeZ + 1.5); else nonnaSay.position.set(end ? P.x + .75 : lerp(P.x, nonna.root.position.x, .8), end ? 2.0 : 1.95, nonna.root.position.z - .2); nonnaSay.scale.setScalar(s * .8); nonnaSay.quaternion.copy(cam.quaternion); }
  // tavola del finale
  if (end && G.end !== 'win') { const k = smooth((G.endT - .55) / .45); table.visible = k > 0; table.position.set(P.x, (1 - k) * 4 + Math.sin(k * Math.PI) * .2, -1.2 - G.vis * .0045); blob(P.x, -1.1, 3.6, 2); }
  // oggetti
  for (const o of objs) { const m = o.m; if (o.dead) { m.visible = false; continue; } const z = o.z ?? (o.z = -(o.s - G.dist)); m.position.set(o.xx ?? o.x, o.py ?? o.y, z); const a = o.age, x = m.position.x;
    if (z > 7) { m.visible = false; continue; } if (o.t === 'F' || o.t === 'H') { m.position.y += Math.sin(a * 4) * .07; m.rotation.set(.34, a * 1.4, 0); if (z > -60) { blob(x, z, 1.1); ring(o.x, z, 1.75 + Math.sin(a * 8) * .12, o.t === 'H' ? '#ff7a1a' : '#ff2a4a'); } }
    else if (o.t === 'o') { m.rotation.y = Math.sin(a * 2.4 + o.s) * .6; m.position.y += Math.sin(a * 3) * .05; if (z > -40) blob(x, z, .7); }
    else if (o.t === 'P') { m.rotation.z = Math.sin(a * 2) * .07; m.it.rotation.y = a * 2.5; m.it.position.y = .16 + Math.sin(a * 4) * .05; if (!o.used) { ring(x, z, 1.9, PWR[o.k][1]); if (rnd() < .25) spark(x + rnd(-.4, .4), 2.7, z, 0, rnd(.4, 1.2), 0, PWR[o.k][1], .7, .3); } }
    else if (o.t === 'Z') { m.position.y = Math.abs(Math.sin(a * 5)) * .08; m.rotation.z = Math.sin(a * 5) * .07; m.arms.forEach(A => A.rotation.set(-1.15 + Math.sin(a * 6) * .15, 0, A.s * (.55 + Math.sin(a * 6) * .2))); if (o.hit) m.position.x += (o.off = (o.off || 0) + dt * 6) * (o.x > 0 ? 1 : -1); blob(x, z, 1.6); }
    else if (o.t === 'E') { m.position.y = .13; const dir = Math.sin(o.age0 || 0) > 0 ? 1 : -1; m.seg.forEach((s, i) => s.position.set(-dir * i * .17, Math.max(0, Math.sin(a * 9 - i * .8)) * .12, Math.sin(a * 11 - i * .75) * .17)); m.seg[0].rotation.y = dir * Math.PI / 2; blob(x - dir * .5, z, 1.7, .8); ring(x, z, 1.1, '#ff7a1a'); }
    else if (o.t === 'M') { m.rotation.z = Math.sin(a * 7) * .06; blob(x, z, 1.2, 2.4); if (z > -60) ring(x, z + 2.4, 2.4, '#ffe9a8'); }
    else if (o.t === 'L') { m.rotation.x = Math.sin(a * 2.5) * .12; m.position.y = .05; }
    else if (o.t === 'C') { blob(x, z, 2.3); if (rnd() < .12 && z > -30) spark(x + rnd(-.6, .6), .7, z + rnd(-.5, .5), rnd(-1, 1), rnd(1.5, 3), rnd(-1, 1), '#8fd8ff', .5, .25, 8); }
    else blob(x, z, o.t === 'T' ? 2.7 : 2.3, o.t === 'T' ? 1.9 : 2); }
  sweep();
  if (end && G.end === 'win' && rnd() < dt * 3.2) { firework(rnd(-14, 14), rnd(5, 14), rnd(8, 26), 1); if (rnd() < .6) Snd.play('boom'); }
  if (G.state === 'run' && (G.stage === 3 || G.boss) && rnd() < dt * .7) firework(rnd(-34, -8), rnd(16, 28), rnd(-85, -65), 1.8);
  particles(dt); camera(dt);
}
function particles(dt) {
  for (let i = 0; i < NB; i++) { const p = BP[i]; if (p.l > 0) { p.l -= dt; p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz + (G.state === 'run' ? G.speed * .5 : 0)) * dt; if (p.y < .05) { p.y = .05; p.vy *= -.35; p.vx *= .7; } p.r += dt * 9; const s = p.l > 0 ? p.s * Math.min(1, p.l / p.m * 2) : 0; bits.setMatrixAt(i, tm.compose(tv.set(p.x, p.y, p.z), tq.setFromEuler(_e.set(p.r, p.r * .7, 0)), ts.set(s, s, s * .6))); } } bits.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < NS; i++) if (SP.a[i] > 0) { const j = i * 3, l = SP.l[i]; SP.a[i] -= dt / l; SP.v[j + 1] -= SP.g[i] * dt; const dr = SP.z[i] > 1.5 ? 1 - dt * 1.3 : 1; for (let c = 0; c < 3; c++) { SP.v[j + c] *= dr; SP.p[j + c] += SP.v[j + c] * dt; } } for (const n of ['position', 'color', 'a', 'sz']) sg.attributes[n].needsUpdate = true;
  blobs.count = nb; rings.count = nr; blobs.instanceMatrix.needsUpdate = rings.instanceMatrix.needsUpdate = true; if (rings.instanceColor) rings.instanceColor.needsUpdate = true;
}
function timers(dt) { for (const [n, id] of [['toastT', 'toast'], ['popT', 'pop'], ['cardT', 'card'], ['hintT', 'hint']]) { let v = { toastT, popT, cardT, hintT }[n]; if (v > 0 && (v -= dt) <= 0) $(id).hidden = true; if (n === 'toastT') toastT = v; else if (n === 'popT') popT = v; else if (n === 'cardT') cardT = v; else hintT = v; } }
function step(dt) {
  if (G.state === 'pause') return;
  if (G.state === 'table' || G.state === 'tend') return tableFrame(dt);
  // lo scossone si smorza sempre, non solo in corsa: altrimenti dopo una sconfitta la vista trema all'infinito
  if (G.state !== 'run') shake = Math.max(0, shake - dt * 1.4);
  if (G.state === 'title') { G.time += dt; G.speed = 8; G.dist += dt * 6.5; G.panza = 12; G.vis = 12; objs.length && clearObjs(); if (G.dist > 400) G.dist = 0; }
  else if (G.state === 'end') { const e = G.endT; G.endT += dt; G.time += dt; const v = G.end === 'win' ? 5 * Math.max(0, 1 - e / 1.2) + 0 : 8 * Math.max(0, 1 - e / .5); G.dist += v * dt; G.speed = Math.max(4, v); if (P.y > 0) P.y = Math.max(0, P.y - dt * 6); P.air = false; P.lt = 1; P.fromX = P.x; P.x = lerp(P.x, 0, Math.min(1, dt * 5)); P.lane = 1; P.squash = lerp(P.squash, 0, dt * 5);
    if (G.end === 'burst' && e < .95 && G.endT >= .95) { shake = calm ? 0 : .7; crumbs(P.x, 1.1, -.6, ['#ffcf4a', '#fff3d9', '#d7263d', '#fff'], 60, 7, .13, 3); burst(P.x, 1.1, -.6, '#ffcf4a', 60, 9, .5); buzz(180); } if (G.end !== 'win' && e < 1.1 && G.endT >= 1.1) nonnaSays(G.end === 'burst' ? 'E ’a frutta secca?!' : 'Mo’ accumminciammo!', 60); if (G.end === 'win' && e < 1.4 && G.endT >= 1.4) crumbs(0, 3, -.5, BULB, 90, 6, .14, 4);
    if (!G.shown && G.endT > (G.end === 'win' ? 4.2 : 2.7)) { G.shown = true; bill(); $('bossbar').hidden = true; } }
  else update(dt);
  for (const o of objs) if (o.thrown === undefined && G.state !== 'run') o.z = -(o.s - G.dist);
  present(dt); timers(dt);
}

/* schermo e ciclo */
let dpr = Math.min(2, devicePixelRatio || 1), slowN = 0; const dprMin = Math.min(dpr, 1.3);
function size() { const w = innerWidth, h = innerHeight; aspect = w / h; ren.setPixelRatio(dpr); ren.setSize(w, h, false); cam.aspect = aspect; cam.updateProjectionMatrix(); sparksM.material.uniforms.k.value = h * dpr / 2 / Math.tan(cam.fov * Math.PI / 360) * .5; }
addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 300)); size();
let last = 0; function frame(now) { requestAnimationFrame(frame); const raw = (now - last) / 1000 || 0; last = now; if (document.hidden) return; if (raw > .026 && raw < .2) slowN++; else slowN = Math.max(0, slowN - .5); if (slowN > 70 && dpr > dprMin) { dpr = Math.max(dprMin, dpr - .35); slowN = 0; size(); } step(Math.min(.045, raw)); ren.render(scene, cam); }
tableInit(); togg(); home(); step(.016); $('load').hidden = true;
if (window.__TEST) Object.assign(window, { G, P, T, K, press, release, answer, step, act, start, finish, pause, ren, scene, cam, put, save, STORY, objsRef: () => objs, putR: putRow, chunks, choose, heroes, HX, TOP, BOT, laneX, camPose, home, stageAt }); else requestAnimationFrame(frame);
