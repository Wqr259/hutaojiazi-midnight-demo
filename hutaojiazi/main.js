import { createRenderer } from '/ink/webgl.mjs';
import { palette, buildStage } from './stage.js';
import { makePlayer } from './player.js';
import { makeGame } from './game.js';
import { poseTheatre } from './theatre.js';
import { musicBox } from './music.js';
const music = musicBox();
const $ = (id) => document.getElementById(id),
  canvas = $('view');
if (typeof KIT === 'undefined' || typeof KIT.character !== 'function')
  throw Error('Ink Studio 角色工具未加载，请检查本地完整版 dist/ink-studio.browser.js。');
const renderer = createRenderer(canvas, { toolkit: { KIT, PixelLook } });
function buildScene(build, colors) {
  const B = makeBuilder(1224, colors, { renderMetadata: false }),
    stage = build(B),
    start = B.count(),
    player = makePlayer(B, stage);
  const world = B.finish({
    cam: { target: [1, 0.8, 0], dist: 15, yaw: 0, pitch: 0.48 },
    radius: 34,
    fog: { c: 0, start: 0.8, max: 0.12 },
    look: { clean: true, native: true, pixel: true },
  });
  player.hero.bind(world, start);
  return { stage, start, player, world, pose: stage.bind(world) };
}
const home = buildScene(buildStage, palette);
let { stage, start, player, world, pose } = home,
  arena,
  loading,
  transition;
function activate(scene) {
  ({ stage, start, player, world, pose } = scene);
  painted = '';
}
function preload() {
  if (!loading)
    loading = import('./arena.js')
      .then(({ buildArena }) => {
        arena = buildScene(buildArena, [
          0x090817,
          ...palette.slice(1),
          0x151323,
          0x25203d,
          0x393352,
          0x524765,
          0x766482,
        ]);
      })
      .catch((err) => {
        mode = 'error';
        canvas.style.clipPath = '';
        fail('钟盘场景加载失败：' + err.message);
      });
}
function crossing(direction) {
  clear();
  transition = { direction, age: 0, switched: false };
  mode = 'cross';
  caption('');
}
function cross(dt) {
  const tr = transition;
  tr.age += dt;
  const entering = tr.direction === 'enter',
    switchAt = entering ? 0.65 : 1.15;
  const ease = (v) => Math.min(1, Math.max(0, v));
  if (!entering && !tr.switched) {
    const f = ease(tr.age / switchAt),
      y = 0.08 + 5.1 * f;
    stage.moveTray(pose, y);
    player.st.y = player.st.gh = y;
    player.hero.update(dt, { move: 0, mz: 0 }, time);
    player.st.y = y;
    camera.target = [7.95, 1.35 + y, 7.3];
    camera.dist = 15;
  }
  if (tr.age >= switchAt && !tr.switched) {
    if (entering && !arena) {
      tr.age = switchAt;
      canvas.style.clipPath = 'inset(50% 0)';
      return;
    }
    activate(entering ? arena : home);
    game.phase = entering ? 'boss' : 'return';
    game.checkpoint = entering ? [-1.65, 8.94] : [10, -2.2];
    stage.animate(pose, game, time, player.st);
    player.reset(...game.checkpoint);
    player.st.born = 1;
    player.hero.update(dt, { move: 0, mz: 0 }, time);
    camera.target = entering ? [0, 1.2, 2.2] : [10, 1.7, -6.7];
    camera.dist = entering ? 24 : 18;
    tr.switched = true;
  }
  if (!entering && tr.switched) {
    const age = tr.age - switchAt,
      up = ease(age / 0.72),
      forward = ease((age - 0.72) / 1.05);
    const z = -6.7 + 4.5 * forward,
      y = -0.6 + 2.95 * up;
    stage.moveTray(pose, y, z);
    Object.assign(player.st, { x: 10, z, y, gh: y, ground: true, vx: 0, vy: 0, vz: 0 });
    player.hero.update(dt, { move: 0, mz: 0 }, time);
    poseTheatre(pose, game, time, player.st, stage);
    camera.target = [10, y + 0.9, z + 0.2];
  }
  const cover = ease(1 - Math.abs(tr.age - switchAt) / 0.38);
  canvas.style.clipPath = 'inset(' + cover * 50 + '% 0)';
  if (tr.age > switchAt + (entering ? 0.62 : 1.8)) {
    canvas.style.clipPath = '';
    play('play');
  }
}

const held = new Set(),
  pressed = new Set();
let game,
  mode,
  time,
  lag,
  last,
  sceneTime,
  resumeMode,
  noticeUntil = 0,
  notice = '',
  painted = '';
const running = () => ['play', 'intro', 'bow', 'cross'].includes(mode);
const camera = { ...world.cam, target: [1, 0.8, 0] };
function clear() {
  held.clear();
  pressed.clear();
  lag = 0;
  last = undefined;
}
let lastCue = '',
  cueUntil = 0;
