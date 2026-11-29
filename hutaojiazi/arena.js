import { makeSurfaces } from './surfaces.js';
import { colors as c } from './stage.js';
import { lathe } from './toys.js';
import { groove } from './boss.js';
import { sculptKing, poseKing } from './king.js';

export function buildArena(B) {
  const space = makeSurfaces(B),
    { surfaces, group, platform } = space;
  const box = (x, y, z, w, h, d, col, opts = {}) => B.box(x, y, z, w, h, d, col, { s: 0.21, ...opts });
  const metal = [30, 31, 32, 33],
    radius = 11;
  const lampSites = [
    [-8, 5],
    [8, -4],
    [-6, -8],
    [8, 6],
  ];
  surfaces.push({ id: 'wheel', x: 0, y: 0, z: 0, w: 22, d: 22, round: true, active: true });
  lathe(B, 0, -1.15, 0, radius, 1.03, c.wood, true);
  for (let z = -radius; z <= radius; z += 0.18)
    for (let x = -radius; x <= radius; x += 0.18) {
      const r = Math.hypot(x, z);
      if (r > radius) continue;
      const seam = Math.min(...[4.4, 7.5, 10.32].map((ring) => Math.abs(r - ring))) < 0.057;
      const gap = Math.cos(z * 4.85) > 0.96;
      const grain =
        0.5 + 0.5 * Math.sin(2.2 * z + 0.18 * Math.sin(x * 0.7) + 0.26 * Math.sin(x * 0.3 + z));
      const slit = Math.exp(-((x + 2 - z * 0.37) ** 2) / 6) * 0.8;
      const lamp = Math.max(
        ...lampSites.map(([lx, lz]) => Math.exp(-((x - lx) ** 2 + (z - lz) ** 2) / 9)),
      );
      const value = (gap ? 0.82 : 1) * (seam ? 0.53 : 1);
      const rgb = [
        62 + grain * 15 + slit * 55 + lamp * 74,
        41 + grain * 12 + slit * 32 + lamp * 39,
        42 + grain * 9 + slit * 9 + lamp * 5,
      ];
      B.disc(
        x,
        0.012,
        z,
        [0, 1, 0],
        0.13,
        0.013,
        rgb.map((n) => Math.round(n * value)),
        3,
      );
    }
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI) / 36;
    box(10.64 * Math.cos(a), 0.03, 10.64 * Math.sin(a), i % 6 === 0 ? 0.48 : 0.18, 0.045, 0.09, c.gold, {
      rot: -a,
      s: 0.075,
    });
  }
  for (const k of [-1, 1]) box(groove.x, 0.016, groove.z + k * 0.3, 1.72, 0.25, 0.21, c.wood);
  box(groove.x, 0.027, groove.z, 1.65, 0.028, 0.38, metal);
  for (const [x, z] of lampSites) {
    lathe(B, x, 0.04, z, 0.43, 0.24, metal);
    lathe(B, x, 0.26, z, 0.15, 0.8, c.gold);
    B.ball(x, 1.28, z, 0.29, 0.41, 0.29, 130, c.gold, { hollow: true, col: () => 9 });
    B.iso(x, 1.32, z, 0.21, [255, 213, 126], 2.5, { em: true });
    lathe(B, x, 1.64, z, 0.32, 0.1, metal);
    for (const k of [-1, 1]) box(x + k * 0.24, 1.02, z, 0.055, 0.63, 0.065, c.gold);
  }
  // Match the upstream half-unit cell reveal on peripheral scenery. Only scenery carries birth times.
  const first = B.count();
  B.born(0);
  for (let j = 0; j < 20; j++) {
    const x = -8 + j * 0.76,
      h = 1.6 + (j % 7) * 0.3;
    box(x, -0.6, -11.6, 0.3, h, 0.49, metal);
    box(x, h - 0.66, -11.6, 0.32, 0.13, 0.5, c.gold);
  }
  box(0, -1, -11.7, 16, 0.78, 1.65, c.wood);
  for (let i = 0; i < 46; i++) {
    const a = (i * Math.PI) / 23;
    box(11.28 * Math.cos(a), -0.93, 11.28 * Math.sin(a), 0.86, 0.74, 0.72, c.wood, { rot: -a });
  }
  for (const [x, z] of [
    [-12, -4],
    [11, -8],
    [-10, 7],
    [10, 8],
  ]) {
    box(x, -3, z, 1.5, 5.7, 1.5, c.wood);
    box(x, 2.6, z, 1.8, 0.27, 1.72, c.gold);
  }
  // Wound brass wire and the long pin barrel sit just below the tuned steel comb.
  for (let j = 0; j < 100; j++) {
    const x = -8 + j * 0.16;
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8 + j * 0.11;
      B.disc(
        x,
        0.51 + 0.63 * Math.cos(a),
        -10.38 + 0.63 * Math.sin(a),
        [0, Math.cos(a), Math.sin(a)],
        0.135,
        0.036,
        B.P[(k + (j % 3)) % 8 === 0 ? 8 : 7],
        3,
      );
    }
  }
  B.born(null);
  const end = B.count();
  for (let i = 0; i < 2; i++) {
    const x = i ? 8 : -8,
      z = -10;
    group('gear' + i, x, 0, z, () => {
      lathe(B, x, 0, z, 2.3, 0.33, c.gold, true);
      for (let n = 0; n < 16; n++) {
        const a = (n * Math.PI) / 8;
        box(x + 2.38 * Math.cos(a), 0, z + 2.38 * Math.sin(a), 0.54, 0.35, 0.5, c.gold, { rot: -a });
      }
      lathe(B, x, 0.34, z, 0.49, 0.33, metal);
    });
  }
  group('shade', 0, 0, 0, () => {
    for (let i = 0; i < 13; i++) {
      const a = (i * Math.PI * 2) / 13;
      B.disc(2.15 * Math.cos(a), 0.055, 2.15 * Math.sin(a), [0, 1, 0], 0.43, 0.009, [31, 22, 27], 0.72);
    }
  });
  group('kingShade', 0, 0, 0, () =>
    B.dab(0, 0.052, 0, [0, 1, 0], [1, 0, 0], 1.38, 0.82, 0.015, [31, 22, 27], 1.5),
  );
  group('splinters', 0, 0, 0, () => {
    for (let i = 0; i < 14; i++)
      B.iso(B.rr(-0.8, 0.8), B.rr(0, 0.75), B.rr(-0.45, 0.45), 0.05, B.P[i % 2 ? 8 : 5], 2);
  });
  sculptKing(B, group);
  const cap = { id: 'crown', x: 0, z: 0, y: 0, w: 1.12, d: 1.12, round: true, active: false };
  surfaces.push(cap);
  group('wave', 0, 0, 0, () => {
    for (let j = 0; j < 152; j++) {
      const a = (j * Math.PI) / 76;
      B.iso(Math.cos(a), 0.12, Math.sin(a), 0.093, B.P[9], 3, { em: true });
    }
  });
  group('lane', 0, 0, 0, () => {
    for (let j = 1; j < 30; j++)
      for (const s of [-1, 1]) box(j * 0.43, 0.05, s * 0.94, 0.22, 0.028, 0.07, c.gold);
  });
  group('spring', 0, 0, 0, () => {
    for (let j = 0; j < 60; j++) {
      const a = j * 0.25,
        r = 0.1 + j * 0.009;
      B.iso(r * Math.cos(a), 0.75 + r * Math.sin(a), 0, 0.07, B.P[9], 3, { em: true });
    }
  });
  let ribbon;
  group('ribbonEnd', 0, 0, 0, () => {
    ribbon = platform('exit', 0, 0.08, 8.4, 2.4, 1.75, c.red, 0.12);
  });
  group('shadow', 0, 0, 0, () => B.disc(0, 0.055, 0, [0, 1, 0], 0.32, 0.015, B.P[2], 2));
  let reveal;
  function bind(world) {
    const pose = space.bind(world),
      cells = new Map();
    for (let j = first; j < end; j++) {
      const k = j * 16,
        [x, y, z] = world.data.subarray(k, k + 3);
      const key = [x, y, z].map((n) => Math.floor(n * 2)).join('/');
      if (!cells.has(key)) cells.set(key, { x, z, bias: B.R() * 1.6 + y * 0.09, points: [], last: -1 });
      cells.get(key).points.push(j);
    }
    reveal = (x, z, time) => {
      for (const cell of cells.values()) {
        const f = Math.max(
          0,
          Math.min(1, (18.4 - cell.bias - Math.hypot(cell.x - x, cell.z - z)) / 3.1),
        );
        if (f === cell.last && (f === 1 || f === 0)) continue;
        cell.last = f;
        const birth = f === 0 ? 1e8 : f === 1 ? -100 : time - f * 0.5;
        for (const j of cell.points) {
          world.data[j * 16 + 15] = birth;
          space.dirtyRows.add(j >> 9);
        }
      }
    };
    return pose;
  }
  function animate(pose, g, t, st) {
    const b = g.boss,
      clasp = poseKing(pose, g, t);
    const chips = g.phase === 'boss' && b.state === 'stuck' && b.age < 0.4 && b.round < 3;
    pose(
      'splinters',
      groove.x,
      chips ? 0.06 + Math.sin((b.age / 0.4) * Math.PI) * 0.26 : -35,
      groove.z,
      0,
      undefined,
      chips ? 0.15 + b.age * 2.3 : 1,
    );
    Object.assign(cap, clasp, {
      active:
        g.phase === 'boss' &&
        b.state === 'stuck' &&
        b.age > 0.8 &&
        st.slam > 0 &&
        st.y >= clasp.y - 0.04,
    });
    b.clasp = clasp;
    if (g.phase === 'boss' && st.y < 1.85) {
      const dx = st.x - b.x,
        dz = st.z - b.z,
        dist = Math.hypot(dx, dz);
      if (dist < 1.04 && dist > 0.001) {
        st.x = b.x + (1.04 * dx) / dist;
        st.z = b.z + (1.04 * dz) / dist;
      }
    }
    reveal(st.x, st.z, t);
    pose('gear0', 0, 0, 0, t * 0.32);
    pose('gear1', 0, 0, 0, -t * 0.25);
    pose('shade', -6.4, 0, -7.4, t * 0.32);
    pose('kingShade', b.x, g.phase === 'boss' ? 0 : -35, b.z + 0.16);
    pose(
      'wave',
      b.x,
      g.phase === 'boss' && b.state === 'wave' ? 0 : -35,
      b.z,
      0,
      undefined,
      Math.max(0.01, b.wave),
    );
    pose('lane', b.x, g.phase === 'boss' && ['aim', 'charge'].includes(b.state) ? 0 : -35, b.z, b.aim);
    ribbon.active = g.phase === 'escape';
    pose('ribbonEnd', 0, ribbon.active ? 0 : -30);
    pose(
      'spring',
      g.phase === 'escape' ? st.x : 0,
      g.phase === 'pickup' ? 0 : g.phase === 'escape' ? st.y + 1.2 : -30,
      g.phase === 'escape' ? st.z : 0,
    );
    const floor = space.surface(st.x, st.z, st.y + 0.08);
    pose('shadow', st.x, floor ? floor.y : -30, st.z);
  }
  return { ...space, bind, animate };
}
