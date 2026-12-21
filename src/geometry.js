/**
 * Geometry builder utilities guaranteeing:
 * - Zero corner gaps (explicit wall junction posts of exact thickness T)
 * - Zero Z-fighting (adjacent wall segments strictly span between posts)
 * - Exact meter-scale UV mapping for the FNaF 1 checkered dado wall texture
 */
import * as THREE from 'three';

export const WALL_HEIGHT = 3.8;
export const WALL_THICKNESS = 0.26;
export const FLOOR_THICKNESS = 0.22;
export const CEILING_THICKNESS = 0.22;

/**
 * Create a BoxGeometry whose horizontal side UVs match world-space meters
 * while vertical UVs always span 0..1 across full wall height H.
 */
function createWallBoxGeometry(sizeX, sizeY, sizeZ, { baseY = 0, totalH = WALL_HEIGHT, uvMeters = 1.5, offsetX = 0, offsetZ = 0 } = {}) {
  const geo = new THREE.BoxGeometry(sizeX, sizeY, sizeZ);
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nrm.getX(i));
    const nz = Math.abs(nrm.getZ(i));
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const worldY = y + sizeY * 0.5 + baseY;
    const v = worldY / totalH;

    if (nz > 0.5) {
      // North/south face: continuous world-space X UVs across adjacent spans & posts
      uv.setXY(i, (x + offsetX) / uvMeters, v);
    } else if (nx > 0.5) {
      // East/west face: continuous world-space Z UVs across adjacent spans & posts
      uv.setXY(i, (z + offsetZ) / uvMeters, v);
    } else {
      // Top/bottom cap: pin to dark upper wall edge to avoid checkered cap artifacts
      uv.setXY(i, 0.1, 0.96);
    }
  }
  uv.needsUpdate = true;
  return geo;
}

/**
 * WallBuilder collects posts and wall spans on an exact centerline grid
 * so no two boxes overlap and no corner can ever show a gap.
 */
export class WallBuilder {
  constructor(defaultWallMat, glassMat, frameMat, capMat, { height = WALL_HEIGHT, thickness = WALL_THICKNESS } = {}) {
    this.wallMat = defaultWallMat;
    this.glassMat = glassMat;
    this.frameMat = frameMat;
    this.capMat = capMat;
    this.H = height;
    this.T = thickness;
    this.posts = new Set();
    this.spansX = []; // { z, x0, x1 }
    this.spansZ = []; // { x, z0, z1 }
  }

  /** Return true if (x, z) already sits inside an existing solid wall span (T-junction). */
  _insideExistingSpan(x, z) {
    const eps = 0.005;
    for (const s of this.spansX) {
      if (Math.abs(s.z - z) < eps && x >= s.x0 - eps && x <= s.x1 + eps) return true;
    }
    for (const s of this.spansZ) {
      if (Math.abs(s.x - x) < eps && z >= s.z0 - eps && z <= s.z1 + eps) return true;
    }
    return false;
  }

  /** Register a corner/junction post at integer-precision key. */
  addPost(parent, x, z, mat = this.wallMat) {
    const key = `${x.toFixed(3)},${z.toFixed(3)}`;
    if (this.posts.has(key) || this._insideExistingSpan(x, z)) return;
    this.posts.add(key);

    const geo = createWallBoxGeometry(this.T, this.H, this.T, {
      baseY: 0,
      totalH: this.H,
      offsetX: x,
      offsetZ: z,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, this.H * 0.5, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    // Subtle dark top cap lip (0.015m above? No, flush via cap mat on ceiling cutaway view)
    if (this.capMat) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(this.T, 0.04, this.T), this.capMat);
      cap.position.set(x, this.H + 0.02, z);
      parent.add(cap);
    }
  }

