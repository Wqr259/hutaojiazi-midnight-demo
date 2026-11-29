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
import { lathe } from './toys.js';
import { dressStage } from './theatre.js';
export function buildStage(B) {
  const surfaces = [];
  const dirtyRows = new Set();
  function platform(id, x, y, z, w, d, color, h = 0.65, round = false) {
    const s = { id, x, y, z, w, d, round, active: true };
    surfaces.push(s);
    if (round) lathe(B, x, y - h, z, w / 2, h, color, true);
    else B.box(x, y - h, z, w, h, d, color, { s: 0.18 });
    return s;
  }
  const groups = new Map();
  function group(id, x, y, z, draw) {
    const first = B.count();
    draw();
    groups.set(id, { first, end: B.count(), origin: [x, y, z] });
  }
  function disc(id, x, y, z, r, h, c) {
    let s;
    group(id, x, y, z, () => {
      s = platform(id, x, y, z, r * 2, r * 2, c, h, true);
    });
    return s;
  }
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
  const crown = disc('crown', 0.45, 5.43, -10, 0.75, 0.14, c.gold);
  const hand = { id: 'hand', x: 2.41, y: 5.06, z: -10, w: 2.94, d: 0.8, active: false };
  surfaces.push(hand);
  group('hand', 0.45, 4.45, -10, () => {
    B.box(hand.x, 4.61, -10, hand.w, 0.22, 0.58, c.red, { s: 0.11 });
    B.box(hand.x, 4.83, -10, hand.w, 0.04, 0.19, c.gold, { s: 0.1 });
  });
  let flip;
  group('flip', 3.63, 4.72, -10, () => {
    flip = platform('flip', 3.63, 4.72, -10, 0.76, 0.96, c.blue, 0.26);
  });
  for (const dz of [-0.51, 0.51]) B.box(3.63, 4.45, -10 + dz, 0.73, 0.19, 0.14, c.gold);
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
  function bind(world) {
    const rest = world.data.slice(0, B.count() * 16);
    return (id, dx = 0, dy = 0, dz = 0, angle = 0, bornAt) => {
      const g = groups.get(id);
      if (
        !g ||
        (g.last &&
          g.last[0] === dx &&
          g.last[1] === dy &&
          g.last[2] === dz &&
          g.last[3] === angle &&
          g.last[4] === bornAt)
      )
        return;
      g.last = [dx, dy, dz, angle, bornAt];
      for (let row = g.first >> 9; row <= (g.end - 1) >> 9; row++) dirtyRows.add(row);
      const [x, y, z] = g.origin,
        cos = Math.cos(angle),
        sin = Math.sin(angle);
      for (let j = g.first; j < g.end; j++) {
        const k = j * 16,
          rx = rest[k] - x,
          rz = rest[k + 2] - z;
        world.data[k] = x + dx + rx * cos - rz * sin;
        world.data[k + 1] = rest[k + 1] + dy;
        if (bornAt !== undefined) world.data[k + 15] = bornAt;
        world.data[k + 2] = z + dz + rx * sin + rz * cos;
      }
    };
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
    const fight = g.phase === 'boss',
      stuck = fight && g.boss.state === 'stuck';
    hand.active = stuck;
    flip.active = stuck && g.boss.round === 3;
    pose('hand', 0, fight ? (stuck ? 0.19 : 0) : -40, 0, g.boss.angle);
    pose('flip', 0, flip.active ? 0 : -40);
    crown.y = ['pickup', 'return', 'finale', 'complete'].includes(g.phase) ? 5.43 : 6.14;
    pose('crown', 0, crown.y - 5.43);
    pose('drum', 0, -0.14 * Math.sin(Math.PI * Math.min(1, (t - g.bounce) / 0.32)));
  }
  function surface(x, z, ceiling = Infinity) {
    let best = null;
    for (const s of surfaces) {
      const dx = x - s.x,
        dz = z - s.z;
      if (
        s.active &&
        s.y <= ceiling &&
        (!best || s.y > best.y) &&
        (s.round
          ? dx * dx + dz * dz <= (s.w * s.w) / 4
          : Math.abs(dx) <= s.w / 2 && Math.abs(dz) <= s.d / 2)
      )
        best = s;
    }
    return best;
  }
  return {
    surfaces,
    surface,
    bind,
    animate,
    dirtyRows,
    height: (x, z, y) => surface(x, z, y)?.y ?? -20,
  };
}
