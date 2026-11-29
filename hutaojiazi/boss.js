const tau = 2 * Math.PI;
const durations = { telegraph: 2.2, sweep: 2.15, stuck: 9, recover: 1.3, hurt: 1.8 };
export function makeBoss() {
  return {
    round: 1,
    state: 'telegraph',
    age: 0,
    angle: 0.34,
    pass: 0,
    mounted: false,
    enter(state) {
      this.state = state;
      this.age = 0;
    },
    get hint() {
      const text = {
        telegraph: this.round === 2 ? '两次横扫 · 第二声后才会卡住' : '指针后撤 · 准备跳过横扫',
        sweep: '跳过红色指针，等它卡进金槽',
        stuck: this.round === 3 ? '踏上翻板，经指针跳上王冠下砸' : '指针卡住了！踩上它，跳上王冠下砸',
        recover: '指针正在脱槽，退回外圈',
        hurt: '王冠松动，准备下一轮',
      };
      return '第' + this.round + '轮　' + text[this.state];
    },
    step(dt, st, contact, support) {
      this.age += dt;
      if (this.state === 'telegraph')
        this.angle = 0.34 + Math.sin(Math.PI * Math.min(1, this.age / durations.telegraph)) * 0.5;
      if (this.state === 'sweep') {
        const prev = this.angle;
        this.angle = 0.34 + (tau - 0.34) * Math.min(1, this.age / durations.sweep);
        const dx = st.x - 0.45,
          dz = st.z + 10,
          r = Math.hypot(dx, dz);
        const theta = (Math.atan2(dz, dx) + tau) % tau,
          pad = Math.asin(Math.min(1, 0.22 / Math.max(0.3, r)));
        if (
          r < 3.65 &&
          st.y < 4.98 &&
          st.y > 4 &&
          [theta, theta + tau].some((a) => a + pad >= prev && a - pad <= this.angle)
        )
          return 'fail';
      }
      if (this.state === 'stuck') {
        if (st.ground && ['hand', 'flip'].includes(support)) this.mounted = true;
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
          if (this.round === 2 && this.pass === 0) {
            this.pass = 1;
            this.enter('telegraph');
          } else {
            this.angle = 0;
            this.mounted = false;
            this.enter('stuck');
          }
          break;
        case 'stuck':
          this.enter('recover');
          break;
        case 'hurt':
          if (this.round === 3) return 'won';
          this.round++;
          this.pass = 0;
          this.enter('telegraph');
          break;
        case 'recover':
          this.pass = 0;
          this.enter('telegraph');
          break;
      }
    },
  };
}
