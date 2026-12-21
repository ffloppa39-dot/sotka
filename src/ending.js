import { group, box, cyl, ball, glow, lit, batch, sin, cos, step } from './props.js';
import { dawn } from './dawn.js';
import { endingCast } from './endingCast.js';
import { cheers, farewell, impact, reunion, shots, swings, threshold, voices } from './endingCues.js';
import { endingLength } from './cues.js';
import { subtitles } from './dialogue.js';

function stageExtension(p) {
  const stage = group(p);
  box(stage, 0x511e46, 0, 0.237, -4.128, 6, 0.469, 1.76);
  box(stage, 0x974e52, 0, 0.456, -4.128, 6, 0.047, 1.76);
  for (const s of [-1, 1])
    box(stage, lit(s < 0 ? 0x3cffe0 : 0xff236d), 0, 0.241 + s * 0.147, -3.234, 6, 0.035, 0.024);
  for (let j = -12; j <= 12; j++) ball(stage, lit(0xffda68), j * 0.239, 0.24, -3.213, 0.043);
  for (let j = 0; j < 3; j++) {
    const y = 0.48 - j * 0.16;
    box(stage, 0x562038, 3.18 + j * 0.36, y / 2, -4.101, 0.36, y, 1.65);
    box(stage, lit(0xffb24f), 3.326 + j * 0.36, y - 0.033, -4.101, 0.055, 0.028, 1.67);
  }
  box(stage, 0x231533, 0, 3.659, -3.97, 6.83, 0.104, 0.12);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = s * (0.86 + j * 0.76);
      cyl(stage, 0x140e27, x, 3.51, -3.97, 0.137, 0.177, 0.256, 10);
      cyl(stage, lit(j === 1 ? 0xff789e : 0x86fffa), x, 3.37, -3.97, 0.153, 0.153, 0.031, 10);
    }
  }
  batch(stage);
}

function toastProps(server) {
  const glass = group(server.hands[1], 0, 0.074, 0.022);
  cyl(glass, 0xff4a4a, 0, 0, 0, 0.084, 0.059, 0.225, 14);
  cyl(glass, 0xfff1d0, 0, 0.111, 0, 0.088, 0.087, 0.023, 14);
  cyl(glass, 0xfe9d1e, 0, 0.124, 0, 0.072, 0.072, 0.009, 14);
  cyl(glass, 0xffdb66, 0, 0.041, 0, 0.079, 0.075, 0.038, 14);
  const mic = group(server.hand, 0, 0.067, 0.017);
  cyl(mic, 0x221731, 0, 0, 0, 0.047, 0.031, 0.26);
  ball(mic, 0x4e4869, 0, 0.189, 0, 0.083, 0.11, 0.084);
  cyl(mic, lit(0x58ffde), 0, 0.147, 0, 0.081, 0.081, 0.025);
  cyl(mic, 0xf6be52, 0, 0.076, 0, 0.05, 0.05, 0.04);
  for (const p of [glass, mic]) batch(p);
  function show(visible) {
    glass.visible = mic.visible = visible;
  }
  function raise(t, speaking) {
    const toast = step(t, 36.79, 37.68) + 0.66 * step(t, 40.5, 41.72);
    const glance = step(t, 30.8, 32.36) - step(t, 35.1, 36.72);
    server.root.position.set(-0.795, 0, -0.13);
    server.root.rotation.y = 0.192 - 0.52 * glance;
    server.move(t, { talk: speaking ? Math.abs(sin(t * 18)) : 0, look: -0.12 - 0.87 * glance });
    // Use the supporting hand solver on the host so that the cup stays level during the toast.
    mic.position.set(0, 0.095, 0.009);
    mic.rotation.x = -0.39;
    const body = server.body;
    const micTarget = targets[0],
      cupTarget = targets[1];
    const turn = step(t, 30.8, 32.36) - step(t, 36.74, 37.55);
    micTarget.position.set(
      -0.216 - 0.156 * turn,
      0.407 + 0.028 * sin(t * 5) - 0.108 * turn,
      0.357 - 0.045 * turn,
    );
    cupTarget.position.set(
      0.444 + 0.064 * toast,
      0.284 + 0.356 * toast + 0.03 * cos(t * 5),
      0.339 + 0.071 * toast,
    );
    server.hold(micTarget, cupTarget);
    glass.quaternion.copy(body.quaternion).invert();
    glass.rotation.z = -0.082 * toast;
  }
  const targets = [group(server.body), group(server.body)];
  show(false);
  return { show, raise };
}

