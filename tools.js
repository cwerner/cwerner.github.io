// Small helpers shared by the other files.
export const TAU = Math.PI * 2,
  sin = Math.sin,
  cos = Math.cos,
  mod = (a, n) => ((a % n) + n) % n;
export const RAD = 640, // the round wall the drawings hang on
  AROUND = RAD * TAU;
export const WHITE = a => `rgba(226,232,244,${a.toFixed(3)})`,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  ease = v => {
    v = clamp(v, 0, 1);
    return v * v * (3 - 2 * v);
  };
