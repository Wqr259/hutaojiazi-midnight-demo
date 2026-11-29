import { colors as c } from './stage.js';
export function makePlayer(B, stage) {
  const hero = KIT.character(
    B,
    {
      height: 1.65,
      x0: 0,
      res: 0.085,
      atk: 'pound',
      world: stage,
      speed: { walk: 4, jump: 9 },
      pts: {
        hip: [0, 0.64, 0],
        chest: [0, 0.94, 0],
        neck: [0, 1.12, 0],
        sock: [0, 0.52, 0.13],
        ank: [0, 0.1, 0.13],
      },
      legs: { r0: 0.09, r1: 0.08, mat: c.blue, boot: c.wood },
      fx: 8,
      dust: 7,
      sculpt(S, T) {
        const box = (at, size, col, bone) => S.box(at, size, { r: col }, T(bone));
        box([0, 0.84, 0], [0.18, 0.28, 0.24], c.red, 'chest');
        box([0, 0.62, 0], [0.2, 0.055, 0.26], c.gold, 'chest');
        box([0, 1.28, 0], [0.18, 0.2, 0.2], c.skin, 'head');
        box([0, 1.57, 0], [0.2, 0.18, 0.23], c.blue, 'head');
        box([0, 1.45, 0], [0.22, 0.045, 0.25], c.gold, 'head');
        box([0.18, 1.2, 0], [0.045, 0.035, 0.17], c.white, 'head');
        for (const sign of [-1, 1]) {
          box([0.185, 1.32, sign * 0.1], [0.03, 0.034, 0.034], c.blue, 'head');
          box([0, 0.86, sign * 0.3], [0.085, 0.2, 0.075], c.red, 'chest');
          box([0, 1.03, sign * 0.3], [0.11, 0.07, 0.1], c.gold, 'chest');
        }
        for (const y of [0.78, 0.91, 1.04]) box([0.18, y, 0], [0.035, 0.036, 0.04], c.gold, 'chest');
      },
    },
    0,
  );
  const st = hero.st;
  const initial = structuredClone(st);
  function reset(x = 0, z = 0) {
    Object.assign(st, structuredClone(initial), { z, slamOK: true });
    hero.respawn(x);
    st.face = st.yaw = 0.7;
  }
  function step(dt, t, input) {
    const wasGround = st.ground;
    const attack = input.attack && !st.ground && st.y - st.gh > 1 && !st.slam;
    // KIT accelerates each axis independently. Bound the change as a vector
    // so a diagonal start reaches cruising speed at the same time as a straight one.
    const speed = hero.spec.speed.walk;
    const dx = input.move * speed - st.vx,
      dz = input.mz * speed - st.vz;
    const blend = Math.min(1, ((st.ground ? 42 : 9) * dt) / (Math.hypot(dx, dz) || 1));
    hero.update(
      dt,
      { ...input, move: (st.vx + dx * blend) / speed, mz: (st.vz + dz * blend) / speed, attack },
      t,
    );
    const hit = st.slamE;
    st.slamE = 0;
    const surface = stage.surface(st.x, st.z, st.y + 0.05);
    if (st.ground && surface && (!wasGround || hit)) return { id: surface.id, stomp: !!hit };
  }
  return { hero, st, reset, step };
}
