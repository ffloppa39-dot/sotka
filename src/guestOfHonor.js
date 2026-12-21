import { finale, beat, down, hit, smash, escapeAt } from './cues.js';
import * as T from 'three';
import { createEvilClown } from './clown.js';
import {
  group,
  box,
  ball,
  lit,
  cyl,
  ring,
  shade,
  batch,
  sin,
  cos,
  PI,
  mix,
  step,
  clamp,
  V,
} from './props.js';
const coral = 0xff254b,
  night = 0x1a0c2c,
  teal = 0x1ddcca,
  gold = 0xffc648;

export function pigeon(scene, white = false) {
  const root = group(scene);
  const snow = white && new T.MeshPhongMaterial({
    color: 0xfffdf8, emissive: 0x999bbb, flatShading: true,
  });
  ball(root, snow || 0xaaa2c1, 0, 0, 0, 0.138, 0.132, 0.23);
  ball(root, snow || 0x177785, 0, 0.087, 0.122, 0.091, 0.13, 0.102);
  ball(root, snow || 0x676695, 0, 0.194, 0.132, 0.111, 0.105, 0.111);
  cyl(root, 0xff9733, 0, 0.184, 0.254, 0.004, 0.048, 0.099, 6).rotation.x = PI / 2;
  box(root, snow || night, 0, 0.01, -0.217, 0.148, 0.04, 0.23).rotation.x = 0.22;
  const wings = [];
  for (const s of [-1, 1]) {
    ball(root, lit(gold), s * 0.09, 0.216, 0.167, 0.033);
    ball(root, night, s * 0.106, 0.219, 0.178, 0.019);
    box(root, 0xd24e54, 0.042 * s, -0.126, 0.06, 0.019, 0.058, 0.022);
    box(root, 0xd24e54, 0.042 * s, -0.153, 0.084, 0.047, 0.012, 0.072);
    const wing = group(root, 0.092 * s, 0.055, 0);
    ball(wing, snow || 0x7f7da0, 0.136 * s, 0, -0.028, 0.214, 0.044, 0.136);
    for (let i = 0; i < 4; i++) {
      box(
        wing,
        snow || (i % 2 ? 0xbab1d0 : 0x3e3b62),
        s * (0.279 - i * 0.038),
        0.002,
        -0.189 + i * 0.019,
        0.047,
        0.035,
        0.224,
      ).rotation.y = -s * 0.35;
    }
    if (white) for (let j = 0; j < 5; j++) {
      ball(wing, snow, s * (0.323 + j * 0.024), 0, -0.144 + j * 0.047,
        0.12 + j * 0.01, 0.023, 0.047).rotation.y = s * (0.44 - 0.13 * j);
    }
    batch(wing);
    wings.push(wing);
  }
  batch(root);
  return { root, wings };
}
export function stageClown(scene) {
  const actor = createEvilClown();
  const { root, joints: j } = actor;
  scene.add(root);
  root.scale.setScalar(0.934);
  const shadow = shade(root, 0, 0.055, 1.73, 1.25);
  const hair = root.getObjectByName('Clown_Hair');
  hair.children.forEach((o) => {
    o.material = o.material.clone();
    o.material.color.setHex(o.position.x > 0 ? teal : coral);
    o.scale.setScalar(1.19);
    o.position.x *= 1.065;
  });
  // The old inspection model stays intact. This show uses a split wig and a crooked top hat.
  root.getObjectByName('Clown_Party_Hat').visible = false;
  const hat = group(j.head, 0.054, 0.351, -0.006);
  hat.rotation.z = -0.236;
  cyl(hat, night, 0, 0, 0, 0.235, 0.239, 0.038, 14);
  cyl(hat, night, 0, 0.132, 0, 0.164, 0.137, 0.25, 10);
  cyl(hat, teal, 0, 0.062, 0, 0.149, 0.147, 0.071, 10);
  ring(hat, lit(gold), 0, 0.255, 0, 0.158, 0.008, 10).rotation.x = PI / 2;
  box(hat, gold, 0, 0.068, 0.15, 0.056, 0.056, 0.02).rotation.z = PI / 4;
  batch(hat);
  const fabric = new T.MeshPhongMaterial({ color: 0x21163b, flatShading: true });
  const stripe = new T.MeshPhongMaterial({ color: 0x078c91, flatShading: true });
  const original = j.torso.children[0].material,
    alt = j.torso.children[1].material;
  root.traverse((o) => {
    if (o.material === original) o.material = fabric;
    if (o.material === alt) o.material = stripe;
  });
  for (const [i, eye] of [j.eyeLeft, j.eyeRight].entries()) {
    eye.material.emissive.setHex(i ? 0xff081a : 0x20ffd1);
    eye.material.emissiveIntensity = 0.12;
  }
  j.browLeft.material = fabric;
  j.browRight.material = fabric;
  j.bowTie.scale.set(1.29, 1.18, 1.14);
  return { actor, root, j, hat, shadow };
}
export function guestOfHonor(scene) {
  const { actor, root, j, hat } = stageClown(scene);
  const flock = Array.from({ length: 15 }, () => pigeon(scene));
  const perch = V();
  const path = new T.CatmullRomCurve3(
    [
      [-6.68, -2.575],
      [-6.15, -2.13],
      [-5.87, -1.06],
      [-5.53, -0.32],
      [-4.76, 0],
      [-2.31, 0],
      [-1.474, 0.325],
    ].map(([x, z]) => V(x, 0, z)),
  );
  const wrist = new T.Quaternion(),
    swing = new T.Quaternion(),
    xAxis = V(1, 0, 0);
  const foot = V(),
    direction = V(),
    malletHead = V(),
    contactPoint = V(),
    roll = new T.Quaternion(),
    yAxis = V(0, 1, 0);
  function attack(t) {
    // Feet travel at a constant pace down the empty aisle, easing into a planted stance.
    const q = clamp((t - finale) / (down(12) - finale), 0, 1);
    const progress = (q < 0.1 ? 5 * q * q : q > 0.9 ? 0.9 - 5 * (1 - q) ** 2 : q - 0.05) / 0.9;
    path.getPointAt(progress, foot);
    path.getTangentAt(progress, direction);
    const walk = step(q, 0, 0.1) - step(q, 0.92, 1);
    const cycle = (PI * (t - down(0))) / beat;
    const stride = sin(cycle) * walk;
    root.position.copy(foot);
    root.rotation.y = mix(PI / 2, Math.atan2(direction.x, direction.z), walk);
    for (const [side, leg] of [
      [-1, j.leftLeg],
      [1, j.rightLeg],
    ]) {
      const bend = 0.46 * Math.max(0, side * cos(cycle)) * walk;
      leg.leg.rotation.x = side * 0.61 * stride - bend * 0.49;
      leg.knee.rotation.x = bend;
      leg.shoe.rotation.x = -0.65 * (leg.leg.rotation.x + bend);
    }
    j.hips.position.y = 0.82 - 0.036 * stride * stride;
    const windup = (at) => step(t, at - 1.32, at - 0.52) - step(t, at - 0.4, at - 0.074);
    const raised = windup(hit) + windup(smash);
    const contact = (at) => step(t, at - 0.33, at - 0.085) - step(t, at + 0.095, at + 0.62);
    const first = contact(hit),
      second = contact(smash),
      blow = first + second;
    const laugh = step(t, smash + 0.52, smash + 1.22);
    j.torso.rotation.set(
      0.12 + 0.1 * walk - 0.36 * raised + 0.29 * blow - 0.12 * laugh,
      0.084 * stride,
      0.074 * stride,
    );
    j.head.rotation.set(
      0.16 + 0.27 * raised + 0.11 * blow + 0.048 * sin(2 * cycle),
      -0.09 - 0.25 * raised,
      0.08 * cos(cycle),
    );
    j.jaw.rotation.x = 0.15 + 0.51 * raised + 0.15 * walk + 0.49 * laugh * Math.abs(sin(cycle * 2));
    j.leftArm.arm.rotation.set(-0.36 - 0.63 * stride, 0, -0.58 - 1.1 * raised - 1.09 * laugh);
    j.leftArm.elbow.rotation.set(-0.65, 0, -0.12 - 0.47 * laugh * sin(cycle));
    j.rightArm.arm.rotation.set(
      -0.67 + 0.29 * stride - 1.52 * raised - 0.97 * first - 0.79 * second,
      0,
      0.33 - 0.305 * blow,
    );
    j.rightArm.elbow.rotation.set(-0.81 - 0.48 * raised + 0.065 * blow, 0, 0);
    // Turn the mallet face into the arc. The striking cap, not the centre of the barrel, meets the icing.
    const press = (at) => step(t, at - 0.088, at) - step(t, at + 0.038, at + 0.17);
    const push = press(hit) + press(smash);
    const elevation = 0.89 + 0.13 * stride + 1.07 * raised - 0.77 * first - 0.91 * second - 0.176 * push;
    j.rightArm.glove.getWorldQuaternion(wrist);
    swing.setFromAxisAngle(xAxis, PI / 2 - elevation);
    roll.setFromAxisAngle(yAxis, (PI / 2) * step(t, down(12), down(13)));
    j.mallet.quaternion.copy(wrist.invert()).multiply(root.quaternion).multiply(swing).multiply(roll);
    j.bowTie.rotation.z = 0.14 + 0.19 * sin(cycle);
    hat.rotation.z = -0.25 + 0.1 * stride - 0.17 * blow;
  }

  function fly(b, i, t, launch) {
    // Alternating banked orbits span the room, above seated heads and under the ceiling.
    const s = i % 2 ? -1 : 1;
    const dt = t - launch;
    const rate = 0.59 + 0.051 * (i % 6);
    const a =
      PI +
      dt * rate +
      0.21 * sin(i * 2.4) +
      0.16 * (i % 5) * step(dt, 1.3, 5) +
      0.34 * sin(i * 3.79) * step(t, smash, smash + 1.55);
    const rx = 5.12 + (i % 4) * 0.55,
      rz = 1.75 + (i % 5) * 0.39;
    const rise = step(dt, 0, 0.87),
      spread = step(dt, 0.25, 1.84);
    const x = rx * cos(a),
      z = rz * s * sin(a);
    const y = 2.24 + 0.115 * (i % 5) + 0.19 * sin(3 * a + i);
    const pos = b.root.position;
    pos.set(mix(pos.x, x, spread), mix(pos.y, y, rise), mix(pos.z, z, spread));
    const yaw = Math.atan2(-rx * sin(a), rz * s * cos(a));
    const bank = step(dt, 0, 0.56);
    b.root.rotation.set(-0.37 * (1 - rise) + 0.085 * cos(4 * a), yaw, -s * 0.29 * bank + 0.12 * sin(5 * a));
    b.wings.forEach((w, k) => (w.rotation.z = (k ? 1 : -1) * (0.17 + 0.98 * sin(dt * 22 + i))));
  }
  // Continue each orbit past the camera cut, then peel off through one of the open exits.
  const turnAngle = (from, to, u) => from + Math.atan2(sin(to - from), cos(to - from)) * u;
  function flee(t) {
    for (const [i, b] of flock.entries()) {
      const launch = finale + 0.108 * i;
      const turn = escapeAt + 0.57 + (i % 5) * 0.29;
      fly(b, i, Math.min(t, turn), launch);
      const p = b.root.position;
      const passage = step(t, turn, turn + 1.97);
      const outside = step(t, turn + 1.83, turn + 2.88);
      b.root.visible = outside < 1;
      if (t <= turn) continue;
      const exit = Math.sign(p.x) * (7.33 + 0.39 * sin(i * 7.3));
      const heading = turnAngle(
        b.root.rotation.y,
        Math.atan2(exit - p.x, -4.6 - p.z),
        step(t, turn, turn + 0.39),
      );
      b.root.rotation.y = turnAngle(heading, PI, step(t, turn + 1.29, turn + 1.91));
      p.x = mix(p.x, exit, passage);
      p.y = mix(p.y, 2.23 + 0.14 * sin(t * 3 + i), passage);
      p.z = mix(p.z, -4.61, passage) - outside * 6.27;
      b.wings.forEach((w, k) => (w.rotation.z = (k ? 1 : -1) * (0.17 + 0.98 * sin((t - launch) * 22 + i))));
    }
  }

  function move(t, atm, dt, speaking) {
    root.visible = t >= 45.8;
    if (!root.visible) {
      flock.forEach((b) => (b.root.visible = false));
      return;
    }
    const u = clamp((t - 46.55) / 1.91, 0, 1),
      advance = 1 - (1 - u) ** 1.55;
    root.position.set(mix(-10.27, -6.68, advance), 0, -2.575 + 0.11 * sin(PI * advance));
    root.rotation.y = PI / 2 - 0.043;
    j.mallet.rotation.set(1.24, 0, 0);
    j.leftLeg.shoe.rotation.x = j.rightLeg.shoe.rotation.x = 0;
    actor.setPose(u < 1 ? 'run' : 'stare');
    actor.update(dt);
    if (u === 1) {
      const gesture = step(t, 51.8, 52.6) - step(t, 56.23, 57.32);
      const bird = step(t, 61.92, 63.5);
      const tilt = step(t, 70.13, 71.47) - step(t, 72.58, 73.65);
      const syllable = speaking ? Math.abs(sin(atm * 16) * cos(atm * 3.43)) : 0;
      const lunge = step(t, 48.5, 49.26) - step(t, 50.12, 51.36);
      j.torso.rotation.x = 0.096 + 0.145 * lunge + 0.032 * sin(atm * 2);
      j.head.rotation.set(
        -0.06 + 0.071 * syllable + 0.09 * gesture - 0.105 * tilt,
        0.054 * sin(atm * 3.2) - 0.38 * bird * (1 - step(t, 67.9, 69.3)),
        0.052 + 0.126 * lunge - 0.21 * tilt - 0.16 * bird * (1 - step(t, 67.9, 69.3)),
      );
      j.jaw.rotation.x = 0.065 + 0.62 * syllable;
      j.browLeft.position.y = 0.215 + 0.033 * tilt + syllable * 0.018;
      j.browRight.position.y = 0.217 - 0.032 * lunge + 0.031 * gesture;
      j.leftArm.arm.rotation.set(-0.28 - 0.26 * gesture, 0.04, -0.34 - 0.68 * gesture - 1.12 * bird);
      j.leftArm.elbow.rotation.set(-0.44 - 0.79 * gesture, -0.08, -0.22 - 0.4 * bird);
      j.rightArm.arm.rotation.set(-0.27 - 0.31 * tilt, 0, 0.305 + 0.15 * sin(atm * 2));
      j.rightArm.elbow.rotation.x = -0.7;
      j.mallet.rotation.x = 1.24 + 0.13 * sin(atm * 1.67);
      j.bowTie.rotation.z = 0.13 + 0.1 * sin(atm * 5);
      hat.rotation.z = -0.24 + 0.055 * sin(atm * 3);
    }
    j.leftArm.glove.localToWorld(perch.set(0, -0.042, 0));
    perch.y += 0.211;
    if (t >= finale) attack(t);
    j.mallet.localToWorld(malletHead.set(0, 0.66, 0));
    j.mallet.localToWorld(contactPoint.set(-0.2375, 0.66, 0));
    for (const [i, b] of flock.entries()) {
      const f = clamp(
        (t - (i === 0 ? 63.19 : 64.9 + 0.082 * i)) / (i === 0 ? 1.38 : 1.6 + 0.1 * (i % 4)),
        0,
        1,
      );
      b.root.visible = f > 0;
      if (f <= 0) continue;
      const s = i % 2 ? 1 : -1;
      const lift = sin(f * PI),
        fall = step(f, 0.62, 1);
      const x = i === 0 ? perch.x : -7.89 + (i % 5) * 0.47;
      const z = i === 0 ? perch.z : -2.53 + s * (0.73 + (i % 4) * 0.257);
      const y = i === 0 ? perch.y : 0.154;
      b.root.position.set(
        mix(-9.76, x, f),
        mix(2.06, y, fall) + lift * 0.37 + sin(atm * 8 + i) * 0.016,
        mix(-2.6, z, step(f, 0, 0.85)),
      );
      b.root.rotation.set(
        0.106 * sin(atm * 5 + i),
        PI / 2 + (i === 0 ? -0.45 : 0.6 * sin(i)) + 0.14 * sin(atm * 3.1 + i),
        0,
      );
      const launch = finale + 0.108 * i;
      if (t >= launch) {
        fly(b, i, t, launch);
        continue;
      }
      b.wings.forEach(
        (w, k) =>
          (w.rotation.z = (k ? 1 : -1) * mix(0.24 + sin(atm * 23 + i) * 0.93, -1.26, step(f, 0.8, 1))),
      );
    }
  }
  function stalk(dt, pose = 'stare') {
    root.visible = true;
    j.mallet.rotation.set(1.36, 0, 0);
    j.leftLeg.shoe.rotation.x = j.rightLeg.shoe.rotation.x = 0;
    actor.setPose(pose);
    actor.update(dt);
  }
  return { root, move, stalk, flee, flock, malletHead, contactPoint };
}
