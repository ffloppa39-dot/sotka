import { castNames } from './shiftRules.js';
import { group, box, ball, ring, cyl, rod, shade, lit, batch, sin, cos, PI, card, texture } from './props.js';
const dark = 0x10111d,
  steel = 0x464b65,
  teal = 0x1f837e,
  brass = 0xffa33f,
  red = 0xec2043,
  ice = 0x87ffff;
const sides = [-1, 1];

// The metal bands, party crown and enamel number tag are unique to the oversized bird.
function king(parent) {
  const root = group(parent),
    body = group(root, 0, 0.95, 0),
    head = group(body, 0, 0.86, 0.132);
  ball(body, 0x8491ad, 0, 0, 0, 0.58, 0.73, 0.55);
  ball(body, 0xd2d3d2, 0, -0.037, 0.224, 0.45, 0.54, 0.37);
  ball(body, teal, 0, 0.449, 0.078, 0.463, 0.557, 0.42);
  for (let i = 0; i < 3; i++)
    ring(
      body,
      [0x6649a3, 0x39a992, 0x202d4a][i],
      0,
      0.31 + i * 0.074,
      0.063,
      0.448 - i * 0.016,
      0.047,
      12,
    ).rotation.x = PI / 2;
  for (const s of sides) {
    for (let i = 0; i < 4; i++)
      ball(
        body,
        i % 2 ? teal : 0x483d7c,
        s * (0.085 + i * 0.079),
        0.25 + i * 0.047,
        0.473 - i * 0.037,
        0.099,
        0.191,
        0.057,
        true,
      ).rotation.z = s * 0.33;
    rod(body, brass, [s * 0.36, 0.31, 0.29], [0, 0.016, 0.599], 0.019);
    rod(root, 0xd94c44, [s * 0.211, 0.511, 0], [s * 0.242, 0.109, 0.106], 0.059);
    cyl(root, brass, 0.23 * s, 0.201, 0.086, 0.086, 0.08, 0.089, 8);
    for (let j = -1; j < 2; j++)
      rod(
        root,
        0xd26246,
        [s * 0.24, 0.115, 0.106],
        [s * 0.24 + j * 0.139, 0.045, 0.426 - 0.064 * Math.abs(j)],
        0.041,
      );
  }
  cyl(body, brass, 0, 0, 0.607, 0.131, 0.131, 0.044, 8).rotation.x = PI / 2;
  ring(body, lit(0xffdb66), 0, 0, 0.642, 0.094, 0.012, 10);
  box(body, dark, 0, 0, 0.642, 0.035, 0.118, 0.014);
  ball(head, 0x53607d, 0, 0, 0, 0.406, 0.398, 0.401);
  const jaw = group(head, 0, -0.098, 0.31);
  for (const s of sides) {
    ball(head, 0x252643, s * 0.222, 0.044, 0.248, 0.163, 0.16, 0.124);
    ball(head, lit(0xffb733), s * 0.218, 0.044, 0.318, 0.112, 0.112, 0.085);
    ball(head, dark, s * 0.206, 0.042, 0.371, 0.068, 0.083, 0.054);
    ball(head, lit(0xffffd0), s * 0.196, 0.076, 0.416, 0.019);
    box(head, steel, s * 0.209, 0.174, 0.294, 0.273, 0.05, 0.09).rotation.z = s * 0.275;
    for (let i = 0; i < 3; i++)
      ball(head, 0x39435b, s * 0.33, -0.09 - i * 0.062, 0.064, 0.074, 0.14, 0.092, true).rotation.z =
        0.52 * s;
  }
  cyl(head, 0xff8f2b, 0, -0.065, 0.486, 0.012, 0.166, 0.369, 6).rotation.x = PI / 2;
  cyl(jaw, 0xb73b2e, 0, -0.072, 0.16, 0.012, 0.111, 0.326, 6).rotation.x = PI / 2;
  ball(head, 0xeadbce, 0, -0.006, 0.374, 0.104, 0.067, 0.087);
  const crown = group(head, -0.047, 0.327, -0.025);
  crown.rotation.z = 0.19;
  cyl(crown, brass, 0, 0.018, 0, 0.232, 0.21, 0.09, 10);
  for (let i = 0; i < 7; i++) {
    const a = (i * PI * 2) / 7;
    cyl(crown, brass, 0.187 * sin(a), 0.102, 0.187 * cos(a), 0.009, 0.086, 0.18, 4);
    ball(crown, lit(red), 0.187 * sin(a), 0.19, 0.187 * cos(a), 0.024);
  }
  const wings = sides.map((s) => {
    const w = group(body, s * 0.474, 0.306, -0.061);
    ball(w, 0x667297, s * 0.046, -0.23, 0, 0.168, 0.439, 0.399);
    for (let i = 0; i < 6; i++) {
      const f = ball(
        w,
        [0x49516c, 0x393954, 0x202339][i % 3],
        s * 0.138,
        -0.481 - i * 0.019,
        0.215 - 0.103 * i,
        0.088,
        0.324,
        0.105,
        true,
      );
      f.rotation.x = 0.23 + 0.093 * i;
    }
    for (let i = 0; i < 2; i++)
      box(w, 0x252338, s * 0.194, -0.26 - i * 0.116, -0.016, 0.06, 0.062, 0.556).rotation.x = 0.17;
    batch(w);
    return w;
  });
  for (const g of [crown, head, body, root]) batch(g);
  shade(root, 0, 0, 2.3, 1.92);
  return {
    root,
    eye: 1.8,
    move(t, jump) {
      body.position.y = 0.95 + 0.044 * sin(3 * t);
      head.rotation.set(0.11 * sin(t * 4) - 0.25 * jump, 0.28 * sin(t * 2), 0.109 * cos(t * 3));
      jaw.rotation.x = 0.22 + 0.18 * sin(t * 6) + jump * 0.65;
      wings.forEach((w, i) => (w.rotation.z = sides[i] * (0.13 + 0.154 * sin(t * 3) + jump * 1.08)));
    },
  };
}

