import { lathe } from './toys.js';
import { colors as c } from './stage.js';

export function sculptKing(B, group) {
  const fur = [30, 32, 33, 27];
  const ball = (x, y, z, a, b, d, col, n = 160) => B.ball(x, y, z, a, b, d, n, col, { hollow: true });
  const bead = (x, y, z, r, id) => B.iso(x, y, z, r, B.P[id], 3);
  group('coat', 0, 0, 0, () => {
    ball(0, 0.18, 0, 1.04, 1.02, 0.74, c.red, 440);
    ball(0, 0.48, 0.55, 0.56, 0.66, 0.25, c.white);
    for (let j = 0; j < 4; j++) bead(0, 0.08 + j * 0.22, 0.8, 0.074, 8);
    for (const k of [-1, 1]) ball(k * 0.77, 0.74, 0, 0.43, 0.23, 0.47, c.gold);
    ball(0, -0.38, -0.38, 0.96, 0.69, 0.67, c.red);
  });
  group('head', 0, 0, 0, () => {
    ball(0, 0, 0, 0.87, 0.86, 0.74, fur, 440);
    for (const k of [-1, 1]) {
      ball(k * 0.87, 0.53, -0.18, 0.49, 0.55, 0.19, fur);
      ball(k * 0.87, 0.54, -0.02, 0.33, 0.37, 0.085, c.skin);
      ball(k * 0.36, 0.12, 0.67, 0.17, 0.21, 0.13, c.white, 90);
      ball(k * 0.36, 0.13, 0.79, 0.078, 0.12, 0.052, c.blue, 48);
      ball(k * 0.72, 0.12, 0.47, 0.095, 0.14, 0.12, c.white, 54);
      bead(k * 0.79, 0.14, 0.49, 0.068, 1);
      for (let q = 0; q < 3; q++) {
        const dir = [k * 0.94, (q - 1) * 0.22, 0.18],
          l = Math.hypot(...dir);
        B.stick(
          k * 0.72,
          -0.2 + (q - 1) * 0.12,
          0.88,
          dir.map((v) => v / l),
          0.34,
          0.023,
          B.P[27],
          3,
        );
      }
    }
    ball(0, -0.18, 0.7, 0.4, 0.33, 0.49, c.skin);
    ball(0, -0.11, 1.12, 0.19, 0.14, 0.14, c.blue, 90);
    lathe(B, 0, 0.66, -0.12, 0.73, 0.32, c.gold);
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7;
      B.box(0.64 * Math.cos(a), 0.96, -0.12 + 0.64 * Math.sin(a), 0.19, 0.31, 0.19, c.gold);
      bead(0.64 * Math.cos(a), 1.29, -0.12 + 0.64 * Math.sin(a), 0.105, 13);
    }
  });
  for (const k of [-1, 1]) {
    group('boot' + k, 0, 0, 0, () => {
      ball(0, 0.48, 0, 0.31, 0.51, 0.32, c.blue);
      ball(0, 0.18, 0.16, 0.34, 0.21, 0.52, c.wood);
    });
    group('arm' + k, 0, 0, 0, () => {
      ball(0, 0, 0.36, 0.29, 0.3, 0.49, c.red);
    });
    group('sleeve' + k, 0, 0, 0, () => {
      ball(0, 0, 0.28, 0.23, 0.24, 0.38, c.red);
    });
    group('paw' + k, 0, 0, 0, () => {
      ball(0, 0, 0, 0.26, 0.24, 0.28, fur);
    });
  }
  group('tail', 0, 0, 0, () => {
    for (let i = 0; i < 24; i++)
      ball(
        Math.sin(i * 0.12) * 0.85,
        0.1 + i * 0.022,
        -i * 0.105,
        0.135 - i * 0.003,
        0.13,
        0.13,
        c.skin,
        18,
      );
  });
  group('buckle', 0, 0, 0, () => {
    lathe(B, 0, -0.14, 0, 0.55, 0.14, c.gold, true);
    for (let i = 0; i < 30; i++) {
      const a = i * 0.25,
        r = 0.1 + i * 0.009;
      bead(r * Math.cos(a), 0.045, r * Math.sin(a), 0.052, 9);
    }
  });
  group('blade', 0, 0, 0, () => {
    B.box(0, 0, 2.55, 0.31, 0.13, 5.12, c.gold);
    B.box(0, 0.13, 2.8, 0.095, 0.038, 4.43, c.white);
    for (let i = 0; i < 9; i++) bead(0, 0.06, 4.9 + i * 0.055, 0.14 - i * 0.012, 8);
    B.box(0, 0, 0.75, 0.66, 0.23, 0.15, c.wood);
    lathe(B, 0, 0, 0.09, 0.22, 0.16, c.gold);
  });
}
const sat = (v) => Math.max(0, Math.min(1, v));
export function poseKing(pose, g, t) {
  const b = g.boss,
    active = g.phase === 'boss',
    s = b.state,
    a = b.age;
  const hurt = s === 'hurt' ? sat(a / 1.65) : 0;
  const limp =
    s === 'stuck'
      ? sat(a / 0.78)
      : s === 'hurt'
        ? 1 - sat(a / 0.49)
        : s === 'recover' && b.wasStuck
          ? 1 - sat(a / 0.66)
          : 0;
  const tug = s === 'stuck' ? Math.sin(a * 5) * 0.09 * limp : 0;
  const wind = s === 'telegraph' ? sat(a / 1.1) : 0,
    pace = s === 'pace' || s === 'hurt',
    stride = pace ? Math.sin(t * 7) : 0;
  const drop = active ? (b.round === 3 && s === 'hurt' ? -4.8 * hurt * hurt : 0) : -32;
  const ang = b.yaw,
    cos = Math.cos(ang),
    sin = Math.sin(ang);
  function joint(id, x, y, z, yaw = 0, pitch = 0) {
    pose(id, b.x + x * cos - z * sin, y + drop, b.z + x * sin + z * cos, ang + yaw, undefined, 1, pitch);
  }
  for (const k of [-1, 1]) {
    joint(
      'boot' + k,
      k * (0.55 + limp * 0.18),
      Math.max(0, k * stride) * 0.24,
      k * stride * 0.45 + k * limp * 0.5,
      0,
      k * limp * 0.51,
    );
  }
  joint(
    'coat',
    0,
    1.6 - 0.83 * limp + Math.abs(stride) * 0.09,
    0.52 * limp,
    wind * 0.35,
    0.82 * limp - 0.2 * wind,
  );
  joint('tail', 0, 0.55, -0.41, Math.sin(t * 3) * 0.38);
  const headY = 3.2 - 2.39 * limp + tug,
    headZ = 1.36 * limp;
  const pitch = limp * 1.22 + wind * 0.1;
  joint('head', 0, headY, headZ, 0, pitch);
  const side = -0.86,
    up = 0.86,
    front = 0.39;
  const localZ = headZ + front * Math.cos(pitch) + up * Math.sin(pitch);
  const y = headY + up * Math.cos(pitch) - front * Math.sin(pitch);
  const clasp = {
    x: b.x + side * cos - localZ * sin,
    z: b.z + side * sin + localZ * cos,
    y: y + drop + 0.06,
  };
  pose('buckle', clasp.x, clasp.y, clasp.z, ang);
  const blade = ['stuck', 'sweep', 'telegraph'].includes(s) ? b.angle : ang + Math.PI / 2;
  const vx = Math.cos(blade),
    vz = Math.sin(blade);
  const grip = [b.x + 0.89 * vx, drop + 1.26 - 0.66 * limp + 0.15 * wind, b.z + 0.89 * vz];
  const tilt = (grip[1] - drop - 0.09) / 5.28;
  pose('blade', ...grip, blade - Math.PI / 2, undefined, 1, tilt);
  function limb(id, from, to) {
    const dx = to[0] - from[0],
      dy = to[1] - from[1],
      dz = to[2] - from[2];
    pose(id, ...from, Math.atan2(-dx, dz), undefined, 1, -Math.atan2(dy, Math.hypot(dx, dz)));
  }
  for (const k of [-1, 1]) {
    const shoulder = [
      b.x + k * 0.84 * cos - 0.39 * limp * sin,
      drop + 2.32 - 1.24 * limp,
      b.z + k * 0.84 * sin + 0.39 * limp * cos,
    ];
    const hand =
      s === 'hurt' && k < 0
        ? [b.x - 0.46 * cos, drop + 3.58, b.z - 0.46 * sin]
        : [
            grip[0] + vx * (0.21 + k * 0.27),
            grip[1] + 0.12 + k * 0.03,
            grip[2] + vz * (0.21 + k * 0.27),
          ];
    const elbow = shoulder.map((v, i) => (v + hand[i]) * 0.5);
    elbow[0] += k * 0.24 * cos;
    elbow[1] -= 0.2;
    elbow[2] += k * 0.24 * sin;
    limb('arm' + k, shoulder, elbow);
    limb('sleeve' + k, elbow, hand);
    pose('paw' + k, ...hand);
  }
  return clasp;
}
