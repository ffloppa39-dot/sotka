/**
 * Classic Five Nights at Freddy's (FNaF 1) 3D Pizzeria Map Module.
 *
 * Units: 1 Three.js unit = 1 meter, Y up, North = -Z, South = +Z, West = -X, East = +X.
 * All 10 rooms are grouped by name under `root`, ceiling geometry is isolated in `Ceiling`,
 * and interactive objects expose clean pivots and helper methods for game integration.
 */
import * as THREE from 'three';
import {
  WALL_HEIGHT,
  WALL_THICKNESS,
  WallBuilder,
  createFloorSlab,
  createCeilingSlab,
} from './geometry.js';
import {
  createCheckerTexture,
  createDiningFloorTexture,
  createFnafWallTexture,
  createRestroomWallTexture,
  createWoodPlankTexture,
  createCurtainTexture,
  createStageBackdropTexture,
  createCeilingTexture,
  createSecurityDoorTexture,
  createOutOfOrderTexture,
  createPosterPlaceholderTexture,
  createMonitorScreenTexture,
  createTableclothTexture,
  createBrushedSteelTexture,
  createPizzaBoxTexture,
  scaleTileTexture,
} from './textures.js';
import { CAMERA_PRESETS } from './cameras.js';

/** Exact centerline room bounds [x0, x1, z0, z1] (meters). */
export const ROOM_BOUNDS = {
  Show_Stage: { x0: -3.8, x1: 3.8, z0: -9.2, z1: -5.0 },
  Dining_Area: { x0: -9.0, x1: 9.0, z0: -5.0, z1: 5.0 },
  Backstage: { x0: -13.6, x1: -9.0, z0: -5.0, z1: -0.4 },
  Pirate_Cove: { x0: -12.6, x1: -9.0, z0: 0.6, z1: 4.6 },
  Restrooms_Hall: { x0: 9.0, x1: 11.8, z0: -5.0, z1: 4.2 },
  Restroom_North: { x0: 11.8, x1: 16.4, z0: -4.6, z1: -0.6 },
  Restroom_South: { x0: 11.8, x1: 16.4, z0: 0.2, z1: 4.2 },
  West_Hall: { x0: -5.0, x1: -2.2, z0: 5.0, z1: 15.6 },
  Supply_Closet: { x0: -8.2, x1: -5.0, z0: 8.6, z1: 12.2 },
  East_Hall: { x0: 2.2, x1: 5.0, z0: 5.0, z1: 15.6 },
  Office: { x0: -2.2, x1: 2.2, z0: 10.0, z1: 15.6 },
  Kitchen: { x0: 5.0, x1: 10.6, z0: 5.0, z1: 10.6 },
};

const ROOM_NAMES = [
  'Office',
  'West_Hall',
  'Supply_Closet',
  'East_Hall',
  'Dining_Area',
  'Show_Stage',
  'Pirate_Cove',
  'Backstage',
  'Restrooms',
  'Kitchen',
];

