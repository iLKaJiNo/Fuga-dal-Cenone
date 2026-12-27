/* ───────────────────────── «ASSETTATE!»: a tavola con Nonna ─────────────────────────
   Tieni premuto per far sparire il cibo (destra = 'o cane, sinistra = 'o cugino), lascia prima che Nonna si giri.
   T.st: 'away' ai fornelli · 'warn' sta per girarsi (o finge) · 'look' guarda · 'serve' arriva il piatto · 'ask' domanda della zia */
const T = {}, MENU = [1, 0, 4, 6, 5, 2, 3, 7], HIDE = { ciro: 1, nunzia: 1.2, tonino: .85, pulcinella: 1.3 }, FAME = { ciro: 1, nunzia: 1.18, tonino: .84, pulcinella: 1.35 }; // velocità di mano e appetito

const TQ = {
  warn: ['Mmh?', 'Che è stu rummore?', 'Guagliù…'], look: ['Magna, magna.', 'Te piace?', 'Mastica buono!', 'Staje magnanno?'], fake: ['’O ssale…', 'Addò sta ’o mestolo?', 'Niente, niente.'],
  beck: ['TE VECO!', '’O CANE?!', 'E CHE È, SCHIFO?!'], serve: ['N’atu poco!', 'Chest’è leggero!', 'E mo’ vene ’o bello!', 'Fatto cu ’e mmane meje!'],
};
const ZD = [ // domanda, risposta furba, risposta che ti rovina
  ['Ma quando ti sposi?', 'Quanno se fredda ’o brodo, zi’.', 'Mi sono lasciato ieri.|Mi sono lasciata ieri.'],
  ['Quanto guadagni?', 'Meno ’e Nonna a tombola.', 'Aspetta, ti mostro la busta paga.'],
  ['E ’o posto fisso?', 'È chisto, vicino a te!', 'Sto valutando nuove opportunità.'],
  ['E ’nu figlio, quanno?', 'Zi’, assaggia ’e struffole!', 'Stiamo bene anche così.'],
  ['Te veco sciupato!|Te veco sciupata!', 'È ’a luce, zi’.', 'Sono a dieta.'],
  ['Tuo cugino s’è laureato!', 'E sti vermicielle chi l’ha fatte? Na poesia!', 'Io no, e allora?'],
  ['Ancora in affitto staje?', 'Zi’, che bella pelliccia!', 'Eh, con questi mutui…'],
  ['Perché nun me chiamme maje?', 'Te stevo chiammanno mo’ mo’!', 'Ho sempre il silenzioso.'],
];
let room = null, plateM, foodM, dog, askZia, morsels;

