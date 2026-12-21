import { finale, beat as beatLength, down, hit, candlesOff, smash } from './cues.js';
import { crumbs } from './smash.js';
import * as T from 'three';
import { buildFnafMap } from './map.js';
import { person } from './guests.js';
import {
  place,
  mesh,
  group,
  box,
  ball,
  cyl,
  rod,
  ring,
  card,
  texture,
  lit,
  glow,
  shade,
  batch,
  sin,
  cos,
  PI,
  mix,
  V,
  step,
  clamp,
} from './props.js';

const pink = 0xff2875,
  cyan = 0x28ffe2,
  gold = 0xffce44,
  cream = 0xffefc7,
  black = 0x140e24;
const colors = [pink, cyan, gold, 0xa660ff, 0xff5e35];
const tau = PI * 2;
function poster(bird) {
  return texture(512, 640, (g, w, h) => {
    const bg = bird ? '#ff5379' : '#39edcd';
    g.fillStyle = '#231039';
    g.fillRect(0, 0, w, h);
    g.fillStyle = bg;
    g.fillRect(14, 14, 484, 612);
    g.translate(256, 310);
    g.rotate(bird ? 0.09 : -0.09);
    g.fillStyle = '#ffdc48';
    g.beginPath();
    g.arc(0, 0, 171, 0, tau);
    g.fill();
    g.fillStyle = '#211333';
    if (!bird) {
      g.beginPath();
      g.moveTo(-129, -144);
      g.lineTo(-51, -75);
      g.lineTo(56, -75);
      g.lineTo(129, -144);
      g.lineTo(129, 50);
      g.quadraticCurveTo(0, 182, -129, 50);
      g.fill();
      g.fillStyle = bg;
      for (const s of [-47, 47]) g.fillRect(s - 18, -27, 36, 44);
      g.fillRect(-13, 35, 26, 13);
    } else {
      g.beginPath();
      g.ellipse(-16, 52, 140, 90, -0.25, 0, tau);
      g.fill();
      g.beginPath();
      g.arc(70, -63, 71, 0, tau);
      g.fill();
      g.fillStyle = '#f6edd4';
      g.fillRect(75, -88, 23, 26);
      g.fillStyle = '#967aff';
      g.beginPath();
      g.ellipse(-52, 59, 88, 44, -0.32, 0, tau);
      g.fill();
      g.fillStyle = '#ef3a44';
      g.beginPath();
      g.moveTo(132, -77);
      g.lineTo(186, -47);
      g.lineTo(127, -41);
      g.fill();
    }
    g.fillStyle = '#211333';
    g.font = '65px Russo';
    g.textAlign = 'center';
    g.fillText(bird ? 'ВХОД ПО' : 'МЯУ СТИ?', 0, -196);
    g.font = '46px Russo';
    g.fillText(bird ? 'ПРИГЛАШЕНИЯМ' : 'ДО 06:00', 0, 236);
  });
}
function garland(p, a, b, dip, count) {
  const at = (u) => [mix(a[0], b[0], u), mix(a[1], b[1], u) - sin(u * PI) * dip, mix(a[2], b[2], u)];
  for (let j = 0; j < count; j++) {
    const from = at(j / count),
      to = at((j + 1) / count);
    rod(p, black, from, to, 0.012);
    const [x, y, z] = from;
    const col = colors[j % colors.length];
    if (j % 2 === 0) {
      ball(p, lit(col), x, y - 0.044, z, 0.055);
      glow(p, col, x, y - 0.045, z, 0.58, 0.59);
    } else {
      const flag = cyl(p, col, x, y - 0.153, z, 0.182, 0, 0.302, 4);
      flag.scale.z = 0.11;
      flag.rotation.y = Math.atan2(a[2] - b[2], b[0] - a[0]);
      flag.rotation.z = 0.15 * sin(j * 4);
    }
  }
}
function balloons(p, x, z, k) {
  for (let i = 0; i < 5; i++) {
    const a = i * 2.3 + k,
      u = x + 0.3 * cos(a),
      v = z + 0.3 * sin(a),
      h = 1.71 + 0.254 * i;
    rod(p, 0xfde9d6, [x, 0.05, z], [u, h - 0.28, v], 0.006);
    const col = colors[(i + k) % 5];
    ball(p, col, u, h, v, 0.246, 0.315, 0.245);
    cyl(p, col, u, h - 0.309, v, 0.006, 0.044, 0.068, 7);
    ball(p, lit(0xffe6d1), u - 0.073, h + 0.162, v + 0.176, 0.032, 0.048, 0.023);
  }
  shade(p, x, z, 1, 1);
}
// Share the title flame with the stage and the phone without loading external artwork.
function flame(g, x, y, size) {
  g.save();
  g.translate(x - size * 0.5, y - size * 0.6);
  g.scale(size / 100, size / 100);
  for (const part of document.querySelectorAll('#intro .spark path')) {
    g.fillStyle = part.getAttribute('fill');
    g.fill(new Path2D(part.getAttribute('d')));
  }
  g.restore();
}