export function buildFnafMap({ street = false } = {}) {
  const root = new THREE.Group();
  root.name = 'FNAF1_Pizzeria_Map';

  // Separate top-level groups
  const rooms = {};
  for (const name of ROOM_NAMES) {
    const g = new THREE.Group();
    g.name = name;
    rooms[name] = g;
    root.add(g);
  }

  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = 'Ceiling';
  root.add(ceilingGroup);

  const posterSlotsGroup = new THREE.Group();
  posterSlotsGroup.name = 'Poster_Slots';
  root.add(posterSlotsGroup);

  const lightsGroup = new THREE.Group();
  lightsGroup.name = 'Lights';
  root.add(lightsGroup);

  // --- Shared procedural textures & materials ---
  const bwTileBase = createCheckerTexture('#c8ccd2', '#1b1d22', { size: 256, grout: '#0d0f13' });
  const kitchenTileBase = createCheckerTexture('#8d949b', '#2f343c', { size: 256, grout: '#191c22' });
  const wallTex = createFnafWallTexture();
  const restroomWallTex = createRestroomWallTexture();
  const woodTex = createWoodPlankTexture();
  const stageCurtainTex = createCurtainTexture({ base: '#622d84', fold: '#290f3a', stars: false });
  const coveCurtainTex = createCurtainTexture({ base: '#5f257d', fold: '#240b33', stars: true });
  const ceilingTex = createCeilingTexture();
  const doorTex = createSecurityDoorTexture();
  const tableclothTex = createTableclothTexture();

  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    roughness: 0.88,
    metalness: 0.04,
  });
  const restroomWallMat = new THREE.MeshStandardMaterial({
    map: restroomWallTex,
    roughness: 0.72,
    metalness: 0.06,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1d2026,
    roughness: 0.65,
    metalness: 0.35,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: 0x202329,
    roughness: 0.9,
    metalness: 0.05,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x8eaac4,
    roughness: 0.14,
    metalness: 0.25,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.78,
    metalness: 0.05,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a1e,
    roughness: 0.82,
    metalness: 0.04,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x626975,
    roughness: 0.38,
    metalness: 0.68,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x25282e,
    roughness: 0.45,
    metalness: 0.55,
  });
  const ceilingMat = new THREE.MeshStandardMaterial({
    map: ceilingTex,
    roughness: 0.92,
    metalness: 0.02,
  });
  const stageCurtainMat = new THREE.MeshStandardMaterial({
    map: stageCurtainTex,
    roughness: 0.88,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const coveCurtainMat = new THREE.MeshStandardMaterial({
    map: coveCurtainTex,
    roughness: 0.86,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  const wb = new WallBuilder(wallMat, glassMat, frameMat, capMat);

  function addRoomFloor(parent, bounds, baseTex, metersPerTile = 1.0, name = 'Floor') {
    const w = bounds.x1 - bounds.x0;
    const d = bounds.z1 - bounds.z0;
    const tex = scaleTileTexture(baseTex, w, d, metersPerTile);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.62,
      metalness: 0.08,
    });
    const slab = createFloorSlab(bounds.x0, bounds.x1, bounds.z0, bounds.z1, mat, name);
    parent.add(slab);
    return slab;
  }

  function addRoomCeiling(roomName, bounds, fixturePoints = [], parent = ceilingGroup) {
    const g = new THREE.Group();
    g.name = `Ceiling_${roomName}`;
    const w = bounds.x1 - bounds.x0;
    const d = bounds.z1 - bounds.z0;
    const tex = scaleTileTexture(ceilingTex, w, d, 1.5);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.95,
      metalness: 0.02,
    });
    g.add(createCeilingSlab(bounds.x0, bounds.x1, bounds.z0, bounds.z1, mat, `CeilingSlab_${roomName}`));

    // Visual ceiling light fixture housings (hidden together with ceiling)
    const housingMat = darkMetalMat;
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff0d0,
      emissive: 0xffd28e,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    for (const [fx, fz] of fixturePoints) {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.28), housingMat);
      housing.position.set(fx, WALL_HEIGHT - 0.02, fz);
      g.add(housing);
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.04, 0.16), bulbMat);
      bulb.position.set(fx, WALL_HEIGHT - 0.06, fz);
      g.add(bulb);
    }

    parent.add(g);
    return g;
  }

  // =========================================================================
  // 1. DINING AREA (CAM 1B) — Central hub
  // =========================================================================
  {
    const b = ROOM_BOUNDS.Dining_Area;
    const g = rooms.Dining_Area;

    // Signature red-and-blue checkered center with grey-white border
    const diningFloorTex = createDiningFloorTexture(b.x1 - b.x0, b.z1 - b.z0);
    const diningFloorMat = new THREE.MeshStandardMaterial({
      map: diningFloorTex,
      roughness: 0.58,
      metalness: 0.1,
    });
    g.add(createFloorSlab(b.x0, b.x1, b.z0, b.z1, diningFloorMat, 'Floor_Dining_Area'));

    // North wall (z = -5.0): wide opening to Show Stage [-3.2 .. +3.2]
    wb.addWallX(g, b.z0, b.x0, b.x1, {
      openings: [
        { a: -3.2, b: 3.2, bottom: 0, top: 3.35, type: 'arch' },
        ...(street ? [-7.35,7.35].map(x => ({a:x-1.01,b:x+1.01,top:2.7,type:'door'})) : []),
      ],
    });
    // South wall (z = +5.0): doorways to West Hall, East Hall, and Kitchen
    wb.addWallX(g, b.z1, b.x0, b.x1, {
      openings: [
        { a: -4.4, b: -2.8, bottom: 0, top: 2.75, type: 'door' },
        { a: 2.8, b: 4.4, bottom: 0, top: 2.75, type: 'door' },
        { a: 7.05, b: 8.65, bottom: 0, top: 2.65, type: 'door' },
      ],
    });
    // West wall (x = -9.0): doorway to Backstage + wide alcove to Pirate Cove
    wb.addWallZ(g, b.x0, b.z0, b.z1, {
      openings: [
        { a: -3.4, b: -1.8, bottom: 0, top: 2.65, type: 'door' },
        { a: 0.9, b: 4.3, bottom: 0, top: 3.2, type: 'arch' },
      ],
    });
    // East wall (x = +9.0): doorway to Restrooms corridor
    wb.addWallZ(g, b.x1, b.z0, b.z1, {
      openings: [{ a: -2.6, b: -1.0, bottom: 0, top: 2.7, type: 'door' }],
    });

    // 3 rows × 3 columns of long party tables with white tablecloths & red/blue chairs
    const clothMat = new THREE.MeshStandardMaterial({ map: tableclothTex, roughness: 0.8 });
    const legMat = darkMetalMat;
    const redChairMat = new THREE.MeshStandardMaterial({ color: 0xb83630, roughness: 0.65 });
    const blueChairMat = new THREE.MeshStandardMaterial({ color: 0x2f5398, roughness: 0.65 });
    const hatMat1 = new THREE.MeshStandardMaterial({ color: 0xe3b432, roughness: 0.6 });
    const hatMat2 = new THREE.MeshStandardMaterial({ color: 0xc9423a, roughness: 0.6 });
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f6, roughness: 0.5 });

    const tableCols = [-4.2, 0.0, 4.2];
    const tableRows = [-2.2, 0.2, 2.6];

    for (let r = 0; r < tableRows.length; r++) {
      for (let c = 0; c < tableCols.length; c++) {
        const tg = buildPartyTable(clothMat, legMat, redChairMat, blueChairMat, plateMat, r % 2 === 0 ? hatMat1 : hatMat2, (r + c) % 2 === 0);
        tg.position.set(tableCols[c], 0, tableRows[r]);
        g.add(tg);
      }
    }

    addRoomCeiling('Dining_Area', b, [
      [-4.2, -1.5], [4.2, -1.5],
      [0.0, 0.8],
      [-4.2, 2.5], [4.2, 2.5],
    ]);
  }

  // =========================================================================
  // 2. SHOW STAGE (CAM 1A) — North of Dining Area
  // =========================================================================
  {
    const b = ROOM_BOUNDS.Show_Stage;
    const g = rooms.Show_Stage;

    addRoomFloor(g, b, bwTileBase, 1.0, 'Floor_Show_Stage');
    wb.addWallX(g, b.z0, b.x0, b.x1);
    wb.addWallZ(g, b.x0, b.z0, b.z1);
    wb.addWallZ(g, b.x1, b.z0, b.z1);

    // Raised wooden stage deck (inset cleanly 1cm inside inner walls to avoid coplanar overlap)
    const deckH = 0.48;
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(b.x1 - b.x0 - WALL_THICKNESS - 0.02, deckH, b.z1 - b.z0 - WALL_THICKNESS * 0.7),
      woodMat
    );
    deck.name = 'Show_Stage_Deck';
    deck.position.set(0, deckH * 0.5, (b.z0 + b.z1) * 0.5 + 0.06);
    deck.receiveShadow = true;
    deck.castShadow = true;
    g.add(deck);

    // Front step leading down to Dining Area
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 0.52), woodMat);
    step.position.set(0, 0.12, b.z1 + 0.18);
    step.receiveShadow = true;
    step.castShadow = true;
    g.add(step);

    // Stage mural backdrop (clouds + sun) mounted 3cm off the inner back wall
    const backdropTex = createStageBackdropTexture();
    const backdropMat = new THREE.MeshStandardMaterial({
      map: backdropTex,
      roughness: 0.88,
      metalness: 0.02,
    });
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(b.x1 - b.x0 - WALL_THICKNESS * 1.1, WALL_HEIGHT - deckH - 0.1),
      backdropMat
    );
    backdrop.name = 'Stage_Backdrop_Mural';
    backdrop.position.set(0, deckH + (WALL_HEIGHT - deckH - 0.1) * 0.5, b.z0 + WALL_THICKNESS * 0.5 + 0.025);
    g.add(backdrop);

    // Two classic floor speakers on stage corners
    for (const sx of [-2.55, 2.55]) {
      const spk = buildSpeaker(darkMetalMat);
      spk.position.set(sx, deckH, -5.85);
      spk.rotation.y = sx < 0 ? 0.16 : -0.16;
      g.add(spk);
    }

    // Purple curtains framing left/right of the stage + valance bar
    const valance = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.48, 0.34), stageCurtainMat);
    valance.position.set(0, 3.16, -5.05);
    g.add(valance);

    const leftCurtain = buildPleatedCurtain(1.15, 2.95, 0.32, stageCurtainMat);
    leftCurtain.position.set(-2.75, deckH, -5.28);
    g.add(leftCurtain);

    const rightCurtain = buildPleatedCurtain(1.15, 2.95, 0.32, stageCurtainMat);
    rightCurtain.position.set(2.75, deckH, -5.28);
    g.add(rightCurtain);

    // Subtle performer spawn rings (makes future animatronic placement effortless)
    const markerMat = new THREE.MeshStandardMaterial({
      color: 0x3b2a1c,
      roughness: 0.9,
    });
    for (const mx of [-1.45, 0, 1.45]) {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.015, 16), markerMat);
      pad.position.set(mx, deckH + 0.008, -7.15);
      g.add(pad);
    }

    addRoomCeiling('Show_Stage', b, [[-1.6, -6.5], [1.6, -6.5]]);
  }

  // =========================================================================
  // 3. BACKSTAGE (CAM 5) — Upper-left room
  // =========================================================================
  {
    const b = ROOM_BOUNDS.Backstage;
    const g = rooms.Backstage;

    addRoomFloor(g, b, bwTileBase, 1.0, 'Floor_Backstage');
    wb.addWallX(g, b.z0, b.x0, b.x1);
    wb.addWallX(g, b.z1, b.x0, b.x1);
    wb.addWallZ(g, b.x0, b.z0, b.z1);
    // East wall shared with Dining Area

    // Long heavy worktable
    const table = new THREE.Group();
    table.name = 'Backstage_Worktable';
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 2.5), darkWoodMat);
    top.position.y = 0.84;
    top.castShadow = true;
    top.receiveShadow = true;
    table.add(top);
    for (const [lx, lz] of [[-0.45, -1.1], [0.45, -1.1], [-0.45, 1.1], [0.45, 1.1]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.84, 0.08), darkMetalMat);
      leg.position.set(lx, 0.42, lz);
      leg.castShadow = true;
      table.add(leg);
    }
    // Simple stylized endoskeleton prop resting on the worktable
    const endo = buildEndoProp(metalMat);
    endo.position.set(0.05, 0.88, -0.35);
    table.add(endo);

    table.position.set(-12.1, 0, -2.5);
    g.add(table);

    // Shelves along north wall with colorful spare head/mask primitives
    const shelfUnit = buildShelfUnit(3.4, 2.35, 0.55, 4, darkWoodMat, darkMetalMat);
    shelfUnit.position.set(-11.35, 0, b.z0 + 0.45);
    g.add(shelfUnit);

    const headColors = [0x6e4a2f, 0x5c5c9c, 0xc7a338, 0x9b3e33, 0x70747d];
    headColors.forEach((col, i) => {
      const hm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 });
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.32), hm);
      const rowY = i < 3 ? 1.28 : 1.84;
      const colX = i < 3 ? -12.3 + i * 0.95 : -11.8 + (i - 3) * 1.1;
      head.position.set(colX, rowY, b.z0 + 0.45);
      head.castShadow = true;
      g.add(head);
    });

    // Side rack on west wall
    const westShelf = buildShelfUnit(1.9, 2.1, 0.46, 3, darkWoodMat, darkMetalMat);
    westShelf.rotation.y = Math.PI / 2;
    westShelf.position.set(b.x0 + 0.42, 0, -2.1);
    g.add(westShelf);

    addRoomCeiling('Backstage', b, [[-11.3, -2.7]]);
  }

  // =========================================================================
  // 4. PIRATE COVE (CAM 1C) — Recessed alcove left of Dining Area
  // =========================================================================
  {
    const b = ROOM_BOUNDS.Pirate_Cove;
    const g = rooms.Pirate_Cove;

    addRoomFloor(g, b, bwTileBase, 1.0, 'Floor_Pirate_Cove');
    wb.addWallX(g, b.z0, b.x0, b.x1);
    wb.addWallX(g, b.z1, b.x0, b.x1);
    wb.addWallZ(g, b.x0, b.z0, b.z1);

    const cz = (b.z0 + b.z1) * 0.5;
    const deckH = 0.36;

    // Semicircular wooden cove stage extending slightly toward Dining Area
    const fullStage = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 2.02, deckH, 24), woodMat);
    fullStage.name = 'Pirate_Cove_Deck';
    fullStage.position.set(-10.55, deckH * 0.5, cz);
    fullStage.receiveShadow = true;
    fullStage.castShadow = true;
    g.add(fullStage);

    // Semicircular purple starry curtain wrapping the East (+X) arc facing Dining Area
    const curtainArc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.72, 1.78, 2.62, 24, 1, true, Math.PI * 0.06, Math.PI * 0.88),
      coveCurtainMat
    );
    curtainArc.name = 'Pirate_Cove_Curtain';
    curtainArc.position.set(-10.55, deckH + 1.31, cz);
    curtainArc.castShadow = true;
    g.add(curtainArc);

    // Top semicircular valance ring / rod cap (sits cleanly below the 3.2m arch lintel)
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 1.8, 0.22, 24),
      new THREE.MeshStandardMaterial({ color: 0x1d1a24, roughness: 0.78 })
    );
    rim.position.set(-10.55, deckH + 2.62, cz);
    g.add(rim);

    // "OUT OF ORDER" stand just outside Pirate Cove
    const signGroup = new THREE.Group();
    signGroup.name = 'Pirate_Cove_Sign';
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.15, 8), darkWoodMat);
    post.position.y = 0.575;
    post.castShadow = true;
    signGroup.add(post);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.06, 12), darkWoodMat);
    base.position.y = 0.03;
    signGroup.add(base);
    const boardMat = new THREE.MeshStandardMaterial({ map: createOutOfOrderTexture(), roughness: 0.8 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.05), [
      darkWoodMat, darkWoodMat, darkWoodMat, darkWoodMat, boardMat, boardMat,
    ]);
    board.position.y = 1.24;
    board.castShadow = true;
    signGroup.add(board);
    signGroup.position.set(-8.15, 0, 3.8);
    signGroup.rotation.y = Math.PI * 0.42;
    g.add(signGroup);

    addRoomCeiling('Pirate_Cove', b, [[-10.4, cz]]);
  }

  // =========================================================================
  // 5. RESTROOMS (CAM 7) — Corridor + North & South bathroom pods
  // =========================================================================
  {
    const g = rooms.Restrooms;
    const h = ROOM_BOUNDS.Restrooms_Hall;
    const rn = ROOM_BOUNDS.Restroom_North;
    const rs = ROOM_BOUNDS.Restroom_South;

    // Hallway
    addRoomFloor(g, h, bwTileBase, 1.0, 'Floor_Restrooms_Hall');
    wb.addWallX(g, h.z0, h.x0, h.x1, { mat: restroomWallMat });
    wb.addWallX(g, h.z1, h.x0, h.x1, { mat: restroomWallMat });
    // East wall of hall: doorways into North & South restrooms
    wb.addWallZ(g, h.x1, h.z0, h.z1, {
      mat: restroomWallMat,
      openings: [
        { a: -3.2, b: -1.7, bottom: 0, top: 2.6, type: 'door' },
        { a: 1.4, b: 2.9, bottom: 0, top: 2.6, type: 'door' },
      ],
    });

    // North restroom pod
    addRoomFloor(g, rn, bwTileBase, 0.75, 'Floor_Restroom_North');
    wb.addWallX(g, rn.z0, rn.x0, rn.x1, { mat: restroomWallMat });
    wb.addWallX(g, rn.z1, rn.x0, rn.x1, { mat: restroomWallMat });
    wb.addWallZ(g, rn.x1, rn.z0, rn.z1, { mat: restroomWallMat });
    populateRestroomPod(g, rn, metalMat, darkMetalMat, 0x3b8f8b);

    // South restroom pod
    addRoomFloor(g, rs, bwTileBase, 0.75, 'Floor_Restroom_South');
    wb.addWallX(g, rs.z0, rs.x0, rs.x1, { mat: restroomWallMat });
    wb.addWallX(g, rs.z1, rs.x0, rs.x1, { mat: restroomWallMat });
    wb.addWallZ(g, rs.x1, rs.z0, rs.z1, { mat: restroomWallMat });
    populateRestroomPod(g, rs, metalMat, darkMetalMat, 0x3b8f8b);

    const restCeil = new THREE.Group();
    restCeil.name = 'Ceiling_Restrooms';
    addRoomCeiling('Restrooms_Hall', h, [[10.4, -2.0], [10.4, 2.0]], restCeil);
    addRoomCeiling('Restroom_North', rn, [[14.0, -2.6]], restCeil);
    addRoomCeiling('Restroom_South', rs, [[14.0, 2.2]], restCeil);
    ceilingGroup.add(restCeil);
  }

  // =========================================================================
  // 6. WEST HALL (CAM 2A / 2B)
  // =========================================================================
  {
    const b = ROOM_BOUNDS.West_Hall;
    const g = rooms.West_Hall;

    addRoomFloor(g, b, bwTileBase, 1.0, 'Floor_West_Hall');
    // South end wall
    wb.addWallX(g, b.z1, b.x0, b.x1);
    // West wall: doorway into Supply Closet
    wb.addWallZ(g, b.x0, b.z0, b.z1, {
      openings: [{ a: 9.6, b: 11.2, bottom: 0, top: 2.6, type: 'door' }],
    });
    // East wall from Dining Area down to Office north wall (solid structural core)
    wb.addWallZ(g, b.x1, b.z0, ROOM_BOUNDS.Office.z0);

    addRoomCeiling('West_Hall', b, [[-3.6, 7.6], [-3.6, 12.6]]);
  }

  // =========================================================================
  // 7. SUPPLY CLOSET (CAM 3) — West off West Hall
  // =========================================================================
  {
    const b = ROOM_BOUNDS.Supply_Closet;
    const g = rooms.Supply_Closet;

    addRoomFloor(g, b, bwTileBase, 1.0, 'Floor_Supply_Closet');
    wb.addWallX(g, b.z0, b.x0, b.x1);
    wb.addWallX(g, b.z1, b.x0, b.x1);
    wb.addWallZ(g, b.x0, b.z0, b.z1);

    // Shelf along back wall
    const shelf = buildShelfUnit(2.3, 2.2, 0.48, 4, darkWoodMat, darkMetalMat);
    shelf.rotation.y = Math.PI / 2;
    shelf.position.set(b.x0 + 0.42, 0, 10.4);
    g.add(shelf);

    // Cleaning supplies boxes & bottles on shelf
    const bottleColors = [0xd64b3d, 0x3b7ad6, 0xdfd84b, 0xe8e4d8];
    bottleColors.forEach((col, i) => {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.28, 0.22),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })
      );
      box.position.set(b.x0 + 0.42, 1.24, 9.5 + i * 0.52);
      g.add(box);
    });

    // Bucket + mop in the corner
    const bucket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.17, 0.38, 12),
      new THREE.MeshStandardMaterial({ color: 0xc9a326, roughness: 0.55 })
    );
    bucket.position.set(-6.9, 0.19, 11.45);
    bucket.castShadow = true;
    g.add(bucket);

    const mopStick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.45, 8),
      new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.8 })
    );
    mopStick.position.set(-6.95, 0.82, 11.48);
    mopStick.rotation.z = 0.22;
    mopStick.rotation.x = -0.14;
    mopStick.castShadow = true;
    g.add(mopStick);

    const mopHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xd0cbc0, roughness: 0.95 })
    );
    mopHead.scale.set(1.2, 0.55, 1.2);
    mopHead.position.set(-6.8, 0.24, 11.42);
    g.add(mopHead);

    addRoomCeiling('Supply_Closet', b, [[-6.6, 10.4]]);
  }

  // =========================================================================
  // 8. EAST HALL (CAM 4A / 4B)
  // =========================================================================
  {
    const b = ROOM_BOUNDS.East_Hall;
    const g = rooms.East_Hall;

    addRoomFloor(g, b, bwTileBase, 1.0, 'Floor_East_Hall');
    wb.addWallX(g, b.z1, b.x0, b.x1);
    // West wall from Dining Area to Office north wall
    wb.addWallZ(g, b.x0, b.z0, ROOM_BOUNDS.Office.z0);
    // East wall below Kitchen
    wb.addWallZ(g, b.x1, ROOM_BOUNDS.Kitchen.z1, b.z1);

    addRoomCeiling('East_Hall', b, [[3.6, 7.6], [3.6, 12.6]]);
  }

  // =========================================================================
  // 9. KITCHEN (CAM 6) — Closed room in bottom-right corner
  // =========================================================================
  {
    const b = ROOM_BOUNDS.Kitchen;
    const g = rooms.Kitchen;

    addRoomFloor(g, b, kitchenTileBase, 0.8, 'Floor_Kitchen');
    wb.addWallX(g, b.z1, b.x0, b.x1);
    wb.addWallZ(g, b.x0, b.z0, b.z1); // shared with East Hall
    wb.addWallZ(g, b.x1, b.z0, b.z1);

    const steelTex = createBrushedSteelTexture();
    const steelMat = new THREE.MeshStandardMaterial({
      map: steelTex,
      roughness: 0.34,
      metalness: 0.72,
    });
    const pizzaBoxMat = new THREE.MeshStandardMaterial({
      map: createPizzaBoxTexture(),
      roughness: 0.88,
    });
    const cardboardMat = new THREE.MeshStandardMaterial({ color: 0xb99a69, roughness: 0.9 });
    const doughMat = new THREE.MeshStandardMaterial({ color: 0xebd9b0, roughness: 0.82 });
    const sauceMat = new THREE.MeshStandardMaterial({ color: 0xa82e24, roughness: 0.55 });
    const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xf2cb57, roughness: 0.65 });
    const ovenGlassMat = new THREE.MeshStandardMaterial({
      color: 0x10141a,
      roughness: 0.15,
      metalness: 0.35,
    });

    // Closed double-trimmed kitchen swing door in Dining Area doorway (x: 7.05 .. 8.65, z: 5.0)
    const kitchenDoor = new THREE.Mesh(
      new THREE.BoxGeometry(1.44, 2.56, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.52, metalness: 0.45 })
    );
    kitchenDoor.name = 'Kitchen_Closed_Door';
    kitchenDoor.position.set(7.85, 1.28, 5.0);
    kitchenDoor.castShadow = true;
    kitchenDoor.receiveShadow = true;
    g.add(kitchenDoor);

    const kickPlate = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.42, 0.12), steelMat);
    kickPlate.position.set(7.85, 0.24, 5.0);
    g.add(kickPlate);

    const doorWin = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.12), glassMat);
    doorWin.position.set(7.85, 1.78, 5.0);
    g.add(doorWin);

    // East wall stainless counter with cabinets, sink basin, faucet, backsplash & dishes
    const eastCounter = new THREE.Group();
    eastCounter.name = 'Kitchen_Counter_East';
    const baseCab = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.84, 4.15), darkMetalMat);
    baseCab.position.y = 0.42;
    eastCounter.add(baseCab);
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 4.22), steelMat);
    counterTop.position.set(-0.02, 0.88, 0);
    eastCounter.add(counterTop);
    const backsplash = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 4.22), steelMat);
    backsplash.position.set(0.37, 1.13, 0);
    eastCounter.add(backsplash);
    // Cabinet seam lines & handles
    for (let i = 0; i < 4; i++) {
      const cz = -1.55 + i * 1.03;
      const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.68, 0.88), steelMat);
      doorPanel.position.set(-0.39, 0.42, cz);
      eastCounter.add(doorPanel);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), darkMetalMat);
      handle.position.set(-0.42, 0.56, cz + 0.3);
      eastCounter.add(handle);
    }
    // Recessed-look sink rim & curved faucet
    const sinkRim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.88), new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.3, metalness: 0.6 }));
    sinkRim.position.set(-0.04, 0.93, -0.75);
    eastCounter.add(sinkRim);
    const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.34, 8), steelMat);
    faucetStem.position.set(0.18, 1.09, -0.75);
    eastCounter.add(faucetStem);
    const faucetSpout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.035), steelMat);
    faucetSpout.position.set(0.06, 1.24, -0.75);
    eastCounter.add(faucetSpout);
    // Stacked plates & pot
    const plateStack = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 14), new THREE.MeshStandardMaterial({ color: 0xdfe3e8, roughness: 0.4 }));
    plateStack.position.set(-0.05, 0.99, 0.95);
    eastCounter.add(plateStack);
    const stockPot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.16, 0.24, 14), steelMat);
    stockPot.position.set(-0.02, 1.04, 1.55);
    eastCounter.add(stockPot);
    eastCounter.position.set(b.x1 - 0.56, 0, 7.85);
    g.add(eastCounter);

    // Wall shelf above east counter with cans & jars
    const wallShelf = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 3.2), steelMat);
    wallShelf.position.set(b.x1 - 0.34, 1.88, 7.75);
    g.add(wallShelf);
    for (const sz of [6.5, 6.95, 7.4, 8.2, 8.65]) {
      const jarCol = sz < 7.5 ? 0xd94b3d : 0xd9a83b;
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 0.2, 10),
        new THREE.MeshStandardMaterial({ color: jarCol, roughness: 0.55 })
      );
      jar.position.set(b.x1 - 0.34, 2.0, sz);
      g.add(jar);
    }

    // Commercial gas stove / oven with 4 burners, oven window, knobs & connected range hood
    const stove = new THREE.Group();
    stove.name = 'Kitchen_Stove';
    const stoveBody = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.88, 0.88), steelMat);
    stoveBody.position.y = 0.44;
    stove.add(stoveBody);
    const stoveTop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.92), darkMetalMat);
    stoveTop.position.y = 0.91;
    stove.add(stoveTop);
    // 4 burners + grates
    for (const [bx, bz] of [[-0.36, -0.18], [0.36, -0.18], [-0.36, 0.2], [0.36, 0.2]]) {
      const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 12), new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.7 }));
      burner.position.set(bx, 0.96, bz);
      stove.add(burner);
    }
    // Saucepan on burner
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.12, 14), steelMat);
    pan.position.set(-0.36, 1.04, -0.18);
    stove.add(pan);
    const panHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.24), darkMetalMat);
    panHandle.position.set(-0.36, 1.06, -0.4);
    stove.add(panHandle);
    // Oven glass door & steel handle
    const ovenDoor = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.48, 0.05), ovenGlassMat);
    ovenDoor.position.set(0, 0.36, -0.45);
    stove.add(ovenDoor);
    const ovenHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.92, 8), steelMat);
    ovenHandle.rotation.z = Math.PI / 2;
    ovenHandle.position.set(0, 0.64, -0.5);
    stove.add(ovenHandle);
    // Control knobs row
    for (let k = 0; k < 5; k++) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.04, 8), darkMetalMat);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(-0.46 + k * 0.23, 0.78, -0.46);
      stove.add(knob);
    }
    stove.position.set(7.85, 0, b.z1 - 0.64);
    g.add(stove);

    // Tapered stainless range hood + chimney duct reaching cleanly to the ceiling (y = 3.8)
    const hoodGroup = new THREE.Group();
    hoodGroup.name = 'Kitchen_Range_Hood';
    const hoodCanopy = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.02, 0.56, 4), steelMat);
    hoodCanopy.rotation.y = Math.PI / 4;
    hoodCanopy.scale.set(1.18, 1, 0.78);
    hoodCanopy.position.y = 2.38;
    hoodGroup.add(hoodCanopy);
    const hoodDuct = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.25, 0.48), steelMat);
    hoodDuct.position.set(0, 3.22, 0.14);
    hoodGroup.add(hoodDuct);
    hoodGroup.position.set(7.85, 0, b.z1 - 0.66);
    g.add(hoodGroup);

    // Commercial double-door fridge (south-west corner, away from CAM 6!)
    const fridge = new THREE.Group();
    fridge.name = 'Kitchen_Fridge';
    const fBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.08, 0.88), steelMat);
    fBody.position.y = 1.04;
    fridge.add(fBody);
    const fTopVent = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.86), darkMetalMat);
    fTopVent.position.y = 2.2;
    fridge.add(fTopVent);
    // Split door seam & two vertical handles facing North (-Z)
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.98, 0.03), darkMetalMat);
    seam.position.set(0, 1.04, -0.44);
    fridge.add(seam);
    for (const hx of [-0.09, 0.09]) {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.54, 8), darkMetalMat);
      h.position.set(hx, 1.24, -0.49);
      fridge.add(h);
    }
    // Small colorful sticky notes on fridge
    const note1 = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), new THREE.MeshStandardMaterial({ color: 0xf0d24b }));
    note1.rotation.y = Math.PI;
    note1.position.set(-0.34, 1.48, -0.445);
    fridge.add(note1);
    fridge.position.set(b.x0 + 0.78, 0, b.z1 - 0.64);
    g.add(fridge);

    // Center stainless prep island with lower rack, tubular legs, pizza tray & stacked pizza boxes
    const island = new THREE.Group();
    island.name = 'Kitchen_Prep_Island';
    const iTop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.07, 1.0), steelMat);
    iTop.position.y = 0.88;
    island.add(iTop);
    const iShelf = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.045, 0.88), steelMat);
    iShelf.position.y = 0.26;
    island.add(iShelf);
    for (const [lx, lz] of [[-0.82, -0.4], [0.82, -0.4], [-0.82, 0.4], [0.82, 0.4]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.86, 8), darkMetalMat);
      leg.position.set(lx, 0.43, lz);
      island.add(leg);
    }
    // Half-made pizza on metal tray
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.025, 18), steelMat);
    tray.position.set(-0.35, 0.93, 0.05);
    island.add(tray);
    const dough = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 18), doughMat);
    dough.position.set(-0.35, 0.955, 0.05);
    island.add(dough);
    const sauce = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.015, 16), sauceMat);
    sauce.position.set(-0.35, 0.975, 0.05);
    island.add(sauce);
    const cheese = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.01, 14), cheeseMat);
    cheese.position.set(-0.35, 0.985, 0.05);
    island.add(cheese);
    // Rolling pin
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.36, 10), woodMat);
    pin.rotation.z = Math.PI / 2;
    pin.rotation.y = 0.4;
    pin.position.set(0.05, 0.945, -0.26);
    island.add(pin);
    // Stack of 3 Fazbear pizza boxes
    for (let p = 0; p < 3; p++) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.075, 0.5), [
        cardboardMat, cardboardMat, pizzaBoxMat, cardboardMat, cardboardMat, cardboardMat,
      ]);
      box.position.set(0.5, 0.955 + p * 0.078, 0.08);
      box.rotation.y = (p - 1) * 0.08;
      island.add(box);
    }
    island.position.set(7.75, 0, 7.65);
    g.add(island);

    // Round commercial trash bin near door
    const bin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.2, 0.64, 14),
      new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.72 })
    );
    bin.position.set(b.x0 + 0.56, 0.32, 7.6);
    g.add(bin);

    addRoomCeiling('Kitchen', b, [[7.8, 7.8]]);
  }

  // =========================================================================
  // 10. OFFICE (YOU) — Bottom center security room
  // =========================================================================
  const officeDoors = {};
  const officeButtons = {};
  const officeHallLights = {};
  let officeFan = null;
  let officeFanBlades = null;

  {
    const b = ROOM_BOUNDS.Office;
    const g = rooms.Office;

    addRoomFloor(g, b, bwTileBase, 1.0, 'Floor_Office');

    // North (front) and South (back) walls
    wb.addWallX(g, b.z0, b.x0, b.x1);
    wb.addWallX(g, b.z1, b.x0, b.x1);

    // West & East walls: window near desk (north), door closer to chair (south)
    const officeOpenings = [
      { a: 10.75, b: 12.0, bottom: 0.95, top: 2.45, type: 'window' },
      { a: 12.7, b: 14.2, bottom: 0, top: 2.6, type: 'door' },
    ];
    wb.addWallZ(g, b.x0, b.z0, b.z1, { openings: officeOpenings });
    wb.addWallZ(g, b.x1, b.z0, b.z1, { openings: officeOpenings });

    // Security steel doors with clean horizontal clipping plane so they retract into the header
    const doorClipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 2.58);
    const doorMatL = new THREE.MeshStandardMaterial({
      map: doorTex,
      roughness: 0.48,
      metalness: 0.65,
      clippingPlanes: [doorClipPlane],
    });
    const doorMatR = doorMatL.clone();

    function makeSecurityDoor(name, x, mat) {
      const pivot = new THREE.Group();
      pivot.name = name;
      // Door spans height 2.54m; pivot sits at floor level so position.y=0 closed, 2.46 open
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.54, 1.34), mat);
      panel.position.set(0, 1.27, 0);
      panel.castShadow = true;
      panel.receiveShadow = true;
      pivot.add(panel);

      pivot.position.set(x, 2.46, 13.45); // start open
      g.add(pivot);
      return pivot;
    }

    officeDoors.left = makeSecurityDoor('Office_Door_Left', b.x0, doorMatL);
    officeDoors.right = makeSecurityDoor('Office_Door_Right', b.x1, doorMatR);

    // Button panels mounted cleanly flush inside Office between window and doorway
    officeButtons.left = buildButtonPanel('Office_Buttons_Left', -1, b.x0 + WALL_THICKNESS * 0.5 + 0.042, 12.35, darkMetalMat);
    officeButtons.right = buildButtonPanel('Office_Buttons_Right', 1, b.x1 - WALL_THICKNESS * 0.5 - 0.042, 12.35, darkMetalMat);
    g.add(officeButtons.left.group);
    g.add(officeButtons.right.group);

    // Security desk against north wall
    const desk = new THREE.Group();
    desk.name = 'Office_Desk';
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.09, 0.92), darkWoodMat);
    deskTop.position.y = 0.82;
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    desk.add(deskTop);
    const deskLeft = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.82, 0.84), darkMetalMat);
    deskLeft.position.set(-0.96, 0.41, 0);
    deskLeft.castShadow = true;
    desk.add(deskLeft);
    const deskRight = deskLeft.clone();
    deskRight.position.x = 0.96;
    desk.add(deskRight);

    // Three retro CRT monitors stacked on the left corner of the desk
    const monSpecs = [
      { x: -0.92, y: 1.09, z: -0.1, rot: 0.25, label: 'CAM 1A', tint: '#5be08f' },
      { x: -0.86, y: 1.48, z: -0.12, rot: 0.16, label: 'PWR 99%', tint: '#ffd166' },
      { x: -0.52, y: 1.05, z: -0.22, rot: 0.12, label: 'LOCK OK', tint: '#5bc0eb' },
    ];
    for (const m of monSpecs) {
      const mon = buildRetroMonitor(darkMetalMat, m.tint, m.label);
      mon.position.set(m.x, m.y, m.z);
      mon.rotation.y = m.rot;
      desk.add(mon);
    }

    // Classic desk fan (`Office_Fan` with spinning `Office_Fan_Blades` pivot)
    const fanObj = buildOfficeFan(darkMetalMat, metalMat);
    officeFan = fanObj.group;
    officeFanBlades = fanObj.blades;
    officeFan.position.set(0.08, 0.865, -0.05);
    desk.add(officeFan);

    // Cupcake placeholder / soda cup on right edge of desk
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.048, 0.18, 10),
      new THREE.MeshStandardMaterial({ color: 0xce3d35, roughness: 0.5 })
    );
    cup.position.set(0.76, 0.955, 0.14);
    desk.add(cup);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 10), new THREE.MeshStandardMaterial({ color: 0xe8e4dc }));
    lid.position.set(0.76, 1.05, 0.14);
    desk.add(lid);

    // Crumpled paper balls on desk
    const paperMat = new THREE.MeshStandardMaterial({ color: 0xd9d4c7, roughness: 0.95 });
    for (const [px, pz] of [[0.48, 0.25], [-0.32, 0.28], [0.95, -0.18]]) {
      const ball = new THREE.Mesh(new THREE.DodecahedronGeometry(0.048, 0), paperMat);
      ball.position.set(px, 0.90, pz);
      desk.add(ball);
    }

    desk.position.set(0, 0, b.z0 + 0.62);
    g.add(desk);

    // Security swivel chair silhouette slightly behind the camera view
    const chair = new THREE.Group();
    chair.name = 'Office_Chair';
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.54), darkMetalMat);
    seat.position.y = 0.5;
    chair.add(seat);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 8), metalMat);
    stem.position.y = 0.225;
    chair.add(stem);
    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.06, 8), darkMetalMat);
    baseRing.position.y = 0.03;
    chair.add(baseRing);
    chair.position.set(0, 0, 14.35);
    g.add(chair);

    addRoomCeiling('Office', b, [[0, 12.6]]);
  }

  // =========================================================================
  // POSTER SLOTS (dedicated group with independent materials for meme swaps!)
  // =========================================================================
  const posterSlots = {};
  const posterDefs = [
    {
      id: 'Office_Front_Center',
      pos: [0.0, 2.08, 10.16],
      rotY: 0,
      w: 0.96,
      h: 1.24,
      badge: 'OFFICE #1',
      title: 'CELEBRATE!\nMEME SLOT',
      accent: '#d64933',
    },
    {
      id: 'Office_Front_Right',
      pos: [1.32, 2.05, 10.16],
      rotY: 0,
      w: 0.72,
      h: 0.94,
      badge: 'OFFICE #2',
      title: 'RULES FOR\nSAFETY',
      accent: '#3e73c4',
    },
    {
      id: 'Office_Back',
      pos: [0.0, 2.05, 15.44],
      rotY: Math.PI,
      w: 0.88,
      h: 1.15,
      badge: 'OFFICE #3',
      title: 'FRIEND\nPOSTER',
      accent: '#8f4ec4',
    },
    {
      id: 'West_Hall_North',
      pos: [-4.84, 1.92, 7.6],
      rotY: Math.PI / 2,
      w: 0.84,
      h: 1.12,
      badge: 'WEST #1',
      title: 'PARTY\nFLYER',
      accent: '#d99e26',
    },
    {
      id: 'West_Hall_Corner',
      pos: [-3.6, 1.92, 15.44],
      rotY: Math.PI,
      w: 0.92,
      h: 1.2,
      badge: 'CAM 2B',
      title: 'GOLDEN\nMEME SLOT',
      accent: '#c9a227',
    },
    {
      id: 'East_Hall_North',
      pos: [4.84, 1.92, 7.6],
      rotY: -Math.PI / 2,
      w: 0.84,
      h: 1.12,
      badge: 'EAST #1',
      title: 'RULES\nMEME SLOT',
      accent: '#3ca370',
    },
    {
      id: 'East_Hall_Corner',
      pos: [3.6, 1.92, 15.44],
      rotY: Math.PI,
      w: 0.92,
      h: 1.2,
      badge: 'CAM 4B',
      title: 'HALL\nPOSTER',
      accent: '#cc4a70',
    },
    {
      id: 'Dining_Stage_Left',
      pos: [-5.8, 2.02, -4.84],
      rotY: 0,
      w: 1.1,
      h: 1.42,
      badge: 'DINING #1',
      title: 'MAIN HALL\nBANNER',
      accent: '#4a85d6',
    },
  ];

  for (const pd of posterDefs) {
    const slot = buildPosterSlot(pd, frameMat);
    posterSlots[pd.id] = slot;
    posterSlotsGroup.add(slot.group);
  }

  // =========================================================================
  // LIGHTING (Pitch-dark FNaF 1 atmosphere + bright Work Light QA toggle)
  // =========================================================================
  const ambientAtmo = new THREE.AmbientLight(0x161a26, 0.22);
  const hemiAtmo = new THREE.HemisphereLight(0x1e2436, 0x05060a, 0.14);
  const workDir = new THREE.DirectionalLight(0xfff6ea, 1.35);
  workDir.position.set(16, 30, 20);
  workDir.visible = false;
  const workFill = new THREE.AmbientLight(0xeef2ff, 1.15);
  workFill.visible = false;
  const workHemi = new THREE.HemisphereLight(0xffffff, 0x707885, 0.75);
  workHemi.visible = false;

  lightsGroup.add(ambientAtmo, hemiAtmo, workDir, workFill, workHemi);

  // Tight, dramatic practical pools so corridors and corners stay ominously dark like FNaF 1
  const localLights = [
    addPointLight(lightsGroup, 0, 3.1, 11.4, 0xffbf7a, 4.6, 8.2, 2.0), // Office dim warm bulb over desk
    addPointLight(lightsGroup, -0.7, 1.35, 10.9, 0x62d99a, 1.3, 3.4, 2.0), // Subtle CRT monitor glow
    addPointLight(lightsGroup, 0, 3.15, -7.1, 0xffdaa3, 11.0, 12.5, 1.8), // Show Stage main spot
    addPointLight(lightsGroup, -2.5, 3.05, -6.5, 0x9b66ff, 4.8, 8.5, 2.0), // Show Stage purple rim
    addPointLight(lightsGroup, 2.5, 3.05, -6.5, 0xff9a52, 4.2, 8.5, 2.0), // Show Stage amber rim
    addPointLight(lightsGroup, -4.0, 3.15, 0.2, 0xffb878, 3.4, 9.5, 2.0), // Dining Area dim left
    addPointLight(lightsGroup, 4.0, 3.15, 0.2, 0xffb878, 3.4, 9.5, 2.0), // Dining Area dim right
    addPointLight(lightsGroup, -9.8, 2.95, 2.6, 0xa858ff, 5.2, 8.5, 1.9), // Pirate Cove eerie glow
    addPointLight(lightsGroup, -11.4, 2.95, -2.6, 0x7b98e8, 3.8, 8.5, 2.0), // Backstage cold bulb
    addPointLight(lightsGroup, -3.6, 3.05, 7.2, 0xffbe80, 2.4, 7.5, 2.0), // West Hall distant flicker pool
    addPointLight(lightsGroup, 3.6, 3.05, 7.2, 0xffbe80, 2.4, 7.5, 2.0), // East Hall distant flicker pool
    addPointLight(lightsGroup, -6.6, 2.75, 10.4, 0xffd29c, 2.8, 6.2, 2.0), // Supply Closet dim bulb
    addPointLight(lightsGroup, 7.8, 3.05, 7.8, 0xbcd4e6, 5.2, 9.5, 1.9), // Kitchen fluorescent tube
    addPointLight(lightsGroup, 10.4, 3.05, -0.8, 0x9ab8cc, 3.2, 8.5, 2.0), // Restrooms hall dim
    addPointLight(lightsGroup, 14.0, 2.95, -2.6, 0xb4d0e0, 3.6, 7.5, 2.0), // Restroom North
    addPointLight(lightsGroup, 14.0, 2.95, 2.2, 0xb4d0e0, 3.6, 7.5, 2.0), // Restroom South
  ];

  // Interactive Hall Lights controlled by Office_Buttons_Left / Right
  officeHallLights.left = addPointLight(lightsGroup, -3.35, 2.45, 12.6, 0xdfe9ff, 0, 9.5, 1.8);
  officeHallLights.right = addPointLight(lightsGroup, 3.35, 2.45, 12.6, 0xdfe9ff, 0, 9.5, 1.8);

  // Subtle camera helper markers (non-visible in production, exposed via state)
  const cameraAnchors = new THREE.Group();
  cameraAnchors.name = 'Camera_Anchors';
  for (const preset of Object.values(CAMERA_PRESETS)) {
    const node = new THREE.Object3D();
    node.name = preset.id;
    node.position.set(...preset.pos);
    node.userData.target = preset.target;
    node.userData.fov = preset.fov;
    cameraAnchors.add(node);
  }
  root.add(cameraAnchors);

  // --- Interactive State ---
  const state = {
    doorLeftClosed: false,
    doorRightClosed: false,
    lightLeftOn: false,
    lightRightOn: false,
    workLight: false,
    ceilingVisible: true,
  };

  const textureLoader = new THREE.TextureLoader();

  function setDoorState(side, closed) {
    if (side === 'left') state.doorLeftClosed = Boolean(closed);
    if (side === 'right') state.doorRightClosed = Boolean(closed);
    refreshButtons();
  }

  function setHallLightState(side, on) {
    if (side === 'left') state.lightLeftOn = Boolean(on);
    if (side === 'right') state.lightRightOn = Boolean(on);
    officeHallLights.left.intensity = state.lightLeftOn ? 18 : 0;
    officeHallLights.right.intensity = state.lightRightOn ? 18 : 0;
    refreshButtons();
  }

  function refreshButtons() {
    updateButtonVisual(officeButtons.left, state.doorLeftClosed, state.lightLeftOn);
    updateButtonVisual(officeButtons.right, state.doorRightClosed, state.lightRightOn);
  }

  function setCeilingVisible(visible) {
    state.ceilingVisible = Boolean(visible);
    ceilingGroup.visible = state.ceilingVisible;
  }

  function setWorkLight(enabled) {
    state.workLight = Boolean(enabled);
    workDir.visible = state.workLight;
    workFill.visible = state.workLight;
    workHemi.visible = state.workLight;
    ambientAtmo.intensity = state.workLight ? 0.35 : 0.22;
    hemiAtmo.intensity = state.workLight ? 0.35 : 0.14;
    for (const l of localLights) {
      l.visible = !state.workLight;
    }
  }

  /** Replace any Poster_Slot texture with an image URL, HTMLCanvasElement, or THREE.Texture. */
  function setPosterTexture(slotId, source) {
    const slot = posterSlots[slotId];
    if (!slot) {
      console.warn(`Poster slot "${slotId}" not found.`);
      return;
    }
    if (source instanceof THREE.Texture) {
      slot.material.map = source;
      slot.material.needsUpdate = true;
      return;
    }
    if (source instanceof HTMLCanvasElement) {
      const tex = new THREE.CanvasTexture(source);
      tex.colorSpace = THREE.SRGBColorSpace;
      slot.material.map = tex;
      slot.material.needsUpdate = true;
      return;
    }
    if (typeof source === 'string') {
      textureLoader.load(source, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        slot.material.map = tex;
        slot.material.needsUpdate = true;
      });
    }
  }

  function update(dt) {
    // Animate steel Office doors smoothly along Y
    const targetLY = state.doorLeftClosed ? 0.0 : 2.46;
    const targetRY = state.doorRightClosed ? 0.0 : 2.46;
    const speedL = state.doorLeftClosed ? 11.5 : 8.5;
    const speedR = state.doorRightClosed ? 11.5 : 8.5;
    officeDoors.left.position.y += (targetLY - officeDoors.left.position.y) * Math.min(1, dt * speedL);
    officeDoors.right.position.y += (targetRY - officeDoors.right.position.y) * Math.min(1, dt * speedR);

    // Spin classic Office desk fan blades
    if (officeFanBlades) {
      officeFanBlades.rotation.z -= dt * 22.0;
    }
  }

  refreshButtons();

  return {
    root,
    rooms,
    ceiling: ceilingGroup,
    doors: officeDoors,
    buttons: officeButtons,
    fan: officeFan,
    posterSlots,
    cameraAnchors,
    lights: { group: lightsGroup, hall: officeHallLights, local: localLights },
    state,
    update,
    setCeilingVisible,
    setWorkLight,
    setDoorState,
    setHallLightState,
    setPosterTexture,
    getInteractiveButtons: () => [
      officeButtons.left.doorBtn,
      officeButtons.left.lightBtn,
      officeButtons.right.doorBtn,
      officeButtons.right.lightBtn,
    ],
  };
}

