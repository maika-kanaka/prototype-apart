// ============================================================
//  3D Apartment Showroom — app.js
//  Tablet catalog → TV Three.js 3D renderer
// ============================================================

// ---------- APARTMENT DATA ----------
const APARTMENTS = [
  {
    id: 'studio-a',
    name: 'Studio Loft A',
    type: 'Studio',
    size: '35 m²',
    floor: 'Lt. 12',
    price: '800 jt',
    emoji: '🏠',
    accent: '#6366f1',
    badge: 'TERSEDIA',
    desc: 'Studio · 1 Bath · Balkon',
    theme: { wall: 0x2d2d4e, floor: 0x3d3d5e, accent: 0x6366f1 },
    layout: buildStudio
  },
  {
    id: 'suite-b',
    name: 'Suite Elegan B',
    type: '2 Kamar',
    size: '65 m²',
    floor: 'Lt. 18',
    price: '1.5 M',
    emoji: '🏡',
    accent: '#10b981',
    badge: 'POPULER',
    desc: '2 BR · 2 Bath · City View',
    theme: { wall: 0x1a3a2e, floor: 0x2d5a40, accent: 0x10b981 },
    layout: buildSuite
  },
  {
    id: 'penthouse-c',
    name: 'Penthouse Sky C',
    type: 'Penthouse',
    size: '120 m²',
    floor: 'Lt. 32',
    price: '4.2 M',
    emoji: '🌆',
    accent: '#f59e0b',
    badge: 'EKSKLUSIF',
    desc: '3 BR · 3 Bath · Rooftop',
    theme: { wall: 0x3a2800, floor: 0x5a4000, accent: 0xf59e0b },
    layout: buildPenthouse
  },
  {
    id: 'garden-d',
    name: 'Garden View D',
    type: '1 Kamar',
    size: '48 m²',
    floor: 'Lt. 5',
    price: '950 jt',
    emoji: '🌿',
    accent: '#84cc16',
    badge: 'BARU',
    desc: '1 BR · 1 Bath · Garden',
    theme: { wall: 0x1a2a0f, floor: 0x2a3d1a, accent: 0x84cc16 },
    layout: buildGarden
  },
  {
    id: 'sky-e',
    name: 'Sky Duplex E',
    type: 'Duplex',
    size: '95 m²',
    floor: 'Lt. 25-26',
    price: '3.1 M',
    emoji: '🌃',
    accent: '#ec4899',
    badge: 'LIMITED',
    desc: '2 BR · 2 Bath · Duplex',
    theme: { wall: 0x2e0a1e, floor: 0x4a1530, accent: 0xec4899 },
    layout: buildDuplex
  }
];

// ---------- THREE.JS SETUP ----------
const canvas = document.getElementById('threeCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050510);
scene.fog = new THREE.FogExp2(0x050510, 0.04);

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
camera.position.set(8, 7, 10);
camera.lookAt(0, 0, 0);

function resizeRenderer() {
  const w = canvas.parentElement.clientWidth;
  const h = canvas.parentElement.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
resizeRenderer();

// Ambient + directional lights (shared)
const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 1.0);
sunLight.position.set(10, 20, 10);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 0.5;
sunLight.shadow.camera.far = 50;
sunLight.shadow.camera.left = -12;
sunLight.shadow.camera.right = 12;
sunLight.shadow.camera.top = 12;
sunLight.shadow.camera.bottom = -12;
scene.add(sunLight);

let accentPointLight = new THREE.PointLight(0x6366f1, 1.5, 15);
accentPointLight.position.set(0, 4, 0);
scene.add(accentPointLight);

// ---------- STATE ----------
let currentGroup = null;
let autoRotate = true;
let wireframeMode = false;
let topView = false;
let rotAngle = 0;

// ---------- ANIMATION LOOP ----------
function animate() {
  requestAnimationFrame(animate);
  if (currentGroup && autoRotate) {
    rotAngle += 0.005;
    currentGroup.rotation.y = rotAngle;
  }
  renderer.render(scene, camera);
}
animate();

// ---------- HELPER MATERIALS ----------
function mat(color, rough = 0.8, metal = 0.0, emissive = 0x000000) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive, emissiveIntensity: 0.3 });
}
function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function cyl(rt, rb, h, material, x = 0, y = 0, z = 0, segs = 8) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

// ============================================================
//  APARTMENT LAYOUT BUILDERS
// ============================================================

