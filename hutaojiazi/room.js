import { drawWheel } from './wheel.js';
import { lathe } from './toys.js';

// Ordered from the cool plaster in shade to the tree-lit patch on the rear wall.
export const wallPalette = [
  0x28374b, 0x303e52, 0x39475a, 0x414e60, 0x4b5262, 0x585663, 0x645d65, 0x706466,
];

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
  // Staggered floorboards continue below both pieces of furniture.
  const floorY = -15;
  box(16, floorY - 0.24, -7, 68, 0.24, 66, c.wood, {
    s: 0.43,
    skip: ['front', 'back', 'left', 'right'],
    col: (_face, _u, _v, [x, , z]) => {
      const row = Math.floor((z + 40) / 3.6);
      const along = x + 30 + (row % 3) * 5.8;
      const end = Math.floor(along / 17);
      const underBed = x > 1 && x < 32 && z < -25.5;
      const underCabinet = x < 18.4 && z < 5 && z > -28;
      if ((z + 40) % 3.6 < 0.38 || along % 17 < 0.43) return 2;
      const postShadow = x >= 30.2 && x < 36 && Math.abs(z + 27 + (x - 30.7) * 0.42) < 0.85;
      if (postShadow) return 2;
      if (underBed || underCabinet) return 3;
      return (end + row * 2) % 4 === 0 ? 4 : 3;
    },
  });
  // A projecting lip casts a dark band above the inset drawer fronts.
  box(1.1, -13.3, -12, 31.6, 4.8, 32, c.wood, { s: 0.47 });
  box(1.1, -8.8, -12, 32.6, 0.65, 32.9, c.wood, { s: 0.39 });
  box(1.1, -9.06, 4.1, 32.0, 0.25, 0.3, c.wood, { col: () => 2 });
  for (const x of [-6.55, 8.75]) {
    box(x, -12.85, 4.05, 14.65, 3.4, 0.26, c.wood);
    oval(x, -11.16, 4.38, 0.72, 0.34, 0.28, c.gold);
  }
  for (const x of [-13.8, 16]) {
    for (const z of [-26.8, 3.05]) box(x, floorY, z, 1.25, 1.8, 1.35, c.wood);
  }
  const wallStart = B.P.length - wallPalette.length;
  const cornerX = 35.5;
  const plaster = (value, x, y) => {
    const stipple = 0.35 * Math.sin(Math.floor(x * 2) * 7.1 + Math.floor(y * 2) * 3.8);
    return wallStart + Math.max(0, Math.min(7, Math.round(value + stipple)));
  };
  box(9.45, floorY, -39, 52.1, 52, 1, c.blue, {
    s: 0.52,
    skip: ['back', 'top', 'left', 'right'],
    col: (_face, _u, _v, [x, y]) => {
      const glow = Math.exp(-(((x + 10) / 17) ** 2 + ((y - 8) / 13) ** 2));
      return plaster(2.95 + 4.0 * glow - Math.max(0, x - 22) * 0.09, x, y);
    },
  });
  box(cornerX + 0.35, floorY, -5, 0.7, 52, 67, c.blue, {
    s: 0.54,
    skip: ['back', 'top', 'front', 'right'],
    col: (_face, _u, _v, [, y, z]) =>
      plaster(1.35 + 0.55 * Math.sin((z + 32) * 0.09) - 0.45 * Math.exp(-((y + 14) ** 2) / 8), z, y),
  });
  box(-17, floorY, -3, 0.8, 52, 73, c.blue, { s: 0.9, col: () => 14 });
  // The skirting meets at the same inside corner as the plaster.
  for (const [y, h, depth, ink] of [
    [floorY, 1.5, 0.38, 3],
    [floorY + 1.5, 0.22, 0.52, 4],
  ]) {
    box(9.45, y, -38.5 + depth / 2, 52.1, h, depth, c.wood, { col: () => ink });
    box(cornerX - depth / 2, y, -5, depth, h, 67, c.wood, { col: () => ink });
    box(-16.6 + depth / 2, y, -5, depth, h, 67, c.wood, { col: () => ink });
  }
  // Bed extends beyond the cabinet. The mattress edge, turned post and quilt remain readable in silhouette.
  box(16, -8, -32, 30, 7.5, 10, c.wood, { s: 0.52 });
  box(16, -0.5, -32, 31, 3.6, 10.4, c.white, { s: 0.44 });
  for (const x of [1.2, 30.7]) {
    box(x, floorY, -27, 1.3, 7.15, 1.3, c.wood);
    lathe(B, x, -8, -27, 0.65, 12, c.wood);
    oval(x, 4.05, -27, 0.89, 0.98, 0.89, c.wood);
  }
  oval(9, 3.65, -30, 6.4, 1.45, 3.6, c.white, 1150);
  box(23, 2.85, -32, 13, 1.2, 10.5, c.blue, { s: 0.38 });
  box(23, -2, -26.6, 13, 6, 0.35, c.blue, {
    s: 0.36,
    col: (face, u, v) => (face === 'front' && (u % 0.19 < 0.015 || v % 0.28 < 0.025) ? 17 : 16),
  });
  // Her near cheek rests on the folded lower hand; the shoulder rises behind the jaw.
  oval(15.3, 5, -31.1, 4.5, 1.95, 2.6, c.blue, 820);
  oval(20.5, 4.25, -31.6, 5.7, 1.65, 3.9, c.blue, 900);
  oval(11.25, 5.12, -30.3, 1.65, 1, 1.25, c.skin);
  oval(8.4, 4.85, -27.85, 2.3, 0.58, 0.89, c.white);
  oval(7.8, 5.01, -27.6, 1.35, 0.44, 0.78, c.skin);
  group('girl', 8, 5.7, -29.7, () => {
    oval(8.15, 6.52, -29.65, 3.36, 1.95, 2.22, c.skin, 1200);
    oval(6.63, 6.82, -30.28, 2.64, 2, 2.15, c.wood, 800);
    for (let i = 0; i < 4; i++)
      oval(5.15 + i * 0.54, 6.14 + i * 0.31, -28.48 - i * 0.1, 0.67, 0.91, 0.58, c.wood, 170);
    oval(6.05, 7.65, -29, 0.82, 0.7, 0.44, c.skin, 180);
    oval(6.07, 7.69, -28.7, 0.43, 0.38, 0.2, c.red, 100);
    rod([7.72, 7.21, -27.45], [8.1, 6.9, -27.23], 0.16, 2);
    rod([8.1, 6.9, -27.23], [8.54, 6.78, -27.19], 0.15, 2);
    rod([7.48, 7.44, -27.49], [7.94, 7.55, -27.48], 0.13, 3);
    oval(9.06, 6.37, -27.34, 0.52, 0.39, 0.55, c.skin, 180);
    rod([9.38, 5.91, -27.5], [9.91, 5.96, -27.7], 0.11, 3);
    for (let i = 0; i < 4; i++)
      oval(4.83 - i * 0.63, 5.55 - i * 0.14, -29.48 + (i % 2) * 0.27, 0.7, 0.57, 0.64, c.wood, 160);
    oval(2.81, 5.11, -29.19, 0.32, 0.42, 0.34, c.red, 110);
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
  // Tiers of radial boughs taper towards the crown.
  const tx = -11.4,
    tz = -19.4;
  rod([tx, -9, tz], [tx, 18, tz], 0.66, 3);
  for (let tier = 0; tier < 8; tier++) {
    const y = -1 + tier * 2.46,
      reach = 8.5 - tier * 0.98;
    for (let j = 0; j < 9; j++) {
      const a = (j * Math.PI * 2) / 9 + tier * 0.47,
        r = reach * (0.89 + 0.11 * Math.cos(j * 4 + tier));
      const branch = (f, side = 0) => [
        tx + r * f * Math.cos(a) - side * Math.sin(a),
        y + 1.28 - 2.15 * f + 0.72 * f * f,
        tz + r * f * Math.sin(a) + side * Math.cos(a),
      ];
      rod(branch(0), branch(0.92), 0.19, 19);
      for (let k = 1; k <= 4; k++) {
        const f = k * 0.19;
        for (const sign of [-1, 1]) {
          const tip = branch(f + 0.21, sign * (1 - f) * r * 0.38),
            base = branch(f - 0.16);
          tip[1] -= 0.42;
          rod(base, tip, 0.3 + (1 - f) * 0.33, (k + j + tier) % 4 === 0 ? 20 : 19);
        }
      }
      if (j % 2 === 0) {
        const tip = branch(0.93);
        B.iso(...tip, 0.19, B.P[9], 3, { em: true });
        if ((j + tier) % 4 === 0 && tier < 6) {
          rod(tip, [tip[0], tip[1] - 0.55, tip[2]], 0.055, 8);
          oval(tip[0], tip[1] - 0.91, tip[2], 0.49, 0.54, 0.49, (j + tier) % 8 ? c.gold : c.red, 120);
          B.iso(tip[0] - 0.12, tip[1] - 0.68, tip[2] + 0.32, 0.1, B.P[29], 3);
        }
      }
    }
  }
  // Peripheral details use the same spatial birth-time field as the winding chamber.
  const first = B.count();
  B.born(0);
  // Broken silhouettes at the edge of the tree's light use the detail reveal.
  for (let i = 0; i < 6; i++) {
    const y = 3 + i * 2.1,
      tip = -3 - i * 0.85;
    rod([-16.4, y + 1.7, -38.21], [tip, y, -38.21], 0.22, wallStart + 3);
    for (let j = 1; j < 6; j++) {
      const x = -16.4 + ((tip + 16.4) * j) / 6,
        height = y + 1.7 * (1 - j / 6);
      rod([x, height, -38.18], [x + 1.1, height - 0.8, -38.18], 0.16, wallStart + 4);
    }
  }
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