// ===========================================================================
// Helper prop builders
// ===========================================================================

function addPointLight(parent, x, y, z, color, intensity, distance, decay = 2) {
  const light = new THREE.PointLight(color, intensity, distance, decay);
  light.position.set(x, y, z);
  parent.add(light);
  return light;
}

function buildPartyTable(clothMat, legMat, redChairMat, blueChairMat, plateMat, hatMat, flipColors) {
  const g = new THREE.Group();
  const w = 2.65;
  const d = 1.05;
  const h = 0.78;

  // Tablecloth draped over table top
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), clothMat);
  top.position.y = h - 0.04;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  // Subtle legs
  for (const [lx, lz] of [[-w * 0.42, -d * 0.36], [w * 0.42, -d * 0.36], [-w * 0.42, d * 0.36], [w * 0.42, d * 0.36]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, h - 0.08, 6), legMat);
    leg.position.set(lx, (h - 0.08) * 0.5, lz);
    g.add(leg);
  }

  // Party hats & paper plates
  for (const hx of [-0.78, 0.05, 0.82]) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 10), plateMat);
    plate.position.set(hx, h + 0.038, (hx > 0 ? 0.16 : -0.14));
    g.add(plate);

    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 8), hatMat);
    hat.position.set(hx + 0.18, h + 0.13, hx < 0 ? 0.18 : -0.18);
    g.add(hat);
  }

  // 3 chairs per side (6 per table)
  const chairXs = [-0.88, 0.0, 0.88];
  for (let i = 0; i < chairXs.length; i++) {
    const useRed = ((i + (flipColors ? 1 : 0)) % 2) === 0;
    const mat = useRed ? redChairMat : blueChairMat;

    const northChair = buildChair(mat, legMat);
    northChair.position.set(chairXs[i], 0, -0.78);
    g.add(northChair);

    const southChair = buildChair(mat, legMat);
    southChair.position.set(chairXs[i], 0, 0.78);
    southChair.rotation.y = Math.PI;
    g.add(southChair);
  }

  return g;
}

