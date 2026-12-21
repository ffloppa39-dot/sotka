/**
 * Procedural CanvasTexture generators for the FNaF 1 stylized low-poly pizzeria.
 * Zero external image dependencies — instant load and crisp visuals on GitHub Pages.
 */
import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function configureTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true, wrap = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  if (wrap) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

/** Simple deterministic hash for subtle surface grain without Math.random flicker. */
function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/** Add subtle plaster/linoleum grain to avoid flat plastic shading. */
function addGrain(ctx, w, h, alpha = 0.045, step = 4) {
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const v = hash2(x, y);
      const shade = v > 0.5 ? 255 : 0;
      ctx.fillStyle = `rgba(${shade},${shade},${shade},${(Math.abs(v - 0.5) * 2 * alpha).toFixed(3)})`;
      ctx.fillRect(x, y, step, step);
    }
  }
}

/** Checkered floor tile generator (supports black/white or red/blue). */
export function createCheckerTexture(colorA, colorB, { size = 256, grout = '#1a1a1f', groutW = 3, cells = 2 } = {}) {
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const cell = size / cells;

  for (let gy = 0; gy < cells; gy++) {
    for (let gx = 0; gx < cells; gx++) {
      ctx.fillStyle = (gx + gy) % 2 === 0 ? colorA : colorB;
      ctx.fillRect(gx * cell, gy * cell, cell, cell);

      // Subtle glossy corner variation
      const grad = ctx.createLinearGradient(gx * cell, gy * cell, (gx + 1) * cell, (gy + 1) * cell);
      grad.addColorStop(0, 'rgba(255,255,255,0.045)');
      grad.addColorStop(1, 'rgba(0,0,0,0.06)');
      ctx.fillStyle = grad;
      ctx.fillRect(gx * cell, gy * cell, cell, cell);
    }
  }

  // Tile grout lines
  ctx.strokeStyle = grout;
  ctx.lineWidth = groutW;
  for (let i = 0; i <= cells; i++) {
    const p = i * cell;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  addGrain(ctx, size, size, 0.035, 4);
  return configureTexture(c, { repeatX: 1, repeatY: 1 });
}

/**
 * Dining Area floor: red-and-blue checkered center framed by classic
 * light/dark grey checkered border (matching Reference 2 & 4).
 */
export function createDiningFloorTexture(widthM, depthM) {
  const pxPerM = 64;
  const w = Math.round(widthM * pxPerM);
  const h = Math.round(depthM * pxPerM);
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  const tile = pxPerM * 0.5; // 0.5m tiles
  const borderCellsX = 3; // 1.5m border on left/right
  const borderCellsZ = 2; // 1.0m border on top/bottom
  const nx = Math.ceil(w / tile);
  const nz = Math.ceil(h / tile);

  for (let gz = 0; gz < nz; gz++) {
    for (let gx = 0; gx < nx; gx++) {
      const inBorder =
        gx < borderCellsX ||
        gx >= nx - borderCellsX ||
        gz < borderCellsZ ||
        gz >= nz - borderCellsZ;

      const even = (gx + gz) % 2 === 0;
      if (inBorder) {
        ctx.fillStyle = even ? '#c8ccd2' : '#262930';
      } else {
        ctx.fillStyle = even ? '#b53632' : '#2e4e8f';
      }
      ctx.fillRect(gx * tile, gz * tile, tile, tile);

      // Subtle beveled look
      ctx.strokeStyle = 'rgba(10,12,16,0.38)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(gx * tile + 0.5, gz * tile + 0.5, tile - 1, tile - 1);
    }
  }

  addGrain(ctx, w, h, 0.04, 4);
  return configureTexture(c, { wrap: false });
}

/**
 * Signature FNaF 1 wall texture: dark slate-grey upper plaster,
 * iconic black-and-white checkered dado stripe with red trim, and dark lower wall + baseboard.
 * Mapped vertically 0..1 across full wall height H (~3.8m) and tiled horizontally per meter.
 */
export function createFnafWallTexture({
  upper = '#454850',
  lower = '#30333a',
  trim = '#8c2228',
  stripeY = 0.62,
  stripeH = 0.145,
} = {}) {
  const w = 256; // represents 1.5m horizontally
  const h = 512; // represents full wall height
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Upper wall
  ctx.fillStyle = upper;
  ctx.fillRect(0, 0, w, h * stripeY);

  // Lower wall
  const lowerStart = h * (stripeY + stripeH);
  ctx.fillStyle = lower;
  ctx.fillRect(0, lowerStart, w, h - lowerStart);

  // Slight vertical vignette (dirt near ceiling & floor)
  const topGrad = ctx.createLinearGradient(0, 0, 0, h * 0.25);
  topGrad.addColorStop(0, 'rgba(0,0,0,0.34)');
  topGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, w, h * 0.25);

  const botGrad = ctx.createLinearGradient(0, h * 0.85, 0, h);
  botGrad.addColorStop(0, 'rgba(0,0,0,0)');
  botGrad.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, h * 0.85, w, h * 0.15);

  // Red accent trim lines flanking the checkered band
  const sy = Math.round(h * stripeY);
  const sh = Math.round(h * stripeH);
  ctx.fillStyle = trim;
  ctx.fillRect(0, sy - 6, w, 6);
  ctx.fillRect(0, sy + sh, w, 6);

  // Black-and-white checkered band (3 rows high)
  const rows = 3;
  const cols = 12;
  const cw = w / cols;
  const ch = sh / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#e3e4e8' : '#16171b';
      ctx.fillRect(Math.floor(col * cw), Math.floor(sy + r * ch), Math.ceil(cw), Math.ceil(ch));
    }
  }

  // Subtle dark baseboard
  ctx.fillStyle = '#1b1d22';
  ctx.fillRect(0, h - 18, w, 18);

  // Subtle vertical plaster seam lines
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fillRect(0, 0, 2, h);

  addGrain(ctx, w, h, 0.045, 4);
  return configureTexture(c, { repeatX: 1, repeatY: 1 });
}

