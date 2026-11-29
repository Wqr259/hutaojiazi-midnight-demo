import { lathe } from './toys.js';
export function makeSurfaces(B) {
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
  function bind(world) {
    const rest = world.data.slice(0, B.count() * 16);
    return (id, dx = 0, dy = 0, dz = 0, angle = 0, bornAt, scale = 1, pitch = 0) => {
      const g = groups.get(id);
      if (
        !g ||
        (g.last &&
          g.last[0] === dx &&
          g.last[1] === dy &&
          g.last[2] === dz &&
          g.last[3] === angle &&
          g.last[4] === bornAt &&
          g.last[5] === scale &&
          g.last[6] === pitch)
      )
        return;
      g.last = [dx, dy, dz, angle, bornAt, scale, pitch];
      for (let row = g.first >> 9; row <= (g.end - 1) >> 9; row++) dirtyRows.add(row);
      const [x, y, z] = g.origin,
        cos = Math.cos(angle),
        sin = Math.sin(angle),
        cp = Math.cos(pitch),
        sp = Math.sin(pitch);
      for (let j = g.first; j < g.end; j++) {
        const k = j * 16,
          rx = rest[k] - x,
          ry = rest[k + 1] - y,
          rz0 = rest[k + 2] - z,
          rz = rz0 * cp + ry * sp;
        world.data[k] = x + dx + (rx * cos - rz * sin) * scale;
        world.data[k + 1] = y + dy + ry * cp - rz0 * sp;
        if (bornAt !== undefined) world.data[k + 15] = bornAt;
        world.data[k + 2] = z + dz + (rx * sin + rz * cos) * scale;
      }
    };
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
    group,
    disc,
    platform,
    surfaces,
    surface,
    bind,
    dirtyRows,
    height: (x, z, y) => surface(x, z, y)?.y ?? -20,
  };
}