function buildChair(mat, legMat) {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.4), mat);
  seat.position.y = 0.46;
  seat.castShadow = true;
  g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.06), mat);
  back.position.set(0, 0.72, -0.17);
  back.castShadow = true;
  g.add(back);
  for (const [lx, lz] of [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46, 0.04), legMat);
    leg.position.set(lx, 0.23, lz);
    g.add(leg);
  }
  return g;
}

function buildSpeaker(mat) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.35, 0.56), mat);
  box.position.y = 0.675;
  box.castShadow = true;
  box.receiveShadow = true;
  g.add(box);
  const coneMat = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.7 });
  const lowCone = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16), coneMat);
  lowCone.rotation.x = Math.PI / 2;
  lowCone.position.set(0, 0.44, 0.28);
  g.add(lowCone);
  const highCone = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 14), coneMat);
  highCone.rotation.x = Math.PI / 2;
  highCone.position.set(0, 0.96, 0.28);
  g.add(highCone);
  return g;
}

function buildPleatedCurtain(width, height, depth, mat) {
  const g = new THREE.Group();
  const pleats = 5;
  const pw = width / pleats;
  for (let i = 0; i < pleats; i++) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(pw * 0.56, pw * 0.62, height, 8), mat);
    p.scale.set(1, 1, depth / pw * 0.65);
    p.position.set((i - (pleats - 1) * 0.5) * pw * 0.88, height * 0.5, 0);
    p.castShadow = true;
    g.add(p);
  }
  return g;
}