function buildRoom(theme) {
  const g = new THREE.Group();
  const W = mat(theme.wall, 0.9);
  const F = mat(theme.floor, 0.7);
  // Floor
  g.add(box(10, 0.15, 8, F, 0, 0, 0));
  // Walls
  g.add(box(10, 5, 0.15, W, 0, 2.5, -4));   // back
  g.add(box(0.15, 5, 8, W, -5, 2.5, 0));    // left
  g.add(box(0.15, 5, 8, W, 5, 2.5, 0));     // right (partial for open feel)
  // Ceiling strips
  const ceilMat = mat(0x111120, 1.0);
  g.add(box(10, 0.1, 8, ceilMat, 0, 5, 0));
  return g;
}

function addWindow(g, x, z, rot, theme) {
  const frame = mat(0x888899, 0.3, 0.6);
  const glass = new THREE.MeshStandardMaterial({ color: theme.accent, transparent: true, opacity: 0.25, roughness: 0.1, metalness: 0.5 });
  const wf = new THREE.Group();
  wf.add(box(2.5, 2.5, 0.08, glass, 0, 0, 0));
  wf.add(box(2.5, 0.1, 0.12, frame, 0, 1.25, 0));
  wf.add(box(2.5, 0.1, 0.12, frame, 0, -1.25, 0));
  wf.add(box(0.1, 2.5, 0.12, frame, -1.25, 0, 0));
  wf.add(box(0.1, 2.5, 0.12, frame, 1.25, 0, 0));
  wf.position.set(x, 2.8, z);
  wf.rotation.y = rot;
  g.add(wf);
}

function addSofa(g, x, z, rot, color) {
  const sofaMat = mat(color, 0.95);
  const s = new THREE.Group();
  s.add(box(3, 0.5, 1.2, sofaMat, 0, 0.25, 0));        // seat
  s.add(box(3, 0.9, 0.25, sofaMat, 0, 0.7, -0.5));      // back
  s.add(box(0.25, 0.8, 1.2, sofaMat, -1.5, 0.65, 0));   // arm L
  s.add(box(0.25, 0.8, 1.2, sofaMat, 1.5, 0.65, 0));    // arm R
  // cushions
  const cushMat = mat(color + 0x202020, 0.98);
  s.add(box(1.1, 0.22, 0.9, cushMat, -0.8, 0.6, 0.1));
  s.add(box(1.1, 0.22, 0.9, cushMat, 0.8, 0.6, 0.1));
  s.position.set(x, 0.07, z);
  s.rotation.y = rot;
  g.add(s);
}

function addBed(g, x, z, rot, theme) {
  const bedMat = mat(0x8B7355, 0.9);
  const sheetMat = mat(theme.accent, 0.95);
  const pillowMat = mat(0xffffff, 0.98);
  const b = new THREE.Group();
  b.add(box(2.2, 0.35, 3, bedMat, 0, 0.175, 0));
  b.add(box(2.2, 0.25, 3, sheetMat, 0, 0.475, 0));
  b.add(box(2.2, 0.4, 0.25, bedMat, 0, 0.4, -1.5));  // headboard
  b.add(box(0.65, 0.12, 0.45, pillowMat, -0.6, 0.65, -1.1));
  b.add(box(0.65, 0.12, 0.45, pillowMat, 0.6, 0.65, -1.1));
  b.position.set(x, 0.07, z);
  b.rotation.y = rot;
  g.add(b);
}

function addTable(g, x, z, theme) {
  const tMat = mat(0x8B6914, 0.7);
  const t = new THREE.Group();
  t.add(box(2, 0.1, 1, tMat, 0, 0.75, 0));
  t.add(cyl(0.05, 0.05, 0.75, tMat, -0.8, 0.375, -0.4));
  t.add(cyl(0.05, 0.05, 0.75, tMat, 0.8, 0.375, -0.4));
  t.add(cyl(0.05, 0.05, 0.75, tMat, -0.8, 0.375, 0.4));
  t.add(cyl(0.05, 0.05, 0.75, tMat, 0.8, 0.375, 0.4));
  // laptop
  const lapMat = mat(0x333344, 0.4, 0.8);
  t.add(box(0.7, 0.04, 0.5, lapMat, 0, 0.82, 0.1));
  t.add(box(0.7, 0.45, 0.04, lapMat, 0, 1.07, -0.12));
  t.position.set(x, 0.07, z);
  g.add(t);
}

