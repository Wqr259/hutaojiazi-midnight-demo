import { dressRoom, makeCase } from './room.js';
import { bindReveal } from './reveal.js';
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
  const [first, end] = dressRoom(B, group, c);
  makeCase(B, group, c);
  dressStage(B, group, c);
  B.box(0, -8.15, 0, 3, 7.02, 3, c.red);
  B.box(0, -8.15, 0, 0.42, 7.03, 3.02, c.gold);
  B.box(10, -8.15, 0, 3.4, 8.86, 3.4, c.wood);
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
    platform('lid1', 7, 2.1, -10, 2.5, 2, c.wood),
    platform('lid2', 5.25, 1.6, -10, 1.6, 2, c.wood),
  ];
  platform('landing', 4.09, 1.1, -10, 1.8, 2.32, c.wood);
  const stairs = [];
  for (let i = 0; i < 11; i++) {
    const x = Math.max(0.35, 3.2 - i * 0.65),
      z = -10 + Math.max(0, i - 4) * 0.7;
    stairs.push(platform('service' + i, x, 0.72 - i * 0.43, z, 1.38, 1.38, c.wood, 0.19));
    B.box(x, 0.72 - i * 0.43, z + 0.52, 1.32, 0.055, 0.11, c.gold);
  }
  const hatchFloor = { id: 'lid', x: 0.15, y: 0.74, z: -7.85, w: 7.82, d: 9.08, active: true };
  space.surfaces.push(hatchFloor);
  for (const [x, z, w, h] of [
    [-7.4, -14, 7.2, 25],
    [6.47, -14, 4.76, 25],
    [13.03, -14, 3.72, 25],
    [10, -17.16, 2.32, 18.68],
    [10, -3.46, 2.32, 3.92],
    [0.15, -19.5, 8, 14],
    [0.15, -2.34, 8, 1.66],
  ]) {
    space.surfaces.push({ id: 'caseDeck', x, y: 0.3, z, w, d: h, active: true });
  }
  let tray;
  group('returnTray', 10, 0, -6.7, () => {
    tray = platform('returnTray', 10, 0, -6.7, 2.2, 2.18, c.red, 0.22);
    for (const x of [9.28, 10.72]) B.box(x, 0.02, -6.7, 0.13, 0.05, 2.18, c.gold);
  });
  const revealRadius = 33;
  let reveal,
    lidAngle = 0;
  function bind(world) {
    reveal = bindReveal(B, world, space.dirtyRows, first, end, revealRadius);
    return space.bind(world);
  }
  function moveTray(pose, y, z) {
    tray.active = true;
    tray.y = y;
    tray.z = z;
    pose('returnTray', 0, y, z + 6.7);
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
    const opening = upper ? Math.min(1, Math.max(0, (t - g.openAt) / 1.3)) : 0;
    lidAngle = -1.34 * opening;
    pose('hatch', 0, 0, 0, 0, undefined, 1, lidAngle);
    pose('latch', opening * 0.85, 0, 0);
    hatchFloor.active = opening < 0.08;
    for (const step of stairs) step.active = opening > 0.92;
    const returned = ['return', 'finale', 'complete'].includes(g.phase);
    moveTray(pose, returned ? 2.35 : -5.9, returned ? -2.2 : -6.7);
    tray.active = returned;
    reveal(st.x, st.z, t);
    pose('drum', 0, -0.14 * Math.sin(Math.PI * Math.min(1, (t - g.bounce) / 0.32)));
  }
  return { ...space, animate, bind, moveTray };
}
