import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as CANNON from 'cannon-es';
import { PROJECTS } from '../data/portfolioData';
import portraitImg from '../assets/joshith-portrait.png';
import { buildExplorerCar } from './carModel';
import { createHDTextures } from './hdTextures';
import { animateHuman, buildHumanCharacter } from './humanModel';

export const WORLD_ZONES = [
  { id: 'spawn', label: 'Town Square', x: 0, z: 0, color: '#f59e0b' },
  { id: 'tea', label: 'Tea Shop', x: -24, z: 16, color: '#fb923c' },
  { id: 'about', label: 'About Villa', x: -112, z: -24, color: '#38bdf8' },
  { id: 'skills', label: 'Skills Tech Lab', x: 112, z: -24, color: '#a855f7' },
  { id: 'work', label: 'Projects Blvd', x: 0, z: -124, color: '#00e5ff' },
  { id: 'services', label: 'Services Agency', x: -108, z: 54, color: '#f43f5e' },
  { id: 'contact', label: 'Contact Harbour', x: 112, z: 68, color: '#22c55e' },
];

export const EXTRA_LANDMARKS = [
  { id: 'pier', label: 'Main Sea Pier', x: 0, z: 102, color: '#0ea5e9', kind: 'sea' },
  { id: 'eastpier', label: 'Harbour Pier', x: 78, z: 100, color: '#06b6d4', kind: 'sea' },
  { id: 'clock', label: 'Clock Tower', x: 24, z: -18, color: '#facc15', kind: 'town' },
  { id: 'arcade', label: 'Downtown Plaza', x: -48, z: -56, color: '#eab308', kind: 'town' },
  { id: 'park', label: 'Fountain Park', x: 52, z: -58, color: '#10b981', kind: 'park' },
  { id: 'bowling', label: 'Bowling Park', x: -54, z: 28, color: '#fb7185', kind: 'play' },
  { id: 'lookout', label: 'Forest Overlook', x: -72, z: -116, color: '#22c55e', kind: 'house' },
];

export const PROJECT_PADS = PROJECTS.map((p, i) => ({
  id: `proj-${i}`,
  project: p,
  label: p.title,
  x: (i - 2) * 20,
  z: -126,
}));

