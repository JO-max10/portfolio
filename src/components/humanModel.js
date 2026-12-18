import * as THREE from 'three';

/**
 * Builds an articulated 3D human character with natural proportions and curly hair.
 * Facing direction is -Z (matching vehicle forward).
 */
export function buildHumanCharacter({
  shirtColor = '#1d4ed8',
  pantsColor = '#1e293b',
  skinColor = '#c6865c',
  hairColor = '#111827',
  apronColor = null,
  seated = false,
} = {}) {
  const root = new THREE.Group();
  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.58 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const collarMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.78 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.85 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.2 });

  /* Torso + Collar + Subtle Chest Detail */
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.44, 6, 12), shirtMat);
  torso.scale.set(1.15, 1.0, 0.78);
  torso.position.y = seated ? 0.42 : 1.18;
  torso.castShadow = true;
  bodyRig.add(torso);

  if (apronColor && !seated) {
    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.62, 0.08),
      new THREE.MeshStandardMaterial({ color: apronColor, roughness: 0.7 })
    );
    apron.position.set(0, 1.06, -0.19);
    bodyRig.add(apron);
  }

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 16), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, seated ? 0.71 : 1.47, -0.02);
  bodyRig.add(collar);

  /* Head + Face + Curly Hair */
  const headPivot = new THREE.Group();
  headPivot.position.set(0, seated ? 0.82 : 1.58, 0);
  bodyRig.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.14, 10), skinMat);
  neck.position.y = -0.07;
  headPivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 18), skinMat);
  head.scale.set(0.92, 1.08, 0.96);
  head.position.y = 0.11;
  head.castShadow = true;
  headPivot.add(head);

  // Subtle Eyes, Nose & Mustache/Beard Shadow
  [-0.068, 0.068].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
    eye.position.set(ex, 0.13, -0.185);
    headPivot.add(eye);
  });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.06, 6), skinMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, 0.1, -0.21);
  headPivot.add(nose);

  const beard = new THREE.Mesh(
    new THREE.SphereGeometry(0.195, 14, 10, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.36),
    hairMat
  );
  beard.scale.set(0.92, 1.05, 0.96);
  beard.position.set(0, 0.08, -0.015);
  headPivot.add(beard);

  // Full Curly Hair Volume
  const hairBase = new THREE.Mesh(
    new THREE.SphereGeometry(0.23, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairBase.position.set(0, 0.15, 0.02);
  hairBase.castShadow = true;
  headPivot.add(hairBase);

  const curlOffsets = [
    [-0.1, 0.31, -0.1], [0.02, 0.34, -0.12], [0.12, 0.31, -0.08],
    [-0.14, 0.27, 0.02], [0.14, 0.27, 0.02], [0, 0.31, 0.1],
    [-0.08, 0.22, 0.17], [0.08, 0.22, 0.17],
  ];
  curlOffsets.forEach(([cx, cy, cz]) => {
    const curl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.095, 1), hairMat);
    curl.position.set(cx, cy, cz);
    curl.castShadow = true;
    headPivot.add(curl);
  });

  /* Articulated Arms */
  function makeArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.32, seated ? 0.64 : 1.4, 0);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.26, 4, 10), shirtMat);
    upper.position.y = -0.16;
    upper.castShadow = true;
    pivot.add(upper);

    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.24, 4, 10), skinMat);
    fore.position.y = -0.42;
    if (seated) {
      fore.rotation.x = 0.8;
      fore.position.set(0, -0.24, -0.18);
    }
    pivot.add(fore);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), skinMat);
    hand.position.copy(seated ? new THREE.Vector3(0, -0.16, -0.34) : new THREE.Vector3(0, -0.58, 0));
    pivot.add(hand);

    bodyRig.add(pivot);
    return pivot;
  }

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  /* Holdable Ceramic Tea Cup + Chai Liquid in Right Hand */
  let teaCup = null;
  if (!seated) {
    teaCup = new THREE.Group();
    const cupMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.055, 0.13, 12),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 })
    );
    teaCup.add(cupMesh);
    const chaiFill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.064, 0.064, 0.02, 12),
      new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.25 })
    );
    chaiFill.position.y = 0.055;
    teaCup.add(chaiFill);
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.035, 0.012, 6, 10),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2 })
    );
    handle.position.set(0.07, 0, 0);
    teaCup.add(handle);
    teaCup.position.set(0, -0.6, -0.06);
    teaCup.rotation.x = Math.PI / 2;
    teaCup.visible = false;
    rightArm.add(teaCup);
  }

  if (seated) {
    leftArm.rotation.x = 0.85;
    leftArm.rotation.z = -0.15;
    rightArm.rotation.x = 0.85;
    rightArm.rotation.z = 0.15;
    return { root, bodyRig, headPivot, leftArm, rightArm, leftLeg: null, rightLeg: null, teaCup: null };
  }

  /* Articulated Legs + Sneakers */
  const hips = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.2, 0.26), pantsMat);
  hips.position.y = 0.84;
  bodyRig.add(hips);

  function makeLeg(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.14, 0.82, 0);

    const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.56, 4, 10), pantsMat);
    legMesh.position.y = -0.36;
    legMesh.castShadow = true;
    pivot.add(legMesh);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.3), shoeMat);
    shoe.position.set(0, -0.74, -0.05);
    shoe.castShadow = true;
    pivot.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.04, 0.31), soleMat);
    sole.position.set(0, -0.8, -0.05);
    pivot.add(sole);

    bodyRig.add(pivot);
    return pivot;
  }

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  return { root, bodyRig, headPivot, leftArm, rightArm, leftLeg, rightLeg, teaCup };
}

