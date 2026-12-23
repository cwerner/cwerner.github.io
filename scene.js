// The moving picture: camera, pen, glow and landscape, on two canvases. It knows nothing about the texts;
// stories.js extends it with setState() (the topic changed) and story() (called on every frame).
import { TOPICS, HANG, build } from './drawings.js';
import { TAU, RAD, sin, cos, mod, WHITE, clamp, ease } from './tools.js';

// Quality steps. Everyone starts at the first; a device that can't keep up moves down until it runs smoothly.
// sharp: resolution, glow: blurry copies in the bloom, cross: diagonal lines in the mesh, gap: least ms between frames (30 is about 30 a second), slow: ms per frame that counts as struggling
const STEPS = [
  { sharp: 1, glow: 5, cross: true, gap: 0, slow: 24 },
  { sharp: 0.75, glow: 5, cross: true, gap: 0, slow: 24 },
  { sharp: 0.65, glow: 4, cross: false, gap: 30, slow: 42 },
  { sharp: 0.5, glow: 4, cross: false, gap: 30, slow: 1e9 },
];

const TAIL = 210; // how much of the pen's path glows behind it between two drawings

export class Scene {
  constructor({ pace = 1, mesh = 1 } = {}) {
    this.pace = pace;
    this.meshLight = mesh;
    this.state = { i: 0, shown: 0 };
    this.t = 0;
    this.yaw = 0;
    this.vy = 0;
    this.back = 0.42;
    this.eye = -190;
    this.focus = -1;
    this.fw = 0;
    this.free = 0;
    this.level = 0;
    this.gaps = [];
    this.bad = 0;
    this.pg = 1;
    this.cool = 0;
    this.sp = 0;
    this.on = 0;
    this.scr = [];
    this.fg = document.getElementById('line');
    this.bg = document.getElementById('ground');
  }
  // Turn to this topic the short way round, finish its drawing, and unfold its story beside it.
  look(k) {
    this.free = 0;
    if (this.focus === k) return;
    this.focus = k;
    const b = this.box[k];
    this.hp = this.lum[b.i0] > 0.8 && this.lum[b.i1] > 0.8 ? 1 : 0;
    this.sp = 0;
    this.setState({ i: k, shown: k });
    if (this.still) this.settle();
  }
  // Let go: the pen carries on from the drawing you were looking at, so the view never turns back.
  release(wait) {
    const k = this.focus;
    if (k < 0) return;
    if (wait) {
      this.free = this.t + wait;
      return;
    }
    this.focus = -1;
    this.pin = false;
    this.free = 0;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (this.still) return this.settle();
    const b = this.box[k];
    this.s = b.b - 2 + Math.max(1, Math.floor(this.s / this.len)) * this.len;
    this.rest = 0.9;
  }
  near(x) {
    const a = x / RAD;
    return a + Math.round((this.yaw - a) / TAU) * TAU;
  }
  hit(e) {
    return this.scr.findIndex(
      b => b && e.clientX > b[0] - 16 && e.clientX < b[1] + 16 && e.clientY > b[2] - 16 && e.clientY < b[3] + 16,
    );
  }
  settle() {
    const k = this.focus >= 0 ? this.focus : this.state.i;
    this.s = this.len * 1.999;
    this.sp = 99;
    this.yaw = this.near(this.box[k].c);
    this.draw(0, true);
  }
  begin() {
    const { P, G, D } = build(),
      n = P.length;
    this.P = P;
    this.G = G;
    this.D = D;
    this.cum = [0];
    for (let i = 1; i < n; i++) this.cum.push(this.cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    this.len = this.cum[n - 1];
    this.box = TOPICS.map((_, k) => {
      const i0 = G.indexOf(k),
        i1 = G.lastIndexOf(k),
        q = P.slice(i0, i1 + 1),
        X = q.map(v => v[0]),
        Y = q.map(v => v[1]),
        x0 = Math.min(...X),
        x1 = Math.max(...X),
        y0 = Math.min(...Y),
        y1 = Math.max(...Y);
      return { i0, i1, a: this.cum[i0], b: this.cum[i1], x0, x1, y0, y1, c: (x0 + x1) / 2, m: (y0 + y1) / 2 };
    });
    this.lum = new Float32Array(n);
    this.X = new Float32Array(n);
    this.Y = new Float32Array(n);
    this.Z = new Float32Array(n);
    this.V = new Float32Array(n * 3);
    this.s = this.box[0].b * 0.72;
    for (let i = 0; i < n && this.cum[i] < this.s; i++) this.lum[i] = 1;
    this.g = this.fg.getContext('2d');
    this.b = this.bg.getContext('2d');
    this.mips = Array.from({ length: 5 }, () => document.createElement('canvas').getContext('2d'));
    this.mesh();
    this.mq = matchMedia('(prefers-reduced-motion: reduce)');
    this.resize = () => {
      if (this.still) this.settle();
    };
    addEventListener('resize', this.resize);
    this.start = () => {
      this.still = this.mq.matches;
      cancelAnimationFrame(this.raf);
      this.last = 0;
      if (this.still) this.settle();
      else this.raf = requestAnimationFrame(this.tick);
    };
    // watch the real time between frames, painting included; the middle value ignores single hiccups
    this.watch = gap => {
      const g = this.gaps;
      g.push(gap);
      let sum = 0;
      for (const v of g) sum += v;
      if (g.length < 4 || sum < 600) return;
      const mid = g.sort((a, b) => a - b)[g.length >> 1];
      this.gaps = [];
      this.bad = mid > STEPS[this.level].slow ? this.bad + 1 : 0;
      if (this.level < STEPS.length - 1 && (this.bad > 1 || (this.bad && mid > 60))) {
        this.level++;
        this.bad = 0;
      }
    };
    this.tick = t => {
      this.raf = requestAnimationFrame(this.tick);
      const gap = this.last ? t - this.last : 0;
      if (gap && gap < STEPS[this.level].gap) return;
      this.last = t;
      if (gap) this.watch(gap);
      this.draw(Math.min(0.1, gap / 1000));
    };
    document.addEventListener('visibilitychange', () => {
      this.last = 0;
      this.gaps = [];
    }); // time spent in another tab doesn't count
    this.mq.addEventListener('change', this.start);
    // one still picture right away; it starts moving once the page has loaded
    this.still = this.mq.matches;
    if (this.still) this.settle();
    else this.draw(0);
    if (document.readyState === 'complete') this.start();
    else addEventListener('load', () => setTimeout(this.start, 100), { once: true });
  }
  size(cv, g, q) {
    const W = cv.clientWidth,
      H = cv.clientHeight,
      w = Math.round(W * q),
      h = Math.round(H * q);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    g.setTransform(q, 0, 0, q, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, H);
    g.lineJoin = 'round';
    g.lineCap = 'round';
  }
  // where every point of the line hangs in space right now
  hang() {
    const { P, G, V, cum } = this,
      n = P.length,
      t = this.still ? 0 : this.t,
      calm = 1 - 0.45 * this.fw,
      pose = this.box.map((b, k) => {
        const h = HANG[k],
          a = b.c / RAD,
          turn = 0.34 * sin(t * 0.27 + k * 2.1) * calm,
          nod = 0.13 * sin(t * 0.21 + k * 1.3) * calm;
        return {
          b,
          r: RAD + h.out + 16 * sin(t * 0.19 + k * 2.7),
          y: -h.up + 11 * sin(t * 0.43 + k * 1.7),
          s: sin(a),
          c: cos(a),
          ct: cos(turn),
          st: sin(turn),
          cn: cos(nod),
          sn: sin(nod),
        };
      });
    this.pose = pose;
    const put = (i, o) => {
      const lx = P[i][0] - o.b.c,
        ly = P[i][1] - o.b.m,
        r = o.r + lx * o.st + ly * o.sn,
        u = lx * o.ct;
      V[i * 3] = o.s * r + o.c * u;
      V[i * 3 + 1] = o.b.m + ly * o.cn + o.y;
      V[i * 3 + 2] = o.c * r - o.s * u;
    };
    const flat = i => {
        const a = P[i][0] / RAD;
        return [sin(a) * RAD, P[i][1], cos(a) * RAD];
      },
      off = i => {
        const f = flat(i);
        return [V[i * 3] - f[0], V[i * 3 + 1] - f[1], V[i * 3 + 2] - f[2]];
      };
    pose.forEach(o => {
      for (let i = o.b.i0; i <= o.b.i1; i++) put(i, o);
    });
    // the thread between two drawings is pulled along by both of them
    this.box.forEach((b, k) => {
      const e = this.box[(k + 1) % this.box.length],
        from = off(b.i1),
        to = off(e.i0),
        i1 = k === this.box.length - 1 ? n : e.i0,
        A = cum[b.i1],
        L = (k === this.box.length - 1 ? cum[n - 1] : cum[e.i0]) - A;
      for (let i = b.i1 + 1; i < i1; i++) {
        const w = ease((cum[i] - A) / L),
          f = flat(i);
        for (let j = 0; j < 3; j++) V[i * 3 + j] = f[j] + from[j] + (to[j] - from[j]) * w;
      }
    });
  }
  draw(dt, snap) {
    const W = this.fg.clientWidth,
      H = this.fg.clientHeight;
    if (!W) return;
    this.t += dt;
    this.scene = true;
    if (this.free && this.t > this.free) this.release(0);
    const pace = this.pace,
      len = this.len,
      wide = W > 820,
      F = W < H ? Math.min(W * 1.5, H * 0.8) : Math.min(W * 0.72, H * 1.1),
      f = this.focus;
    let u = mod(this.s, len);
    // the pen: steady on a drawing, dimmer and quicker on the thread between two drawings
    let at = this.find(u),
      on = this.G[at];
    if (f < 0 && !this.still) {
      if (this.rest > 0) this.rest -= dt;
      else this.s += dt * pace * (on >= 0 ? 430 : 360);
      u = mod(this.s, len);
      at = this.find(u);
      on = this.G[at];
    }
    this.pg += ((f >= 0 ? 0 : on >= 0 ? 1 : 0.38) - this.pg) * (1 - Math.exp(-dt * 4));
    let cur = f;
    if (cur < 0) {
      cur = on;
      if (cur < 0) {
        cur = this.box.findIndex(b => b.a > u);
        if (cur < 0) cur = 0;
      }
    }
    this.fw += ((f >= 0 ? 1 : 0) - this.fw) * (snap ? 1 : 1 - Math.exp(-dt * 3));
    this.hang();
    // the camera: stands still while a drawing is being made, then turns to the next; in focus it makes room for the story
    const B = this.box[cur],
      o = this.pose[cur];
    this.aim = this.near(B.c);
    if (f < 0 && this.aim < this.yaw - 0.9) this.aim += TAU;
    const fit = wide
        ? Math.min((W * 0.4) / (B.x1 - B.x0), (H * 0.46) / (B.y1 - B.y0))
        : Math.min((W * 0.72) / (B.x1 - B.x0), (H * 0.19) / (B.y1 - B.y0)),
      wantBack = f >= 0 ? clamp((F / fit - o.r) / RAD, -0.6, 1.6) : 0.42,
      wantEye = f >= 0 ? B.m + o.y : -190,
      wx = f >= 0 && wide ? W * 0.3 : W / 2,
      wy = f >= 0 ? (wide ? H * 0.45 : H * 0.205) : H * 0.42;
    if (snap || !this.cx) {
      this.cx = wx;
      this.cy = wy;
    }
    if (snap) {
      this.yaw = this.aim;
      this.vy = 0;
      this.back = wantBack;
      this.eye = wantEye;
    } else {
      const w = f >= 0 ? 3 : 1.9,
        k = 1 - Math.exp(-dt * 2.4);
      this.vy += ((this.aim - this.yaw) * w * w - 2 * w * this.vy) * dt;
      this.yaw += this.vy * dt;
      this.back += (wantBack - this.back) * k;
      this.eye += (wantEye - this.eye) * k;
      this.cx += (wx - this.cx) * k;
      this.cy += (wy - this.cy) * k;
    }
    this.cur = cur;
    if (f >= 0) {
      this.hp = snap ? 1 : Math.min(1, this.hp + dt / 1.6);
      this.sp += dt;
    }
    this.odd = !this.odd;
    this.bdt = (this.bdt || 0) + dt;
    if (snap || this.odd || Math.abs(this.vy) > 0.015) {
      this.backdrop(W, H, this.bdt, snap);
      this.bdt = 0;
    }
    this.line(W, H, F, u, at, dt, snap);
    this.story(snap, wide);
    if (cur !== this.state.i) this.setState({ i: cur });
  }
  // canvas resolution at the current quality step, never below .7
  sharp(most) {
    const full = Math.min(most, devicePixelRatio || 1);
    return this.still ? full : Math.max(Math.min(0.7, full), full * STEPS[this.level].sharp);
  }
  find(u) {
    const c = this.cum;
    let a = 0,
      b = c.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (c[m] <= u) a = m;
      else b = m;
    }
    return b;
  }
  line(W, H, F, u, at, dt, snap) {
    const g = this.g,
      q = this.sharp(2),
      { P, G, X, Y, Z, V, lum, cum, len, eye, cx, cy } = this,
      n = P.length,
      f = this.focus,
      sy = sin(this.yaw),
      cw = cos(this.yaw),
      cam = this.back * RAD,
      NEAR = 130;
    this.size(this.fg, g, q);
    const full = this.s >= len ? len * 0.84 : this.s,
      k = snap ? 1 : 1 - Math.exp(-dt * 2.2),
      b = f >= 0 ? this.box[f] : null,
      upto = b ? b.a + (b.b - b.a) * ease(this.hp) : 0;
    this.scr = this.box.map(() => [1e9, -1e9, 1e9, -1e9]);
    for (let i = 0; i < n; i++) {
      const x = V[i * 3],
        z0 = V[i * 3 + 2],
        z = x * sy + z0 * cw + cam;
      Z[i] = z;
      if (z > NEAR) {
        X[i] = cx + ((x * cw - z0 * sy) * F) / z;
        Y[i] = cy + ((V[i * 3 + 1] - eye) * F) / z;
        if (G[i] >= 0) {
          const s = this.scr[G[i]];
          if (X[i] < s[0]) s[0] = X[i];
          if (X[i] > s[1]) {
            s[1] = X[i];
            s[4] = i;
          }
          if (Y[i] < s[2]) s[2] = Y[i];
          if (Y[i] > s[3]) {
            s[3] = Y[i];
            s[5] = i;
          }
        }
      }
      const behind = mod(u - cum[i], len);
      if (G[i] < 0) lum[i] = this.still || behind > TAIL ? 0 : Math.pow(1 - behind / TAIL, 1.4) * (1 - this.fw);
      else if (b && i >= b.i0 && i <= b.i1) {
        if (cum[i] <= upto) lum[i] = 1;
      } else if (this.still || behind <= full) {
        if (behind < 40 && f < 0) lum[i] = 1;
        else lum[i] += (1 - lum[i]) * k;
      } else lum[i] += (0 - lum[i]) * k * 0.8;
    }
    // draw in runs that share one look
    const deep = this.pose.map(o => o.s * o.r * sy + o.c * o.r * cw + cam),
      away = 1 - this.fw,
      strong = T => (T === this.cur ? 1 : 0.5 * away + 0.05 * this.fw),
      run = (width, color) => {
        let key = null,
          open = false;
        for (let i = 1; i < n; i++) {
          const ok = Z[i] > NEAR && Z[i - 1] > NEAR && Math.max(X[i], X[i - 1]) > -60 && Math.min(X[i], X[i - 1]) < W + 60;
          if (!ok) {
            if (open) g.stroke();
            open = false;
            key = null;
            continue;
          }
          const now = (G[i] * 100 + Math.round(lum[i] * (G[i] < 0 ? 40 : 12))) * 2 + this.D[i];
          if (now !== key) {
            if (open) g.stroke();
            key = now;
            const T = G[i],
              c = this.D[i] ? null : color(T, T < 0 ? lum[i] : Math.round(lum[i] * 12) / 12);
            open = !!c;
            if (open) {
              g.strokeStyle = c;
              g.lineWidth = Math.max(0.6, width(T, lum[i]) * clamp(((F / 900) * 910) / (T >= 0 ? deep[T] : Z[i]), 0.5, 1.9));
              g.lineCap = T < 0 ? 'butt' : 'round';
              g.beginPath();
              g.moveTo(X[i - 1], Y[i - 1]);
            }
          }
          if (open) g.lineTo(X[i], Y[i]);
        }
        if (open) g.stroke();
      };
    const rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
    run(
      (T, L) => (T >= 0 ? 3.6 : 0.8 + 2 * L),
      (T, L) => (L < 0.03 ? null : T >= 0 ? rgb(TOPICS[T].ink, L * strong(T)) : WHITE(L * 0.85)),
    ); // between drawings only the pen's short tail shows
    this.bloom(g, W, H);
    run(
      () => 1.3,
      (T, L) => (T < 0 || L < 0.05 ? null : `rgba(255,255,255,${(L * strong(T) * 0.85).toFixed(3)})`),
    );
    // the pen itself, small and quiet between drawings
    const i = at,
      w = (u - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    if (Z[i] > NEAR && this.pg > 0.01) {
      const x = X[i - 1] + (X[i] - X[i - 1]) * w,
        y = Y[i - 1] + (Y[i] - Y[i - 1]) * w,
        r = 26 + 74 * this.pg,
        h = g.createRadialGradient(x, y, 0, x, y, r),
        c = G[i] >= 0 ? TOPICS[G[i]].ink : [215, 224, 240];
      h.addColorStop(0, `rgba(255,255,255,${(0.7 * this.pg).toFixed(3)})`);
      h.addColorStop(0.22, rgb(c, 0.3 * this.pg));
      h.addColorStop(1, rgb(c, 0));
      if (G[i] < 0) {
        g.lineCap = 'round';
        g.strokeStyle = WHITE(0.85 * (1 - this.fw));
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(X[i - 1], Y[i - 1]);
        g.lineTo(x, y);
        g.stroke();
      }
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = h;
      g.fillRect(x - r, y - r, r * 2, r * 2);
      g.fillStyle = `rgba(255,255,255,${Math.min(1, 0.35 + this.pg).toFixed(2)})`;
      g.globalAlpha = away;
      g.beginPath();
      g.arc(x, y, 1.6 + 2.4 * this.pg, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
    }
    // a glint runs along the drawing you picked
    if (b && this.hp === 1 && !this.still) {
      const L = b.b - b.a,
        c = b.a + ((this.t * 260) % (L + 260)) - 90;
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = '#fff';
      g.lineWidth = 4.4;
      g.beginPath();
      let pen = false;
      for (let i = b.i0; i <= b.i1; i++) {
        if (cum[i] > c && cum[i] < c + 90 && Z[i] > NEAR) {
          pen ? g.lineTo(X[i], Y[i]) : g.moveTo(X[i], Y[i]);
          pen = true;
        }
      }
      g.stroke();
    }
  }
  // glow: shrink the picture step by step, then add every blurry copy back on top
  bloom(g, W, H) {
    const mips = this.mips.slice(0, this.still ? 5 : STEPS[this.level].glow);
    let src = this.fg;
    for (const m of mips) {
      const w = Math.max(2, src.width >> 1),
        h = Math.max(2, src.height >> 1);
      if (m.canvas.width !== w || m.canvas.height !== h) {
        m.canvas.width = w;
        m.canvas.height = h;
      }
      m.globalCompositeOperation = 'copy';
      m.globalAlpha = 1;
      m.drawImage(src, 0, 0, w, h);
      src = m.canvas;
    }
    for (let i = mips.length - 1; i > 0; i--) {
      const d = mips[i - 1];
      d.globalCompositeOperation = 'lighter';
      d.globalAlpha = 0.95;
      d.drawImage(mips[i].canvas, 0, 0, d.canvas.width, d.canvas.height);
    }
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.62;
    g.drawImage(this.mips[0].canvas, 0, 0, W, H);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  // The ground: a whitish mesh, flat nearby, folding into low jagged hills far away. It never rises above the bottom third.
  mesh() {
    let s = 11;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    this.N = 150;
    this.rings = Array.from({ length: 24 }, (_, r) => {
      const rad = 210 * Math.pow(1.165, r),
        far = ease((rad - 700) / 2300);
      return {
        rad,
        h: Array.from({ length: this.N }, (_, i) => {
          const a = (i / this.N) * TAU,
            fold = 0.5 + 0.28 * sin(a * 7 + r * 0.5) + 0.22 * sin(a * 13 - r * 0.8);
          return far * (70 + 250 * fold * (0.45 + 0.75 * rnd())) + 14 * rnd();
        }),
      };
    });
  }
  backdrop(W, H, dt, snap) {
    const g = this.b,
      dim = this.meshLight,
      yaw = this.yaw,
      cx = W / 2,
      hy = H * 0.755,
      F = Math.max(W * 0.62, H * 0.7),
      step = TAU / this.N,
      half = Math.ceil(1.05 / step),
      i0 = Math.round(yaw / step),
      top = H * 0.672;
    this.on = snap ? 1 : Math.min(1, this.on + dt * 0.5);
    this.size(this.bg, g, this.sharp(1.5));
    const cross = this.still || STEPS[this.level].cross;
    let prev = null;
    for (let r = this.rings.length - 1; r >= 0; r--) {
      const { rad, h } = this.rings[r],
        L = [];
      for (let i = -half; i <= half; i++) {
        const id = i0 + i,
          d = id * step - yaw,
          z = 250 + rad * cos(d);
        if (z < 40) {
          L.push(null);
          continue;
        }
        const y = hy + ((128 - h[mod(id, this.N)] - 5 * sin(this.t * 0.3 + id * 0.9 + r)) * F) / z;
        L.push([cx + (rad * sin(d) * F) / z, y < hy ? Math.max(top, hy - (hy - top) * Math.tanh((hy - y) / (hy - top))) : y]);
      }
      const pts = L.filter(Boolean);
      if (pts.length < 2) {
        prev = null;
        continue;
      }
      const m = 1 - r / (this.rings.length - 1),
        al = this.on * dim * (0.12 + 0.17 * Math.min(1, m * 2)) * (m > 0.6 ? 1 - (m - 0.6) * 1.7 : 1);
      if (prev) {
        g.strokeStyle = WHITE(al * 0.75);
        g.lineWidth = 0.8;
        g.beginPath();
        for (let i = 0; i < L.length; i++)
          if (L[i] && prev[i]) {
            g.moveTo(prev[i][0], prev[i][1]);
            g.lineTo(L[i][0], L[i][1]);
            if (cross && m < 0.62 && prev[i + 1]) {
              g.moveTo(prev[i + 1][0], prev[i + 1][1]);
              g.lineTo(L[i][0], L[i][1]);
            }
          }
        g.stroke();
      }
      const path = () => {
        g.beginPath();
        pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      };
      path();
      g.lineTo(pts[pts.length - 1][0], H * 3);
      g.lineTo(pts[0][0], H * 3);
      g.closePath();
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = '#000';
      g.fill();
      g.globalCompositeOperation = 'source-over';
      path();
      g.strokeStyle = WHITE(al);
      g.lineWidth = 0.9;
      g.stroke();
      prev = L;
    }
  }
}
