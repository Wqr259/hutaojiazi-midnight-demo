export function bindReveal(B, world, dirtyRows, first, end, radius) {
  const cells = new Map();
  for (let j = first; j < end; j++) {
    const k = j * 16,
      [x, y, z] = world.data.subarray(k, k + 3);
    const key = [x, y, z].map((n) => Math.floor(n * 2)).join('/');
    if (!cells.has(key)) cells.set(key, { x, z, bias: B.R() * 1.6 + y * 0.09, points: [], last: -1 });
    cells.get(key).points.push(j);
  }
  return (x, z, time) => {
    for (const cell of cells.values()) {
      const f = Math.max(
        0,
        Math.min(1, (radius - cell.bias - Math.hypot(cell.x - x, cell.z - z)) / 3.1),
      );
      if (f === cell.last && (f === 1 || f === 0)) continue;
      cell.last = f;
      const birth = f === 0 ? 1e8 : f === 1 ? -100 : time - f * 0.5;
      for (const j of cell.points) {
        world.data[j * 16 + 15] = birth;
        dirtyRows.add(j >> 9);
      }
    }
  };
}