function addPlant(g, x, z) {
  const potMat = mat(0x8B4513, 0.9);
  const leafMat = mat(0x228B22, 0.95);
  const p = new THREE.Group();
  p.add(cyl(0.2, 0.25, 0.4, potMat, 0, 0.2, 0, 12));
  p.add(cyl(0.3, 0.05, 0.6, leafMat, 0, 0.7, 0, 6));
  p.add(cyl(0.2, 0.02, 0.4, leafMat, 0.2, 0.8, 0.2, 5));
  p.add(cyl(0.15, 0.02, 0.35, leafMat, -0.15, 0.75, -0.15, 5));
  p.position.set(x, 0.07, z);
  g.add(p);
}

function addAccentLight(g, x, z, color) {
  const bulbMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1, roughness: 0.3 });
  const light = new THREE.Group();
  light.add(box(0.05, 0.8, 0.05, mat(0x888888, 0.3, 0.8), 0, 0.4, 0));
  light.add(cyl(0.18, 0.08, 0.25, bulbMat, 0, 0, 0, 12));
  const pl = new THREE.PointLight(color, 1.2, 6);
  pl.position.set(0, -0.2, 0);
  light.add(pl);
  light.position.set(x, 5, z);
  g.add(light);
}

function addTV(g, x, z, rot) {
  const frameMat = mat(0x111111, 0.3, 0.8);
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x0a0a1a, roughness: 0.1, metalness: 0.1, emissive: 0x0a1a3a, emissiveIntensity: 0.5 });
  const tv = new THREE.Group();
  tv.add(box(2.2, 1.3, 0.1, frameMat, 0, 0, 0));
  tv.add(box(2.0, 1.1, 0.06, screenMat, 0, 0, 0.05));
  tv.add(box(0.08, 0.5, 0.08, frameMat, 0, -0.9, 0));
  tv.add(box(0.6, 0.06, 0.25, frameMat, 0, -1.15, 0));
  tv.position.set(x, 2.0, z);
  tv.rotation.y = rot;
  g.add(tv);
}

function addKitchen(g, x, z, rot, theme) {
  const cMat = mat(theme.wall + 0x101020, 0.7, 0.2);
  const counterMat = mat(0xccccdd, 0.3, 0.4);
  const k = new THREE.Group();
  k.add(box(3.5, 1.8, 0.8, cMat, 0, 0.9, 0));
  k.add(box(3.5, 0.06, 0.85, counterMat, 0, 1.83, 0));
  k.add(box(3.5, 0.8, 0.5, cMat, 0, 2.6, 0.15));
  // stove
  const stoveMat = mat(0x333344, 0.3, 0.6);
  k.add(box(0.8, 0.04, 0.6, stoveMat, -0.8, 1.87, -0.1));
  k.position.set(x, 0.07, z);
  k.rotation.y = rot;
  g.add(k);
}

function addRug(g, x, z, w, d, color) {
  const rugMat = mat(color, 1.0);
  const r = box(w, 0.03, d, rugMat, x, 0.085, z);
  g.add(r);
}

// ============================================================
//  INDIVIDUAL APARTMENT LAYOUTS
// ============================================================

function buildStudio(theme) {
  const g = buildRoom(theme);
  addWindow(g, -3, -3.93, 0, theme);
  addWindow(g, 3, -3.93, 0, theme);
  addSofa(g, 0, 1.5, Math.PI, 0x7c5cbf);
  addTable(g, 2.5, 0.5, theme);
  addBed(g, -2.5, -1.5, Math.PI / 4, theme);
  addPlant(g, 4, 1.5);
  addPlant(g, -4.2, -3);
  addTV(g, 0, -3.7, 0);
  addRug(g, 0, 1.2, 3.5, 2.5, theme.accent);
  addAccentLight(g, 0, 0, theme.accent);
  addAccentLight(g, -3, -3, theme.accent);
  return g;
}

function buildSuite(theme) {
  const g = buildRoom(theme);
  // Divider wall
  g.add(box(0.15, 5, 4, mat(theme.wall, 0.9), 0, 2.5, 2));
  addWindow(g, -2, -3.93, 0, theme);
  addWindow(g, 3.5, -3.93, 0, theme);
  // Living
  addSofa(g, -1.5, 2.5, Math.PI, 0x5a7a6a);
  addTV(g, -1.5, -2, 0);
  addRug(g, -1.5, 2.2, 4, 2.8, theme.accent);
  addAccentLight(g, -2, 2, theme.accent);
  // Bedroom
  addBed(g, 2.5, -1.5, 0, theme);
  addPlant(g, 3.8, 1.5);
  addAccentLight(g, 3, -2, theme.accent);
  // Kitchen
  addKitchen(g, -3.5, -2, 0, theme);
  addPlant(g, -4.2, 3.5);
  return g;
}

