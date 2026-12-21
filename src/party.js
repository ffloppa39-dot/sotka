import { evacuation, walkable } from './escape.js';
import { watch } from './watch.js';
import { castNames } from './shiftRules.js';
import { effects } from './soundFX.js';
import { startScreen } from './start.js';
import { ending } from './ending.js';
import * as T from 'three';
import { finale, down, hit, smash, escapeAt, endAt, endingLength } from './cues.js';
import { celebration, tables } from './celebration.js';
import { guestOfHonor } from './guestOfHonor.js';
import { subtitles, soundtrack } from './dialogue.js';
import { V, clamp, sin, cos, step, mix } from './props.js';
const $ = (s) => document.querySelector(s);
const canvas = $('#stage'),
  body = document.body,
  stick = $('#stick');
const context = canvas.getContext('webgl2', {
  alpha: false,
  antialias: true,
  powerPreference: 'high-performance',
});
if (!context) {
  $('#error').hidden = false;
  throw new Error('WebGL 2 unavailable');
}
const renderer = new T.WebGLRenderer({ canvas, context, antialias: true });
renderer.localClippingEnabled = true;
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
const scene = new T.Scene();
scene.background = new T.Color(0x0f071e);
scene.fog = new T.FogExp2(0x240c35, 0.052);
const camera = new T.PerspectiveCamera(59, 1, 0.038, 55);
let scale = Math.min(devicePixelRatio, 1.5);
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(scale, Math.sqrt(2270000 / innerHeight / innerWidth)));
  renderer.setSize(innerWidth, innerHeight);
}
resize();
addEventListener('resize', () => {
  resize();
  // Resizing clears the drawing buffer. A paused scene has no following frame.
  if (room && ['pause', 'end', 'still'].includes(mode)) {
    if (phase === 'ending') {
      renderer.render(epilogue.draw(t, camera, shot), camera);
      if (mode !== 'still') $('#talk').hidden = true;
      return;
    }
    if (phase === 'office') night.render(0, camera, lens);
    else if (phase !== 'scare') cameraTrack(0);
    renderer.render(scene, camera);
  }
});
const audio = soundtrack(),
  captions = subtitles();
const filmAt = 31.25;
const seatStart = 24.32,
  seatEnd = 28.88;
let skipSeat = false;
const fxSound = effects(audio);
let phase = 'party',
  evac,
  night,
  epilogue,
  loss = 0,
  scareTime = 0,
  previousPhase = '',
  pursuit = false,
  footfall = 0;
const setPhase = (name) => {
  phase = name;
  if (name === 'party') delete body.dataset.phase;
  else body.dataset.phase = name;
  body.classList.toggle('film', phase === 'ending' || (phase === 'party' && t >= filmAt));
};
function returnToParty() {
  release();
  epilogue?.hide();
  night.restore();
  evac.reset();
  setPhase('party');
  pursuit = false;
  footfall = 0;
  $('#fx').style.opacity = 0;
}
function escape() {
  setPhase('run');
  evac.start();
  player.set(0, 1.61, 1.32);
  yaw = Math.PI;
  pitch = -0.124;
  pace = 0;
  $('#fx').style.opacity = 0;
}
function beginShift() {
  release();
  evac.showRooms(true);
  evac.marks.visible = false;
  setPhase('office');
  night.start();
  player.set(0, 1.51, 13.87);
  yaw = pitch = 0;
  $('#talk').hidden = true;
  $('#fx').style.opacity = 0;
  t = Math.max(t, endAt + 0.1);
  audio.play(t);
}
function beginEnding(offset = 0) {
  release();
  // A jump to the film must not turn an unfinished or lost shift into a win.
  night.restore(night.state?.result === 'won');
  evac.reset();
  epilogue ??= ending(scene, room, grek, evac, audio);
  setPhase('ending');
  $('#talk').hidden = true;
  play(offset);
}
function scare(index) {
  previousPhase = phase;
  loss = index;
  scareTime = 0;
  release();
  setPhase('scare');
  $('#talk').hidden = true;
  audio.clear();
  fxSound('scare');
}

