// The topics and their line drawings: one long line that passes through all of them.
import { TAU, AROUND, sin, cos } from './tools.js';

// A topic is left out when its <section> in index.html says "hidden". Its colour comes from --ink in the same tag.
const section = name => document.getElementById(name.toLowerCase());
export const TOPICS = ['Work', 'Research', 'Projects', 'Personal', 'Contact']
  .filter(name => !section(name).hidden)
  .map(name => ({ name, ink: section(name).style.getPropertyValue('--ink').match(/\d+/g).map(Number) }));
const spot = name => TOPICS.findIndex(t => t.name === name);

// One closed line, unrolled: x runs along the wall, y = 0 is the ground, up is negative.
// Every point knows what it belongs to: a topic (0 to 4) or -1 for the thread in between.
export function build() {
  const p = [],
    tag = [],
    soft = [];
  let now = -1,
    faint = 0,
    T = [0, 0, 0, 1];
  const add = (x, y) => {
    p.push([x, y]);
    tag.push(now);
    soft.push(faint);
  };
  const set = (from, x, y, size) => {
      T = [from, x, y, size];
    },
    W = (x, y) => [T[1] + (x - T[0]) * T[3], T[2] + y * T[3]],
    put = (x, y) => add(...W(x, y));
  const to = (...q) => {
      for (const [x, y] of q) put(x, y);
    },
    arc = (cx, cy, rx, ry, a, b, n = 48) => {
      for (let i = 0; i <= n; i++) {
        const t = a + ((b - a) * i) / n;
        put(cx + rx * cos(t), cy + ry * sin(t));
      }
    };
  const link = pts => {
    const q = [p[p.length - 1], ...pts],
      g = i => q[Math.max(0, Math.min(q.length - 1, i))];
    for (let i = 0; i < q.length - 1; i++)
      for (let j = 1; j <= 12; j++) {
        const t = j / 12,
          a = g(i - 1),
          b = g(i),
          c = g(i + 1),
          d = g(i + 2),
          f = k =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
        add(f(0), f(1));
      }
  };
  const arc2 = (cx, cy, rx, ry, a, b, n) => {
    for (let i = 0; i <= n; i++) {
      const t = a + ((b - a) * i) / n;
      add(cx + rx * cos(t), cy + ry * sin(t));
    }
  };
  const curve = pts => link(pts.map(q => W(q[0], q[1]))),
    H = Math.PI / 2;
  // Work: a satellite
  now = spot('Work');
  set(830, -190, 80, 0.95);
  to([830, -330], [830, -400], [950, -360], [950, -290], [830, -330]);
  for (let k = 1; k <= 4; k++)
    to([830 + k * 24, k % 2 ? -400 + k * 8 : -330 + k * 8], [830 + k * 24, k % 2 ? -330 + k * 8 : -400 + k * 8]);
  to(
    [950, -290], [950, -325], [985, -313], [985, -390], [1075, -390], [1075, -240], [985, -240], [985, -313], [985, -240],
    [1010, -240],
  );
  arc(1030, -200, 48, 20, Math.PI * 1.35, Math.PI * 1.35 + TAU, 36);
  curve([
    [1030, -170], [1078, -195],
  ]);
  to([1075, -240], [1075, -300], [1110, -288], [1110, -350], [1230, -310], [1230, -240], [1110, -280]);
  for (let k = 1; k <= 4; k++)
    to([1110 + k * 24, k % 2 ? -272 + (k - 1) * 9 : -342 + k * 8], [1110 + k * 24, k % 2 ? -342 + k * 8 : -272 + (k - 1) * 9]);
  // its signal reaches the ground
  now = -1;
  link([
    [220, -140], [256, -62], [292, -44],
  ]);
  for (let i = 1; i <= 130; i++) {
    const t = i / 130;
    add(292 + t * 220, -44 - 34 * sin(t * Math.PI) ** 2 * sin(t * TAU * 6));
  }
  // Research: the Earth
  link([
    [590, -46], [690, -14], [804, -30],
  ]);
  now = spot('Research');
  const Y = -190,
    R = 160,
    C = 804;
  arc2(C, Y, R, R, H, H - TAU, 90);
  arc2(C, Y, 105, R, H, H - TAU, 70);
  arc2(C, Y, 38, R, H, H - TAU, 60);
  arc2(C, Y, R, R, H, 0, 24);
  arc2(C, Y, R, 40, 0, TAU, 70);
  // a temperature curve, climbing
  now = -1;
  link([
    [1004, -172], [1030, -70], [1072, -16],
  ]);
  for (const q of [
    [1095, -32], [1118, -18], [1142, -46], [1166, -30], [1192, -68], [1214, -52], [1244, -104], [1264, -86], [1300, -146],
  ])
    add(...q);
  if (spot('Projects') >= 0)
    link([
      [1340, -160], [1380, -110], [1400, -70], [1438, -80],
    ]);
  // Projects: a terminal window and a gear
  if (spot('Projects') >= 0) {
    now = spot('Projects');
    set(0, 1438, -80, 1);
    to([0, -200], [290, -200], [290, -56], [290, -160], [0, -160], [0, 0]);
    faint = 1;
    to([48, -122]);
    faint = 0;
    to([95, -84], [48, -46]);
    faint = 1;
    to([112, -46]);
    faint = 0;
    to([178, -46]);
    faint = 1;
    to([0, 0]);
    faint = 0;
    to([250, 0]);
    for (let j = 0; j < 8; j++)
      for (const [d, r] of [
        [8, 40], [13, 54], [32, 54], [37, 40],
      ]) {
        const a = Math.PI + ((j * 45 + d) * Math.PI) / 180;
        put(290 + r * cos(a), r * sin(a));
      }
    to([250, 0], [274, 0]);
    arc(290, 0, 16, 16, Math.PI, Math.PI * 4, 40);
    to([330, 0]);
    now = -1;
    link([
      [1830, -76], [1890, -14], [2060, 0], [2220, 0], [2326, -4],
    ]);
  } else
    link([
      [1400, -176], [1600, -150], [1840, -60], [2080, -14], [2326, -4],
    ]);
  // Personal: a face in profile, then a spiral thought
  now = spot('Personal');
  set(2945, 2286, 5, 0.88);
  curve([
    [3090, -40], [3105, -95], [3128, -112], [3180, -108], [3196, -128], [3188, -146], [3202, -158], [3192, -170],
    [3204, -184], [3196, -202], [3232, -216], [3212, -262], [3196, -292], [3204, -330], [3180, -392], [3110, -432],
    [3020, -425], [2955, -370], [2945, -300], [2975, -235], [2970, -170],
  ]);
  curve([
    [2985, -215], [3010, -262],
  ]);
  for (let i = 0; i <= 110; i++) {
    const t = i / 110,
      a = Math.PI + t * TAU * 3;
    put(3085 + 75 * (1 - t) * cos(a), -310 + 62 * (1 - t) * sin(a));
  }
  now = -1;
  curve([
    [3098, -240], [3060, -100], [3140, -10], [3215, 0],
  ]);
  link([
    [2620, -6], [2760, -96], [2880, -70],
  ]);
  // Contact: a paper plane with a loop in its wake
  set(3930, 3016, -67, 0.56);
  link([[2970, -14], [3040, -50], W(4040, -110)]);
  now = spot('Contact');
  curve([
    [4110, -250], [4030, -310], [3970, -230], [4060, -140], [4240, -190], [4400, -262],
  ]);
  to(
    [4360, -330], [4640, -330], [4420, -215], [4400, -262], [4640, -330], [4440, -262], [4420, -215], [4470, -240],
    [4540, -190], [4640, -330],
  );
  // one long swoop round the back, into the satellite again
  now = -1;
  link([
    [3462, -246], [3530, -160], [3610, -52], [3690, -40], [3764, -130], [AROUND - 190, -233.5],
  ]);
  // spread the topics that are shown evenly around the wall
  const mid = TOPICS.map((_, k) => {
      const x = p.filter((_, i) => tag[i] === k).map(q => q[0]);
      return (Math.min(...x) + Math.max(...x)) / 2;
    }),
    move = mid.map((c, k) => (k * AROUND) / TOPICS.length - c + mid[0]);
  move.push(0);
  for (let i = 0, k = 0; i < p.length;) {
    if (tag[i] >= 0) {
      k = tag[i];
      p[i++][0] += move[k];
      continue;
    }
    let j = i,
      run = [0];
    while (j < p.length && tag[j] < 0) {
      run.push(
        run[run.length - 1] + Math.hypot(p[j][0] - (j > i ? p[j - 1][0] : p[j][0]), p[j][1] - (j > i ? p[j - 1][1] : p[j][1])),
      );
      j++;
    }
    for (let n = i; n < j; n++) p[n][0] += move[k] + ((move[k + 1] - move[k]) * run[n - i + 1]) / run[run.length - 1];
    i = j;
  }
  // long straight strokes need points along the way, or they would cut through the curved wall
  const P = [p[0]],
    G = [0],
    D = [0];
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1],
      b = p[i],
      n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 16));
    for (let j = 1; j <= n; j++) {
      P.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]);
      G.push(tag[i]);
      D.push(soft[i]);
    }
  }
  return { P, G, D };
}

// Nothing sits on a perfect circle: each drawing hangs nearer or farther, higher or lower, and sways a little.
export const HANG = [
  { out: 20, up: 8 },
  { out: 150, up: 34 },
  { out: -70, up: -14 },
  { out: 90, up: 12 },
  { out: -30, up: 44 },
];
