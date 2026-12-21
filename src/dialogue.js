import { finale, down, hit, smash, endAt } from './cues.js';
import lines from './lines.json';
import { closingScore, voices } from './endingCues.js';
import { sin } from './props.js';

const accents = { Ты: '#ffd947', Нектар: '#ff9b51', Все: '#f9cbff', Грек: '#ff356e' };
const ink = '#160c26',
  bright = '#ffefd0',
  hot = '#ff3159',
  mint = '#28e5c8';
function portrait(g, who, say) {
  g.clearRect(0, 0, 48, 48);
  function rect(c, x, y, w, h) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function block(c, x, y, w, h) {
    rect(ink, x - 1, y - 1, w + 2, h + 2);
    rect(c, x, y, w, h);
  }
  if (who === 'Нектар') {
    const skin = '#a96040',
      shadow = '#683334',
      light = '#d88a5a';
    block(ink, 3, 40, 42, 12);
    block(shadow, 2, 41, 10, 8);
    block(shadow, 36, 41, 10, 8);
    block(shadow, 14, 30, 20, 12);
    block(shadow, 7, 19, 34, 9);
    block(shadow, 10, 10, 28, 21);
    block(shadow, 13, 6, 22, 29);
    block(shadow, 17, 4, 14, 34);
    rect(skin, 11, 11, 24, 18);
    rect(skin, 14, 7, 19, 24);
    rect(skin, 17, 5, 14, 30);
    rect(light, 16, 8, 8, 2);
    rect(light, 13, 11, 4, 2);
    rect(shadow, 17, 14, 15, 1);
    for (const x of [14, 27]) {
      rect(ink, x, x === 14 ? 18 : 16, 8, 2);
      rect(bright, x, 21, 6, 3);
      rect(ink, x + 2, 21, 3, 3);
      rect(ink, x - 1, 31, 3, 4);
    }
    rect(shadow, 21, 25, 7, 2);
    rect(light, 22, 23, 4, 3);
    rect(ink, 17, 30, 14, 2 + say);
    rect(ink, 30, 29, 3, 2);
    rect(bright, 18, 30, 11, 1);
    rect(ink, 15, 35, 18, 3);
    rect(ink, 18, 38, 12, 2);
    for (let x = 0; x < 5; x++) {
      rect('#ffd840', 13 + x * 2, 40 + x, 3, 2);
      rect('#ffd840', 32 - x * 2, 40 + x, 3, 2);
    }
    rect('#ffd840', 22, 44, 5, 4);
    return;
  }
  const grek = who === 'Грек',
    you = who === 'Ты',
    cat = who === 'Все';
  const skin = grek ? bright : cat ? ink : '#ffb686';
  const coat = you ? '#8656e7' : hot;
  const shadow = grek ? '#dba2a0' : cat ? '#372447' : '#ce725b';
  if (grek) {
    for (const s of [0, 1]) {
      const c = s ? mint : hot,
        x = s ? 31 : 2;
      block(c, x + 2, 12, 10, 19);
      block(c, x - 1, 18, 16, 8);
      rect(c, x + 4, 14, 6, 15);
      rect(s ? '#088d98' : '#b61354', x, 25, 13, 6);
    }
  }
  block(coat, 7, 40, 34, 11);
  block(ink, 17, 35, 14, 8);
  block(shadow, 9, 23, 30, 7);
  block(shadow, 12, 11, 24, 23);
  block(shadow, 15, 31, 18, 7);
  rect(skin, 13, 12, 21, 19);
  rect(skin, 16, 27, 15, 9);
  if (grek) {
    block(ink, 13, 9, 23, 3);
    block(ink, 18, 1, 14, 9);
    rect(mint, 18, 6, 14, 3);
    rect('#fff332', 23, 6, 4, 4);
    for (const x of [15, 26]) {
      rect('#3d83a5', x + 2, 14, 3, 13);
      block(ink, x, 18, 7, 5);
      rect('#ffefcf', x, 18, 6, 4);
      rect(x === 15 ? mint : hot, x + 2, 18, 2, 4);
    }
    rect(ink, 15, 15, 4, 2);
    rect(ink, 19, 16, 3, 2);
    rect(ink, 27, 16, 6, 2);
    block(hot, 20, 23, 7, 5);
    rect(bright, 21, 23, 3, 2);
    rect(hot, 16, 29, 15, 5 + say);
    rect(ink, 17, 30, 13, 3 + say);
    for (let j = 0; j < 4; j++) rect(bright, 18 + j * 3, 30, 2, 2);
    block('#a75bee', 13, 39, 9, 6);
    block('#a75bee', 25, 39, 9, 6);
    block('#ffde48', 21, 40, 5, 5);
  } else {
    if (cat) {
      rect(ink, 11, 6, 5, 17);
      rect(ink, 15, 9, 4, 10);
      rect(ink, 31, 6, 5, 17);
      rect(ink, 27, 9, 4, 10);
    } else {
      block('#42203a', 11, 9, 25, 7);
      for (let i = 0; i < 5; i++) rect('#42203a', 12 + i * 5, 15, 4, 2 + ((i * 7) % 5));
      rect('#42203a', 12, 16, 3, 8);
      for (const x of [9, 34]) block('#9c67fb', x, 19, 5, 10);
      block('#653aa8', 11, 10, 3, 8);
      block('#653aa8', 34, 10, 3, 8);
      rect('#8e62fa', 13, 7, 22, 3);
    }
    for (const x of [17, 28]) {
      rect(cat ? mint : ink, x, 21, 3, 5);
      rect(bright, x, 21, 1, 1);
      if (!cat) {
        rect('#b53750', x - 2, 27, 4, 1);
        rect(ink, x - 1, 19, 5, 1);
      }
    }
    rect(cat ? mint : ink, 21, 29, 7, 2 + say);
    if (!cat) rect(bright, 22, 29, 5, 1);
  }
}
export function subtitles(script = lines, until = endAt) {
  const talk = document.querySelector('#talk'),
    g = talk.querySelector('canvas').getContext('2d');
  const name = talk.querySelector('strong'),
    text = talk.querySelector('p');
  let prev = -1,
    lastMouth = 0;
  return (t, durations) => {
    let index = -1;
    for (const [i, [start, , words]] of script.entries()) {
      const length = Math.max(2.1, (durations[i] || words.length * 0.072) + 0.57);
      if (t >= start && t < Math.min(start + length, (script[i + 1]?.[0] ?? until) - 0.19)) index = i;
    }
    talk.hidden = index < 0;
    if (index < 0) {
      prev = -1;
      return '';
    }
    const [start, who, words] = script[index];
    const elapsed = t - start;
    const mouth = elapsed < durations[index] ? Math.round(Math.abs(sin(elapsed * 15)) * 3) : 0;
    if (index !== prev || text.textContent !== words) {
      talk.style.setProperty('--accent', accents[who]);
      name.textContent = who;
      text.replaceChildren();
      for (const [i, part] of words.split(/(\s+)/).entries()) {
        if (!part.trim()) {
          text.append(part);
          continue;
        }
        const word = document.createElement('span');
        word.textContent = part;
        word.style.animationDelay = -0.094 * i + 's';
        text.append(word);
      }
      talk.animate(
        [
          { opacity: 0, translate: '0 16px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 126, easing: 'steps(3)' },
      );
    }
    if (index !== prev || lastMouth !== mouth) portrait(g, who, mouth);
    prev = index;
    lastMouth = mouth;
    return elapsed < durations[index] ? who : '';
  };
}

// One Web Audio clock for the master, speech, music ducking and practical noises.
// Start from any offset so a pause or chapter jump never repeats an earlier cue.
export function soundtrack() {
  const ctx = new AudioContext();
  const master = ctx.createGain(),
    compress = ctx.createDynamicsCompressor();
  compress.threshold.value = -10;
  master.connect(compress).connect(ctx.destination);
  const audio = {},
    durations = [],
    active = new Set();
  let origin = 0,
    muted = false;
  const ready = Promise.all(
    Object.entries(SOUNDS).map(async ([key, uri]) => {
      const bytes = Uint8Array.from(atob(uri.split(',')[1]), (s) => s.charCodeAt(0));
      const buffer = await ctx.decodeAudioData(bytes.buffer);
      audio[key] = buffer;
      durations[key] = buffer.duration;
    }),
  );
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  function clear() {
    for (const node of active) node.stop();
    active.clear();
  }
  function track(node) {
    active.add(node);
    node.onended = () => active.delete(node);
    return node;
  }
  function play(time, ending = false) {
    clear();
    ctx.resume();
    origin = ctx.currentTime - time;
    function sample(buffer, at, volume, speed = 1) {
      const offset = Math.max(0, time - at);
      if (offset * speed >= buffer.duration) return;
      const source = track(ctx.createBufferSource()),
        gain = ctx.createGain();
      source.buffer = buffer;
      source.playbackRate.value = speed;
      gain.gain.value = volume;
      source.connect(gain).connect(master);
      source.start(origin + Math.max(at, time), offset * speed);
      return { source, gain: gain.gain };
    }
    // Interpolate the gain at the resume time, including when a pause lands inside a fade.
    function music(buffer, at, stop, points) {
      if (time >= stop) return;
      const { source, gain } = sample(buffer, at, 0);
      const start = Math.max(at, time);
      for (let i = 1; i < points.length; i++) {
        const [a, va] = points[i - 1],
          [b, vb] = points[i];
        if (b <= start) continue;
        if (a <= start) gain.setValueAtTime(va + ((vb - va) * (start - a)) / (b - a), origin + start);
        gain.linearRampToValueAtTime(vb, origin + b);
      }
      source.stop(origin + stop);
      return source;
    }
    function duck(start, stop, level, quiet) {
      const points = [[start, level]];
      lines.forEach(([t], i) => {
        if (t < start || t >= stop) return;
        const out = Math.min(t + durations[i], stop);
        points.push([t - 0.24, level], [t, quiet], [out, quiet], [out + 0.22, level]);
      });
      return points;
    }
    if (ending) {
      closingScore({ sound, music, sample, audio, durations: voices.map((id) => durations[id]) });
      return;
    }
    if (time < 46.17) {
      const source = music(audio.disco, 0, 46.17, [
        ...duck(0, 45, 0.345, 0.132),
        [45.66, 0.345],
        [46.12, 0],
        [46.17, 0],
      ]);
      source.playbackRate.setValueAtTime(1, origin + Math.max(45.67, time));
      source.playbackRate.exponentialRampToValueAtTime(0.13, origin + Math.max(46.1, time));
    }
    music(audio.grek, 46.57, finale, [...duck(46.57, 74, 0.28, 0.059), [74.24, 0.19], [finale, 0]]);
    music(audio.finale, finale, endAt, [
      [finale, 0.75],
      [down(1), 0.88],
      [83.84, 0.88],
      [84.16, 0.22],
      [88.5, 0.22],
      [endAt, 0],
    ]);
    for (const [i, [start, who]] of lines.entries()) {
      sample(audio[i], start, who === 'Грек' ? 0.92 : 0.84);
      if (who === 'Все') {
        sample(audio[i], start + 0.077, 0.39, 0.85);
        sample(audio[i], start + 0.15, 0.3, 1.17);
      }
    }
    function sound(at, duration, freq, end, amp, type = 'sine') {
      if (at < time) return;
      const source = track(type === 'noise' ? ctx.createBufferSource() : ctx.createOscillator());
      const gain = ctx.createGain(),
        begin = origin + at;
      let wave = source;
      if (type === 'noise') {
        source.buffer = noise;
        source.loop = true;
        wave = ctx.createBiquadFilter();
        wave.type = 'bandpass';
        wave.Q.value = 0.7;
        source.connect(wave);
      } else wave.type = type;
      wave.frequency.setValueAtTime(freq, begin);
      wave.frequency.exponentialRampToValueAtTime(end, begin + duration);
      gain.gain.setValueAtTime(0.0001, begin);
      gain.gain.linearRampToValueAtTime(amp, begin + Math.min(0.015, duration * 0.19));
      gain.gain.exponentialRampToValueAtTime(0.0001, begin + duration);
      wave.connect(gain).connect(master);
      source.start(begin);
      source.stop(begin + duration + 0.02);
    }
    sound(31.49, 0.58, 390, 870, 0.18, 'triangle');
    for (let i = 0; i < 23; i++) sound(32 + i * 0.36, 0.12, 185, 56, 0.085);
    sound(41.82, 0.21, 820, 325, 0.16, 'triangle');
    for (let i = 0; i < 83; i++)
      sound(
        42.38 + i * 0.038,
        0.132,
        1200 + 1800 * Math.random(),
        870,
        0.086 + Math.random() * 0.105,
        'noise',
      );
    sound(42.39, 0.65, 140, 8500, 0.64, 'noise');
    sound(46.57, 0.89, 210, 32, 0.68);
    sound(46.58, 0.72, 2024, 70, 0.86, 'noise');
    sound(46.72, 1.51, 160, 43, 0.36, 'triangle');
    for (let i = 0; i < 6; i++) sound(46.8 + i * 0.276, 0.246, 149, 39, 0.27);
    for (let i = 0; i < 12; i++) sound(down(i), 0.16, 126, 49, 0.168);
    for (const impact of [hit, smash]) {
      sound(impact - 0.26, 0.27, 420, 3200, 0.24, 'noise');
      sound(impact, 0.42, 189, 31, 0.64);
      sound(impact, 0.37, 1820, 120, 0.59, 'noise');
      sound(impact + 0.027, 0.17, 820, 263, 0.17, 'triangle');
      for (let i = 0; i < 15; i++)
        sound(impact + 0.08 + 0.046 * i, 0.13, 410 + 45 * i, 69, 0.126, 'triangle');
    }
    for (let i = 0; i < 34; i++) sound(finale + 0.035 + i * 0.073, 0.113, 3100, 640, 0.066, 'noise');
    for (let i = 0; i < 24; i++) sound(smash + 0.44 + i * 0.133, 0.176, 3600, 410, 0.117, 'noise');
    for (let i = 0; i < 26; i++) sound(63.43 + i * 0.145, 0.168, 4060, 450, 0.118, 'noise');
    for (const at of [64.6, 66, 66.35, 69.48, 74.27]) {
      sound(at, 0.34, 462, 310, 0.125);
      sound(at + 0.16, 0.38, 329, 348, 0.105);
    }
  }
  return {
    ready,
    play,
    durations,
    clear,
    now: () => ctx.currentTime - origin,
    ctx,
    master,
    noise,
    track,
    toggle() {
      muted = !muted;
      master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.018);
      return muted;
    },
  };
}
