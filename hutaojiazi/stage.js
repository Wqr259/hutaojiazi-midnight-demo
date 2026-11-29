export const colors = {
  wood: [2, 3, 4, 5],
  gold: [6, 7, 8, 9],
  red: [10, 11, 12, 13],
  blue: [14, 15, 16, 17],
  pine: [18, 19, 20, 21],
  skin: [22, 23, 24, 25],
  white: [26, 27, 28, 29],
};
export const palette = [
  0x182033, 0x141624, 0x412937, 0x724341, 0xaa6751, 0xd59a71, 0x775232, 0xae7437, 0xe3ab50, 0xffdf8f,
  0x522b40, 0x803044, 0xc44151, 0xeb6867, 0x24354b, 0x304766, 0x4f748b, 0x7aa4ac, 0x173c3c, 0x22564c,
  0x37765f, 0x609675, 0x905344, 0xc78461, 0xf1af83, 0xffdab0, 0x7f7890, 0xbab0bc, 0xe1d8ca, 0xfff2d5,
];
import { makeSurfaces } from './surfaces.js';

import { dressStage } from './theatre.js';
export function buildStage(B) {
  const space = makeSurfaces(B);
  const { group, disc, platform } = space;
  const c = colors;
  dressStage(B, group, c);
  platform('start', 0, 0, 0, 3, 3, c.red, 1.15);
  B.box(0, -1.14, 0, 0.42, 1.15, 3.02, c.gold);
  platform('block', 2.5, 0.42, 0, 1.65, 2, c.blue);
  platform('block2', 4.3, 0.82, 0, 1.5, 1.8, c.wood);
  disc('drum', 6.15, 0.95, 0, 0.93, 0.84, c.red);
  disc('hub', 10, 2.35, 0, 2.68, 1.65, c.wood);
  const pin = disc('pin', 10, 2.61, 0, 0.78, 0.26, c.gold);
  const lift = disc('lift', 10, 2.46, -3.9, 0.98, 0.45, c.blue);
  disc('engine', 10, 2.6, -10, 2.05, 1.25, c.wood);
  const pin2 = disc('pin2', 10, 2.89, -10, 0.77, 0.29, c.gold);
  const steps = [
    disc('lid1', 6.85, 3.24, -10, 0.95, 0.5, c.pine),
    disc('lid2', 4.95, 3.88, -10, 0.9, 0.52, c.pine),
  ];
  disc('arena', 0.45, 4.45, -10, 3.65, 1, c.red);
  group('portal', 1.25, 4.45, -10.5, () => {
    for (let i = 0; i < 72; i++) {
      const a = (i * Math.PI) / 36;
      B.iso(1.25 + 1.22 * Math.cos(a), 6.33 + 1.22 * Math.sin(a), -10.5, 0.14, B.P[i % 6 ? 7 : 9], 3);
    }
    B.ball(1.25, 6.33, -10.53, 0.95, 0.95, 0.15, 220, c.wood, { hollow: true });
    B.ball(1.25, 6.22, -10.32, 0.48, 0.49, 0.12, 100, [1, 1, 1, 1], { hollow: true });
    B.box(1.25, 4.45, -10.48, 1.65, 1.55, 0.22, c.gold);
    B.box(1.25, 4.45, -10.3, 0.77, 1.48, 0.16, [1, 1, 1, 1]);
  });
  const ribbon = [];
  for (let i = 0; i < 7; i++) {
    const x = 2.9 + i * 0.95,
      z = -7.7 + i * 1.02,
      y = 4.23 - i * 0.31;
    let s;
    group('ribbon' + i, x, y, z, () => {
      s = platform('ribbon' + i, x, y, z, 1.7, 1.7, c.red, 0.23);
    });
    ribbon.push(s);
  }
  function animate(pose, g, t, st) {
    const drive = g.phase !== 'wake' && g.phase !== 'stage';
    const old = lift.z;
    lift.z = drive ? -5.95 + 2.15 * Math.cos(g.motion) : -3.8;
    if (
      st.ground &&
      Math.abs(st.y - lift.y) < 0.06 &&
      Math.hypot(st.x - lift.x, st.z - old) <= lift.w / 2
    )
      st.z += lift.z - old;
    pose('lift', 0, 0, lift.z + 3.9);
    pin.y = drive ? 2.39 : 2.61;
    pose('pin', 0, pin.y - 2.61);
    const upper = ['climb', 'boss', 'pickup', 'return', 'finale', 'complete'].includes(g.phase);
    pin2.y = upper ? 2.64 : 2.89;
    pose('pin2', 0, pin2.y - 2.89);
    for (const s of steps) {
      s.active = upper;
      pose(s.id, 0, upper ? 0 : -40);
    }
    for (const s of ribbon) {
      s.active = ['return', 'finale', 'complete'].includes(g.phase);
      pose(s.id, 0, s.active ? 0 : -40);
    }
    pose('portal', 0, upper ? 0 : -1.5);
    pose('drum', 0, -0.14 * Math.sin(Math.PI * Math.min(1, (t - g.bounce) / 0.32)));
  }
  return { ...space, animate };
}
