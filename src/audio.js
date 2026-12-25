/* ───────────────────────── AUDIO: tarantella originale e rumori, tutto sintetizzato ───────────────────────── */
const Snd = {
  ac: null, music: true, fx: true, step: 0, next: 0, tempo: 1, mode: 'idle', up: 0,
  init() { if (this.ac) { this.ac.resume(); return; } try { const A = this.ac = new (window.AudioContext || window.webkitAudioContext)(); const c = A.createDynamicsCompressor(); c.connect(A.destination); this.mb = A.createGain(); this.lp = A.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 9000; this.mb.connect(this.lp); this.lp.connect(c); this.sb = A.createGain(); this.sb.gain.value = .8; this.sb.connect(c); this.vol();
    const n = this.noise = A.createBuffer(1, A.sampleRate, A.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.next = A.currentTime + .1; setInterval(() => this.pump(), 60); } catch (e) { this.ac = null; } },
  vol() { if (this.ac) { this.mb.gain.value = this.music ? .42 : 0; this.sb.gain.value = this.fx ? .8 : 0; } },
  muffle(on) { if (this.ac) this.lp.frequency.setTargetAtTime(on ? 480 : 9000, this.ac.currentTime, .15); },
  // melodia in 6/8: gradi in semitoni sopra il la3; null = legato
  A: [[0, 3, 7, 7, 5, 3], [2, null, 7, 5, 3, 2], [3, 2, 0, -1, 0, 2], [0, null, null, -5, null, null], [5, 8, 12, 12, 10, 8], [7, null, 3, 0, 3, 7], [8, 7, 5, 4, 5, 2], [0, null, null, 0, 4, 7]],
  B: [[15, 14, 12, 10, 12, 14], [10, null, 7, 7, 8, 10], [12, 10, 8, 7, 8, 10], [7, null, null, 4, 5, 7], [8, 7, 8, 12, 8, 7], [15, 14, 12, 10, 8, 7], [8, 5, 2, 11, 7, 4], [0, 7, 3, 0, null, null]],
  chA: [[0, 3, 7], [-5, -1, 2], [0, 3, 7], [0, 3, 7], [5, 8, 12], [0, 3, 7], [-5, -1, 2], [0, 3, 7]], chB: [[3, 7, 10], [-2, 2, 5], [0, 3, 7], [-5, -1, 2], [-4, 0, 3], [3, 7, 10], [-5, -1, 2], [0, 3, 7]],
  hz(n) { return 220 * 2 ** ((n + this.up) / 12); },
  tone(type, f, t, d, v, out = this.mb, f2) { const A = this.ac, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); return o; },
  hiss(t, d, v, f = 7000, type = 'highpass', out = this.mb, q = 1) { const A = this.ac, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = this.noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + d); return b; },
  pump() { if (!this.ac || this.ac.state !== 'running' || document.hidden) return; const now = this.ac.currentTime; if (this.next < now) this.next = now + .05; if (this.mode === 'idle') return;
    while (this.next < now + .22) { this.note(this.step++, this.next); this.next += 60 / (128 * 3 * this.tempo); } },
  note(n, t) { const e = n % 6, bar = (n / 6 | 0) % 32, B = bar >= 16 && bar < 24, k = bar % 8, mel = (B ? this.B : this.A)[k][e], ch = (B ? this.chB : this.chA)[k], full = this.mode === 'run';
    if (mel !== null) { const f = this.hz(mel + 12); this.tone('triangle', f, t, .34, .30); this.tone('sawtooth', f * 1.004, t, .16, .07); this.tone('square', f * 2, t, .06, .03); if (e === 0 || (B && e === 3)) { this.tone('triangle', f * .995, t + .055, .2, .16); this.tone('triangle', f, t + .105, .2, .13); } if (full && bar >= 8) this.tone('triangle', this.hz(mel + 12 - (ch.includes(mel - 4) ? 4 : 3)), t, .2, .07); }
    if (e % 3 === 0) { this.tone('triangle', this.hz(ch[e ? 2 : 0] - 12), t, .3, .42); this.tone('sine', this.hz(ch[0] - 24), t, .22, .3); }
    else for (const c of ch) { this.tone('sawtooth', this.hz(c), t, .1, .028); this.tone('square', this.hz(c) * 1.003, t, .08, .018); }
    if (full) { this.hiss(t, e % 3 === 0 ? .11 : .05, [.2, .06, .1, .17, .06, .12][e], 6500); if (e === 0) this.tone('sine', 150, t, .16, .5, this.mb, 48); if (e === 3 && bar % 2) this.hiss(t, .1, .18, 1800, 'bandpass'); } },
  play(k, a = 0) { if (!this.ac || !this.fx || this.ac.state !== 'running') return; const t = this.ac.currentTime, o = this.sb, T = (ty, f, d, v, f2, dt = 0) => this.tone(ty, f, t + dt, d, v, o, f2);
    if (k === 'jump') { T('sine', 260, .18, .25, 620); this.hiss(t, .15, .12, 1500, 'bandpass', o); }
    else if (k === 'slide') { const b = this.hiss(t, .4, .3, 900, 'bandpass', o); b.frequency.exponentialRampToValueAtTime(2600, t + .35); }
    else if (k === 'lane') this.hiss(t, .1, .1, 2200, 'bandpass', o);
    else if (k === 'tok') { const f = [523, 587, 659, 784, 880][a % 5]; T('triangle', f, .16, .28); T('sine', f * 2, .25, .14, 0, .04); }
    else if (k === 'five') [523, 659, 784, 1047, 1319].forEach((f, i) => { T('triangle', f, .3, .28, 0, i * .06); T('sine', f * 2, .25, .1, 0, i * .06); });
    else if (k === 'mm') { T('triangle', 196, .22, .3, 262); T('sine', 392, .18, .12, 523); }
    else if (k === 'munch') this.hiss(t, .06, .3, 800 + Math.random() * 500, 'bandpass', o, 3);
    else if (k === 'eat') { for (let i = 0; i < 3; i++) this.hiss(t + i * .1, .07, .5, 700 + i * 250, 'bandpass', o, 3); T('sine', 330, .16, .4, 90, .3); T('sawtooth', 90, .14, .12, 60, .02); }
    else if (k === 'burp') { const A = this.ac, m = A.createOscillator(), g = A.createGain(), f = A.createBiquadFilter(), v = A.createGain(), l = A.createOscillator(), lg = A.createGain(); m.type = 'sawtooth'; m.frequency.setValueAtTime(105, t); m.frequency.linearRampToValueAtTime(135, t + .15); m.frequency.exponentialRampToValueAtTime(58, t + .85); l.type = 'square'; l.frequency.value = 27; lg.gain.value = 28; l.connect(lg); lg.connect(m.frequency); f.type = 'bandpass'; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(850, t + .2); f.frequency.linearRampToValueAtTime(300, t + .85); f.Q.value = 2.2; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1.5, t + .05); v.gain.setValueAtTime(1.4, t + .55); v.gain.exponentialRampToValueAtTime(.001, t + .9); m.connect(f); f.connect(v); v.connect(o); m.start(t); l.start(t); m.stop(t + .95); l.stop(t + .95); }
    else if (k === 'power') [440, 554, 659, 880].forEach((f, i) => T('square', f, .14, .1, f * 1.02, i * .055));
    else if (k === 'hit') { T('square', 170, .22, .3, 50); this.hiss(t, .25, .5, 500, 'lowpass', o); }
    else if (k === 'smash') { this.hiss(t, .3, .5, 1800, 'bandpass', o); T('triangle', 900, .1, .15, 300); }
    else if (k === 'kiss') { this.hiss(t, .05, .5, 3500, 'bandpass', o, 4); T('sine', 900, .08, .35, 2100); T('sine', 1300, .07, .3, 2600, .16); }
    else if (k === 'horn') { for (const d of [0, .2]) { T('square', 415, .14, .14, 0, d); T('square', 523, .14, .12, 0, d); } }
    else if (k === 'throw') T('sine', 700, .3, .2, 240);
    else if (k === 'boom') { this.hiss(t, .7, .5, 420, 'lowpass', o); T('sine', 120, .4, .5, 35); this.hiss(t + .15, .5, .1, 5000, 'highpass', o); }
    else if (k === 'burst') { T('sawtooth', 70, .9, .3, 330); this.hiss(t + .85, .6, .9, 700, 'lowpass', o); T('sine', 200, .6, .6, 30, .85); }
    else if (k === 'bell') for (let i = 0; i < 6; i++) { T('sine', i % 2 ? 392 : 523, 1.5, .28, 0, i * .55); T('sine', (i % 2 ? 392 : 523) * 2.76, .8, .1, 0, i * .55); }
    else if (k === 'lose') [392, 370, 349, 262].forEach((f, i) => { T('sawtooth', f, i === 3 ? .9 : .26, .16, f * .96, i * .27); T('square', f / 2, i === 3 ? .9 : .26, .1, f * .48, i * .27); }); },
};
