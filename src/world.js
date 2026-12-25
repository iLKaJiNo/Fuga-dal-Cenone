/* ───────────────────────── MONDO: quattro portate, quattro quartieri ───────────────────────── */
const CL = 20, WX = 5.3; // lunghezza di un pezzo di strada, distanza dei muri
const WALLS = ['#d98f4e', '#c9604a', '#e0b45c', '#b8716f', '#cf9a86', '#8f9f86', '#d4785a', '#c8a27c'];
const BULB = ['#ffcf4a', '#ff5a5f', '#5fd0ff', '#7be08a', '#ff9ad5'];

function facade(b, R, w, h, col, st) { // in coordinate locali: x lungo la strada, z verso il centro
  b.wall(col, 0, h / 2, 0, w, h); b.box('#6d6480', 0, .45, .06, w, .9, .12); b.box('#efe0c8', 0, 3.55, .08, w, .16, .16); b.box('#efe0c8', 0, h, .16, w + .1, .35, .5);
  b.box(col, -w / 2 + .02, h / 2, .05, .3, h, .1); // lesena
  const cols = w > 5.5 ? 3 : 2, cw = w / cols, floors = Math.floor((h - 3.7) / 3);
  // piano terra: bassi, botteghe
  for (let c = 0; c < cols; c++) { const x = -w / 2 + cw * (c + .5), k = R();
    if (k < .42) { b.box('#efe0c8', x, 1.35, .05, 1.5, 2.7, .1); b.box('#ffb95e', x, 1.25, .08, 1.2, 2.45, .1, { glow: .95 }); b.box('#7a4a28', x - .62, 1.25, .28, .07, 2.4, .5); b.box('#7a4a28', x + .62, 1.25, .28, .07, 2.4, .5); b.ball('#a34d2a', x + .15, .75, .12, .28, .5, .06, { glow: .25, d: 9 }); b.lamp('#ffae55', x, 1.7, .9, 4.2, 1.5, 0); b.halo('#ff9a3c', new V3(x, 0, 1.2).applyMatrix4(b.m), 2.3, .34, 1); }
    else if (k < .75) { b.box('#efe0c8', x, 1.4, .05, 1.7, 2.8, .1); for (let i = 0; i < 6; i++) b.box(i % 2 ? '#55606e' : '#667382', x, .25 + i * .42, .1, 1.45, .4, .08); }
    else { b.box('#5a3420', x, 1.35, .06, 1.3, 2.6, .12); for (const s of [-1, 1]) for (const y of [.75, 1.85]) b.box('#734629', x + s * .3, y, .14, .42, .85, .04); b.tor('#2f9e4f', x, 1.9, .2, .26, .07); b.ball('#e01e37', x, 1.62, .27, .09, .07, .05, { d: 8 }); } }
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) { const x = -w / 2 + cw * (c + .5), y = 4.3 + f * 3, lit = R() < .5, balc = R() < .62, wh = balc ? 2.1 : 1.45, wy = y + (balc ? .95 : 1.15);
    b.box('#efe0c8', x, wy, .04, 1.2, wh + .25, .08); b.box(lit ? '#ffc978' : '#28304f', x, wy, .06, .9, wh, .08, { glow: lit ? .85 : .12 }); b.box('#efe0c8', x, wy, .11, .05, wh, .03); b.box('#efe0c8', x, wy + .2, .11, .9, .05, .03);
    const sh = ['#3f7a5a', '#3d6a8a', '#7a4a34'][Math.floor(R() * 3)]; for (const s of [-1, 1]) b.box(sh, x + s * .76, wy, .12, .5, wh + .05, .07, { ry: s * .22 });
    if (balc) { b.box('#cfc0ae', x, y - .16, .45, 1.9, .13, .9); for (let i = 0; i < 8; i++) b.box('#2a2438', x - .88 + i * .25, y + .33, .86, .035, .85, .035); b.box('#2a2438', x, y + .76, .86, 1.84, .05, .05); for (const s of [-1, 1]) b.box('#2a2438', x + s * .89, y + .76, .45, .04, .05, .85);
      const e = R(); if (e < .3) { for (let i = 0; i < 6; i++) b.ball(BULB[i % 5], x - .8 + i * .32, y + .7 + Math.sin(i * 1.3) * .07, .92, .055, .07, .055, { glow: 2, d: 6 }); } else if (e < .55) { b.cyl('#b5613a', x + .55, y + .06, .6, .17, .12, .28); b.ball('#3d8a4a', x + .55, y + .38, .6, .26, .28, .24, { d: 8 }); b.ball('#e01e37', x + .45, y + .5, .8, .07, .07, .07, { d: 6 }); } else if (e < .72) { b.rbox(pick2(R, ['#d7263d', '#fff3e2', '#5fa9d6', '#ffcf4a']), x - .1, y + .3, .9, .95, .85, .05, .02); } }
    else if (R() < .25) { b.rbox('#d9d9e2', x, y - .05, .3, .85, .5, .4, .04); b.cyl('#8b8b9a', x + .12, y - .05, .51, .17, .17, .02, { rx: Math.PI / 2 }); } }
  if (R() < .55) { const x = w / 2 - .5; b.box('#2a2438', x, 3.1, .35, .05, .05, .7); b.cyl('#2a2438', x, 3.05, .7, .06, .2, .16); b.ball('#ffe2a0', x, 2.92, .7, .12, .13, .12, { glow: 2.6, d: 8 }); b.lamp('#ffb45a', x, 2.75, .85, 6.5, 1.7, 1.3); b.halo('#ffa04a', new V3(x, 0, 1.6).applyMatrix4(b.m), 3, .4, 1); }
}
const pick2 = (R, a) => a[Math.floor(R() * a.length)];
function shrine(b) { b.rbox('#efe0c8', 0, 2, .1, 1.1, 1.6, .3, .06); b.box('#3a64b0', 0, 2, .24, .8, 1.2, .06, { glow: .5 }); b.ball('#fff3e2', 0, 1.85, .3, .17, .42, .1, { glow: .5 }); b.ball(SKIN, 0, 2.32, .32, .1, .12, .09, { glow: .4 }); b.tor('#ffe27a', 0, 2.36, .28, .19, .02, { glow: 2 }); for (const s of [-1, 1]) { b.cyl('#d7263d', s * .33, 1.42, .4, .06, .05, .2, { glow: 1.2 }); for (let i = 0; i < 4; i++) b.ball(['#ff9ad5', '#fff', '#ffcf4a'][i % 3], s * (.42 + .05 * i), 1.25 + i * .13, .32, .08, .08, .08, { d: 7 }); } b.lamp('#7fb0ff', 0, 2, .9, 3.5, 1.1, 1.1); }

