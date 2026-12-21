import { stageClown, pigeon } from './guestOfHonor.js';
import { person } from './guests.js';
import {
  V,
  group,
  box,
  ball,
  cyl,
  ring,
  rod,
  glow,
  batch,
  shade,
  lit,
  card,
  texture,
  step,
  mix,
  sin,
  cos,
  PI,
  clamp,
} from './props.js';
import { threshold, shots, salvo, swings, impact, jackpot, reunion } from './endingCues.js';

const ink = 0x170e2b,
  teal = 0x07bac3,
  pink = 0xff2861,
  gold = 0xffc344,
  white = 0xfff1cf;
const up = V(0, 1, 0),
  sides = [-1, 1];
const deck = 0.48,
  rail = -3.97;
const smooth = (t, start, peak, end) => step(t, start, peak) - step(t, peak, end);
const kick = (t, beats, decay = 17) =>
  beats.reduce((v, at) => v + (t >= at ? Math.exp((at - t) * decay) : 0), 0);

// Props have a pair of grip points in their own moving coordinate system.
function launcher(parent) {
  const g = group(parent),
    dark = 0x201b36,
    steel = 0x4b466b,
    wood = 0xd7632f;
  const barrel = (c, z, r, l, y = 0) => (cyl(g, c, 0, y, z, r, r, l, 10).rotation.x = PI / 2);
  box(g, wood, 0, -0.036, -0.24, 0.093, 0.114, 0.295).rotation.x = -0.19;
  box(g, dark, 0, -0.06, -0.395, 0.102, 0.191, 0.042);
  box(g, dark, 0, 0, -0.01, 0.128, 0.16, 0.431);
  box(g, steel, 0, 0.078, 0.008, 0.116, 0.052, 0.367);
  box(g, wood, 0, -0.119, -0.063, 0.069, 0.186, 0.084).rotation.x = 0.28;
  for (let j = 0; j < 6; j++) {
    const angle = 0.088 * j;
    box(g, dark, 0, -0.088 - 0.053 * j, 0.105 + 0.004 * j * j, 0.092, 0.081, 0.137).rotation.x = -angle;
    for (const s of sides)
      box(g, steel, 0.047 * s, -0.088 - 0.053 * j, 0.105 + 0.004 * j * j, 0.007, 0.069, 0.017).rotation.x =
        -angle;
  }
  box(g, lit(gold), 0, -0.34, 0.185, 0.096, 0.036, 0.142).rotation.x = -0.39;
  box(g, wood, 0, 0, 0.312, 0.124, 0.121, 0.247);
  for (let i = 0; i < 5; i++) box(g, 0x74294a, 0, 0.006, 0.21 + 0.042 * i, 0.135, 0.066, 0.014);
  barrel(steel, 0.532, 0.039, 0.331);
  barrel(dark, 0.413, 0.026, 0.384, 0.082);
  barrel(teal, 0.482, 0.054, 0.092);
  barrel(dark, 0.699, 0.066, 0.119);
  barrel(0xff6e18, 0.748, 0.069, 0.052);
  barrel(ink, 0.776, 0.047, 0.012);
  box(g, dark, 0, 0.051, 0.613, 0.041, 0.19, 0.043);
  box(g, lit(gold), 0, 0.168, 0.613, 0.021, 0.049, 0.024);
  box(g, dark, 0, 0.12, -0.12, 0.094, 0.05, 0.072);
  for (const s of sides) {
    ball(g, lit(0xf4fffd), s * 0.067, 0.006, 0.003, 0.008, 0.032, 0.051);
    ball(g, lit(0xf4fffd), s * 0.068, 0.039, 0.036, 0.008, 0.021, 0.021);
    ball(g, lit(0x53ffea), s * 0.07, 0.037, -0.017, 0.006, 0.043, 0.018).rotation.x = -0.72;
    for (const z of [-0.158, 0.161]) ball(g, steel, s * 0.066, 0.011, z, 0.01);
  }
  batch(g);
  const flash = group(g, 0, 0, 0.8);
  for (let j = 0; j < 8; j++) {
    const a = (PI * j) / 4;
    const ray = group(flash);
    ray.rotation.z = a;
    cyl(ray, lit(j % 2 ? gold : white), 0, 0.166, 0.047, 0.001, 0.057, 0.31, 4).rotation.x = 0.57;
  }
  const flare = glow(flash, 0xffc055, 0, 0, 0.12, 1.35, 0.86);
  return {
    g,
    rear: group(g, 0, -0.128, -0.056),
    front: group(g, 0, -0.071, 0.32),
    muzzle: group(g, 0, 0, 0.8),
    shoot(power) {
      flash.visible = power > 0.026;
      flash.scale.setScalar(0.23 + power);
      flare.material.opacity = power;
    },
  };
}