function buildShelfUnit(width, height, depth, levels, woodMat, metalMat) {
  const g = new THREE.Group();
  for (const sx of [-width * 0.5 + 0.04, width * 0.5 - 0.04]) {
    for (const sz of [-depth * 0.5 + 0.04, depth * 0.5 - 0.04]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, height, 0.055), metalMat);
      post.position.set(sx, height * 0.5, sz);
      post.castShadow = true;
      g.add(post);
    }
  }
  for (let i = 0; i < levels; i++) {
    const y = 0.22 + (i / (levels - 1)) * (height - 0.34);
    const board = new THREE.Mesh(new THREE.BoxGeometry(width, 0.045, depth), woodMat);
    board.position.y = y;
    board.castShadow = true;
    board.receiveShadow = true;
    g.add(board);
  }
  return g;
}

function buildEndoProp(metalMat) {
  const g = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.55), metalMat);
  torso.position.y = 0.07;
  g.add(torso);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), metalMat);
  head.position.set(0, 0.13, 0.44);
  g.add(head);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xe8edf5, emissive: 0x3b4d63, emissiveIntensity: 0.5 });
  for (const ex of [-0.06, 0.06]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
    eye.position.set(ex, 0.16, 0.55);
    g.add(eye);
  }
  return g;
}

function populateRestroomPod(parent, bounds, metalMat, darkMetalMat, stallColor) {
  // Sink counter + mirror along North wall
  const counterMat = new THREE.MeshStandardMaterial({ color: 0xdce2e8, roughness: 0.4 });
  const sink = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 0.56), counterMat);
  sink.position.set(bounds.x0 + 1.75, 0.425, bounds.z0 + 0.42);
  sink.castShadow = true;
  parent.add(sink);

  const basinMat = new THREE.MeshStandardMaterial({ color: 0xaab4bf, roughness: 0.3, metalness: 0.3 });
  for (let i = 0; i < 3; i++) {
    const bx = bounds.x0 + 0.95 + i * 0.8;
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.05, 12), basinMat);
    basin.position.set(bx, 0.86, bounds.z0 + 0.42);
    parent.add(basin);
    const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6), metalMat);
    faucet.position.set(bx, 0.92, bounds.z0 + 0.24);
    parent.add(faucet);
  }

  const mirror = new THREE.Mesh(
    new THREE.BoxGeometry(2.45, 0.82, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x99b6c7, roughness: 0.12, metalness: 0.85 })
  );
  mirror.position.set(bounds.x0 + 1.75, 1.56, bounds.z0 + 0.16);
  parent.add(mirror);

  // 3 stalls along East wall
  const stallMat = new THREE.MeshStandardMaterial({ color: stallColor, roughness: 0.62, metalness: 0.12 });
  const toiletMat = new THREE.MeshStandardMaterial({ color: 0xe6e8eb, roughness: 0.35 });
  const depth = bounds.z1 - bounds.z0;
  const stallW = (depth - 0.35) / 3;

  for (let i = 0; i < 3; i++) {
    const sz = bounds.z0 + 0.18 + (i + 0.5) * stallW;

    // Stall door facing West
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.85, stallW - 0.18), stallMat);
    door.position.set(bounds.x1 - 1.38, 1.08, sz);
    door.castShadow = true;
    parent.add(door);

    // Divider panel
    if (i < 2) {
      const div = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.92, 0.06), stallMat);
      div.position.set(bounds.x1 - 0.72, 1.1, sz + stallW * 0.5);
      parent.add(div);
    }

    // Simple low-poly toilet inside stall
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.42, 10), toiletMat);
    bowl.position.set(bounds.x1 - 0.52, 0.21, sz);
    parent.add(bowl);
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 0.38), toiletMat);
    tank.position.set(bounds.x1 - 0.32, 0.62, sz);
    parent.add(tank);
  }
}