function makeRoom() {
  room = new T3.Group(); scene.add(room);
  const floor = canvasTex(256, 256, g => { g.fillStyle = '#f0e2c4'; g.fillRect(0, 0, 256, 256); for (const [x, y] of [[0, 0], [128, 128]]) { g.fillStyle = '#c8683f'; g.fillRect(x, y, 128, 128); } for (const [x, y] of [[64, 192], [192, 64]]) { g.fillStyle = '#3f7fc4'; for (let i = 0; i < 4; i++) { g.save(); g.translate(x, y); g.rotate(i * Math.PI / 2); g.beginPath(); g.ellipse(0, -26, 11, 24, 0, 0, TAU); g.fill(); g.restore(); } g.fillStyle = '#ffcf4a'; g.beginPath(); g.arc(x, y, 11, 0, TAU); g.fill(); } g.strokeStyle = 'rgba(60,20,20,.25)'; g.lineWidth = 3; for (const k of [0, 128, 256]) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 256); g.moveTo(0, k); g.lineTo(256, k); g.stroke(); } });
  floor.wrapS = floor.wrapT = T3.RepeatWrapping; floor.repeat.set(8, 7);
  const fl = new T3.Mesh(new T3.PlaneGeometry(12, 10.5), patch(new T3.MeshLambertMaterial({ map: floor }), 'plain')); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -3.3); room.add(fl);
  const b = new Build(), R = seeded(25), Pi = Math.PI;
  // pareti e cucina rialzata
  b.wall('#dfa565', 0, 3.2, 4.4, 12, 6.4, { ry: Pi }); for (const s of [-1, 1]) b.wall('#d19656', s * 6, 3.2, -1, 12, 6.4, { ry: -s * Pi / 2 });
  b.box('#b5613a', 0, .24, 3.1, 12, .48, 2.7); b.box('#f0e2c4', 0, .5, 1.78, 12, .07, .12);
  for (let i = 0; i < 24; i++) for (let k = 0; k < 4; k++) b.box((i + k) % 2 ? '#fff6e6' : '#5b9bd0', -5.75 + i * .5, .75 + k * .5, 4.36, .47, .47, .05);
  b.box('#7a4a28', 0, 2.78, 4.33, 12, .12, .14);
  // fornelli, cappa, pentolone
  b.push(-.8, .48, 3.75); b.rbox('#fffaf0', 0, .45, 0, 1.7, .9, .9, .05); b.box('#2a1420', 0, .42, -.46, 1.1, .5, .02); b.box('#ff9a3c', 0, .4, -.475, .9, .32, .01, { glow: 1.1 }); for (let i = 0; i < 4; i++) b.cyl('#d7263d', -.5 + i * .33, .8, -.47, .06, .06, .05, { rx: Pi / 2 }); b.box('#3a3044', 0, .92, 0, 1.7, .05, .9);
  b.cyl('#c9cbda', -.25, 1.2, 0, .46, .44, .55, { d: 22 }); b.tor('#eef0f7', -.25, 1.47, 0, .46, .035, { rx: Pi / 2 }); b.cyl('#c4261d', -.25, 1.45, 0, .43, .43, .04, { glow: .3 }); b.cyl('#c97a3f', .52, 1.04, 0, .3, .26, .2, { d: 18 }); b.cap('#7a4a28', .95, 1.08, -.1, .035, .4, { rz: Pi / 2 });
  b.lathe('#c97a3f', 0, 2.0, .1, [[1.0, 0], [1.0, .12], [.35, .95], [.35, 2.4]], { d: 4, ry: Pi / 4 }); b.lamp('#ffb45a', 0, 1.9, -.6, 5, 1.6, 0); b.pop();
  // mensole con rami e barattoli
  for (const [x, w] of [[1.55, 2.2], [-3.4, 2.2]]) { b.box('#7a4a28', x, 3.3, 4.1, w, .08, .5); for (let i = 0; i < 6; i++) { const X = x - w / 2 + .25 + i * .34; if (i % 2) { b.cyl('#d9ecef', X, 3.53, 4.1, .11, .11, .36); b.cyl(['#e01e37', '#ffcf4a', '#7a9d2c'][i >> 1], X, 3.48, 4.1, .095, .095, .24, { glow: .15 }); b.cyl('#d7263d', X, 3.74, 4.1, .12, .12, .06); } else { b.ball('#c97a3f', X, 3.5, 4.1, .15, .16, .15); b.cyl('#c97a3f', X, 3.66, 4.1, .08, .1, .06); } } for (let i = 0; i < 3; i++) { const X = x - .7 + i * .7; for (let k = 0; k < 5; k++) b.ball(i === 1 ? '#c4261d' : '#fff3e2', X + (k % 2 ? .06 : -.06), 3.12 - k * .13, 3.95, .08, .09, .08, { d: 8 }); } }
  // finestra col Vesuvio
  b.box('#fff3e2', 1.6, 2.0 + .2, 4.33, 1.9, .1, .12); b.push(1.6, 1.65, 4.28); b.box('#fff3e2', 0, 0, 0, 1.7, 1.35, .1); b.box('#1b2c7a', 0, 0, -.06, 1.5, 1.15, .02, { glow: .8 }); b.add(new T3.CircleGeometry(.62, 3, Pi / 2), '#3a3f8f', -.1, -.33, -.08, { ry: Pi, sy: .75, sx: 1.2, glow: .6 }); b.ball('#fff3c4', .45, .3, -.08, .1, .1, .02, { glow: 1.6 }); for (let i = 0; i < 9; i++) b.ball('#ffcf4a', -.62 + i * .155, -.5 + (i % 2) * .05, -.09, .016, .016, .01, { glow: 2.4, d: 5 }); b.box('#fff3e2', 0, 0, -.09, .06, 1.2, .03); b.pop();
  // orologio fermo a un quarto a mezzanotte
  b.push(-3.3, 2.0, 4.25); b.cyl('#7a4a28', 0, 0, 0, .42, .42, .1, { rx: Pi / 2, d: 24 }); b.cyl('#fffaf0', 0, 0, -.06, .35, .35, .04, { rx: Pi / 2, d: 24 }); b.box('#2a1420', .02, .1, -.1, .04, .2, .02); b.box('#2a1420', .13, 0, -.1, .27, .03, .02); b.pop();
  // albero di Natale
  b.push(2.7, 0, .9); b.cyl('#b5613a', 0, .22, 0, .32, .26, .44); for (let i = 0; i < 4; i++) b.cyl(i % 2 ? '#2f7d46' : '#286b3c', 0, .85 + i * .5, 0, .04, .95 - i * .19, .75, { d: 12 }); for (let i = 0; i < 34; i++) { const t = i / 34, a = i * 2.4, r = .92 * (1 - t) + .06; b.ball(BULB[i % 5], Math.cos(a) * r, .58 + t * 2.05, Math.sin(a) * r, .055, .055, .055, { glow: i % 2 ? 2.2 : .4, d: 7 }); } b.ball('#ffe27a', 0, 2.8, 0, .13, .13, .06, { glow: 2.6 }); b.lamp('#ffcf8a', 0, 1.6, -.9, 3.4, 1.1, 1.6); b.pop();
  // lucine e lampadario
  for (let i = 0; i <= 40; i++) { const x = -6 + i * .3; b.ball(BULB[i % 5], x, 4.35 - Math.abs(Math.sin(i * .39)) * .35, 4.2, .06, .075, .06, { glow: 2.2, d: 6 }); }
  b.lamp('#ffd08a', 0, 3.4, -1.2, 8, .8, 0);
  const g = new T3.Mesh(b.geom(.15), MAT.world), h = new T3.Mesh(b.haloGeom(), MAT.halo); room.add(g, h);
  // sedie
  for (const x of [0, 1.3]) room.add(mk(q => { q.rbox('#8a4f2a', x, .52, .18, .8, .08, .7, .03); q.rbox('#8a4f2a', x, 1.28, .56, .8, .22, .07, .03); q.rbox('#8a4f2a', x, .92, .56, .8, .14, .07, .03); for (const s of [-1, 1]) { q.box('#6b3e22', x + s * .36, .72, .56, .07, 1.35, .07); q.box('#6b3e22', x + s * .36, .26, -.1, .07, .52, .07); } }, MAT.world));
  // tavola
  room.add(mk(q => { q.push(.35, 0, -1.42); q.rbox('#fff3e2', 0, .76, 0, 3.7, .1, 1.35, .03); for (let i = 0; i < 13; i++) q.box(i % 2 ? '#d7263d' : '#fff3e2', -1.7 + i * .283, .47, -.665, .284, .58, .03); q.box('#d7263d', 0, .815, 0, 3.6, .012, .3);
    for (const [x, z, k] of [[1.08, .28, 5], [-1.35, .3, 2], [.62, -.42, 3], [-.95, -.45, 7], [1.5, -.35, 1]]) { q.push(x, .9, z, { s: .66 }); FOODS[k][2](q); q.pop(); }
    for (const x of [-.55, .28]) { q.cyl('#fff', x, .93, .42, .035, .035, .26); q.ball('#ffc04a', x, 1.12, .42, .035, .07, .035, { glow: 2.4, d: 8 }); } q.cyl('#2c6b3f', .62, 1.02, .4, .08, .09, .4); q.cyl('#2c6b3f', .62, 1.3, .4, .03, .05, .2); q.box('#fff3d9', .62, 1.0, .31, .12, .15, .01); q.cyl('#e8d9b0', -.62, .9, -.25, .07, .05, .16); q.cyl('#a01c30', -.62, .92, -.25, .062, .055, .1, { glow: .15 }); q.pop(); }, MAT.world));
  // piatto di chi gioca
  plateM = mk(q => plate(q, .5)); foodM = new T3.Mesh(new T3.BufferGeometry(), MAT.actor); room.add(plateM, foodM); plateOff = true; T.geo = FOODS.map(f => mg(f[2])); plateOff = false;
  morsels = Array.from({ length: 14 }, (_, i) => { const m = mk(q => q.ball(['#f2a92c', '#d7452a', '#2f9e4f', '#ffd65c'][i % 4], 0, 0, 0, .07, .06, .07, { d: 7 })); m.visible = false; m.t = 1; room.add(m); return m; });
  dog = makeDog(); room.add(dog.root); askZia = CAST.length && ZIE.map((_, i) => { const z = makeZia(i); z.visible = false; room.add(z); return z; });
}
function makeDog() { // Babà, meticcio
  const R = new T3.Group(), D = { root: R }, A = '#c98a4b', W = '#fff3e2', K = '#6b3e22'; D.body = pivot(R, 0, 0, 0);
  D.body.add(mk(b => { b.ball(A, 0, .36, .12, .27, .33, .31); b.ball(W, 0, .42, -.09, .19, .27, .14); for (const s of [-1, 1]) { b.cap(A, s * .13, .2, -.17, .068, .28); b.ball(W, s * .13, .05, -.21, .085, .06, .11); b.ball(A, s * .24, .16, .18, .12, .16, .2); b.ball(W, s * .25, .05, .02, .08, .06, .13); } b.ball(K, .13, .55, .22, .13, .14, .13); }));
  D.head = pivot(D.body, 0, .76, -.08); D.head.add(mk(b => { b.ball(A, 0, .06, 0, .23, .22, .22); b.ball(W, 0, -.01, -.19, .125, .095, .15); b.ball(W, 0, .14, -.14, .05, .12, .09); b.ball('#1d1218', 0, .045, -.33, .055, .04, .04); eyes(b, .1, -.17, .1, .05); b.box(K, -.1, .2, -.185, .09, .022, .02, { rz: .3 }); b.box(K, .1, .2, -.185, .09, .022, .02, { rz: -.3 }); }));
  D.jaw = pivot(D.head, 0, -.05, -.1); D.jaw.add(mk(b => { b.ball(W, 0, -.03, -.09, .095, .04, .12); b.ball('#e8566a', 0, -.01, -.13, .055, .022, .11); }));
  D.ears = [-1, 1].map(s => { const e = pivot(D.head, s * .19, .17, .02); e.add(mk(b => b.ball(K, s * .04, -.1, 0, .06, .15, .09))); e.s = s; return e; });
  D.tail = pivot(D.body, 0, .22, .4); D.tail.add(mk(b => { b.cap(A, 0, .12, .1, .05, .24, { rx: .7 }); b.ball(W, 0, .25, .2, .06); }));
  D.body.add(mk(b => { b.tor('#d7263d', 0, .6, -.06, .19, .035, { rx: Math.PI / 2 - .2 }); b.ball('#ffcf4a', 0, .55, -.25, .045); })); return D;
}