function bat(parent, color) {
  const g = group(parent);
  cyl(g, 0xfbb661, 0, 0.337, 0, 0.081, 0.028, 0.924, 12);
  ball(g, 0xffc473, 0, 0.791, 0, 0.081, 0.047, 0.081);
  cyl(g, ink, 0, 0, 0, 0.042, 0.036, 0.287, 10);
  for (let i = 0; i < 6; i++) cyl(g, color, 0, -0.116 + 0.047 * i, 0, 0.044, 0.043, 0.017);
  cyl(g, ink, 0, -0.148, 0, 0.054, 0.054, 0.038);
  for (const [y, r] of [
    [0.494, 0.069],
    [0.68, 0.078],
  ])
    cyl(g, color, 0, y, 0, r, r, 0.059);
  cyl(g, lit(white), 0, 0.55, 0, 0.071, 0.071, 0.023);
  batch(g);
  return { g, low: group(g, 0, -0.062, 0), high: group(g, 0, 0.089, 0), tip: group(g, 0, 0.77, 0) };
}
function batter(actor, prop, s, t) {
  const hits = swings.filter((_, i) => s === (i % 2 ? 1 : -1));
  let wind = 0,
    drive = 0,
    follow = 0;
  for (const at of hits) {
    const d = t - at;
    wind += smooth(d, -0.97, -0.35, -0.09);
    drive += step(d, -0.315, 0) - step(d, 0.153, 0.68);
    follow += smooth(d, 0, 0.113, 0.48);
  }
  const twist = drive + 0.27 * follow;
  const bob = 0.04 * sin(t * 6.28 + s);
  actor.root.position.set(s * (1.46 + 0.059 * wind - 0.093 * twist), deck, rail + 0.11);
  actor.root.rotation.y = -s * (0.82 + 0.46 * twist - 0.32 * wind);
  actor.move(t, { bend: 0.12 + 0.18 * wind + 0.21 * twist, look: -s * 0.43 });
  actor.body.rotation.z = s * (0.17 * wind - 0.24 * twist);
  actor.head.rotation.y = -s * (0.25 - 0.31 * drive);
  const a = 0.394 - 1.144 * wind + 1.286 * drive + 0.22 * follow;
  prop.g.position.set(
    s * (1.18 + 0.28 * wind - 0.32 * drive),
    1.64 + bob + 0.28 * wind - 0.048 * follow,
    rail + 0.32 - 0.23 * drive,
  );
  prop.g.quaternion.setFromUnitVectors(up, V(-s * sin(a), cos(a), 0.36 - 0.32 * twist).normalize());
  actor.hold(...(s < 0 ? [prop.low, prop.high] : [prop.high, prop.low]));
}

function ghost(p) {
  const g = group(p);
  const pale = lit(0xb7fff9);
  ball(g, pale, 0, 0, 0, 0.178, 0.257, 0.148);
  for (let j = -1; j < 2; j++) ball(g, pale, j * 0.112, -0.168, 0.002, 0.073, 0.128, 0.115);
  ball(g, lit(white), 0, 0.194, 0, 0.228, 0.226, 0.202);
  for (const s of sides) {
    ball(g, lit(s < 0 ? pink : teal), s * 0.236, 0.21, 0, 0.094, 0.123, 0.127, true);
    ball(g, ink, s * 0.075, 0.24, 0.192, 0.018, 0.045, 0.016);
    for (let i = 0; i < 3; i++)
      ball(
        g,
        lit(white),
        s * (0.231 + 0.045 * i),
        -0.05 + 0.069 * i,
        0,
        0.121 + 0.032 * i,
        0.041,
        0.073,
      ).rotation.z = s * 0.45;
  }
  ball(g, lit(pink), 0, 0.162, 0.208, 0.059);
  ring(g, lit(0xffdf55), 0, 0.51, 0, 0.197, 0.018, 16).rotation.x = PI / 2;
  glow(g, 0x83ffe9, 0, 0.12, -0.23, 1.72, 0.54);
  batch(g);
  return g;
}