function luminaria(b, z, R, w = 5) { // archi di lampadine
  b.push(0, 0, z); const n = 22; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, y = 7.7 - t * t * 1.5; b.ball(BULB[i % 5], t * w, y, 0, .1, .12, .1, { glow: 2.3, d: 6 }); if (i % 2) b.halo(BULB[i % 5], new V3(t * w, y, z), .42, .35); }
  const sx = R() < .5; if (sx) { for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) { const a = i / 5 * TAU + Math.PI / 2, r = .2 + k * .17; b.ball('#ffe27a', Math.cos(a) * r, 6.6 + Math.sin(a) * r, 0, .06, .06, .06, { glow: 2.6, d: 6 }); } b.halo('#ffcf4a', new V3(0, 6.6, z), 2.1, .45); }
  else for (let k = 0; k < 3; k++) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.ball(BULB[(k * 2) % 5], -2.4 + k * 2.4 + Math.cos(a) * .5, 6.7 - Math.abs(k - 1) * .35 + Math.sin(a) * .5, 0, .055, .055, .055, { glow: 2.4, d: 6 }); }
  b.lamp('#ffb060', 0, 6.4, 0, 8, .9, 0); b.pop();
}
function laundryHigh(b, z, y, R) { b.cap('#cfc4b0', 0, y, z, .015, 10.4, { rz: Math.PI / 2 }); let x = -4.3; while (x < 4.2) { const w = .5 + R() * .7; b.rbox(pick2(R, ['#fff3e2', '#fff3e2', '#8fc7ea', '#f6c1cf', '#d7263d', '#ffcf4a']), x + w / 2, y - .45, z, Math.round(w * 10) / 10, .9, .04, .02); x += w + .15 + R() * .5; } }
function cassetta(b, x, y, z, c, ry = 0) { b.push(x, y, z, { ry }); b.box('#a8713f', 0, .16, 0, .95, .3, .65); b.box('#c98b4e', 0, .3, .33, .97, .07, .03); for (let i = 0; i < 8; i++) b.ball(c, -.33 + i % 4 * .22, .34, i < 4 ? -.14 : .14, .12, .1, .12, { d: 7 }); b.pop(); }