function makeLabelTexture(title, subtitle, accent = '#00e5ff', bg = '#0f172a') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.fillStyle = accent;
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(subtitle.toUpperCase(), 256, 76);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 40px "Nunito", sans-serif';
  const words = title.split(' ');
  if (words.length > 2) {
    const mid = Math.ceil(words.length / 2);
    ctx.fillText(words.slice(0, mid).join(' '), 256, 142);
    ctx.fillText(words.slice(mid).join(' '), 256, 194);
  } else {
    ctx.fillText(title, 256, 166);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFloorTextTexture(lines, width = 1024, height = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  ctx.textAlign = 'center';
  lines.forEach((l) => {
    ctx.fillStyle = l.color || 'rgba(255,255,255,0.92)';
    ctx.font = l.font || '800 54px "Nunito", sans-serif';
    ctx.fillText(l.text, width / 2, l.y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const World3D = forwardRef(function World3D(
  {
    audioEnabled,
    playMode = 'car',
    touchControls,
    onNearZone,
    onOpenZone,
    onOpenProject,
    onOpenTeaShop,
    onSpeedChange,
    onCarMove,
    onTogglePlayMode,
    onUnlockAchievement,
  },
  ref
) {
  const mountRef = useRef(null);
  const actionsRef = useRef({
    teleportToZone: () => {},
    resetCar: () => {},
    honk: () => {},
    drinkTea: () => {},
  });

  const audioRef = useRef(audioEnabled);
  audioRef.current = audioEnabled;

  const playModeRef = useRef(playMode);
  playModeRef.current = playMode;

  const touchRef = useRef(touchControls || {});
  touchRef.current = touchControls || {};

  const callbacksRef = useRef({
    onNearZone,
    onOpenZone,
    onOpenProject,
    onOpenTeaShop,
    onSpeedChange,
    onCarMove,
    onTogglePlayMode,
    onUnlockAchievement,
  });
  callbacksRef.current = {
    onNearZone,
    onOpenZone,
    onOpenProject,
    onOpenTeaShop,
    onSpeedChange,
    onCarMove,
    onTogglePlayMode,
    onUnlockAchievement,
  };

  useImperativeHandle(ref, () => ({
    teleportToZone(zoneId) {
      actionsRef.current.teleportToZone(zoneId);
    },
    resetCar() {
      actionsRef.current.resetCar();
    },
    honk() {
      actionsRef.current.honk();
    },
    drinkTea(teaName) {
      actionsRef.current.drinkTea(teaName);
    },
  }));

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    /* ---------- Three.js Scene, Wide Horizon & HD Reflections ---------- */
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#8ecae6');
    scene.fog = new THREE.FogExp2('#a8dadc', 0.0019);

    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / container.clientHeight,
      0.5,
      780
    );
    camera.position.set(0, 14, 24);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.65;

    const hdTex = createHDTextures();

    const skySun = new THREE.Mesh(
      new THREE.SphereGeometry(12, 24, 24),
      new THREE.MeshBasicMaterial({ color: '#fef9c3' })
    );
    skySun.position.set(140, 96, 220);
    scene.add(skySun);

    /* ---------- Sun & Sky Lighting ---------- */
    const hemi = new THREE.HemisphereLight('#f0f9ff', '#3f6212', 0.85);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#fffbeb', 2.2);
    const sunOffset = new THREE.Vector3(38, 62, 34);
    sun.position.copy(sunOffset);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 190;
    const d = 52;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0004;
    scene.add(sun);
    scene.add(sun.target);

    /* ---------- Cannon-es Physics World ---------- */
    const world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -24, 0),
    });
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.defaultContactMaterial.friction = 0.25;
    world.defaultContactMaterial.restitution = 0.22;

    const groundMat = new CANNON.Material('ground');
    const carMat = new CANNON.Material('car');
    world.addContactMaterial(
      new CANNON.ContactMaterial(groundMat, carMat, {
        friction: 0.02,
        restitution: 0.0,
      })
    );

    const groundBody = new CANNON.Body({
      type: CANNON.Body.STATIC,
      material: groundMat,
      shape: new CANNON.Plane(),
    });
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    world.addBody(groundBody);

    /* ---------- 1. Massive Town & Forest Meadow + Coastal Beach + Harbour Sea ---------- */
    const meadow = new THREE.Mesh(
      new THREE.PlaneGeometry(540, 340),
      new THREE.MeshStandardMaterial({
        map: hdTex.grassMap,
        bumpMap: hdTex.grassBump,
        bumpScale: 0.14,
        roughness: 0.9,
        metalness: 0.02,
      })
    );
    meadow.rotation.x = -Math.PI / 2;
    meadow.position.set(0, 0, -80);
    meadow.receiveShadow = true;
    scene.add(meadow);

    // Golden Sandy Coastline (`z: 82..96`)
    const beach = new THREE.Mesh(
      new THREE.PlaneGeometry(580, 22),
      new THREE.MeshStandardMaterial({ map: hdTex.sandMap, roughness: 0.85 })
    );
    beach.rotation.x = -Math.PI / 2;
    beach.position.set(0, 0.02, 88);
    beach.receiveShadow = true;
    scene.add(beach);

    const foam = new THREE.Mesh(
      new THREE.PlaneGeometry(580, 2.6),
      new THREE.MeshBasicMaterial({ color: '#e0f7fa', transparent: true, opacity: 0.78 })
    );
    foam.rotation.x = -Math.PI / 2;
    foam.position.set(0, -0.14, 92.5);
    scene.add(foam);

    // Sparkling Coastal Ocean (`z > 92`)
    const seaGeo = new THREE.PlaneGeometry(660, 340, 52, 26);
    seaGeo.rotateX(-Math.PI / 2);
    const seaPosAttr = seaGeo.attributes.position;
    const seaBaseY = new Float32Array(seaPosAttr.count);
    for (let i = 0; i < seaPosAttr.count; i++) {
      seaBaseY[i] = seaPosAttr.getY(i);
    }
    const seaMesh = new THREE.Mesh(
      seaGeo,
      new THREE.MeshPhysicalMaterial({
        color: '#0284c7',
        roughness: 0.09,
        metalness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        bumpMap: hdTex.waterBump,
        bumpScale: 0.18,
        transparent: true,
        opacity: 0.88,
      })
    );
    seaMesh.position.set(0, -0.35, 262);
    seaMesh.receiveShadow = true;
    scene.add(seaMesh);

    // Two Wooden Sea Piers (`x = 0` Main Pier, `x = 78` Harbour Pier)
    function addSeaPier(px) {
      const pierDeck = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 0.36, 26),
        new THREE.MeshStandardMaterial({ map: hdTex.woodMap, roughness: 0.78 })
      );
      pierDeck.position.set(px, 0.28, 100);
      pierDeck.castShadow = true;
      pierDeck.receiveShadow = true;
      scene.add(pierDeck);

      for (let pz = 89; pz <= 112; pz += 5.5) {
        [-3.3, 3.3].forEach((ox) => {
          const post = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.2, 2.2, 8),
            new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.85 })
          );
          post.position.set(px + ox, 0.4, pz);
          post.castShadow = true;
          scene.add(post);
        });
      }
    }
    addSeaPier(0);
    addSeaPier(78);

    // Harbour Boats
    const boats = [];
    function addSailboat(bx, bz, sailColor, rotY) {
      const boatGroup = new THREE.Group();
      const hull = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 1.1, 8.0),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.38 })
      );
      hull.position.y = 0.25;
      hull.castShadow = true;
      boatGroup.add(hull);
      const mast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 5.8, 8),
        new THREE.MeshStandardMaterial({ color: '#78350f' })
      );
      mast.position.set(0, 3.2, 0.2);
      boatGroup.add(mast);
      const sail = new THREE.Mesh(
        new THREE.ConeGeometry(2.3, 4.6, 3),
        new THREE.MeshStandardMaterial({ color: sailColor, roughness: 0.5 })
      );
      sail.position.set(0, 3.4, 0.4);
      sail.scale.set(0.12, 1, 1.1);
      sail.castShadow = true;
      boatGroup.add(sail);
      boatGroup.position.set(bx, -0.1, bz);
      boatGroup.rotation.y = rotY;
      scene.add(boatGroup);
      boats.push(boatGroup);
    }
    addSailboat(18, 114, '#f97316', 0.45);
    addSailboat(-46, 118, '#38bdf8', -0.35);
    addSailboat(98, 120, '#facc15', 0.25);

    /* ---------- 2. Paved Town Grid Streets, Crosswalks & Streetlamps ---------- */
    function addPavedAvenue(x1, z1, x2, z2, width = 8.4) {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const roadTex = hdTex.asphaltMap.clone();
      roadTex.needsUpdate = true;
      roadTex.repeat.set(1, Math.max(1, Math.round(len / 12)));
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(width, len),
        new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.86 })
      );
      road.rotation.order = 'YXZ';
      road.rotation.x = -Math.PI / 2;
      road.rotation.y = Math.atan2(dx, dz);
      road.position.set((x1 + x2) / 2, 0.025, (z1 + z2) / 2);
      road.receiveShadow = true;
      scene.add(road);
    }

    // Major Town Arterials & Grid Intersections
    addPavedAvenue(0, -135, 0, 88, 9.2);     // Main Central Avenue North-South
    addPavedAvenue(-126, -24, 126, -24, 8.8); // Mid-Town Crosstown Blvd
    addPavedAvenue(-130, 74, 130, 74, 8.8);   // Coastal Promenade Blvd
    addPavedAvenue(-112, -80, -112, 74, 7.6); // West Avenue
    addPavedAvenue(112, -80, 112, 74, 7.6);   // East Harbour Avenue
    addPavedAvenue(-52, -96, -52, 74, 7.4);   // Downtown West St
    addPavedAvenue(52, -96, 52, 74, 7.4);     // Downtown East St
    addPavedAvenue(-56, -58, 56, -58, 7.4);   // North Midtown St
    addPavedAvenue(-60, 24, 60, 24, 7.4);     // Market & Tea Shop St
    addPavedAvenue(-56, -126, 56, -126, 8.4); // Projects Boulevard

    // Town Square Plaza Circle
    const plazaMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.85 });
    const square = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 0.05, 40), plazaMat);
    square.position.set(0, 0.02, 0);
    square.receiveShadow = true;
    scene.add(square);

    // Streetlamps lining the main avenues
    const lampPoleMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.5, roughness: 0.4 });
    const lampBulbMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde047', emissiveIntensity: 0.9 });
    function addStreetLamp(lx, lz) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.4, 8), lampPoleMat);
      pole.position.set(lx, 2.2, lz);
      pole.castShadow = true;
      scene.add(pole);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), lampBulbMat);
      bulb.position.set(lx, 4.5, lz);
      scene.add(bulb);
    }
    for (let z = -110; z <= 64; z += 26) {
      if (Math.abs(z) < 15) continue;
      addStreetLamp(-6.2, z);
      addStreetLamp(6.2, z);
    }
    for (let x = -96; x <= 96; x += 32) {
      if (Math.abs(x) < 16) continue;
      addStreetLamp(x, -18.5);
      addStreetLamp(x, 68.5);
    }

    function addFloorDecal(lines, x, z, w, h) {
      const tex = makeFloorTextTexture(lines);
      const decal = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
      );
      decal.rotation.x = -Math.PI / 2;
      decal.position.set(x, 0.06, z);
      scene.add(decal);
    }

    addFloorDecal(
      [
        { text: 'JOSHITH K · COASTAL TOWN WORLD', font: '800 38px "JetBrains Mono", monospace', y: 145, color: '#fef3c7' },
        { text: 'WASD DRIVE · F WALK · VISIT TEA SHOP!', font: '800 44px "Nunito", sans-serif', y: 245, color: '#ffffff' },
        { text: 'EXPLORE TOWN SHOPS, HOUSES, BEACH PIERS & PROJECTS', font: '700 28px "JetBrains Mono", monospace', y: 340, color: '#bbf7d0' },
      ],
      0,
      9.5,
      18,
      9
    );

    /* ---------- 3. Interactive 3D Tea Shop ("Jo-Max Chai & Tea Stall") ---------- */
    const zoneClickable = [];
    const teaGroup = new THREE.Group();
    teaGroup.position.set(-24, 0, 16);

    // Timber patio floor
    const teaPatio = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 0.16, 9.5),
      new THREE.MeshStandardMaterial({ map: hdTex.woodMap, roughness: 0.8 })
    );
    teaPatio.position.y = 0.08;
    teaPatio.receiveShadow = true;
    teaGroup.add(teaPatio);

    // Open Shop Walls & Counter
    const teaBackWall = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 3.8, 0.4),
      new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.78 })
    );
    teaBackWall.position.set(0, 2.0, -3.4);
    teaBackWall.castShadow = true;
    teaGroup.add(teaBackWall);

    [-3.9, 3.9].forEach((px) => {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.18, 3.9, 10),
        new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.85 })
      );
      post.position.set(px, 2.0, -0.4);
      post.castShadow = true;
      teaGroup.add(post);
    });

    const teaCounter = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.15, 1.1),
      new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.7 })
    );
    teaCounter.position.set(0, 0.72, -1.1);
    teaCounter.castShadow = true;
    teaCounter.receiveShadow = true;
    teaCounter.userData = { type: 'tea' };
    teaGroup.add(teaCounter);
    zoneClickable.push(teaCounter);

    // Pitched Canopy Awning Roof
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 0.25, 4.6),
      new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.55 })
    );
    awning.position.set(0, 4.0, -1.7);
    awning.rotation.x = 0.22;
    awning.castShadow = true;
    teaGroup.add(awning);

    // Big Menu Signboard
    const teaSignTex = makeLabelTexture('JO-MAX TEA SHOP', 'FREE CHAI · STEP OUT & DRINK', '#facc15', '#451a03');
    const teaSign = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 1.6, 0.24),
      new THREE.MeshStandardMaterial({ map: teaSignTex, roughness: 0.35 })
    );
    teaSign.position.set(0, 4.65, -0.8);
    teaSign.castShadow = true;
    teaSign.userData = { type: 'tea' };
    teaGroup.add(teaSign);
    zoneClickable.push(teaSign);

    // Steaming Copper Chai Kettle & Stacked Cups on Counter
    const kettle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.42, 0.65, 14),
      new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.72, roughness: 0.25 })
    );
    kettle.position.set(-1.4, 1.62, -1.1);
    kettle.castShadow = true;
    teaGroup.add(kettle);

    [-0.1, 0.35, 0.8].forEach((cx) => {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.08, 0.18, 10),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 })
      );
      cup.position.set(cx, 1.38, -0.95);
      teaGroup.add(cup);
    });

    // Two Cafe Tables + Stools on Tea Shop Patio
    [-2.4, 2.4].forEach((tx) => {
      const tblTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.85, 0.1, 14),
        new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.5 })
      );
      tblTop.position.set(tx, 1.05, 2.2);
      tblTop.castShadow = true;
      teaGroup.add(tblTop);
      const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.9, 8), lampPoleMat);
      tblLeg.position.set(tx, 0.55, 2.2);
      teaGroup.add(tblLeg);
    });

    // Chai Master behind the counter
    const teaMaster = buildHumanCharacter({
      shirtColor: '#7c2d12',
      apronColor: '#ffffff',
      pantsColor: '#0f172a',
    });
    teaMaster.root.position.set(0.3, 0.16, -2.35);
    teaMaster.root.rotation.y = Math.PI;
    teaGroup.add(teaMaster.root);

    scene.add(teaGroup);

    // Rising Steam Puffs over Tea Kettle + Active Drink Cup
    const steamPool = [];
    const steamGeo = new THREE.SphereGeometry(0.18, 8, 8);
    for (let i = 0; i < 12; i++) {
      const sMesh = new THREE.Mesh(
        steamGeo,
        new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.45, depthWrite: false })
      );
      sMesh.position.set(-25.4, 2.1 + (i % 6) * 0.35, 14.9);
      scene.add(sMesh);
      steamPool.push({ mesh: sMesh, phase: i * 0.55 });
    }

    /* ---------- 4. Large Town Skyline, Houses, Clock Tower, Park Fountain & Lighthouse ---------- */
    function createTownBuilding({ x, z, w = 10, h = 14, l = 10, color = '#94a3b8', roofColor = '#1e293b', rotY = 0 }) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, l),
        new THREE.MeshStandardMaterial({ map: hdTex.facadeMap, color, roughness: 0.65 })
      );
      body.position.y = h / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.5, 0.6, l + 0.5),
        new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.7 })
      );
      roof.position.y = h + 0.3;
      roof.castShadow = true;
      g.add(roof);

      const entrance = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.45, 0.25, 1.4),
        new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.5 })
      );
      entrance.position.set(0, 3.0, l / 2 + 0.6);
      g.add(entrance);

      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      scene.add(g);
    }

    // Downtown High-Rises & Shops across Wide Town
    [
      { x: -28, z: -40, w: 11, h: 18, l: 10, color: '#cbd5e1', roofColor: '#1e3a8a' },
      { x: 28, z: -40, w: 12, h: 22, l: 11, color: '#e2e8f0', roofColor: '#0f172a' },
      { x: -28, z: -78, w: 13, h: 26, l: 12, color: '#bae6fd', roofColor: '#0369a1' },
      { x: 28, z: -78, w: 11, h: 20, l: 11, color: '#fde68a', roofColor: '#92400e' },
      { x: -76, z: -42, w: 12, h: 16, l: 10, color: '#fecdd3', roofColor: '#881337' },
      { x: 76, z: -42, w: 12, h: 19, l: 11, color: '#ddd6fe', roofColor: '#4c1d95' },
      { x: -78, z: 4, w: 11, h: 15, l: 10, color: '#fed7aa', roofColor: '#9a3412' },
      { x: 78, z: 4, w: 11, h: 17, l: 10, color: '#bbf7d0', roofColor: '#14532d' },
      { x: -76, z: -78, w: 12, h: 21, l: 11, color: '#e0e7ff', roofColor: '#312e81' },
      { x: 76, z: -78, w: 13, h: 24, l: 12, color: '#e2e8f0', roofColor: '#334155' },
      { x: -78, z: 48, w: 10, h: 14, l: 9, color: '#fde68a', roofColor: '#b45309' },
      { x: 78, z: 46, w: 11, h: 16, l: 10, color: '#bae6fd', roofColor: '#075985' },
    ].forEach(createTownBuilding);

    // City Clock Tower (`x: 24, z: -18`)
    const clockGroup = new THREE.Group();
    const clkBody = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 17, 4.4),
      new THREE.MeshStandardMaterial({ color: '#e7e5e4', roughness: 0.75 })
    );
    clkBody.position.y = 8.5;
    clkBody.castShadow = true;
    clockGroup.add(clkBody);
    const clkRoof = new THREE.Mesh(
      new THREE.ConeGeometry(3.8, 5.2, 4),
      new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.6 })
    );
    clkRoof.position.y = 19.6;
    clkRoof.rotation.y = Math.PI / 4;
    clkRoof.castShadow = true;
    clockGroup.add(clkRoof);
    const dialMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde047', emissiveIntensity: 0.7 });
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ang) => {
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.16, 18), dialMat);
      dial.rotation.x = Math.PI / 2;
      dial.rotation.z = ang;
      dial.position.set(Math.sin(ang) * 2.25, 14.5, Math.cos(ang) * 2.25);
      clockGroup.add(dial);
    });
    clockGroup.position.set(24, 0, -18);
    scene.add(clockGroup);

    // Fountain Park (`x: 52, z: -58`)
    const fountainBasin = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 6.0, 0.9, 28),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.7 })
    );
    fountainBasin.position.set(52, 0.45, -58);
    fountainBasin.castShadow = true;
    fountainBasin.receiveShadow = true;
    scene.add(fountainBasin);
    const fountainWater = new THREE.Mesh(
      new THREE.CylinderGeometry(4.9, 4.9, 0.95, 28),
      new THREE.MeshPhysicalMaterial({ color: '#38bdf8', clearcoat: 1.0, roughness: 0.08 })
    );
    fountainWater.position.set(52, 0.48, -58);
    scene.add(fountainWater);
    const fountainSpire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.85, 2.8, 12),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0' })
    );
    fountainSpire.position.set(52, 1.5, -58);
    scene.add(fountainSpire);

    // Suburban Cabins & Villas
    function createHouse({ x, z, rotY = 0, wallColor = '#fef3c7', roofColor = '#b45309', scale = 1 }) {
      const g = new THREE.Group();
      const w = 5.4 * scale;
      const h = 3.2 * scale;
      const l = 4.6 * scale;

      const base = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.5, 0.45, l + 0.5),
        new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.9 })
      );
      base.position.y = 0.22;
      base.receiveShadow = true;
      base.castShadow = true;
      g.add(base);

      const walls = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, l),
        new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.78 })
      );
      walls.position.y = 0.45 + h / 2;
      walls.castShadow = true;
      walls.receiveShadow = true;
      g.add(walls);

      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(w * 0.82, 2.5 * scale, 4),
        new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.7 })
      );
      roof.position.y = 0.45 + h + 1.25 * scale;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      g.add(roof);

      const winMat = new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#f59e0b', emissiveIntensity: 0.55 });
      [-1.6 * scale, 1.6 * scale].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.95 * scale, 0.95 * scale, 0.14), winMat);
        win.position.set(wx, 0.45 + h * 0.58, l / 2 + 0.05);
        g.add(win);
      });

      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      scene.add(g);
    }

    [
      { x: 18, z: 16, rotY: -0.45, wallColor: '#fde68a', roofColor: '#b91c1c', scale: 1.0 },
      { x: -124, z: -32, rotY: 0.5, wallColor: '#e0f2fe', roofColor: '#1d4ed8', scale: 1.2 },
      { x: 124, z: -32, rotY: -0.5, wallColor: '#f3e8ff', roofColor: '#7e22ce', scale: 1.15 },
      { x: -120, z: 58, rotY: 0.65, wallColor: '#ffe4e6', roofColor: '#be123c', scale: 1.15 },
      { x: -72, z: -116, rotY: 0.3, wallColor: '#fef3c7', roofColor: '#92400e', scale: 1.1 },
      { x: -34, z: 58, rotY: 0.2, wallColor: '#dcfce7', roofColor: '#15803d', scale: 1.05 },
      { x: 34, z: 58, rotY: -0.25, wallColor: '#ffedd5', roofColor: '#c2410c', scale: 1.05 },
      { x: -135, z: 14, rotY: 0.9, wallColor: '#f1f5f9', roofColor: '#334155', scale: 1.1 },
      { x: 135, z: 14, rotY: -0.9, wallColor: '#fef9c3', roofColor: '#a16207', scale: 1.1 },
    ].forEach(createHouse);

    // Coastal Harbour Lighthouse at Contact Harbour (`x: 124, z: 76`)
    const lhGroup = new THREE.Group();
    const lhBase = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.9, 12, 16),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 })
    );
    lhBase.position.y = 6;
    lhBase.castShadow = true;
    lhGroup.add(lhBase);
    const lhStripe = new THREE.Mesh(
      new THREE.CylinderGeometry(2.42, 2.66, 2.8, 16),
      new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.5 })
    );
    lhStripe.position.y = 6;
    lhGroup.add(lhStripe);
    const lhLamp = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 1.6, 2.0, 12),
      new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#facc15', emissiveIntensity: 1.0 })
    );
    lhLamp.position.y = 12.8;
    lhGroup.add(lhLamp);
    const lhRoof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.0, 12), new THREE.MeshStandardMaterial({ color: '#dc2626' }));
    lhRoof.position.y = 14.8;
    lhGroup.add(lhRoof);
    lhGroup.position.set(124, 0, 76);
    scene.add(lhGroup);

    /* ---------- 5. Lush Forest Trees & Boulders Lining the Huge Town ---------- */
    const trunkMat = new THREE.MeshStandardMaterial({ map: hdTex.barkMap, roughness: 0.88 });
    const pineMat1 = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.78 });
    const pineMat2 = new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.8 });
    const oakMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.75 });

    function addTree(x, z, type = 'pine', scale = 1) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * scale, 0.44 * scale, 2.0 * scale, 7), trunkMat);
      trunk.position.set(x, 1.0 * scale, z);
      trunk.castShadow = true;
      scene.add(trunk);

      if (type === 'pine') {
        const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.9 * scale, 3.2 * scale, 7), pineMat2);
        c1.position.set(x, 2.9 * scale, z);
        c1.castShadow = true;
        scene.add(c1);
        const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.4 * scale, 2.6 * scale, 7), pineMat1);
        c2.position.set(x, 4.5 * scale, z);
        c2.castShadow = true;
        scene.add(c2);
      } else {
        const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(1.85 * scale, 1), oakMat);
        canopy.position.set(x, 3.1 * scale, z);
        canopy.castShadow = true;
        scene.add(canopy);
      }
    }

    const forestGroves = [
      [-150, -140], [-150, -90], [-150, -30], [-150, 30], [-145, 70],
      [150, -140], [150, -90], [150, -30], [150, 30], [145, 70],
      [-115, -150], [-65, -155], [0, -155], [65, -155], [115, -150],
      [-94, -104], [-94, -60], [-94, 24], [94, -104], [94, -60], [94, 24],
      [-38, -102], [38, -102], [-18, -102], [18, -102], [-18, 44], [18, 44],
      [42, -46], [62, -46], [42, -70], [62, -70], [-42, 62], [42, 62],
    ];
    forestGroves.forEach(([tx, tz], i) => {
      addTree(tx, tz, i % 3 === 0 ? 'oak' : 'pine', 1.0 + (i % 4) * 0.18);
      addTree(tx + (tx < 0 ? -5.5 : 5.5), tz - 4.5, i % 2 === 0 ? 'pine' : 'oak', 0.9 + (i % 3) * 0.2);
    });

    /* ---------- 6. Drivable Adventure SUV + Walking Human + Waving Citizens ---------- */
    const carBody = new CANNON.Body({
      mass: 8,
      material: carMat,
      shape: new CANNON.Sphere(1.45),
      position: new CANNON.Vec3(0, 1.5, 4),
      linearDamping: 0.7,
      angularDamping: 0.99,
      fixedRotation: true,
    });
    world.addBody(carBody);

    const {
      carGroup,
      carTilt,
      frontSteerPivots,
      wheelSpinners,
      tailLightMat,
      driverRig,
      steeringWheel,
    } = buildExplorerCar();
    scene.add(carGroup);

    const dustPool = [];
    const dustGeo = new THREE.SphereGeometry(0.26, 7, 7);
    const dustMat = new THREE.MeshBasicMaterial({ color: '#e7e5e4', transparent: true, opacity: 0.45, depthWrite: false });
    for (let i = 0; i < 16; i++) {
      const puff = new THREE.Mesh(dustGeo, dustMat.clone());
      puff.visible = false;
      scene.add(puff);
      dustPool.push({ mesh: puff, life: 0 });
    }
    let dustIdx = 0;

    // Player Human Explorer (Walk Mode + Tea Drinking Animation)
    const humanRig = buildHumanCharacter({ seated: false });
    humanRig.root.visible = false;
    scene.add(humanRig.root);

    // Friendly Citizens across Town & Piers
    const pierVisitor = buildHumanCharacter({ shirtColor: '#f59e0b', pantsColor: '#0f172a' });
    pierVisitor.root.position.set(2.2, 0.45, 108);
    pierVisitor.root.rotation.y = 0.6;
    scene.add(pierVisitor.root);

    const parkVisitor = buildHumanCharacter({ shirtColor: '#0ea5e9', pantsColor: '#1e293b' });
    parkVisitor.root.position.set(45.5, 0, -56);
    parkVisitor.root.rotation.y = -0.5;
    scene.add(parkVisitor.root);

    /* ---------- 7. Interactive Physics Props Across the Town ---------- */
    const syncList = [];
    const initialStates = [];
    const introBodies = [];
    const bowlingBodies = [];

    function registerPhysicsObj(mesh, body) {
      syncList.push({ mesh, body });
      initialStates.push({ body, pos: body.position.clone(), quat: body.quaternion.clone() });
    }

    function createPhysicsBox({ w, h, l, x, y, z, mass = 1, color = '#ffffff', map = null }) {
      const mat = map
        ? new THREE.MeshStandardMaterial({ map, roughness: 0.4 })
        : new THREE.MeshStandardMaterial({ color, roughness: 0.55 });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.set(x, y, z);
      scene.add(mesh);

      const body = new CANNON.Body({
        mass,
        shape: new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, l / 2)),
        position: new CANNON.Vec3(x, y, z),
        linearDamping: 0.25,
        angularDamping: 0.35,
      });
      world.addBody(body);
      registerPhysicsObj(mesh, body);
      return { mesh, body };
    }

    // Knockable "JO-MAX" Blocks at Town Square
    [
      { ch: 'J', c: '#1d4ed8' },
      { ch: 'O', c: '#2563eb' },
      { ch: '-', c: '#38bdf8' },
      { ch: 'M', c: '#7c5cff' },
      { ch: 'A', c: '#a855f7' },
      { ch: 'X', c: '#ff3d9a' },
    ].forEach((item, idx) => {
      const tex = makeLabelTexture(item.ch, 'PORTFOLIO', item.c, '#ffffff');
      const { body } = createPhysicsBox({
        w: 1.8,
        h: 2.5,
        l: 0.9,
        x: (idx - 2.5) * 2.25,
        y: 1.3,
        z: -6,
        mass: 1.8,
        map: tex,
      });
      introBodies.push(body);
    });

    // Skills Tech Lab Knockable Cubes
    [
      { name: 'React', c: '#00e5ff' },
      { name: 'Node', c: '#22c55e' },
      { name: 'Mongo', c: '#10b981' },
      { name: 'Express', c: '#a855f7' },
      { name: 'JS', c: '#facc15' },
      { name: 'CSS3', c: '#38bdf8' },
    ].forEach((sk, idx) => {
      const row = Math.floor(idx / 3);
      const col = idx % 3;
      const tex = makeLabelTexture(sk.name, 'SKILL', sk.c, '#0f172a');
      createPhysicsBox({
        w: 1.9,
        h: 1.65,
        l: 1.1,
        x: 106 + col * 2.2 + row * 0.9,
        y: 0.9 + row * 1.75,
        z: -32,
        mass: 1.4,
        map: tex,
      });
    });

    // Bowling Park (`x: -54, z: 28`)
    const alley = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.48 })
    );
    alley.position.set(-54, 0.04, 28);
    alley.receiveShadow = true;
    scene.add(alley);

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c <= r; c++) {
        const pinMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.32, 1.5, 12),
          new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })
        );
        pinMesh.castShadow = true;
        scene.add(pinMesh);
        const pinBody = new CANNON.Body({
          mass: 0.65,
          shape: new CANNON.Cylinder(0.18, 0.32, 1.5, 8),
          position: new CANNON.Vec3(-54 + (c - r / 2) * 0.9, 0.8, 31.5 + r * 0.9),
        });
        world.addBody(pinBody);
        registerPhysicsObj(pinMesh, pinBody);
        bowlingBodies.push(pinBody);
      }
    }

    // Coastal Beach Ball
    const beachBall = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 24, 24),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.25 })
    );
    beachBall.castShadow = true;
    scene.add(beachBall);
    const beachBallBody = new CANNON.Body({
      mass: 1.4,
      shape: new CANNON.Sphere(1.5),
      position: new CANNON.Vec3(-24, 1.5, 82),
      linearDamping: 0.16,
    });
    world.addBody(beachBallBody);
    registerPhysicsObj(beachBall, beachBallBody);

    /* ---------- 8. Portfolio Zones, Portrait Stand & Project Stands ---------- */
    const zoneRings = [];
    WORLD_ZONES.filter((z) => z.id !== 'spawn').forEach((z) => {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(4.4, 4.7, 0.16, 40),
        new THREE.MeshStandardMaterial({
          color: '#0f172a',
          roughness: 0.55,
          emissive: z.color,
          emissiveIntensity: 0.28,
        })
      );
      pad.position.set(z.x, 0.08, z.z);
      pad.receiveShadow = true;
      pad.userData = z.id === 'tea' ? { type: 'tea' } : { type: 'zone', id: z.id };
      scene.add(pad);
      zoneClickable.push(pad);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(4.6, 5.15, 44),
        new THREE.MeshBasicMaterial({ color: z.color, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(z.x, 0.13, z.z);
      scene.add(ring);
      zoneRings.push(ring);

      if (z.id !== 'tea') {
        const signTex = makeLabelTexture(z.label, 'DRIVE IN OR CLICK', z.color);
        const sign = new THREE.Mesh(
          new THREE.BoxGeometry(5.6, 2.8, 0.3),
          new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
        );
        sign.position.set(z.x, 3.0, z.z - 5.2);
        sign.castShadow = true;
        sign.userData = { type: 'zone', id: z.id };
        scene.add(sign);
        zoneClickable.push(sign);

        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.0, 10), trunkMat);
        post.position.set(z.x, 1.5, z.z - 5.2);
        post.castShadow = true;
        scene.add(post);
      }
    });

    // Portrait Stand beside About Villa (`-112, -24`)
    const portraitTex = new THREE.TextureLoader().load(portraitImg);
    portraitTex.colorSpace = THREE.SRGBColorSpace;
    const portraitStand = new THREE.Mesh(
      new THREE.PlaneGeometry(4.5, 5.8),
      new THREE.MeshStandardMaterial({ map: portraitTex, transparent: true, side: THREE.DoubleSide, roughness: 0.4 })
    );
    portraitStand.position.set(-118, 3.0, -24);
    portraitStand.rotation.y = 0.65;
    portraitStand.userData = { type: 'zone', id: 'about' };
    scene.add(portraitStand);
    zoneClickable.push(portraitStand);

    // 5 Project Gallery Stands along Projects Blvd (`z = -126`)
    PROJECT_PADS.forEach((pad) => {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(6.4, 0.16, 4.4),
        new THREE.MeshStandardMaterial({
          color: '#0f172a',
          emissive: pad.project.link ? '#00e5ff' : '#7c5cff',
          emissiveIntensity: 0.26,
        })
      );
      base.position.set(pad.x, 0.08, pad.z);
      base.receiveShadow = true;
      base.userData = { type: 'project', project: pad.project };
      scene.add(base);
      zoneClickable.push(base);

      const pTex = makeLabelTexture(
        pad.project.title,
        `${pad.project.num} · ${pad.project.tag}${pad.project.link ? ' · LIVE' : ''}`,
        pad.project.link ? '#00e5ff' : '#a855f7'
      );
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(6.6, 3.3, 0.3),
        new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.35 })
      );
      board.position.set(pad.x, 3.1, pad.z - 3.6);
      board.castShadow = true;
      board.userData = { type: 'project', project: pad.project };
      scene.add(board);
      zoneClickable.push(board);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.1, 10), trunkMat);
      post.position.set(pad.x, 1.55, pad.z - 3.6);
      post.castShadow = true;
      scene.add(post);
    });

    /* ---------- 9. WebAudio Synth SFX ---------- */
    function playTone(freq, dur = 0.12, type = 'triangle', vol = 0.08) {
      if (!audioRef.current) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur + 0.02);
        setTimeout(() => ctx.close?.(), (dur + 0.1) * 1000);
      } catch {
        // ignore audio block
      }
    }

    function playHorn() {
      playTone(340, 0.14, 'triangle', 0.08);
      setTimeout(() => playTone(440, 0.18, 'triangle', 0.07), 90);
    }

    /* ---------- 10. Controls, Tea Drinking Animation State & Teleport ---------- */
    let carHeading = 0;
    let forwardVel = 0;
    let steerAngle = 0;
    let humanHeading = 0;
    let humanSpeed = 0;
    const humanPos = new THREE.Vector3(-2.4, 0, 4);
    let prevMode = playModeRef.current;
    let drinkTimer = 0;
    let autoWalkToTea = false;
    const teaSpot = new THREE.Vector3(-22.4, 0.16, 16.4);
    let camYawOffset = 0;
    let camZoom = 20;
    let prevNearId = null;

    const unlocked = new Set();
    function unlock(key, title) {
      if (unlocked.has(key)) return;
      unlocked.add(key);
      callbacksRef.current.onUnlockAchievement?.(key, title);
    }

    const resetCar = () => {
      carBody.position.set(0, 1.5, 4);
      carBody.velocity.set(0, 0, 0);
      carHeading = 0;
      forwardVel = 0;
      humanPos.set(-2.4, 0, 4);
      humanHeading = 0;
      humanSpeed = 0;
      drinkTimer = 0;
      camYawOffset = 0;
      initialStates.forEach(({ body, pos, quat }) => {
        body.position.copy(pos);
        body.quaternion.copy(quat);
        body.velocity.set(0, 0, 0);
        body.angularVelocity.set(0, 0, 0);
      });
    };

    const teleportToZone = (zoneId) => {
      const target =
        WORLD_ZONES.find((z) => z.id === zoneId) ||
        EXTRA_LANDMARKS.find((l) => l.id === zoneId);
      if (!target) return;
      const onPierTarget = zoneId === 'pier' || zoneId === 'eastpier';
      const tz = target.z + (onPierTarget ? 0 : 8);
      if (playModeRef.current === 'walk') {
        humanPos.set(target.x, onPierTarget ? 0.45 : 0, tz);
        humanHeading = 0;
        humanSpeed = 0;
      } else {
        carBody.position.set(target.x, 1.5, tz);
        carBody.velocity.set(0, 0, 0);
        forwardVel = 0;
        carHeading = 0;
      }
      camYawOffset = 0;
      playTone(460, 0.1, 'sine', 0.06);
    };

    const drinkTea = () => {
      // If far from Tea Shop, park SUV outside patio so user visibly steps out & walks to counter
      if (Math.hypot(carBody.position.x + 24, carBody.position.z - 16) > 15) {
        carBody.position.set(-24, 1.5, 22.8);
        carBody.velocity.set(0, 0, 0);
        carHeading = 0;
        forwardVel = 0;
      }
      if (playModeRef.current !== 'walk') {
        humanPos.set(
          carBody.position.x - Math.cos(carHeading) * 2.3,
          0,
          carBody.position.z + Math.sin(carHeading) * 2.3
        );
        callbacksRef.current.onTogglePlayMode?.();
      }
      autoWalkToTea = true;
      drinkTimer = 0;
      camYawOffset = -0.35;
      camZoom = 10.5;
      playTone(587, 0.1, 'sine', 0.08);
    };

    actionsRef.current = { teleportToZone, resetCar, honk: playHorn, drinkTea };

    const keys = { w: false, s: false, a: false, d: false, space: false };
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') keys.w = true;
      if (k === 's' || e.key === 'ArrowDown') keys.s = true;
      if (k === 'a' || e.key === 'ArrowLeft') keys.a = true;
      if (k === 'd' || e.key === 'ArrowRight') keys.d = true;
      if (e.key === ' ') {
        e.preventDefault();
        keys.space = true;
      }
      if (k === 'f') callbacksRef.current.onTogglePlayMode?.();
      if (k === 'h') playHorn();
      if (k === 'r') resetCar();
    };
    const onKeyUp = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') keys.w = false;
      if (k === 's' || e.key === 'ArrowDown') keys.s = false;
      if (k === 'a' || e.key === 'ArrowLeft') keys.a = false;
      if (k === 'd' || e.key === 'ArrowRight') keys.d = false;
      if (e.key === ' ') keys.space = false;
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let downPos = { x: 0, y: 0 };
    let lastDragX = 0;

    const onDown = (e) => {
      dragging = true;
      downPos = { x: e.clientX, y: e.clientY };
      lastDragX = e.clientX;
    };
    const onMove = (e) => {
      if (dragging) {
        const dx = e.clientX - lastDragX;
        camYawOffset -= dx * 0.0055;
        lastDragX = e.clientX;
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(zoneClickable, false);
      renderer.domElement.style.cursor = hits.length ? 'pointer' : 'grab';
    };
    const onUp = (e) => {
      dragging = false;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 8) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(zoneClickable, false);
      if (hits.length) {
        const data = hits[0].object.userData;
        playTone(440, 0.08, 'triangle', 0.06);
        if (data.type === 'tea') callbacksRef.current.onOpenTeaShop?.();
        else if (data.type === 'project') callbacksRef.current.onOpenProject?.(data.project);
        else if (data.type === 'zone') callbacksRef.current.onOpenZone?.(data.id);
      }
    };
    const onWheel = (e) => {
      camZoom = Math.max(8, Math.min(62, camZoom + e.deltaY * 0.025));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    /* ---------- 11. Main Animation Loop ---------- */
    const camLook = new THREE.Vector3();
    const desiredCamPos = new THREE.Vector3();
    let lastTime = performance.now();
    let rafId = 0;
    let frame = 0;

    function animate(now) {
      frame++;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const mode = playModeRef.current;
      if (mode !== prevMode) {
        prevMode = mode;
        if (mode === 'walk') {
          if (drinkTimer <= 0 && !autoWalkToTea) {
            humanPos.set(
              carGroup.position.x - Math.cos(carHeading) * 2.3,
              carGroup.position.z > 88 ? 0.45 : 0,
              carGroup.position.z + Math.sin(carHeading) * 2.3
            );
            humanHeading = carHeading;
          }
          driverRig.root.visible = false;
          humanRig.root.visible = true;
          if (drinkTimer <= 0 && !autoWalkToTea) camZoom = 12;
        } else {
          driverRig.root.visible = true;
          humanRig.root.visible = false;
          autoWalkToTea = false;
          drinkTimer = 0;
          camZoom = 20;
        }
      }

      if (drinkTimer > 0) {
        drinkTimer = Math.max(0, drinkTimer - dt);
      }

      const touch = touchRef.current;
      const throttle = (keys.w || touch.forward ? 1 : 0) - (keys.s || touch.backward ? 1 : 0);
      const steerInput = (keys.a || touch.left ? 1 : 0) - (keys.d || touch.right ? 1 : 0);
      const braking = keys.space || touch.brake;

      if (mode === 'car') {
        const maxForward = 32;
        const maxReverse = -12;
        const accel = 30;

        if (braking) {
          forwardVel *= Math.max(0, 1 - 6.5 * dt);
        } else if (throttle !== 0) {
          forwardVel += throttle * accel * dt;
          forwardVel = Math.max(maxReverse, Math.min(maxForward, forwardVel));
        } else {
          forwardVel *= Math.max(0, 1 - 2.4 * dt);
        }
        if (Math.abs(forwardVel) < 0.05 && throttle === 0) forwardVel = 0;

        const targetSteer = steerInput * 0.42;
        steerAngle += (targetSteer - steerAngle) * Math.min(1, 10 * dt);
        const turnDir = forwardVel >= -0.1 ? 1 : -1;
        if (Math.abs(forwardVel) > 0.25) {
          carHeading += steerAngle * (Math.min(1, Math.abs(forwardVel) / 11)) * turnDir * 3.1 * dt;
        }
      } else {
        forwardVel *= Math.max(0, 1 - 5 * dt);
        if (Math.abs(forwardVel) < 0.1) forwardVel = 0;

        if (autoWalkToTea) {
          const dx = teaSpot.x - humanPos.x;
          const dz = teaSpot.z - humanPos.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.35) {
            humanHeading = Math.atan2(-dx, -dz);
            humanSpeed = 7.5;
            humanPos.x += (dx / dist) * humanSpeed * dt;
            humanPos.z += (dz / dist) * humanSpeed * dt;
            humanPos.y = 0.16;
          } else {
            autoWalkToTea = false;
            humanSpeed = 0;
            humanHeading = 0.15;
            drinkTimer = 3.8;
            camZoom = 8.5;
            playTone(784, 0.14, 'sine', 0.08);
            setTimeout(() => playTone(880, 0.18, 'triangle', 0.07), 160);
            unlock('chai', 'CHAI BREAK! Enjoyed Free Hot Tea');
          }
        } else if (drinkTimer <= 0) {
          humanHeading += steerInput * 2.8 * dt;
          const targetWalk = throttle !== 0 ? (throttle > 0 ? 11.5 : -6) : 0;
          humanSpeed += (targetWalk - humanSpeed) * Math.min(1, 10 * dt);
          humanPos.x += -Math.sin(humanHeading) * humanSpeed * dt;
          humanPos.z += -Math.cos(humanHeading) * humanSpeed * dt;
          humanPos.x = Math.max(-165, Math.min(165, humanPos.x));
          humanPos.z = Math.max(-160, humanPos.z);
          const onPierWalk =
            (Math.abs(humanPos.x) < 3.2 || Math.abs(humanPos.x - 78) < 3.2) && humanPos.z > 86;
          humanPos.z = Math.min(onPierWalk ? 111 : 89, humanPos.z);
          humanPos.y = onPierWalk && humanPos.z > 88 ? 0.45 : 0;
        } else {
          humanSpeed = 0;
        }
      }

      const vx = -Math.sin(carHeading) * forwardVel;
      const vz = -Math.cos(carHeading) * forwardVel;
      carBody.velocity.x = vx;
      carBody.velocity.z = vz;
      carBody.position.y = 1.5;

      // Expanded Town Boundaries (`-165..165`, `-160..110`)
      carBody.position.x = Math.max(-165, Math.min(165, carBody.position.x));
      carBody.position.z = Math.max(-160, carBody.position.z);
      const onPierCar =
        (Math.abs(carBody.position.x) < 2.8 || Math.abs(carBody.position.x - 78) < 2.8) &&
        carBody.position.z > 86;
      const maxZ = onPierCar ? 110 : 87;
      if (carBody.position.z > maxZ) {
        carBody.position.z = maxZ;
        if (forwardVel > 0 && Math.cos(carHeading) < 0) forwardVel *= 0.2;
      }

      world.step(1 / 60, dt, 3);

      carGroup.position.set(carBody.position.x, 0, carBody.position.z);
      carGroup.rotation.y = carHeading;
      carTilt.rotation.z = -steerAngle * Math.min(1, Math.abs(forwardVel) / 18) * 0.09;
      carTilt.rotation.x = (mode === 'car' ? throttle : 0) * -0.025;
      steeringWheel.rotation.z = steerAngle * 2.2;
      driverRig.headPivot.rotation.y = steerAngle * 0.45;

      frontSteerPivots.forEach((p) => {
        p.rotation.y = steerAngle;
      });
      wheelSpinners.forEach((w) => {
        w.rotation.x -= forwardVel * dt * 1.45;
      });
      tailLightMat.emissiveIntensity = mode === 'car' && (braking || forwardVel < -0.5) ? 1.85 : 0.45;

      const tSec = now * 0.001;
      if (mode === 'walk') {
        humanRig.root.position.copy(humanPos);
        humanRig.root.rotation.y = humanHeading;
        animateHuman(humanRig, humanSpeed, tSec, false, drinkTimer);
      }
      animateHuman(teaMaster, 0, tSec, drinkTimer <= 0, 0);
      animateHuman(pierVisitor, 0, tSec + 0.7, true, 0);
      animateHuman(parkVisitor, 0, tSec + 1.4, true, 0);

      // Animate Tea Shop Kettle Steam
      for (let i = 0; i < steamPool.length; i++) {
        const s = steamPool[i];
        const cyc = (tSec * 0.65 + s.phase) % 1;
        s.mesh.position.y = 2.0 + cyc * 1.9;
        s.mesh.position.x = -25.4 + Math.sin(tSec * 2 + s.phase) * 0.12;
        s.mesh.scale.setScalar(0.5 + cyc * 1.2);
        s.mesh.material.opacity = (1 - cyc) * 0.42;
      }

      if (Math.abs(forwardVel) > 6 && frame % 3 === 0) {
        const side = dustIdx % 2 === 0 ? -1.05 : 1.05;
        const p = dustPool[dustIdx];
        dustIdx = (dustIdx + 1) % dustPool.length;
        const rx = carGroup.position.x + Math.cos(carHeading) * side + Math.sin(carHeading) * 1.7;
        const rz = carGroup.position.z - Math.sin(carHeading) * side + Math.cos(carHeading) * 1.7;
        p.mesh.position.set(rx, 0.25, rz);
        p.mesh.scale.setScalar(0.75);
        p.mesh.material.opacity = 0.42;
        p.mesh.visible = true;
        p.life = 1;
      }
      for (let i = 0; i < dustPool.length; i++) {
        const p = dustPool[i];
        if (!p.mesh.visible) continue;
        p.life -= dt * 1.9;
        if (p.life <= 0) {
          p.mesh.visible = false;
        } else {
          p.mesh.position.y += dt * 0.65;
          p.mesh.scale.addScalar(dt * 1.4);
          p.mesh.material.opacity = p.life * 0.38;
        }
      }

      const activeFocus = mode === 'walk' ? humanRig.root.position : carGroup.position;
      const activeHeading = mode === 'walk' ? humanHeading : carHeading;
      const activeMotion = mode === 'walk' ? humanSpeed : forwardVel;

      if (!dragging && Math.abs(activeMotion) > 1.5 && drinkTimer <= 0) {
        camYawOffset *= Math.max(0, 1 - 1.6 * dt);
      }

      const viewAngle = activeHeading + camYawOffset;
      desiredCamPos.set(
        activeFocus.x + Math.sin(viewAngle) * camZoom,
        Math.max(drinkTimer > 0 ? 3.8 : mode === 'walk' ? 4.8 : 7, camZoom * 0.52),
        activeFocus.z + Math.cos(viewAngle) * camZoom
      );
      camera.position.lerp(desiredCamPos, Math.min(1, 6.5 * dt));
      camLook.set(activeFocus.x, mode === 'walk' ? 1.45 : 1.8, activeFocus.z);
      camera.lookAt(camLook);

      sun.position.copy(activeFocus).add(sunOffset);
      sun.target.position.copy(activeFocus);
      sun.target.updateMatrixWorld();

      const t = now * 0.0016;
      for (let i = 0; i < seaPosAttr.count; i++) {
        const px = seaPosAttr.getX(i);
        const pz = seaPosAttr.getZ(i);
        seaPosAttr.setY(i, seaBaseY[i] + Math.sin(px * 0.08 + t) * 0.24 + Math.cos(pz * 0.1 + t * 0.9) * 0.18);
      }
      seaPosAttr.needsUpdate = true;
      boats.forEach((b, idx) => {
        b.position.y = -0.1 + Math.sin(t * 1.3 + idx) * 0.22;
        b.rotation.z = Math.sin(t * 1.1 + idx) * 0.04;
      });

      for (let i = 0; i < syncList.length; i++) {
        syncList[i].mesh.position.copy(syncList[i].body.position);
        syncList[i].mesh.quaternion.copy(syncList[i].body.quaternion);
      }

      const pulse = 1 + Math.sin(now * 0.004) * 0.05;
      zoneRings.forEach((r) => r.scale.set(pulse, pulse, 1));

      let near = null;
      for (const z of WORLD_ZONES) {
        if (z.id === 'spawn') continue;
        if (Math.hypot(activeFocus.x - z.x, activeFocus.z - z.z) < 6.8) {
          near = { type: z.id === 'tea' ? 'tea' : 'zone', id: z.id, label: z.label };
          break;
        }
      }
      if (!near) {
        for (const p of PROJECT_PADS) {
          if (Math.hypot(activeFocus.x - p.x, activeFocus.z - p.z) < 6.0) {
            near = { type: 'project', id: p.id, label: p.label, project: p.project };
            break;
          }
        }
      }
      const nextNearId = near?.id || null;
      if (nextNearId !== prevNearId) {
        prevNearId = nextNearId;
        callbacksRef.current.onNearZone?.(near);
        if (near) playTone(520, 0.09, 'sine', 0.05);
      }

      if (frame % 6 === 0) {
        callbacksRef.current.onSpeedChange?.(Math.round(Math.abs(activeMotion) * 1.8));
        callbacksRef.current.onCarMove?.({
          x: activeFocus.x,
          z: activeFocus.z,
          heading: activeHeading,
        });
      }

      if (!unlocked.has('smash') && introBodies.some((b) => Math.hypot(b.velocity.x, b.velocity.z) > 1.8)) {
        unlock('smash', 'TOWN CRUISER! Smashed JO-MAX');
      }
      if (!unlocked.has('strike') && bowlingBodies.filter((b) => b.position.y < 0.55).length >= 5) {
        unlock('strike', 'PARK BOWLER! Nice Strike');
      }
      if (!unlocked.has('coast') && activeFocus.z > 90) {
        unlock('coast', 'HARBOUR EXPLORER! Reached Sea Pier');
      }
      if (!unlocked.has('town') && Math.hypot(activeFocus.x, activeFocus.z) > 110) {
        unlock('town', 'CITY EXPLORER! Outer Districts');
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    }

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      envTex.dispose();
      pmrem.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div className="world-canvas" ref={mountRef} />;
});

export default World3D;
