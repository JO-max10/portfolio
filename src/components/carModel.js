import * as THREE from 'three';
import { buildHumanCharacter } from './humanModel';

/**
 * Builds a realistic HD-material 3D 4x4 Adventure SUV with open glass cabin & visible human driver.
 */
export function buildExplorerCar() {
  const carGroup = new THREE.Group();
  const carTilt = new THREE.Group();
  carGroup.add(carTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: '#e6482e',
    roughness: 0.2,
    metalness: 0.32,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    roughness: 0.68,
    metalness: 0.18,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.28,
    metalness: 0.82,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#bae6fd',
    roughness: 0.04,
    metalness: 0.08,
    transparent: true,
    opacity: 0.32,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
  });
  const creamMat = new THREE.MeshPhysicalMaterial({
    color: '#fef3c7',
    roughness: 0.3,
    metalness: 0.08,
    clearcoat: 0.65,
  });

  /* 1. Sculpted Lower Body Shell via Extruded Beltline Silhouette */
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.15, 0.56); // front nose bottom
  bodyShape.lineTo(-2.18, 1.08); // front grille vertical
  bodyShape.lineTo(-1.95, 1.32); // front hood lip
  bodyShape.lineTo(-0.75, 1.38); // hood cowl / base of windshield
  bodyShape.lineTo(2.08, 1.38);  // waist beltline along side
  bodyShape.lineTo(2.14, 1.12);  // rear bumper top
  bodyShape.lineTo(2.12, 0.58);  // rear bottom
  bodyShape.lineTo(1.97, 0.58);
  bodyShape.absarc(1.35, 0.58, 0.62, 0, Math.PI, false);
  bodyShape.lineTo(-0.73, 0.56);
  bodyShape.absarc(-1.35, 0.58, 0.62, 0, Math.PI, false);
  bodyShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.9,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.08,
    bevelSegments: 3,
  });
  // Center extrusion along local Z before rotating Y by -90 deg so profile lies in Z/Y and depth spans X
  bodyGeo.translate(0, 0, -0.95);
  bodyGeo.rotateY(-Math.PI / 2);

  const shell = new THREE.Mesh(bodyGeo, paintMat);
  shell.castShadow = true;
  shell.receiveShadow = true;
  carTilt.add(shell);

  /* 2. Raised Underbody Chassis & Brushed Steel Skid Plates */
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 3.9), trimMat);
  chassis.position.set(0, 0.58, 0);
  chassis.castShadow = true;
  carTilt.add(chassis);

  const frontSkid = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.18, 0.65), steelMat);
  frontSkid.position.set(0, 0.52, -2.02);
  frontSkid.rotation.x = 0.38;
  carTilt.add(frontSkid);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.28, 0.38), trimMat);
  frontBumper.position.set(0, 0.64, -2.24);
  frontBumper.castShadow = true;
  carTilt.add(frontBumper);

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.28, 0.36), trimMat);
  rearBumper.position.set(0, 0.66, 2.22);
  rearBumper.castShadow = true;
  carTilt.add(rearBumper);

  // Orange Recovery Tow Hooks
  [-0.62, 0.62].forEach((hx) => {
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 14), paintMat);
    hook.rotation.x = Math.PI / 2;
    hook.position.set(hx, 0.55, -2.36);
    carTilt.add(hook);
  });

  /* 3. Hood Bulge, Contrast Cream Roof & Expedition Rack + LED Light Bar */
  const hoodScoop = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.09, 0.95), creamMat);
  hoodScoop.position.set(0, 1.35, -1.42);
  hoodScoop.rotation.x = 0.06;
  carTilt.add(hoodScoop);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.14, 2.15), creamMat);
  roofCap.position.set(0, 2.12, 0.72);
  roofCap.castShadow = true;
  carTilt.add(roofCap);

  // Roof Rack Rails & Crossbars
  [-0.82, 0.82].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.95, 8), trimMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(rx, 2.28, 0.72);
    carTilt.add(rail);
  });
  [-0.1, 0.55, 1.2, 1.6].forEach((rz) => {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.68, 8), trimMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 2.28, rz);
    carTilt.add(bar);
  });

  // Roof Light Bar (4 Circular Off-Road Lamps)
  const roofBarMount = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.1, 0.12), trimMat);
  roofBarMount.position.set(0, 2.28, -0.25);
  carTilt.add(roofBarMount);

  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: '#fef9c3',
    emissive: '#fde047',
    emissiveIntensity: 0.95,
  });
  [-0.55, -0.18, 0.18, 0.55].forEach((lx) => {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 12), trimMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(lx, 2.38, -0.28);
    carTilt.add(pod);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.095, 12), lampGlowMat);
    lens.rotation.y = Math.PI;
    lens.position.set(lx, 2.38, -0.355);
    carTilt.add(lens);
  });

  /* 4. Open Cabin Interior, Visible Seated Human Driver, Roof Pillars & Clear Glass */
  const interiorFloor = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 2.2), trimMat);
  interiorFloor.position.set(0, 0.96, 0.5);
  carTilt.add(interiorFloor);

  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.34, 0.42), trimMat);
  dash.position.set(0, 1.24, -0.52);
  carTilt.add(dash);

  // Steering Wheel (rotates when steering!)
  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(-0.42, 1.34, -0.34);
  steeringWheel.rotation.x = 0.52;
  const swRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 8, 18), trimMat);
  steeringWheel.add(swRing);
  const swBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.03), steelMat);
  steeringWheel.add(swBar);
  carTilt.add(steeringWheel);

  // Front Driver & Passenger Bucket Seats
  [-0.42, 0.42].forEach((sx) => {
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.66, 0.12), trimMat);
    seatBack.position.set(sx, 1.34, 0.36);
    seatBack.rotation.x = 0.14;
    carTilt.add(seatBack);
  });

  // Visible Seated Human Driver (Joshith K)
  const driverRig = buildHumanCharacter({ seated: true });
  driverRig.root.position.set(-0.42, 0.96, 0.08);
  carTilt.add(driverRig.root);

  // Roof Support Pillars (A, B, C pillars)
  [-0.86, 0.86].forEach((px) => {
    // Angled A-pillar
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.88, 0.09), paintMat);
    aPillar.position.set(px, 1.72, -0.55);
    aPillar.rotation.x = -0.56;
    carTilt.add(aPillar);

    // Mid B-pillar
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 0.12), trimMat);
    bPillar.position.set(px, 1.72, 0.65);
    carTilt.add(bPillar);

    // Rear C-pillar
    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.76, 0.16), paintMat);
    cPillar.position.set(px, 1.72, 1.82);
    cPillar.rotation.x = 0.25;
    carTilt.add(cPillar);
  });

  // Angled Clear Windshield & Side/Rear Windows
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.82), glassMat);
  windshield.position.set(0, 1.72, -0.55);
  windshield.rotation.x = -0.98;
  carTilt.add(windshield);

  [-0.89, 0.89].forEach((sx) => {
    const sideWin = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.66), glassMat);
    sideWin.rotation.y = Math.PI / 2;
    sideWin.position.set(sx, 1.7, 0.75);
    carTilt.add(sideWin);

    // Side Mirrors
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.08), trimMat);
    arm.position.set(sx * 1.18, 1.4, -0.58);
    carTilt.add(arm);

    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.14), paintMat);
    mirror.position.set(sx * 1.28, 1.42, -0.56);
    mirror.castShadow = true;
    carTilt.add(mirror);

    // Door Handles
    [0.05, 0.95].forEach((dz) => {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.2), trimMat);
      handle.position.set(sx * 1.22, 1.16, dz);
      carTilt.add(handle);
    });

    // Rock-Slider Side Steps
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 1.7), trimMat);
    step.position.set(sx * 1.22, 0.52, 0);
    step.castShadow = true;
    carTilt.add(step);
  });

  // Rear Clear Window
  const rearWin = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.66), glassMat);
  rearWin.position.set(0, 1.72, 1.86);
  rearWin.rotation.x = 0.25;
  carTilt.add(rearWin);

  /* 5. Front Slotted Grille, Halo Headlights & Amber Indicators */
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.44, 0.12), trimMat);
  grille.position.set(0, 0.96, -2.28);
  carTilt.add(grille);

  for (let i = -2; i <= 2; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.14), steelMat);
    slat.position.set(i * 0.22, 0.96, -2.29);
    carTilt.add(slat);
  }

  const headLightMat = new THREE.MeshStandardMaterial({
    color: '#fef9c3',
    emissive: '#fde047',
    emissiveIntensity: 1.0,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: '#fb923c',
    emissive: '#f97316',
    emissiveIntensity: 0.7,
  });
  [-0.84, 0.84].forEach((hx) => {
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 16), steelMat);
    housing.rotation.x = Math.PI / 2;
    housing.position.set(hx, 0.98, -2.28);
    carTilt.add(housing);

    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.14, 16), headLightMat);
    beam.rotation.x = Math.PI / 2;
    beam.position.set(hx, 0.98, -2.29);
    carTilt.add(beam);

    const turn = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.12), amberMat);
    turn.position.set(hx * 1.12, 0.82, -2.26);
    carTilt.add(turn);
  });

  /* 6. Rear Taillights, Exhausts & Full Spare Tire */
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: '#ef4444',
    emissive: '#dc2626',
    emissiveIntensity: 0.55,
  });
  [-0.88, 0.88].forEach((tx) => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.12), tailLightMat);
    tl.position.set(tx, 1.02, 2.2);
    carTilt.add(tl);
  });

  // Dual Chrome Exhaust Pipes
  [-0.65, 0.65].forEach((ex) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.32, 10), steelMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.46, 2.3);
    carTilt.add(pipe);
  });

  // Rear Door Spare Wheel + Steel Hub
  const spareGroup = new THREE.Group();
  const spareTire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.52, 0.32, 20),
    trimMat
  );
  spareTire.rotation.x = Math.PI / 2;
  spareTire.castShadow = true;
  spareGroup.add(spareTire);
  const spareCover = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.34, 16),
    creamMat
  );
  spareCover.rotation.x = Math.PI / 2;
  spareGroup.add(spareCover);
  spareGroup.position.set(0, 1.12, 2.36);
  carTilt.add(spareGroup);

  /* 7. Flared Wheel Arches & 4 Detailed Multi-Spoke Wheels */
  const wheelSpinners = [];
  const frontSteerPivots = [];
  const wheelSpecs = [
    { x: -1.16, y: 0.56, z: -1.35, front: true },
    { x: 1.16, y: 0.56, z: -1.35, front: true },
    { x: -1.16, y: 0.56, z: 1.35, front: false },
    { x: 1.16, y: 0.56, z: 1.35, front: false },
  ];

  const tireMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.88 });
  const alloyMat = new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    metalness: 0.68,
    roughness: 0.25,
  });

  wheelSpecs.forEach((wp) => {
    // Rugged Wheel Arch Flare
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.11, 8, 16, Math.PI),
      trimMat
    );
    arch.rotation.y = Math.PI / 2;
    arch.position.set(wp.x * 0.96, 0.6, wp.z);
    carTilt.add(arch);

    // Wheel Spinner Group (rotates around X for rolling forward/backward)
    const spinner = new THREE.Group();

    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.42, 22), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    spinner.add(tire);

    const rimBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.44, 16), alloyMat);
    rimBarrel.rotation.z = Math.PI / 2;
    spinner.add(rimBarrel);

    // 5-Spoke Alloy Pattern (so wheel spin is clearly visible!)
    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.58), trimMat);
      spoke.rotation.x = (s / 5) * Math.PI;
      spinner.add(spoke);
    }

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.48, 12), paintMat);
    hub.rotation.z = Math.PI / 2;
    spinner.add(hub);

    if (wp.front) {
      const pivot = new THREE.Group();
      pivot.position.set(wp.x, wp.y, wp.z);
      pivot.add(spinner);

      // Visible Red Caliper anchored inside steering knuckle
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.16), paintMat);
      caliper.position.set(wp.x < 0 ? 0.1 : -0.1, 0.12, 0.2);
      pivot.add(caliper);

      carTilt.add(pivot);
      frontSteerPivots.push(pivot);
    } else {
      spinner.position.set(wp.x, wp.y, wp.z);
      carTilt.add(spinner);
    }
    wheelSpinners.push(spinner);
  });

  return {
    carGroup,
    carTilt,
    frontSteerPivots,
    wheelSpinners,
    tailLightMat,
    headLightMat,
    driverRig,
    steeringWheel,
  };
}
