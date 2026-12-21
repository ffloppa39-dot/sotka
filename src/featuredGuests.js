import { BufferGeometry, Float32BufferAttribute } from 'three';
import { ball, box, cyl, group, lit, mesh, ring, rod, sin, cos, PI, batch } from './props.js';

const ink = 0x180f22,
  white = 0xfff5dc,
  gold = 0xffb832,
  berry = 0xdb1849;
const sides = [-1, 1];

// Horizontal polygon loops. Offsetting individual loops gives the chin, cheekbones,
// hair tips and costume their own silhouettes from all camera angles.
function loft(parent, color, loops, n = 10) {
  const xyz = [],
    indices = [];
  loops.forEach(([y, w, d, x = 0, z = 0], i) => {
    for (let j = 0; j < n; j++) {
      const a = (2 * PI * (j + 0.5)) / n;
      xyz.push(x + w * sin(a), y, z + d * cos(a));
      const k = i * n + j,
        l = i * n + ((j + 1) % n);
      if (i) indices.push(k - n, l - n, k, k, l - n, l);
    }
  });
  const end = (loops.length - 1) * n;
  for (let j = 1; j < n - 1; j++) indices.push(0, j + 1, j, end, end + j, end + j + 1);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(xyz, 3));
  geo.setAttribute('uv', new Float32BufferAttribute(new Float32Array((xyz.length / 3) * 2), 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return mesh(parent, geo, color);
}

function iris(p, x, y, z, c, r) {
  ball(p, ink, x, y, z, r, r * 1.14, r * 0.51);
  ball(p, c, x, y - 0.003, z + r * 0.19, r * 0.89, r * 0.96, r * 0.42);
  ball(p, ink, x, y + 0.003, z + r * 0.36, r * 0.59, r * 0.83, r * 0.43);
  ball(p, lit(0xfff8ea), x - r * 0.27, y + r * 0.44, z + r * 0.77, r * 0.204);
}

function nektar(body, head) {
  const skin = 0x854834,
    warm = 0x9f5940,
    beard = 0x281821,
    jersey = 0x17182a;
  // Low-cut sports singlet, broad shoulders, gold piping and a little medal.
  loft(
    body,
    jersey,
    [
      [-0.03, 0.221, 0.171],
      [0.13, 0.248, 0.184],
      [0.36, 0.35, 0.218],
      [0.465, 0.346, 0.18],
      [0.515, 0.217, 0.137],
    ],
    12,
  );
  ball(body, skin, 0, 0.475, 0, 0.28, 0.105, 0.194);
  cyl(body, skin, 0, 0.563, 0, 0.15, 0.179, 0.209);
  for (const s of sides) {
    ball(body, skin, s * 0.311, 0.411, 0, 0.163, 0.15, 0.163);
    ball(body, jersey, s * 0.132, 0.337, 0.072, 0.182, 0.132, 0.155);
    ball(body, jersey, 0.231 * s, 0.46, 0.032, 0.083, 0.104, 0.166).rotation.z = -0.32 * s;
    rod(body, gold, [0.267 * s, 0.516, 0.136], [0.292 * s, 0.39, 0.154], 0.01);
    rod(body, gold, [0.164 * s, 0.52, 0.16], [0.115 * s, 0.405, 0.215], 0.009);
    rod(body, gold, [0.115 * s, 0.405, 0.215], [0, 0.325, 0.239], 0.009);
  }
  cyl(body, gold, 0, 0.275, 0.239, 0.049, 0.049, 0.025, 8).rotation.x = PI / 2;
  box(body, jersey, 0, 0.275, 0.254, 0.034, 0.034, 0.01).rotation.z = PI / 4;
  head.position.y = 0.818;
  loft(
    head,
    skin,
    [
      [-0.23, 0.097, 0.118, 0, 0.043],
      [-0.185, 0.178, 0.164, 0, 0.022],
      [-0.082, 0.226, 0.203],
      [0.032, 0.233, 0.22],
      [0.14, 0.226, 0.211],
      [0.221, 0.179, 0.178],
      [0.263, 0.094, 0.107],
    ],
    12,
  );
  // A cropped beard, the crooked smile and one arched brow are visible over the cake.
  loft(
    head,
    beard,
    [
      [-0.24, 0.085, 0.079, 0, 0.082],
      [-0.203, 0.158, 0.132, 0, 0.055],
      [-0.124, 0.207, 0.169, 0, 0.024],
      [-0.076, 0.213, 0.161, 0, 0.009],
    ],
    12,
  );
  ball(head, warm, 0, -0.12, 0.172, 0.132, 0.071, 0.048);
  ball(head, 0x54302b, 0, -0.19, 0.165, 0.082, 0.035, 0.036);
  for (const s of sides) {
    ball(head, skin, s * 0.229, -0.023, 0, 0.044, 0.077, 0.048);
    ball(head, 0x5f3028, s * 0.25, -0.018, 0.03, 0.016, 0.042, 0.018);
    ball(head, warm, s * 0.133, -0.048, 0.146, 0.079, 0.061, 0.047);
    const raised = s > 0 ? 0.019 : 0;
    ball(head, 0x4b2723, s * 0.089, 0.021, 0.19, 0.08, 0.046, 0.027).rotation.z = s * 0.093;
    ball(head, white, s * 0.085, 0.016, 0.204, 0.059, 0.027 + raised * 0.25, 0.017);
    iris(head, s * 0.078, 0.016, 0.216, 0x79442b, 0.024);
    ball(head, beard, s * 0.093, 0.057 + raised, 0.199, 0.082, 0.018, 0.021).rotation.z =
      s * (0.09 + raised * 5);
    rod(head, beard, [s * 0.132, 0.06 + raised, 0.193], [s * 0.173, 0.04 + raised, 0.165], 0.011);
    ball(head, beard, s * 0.093, -0.11, 0.204, 0.043, 0.008, 0.009).rotation.z = s * 0.34;
  }
  for (let i = 0; i < 2; i++) {
    for (const s of sides)
      rod(
        head,
        0x653023,
        [0, 0.112 + 0.028 * i, 0.211 - i * 0.005],
        [s * 0.112, 0.121 + 0.028 * i, 0.189 - i * 0.005],
        0.004,
      );
  }
  ball(head, skin, 0, -0.018, 0.206, 0.038, 0.06, 0.04);
  ball(head, warm, 0, -0.048, 0.221, 0.066, 0.037, 0.044);
  for (const s of sides) ball(head, 0x49231e, s * 0.036, -0.062, 0.249, 0.012, 0.006, 0.009);
  const mouth = group(head, 0, -0.123, 0.22);
  mouth.rotation.z = 0.085;
  ball(mouth, 0x431726, 0, 0, 0, 0.09, 0.019, 0.012);
  ball(mouth, white, 0, 0.006, 0.005, 0.074, 0.009, 0.01);
  ball(mouth, 0xb05b4b, 0, -0.017, 0, 0.061, 0.009, 0.009);
  batch(mouth);
  return { mouth, upper: skin, fore: skin, hand: skin, width: 0.334, radius: 0.132 };
}

function jacket(body, head) {
  const fleece = 0xfff4d9,
    skin = 0xffbe9f,
    brown = 0x2c1924,
    cocoa = 0x54383a;
  loft(body, fleece, [
    [0, 0.212, 0.17],
    [0.096, 0.26, 0.202],
    [0.345, 0.273, 0.202],
    [0.477, 0.244, 0.18],
    [0.497, 0.15, 0.137],
  ]);
  cyl(body, skin, 0, 0.517, 0, 0.102, 0.12, 0.163);
  loft(
    body,
    0xf1a6aa,
    [
      [0.207, 0.009, 0.009, 0, 0.2],
      [0.434, 0.131, 0.055, 0, 0.148],
      [0.504, 0.115, 0.079, 0, 0.092],
    ],
    8,
  );
  ball(body, fleece, 0, 0.465, -0.132, 0.326, 0.145, 0.154);
  for (const s of sides) {
    ball(body, fleece, s * 0.244, 0.426, 0, 0.104, 0.125, 0.156);
    ball(body, white, s * 0.188, 0.485, 0.063, 0.083, 0.14, 0.118).rotation.z = -s * 0.56;
    rod(body, 0xddc9af, [0, 0.213, 0.207], [s * 0.166, 0.472, 0.17], 0.019);
    rod(body, white, [0.023 * s, 0.217, 0.208], [s * 0.194, 0.486, 0.162], 0.021);
  }
  rod(body, 0xc8b79c, [0, 0.209, 0.212], [0, 0.041, 0.188], 0.007);
  ring(body, 0xb69c80, 0, 0.178, 0.226, 0.027, 0.007, 9);
  box(body, white, 0, 0.117, 0.221, 0.023, 0.083, 0.014).rotation.z = 0.18;
  head.position.y = 0.772;
  loft(
    head,
    skin,
    [
      [-0.215, 0.065, 0.077, 0, 0.068],
      [-0.168, 0.138, 0.15, 0, 0.033],
      [-0.065, 0.199, 0.186, 0, 0.013],
      [0.045, 0.216, 0.208],
      [0.161, 0.201, 0.192],
      [0.215, 0.143, 0.136],
    ],
    12,
  );
  // The bob is split along a centre part, with separate smoky ends.
  ball(head, brown, 0, 0.072, -0.081, 0.253, 0.226, 0.244);
  loft(head, cocoa, [
    [-0.277, 0.204, 0.119, 0, -0.119],
    [-0.112, 0.263, 0.141, 0, -0.097],
    [0.141, 0.237, 0.158, 0, -0.075],
  ]);
  for (const s of sides) {
    loft(
      head,
      brown,
      [
        [-0.241, 0.029, 0.041, s * 0.221, 0.017],
        [-0.136, 0.071, 0.115, s * 0.222, 0.039],
        [0.081, 0.079, 0.148, s * 0.195, 0.044],
        [0.196, 0.08, 0.118, s * 0.145, 0.059],
        [0.264, 0.069, 0.091, s * 0.073, 0.038],
      ],
      8,
    );
    loft(
      head,
      0x3c2330,
      [
        [-0.126, 0.007, 0.012, s * 0.181, 0.147],
        [0.071, 0.041, 0.046, s * 0.191, 0.132],
        [0.162, 0.059, 0.06, s * 0.152, 0.129],
        [0.219, 0.057, 0.058, s * 0.078, 0.144],
        [0.252, 0.026, 0.044, s * 0.03, 0.125],
      ],
      7,
    );
    for (let i = 0; i < 3; i++)
      loft(
        head,
        [0x86685e, 0x624544, 0x513638][i],
        [
          [-0.276 + 0.025 * i, 0.005, 0.009, s * (0.198 + 0.041 * i), 0.126 - 0.053 * i],
          [-0.197, 0.042, 0.054, s * (0.208 + 0.021 * i), 0.114 - 0.05 * i],
          [-0.085 - i * 0.009, 0.033, 0.03, s * (0.204 + 0.026 * i), 0.112 - 0.048 * i],
        ],
        6,
      );
    ball(head, 0xff8d85, s * 0.125, -0.047, 0.165, 0.049, 0.019, 0.013);
    ball(head, ink, s * 0.086, 0.009, 0.192, 0.073, 0.043, 0.018).rotation.z = s * 0.11;
    ball(head, white, s * 0.085, 0.003, 0.199, 0.064, 0.036, 0.016).rotation.z = s * 0.09;
    iris(head, s * 0.08, 0.005, 0.21, 0x914637, 0.034);
    rod(head, ink, [s * 0.118, 0.034, 0.201], [s * 0.172, 0.052, 0.181], 0.009);
    ball(head, brown, s * 0.085, 0.084, 0.187, 0.066, 0.011, 0.014).rotation.z = -s * 0.057;
  }
  ball(head, brown, -0.127, -0.063, 0.179, 0.006);
  ball(head, 0xf3927e, 0, -0.048, 0.191, 0.022, 0.018, 0.022);
  const mouth = ball(head, 0xac354e, 0, -0.109, 0.195, 0.051, 0.014, 0.013);
  ball(head, 0xf4717c, 0, -0.121, 0.19, 0.036, 0.009, 0.013);
  return { mouth, upper: fleece, fore: fleece, hand: skin, width: 0.247, radius: 0.105 };
}

function holiday(body, head, cat) {
  const fur = 0x797482,
    pale = 0xd9ced1,
    red = 0xea2144,
    skin = cat ? fur : 0xffaf76;
  const coat = cat ? fur : red;
  ball(body, coat, 0, 0.25, 0, 0.294, 0.32, 0.218);
  ball(body, cat ? pale : white, 0, 0.292, 0.157, cat ? 0.164 : 0.052, 0.227, 0.07);
  if (cat) {
    ball(head, fur, 0, 0.026, 0, 0.272, 0.233, 0.218);
    for (const s of sides) {
      loft(
        head,
        fur,
        [
          [0.12, 0.107, 0.103, 0.17 * s],
          [0.302, 0.006, 0.005, 0.252 * s],
        ],
        5,
      );
      loft(
        head,
        0xff9d9e,
        [
          [0.156, 0.067, 0.041, 0.18 * s, 0.066],
          [0.268, 0.004, 0.004, 0.235 * s, 0.039],
        ],
        5,
      );
      rod(head, 0x693224, [0.038 * s, 0.209, 0], [0.146 * s, 0.332, 0], 0.017);
      rod(head, 0x693224, [0.146 * s, 0.332, 0], [0.173 * s, 0.447, 0], 0.013);
      for (let i = 0; i < 2; i++)
        rod(
          head,
          0x693224,
          [(0.118 + i * 0.033) * s, 0.3 + i * 0.054, 0],
          [(0.075 + i * 0.152) * s, 0.38 + i * 0.022, 0],
          0.011,
        );
      ball(head, white, s * 0.102, 0.042, 0.178, 0.082, 0.086, 0.048);
      iris(head, s * 0.093, 0.045, 0.212, 0x74be5c, 0.058);
      ball(head, pale, s * 0.063, -0.074, 0.169, 0.108, 0.08, 0.064);
      for (const y of [-0.084, -0.047])
        rod(head, white, [0.115 * s, -0.068, 0.207], [0.297 * s, y, 0.193], 0.004);
      for (let i = 0; i < 2; i++)
        ball(head, 0x424053, 0.24 * s, 0.01 - 0.07 * i, 0, 0.04, 0.018, 0.127).rotation.z = 0.28 * s;
    }
    cyl(head, 0xff839a, 0, -0.038, 0.24, 0.049, 0.006, 0.058, 5);
    ring(body, berry, 0, 0.484, 0, 0.166, 0.05).rotation.x = PI / 2;
    ball(body, gold, 0, 0.454, 0.22, 0.042);
  } else {
    ball(head, skin, 0, 0.014, 0, 0.237, 0.221, 0.197);
    ball(head, white, 0, -0.14, 0.074, 0.251, 0.177, 0.171);
    for (const s of sides) {
      ball(head, white, s * 0.191, -0.028, 0.045, 0.076, 0.146, 0.137);
      ball(head, white, s * 0.092, 0.076, 0.174, 0.089, 0.029, 0.046).rotation.z = -s * 0.155;
      iris(head, s * 0.089, 0.023, 0.195, 0x418298, 0.031);
      ball(head, white, s * 0.067, -0.079, 0.21, 0.108, 0.042, 0.046).rotation.z = -s * 0.28;
      ring(head, gold, s * 0.087, 0.009, 0.222, 0.059, 0.006, 12);
    }
    ball(head, 0xf26a59, 0, -0.02, 0.216, 0.077, 0.061, 0.07);
    loft(head, red, [
      [0.127, 0.25, 0.216],
      [0.254, 0.201, 0.188],
      [0.354, 0.137, 0.124, 0.057],
      [0.352, 0.077, 0.07, 0.196],
      [0.295, 0.02, 0.019, 0.285],
    ]);
    ball(head, white, 0.288, 0.272, 0, 0.077);
    ring(head, white, 0, 0.153, 0, 0.217, 0.056, 14).rotation.x = PI / 2;
    cyl(body, ink, 0, 0.158, 0, 0.279, 0.278, 0.076).scale.z = 0.82;
    box(body, gold, 0, 0.158, 0.237, 0.107, 0.078, 0.021);
  }
  const mouth = ball(head, ink, 0, cat ? -0.132 : -0.126, cat ? 0.185 : 0.238, 0.062, 0.014, 0.014);
  return { mouth, upper: coat, fore: coat, hand: cat ? pale : red };
}

function owl(body, head) {
  const coat = 0x685569,
    milk = 0xf5e6d5;
  ball(body, coat, 0, 0.267, 0, 0.266, 0.347, 0.211);
  ball(body, milk, 0, 0.282, 0.081, 0.198, 0.264, 0.157);
  for (const s of sides) {
    for (let i = 0; i < 4; i++)
      ball(
        body,
        i % 2 ? 0xad8881 : coat,
        s * (0.19 - 0.03 * i),
        0.293 - 0.04 * i,
        0.153,
        0.036,
        0.093,
        0.046,
        true,
      ).rotation.z = s * 0.45;
  }
  ball(head, 0xb49c98, 0, 0.021, 0, 0.264, 0.218, 0.209);
  for (const s of sides) {
    ball(head, milk, s * 0.102, 0.028, 0.12, 0.159, 0.166, 0.104);
    ball(head, 0x553e50, s * 0.105, 0.035, 0.198, 0.103, 0.094, 0.041);
    iris(head, s * 0.108, 0.032, 0.226, 0x493450, 0.072);
    ball(head, milk, s * 0.102, 0.122, 0.194, 0.116, 0.024, 0.048).rotation.z = s * 0.18;
    for (let i = 0; i < 4; i++)
      ball(
        head,
        i % 2 ? 0x8d7683 : milk,
        s * (0.201 - 0.029 * i),
        -0.072 - 0.028 * i,
        0.121,
        0.04,
        0.101,
        0.051,
        true,
      ).rotation.z = s * 0.47;
  }
  loft(
    head,
    0xffc475,
    [
      [-0.198, 0.006, 0.01, 0, 0.281],
      [-0.062, 0.059, 0.054, 0, 0.269],
      [0.014, 0.048, 0.039, 0, 0.209],
    ],
    7,
  );
  for (const s of sides) ball(head, 0x784456, 0.024 * s, -0.04, 0.31, 0.008, 0.013, 0.008);
  const mouth = ball(head, 0xde7d4c, 0, -0.082, 0.237, 0.037, 0.038, 0.034);
  return { mouth, upper: coat, fore: 0x96818c, hand: 0x514359 };
}

function singer(body, head) {
  const hair = 0xff659e,
    ruby = 0xed075a,
    skin = 0xffc69d;
  cyl(body, ink, 0, 0.263, 0, 0.224, 0.17, 0.455);
  cyl(body, gold, 0, 0.106, 0, 0.19, 0.247, 0.097);
  ball(body, hair, 0, 0.379, -0.16, 0.273, 0.347, 0.14);
  ball(head, skin, 0, -0.012, 0, 0.218, 0.219, 0.204);
  ball(head, hair, 0, 0.081, -0.048, 0.261, 0.219, 0.236);
  loft(
    head,
    hair,
    [
      [0.052, 0.016, 0.025, 0, 0.212],
      [0.152, 0.204, 0.106, 0, 0.118],
      [0.24, 0.159, 0.133, 0, 0.054],
      [0.284, 0.088, 0.087],
    ],
    10,
  );
  for (const s of sides) {
    loft(
      head,
      ruby,
      [
        [0.148, 0.085, 0.084, s * 0.174],
        [0.241, 0.095, 0.082, s * 0.204],
        [0.374, 0.007, 0.008, s * 0.258],
      ],
      6,
    );
    loft(
      head,
      hair,
      [
        [-0.278, 0.005, 0.006, s * 0.136, 0.198],
        [-0.123, 0.049, 0.072, s * 0.208, 0.153],
        [0.116, 0.052, 0.081, s * 0.201, 0.093],
        [0.207, 0.033, 0.054, s * 0.163, 0.062],
      ],
      7,
    );
    ball(head, ink, s * 0.087, 0.034, 0.18, 0.091, 0.071, 0.036).rotation.z = s * 0.27;
    ball(head, white, s * 0.085, 0.018, 0.195, 0.074, 0.056, 0.028).rotation.z = s * 0.23;
    ball(head, ink, s * 0.063, 0.023, 0.223, 0.013, 0.045, 0.008);
    rod(head, ink, [s * 0.124, 0.073, 0.195], [s * 0.174, 0.11, 0.171], 0.013);
    ball(body, gold, s * 0.204, 0.448, 0, 0.146, 0.111, 0.172, true);
    ball(body, 0xffdf6b, s * 0.159, 0.437, 0.116, 0.093, 0.106, 0.094, true);
    ball(body, ruby, s * 0.03, 0.421, 0.23, 0.041, 0.049, 0.028).rotation.z = s * -0.56;
  }
  ball(head, 0xd4555b, 0, -0.047, 0.199, 0.017, 0.011, 0.013);
  const mouth = ball(head, ink, 0, -0.092, 0.182, 0.049, 0.013, 0.017);
  return { mouth, upper: skin, fore: 0x920954, hand: 0x810641 };
}

export function featuredGuest(style, body, head) {
  switch (style) {
    case 'Нектар':
      return nektar(body, head);
    case 'Куртка':
      return jacket(body, head);
    case 'Кот':
      return holiday(body, head, true);
    case 'Санта':
      return holiday(body, head, false);
    case 'Сова':
      return owl(body, head);
    case 'Солистка':
      return singer(body, head);
  }
}
