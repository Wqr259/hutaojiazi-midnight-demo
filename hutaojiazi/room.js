import { drawWheel } from './wheel.js';
import { lathe } from './toys.js';

// The arena origin is (2,-5.7,-14) in the room. The open case is 26 × 25 units.
export function dressRoom(B, group, c) {
  const box = (x, y, z, w, h, d, col, opt = {}) => B.box(x, y, z, w, h, d, col, { s: 0.31, ...opt });
  const oval = (x, y, z, w, h, d, col, n = 500) => B.ball(x, y, z, w, h, d, n, col, { hollow: true });
  const rod = (a, b, r, col) => {
    const v = b.map((n, i) => n - a[i]),
      l = Math.hypot(...v);
    B.stick(
      ...a.map((n, i) => (n + b[i]) / 2),
      v.map((n) => n / l),
      l * 0.49,
      r,
      B.P[col],
      3,
    );
  };
  // Two walls, a sideboard top and front drawers establish a single furniture-scale corner.
  box(4, -12, -8, 38, 3.7, 38, c.wood, { s: 0.53 });
  box(4, -8.5, -8, 38.7, 0.35, 38.7, c.wood, { s: 0.49 });
  box(4, -8.7, 11.25, 38.5, 0.2, 0.23, c.gold);
  for (const x of [-5, 12]) {
    box(x, -11.7, 11, 15.8, 2.7, 0.23, c.wood);
    oval(x, -10.2, 11.29, 0.78, 0.32, 0.25, c.gold);
  }
  box(0, -14, -39, 78, 51, 1, c.blue, { s: 0.95, col: () => 15 });
  box(-17, -14, -3, 0.8, 51, 73, c.blue, { s: 0.9, col: () => 14 });
  box(-16.5, -5, -10, 0.3, 0.42, 59, c.wood);
  box(3, -5, -38.35, 40, 0.42, 0.3, c.wood);
  // Bed extends beyond the cabinet. The mattress edge, turned post and quilt remain readable in silhouette.
  box(16, -8, -32, 30, 7.5, 10, c.wood, { s: 0.52 });
  box(16, -0.5, -32, 31, 3.6, 10.4, c.white, { s: 0.44 });
  for (const x of [1.2, 30.7]) {
    lathe(B, x, -8, -27, 0.65, 12, c.wood);
    oval(x, 4.05, -27, 0.89, 0.98, 0.89, c.wood);
  }
  oval(9, 3.65, -30, 6.4, 1.45, 3.6, c.white, 1150);
  box(23, 2.85, -32, 13, 1.2, 10.5, c.blue, { s: 0.38 });
  box(23, -2, -26.6, 13, 6, 0.35, c.blue, {
    s: 0.36,
    col: (face, u, v) => (face === 'front' && (u % 0.19 < 0.015 || v % 0.28 < 0.025) ? 17 : 16),
  });
  group('girl', 8, 5.7, -29.7, () => {
    oval(8, 5.8, -30, 3.15, 2.75, 2.65, c.skin, 1080);
    oval(7.7, 7, -30.8, 3.35, 2.45, 2.5, c.wood, 900);
    for (const side of [-1, 1])
      rod([8 + side * 0.52, 6.36, -27.25], [8 + side * 1.58, 6.52, -27.48], 0.145, 2);
    oval(8.1, 5.78, -27.25, 0.42, 0.3, 0.41, c.skin, 140);
  });
  // A sleeve, wrist and four separate tapered fingers hang towards the winding key.
  group('arm', 14.4, 3.45, -25.8, () => {
    oval(15.1, 4.7, -27.35, 2.2, 1.73, 2.75, c.blue, 620);
    oval(14.6, 3.98, -24.95, 1.75, 1.26, 1.19, c.white, 470);
    oval(14.3, 3.4, -23.1, 1.46, 0.85, 2, c.skin, 700);
    for (let i = 0; i < 4; i++) {
      const x = 13.2 + 0.65 * i,
        z = -21.75 + Math.sin(i * 0.9) * 0.35;
      oval(x, 2.95, z, 0.32, 0.64, 0.83, c.skin, 180);
      oval(x, 2.42, z + 0.36, 0.3, 0.48, 0.4, c.skin, 145);
    }
    oval(12.98, 3.21, -23.1, 0.6, 0.52, 0.89, c.skin, 150);
  });
  group('key', 14.2, 1.6, -21.6, () => {
    rod([14.2, 0.45, -21.6], [14.2, 1.7, -21.6], 0.12, 8);
    for (const side of [-1, 1])
      for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI) / 16;
        B.iso(
          14.2 + side * 0.49 + 0.53 * Math.cos(a),
          1.8 + 0.45 * Math.sin(a),
          -21.6,
          0.105,
          B.P[8],
          3,
        );
      }
  });
  // The tree stands off the left end of the sideboard. One branch and ornament cross the corner.
  rod([-14, -10, -18], [-12, 21, -20], 1.05, 3);
  for (let j = 0; j < 6; j++) {
    const y = 4 + j * 2.7,
      z = -17.8 - j * 0.3,
      len = 11 - j * 0.83;
    rod([-13, y, z], [-13 + len, y - 0.43, z + 1.95], 0.19, 3);
    for (let i = 0; i < 42; i++) {
      const f = i / 42,
        x = -13 + len * f,
        by = y - 0.5 * f,
        bz = z + 1.9 * f;
      for (const sign of [-1, 1]) {
        const breadth = 1.8 * (1 - f) + 0.4;
        rod([x, by, bz], [x + 0.85, by - 0.44, bz + sign * breadth], 0.19, i % 3 ? 19 : 20);
      }
    }
    for (let i = 1; i < 5; i++)
      B.iso(-13 + (i * len) / 5, y - 0.43, -17 + i * 0.23, 0.17, B.P[i % 3 ? 9 : 13], 3, { em: true });
  }
  rod([-4, 3.62, -16], [-4, 2.12, -16], 0.046, 8);
  oval(-4, 0.94, -16, 1.16, 1.18, 1.16, c.red, 450);
  lathe(B, -4, 2.01, -16, 0.25, 0.2, c.gold);
  // Peripheral details use the same spatial birth-time field as the winding chamber.
  const first = B.count();
  B.born(0);
  for (let j = 0; j < 24; j++)
    box(-16 + j * 1.64, -8, -38.35, 0.095, 26, 0.16, c.blue, { s: 0.27, col: () => 16 });
  for (let j = 0; j < 20; j++)
    box(-16.54, -8, -36 + j * 2, 0.16, 24, 0.09, c.blue, { s: 0.26, col: () => 15 });
  box(-5, 6, -38.1, 13, 12, 0.3, c.blue);
  for (let i = 0; i < 9; i++)
    box(-12 + i * 0.59, 4.8, -37.7, 0.55, 15 - 0.3 * (i % 3), 0.54, c.red, { s: 0.32 });
  B.born(null);
  return [first, B.count()];
}

