import { group, card, texture, box, rod, lit, glow, batch, V, PI, cos, sin, clamp, mix } from './props.js';
import { createShift, locationOf, arrival, castNames, names, pulse, duration, tick } from './shiftRules.js';
import { visitors } from './visitors.js';

const $ = (s) => document.querySelector(s);
function label(node, text) {
  if (node.textContent !== text) node.textContent = text;
}
const positions = [
  [50, 12],
  [50, 39],
  [16, 25],
  [16, 46],
  [83, 28],
  [79, 62],
  [22, 72],
  [35, 61],
  [64, 61],
  [35, 89],
  [64, 89],
];
// Lens, focus, vertical FOV and standing point. Offset the centre in landscape to leave space for the map.
const channels = [
  [[1.94, 2.75, -2.02], [0, 1.63, -5.43], 52, [0, 0.47, -5.18]],
  [[1.72, 2.32, 2.62], [0, 1.21, -1.08], 57, [0, 0, -1.47]],
  [[-9.49, 2.66, -0.92], [-11.5, 1.06, -3.05], 63, [-11.55, 0, -2.83]],
  [[-6.26, 2.69, 1.88], [-9.29, 1.14, 2.77], 59, [-8.51, 0, 2.78]],
  [[10.16, 2.91, -4.13], [10.5, 1.1, 0.62], 53, [10.53, 0, -0.21]],
  [[5.48, 2.65, 5.58], [8.16, 1.18, 6.91], 63, [8.1, 0, 6.35]],
  [[-5.49, 2.89, 8.97], [-6.69, 1.25, 10.8], 71, [-6.94, 0, 10.59]],
  [[-4.49, 2.9, 5.61], [-3.55, 1.21, 10.73], 54, [-3.61, 0, 9.68]],
  [[4.49, 2.9, 5.61], [3.55, 1.21, 10.73], 54, [3.61, 0, 9.68]],
  [[-4.57, 2.8, 10.69], [-3.05, 1.25, 13.69], 62, [-3.15, 0, 13.41]],
  [[4.57, 2.8, 10.69], [3.05, 1.25, 13.69], 62, [3.15, 0, 13.41]],
];

function desk(room) {
  const g = group(room.map.rooms.Office);
  const ink = 0x0c1821;
  const poster = texture(512, 590, (c) => {
    c.fillStyle = '#14232a';
    c.fillRect(0, 0, 512, 590);
    c.fillStyle = '#ff6042';
    c.beginPath();
    c.arc(256, 276, 174, 0, PI * 2);
    c.fill();
    c.fillStyle = '#091820';
    c.beginPath();
    c.moveTo(68, 469);
    c.lineTo(123, 355);
    c.lineTo(212, 310);
    c.arc(281, 252, 106, 2.99, 6.31);
    c.lineTo(411, 466);
    c.fill();
    c.fillStyle = '#efc05d';
    c.beginPath();
    c.moveTo(354, 230);
    c.lineTo(458, 296);
    c.lineTo(350, 289);
    c.fill();
    c.beginPath();
    c.arc(307, 224, 33, 0, PI * 2);
    c.fill();
    c.fillStyle = '#040d14';
    c.fillRect(301, 198, 13, 53);
    c.fillStyle = '#ffe7ab';
    c.textAlign = 'center';
    c.font = '59px Russo';
    c.fillText('НЕ КОРМИ', 256, 75);
    c.font = '70px Russo';
    c.fillText('ПОСЛЕ 00', 256, 553);
    c.fillStyle = '#0002';
    for (let i = 0; i < 590; i += 5) c.fillRect(0, i, 512, 2);
  });
  card(g, poster, 0.155, 2.04, 10.152, 1.1, 1.26, false).rotation.z = 0.038;
  const page = texture(450, 600, (c) => {
    c.fillStyle = '#f1d1a3';
    c.fillRect(0, 0, 450, 600);
    c.fillStyle = '#a83324';
    c.font = '68px Russo';
    c.fillText('ПАМЯТКА', 30, 92);
    c.fillStyle = '#15242d';
    c.font = '45px Russo';
    ['СТУК', '→ ЗАКРЫТЬ', 'КРЫЛЬЯ', '→ СВЕТ'].forEach((line, i) => c.fillText(line, 29, 186 + i * 73));
    c.fillStyle = '#ab342e';
    c.font = '60px Russo';
    c.fillText('ДО 06:00', 31, 551);
  });
  card(g, page, 1.275, 1.926, 10.167, 0.718, 0.96, false).rotation.z = -0.114;
  for (const s of [-1, 1]) {
    box(g, ink, s * 1.87, 2.97, 10.85, 0.15, 0.14, 1.32);
    for (let i = 0; i < 19; i++) {
      const x = s * 2.047;
      box(g, i % 2 ? 0x392f29 : 0xdb862e, x, 0.116 + 0.137 * i, 12.679, 0.052, 0.136, 0.117);
    }
    for (let i = 0; i < 4; i++) box(g, 0x3c4854, s * 1.76, 1.2 + i * 0.092, 10.205, 0.29, 0.026, 0.091);
    for (let i = 0; i < 11; i++) {
      const cable = (u) => [s * (1.9 - u * 1.32), 3.08 - 0.58 * sin(u * PI) - u * 0.13, 10.41];
      rod(g, 0x090c11, cable(i / 11), cable((i + 1) / 11), 0.027);
    }
  }
  box(g, ink, 0, 2.91, 10.54, 1.87, 0.211, 0.277);
  box(g, lit(0xffe6a1), 0, 2.843, 10.686, 1.67, 0.056, 0.038);
  glow(g, 0xff964f, 0, 2.84, 10.76, 2.92, 0.26);
  for (let i = 0; i < 5; i++)
    box(g, 0xf4e0ba, 0.51, 0.876 + i * 0.004, 10.855, 0.34, 0.005, 0.273).rotation.y = 0.18 * sin(i);
  batch(g);
}

