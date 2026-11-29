import { makeBoss } from './boss.js';
const captions = {
  wake: ['醒来', '沿右侧积木跳上红鼓，借鼓声跃向音乐盒。'],
  stage: ['接通舞台', '登上右侧音乐盒，跳起后按 J，把黄铜销砸进底座。'],
  mechanism: ['走进机芯', '向画面深处走，搭蓝色转盘到对岸，压下第二枚销。'],
  climb: ['顶盖开启', '向左走下木阶，从打开的检修盖进入机芯。'],
  boss: ['取回发条', '绕至鼠王侧后方，跳起下砸发条扣。'],
  pickup: ['王冠散落', '走到轮心拾取发条。'],
  escape: ['取回发条', '踏上轮缘右前方的缎带托盘。'],
  return: ['缎带归途', '从托盘走向中央底座。'],
  finale: ['最后一曲', '发条已入槽。跳起，再下砸一次，让音乐响起。'],
  complete: ['晨光', '音乐盒再次奏响。'],
};
export function makeGame() {
  return {
    phase: 'wake',
    checkpoint: [0, 0],
    motion: 0,
    bounce: -2,
    gearAt: 1e6,
    boss: makeBoss(),
    retries: 0,
    get chapter() {
      return captions[this.phase][0];
    },
    get hint() {
      return this.phase === 'boss' ? this.boss.hint : captions[this.phase][1];
    },
    update(contact, st, t, dt, support) {
      this.motion += dt * (this.phase === 'mechanism' ? 1 : -1);
      if (contact?.id === 'drum') {
        st.vy = 12;
        st.ground = false;
        st.cut = true;
        st.launch = 0;
        this.bounce = t;
        if (this.phase === 'wake') this.phase = 'stage';
      }

      const hit = (id) => contact?.stomp && contact.id === id;
      switch (this.phase) {
        case 'stage':
          if (st.ground && st.x > 8) this.checkpoint = [8.6, 0];
          if (hit('pin')) {
            this.phase = 'mechanism';
            this.gearAt = t;
            this.checkpoint = [10, -1.4];
            this.motion = 0;
          }
          break;
        case 'mechanism':
          if (hit('pin2')) {
            this.phase = 'climb';
            this.openAt = t;
            this.checkpoint = [10, -10];
          }
          break;
        case 'climb':
          if (st.ground && support === 'service10') {
            return 'enter';
          }
          break;
        case 'boss': {
          const result = this.boss.step(dt, st, contact, support);
          if (result === 'fail') return 'fail';
          if (result === 'hit') return;
          if (result === 'won') this.phase = 'pickup';
          break;
        }
        case 'pickup':
          if (st.ground && Math.hypot(st.x, st.z) < 0.7) {
            this.phase = 'escape';
            this.checkpoint = [0, 2.4];
          }
          break;
        case 'escape':
          if (st.ground && support === 'exit') return 'leave';
          break;
        case 'return':
          if (st.ground && Math.hypot(st.x - 10, st.z) < 0.85) this.phase = 'finale';
          break;
        case 'finale':
          if (hit('pin')) this.phase = 'complete';
          break;
      }
    },
    retry() {
      this.retries++;
      this.motion = 0;
      this.bounce = -2;
      if (this.phase === 'boss') this.boss = makeBoss();
    },
  };
}
