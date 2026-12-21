import * as T from 'three';
import { group, box, lit, card, texture, glow, batch, step, clamp, mix, PI, V, sin, cos } from './props.js';
import { smash, escapeAt } from './cues.js';

export function walkable(x, z, escape = false) {
  const u = Math.abs(x);
  if (escape && z > 4.57) {
    if (z > 15.15) return false;
    if (z < 5.4) return Math.abs(u - 3.6) < 0.535;
    return (u > 2.59 && u < 4.57) || (z > 12.93 && z < 13.97 && u <= 2.59);
  }
  return (
    u < 8.48 &&
    Math.abs(z) <= 4.57 &&
    Math.hypot(x, z) > 0.83 &&
    !(Math.abs(u - 3.58) < 1.61 && Math.abs(Math.abs(z) - 1.57) < 1.29) &&
    Math.hypot(u - 3.37, z + 4.39) > 0.74 &&
    Math.hypot(u - 6.46, z - 3.69) > 0.77
  );
}

function clear(a, b) {
  const n = Math.ceil(a.distanceTo(b) * 10);
  for (let i = 1; i < n; i++) if (!walkable(mix(a.x, b.x, i / n), mix(a.z, b.z, i / n), true)) return false;
  return true;
}
// A visibility graph keeps the pursuer in the open aisles, including a reversal into the other hall.
function routes() {
  const points = [V(0, 0, 1.09), V(0, 0, -1.09)];
  for (const side of [-1, 1]) {
    for (const [x, z] of [
      [1.52, 0],
      [1.64, -3.17],
      [1.64, 3.41],
      [5.53, 0],
      [5.5, 3.14],
      [5.52, -3.16],
      [7.67, 2.18],
      [7.61, 4.35],
      [7.7, -4.25],
      [4.39, -3.4],
      [3.6, 3.54],
      [3.6, 4.48],
      [3.6, 5.6],
      [3.6, 13.45],
    ])
      points.push(V(x * side, 0, z));
  }
  const edges = points.map((a) => points.map((b) => (clear(a, b) ? a.distanceTo(b) : Infinity)));
  for (let k = 0; k < points.length; k++)
    for (const row of edges)
      for (let j = 0; j < row.length; j++) row[j] = Math.min(row[j], row[k] + edges[k][j]);
  return (a, b) => {
    if (clear(a, b)) return b;
    let best = Infinity,
      out = a;
    const ends = points.map((p) => (clear(p, b) ? p.distanceTo(b) : Infinity));
    for (const [i, p] of points.entries()) {
      if (!clear(a, p) || a.distanceTo(p) < 0.025) continue;
      for (const [j, d] of ends.entries()) {
        const length = a.distanceTo(p) + edges[i][j] + d;
        if (
          length < best - 0.0001 ||
          (Math.abs(length - best) < 0.0001 && a.distanceTo(p) > a.distanceTo(out))
        ) {
          best = length;
          out = p;
        }
      }
    }
    return out;
  };
}

function sign(p, x, y, z, label, color, angle, width = 1.78) {
  const tex = texture(512, 106, (g) => {
    g.fillStyle = '#08171d';
    g.fillRect(0, 0, 512, 106);
    g.strokeStyle = color;
    g.lineWidth = 6;
    g.strokeRect(4, 4, 504, 98);
    g.fillStyle = color;
    g.textAlign = 'center';
    g.font = '64px Russo';
    g.fillText(label, 256, 76, 470);
  });
  card(p, tex, x, y, z, width, width * 0.207).rotation.y = angle;
}