function clown(parent) {
  const hanger = group(parent, 0, 3.57, rail);
  const { actor, root, j, hat, shadow } = stageClown(hanger);
  shadow.visible = false;
  const spirit = ghost(parent);
  const loose = group(parent);
  const hammer = j.mallet.clone();
  hammer.position.set(0, -0.66, 0);
  hammer.rotation.set(0, 0, 0);
  loose.add(hammer);
  const release = V();
  const tumble = loose.quaternion.clone();
  const floor = shade(parent, -0.77, rail, 1.7, 1.26, deck + 0.014);
  const crosses = group(j.head),
    sad = group(j.head),
    rig = group(hanger);
  for (const s of sides) {
    for (const r of sides)
      box(crosses, lit(0xffef9d), s * 0.104, 0.116, 0.31, 0.026, 0.135, 0.016).rotation.z = (r * PI) / 4;
    ball(sad, lit(0x62edff), s * 0.137, 0.001, 0.295, 0.021, 0.078, 0.02);
    ball(sad, lit(0x9dfcff), s * 0.137, -0.074, 0.296, 0.029, 0.039, 0.025);
    // The circus harness splits well above the hat and clips to the costume shoulders.
    rod(rig, 0xe8a450, [0, -0.22, 0.008], [s * 0.414, -0.62, 0.035], 0.025);
    rod(rig, 0xffd072, [s * 0.414, -0.62, 0.035], [s * 0.321, -1.53, 0.035], 0.027);
    ring(rig, 0xffcf54, s * 0.32, -1.52, 0.04, 0.061, 0.018);
    for (let i = 0; i < 14; i++) {
      const y = i * 0.062;
      cyl(rig, 0x8b5037, s * (0.412 - y * 0.102), -0.64 - y, 0.036, 0.031, 0.031, 0.016, 8).rotation.z = 0.31;
    }
  }
  rod(rig, 0xffc775, [0, 0.04, 0], [0, -0.25, 0], 0.033);
  for (let i = 0; i < 3; i++) cyl(rig, 0xb87331, 0, -0.172 - 0.027 * i, 0, 0.064, 0.064, 0.024);
  ring(rig, 0xffc63a, 0, -0.064, 0, 0.073, 0.022);
  ball(sad, 0xffe5ce, 0, -0.131, 0.14, 0.204, 0.137, 0.156);
  for (let k = -4; k < 4; k++) {
    const point = (i) => [i * 0.032, -0.074 - 0.004 * i * i, 0.302 - 0.002 * i * i];
    rod(sad, 0x801438, point(k), point(k + 1), 0.019);
  }
  batch(rig);
  batch(sad);
  batch(crosses);
  function pose(t) {
    const hanging = t >= reunion,
      dead = t >= impact && !hanging;
    actor.update(0);
    j.mallet.visible = t < impact;
    loose.visible = dead && t < 15.5;
    j.mallet.rotation.x = 1.25;
    j.jaw.visible = !hanging;
    j.grin.forEach((o) => (o.visible = !hanging));
    j.rightLid.visible = !dead && !hanging;
    j.eyeLeft.visible = j.eyeRight.visible = !dead;
    crosses.visible = dead;
    rig.visible = sad.visible = hanging;
    spirit.visible = t >= 15.8 && t < 18.35;
    floor.visible = !hanging;
    root.scale.setScalar(hanging ? 0.724 : 0.859);
    j.browLeft.rotation.z = hanging ? 0.48 : -0.38;
    j.browRight.rotation.z = hanging ? -0.48 : 0.26;
    j.browLeft.position.y = hanging ? 0.22 : 0.205;
    j.browRight.position.y = hanging ? 0.218 : 0.242;
    if (!hanging) {
      const drop = step(t, impact, 15.16);
      const bounce = Math.max(0, t - 15.16);
      const hit = smooth(t, impact, impact + 0.18, 15.1);
      const gasp = step(t, 12.3, 13.91) * (1 - drop);
      hanger.rotation.z = 0;
      root.position.set(
        -0.75 - 0.136 * drop,
        deck - 3.57 + 0.382 * drop + 0.073 * Math.abs(sin(bounce * 16)) * Math.exp(-bounce * 4),
        0,
      );
      root.rotation.set(
        0,
        0.95 - 0.83 * drop,
        1.59 * drop + 0.035 * Math.sin(16 * bounce) * Math.exp(-bounce * 4),
        'ZXY',
      );
      j.torso.rotation.x = 0.145 - 0.32 * hit;
      j.head.rotation.set(-0.12 - 0.35 * hit, 0.168 - 0.1 * drop, -0.13 + 0.24 * gasp);
      j.jaw.rotation.x = 0.135 + 0.58 * gasp;
      j.leftArm.arm.rotation.set(-0.2 - 0.88 * gasp, 0, -0.26 - 0.79 * hit);
      j.rightArm.arm.rotation.set(
        -0.66 + 0.21 * sin(Math.min(t, impact) * 4) - 0.49 * gasp + 0.41 * drop,
        0,
        0.46 + hit - 0.55 * drop,
      );
      j.rightArm.elbow.rotation.x = -0.69;
      if (loose.visible) {
        const dt = t - impact;
        loose.position.copy(release);
        loose.position.x += dt * 2.31;
        loose.position.y += dt * (1.14 - 4.91 * dt);
        loose.position.z += dt * 1.27;
        loose.quaternion.copy(tumble);
        loose.rotateZ(-dt * 8);
      }
      floor.position.x = -0.75 - 1.06 * drop;
      floor.scale.x = 1 + 1.1 * drop;
      hat.rotation.z = -0.25 - 0.15 * hit;
      const rise = step(t, 15.8, 18.35);
      spirit.position.set(-1.97 + 0.61 * rise + 0.099 * sin(t * 7), 0.86 + 2.57 * rise, rail + 0.035);
      spirit.scale.setScalar(step(t, 15.79, 16.31) * (1 - step(t, 17.99, 18.35)));
      spirit.rotation.z = 0.17 * sin(t * 8);
      return;
    }
    let swing = 0;
    for (const [i, at] of swings.entries())
      if (t > at) {
        const dt = t - at;
        swing += (i % 2 ? -1 : 1) * 0.273 * sin(dt * 3.61) * Math.exp(-1.38 * dt);
      }
    hanger.rotation.z = swing;
    root.position.set(0, -2.625, 0);
    root.rotation.set(0, 0.087 * sin(t * 3), 0.24 * swing);
    j.torso.rotation.x = 0.116;
    j.head.rotation.set(0.142 + 0.11 * cos(t * 4), -0.097, -0.21 + 1.42 * swing);
    j.leftArm.arm.rotation.set(0.16, 0, -0.32 - 1.68 * swing);
    j.rightArm.arm.rotation.set(0.16, 0, 0.32 - 1.68 * swing);
    j.leftLeg.leg.rotation.z = 0.09 - swing;
    j.rightLeg.leg.rotation.z = -0.09 - swing;
    j.leftLeg.knee.rotation.x = 0.24 + 0.22 * sin(t * 3.44);
    j.rightLeg.knee.rotation.x = 0.32 - 0.16 * sin(t * 3.44);
    hat.rotation.z = -0.48 - 0.48 * swing;
  }
  pose(impact);
  j.mallet.localToWorld(release.set(0, 0.66, 0));
  j.mallet.getWorldQuaternion(tumble);
  return { pose, root, hanger, spirit };
}