function streakPhone(hand) {
  const phone = group(hand, 0, 0.102, 0.073);
  box(phone, 0x161225, 0, 0, 0, 0.228, 0.38, 0.044);
  const display = texture(256, 448, (g) => {
    g.fillStyle = '#191226';
    g.fillRect(0, 0, 256, 448);
    g.fillStyle = '#5c4657';
    g.fillRect(92, 8, 72, 8);
    flame(g, 128, 115, 147);
    g.textAlign = 'center';
    g.fillStyle = '#fff6c7';
    g.font = '108px Russo';
    g.fillText('100', 128, 283);
    g.font = '45px Russo';
    g.fillStyle = '#ffab55';
    g.fillText('ДНЕЙ', 128, 344);
    g.fillStyle = '#81fff1';
    g.fillRect(80, 410, 96, 6);
  });
  card(phone, display, 0, 0, 0.023, 0.205, 0.353);
  // Fingers hook over the bezel while the display faces the player.
  for (let j = 0; j < 3; j++) ball(phone, 0x99523f, -0.116, -0.055 - 0.039 * j, 0.009, 0.024, 0.019, 0.037);
  ball(phone, 0x9f5940, 0.108, -0.121, 0.017, 0.029, 0.058, 0.034).rotation.z = -0.24;
  batch(phone);
  return phone;
}

