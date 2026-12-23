// The neon scene behind christianwerner.net. Plain JavaScript, no libraries, no build step.
const PACE = 1;   // pen speed: 0.5 is half as fast, 2 is twice as fast
const MESH = 1;   // brightness of the mesh landscape: 0 hides it

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, mod = (a, n) => ((a % n) + n) % n;
const RAD = 640, AROUND = RAD * TAU; // the round wall
const EVERY = [{ name: 'Work', ink: [255, 78, 160] }, { name: 'Research', ink: [255, 112, 84] }, { name: 'Projects', ink: [178, 108, 255] }, { name: 'Personal', ink: [70, 238, 205] }, { name: 'Contact', ink: [255, 190, 72] }];
const TOPICS = EVERY.filter(t => !document.getElementById(t.name.toLowerCase()).hidden), spot = name => TOPICS.findIndex(t => t.name === name); // a topic is left out when its section in index.html says "hidden"
// One closed line, unrolled: x runs along the wall, y = 0 is the ground, up is negative.
// Every point knows what it belongs to: a topic (0 to 4) or -1 for the thread in between.
function build() {
  const p = [], tag = [], soft = []; let now = -1, faint = 0, T = [0, 0, 0, 1]; const add = (x, y) => { p.push([x, y]); tag.push(now); soft.push(faint); };
  const set = (from, x, y, size) => { T = [from, x, y, size]; }, W = (x, y) => [T[1] + (x - T[0]) * T[3], T[2] + y * T[3]], put = (x, y) => add(...W(x, y));
  const to = (...q) => { for (const [x, y] of q) put(x, y); }, arc = (cx, cy, rx, ry, a, b, n = 48) => { for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; put(cx + rx * cos(t), cy + ry * sin(t)); } };
  const link = pts => { const q = [p[p.length - 1], ...pts], g = i => q[Math.max(0, Math.min(q.length - 1, i))];
    for (let i = 0; i < q.length - 1; i++) for (let j = 1; j <= 12; j++) { const t = j / 12, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), f = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); add(f(0), f(1)); } };
  const arc2 = (cx, cy, rx, ry, a, b, n) => { for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; add(cx + rx * cos(t), cy + ry * sin(t)); } };
  const curve = pts => link(pts.map(q => W(q[0], q[1]))), H = Math.PI / 2;
  // Work: a satellite
  now = spot('Work'); set(830, -190, 80, .95); to([830, -330], [830, -400], [950, -360], [950, -290], [830, -330]);
  for (let k = 1; k <= 4; k++) to([830 + k * 24, k % 2 ? -400 + k * 8 : -330 + k * 8], [830 + k * 24, k % 2 ? -330 + k * 8 : -400 + k * 8]);
  to([950, -290], [950, -325], [985, -313], [985, -390], [1075, -390], [1075, -240], [985, -240], [985, -313], [985, -240], [1010, -240]);
  arc(1030, -200, 48, 20, Math.PI * 1.35, Math.PI * 1.35 + TAU, 36); curve([[1030, -170], [1078, -195]]); to([1075, -240], [1075, -300], [1110, -288], [1110, -350], [1230, -310], [1230, -240], [1110, -280]);
  for (let k = 1; k <= 4; k++) to([1110 + k * 24, k % 2 ? -272 + (k - 1) * 9 : -342 + k * 8], [1110 + k * 24, k % 2 ? -342 + k * 8 : -272 + (k - 1) * 9]);
  // its signal reaches the ground
  now = -1; link([[220, -140], [256, -62], [292, -44]]); for (let i = 1; i <= 130; i++) { const t = i / 130; add(292 + t * 220, -44 - 34 * sin(t * Math.PI) ** 2 * sin(t * TAU * 6)); }
  // Research: the Earth
  link([[590, -46], [690, -14], [804, -30]]); now = spot('Research'); const Y = -190, R = 160, C = 804;
  arc2(C, Y, R, R, H, H - TAU, 90); arc2(C, Y, 105, R, H, H - TAU, 70); arc2(C, Y, 38, R, H, H - TAU, 60); arc2(C, Y, R, R, H, 0, 24); arc2(C, Y, R, 40, 0, TAU, 70);
  // a temperature curve, climbing
  now = -1; link([[1004, -172], [1030, -70], [1072, -16]]); for (const q of [[1095, -32], [1118, -18], [1142, -46], [1166, -30], [1192, -68], [1214, -52], [1244, -104], [1264, -86], [1300, -146]]) add(...q); if (spot('Projects') >= 0) link([[1340, -160], [1380, -110], [1400, -70], [1438, -80]]);
  // Projects: a terminal window and a gear
  if (spot('Projects') >= 0) { now = spot('Projects'); set(0, 1438, -80, 1); to([0, -200], [290, -200], [290, -56], [290, -160], [0, -160], [0, 0]); faint = 1; to([48, -122]); faint = 0; to([95, -84], [48, -46]); faint = 1; to([112, -46]); faint = 0; to([178, -46]); faint = 1; to([0, 0]); faint = 0; to([250, 0]);
  for (let j = 0; j < 8; j++) for (const [d, r] of [[8, 40], [13, 54], [32, 54], [37, 40]]) { const a = Math.PI + (j * 45 + d) * Math.PI / 180; put(290 + r * cos(a), r * sin(a)); }
  to([250, 0], [274, 0]); arc(290, 0, 16, 16, Math.PI, Math.PI * 4, 40); to([330, 0]);
  now = -1; link([[1830, -76], [1890, -14], [2060, 0], [2220, 0], [2326, -4]]); }
  else link([[1400, -176], [1600, -150], [1840, -60], [2080, -14], [2326, -4]]);
  // Personal: a face in profile, then a spiral thought
  now = spot('Personal'); set(2945, 2286, 5, .88); curve([[3090, -40], [3105, -95], [3128, -112], [3180, -108], [3196, -128], [3188, -146], [3202, -158], [3192, -170], [3204, -184], [3196, -202], [3232, -216], [3212, -262], [3196, -292], [3204, -330], [3180, -392], [3110, -432], [3020, -425], [2955, -370], [2945, -300], [2975, -235], [2970, -170]]);
  curve([[2985, -215], [3010, -262]]); for (let i = 0; i <= 110; i++) { const t = i / 110, a = Math.PI + t * TAU * 3; put(3085 + 75 * (1 - t) * cos(a), -310 + 62 * (1 - t) * sin(a)); }
  now = -1; curve([[3098, -240], [3060, -100], [3140, -10], [3215, 0]]); link([[2620, -6], [2760, -96], [2880, -70]]);
  // Contact: a paper plane with a loop in its wake
  set(3930, 3016, -67, .56); link([[2970, -14], [3040, -50], W(4040, -110)]); now = spot('Contact'); curve([[4110, -250], [4030, -310], [3970, -230], [4060, -140], [4240, -190], [4400, -262]]);
  to([4360, -330], [4640, -330], [4420, -215], [4400, -262], [4640, -330], [4440, -262], [4420, -215], [4470, -240], [4540, -190], [4640, -330]);
  // one long swoop round the back, into the satellite again
  now = -1; link([[3462, -246], [3530, -160], [3610, -52], [3690, -40], [3764, -130], [AROUND - 190, -233.5]]);
  // spread the topics that are shown evenly around the wall
  const mid = TOPICS.map((_, k) => { const x = p.filter((_, i) => tag[i] === k).map(q => q[0]); return (Math.min(...x) + Math.max(...x)) / 2; }), move = mid.map((c, k) => k * AROUND / TOPICS.length - c + mid[0]); move.push(0);
  for (let i = 0, k = 0; i < p.length;) { if (tag[i] >= 0) { k = tag[i]; p[i++][0] += move[k]; continue; } let j = i, run = [0]; while (j < p.length && tag[j] < 0) { run.push(run[run.length - 1] + Math.hypot(p[j][0] - (j > i ? p[j - 1][0] : p[j][0]), p[j][1] - (j > i ? p[j - 1][1] : p[j][1]))); j++; } for (let n = i; n < j; n++) p[n][0] += move[k] + (move[k + 1] - move[k]) * run[n - i + 1] / run[run.length - 1]; i = j; }
  // long straight strokes need points along the way, or they would cut through the curved wall
  const P = [p[0]], G = [0], D = [0]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 16)); for (let j = 1; j <= n; j++) { P.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); G.push(tag[i]); D.push(soft[i]); } }
  return { P, G, D };
}
// Nothing sits on a perfect circle: each drawing hangs nearer or farther, higher or lower, and sways a little.
const HANG = [{ out: 20, up: 8 }, { out: 150, up: 34 }, { out: -70, up: -14 }, { out: 90, up: 12 }, { out: -30, up: 44 }];
const WHITE = a => `rgba(226,232,244,${a.toFixed(3)})`, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
const TAIL = 210; // how much of the pen's path glows behind it between two drawings
class Scene {
  constructor() {
    this.state = { i: 0, shown: 0 };
    this.t = 0; this.yaw = 0; this.vy = 0; this.back = .42; this.eye = -190; this.focus = -1; this.fw = 0; this.free = 0; this.q = 2; this.cost = 0; this.pg = 1; this.cool = 0; this.sp = 0; this.on = 0; this.scr = [];
    this.root = document.body; this.fg = document.getElementById('line'); this.bg = document.getElementById('ground'); this.panels = [...document.querySelectorAll('.story:not([hidden])')]; this.keys = this.panels.map(p => document.querySelector('nav a[href="#' + p.id + '"]')); document.querySelectorAll('nav a').forEach(a => { a.hidden = !this.keys.includes(a); });
    this.onWheel = e => { const n = performance.now(); if (n < this.cool || Math.abs(e.deltaY) + Math.abs(e.deltaX) < 6) return; this.cool = n + 900; this.step(e.deltaY + e.deltaX > 0 ? 1 : -1); };
    this.onDown = e => { this.grab = e.clientX; };
    this.onUp = e => { if (e.target.closest('button,a,.story') || this.grab == null) return; const d = e.clientX - this.grab; this.grab = null; if (Math.abs(d) > 40) return this.step(d < 0 ? 1 : -1); const k = this.hit(e); if (k >= 0) this.pick(k); else this.release(0); };
    this.hold = () => { this.free = 0; }; this.letGo = () => { if (!this.pin) this.release(1.2); }; this.stay = () => { this.pin = true; };
  }
  step(d) { this.pick(mod(this.state.i + d, TOPICS.length)); }
  // Turn to this topic the short way round, finish its drawing, and unfold its story beside it.
  look(k) {
    this.free = 0; if (this.focus === k) return; this.focus = k; const b = this.box[k]; this.hp = this.lum[b.i0] > .8 && this.lum[b.i1] > .8 ? 1 : 0; this.sp = 0;
    this.setState({ i: k, shown: k }); if (this.still) this.settle();
  }
  // Let go: the pen carries on from the drawing you were looking at, so the view never turns back.
  release(wait) { const k = this.focus; if (k < 0) return; if (wait) { this.free = this.t + wait; return; } this.focus = -1; this.pin = false; this.free = 0; if (location.hash) history.replaceState(null, '', location.pathname + location.search); if (this.still) return this.settle(); const b = this.box[k]; this.s = b.b - 2 + Math.max(1, Math.floor(this.s / this.len)) * this.len; this.rest = .9; }
  near(x) { const a = x / RAD; return a + Math.round((this.yaw - a) / TAU) * TAU; }
  hit(e) { return this.scr.findIndex(b => b && e.clientX > b[0] - 16 && e.clientX < b[1] + 16 && e.clientY > b[2] - 16 && e.clientY < b[3] + 16); }
  settle() { const k = this.focus >= 0 ? this.focus : this.state.i; this.s = this.len * 1.999; this.sp = 99; this.yaw = this.near(this.box[k].c); this.draw(0, true); }
  begin() {
    const { P, G, D } = build(), n = P.length; this.P = P; this.G = G; this.D = D; this.cum = [0]; for (let i = 1; i < n; i++) this.cum.push(this.cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); this.len = this.cum[n - 1];
    this.box = TOPICS.map((_, k) => { const i0 = G.indexOf(k), i1 = G.lastIndexOf(k), q = P.slice(i0, i1 + 1), X = q.map(v => v[0]), Y = q.map(v => v[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y); return { i0, i1, a: this.cum[i0], b: this.cum[i1], x0, x1, y0, y1, c: (x0 + x1) / 2, m: (y0 + y1) / 2 }; });
    this.lum = new Float32Array(n); this.X = new Float32Array(n); this.Y = new Float32Array(n); this.Z = new Float32Array(n); this.V = new Float32Array(n * 3);
    this.s = this.box[0].b * .72; for (let i = 0; i < n && this.cum[i] < this.s; i++) this.lum[i] = 1;
    this.g = this.fg.getContext('2d'); this.b = this.bg.getContext('2d'); this.mips = Array.from({ length: 5 }, () => document.createElement('canvas').getContext('2d')); this.mesh();
    this.mq = matchMedia('(prefers-reduced-motion: reduce)'); this.resize = () => { if (this.still) this.settle(); }; addEventListener('resize', this.resize);
    this.start = () => { this.still = this.mq.matches; cancelAnimationFrame(this.raf); this.last = 0; if (this.still) this.settle(); else this.raf = requestAnimationFrame(this.tick); };
    this.tick = t => { const dt = Math.min(.05, (t - (this.last || t)) / 1000); this.last = t; this.draw(dt); this.raf = requestAnimationFrame(this.tick); };
    this.mq.addEventListener('change', this.start); this.start();
  }
  setState(s, done) { Object.assign(this.state, s); this.keys.forEach((a, k) => { a.classList.toggle('on', k === this.state.i); if (k === this.focus) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); if (done) done(); }
  size(cv, g, q) { const W = cv.clientWidth, H = cv.clientHeight, w = Math.round(W * q), h = Math.round(H * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } g.setTransform(q, 0, 0, q, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.lineJoin = 'round'; g.lineCap = 'round'; }
  // where every point of the line hangs in space right now
  hang() {
    const { P, G, V, cum } = this, n = P.length, t = this.still ? 0 : this.t, calm = 1 - .45 * this.fw, pose = this.box.map((b, k) => { const h = HANG[k], a = b.c / RAD, turn = .34 * sin(t * .27 + k * 2.1) * calm, nod = .13 * sin(t * .21 + k * 1.3) * calm; return { b, r: RAD + h.out + 16 * sin(t * .19 + k * 2.7), y: -h.up + 11 * sin(t * .43 + k * 1.7), s: sin(a), c: cos(a), ct: cos(turn), st: sin(turn), cn: cos(nod), sn: sin(nod) }; }); this.pose = pose;
    const put = (i, o) => { const lx = P[i][0] - o.b.c, ly = P[i][1] - o.b.m, r = o.r + lx * o.st + ly * o.sn, u = lx * o.ct; V[i * 3] = o.s * r + o.c * u; V[i * 3 + 1] = o.b.m + ly * o.cn + o.y; V[i * 3 + 2] = o.c * r - o.s * u; };
    const flat = i => { const a = P[i][0] / RAD; return [sin(a) * RAD, P[i][1], cos(a) * RAD]; }, off = i => { const f = flat(i); return [V[i * 3] - f[0], V[i * 3 + 1] - f[1], V[i * 3 + 2] - f[2]]; };
    pose.forEach(o => { for (let i = o.b.i0; i <= o.b.i1; i++) put(i, o); });
    // the thread between two drawings is pulled along by both of them
    this.box.forEach((b, k) => { const e = this.box[(k + 1) % this.box.length], from = off(b.i1), to = off(e.i0), i1 = k === this.box.length - 1 ? n : e.i0, A = cum[b.i1], L = (k === this.box.length - 1 ? cum[n - 1] : cum[e.i0]) - A; for (let i = b.i1 + 1; i < i1; i++) { const w = ease((cum[i] - A) / L), f = flat(i); for (let j = 0; j < 3; j++) V[i * 3 + j] = f[j] + from[j] + (to[j] - from[j]) * w; } });
  }
  draw(dt, snap) {
    const W = this.fg.clientWidth, H = this.fg.clientHeight, t0 = performance.now(); if (!W) return; this.t += dt; this.scene = true;
    if (this.free && this.t > this.free) this.release(0);
    const pace = PACE, len = this.len, wide = W > 820, F = W < H ? Math.min(W * 1.5, H * .8) : Math.min(W * .72, H * 1.1), f = this.focus; let u = mod(this.s, len);
    // the pen: steady on a drawing, dimmer and quicker on the thread between two drawings
    let at = this.find(u), on = this.G[at]; if (f < 0 && !this.still) { if (this.rest > 0) this.rest -= dt; else this.s += dt * pace * (on >= 0 ? 430 : 360); u = mod(this.s, len); at = this.find(u); on = this.G[at]; }
    this.pg += ((f >= 0 ? 0 : on >= 0 ? 1 : .38) - this.pg) * (1 - Math.exp(-dt * 4));
    let cur = f; if (cur < 0) { cur = on; if (cur < 0) { cur = this.box.findIndex(b => b.a > u); if (cur < 0) cur = 0; } }
    this.fw += ((f >= 0 ? 1 : 0) - this.fw) * (snap ? 1 : 1 - Math.exp(-dt * 3)); this.hang();
    // the camera: stands still while a drawing is being made, then turns to the next; in focus it makes room for the story
    const B = this.box[cur], o = this.pose[cur]; this.aim = this.near(B.c); if (f < 0 && this.aim < this.yaw - .9) this.aim += TAU;
    const fit = wide ? Math.min(W * .4 / (B.x1 - B.x0), H * .46 / (B.y1 - B.y0)) : Math.min(W * .72 / (B.x1 - B.x0), H * .19 / (B.y1 - B.y0)), wantBack = f >= 0 ? clamp((F / fit - o.r) / RAD, -.6, 1.6) : .42, wantEye = f >= 0 ? B.m + o.y : -190, wx = f >= 0 && wide ? W * .3 : W / 2, wy = f >= 0 ? (wide ? H * .45 : H * .205) : H * .42;
    if (snap || !this.cx) { this.cx = wx; this.cy = wy; } if (snap) { this.yaw = this.aim; this.vy = 0; this.back = wantBack; this.eye = wantEye; } else { const w = f >= 0 ? 3 : 1.9, k = 1 - Math.exp(-dt * 2.4); this.vy += ((this.aim - this.yaw) * w * w - 2 * w * this.vy) * dt; this.yaw += this.vy * dt; this.back += (wantBack - this.back) * k; this.eye += (wantEye - this.eye) * k; this.cx += (wx - this.cx) * k; this.cy += (wy - this.cy) * k; }
    this.cur = cur; if (f >= 0) { this.hp = snap ? 1 : Math.min(1, this.hp + dt / 1.6); this.sp += dt; }
    this.odd = !this.odd; this.bdt = (this.bdt || 0) + dt; if (snap || this.odd || Math.abs(this.vy) > .015) { this.backdrop(W, H, this.bdt, snap); this.bdt = 0; }
    this.line(W, H, F, u, at, dt, snap); this.story(snap, wide);
    if (cur !== this.state.i) this.setState({ i: cur });
    this.cost += (performance.now() - t0 - this.cost) * .05; if (this.cost > 14 && this.q > 1 && this.t > 3) { this.q -= .25; this.cost = 6; }
  }
  find(u) { const c = this.cum; let a = 0, b = c.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (c[m] <= u) a = m; else b = m; } return b; }
  line(W, H, F, u, at, dt, snap) {
    const g = this.g, q = Math.min(this.q, devicePixelRatio || 1), { P, G, X, Y, Z, V, lum, cum, len, eye, cx, cy } = this, n = P.length, f = this.focus, sy = sin(this.yaw), cw = cos(this.yaw), cam = this.back * RAD, NEAR = 130; this.size(this.fg, g, q);
    const full = this.s >= len ? len * .84 : this.s, k = snap ? 1 : 1 - Math.exp(-dt * 2.2), b = f >= 0 ? this.box[f] : null, upto = b ? b.a + (b.b - b.a) * ease(this.hp) : 0; this.scr = this.box.map(() => [1e9, -1e9, 1e9, -1e9]);
    for (let i = 0; i < n; i++) {
      const x = V[i * 3], z0 = V[i * 3 + 2], z = x * sy + z0 * cw + cam; Z[i] = z; if (z > NEAR) { X[i] = cx + (x * cw - z0 * sy) * F / z; Y[i] = cy + (V[i * 3 + 1] - eye) * F / z; if (G[i] >= 0) { const s = this.scr[G[i]]; if (X[i] < s[0]) s[0] = X[i]; if (X[i] > s[1]) { s[1] = X[i]; s[4] = i; } if (Y[i] < s[2]) s[2] = Y[i]; if (Y[i] > s[3]) { s[3] = Y[i]; s[5] = i; } } }
      const behind = mod(u - cum[i], len); if (G[i] < 0) lum[i] = this.still || behind > TAIL ? 0 : Math.pow(1 - behind / TAIL, 1.4) * (1 - this.fw); else if (b && i >= b.i0 && i <= b.i1) { if (cum[i] <= upto) lum[i] = 1; } else if (this.still || behind <= full) { if (behind < 40 && f < 0) lum[i] = 1; else lum[i] += (1 - lum[i]) * k; } else lum[i] += (0 - lum[i]) * k * .8;
    }
    // draw in runs that share one look
    const deep = this.pose.map(o => o.s * o.r * sy + o.c * o.r * cw + cam), away = 1 - this.fw, strong = T => T === this.cur ? 1 : .5 * away + .05 * this.fw, run = (width, color) => { let key = null, open = false; for (let i = 1; i < n; i++) {
      const ok = Z[i] > NEAR && Z[i - 1] > NEAR && Math.max(X[i], X[i - 1]) > -60 && Math.min(X[i], X[i - 1]) < W + 60; if (!ok) { if (open) g.stroke(); open = false; key = null; continue; }
      const now = (G[i] * 100 + Math.round(lum[i] * (G[i] < 0 ? 40 : 12))) * 2 + this.D[i]; if (now !== key) { if (open) g.stroke(); key = now; const T = G[i], c = this.D[i] ? null : color(T, T < 0 ? lum[i] : Math.round(lum[i] * 12) / 12); open = !!c; if (open) { g.strokeStyle = c; g.lineWidth = Math.max(.6, width(T, lum[i]) * clamp((F / 900) * 910 / (T >= 0 ? deep[T] : Z[i]), .5, 1.9)); g.lineCap = T < 0 ? 'butt' : 'round'; g.beginPath(); g.moveTo(X[i - 1], Y[i - 1]); } }
      if (open) g.lineTo(X[i], Y[i]); } if (open) g.stroke(); };
    const rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
    run((T, L) => T >= 0 ? 3.6 : .8 + 2 * L, (T, L) => L < .03 ? null : T >= 0 ? rgb(TOPICS[T].ink, L * strong(T)) : WHITE(L * .85)); // between drawings only the pen's short tail shows
    this.bloom(g, W, H);
    run(() => 1.3, (T, L) => T < 0 || L < .05 ? null : `rgba(255,255,255,${(L * strong(T) * .85).toFixed(3)})`);
    // the pen itself, small and quiet between drawings
    const i = at, w = (u - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); if (Z[i] > NEAR && this.pg > .01) { const x = X[i - 1] + (X[i] - X[i - 1]) * w, y = Y[i - 1] + (Y[i] - Y[i - 1]) * w, r = 26 + 74 * this.pg, h = g.createRadialGradient(x, y, 0, x, y, r), c = G[i] >= 0 ? TOPICS[G[i]].ink : [215, 224, 240]; h.addColorStop(0, `rgba(255,255,255,${(.7 * this.pg).toFixed(3)})`); h.addColorStop(.22, rgb(c, .3 * this.pg)); h.addColorStop(1, rgb(c, 0)); if (G[i] < 0) { g.lineCap = 'round'; g.strokeStyle = WHITE(.85 * (1 - this.fw)); g.lineWidth = 2.4; g.beginPath(); g.moveTo(X[i - 1], Y[i - 1]); g.lineTo(x, y); g.stroke(); } g.globalCompositeOperation = 'lighter'; g.fillStyle = h; g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = `rgba(255,255,255,${Math.min(1, .35 + this.pg).toFixed(2)})`; g.globalAlpha = away; g.beginPath(); g.arc(x, y, 1.6 + 2.4 * this.pg, 0, TAU); g.fill(); g.globalAlpha = 1; }
    // a glint runs along the drawing you picked
    if (b && this.hp === 1 && !this.still) { const L = b.b - b.a, c = b.a + (this.t * 260) % (L + 260) - 90; g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#fff'; g.lineWidth = 4.4; g.beginPath(); let pen = false; for (let i = b.i0; i <= b.i1; i++) { if (cum[i] > c && cum[i] < c + 90 && Z[i] > NEAR) { pen ? g.lineTo(X[i], Y[i]) : g.moveTo(X[i], Y[i]); pen = true; } } g.stroke(); }
  }
  story() {
    const on = this.fw > .03; this.bg.style.opacity = (1 - this.fw * .5).toFixed(3); this.panels.forEach((p, k) => { const mine = on && k === this.state.shown; p.classList.toggle('open', mine); if (mine) { p.style.opacity = this.fw.toFixed(3); p.style.pointerEvents = this.focus >= 0 ? 'auto' : 'none'; } }); if (!on) return;
    const sp = this.sp, panel = this.panels[this.state.shown], lead = panel.querySelector('.lead'), beats = panel.querySelectorAll('.beat'), links = panel.querySelector('.links'), wait = lead ? .5 : 0;
    const show = (e, v) => { if (e) { e.style.opacity = v.toFixed(3); e.style.transform = v < 1 ? `translateY(${((1 - v) * 10).toFixed(1)}px)` : 'none'; } };
    show(panel.querySelector('h2'), ease((sp - .4) / .6)); show(lead, ease((sp - .8) / .7));
    beats.forEach((e, j) => { const v = ease((sp - 1.1 - wait - j * .85) / 1.1), [halo, ink, glint] = e.querySelectorAll('.art path'), z = (this.t * .16 + j * .3) % 1.3; for (const p of [halo, ink]) { p.setAttribute('stroke-dasharray', `${v.toFixed(4)} 2`); p.style.visibility = v > 0 ? 'inherit' : 'hidden'; } glint.setAttribute('stroke-dasharray', '.05 2'); glint.setAttribute('stroke-dashoffset', (-z).toFixed(4)); glint.style.visibility = v === 1 && !this.still ? 'inherit' : 'hidden'; show(e.querySelector('p'), ease((sp - 1.5 - wait - j * .85) / .6)); });
    show(links, ease((sp - 1.45 - wait - beats.length * .85) / .6));
  }
  // glow: shrink the picture step by step, then add every blurry copy back on top
  bloom(g, W, H) {
    let src = this.fg; for (const m of this.mips) { const w = Math.max(2, src.width >> 1), h = Math.max(2, src.height >> 1); if (m.canvas.width !== w || m.canvas.height !== h) { m.canvas.width = w; m.canvas.height = h; } m.globalCompositeOperation = 'copy'; m.globalAlpha = 1; m.drawImage(src, 0, 0, w, h); src = m.canvas; }
    for (let i = 4; i > 0; i--) { const d = this.mips[i - 1]; d.globalCompositeOperation = 'lighter'; d.globalAlpha = .95; d.drawImage(this.mips[i].canvas, 0, 0, d.canvas.width, d.canvas.height); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .62; g.drawImage(this.mips[0].canvas, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  // The ground: a whitish mesh, flat nearby, folding into low jagged hills far away. It never rises above the bottom third.
  mesh() { let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; this.N = 150; this.rings = Array.from({ length: 24 }, (_, r) => { const rad = 210 * Math.pow(1.165, r), far = ease((rad - 700) / 2300); return { rad, h: Array.from({ length: this.N }, (_, i) => { const a = i / this.N * TAU, fold = .5 + .28 * sin(a * 7 + r * .5) + .22 * sin(a * 13 - r * .8); return far * (70 + 250 * fold * (.45 + .75 * rnd())) + 14 * rnd(); }) }; }); }
  backdrop(W, H, dt, snap) {
    const g = this.b, dim = MESH, yaw = this.yaw, cx = W / 2, hy = H * .755, F = Math.max(W * .62, H * .7), step = TAU / this.N, half = Math.ceil(1.05 / step), i0 = Math.round(yaw / step), top = H * .672; this.on = snap ? 1 : Math.min(1, this.on + dt * .5); this.size(this.bg, g, Math.min(1.5, devicePixelRatio || 1)); let prev = null;
    for (let r = this.rings.length - 1; r >= 0; r--) {
      const { rad, h } = this.rings[r], L = []; for (let i = -half; i <= half; i++) { const id = i0 + i, d = id * step - yaw, z = 250 + rad * cos(d); if (z < 40) { L.push(null); continue; } const y = hy + (128 - h[mod(id, this.N)] - 5 * sin(this.t * .3 + id * .9 + r)) * F / z; L.push([cx + rad * sin(d) * F / z, y < hy ? Math.max(top, hy - (hy - top) * Math.tanh((hy - y) / (hy - top))) : y]); }
      const pts = L.filter(Boolean); if (pts.length < 2) { prev = null; continue; } const m = 1 - r / (this.rings.length - 1), al = this.on * dim * (.12 + .17 * Math.min(1, m * 2)) * (m > .6 ? 1 - (m - .6) * 1.7 : 1);
      if (prev) { g.strokeStyle = WHITE(al * .75); g.lineWidth = .8; g.beginPath(); for (let i = 0; i < L.length; i++) if (L[i] && prev[i]) { g.moveTo(prev[i][0], prev[i][1]); g.lineTo(L[i][0], L[i][1]); if (m < .62 && prev[i + 1]) { g.moveTo(prev[i + 1][0], prev[i + 1][1]); g.lineTo(L[i][0], L[i][1]); } } g.stroke(); }
      const path = () => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
      path(); g.lineTo(pts[pts.length - 1][0], H * 3); g.lineTo(pts[0][0], H * 3); g.closePath(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = 'source-over'; path(); g.strokeStyle = WHITE(al); g.lineWidth = .9; g.stroke(); prev = L;
    }
  }
  // connect the page: bottom keys, stories, wheel, swipe and keyboard
  wire() {
    const on = (e, name, f, o) => e.addEventListener(name, f, o), mouse = f => e => { if (e.pointerType === 'mouse') f(e); };
    this.panels.forEach(p => { p.querySelectorAll('.art path').forEach(a => { a.setAttribute('pathLength', 1); const halo = a.cloneNode(), glint = a.cloneNode(); halo.setAttribute('class', 'halo'); glint.setAttribute('class', 'glint'); a.before(halo); a.after(glint); }); on(p, 'pointerenter', mouse(this.hold)); on(p, 'pointerleave', mouse(this.letGo)); on(p.querySelector('.close'), 'click', () => this.shut()); p.querySelectorAll('a').forEach(a => on(a, 'click', this.stay)); });
    this.keys.forEach((a, k) => { on(a, 'click', e => { e.preventDefault(); this.pick(k); }); on(a, 'pointerenter', mouse(() => { const go = () => { if (this.focus !== k) this.pin = false; this.look(k); }; clearTimeout(this.rests); if (this.focus < 0 || this.focus === k) return go(); this.free = 0; this.rests = setTimeout(go, 350); })); on(a, 'pointerleave', mouse(() => { clearTimeout(this.rests); if (!this.pin) this.release(2.5); })); on(a, 'click', () => clearTimeout(this.rests)); }); // passing over another key on the way to a story does not switch; resting on it does
    on(window, 'wheel', e => { if (!e.ctrlKey) this.onWheel(e); }, { passive: true }); on(document, 'pointerdown', this.onDown); on(document, 'pointerup', this.onUp);
    on(document, 'keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'Escape') this.shut(); else if (e.key === 'ArrowRight') this.step(1); else if (e.key === 'ArrowLeft') this.step(-1); });
    on(window, 'hashchange', () => this.route());
  }
  pick(k) { this.look(k); this.pin = true; this.free = 0; history.replaceState(null, '', '#' + this.panels[k].id); }
  shut() { this.release(0); }
  route() { const k = this.panels.findIndex(p => '#' + p.id === location.hash); if (k >= 0) { this.look(k); this.pin = true; } }
}

const scene = new Scene();
scene.wire(); scene.begin(); scene.setState({}); scene.route();