function buildPenthouse(theme) {
  const g = buildRoom(theme);
  // Extra-large feel
  // Living room
  addSofa(g, -0.5, 2.5, Math.PI, 0x8a6520);
  addSofa(g, -3, 0.5, Math.PI / 2, 0x6a5020);
  addTV(g, -0.5, -3.5, 0);
  addRug(g, -0.5, 1.5, 5, 3.5, theme.accent);
  // Windows panoramic
  addWindow(g, -3, -3.93, 0, theme);
  addWindow(g, 0, -3.93, 0, theme);
  addWindow(g, 3, -3.93, 0, theme);
  // Master bed
  addBed(g, 3.5, 1.5, Math.PI, theme);
  // Kitchen island
  addKitchen(g, -3.5, -1.5, 0, theme);
  // Dining
  addTable(g, 2.5, -1.5, theme);
  // Plants
  addPlant(g, 4.5, 3.5);
  addPlant(g, -4.5, 3.5);
  addPlant(g, 4.5, -3.5);
  // Accent lights
  addAccentLight(g, -3, 0, theme.accent);
  addAccentLight(g, 2, 0, theme.accent);
  addAccentLight(g, 0, -3, theme.accent);
  return g;
}

function buildGarden(theme) {
  const g = buildRoom(theme);
  addWindow(g, -2, -3.93, 0, theme);
  addWindow(g, 3.5, -3.93, 0, theme);
  addBed(g, -2.5, -1, 0, theme);
  addSofa(g, 1.5, 2, Math.PI, 0x4a6a2a);
  addTable(g, 3, -1, theme);
  // More plants (garden theme)
  addPlant(g, 4.5, 3.5);
  addPlant(g, 4.5, 2);
  addPlant(g, -4.5, 3);
  addPlant(g, 3, 3.5);
  addPlant(g, -4.5, -2.5);
  addRug(g, 1.5, 1.5, 3, 2.5, theme.accent);
  addAccentLight(g, 1, 1, theme.accent);
  addAccentLight(g, -3, -2, theme.accent);
  return g;
}

function buildDuplex(theme) {
  const g = buildRoom(theme);
  // Lower floor
  addSofa(g, 0, 2.5, Math.PI, 0x6a1a4a);
  addTV(g, 0, -3.5, 0);
  addKitchen(g, -3.5, 0, 0, theme);
  addRug(g, 0, 1.5, 4, 3, theme.accent);
  addWindow(g, -3, -3.93, 0, theme);
  addWindow(g, 3, -3.93, 0, theme);
  // Upper level (mezzanine represented by raised platform)
  const mezzMat = mat(theme.floor, 0.7);
  g.add(box(4, 0.2, 4, mezzMat, 3.5, 2, 0));
  // Stair
  for (let i = 0; i < 5; i++) {
    g.add(box(0.8, 0.2, 0.5, mezzMat, 1.5, 0.2 + i * 0.4, -1.5 + i * 0.5));
  }
  // Upper bedroom
  addBed(g, 3.5, 0, 0, theme);
  addPlant(g, -4.2, -2);
  addPlant(g, 4.2, -2);
  // Lights
  addAccentLight(g, 0, 0, theme.accent);
  addAccentLight(g, 3.5, -3, theme.accent);
  return g;
}

// ---------- LOAD APARTMENT INTO TV ----------
function loadApartment(apt) {
  // Show loading
  showLoading();

  setTimeout(() => {
    // Clear scene objects (keep lights)
    if (currentGroup) {
      scene.remove(currentGroup);
      currentGroup = null;
    }

    // Update accent light color
    accentPointLight.color.setHex(apt.theme.accent);

    // Build layout
    rotAngle = 0;
    const group = apt.layout(apt.theme);
    group.position.set(0, -2.5, 0);
    scene.add(group);
    currentGroup = group;

    // Camera reset
    if (topView) {
      camera.position.set(0, 18, 0.1);
    } else {
      camera.position.set(8, 7, 10);
    }
    camera.lookAt(0, 0, 0);

    // Apply wireframe if on
    if (wireframeMode) applyWireframe(true);

    hideLoading();

    // Info badge
    const badge = document.getElementById('aptInfoBadge');
    document.getElementById('badgeName').textContent = apt.name;
    document.getElementById('badgeDetails').textContent = `${apt.desc} · ${apt.size} · ${apt.floor}`;
    badge.style.display = 'block';
    badge.style.animation = 'none';
    badge.offsetHeight; // reflow
    badge.style.animation = 'fadeSlideUp 0.4s ease forwards';

    // TV status
    document.getElementById('tvStatus').textContent = apt.name.toUpperCase();
    document.getElementById('tvIndicator').className = 'tv-indicator on';
    document.getElementById('tvFrame').classList.add('active');
    document.getElementById('viewControls').style.display = 'flex';
  }, 600);
}

