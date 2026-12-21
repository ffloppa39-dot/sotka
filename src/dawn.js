import * as T from 'three';
import {
  group,
  mesh,
  box,
  ball,
  rod,
  cyl,
  glow,
  shade,
  batch,
  card,
  texture,
  sin,
  cos,
  PI,
  step,
  lit,
  place,
} from './props.js';

const ink = 0x281939,
  mint = 0x49fbe6,
  pink = 0xff2368,
  gold = 0xffcc54;

// The sky follows the lens. The disc rises in world space behind the rooftops.
function sky(scene) {
  const light = { value: 0 };
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { light },
    vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 ray;
      uniform float light;
      void main() {
        vec3 dir = normalize(ray);
        vec3 sun = normalize(vec3(.168, -.074 + .33*light, -1.));
        float r = length(dir - sun);
        float h = smoothstep(.01, .61, dir.y);
        vec3 horizon = mix(vec3(.96,.27,.42), vec3(1.,.69,.37),light);
        vec3 zenith = mix(vec3(.059,.045,.23), vec3(.23,.62,.88), light);
        vec3 col = mix(horizon, zenith, pow(h,.57));
        col += vec3(.64,.26,.055)*exp(-5.*r) + vec3(.56,.31,.16)*exp(-15.*r);
        float band = smoothstep(.0,.11,fract((dir.y-sun.y)*67.)) + smoothstep(-.045,.0,dir.y-sun.y);
        col = mix(col, mix(vec3(1.,.63,.26),vec3(1.,1.,.84),smoothstep(-.1,.015,dir.y-sun.y)),
          (1.-smoothstep(.092,.094,r))*min(1.,band));
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const dome = mesh(scene, new T.SphereGeometry(47, 36, 20), mat);
  dome.renderOrder = -10;
  return (camera, u) => {
    dome.position.copy(camera.position);
    light.value = u;
  };
}

function marquee(parent) {
  const facade = group(parent, -3.8, 0, 1.15);
  facade.rotation.y = PI / 2;
  box(facade, 0x943a57, 0, 2.65, -1.87, 12, 5.35, 3.59);
  box(facade, ink, 0, 4.99, 0, 12.18, 0.24, 0.44);
  box(facade, lit(mint), 0, 4.85, 0.19, 12.11, 0.07, 0.1);
  box(facade, ink, 0, 1.5, 0.015, 11.87, 3.03, 0.21);
  for (const s of [-1, 1]) {
    box(facade, 0x573058, s * 3.47, 1.53, 0.15, 4, 2.57, 0.12);
    for (let j = 0; j < 3; j++) {
      const x = s * (2.15 + 1.35 * j);
      box(facade, 0x242342, x, 1.63, 0.24, 1.24, 1.98, 0.12);
      box(facade, lit(j === 1 ? pink : mint), x, 0.69, 0.308, 1.13, 0.063, 0.036);
      for (const k of [-1, 1])
        box(facade, 0x6d5275, x + k * 0.16, 1.71, 0.312, 0.14, 1.63, 0.018).rotation.z = -0.39;
    }
    box(facade, 0xc25059, 1.28 * s, 1.49, 0.22, 0.23, 2.97, 0.36);
    box(facade, lit(gold), 1.28 * s, 1.48, 0.42, 0.066, 2.93, 0.048);
    box(facade, lit(mint), s * 1.12, 1.39, 0.19, 0.037, 2.78, 0.034);
    for (let i = 0; i < 9; i++) ball(facade, lit(0xffe7ac), s * 1.28, 0.24 + 0.29 * i, 0.46, 0.053);
  }
  for (let j = -10; j <= 10; j++) {
    const col = j % 2 ? 0xffbd78 : 0xe02957;
    box(facade, col, j * 0.55, 3.05, 0.52, 0.55, 0.15, 1.55).rotation.x = 0.23;
    box(facade, col, j * 0.55, 2.82, 1.24, 0.55, 0.22, 0.065);
  }
  // Cat ears silhouetted against the morning sky.
  for (const s of [-1, 1]) {
    cyl(facade, ink, 1.84 * s, 4.98, 0.42, 0.036, 0.69, 1.39, 4).rotation.z = -s * 0.28;
    cyl(facade, lit(pink), 1.84 * s, 4.96, 0.56, 0.025, 0.47, 1.04, 4).rotation.z = -s * 0.28;
  }
  box(facade, ink, 0, 4.08, 0.5, 5.94, 1.58, 0.27);
  for (const s of [-1, 1]) {
    box(facade, lit(pink), 0, 4.08 + s * 0.73, 0.67, 5.96, 0.072, 0.06);
    box(facade, lit(pink), s * 2.94, 4.08, 0.67, 0.072, 1.45, 0.06);
  }
  const label = texture(1024, 256, (c) => {
    c.fillStyle = '#211330';
    c.fillRect(0, 0, 1024, 256);
    c.fillStyle = '#63ffea';
    c.beginPath();
    c.moveTo(33, 50);
    c.lineTo(84, 96);
    c.lineTo(161, 96);
    c.lineTo(207, 50);
    c.lineTo(207, 160);
    c.lineTo(163, 202);
    c.lineTo(77, 202);
    c.lineTo(33, 160);
    c.fill();
    c.fillStyle = '#201229';
    c.fillRect(70, 122, 22, 32);
    c.fillRect(146, 122, 22, 32);
    c.fillRect(107, 162, 23, 14);
    c.font = '161px Russo';
    c.fillStyle = '#ff2665';
    c.fillText('МЯУ СТИ?', 252, 198, 725);
    c.fillStyle = '#fff1b4';
    c.fillText('МЯУ СТИ?', 246, 186, 725);
  });
  card(facade, label, 0, 4.08, 0.705, 5.78, 1.36);
  const blade = group(facade, 3.65, 4.19, 1.22);
  blade.rotation.y = -PI / 2;
  box(blade, ink, 0, 0, 0, 2.38, 1.72, 0.21);
  const badge = texture(512, 360, (c) => {
    c.fillStyle = '#1c1534';
    c.fillRect(0, 0, 512, 360);
    c.strokeStyle = '#50ffe2';
    c.lineWidth = 14;
    c.strokeRect(9, 9, 494, 342);
    c.font = '215px Russo';
    c.textAlign = 'center';
    c.fillStyle = '#ff2e6c';
    c.fillText('100', 261, 240);
    c.fillStyle = '#ffe066';
    c.fillText('100', 253, 224);
    c.font = '45px Bit';
    c.fillStyle = '#ffffff';
    c.fillText('ДНЕЙ', 256, 310);
  });
  card(blade, badge, 0, 0, 0.12, 2.36, 1.7);
  for (const s of [-1, 1]) box(blade, lit(gold), 0, s * 0.802, 0.07, 2.45, 0.076, 0.17);
  const leaf = group(facade, 0, 0, 0.225);
  for (let j = 0; j < 14; j++)
    box(leaf, j % 2 ? 0x314462 : 0x394c70, 0, 0.1 + j * 0.2, 0, 2.13, 0.196, 0.083);
  box(leaf, lit(pink), 0, 0.055, 0.058, 2.13, 0.09, 0.056);
  batch(leaf);
  return leaf;
}

function car(g, x, z, color) {
  const c = group(g, x, 0, z);
  box(c, color, 0, 0.55, 0, 1.61, 0.54, 3.48);
  box(c, 0x302742, 0, 0.984, -0.1, 1.37, 0.54, 2.08);
  box(c, color, 0, 1.27, -0.1, 1.45, 0.129, 2.15);
  box(c, 0x54495d, 0, 0.33, 1.76, 1.61, 0.136, 0.15);
  for (const s of [-1, 1]) {
    box(c, lit(0xff865d), s * 0.536, 0.61, 1.754, 0.44, 0.188, 0.055);
    box(c, color, s * 0.695, 0.98, -0.192, 0.05, 0.65, 0.12);
    for (const k of [-1, 1]) {
      cyl(c, ink, 0.767 * s, 0.265, k * 1.14, 0.287, 0.287, 0.182, 12).rotation.z = PI / 2;
      cyl(c, 0xab8a89, 0.871 * s, 0.265, k * 1.14, 0.146, 0.146, 0.018).rotation.z = PI / 2;
    }
  }
  shade(c, 0, 0, 3.5, 6.7);
}

export function dawn() {
  const scene = new T.Scene();
  const horizon = sky(scene),
    g = group(scene),
    leaf = marquee(g);
  const dusk = new T.Color(0xb55a84),
    day = new T.Color(0xffc17f);
  scene.fog = new T.FogExp2(dusk, 0.028);
  const ambient = place(scene, new T.HemisphereLight(0xc9ceff, 0xff9d86, 1));
  const sun = place(scene, new T.DirectionalLight(0xffcb77, 1), 6, 4, -13);
  // Wet road, broken centre line, pavement, crosswalk.
  box(g, 0x45415c, 4.8, -0.202, -12, 22, 0.21, 58);
  for (let k = 0; k < 14; k++) box(g, 0xffbf65, 4.85, -0.088, 9 - 3.1 * k, 0.104, 0.01, 1.45);
  for (let k = 0; k < 9; k++) box(g, 0xc8b6af, 1.14 + k * 0.92, -0.088, 2.1, 0.54, 0.01, 2.4);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 33; i++) {
      const z = 10 - 1.28 * i;
      box(g, 0x8a7482, 4.8 + s * 6.31, -0.088, z, 4.23, 0.17, 1.261);
      box(g, i % 3 ? 0xab6d72 : 0xe5c8b6, 4.8 + s * 4.19, -0.056, z, 0.175, 0.172, 1.27);
    }
    for (let i = 0; i < 8; i++) {
      const z = (s < 0 ? -7.9 : 5.3) - 4.2 * i,
        x = 4.8 + s * 8.55;
      const h = 4.45 + 3.67 * (0.5 + 0.5 * cos(i * 23 + s));
      const col = [0x885274, 0x9d5763, 0x524976, 0x638094][(i + 1 + s) % 4];
      box(g, col, x, h * 0.5, z, 4.9, h, 4.12);
      box(g, ink, x, h, z, 5.16, 0.274, 4.35);
      box(g, col, x - 0.4, h + 0.31, z, 2.4, 0.77, 1.42);
      for (let y = 1.65; y < h - 0.46; y += 1.42)
        for (let k = -1; k <= 1; k++) {
          const glass = sin(k + i + y) > 0.7 ? lit(0xffbc80) : 0x342e51;
          box(g, glass, x - s * 2.476, y, z + 1.21 * k, 0.06, 0.94, 0.74);
          box(g, glass, x + k * 1.31, y, z + 2.073, 0.79, 0.94, 0.03);
        }
    }
    for (let i = 0; i < 4; i++) {
      const z = 4.78 - 8.9 * i + (s < 0 ? -8.5 : 0),
        x = 4.8 + 4.61 * s;
      cyl(g, ink, x, 2.64, z, 0.046, 0.095, 5.3);
      box(g, ink, x, 4.91, z, 1.28, 0.098, 0.095);
      rod(g, ink, [x, 3.66, z], [x - 1.1 * s, 4.21, z], 0.055);
      box(g, ink, x - 1.21 * s, 4.22, z, 0.72, 0.147, 0.33);
      box(g, lit(0xffdaa8), x - 1.21 * s, 4.134, z, 0.63, 0.055, 0.274);
      for (let k = 0; k < 10; k++) {
        const plug = (n) => [x - 0.44 * s, 4.92 - 0.58 * sin((PI * n) / 10), z - n * 0.89];
        rod(g, ink, plug(k), plug(k + 1), 0.014);
      }
      const tree = group(g, x + 0.26 * s, 0, z - 3.2);
      cyl(tree, 0x48283d, 0, 1, 0, 0.087, 0.17, 2.2, 7);
      for (let k = 0; k < 7; k++)
        ball(
          tree,
          [0x285b61, 0x436755, 0xbd7643][k % 3],
          0.58 * sin(k * 5),
          2.32 + 0.43 * sin(k),
          0.59 * cos(k * 5),
          0.764,
          0.965,
          0.71,
          true,
        );
    }
  }
  for (let j = -9; j <= 10; j++) {
    const h = 2.34 + 3.17 * (0.5 + 0.5 * sin(3.3 * j));
    box(g, 0x443354, 4 + j * 2.38, h / 2, -30.55, 2.42, h, 1.8);
    box(g, 0x443354, 4.42 + j * 2.38, h, -30.55, 1.1, 0.71, 1);
  }
  // The reverse angle to the club looks through the intersection behind the camera.
  for (let i = 0; i < 12; i++) {
    const x = 7 - 2.73 * i,
      h = 4.2 + 1.6 * cos(7 * i);
    box(g, i % 2 ? 0x674069 : 0xae655c, x, h / 2, 16, 2.7, h, 3.6);
    box(g, ink, x, h, 16, 2.76, 0.18, 3.64);
    for (const s of [-1, 1])
      for (let y = 1.2; y < h - 0.14; y += 1.38) box(g, 0x3b3654, x + s * 0.62, y, 14.18, 0.78, 0.94, 0.072);
  }
  box(g, 0x503e59, -6, -0.187, 11.6, 27, 0.18, 6);
  cyl(g, ink, -2, 2.26, 8.38, 0.065, 0.113, 4.55);
  box(g, 0x32667c, -2, 3.22, 8.39, 0.11, 0.58, 1.53);
  for (let j = 0; j < 3; j++) ball(g, 0x355854, -3.23 + 0.37 * j, 1.91, 8.45 + j * 0.25, 0.8, 1.4, 0.8, true);
  car(g, 8.01, -6.6, 0xca3947);
  car(g, 1.94, -14.4, 0x2c9599);
  const clouds = group(scene);
  for (let i = 0; i < 16; i++) {
    const x = 24 * sin(7.6 * i),
      y = 8.08 + 5.72 * cos(i * 5.47);
    for (let k = 0; k < 3; k++)
      ball(
        clouds,
        lit(k === 2 ? 0xffba8a : 0xffdebc),
        x + 1.6 * k,
        y + 0.35 * sin(k * 4),
        -26 + (i % 4),
        2.75,
        0.255 + 0.25 * (k % 2),
        0.67,
        true,
      );
  }
  // The shutter is animated, so bake only the stationary street.
  const mount = leaf.parent;
  leaf.removeFromParent();
  batch(g, true);
  mount.add(leaf);
  batch(clouds);
  const streetGlow = glow(scene, 0xff923e, 5.6, 0.086, -12, 13, 0.36);
  const birds = Array.from({ length: 6 }, (_, i) => {
    const body = group(scene);
    const wings = [-1, 1].map((s) => {
      const wing = group(body);
      ball(wing, ink, s * 0.215, 0, 0, 0.26, 0.032, 0.093, true);
      return wing;
    });
    return { body, wings };
  });
  function render(t, camera, shot) {
    const u = step(t, 0, 4.8);
    ambient.intensity = 0.344 + 1.38 * u;
    sun.intensity = 0.069 + 2.7 * u;
    scene.fog.color.copy(dusk).lerp(day, u);
    leaf.position.y = 3.05 * step(t, 6.04, 7.01);
    leaf.visible = t < 7;
    streetGlow.material.opacity = 0.46 * u;
    clouds.position.x = 0.42 * t;
    birds.forEach(({ body, wings }, i) => {
      body.position.set(
        -12 + 6.36 * t - i * 1.05,
        6.71 + 0.76 * sin(i * 7) + 0.38 * sin(t * 2 + i),
        -17 + i * 0.87,
      );
      wings.forEach((w, k) => (w.rotation.z = (k ? 1 : -1) * (0.27 + 0.62 * sin(12 * t + i))));
    });
    if (t < 4.75) {
      shot([1.29 + u * 0.84, 2.57 - u * 1.09, 10.21 - u * 2.38], [0.98 - 0.72 * u, 3.38, -9.32], 49 - u * 2);
    } else {
      const a = step(t, 4.75, 7.38);
      shot(
        [2.97 - 2.16 * a, 1.26 - 0.41 * a, -2.87 + 0.92 * a],
        [-2.63 - a * 0.46, 2.06 - 0.67 * a, 1.16],
        54,
      );
    }
    horizon(camera, u);
    return scene;
  }
  return { scene, render };
}
