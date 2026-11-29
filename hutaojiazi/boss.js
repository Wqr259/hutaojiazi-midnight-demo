const clamp = (v) => Math.min(1, Math.max(0, v));
export const groove = { x: 8.2, z: -3.2 };
const duration = {
  telegraph: 1.65,
  sweep: 1.05,
  stuck: 7.8,
  recover: 1.3,
  hurt: 1.65,
  bell: 1.4,
  wave: 3.3,
  aim: 1.7,
  charge: 1.25,
  recoil: 0.75,
};
const lerp = (a, b, t) => a + (b - a) * t;
export function makeBoss() {
  return {
    state: 'pace',
    round: 1,
    age: 0,
    x: 0,
    z: -5.1,
    fromX: 0,
    fromZ: -5.1,
    yaw: 0,
    angle: 0,
    wave: 0,
    aim: 0,
    clasp: null,
    enter(state) {
      this.wasStuck = this.state === 'stuck';
      this.state = state;
      this.age = 0;
      this.fromX = this.x;
      this.fromZ = this.z;
      this.fromYaw = this.yaw;
    },
    get hint() {
      return {
        pace: '观察鼠王的脚步。',
        telegraph: '它拖起了长针。',
        sweep: '跳过横扫。',
        stuck: '绕到倾斜的王冠侧后方，跳起砸下金扣。',
        recover: '鼠王正在拔针。',
        hurt: '鼠王护住了王冠。',
        bell: '王杖举起。',
        wave: '跳过金色震波。',
        aim: '离开冲锋刻线。',
        charge: '横移躲开鼠王。',
        recoil: '鼠王撞上了止挡。',
      }[this.state];
    },
    step(dt, st, contact) {
      this.age += dt;
      const face = Math.atan2(-(st.x - this.x), st.z - this.z);
      const turn = (to, k) => {
        this.yaw += Math.atan2(Math.sin(to - this.yaw), Math.cos(to - this.yaw)) * k;
      };
      if (this.state === 'pace') {
        this.x = lerp(this.fromX, 1.1 * Math.sin(this.age * 1.65), clamp(this.age / 0.85));
        this.z = lerp(this.fromZ, -4.2 - 0.9 * Math.cos(this.age * 1.65), clamp(this.age / 0.85));
        turn(face, 0.13);
        this.angle = this.yaw + Math.PI * 0.66;
        if (this.age > 1.45 && Math.hypot(st.x - this.x, st.z - this.z) < 7.5) {
          this.aim = Math.atan2(st.z - this.z, st.x - this.x);
          this.enter(this.round === 2 ? 'bell' : this.round === 3 ? 'aim' : 'telegraph');
        }
        return;
      }
      const f = clamp(this.age / duration[this.state]),
        ease = f * f * (3 - 2 * f);
      if (this.state === 'telegraph') {
        this.x = lerp(this.fromX, 2.15, ease);
        this.z = lerp(this.fromZ, groove.z, ease);
        turn(face, 0.1);
        this.angle = lerp(this.fromAngle ?? this.yaw + 2, 2.9, ease);
      }
      if (this.state === 'sweep') {
        const before = this.angle;
        this.angle = 2.9 * (1 - ease);
        turn(this.angle - Math.PI / 2, 0.22);
        const dx = st.x - this.x,
          dz = st.z - this.z,
          theta = Math.atan2(dz, dx),
          r = Math.hypot(dx, dz);
        const pad = Math.asin(Math.min(1, 0.28 / Math.max(0.28, r)));
        if (
          r > 0.65 &&
          r < 6.22 &&
          st.y < 1.36 - 0.18 * (r - 0.89) &&
          st.y > -0.2 &&
          theta + pad >= this.angle &&
          theta - pad <= before
        )
          return 'fail';
      }
      if (this.state === 'stuck') {
        turn(this.round === 3 ? Math.atan2(this.x, -this.z) : -Math.PI / 2, 0.14);
        if (this.age > 0.82 && contact?.id === 'crown' && contact.stomp) {
          this.enter('hurt');
          return 'hit';
        }
      }
      if (this.state === 'hurt') {
        this.x = this.fromX - 0.94 * ease;
        this.z = this.fromZ + 0.4 * ease;
      }
      if (this.state === 'wave') {
        this.wave = f * 14;
        if (
          Math.abs(Math.hypot(st.x - this.x, st.z - this.z) - this.wave) < 0.33 &&
          st.y < 0.54 &&
          st.y > -0.2
        )
          return 'fail';
      }
      if (this.state === 'aim') turn(this.aim - Math.PI / 2, 0.15);
      if (this.state === 'charge') {
        this.x = this.fromX + Math.cos(this.aim) * this.travel * f;
        this.z = this.fromZ + Math.sin(this.aim) * this.travel * f;
        if (Math.hypot(st.x - this.x, st.z - this.z) < 1.21 && st.y < 3 && st.y > -0.2) return 'fail';
      }
      if (f < 1) return;
      switch (this.state) {
        case 'telegraph':
          this.enter('sweep');
          break;
        case 'sweep':
        case 'recoil':
          this.enter('stuck');
          break;
        case 'stuck':
          this.enter('recover');
          break;
        case 'bell':
          this.enter('wave');
          break;
        case 'wave':
          this.fromAngle = this.angle;
          this.enter('telegraph');
          break;
        case 'aim': {
          const along = this.x * Math.cos(this.aim) + this.z * Math.sin(this.aim);
          this.travel = -along + Math.sqrt(along * along + 9.35 ** 2 - this.x ** 2 - this.z ** 2);
          this.enter('charge');
          break;
        }
        case 'charge':
          this.enter('recoil');
          break;
        case 'hurt':
          if (this.round === 3) return 'won';
          this.round++;
          this.enter('recover');
          break;
        case 'recover':
          this.enter('pace');
          break;
      }
    },
  };
}
