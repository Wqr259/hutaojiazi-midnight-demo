import { lathe } from './toys.js';
export function dressStage(B, group, c) {
  const box = (x, y, z, w, h, d, col, opt) => B.box(x, y, z, w, h, d, col, { s: 0.19, ...opt });
  const ball = (x, y, z, rx, ry, rz, col, n = 100) =>
    B.ball(x, y, z, rx, ry, rz, n, col, { hollow: true });
  const light = (x, y, z, col, size = 0.075) => B.iso(x, y, z, size, B.P[col], 3, { em: true });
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
  // A floor marker stays directly below the soldier when jumping.
  group('shadow', 0, 0, 0, () => {
    B.disc(0, 0.028, 0, [0, 1, 0], 0.28, 0.014, B.P[2], 2);
  });
}
export function poseTheatre(pose, g, t, st, stage) {
  const vacated = ['climb', 'return', 'finale', 'complete'].includes(g.phase);
  for (const side of [-1, 1]) pose('lock' + side, 0, vacated ? -40 : -3.68, 0);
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
    fixed || g.phase === 'climb' ? -25 : -3.68,
    fixed ? -1.35 : 0,
    g.phase === 'boss' ? Math.sin(t * 4) * 0.11 : 0,
  );
  for (let i = 0; i < 3; i++)
    pose('tooth' + i, 0, fixed || g.phase === 'climb' || i < g.boss.round - 1 ? -45 : -3.68);
  pose('trap', 0, vacated ? -40 : -3.68);
  const carried = ['return', 'finale'].includes(g.phase);
  pose(
    'spring',
    carried ? st.x - 0.45 : final ? 9.55 : 0,
    carried ? st.y - 4.35 : final ? -3.7 : vacated ? -32 : -3.68 + Math.sin(t * 3) * 0.04,
    carried ? st.z + 10 : final ? 10 : 0,
    t * 0.9,
  );
  pose('girl', 0, final ? 0.48 : 0, 0, final ? 0.13 : 0);
  pose('arm', 0, final ? -0.54 : 0, final ? 0.3 : 0);
  pose('key', 0, 0, 0, final ? t : 0);
  const surface = stage.surface(st.x, st.z, st.y + 0.08);
  pose('shadow', st.x, surface ? surface.y : -40, st.z);
}