function cameras(t, cast, shot) {
  const girl = cast.girl.root.position;
  const wobble = shots.reduce((sum, x) => sum + (t >= x ? Math.exp(-20 * (t - x)) : 0), 0);
  const hit = swings.reduce((sum, x) => sum + (t >= x ? Math.exp(-19 * (t - x)) : 0), 0);
  const thump = t >= impact ? 0.112 * Math.exp(-8 * (t - impact)) * sin((t - impact) * 51) : 0;
  const bob = 0.018 * sin(t * 2.17);
  if (t < 9.01) {
    const u = step(t, 7.2, 9.18);
    shot([6.29 - u * 1.8, 1.27 - u * 0.36, -1.16], [girl.x - 0.072, 1.124, girl.z], 47, -0.021);
  } else if (t < 10.7) {
    shot([girl.x - 1.96, 1.19 + bob, -1.55], [girl.x - 0.13, 1.208 + girl.y, girl.z], 48, -0.044);
  } else if (t < 11.59) {
    shot([0.655 - 0.25 * step(t, 10.7, 11.7), 2.133, -2.81], [-0.716, 2.062, -3.92], 41, 0.049);
  } else if (t < 13.48) {
    const u = step(t, 11.54, 13.59);
    shot(
      [1.19 - 0.09 * u, 1.975 + 0.047 * wobble, -2.385 + 0.54 * u],
      [2.015 - 0.264 * u, 1.948, -3.86],
      43,
      0.016 - 0.033 * wobble,
    );
  } else if (t < 15.13) {
    const u = step(t, 13.48, 15.13),
      fall = step(t, impact, 15.13);
    shot(
      [1.01 - u * 0.56, 1.68 + thump, -0.47 + 0.155 * u],
      [0.81 - 0.61 * u - 0.98 * fall, 1.765 - 0.4 * fall, -3.98],
      50.5,
      0.036 - u * 0.064 + thump,
    );
  } else if (t < reunion) {
    const u = step(t, 15.4, 18.33);
    shot(
      [-2.24 + u * 0.72, 1.29 + u * 0.53 + bob, -1.73 + u * 0.93],
      [-1.897 + 0.32 * u, 1.06 + u * 0.737, railZ],
      48 + 5 * u,
    );
  } else if (t < 23.49) {
    const u = step(t, reunion, 23.6);
    shot([1.03 - u * 0.51, 1.87 - u * 0.38, 4.29 - u * 1.54], [-0.08, 1.27, -1.36], 55 - u * 4);
  } else if (t < 27.64) {
    const u = step(t, 23.49, 27.64);
    shot([-0.11 + u * 0.79, 1.506 + bob, 2.28 - u * 0.33], [-0.43, 1.38, -0.316], 46);
  } else if (t < 29.89) {
    const u = step(t, 28.2, 28.57);
    shot([-0.36, 1.623 + bob, 1.54 - 0.41 * u], [-0.78, 1.562, -0.12], 42, -0.044 * u);
  } else if (t < 33.27) {
    const u = step(t, 29.89, 31.95),
      coin = step(t, 31.98, 33.35);
    shot(
      [-0.67 + 0.84 * u, 1.8 + 0.04 * hit + 0.43 * coin, -0.53],
      [0.03, 1.96 + 0.36 * coin, railZ + coin * 1.61],
      51 + 0.89 * hit,
      -0.018 + 0.04 * hit,
    );
  } else if (t < 36.74) {
    shot([-2.19 + 0.34 * step(t, 33.27, 36.74), 1.61 + bob, 1.32], [-0.76, 1.43, -0.041], 46);
  } else if (t < 39.14) {
    const u = step(t, 36.74, 39.2);
    shot([1.75 + u * 0.76, 2.16 + bob, -0.98], [3.41, 0.99, -2.33], 58, 0.018);
  } else {
    const u = step(t, 39.14, 45.2);
    shot(
      [0.77 - 0.93 * u, 1.4 + 0.76 * u, 2.05 + u * 2.47],
      [-0.42 + 0.42 * u, 1.445 - 0.27 * u, -0.64 - 0.6 * u],
      48 + u * 21,
      -0.024 * (1 - u),
    );
  }
}
const railZ = -3.97;