// A packet of sweets scatters on each impact. The last hit of the close-up releases the coin.
function prizes(parent) {
  const g = group(parent);
  const sweets = Array.from({ length: 26 }, (_, i) => {
    const p = group(g),
      col = [pink, gold, teal, 0xb778fd, 0xf58621][i % 5];
    ball(p, col, 0, 0, 0, 0.049, 0.044, 0.041);
    for (const s of sides)
      cyl(p, lit(col), s * 0.06, 0, 0, 0.042, 0.008, 0.055, 5).rotation.z = (-s * PI) / 2;
    cyl(p, lit(white), 0, 0, 0, 0.047, 0.047, 0.019, 8).rotation.z = PI / 2;
    batch(p);
    return p;
  });
  const token = group(g);
  cyl(token, 0xffa03a, 0, 0, 0, 0.253, 0.253, 0.056, 28).rotation.x = PI / 2;
  const art = texture(512, 512, (c) => {
    c.fillStyle = '#ffcd36';
    c.beginPath();
    c.arc(256, 256, 250, 0, 2 * PI);
    c.fill();
    c.lineWidth = 19;
    c.strokeStyle = '#fff8bc';
    c.stroke();
    c.lineWidth = 8;
    c.strokeStyle = '#f28e26';
    c.beginPath();
    c.arc(256, 256, 206, 0, 2 * PI);
    c.stroke();
    c.font = '156px Russo';
    c.textAlign = 'center';
    c.fillStyle = '#9f4023';
    c.fillText('100р', 256, 310, 389);
    for (const k of [-1, 1]) {
      c.fillStyle = '#fff7ad';
      c.fillRect(216, 251 + k * 141, 80, 16);
    }
  });
  for (const s of sides) card(token, art, 0, 0, s * 0.03, 0.51, 0.51).rotation.y = s < 0 ? PI : 0;
  glow(token, 0xffbd36, 0, 0, -0.1, 1.21, 0.77);
  return (t) => {
    const n = swings.filter((at) => t >= at).length;
    const age = t - swings[n - 1];
    g.visible = n > 0;
    if (!n) return;
    for (const [i, p] of sweets.entries()) {
      const a = i * 9.445 + n * 3.11 + i * 0.51,
        d = age - 0.014 * (i % 4);
      p.visible = d >= 0 && d < 1.26;
      if (!p.visible) continue;
      p.position.set(
        (n % 2 ? -0.19 : 0.19) + cos(a) * d * (1.28 + 0.182 * (i % 8)),
        1.67 + (0.33 + 0.37 * (i % 9)) * d - 4.65 * d * d,
        rail + 0.189 + d * (0.19 + 1.11 * Math.abs(sin(a))),
      );
      p.rotation.set(d * 9 + i, a + d * 7, d * 12);
      p.scale.setScalar(1 - step(d, 0.77, 1.1));
      if (p.position.y < 0.52) p.visible = false;
    }
    const d = t - jackpot;
    token.visible = d >= 0 && d < 1.76;
    token.position.set(0.18 - 0.6 * d, 1.61 + 2.42 * d - 1.81 * d * d, rail + 0.36 + 1.84 * d);
    token.rotation.set(-0.08, PI * 2 * step(d, 0, 0.47) + 0.13 * sin(4 * d), 0.122 * sin(d * 6));
    token.scale.setScalar(step(d, 0, 0.14) * (1 - step(d, 1.38, 1.76)));
  };
}

