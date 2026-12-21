import { featuredGuest } from './featuredGuests.js';
import { group, box, ball, mesh, ring, cyl, lit, shade, sin, cos, mix, V, stretch, batch } from './props.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const faces = [0xffc08a, 0xcc7652, 0xffae79, 0x995034, 0xf39a69];
const shirts = [0x11d6c4, 0xff4d75, 0xffba24, 0x7562f4, 0xe74738, 0x19adf3, 0xb36bf1];
const hair = [0x34192b, 0x221e30, 0xe77121, 0xffd150, 0x6e2a37, 0x332239];
const ink = 0x171127,
  milk = 0xfff1d7;
const skull = new RoundedBoxGeometry(0.415, 0.428, 0.38, 1, 0.105);
const smile = new RoundedBoxGeometry(0.105, 0.048, 0.015, 1, 0.009);
export function person(parent, id, role = 'guest', style = '') {
  const root = group(parent),
    server = role === 'server',
    dj = role === 'dj',
    seated = role === 'guest';
  const skin = faces[id % faces.length],
    coat = shirts[id % shirts.length],
    locks = hair[id % hair.length];
  const pants = [0x271e40, 0x254867, 0x32344e][id % 3];
  const pelvis = group(root, 0, seated ? 0.57 : 0.87, 0),
    body = group(pelvis);
  const head = group(body, 0, 0.754, 0);
  root.name = style || (dj ? 'Диджей' : 'Гость ' + id);
  cyl(body, pants, 0, 0.004, 0, 0.217, 0.2, 0.156, 9).scale.z = 0.81;
  const feature = featuredGuest(style, body, head);
  let mouth = feature?.mouth;
  if (!feature) {
    const torso = cyl(body, coat, 0, 0.255, 0, 0.255, 0.235, 0.49, 9);
    torso.scale.z = 0.74;
    cyl(body, skin, 0, 0.525, 0, 0.109, 0.106, 0.158);
    cyl(body, milk, 0, 0.494, 0, 0.15, 0.174, 0.042);
    // A little lightning patch on sport shirts and two-tone jersey bands.
    for (const s of [-1, 1])
      box(body, milk, s * 0.11, 0.334, 0.154, 0.043, 0.22, 0.023).rotation.z = s * 0.18;
    box(body, coat, 0, 0.315, 0.174, 0.1, 0.08, 0.02);
    box(body, 0xffdf59, 0, 0.34, 0.188, 0.043, 0.097, 0.02).rotation.z = -0.48;
    mesh(head, skull, skin);
    for (const s of [-1, 1]) {
      ball(head, skin, s * 0.208, -0.024, 0, 0.043, 0.065, 0.042);
      box(head, ink, s * 0.084, 0.025, 0.196, 0.044, 0.056, 0.022);
      box(head, milk, s * 0.084 - 0.008, 0.041, 0.208, 0.014, 0.015, 0.01);
      box(head, locks, s * 0.085, 0.092, 0.193, 0.072, 0.019, 0.02).rotation.z = s * 0.12;
      box(head, 0xe76f68, s * 0.137, -0.036, 0.183, 0.053, 0.018, 0.013);
    }
    mouth = mesh(head, smile, ink, 0, -0.086, 0.195);
    box(head, 0xfff2e2, 0, -0.073, 0.205, 0.081, 0.02, 0.008);
    ball(head, locks, 0, 0.137, -0.052, 0.244, 0.155, 0.235);
    ball(head, locks, 0, 0.046, -0.117, 0.222, 0.218, 0.126);
    for (let i = 0; i < 5; i++) {
      const u = (i - 2) * 0.08;
      ball(head, locks, u, 0.163 + 0.03 * sin(id + i), 0.12, 0.088, 0.066 + 0.044 * cos(id + i), 0.086, true);
    }
    if (id % 4 === 1) {
      for (const s of [-1, 1]) {
        ball(head, locks, s * 0.19, 0.22, -0.05, 0.108, 0.11, 0.11);
        ball(head, locks, s * 0.186, -0.043, -0.065, 0.072, 0.235, 0.16);
      }
    }
    if (id % 4 === 3 || dj) {
      for (const s of [-1, 1]) {
        box(head, ink, s * 0.098, 0.026, 0.207, 0.166, 0.103, 0.034);
        box(head, lit(0x6bfff6), s * 0.094, 0.048, 0.226, 0.086, 0.014, 0.004).rotation.z = 0.23;
      }
      box(head, ink, 0, 0.044, 0.209, 0.063, 0.034, 0.032);
    }
    if (dj) {
      ring(head, ink, 0, 0.049, 0, 0.246, 0.04);
      for (const s of [-1, 1]) {
        ball(head, 0xff3d87, s * 0.236, 0.006, 0, 0.06, 0.122, 0.115);
        ball(head, lit(0xffed41), s * 0.282, 0.006, 0, 0.027, 0.071, 0.071);
        cyl(head, ink, s * 0.175, 0.284, 0, 0.015, 0.095, 0.225, 4).rotation.z = -s * 0.22;
      }
    } else if (id % 3 !== 1) {
      const hat = group(head, 0.044, 0.239, -0.052);
      hat.rotation.z = 0.19 * sin(id * 5);
      cyl(hat, shirts[(id + 3) % 7], 0, 0.147, 0, 0.005, 0.14, 0.32, 9);
      cyl(hat, milk, 0, 0.121, 0, 0.067, 0.092, 0.054, 9);
      ball(hat, 0xffda38, 0, 0.32, 0, 0.033);
      batch(hat);
    }
  }
  // Keep the mouth separate from rigid face geometry.
  const lipHeight = mouth.scale.y;
  mouth.removeFromParent();
  batch(head);
  head.add(mouth);
  batch(body);
  const arms = [],
    legs = [];
  for (const s of [-1, 1]) {
    const r = feature?.radius ?? 0.093;
    const upper = cyl(body, feature?.upper ?? coat, 0, 0, 0, r * 0.93, r * 1.14, 1, 9);
    const fore = cyl(
      body,
      feature?.fore ?? skin,
      0,
      0,
      0,
      feature ? r * 0.73 : 0.054,
      feature ? r * 0.94 : 0.073,
      1,
      9,
    );
    const hand = group(body);
    const palm = feature?.hand ?? skin;
    const size = server ? 0.099 : 0.083;
    ball(hand, palm, 0, 0, 0, size, size * 1.05, size);
    if (style) {
      ball(hand, palm, -s * size * 0.71, 0.026, 0.019, 0.037, 0.049, 0.047);
      if (style === 'Солистка' && s === 1) {
        cyl(hand, 0xffc63a, 0, 0.062, 0, 0.027, 0.042, 0.277, 8);
        ball(hand, 0x9b50ff, 0, 0.218, 0, 0.081);
        ring(hand, 0xffc63a, 0, 0.217, 0, 0.08, 0.008, 10).rotation.x = 1.57;
      }
      batch(hand);
    }
    arms.push({
      s,
      upper,
      fore,
      hand,
      shoulder: V(s * (feature?.width ?? 0.217), 0.422, 0),
      elbow: V(),
      end: V(),
    });
    const thigh = group(pelvis, s * 0.119, -0.04, 0);
    cyl(thigh, pants, 0, -0.197, 0, 0.105, 0.084, 0.394, 8);
    const knee = group(thigh, 0, -0.37, 0);
    cyl(knee, pants, 0, -0.177, 0, 0.086, 0.067, 0.36, 8);
    const ankle = group(knee, 0, -0.344, 0);
    ball(ankle, ink, 0, 0, 0.046, 0.094, 0.084, 0.157);
    box(ankle, milk, 0, -0.033, 0.052, 0.166, 0.045, 0.24);
    if (role === 'performer') batch(ankle);
    else batch(knee, true);
    if (seated) {
      thigh.rotation.x = -1.47;
      knee.rotation.x = 1.47;
    }
    legs.push({ thigh, knee, ankle, s });
  }
  shade(root, 0, seated ? 0.13 : 0, 1.13, 1.11);
  function move(
    t,
    {
      walk = 0,
      carry = 0,
      bend = 0,
      cheer = 0,
      shock = 0,
      talk = 0,
      look = 0,
      panic = 0,
      rise = 0,
      showPhone = 0,
    } = {},
  ) {
    const beat = t * 6.28 + id * 2.38,
      pulse = sin(beat),
      swing = sin(beat * 0.5);
    const stride = sin(t * 8.7);
    const flinch = panic * (0.55 + 0.45 * sin(beat * 1.17));

    pelvis.position.y =
      (seated ? 0.57 + 0.3 * rise : 0.87) +
      0.019 * pulse * (1 - shock) +
      Math.abs(stride) * walk * 0.046 +
      0.042 * cheer -
      flinch * 0.117;
    body.rotation.z = 0.068 * swing * (1 - shock) * (server ? 0.25 : 1) + panic * swing * 0.16;
    body.rotation.x = (seated ? 0.1 : 0.02) + bend * 0.51 - shock * 0.125 + 0.38 * flinch;
    body.rotation.y = sin(beat * 0.48) * 0.128 * (1 - shock) * (1 - carry);
    head.rotation.set(
      0.06 * pulse + 0.19 * flinch - bend * 0.21 - 0.055 * cheer,
      look + 0.21 * sin(beat * 0.36) * (1 - shock),
      (server ? 0.035 : 0.08) * swing + 0.18 * panic * pulse,
    );
    mouth.scale.y = lipHeight * (1 + 1.4 * talk + (feature?.mouth ? 0.34 : 1) * cheer + 0.5 * shock);
    if (role === 'performer') {
      // Move a planted foot backwards at walking speed, then lift it for the return step.
      const cycle = (t * 8.7) / (2 * Math.PI);
      pelvis.position.y = 0.818 - 0.05 * walk * cos(4 * Math.PI * cycle) ** 2 - 0.07 * bend;
      for (const { thigh, knee, ankle, s } of legs) {
        const u = (cycle + (s < 0 ? 0.5 : 0)) % 1;
        const forward = 0.283 * walk * (u < 0.5 ? 1 - 4 * u : cos(2 * Math.PI * u));
        const down = pelvis.position.y - 0.124 - 0.138 * walk * Math.max(0, -sin(2 * Math.PI * u));
        const k = Math.acos(
          Math.min(1, (down ** 2 + forward ** 2 - 0.37 ** 2 - 0.344 ** 2) / (2 * 0.37 * 0.344)),
        );
        thigh.rotation.x = Math.atan2(-forward, down) - Math.atan2(0.344 * sin(k), 0.37 + 0.344 * cos(k));
        knee.rotation.x = k;
        ankle.rotation.x = -k - thigh.rotation.x;
      }
    } else if (!seated || rise)
      for (const { thigh, knee, s } of legs) {
        thigh.rotation.x =
          (seated ? -1.47 * (1 - rise) : 0) - 0.12 * walk + stride * s * 0.54 * walk - 0.15 * bend;
        knee.rotation.x =
          (seated ? 1.47 * (1 - rise) : 0) + Math.max(0, -s * cos(t * 8.7)) * 0.56 * walk + 0.41 * bend;
      }
    for (const { s, upper, fore, hand, shoulder, elbow, end } of arms) {
      const high = (style === 'Куртка' ? 0 : id % 3 !== 1 || dj ? 1 : 0) * cheer;
      const clap = 0.07 + 0.135 * (1 + sin(beat * 1.95));
      const wave = (0.5 + 0.5 * sin(beat * 0.68 + s)) * (dj ? 0.42 : 0.09);
      const idleZ = seated ? 0.337 : 0.18;
      elbow.set(s * (0.302 + 0.115 * high), 0.15 + 0.305 * high + wave * 0.58, 0.149);
      end.set(
        s * mix(0.239, clap, cheer - high),
        0.327 + wave + 0.408 * high + 0.1 * cheer,
        idleZ - 0.15 * high,
      );
      if (style === 'Куртка') end.y -= 0.023 + 0.042 * cheer;
      if (server) {
        elbow.set(s * 0.354, 0.123 + 0.036 * carry, 0.18);
        end.set(s * 0.226, 0.14 + 0.083 * carry - 0.12 * bend, 0.469 - 0.07 * bend);
        if (!carry) {
          elbow.y += 0.36 * cheer;
          end.y += 0.61 * cheer;
          end.x = s * (0.275 + wave);
        }
      }
      if (showPhone && s === -1) {
        elbow.lerp(V(-0.46, 0.29, 0.18), showPhone);
        end.lerp(V(-0.37, 0.56 + 0.025 * pulse, 0.45), showPhone);
      }
      if (rise) {
        elbow.lerp(V(0.3 * s, 0.21, 0.065 + stride * 0.21 * s), rise);
        end.lerp(V(0.33 * s, 0.325, 0.242 + stride * 0.27 * s), rise);
      }
      if (shock) {
        elbow.lerp(V(s * 0.27, 0.18, 0.12), shock);
        end.lerp(V(s * 0.179, 0.53, 0.245), shock);
      }
      if (panic) {
        elbow.lerp(V(s * 0.395, 0.48 + 0.155 * sin(beat + s), 0.12), panic);
        end.lerp(V(s * (0.27 + 0.112 * cos(beat)), 0.85 + 0.144 * sin(beat + s), 0.178), panic);
      }
      stretch(upper, shoulder, elbow);
      stretch(fore, elbow, end);
      hand.position.copy(end);
    }
  }
  move(0);
  function support(tray, amount) {
    if (!amount) return;
    const target = V();
    for (const { s, elbow, fore, hand, end } of arms) {
      target.copy(tray.position).add(V(s * 0.213, -0.069, -0.124).applyQuaternion(root.quaternion));
      end.lerp(body.worldToLocal(target), amount);
      stretch(fore, elbow, end);
      hand.position.copy(end);
    }
  }
  // Both hands follow grip markers while the shoulders move with the torso.
  function hold(...markers) {
    for (const [i, point] of markers.entries()) {
      if (!point) continue;
      const { s, shoulder, elbow, end, upper, fore, hand } = arms[i];
      body.worldToLocal(point.getWorldPosition(end));
      const axis = end.clone().sub(shoulder);
      const distance = axis.length();
      axis.normalize();
      const pole = V(s * 0.72, -1, -0.28);
      pole.addScaledVector(axis, -axis.dot(pole)).normalize();
      elbow.lerpVectors(shoulder, end, 0.5);
      elbow.addScaledVector(pole, Math.sqrt(Math.max(0.003, 0.34 ** 2 - distance ** 2 / 4)));
      stretch(upper, shoulder, elbow);
      stretch(fore, elbow, end);
      hand.position.copy(end);
    }
  }
  return {
    id,
    root,
    head,
    pelvis,
    body,
    move,
    support,
    hold,
    hands: arms.map((arm) => arm.hand),
    hand: arms[0].hand,
    resetSeat() {
      if (seated)
        for (const { thigh, knee } of legs) {
          thigh.rotation.x = -1.47;
          knee.rotation.x = 1.47;
        }
    },
  };
}
