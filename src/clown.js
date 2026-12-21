/**
 * Stylized low-poly Evil Clown (mostly goofy/dumb-looking) character module.
 * Scale: 1 unit = 1 meter, feet flush at y = 0.0, facing +Z.
 *
 * Hierarchy exposes clean articulated pivots for AI bots, walking & jumpscares:
 *   root -> hips -> torso -> neck -> head -> jaw, eyeLeft, eyeRight, browLeft, browRight, bowTie
 *                         -> armLeft -> elbowLeft -> gloveLeft
 *                         -> armRight -> elbowRight -> gloveRight -> mallet
 *                -> legLeft -> kneeLeft -> shoeLeft
 *                -> legRight -> kneeRight -> shoeRight
 */
import * as THREE from 'three';
import {
  createClownSuitTexture,
  createClownPolkaTexture,
  createClownFaceTexture,
  createClownEyeTexture,
} from './textures.js';

export const CLOWN_POSES = ['idle', 'stare', 'wave_dumb', 'run', 'jumpscare'];

export function createEvilClown() {
  const root = new THREE.Group();
  root.name = 'Evil_Clown';

  // --- Materials (stylized low-poly matte + glossy nose & shoes) ---
  const suitTex = createClownSuitTexture();
  const suitMat = new THREE.MeshStandardMaterial({
    map: suitTex,
    roughness: 0.85,
    metalness: 0.03,
    flatShading: true,
  });
  const suitAltMat = new THREE.MeshStandardMaterial({
    map: suitTex.clone(),
    color: 0xe6d2d8,
    roughness: 0.85,
    metalness: 0.03,
    flatShading: true,
  });
  suitAltMat.map.needsUpdate = true;
  suitAltMat.map.offset.x = 0.25;

  const polkaBowMat = new THREE.MeshStandardMaterial({
    map: createClownPolkaTexture('#5b1f78', '#f2c842'),
    roughness: 0.72,
    flatShading: true,
  });
  const polkaHatMat = new THREE.MeshStandardMaterial({
    map: createClownPolkaTexture('#24598c', '#e64d3d'),
    roughness: 0.74,
    flatShading: true,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xeae1d3,
    roughness: 0.7,
    metalness: 0.02,
    flatShading: true,
  });
  const paintedFaceMat = new THREE.MeshStandardMaterial({
    map: createClownFaceTexture(),
    roughness: 0.68,
    metalness: 0.02,
    flatShading: true,
  });
  const redGlossMat = new THREE.MeshStandardMaterial({
    color: 0xd12326,
    roughness: 0.24,
    metalness: 0.14,
    flatShading: true,
  });
  const lipstickMat = new THREE.MeshStandardMaterial({
    color: 0xb81a24,
    roughness: 0.35,
    flatShading: true,
  });
  const eyePaintMat = new THREE.MeshStandardMaterial({
    color: 0x20487a,
    roughness: 0.85,
    flatShading: true,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xc93b1c,
    roughness: 0.9,
    flatShading: true,
  });
  const hairTipMat = new THREE.MeshStandardMaterial({
    color: 0xe05822,
    roughness: 0.88,
    flatShading: true,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0xbd1d24,
    roughness: 0.32,
    metalness: 0.08,
    flatShading: true,
  });
  const yellowTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe6be32,
    roughness: 0.62,
    flatShading: true,
  });
  const ruffleMat = new THREE.MeshStandardMaterial({
    color: 0xf0e8d5,
    roughness: 0.86,
    flatShading: true,
  });
  const ruffleTrimMat = new THREE.MeshStandardMaterial({
    color: 0xc4312d,
    roughness: 0.82,
    flatShading: true,
  });
  const gloveMat = new THREE.MeshStandardMaterial({
    color: 0xeee9df,
    roughness: 0.78,
    flatShading: true,
  });
  const darkMouthMat = new THREE.MeshStandardMaterial({
    color: 0x16090b,
    roughness: 0.95,
  });
  const toothMat = new THREE.MeshStandardMaterial({
    color: 0xdfd3a2,
    roughness: 0.52,
    flatShading: true,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x6e4729,
    roughness: 0.84,
    flatShading: true,
  });
  const strapMat = new THREE.MeshStandardMaterial({
    color: 0x262930,
    roughness: 0.7,
    flatShading: true,
  });
  const eyeLeftMat = new THREE.MeshStandardMaterial({
    map: createClownEyeTexture('#d4a020', 0.78),
    roughness: 0.16,
  });
  const eyeRightMat = new THREE.MeshStandardMaterial({
    map: createClownEyeTexture('#b83024', 1.25),
    roughness: 0.16,
  });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xd93c36,
    roughness: 0.65,
    flatShading: true,
  });

  // =========================================================================
  // HIPS & LEGS (short bow-legged baggy trousers + GIANT red floppy shoes)
  // =========================================================================
  const hips = new THREE.Group();
  hips.name = 'Clown_Hips';
  hips.position.y = 0.82;
  root.add(hips);

  // Pelvis cushion joining both baggy legs
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.22, 8), suitMat);
  pelvis.scale.set(1.18, 1, 0.95);
  pelvis.position.y = 0.04;
  pelvis.castShadow = true;
  hips.add(pelvis);

  function buildLeg(sideSign, name) {
    const leg = new THREE.Group();
    leg.name = name;
    leg.position.set(sideSign * 0.19, 0.0, 0);
    // Slightly goofy duck-footed outward angle
    leg.rotation.y = sideSign * 0.22;
    leg.rotation.z = sideSign * -0.05;

    // Puffy upper baggy thigh
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.145, 0.36, 8), sideSign < 0 ? suitMat : suitAltMat);
    thigh.position.y = -0.18;
    thigh.castShadow = true;
    leg.add(thigh);

    // Knee puff cuff
    const knee = new THREE.Group();
    knee.position.y = -0.36;
    leg.add(knee);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.11, 0.32, 8), sideSign < 0 ? suitMat : suitAltMat);
    shin.position.y = -0.16;
    shin.castShadow = true;
    knee.add(shin);

    // Yellow ankle ruffle band
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 6, 9), yellowTrimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.3;
    knee.add(cuff);

    // Ridiculously HUGE floppy curved red clown shoe (bottom strictly at local y = -0.46 => world y = 0.0)
    const shoe = new THREE.Group();
    shoe.name = `${name}_Shoe`;
    shoe.position.set(0, -0.46, 0.09);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.44), darkMouthMat);
    sole.position.set(0, 0.025, 0.02);
    shoe.add(sole);

    const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.115, 0.14, 8), shoeMat);
    heel.position.set(0, 0.10, -0.09);
    heel.castShadow = true;
    shoe.add(heel);

    const midfoot = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.11, 0.24), shoeMat);
    midfoot.position.set(0, 0.095, 0.03);
    shoe.add(midfoot);

    // Big bulbous upturned clown toe
    const toe = new THREE.Mesh(new THREE.IcosahedronGeometry(0.135, 1), shoeMat);
    toe.scale.set(0.95, 0.72, 1.18);
    toe.position.set(0, 0.125, 0.19);
    toe.castShadow = true;
    shoe.add(toe);

    // Yellow stitched bumper stripe on toe tip
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.018, 5, 8), yellowTrimMat);
    stripe.rotation.y = Math.PI / 2;
    stripe.position.set(0, 0.11, 0.19);
    shoe.add(stripe);

    knee.add(shoe);
    return { leg, knee, shoe };
  }

  const leftLeg = buildLeg(-1, 'Clown_Leg_Left');
  const rightLeg = buildLeg(1, 'Clown_Leg_Right');
  hips.add(leftLeg.leg, rightLeg.leg);

  // =========================================================================
  // TORSO (bloated pear belly, suspenders, pom-poms, giant ruffle, crooked bow tie)
  // =========================================================================
  const torso = new THREE.Group();
  torso.name = 'Clown_Torso';
  torso.position.y = 0.12;
  hips.add(torso);

  // Big pear-shaped circus jumpsuit belly
  const belly = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1), suitMat);
  belly.scale.set(1.06, 1.16, 1.02);
  belly.position.set(0, 0.28, 0.04);
  belly.castShadow = true;
  torso.add(belly);

  // Narrower slouchy upper chest
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.34, 0.34, 9), suitAltMat);
  chest.position.set(0, 0.56, 0.0);
  chest.castShadow = true;
  torso.add(chest);

  // Suspenders & brass buckles
  for (const sx of [-0.16, 0.16]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.62, 0.42), strapMat);
    strap.position.set(sx, 0.4, 0.03);
    strap.rotation.z = sx * -0.18;
    torso.add(strap);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.055, 0.04), yellowTrimMat);
    buckle.position.set(sx * 1.12, 0.16, 0.27);
    torso.add(buckle);
  }

  // 3 mismatched fuzzy pom-pom buttons running down his fat belly
  const pomColors = [0xd92828, 0xe8c434, 0x2ca39e];
  const pomSizes = [0.068, 0.082, 0.062];
  const pomYs = [0.56, 0.37, 0.19];
  const pomZs = [0.30, 0.38, 0.34];
  for (let i = 0; i < 3; i++) {
    const pom = new THREE.Mesh(
      new THREE.IcosahedronGeometry(pomSizes[i], 0),
      new THREE.MeshStandardMaterial({ color: pomColors[i], roughness: 0.9, flatShading: true })
    );
    pom.position.set(i === 1 ? 0.025 : -0.01, pomYs[i], pomZs[i]);
    pom.castShadow = true;
    torso.add(pom);
  }

  // Thick scalloped pleated clown neck ruff (14 alternating cones/discs)
  const ruff = new THREE.Group();
  ruff.name = 'Clown_Neck_Ruff';
  ruff.position.set(0, 0.72, 0.02);
  const ruffCount = 14;
  for (let i = 0; i < ruffCount; i++) {
    const a = (i / ruffCount) * Math.PI * 2;
    const pleat = new THREE.Mesh(
      new THREE.ConeGeometry(0.095, 0.22, 5),
      i % 2 === 0 ? ruffleMat : ruffleTrimMat
    );
    pleat.position.set(Math.cos(a) * 0.22, (i % 2 === 0 ? 0.015 : -0.01), Math.sin(a) * 0.21);
    pleat.rotation.z = -Math.cos(a) * 1.48;
    pleat.rotation.x = Math.sin(a) * 1.48;
    pleat.scale.set(1, 1, 0.52);
    ruff.add(pleat);
  }
  torso.add(ruff);

  // Absurdly oversized crooked bow tie under the chin
  const bowTie = new THREE.Group();
  bowTie.name = 'Clown_Bow_Tie';
  bowTie.position.set(0.02, 0.68, 0.29);
  bowTie.rotation.z = 0.14; // permanently crooked
  const bowKnot = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 0), polkaBowMat);
  bowTie.add(bowKnot);
  for (const bs of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 4), polkaBowMat);
    wing.rotation.z = bs * (Math.PI / 2);
    wing.scale.set(1, 1, 0.45);
    wing.position.set(bs * 0.13, 0, 0);
    bowTie.add(wing);
  }
  torso.add(bowTie);

  // =========================================================================
  // HEAD (oversized dopey egg-skull, hinged jaw, crooked teeth, mismatched eyes!)
  // =========================================================================
  const neck = new THREE.Group();
  neck.name = 'Clown_Neck';
  neck.position.set(0, 0.78, 0.02);
  torso.add(neck);

  const head = new THREE.Group();
  head.name = 'Clown_Head';
  head.position.set(0, 0.22, 0.02);
  neck.add(head);

  // Slightly squashed bulbous low-poly skull
  const skull = new THREE.Mesh(new THREE.IcosahedronGeometry(0.27, 1), paintedFaceMat);
  skull.scale.set(1.04, 1.14, 1.0);
  skull.position.y = 0.06;
  skull.castShadow = true;
  head.add(skull);

  // Shiny slightly greasy forehead bump / bald dome
  const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), faceMat);
  dome.scale.set(1.05, 0.68, 0.96);
  dome.position.set(0, 0.27, -0.01);
  head.add(dome);

  // Protruding goofy ears
  for (const es of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.IcosahedronGeometry(0.065, 0), faceMat);
    ear.scale.set(0.65, 1.15, 0.85);
    ear.position.set(es * 0.27, 0.05, -0.02);
    head.add(ear);
  }

  // Painted rosy low-poly cheek discs
  for (const cs of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.022, 8), cheekMat);
    cheek.rotation.x = Math.PI / 2;
    cheek.rotation.z = cs * 0.22;
    cheek.position.set(cs * 0.165, 0.0, 0.232);
    cheek.rotation.y = cs * 0.56;
    head.add(cheek);
  }

  // Painted blue diamond patches around eyes (classic sad-evil clown paint)
  for (const es of [-1, 1]) {
    const topTri = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.13, 3), eyePaintMat);
    topTri.position.set(es * 0.1, 0.215, 0.242);
    topTri.rotation.x = -0.25;
    topTri.rotation.z = es * -0.08;
    topTri.scale.set(0.9, 1, 0.25);
    head.add(topTri);

    const botTri = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 3), eyePaintMat);
    botTri.position.set(es * 0.105, 0.015, 0.246);
    botTri.rotation.x = Math.PI + 0.18;
    botTri.scale.set(0.85, 1, 0.25);
    head.add(botTri);
  }

  // Deep dark eye sockets
  const socketMat = new THREE.MeshStandardMaterial({ color: 0x0f0c12, roughness: 0.95 });
  for (const es of [-1, 1]) {
    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.04, 10), socketMat);
    socket.rotation.x = Math.PI / 2;
    socket.position.set(es * 0.1, 0.118, 0.242);
    socket.rotation.y = es * 0.22;
    head.add(socket);
  }

  // Mismatched unhinged eyes: LEFT eye huge wide manic; RIGHT eye squinting dumb/angry!
  const eyeLeft = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), eyeLeftMat);
  eyeLeft.name = 'Clown_Eye_Left';
  eyeLeft.position.set(-0.1, 0.122, 0.256);
  // Three.js SphereGeometry UV center faces +X by default -> rotate -PI/2 to face +Z
  eyeLeft.rotation.y = -Math.PI / 2 + 0.12;
  head.add(eyeLeft);

  const eyeRight = new THREE.Mesh(new THREE.SphereGeometry(0.049, 12, 10), eyeRightMat);
  eyeRight.name = 'Clown_Eye_Right';
  eyeRight.position.set(0.105, 0.112, 0.258);
  eyeRight.rotation.y = -Math.PI / 2 - 0.24; // derpy outward lazy eye!
  eyeRight.rotation.x = 0.18;
  head.add(eyeRight);

  // Heavy upper eyelid slab giving the right eye a dumb evil squint
  const eyelidMat = new THREE.MeshStandardMaterial({ color: 0xd4c9ba, roughness: 0.75, flatShading: true });
  const rightLid = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.036, 0.06), eyelidMat);
  rightLid.position.set(0.105, 0.145, 0.282);
  rightLid.rotation.z = 0.22;
  head.add(rightLid);

  // Thick asymmetrical villain eyebrows (left slammed angry down, right confused way UP!)
  const browLeft = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.038, 0.048), hairMat);
  browLeft.name = 'Clown_Brow_Left';
  browLeft.position.set(-0.105, 0.2, 0.28);
  browLeft.rotation.z = -0.38;
  head.add(browLeft);

  const browRight = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.038, 0.048), hairMat);
  browRight.name = 'Clown_Brow_Right';
  browRight.position.set(0.108, 0.242, 0.272);
  browRight.rotation.z = 0.26;
  head.add(browRight);

  // Iconic giant glossy red rubber bulb nose
  const nose = new THREE.Mesh(new THREE.IcosahedronGeometry(0.084, 1), redGlossMat);
  nose.name = 'Clown_Nose';
  nose.position.set(0.0, 0.056, 0.326);
  nose.castShadow = true;
  head.add(nose);

  // Smeared upper crimson lip + dark gaping mouth cavity
  const mouthBack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.12), darkMouthMat);
  mouthBack.position.set(0, -0.098, 0.222);
  head.add(mouthBack);

  const upperLip = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.026, 6, 12, Math.PI), lipstickMat);
  upperLip.position.set(0, -0.078, 0.272);
  upperLip.scale.set(1.16, 0.42, 1.0);
  head.add(upperLip);

  // Upper crooked teeth row (with funny missing gap!)
  const grin = [mouthBack, upperLip];
  for (const tx of [-0.095, -0.048, 0.045, 0.092]) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.042, 0.026), toothMat);
    tooth.position.set(tx, -0.082, 0.278);
    tooth.rotation.z = tx * -1.4;
    head.add(tooth);
    grin.push(tooth);
  }

  // Articulated hinged lower jaw with smeared crimson grin & dumb underbite teeth
  const jaw = new THREE.Group();
  jaw.name = 'Clown_Jaw';
  jaw.position.set(0, -0.09, 0.14);
  head.add(jaw);

  const chin = new THREE.Mesh(new THREE.IcosahedronGeometry(0.165, 1), faceMat);
  chin.scale.set(1.22, 0.62, 1.0);
  chin.position.set(0, -0.08, 0.075);
  jaw.add(chin);

  const lowerLip = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.03, 6, 12, Math.PI), lipstickMat);
  lowerLip.rotation.z = Math.PI;
  lowerLip.position.set(0, -0.036, 0.126);
  lowerLip.scale.set(1.15, 0.72, 1.0);
  jaw.add(lowerLip);

  // Lower goofy snaggle teeth (1 huge front buck tooth sticking up!)
  for (const [tx, th, tz] of [[-0.082, 0.038, 0.08], [-0.02, 0.056, -0.1], [0.065, 0.034, 0.14]]) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.036, th, 0.026), toothMat);
    tooth.position.set(tx, -0.016, 0.135);
    tooth.rotation.z = tz;
    jaw.add(tooth);
  }

  // Wild asymmetrical low-poly hair puff bursts on sides & back
  const hairGroup = new THREE.Group();
  hairGroup.name = 'Clown_Hair';
  const tufts = [
    // Left wild burst (bigger!)
    [-0.28, 0.16, -0.02, 0.12, true],
    [-0.33, 0.23, 0.03, 0.095, false],
    [-0.29, 0.08, -0.08, 0.105, true],
    [-0.24, 0.24, -0.12, 0.10, false],
    // Right wild burst (slightly lopsided)
    [0.27, 0.14, 0.0, 0.11, true],
    [0.32, 0.22, -0.04, 0.088, false],
    [0.28, 0.06, -0.08, 0.10, false],
    // Back curls
    [-0.14, 0.16, -0.24, 0.115, true],
    [0.0, 0.12, -0.26, 0.125, false],
    [0.15, 0.17, -0.23, 0.11, true],
  ];
  for (const [hx, hy, hz, r, alt] of tufts) {
    const t = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), alt ? hairTipMat : hairMat);
    t.position.set(hx, hy, hz);
    t.rotation.set(hx * 3, hy * 5, hz * 2);
    t.castShadow = true;
    hairGroup.add(t);
  }
  head.add(hairGroup);

  // Tiny tilted polka-dot party hat strapped crookedly onto bald dome
  const hat = new THREE.Group();
  hat.name = 'Clown_Party_Hat';
  hat.position.set(0.08, 0.36, 0.02);
  hat.rotation.z = -0.34;
  hat.rotation.x = 0.12;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.34, 9), polkaHatMat);
  cone.position.y = 0.17;
  cone.castShadow = true;
  hat.add(cone);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.02, 5, 10), yellowTrimMat);
  brim.rotation.x = Math.PI / 2;
  hat.add(brim);
  const hatPom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.048, 0), yellowTrimMat);
  hatPom.position.y = 0.35;
  hat.add(hatPom);
  head.add(hat);

  // =========================================================================
  // ARMS, WHITE CARTOON GLOVES & GOOFY OVERSIZED POLKA-DOT MALLET
  // =========================================================================
  function buildArm(sideSign, name) {
    const arm = new THREE.Group();
    arm.name = name;
    arm.position.set(sideSign * 0.34, 0.62, 0.0);

    // Puffy circus shoulder
    const shoulder = new THREE.Mesh(new THREE.IcosahedronGeometry(0.125, 0), sideSign < 0 ? suitAltMat : suitMat);
    shoulder.castShadow = true;
    arm.add(shoulder);

    // Upper sleeve
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.34, 7), sideSign < 0 ? suitAltMat : suitMat);
    upper.position.y = -0.18;
    upper.castShadow = true;
    arm.add(upper);

    // Elbow pivot
    const elbow = new THREE.Group();
    elbow.name = `${name}_Elbow`;
    elbow.position.y = -0.35;
    arm.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.072, 0.32, 7), sideSign < 0 ? suitAltMat : suitMat);
    forearm.position.y = -0.16;
    forearm.castShadow = true;
    elbow.add(forearm);

    // White ruffled wrist cuff
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.028, 6, 9), ruffleMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.3;
    elbow.add(cuff);

    // Chunky cartoon white glove
    const glove = new THREE.Group();
    glove.name = `${name}_Glove`;
    glove.position.y = -0.38;
    const palm = new THREE.Mesh(new THREE.IcosahedronGeometry(0.088, 1), gloveMat);
    palm.scale.set(0.95, 1.05, 0.72);
    palm.castShadow = true;
    glove.add(palm);

    // 4 thick curled fingers + goofy thumb
    for (let f = 0; f < 4; f++) {
      const fx = (f - 1.5) * 0.036;
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.11, 5), gloveMat);
      finger.position.set(fx, -0.095, 0.015);
      finger.rotation.x = 0.25;
      glove.add(finger);
    }
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.085, 5), gloveMat);
    thumb.position.set(-sideSign * 0.082, -0.02, 0.035);
    thumb.rotation.z = sideSign * 0.7;
    glove.add(thumb);

    elbow.add(glove);
    return { arm, elbow, glove };
  }

  const leftArm = buildArm(-1, 'Clown_Arm_Left');
  const rightArm = buildArm(1, 'Clown_Arm_Right');
  torso.add(leftArm.arm, rightArm.arm);

  // Giant goofy polka-dot squeaky carnival mallet clutched in his RIGHT glove
  const mallet = new THREE.Group();
  mallet.name = 'Clown_Mallet';
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.88, 7), woodMat);
  handle.position.y = 0.24;
  handle.castShadow = true;
  mallet.add(handle);

  const headBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.42, 10), polkaBowMat);
  headBarrel.rotation.z = Math.PI / 2;
  headBarrel.position.y = 0.66;
  headBarrel.castShadow = true;
  mallet.add(headBarrel);

  for (const es of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.156, 0.156, 0.055, 10), redGlossMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(es * 0.21, 0.66, 0);
    mallet.add(cap);
  }
  mallet.position.set(0, -0.06, 0.06);
  mallet.rotation.x = Math.PI * 0.36;
  rightArm.glove.add(mallet);

  // =========================================================================
  // ANIMATION & POSES
  // =========================================================================
  let activePose = 'idle';
  let t = 0;

  function setPose(poseName) {
    activePose = CLOWN_POSES.includes(poseName) ? poseName : 'idle';
    return activePose;
  }

  function resetBasePose() {
    hips.position.y = 0.82;
    hips.rotation.set(0, 0, 0);
    torso.rotation.set(0.06, 0, 0); // subtle dopey slouch
    neck.rotation.set(0, 0, 0);
    head.rotation.set(0, 0, 0.08);
    jaw.rotation.set(0.24, 0, 0); // dumb hanging mouth
    bowTie.rotation.set(0, 0, 0.14);

    leftArm.arm.rotation.set(0.08, 0, -0.22);
    leftArm.elbow.rotation.set(-0.35, 0, 0);
    rightArm.arm.rotation.set(-0.42, 0, 0.24);
    rightArm.elbow.rotation.set(-0.68, 0, 0);

    leftLeg.leg.rotation.set(0, -0.22, 0.05);
    leftLeg.knee.rotation.set(0, 0, 0);
    rightLeg.leg.rotation.set(0, 0.22, -0.05);
    rightLeg.knee.rotation.set(0, 0, 0);
  }

  function update(dt) {
    t += dt;
    resetBasePose();

    if (activePose === 'idle') {
      const breath = Math.sin(t * 1.9);
      torso.scale.set(1 + breath * 0.015, 1 + breath * 0.018, 1 + breath * 0.02);
      head.rotation.z = 0.11 + Math.sin(t * 0.8) * 0.08;
      head.rotation.y = Math.sin(t * 0.55) * 0.14;
      // Occasional derpy jaw clack
      jaw.rotation.x = 0.22 + Math.max(0, Math.sin(t * 3.1)) * 0.18;
      // Cross-eyed independent twitching
      eyeLeft.rotation.y = -Math.PI / 2 + 0.14 + Math.sin(t * 2.2) * 0.08;
      eyeRight.rotation.y = -Math.PI / 2 - 0.28 + Math.cos(t * 1.1) * 0.12;
      bowTie.rotation.z = 0.14 + Math.sin(t * 2.6) * 0.06;
      rightArm.elbow.rotation.x = -0.68 + Math.sin(t * 1.9) * 0.08;
      leftArm.arm.rotation.x = 0.08 + Math.sin(t * 1.9 + 1.0) * 0.06;
    } else if (activePose === 'stare') {
      torso.rotation.x = 0.22; // creepy forward lean
      head.rotation.x = -0.18;
      head.rotation.z = -0.16 + Math.sin(t * 7.5) * 0.02;
      jaw.rotation.x = 0.08;
      eyeLeft.rotation.y = -Math.PI / 2;
      eyeRight.rotation.y = -Math.PI / 2 - 0.08;
      leftArm.arm.rotation.set(-0.25, 0, -0.34);
      rightArm.arm.rotation.set(-0.95, 0, 0.18);
      rightArm.elbow.rotation.x = -0.52;
    } else if (activePose === 'wave_dumb') {
      head.rotation.z = 0.2 + Math.sin(t * 2.5) * 0.08;
      jaw.rotation.x = 0.36 + Math.sin(t * 5.0) * 0.1;
      // Frantic goofy high wave with left gloved hand
      leftArm.arm.rotation.set(-0.15, 0, -2.35);
      leftArm.elbow.rotation.set(0, 0, -0.35 + Math.sin(t * 9.5) * 0.48);
      // Right hand casually swings mallet
      rightArm.arm.rotation.set(-0.35, 0, 0.38);
      rightArm.elbow.rotation.x = -0.5 + Math.sin(t * 4.2) * 0.25;
      bowTie.rotation.z = t * 4.0; // spinning clown bow tie!
    } else if (activePose === 'run') {
      const s = Math.sin(t * 9.5);
      hips.position.y = 0.8 + Math.abs(s) * 0.1;
      torso.rotation.set(0.32, s * 0.16, -s * 0.08);
      head.rotation.set(-0.12, -s * 0.12, Math.sin(t * 11) * 0.14);
      jaw.rotation.x = 0.42 + Math.abs(s) * 0.18;
      leftLeg.leg.rotation.x = s * 0.72;
      leftLeg.knee.rotation.x = Math.max(0, -s * 0.65);
      rightLeg.leg.rotation.x = -s * 0.72;
      rightLeg.knee.rotation.x = Math.max(0, s * 0.65);
      leftArm.arm.rotation.set(-s * 0.65, 0, -0.45);
      leftArm.elbow.rotation.x = -0.75;
      rightArm.arm.rotation.set(s * 0.55 - 0.5, 0, 0.35);
      rightArm.elbow.rotation.x = -0.85;
    } else if (activePose === 'jumpscare') {
      const j = Math.sin(t * 36.0);
      torso.rotation.set(0.26, j * 0.12, j * 0.08);
      head.rotation.set(-0.08, j * 0.18, j * 0.14);
      jaw.rotation.x = 0.68 + Math.abs(j) * 0.24;
      eyeLeft.rotation.y = -Math.PI / 2 + j * 0.12;
      eyeRight.rotation.y = -Math.PI / 2 - 0.18 - j * 0.12;
      leftArm.arm.rotation.set(-1.35 + j * 0.18, 0.25, -0.35);
      leftArm.elbow.rotation.x = -0.45;
      rightArm.arm.rotation.set(-1.45 - j * 0.18, -0.25, 0.35);
      rightArm.elbow.rotation.x = -0.55;
      bowTie.rotation.z = t * 12.0;
    }
  }

  resetBasePose();

  return {
    root,
    joints: {
      hips,
      torso,
      neck,
      head,
      jaw,
      eyeLeft,
      eyeRight,
      rightLid,
      grin,
      browLeft,
      browRight,
      bowTie,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      mallet,
    },
    getPose: () => activePose,
    setPose,
    update,
  };
}