  /** Add a thin horizontal wall segment between x0 and x1 at fixed z, with optional openings. */
  addWallX(parent, z, x0, x1, { openings = [], mat = this.wallMat, trimTop = true } = {}) {
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    this.addPost(parent, minX, z, mat);
    this.addPost(parent, maxX, z, mat);

    const start = minX + this.T * 0.5;
    const end = maxX - this.T * 0.5;
    if (end <= start + 0.001) return;

    const sorted = openings
      .map((o) => ({
        a: Math.max(start, Math.min(o.a, o.b)),
        b: Math.min(end, Math.max(o.a, o.b)),
        bottom: o.bottom ?? 0,
        top: o.top ?? this.H,
        type: o.type ?? 'door', // 'door' | 'window' | 'arch'
      }))
      .filter((o) => o.b > o.a + 0.02)
      .sort((p, q) => p.a - q.a);

    let cursor = start;
    for (const o of sorted) {
      if (o.a > cursor + 0.01) {
        this._placeSpanX(parent, z, cursor, o.a, 0, this.H, mat, trimTop);
      }
      if (o.bottom > 0.01) {
        this._placeSpanX(parent, z, o.a, o.b, 0, o.bottom, mat, false);
      }
      if (o.top < this.H - 0.01) {
        this._placeSpanX(parent, z, o.a, o.b, o.top, this.H, mat, trimTop);
      }
      this._placeOpeningTrimX(parent, z, o);
      cursor = o.b;
    }
    if (end > cursor + 0.01) {
      this._placeSpanX(parent, z, cursor, end, 0, this.H, mat, trimTop);
    }
  }

  /** Add a vertical wall segment between z0 and z1 at fixed x, with optional openings. */
  addWallZ(parent, x, z0, z1, { openings = [], mat = this.wallMat, trimTop = true } = {}) {
    const minZ = Math.min(z0, z1);
    const maxZ = Math.max(z0, z1);
    this.addPost(parent, x, minZ, mat);
    this.addPost(parent, x, maxZ, mat);

    const start = minZ + this.T * 0.5;
    const end = maxZ - this.T * 0.5;
    if (end <= start + 0.001) return;

    const sorted = openings
      .map((o) => ({
        a: Math.max(start, Math.min(o.a, o.b)),
        b: Math.min(end, Math.max(o.a, o.b)),
        bottom: o.bottom ?? 0,
        top: o.top ?? this.H,
        type: o.type ?? 'door',
      }))
      .filter((o) => o.b > o.a + 0.02)
      .sort((p, q) => p.a - q.a);

    let cursor = start;
    for (const o of sorted) {
      if (o.a > cursor + 0.01) {
        this._placeSpanZ(parent, x, cursor, o.a, 0, this.H, mat, trimTop);
      }
      if (o.bottom > 0.01) {
        this._placeSpanZ(parent, x, o.a, o.b, 0, o.bottom, mat, false);
      }
      if (o.top < this.H - 0.01) {
        this._placeSpanZ(parent, x, o.a, o.b, o.top, this.H, mat, trimTop);
      }
      this._placeOpeningTrimZ(parent, x, o);
      cursor = o.b;
    }
    if (end > cursor + 0.01) {
      this._placeSpanZ(parent, x, cursor, end, 0, this.H, mat, trimTop);
    }
  }

  _placeSpanX(parent, z, x0, x1, y0, y1, mat, trimTop) {
    const len = x1 - x0;
    const midX = (x0 + x1) * 0.5;
    const h = y1 - y0;
    const geo = createWallBoxGeometry(len, h, this.T, {
      baseY: y0,
      totalH: this.H,
      offsetX: midX,
      offsetZ: z,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(midX, y0 + h * 0.5, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    if (trimTop && this.capMat && Math.abs(y1 - this.H) < 0.01) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(len, 0.04, this.T), this.capMat);
      cap.position.set(midX, this.H + 0.02, z);
      parent.add(cap);
    }
    if (y0 < 0.01 && Math.abs(y1 - this.H) < 0.01) {
      this.spansX.push({ z, x0, x1 });
    }
  }

  _placeSpanZ(parent, x, z0, z1, y0, y1, mat, trimTop) {
    const len = z1 - z0;
    const midZ = (z0 + z1) * 0.5;
    const h = y1 - y0;
    const geo = createWallBoxGeometry(this.T, h, len, {
      baseY: y0,
      totalH: this.H,
      offsetX: x,
      offsetZ: midZ,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y0 + h * 0.5, midZ);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    if (trimTop && this.capMat && Math.abs(y1 - this.H) < 0.01) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(this.T, 0.04, len), this.capMat);
      cap.position.set(x, this.H + 0.02, midZ);
      parent.add(cap);
    }
    if (y0 < 0.01 && Math.abs(y1 - this.H) < 0.01) {
      this.spansZ.push({ x, z0, z1 });
    }
  }

