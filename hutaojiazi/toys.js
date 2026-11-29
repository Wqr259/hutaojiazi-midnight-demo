// Flat turned-wood surfaces. The same radius and height define the walkable disks.
export function lathe(B, x, y, z, r, h, c, details = false) {
  const spacing = 0.17,
    rows = Math.max(1, Math.ceil(h / spacing)),
    count = Math.max(16, Math.ceil((2 * Math.PI * r) / spacing));
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * Math.PI) / count,
        nx = Math.cos(a),
        nz = Math.sin(a);
      const col =
        details && j === 0 ? 8 : c[Math.min(2, Math.max(0, Math.floor(1 + nx * 0.65 + nz * 0.8)))];
      B.disc(
        x + r * nx,
        y + ((j + 0.5) * h) / rows,
        z + r * nz,
        [nx, 0, nz],
        spacing * 0.66,
        0.033,
        B.P[col],
        3,
      );
    }
  const rings = Math.ceil(r / spacing);
  for (let j = 0; j <= rings; j++) {
    const rad = (r * j) / rings,
      n = Math.max(1, Math.ceil((2 * Math.PI * rad) / spacing));
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n;
      const col = details && (j === rings - 1 || (j === rings - 2 && i % 5 === 0)) ? 8 : c[3];
      B.disc(
        x + rad * Math.cos(a),
        y + h,
        z + rad * Math.sin(a),
        [0, 1, 0],
        spacing * 0.67,
        0.025,
        B.P[col],
        3,
      );
    }
  }
}