/* stato e regole */
const cu = (m, f) => CAST[T.cug].fem ? f : m; // chi siede accanto può essere cugino o cugina
// difficoltà: [primo piatto, ultimo piatto]. Tarata con giocatori simulati: vince circa metà di chi ha riflessi medi
const K = { size: [1.3, 2.7], away: [2.2, 1.3], warn: [.5, .3], look: [1.1, 1.8], eat: [5.8, 9.6], fake: [.15, .3], beck: 19, more: .7, clean: 4, pilo: 3, zia: [5, 12] };
const kk = k => lerp(K[k][0], K[k][1], tHard());
const tHard = () => T.n / (MENU.length - 1);
function tableStart() {
  if (!room) makeRoom(); const first = !store.get('tvista', false); store.set('tvista', true);
  Object.assign(G, { state: 'table', mode: 'table', time: 0, panza: 12, vis: 12, score: 0, mult: 1, corno: false, caffe: 0, end: '', speed: 0, dist: 0 });
  Object.assign(T, { n: -1, food: 0, st: 'serve', t: 0, dur: 0, hold: '', lock: false, full: { cane: 0, cugino: 0 }, stuffed: { cane: false, cugino: false }, beck: 0, zie: 0, zieOk: 0, sayCug: 0, hid: 0, dogAte: 0, clean: true, away: 0, angry: 0, asks: [2, 4, 6], ask: null, endT: 0, end: '', shown: false, rot: Math.PI, chew: 0, tut: first ? 0 : 2, zs: [...ZD].sort(() => Math.random() - .5), feed: 0, fly: null, zia: null, snitch: 0 });
  T.cug = who === 0 ? 1 : 0; tableScene(true); for (const e of ['toast', 'hint', 'pop', 'card', 'pw', 'bossbar', 'ask']) $(e).hidden = true; $('hud').classList.add('tav'); card('Assettate!', 'Fai sparire il cibo quando Nonna è girata', `Tieni premuto a destra per ’o cane, a sinistra per ${cu('’o cugino', '’a cugina')}. Lascia prima che ti veda!`); cardT = 3.6; $('cuginoN').textContent = cu('’O cugino', '’A cugina'); T.wait = first ? 3.4 : 2.4; tableHud();
}
function tableScene(on) {
  shiftView(0);
  if (room) room.visible = on; street.visible = sky.visible = !on; for (const [, m] of live) m.visible = !on; for (const x of [ape, table]) x.visible = false; nonnaSay.visible = false;
  if (on) { clearObjs(); heroes.forEach((h, i) => { h.root.visible = i === who || i === T.cug; h.shield.visible = false; }); nonna.root.visible = true; scene.fog.near = 60; scene.fog.far = 200; hemi.color.set('#ffe0b8'); hemi.groundColor.set('#8a5a48'); U.rim.value.set('#ffb070'); U.bend.value.set(0, 0); moon.position.set(-3, 7, -6); shake = 0; }
  else { scene.fog.near = 26; scene.fog.far = 105; moon.position.set(-4, 8, 5); skyS = null; $('hud').classList.remove('tav'); $('eye').style.opacity = 0; $('ask').hidden = true; for (const h of heroes) { h.root.position.set(0, 0, 0); h.body.rotation.set(0, 0, 0); } nonna.head.rotation.y = 0; nonna.root.position.set(1.15, 0, 2); nonna.root.scale.setScalar(1); }
}
function tableHud() { set('clk', 't', Math.min(MENU.length, Math.max(1, T.n + 1)) + '/' + MENU.length); set('sc', 't', Math.floor(G.score).toLocaleString('it-IT')); set('mx', 't', '×' + G.mult); set('belt', 'w', (G.vis / 100).toFixed(3)); set('pz', 't', Math.round(G.panza) + '%'); set('dish', 't', T.n >= 0 && T.n < MENU.length ? FOODS[MENU[T.n]][1] : ''); $('belt').classList.toggle('hot', G.panza >= 70); for (const k of ['cane', 'cugino']) { $(k).classList.toggle('on', T.hold === k); $(k).classList.toggle('no', T.stuffed[k]); set(k, 'w', T.full[k].toFixed(2)); set(k + 'S', 't', T.stuffed[k] ? (k === 'cane' ? 'È sazio' : cu('È sazio', 'È sazia')) : k === 'cane' ? 'Lento ma muto' : 'Veloce ma fa ’a spia'); } }
function go(st, dur) { T.st = st; T.t = 0; T.dur = dur; }
function serve() { T.n++; T.clean = true; if (T.n >= MENU.length) return tableEnd('win'); T.size = kk('size'); T.food = T.size; foodM.geometry = T.geo[MENU[T.n]]; T.fly = 0; go('serve', .95); Snd.play('throw'); tSay(pick(TQ.serve), 1.3); }
function goAway() { go('away', T.tut < 2 ? 3.4 : kk('away') * rnd(.6, 1.4)); }
function tSay(t, d) { nonnaSays(t, d); }
function addPanza(v) { G.panza = clamp(G.panza + v * (FAME[C0.id] || 1), 0, 100); if (G.panza >= 100) tableEnd('burst'); }
function caught() {
  T.beck++; T.clean = false; T.lock = true; G.mult = 1; T.angry = 1; T.food = Math.min(3.4, T.food + K.more); shake = calm ? 0 : .5; buzz([70, 40, 70]); Snd.play('hit'); tSay(pick(TQ.beck), 1.6); toast('T’ha visto!|T’ha vista!'.split('|')[C0.fem ? 1 : 0], 'Doppia porzione', 'bad'); crumbs(0, 1.2, -1.3, ['#ffcf4a', '#d7263d', '#fff3d9'], 16, 3, .1); go('look', 1.9); addPanza(K.beck);
}
function tableEnd(k) { if (T.end) return; T.end = k; G.end = k; G.state = 'tend'; T.endT = 0; T.hold = ''; $('ask').hidden = true; $('hint').hidden = $('card').hidden = true; $('eye').style.opacity = 0; $('hud').classList.add('off'); Snd.muffle(false); if (k === 'win') { Snd.play('five'); Snd.play('bell'); tSay('Mo’ ’o ccafè!', 60); } else { Snd.mode = 'idle'; Snd.play('burst'); } }
function askNow() { const q = T.zs[T.zie % T.zs.length], z = T.zia = askZia[Math.floor(rnd(4))]; z.visible = true; T.ask = { q, flip: rnd() < .5, t: 0 }; go('ask', 6.5); $('aq').textContent = q[0].startsWith('Tuo cugino') ? cu(q[0], 'Tua cugina s’è laureata!') : g(q[0]); const a = [q[1], q[2]]; if (T.ask.flip) a.reverse(); $('a1').textContent = g(a[0]); $('a2').textContent = g(a[1]); $('ask').hidden = false; anim($('ask'), 'in'); Snd.play('kiss'); T.hold = ''; }
function answer(i) { if (T.st !== 'ask' || !T.ask || T.ask.done) return; const ok = i >= 0 && (i === 0) !== T.ask.flip; T.ask.done = true; T.zie++; $('ask').hidden = true; if (ok) { T.zieOk = T.zieOk + 1; G.score += 300 * G.mult; G.panza = Math.max(0, G.panza - K.zia[0]); toast('Zia sistemata!', 'Panza −' + K.zia[0] + '%', 'good'); Snd.play('five'); burst(-1.45, 1.6, .2, '#ffcf4a', 24, 3.5, .3); } else { toast(i < 0 ? 'E che, si’ muto?|E che, si’ muta?'.split('|')[C0.fem ? 1 : 0] : 'Uh Maronna!', 'Magna, ca te passa', 'bad'); Snd.play('hit'); addPanza(K.zia[1]); if (T.end) return; } go('bye', .8); }
function tableStep(dt) {
  G.time += dt; G.vis = lerp(G.vis, G.panza, Math.min(1, dt * 6)); shake = Math.max(0, shake - dt * 1.4); T.angry = Math.max(0, T.angry - dt * .55); T.chew = Math.max(0, T.chew - dt);
  if (T.wait > 0) { T.wait -= dt; if (T.wait <= 0) serve(); tableHud(); return; }
  T.t += dt; const h = tHard(), eating = T.food > 0;
  for (const k of ['cane', 'cugino']) { if (T.hold !== k || T.stuffed[k]) T.full[k] = Math.max(0, T.full[k] - dt * (k === 'cane' ? .15 : .12)); if (T.stuffed[k] && T.full[k] < .4) T.stuffed[k] = false; }
  // nascondere
  const can = T.hold && !T.lock && !T.stuffed[T.hold] && eating && ['away', 'warn', 'look'].includes(T.st); T.act = can ? T.hold : '';
  if (can) {
    const k = T.hold, r = (k === 'cane' ? .5 : .78) * (HIDE[C0.id] || 1) * dt, d = Math.min(r, T.food); T.food -= d; T.hid += d; if (k === 'cane') T.dogAte += d; G.score += d * 260 * G.mult; T.full[k] += dt * (k === 'cane' ? .3 : .42); T.feed -= dt;
    if (T.feed <= 0) { T.feed = .11; const m = morsels.find(m => m.t >= 1); if (m) { m.t = 0; m.k = k; } Snd.play('munch'); }
    if (T.full[k] >= 1) { T.full[k] = 1; T.stuffed[k] = true; toast(k === 'cane' ? 'Babà è sazio!' : cu('Il cugino è sazio!', 'La cugina è sazia!'), k === 'cane' ? cu('Prova col cugino', 'Prova con la cugina') : 'Prova col cane'); Snd.play('burp'); }
    if (k === 'cugino' && T.st === 'away' && T.t > .5 && rnd() < dt * lerp(.16, .34, h)) { go('warn', .6); T.fake = false; T.snitch = 1.4; Snd.play('mm'); }
    if (T.st === 'look' && T.t > .13) return caught();
  }
  T.snitch = Math.max(0, T.snitch - dt);
  if (eating && T.food <= .001 && T.st !== 'serve') { T.food = 0; if (T.clean) { G.mult = Math.min(8, G.mult + 1); G.panza = Math.max(0, G.panza - K.clean); G.score += 200 * G.mult; toast('Piatto pulito!', 'Punti ×' + G.mult + ', panza −' + K.clean + '%', 'good'); Snd.play('five'); } else { toast('Piatto finito', 'Pure troppo'); Snd.play('tok', 2); } T.lock = !!T.hold; T.act = ''; go('done', .9); }
  // Nonna
  if (T.st === 'away' && T.t > T.dur) { T.fake = T.tut >= 2 && T.n > 0 && rnd() < kk('fake'); go('warn', kk('warn') * (T.tut < 2 ? 1.5 : 1)); Snd.play('mm'); if (rnd() < .5) tSay(pick(TQ.warn), .7); if (T.tut === 1) hint(['', 'Lascia! Sta per girarsi!', '!']), T.tut = 2; }
  else if (T.st === 'warn' && T.t > T.dur) { if (T.fake) { tSay(pick(TQ.fake), .9); goAway(); } else { if (T.rel && G.time - T.rel < .24) { G.score += 150 * G.mult; G.panza = Math.max(0, G.panza - K.pilo); toast('Pe’ nu pilo!', 'Panza −' + K.pilo + '%', 'good'); T.rel = 0; } go('look', kk('look') * rnd(.8, 1.25)); Snd.muffle(true); if (rnd() < .4) tSay(pick(TQ.look), 1.1); } }
  else if (T.st === 'look') { if (T.food > 0) { T.chew = .2; T.food = Math.max(.02, T.food - dt * .13); addPanza(dt * kk('eat')); if (T.end) return; T.crunch = (T.crunch || 0) - dt; if (T.crunch <= 0) { T.crunch = .42; Snd.play('munch'); } } if (T.t > T.dur) { Snd.muffle(false); goAway(); } }
  else if (T.st === 'serve' && T.t > T.dur) { P.squash = .2; crumbs(0, .95, -1.35, ['#ffcf4a', '#fff3d9'], 8, 1.6, .06, 1); goAway(); T.dur += .5; if (!T.tut) { T.tut = 1; hint(['', 'Tieni premuto a destra: ’o cane mangia', '']); hintT = 2.8; } }
  else if (T.st === 'done' && T.t > T.dur) { if (T.asks.includes(T.n + 1)) { askNow(); } else serve(); }
  else if (T.st === 'ask' && T.t > T.dur) answer(-1);
  else if (T.st === 'bye' && T.t > T.dur) { if (T.zia) T.zia.visible = false; T.zia = null; serve(); }
  if (T.st === 'ask') $('ask').style.setProperty('--v', clamp(1 - T.t / T.dur, 0, 1));
  if (!T.end) tableHud();
}
function press(k) { if (G.state !== 'table') return; T.hold = k; if (!T.lock) T.rel = 0; }
function release() { if (T.hold && !T.lock && T.st === 'warn' && !T.fake) T.rel = G.time; T.hold = ''; T.lock = false; }

