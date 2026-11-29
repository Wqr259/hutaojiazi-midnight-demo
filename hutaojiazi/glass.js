// Leaded panes share their angular layout with the reflection on the clock face.
const panes = [
  [255, 183, 73],
  [229, 88, 112],
  [134, 108, 224],
  [76, 173, 232],
  [72, 217, 178],
  [250, 224, 126],
];
export function glassColor(u, v) {
  const r = Math.hypot(u, v),
    a = (Math.atan2(v, u) + Math.PI * 2) % (Math.PI * 2);
  if (r < 0.16) return [255, 243, 176];
  const row = r < 0.53 ? 0 : r < 0.76 ? 1 : 2,
    count = row === 2 ? 24 : 12;
  const sector = (a / (Math.PI * 2)) * count + (row === 1 ? 0.5 : 0);
  if (
    r > 0.97 ||
    Math.abs(r - 0.53) < 0.026 ||
    Math.abs(r - 0.76) < 0.022 ||
    Math.min(sector % 1, 1 - (sector % 1)) < 0.075
  )
    return [51, 40, 64];
  return panes[(Math.floor(sector) * 5 + row * 2) % panes.length];
}
export function clockGlass(B, x, y, z, r) {
  const step = 1 / 24;
  for (let i = -24; i <= 24; i++)
    for (let j = -24; j <= 24; j++) {
      const u = i * step,
        v = j * step;
      if (u * u + v * v > 1) continue;
      B.disc(x + r * u, y + r * v, z, [0, 0, 1], r * step * 0.68, 0.022, glassColor(u, v), 3, {
        em: true,
      });
    }
  for (let i = 0; i < 120; i++) {
    const a = (i * Math.PI) / 60;
    B.iso(x + r * Math.cos(a), y + r * Math.sin(a), z + 0.04, r * 0.035, B.P[i % 10 === 0 ? 9 : 7], 3);
  }
}
