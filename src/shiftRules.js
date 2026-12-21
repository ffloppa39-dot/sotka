// Signals are camera numbers in the floor diagram. The last two nodes on
// each route are the hall and the landing adjacent to a shutter.
export const duration = 180;
export const castNames = ['Грек', 'Клюв', 'Хор', '100р'];
export const names = [
  'Сцена',
  'Зал',
  'Кулисы',
  'Ниша',
  'Умывальные',
  'Кухня',
  'Кладовая',
  'Западный проход',
  'Восточный проход',
  'Левый вход',
  'Правый вход',
];
const patterns = [
  [
    [2, 8, 10],
    [2, 9, 11],
  ],
  [
    [1, 5, 9, 11],
    [1, 4, 8, 10],
  ],
  [
    [3, 7, 8, 10],
    [3, 2, 9, 11],
  ],
  [
    [6, 9, 11],
    [6, 2, 8, 10],
  ],
];
export function createShift() {
  const s = {
    elapsed: 0,
    energy: 100,
    tablet: false,
    cam: 2,
    doors: [false, false],
    lights: [false, false],
    load: 1,
    flash: 0,
    recharge: 0,
    blackout: 0,
    result: '',
    intruder: null,
    report: '',
    reportUntil: 0,
    actors: patterns.map(([path], id) => ({
      id,
      path,
      index: 0,
      time: [9, 11, 18, 29][id],
      visits: 0,
      exposure: 0,
    })),
  };
  return s;
}
export const locationOf = (a) => a.path[a.index];
export const sideOf = (a) => locationOf(a) - 10;
export const arrival = (s, i) => s.actors.find((a) => sideOf(a) === i);
export function message(s, text, sec = 2.1) {
  s.report = text;
  s.reportUntil = s.elapsed + sec;
}
function retreat(s, a) {
  a.visits++;
  const pair = patterns[a.id];
  a.path = pair[a.visits % 2];
  a.index = 0;
  a.time = (10 + ((a.id * 3 + a.visits * 5) % 7)) * (1 - (0.22 * s.elapsed) / duration);
  a.exposure = 0;
}
export function pulse(s) {
  if (!s.tablet || s.recharge > 0 || s.energy <= 0) return false;
  s.recharge = 14;
  s.flash = 0.23;
  s.energy = Math.max(0.001, s.energy - 3);
  const targets = s.actors.filter((a) => locationOf(a) === s.cam);
  for (const a of targets) retreat(s, a);
  message(
    s,
    targets.length ? 'Сброшен след · ' + targets.map((a) => castNames[a.id]).join(', ') : 'Вспышка впустую',
  );
  return true;
}
export function tick(s, dt, event = () => {}) {
  if (s.result) return;
  s.elapsed += dt;
  s.recharge = Math.max(0, s.recharge - dt);
  s.flash = Math.max(0, s.flash - dt);
  if (s.elapsed >= duration) {
    s.result = 'won';
    return;
  }
  const closed = Number(s.doors[0]) + Number(s.doors[1]);
  const lit = Number(s.lights[0]) + Number(s.lights[1]);
  s.load = 1 + Number(s.tablet) + closed * 2 + lit;
  s.energy = Math.max(0, s.energy - dt * (0.274 + 0.49 * closed + 0.176 * lit + 0.125 * Number(s.tablet)));
  if (!s.energy) {
    if (!s.blackout) {
      s.tablet = false;
      s.doors.fill(false);
      s.lights.fill(false);
      event('out');
    }
    s.blackout += dt;
    s.load = 0;
    if (s.blackout > 4.9) {
      s.intruder = 0;
      s.result = 'lost';
    }
    return;
  }
  for (const a of s.actors) {
    const side = sideOf(a);
    if (side >= 0) {
      a.time -= dt;
      const wing = a.id === 1 || a.id === 2;
      const defended = wing ? s.lights[side] : s.doors[side];
      a.exposure = defended ? a.exposure + dt : 0;
      if (a.exposure >= (wing ? 0.67 : 1.12)) {
        event('repel', side);
        retreat(s, a);
        continue;
      }
      if (a.time <= 0) {
        s.result = 'lost';
        s.intruder = a.id;
        return;
      }
      continue;
    }
    const watched = s.tablet && s.cam === locationOf(a);
    a.time -= dt * (watched ? (a.id === 3 ? 0 : 0.46) : 1);
    if (a.time > 0) continue;
    const target = a.path[a.index + 1];
    if (s.actors.some((b) => b !== a && locationOf(b) === target)) {
      a.time = 0.85;
      continue;
    }
    a.index++;
    if (target >= 10) {
      a.time = 6.7 - (1.7 * s.elapsed) / duration;
      event(a.id === 1 || a.id === 2 ? 'wing' : 'knock', target - 10);
    } else {
      a.time = (7.5 + ((a.id + 3 * a.visits + a.index) % 4)) * (1 - (0.26 * s.elapsed) / duration);
      if (target >= 8) event('step', target - 8);
    }
  }
}
