// Original music-box waltz, in three beats. Phrase length follows the repaired mechanism.
const melody = [
  76, 71, 74, 79, 78, 74, 76, 72, 69, 71, 0, 74, 78, 74, 71, 79, 83, 81, 79, 74, 76, 71, 0, 0, 72, 76,
  79, 81, 79, 76, 74, 71, 67, 69, 0, 71, 74, 78, 81, 83, 79, 74, 76, 71, 74, 67, 0, 0,
];
export function musicBox() {
  let ctx,
    gain,
    previousMove = '',
    lastBeat = -1,
    enabled = true;
  function tone(note, duration = 0.55, volume = 0.11, type = 'sine') {
    if (!note || !enabled || ctx?.state !== 'running') return;
    const osc = ctx.createOscillator(),
      env = ctx.createGain(),
      now = ctx.currentTime;
    osc.type = type;
    osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
    env.gain.setValueAtTime(0.001, now);
    env.gain.exponentialRampToValueAtTime(volume, now + 0.009);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(env).connect(gain);
    osc.start(now);
    osc.stop(now + duration + 0.01);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
  }
  return {
    async unlock() {
      if (!ctx) {
        ctx = new AudioContext();
        gain = ctx.createGain();
        gain.gain.value = 0.55;
        gain.connect(ctx.destination);
      }
      await ctx.resume();
    },
    suspend() {
      if (ctx?.state === 'running') void ctx.suspend();
    },
    toggle() {
      enabled = !enabled;
      if (gain) gain.gain.value = enabled ? 0.55 : 0;
      return enabled;
    },
    reset() {
      lastBeat = -1;
    },
    step(t, g, contact) {
      const move = g.phase === 'boss' ? g.boss.state : '';
      if (move !== previousMove) {
        if (move === 'stuck') {
          tone(43, 0.24, 0.24, 'triangle');
          tone(83, 0.32, 0.06);
        }
        if (move === 'hurt') tone(88, 0.54, 0.16);
        previousMove = move;
      }
      if (contact)
        tone(
          contact.stomp ? 47 : contact.id === 'drum' ? 55 : 43,
          contact.stomp ? 0.3 : 0.15,
          0.08,
          'triangle',
        );
      const beat = Math.floor(t / 0.32);
      if (beat === lastBeat) return;
      lastBeat = beat;
      const end = g.phase === 'complete',
        length = end
          ? 48
          : ['return', 'finale'].includes(g.phase)
            ? 24
            : g.phase === 'boss'
              ? 12
              : g.phase === 'mechanism'
                ? 8
                : 4;
      const index = beat % (end ? 48 : 24);
      if (index < length && (g.phase !== 'wake' || index === 0)) tone(melody[index], 0.85, 0.11);
      if (end && beat % 3 === 0) tone([48, 55, 52, 50][Math.floor(beat / 12) % 4], 1, 0.1, 'triangle');
      if (g.phase === 'boss' && g.boss.state === 'telegraph' && beat % 2 === 0)
        tone(50 + g.boss.round, 0.15, 0.12, 'triangle');
    },
  };
}
