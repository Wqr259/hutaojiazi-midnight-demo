import { lathe } from './toys.js';
export const radius = 11;
export const lampSites = [
  [-8, 5],
  [8, -4],
  [-6, -8],
  [8, 6],
];
export function drawWheel(B, c, cx, cy, cz) {
  const box = (x, y, z, w, h, d, col, opt) =>
    B.box(cx + x, cy + y, cz + z, w, h, d, col, { s: 0.21, ...opt });
  lathe(B, cx, cy - 1.15, cz, radius, 1.03, c.wood, true);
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
        cx + x,
        cy + 0.012,
        cz + z,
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
  for (let i = 0; i < 46; i++) {
    if (i === 11) continue;
    const a = (i * Math.PI) / 23;
    box(11.28 * Math.cos(a), -0.93, 11.28 * Math.sin(a), 0.86, 0.74, 0.72, c.wood, { rot: -a });
  }
  for (const x of [0.15, 1.2]) box(x, 0.06, 10.55, 0.18, 0.08, 0.7, c.red);
}