export function ending(scene, room, grek, evac, audio) {
  const outside = dawn(),
    props = group(scene),
    cast = endingCast(props, outside.scene, room.cast);
  const speech = subtitles(farewell, endingLength),
    lengths = voices.map((id) => audio.durations[id]);
  const cup = toastProps(room.server);
  const fx = document.querySelector('#fx'),
    ribbon = document.querySelector('#daybreak');
  const sign = document.querySelector('#happy');
  const sunlit = group(props);
  box(sunlit, lit(0xffeba4), 7.35, 1.41, -5.9, 3.75, 3.2, 0.015);
  glow(sunlit, 0xffcc7a, 7.35, 1.84, -4.95, 6.52, 0.85);
  stageExtension(props);
  function hide() {
    cup.show(false);
    props.visible = false;
    ribbon.hidden = sign.hidden = true;
    fx.style.opacity = 0;
  }
  function hall(t, speaker) {
    const party = t >= reunion;
    const { server, cast: guests, dj, lamps, hemi } = room;
    const eventTime = party ? Math.min(45.54, 42.25 + Math.max(0, t - cheers)) : 86.75;
    room.move(eventTime, t, speaker, cast.target.root.position);
    room.phone.visible = false;
    sunlit.visible = !party;
    if (!party) evac.openEntrance();
    else evac.scatter(0);
    server.root.visible = dj.root.visible = party;
    cup.show(party);
    for (const g of guests) g.root.visible = party && !['Кот', 'Куртка'].includes(g.root.name);
    if (party) cup.raise(t, speaker === 'Нектар' || speaker === 'Все');
    grek.root.visible = false;
    grek.flock.forEach((b) => (b.root.visible = false));
    const lamp = (index, x, y, z, col, power) => {
      const light = lamps[index];
      light.position.set(x, y, z);
      light.color.setHex(col);
      light.intensity = power;
    };
    scene.fog.density = 0.034;
    hemi.color.setHex(party ? 0xffeeea : 0xd0caff);
    hemi.intensity = party ? 1.09 : 0.64;
    const blink = shots.reduce((v, at) => v + (t >= at ? Math.exp(-24 * (t - at)) : 0), 0);
    lamp(2, -0.2, 2.98, -5.43, 0xad57ff, 13);
    lamp(5, 1.11, 2.55, -2.51, 0x78edff, 5.35 + blink * 16);
    if (!party) {
      lamp(0, -2.68, 2.77, -3.22, 0xff457e, 8.63);
      lamp(1, 7.35, 2.62, -4.52, 0xffbb57, 19.48);
      lamp(3, 5, 2.66, -2.2, 0xffdfcb, 10.26);
      lamp(4, -1.07, 2.96, -2.35, 0xffd1ab, 6.74);
    } else {
      lamp(0, -3.75, 2.61, -0.32, 0xff285c, lamps[0].intensity);
      lamp(1, 3.92, 2.79, -0.17, 0x26dbff, lamps[1].intensity);
      lamp(4, -0.51, 2.41, 1.26, 0xffdfb7, 6.68);
      lamp(3, -1.53, 2.66, -2.367, 0xffcf98, 6.77);
    }
  }
  function draw(t, camera, shot) {
    props.visible = true;
    const speaker = speech(t, lengths);
    cast.move(t);
    const morning = t < threshold;
    if (morning) outside.render(t, camera, shot);
    else {
      hall(t, speaker);
      cameras(t, cast, shot);
    }
    ribbon.hidden = t >= 4.62;
    ribbon.style.opacity = step(t, 0.21, 0.72) - step(t, 3.63, 4.5);
    sign.hidden = t < 17.65 || t >= reunion;
    sign.style.opacity = step(t, 17.65, 17.81) - step(t, 19.66, 20);
    sign.style.setProperty('--zoom', 0.68 + 0.4 * step(t, 17.65, 17.88) - 0.08 * step(t, 17.88, 18.17));
    const flash = step(t, impact - 0.034, impact) - step(t, impact, impact + 0.19);
    fx.style.background = flash > 0 ? '#fff3ce' : '#11041e';
    fx.style.opacity = Math.max(
      0.6 * flash,
      1 - step(t, 0, 0.39),
      step(t, 17.56, 18.24) * 0.64 * (1 - step(t, 19.74, 20)),
      step(t, endingLength - 0.7, endingLength) * 0.69,
    );
    return morning ? outside.scene : scene;
  }
  return { hide, draw, cast, lengths };
}