function chunk(stage, v) {
  const b = new Build(), R = seeded(stage * 97 + v * 13 + 5), hb = new Build();
  const sea = stage === 3;
  for (const s of [-1, 1]) {
    if (sea && s < 0) { // lungomare
      b.box('#8d8aa6', -5.25, .22, 0, 1.3, .44, CL); b.box('#cfc7d6', -5.6, .75, 0, .45, .95, CL); b.box('#e6dfe6', -5.6, 1.25, 0, .62, .12, CL); b.box('#152c5e', -36, -1.2, 0, 60, .05, CL, { glow: .55 });
      for (let i = 0; i < 26; i++) b.box('#9fc0ff', -8 - R() * 26, -1.15, -CL / 2 + R() * CL, .8 + R() * 2.2, .03, .07, { glow: .35 + R() * .5 });
      if (v === 0) { b.rbox('#d7263d', -13, -.9, 2, 2, .6, 5, .25); b.box('#fff3e2', -13, -.55, 2, 1.7, .12, 4.4); b.cyl('#6b3e22', -13, 1.2, 1.5, .06, .06, 4); for (let i = 0; i < 9; i++) b.ball(BULB[i % 5], -13, 3 - i * .35, 1.6 + i * .3, .09, .09, .09, { glow: 2.2, d: 6 }); }
      for (const z of [-5, 5]) { b.cyl('#2a2438', -4.95, 2.3, z, .07, .11, 4.2, { d: 8 }); b.box('#2a2438', -4.6, 4.35, z, .9, .07, .07); b.ball('#ffe2a0', -4.2, 4.2, z, .2, .22, .2, { glow: 2.6 }); b.lamp('#ffb45a', -4.2, 4, z, 8, 1.6, 1.8); hb.halo('#ffa04a', new V3(-3.6, 0, z), 3.6, .45, 1); }
      continue;
    }
    let z = -CL / 2; const ws = [[7, 6.5, 6.5], [6, 7.5, 6.5], [6.5, 6, 7.5]][v];
    ws.forEach((w, i) => { b.push(s * (WX + (i % 2) * .15), 0, z + w / 2, { ry: s < 0 ? Math.PI / 2 : -Math.PI / 2 });
      facade(b, R, w, sea ? 11 + R() * 4 : 12.5 + R() * 5, WALLS[Math.floor(R() * 8)], stage);
      if (i === 1 && stage === 0 && s === (v % 2 ? 1 : -1)) { b.push(-w / 2 + .1, 0, .1); shrine(b); b.pop(); }
      b.pop(); z += w; });
    b.box('#5b5674', s * (WX - .45), .09, 0, .9, .18, CL); b.box('#8a84a6', s * (WX - .9), .1, 0, .1, .2, CL);
    const sd = (x, z, ry, f) => { b.push(s * x, .18, z, { ry }); f(); b.pop(); }, face = s < 0 ? Math.PI / 2 : -Math.PI / 2;
    if (stage === 0) { sd(4.75, -6 + v * 4, face, () => { b.cyl('#b5613a', 0, .3, 0, .3, .2, .6); b.ball('#3d8a4a', 0, .9, 0, .45, .5, .45, { d: 9 }); for (let i = 0; i < 6; i++) b.ball(BULB[i % 5], Math.cos(i) * .4, .8 + i * .08, Math.sin(i) * .4, .05, .05, .05, { glow: 2, d: 6 }); });
      if (v !== 1) sd(4.7, 5 + s, face, () => { b.rbox('#8a4f2a', 0, .45, 0, .5, .07, .5, .02); for (const a of [-1, 1]) for (const c of [-1, 1]) b.box('#6b3e22', a * .2, .22, c * .2, .05, .45, .05); b.box('#8a4f2a', 0, .75, -.24, .5, .5, .05); }); }
    if (stage === 1) for (const zz of [-6, 1.5]) sd(4.55, zz + s, face, () => { // pescheria / mercato
      b.box('#3f7fc4', 0, .4, 0, 3.4, .8, .9); b.box('#eef6ff', 0, .84, .02, 3.3, .1, .95, { rx: .12 }); for (let i = 0; i < 9; i++) { const c = pick2(R, ['#9fb6c9', '#e88a78', '#c7d3de', '#f0a07c']); b.ball(c, -1.4 + i * .35, .95, .05 + (i % 2) * .22, .1, .06, .24, { ry: .3, d: 8 }); }
      for (let i = 0; i < 8; i++) b.box(i % 2 ? '#fff3e2' : (zz < 0 ? '#2f7fbf' : '#2f9e6a'), -1.68 + i * .48, 2.75, .35, .48, .05, 1.7, { rx: .3 }); for (const x of [-1.75, 1.75]) b.cyl('#6b3e22', x, 1.4, .9, .04, .04, 2.8, { d: 7 });
      for (const x of [-1, .8]) { b.ball('#fff0c0', x, 2.2, .5, .11, .13, .11, { glow: 2.8, d: 8 }); b.lamp('#ffd08a', x, 2.05, .8, 4.5, 1.6, 1.0); } b.halo('#ffc070', new V3(0, 0, 1.2).applyMatrix4(b.m), 3, .4, 1); cassetta(b, 2.35, 0, .1, pick2(R, ['#ff8c1a', '#e01e37', '#7a9d2c']), .2); cassetta(b, 2.3, .33, .05, '#ffd23c', -.1); });
    if (stage === 2) for (const zz of [-6.5, .2, 6.6]) sd(4.55, zz, face, () => { // San Gregorio Armeno
      b.box('#7a4a28', 0, .45, 0, 3, .9, .9); for (let k = 0; k < 3; k++) { b.box('#5a7a3a', 0, .95 + k * .38, .25 - k * .3, 3, .1, .45); for (let i = 0; i < 9; i++) { const x = -1.32 + i * .33, y = 1.0 + k * .38, zq = .25 - k * .3, c = pick2(R, ['#d7263d', '#3a64b0', '#ffcf4a', '#7a3fa0', '#2f9e4f', '#fff3e2']); b.cyl(c, x, y + .13, zq, .035, .08, .2, { d: 5 }); b.ball(SKIN, x, y + .27, zq, .05, .055, .05, { d: 5 }); } }
      b.box('#d7263d', 0, 2.75, .3, 3.2, .1, 1.5, { rx: .2 }); b.ball('#fff0c0', 0, 2.35, .45, .1, .12, .1, { glow: 2.8, d: 8 }); b.lamp('#ffc070', 0, 2.2, .8, 4.6, 1.8, 1.2); b.halo('#ff9a50', new V3(0, 0, 1.2).applyMatrix4(b.m), 3, .42, 1);
      for (let i = 0; i < 6; i++) { b.push(-1.4 + i * .56, 2.35, .95, { s: .5 }); if (i % 2) horn(b, 6); else { b.ball('#fff', 0, .1, 0, .16, .3, .13, { d: 9 }); b.ball('#1d1826', 0, .3, .08, .13, .12, .1, { d: 8 }); b.cyl('#fff', 0, .55, 0, .04, .16, .4, { d: 8 }); } b.pop(); } });
    if (sea) { b.cyl('#7a5a3c', 4.7, 2.2, 0, .13, .2, 4.4, { d: 8 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.push(4.7, 4.4, 0, { ry: a }); b.cap('#3d7a4a', .65, .12, 0, .1, .9, { rz: Math.PI / 2 - .25, sz: .4 }); b.cap('#357040', 1.35, -.2, 0, .08, .7, { rz: Math.PI / 2 - .85 + 0, sz: .4 }); b.pop(); } for (let i = 0; i < 12; i++) b.ball(BULB[i % 5], 4.7 + Math.cos(i * 1.1) * .2, .7 + i * .29, Math.sin(i * 1.1) * .2, .06, .06, .06, { glow: 2.2, d: 6 }); }
  }
  if (!sea) { if (stage === 0) { laundryHigh(b, -6, 7.2 + v, R); laundryHigh(b, 5, 9.5 - v * .7, R); if (v === 1) luminaria(b, 0, R); } else luminaria(b, v * 3 - 3, R); if (stage === 1 && v) laundryHigh(b, 7, 9, R); if (stage === 2) luminaria(b, 7 - v * 2, R); }
  else if (v !== 1) { b.push(1.2, 0, 0); luminaria(b, 0, R, 5.6); b.pop(); }
  b.H.push(...hb.H);
  return { g: b.geom(.35), h: b.haloGeom() };
}

const SKYF = `varying vec3 vP;uniform vec3 top;uniform vec3 mid;uniform vec3 hor;uniform float t;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 d=normalize(vP);float y=d.y;vec3 c=mix(hor,mid,smoothstep(-.02,.22,y));c=mix(c,top,smoothstep(.18,.75,y));
vec2 q=vec2(atan(d.x,-d.z)*46.,y*62.);vec2 id=floor(q);float r=h2(id);vec2 f=fract(q)-.5-(vec2(h2(id+7.),h2(id+3.))-.5)*.6;
c+=vec3(.9,.93,1.)*step(.9,r)*smoothstep(.13,.0,length(f))*(.55+.45*sin(t*2.+r*80.))*smoothstep(.06,.3,y);
vec3 m=normalize(vec3(-.34,.40,-1.));float a=dot(d,m);float disc=smoothstep(.9982,.9986,a);float cr=.93+.07*h2(floor(d.xy*70.));
c=mix(c,vec3(1.,.96,.84)*cr,disc);c+=vec3(.55,.6,.95)*pow(max(a,0.),90.)*.55+vec3(.4,.45,.8)*pow(max(a,0.),12.)*.18;
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
function makeSky() {
  const u = { top: { value: new T3.Color() }, mid: { value: new T3.Color() }, hor: { value: new T3.Color() }, t: { value: 0 } };
  const m = new T3.Mesh(new T3.SphereGeometry(300, 24, 16), new T3.ShaderMaterial({ uniforms: u, side: T3.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SKYF }));
  m.renderOrder = -10; m.frustumCulled = false;
  // Vesuvio con le luci dei paesi alle falde
  const P = [[-1.5, 0], [-1.1, .06], [-.75, .2], [-.5, .42], [-.36, .53], [-.27, .5], [-.17, .44], [-.05, .5], [.08, .66], [.17, .72], [.24, .69], [.31, .73], [.42, .6], [.6, .36], [.85, .17], [1.2, .06], [1.7, 0]];
  const pos = [], col = [], ix = [], A = new T3.Color('#1c2350'), B = new T3.Color('#39366f'); P.forEach(([x, y], i) => { pos.push(x * 62, y * 42 - 3, 0, x * 62, -40, 0); const c = A.clone().lerp(B, 0); col.push(c.r, c.g, c.b, B.r, B.g, B.b); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(col, 3)); g.setIndex(ix);
  const v = new T3.Mesh(g, new T3.MeshBasicMaterial({ vertexColors: true, fog: false, side: T3.DoubleSide, depthWrite: false })); v.position.set(18, 6, -240); v.renderOrder = -9; v.frustumCulled = false; m.add(v);
  const R = seeded(4), lp = []; for (let i = 0; i < 150; i++) { const x = (R() * 2.6 - 1.2) * 62; lp.push(x, -2 + R() * R() * 9 - 1, 1); } const lg = new T3.BufferGeometry(); lg.setAttribute('position', new T3.Float32BufferAttribute(lp, 3));
  const L = new T3.Points(lg, new T3.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'void main(){gl_PointSize=3.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(1.,.78,.42,.85);}' })); L.renderOrder = -8; L.frustumCulled = false; v.add(L);
  m.u = u; m.vesuvio = v; return m;
}
const STAGES = [
  { name: 'Antipasto', place: 'Quartieri Spagnoli', dish: 'Alici fritte, zeppulelle e «assaggia sulo nu poco»', len: 620, sky: ['#0f1240', '#33307e', '#a4528f'], fog: '#5c3f82', hemi: ['#8f97ff', '#5a3450'], rim: '#9aa8ff' },
  { name: 'Primo', place: 'Il mercato del pesce', dish: 'Vermicelli a vongole. E il bis.', len: 680, sky: ['#071b45', '#155a8f', '#4fb0b5'], fog: '#21608a', hemi: ['#86c4ff', '#31415f'], rim: '#8fe0ff' },
  { name: 'Secondo', place: 'San Gregorio Armeno', dish: 'Baccalà fritto, capitone e insalata di rinforzo', len: 740, sky: ['#250d3c', '#7a2352', '#f0803f'], fog: '#93374f', hemi: ['#ffa3b0', '#5a2d50'], rim: '#ffb09a' },
  { name: 'Dolce', place: 'Il lungomare', dish: 'Struffoli, roccocò, frutta secca e ammazzacaffè', len: 800, sky: ['#050b30', '#1b2c7a', '#6b6fd0'], fog: '#34408f', hemi: ['#8fa8ff', '#363667'], rim: '#a9c0ff' },
];