function birds(parent, weapon) {
  const flock = shots.map(() => pigeon(parent, true));
  const start = V(),
    end = V();
  // Muzzle position is sampled at launch, not dragged along by the subsequent recoil.
  const emit = shots.map(() => V());
  const point = (p, i, age) => {
    const duration = impact - salvo - 0.087 * i;
    const portion = clamp(age / duration, 0, 1);
    const u = portion + 0.122 * sin(PI * portion);
    const s = i % 2 ? -1 : 1;
    const arc = sin(PI * u);
    p.copy(emit[i]).lerp(V(-0.63 + 0.11 * (i % 3), 1.81 + 0.14 * (i % 4), rail + 0.23 * s), u);
    p.y += arc * (0.063 + 0.48 * cos(i * 2.47));
    p.z += arc * s * (0.081 + 0.093 * i);
    const turn = Math.max(0, age - duration);
    p.x += turn * (-1.52 + cos(i * 5) * 2.4);
    p.z += turn * (1.05 + 2.24 * sin(2.53 * i));
    p.y += turn * (2.27 + 0.56 * (i % 3));
  };
  const feathers = Array.from({ length: 55 }, (_, i) =>
    ball(parent, lit(i % 3 ? 0xfffdeb : 0xd7e7ff), 0, 0, 0, 0.032, 0.092, 0.012, true),
  );
  function show(t) {
    flock.forEach((b, i) => {
      const age = t - shots[i];
      b.root.visible = age >= 0 && age < 2.9;
      if (!b.root.visible) return;
      point(start, i, age);
      point(end, i, age + 0.016);
      const dir = end.sub(start).normalize();
      b.root.position.copy(start);
      b.root.rotation.set(
        -0.57 * Math.asin(clamp(dir.y, -1, 1)),
        Math.atan2(dir.x, dir.z),
        0.24 * sin(i + age * 5),
        'YXZ',
      );
      b.root.scale.setScalar((0.13 + 0.52 * step(age, 0, 0.184)) * (1 - step(start.y, 3.18, 3.68)));
      b.wings.forEach(
        (wing, k) => (wing.rotation.z = (k ? 1 : -1) * (0.12 + 1.04 * sin(age * 17 + i * 0.35))),
      );
    });
    feathers.forEach((f, i) => {
      const d = t - impact - 0.008 * (i % 16),
        a = i * 2.395;
      f.visible = d >= 0 && d < 3.12;
      if (!f.visible) return;
      const r = (1 - Math.exp(-d * 3)) * (1.1 + 0.16 * (i % 10));
      f.position.set(
        -0.62 + cos(a) * r + 0.227 * sin(i + 5 * d),
        1.97 + (0.36 + 0.23 * (i % 6)) * sin(Math.min(PI * 0.5, d * 3.9)) - 0.78 * d,
        sin(a) * r + rail + 0.26,
      );
      f.rotation.set(i + d * 6, i + sin(d * 8), i + d * 3.9);
    });
  }
  return {
    show,
    flock,
    capture(i) {
      weapon.muzzle.getWorldPosition(emit[i]);
    },
  };
}

