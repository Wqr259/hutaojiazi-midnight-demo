import { lathe } from './toys.js';
export function dressStage(B, group, c) {
  const box = (x, y, z, w, h, d, col, opt) => B.box(x, y, z, w, h, d, col, { s: 0.19, ...opt });
  const ball = (x, y, z, rx, ry, rz, col, n = 100) =>
    B.ball(x, y, z, rx, ry, rz, n, col, { hollow: true });
  const light = (x, y, z, col, size = 0.075) => B.iso(x, y, z, size, B.P[col], 3, { em: true });
  // A dark wooden tabletop under the floating toys, and tall window panes.
  box(4, -5.1, -6, 48, 0.4, 36, c.wood, {
    s: 0.52,
    col: (face, u, v) => (face === 'top' ? (Math.floor(v * 16) % 3 === 0 ? 2 : 3) : 2),
  });
  box(4, -4.7, -20, 48, 20, 0.4, c.blue, { s: 0.56, col: () => 14 });
  for (const x of [-8, -1, 6, 13, 20]) {
    box(x, 2, -19.65, 5.9, 8, 0.18, c.blue, { s: 0.36, col: () => 15 });
    box(x, 2, -19.48, 0.12, 8, 0.14, c.gold);
    box(x, 6, -19.48, 5.9, 0.14, 0.14, c.gold);
    for (let k = 0; k < 8; k++)
      light(x + Math.sin(k * 9.1) * 2.5, 2.8 + ((k * 0.87) % 6.8), -19.35, 27, 0.04);
  }
  // The arena is the hinged lid. Brass posts and the lacquered case tie the three heights together.
  box(5.4, -4.55, -7.25, 12.4, 2.65, 7.8, c.wood, { s: 0.27 });
  box(5.4, -2.05, -7.25, 12.55, 0.22, 7.95, c.gold, { s: 0.27 });
  box(5.4, -1.84, -7.25, 12.32, 0.35, 7.8, c.red, { s: 0.27 });
  for (const x of [0.1, 2.65, 5.2, 7.75, 10.3]) {
    box(x, -4.14, -3.28, 1.95, 1.28, 0.08, c.red);
    ball(x, -3.54, -3.12, 0.14, 0.14, 0.1, c.gold, 32);
  }
  for (const [x, z, base, top] of [
    [0.45, -10, -1.5, 3.48],
    [10, -10, -1.5, 1.4],
    [10, 0, -4.6, 0.74],
    [6.15, 0, -4.6, 0.13],
    [0, 0, -4.6, -1.16],
  ]) {
    lathe(B, x, base, z, 0.43, top - base, c.wood);
    lathe(B, x, top - 0.22, z, 0.59, 0.2, c.gold, true);
  }
  for (const [x, z, h] of [
    [-6, -14, 13],
    [15, -15, 10],
    [-5, 1, 6],
  ]) {
    box(x, -4.7, z, 0.65, 2, 0.7, c.wood);
    for (let layer = 0; layer < 4; layer++) {
      const base = -3.5 + layer * h * 0.18,
        r = h * (0.26 - 0.045 * layer);
      for (let row = 0; row < 8; row++) {
        const rad = r * (1 - row / 9);
        const n = Math.ceil(rad * 24);
        for (let i = 0; i < n; i++) {
          const a = (i * 2 * Math.PI) / n;
          const tip = 0.12 * Math.cos(a * 9 + layer);
          const nx = Math.cos(a),
            nz = Math.sin(a);
          const col = nx + nz > 0.7 ? 20 : nz > -0.1 ? 19 : 18;
          B.disc(
            x + (rad + tip) * nx,
            base + row * h * 0.045 + tip,
            z + (rad + tip) * nz,
            [nx * 0.8, 0.6, nz * 0.8],
            Math.max(0.21, h * 0.023),
            0.055,
            B.P[col],
            3,
          );
        }
      }
      for (let i = 0; i < 15; i++) {
        const a = (i * 2 * Math.PI) / 15 + layer * 0.5;
        const lx = x + (r + 0.12) * Math.cos(a),
          lz = z + (r + 0.12) * Math.sin(a);
        light(lx, base + 0.12, lz, i % 4 ? 9 : 13, 0.11);
        if (i % 3 === 0) ball(lx, base - 0.06, lz, 0.145, 0.16, 0.145, i % 2 ? c.red : c.gold, 30);
      }
    }
    light(x, -3.5 + h * 0.86, z, 9, 0.25);
  }
  for (let i = 0; i < 14; i++) {
    const x = -4 + ((i * 6.13) % 20),
      z = -15 + ((i * 3.71) % 17);
    const w = 1.5 + (i % 3) * 0.6,
      h = 1.1 + (i % 4) * 0.35;
    B.born(0.18 + (i % 6) * 0.24);
    const col = [c.red, c.pine, c.blue][i % 3];
    box(x, -4.68, z, w, h, w, col);
    box(x, -4.67, z, 0.25, h + 0.02, w + 0.04, c.gold);
    box(x, -4.67 + h, z, w + 0.02, 0.04, 0.25, c.gold);
    B.born(null);
  }
  // Pinwheel gears beneath the clockwork path.
  for (const [i, x, y, z, r] of [
    [0, 8, 0.6, -4, 1.35],
    [1, 10.5, 0.68, -5.1, 1.45],
    [2, 8.6, 0.76, -7, 1.34],
  ]) {
    group('gear' + i, x, y, z, () => {
      B.born(1e6);
      lathe(B, x, y, z, r, 0.22, c.gold, true);
      for (let j = 0; j < 12; j++) {
        const a = (j * Math.PI) / 6;
        box(x + r * Math.cos(a), y, z + r * Math.sin(a), 0.43, 0.27, 0.43, c.wood, { rot: -a });
      }
      lathe(B, x, y + 0.22, z, 0.23, 0.19, c.blue);
      B.born(null);
    });
  }
  const bx = 11.35,
    bz = 0.78;
  group('dancer', bx, 2.35, bz, () => {
    lathe(B, bx, 2.35, bz, 0.35, 0.14, c.gold);
    box(bx, 2.48, bz, 0.12, 0.61, 0.14, c.skin);
    ball(bx, 3.07, bz, 0.51, 0.17, 0.45, c.white);
    ball(bx, 3.35, bz, 0.18, 0.32, 0.17, c.red);
    ball(bx, 3.77, bz, 0.2, 0.23, 0.18, c.skin);
    ball(bx, 3.96, bz - 0.04, 0.16, 0.13, 0.15, c.wood);
    for (const sign of [-1, 1])
      for (let j = 0; j < 6; j++)
        ball(bx + sign * (0.15 + 0.055 * j), 3.49 + 0.04 * j, bz, 0.09, 0.075, 0.07, c.skin, 18);
  });
  for (let sign of [-1, 1])
    group('lock' + sign, 0.45, 6.17, -10, () => {
      box(0.45 + sign * 0.24, 6.17, -10, 0.45, 0.09, 0.71, c.blue);
      box(0.45 + sign * 0.24, 6.26, -10, 0.12, 0.045, 0.53, c.gold);
    });
  group('mouse', 0.45, 4.45, -10, () => {
    ball(0.45, 5, -10, 0.64, 0.66, 0.54, c.blue);
    ball(0.45, 5.64, -9.96, 0.56, 0.48, 0.46, c.blue);
    for (const sign of [-1, 1]) {
      ball(0.45 + sign * 0.44, 5.94, -9.99, 0.27, 0.3, 0.16, c.blue);
      ball(0.45 + sign * 0.44, 5.95, -9.85, 0.17, 0.19, 0.065, c.red);
      ball(0.45 + sign * 0.2, 5.69, -9.53, 0.07, 0.09, 0.06, c.white);
      light(0.45 + sign * 0.2, 5.68, -9.48, 1, 0.037);
    }
    ball(0.45, 5.5, -9.48, 0.3, 0.18, 0.21, c.skin);
    ball(0.45, 5.56, -9.27, 0.1, 0.075, 0.09, c.red);
    for (let i = 0; i < 14; i++)
      ball(
        0.45 - i * 0.09,
        4.62 + 0.11 * Math.sin(i * 0.6),
        -10.12 - i * 0.035,
        0.1,
        0.08,
        0.09,
        c.skin,
        12,
      );
  });
  for (let i = 0; i < 3; i++)
    group('tooth' + i, 0.45, 6.15, -10, () => {
      const a = i * 2.09;
      box(0.45 + 0.48 * Math.cos(a), 6.12, -10 + 0.45 * Math.sin(a), 0.2, 0.31, 0.21, c.gold);
    });
  group('spring', 0.45, 6.23, -10, () => {
    for (let i = 0; i < 56; i++) {
      const a = i * 0.26,
        r = 0.06 + i * 0.008;
      light(0.45 + r * Math.cos(a), 6.3 + r * Math.sin(a), -9.94, 8, 0.06);
    }
  });
  group('trap', -1.15, 4.45, -11.35, () => {
    box(-1.15, 4.45, -11.35, 1.35, 0.7, 1.1, c.pine);
    box(-1.15, 5.15, -11.35, 1.42, 0.14, 1.17, c.red);
  });
  // Sleeping child at the far end of the table. Her hand reaches for the key at dawn.
  box(5, -4.5, -14.4, 3.65, 8.72, 1.85, c.wood);
  box(5, 4.2, -14.4, 3.7, 0.65, 1.9, c.blue);
  ball(4.7, 5.2, -14.4, 1.3, 0.5, 0.72, c.white);
  group('girl', 6.05, 2.25, -14.35, () => {
    ball(6.05, 2.24, -14.38, 0.59, 0.6, 0.48, c.skin);
    ball(6.02, 2.5, -14.55, 0.63, 0.52, 0.44, c.wood);
    for (const sign of [-1, 1]) box(6.05 + sign * 0.21, 2.24, -13.92, 0.16, 0.055, 0.04, c.wood);
  });
  group('arm', 5.6, 2, -13.85, () => {
    ball(5.6, 2, -13.85, 0.55, 0.17, 0.19, c.skin);
  });
  group('key', 7.55, 1.05, -0.15, () => {
    for (const sign of [-1, 1])
      for (let j = 0; j < 20; j++) {
        const a = (j * Math.PI) / 10;
        light(7.45 + 0.15 * Math.cos(a), 1.05 + sign * 0.18 + 0.17 * Math.sin(a), -0.1, 8, 0.055);
      }
  });
  // A floor marker stays directly below the soldier when jumping.
  group('shadow', 0, 0, 0, () => {
    B.disc(0, 0.028, 0, [0, 1, 0], 0.28, 0.014, B.P[2], 2);
  });
}
export function poseTheatre(pose, g, t, st, stage) {
  const open = g.phase === 'boss' && g.boss.state === 'stuck';
  for (const side of [-1, 1])
    pose(
      'lock' + side,
      open ? side * 0.42 : 0,
      ['pickup', 'return', 'finale', 'complete'].includes(g.phase) ? -40 : 0,
      0,
    );
  const fixed = ['pickup', 'return', 'finale', 'complete'].includes(g.phase);
  const final = g.phase === 'complete',
    active = !['wake', 'stage'].includes(g.phase);
  for (let i = 0; i < 3; i++)
    pose('gear' + i, 0, 0, 0, active ? g.motion * (i % 2 ? -0.55 : 0.55) : 0, g.gearAt + i * 0.19);
  pose(
    'dancer',
    0,
    final ? 0.1 * Math.abs(Math.sin(t * 3)) : 0,
    0,
    final ? t * 2 : active ? Math.PI : 0,
  );
  pose(
    'mouse',
    fixed ? -1.6 : 0,
    fixed ? -1 : 0,
    fixed ? -1.35 : 0,
    g.phase === 'boss' ? Math.sin(t * 4) * 0.11 : 0,
  );
  for (let i = 0; i < 3; i++) pose('tooth' + i, 0, fixed || i < g.boss.round - 1 ? -45 : 0);
  const carried = ['return', 'finale'].includes(g.phase);
  pose(
    'spring',
    carried ? st.x - 0.45 : final ? 9.55 : 0,
    carried ? st.y - 4.35 : final ? -3.7 : fixed ? -0.62 : Math.sin(t * 3) * 0.04,
    carried ? st.z + 10 : final ? 10 : 0,
    t * 0.9,
  );
  pose('girl', 0, 3.2 + (final ? 0.35 : 0), 0, final ? 0.25 : 0);
  pose('arm', final ? 0.5 : 0, 3.2 + (final ? 0.27 : 0), final ? 0.45 : 0);
  pose('key', -1.22, 4.25, -13.2, final ? t : 0);
  const surface = stage.surface(st.x, st.z, st.y + 0.08);
  pose('shadow', st.x, surface ? surface.y : -40, st.z);
}
