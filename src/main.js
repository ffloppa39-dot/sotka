/**
 * Viewer entry point for the modular FNaF 1 3D Pizzeria Map.
 * Modes:
 *   - 'free'   : OrbitControls + WASD/QE/Shift fly camera
 *   - 'office' : First-person security chair view panning left/right with mouse/touch
 *   - 'cctv'   : Fixed camera views (CAM_1A .. CAM_7)
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildFnafMap } from './map.js';
import { createEvilClown, CLOWN_POSES } from './clown.js';
import { CAMERA_PRESETS, FREE_CAM_DEFAULT } from './cameras.js';

const canvas = document.getElementById('scene-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// Required so Office steel doors clip cleanly inside the doorframe header while translating along Y
renderer.localClippingEnabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020204);
const atmoFog = new THREE.FogExp2(0x020204, 0.032);
scene.fog = atmoFog;

const camera = new THREE.PerspectiveCamera(
  FREE_CAM_DEFAULT.fov,
  window.innerWidth / window.innerHeight,
  0.08,
  140
);
camera.position.set(...FREE_CAM_DEFAULT.pos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.target.set(...FREE_CAM_DEFAULT.target);
controls.maxPolarAngle = Math.PI * 0.495;
controls.minDistance = 2;
controls.maxDistance = 60;
controls.update();

// Build modular FNaF 1 pizzeria map
const map = buildFnafMap();
scene.add(map.root);

// Spawn stylized low-poly Evil Clown on Show Stage center pad
const clown = createEvilClown();
const CLOWN_SPOTS = [
  { id: 'stage', label: 'Сцена', pos: [0, 0.48, -7.15], rotY: 0 },
  { id: 'dining', label: 'Зал', pos: [0, 0, -1.0], rotY: 0 },
  { id: 'door_l', label: 'Дверь L', pos: [-3.1, 0, 13.45], rotY: Math.PI / 2 },
  { id: 'win_l', label: 'Окно L', pos: [-3.05, 0, 11.4], rotY: Math.PI / 2 },
  { id: 'door_r', label: 'Дверь R', pos: [3.1, 0, 13.45], rotY: -Math.PI / 2 },
  { id: 'kitchen', label: 'Кухня', pos: [6.8, 0, 7.6], rotY: -Math.PI * 0.65 },
];
let clownSpotIdx = 0;
let clownPoseIdx = 0;
function applyClownSpot() {
  const s = CLOWN_SPOTS[clownSpotIdx];
  clown.root.position.set(...s.pos);
  clown.root.rotation.y = s.rotY;
}
applyClownSpot();
scene.add(clown.root);

// Expose map & clown handles for easy console testing & future game logic integration
window.FNAF_MAP = map;
window.FNAF_CLOWN = clown;

// Subtle exterior ground grid (visible only in Work Light QA mode)
const gridHelper = new THREE.GridHelper(60, 60, 0x3b4454, 0x2a313d);
gridHelper.position.y = -0.22;
gridHelper.visible = false;
scene.add(gridHelper);

// --- DOM references ---
const cctvOverlay = document.getElementById('cctv-overlay');
const statusEl = document.getElementById('camera-status');
const hintEl = document.getElementById('camera-hint');
const fpsEl = document.getElementById('fps-counter');

const btnFree = document.getElementById('btn-mode-free');
const btnOffice = document.getElementById('btn-mode-office');
const chkCeiling = document.getElementById('chk-ceiling');
const chkWorkLight = document.getElementById('chk-worklight');
const btnDoorL = document.getElementById('btn-door-left');
const btnDoorR = document.getElementById('btn-door-right');
const btnLightL = document.getElementById('btn-light-left');
const btnLightR = document.getElementById('btn-light-right');
const btnClownFocus = document.getElementById('btn-clown-focus');
const btnClownPose = document.getElementById('btn-clown-pose');
const btnClownSpot = document.getElementById('btn-clown-spot');
const camButtons = Array.from(document.querySelectorAll('.cam-btn'));
const hudToggle = document.getElementById('hud-toggle');

// --- Viewer state ---
let mode = 'free'; // 'free' | 'office' | 'cctv'
let activeCamId = null;

// Office look panning state (radians)
let officeYawTarget = 0;
let officeYawCurrent = 0;
let officePitchTarget = -0.04;
let officePitchCurrent = -0.04;
const OFFICE_MAX_YAW = THREE.MathUtils.degToRad(74);
const OFFICE_MAX_PITCH = THREE.MathUtils.degToRad(24);

// Start in cutaway view with ceiling hidden so the user immediately sees the full 3D layout
map.setCeilingVisible(false);
chkCeiling.checked = false;

// --- Mode switching helpers ---
function setActiveCameraHighlight(camId) {
  for (const btn of camButtons) {
    btn.classList.toggle('active', btn.dataset.cam === camId);
  }
}

function enterFreeCam() {
  mode = 'free';
  activeCamId = null;
  controls.enabled = true;
  cctvOverlay.classList.add('hidden');
  btnFree.classList.add('active');
  btnOffice.classList.remove('active');
  setActiveCameraHighlight(null);

  camera.fov = FREE_CAM_DEFAULT.fov;
  camera.updateProjectionMatrix();
  camera.position.set(...FREE_CAM_DEFAULT.pos);
  controls.target.set(...FREE_CAM_DEFAULT.target);
  controls.update();

  statusEl.textContent = 'FREE CAM · Обзор сверху';
  hintEl.textContent = 'ЛКМ — вращать · Колесо — зум · WASD / Q / E / Shift — полёт';
}

function enterPresetCamera(camId) {
  const preset = CAMERA_PRESETS[camId];
  if (!preset) return;

  activeCamId = camId;
  controls.enabled = false;
  setActiveCameraHighlight(camId);

  camera.fov = preset.fov;
  camera.updateProjectionMatrix();
  camera.position.set(...preset.pos);

  if (preset.mode === 'office') {
    mode = 'office';
    officeYawTarget = 0;
    officeYawCurrent = 0;
    officePitchTarget = -0.04;
    officePitchCurrent = -0.04;
    camera.lookAt(...preset.target);
    cctvOverlay.classList.add('hidden');
    btnFree.classList.remove('active');
    btnOffice.classList.add('active');
    statusEl.textContent = 'OFFICE · Офис охранника';
    hintEl.textContent = 'Двигайте мышь влево/вправо · Клик по кнопкам у дверей работает!';
    // Turn ceiling ON in Office View for authentic enclosed feel if user hasn't forced it?
    // Respect current checkbox so user always stays in control.
  } else {
    mode = 'cctv';
    camera.lookAt(...preset.target);
    cctvOverlay.classList.remove('hidden');
    btnFree.classList.remove('active');
    btnOffice.classList.remove('active');
    statusEl.textContent = `${preset.label} · ${preset.title}`;
    hintEl.textContent = preset.note || 'Выберите другую камеру на мини-карте или Free Cam';
  }
}

function refreshDoorUi() {
  btnDoorL.textContent = `L DOOR: ${map.state.doorLeftClosed ? 'CLOSED' : 'OPEN'}`;
  btnDoorL.classList.toggle('closed', map.state.doorLeftClosed);
  btnDoorR.textContent = `R DOOR: ${map.state.doorRightClosed ? 'CLOSED' : 'OPEN'}`;
  btnDoorR.classList.toggle('closed', map.state.doorRightClosed);

  btnLightL.textContent = `L LIGHT: ${map.state.lightLeftOn ? 'ON' : 'OFF'}`;
  btnLightL.classList.toggle('on', map.state.lightLeftOn);
  btnLightR.textContent = `R LIGHT: ${map.state.lightRightOn ? 'ON' : 'OFF'}`;
  btnLightR.classList.toggle('on', map.state.lightRightOn);
}

// --- UI Event bindings ---
btnFree.addEventListener('click', enterFreeCam);
btnOffice.addEventListener('click', () => enterPresetCamera('OFFICE'));

for (const btn of camButtons) {
  btn.addEventListener('click', () => enterPresetCamera(btn.dataset.cam));
}

chkCeiling.addEventListener('change', () => {
  map.setCeilingVisible(chkCeiling.checked);
});

chkWorkLight.addEventListener('change', () => {
  const bright = chkWorkLight.checked;
  map.setWorkLight(bright);
  gridHelper.visible = bright;
  scene.background = new THREE.Color(bright ? 0x262b35 : 0x020204);
  scene.fog = bright ? null : atmoFog;
  renderer.toneMappingExposure = bright ? 1.05 : 0.96;
});

btnDoorL.addEventListener('click', () => {
  map.setDoorState('left', !map.state.doorLeftClosed);
  refreshDoorUi();
});
btnDoorR.addEventListener('click', () => {
  map.setDoorState('right', !map.state.doorRightClosed);
  refreshDoorUi();
});
btnLightL.addEventListener('click', () => {
  map.setHallLightState('left', !map.state.lightLeftOn);
  refreshDoorUi();
});
btnLightR.addEventListener('click', () => {
  map.setHallLightState('right', !map.state.lightRightOn);
  refreshDoorUi();
});

// --- Clown inspector controls ---
function focusOnClown() {
  mode = 'free';
  activeCamId = null;
  controls.enabled = true;
  cctvOverlay.classList.add('hidden');
  btnFree.classList.add('active');
  btnOffice.classList.remove('active');
  setActiveCameraHighlight(null);

  const p = clown.root.position;
  const fwd = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), clown.root.rotation.y);
  const side = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), clown.root.rotation.y);
  const target = new THREE.Vector3(p.x, p.y + 1.28, p.z);
  const camPos = target.clone().addScaledVector(fwd, 2.75).addScaledVector(side, 0.95).add(new THREE.Vector3(0, 0.35, 0));

  camera.fov = 52;
  camera.updateProjectionMatrix();
  camera.position.copy(camPos);
  controls.target.copy(target);
  controls.update();

  statusEl.textContent = `CLOWN · ${CLOWN_SPOTS[clownSpotIdx].label} (${CLOWN_POSES[clownPoseIdx]})`;
  hintEl.textContent = 'ЛКМ — вращать вокруг клоуна · Колесо — зум · «Поза» / «Место»';
}

btnClownFocus.addEventListener('click', focusOnClown);

btnClownPose.addEventListener('click', () => {
  clownPoseIdx = (clownPoseIdx + 1) % CLOWN_POSES.length;
  const pose = clown.setPose(CLOWN_POSES[clownPoseIdx]);
  btnClownPose.textContent = `Поза: ${pose}`;
});

btnClownSpot.addEventListener('click', () => {
  clownSpotIdx = (clownSpotIdx + 1) % CLOWN_SPOTS.length;
  applyClownSpot();
  btnClownSpot.textContent = `Место: ${CLOWN_SPOTS[clownSpotIdx].label}`;
  if (statusEl.textContent.startsWith('CLOWN')) {
    focusOnClown();
  }
});

hudToggle.addEventListener('click', () => {
  document.body.classList.toggle('hud-collapsed');
});

// --- Office mouse/touch panning & clickable 3D buttons ---
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

window.addEventListener('pointermove', (e) => {
  const nx = (e.clientX / window.innerWidth) * 2 - 1;
  const ny = (e.clientY / window.innerHeight) * 2 - 1;
  if (mode === 'office') {
    officeYawTarget = -nx * OFFICE_MAX_YAW;
    officePitchTarget = -ny * OFFICE_MAX_PITCH - 0.04;
  }
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (mode !== 'office') return;
  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(map.getInteractiveButtons(), false);
  if (hits.length > 0) {
    const { action, side } = hits[0].object.userData;
    if (action === 'door') {
      const closed = side === 'left' ? !map.state.doorLeftClosed : !map.state.doorRightClosed;
      map.setDoorState(side, closed);
    } else if (action === 'light') {
      const on = side === 'left' ? !map.state.lightLeftOn : !map.state.lightRightOn;
      map.setHallLightState(side, on);
    }
    refreshDoorUi();
  }
});

// --- Free Cam WASD / QE / Shift keyboard flight ---
const keys = new Set();
window.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return;
  keys.add(e.code);
});
window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});
window.addEventListener('blur', () => keys.clear());

const flyForward = new THREE.Vector3();
const flyRight = new THREE.Vector3();
const flyDelta = new THREE.Vector3();
const worldUp = new THREE.Vector3(0, 1, 0);

function updateFreeCamFlight(dt) {
  if (mode !== 'free' || keys.size === 0) return;

  const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight')) ? 18 : 9;
  camera.getWorldDirection(flyForward);
  flyForward.y = 0;
  if (flyForward.lengthSq() > 0.0001) flyForward.normalize();
  flyRight.crossVectors(flyForward, worldUp).normalize();

  flyDelta.set(0, 0, 0);
  if (keys.has('KeyW') || keys.has('ArrowUp')) flyDelta.add(flyForward);
  if (keys.has('KeyS') || keys.has('ArrowDown')) flyDelta.sub(flyForward);
  if (keys.has('KeyD') || keys.has('ArrowRight')) flyDelta.add(flyRight);
  if (keys.has('KeyA') || keys.has('ArrowLeft')) flyDelta.sub(flyRight);
  if (keys.has('KeyE') || keys.has('Space')) flyDelta.y += 1;
  if (keys.has('KeyQ') || keys.has('KeyC')) flyDelta.y -= 1;

  if (flyDelta.lengthSq() > 0) {
    flyDelta.normalize().multiplyScalar(speed * dt);
    camera.position.add(flyDelta);
    controls.target.add(flyDelta);
  }
}

// --- Resize handling ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Main render loop ---
const clock = new THREE.Clock();
let fpsFrames = 0;
let fpsAccum = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  map.update(dt);
  clown.update(dt);

  if (mode === 'free') {
    updateFreeCamFlight(dt);
    controls.update();
  } else if (mode === 'office') {
    const smooth = Math.min(1, dt * 8.0);
    officeYawCurrent += (officeYawTarget - officeYawCurrent) * smooth;
    officePitchCurrent += (officePitchTarget - officePitchCurrent) * smooth;

    const euler = new THREE.Euler(officePitchCurrent, officeYawCurrent, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);
  }

  renderer.render(scene, camera);

  // Lightweight FPS display updated twice per second
  fpsFrames += 1;
  fpsAccum += dt;
  if (fpsAccum >= 0.5) {
    fpsEl.textContent = `${Math.round(fpsFrames / fpsAccum)} FPS`;
    fpsFrames = 0;
    fpsAccum = 0;
  }
}

refreshDoorUi();
animate();