// ---------- LOADING OVERLAY ----------
function showLoading() {
  let ld = document.getElementById('tvLoading');
  if (!ld) {
    ld = document.createElement('div');
    ld.id = 'tvLoading';
    ld.className = 'tv-loading';
    ld.innerHTML = '<div class="loading-ring"></div><div class="loading-text">MEMUAT 3D...</div>';
    document.getElementById('tvScreen').appendChild(ld);
  }
  ld.classList.remove('done');
}
function hideLoading() {
  const ld = document.getElementById('tvLoading');
  if (ld) {
    ld.classList.add('done');
    setTimeout(() => ld && ld.remove(), 400);
  }
  document.getElementById('tvOverlay').classList.add('hidden');
}

// ---------- WIREFRAME TOGGLE ----------
function applyWireframe(state) {
  if (!currentGroup) return;
  currentGroup.traverse(obj => {
    if (obj.isMesh && obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach(m => m.wireframe = state);
      else obj.material.wireframe = state;
    }
  });
}

// ---------- BUILD TABLET CATALOG ----------
function buildCatalog() {
  const list = document.getElementById('catalogList');
  APARTMENTS.forEach(apt => {
    const card = document.createElement('div');
    card.className = 'apt-card';
    card.style.setProperty('--accent', apt.accent);
    card.dataset.id = apt.id;
    card.innerHTML = `
      <div class="card-thumb" style="background:${apt.accent}22;">${apt.emoji}</div>
      <div class="card-info">
        <div class="card-name">${apt.name}</div>
        <div class="card-meta">${apt.size} · ${apt.floor}</div>
        <div class="card-price">${apt.price}</div>
      </div>
      <div class="card-badge" style="color:${apt.accent};background:${apt.accent}22;">${apt.badge}</div>
    `;
    card.addEventListener('click', () => {
      // Remove active from all
      document.querySelectorAll('.apt-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      loadApartment(apt);
    });
    list.appendChild(card);
  });
}

// ---------- CONTROLS ----------
let rotateBtn = document.getElementById('btnRotate');
let wireframeBtn = document.getElementById('btnWireframe');
let topBtn = document.getElementById('btnTop');

rotateBtn.addEventListener('click', () => {
  autoRotate = !autoRotate;
  rotateBtn.classList.toggle('active', autoRotate);
});
rotateBtn.classList.add('active'); // default on

wireframeBtn.addEventListener('click', () => {
  wireframeMode = !wireframeMode;
  wireframeBtn.classList.toggle('active', wireframeMode);
  applyWireframe(wireframeMode);
});

topBtn.addEventListener('click', () => {
  topView = !topView;
  topBtn.classList.toggle('active', topView);
  if (topView) {
    camera.position.set(0, 18, 0.1);
  } else {
    camera.position.set(8, 7, 10);
  }
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
});

// Mouse drag to orbit
let isDragging = false, prevX = 0, prevY = 0;
const tvScreen = document.getElementById('tvScreen');
tvScreen.addEventListener('mousedown', e => { isDragging = true; prevX = e.clientX; prevY = e.clientY; autoRotate = false; rotateBtn.classList.remove('active'); });
window.addEventListener('mouseup', () => { isDragging = false; });
window.addEventListener('mousemove', e => {
  if (!isDragging || !currentGroup) return;
  const dx = e.clientX - prevX;
  const dy = e.clientY - prevY;
  currentGroup.rotation.y += dx * 0.01;
  currentGroup.rotation.x += dy * 0.008;
  prevX = e.clientX; prevY = e.clientY;
});

// Scroll to zoom
tvScreen.addEventListener('wheel', e => {
  e.preventDefault();
  const factor = e.deltaY > 0 ? 1.1 : 0.9;
  camera.position.multiplyScalar(factor);
  camera.lookAt(0, 0, 0);
}, { passive: false });

// ---------- INIT ----------
window.addEventListener('resize', resizeRenderer);
buildCatalog();
