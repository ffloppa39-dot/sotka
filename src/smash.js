import * as T from 'three';
import { group, ball, box, ring, lit, batch, place, step, sin, cos, PI, mix } from './props.js';
import { hit, candlesOff, smash } from './cues.js';

// Every fragment uses absolute show time, so reverse seeks, pause and replay are exact.
export function crumbs(scene) {
  const pieces = group(scene);
  const drops = place(
    pieces,
    new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshPhongMaterial({ flatShading: true }), 184),
  );
  drops.frustumCulled = false;
  const transform = new T.Object3D();
  const layers = [0xffedda, 0xff5781, 0xef2151, 0xffbc74, 0xfff4e3];
  const color = new T.Color();
  const shots = Array.from({ length: drops.count }, (_, i) => {
    drops.setColorAt(i, color.setHex(layers[i % layers.length]));
    return projectile(i);
  });
  function projectile(i) {
    const top = i % 2 === 0;
    const r = 0.025 + 0.04 * (0.5 + 0.5 * sin(7.75 * i));
    const height = top ? 1.274 : 1.063;
    const v = 2.3 + 2.65 * (0.5 + 0.5 * cos(13.171 * i));
    const angle = i * 2.39996;
    const reach = 0.85 + 2.25 * (0.5 + 0.5 * sin(45.38 * i));
    const duration = (v + Math.sqrt(v * v + 19.62 * (height - r))) / 9.81;
    return { r, angle, height, v, duration, reach, at: top ? hit : smash };
  }
  function toss(o, k, time, chunk) {
    const t = Math.max(0, time - k.at),
      d = Math.min(k.duration, t);
    const contact = t > k.duration;
    const bounce = Math.min(Math.max(0, t - k.duration), 0.25);
    const distance = (k.digit ? 0 : 0.118) + k.reach * (d / k.duration + 0.41 * bounce);
    const y = k.height + k.v * d - 4.905 * d * d + 4.905 * bounce * (0.25 - bounce);
    o.position.set((k.originX ?? 0) + distance * cos(k.angle), y, distance * sin(k.angle));
    const spin = 7 * (d + bounce);
    o.rotation.set(spin, spin * 1.21 + (k.digit ? 0 : k.angle), spin * 1.61);
    if (!chunk) {
      const s = t > 0 ? k.r : 0;
      o.scale.set(s * 1.3, s, s);
      if (contact && bounce === 0.25) {
        o.rotation.set(0, k.angle, 0);
        o.scale.set(s * 1.75, s * 0.36, s * 1.31);
        o.position.y = s * 0.32 + 0.006;
      }
    }
  }
  const chunks = Array.from({ length: 16 }, (_, i) => {
    const o = group(pieces);
    if (i < 3) {
      if (i === 0) {
        box(o, lit(0xffce44), 0, 0, 0, 0.044, 0.207, 0.042);
        box(o, lit(0xffce44), -0.024, 0.066, 0, 0.087, 0.043, 0.042).rotation.z = 0.68;
      } else ring(o, lit(0xffce44), 0, 0, 0, 0.059, 0.021, 12).scale.y = 1.42;
    } else {
      box(o, 0xffb86f, 0, 0, 0, 0.157, 0.122, 0.124);
      box(o, 0xff316a, 0, -0.012, 0, 0.163, 0.022, 0.127);
      box(o, 0xfff4dd, 0, 0.064, 0, 0.166, 0.032, 0.134);
      ball(o, 0xfa3058, 0.031, 0.086, 0, 0.031, 0.041, 0.031);
    }
    batch(o);
    const k = projectile(300 + i);
    if (i < 3) {
      k.digit = true;
      k.at = candlesOff;
      k.originX = 0.16 * (i - 1);
      k.angle = [2.22, -1.33, 0.58][i];
      k.height = 1.487;
      k.v = 2.28 + 0.62 * i;
      k.reach = 2.21 + 0.23 * i;
    }
    k.r = 0.09;
    k.duration = (k.v + Math.sqrt(k.v * k.v + 19.62 * (k.height - k.r))) / 9.81;
    return { o, k };
  });
  const mess = group(pieces, 0, 0.937, 0);
  for (let i = 0; i < 36; i++) {
    const a = i * 2.4,
      d = 0.34 * Math.sqrt(i / 36);
    ball(
      mess,
      layers[i % 5],
      cos(a) * d,
      0.016,
      sin(a) * d,
      0.06 + 0.043 * (i % 2),
      0.034 + (i % 3) * 0.016,
      0.084,
    );
  }
  batch(mess);
  return (time) => {
    pieces.visible = time >= candlesOff;
    if (!pieces.visible) return;
    mess.visible = time >= smash;
    mess.scale.y = mix(0.24, 1, step(time, smash, smash + 0.16));
    shots.forEach((k, i) => {
      toss(transform, k, time, false);
      transform.updateMatrix();
      drops.setMatrixAt(i, transform.matrix);
    });
    drops.instanceMatrix.needsUpdate = true;
    for (const { o, k } of chunks) {
      o.visible = time >= k.at;
      if (o.visible) toss(o, k, time, true);
    }
  };
}