/** Bathroom tiled wall texture (cool pale grey-blue tiles + checkered band). */
export function createRestroomWallTexture() {
  const w = 256;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#606870';
  ctx.fillRect(0, 0, w, h);

  // Tile grid
  ctx.strokeStyle = 'rgba(20,24,30,0.32)';
  ctx.lineWidth = 2;
  for (let y = 0; y < h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  for (let x = 0; x < w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Checkered band
  const sy = Math.round(h * 0.62);
  const sh = Math.round(h * 0.13);
  const cols = 12;
  const rows = 3;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#dfe3e8' : '#181a1f';
      ctx.fillRect((col * w) / cols, sy + (r * sh) / rows, w / cols + 1, sh / rows + 1);
    }
  }
  ctx.fillStyle = '#1f2329';
  ctx.fillRect(0, h - 18, w, 18);

  addGrain(ctx, w, h, 0.035, 4);
  return configureTexture(c);
}

/** Wood plank texture for Show Stage and Pirate Cove raised decks. */
export function createWoodPlankTexture(base = '#5c4028', dark = '#3e2918') {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const planks = 6;
  const ph = size / planks;

  for (let i = 0; i < planks; i++) {
    ctx.fillStyle = i % 2 === 0 ? base : dark;
    ctx.fillRect(0, i * ph, size, ph);
    // Subtle wood streaks
    for (let s = 0; s < 5; s++) {
      ctx.fillStyle = s % 2 === 0 ? 'rgba(255,230,200,0.04)' : 'rgba(0,0,0,0.09)';
      ctx.fillRect(0, i * ph + ((s * 9 + i * 7) % ph), size, 3);
    }
    ctx.fillStyle = 'rgba(15,8,4,0.65)';
    ctx.fillRect(0, i * ph, size, 2);
  }

  addGrain(ctx, size, size, 0.04, 4);
  return configureTexture(c);
}