export function watch(scene, room, grek, audioFX, isPlaying) {
  const models = visitors(scene, grek);
  const { map, hemi, lamps } = room;
  desk(room);
  const colors = lamps.map((l) => l.color.clone());
  const original = scene.fog.color.clone();
  const place = V(),
    aim = V(),
    point = V();
  const clock = $('#clockText'),
    energy = $('#power b'),
    charge = $('#power u'),
    power = $('#power');
  const blackout = $('#blackout'),
    warnings = $('#alerts').children,
    hintText = $('#hint');
  const subject = $('#subject'),
    pulseButton = $('#pulse'),
    cost = $('#pulse b');
  const channelButtons = positions.map(([x, y], i) => {
    const b = document.createElement('button');
    b.style.left = x + '%';
    b.style.top = y + '%';
    b.textContent = String(i + 1).padStart(2, '0');
    b.title = names[i];
    b.setAttribute('aria-label', i + 1 + ' · ' + names[i]);
    b.onclick = () => tune(i + 1);
    $('#channels').append(b);
    return b;
  });
  const panels = ['ЛЕВЫЙ', 'ПРАВЫЙ'].map((label, i) => {
    const div = document.createElement('div');
    div.innerHTML =
      '<small>' +
      label +
      ' ВХОД</small>' +
      ['door', 'lamp']
        .map(
          (name, k) =>
            '<button class="' +
            (k ? 'light' : 'door') +
            '" aria-label="' +
            label +
            ' ' +
            (k ? 'свет' : 'дверь') +
            '"><svg><use href="#i-' +
            name +
            '"/></svg>' +
            (k ? 'СВЕТ' : 'ДВЕРЬ') +
            '<kbd>' +
            (k ? 'QE' : 'AD')[i] +
            '</kbd></button>',
        )
        .join('');
    $('#panels').append(div);
    div.querySelector('.door').onclick = () => switchSide(i, false);
    div.querySelector('.light').onclick = () => switchSide(i, true);
    return div;
  });
  const bars = Array.from({ length: 7 }, () => $('#load').appendChild(document.createElement('i')));
  let s = null,
    pan = 0,
    target = 0,
    ambient = 0;
  const active = () => s && isPlaying() && !s.result && !s.blackout;
  function setDoor(i, closed) {
    map.setDoorState(i ? 'right' : 'left', closed);
    panels[i].querySelector('.door').setAttribute('aria-pressed', closed);
  }
  function setLamp(i, on) {
    map.setHallLightState(i ? 'right' : 'left', on);
    panels[i].querySelector('.light').setAttribute('aria-pressed', on);
  }
  function restore(keepResult = false) {
    for (let i = 0; i < 2; i++) {
      setDoor(i, false);
      setLamp(i, false);
      map.doors[i ? 'right' : 'left'].position.y = 2.46;
    }
    for (const m of models) m.root.visible = false;
    room.decor.visible = true;
    Object.values(map.rooms).forEach((r) => (r.visible = true));
    lamps.forEach((l, i) => l.color.copy(colors[i]));
    [
      [-3.75, 2.61, -0.32],
      [3.92, 2.79, -0.17],
      [-0.68, 2.65, -5.46],
      [0, 2.96, 2.68],
      [0, 2.67, 0],
      [-9.55, 1.91, -2.6],
    ].forEach((p, i) => lamps[i].position.set(...p));
    scene.fog.color.copy(original);
    scene.fog.density = 0.052;
    hemi.color.setHex(0xf7d8ff);
    delete document.body.dataset.camera;
    $('#officeHud').hidden = $('#shock').hidden = true;
    if (!keepResult) s = null;
    pan = target = ambient = 0;
  }
  function start() {
    restore();
    s = createShift();
    for (const g of [...room.cast, room.dj, room.server]) g.root.visible = false;
    grek.flock.forEach((b) => (b.root.visible = false));
    scene.fog.color.setHex(0x071319);
    scene.fog.density = 0.104;
    hemi.color.setHex(0xb9d1ff);
    display();
    hud();
    $('#officeHud').hidden = false;
    audioFX('cam');
  }
  function display() {
    const pad = s.tablet;
    for (const [key, r] of Object.entries(map.rooms))
      r.visible = pad || ['Office', 'West_Hall', 'East_Hall'].includes(key);
    room.decor.visible = pad;
    $('#tablet').hidden = !pad;
    $('#panels').hidden = pad;
    $('#pad span').textContent = pad ? 'В ОФИС' : 'КАМЕРЫ';
    $('#pad').setAttribute('aria-pressed', pad);
    document.body.toggleAttribute('data-camera', pad);
    if (pad) {
      $('#feed b').textContent = String(s.cam).padStart(2, '0') + ' / ' + names[s.cam - 1];
      channelButtons.forEach((b, i) => b.setAttribute('aria-pressed', s.cam === i + 1));
      $('#crt').animate(
        [
          { backgroundColor: '#c4fff6ab', opacity: 0.88 },
          { backgroundColor: 'transparent', opacity: 1 },
        ],
        { duration: 185, easing: 'steps(5)' },
      );
    }
  }
  function toggle() {
    if (!active()) return;
    s.tablet = !s.tablet;
    target = 0;
    audioFX('cam');
    display();
    if (s.tablet)
      $('#blueprint').animate(
        [
          { translate: '0 25vh', opacity: 0 },
          { translate: '0 0', opacity: 1 },
        ],
        { duration: 204 },
      );
  }
  function tune(n) {
    if (!active() || !s.tablet) return;
    s.cam = n;
    audioFX('cam');
    display();
  }
  function fire() {
    if (!active() || !pulse(s)) return;
    audioFX('pulse');
    $('#crt').animate([{ backgroundColor: '#f6ffefa8' }, { backgroundColor: 'transparent' }], {
      duration: 345,
    });
  }
  function switchSide(i, light) {
    if (!active() || s.tablet) return;
    const bits = light ? s.lights : s.doors;
    bits[i] = !bits[i];
    if (light) setLamp(i, bits[i]);
    else setDoor(i, bits[i]);
    target = bits[i] ? (i ? -1 : 1) * 1.08 : 0;
    audioFX(light ? 'light' : 'door', i);
  }
  $('#pad').onclick = toggle;
  $('#pulse').onclick = fire;
  function key(code) {
    if (!active()) return;
    if (code === 'Space' || code === 'Tab') toggle();
    else if (s.tablet) {
      if (code === 'KeyF') fire();
      else if (code.startsWith('Digit')) tune(Number(code[5]) || 10);
      else if (code === 'Minus') tune(11);
      else if (code === 'ArrowLeft' || code === 'ArrowRight')
        tune(((s.cam + (code === 'ArrowRight' ? 0 : 9)) % 11) + 1);
    } else {
      if (['KeyA', 'KeyD', 'KeyQ', 'KeyE'].includes(code))
        switchSide(Number(['KeyD', 'KeyE'].includes(code)), ['KeyQ', 'KeyE'].includes(code));
      if (code === 'ArrowLeft') target = 1.18;
      if (code === 'ArrowRight') target = -1.18;
      if (code === 'ArrowUp') target = 0;
    }
  }
  function panBy(delta) {
    if (active() && !s.tablet) target = clamp(target + delta, -1.48, 1.48);
  }
  function hover(x) {
    if (active() && !s.tablet) target = clamp((0.5 - x) * 3.15, -1.34, 1.34);
  }
  function event(type, side) {
    if (type === 'out') {
      for (const i of [0, 1]) {
        setDoor(i, false);
        setLamp(i, false);
      }
      display();
    }
    audioFX(type, side);
  }
  function hud() {
    const minutes = Math.min(360, Math.floor((s.elapsed * 360) / duration));
    label(
      clock,
      String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0'),
    );
    const percent = Math.ceil(s.energy) + '%';
    if (energy.textContent !== percent) {
      label(energy, percent);
      charge.style.width = percent;
    }
    power.style.color = s.energy < 18 ? 'var(--alert)' : s.energy < 40 ? 'var(--amber)' : 'var(--lime)';
    bars.forEach((el, i) => el.classList.toggle('on', i < s.load));
    if (blackout.hidden === Boolean(s.blackout)) blackout.hidden = !s.blackout;
    for (let i = 0; i < 2; i++) {
      const a = arrival(s, i);
      const cue = a && [1, 2].includes(a.id) ? 'КРЫЛЬЯ' : 'СТУК';
      label(warnings[i], a && !s.blackout ? (i ? 'СПРАВА' : 'СЛЕВА') + ' · ' + cue : '');
    }
    let hint = '';
    if (s.tablet) {
      const occupants = s.actors.filter((a) => locationOf(a) === s.cam);
      channelButtons.forEach((b, i) =>
        b.classList.toggle(
          'track',
          s.actors.some((a) => locationOf(a) === i + 1),
        ),
      );
      label(subject, occupants.map((a) => castNames[a.id]).join(' / '));
      if (pulseButton.disabled !== s.recharge > 0) pulseButton.disabled = s.recharge > 0;
      label(cost, s.recharge > 0 ? Math.ceil(s.recharge) + ' с' : '3%');
      if (s.elapsed < 24) hint = 'Красная точка — движение. Вспышка отгоняет гостя в кадре.';
    } else if (s.elapsed < 8) hint = 'Доживи до 06:00. Открой камеры и найди гостей по красным точкам.';
    else if (s.elapsed < 18)
      hint = 'Стук — закрой дверь. Крылья — включи свет. После сигнала отключи защиту.';
    if (s.elapsed < s.reportUntil) hint = s.report;
    if (arrival(s, 0) || arrival(s, 1))
      hint = s.tablet ? 'У входа кто-то есть. Опусти планшет!' : 'Стук — дверь. Крылья — свет.';
    label(hintText, s.blackout ? '' : hint);
  }
  function lamp(i, x, y, z, color, power) {
    const l = lamps[i];
    l.position.set(x, y, z);
    l.color.setHex(color);
    l.intensity = power;
  }
  function render(dt, camera, lens) {
    const t = s.elapsed,
      wide = camera.aspect > 1;
    map.update(dt);
    hud();
    const on = s.blackout ? 0 : 1;
    pan = mix(pan, target, 1 - Math.exp(-dt * 9));
    if (!s.tablet) {
      camera.position.set(0, 1.51, 13.87);
      camera.rotation.set(-0.057, pan, 0, 'YXZ');
      lens(wide ? 68 : 64);
      lamp(0, 0, 2.76, 10.99, 0xffb358, 5.9 * on);
      lamp(1, -0.79, 1.51, 11.29, 0x55efee, 1.66 * on);
      lamp(2, -3.4, 2.08, 13.02, 0xbcfffa, s.lights[0] ? 16.8 : 0.081);
      lamp(3, 3.4, 2.08, 13.02, 0xbcfffa, s.lights[1] ? 16.8 : 0.081);
      lamp(4, 0.15, 2.4, 14.4, 0x5f84be, 1.69 * on);
      lamp(5, 0, 1.13, 10.74, 0xff4b2b, 0.31 * on);
      hemi.intensity = on * 0.168 + 0.013;
    } else {
      const [pos, focus, fov] = channels[s.cam - 1];
      camera.position.set(...pos);
      aim.set(...focus);
      if (!wide) aim.y -= 0.57;
      camera.lookAt(aim);
      camera.rotateY(wide ? -0.149 : 0);
      lens(fov + (wide ? 0 : 4));
      for (const light of lamps) light.intensity = 0;
      lamp(0, ...pos, 0xb6f6dc, 12.3);
      lamp(1, focus[0], 2.92, focus[2], 0xafcbee, 4.68);
      lamp(2, focus[0] - 0.71, 1.92, focus[2] + 1, 0xff9448, 1.92);
      hemi.intensity = 0.49 + Math.min(1, s.flash * 5);
    }
    // The dining room can host a returning Grek and a passing guest together.
    const dining = s.actors.filter((a) => locationOf(a) === 2);
    for (const a of s.actors) {
      const m = models[a.id],
        number = locationOf(a);
      const [pos, , , spot] = channels[number - 1];
      m.root.visible = s.tablet ? true : number >= 10;
      if (!m.root.visible) continue;
      m.root.position.set(...spot);
      if (number === 2 && dining.length > 1) {
        const offset = (dining.indexOf(a) - (dining.length - 1) / 2) * 1.62;
        m.root.position.x += offset;
        m.root.position.z -= 0.37 * offset;
      }
      point.set(...pos);
      if (number >= 10 && !s.tablet) point.set(0, 1.5, 13.86);
      place.subVectors(point, m.root.position);
      m.root.rotation.y = Math.atan2(place.x, place.z);
      m.move(t + a.id * 5, 0, dt);
    }
  }
  function scare(index, u, camera, lens, dt) {
    $('#officeHud').hidden = true;
    $('#shock').hidden = false;
    delete document.body.dataset.camera;
    const m = models[index];
    for (const a of models) a.root.visible = a === m;
    m.root.position.set(0, 0, 12.14);
    m.root.rotation.y = 0.035 * sin(u * 47);
    m.move(28 + u, 1, dt);
    const distance = index === 2 ? 1.33 : 1.01;
    camera.position.set(
      0.025 * sin(u * 49),
      m.eye + 0.05 * sin(u * 29),
      12.14 + distance + 1.55 * (1 - u) ** 5,
    );
    camera.lookAt(0, m.eye - (index === 2 ? 0.26 : 0), 12.14);
    camera.rotateZ(0.049 * sin(42 * u));
    lens(56);
    hemi.intensity = 0.55;
    lamp(0, 0.17, 1.83, 13.25, 0xff5443, 3.3 + sin(23 * u));
    lamp(1, -0.51, 2.45, 12.04, 0x428cff, 5.6);
  }
  return {
    start,
    restore,
    render,
    panBy,
    hover,
    key,
    scare,
    models,
    advance(dt) {
      tick(s, dt, event);
      if (s.elapsed >= ambient) {
        audioFX('hum');
        ambient = s.elapsed + 3.2;
      }
      return s.result;
    },
    get state() {
      return s;
    },
    get angle() {
      return pan;
    },
  };
}
