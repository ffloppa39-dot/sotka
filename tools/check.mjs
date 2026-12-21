import { chromium } from 'playwright-core';
import { strict as assert } from 'node:assert';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const lines = JSON.parse(readFileSync('src/lines.json', 'utf8'));

const app = pathToFileURL(resolve('index.html')).href + '#qa';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
  args: ['--enable-unsafe-swiftshader'],
});
const errors = [];
async function load(width, height, mobile = false, setup) {
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile });
  if (setup) await p.addInitScript(setup);
  p.on('pageerror', (err) => errors.push(String(err)));
  p.on('request', (req) => {
    if (req.url().startsWith('http')) errors.push('unexpected network request');
  });
  await p.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    window.musicStarts = [];
    AudioBufferSourceNode.prototype.start = function (when, offset, ...args) {
      if (this.buffer.duration > 10) musicStarts.push({ duration: this.buffer.duration, when, offset });
      return start.call(this, when, offset, ...args);
    };
  });
  await p.addInitScript(() => {
    const create = AudioContext.prototype.createDynamicsCompressor;
    AudioContext.prototype.createDynamicsCompressor = function (...args) {
      const compressor = create.apply(this, args);
      window.audioMeter = this.createAnalyser();
      audioMeter.fftSize = 1024;
      compressor.connect(audioMeter);
      return compressor;
    };
  });
  await p.goto(app);
  await p.waitForFunction(
    () => window.qa || !document.querySelector('#error').hidden,
    {},
    { timeout: 30000 },
  );
  assert(await p.locator('#error').isHidden(), await p.locator('#error').textContent());
  const initial = await p.evaluate(() => qa.state());
  assert.equal(initial.guests, 17);
  assert.equal(initial.voices, 17);
  assert.deepEqual([...new Set(lines.map((l) => l[1]))], ['Нектар', 'Ты', 'Все', 'Грек']);
  assert(lines[0][2].includes('сто дней переписки'));
  assert(lines[8][2].includes('огонёк'));
  for (const [i, length] of initial.voiceLengths.entries()) {
    assert(
      length > 0 && lines[i][0] + length + 0.18 < (lines[i + 1]?.[0] ?? initial.cues.endAt),
      'Timing of voice ' + i,
    );
  }
  assert.deepEqual(initial.featured, ['Солистка', 'Сова', 'Кот', 'Санта', 'Куртка']);
  console.log(
    width,
    height,
    await p.evaluate(() => {
      const gl = document.querySelector('canvas').getContext('webgl2');
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'WebGL';
    }),
  );
  return p;
}
const state = (p) => p.evaluate(() => qa.state());
async function sceneMenu(page, paused) {
  const labels = ['Начало', 'Вход Грека', 'Офис', 'Конец'];
  if (paused) labels.unshift('ПРОДОЛЖИТЬ');
  const buttons = page.locator('#menu button:visible');
  assert.deepEqual(await buttons.allTextContents(), labels);
  const { width, height } = page.viewportSize();
  for (const button of await buttons.all()) {
    const rect = await button.boundingBox();
    assert(rect.x >= 0 && rect.y >= 0 && rect.x + rect.width <= width && rect.y + rect.height <= height);
  }
}
async function title(p, canStart = false) {
  const { mode, t } = await state(p);
  assert.equal(mode, 'start');
  assert.equal(t, 0);
  assert.equal(await p.evaluate(() => musicStarts.length), 0);
  assert.equal(await p.locator('#start').isVisible(), canStart);
  assert.equal(await p.locator('#start').isEnabled(), canStart);
}
async function seek(p, t) {
  await p.evaluate((t) => qa.seek(t), t);
  await p.waitForFunction((t) => qa.state().t > t, t);
}
async function dialogue(p) {
  await p.waitForSelector('#talk:visible');
  const r = await p.locator('#talk').boundingBox();
  const { width, height } = p.viewportSize();
  assert(r.x >= 0 && r.x + r.width <= width && r.y > 0 && r.y + r.height < height);
}
async function live(p) {
  await p.evaluate(() => {
    window.samples = {
      frames: 0,
      finale: 0,
      musicFrames: 0,
      topics: new Set(),
      audio: new Set(),
      peaks: new Float32Array(1024),
    };
    function tick() {
      const s = window.samples;
      if (document.body.dataset.mode === 'end') return;
      const talk = document.querySelector('#talk');
      if (!talk.hidden) s.topics.add(talk.querySelector('p').textContent);
      s.frames++;
      audioMeter.getFloatTimeDomainData(s.peaks);
      const { t, cues } = qa.state();
      if (t > cues.finale + 0.08 && t < cues.endAt - 1.2) {
        s.finale++;
        if (s.peaks.some((n) => Math.abs(n) > 0.01)) s.musicFrames++;
      }
      if (!talk.hidden && s.peaks.some((n) => n > 0.022)) s.audio.add(talk.querySelector('p').textContent);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
  await p.waitForFunction(() => qa.state().mode === 'end', null, { timeout: 110000 });
  const summary = await p.evaluate(() => ({
    frames: samples.frames,
    captions: samples.topics.size,
    audio: samples.audio.size,
    musicFrames: samples.musicFrames,
    finale: samples.finale,
    scale: qa.state().scale,
    t: qa.state().t,
  }));
  console.log('full run', summary);
  assert.equal(summary.captions, 17);
  assert.equal(summary.audio, 17);
  assert(summary.finale > 0 && summary.musicFrames > 0.91 * summary.finale);
}
async function defend(page) {
  const defended = await page.evaluate(() => {
    let total = 0;
    for (let n = 0; n < 350; n++) {
      const s = qa.state().night;
      if (s.result) break;
      for (const i of [0, 1]) {
        const a = s.actors.find((b) => b.path[b.index] === 10 + i);
        const wing = a && [1, 2].includes(a.id);
        for (const [wanted, actual, kind] of [
          [!!a && !wing, s.doors[i], '.door'],
          [!!wing, s.lights[i], '.light'],
        ]) {
          if (wanted !== actual) {
            document.querySelectorAll('#panels ' + kind)[i].click();
            if (wanted) total++;
          }
        }
      }
      qa.forward(0.76, false);
    }
    return total;
  });
  assert(defended > 12);
  const victory = await state(page);
  assert.equal(victory.night.result, 'won');
  assert.equal(victory.phase, 'ending');
  assert.equal(victory.mode, 'play');
  for (const id of ['run', 'menu', 'stick', 'record', 'officeHud', 'shock'])
    assert(await page.locator('#' + id).isHidden(), id);
  assert(await page.locator('#daybreak').isVisible());
  console.log('defences, 06:00 and automatic ending OK', defended);
  return victory;
}
const endingStill = (page, at) =>
  page.evaluate((t) => {
    qa.endingStill(t);
    return qa.state();
  }, at);
async function finishEnding(page, energy) {
  await page.evaluate(() => qa.ending(qa.state().ending.length - 0.55));
  await page.waitForSelector('[data-mode=end] #menu.dawn:visible');
  await sceneMenu(page, false);
  assert(await page.locator('#talk').isHidden());
  if (energy === undefined) {
    assert.equal((await state(page)).night, null);
    assert.equal(await page.textContent('#menu h2'), 'КОНЕЦ');
    assert(!(await page.textContent('#outcome')).includes('%'));
    return;
  }
  assert.equal(await page.textContent('#menu h2'), '06:00 · СМЕНА СДАНА');
  assert((await page.textContent('#outcome')).includes(Math.ceil(energy) + '%'));
  assert.equal((await state(page)).night.energy, energy);
}
try {
  const page = await load(1152, 648);
  await title(page);
  assert(await page.locator('#fullscreen').isVisible());
  assert(await page.locator('#rotate').isHidden());
  await page.keyboard.press('Enter');
  await page.waitForSelector('#start:visible');
  assert(await page.evaluate(() => document.fullscreenElement === document.documentElement));
  await title(page, true);
  await page.evaluate(() => document.exitFullscreen());
  await page.waitForSelector('#fullscreen:visible');
  await title(page);
  await page.click('#fullscreen');
  await page.waitForSelector('#start:visible');
  await title(page, true);
  console.log('desktop fullscreen, keyboard, exit and re-entry before start OK');
  await page.click('#start');
  const { finale, hit, smash, escapeAt, endAt } = (await state(page)).cues;
  const tracks = await page.evaluate(() => musicStarts.slice(-3));
  assert.equal(tracks.length, 3);
  assert(Math.abs(tracks[1].when - tracks[0].when - 46.57) < 0.001);
  assert(Math.abs(tracks[2].when - tracks[0].when - finale) < 0.001);
  assert(tracks[1].duration > finale - 46.57 && tracks[2].duration > endAt - finale);
  await page.keyboard.down('KeyW');
  await page.waitForFunction(() => qa.state().position[2] < 3.5);
  await page.keyboard.up('KeyW');
  await page.mouse.move(481, 267);
  await page.mouse.down();
  await page.mouse.move(341, 253, { steps: 4 });
  await page.mouse.up();
  assert((await state(page)).yaw > 0.3);
  await dialogue(page);
  await page.keyboard.press('Escape');
  const paused = await state(page);
  assert.equal(paused.mode, 'pause');
  await sceneMenu(page, true);
  await page.setViewportSize({ width: 928, height: 525 });
  await page.waitForTimeout(250);
  const pausedFrame = await page.locator('#stage').screenshot({ type: 'jpeg', quality: 80 });
  assert(pausedFrame.length > 12500, 'Empty canvas after resize');
  await page.setViewportSize({ width: 1152, height: 648 });
  assert.equal((await state(page)).t, paused.t);
  await page.click('#sound');
  assert(await page.locator('#sound').evaluate((n) => n.classList.contains('muted')));
  await page.click('#sound');
  await page.click('#resume');
  await page.waitForFunction((t) => qa.state().t > t + 0.18, paused.t);
  await page.click('#pause');
  await page.click('#ending');
  await page.waitForSelector('#daybreak:visible');
  assert((await state(page)).t < 1.75);
  await page.click('#pause');
  await sceneMenu(page, true);
  await page.click('#repeat');
  await page.waitForFunction(() => qa.state().phase === 'party' && qa.state().t > 0);
  assert((await state(page)).t < 1.75);
  await seek(page, 31.25);
  await seek(page, 34.2);
  assert.equal(await page.textContent('#talk strong'), 'Нектар');
  await seek(page, 42.9);
  await dialogue(page);
  const placed = await state(page);
  assert(Math.hypot(placed.cake[0], placed.cake[2]) < 0.005 && !placed.grek);
  await page.click('#pause');
  await page.click('#grek');
  await page.waitForFunction(() => qa.state().grek);
  assert((await state(page)).t < 47.5);
  await seek(page, 49);
  await dialogue(page);
  assert((await state(page)).grek);
  assert.equal(await page.textContent('#talk p'), 'Эта вечеринка — отстой.');
  await seek(page, 52);
  await dialogue(page);
  assert.equal(await page.textContent('#talk strong'), 'Грек');
  assert.equal(await page.textContent('#talk p'), 'Я вам тоже сотку кинул. Мне просто «спасибо» написали.');
  await seek(page, 70.31);
  await dialogue(page);
  assert((await page.textContent('#talk p')).includes('органика'));
  await seek(page, finale + 2.48);
  assert(await page.locator('#talk').isHidden());
  await page.click('#pause');
  const hold = await state(page);
  await page.click('#resume');
  const resumed = await page.evaluate(() => musicStarts.at(-1));
  assert(Math.abs(resumed.offset - (hold.t - finale)) < 0.001);
  const still = async (at) =>
    page.evaluate((t) => {
      qa.still(t);
      return qa.state();
    }, at);
  const first = await still(3.1);
  assert(first.hostVisible && first.phone && !first.hasCake && first.nektar[2] < 3);
  assert(!(await still(12)).phone);
  const kitchen = await still(30.8);
  assert(kitchen.nektar[2] > 5 && !kitchen.hasCake);
  const hostLines = lines.filter((l) => l[1] === 'Нектар');
  assert.equal(hostLines.length, 8);
  for (const [time, speaker, words] of hostLines) {
    const actor = await still(time + 0.33);
    assert.equal(actor.speaking, speaker);
    assert.equal(await page.textContent('#talk p'), words);
    assert(actor.hostVisible);
    assert.equal(actor.hasCake, time >= 31.25);
  }
  const seat = await still(24.45);
  assert.equal(seat.speaking, 'Ты');
  assert((await page.textContent('#talk p')).includes('место почему пустое'));
  assert(seat.view[0] < -3 && seat.view[2] < -1);
  assert.equal((await still(28.1)).speaking, 'Нектар');
  assert((await page.textContent('#talk p')).includes('стул на кухню'));
  const afterSeat = await still(29);
  assert.deepEqual(afterSeat.position, seat.position);
  assert.equal(afterSeat.view[2], seat.position[2]);
  await seek(page, 25);
  await page.keyboard.down('w');
  await page.waitForFunction(() => qa.state().position[2] < 3.6);
  await page.keyboard.up('w');
  const free = await state(page);
  assert.equal(free.view[2], free.position[2]);
  assert(free.t < 28.88);
  console.log('single host, phone, kitchen, streak, chair dialogue and movement override OK');
  const start = await still(hit - 0.02);
  assert.equal(start.tiers, 2);
  const one = await still(hit);
  assert.equal(one.tiers, 1);
  const two = await still(smash);
  assert.equal(two.tiers, 0);
  for (const s of [one, two]) assert(Math.hypot(s.tip[0], s.tip[2]) < 0.065);
  assert(Math.abs(one.tip[1] - 1.26) < 0.04 && Math.abs(two.tip[1] - 1.05) < 0.04);
  for (const at of [hit, smash]) {
    const pre = await still(at - 0.088),
      wind = await still(at - 0.24);
    assert(pre.tip[1] > (at === hit ? 1.32 : 1.145) && wind.tip[1] > pre.tip[1] + 0.35);
  }
  const swarm = await still(smash + 1.7);
  assert.equal(swarm.birds.length, 15);
  for (const axis of [0, 2]) {
    const coords = swarm.birds.map((b) => b[axis]);
    assert(Math.max(...coords) - Math.min(...coords) > (axis ? 4 : 9));
  }
  const back = await still(33);
  assert(back.tiers === 2 && back.birds.length === 0);
  await seek(page, escapeAt + 0.03);
  await dialogue(page);
  assert((await page.textContent('#talk p')).includes('стоимость аренды'));
  assert.equal((await state(page)).speaking, 'Нектар');
  await page.waitForFunction(() => qa.state().pursuit);
  await page.waitForSelector('[data-mode=end] #menu:visible');
  assert((await page.textContent('#outcome')).includes('догнал'));
  assert.equal((await state(page)).evacuated, 19);
  await sceneMenu(page, false);
  await seek(page, escapeAt);
  await page.waitForFunction(() => qa.state().phase === 'run');
  await page.keyboard.down('s');
  await page.waitForFunction(() => qa.state().pursuit, null, { timeout: 1900 });
  await page.keyboard.up('s');
  const chase = await state(page);
  assert(chase.t - escapeAt < 2);
  await page.waitForFunction(
    ([x, , z]) => {
      const pos = qa.state().clown;
      return Math.hypot(pos[0] - x, pos[2] - z) > 0.25;
    },
    chase.clown,
    { timeout: 1100 },
  );
  console.log('evacuation, idle catch and pursuit after a wrong turn OK');
  const forward = (seconds) => page.evaluate((x) => qa.forward(x), seconds);
  const move = async (code, fn) => {
    await page.keyboard.down(code);
    await page.waitForFunction(fn, null, { timeout: 4500 });
    await page.keyboard.up(code);
  };
  for (const left of [false, true]) {
    await seek(page, escapeAt);
    await move('w', () => qa.state().position[2] >= 3.5);
    await move(left ? 'd' : 'a', () => Math.abs(qa.state().position[0]) >= 3.42);
    await page.keyboard.down('Shift');
    await move('w', () => qa.state().position[2] > 13.135);
    await page.keyboard.up('Shift');
    await move(left ? 'a' : 'd', () => qa.state().phase === 'office');
    const desk = await state(page);
    assert.deepEqual(desk.view, [0, 1.51, 13.87]);
    console.log('reached office', left ? 'west' : 'east', desk.evacuated);
  }
  await page.keyboard.down('w');
  await page.mouse.move(920, 350);
  await page.waitForFunction(() => qa.state().pan < -0.6);
  await page.keyboard.up('w');
  assert.deepEqual((await state(page)).view, [0, 1.51, 13.87]);
  await page.keyboard.press('q');
  await page.keyboard.press('a');
  assert((await state(page)).night.lights[0] && (await state(page)).night.doors[0]);
  await page.keyboard.press('q');
  await page.keyboard.press('a');
  await page.keyboard.press('Space');
  const feeds = new Set();
  for (let i = 1; i <= 11; i++) {
    await page
      .locator('#channels button')
      .nth(i - 1)
      .click();
    await page.waitForFunction((n) => qa.state().night.cam === n, i);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    if (i === 6) assert.equal(await page.textContent('#subject'), '100р');
    feeds.add((await state(page)).view.join(','));
  }
  assert.equal(feeds.size, 11);
  await page.click('#pulse');
  assert((await state(page)).night.recharge > 0);
  await page.click('#pad');
  await page.keyboard.press('Escape');
  const held = (await state(page)).night.elapsed;
  await page.waitForTimeout(150);
  assert.equal(held, (await state(page)).night.elapsed);
  await page.click('#resume');
  await forward(32);
  await page.waitForSelector('[data-mode=end] #menu:visible');
  assert.equal((await state(page)).night.result, 'lost');
  await sceneMenu(page, false);
  await page.click('#ending');
  await page.waitForSelector('#daybreak:visible');
  assert.equal((await state(page)).night, null);
  await finishEnding(page);
  await page.click('#shift');
  await page.waitForFunction(() => qa.state().phase === 'office');
  for (const key of ['q', 'a', 'e', 'd', 'Space']) await page.keyboard.press(key);
  await forward(59.5);
  await page.waitForSelector('#blackout:visible');
  const dark = (await state(page)).night;
  assert.equal(dark.energy, 0);
  assert(!dark.tablet && !dark.doors.some(Boolean) && !dark.lights.some(Boolean));
  await forward(6);
  await page.waitForSelector('[data-mode=end] #menu:visible');
  assert((await page.textContent('#outcome')).includes('Заряд'));
  await page.click('#shift');
  await page.waitForFunction(() => qa.state().phase === 'office');
  const victory = await defend(page);
  const energy = victory.night.energy;
  // Pause between attacks of the dawn melody, while the last chord is still ringing.
  await page.waitForFunction(() => qa.state().t > 2.65);
  await page.click('#pause');
  await page.waitForFunction(() => audioMeter.context.state === 'suspended');
  const sunrise = await state(page);
  assert.equal(sunrise.mode, 'pause');
  await sceneMenu(page, true);
  await page.setViewportSize({ width: 960, height: 540 });
  await page.waitForTimeout(160);
  assert.equal((await state(page)).t, sunrise.t);
  assert(await page.locator('#daybreak').isHidden());
  await page.setViewportSize({ width: 1152, height: 648 });
  await page.click('#resume');
  await page.waitForFunction((at) => qa.state().t > at + 0.15, sunrise.t);
  const dawnPeak = await page.evaluate(() => {
    const wave = new Float32Array(audioMeter.fftSize);
    audioMeter.getFloatTimeDomainData(wave);
    return Math.max(...wave.map(Math.abs));
  });
  assert(dawnPeak > 0.001, 'Silent dawn after resume');
  assert(await page.locator('#daybreak').isVisible());
  const entered = await endingStill(page, 7.7);
  assert.equal(entered.ending.shooter, 'Куртка');
  assert(entered.ending.gun && entered.ending.girl[0] > 7);
  const aim = await endingStill(page, 12.4);
  assert(aim.ending.girl[0] < 2.6 && aim.ending.girl[1] > 0.45 && !aim.ending.birds.length);
  const salvo = await endingStill(page, 13.91);
  assert.equal(salvo.ending.birds.length, 8);
  assert(!salvo.ending.ghost);
  assert((await endingStill(page, 16.7)).ending.ghost);
  await endingStill(page, 18.6);
  assert(await page.locator('#happy').isVisible());
  const party = await endingStill(page, 20.2);
  assert(await page.locator('#happy').isHidden());
  assert(party.hostVisible && party.hasCake && party.tiers === 2 && !party.phone);
  assert(!party.ending.gun && !party.ending.ghost);
  assert.equal(party.ending.partner, 'Кот');
  assert.equal(party.ending.bats.length, 2);
  for (const [i, at] of [30.5, 32].entries()) {
    const [x, y, z] = (await endingStill(page, at)).ending.bats[i];
    assert(Math.abs(x) < 0.15 && Math.abs(y - 1.59) < 0.08 && Math.abs(z + 3.97) < 0.18);
    const { tilt } = (await endingStill(page, at + 0.23)).ending;
    assert(i === 0 ? tilt > 0.08 : tilt < -0.08);
  }
  const toast = [...JSON.parse(readFileSync('src/toast.json', 'utf8')), [41.6, ...lines[9].slice(1)]];
  const { speech, length } = party.ending;
  assert.equal(speech.length, toast.length);
  for (const [i, [time, who, text]] of toast.entries()) {
    const next = toast[i + 1]?.[0] ?? length;
    assert(speech[i] > 0 && time + speech[i] + 0.18 < next);
    assert.equal((await endingStill(page, time + 0.3)).speaking, who);
    assert.equal(await page.textContent('#talk p'), text);
    await dialogue(page);
  }
  await finishEnding(page, energy);
  await page.click('#ending');
  await page.waitForSelector('#daybreak:visible');
  assert((await state(page)).t < 1.75);
  await page.click('#pause');
  console.log('sunrise, jacket guest, doves, fall, happy end, two swings, toast, crowd and replay OK');
  await page.click('#repeat');
  assert((await state(page)).t < 1.6);
  assert.equal((await state(page)).phase, 'party');
  assert.equal((await state(page)).night, null);
  assert(await page.locator('#daybreak').isHidden());
  assert.deepEqual((await state(page)).position, [0.05, 1.61, 3.76]);
  console.log(
    'walk, look, pause, mute, chapters, voices, two music cues + resume, mallet/tier hits, birds, reset, replay OK',
  );
  if (process.env.LIVE === '1') await live(page);
  await page.close();
  const portrait = { width: 390, height: 844 };
  const landscape = { width: 844, height: 390 };
  const mobile = await load(390, 844, true, () => {
    // Deny the first request, then use real Chromium fullscreen with manual rotation.
    const enter = Element.prototype.requestFullscreen;
    Element.prototype.requestFullscreen = function (...args) {
      Element.prototype.requestFullscreen = enter;
      return Promise.reject(new DOMException('Denied', 'NotAllowedError'));
    };
    screen.orientation.lock = async (type) => {
      window.requestedOrientation = type;
      throw new DOMException('Manual rotation', 'NotSupportedError');
    };
  });
  await title(mobile);
  assert(await mobile.locator('#rotate').isVisible());
  await mobile.setViewportSize(landscape);
  await mobile.waitForSelector('#rotate', { state: 'hidden' });
  await title(mobile);
  await mobile.setViewportSize(portrait);
  await mobile.waitForSelector('#rotate:visible');
  await mobile.tap('#fullscreen');
  await mobile.waitForSelector('#screenHelp:visible');
  assert(await mobile.locator('#fullscreen').isEnabled());
  await title(mobile);
  await mobile.tap('#fullscreen');
  await mobile.waitForFunction(
    () =>
      document.fullscreenElement === document.documentElement && window.requestedOrientation === 'landscape',
  );
  await mobile.waitForSelector('#rotate:visible');
  await mobile.keyboard.press('Space');
  await mobile.keyboard.press('Enter');
  await title(mobile);
  await mobile.setViewportSize(landscape);
  await mobile.waitForSelector('#start:visible');
  await title(mobile, true);
  await mobile.setViewportSize(portrait);
  await mobile.waitForSelector('#rotate:visible');
  await title(mobile);
  await mobile.setViewportSize(landscape);
  await mobile.tap('#start');
  await mobile.waitForSelector('#stick:visible');
  console.log('mobile fullscreen refusal, retry, portrait guard, rotation and landscape start OK');
  const touch = await mobile.context().newCDPSession(mobile);
  const send = (type, points) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  const joystick = async (x, y, goal) => {
    const r = await mobile.locator('#stick').boundingBox();
    await send('touchStart', [{ x: r.x + r.width / 2 + x, y: r.y + r.height / 2 + y, id: 3 }]);
    await mobile.waitForFunction(goal, null, { timeout: 4000 });
    await send('touchEnd', []);
  };
  await joystick(0, -33, () => qa.state().position[2] < 3.62);
  await send('touchStart', [{ x: 664, y: 172, id: 2 }]);
  await send('touchMove', [{ x: 584, y: 181, id: 2 }]);
  await send('touchEnd', []);
  assert((await state(mobile)).yaw > 0.25);
  await dialogue(mobile);
  await seek(mobile, 25);
  await dialogue(mobile);
  assert((await state(mobile)).view[0] < -3);
  await send('touchStart', [{ x: 654, y: 172, id: 4 }]);
  await send('touchMove', [{ x: 594, y: 168, id: 4 }]);
  await mobile.waitForFunction(() => qa.state().view[2] === qa.state().position[2]);
  await send('touchEnd', []);
  await seek(mobile, 52.5);
  await dialogue(mobile);
  assert.equal(await mobile.locator('#stick').isVisible(), false);
  await mobile.setViewportSize(portrait);
  await dialogue(mobile);
  await mobile.tap('#pause');
  await sceneMenu(mobile, true);
  await mobile.tap('#grek');
  await mobile.waitForFunction(() => qa.state().grek && qa.state().t >= 45.81 && qa.state().t < 47.5);
  await seek(mobile, 70.31);
  await dialogue(mobile);
  await seek(mobile, smash + 0.22);
  assert.equal((await state(mobile)).tiers, 0);
  await mobile.setViewportSize(landscape);
  await mobile.tap('#pause');
  await mobile.tap('#resume');
  assert.equal((await state(mobile)).mode, 'play');
  await seek(mobile, escapeAt + 0.01);
  await mobile.waitForSelector('#run:visible');
  await mobile.tap('#pause');
  assert(await mobile.locator('#run').isHidden());
  await sceneMenu(mobile, true);
  await mobile.tap('#resume');
  await joystick(0, -38, () => qa.state().position[2] > 3.45);
  await joystick(38, 0, () => qa.state().position[0] < -3.32);
  await joystick(0, -38, () => qa.state().position[2] > 13.12);
  await joystick(-38, 0, () => qa.state().phase === 'office');
  await mobile.waitForSelector('#pad:visible');
  await mobile.tap('#panels .door');
  assert((await state(mobile)).night.doors[0]);
  await mobile.tap('#panels .door');
  await mobile.tap('#pad');
  for (const n of [1, 3, 6, 11]) {
    await mobile
      .locator('#channels button')
      .nth(n - 1)
      .tap();
    assert.equal((await state(mobile)).night.cam, n);
  }
  await mobile.setViewportSize(portrait);
  await mobile.locator('#channels button').nth(1).tap();
  await mobile.tap('#pulse');
  assert((await state(mobile)).night.recharge > 0);
  await mobile.tap('#pad');
  await mobile.locator('#panels .light').last().tap();
  assert((await state(mobile)).night.lights[1]);
  console.log('touch walk, look, chapter, chase, desk, tablet, portrait and landscape OK');
  await mobile.setViewportSize(landscape);
  await mobile.tap('#pad');
  await mobile.tap('#pause');
  await sceneMenu(mobile, true);
  await mobile.tap('#ending');
  await mobile.waitForSelector('#daybreak:visible');
  assert.equal((await state(mobile)).night, null);
  assert(await mobile.locator('#officeHud').isHidden());
  await mobile.tap('#pause');
  await mobile.tap('#shift');
  await mobile.waitForSelector('#pad:visible');
  assert.equal(await mobile.textContent('#power b'), '100%');
  assert(!(await state(mobile)).night.tablet);
  const touchVictory = await defend(mobile);
  await mobile.evaluate(() => qa.ending(36.89));
  await dialogue(mobile);
  assert((await mobile.textContent('#talk p')).includes('За нас!'));
  await mobile.tap('#pause');
  const duringToast = await state(mobile);
  await mobile.waitForFunction(() => audioMeter.context.state === 'suspended');
  const starts = await mobile.evaluate(() => musicStarts.length);
  await mobile.waitForTimeout(180);
  await mobile.tap('#resume');
  await mobile.waitForFunction((t) => qa.state().t > t, duringToast.t);
  assert.equal(await mobile.evaluate(() => musicStarts.length), starts);
  const drift = await mobile.evaluate(() => {
    const { offset, when } = musicStarts.at(-1);
    return audioMeter.context.currentTime - when + offset - (qa.state().t - 20);
  });
  assert(Math.abs(drift) < 0.1, 'Toast audio out of sync');
  await finishEnding(mobile, touchVictory.night.energy);
  await mobile.tap('#ending');
  await mobile.waitForSelector('#daybreak:visible');
  await mobile.tap('#pause');
  await mobile.tap('#repeat');
  await mobile.waitForSelector('#stick:visible');
  console.log('landscape toast, audio resume, touch replay and reset OK');
  await mobile.close();
  const unsupported = await load(844, 390, true, () => {
    Object.defineProperty(document, 'fullscreenEnabled', { value: false });
    Object.defineProperty(document, 'webkitFullscreenEnabled', { value: false });
    Object.defineProperty(navigator, 'userAgent', { value: 'iPhone' });
  });
  await unsupported.keyboard.press('Space');
  await title(unsupported);
  assert(await unsupported.locator('#fullscreen').isHidden());
  assert((await unsupported.innerText('#screenHelp')).includes('Домой'));
  await unsupported.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  await unsupported.setViewportSize(portrait);
  await unsupported.reload();
  await unsupported.waitForSelector('#rotate:visible');
  await title(unsupported);
  await unsupported.setViewportSize(landscape);
  await unsupported.waitForSelector('#start:visible');
  await title(unsupported, true);
  console.log('simulated missing fullscreen API and home screen launch OK');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