/** Purple pleated curtain texture; optionally sprinkled with golden stars (Pirate Cove). */
export function createCurtainTexture({ base = '#54266f', fold = '#2b103b', stars = false } = {}) {
  const w = 256;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  const folds = 8;
  const fw = w / folds;
  for (let i = 0; i < folds; i++) {
    const g = ctx.createLinearGradient(i * fw, 0, (i + 1) * fw, 0);
    g.addColorStop(0, fold);
    g.addColorStop(0.5, base);
    g.addColorStop(1, fold);
    ctx.fillStyle = g;
    ctx.fillRect(i * fw, 0, fw + 1, h);
  }

  if (stars) {
    ctx.fillStyle = '#e5be48';
    const positions = [
      [34, 48, 9], [108, 28, 7], [190, 56, 10],
      [68, 118, 8], [148, 104, 11], [228, 132, 7],
      [30, 186, 10], [116, 178, 8], [202, 206, 9],
      [82, 232, 7], [170, 238, 6],
    ];
    for (const [cx, cy, r] of positions) {
      drawStar(ctx, cx, cy, 5, r, r * 0.45);
      ctx.fill();
    }
  }

  addGrain(ctx, w, h, 0.035, 4);
  return configureTexture(c);
}

function drawStar(ctx, cx, cy, spikes, outerR, innerR) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

/** Show Stage back wall mural: grey pizzeria paneling, white clouds, cartoon sun, checkered band. */
export function createStageBackdropTexture() {
  const w = 1024;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Deep muted slate backdrop
  ctx.fillStyle = '#3b4049';
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical star-curtain shadow wash
  const g = ctx.createRadialGradient(w * 0.5, h * 0.35, 80, w * 0.5, h * 0.4, w * 0.6);
  g.addColorStop(0, 'rgba(130,145,175,0.2)');
  g.addColorStop(1, 'rgba(10,12,18,0.45)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Decorative bright yellow sun (classic FNaF 1 Show Stage)
  const sunX = w * 0.66;
  const sunY = h * 0.31;
  ctx.fillStyle = '#f29f24';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd54a';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
  ctx.fill();
  // Cute sun rays
  ctx.strokeStyle = '#f2a924';
  ctx.lineWidth = 8;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(a) * 60, sunY + Math.sin(a) * 60);
    ctx.lineTo(sunX + Math.cos(a) * 78, sunY + Math.sin(a) * 78);
    ctx.stroke();
  }

  // Fluffy cartoon clouds
  drawCloud(ctx, w * 0.25, h * 0.34, 1.0);
  drawCloud(ctx, w * 0.49, h * 0.28, 0.85);
  drawCloud(ctx, w * 0.77, h * 0.37, 0.78);

  // Classic checkered band lower down
  const sy = Math.round(h * 0.63);
  const sh = Math.round(h * 0.14);
  ctx.fillStyle = '#8c2228';
  ctx.fillRect(0, sy - 6, w, 6);
  ctx.fillRect(0, sy + sh, w, 6);
  const cols = 32;
  const rows = 3;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#e3e4e8' : '#16171b';
      ctx.fillRect((col * w) / cols, sy + (r * sh) / rows, w / cols + 1, sh / rows + 1);
    }
  }

  addGrain(ctx, w, h, 0.035, 4);
  return configureTexture(c, { wrap: false });
}

function drawCloud(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#dce2ea';
  const puffs = [
    [-46, 8, 30], [-18, -10, 38], [18, -6, 35], [46, 10, 28], [0, 14, 34],
  ];
  for (const [px, py, r] of puffs) {
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(130,145,165,0.35)';
  ctx.fillRect(-52, 22, 104, 10);
  ctx.restore();
}

/** Suspended acoustic ceiling tile texture. */
export function createCeilingTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2c2f36';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#181a1f';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, size - 6, size - 6);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  addGrain(ctx, size, size, 0.06, 4);
  return configureTexture(c);
}

