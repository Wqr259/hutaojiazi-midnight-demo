import { makeSurfaces } from './surfaces.js';
import { clockGlass, glassColor } from './glass.js';
import { colors as c } from './stage.js';
import { lathe } from './toys.js';
export const spawn = [5.1, 0];
export function buildArena(B) {
  const space = makeSurfaces(B),
    { disc, group, platform } = space;
  const box = (x, y, z, w, h, d, col, opts = {}) => B.box(x, y, z, w, h, d, col, { s: 0.18, ...opts });
  const ball = (x, y, z, rx, ry, rz, col, n = 280) =>
    B.ball(x, y, z, rx, ry, rz, n, col, { hollow: true });
  const violet = [30, 31, 32, 33],
    stone = [31, 32, 33, 34];
  // The leadwork and panes are sampled again on the wood under the oblique window light.
  space.surfaces.push({ id: 'dial', x: 0, z: 0, y: 0, w: 12.9, d: 12.9, round: true, active: true });
  lathe(B, 0, -0.82, 0, 6.46, 0.7, violet, true);
  for (let z = -6.3; z <= 6.3; z += 0.16)
    for (let x = -6.3; x <= 6.3; x += 0.16) {
      const radius = Math.hypot(x, z);
      if (radius > 6.28) continue;
      const u = (x - 2.9 + (z + 0.1) * 0.38) / 2.15,
        v = (z + 0.1) / 3.7,
        r = Math.hypot(u, v);
      const grain = 0.5 + 0.5 * Math.sin(z * 30 + Math.sin(x * 1.7) * 0.38);
      const base = [76 + grain * 19, 51 + grain * 13, 66 + grain * 11];
      const pane = glassColor(u, v),
        lit = r < 1 ? 0.94 : 0;
      const shade = x < -0.12 && x > -3.3 && Math.abs(z - 0.7 + x * 0.4) < 1.1 ? 0.64 : 1;
      const rgb = base.map((n, i) => Math.round((n * (1 - lit) + pane[i] * lit) * shade));
      B.disc(x, 0.023, z, [0, 1, 0], 0.113, 0.018, rgb, 3);
    }
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30,
      r = 5.91;
    box(
      r * Math.cos(a),
      0.035,
      r * Math.sin(a),
      i % 5 === 0 ? 0.52 : 0.23,
      0.055,
      i % 5 === 0 ? 0.13 : 0.07,
      c.gold,
      { rot: -a, s: 0.08 },
    );
  }
  // Broken galleries frame the bright clock, leaving the playable foreground open.
  for (let row = 0; row < 10; row++)
    for (let i = -6; i <= 6; i++) {
      const x = i * 1.42 + (row % 2) * 0.69;
      if (Math.abs(x - 1.6) < 3.25 && row > 3) continue;
      if (row > 7 && (i + 18) % 4 === 0) continue;
      box(x, row * 0.88 - 0.7, -7.6, 1.37, 0.83, 0.66, (row + i) % 3 === 0 ? stone : violet, {
        s: 0.28,
      });
    }
  for (const x of [-7.6, -5.8, 5.6, 7.5]) {
    const h = Math.abs(x) > 7 ? 6.8 : 8.35;
    box(x, -0.8, -6.8, 1.25, h, 0.96, violet);
    for (const y of [-0.4, 1, 4, h - 1]) box(x, y, -6.8, 1.54, 0.23, 1.2, stone);
  }
  for (const side of [-1, 1])
    for (let bay = 0; bay < 4; bay++) {
      const z = -6 + bay * 1.65,
        x = side * (7.5 + bay * 0.16),
        h = 5.5 - bay * 0.92;
      box(x, -1.25, z, 1.3, h, 1.57, violet);
      box(x, h - 1.28, z, 1.52, 0.24, 1.7, stone);
      box(x, -0.95, z, 1.68, 0.54, 1.74, stone);
    }
  clockGlass(B, 1.65, 6.3, -7.25, 2.78);
  for (let i = 0; i < 39; i++) {
    const a = (Math.PI * i) / 38;
    box(1.65 + 3.16 * Math.cos(a), 6.18 + 3.14 * Math.sin(a), -7.52, 0.36, 0.45, 0.7, stone, {
      s: 0.13,
    });
  }
  const axis = [1.25, -6.3, 7.15],
    rayCount = 72;
  for (let i = 0; i < rayCount; i++) {
    const a = i * 2.4,
      r = Math.sqrt((i + 0.5) / rayCount) * 0.96,
      u = r * Math.cos(a),
      v = r * Math.sin(a);
    const from = [1.65 + 2.5 * u, 6.3 + 2.5 * v, -7.19],
      to = [2.9 + 2.15 * u - 1.4 * v, 0.06, 3.7 * v - 0.1];
    const vec = to.map((n, k) => n - from[k]),
      len = Math.hypot(...vec);
    B.stick(
      ...from.map((n, k) => (n + to[k]) / 2),
      vec.map((n) => n / len),
      len * 0.34,
      0.115,
      glassColor(u, v),
      0.22,
      { em: true },
    );
  }
  for (let i = 0; i < 110; i++) {
    const t = B.R(),
      u = B.rr(-1, 1),
      v = B.rr(-1, 1);
    B.iso(
      1.65 + axis[0] * t + u * 1.8,
      6.3 + axis[1] * t + v,
      -7.19 + axis[2] * t,
      0.022,
      B.P[i % 3 ? 9 : 29],
      0.8,
      { em: true },
    );
  }
  group('king', 0, 0, 0, () => {
    ball(0, 1.4, -0.3, 1.43, 1.57, 1.02, c.red, 750);
    ball(0, 2.26, 0.42, 0.75, 0.81, 0.43, c.white, 300);
    ball(0, 3.45, -0.05, 1.03, 1.02, 0.87, stone, 650);
    for (const side of [-1, 1]) {
      ball(side * 1.14, 4.05, 0.03, 0.64, 0.66, 0.25, stone);
      ball(side * 1.16, 4.08, 0.25, 0.43, 0.46, 0.12, c.red);
      ball(side * 0.46, 3.63, 0.82, 0.2, 0.23, 0.14, c.white, 90);
      ball(side * 0.46, 3.64, 0.98, 0.095, 0.14, 0.065, violet, 50);
      ball(side * 0.55, 0.29, 0.45, 0.42, 0.34, 0.59, c.blue);
      ball(side * 1.12, 2.1, 0.22, 0.44, 0.75, 0.42, c.red);
      ball(side * 1.15, 1.68, 0.54, 0.33, 0.33, 0.35, stone);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 10; j++)
          B.iso(side * (0.39 + j * 0.1), 3.1 + i * 0.11 + j * (i - 1) * 0.013, 1.3, 0.045, B.P[28], 2);
    }
    ball(0, 3.16, 0.87, 0.56, 0.37, 0.57, c.skin);
    ball(0, 3.23, 1.37, 0.2, 0.15, 0.14, violet);
    for (let i = 0; i < 30; i++)
      ball(
        -0.5 - i * 0.09,
        0.29 + i * 0.018,
        -0.58 - 0.5 * Math.sin(i * 0.18),
        0.15 - i * 0.003,
        0.13,
        0.13,
        c.skin,
        20,
      );
    lathe(B, 0, 4.22, 0, 0.93, 0.47, c.gold);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      box(0.82 * Math.cos(a), 4.6, 0.82 * Math.sin(a), 0.25, 0.57, 0.25, c.gold);
      ball(0.82 * Math.cos(a), 5.17, 0.82 * Math.sin(a), 0.13, 0.13, 0.13, c.red, 42);
    }
  });
  group('staff', -1.47, 0, 0.33, () => {
    box(-1.47, 0.38, 0.33, 0.16, 3.05, 0.16, c.gold);
    ball(-1.47, 3.5, 0.33, 0.29, 0.36, 0.29, c.gold);
  });
  const crown = disc('crown', 0, 4.79, 0, 0.77, 0.16, c.gold);
  for (let i = 0; i < 3; i++)
    group('clasp' + i, 0, 0, 0, () => {
      const a = (i * 2 * Math.PI) / 3;
      ball(0.78 * Math.cos(a), 4.78, 0.78 * Math.sin(a), 0.17, 0.21, 0.17, c.red, 65);
    });
  const stairs = [];
  for (let i = 0; i < 15; i++) {
    const x = 5.29 - i * 0.32,
      y = 0.31 + i * 0.275;
    let slab;
    group('needle' + i, 0, 0, 0, () => {
      slab = platform('needle' + i, x, 0.32, 0, 0.38, 1.14, c.gold, 0.23);
      box(x, 0.32, 0, 0.34, 0.04, 0.18, c.white);
    });
    stairs.push({ slab, x, y });
  }
  const flip = disc('flip', 5.68, 0.32, 0, 0.48, 0.22, c.blue);
  group('wave', 0, 0, 0, () => {
    for (let i = 0; i < 96; i++) {
      const a = (i * Math.PI) / 48;
      B.iso(Math.cos(a), 0.15, Math.sin(a), 0.087, B.P[9], 3, { em: true });
    }
  });
  group('lane', 0, 0, 0, () => {
    for (let j = 1; j < 20; j++)
      for (const s of [-1, 1]) box(j * 0.31, 0.06, s * 0.91, 0.19, 0.035, 0.065, c.gold, { s: 0.075 });
  });
  group('spring', 0, 0, 0, () => {
    for (let j = 0; j < 70; j++) {
      const r = 0.09 + j * 0.009,
        a = j * 0.24;
      B.iso(r * Math.cos(a), 0.94 + r * Math.sin(a), 0, 0.072, B.P[9], 3, { em: true });
    }
  });
  let ribbon;
  group('ribbonEnd', 0, 0, 0, () => {
    ribbon = platform('exit', 0, 0.08, 5.48, 2.3, 1.7, c.red, 0.13);
  });
  group('trap', 0, 0, 0, () => {
    box(-2.5, 0, -2.3, 2.2, 0.95, 1.7, c.pine);
    box(-2.5, 0.96, -2.3, 2.36, 0.18, 1.84, c.red);
  });
  group('shadow', 0, 0, 0, () => B.disc(0, 0.04, 0, [0, 1, 0], 0.3, 0.018, B.P[1], 2));
  function animate(pose, g, t, st) {
    const b = g.boss,
      fight = g.phase === 'boss',
      stuck = fight && b.state === 'stuck';
    const drop = fight && b.round === 3 && b.state === 'hurt' ? Math.min(1, b.age / 1.6) : 0;
    for (let i = 0; i < 3; i++)
      pose(
        'clasp' + i,
        0,
        fight && i >= b.round - 1 && !(i === b.round - 1 && b.state === 'hurt') ? 0 : -25,
      );
    const dx = fight ? b.offset * Math.cos(b.aim) : -2.5,
      dz = fight ? b.offset * Math.sin(b.aim) : -2.3;
    const crouch = b.state === 'aim' ? -0.42 : b.state === 'hurt' ? -0.2 : 0;
    pose(
      'king',
      dx - drop * 2.5,
      fight ? crouch - 4.6 * drop * drop : -5,
      dz - drop * 2.3,
      fight ? -0.09 * Math.sin(t * 2) : 0,
    );
    pose(
      'staff',
      dx,
      fight ? (b.state === 'bell' ? 0.75 * Math.sin(Math.PI * Math.min(1, b.age / 1.5)) : crouch) : -10,
      dz,
    );
    crown.active = stuck;
    pose('crown', dx, fight ? crouch : -20, dz);
    for (const [i, { slab, x, y }] of stairs.entries()) {
      const rise = stuck ? Math.min(1, b.age / 0.32) : 0;
      slab.y = 0.36 + (y - 0.36) * rise;
      slab.active = stuck;
      pose(slab.id, 0, fight ? slab.y - 0.36 : -25, 0, stuck ? 0 : b.angle);
    }
    flip.active = stuck && b.round === 3;
    pose('flip', 0, flip.active ? 0 : -20);
    pose('lane', 0, fight && ['aim', 'charge'].includes(b.state) ? 0 : -20, 0, b.aim);
    pose('wave', 0, fight && b.state === 'wave' ? 0 : -35, 0, 0, undefined, Math.max(0.01, b.wave));
    ribbon.active = g.phase === 'escape';
    pose('ribbonEnd', 0, ribbon.active ? 0 : -20);
    pose(
      'spring',
      g.phase === 'escape' ? st.x : 0,
      g.phase === 'pickup' ? 0 : g.phase === 'escape' ? st.y + 1.2 : -25,
      g.phase === 'escape' ? st.z : 0,
    );
    const floor = space.surface(st.x, st.z, st.y + 0.08);
    pose('shadow', st.x, floor ? floor.y : -30, st.z);
  }
  return { ...space, animate };
}