/* pose */
function sit(C, x, f, o = {}) {
  const t = G.time, R = C.root, sq = o.squash || 0, big = o.big || 1; R.position.set(x, 0, .12); R.rotation.set(0, o.ry || 0, 0); R.visible = true; C.body.rotation.set(o.lean || 0, 0, o.roll || 0); C.body.scale.set(1, 1, 1); C.body.position.set(0, .12 + f * .1 + Math.sin(t * 2.2 + x) * .012 + (o.y || 0), 0);
  C.torso.scale.set(C.girth * lerp(1, 2.05, f) * (1 + sq * .3) * big, lerp(1, 1.32, f) * (1 - sq * .3) * lerp(1, big, .5), C.girth * lerp(1, 2.0, f) * (1 + sq * .3) * big); C.torso.position.set(0, .88 + f * .03, 0); C.skin.position.y = lerp(-.12, -.235, f); C.head.scale.setScalar(1 + f * .13); C.neck.position.y = 1.22 + f * .06 + (big - 1) * .3; const sp = f * .27 + (C.girth - 1) * .28;
  C.arms.forEach(a => { a.a.position.x = a.s * (.27 + sp); const w = o.arm && o.arm[a.s]; a.a.rotation.set(...(w ? w[0] : [.75, 0, a.s * .3])); a.f.rotation.set(...(w ? w[1] : [.95, 0, a.s * -.3])); }); C.legs.forEach(l => { l.a.position.x = l.s * (.13 + f * .09); l.a.rotation.set(1.45, 0, 0); l.f.rotation.set(-1.4, 0, 0); });
  C.head.rotation.set(o.hx || 0, o.hy || 0, o.hz || 0); C.hat.rotation.set(-.35, Math.sin(t * 2 + x) * .12, 0); C.cape.position.z = .2 + f * .16; const a = C.cape.geometry.attributes.position, p = C.cape0; for (let i = 0; i < a.count; i++) { const d = -p[i * 3 + 1]; a.setXYZ(i, p[i * 3], -d, d * .12); } a.needsUpdate = true;
}
function tableDraw(dt) {
  nb = nr = 0; const t = G.time, end = G.state === 'tend', win = T.end === 'win', f = G.vis / 100, warnK = T.st === 'warn' ? Math.min(1, T.t / .16) : 0, look = T.st === 'look' && !end; P.squash = lerp(P.squash, 0, Math.min(1, dt * 9));
  // Nonna ai fornelli o girata
  const target = end ? 0 : look ? 0 : T.st === 'warn' ? Math.PI * lerp(1, .62, warnK) : T.st === 'serve' && T.t < .5 ? .3 : T.st === 'ask' || T.st === 'bye' ? .5 : Math.PI; T.rot = lerp(T.rot, target, Math.min(1, dt * (look ? 22 : 11)));
  nonna.root.visible = true; nonna.root.position.set(-.8, .5, 2.75 - T.angry * .35 - (look ? .15 : 0)); nonna.root.scale.setScalar(1.12); nonna.root.rotation.y = T.rot; animNonna(nonna, dt, 'stand'); nonna.body.rotation.x = look ? -.16 - T.angry * .12 : 0; const away = T.rot > 2; if (away) { nonna.arms[1].a.rotation.set(1.35, 0, -.15 + Math.sin(t * 5) * .25); nonna.arms[0].a.rotation.set(.9, 0, .5); } else if (look && !T.angry) { nonna.arms[0].a.rotation.set(.35, 0, -.9); nonna.arms[1].a.rotation.set(1.9, 0, .2); } nonna.head.rotation.y = T.st === 'warn' ? -.5 * warnK : 0;
  if (away && rnd() < .25) spark(-1.05 + rnd(-.3, .3), 2.1, 3.7, rnd(-.1, .1), rnd(.4, .9), 0, '#8a7a88', 1.1, .7);
  // chi gioca
  const big = T.end === 'burst' ? lerp(1, 1.5, smooth(T.endT / .9)) * (1 + Math.sin(T.endT * 22) * .04 * Math.max(0, 1 - T.endT)) : 1, act = T.act && !end; let arm = null, hx = 0, hy = 0, y = 0;
  if (win) { arm = {}; for (const s of [-1, 1]) arm[s] = [[0, 0, s * (2.6 + Math.sin(t * 11) * .2)], [0, 0, 0]]; y = Math.abs(Math.sin(t * 6)) * .16; }
  else if (act) { const s = T.act === 'cane' ? -1 : 1; arm = { [s]: [[.75, 0, s * (1.0 + Math.sin(t * 24) * .22)], [.25, 0, 0]] }; hy = s * -.18 + Math.sin(t * 7) * .1; hx = -.12; }
  else if (T.chew > 0) { const k = (Math.sin(t * 9) + 1) / 2; arm = { 1: [[lerp(.8, 1.35, k), 0, -.15], [lerp(.8, 2.0, k), 0, -.5]] }; hx = .1 + Math.sin(t * 18) * .05; }
  else if (T.st === 'ask') hy = .5;
  sit(hero, 0, f, { squash: P.squash, big, arm, hx, hy, y }); blob(0, .1, 1.7); blob(1.3, .1, 1.5); blob(.35, -1.4, 4.6, 2.2);
  // il cugino
  const cf = .12 + T.full.cugino * .5, ce = T.act === 'cugino' && !end, spy = T.snitch > 0; sit(heroes[T.cug], 1.3, cf, { ry: -.18, hx: ce ? .1 + Math.sin(t * 20) * .07 : 0, hy: spy ? -.9 : ce ? .35 : Math.sin(t * .7) * .3, arm: spy ? { '-1': [[1.2, 0, -1.9], [.2, 0, 0]] } : null }); if (T.snitch > 1.36) { cugSay('Nonnaaa! Guarda!'); }
  // Babà
  const eat = T.act === 'cane' && !end; dog.root.position.set(aspect < .8 ? -.98 : -1.75, 0, -2.45); dog.root.rotation.y = aspect < .8 ? -.25 : -.45; dog.root.scale.setScalar(1.05); dog.body.scale.set(1 + T.full.cane * .32, 1, 1 + T.full.cane * .22); dog.body.position.y = eat ? Math.abs(Math.sin(t * 13)) * .05 : 0; dog.tail.rotation.y = Math.sin(t * (eat ? 26 : T.stuffed.cane ? 2 : 9)) * .7; dog.head.rotation.set(T.stuffed.cane ? -.25 : eat ? .28 + Math.sin(t * 20) * .1 : .12, T.stuffed.cane ? 0 : -.35, T.stuffed.cane ? Math.sin(t * 2) * .12 : 0); dog.jaw.rotation.x = eat ? -.25 - Math.abs(Math.sin(t * 18)) * .45 : -.12 - Math.abs(Math.sin(t * 5)) * .1; dog.ears.forEach(e => e.rotation.z = e.s * (.12 + Math.abs(Math.sin(t * (eat ? 13 : 2))) * .3)); blob(dog.root.position.x, -2.4, 1.2);
  // piatto
  let px = 0, py = .97, pz = -1.38, sc = 1.02; if (T.st === 'serve') { const k = clamp(T.t / .62, 0, 1); px = lerp(-.8, 0, k); pz = lerp(2.3, -1.38, k); py = lerp(2.0, .97, k) + Math.sin(k * Math.PI) * 1.5; const w = clamp((T.t - .62) / .25, 0, 1); sc *= 1 + Math.sin(w * Math.PI) * .16; }
  const vis = T.n >= 0 && T.n < MENU.length && T.st !== 'ask' && T.st !== 'bye' && !win && !(T.st === 'done' && T.t > .6); plateM.visible = vis; foodM.visible = vis && T.food > .03; plateM.position.set(px, py, pz); plateM.scale.setScalar(sc); const fs = Math.cbrt(Math.min(3.4, T.food) / 1.25) * sc; foodM.position.set(px, py + (fs - 1) * .02, pz); foodM.scale.set(fs * 1.05, fs * lerp(.8, 1.15, clamp(T.food / 1.6, 0, 1)), fs * 1.05); plateM.rotation.y = foodM.rotation.y = T.st === 'serve' ? T.t * 6 : 0;
  for (const m of morsels) { if (m.t >= 1) { m.visible = false; continue; } m.t += dt * 3; const d = m.k === 'cane', k = Math.min(1, m.t), ex = d ? dog.root.position.x + .06 : 1.26, ey = d ? .72 : 1.42, ez = d ? -2.8 : -.2; m.visible = true; m.position.set(lerp(0, ex, k), lerp(1.05, ey, k) + Math.sin(k * Math.PI) * .5, lerp(-1.4, ez, k)); m.rotation.set(t * 9, t * 7, 0); }
  // la zia che chiede
  if (T.zia) { const z = T.zia, k = T.st === 'bye' ? 1 - smooth(T.t / .6) : smooth(T.t / .4), a = t; z.position.set(lerp(-3.4, -1.3, k), Math.abs(Math.sin(a * 5)) * .05, -.1); z.rotation.set(0, Math.PI - .35, Math.sin(a * 4) * .05); z.arms.forEach(A => A.rotation.set(-1.0 + Math.sin(a * 5) * .15, 0, A.s * .5)); blob(z.position.x, -.1, 1.5); }
  if (nonnaSay.visible) { sayT -= dt; if (sayT <= 0) nonnaSay.visible = false; if (T.sayCug > 0) nonnaSay.position.set(aspect < .8 ? .72 : 1.2, 2.2, -.3); else nonnaSay.position.set(aspect < .8 ? -.45 : -.8, 2.5, 2.2); nonnaSay.scale.setScalar(T.sayCug > 0 ? .75 : 1); nonnaSay.quaternion.copy(cam.quaternion); } T.sayCug = Math.max(0, (T.sayCug || 0) - dt);
  $('eye').style.opacity = look ? .95 : T.st === 'warn' && !end ? .4 * warnK : 0; $('eye').classList.toggle('w', T.st === 'warn');
  // camera
  const pt = aspect < .8, z = pt ? lerp(-9.5, -7.6, clamp((aspect - .45) / .25, 0, 1)) : -6.3; cam.position.set(Math.sin(t * .3) * .12 + (end ? Math.sin(t * .5) * .4 : 0), pt ? 3.0 : 2.7, z + (end ? 1 : 0)); if (shake > 0) { cam.position.x += rnd(-1, 1) * shake * .2; cam.position.y += rnd(-1, 1) * shake * .2; } const low = !pt && innerHeight < 560, fv = pt ? 44 : low ? 46 : 40; if (cam.fov !== fv) { cam.fov = fv; cam.updateProjectionMatrix(); } cam.lookAt(pt ? .12 : 0, pt ? (end ? lerp(1.32, -.05, smooth((T.endT - 1.2) / 1.6)) : 1.32) : low ? 1.55 : 1.4, 0);
  particles(dt);
}
function cugSay(t) { if (T.sayCug > 0) return; nonnaSays(t, 1.2); T.sayCug = 1.2; }
function tableFrame(dt) {
  if (G.state === 'table') tableStep(dt);
  else { const e = T.endT; T.endT += dt; G.time += dt; shake = Math.max(0, shake - dt * 1.4); if (T.end === 'burst') { G.vis = lerp(G.vis, 100, dt * 5); if (e < .95 && T.endT >= .95) { shake = calm ? 0 : .7; crumbs(0, 1.1, -.6, ['#ffcf4a', '#fff3d9', '#d7263d', '#fff'], 60, 6, .12, 3); burst(0, 1.1, -.6, '#ffcf4a', 60, 7, .45); buzz(180); tSay('E ’a frutta secca?!', 60); } } else if (rnd() < dt * 7) crumbs(rnd(-2, 2), 3.6, rnd(-1.5, .5), BULB, 10, 2, .1, 0); if (!T.shown && T.endT > 2.7) { T.shown = true; tableBill(); } }
  tableDraw(dt); timers(dt);
}
const RANKT = [[15, 'Fantasma d’ ’a tavulata'], [35, 'Mano lesta, faccia tosta'], [60, 'Complice d’ ’o cane'], [85, 'Ha salvato la faccia, non la cinta'], [101, 'Miracolato di Natale|Miracolata di Natale']];
function tableBill() {
  const w = T.end === 'win', f = Math.round(G.panza), bonus = w ? 3000 + (100 - f) * 50 : 0; fillBill({ w, tot: Math.floor(G.score) + bonus, key: 'bestT', title: w ? 'Te si’ aizato!|Te si’ aizata!' : 'Aggia scuppià!', sub: w ? RANKT.find(r => f <= r[0])[1] : `Hai ceduto al piatto ${T.n + 1} di ${MENU.length}. Babà ti ringrazia.`,
    lines: [['Piatti superati', (w ? MENU.length : T.n) + ' su ' + MENU.length], ['Mangiato da Babà', Math.round(T.dogAte / Math.max(.01, T.hid) * 100) + '%'], ['Volte che Nonna t’ha visto|Volte che Nonna t’ha vista', T.beck], ['Zie sistemate', T.zieOk + ' su ' + T.zie], ['Panza finale', f + '%'], ...(w ? [['Mancia di Nonna', '+' + bonus.toLocaleString('it-IT')]] : [])], note: w ? 'Nonna crede che hai mangiato tutto. Domani raddoppia.' : 'Coperto, pane e sensi di colpa inclusi.' });
}
function tableInit() {
  const el = $('stage'), side = e => e.clientX < innerWidth / 2 ? 'cugino' : 'cane'; let id = null;
  el.addEventListener('pointerdown', e => { if (G.state !== 'table' || e.target.closest('button')) return; id = e.pointerId; press(side(e)); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === id) { id = null; release(); } }); addEventListener('blur', release);
  addEventListener('keydown', e => { if (G.state !== 'table' || e.repeat) return; if (T.st === 'ask') { if (e.key === '1') answer(0); if (e.key === '2') answer(1); return; } const k = { ArrowLeft: 'cugino', a: 'cugino', ArrowRight: 'cane', d: 'cane', ' ': 'cane' }[e.key]; if (k && !e.target.closest?.('button')) { e.preventDefault(); press(k); } });
  addEventListener('keyup', e => { if (['ArrowLeft', 'ArrowRight', ' ', 'a', 'd'].includes(e.key)) release(); });
  $('a1').onclick = () => answer(0); $('a2').onclick = () => answer(1); $('table').onclick = () => start('table');
}