  _placeOpeningTrimX(parent, z, o) {
    const len = o.b - o.a;
    const mid = (o.a + o.b) * 0.5;
    const fd = this.T + 0.06; // proud of wall by 3cm on each side — zero Z-fighting
    const fw = 0.08;
    const hasSill = o.type === 'window';
    const jambBottom = o.bottom + (hasSill ? fw : 0);
    const jambTop = o.top - fw;
    const jambH = Math.max(0.02, jambTop - jambBottom);
    const jambMidY = (jambBottom + jambTop) * 0.5;

    // Jambs trimmed strictly between sill and header (zero coplanar corner overlaps!)
    const leftJ = new THREE.Mesh(new THREE.BoxGeometry(fw, jambH, fd), this.frameMat);
    leftJ.position.set(o.a + fw * 0.5, jambMidY, z);
    parent.add(leftJ);
    const rightJ = leftJ.clone();
    rightJ.position.x = o.b - fw * 0.5;
    parent.add(rightJ);

    // Header spans full width above jambs
    const head = new THREE.Mesh(new THREE.BoxGeometry(len, fw, fd), this.frameMat);
    head.position.set(mid, o.top - fw * 0.5, z);
    parent.add(head);

    if (hasSill) {
      const sill = new THREE.Mesh(new THREE.BoxGeometry(len, fw, fd + 0.04), this.frameMat);
      sill.position.set(mid, o.bottom + fw * 0.5, z);
      parent.add(sill);

      const pane = new THREE.Mesh(
        new THREE.BoxGeometry(len - fw * 2, jambH, 0.03),
        this.glassMat
      );
      pane.position.set(mid, jambMidY, z);
      parent.add(pane);
    }
  }

  _placeOpeningTrimZ(parent, x, o) {
    const len = o.b - o.a;
    const mid = (o.a + o.b) * 0.5;
    const fd = this.T + 0.06;
    const fw = 0.08;
    const hasSill = o.type === 'window';
    const jambBottom = o.bottom + (hasSill ? fw : 0);
    const jambTop = o.top - fw;
    const jambH = Math.max(0.02, jambTop - jambBottom);
    const jambMidY = (jambBottom + jambTop) * 0.5;

    // Jambs trimmed strictly between sill and header (zero coplanar corner overlaps!)
    const northJ = new THREE.Mesh(new THREE.BoxGeometry(fd, jambH, fw), this.frameMat);
    northJ.position.set(x, jambMidY, o.a + fw * 0.5);
    parent.add(northJ);
    const southJ = northJ.clone();
    southJ.position.z = o.b - fw * 0.5;
    parent.add(southJ);

    // Header spans full length above jambs
    const head = new THREE.Mesh(new THREE.BoxGeometry(fd, fw, len), this.frameMat);
    head.position.set(x, o.top - fw * 0.5, mid);
    parent.add(head);

    if (hasSill) {
      const sill = new THREE.Mesh(new THREE.BoxGeometry(fd + 0.04, fw, len), this.frameMat);
      sill.position.set(x, o.bottom + fw * 0.5, mid);
      parent.add(sill);

      const pane = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, jambH, len - fw * 2),
        this.glassMat
      );
      pane.position.set(x, jambMidY, mid);
      parent.add(pane);
    }
  }
}

/** Floor slab whose top sits strictly at y = 0.0. */
export function createFloorSlab(x0, x1, z0, z1, material, name = 'Floor') {
  const w = x1 - x0;
  const d = z1 - z0;
  const geo = new THREE.BoxGeometry(w, FLOOR_THICKNESS, d);
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = name;
  mesh.position.set((x0 + x1) * 0.5, -FLOOR_THICKNESS * 0.5, (z0 + z1) * 0.5);
  mesh.receiveShadow = true;
  return mesh;
}

/** Ceiling slab whose bottom sits strictly at y = WALL_HEIGHT (above walls, zero overlap). */
export function createCeilingSlab(x0, x1, z0, z1, material, name = 'Ceiling_Slab') {
  const w = x1 - x0;
  const d = z1 - z0;
  const geo = new THREE.BoxGeometry(w, CEILING_THICKNESS, d);
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = name;
  mesh.position.set((x0 + x1) * 0.5, WALL_HEIGHT + CEILING_THICKNESS * 0.5 + 0.04, (z0 + z1) * 0.5);
  mesh.receiveShadow = true;
  return mesh;
}