/** Industrial steel ribbed door texture with bottom yellow/black caution stripe. */
export function createSecurityDoorTexture() {
  const w = 256;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#4e545e';
  ctx.fillRect(0, 0, w, h);

  // Horizontal steel slats
  const slats = 14;
  const sh = h / slats;
  for (let i = 0; i < slats; i++) {
    const g = ctx.createLinearGradient(0, i * sh, 0, (i + 1) * sh);
    g.addColorStop(0, '#6a727f');
    g.addColorStop(0.25, '#4c525c');
    g.addColorStop(0.85, '#3a3f48');
    g.addColorStop(1, '#24272d');
    ctx.fillStyle = g;
    ctx.fillRect(0, i * sh, w, sh);
  }

  // Side rivets
  ctx.fillStyle = '#23262c';
  for (let i = 0; i < slats; i++) {
    const y = i * sh + sh * 0.5;
    ctx.beginPath();
    ctx.arc(16, y, 4, 0, Math.PI * 2);
    ctx.arc(w - 16, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Caution stripe near bottom
  const cy = h - 54;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, cy, w, 40);
  ctx.clip();
  ctx.fillStyle = '#d4a322';
  ctx.fillRect(0, cy, w, 40);
  ctx.fillStyle = '#1b1c20';
  for (let x = -60; x < w + 60; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, cy + 40);
    ctx.lineTo(x + 20, cy + 40);
    ctx.lineTo(x + 42, cy);
    ctx.lineTo(x + 22, cy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  return configureTexture(c, { wrap: false });
}

/** Pirate Cove wooden "OUT OF ORDER" sign texture. */
export function createOutOfOrderTexture() {
  const w = 256;
  const h = 160;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#d8c5a1';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#5a3b22';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);

  ctx.fillStyle = '#241a12';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SORRY!', w / 2, 46);
  ctx.fillStyle = '#7a1f1f';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('OUT OF ORDER', w / 2, 98);
  ctx.fillStyle = '#3a2b1d';
  ctx.font = '16px monospace';
  ctx.fillText('PIRATE COVE', w / 2, 132);

  addGrain(ctx, w, h, 0.05, 4);
  return configureTexture(c, { wrap: false });
}

/** Stylized poster placeholder texture so friends' meme images can replace any slot later. */
export function createPosterPlaceholderTexture({
  title = 'POSTER SLOT',
  subtitle = 'DROP MEME HERE',
  accent = '#b84239',
  bg = '#24232a',
  badge = 'SLOT',
} = {}) {
  const w = 256;
  const h = 340;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Inner poster border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  // Decorative top band
  ctx.fillStyle = accent;
  ctx.fillRect(24, 26, w - 48, 42);
  ctx.fillStyle = '#f4f1ea';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge, w / 2, 47);

  // Stylized graphic diamond
  ctx.save();
  ctx.translate(w / 2, 152);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(-44, -44, 88, 88);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(-44, -44, 88, 88);
  ctx.restore();

  // Center icon text
  ctx.fillStyle = '#f2ede4';
  ctx.font = 'bold 30px monospace';
  ctx.fillText('?', w / 2, 154);

  // Title lines
  ctx.fillStyle = '#f2ede4';
  ctx.font = 'bold 22px monospace';
  const words = title.split('\n');
  words.forEach((line, i) => {
    ctx.fillText(line, w / 2, 240 + i * 26);
  });

  // Subtitle
  ctx.fillStyle = '#a8a2b2';
  ctx.font = '14px monospace';
  ctx.fillText(subtitle, w / 2, 304);

  addGrain(ctx, w, h, 0.04, 4);
  return configureTexture(c, { wrap: false });
}

/** Office desk monitor screen texture (faint CRT noise/bars). */
export function createMonitorScreenTexture(tint = '#5be08f', label = 'CAM OK') {
  const w = 160;
  const h = 110;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0e1412';
  ctx.fillRect(0, 0, w, h);

  // Faint scanlines
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);

  ctx.strokeStyle = tint;
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.fillStyle = tint;
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, w / 2, h / 2 - 8);
  ctx.font = '11px monospace';
  ctx.fillText('REC ● 12:00 AM', w / 2, h / 2 + 16);

  return configureTexture(c, { wrap: false });
}

/** White/red checkered tablecloth texture for Dining Area tables. */
export function createTableclothTexture() {
  const w = 128;
  const h = 128;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#eae6de';
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative confetti dots along edges (like classic FNaF party tables)
  const colors = ['#d4423a', '#3566bd', '#e5b832', '#39a367'];
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = colors[i % colors.length];
    const x = Math.floor(hash2(i, 1.3) * (w - 16)) + 8;
    const y = Math.floor(hash2(i, 7.9) * (h - 16)) + 8;
    ctx.fillRect(x, y, 6, 4);
  }

  addGrain(ctx, w, h, 0.025, 4);
  return configureTexture(c, { repeatX: 2, repeatY: 1 });
}