function buildRetroMonitor(bodyMat, tint, label) {
  const g = new THREE.Group();
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.38), bodyMat);
  housing.castShadow = true;
  g.add(housing);
  const screenTex = createMonitorScreenTexture(tint, label);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissive: new THREE.Color(tint),
    emissiveMap: screenTex,
    emissiveIntensity: 0.65,
    roughness: 0.25,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.26), screenMat);
  screen.position.set(0, 0.01, 0.195);
  g.add(screen);
  return g;
}

function buildOfficeFan(darkMetalMat, metalMat) {
  const group = new THREE.Group();
  group.name = 'Office_Fan';

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.05, 14), darkMetalMat);
  base.position.y = 0.025;
  base.castShadow = true;
  group.add(base);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.26, 8), darkMetalMat);
  neck.position.set(0, 0.16, -0.02);
  neck.castShadow = true;
  group.add(neck);

  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 12), darkMetalMat);
  motor.rotation.x = Math.PI / 2;
  motor.position.set(0, 0.33, -0.04);
  group.add(motor);

  const cage = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.015, 8, 20), metalMat);
  cage.position.set(0, 0.33, 0.04);
  group.add(cage);

  const blades = new THREE.Group();
  blades.name = 'Office_Fan_Blades';
  blades.position.set(0, 0.33, 0.05);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 10), metalMat);
  hub.rotation.x = Math.PI / 2;
  blades.add(hub);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.17, 0.01), darkMetalMat);
    const a = (i / 4) * Math.PI * 2;
    blade.position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, i * 0.002 - 0.003);
    blade.rotation.z = a + Math.PI * 0.5;
    blade.rotation.y = 0.26;
    blades.add(blade);
  }
  group.add(blades);

  return { group, blades };
}