// A human silhouette woven from birds. Rigid clusters share a single draw per material.
function choir(parent) {
  const root = group(parent),
    chest = group(root, 0, 1.19, 0),
    neck = group(chest, 0, 0.79, 0);
  let serial = 0;
  function bird(p, x, y, z, r, yaw = 0) {
    const c = [0x697991, 0x3c4965, 0x9296ad, 0x515672][serial++ % 4];
    const b = group(p, x, y, z);
    b.scale.setScalar(r);
    b.rotation.y = yaw;
    ball(b, c, 0, 0, 0, 0.129, 0.126, 0.205, true);
    ball(b, serial % 2 ? 0x247c74 : 0x653674, 0, 0.085, 0.093, 0.102, 0.131, 0.104, true);
    ball(b, c, 0, 0.178, 0.134, 0.111, 0.108, 0.11);
    cyl(b, brass, 0, 0.16, 0.25, 0.004, 0.051, 0.124, 5).rotation.x = PI / 2;
    for (const s of sides) {
      ball(b, lit(0xff9837), s * 0.077, 0.19, 0.203, 0.027);
      ball(b, dark, s * 0.08, 0.19, 0.22, 0.015);
      ball(b, 0x303754, s * 0.093, -0.009, -0.05, 0.06, 0.11, 0.225, true).rotation.x = 0.42;
    }
  }
  const arms = [],
    legs = [];
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 3; i++)
      bird(
        chest,
        (i - 1) * (0.186 + j * 0.03),
        -0.239 + 0.184 * j,
        0.06 * sin(2 * i + j),
        0.97 + 0.09 * cos(i + j),
        0.36 * (i - 1) + 0.22 * sin(i + 4 * j),
      );
  for (const s of sides) {
    bird(neck, 0.135 * s, -0.069, 0, 0.995, s * 0.39);
    bird(neck, 0.088 * s, 0.093, -0.035, 0.87, s * 0.27);
    const arm = group(chest, 0.451 * s, 0.326, 0),
      leg = group(root, 0.181 * s, 0.983, 0);
    for (let i = 0; i < 6; i++) {
      bird(
        arm,
        s * (0.09 * sin(i * 0.62) + i * 0.021),
        -0.204 * i,
        0.034 * i,
        0.92 + 0.13 * cos(i),
        s * (0.83 - 0.19 * i),
      );
      bird(leg, 0.043 * s * sin(i), -0.17 * i, i === 5 ? 0.098 : 0, 1.04 - 0.05 * (i % 2), s * 0.52 * cos(i));
    }
    for (let i = 0; i < 3; i++) bird(arm, s * (0.074 + i * 0.073), -1.17, 0.18, 0.58, s * (i - 0.6) * 0.62);
    arms.push(arm);
    legs.push(leg);
    batch(arm, true);
    batch(leg, true);
    arm.removeFromParent();
  }
  bird(neck, 0, -0.067, 0.094, 1.25);
  batch(neck, true);
  neck.removeFromParent();
  batch(chest, true);
  chest.add(neck, ...arms);
  shade(root, 0, 0, 2.18, 1.51);
  return {
    root,
    eye: 2.05,
    move(t, jump) {
      neck.rotation.set(0.069 * sin(t * 8), 0.26 * sin(t * 2.29), 0.28 * Math.sign(sin(t * 2)) * (1 - jump));
      chest.rotation.x = 0.094 + 0.075 * sin(t * 2) + 0.35 * jump;
      chest.position.y = 1.19 + 0.051 * cos(t * 4);
      arms.forEach((a, i) => {
        a.rotation.x = -0.3 + sides[i] * 0.25 * sin(t * 2) - 1.03 * jump;
        a.rotation.z = sides[i] * (0.1 + 0.09 * sin(t * 3) + 0.33 * jump);
        legs[i].rotation.x = 0.175 * sides[i] * sin(t * 2);
      });
    },
  };
}