function street(scene) {
  const g = group(scene),
    doors = [];
  for (const s of [-1, 1]) {
    const x = s * 7.35;
    const leaf = group(scene, x, 0, -5);
    box(leaf, 0x1e5255, 0, 1.32, 0, 2, 2.64, 0.084);
    for (const j of [-1, 1]) {
      box(leaf, 0x172330, j * 0.48, 1.76, 0.045, 0.62, 0.83, 0.041);
      box(leaf, 0xbbc3b7, j * 0.48, 0.98, 0.074, 0.89, 0.069, 0.083);
    }
    batch(leaf);
    doors.push(leaf);
    sign(g, x, 2.99, -4.82, 'ВЫХОД', '#5affe1', 0);
    box(g, 0x364053, x, -0.065, -9.2, 5.5, 0.135, 8.65);
    box(g, lit(0x17253a), x, 2.65, -12.8, 6, 5.6, 0.2);
    for (let i = 0; i < 21; i++)
      box(
        g,
        lit(i % 4 === 0 ? 0xffc181 : 0x344c65),
        x + ((i % 7) - 3) * 0.74,
        1.1 + 1.15 * Math.floor(i / 7),
        -12.61,
        0.44,
        0.64,
        0.06,
      );
    box(g, 0x181a24, x + 1.38, 1.76, -8, 0.09, 3.5, 0.09);
    box(g, lit(0xffeac0), x + 1.32, 3.51, -8, 0.55, 0.135, 0.4);
    glow(g, 0xffcb7a, x + 1.31, 3.45, -7.86, 2.27);
    box(g, lit(0xf6daaa), x, 0.013, -7.92, 4.6, 0.008, 0.061);
  }
  batch(g);
  return (t, entry = false) =>
    doors.forEach((d, i) => {
      d.position.y = 2.79 * (entry && i === 1 ? 1 : step(t, smash + 0.18, smash + 0.96));
      d.visible = d.position.y < 2.73;
    });
}

function wayfinding(scene) {
  const g = group(scene);
  for (const s of [-1, 1]) {
    sign(g, 3.6 * s, 3.035, 4.826, 'ОХРАНА', '#ffe481', PI);
    sign(g, 3.6 * s, 1.64, 15.42, s > 0 ? 'ОХРАНА  >' : '<  ОХРАНА', '#ffe481', PI, 2.15);
    for (const [x, z, dir] of [
      [1.41, 3.47, PI * 0.5],
      [2.56, 3.47, PI * 0.5],
      [3.6, 4.16, 0],
      [3.6, 5.77, 0],
      [3.6, 8, 0],
      [3.6, 10.7, 0],
      [3.52, 13.45, -PI * 0.5],
      [2.58, 13.45, -PI * 0.5],
    ]) {
      const mark = group(g, x * s, 0.034, z);
      mark.rotation.y = s * dir;
      for (const j of [-1, 1])
        box(mark, lit(0xffcc4a), 0.156 * j, 0, 0, 0.43, 0.013, 0.101).rotation.y = j * 0.64;
    }
    for (let i = 0; i < 5; i++)
      for (const k of [-1, 1])
        box(g, lit(0xffc649), s * (3.6 + k * 1.13), 0.093, 6.63 + 1.82 * i, 0.035, 0.108, 0.8);
  }
  batch(g, true);
  g.visible = false;
  return g;
}