function buildButtonPanel(name, sideSign, x, z, bodyMat) {
  const group = new THREE.Group();
  group.name = name;
  // sideSign = -1 on West wall (faces +X), +1 on East wall (faces -X)
  const facing = -sideSign;
  group.position.set(x, 1.38, z);

  const box = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.26), bodyMat);
  box.castShadow = true;
  group.add(box);

  const doorMat = new THREE.MeshStandardMaterial({
    color: 0xcc2b2b,
    emissive: 0xcc2b2b,
    emissiveIntensity: 1.2,
    roughness: 0.3,
  });
  const doorBtn = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.16), doorMat);
  doorBtn.position.set(facing * 0.066, 0.12, 0);
  doorBtn.name = `${name}_Door`;
  doorBtn.userData = { action: 'door', side: sideSign < 0 ? 'left' : 'right' };
  group.add(doorBtn);

  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xbac4d4,
    emissive: 0x3b4963,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const lightBtn = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.16), lightMat);
  lightBtn.position.set(facing * 0.066, -0.12, 0);
  lightBtn.name = `${name}_Light`;
  lightBtn.userData = { action: 'light', side: sideSign < 0 ? 'left' : 'right' };
  group.add(lightBtn);

  return { group, doorBtn, lightBtn, doorMat, lightMat };
}