let room,
  grek,
  mode = 'start',
  t = 0,
  atmosphere = 0,
  previous = performance.now(),
  frames = 0,
  elapsed = 0;
const keys = new Set(),
  player = V(),
  joy = { x: 0, y: 0 };
let yaw = 0,
  pitch = 0,
  pace = 0,
  drag = null,
  stickId = null;
const canWalk = () => mode === 'play' && ((phase === 'party' && t < filmAt) || phase === 'run');
function reset() {
  skipSeat = false;
  player.set(0.05, 1.61, 3.76);
  yaw = 0.012;
  pitch = -0.026;
  pace = 0;
}
function release() {
  drag = null;
  stickId = null;
  joy.x = joy.y = 0;
  keys.clear();
  stick.firstElementChild.style.transform = '';
}
function chapter(at, office = false) {
  returnToParty();
  if (at > 0 && at < filmAt) reset();
  play(at);
  if (office) {
    grek.move(escapeAt, escapeAt, 0, false);
    room.move(escapeAt, escapeAt, '', grek.root.position);
    evac.scatter(escapeAt);
    beginShift();
  }
}
function play(offset, resumeEnding = false) {
  if (phase === 'party' && offset === 0) reset();
  t = offset;
  atmosphere = offset;
  previous = performance.now();
  body.dataset.mode = mode = 'play';
  $('#menu').hidden = true;
  $('#pause').hidden = false;
  if (resumeEnding) audio.ctx.resume();
  else audio.play(phase === 'scare' ? Math.max(t, endAt + 0.1) : t, phase === 'ending');
  document.activeElement.blur();
}
function stop(done = false) {
  if (mode !== 'play') return;
  // Keep the dawn chords and sound effects in flight across a pause.
  if (!done && phase === 'ending') audio.ctx.suspend();
  else audio.clear();
  release();
  body.dataset.mode = mode = done ? 'end' : 'pause';
  $('#talk').hidden = true;
  $('#menu').hidden = false;
  $('#menu').scrollTop = 0;
  const finished = done && phase === 'ending';
  const caughtRunning = done && previousPhase === 'run' && !finished;
  $('#menu').classList.toggle('dawn', finished);
  $('#menu').classList.toggle('caught', done && !finished);
  const endTitle = night.state?.result === 'won' ? '06:00 · СМЕНА СДАНА' : 'КОНЕЦ';
  $('#menu h2').textContent = done ? (finished ? endTitle : 'ПОЙМАН') : 'ПАУЗА';
  $('#outcome').textContent = !done
    ? ''
    : finished
      ? 'Огонёк спасён. Сотка дошла.' +
        (night.state ? ' Осталось заряда — ' + Math.ceil(night.state.energy) + '%.' : '')
      : caughtRunning
        ? 'Грек догнал тебя. Беги в любой проход с жёлтыми стрелками.'
        : night.state?.blackout
          ? 'Заряд закончился. Открывай двери после сигнала.'
          : castNames[loss] +
            ' в офисе. ' +
            ([1, 2].includes(loss) ? 'Крылья — включи свет.' : 'Стук — закрой дверь.');
  $('#resume').hidden = done;
  $('#pause').hidden = done;
  const focus = finished ? '#ending' : caughtRunning ? '#grek' : '#shift';
  $(done ? focus : '#resume').focus({ preventScroll: true });
}
function togglePause() {
  if (mode === 'play') stop();
  else if (mode === 'pause') play(t, phase === 'ending');
}
$('#sound').onclick = () => {
  const muted = audio.toggle();
  $('#sound').classList.toggle('muted', muted);
  $('#sound').setAttribute('aria-label', muted ? 'Включить звук' : 'Выключить звук');
  $('#sound').blur();
};
$('#resume').onclick = $('#pause').onclick = togglePause;
$('#repeat').onclick = () => chapter(0);
$('#grek').onclick = () => chapter(45.81);
$('#shift').onclick = () => chapter(endAt + 0.1, true);
$('#ending').onclick = () => beginEnding();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
});
addEventListener('blur', () => {
  keys.clear();
  if (mode === 'play') stop();
});
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Escape' || e.code === 'KeyP') togglePause();
  else if (e.code === 'KeyM') $('#sound').click();
  else if (mode === 'start' && ['Space', 'Enter'].includes(e.code) && e.target !== $('#sound')) {
    e.preventDefault();
    $('#launch button:not([hidden]):enabled')?.click();
  } else if (canWalk() || (mode === 'play' && phase === 'party' && t >= smash)) keys.add(e.code);
  else if (mode === 'play' && phase === 'office') {
    if (['Space', 'Tab', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    night.key(e.code);
  }
});
addEventListener('keyup', (e) => keys.delete(e.code));
canvas.addEventListener('pointerdown', (e) => {
  if ((!canWalk() && !(mode === 'play' && phase === 'office')) || drag) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (mode === 'play' && phase === 'office') {
    if (drag?.id === e.pointerId) {
      night.panBy((drag.x - e.clientX) * 0.007);
      drag.x = e.clientX;
    } else if (e.pointerType === 'mouse') night.hover(e.clientX / innerWidth);
    return;
  }
  if (!canWalk() || e.pointerId !== drag?.id) return;
  const sense = e.pointerType === 'touch' ? 0.006 : 0.0042;
  yaw -= (e.clientX - drag.x) * sense;
  pitch = clamp(pitch - (e.clientY - drag.y) * sense, -1.18, 1.1);
  drag.x = e.clientX;
  drag.y = e.clientY;
});
canvas.addEventListener('lostpointercapture', (e) => {
  if (e.pointerId === drag?.id) drag = null;
});
function stickMove(e) {
  if (e.pointerId !== stickId) return;
  const r = stick.getBoundingClientRect();
  const x = e.clientX - r.left - r.width * 0.5,
    y = e.clientY - r.top - r.height * 0.5;
  const n = Math.max(Math.hypot(x, y), 34);
  joy.x = x / n;
  joy.y = y / n;
  stick.firstElementChild.style.transform = 'translate(' + joy.x * 30 + 'px,' + joy.y * 30 + 'px)';
}
stick.onpointerdown = (e) => {
  stickId = e.pointerId;
  stick.setPointerCapture(stickId);
  stickMove(e);
};
stick.onpointermove = stickMove;
stick.onlostpointercapture = () => {
  stickId = null;
  joy.x = joy.y = 0;
  stick.firstElementChild.style.transform = '';
};
function allowed(x, z) {
  if (phase === 'party' && t < filmAt) {
    const p = room.server.root.position;
    if (
      Math.hypot(x - p.x, z - p.z) < 0.66 &&
      Math.hypot(x - p.x, z - p.z) < Math.hypot(player.x - p.x, player.z - p.z)
    )
      return false;
  }
  return walkable(x, z, phase === 'run');
}
function guide(dt) {
  const info = evac.chase(dt, t, player);
  const x = player.x,
    z = player.z,
    side = x < 0 ? -1 : 1;
  const target =
    z < 3.23
      ? [clamp(x, -1.54, 1.54), 3.67]
      : z <= 4.57 && Math.abs(Math.abs(x) - 3.6) > 0.45
        ? [3.6 * side, z]
        : z < 12.98 || z > 13.92
          ? [3.6 * side, 13.43]
          : [1.74 * side, 13.43];
  const direction = Math.atan2(target[0] - x, target[1] - z);
  $('#turn').style.transform = 'rotate(' + (yaw + Math.PI - direction) + 'rad)';
  const route =
    z < 3.23
      ? 'Вперёд, затем в любой проход'
      : z <= 4.57
        ? 'К жёлтым стрелкам'
        : z < 12.98
          ? 'До конца коридора'
          : z > 13.92
            ? 'Вернись к двери'
            : 'В боковую дверь';
  if ($('#route').textContent !== route) $('#route').textContent = route;
  $('#pursuit').classList.toggle('hot', info.pursuit);
  const notice = info.pursuit
    ? 'ГРЕК РЯДОМ  /  ' + info.dist.toFixed(1) + ' м'
    : matchMedia('(pointer:coarse)').matches
      ? 'Беги левым стиком'
      : 'WASD · Shift — бег';
  if ($('#pursuit').textContent !== notice) $('#pursuit').textContent = notice;
  if (info.pursuit && !pursuit) fxSound('alarm');
  pursuit = info.pursuit;
  if (t >= footfall && (pursuit || keys.size || joy.x || joy.y)) {
    fxSound('step');
    footfall = t + (pursuit ? 0.246 : 0.31);
  }
  if (info.arrived) beginShift();
  else if (info.caught) scare(0);
}
function walk(dt) {
  const input = (a, b = a) => Number(keys.has(a) || keys.has(b));
  yaw += (input('ArrowLeft', 'KeyQ') - input('ArrowRight', 'KeyE')) * dt * 2;
  const x = input('KeyD') - input('KeyA') + joy.x;
  const z = input('KeyS', 'ArrowDown') - input('KeyW', 'ArrowUp') + joy.y;
  const n = Math.hypot(x, z);
  const speed =
    ((phase === 'run'
      ? keys.has('ShiftLeft') || keys.has('ShiftRight') || stickId !== null
        ? 5.7
        : 3.48
      : keys.has('ShiftLeft')
        ? 3.65
        : 2.3) *
      dt) /
    Math.max(1, n);
  const dx = (x * cos(yaw) + z * sin(yaw)) * speed,
    dz = (-x * sin(yaw) + z * cos(yaw)) * speed;
  if (allowed(player.x + dx, player.z)) player.x += dx;
  if (allowed(player.x, player.z + dz)) player.z += dz;
  if (n > 0.05) pace += dt * 9.6;
  camera.position.copy(player);
  camera.position.y += 0.026 * sin(pace) + 0.009 * sin(atmosphere * 1.9);
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  lens(phase === 'run' ? 76 : 63);
}
function lens(fov) {
  const widthCompensation = clamp((1.02 - camera.aspect) * 42, 0, 22);
  if (camera.fov !== fov + widthCompensation) {
    camera.fov = fov + widthCompensation;
    camera.updateProjectionMatrix();
  }
}
function shot(pos, target, fov, roll = 0) {
  camera.position.set(...pos);
  camera.lookAt(...target);
  camera.rotateZ(roll);
  lens(fov);
}
function finaleTrack(narrow, bob) {
  const p = grek.root.position;
  const jolt = (at) => Math.exp(-Math.max(t - at, 0) * 8) * step(t, at - 0.018, at);
  const kick = jolt(hit) + jolt(smash);
  const shake = 0.058 * kick * sin(t * 71);
  if (t < down(5)) {
    const u = step(t, finale, down(5));
    shot([-5.28 + 0.11 * u, 1.08 + bob, p.z + 2.17 + 0.35 * u], [p.x, 1.33, p.z], 59, -0.06 + 0.09 * u);
  } else if (t < down(8)) {
    const u = step(t, down(5), down(8));
    shot([3.01 + 0.26 * u, 1.54 + bob, narrow ? -0.39 : -0.81], [3.11, 1.34, -2.33], narrow ? 62 : 42, -0.04);
  } else if (t < down(12)) {
    const u = step(t, down(8), down(12));
    shot([p.x + 2.43, 1.09 + 0.65 * u, p.z + 0.52], [p.x, 1.42, p.z], 56 - 11 * u, 0.04);
  } else if (t < down(18)) {
    const u = step(t, down(12), hit);
    shot(
      [0.47 - 0.72 * u, 1.34 + 0.23 * u + shake, narrow ? 3.98 : 2.93 - 0.39 * u],
      [-0.72, 1.48 + 0.22 * sin(u * Math.PI) + shake, 0.05],
      (narrow ? 56 : 54) - 5 * u + kick * 6,
      -0.05 + 0.07 * u + shake,
    );
  } else if (t < down(22)) {
    const u = step(t, down(18), smash);
    shot(
      [0.97 - u * 0.16, 2.19 - 0.68 * u + shake, narrow ? -3.5 : -2.36],
      [-0.61, 1.48 - 0.22 * u + shake, 0.11],
      53 + kick * 5,
      0.045 + shake,
    );
  } else if (t < down(23.5)) {
    const u = step(t, down(22), down(26));
    shot(
      [1.35 - u * 2.72, 2.08 + 0.67 * u, 2.62 + 2.12 * u],
      [0, 1.62, -0.44],
      61 + 12 * u,
      -0.066 + 0.143 * u,
    );
  } else {
    const u = step(t, down(23.5), escapeAt);
    shot([6.89 + 0.46 * u, 2.65 + bob, -0.91 - u * 0.54], [6.52, 1.52, -4.59], 64, -0.036 + 0.045 * u);
  }
}
function cameraTrack(dt) {
  const a = camera.aspect,
    narrow = a < 0.76,
    bob = 0.025 * sin(atmosphere * 2.4),
    p = room.server.root.position;
  // Keep free movement available during the glance at the vacant chair.
  const seatShot = phase === 'party' && t >= seatStart && t < seatEnd;
  if (seatShot && (drag || stickId !== null || keys.size)) skipSeat = true;
  $('#dot').hidden = seatShot && !skipSeat;
  if (mode === 'start') {
    if (narrow) shot([0.71, 1.47, 2.82], [0, 0.95, -4.12], 49);
    else shot([1.24 + 0.16 * sin(atmosphere * 0.25), 1.5 + bob, 3.32], [-2.91, 1.57, -2.71], 53, -0.025);
  } else if (seatShot && !skipSeat) {
    const [x, z] = tables[0];
    const u = step(t, seatStart, seatEnd);
    shot(
      [x + 0.23 - 0.18 * u, 2.05 - 0.23 * u, z - 0.38 + 0.34 * u],
      [x, 0.61, z + 0.78],
      (narrow ? 47 : 48) - 8 * u,
      -0.023 + 0.03 * u,
    );
  } else if (t < filmAt || phase === 'run') {
    walk(dt);
  } else if (t < 33.76) {
    const u = step(t, 31.25, 33.76);
    shot([6.49 - u * 0.7, 1.62 + bob, 0.92 - u * 0.86], [p.x, 1.31, p.z - 0.35], mix(45, 39, u), -0.03);
  } else if (t < 37.54) {
    const u = step(t, 33.76, 37.54);
    shot(
      [Math.min(8.61, p.x + 1.04 - 1.25 * u), 1.94 + bob, p.z - 1.49 - u * 0.26],
      [p.x - 0.145, 1.555, p.z - 0.173],
      narrow ? 52 : 45,
      0.018,
    );
  } else if (t < 41.65) {
    const u = step(t, 37.54, 41.65),
      y = room.cake.root.position.y;
    shot(
      [p.x - 0.83 - 0.59 * u, mix(2.26, 1.68, u) + bob, mix(1.52, 2.08, u)],
      [p.x - 0.28, y + 0.26, 0.04],
      mix(48, 43, u),
      -0.022,
    );
  } else if (t < 43.36) {
    const u = step(t, 41.69, 43.35);
    shot(
      [-0.76 + u * 0.65, mix(1.38, 1.64, u) + bob, mix(1.72, 3.08, u)],
      [0.08, 1.32, -0.19],
      mix(42, 54, u),
    );
  } else if (t < 45.81) {
    const u = step(t, 43.36, 45.72);
    shot(
      [-3.79 + u * 0.64, 1.578 + bob, narrow ? 2.5 : 2.38],
      [-3.81 + u * (narrow ? 1.12 : 0.68), 1.345, 0.81],
      narrow ? 51 : 53,
      -0.04 + 0.065 * u,
    );
  } else if (t < 49.07) {
    const u = step(t, 46.55, 48.93),
      kick = step(t, 46.56, 46.6) - step(t, 46.6, 47.36);
    shot(
      [-5.1 + u * 0.09, 1.21 + 0.19 * u, -2.18],
      [-9 + 2.39 * u, 1.27 + 0.29 * u, -2.61],
      54 + u * 5,
      0.05 * sin(t * 48) * kick,
    );
  } else if (t < 51.52) {
    shot([-5.27, 1.79, -2.51], [-6.42, 1.744, -2.6], 49, 0.048);
  } else if (t < 57.5) {
    const u = step(t, 51.52, 57.55);
    shot([-5.02 - u * 0.21, 1.59 + bob, -2.92 + u * 0.39], [-6.49, 1.677, -2.59], 48, -0.035);
  } else if (t < 62.4) {
    shot([-5.22, 1.69, -1.7], [-6.53, 1.698, -2.57], 51, 0.015);
  } else if (t < 66.94) {
    const u = step(t, 63.25, 67.27);
    const widen = narrow ? 1 - 0.65 * u : 0;
    shot(
      [-5.05 + u * 1.62 + 0.54 * widen, 1.69 + bob + 0.37 * u, -2.3 - 1.34 * u],
      [-6.81, 1.54 - 0.69 * u, -2.25 - 0.33 * u + 0.25 * widen],
      55 + u * 3,
      -0.028,
    );
  } else if (t < 70.28) {
    const u = step(t, 66.94, 70.28);
    shot([-0.17 + 0.19 * u, 1.72 + bob, 1.04], [p.x, 1.55, p.z], narrow ? 51 : 44, -0.028 + 0.035 * u);
  } else if (t >= finale) {
    finaleTrack(narrow, bob);
  } else {
    const u = step(t, 71.8, 73.07);
    shot([-5.19 - 0.15 * u, 1.79 + bob, -2.39], [-6.5, 1.745, -2.64], 50 - 4 * u, 0.035);
  }
}
function flash() {
  const white = 1 - step(t, 43.29, 43.75);
  const dark =
    step(t, 30.93, filmAt) - step(t, filmAt, 31.56) + step(t, 45.65, 45.81) - step(t, 45.84, 46.07);
  const fx = $('#fx');
  fx.style.background = dark > 0 ? '#060311' : 'white';
  fx.style.opacity = String(Math.max(t >= 43.29 ? white * 0.86 : 0, dark));
}
function partyFrame(dt) {
  body.classList.toggle('film', t >= filmAt);
  const talk = mode === 'play' ? captions(t, audio.durations) : '';
  grek.move(t, atmosphere, dt, talk === 'Грек');
  room.move(t, atmosphere, talk, grek.root.position, player);
  if (mode === 'start') room.server.root.visible = false;
  evac.scatter(t, talk);
  cameraTrack(dt);
  flash();
  $('#record span').textContent = [t / 60, t % 60, (t % 1) * 25]
    .map((v) => String(Math.floor(v)).padStart(2, '0'))
    .join(':');
}
function draw(dt) {
  if (phase === 'party') partyFrame(dt);
  else if (phase === 'run') {
    const who = captions(t, audio.durations);
    room.move(t, atmosphere, who, grek.root.position);
    evac.scatter(t, who);
    grek.flee(t);
    room.lamps[2].position.set(-3.6, 2.71, player.z + 1.9);
    room.lamps[5].position.set(3.6, 2.71, player.z + 1.9);
    for (const l of [room.lamps[2], room.lamps[5]]) {
      l.color.setHex(0xffb760);
      l.intensity = 8;
    }
    walk(dt);
    guide(dt);
  }
  if (phase === 'office') {
    const result = night.advance(dt);
    night.render(dt, camera, lens);
    if (result === 'lost') scare(night.state.intruder);
    if (result === 'won') beginEnding();
  }
  if (phase === 'ending') {
    renderer.render(epilogue.draw(t, camera, shot), camera);
    if (t >= endingLength) stop(true);
    return;
  }
  if (phase === 'scare') {
    scareTime += dt;
    night.scare(loss, clamp(scareTime, 0, 1), camera, lens, dt);
    if (scareTime >= 1.11) stop(true);
  }
  renderer.render(scene, camera);
}
function frame(now) {
  requestAnimationFrame(frame);
  if (!['start', 'play'].includes(mode) || document.hidden) return;
  const raw = Math.max(0, (now - previous) / 1000),
    dt = Math.min(0.069, raw);
  previous = now;
  if (mode === 'play') {
    const last = t;
    t = Math.max(0, audio.now());
    if (t >= filmAt && last < filmAt) release();
    if (phase === 'party' && t >= escapeAt) escape();
    atmosphere = t;
  } else atmosphere += dt;
  frames++;
  elapsed += raw;
  if (elapsed > 2.4) {
    if (frames / elapsed < 31 && scale > 0.72) {
      scale = Math.max(0.72, scale * 0.82);
      resize();
    }
    frames = elapsed = 0;
  }
  draw(dt);
}
async function init() {
  await Promise.all([
    document.fonts.load('24px Russo', 'Сотка 100'),
    document.fonts.load('16px Bit', 'Грек'),
    audio.ready,
  ]);
  room = celebration(scene);
  grek = guestOfHonor(scene);
  evac = evacuation(scene, room, grek);
  night = watch(scene, room, grek, fxSound, () => mode === 'play' && phase === 'office');
  reset();
  draw(0);
  startScreen(() => play(0));
  previous = performance.now();
  requestAnimationFrame(frame);
  if (location.hash === '#qa') {
    window.qa = {
      seek(offset) {
        chapter(offset);
      },
      ending: beginEnding,
      endingStill(time) {
        if (phase !== 'ending') beginEnding();
        if (mode !== 'still') audio.clear();
        $('#menu').hidden = true;
        body.dataset.mode = mode = 'play';
        t = time;
        renderer.render(epilogue.draw(time, camera, shot), camera);
        mode = 'still';
      },
      still(time, dt = 0.016, viewYaw) {
        // Frame-by-frame capture doesn't create or cancel any future audio events.
        if (phase !== 'party') returnToParty();
        if (t > smash && time < t) evac.reset();
        if (time === 0) reset();
        if (mode !== 'still') audio.clear();
        $('#menu').hidden = true;
        body.dataset.mode = mode = 'play';
        t = atmosphere = time;
        if (Number.isFinite(viewYaw)) yaw = viewYaw;
        draw(dt);
        mode = 'still';
      },
      forward(seconds, render = true) {
        if (phase !== 'office' || mode !== 'play') return;
        for (let i = 0; i < seconds * 30 && !night.state.result; i++)
          night.advance(Math.min(1 / 30, seconds - i / 30));
        if (night.state.result || render) draw(0);
      },
      state: () => ({
        phase,
        pursuit,
        evacuated: evac.escaped,
        night: night.state,
        pan: night.angle,
        view: camera.position.toArray(),
        t,
        mode,
        position: player.toArray(),
        yaw,
        guests: room.cast.length,
        featured: room.cast.filter((g) => !g.root.name.startsWith('Гость')).map((g) => g.root.name),
        nektar: room.server.root.position.toArray(),
        hostVisible: room.server.root.visible,
        phone: room.phone.visible && room.server.root.visible,
        hasCake: room.cake.root.visible,
        speaking: $('#talk').hidden ? '' : $('#talk strong').textContent,
        voiceLengths: audio.durations.slice(),
        voices: audio.durations.length,
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        cake: room.cake.root.position.toArray(),
        grek: grek.root.visible,
        clown: grek.root.position.toArray(),
        hammer: grek.malletHead.toArray(),
        tip: grek.contactPoint.toArray(),
        tiers: Number(room.cake.lower.visible) + Number(room.cake.top.visible),
        birds: grek.flock
          .filter((b) => b.root.visible && b.root.position.y > 1.7)
          .map((b) => b.root.position.toArray()),
        cues: { finale, hit, smash, escapeAt, endAt },
        scale,
        ending: phase === 'ending' && {
          length: endingLength,
          speech: epilogue.lengths,
          shooter: epilogue.cast.girl.root.name,
          partner: epilogue.cast.cat.root.name,
          girl: epilogue.cast.girl.root.position.toArray(),
          birds: epilogue.cast.doves.flock
            .filter((b) => b.root.visible)
            .map((b) => b.root.position.toArray()),
          gun: epilogue.cast.gun.g.visible,
          ghost: epilogue.cast.target.spirit.visible,
          tilt: epilogue.cast.target.hanger.rotation.z,
          bats: epilogue.cast.bats
            .filter((b) => b.g.visible)
            .map((b) => b.tip.getWorldPosition(V()).toArray()),
        },
      }),
    };
  }
}
init().catch((error) => {
  $('#error').textContent = 'Не удалось загрузить сцену. ' + error.message;
  $('#error').hidden = false;
  console.error(error);
});