// The extra seat from the opening conversation has its own cracked CRT.
function extra(parent) {
  const root = group(parent),
    seat = group(root, 0, 0.78, 0),
    screen = group(seat, 0, 0.888, 0.016);
  const wine = 0x9e1536;
  box(seat, wine, 0, 0, 0, 0.884, 0.212, 0.755);
  box(seat, red, 0, 0.086, 0.016, 0.83, 0.124, 0.706);
  box(seat, red, 0, 0.491, -0.31, 0.832, 0.904, 0.146);
  box(seat, wine, 0, 0.508, -0.221, 0.68, 0.693, 0.053);
  const arms = [];
  for (const s of sides) {
    for (const z of [-0.256, 0.256]) {
      rod(root, steel, [s * 0.32, 0.75, z], [s * 0.432, 0.11, z * 1.3], 0.057);
      ball(root, dark, s * 0.432, 0.09, z * 1.3, 0.1);
    }
    const a = group(seat, s * 0.425, 0.613, -0.19);
    rod(a, steel, [0, 0, 0], [s * 0.21, -0.348, 0.16], 0.067);
    ball(a, brass, s * 0.21, -0.348, 0.16, 0.093);
    rod(a, steel, [s * 0.21, -0.348, 0.16], [s * 0.172, -0.54, 0.57], 0.044);
    for (let i = -1; i <= 1; i++)
      rod(a, 0xb2bdb6, [s * 0.172, -0.54, 0.57], [s * 0.172 + 0.104 * i, -0.618, 0.762], 0.024);
    arms.push(a);
    batch(a);
    rod(screen, steel, [s * 0.119, 0.252, 0], [s * 0.268, 0.568, 0.004], 0.015);
    ball(screen, lit(red), s * 0.268, 0.568, 0, 0.037);
  }
  box(screen, 0x343241, 0, 0, 0, 0.892, 0.629, 0.573);
  box(screen, 0x796556, 0, 0, 0.217, 0.946, 0.69, 0.245);
  box(screen, dark, -0.059, 0.008, 0.35, 0.745, 0.544, 0.053);
  for (let k = 0; k < 2; k++)
    cyl(screen, steel, 0.38, 0.16 - 0.112 * k, 0.352, 0.046, 0.046, 0.055, 9).rotation.x = PI / 2;
  const face = texture(384, 256, (g) => {
    g.fillStyle = '#270c19';
    g.fillRect(0, 0, 384, 256);
    g.fillStyle = '#ff4256';
    g.font = '126px Russo';
    g.textAlign = 'center';
    g.fillText(castNames[3], 192, 134, 344);
    for (let i = 0; i < 11; i++) g.fillRect(72 + 22 * i, 163 + 20 * sin(i * 0.314), 16, 30);
    g.fillStyle = '#0005';
    for (let y = 0; y < 256; y += 5) g.fillRect(0, y, 384, 2);
  });
  card(screen, face, -0.059, 0.008, 0.379, 0.713, 0.489);
  for (const g of [root, seat, screen]) batch(g);
  shade(root, 0, 0, 2, 1.5);
  return {
    root,
    eye: 1.684,
    move(t, jump) {
      screen.rotation.set(0.075 * sin(t * 5), 0.22 * sin(t * 1.81), 0.125 * sin(t * 3) + jump * 0.33);
      seat.rotation.y = 0.18 * cos(t * 2);
      arms.forEach((a, i) => (a.rotation.x = 0.19 * sin(t * 3 + i * 3) - jump * 0.74));
    },
  };
}

export function visitors(scene, grek) {
  const models = [
    { root: grek.root, eye: 1.79, move: (t, jump, dt) => grek.stalk(dt, jump ? 'jumpscare' : 'stare') },
    king(scene),
    choir(scene),
    extra(scene),
  ];
  models.forEach((m, i) => {
    if (i) m.root.visible = false;
  });
  return models;
}