function updateButtonVisual(panel, closed, lightOn) {
  const doorColor = closed ? 0x2fd162 : 0xd6342c;
  panel.doorMat.color.setHex(doorColor);
  panel.doorMat.emissive.setHex(doorColor);
  panel.doorMat.emissiveIntensity = 1.35;

  if (lightOn) {
    panel.lightMat.color.setHex(0xeaf2ff);
    panel.lightMat.emissive.setHex(0x88b4ff);
    panel.lightMat.emissiveIntensity = 1.5;
  } else {
    panel.lightMat.color.setHex(0x9ca6b8);
    panel.lightMat.emissive.setHex(0x283244);
    panel.lightMat.emissiveIntensity = 0.2;
  }
}

function buildPosterSlot({ id, pos, rotY, w, h, badge, title, accent }, frameMat) {
  const group = new THREE.Group();
  group.name = `Poster_${id}`;
  group.position.set(...pos);
  group.rotation.y = rotY;

  // Frame backing (proud of wall by 2cm, zero Z-fighting)
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.03), frameMat);
  frame.castShadow = true;
  group.add(frame);

  // Separate material per slot so swapping any poster affects ONLY this frame
  const tex = createPosterPlaceholderTexture({ title, accent, badge });
  const material = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.72,
    metalness: 0.04,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  plane.position.z = 0.02;
  plane.name = `PosterPlane_${id}`;
  plane.userData.slotId = id;
  group.add(plane);

  return { id, group, plane, material };
}