export function endingCast(parent, street, guests) {
  const performer = (name) => person(parent, guests.find((g) => g.root.name === name).id, 'performer', name);
  const girl = performer('Куртка'),
    cat = performer('Кот');
  const gun = launcher(girl.root);
  const bats = [bat(parent, pink), bat(parent, teal)];
  const target = clown(parent),
    shower = prizes(parent),
    doves = birds(parent, gun);
  function march(t) {
    const outside = t < threshold,
      elapsed = t - threshold;
    const pos = girl.root.position;
    const distance = clamp((elapsed - 0.48) / 2.96, 0, 1);
    const u = 1 - (1 - distance) ** 1.13;
    const turn = step(elapsed, 0.31, 1.15);
    if (outside) {
      pos.set(0.41 - (t - 4.75) * 1.55, 0, 1.15);
      girl.root.rotation.y = -PI / 2;
    } else {
      const x = mix(7.35, 2.49, u);
      const y = 0.16 * (3 - step(x, 3.87, 4.13) - step(x, 3.49, 3.75) - step(x, 3.09, 3.38));
      pos.set(x, y, mix(-5.28, -3.78, step(elapsed, -0.21, 1.11)) - 0.092 * u);
      girl.root.rotation.y = -turn * (PI / 2 + 0.041);
    }
    const aiming = step(t, 11.5, 12.39),
      recoil = kick(t, shots);
    const walk = 1 - step(elapsed, 3.16, 3.49);
    girl.move(t * 1.045, { walk, bend: 0.043 + 0.18 * aiming });
    girl.body.rotation.y = 0.12 - 0.21 * aiming;
    girl.body.rotation.z = -0.04 * aiming;
    girl.head.rotation.set(0.043 - 0.06 * aiming, 0.14 - 0.092 * aiming, 0.1 * aiming);
    gun.g.position.set(-0.056, 1.084 + 0.274 * aiming + 0.03 * walk * sin(t * 9.1), 0.388 - 0.063 * recoil);
    gun.g.rotation.set(
      0.39 - 0.411 * aiming - 0.052 * recoil,
      0.86 * (1 - aiming),
      -0.094 * (1 - aiming),
      'YXZ',
    );
    gun.shoot(recoil);
    girl.hold(gun.rear, gun.front);
  }
  shots.forEach((at, i) => {
    march(at);
    doves.capture(i);
  });
  function move(t) {
    const party = t >= reunion;
    const space = t < threshold ? street : parent;
    if (girl.root.parent !== space) space.add(girl.root);
    gun.g.visible = !party;
    cat.root.visible = bats[0].g.visible = bats[1].g.visible = party;
    girl.root.visible = t >= 4.75;
    if (party) {
      batter(girl, bats[0], -1, t);
      batter(cat, bats[1], 1, t);
    } else march(t);
    target.pose(t);
    doves.show(t);
    shower(t);
  }
  return { move, target, girl, cat, bats, doves, gun };
}