/** Smooth procedural walk / idle / wave / tea-drinking animation */
export function animateHuman(rig, speed, timeSec, wave = false, drinkTimer = 0) {
  if (!rig) return;
  const moving = Math.abs(speed) > 0.4;
  if (rig.teaCup) rig.teaCup.visible = drinkTimer > 0;

  if (drinkTimer > 0) {
    const sip = Math.sin(timeSec * 5.2);
    rig.bodyRig.position.y = Math.sin(timeSec * 2.4) * 0.02;
    if (rig.leftLeg && rig.rightLeg) {
      rig.leftLeg.rotation.x *= 0.85;
      rig.rightLeg.rotation.x *= 0.85;
    }
    rig.leftArm.rotation.x *= 0.85;
    rig.rightArm.rotation.x = 1.68 + sip * 0.22;
    rig.rightArm.rotation.z = 0.36;
    rig.headPivot.rotation.x = 0.18 + sip * 0.12;
    return;
  }

  rig.headPivot.rotation.x *= 0.85;

  if (moving && rig.leftLeg && rig.rightLeg) {
    const swing = Math.sin(timeSec * 10.5) * Math.min(0.65, Math.abs(speed) * 0.065);
    rig.leftLeg.rotation.x = swing;
    rig.rightLeg.rotation.x = -swing;
    rig.leftArm.rotation.x = -swing * 0.85;
    rig.rightArm.rotation.x = swing * 0.85;
    rig.rightArm.rotation.z *= 0.85;
    rig.bodyRig.position.y = Math.abs(Math.cos(timeSec * 10.5)) * 0.06;
  } else {
    rig.bodyRig.position.y = Math.sin(timeSec * 2.4) * 0.02;
    if (rig.leftLeg && rig.rightLeg) {
      rig.leftLeg.rotation.x *= 0.85;
      rig.rightLeg.rotation.x *= 0.85;
    }
    rig.leftArm.rotation.x *= 0.85;
    if (wave) {
      rig.rightArm.rotation.z = 2.45 + Math.sin(timeSec * 6.5) * 0.32;
      rig.rightArm.rotation.x = 0.2;
    } else {
      rig.rightArm.rotation.z *= 0.85;
      rig.rightArm.rotation.x *= 0.85;
    }
  }
}