function stage(p) {
  // Bulb-lined anniversary marquee over the DJ booth.
  const sign = texture(1024, 380, (g, w, h) => {
    g.translate(w / 2, h / 2 + 18);
    g.rotate(-0.055);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '344px Russo';
    g.lineJoin = 'round';
    g.strokeStyle = '#160b26';
    g.lineWidth = 48;
    g.strokeText('100', 0, 0);
    g.strokeStyle = '#fa2666';
    g.lineWidth = 31;
    g.strokeText('100', 0, 0);
    g.fillStyle = '#ffe155';
    g.fillText('100', 0, 0);
    g.strokeStyle = '#fff9dc';
    g.lineWidth = 8;
    g.strokeText('100', 0, 0);
    for (const side of [-1, 1]) flame(g, side * 391, -18, 176);
  });
  box(p, black, 0, 1.96, -8.85, 7.2, 3.15, 0.05);
  card(p, sign, 0, 2.55, -7.53, 4.64, 1.72);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 13; i++)
      ball(p, lit(i % 2 ? gold : cream), s * 2.11, 0.58 + 0.198 * i, -5.024, 0.042);
    for (let i = 0; i < 10; i++)
      ball(p, lit(i % 2 ? cream : gold), s * (0.111 + i * 0.21), 2.995, -5.024, 0.044);
    for (let i = 0; i < 2; i++)
      ring(p, lit(i ? pink : cyan), s * 2.51, 0.93 + i * 0.51, -5.54, i ? 0.146 : 0.24, 0.014);
    for (let i = 0; i < 6; i++)
      box(
        p,
        lit(i % 2 ? pink : cyan),
        s * (1.08 + i * 0.28),
        1.73,
        -7.74,
        0.046,
        2.44 - 0.22 * i,
        0.041,
      ).rotation.z = -s * 0.19;
    glow(p, s === 1 ? pink : cyan, 1.51 * s, 1.62, -5.21, 2.65, 0.34);
  }
  box(p, black, 0, 1, -5.82, 2.48, 1.04, 0.754);
  for (let i = 0; i < 19; i++) {
    const h = 0.15 + 0.54 * (0.5 + 0.5 * cos(i * 0.83));
    box(p, lit(i % 2 ? pink : cyan), (i - 9) * 0.118, 0.59 + h / 2, -5.429, 0.072, h, 0.046);
  }
  for (const s of [-1, 1]) cyl(p, 0xff78ae, 0.59 * s, 1.531, -5.78, 0.183, 0.187, 0.03);
  box(p, lit(cyan), 0, 0.469, -4.987, 6.33, 0.027, 0.05);
  box(p, lit(pink), 0, 0.205, -4.543, 2.19, 0.034, 0.04);
  for (const s of [-1, 1]) balloons(p, s * 3.37, -4.39, s + 2);
}
function mirrorBall(p) {
  const tex = texture(512, 256, (g) => {
    for (let j = 0; j < 16; j++)
      for (let i = 0; i < 32; i++) {
        g.fillStyle = ['#21e9ec', '#779cdc', '#442c6e', '#fff7d9', '#fc75b4', '#2cb3eb', '#9857de'][
          Math.floor(4000 * Math.abs(sin(i * 27 + j * 74))) % 7
        ];
        g.fillRect(i * 16, j * 16, 14, 14);
      }
  });
  const disco = mesh(
    p,
    new T.SphereGeometry(0.355, 32, 16),
    new T.MeshBasicMaterial({ map: tex, toneMapped: false }),
    0,
    3.17,
    -1.63,
  );
  cyl(p, black, 0, 3.68, -1.63, 0.02, 0.02, 0.38);
  glow(p, 0xff9beb, 0, 3.16, -1.63, 2.07, 0.24);
  const spark = glow(p, 0xffffff, -0.154, 3.29, -1.335, 0.48, 0.83);
  return (t) => {
    disco.rotation.y = t * 1.46;
    spark.material.opacity = 0.5 + 0.44 * cos(t * 5);
  };
}
// A rotating pool of colored reflections, projected only on the dining floor.
function danceLights(scene) {
  const lights = texture(1024, 1024, (g) => {
    for (let k = 0; k < 6; k++) {
      const count = 13 + 7 * k;
      for (let j = 0; j < count; j++) {
        const a = (tau * (j + k * 0.11)) / count;
        const r = 69 + 59 * k;
        const x = 512 + cos(a) * r,
          y = 512 + sin(a) * r;
        const color = ['#ff247a', '#22eee9', '#9266ff', '#ffeac3'][(j + k) % 4];
        const fill = g.createRadialGradient(x, y, 0, x, y, 17);
        fill.addColorStop(0, color);
        fill.addColorStop(0.4, color + '88');
        fill.addColorStop(1, color + '00');
        g.fillStyle = fill;
        g.fillRect(x - 17, y - 17, 34, 34);
      }
    }
  });
  const mat = new T.MeshBasicMaterial({
    map: lights,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
  });
  const floor = mesh(scene, new T.PlaneGeometry(9.8, 9.8), mat, 0, 0.009, 0);
  floor.rotation.x = -PI / 2;
  return (t, cold) => {
    floor.rotation.z = t * 0.34;
    mat.opacity = (0.27 + 0.05 * sin(t * 6.28)) * (1 - cold);
  };
}
function dessert(p) {
  const root = group(p);
  cyl(root, 0x861345, 0, 0.024, 0, 0.416, 0.395, 0.048, 40);
  cyl(root, 0xffc14b, 0, 0.058, 0, 0.422, 0.416, 0.024, 40);
  const lower = group(root),
    top = group(root),
    digits = group(root),
    scatter = crumbs(p);
  for (const [tier, y, r, h] of [
    [lower, 0.077, 0.348, 0.198],
    [top, 0.284, 0.253, 0.157],
  ]) {
    cyl(tier, 0xffc795, 0, y + h * 0.5, 0, r, r, h, 32);
    cyl(tier, 0xf23b68, 0, y + h * 0.41, 0, r + 0.003, r + 0.003, 0.039, 32);
    cyl(tier, 0xfff3e1, 0, y + h, 0, r + 0.009, r + 0.009, 0.048, 32);
    for (let i = 0; i < 22; i++) {
      const a = (tau * i) / 22;
      ball(tier, 0xffeff1, r * cos(a), y + h - 0.014, r * sin(a), 0.034, 0.031 + (i % 3) * 0.021, 0.033);
      if (i % 2 === 0)
        ball(tier, 0xfa204c, (r - 0.034) * cos(a), y + h + 0.049, (r - 0.034) * sin(a), 0.039, 0.053, 0.039);
    }
  }
  for (const x of [-0.16, 0, 0.16]) {
    cyl(digits, 0xefd5bf, x, 0.496, 0, 0.008, 0.008, 0.093);
    if (x < 0) {
      box(digits, lit(gold), x, 0.626, 0, 0.044, 0.207, 0.042);
      box(digits, lit(gold), x - 0.024, 0.691, 0, 0.087, 0.043, 0.042).rotation.z = 0.68;
    } else {
      ring(digits, lit(gold), x, 0.625, 0, 0.059, 0.021, 16).scale.y = 1.42;
    }
    cyl(digits, black, x, 0.744, 0, 0.005, 0.005, 0.044);
  }
  batch(digits);
  batch(top);
  batch(lower);
  batch(root);
  const flames = [-0.16, 0, 0.16].map((x) => {
    const flame = group(root, x, 0.807, 0);
    ball(flame, lit(0xff8023), 0, 0, 0, 0.03, 0.066, 0.03);
    ball(flame, lit(0xfffbcf), 0, -0.018, 0.013, 0.023, 0.037, 0.023);
    glow(flame, 0xffab34, 0, 0, 0.024, 0.45, 0.69);
    return flame;
  });
  return {
    root,
    lower,
    top,
    animate(t, clock) {
      digits.visible = t < candlesOff;
      // Each tier compresses against its base before the crumbs separate.
      for (const [tier, at, base] of [
        [top, hit, 0.284],
        [lower, smash, 0.077],
      ]) {
        const compression = step(t, at - 0.088, at);
        tier.visible = t < at;
        tier.scale.set(1 + 0.14 * compression, 1 - 0.48 * compression, 1 + 0.14 * compression);
        tier.position.y = base * (1 - tier.scale.y);
      }
      const squish = step(t, hit, hit + 0.07) - step(t, hit + 0.07, hit + 0.36);
      lower.scale.y -= squish * 0.17;
      lower.scale.x += squish * 0.11;
      lower.scale.z += squish * 0.11;
      scatter(t);
      for (const [i, f] of flames.entries()) {
        f.scale.y = (1 + 0.14 * sin(clock * 22 + i)) * (1 - step(t, 46.12 + i * 0.095, 46.35 + i * 0.094));
        f.rotation.z = 0.15 * cos(clock * 11 + i);
        f.visible = f.scale.y > 0.01;
      }
    },
  };
}
function confetti(p) {
  const geo = new T.PlaneGeometry(0.032, 0.064);
  const o = place(
    p,
    new T.InstancedMesh(geo, new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false }), 410),
  );
  const obj = new T.Object3D();
  const items = Array.from({ length: o.count }, (_, i) => {
    o.setColorAt(i, new T.Color(colors[i % 5]));
    return [Math.random(), Math.random(), Math.random(), Math.random()];
  });
  o.frustumCulled = false;
  return (t, atm) => {
    o.count = t > 42.25 ? 410 : 160;
    for (let i = 0; i < o.count; i++) {
      const [u, v, w, a] = items[i];
      const time = t - 42.25;
      if (i < 160) {
        obj.position.set(
          15 * (u - 0.5) + 0.36 * sin(w * 10 + atm),
          3.63 - ((atm * 0.45 + v * 3.61) % 3.61),
          8.7 * (w - 0.5),
        );
      } else {
        const s = i % 2 ? 1 : -1;
        obj.position.set(
          s * (1.88 - (1.5 + u * 2) * time * 0.64),
          Math.max(0.029, 1.11 + (2 + v * 2) * time - 1.72 * time * time),
          w * 4 - 1.6,
        );
      }
      obj.rotation.set(obj.position.y < 0.04 ? PI / 2 : a + atm * 4, 0, atm * 3 + a * 24);
      obj.updateMatrix();
      o.setMatrixAt(i, obj.matrix);
    }
    o.instanceMatrix.needsUpdate = true;
  };
}
export const tables = [
  [-3.58, -1.57],
  [3.58, -1.57],
  [-3.58, 1.57],
  [3.58, 1.57],
];
export function celebration(scene) {
  const map = buildFnafMap({ street: true }),
    hall = map.rooms.Dining_Area;
  map.lights.group.visible = false;
  for (const [key, room] of Object.entries(map.rooms)) {
    room.visible = ['Dining_Area', 'Show_Stage', 'Kitchen', 'Backstage', 'Pirate_Cove', 'Restrooms'].includes(
      key,
    );
  }
  for (const g of map.ceiling.children) {
    g.visible = g.name === 'Ceiling_Dining_Area' || g.name === 'Ceiling_Show_Stage';
    for (const o of g.children) o.visible = o.name.startsWith('CeilingSlab');
  }
  map.root.getObjectByName('Poster_Slots').visible = false;
  scene.add(map.root);
  const decor = group(scene);
  const dining = hall.children.filter(
    (o) =>
      o.isGroup &&
      o.children.some((q) => q.geometry?.type === 'BoxGeometry' && q.geometry.parameters.width === 2.65),
  );
  const cast = [];
  // Seat keys stay stable when a placeholder is removed from another table.
  const seats = { '1/0': 'Солистка', '1/1': 'Сова', '2/0': 'Кот', '2/1': 'Санта', '2/2': 'Куртка' };
  for (const [i, o] of dining.entries()) {
    if (i >= tables.length) {
      o.removeFromParent();
      continue;
    }
    const [x, z] = tables[i];
    o.position.set(x, 0, z);
    shade(decor, x, z, 5.2, 3.39);
    for (let j = 0; j < 6; j++) {
      const s = j < 3 ? -1 : 1,
        tx = x + ((j % 3) - 1) * 0.88;
      cyl(decor, j % 2 ? 0xf64059 : 0x455de9, tx - 0.21, 0.896, z + 0.28 * s, 0.049, 0.035, 0.162, 12);
      cyl(decor, cream, tx - 0.21, 0.975, z + 0.28 * s, 0.053, 0.052, 0.015);
      if ((i === 0 && j === 0) || (j + i * 2) % 6 === 1 || (i % 2 === 0 && j === 4)) continue;
      const guest = person(scene, cast.length + 1, 'guest', seats[i + '/' + j]);
      guest.root.position.set(tx, 0, z + s * 0.78);
      guest.root.rotation.y = j < 3 ? 0 : PI;
      cast.push(guest);
    }
  }
  const dj = person(scene, 11, 'dj');
  dj.root.position.set(0, 0.475, -6.28);
  stage(decor);
  for (const s of [-1, 1]) {
    card(decor, poster(s > 0), s * 5.52, 1.94, -4.825, 1.47, 1.84, false);
    card(decor, poster(s < 0), 0 + s * 0.8, 1.97, 4.82, 1.25, 1.61, false).rotation.y = PI;
    balloons(decor, 6.46 * s, 3.69, 2 + s);
    garland(decor, [-8.65, 3.64, s * 3.28], [0, 3.67, s * 3.28], 0.72, 26);
    garland(decor, [0, 3.67, s * 3.28], [8.65, 3.64, s * 3.28], 0.72, 26);
    garland(decor, [s * 7.8, 3.62, -4.7], [s * 7.8, 3.67, 4.76], 0.65, 28);
    garland(decor, [s * 8.65, 3.67, 0.06], [0, 3.7, -1.39], 0.58, 24);
  }
  // A hinged leaf on each of the existing doorways.
  const kitchen = group(scene, 8.57, 0, 5);
  for (const obj of [...map.rooms.Kitchen.children]) {
    if (obj.position.x === 7.85 && obj.position.z === 5) kitchen.attach(obj);
  }
  const door = group(scene, -9, 0, -3.36);
  box(door, 0x254561, 0, 1.306, 0.765, 0.115, 2.61, 1.535);
  box(door, 0x1d2233, 0.04, 0.23, 0.76, 0.06, 0.41, 1.4);
  box(door, 0xffb12e, 0.09, 1, 0.19, 0.09, 0.081, 0.27).position.z = 1.29;
  const label = texture(512, 128, (g) => {
    g.fillStyle = '#201738';
    g.fillRect(0, 0, 512, 128);
    g.fillStyle = '#ffe492';
    g.font = '62px Russo';
    g.textAlign = 'center';
    g.fillText('ПОДСОБКА', 256, 87);
  });
  card(door, label, 0.078, 1.64, 0.763, 0.984, 0.246).rotation.y = PI / 2;
  const server = person(scene, 22, 'server', 'Нектар'),
    cake = dessert(scene),
    phone = streakPhone(server.hand);
  cyl(decor, 0x241833, 0, 0.405, 0, 0.079, 0.09, 0.774);
  cyl(decor, 0x271d41, 0, 0.042, 0, 0.38, 0.41, 0.076, 24);
  cyl(decor, 0xfb3866, 0, 0.764, 0, 0.54, 0.54, 0.134, 32);
  cyl(decor, 0xffe0b9, 0, 0.844, 0, 0.544, 0.544, 0.028, 32);
  shade(decor, 0, 0, 2, 1.66);
  batch(decor, true);
  for (const parent of [hall, map.rooms.Kitchen, map.rooms.Show_Stage, map.rooms.Backstage])
    batch(parent, true);
  const sparkle = mirrorBall(scene),
    floor = danceLights(scene);
  const flecks = confetti(scene);
  // The host takes the clear aisle past the tables before returning with the cake.
  const toKitchen = new T.CatmullRomCurve3(
    [
      [0.55, 1.29],
      [1.24, 2.64],
      [1.97, 3.43],
      [4.96, 3.45],
      [5.73, 2.93],
      [6.54, 2.76],
      [7.56, 3.15],
      [7.85, 4.45],
      [7.85, 5.94],
    ].map(([x, z]) => V(x, 0, z)),
  );
  const path = new T.CatmullRomCurve3(
    [
      [7.85, 5.94],
      [7.85, 4.38],
      [7.31, 3.15],
      [6.31, 1.2],
      [5.52, 0.19],
      [4.72, 0.025],
      [1.055, 0],
    ].map(([x, z]) => V(x, 0, z)),
  );
  const hemi = place(scene, new T.HemisphereLight(0xf7d8ff, 0xb772a4, 0.83));
  function lamp(color, x, y, z, dist) {
    return place(scene, new T.PointLight(color, 1, dist, 1.65), x, y, z);
  }
  const left = lamp(0xff285c, -3.75, 2.61, -0.32, 8.6);
  const right = lamp(0x26dbff, 3.92, 2.79, -0.17, 8.9);
  const back = lamp(0xa151ff, -0.68, 2.65, -5.46, 7);
  const fill = lamp(0xffc785, 0, 2.96, 2.68, 10);
  const main = lamp(0xffd195, 0, 2.67, 0, 6);
  const rim = lamp(0x40a9ff, -9.55, 1.91, -2.6, 6);
  function move(t, atm, talk, grek, player) {
    const chaos = step(t, finale, finale + 0.45);
    const pulse = Math.pow(0.5 + 0.5 * cos(((t - down(0)) * tau) / beatLength), 3);
    const cold = step(t, 45.65, 46.26),
      shock = step(t, 46, 46.48);
    const cheer = step(t, 32.4, 39) * (1 - shock);
    const beat = sin(atm * 12.56);
    sparkle(atm);
    floor(atm + Math.max(0, t - finale) * 1.57, cold - chaos);
    flecks(t, atm);
    for (const [i, c] of cast.entries()) {
      if (t > smash + 1.1) break;
      const pos = c.root.position;
      // The reverse angle is shot from the empty seat next to this guest.
      c.root.visible = !(
        (t >= 43.36 && t < 45.81 && pos.z > 2 && pos.x < 0) ||
        (t >= 37.54 && t < 41.65 && pos.z > 0 && pos.x > 0) ||
        (t >= down(5) && t < down(8) && pos.z > -1 && pos.z < 0 && pos.x > 0)
      );

      const theta = Math.atan2(grek.x - pos.x, grek.z - pos.z) - c.root.rotation.y;
      const look = clamp(Math.atan2(sin(theta), cos(theta)), -1.22, 1.22);
      c.move(atm, {
        cheer,
        shock,
        panic: step(t, hit - 0.15 + 0.08 * (i % 5), hit + 0.38 + 0.08 * (i % 5)),
        look: mix((i % 2 ? 1 : -1) * 0.36 * (1 - cheer), look * (1 - 0.53 * chaos), shock),
        talk: talk === 'Все' ? Math.abs(sin(atm * 18)) : 0,
      });
    }
    dj.move(atm, { cheer: 0.45 * (1 - shock), shock, panic: step(t, hit, hit + 0.34) });
    const enter = step(t, 28.05, 28.78) - step(t, 30.08, 30.87);
    kitchen.rotation.y = -1.63 * (enter + step(t, 31.4, 32.24) - step(t, 33.75, 35));
    door.rotation.y =
      1.68 * (step(t, 46.55, 46.81) - step(t, 78, 79.6)) +
      0.18 * sin((t - 46.81) * 14) * Math.exp(-Math.max(0, t - 46.81) * 2.3) * step(t, 46.63, 46.83);
    server.root.visible = true;
    const speaking = talk === 'Нектар' || talk === 'Все' ? Math.abs(sin(atm * 18)) : 0;
    const inHall = t < 31.25;
    cake.root.visible = !inHall;
    phone.visible = t < 7.8;
    if (inHall) {
      const walk = clamp((t - 24.63) / 5.72, 0, 1);
      const pos = toKitchen.getPointAt(walk),
        dir = toKitchen.getTangentAt(walk);
      const yaw = Math.atan2(player.x - pos.x, player.z - pos.z);
      const facing = mix(-0.21, Math.atan2(dir.x, dir.z), step(t, 24, 24.92));
      const turn = step(t, 30.28, 31.24);
      const look = clamp(Math.atan2(sin(yaw - facing), cos(yaw - facing)), -0.98, 0.98);
      const showPhone = step(t, 0.93, 1.92) - step(t, 6.74, 7.79);
      server.root.position.copy(pos);
      server.root.rotation.y = mix(facing, -PI, turn);
      server.move(atm, {
        walk: step(t, 24.6, 24.94) - step(t, 29.94, 30.44),
        showPhone,
        talk: speaking,
        look: look * (1 - step(t, 24, 24.86)) - 0.72 * (step(t, 27.28, 27.7) - step(t, 28.35, 28.79)),
      });
      phone.rotation.set(-0.09, 0.06, -0.08 + 0.04 * sin(atm * 4));
      phone.scale.setScalar(Math.min(1, showPhone * 3.1));
    } else {
      const walk = clamp((t - 31.73) / 8.4, 0, 1);
      const stop = step(t, 39.85, 40.22),
        lay = step(t, 40.28, 41.85),
        stand = step(t, 41.95, 42.86);
      const pos = path.getPointAt(walk),
        forward = path.getTangentAt(walk);
      pos.x += 0.25 * stand - (lay - stand) * 0.154;
      const retreat = step(t, down(10), hit + 0.24);
      pos.x += retreat * 0.501;
      pos.z -= retreat * 0.88;
      server.root.position.copy(pos);
      server.root.rotation.y = Math.atan2(forward.x, forward.z) + 0.54 * stand;
      server.move(atm, {
        walk: 1 - stop,
        panic: step(t, hit, hit + 0.31) * 0.84,
        look:
          -0.81 * (step(t, 33.28, 34.15) - step(t, 36.82, 37.6)) +
          0.57 * (step(t, 37.31, 38.07) - step(t, 39.38, 40.68)),
        bend: (lay - stand) * 0.84,
        carry: 1 - stand,
        cheer: cheer * stand,
        shock,
        talk: speaking,
      });
      cake.root.position.copy(pos).addScaledVector(forward, 0.474);
      cake.root.position.lerp(V(0, 0, 0), lay);
      cake.root.position.y = mix(server.pelvis.position.y + 0.213, 0.861, lay);
      cake.root.rotation.y = -PI * (1 - 0.67 * step(t, 36.56, 37.94) - 0.33 * step(t, 37.94, 40.9));
      server.support(cake.root, 1 - stand);
    }
    cake.animate(t, atm);
    hemi.intensity = mix(0.91, 0.28, cold);
    left.intensity = (14 + beat * 1.65) * (1 - 0.77 * cold);
    right.intensity = (14 - beat * 2) * (1 - 0.92 * cold);
    back.intensity = 13 - 9 * cold;
    fill.intensity = 11 - 10 * cold;
    rim.intensity = 2 + 24 * cold;
    if (t < 45.68) {
      main.position.copy(cake.root.position).add(V(-0.33, 1.23, t < 37.54 ? -1.02 : 0.93));
      if (inHall) main.position.set(0.06, 2.86, 2.78);
      main.intensity = 8.5;
    } else {
      main.position.set(-5.68, 2.54, -2.14);
      main.color.setHex(0xffaa83);
      main.intensity = step(t, 46.19, 46.89) * 6;
    }
    const reply = step(t, 66.82, 66.94) - step(t, 70.28, 70.48);
    if (reply) {
      fill.intensity += reply * 9.1;
      right.intensity += reply * 5.2;
    }
    if (t < 45.68) main.color.setHex(0xffd195);
    if (chaos) {
      hemi.intensity += 0.55 * chaos;
      left.intensity += chaos * (7 + 6 * pulse);
      right.intensity += chaos * (10 - 4 * pulse);
      fill.intensity += chaos * 6;
      back.intensity += chaos * (6 + 5 * pulse);
      rim.intensity -= chaos * 15;
      main.position.set(grek.x + 0.97, 2.83, grek.z + 1.22);
      main.color.setHex(0xffd6a2);
      main.intensity = 6 + chaos * (2.3 + 2 * pulse);
    }
  }
  return {
    move,
    server,
    cake,
    phone,
    cast,
    dj,
    map,
    decor,
    lamps: [left, right, back, fill, main, rim],
    hemi,
  };
}