/** Brushed stainless steel texture for commercial kitchen appliances & counters. */
export function createBrushedSteelTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, '#969fa9');
  g.addColorStop(0.5, '#b6bec7');
  g.addColorStop(1, '#7e8690');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const a = (hash2(y, 3.1) * 0.08).toFixed(3);
    ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    ctx.fillRect(0, y, size, 1);
  }
  return configureTexture(c);
}

/** Cardboard pizza box lid texture (Fazbear Pizza). */
export function createPizzaBoxTexture() {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c8aa7a';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#992d26';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, size - 16, size - 16);
  ctx.fillStyle = '#992d26';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2 - 4, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e5be48';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2 - 4, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2d1e12';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PIZZA', size / 2, size - 16);
  return configureTexture(c, { wrap: false });
}

/** Dirty vintage circus stripes for the clown suit. */
export function createClownSuitTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const stripes = 8;
  const sw = size / stripes;
  const palette = ['#ddd2b8', '#8f222a', '#d7ccae', '#4f276b'];
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = palette[i % palette.length];
    ctx.fillRect(i * sw, 0, sw + 1, size);
  }
  // Subtle grime patches near bottom
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, 'rgba(0,0,0,0.04)');
  g.addColorStop(1, 'rgba(18,12,10,0.28)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  addGrain(ctx, size, size, 0.055, 4);
  return configureTexture(c);
}

/** Polka-dot fabric texture for bow tie, cuffs, and party hat. */
export function createClownPolkaTexture(bg = '#562073', dot = '#f0c43c') {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = dot;
  const pts = [
    [20, 20], [84, 24], [52, 64], [116, 68], [22, 108], [88, 106],
  ];
  for (const [x, y] of pts) {
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  addGrain(ctx, size, size, 0.035, 4);
  return configureTexture(c);
}

/** Greasy white clown face paint with faded blue eye diamonds and smeared red cheeks. */
export function createClownFaceTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e7dfd2';
  ctx.fillRect(0, 0, size, size);

  // Subtle forehead crease lines (angry/confused)
  ctx.strokeStyle = 'rgba(85, 68, 58, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(92, 64);
  ctx.lineTo(124, 72);
  ctx.moveTo(164, 62);
  ctx.lineTo(132, 72);
  ctx.stroke();

  // Faded rosy smeared cheeks on front face region (UV center x=0.5)
  const drawCheek = (cx, cy, r) => {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, 'rgba(194, 42, 42, 0.72)');
    g.addColorStop(1, 'rgba(194, 42, 42, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };
  drawCheek(82, 152, 26);
  drawCheek(174, 152, 26);

  // Subtle grease cracks
  ctx.strokeStyle = 'rgba(60, 48, 42, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(58, 92);
  ctx.lineTo(66, 118);
  ctx.moveTo(192, 108);
  ctx.lineTo(186, 134);
  ctx.stroke();

  addGrain(ctx, size, size, 0.045, 4);
  return configureTexture(c, { wrap: false });
}

/** Bloodshot unhinged eyeball texture (iris + pinprick pupil + red veins). */
export function createClownEyeTexture(irisColor = '#c4981d', pupilScale = 1.0) {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ede8dc';
  ctx.fillRect(0, 0, size, size);

  // Bloodshot veins near outer edge
  ctx.strokeStyle = 'rgba(180, 32, 32, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(size / 2 + Math.cos(a) * 62, size / 2 + Math.sin(a) * 62);
    ctx.lineTo(size / 2 + Math.cos(a + 0.1) * 40, size / 2 + Math.sin(a + 0.1) * 40);
    ctx.stroke();
  }

  // Iris
  ctx.fillStyle = irisColor;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1d1612';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Tiny crazed pupil
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 10 * pupilScale, 0, Math.PI * 2);
  ctx.fill();

  // Catchlight
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(size / 2 - 6, size / 2 - 6, 4.5, 0, Math.PI * 2);
  ctx.fill();

  return configureTexture(c, { wrap: false });
}

/** Simple checkered floor shortcut factory returning a texture scaled to room meters. */
export function scaleTileTexture(baseTex, widthM, depthM, metersPerTile = 1.0) {
  const t = baseTex.clone();
  t.needsUpdate = true;
  t.repeat.set(widthM / metersPerTile, depthM / metersPerTile);
  return t;
}
