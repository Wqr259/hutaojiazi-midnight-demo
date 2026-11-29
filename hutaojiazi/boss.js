const tau = 2 * Math.PI;
const durations = {
  telegraph: 2.2,
  sweep: 2.15,
  bell: 1.5,
  wave: 2.25,
  aim: 1.8,
  charge: 0.86,
  recoil: 1.25,
  stuck: 14,
  recover: 1.3,
  hurt: 1.8,
};
export function makeBoss() {
  return {
    round: 1,
    state: 'telegraph',
    age: 0,
    angle: 0.34,
    aim: 0,
    offset: 0,
    wave: 0,
    mounted: false,
    enter(state) {
      this.state = state;
      this.age = 0;
    },
    get hint() {
      const text = {
        telegraph: '指针后撤 · 准备跳过横扫',
        sweep: '跳过红色指针，等它卡进金槽',
        stuck: this.round === 3 ? '踏上翻板，经指针跳上王冠下砸' : '指针卡住了！踩上它，跳上王冠下砸',
        bell: '王杖举起，留意地面的金环',
        wave: '跳过向外扩散的金环',
        aim: '王冠压低，横移离开金线',
        charge: '让开冲锋路线',
        recoil: '钟框震动，翻板即将抬起',
        recover: '指针正在脱槽，退回外圈',
        hurt: '王冠松动，准备下一轮',
      };
      if (this.round === 3 && this.state === 'stuck') return '';
      return '第' + this.round + '轮　' + text[this.state];
    },
    step(dt, st, contact, support) {
      this.age += dt;
      if (this.state === 'telegraph')
        this.angle = 0.34 + Math.sin(Math.PI * Math.min(1, this.age / durations.telegraph)) * 0.5;
      if (this.state === 'sweep') {
        const prev = this.angle;
        this.angle = 0.34 + (tau - 0.34) * Math.min(1, this.age / durations.sweep);
        const dx = st.x,
          dz = st.z,
          r = Math.hypot(dx, dz);
        const theta = (Math.atan2(dz, dx) + tau) % tau,
          pad = Math.asin(Math.min(1, 0.22 / Math.max(0.3, r)));
        if (
          r < 5.63 &&
          st.y < 0.61 &&
          st.y > -0.25 &&
          [theta, theta + tau].some((a) => a + pad >= prev && a - pad <= this.angle)
        )
          return 'fail';
      }
      if (this.state === 'wave') {
        this.wave = Math.min(7, this.age * 3.35);
        if (Math.abs(Math.hypot(st.x, st.z) - this.wave) < 0.28 && st.y < 0.48 && st.y > -0.2)
          return 'fail';
      }
      if (this.state === 'charge') {
        this.offset = 5.42 * Math.min(1, this.age / durations.charge);
        if (
          Math.hypot(st.x - this.offset * Math.cos(this.aim), st.z - this.offset * Math.sin(this.aim)) <
            1.14 &&
          st.y > -0.25 &&
          st.y < 3.4
        )
          return 'fail';
      }
      if (this.state === 'recoil') this.offset = 5.42 * Math.max(0, 1 - this.age / durations.recoil);
      if (this.state === 'stuck') {
        if (st.ground && (support?.startsWith('needle') || support === 'flip')) this.mounted = true;
        if (this.mounted && contact?.id === 'crown' && contact.stomp) {
          this.enter('hurt');
          return 'hit';
        }
      }
      if (this.age < durations[this.state]) return;
      switch (this.state) {
        case 'telegraph':
          this.angle = 0.34;
          this.enter('sweep');
          break;
        case 'sweep':
          this.angle = 0;
          this.mounted = false;
          this.enter('stuck');
          break;
        case 'bell':
          this.wave = 0;
          this.enter('wave');
          break;
        case 'wave':
          this.enter('telegraph');
          break;
        case 'aim':
          this.enter('charge');
          break;
        case 'charge':
          this.enter('recoil');
          break;
        case 'recoil':
          this.offset = 0;
          this.angle = 0;
          this.mounted = false;
          this.enter('stuck');
          break;
        case 'stuck':
          this.enter('recover');
          break;
        case 'hurt':
          if (this.round === 3) return 'won';
          this.round++;
          this.aim = Math.atan2(st.z, st.x);
          this.enter(this.round === 2 ? 'bell' : this.round === 3 ? 'aim' : 'telegraph');
          break;
        case 'recover':
          this.aim = Math.atan2(st.z, st.x);
          this.enter(this.round === 2 ? 'bell' : this.round === 3 ? 'aim' : 'telegraph');
          break;
      }
    },
  };
}