function caption(message, duration = 5) {
  if (message !== lastCue) {
    lastCue = message;
    cueUntil = time + duration;
    $('hint').textContent = message;
  }
  $('hint').classList.toggle('visible', time < cueUntil);
}
function overlay(title, story, action) {
  $('hint').classList.remove('visible');
  $('options').hidden = $('controls').hidden = mode !== 'pause';
  $('skip').hidden = mode !== 'pause' || resumeMode !== 'intro';
  $('curtain').hidden = false;
  $('title').textContent = title;
  $('story').textContent = story;
  $('action').hidden = false;
  $('action').textContent = action;
}
function restart() {
  clear();
  activate(home);
  transition = null;
  canvas.style.clipPath = '';
  game = makeGame();
  time = sceneTime = noticeUntil = 0;
  music.reset();
  music.suspend();
  player.reset();
  mode = 'ready';
  painted = '';
  camera.target = [4, 2, -5];
  camera.dist = 27;
  stage.animate(pose, game, 0, player.st);
  poseTheatre(pose, game, 0, player.st, stage);
  player.st.born = 1;
  player.hero.update(1 / 60, { move: 0, mz: 0 }, 0);
  document.querySelector('section').classList.remove('dawn');
  overlay(
    '午夜最后一曲',
    '圣诞夜，女孩的音乐盒少了一根发条。按 Esc 可暂停、查看提示或跳过序幕。',
    '转动钥匙',
  );
  lastCue = '';
}
function play(next) {
  clear();
  mode = next;
  $('curtain').hidden = true;

  canvas.focus();
}
function begin() {
  sceneTime = 0;
  camera.target = [3, 2, -14];
  camera.dist = 53;
  play('intro');
}
function finishIntro() {
  time = Math.max(time, 3);
  camera.target = [0.8, 1, 0];
  camera.dist = 29;
  play('play');
}
function pause() {
  if (running()) {
    resumeMode = mode;
    mode = 'pause';
    clear();
    music.suspend();
    $('skip').hidden = true;
    overlay('幕间休息', resumeMode === 'play' ? game.hint : '音乐盒已暂停。', '继续演奏');
  } else if (mode === 'pause') {
    unlock();
    play(resumeMode);
  }
}
function unlock() {
  music.unlock().catch((err) => {
    document.getElementById('sound').textContent = '声音不可用';
    document.getElementById('sound').title = String(err);
  });
}
$('action').onclick = () => {
  if (mode === 'pause') {
    pause();
    return;
  }
  if (mode === 'end') restart();
  unlock();
  begin();
};
$('skip').onclick = () => {
  unlock();
  finishIntro();
};
$('sound').onclick = () => {
  unlock();
  $('sound').textContent = music.toggle() ? '声音 开' : '声音 关';
};
$('restart').onclick = restart;
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && !e.repeat) {
    pause();
    return;
  }
  if (
    mode !== 'play' ||
    ![
      'KeyA',
      'KeyD',
      'KeyW',
      'KeyS',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Space',
      'KeyJ',
    ].includes(e.code)
  )
    return;
  e.preventDefault();
  if (!e.repeat) pressed.add(e.code);
  held.add(e.code);
});
window.addEventListener('keyup', (e) => held.delete(e.code));
window.addEventListener('blur', () => {
  if (running()) pause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && running()) pause();
});
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  mode = 'error';
  fail('WebGL 2 上下文丢失，请刷新页面。');
});
function tick(dt) {
  time += dt;
  if (mode === 'cross') {
    cross(dt);
    return;
  }
  if (mode === 'intro' || mode === 'bow') {
    sceneTime += dt;
    const intro = mode === 'intro';
    const focus = intro
      ? sceneTime < 2.1
        ? [3, 2, -14]
        : sceneTime < 4.8
          ? [0.45, 2, -10]
          : [0.8, 1, 0]
      : sceneTime < 8
        ? [10.6, 3, 0]
        : [10.5, 5, -27];
    focus.forEach((v, i) => (camera.target[i] += (v - camera.target[i]) * 0.048));
    camera.dist +=
      ((intro ? (sceneTime < 2.1 ? 53 : 22) : sceneTime < 8 ? 17 : 25) - camera.dist) * 0.025;
    const line = intro
      ? sceneTime < 2.1
        ? '女孩睡着了。玩偶只跳了半支舞。'
        : sceneTime < 4.8
          ? '鼠王将发条扣进王冠，玩具在黑暗中升起。'
          : '红衣木偶睁开了眼睛。'
      : sceneTime < 8
        ? '齿轮、鼓面和玩偶，终于跟上了同一支曲子。'
        : '女孩醒来，伸手转动钥匙。这次，曲子没有停。';
    caption(line, 4);
    if (intro && sceneTime < 1.5) music.step(sceneTime, game);
    if (!intro) {
      game.motion += dt;
      player.hero.update(dt, { move: 0, mz: 0, face: time * 2 }, time);
      stage.animate(pose, game, time, player.st);
      music.step(sceneTime, game);
    }
    poseTheatre(pose, game, time, player.st, stage);
    if (intro && sceneTime >= 6.4) finishIntro();
    if (!intro && sceneTime >= 15.7) {
      mode = 'end';
      clear();
      overlay('最后一曲', '天亮了。胡桃夹子在音乐盒上，向女孩行了一个礼。', '再演一次');
    }
    return;
  }
  const down = (...codes) => Number(codes.some((k) => held.has(k)));
  const x = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft'),
    z = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp');
  const n = Math.max(1, Math.hypot(x, z));
  stage.animate(pose, game, time, player.st);
  const contact = player.step(dt, time, {
    move: x / n,
    mz: z / n,
    jump: pressed.has('Space'),
    jumpHeld: held.has('Space'),
    attack: pressed.has('KeyJ'),
  });
  pressed.clear();
  const stNow = player.st;
  const support = stage.surface(stNow.x, stNow.z, stNow.y + 0.04)?.id;
  const result = game.update(contact, stNow, time, dt, support);
  if (game.phase === 'climb') preload();
  if (result === 'enter' || result === 'leave') {
    crossing(result);
    return;
  }
  if (stNow.y < -4 || result === 'fail') {
    game.retry();
    notice = '发条倒转 · 回到检查点';
    noticeUntil = time + 1.3;
    player.reset(...game.checkpoint);
    clear();
    camera.target = [stNow.x, stNow.y + 1, stNow.z];
  }
  music.step(time, game, contact);
  if (world === home.world) poseTheatre(pose, game, time, player.st, stage);
  const hint = game.phase === 'wake' ? '方向键或 WASD 移动，按住空格跳上右侧红鼓。' : game.hint;
  caption(time < noticeUntil ? notice : game.phase === 'boss' && game.boss.round === 1 ? '' : hint);
  const st = player.st;
  if (world === home.world) {
    const atHatch = game.phase === 'climb' && Math.hypot(st.x - 2, st.z + 9) < 7;
    camera.pitch += ((atHatch ? 0.85 : 0.48) - camera.pitch) * 0.035;
    camera.dist += ((game.phase === 'wake' ? 42 : atHatch ? 22 : 23) - camera.dist) * 0.033;
  } else camera.pitch += (0.48 - camera.pitch) * 0.04;
  const follow =
    world !== home.world
      ? [st.x * 0.55 + game.boss.x * 0.19, 1.1, st.z * 0.52 + game.boss.z * 0.24]
      : game.phase === 'wake'
        ? [st.x + 1.7, 1.6, st.z - 6]
        : [st.x + 0.6, st.ground ? st.y + 0.85 : st.gh < -4 ? st.y : st.gh + 1, st.z];
  follow.forEach((v, i) => (camera.target[i] += (v - camera.target[i]) * 0.065));
  if (game.phase === 'complete') {
    sceneTime = 0;
    mode = 'bow';
    clear();
    music.reset();
    player.hero.play('victory');
    document.querySelector('section').classList.add('dawn');
  }
}
export function snapshot() {
  const { state, age, round, x: kingX, z: kingZ } = game.boss;
  return {
    mode,
    time,
    phase: game.phase,
    x: player.st.x,
    y: player.st.y,
    z: player.st.z,
    ground: player.st.ground,
    scene: world === home.world ? 'home' : 'dial',
    lift: home.stage.surfaces.find((s) => s.id === 'lift').z,
    boss: { state, age, round, x: kingX, z: kingZ, clasp: game.boss.clasp },
    retries: game.retries,
  };
}
function draw(now) {
  if (mode === 'error') return;
  lag += last === undefined ? 0 : Math.min(0.1, (now - last) / 1000);
  last = now;
  while (lag + 1e-9 >= 1 / 60 && running()) {
    lag = Math.max(0, lag - 1 / 60);
    tick(1 / 60);
  }
  if (!running()) lag = 0;
  const height = world === home.world ? 240 : 320,
    width = Math.max(1, Math.round((height * canvas.clientWidth) / canvas.clientHeight));
  const key = [mode, time, width, height].join('/');
  if (key !== painted) {
    for (let row = start >> 9; row <= (world.count - 1) >> 9; row++) stage.dirtyRows.add(row);
    renderer.render(world, {
      camera,
      width,
      height,
      time,
      changedRows: [...stage.dirtyRows],
      colored: world !== home.world,
      dither: 0,
      stepAnimation: false,
      damp: false,
    });
    stage.dirtyRows.clear();
    painted = key;
  }
  requestAnimationFrame(draw);
}
restart();
requestAnimationFrame(draw);