export function evacuation(scene, room, grek) {
  const { cast, server, dj, map } = room;
  const streetDoors = street(scene),
    marks = wayfinding(scene),
    via = routes();
  const runners = [...cast, server, dj].map((g, i) => {
    const p = g.root.position.clone(),
      r = g.root.rotation.y;
    const x = g === server ? 1.806 : p.x,
      z = g === server ? -0.88 : p.z;
    const s = x < 0 ? -1 : 1;
    const lane = s * (7.32 + 0.48 * sin(i * 7.16));
    const row = Math.abs(z) > 2 ? Math.sign(z) * 3.18 : 0;
    const path =
      g === dj
        ? [
            [0, 0.475, -6.28],
            [0, 0.44, -5.04],
            [0, 0, -4.1],
            [4.61, 0, -3.38],
            [lane, 0, -4.36],
          ]
        : [
            [x, 0, z],
            [x, 0, row],
            [s * (5.62 + 0.22 * cos(i)), 0, row],
            [s * 5.88, 0, -3.28],
            [lane, 0, -4.27],
          ];
    if (g === server) path.splice(1, 2, [1.61, 0, -3.18], [5.53, 0, -3.18]);
    path.push([lane, 0, -6.83], [lane + 0.48 * s, 0, -10.95]);
    const curve = new T.CatmullRomCurve3(
      path.map((a) => V(...a)),
      false,
      'catmullrom',
      0.23,
    );
    const length = curve.getLength();
    return { g, p, r, curve, length, delay: 0.085 * (i % 6) + 0.22 * (i % 2), speed: 2.53 + 0.24 * (i % 4) };
  });
  const goal = V(),
    next = V(),
    vector = V();
  let pursuit = false,
    lastPath = -1,
    escaped = 0,
    wrong = 0,
    stalled = 0,
    prior = 0;
  function showRooms(on) {
    for (const name of ['Office', 'West_Hall', 'East_Hall', 'Supply_Closet']) map.rooms[name].visible = on;
    for (const g of map.ceiling.children)
      g.visible = on || ['Ceiling_Dining_Area', 'Ceiling_Show_Stage'].includes(g.name);
  }
  function reset() {
    for (const { g, p, r } of runners) {
      g.root.visible = true;
      g.root.position.copy(p);
      g.root.rotation.y = r;
      g.resetSeat();
    }
    pursuit = false;
    lastPath = -1;
    wrong = stalled = prior = escaped = 0;
    marks.visible = false;
    showRooms(false);
    streetDoors(0);
  }
  function scatter(t, talk) {
    streetDoors(t);
    if (t < smash) return;
    escaped = 0;
    runners.forEach(({ g, curve, length, delay, speed }, i) => {
      const u = t - smash - delay - 0.26;
      if (u <= 0) return;
      const v = clamp(((u - 0.27) * speed) / length, 0, 1);
      g.root.visible = v < 1;
      if (!g.root.visible) {
        escaped++;
        return;
      }
      const rise = step(u, 0, 0.33);
      const pos = curve.getPointAt(v),
        dir = curve.getTangentAt(v);
      if (pos.z < -5.32) escaped++;
      g.root.position.copy(pos);
      g.root.rotation.y = Math.atan2(dir.x, dir.z);
      g.move(t * 1.54 + i * 0.213, {
        rise,
        walk: rise,
        panic: 0.15,
        talk: g === server && talk === 'Нектар' ? 0.44 + 0.68 * Math.abs(sin(t * 18)) : 0,
        look: g === server ? -0.48 * (step(t, 84, 84.42) - step(t, 85.37, 85.9)) : 0,
      });
    });
  }
  function start() {
    marks.visible = true;
    showRooms(true);
    grek.root.position.set(-1.47, 0, 0.325);
    grek.root.rotation.y = 1.04;
  }
  function chase(dt, t, player) {
    const enemy = grek.root.position;
    goal.copy(player);
    goal.y = 0;
    const u = Math.abs(player.x),
      z = player.z;
    const remain =
      z < 3.2 ? 14.5 - z : z < 5 ? Math.hypot(3.6 - u, 5 - z) + 8.45 : Math.hypot(3.6 - u, 13.45);
    wrong =
      z < 1.04 || u > 5.03 || z > 14.45 || remain > prior + 0.009
        ? wrong + dt
        : Math.max(0, wrong - dt * 0.5);
    stalled = prior - remain < 0.32 * dt ? stalled + dt : 0;
    prior = remain;
    if (!pursuit && (stalled > 4.4 || wrong > 0.48 || t - escapeAt > 6.1)) {
      pursuit = true;
      lastPath = -1;
    }
    const dist = enemy.distanceTo(goal);
    if (pursuit) {
      if (t - lastPath > 0.095 || enemy.distanceTo(next) < 0.04) {
        next.copy(via(enemy, goal));
        lastPath = t;
      }
      vector.subVectors(next, enemy);
      const travel = Math.min(vector.length(), dt * (t - escapeAt > 11 ? 4.54 : 3.19));
      enemy.addScaledVector(vector.normalize(), travel);
      if (travel > 0) grek.root.rotation.y = Math.atan2(vector.x, vector.z);
    } else grek.root.rotation.y = Math.atan2(player.x - enemy.x, player.z - enemy.z);
    grek.stalk(dt, pursuit ? 'run' : 'stare');
    return {
      pursuit,
      dist,
      caught: (pursuit && dist < 0.82) || dist < 0.64,
      arrived: u < 2.12 && z > 12.92,
      escaped,
    };
  }
  return {
    reset,
    openEntrance: () => streetDoors(0, true),
    start,
    scatter,
    chase,
    marks,
    showRooms,
    get escaped() {
      return escaped;
    },
  };
}