export function makeCase(B, group, c) {
  const box = (x, y, z, w, h, d, col, opt = {}) => B.box(x, y, z, w, h, d, col, { s: 0.3, ...opt });
  drawWheel(B, c, 2, -5.7, -14);
  // Front wall is pierced through; the teeth seen in the opening belong to the wheel itself.
  box(2, -8.1, -14, 26, 0.46, 25.8, c.wood);
  for (const x of [-10.85, 14.85]) box(x, -7.8, -14, 0.48, 8.05, 25.2, c.wood);
  box(2, -7.8, -26.56, 26, 8.05, 0.5, c.wood);
  for (const x of [-7.82, 11.82]) box(x, -7.8, -1.45, 6.36, 8.05, 0.48, c.wood);
  box(2, -7.8, -1.45, 13.4, 0.85, 0.48, c.wood);
  box(2, -4.2, -1.45, 13.4, 4.45, 0.48, c.wood);
  for (const y of [-7.0, -4.19]) box(2, y, -1.16, 13.5, 0.14, 0.19, c.gold);
  for (const x of [-4.65, 8.65]) box(x, -7, -1.14, 0.14, 2.94, 0.19, c.gold);
  for (const x of [-10.8, 14.8]) box(x, -7.8, -1.16, 0.44, 8.18, 0.3, c.gold);
  // Lid planks meet around the cut-out; the hinge has a real pivot along the rear edge.
  box(-7.4, -0.12, -14, 7.2, 0.42, 25, c.red);
  box(6.47, -0.12, -14, 4.76, 0.42, 25, c.red);
  box(13.03, -0.12, -14, 3.72, 0.42, 25, c.red);
  box(10, -0.12, -17.16, 2.32, 0.42, 18.68, c.red);
  box(10, -0.12, -3.46, 2.32, 0.42, 3.92, c.red);
  box(0.15, -0.12, -19.5, 8, 0.42, 14, c.red);
  box(0.15, -0.12, -2.34, 8, 0.42, 1.66, c.red);
  for (const x of [-3.8, 4.1]) box(x, 0.29, -7.86, 0.21, 0.17, 9.35, c.gold);
  for (const z of [-12.5, -3.22]) box(0.15, 0.28, z, 8.06, 0.19, 0.23, c.gold);
  for (const x of [-2.7, 2.85]) box(x, 0.4, -12.5, 1.02, 0.42, 0.65, c.gold);
  group('hatch', 0.15, 0.42, -12.5, () => {
    box(0.15, 0.4, -7.85, 7.82, 0.32, 9.08, c.wood);
    for (const x of [-2.85, 3.15]) box(x, 0.72, -7.85, 0.25, 0.085, 8.76, c.gold);
    box(0.15, 0.73, -3.7, 1.46, 0.13, 0.32, c.gold);
  });
  group('latch', 4.18, 0.51, -6.65, () => box(4.18, 0.55, -6.65, 1.6, 0.18, 0.26, c.gold));
}
