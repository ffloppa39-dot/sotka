import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const { sin, cos, PI, abs } = Math;
export const mix = T.MathUtils.lerp;
export const step = (t, a, b) => T.MathUtils.smoothstep(t, a, b);
export const clamp = T.MathUtils.clamp;
export const V = (x, y, z) => new T.Vector3(x, y, z);

export function place(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
export function group(parent, x, y, z) {
  return place(parent, new T.Group(), x, y, z);
}
const materials = new Map();
function paint(color, unlit) {
  const id = color + '_' + unlit;
  if (!materials.has(id)) {
    const mat = unlit
      ? new T.MeshBasicMaterial({ color, toneMapped: false })
      : new T.MeshPhongMaterial({ color, flatShading: true, specular: 0x16101f, shininess: 12 });
    mat.userData.solid = true;
    materials.set(id, mat);
  }
  return materials.get(id);
}
export const lit = (c) => paint(c, true);
export function mesh(p, geo, c, x, y, z) {
  return place(p, new T.Mesh(geo, c.isMaterial ? c : paint(c, false)), x, y, z);
}
const cube = new T.BoxGeometry(),
  orb = new T.IcosahedronGeometry(1, 1),
  gem = new T.IcosahedronGeometry(1, 0);
function sized(p, geo, c, x, y, z, w, h, d) {
  const o = mesh(p, geo, c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
export const box = (p, c, x, y, z, w, h, d) => sized(p, cube, c, x, y, z, w, h, d);
export const ball = (p, c, x, y, z, r, h = r, d = r, low = false) =>
  sized(p, low ? gem : orb, c, x, y, z, r, h, d);
export const cyl = (p, c, x, y, z, top, bot, h, n = 12) =>
  mesh(p, new T.CylinderGeometry(top, bot, h, n), c, x, y, z);
export const ring = (p, c, x, y, z, r, w, n = 24) => mesh(p, new T.TorusGeometry(r, w, 6, n), c, x, y, z);
const axis = V(0, 1, 0),
  delta = V();
export function stretch(obj, a, b) {
  delta.subVectors(b, a);
  obj.scale.y = delta.length();
  obj.position.lerpVectors(a, b, 0.5);
  obj.quaternion.setFromUnitVectors(axis, delta.normalize());
}
export function rod(p, c, a, b, r = 0.012) {
  const o = cyl(p, c, 0, 0, 0, r, r, 1, 7);
  stretch(o, V(...a), V(...b));
  return o;
}
export function texture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
export function card(p, tex, x, y, z, w, h, unlit = true) {
  const opt = { map: tex, transparent: true, side: T.DoubleSide, depthWrite: false };
  const mat = unlit ? new T.MeshBasicMaterial({ ...opt, toneMapped: false }) : new T.MeshLambertMaterial(opt);
  return mesh(p, new T.PlaneGeometry(w, h), mat, x, y, z);
}
const radial = texture(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [s, a] of [
    [0, 1],
    [0.12, 0.68],
    [0.32, 0.28],
    [0.65, 0.075],
    [1, 0],
  ])
    g.addColorStop(s, 'rgba(255,255,255,' + a + ')');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
export function glow(p, c, x, y, z, r, opacity = 0.55) {
  const mat = new T.SpriteMaterial({
    color: c,
    map: radial,
    opacity,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
  });
  const o = place(p, new T.Sprite(mat), x, y, z);
  o.scale.setScalar(r);
  return o;
}
const smudge = new T.MeshBasicMaterial({
  map: radial,
  color: 0x060216,
  opacity: 0.89,
  transparent: true,
  depthWrite: false,
});
export function shade(p, x, z, w, d, y = 0.014) {
  const o = mesh(p, new T.PlaneGeometry(w, d), smudge, x, y, z);
  o.rotation.x = -PI / 2;
  return o;
}

// Bake rigid subassemblies separately so animated joints stay independent.
const solid = new T.MeshPhongMaterial({
  vertexColors: true,
  flatShading: true,
  specular: 0x171225,
  shininess: 12,
});
const bright = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
export function batch(p, deep = false) {
  const bins = new Map();
  p.updateWorldMatrix(true, true);
  const inverse = p.matrixWorld.clone().invert();
  function add(o) {
    if (!o.isMesh || Array.isArray(o.material) || o.material.transparent || !o.visible) return;
    const m = o.material;
    const key = m.userData.solid ? (m.isMeshBasicMaterial ? bright : solid) : m;
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(o);
  }
  if (deep) p.traverseVisible(add);
  else p.children.forEach(add);
  for (const [mat, items] of bins) {
    if (items.length < 2) continue;
    const parts = items.map((o) => {
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld));
      if (mat.vertexColors) {
        const rgb = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < rgb.length; i += 3) o.material.color.toArray(rgb, i);
        g.setAttribute('color', new T.BufferAttribute(rgb, 3));
      }
      return g;
    });
    const geo = mergeGeometries(parts);
    if (!geo) continue;
    for (const o of items) o.removeFromParent();
    mesh(p, geo, mat);
    for (const g of parts) g.dispose();
  }
}
