import * as THREE from 'three';

export type ModelType =
  | 'skyscraper'
  | 'saturn'
  | 'barometer'
  | 'globe'
  | 'lander'
  | 'mercury'
  | 'temple'
  | 'compass'
  | 'trophy'
  | 'cinema'
  | 'music'
  | 'gamepad'
  | 'food'
  | 'animal'
  | 'religion';

export type ModelAnimator = (elapsed: number, delta: number) => void;

export function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        const std = mat as THREE.MeshStandardMaterial;
        std.map?.dispose();
        std.roughnessMap?.dispose();
        std.normalMap?.dispose();
        std.emissiveMap?.dispose();
        mat.dispose();
      }
    }
  });
}

function createDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Cream-ivory enamel dial face
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 250);
  grad.addColorStop(0, '#faf7f0');
  grad.addColorStop(1, '#dfd7c6');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(256, 256, 250, 0, Math.PI * 2);
  ctx.fill();

  // Outer minute/millibar ring
  ctx.strokeStyle = '#232834';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 224, Math.PI * 0.75, Math.PI * 2.25);
  ctx.stroke();

  // Tick marks
  const startAngle = Math.PI * 0.75;
  const sweep = Math.PI * 1.5;
  for (let i = 0; i <= 40; i++) {
    const a = startAngle + (i / 40) * sweep;
    const isMajor = i % 5 === 0;
    const rOuter = 222;
    const rInner = isMajor ? 196 : 208;
    ctx.strokeStyle = isMajor ? '#181c24' : '#586070';
    ctx.lineWidth = isMajor ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * rInner, 256 + Math.sin(a) * rInner);
    ctx.lineTo(256 + Math.cos(a) * rOuter, 256 + Math.sin(a) * rOuter);
    ctx.stroke();
  }

  // Labels
  ctx.fillStyle = '#181c24';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('hPa', 256, 345);
  ctx.font = '600 20px sans-serif';
  ctx.fillStyle = '#8b5e1a';
  ctx.fillText('960', 120, 355);
  ctx.fillText('1013', 256, 98);
  ctx.fillText('1060', 392, 355);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPlanetTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const bands = [
    '#caa978',
    '#dfc59c',
    '#b89262',
    '#e4cfa9',
    '#c8a272',
    '#a88356',
    '#d8be94',
    '#c39b6b',
  ];
  const bandH = canvas.height / bands.length;
  bands.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, i * bandH, canvas.width, bandH + 2);
  });

  // Soft gradient blend over bands
  const overlay = ctx.createLinearGradient(0, 0, 0, canvas.height);
  overlay.addColorStop(0, 'rgba(60, 45, 30, 0.35)');
  overlay.addColorStop(0.5, 'rgba(255, 245, 225, 0.08)');
  overlay.addColorStop(1, 'rgba(40, 30, 20, 0.4)');
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGlobeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Deep ocean gradient
  const ocean = ctx.createLinearGradient(0, 0, 0, 256);
  ocean.addColorStop(0, '#0f3460');
  ocean.addColorStop(0.5, '#0b4f7a');
  ocean.addColorStop(1, '#092647');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 512, 256);

  // Stylized landmass silhouettes
  ctx.fillStyle = '#2d7a64';
  const blobs = [
    [110, 88, 36, 26],
    [138, 155, 24, 40],
    [265, 76, 44, 22],
    [278, 128, 30, 36],
    [358, 86, 56, 30],
    [405, 165, 28, 20],
  ];
  for (const [x, y, rx, ry] of blobs) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle bathymetric grid lines
  ctx.strokeStyle = 'rgba(120, 210, 255, 0.22)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildSkyscraperModel(): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x262d3d,
    roughness: 0.72,
    metalness: 0.15,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x9ec5e8,
    roughness: 0.14,
    metalness: 0.85,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xe2c07d,
    roughness: 0.28,
    metalness: 0.92,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xffa62b,
    emissiveIntensity: 1.6,
    roughness: 0.2,
    metalness: 0.2,
  });

  // 1. Plinth base
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.28, 0.16, 24), stoneMat);
  plinth.position.y = 0.08;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // 2-4. Three-wing Y-plan setbacks (Burj Khalifa signature geometry)
  const wingAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
  const tierHeights = [1.0, 1.65, 2.25, 2.85, 3.35];
  const tierOffsets = [0.46, 0.36, 0.26, 0.18, 0.1];

  wingAngles.forEach((angle, wIdx) => {
    const wingGroup = new THREE.Group();
    wingGroup.rotation.y = angle;
    tierHeights.forEach((h, tIdx) => {
      // Spiral setback height variation per wing
      const adjustedH = Math.max(0.55, h - ((wIdx + tIdx) % 3) * 0.22);
      const radius = 0.26 - tIdx * 0.032;
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.88, radius, adjustedH, 12),
        glassMat
      );
      col.position.set(tierOffsets[tIdx], 0.16 + adjustedH / 2, 0);
      col.castShadow = true;
      col.receiveShadow = true;
      wingGroup.add(col);

      // Gold metallic setback collar
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.92, 0.015, 8, 20),
        trimMat
      );
      collar.rotation.x = Math.PI / 2;
      collar.position.set(tierOffsets[tIdx], 0.16 + adjustedH, 0);
      wingGroup.add(collar);
    });
    group.add(wingGroup);
  });

  // 5. Central core spire
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.24, 3.5, 16), glassMat);
  core.position.y = 0.16 + 1.75;
  core.castShadow = true;
  group.add(core);

  // 6. Upper telescopic spire
  const upperSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.09, 1.0, 12), trimMat);
  upperSpire.position.y = 0.16 + 3.5 + 0.5;
  upperSpire.castShadow = true;
  group.add(upperSpire);

  // 7. Needle antenna
  const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.025, 0.65, 8), trimMat);
  needle.position.y = 0.16 + 4.5 + 0.325;
  group.add(needle);

  // 8. Aviation beacon
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), beaconMat);
  beacon.position.y = 0.16 + 5.15;
  group.add(beacon);

  // Scale nicely for stage
  group.scale.setScalar(0.78);

  const animate: ModelAnimator = (elapsed) => {
    group.rotation.y = elapsed * 0.25;
    beaconMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 4.5) * 0.65;
  };

  return { group, animate };
}

function buildSaturnModel(maxAnisotropy: number): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const standMat = new THREE.MeshStandardMaterial({
    color: 0x202736,
    roughness: 0.7,
    metalness: 0.25,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9ad5b,
    roughness: 0.25,
    metalness: 0.9,
  });
  const planetMat = new THREE.MeshStandardMaterial({
    map: createPlanetTexture(maxAnisotropy),
    roughness: 0.62,
    metalness: 0.06,
  });
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xe6d2ad,
    roughness: 0.42,
    metalness: 0.18,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.88,
  });
  const outerRingMat = new THREE.MeshStandardMaterial({
    color: 0xc2a87e,
    roughness: 0.55,
    metalness: 0.12,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.62,
  });
  const moonMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4f0,
    roughness: 0.4,
    metalness: 0.2,
  });

  // 1. Astrolabe base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 0.16, 28), standMat);
  base.position.y = 0.08;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // 2. Support stem
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.85, 16), brassMat);
  stem.position.y = 0.55;
  group.add(stem);

  // 3. Tilted planetary system pivot
  const systemPivot = new THREE.Group();
  systemPivot.position.y = 1.95;
  systemPivot.rotation.z = THREE.MathUtils.degToRad(26.7);
  systemPivot.rotation.x = THREE.MathUtils.degToRad(10);
  group.add(systemPivot);

  // 4. Oblate Saturn sphere
  const planet = new THREE.Mesh(new THREE.SphereGeometry(0.72, 36, 28), planetMat);
  planet.scale.set(1, 0.88, 1);
  planet.castShadow = true;
  systemPivot.add(planet);

  // 5. Inner bright ring
  const innerRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.34, 64), ringMat);
  innerRing.rotation.x = Math.PI / 2;
  systemPivot.add(innerRing);

  // 6. Outer ring beyond Cassini division
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.68, 64), outerRingMat);
  outerRing.rotation.x = Math.PI / 2;
  systemPivot.add(outerRing);

  // 7-8. Orbiting moons
  const moonPivot1 = new THREE.Group();
  const moon1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), moonMat);
  moon1.position.set(1.88, 0.06, 0);
  moonPivot1.add(moon1);
  systemPivot.add(moonPivot1);

  const moonPivot2 = new THREE.Group();
  const moon2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), brassMat);
  moon2.position.set(-1.55, -0.05, 0.45);
  moonPivot2.add(moon2);
  systemPivot.add(moonPivot2);

  const animate: ModelAnimator = (elapsed) => {
    planet.rotation.y = elapsed * 0.45;
    moonPivot1.rotation.y = elapsed * 0.85;
    moonPivot2.rotation.y = -elapsed * 1.15;
    systemPivot.position.y = 1.95 + Math.sin(elapsed * 1.6) * 0.05;
  };

  return { group, animate };
}

function buildBarometerModel(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const slateMat = new THREE.MeshStandardMaterial({
    color: 0x1e2533,
    roughness: 0.72,
    metalness: 0.2,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a44c,
    roughness: 0.24,
    metalness: 0.92,
  });
  const dialMat = new THREE.MeshStandardMaterial({
    map: createDialTexture(maxAnisotropy),
    roughness: 0.35,
    metalness: 0.05,
  });
  const needleMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.3,
    metalness: 0.6,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.05,
    metalness: 0,
    transmission: isSoftwareGl ? 0 : 0.92,
    transparent: true,
    opacity: isSoftwareGl ? 0.28 : 1,
    ior: 1.5,
    thickness: 0.3,
    clearcoat: 1.0,
    depthWrite: false,
  });

  // 1. Pedestal base
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.22, 0.85), slateMat);
  base.position.y = 0.11;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // 2. Support cradle pillars
  const pillarGeo = new THREE.CylinderGeometry(0.07, 0.09, 0.65, 16);
  const leftPillar = new THREE.Mesh(pillarGeo, brassMat);
  leftPillar.position.set(-0.55, 0.5, 0);
  group.add(leftPillar);
  const rightPillar = new THREE.Mesh(pillarGeo, brassMat);
  rightPillar.position.set(0.55, 0.5, 0);
  group.add(rightPillar);

  // 3. Instrument body drum
  const dialGroup = new THREE.Group();
  dialGroup.position.set(0, 1.65, 0);
  group.add(dialGroup);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.42, 40), brassMat);
  drum.rotation.x = Math.PI / 2;
  drum.castShadow = true;
  dialGroup.add(drum);

  // 4. Bezel torus
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.08, 16, 48), brassMat);
  bezel.position.z = 0.21;
  dialGroup.add(bezel);

  // 5. Enamel dial face
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.95, 48), dialMat);
  face.position.z = 0.22;
  dialGroup.add(face);

  // 6. Animated needle pivot
  const needlePivot = new THREE.Group();
  needlePivot.position.z = 0.25;
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.76, 0.02), needleMat);
  hand.position.y = 0.24;
  needlePivot.add(hand);

  const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16), brassMat);
  centerCap.rotation.x = Math.PI / 2;
  needlePivot.add(centerCap);
  dialGroup.add(needlePivot);

  // 7. Protective crystal lens
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.97, 48), glassMat);
  lens.position.z = 0.28;
  lens.renderOrder = 5;
  dialGroup.add(lens);

  const animate: ModelAnimator = (elapsed) => {
    group.rotation.y = Math.sin(elapsed * 0.65) * 0.35;
    needlePivot.rotation.z = -0.35 + Math.sin(elapsed * 1.4) * 0.45;
  };

  return { group, animate };
}

function buildGlobeModel(maxAnisotropy: number): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1b2230,
    roughness: 0.72,
    metalness: 0.25,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a652,
    roughness: 0.26,
    metalness: 0.9,
  });
  const earthMat = new THREE.MeshStandardMaterial({
    map: createGlobeTexture(maxAnisotropy),
    roughness: 0.48,
    metalness: 0.08,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });

  // 1. Stepped base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.0, 0.18, 32), baseMat);
  base.position.y = 0.09;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // 2. Stand stem
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.52, 16), brassMat);
  stem.position.y = 0.44;
  group.add(stem);

  // 3. Meridian arc ring
  const meridian = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.04, 14, 48, Math.PI * 1.35),
    brassMat
  );
  meridian.position.y = 1.85;
  meridian.rotation.z = -Math.PI * 0.68;
  group.add(meridian);

  // 4. Tilted globe pivot
  const tiltGroup = new THREE.Group();
  tiltGroup.position.y = 1.85;
  tiltGroup.rotation.z = THREE.MathUtils.degToRad(23.5);
  group.add(tiltGroup);

  // 5. Axis rod
  const axisRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.38, 12), brassMat);
  tiltGroup.add(axisRod);

  // 6. Earth sphere
  const earth = new THREE.Mesh(new THREE.SphereGeometry(0.98, 40, 32), earthMat);
  earth.castShadow = true;
  tiltGroup.add(earth);

  // 7. Mariana Trench luminous pin on Earth
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), beaconMat);
  pin.position.set(0.96, 0.22, 0.18);
  earth.add(pin);

  // 8. Outer equatorial orbital ring
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.018, 10, 64), beaconMat);
  orbitRing.rotation.x = Math.PI / 2;
  tiltGroup.add(orbitRing);

  const animate: ModelAnimator = (elapsed) => {
    earth.rotation.y = elapsed * 0.55;
    orbitRing.rotation.z = elapsed * 0.35;
    beaconMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 3.5) * 0.5;
  };

  return { group, animate };
}

function buildLanderModel(): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const goldFoilMat = new THREE.MeshStandardMaterial({
    color: 0xd99b26,
    roughness: 0.28,
    metalness: 0.92,
  });
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ec,
    roughness: 0.45,
    metalness: 0.55,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x262d3a,
    roughness: 0.65,
    metalness: 0.7,
  });
  const regolithMat = new THREE.MeshStandardMaterial({
    color: 0x525866,
    roughness: 0.92,
    metalness: 0.04,
  });

  // 1. Lunar regolith pad
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.48, 0.14, 28), regolithMat);
  pad.position.y = 0.07;
  pad.receiveShadow = true;
  group.add(pad);

  const lander = new THREE.Group();
  lander.position.y = 0.14;
  group.add(lander);

  // 2-5. Four landing legs + footpads
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const legGroup = new THREE.Group();
    legGroup.rotation.y = angle;

    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.98, 10), darkMetalMat);
    strut.position.set(0.62, 0.42, 0);
    strut.rotation.z = 0.48;
    strut.castShadow = true;
    legGroup.add(strut);

    const footPad = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.05, 14), goldFoilMat);
    footPad.position.set(0.84, 0.025, 0);
    legGroup.add(footPad);

    lander.add(legGroup);
  }

  // 6. Octagonal gold-foil descent stage
  const descentStage = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.52, 8), goldFoilMat);
  descentStage.position.y = 0.84;
  descentStage.castShadow = true;
  lander.add(descentStage);

  // 7. Descent engine bell
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 0.34, 16), darkMetalMat);
  nozzle.position.y = 0.45;
  lander.add(nozzle);

  // 8. Ascent crew cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.66, 0.84), hullMat);
  cabin.position.y = 1.42;
  cabin.castShadow = true;
  lander.add(cabin);

  // 9. Triangular front viewport visor
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.06), darkMetalMat);
  visor.position.set(0, 1.48, 0.43);
  lander.add(visor);

  // 10. High-gain dish antenna
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
    hullMat
  );
  dish.position.set(0.32, 1.94, 0.15);
  dish.rotation.x = Math.PI * 0.72;
  lander.add(dish);

  const animate: ModelAnimator = (elapsed) => {
    group.rotation.y = elapsed * 0.32;
    lander.position.y = 0.14 + Math.max(0, Math.sin(elapsed * 1.4)) * 0.06;
  };

  return { group, animate };
}

function buildMercuryModel(isSoftwareGl: boolean): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1e2430,
    roughness: 0.72,
    metalness: 0.22,
  });
  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8edf5,
    roughness: 0.06,
    metalness: 1.0,
    clearcoat: 1.0,
  });
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.35,
    metalness: 0.85,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0,
    transmission: isSoftwareGl ? 0 : 0.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.3 : 1,
    ior: 1.48,
    thickness: 0.4,
    depthWrite: false,
  });

  // 1. Lab base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.18, 32), baseMat);
  base.position.y = 0.09;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // 2. Dish crucible
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.55, 0.22, 32), ringMat);
  dish.position.y = 0.29;
  group.add(dish);

  // 3. Liquid mercury pool in dish
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.04, 32), chromeMat);
  pool.position.y = 0.39;
  group.add(pool);

  // 4. Outer containment glass dome
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.86, 32, 24), glassMat);
  dome.position.y = 1.48;
  dome.renderOrder = 4;
  group.add(dome);

  // 5. Central floating liquid-metal core
  const coreDrop = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 24), chromeMat);
  coreDrop.position.y = 1.48;
  coreDrop.castShadow = true;
  group.add(coreDrop);

  // 6-8. Orbiting liquid mercury droplets
  const orbitGroup = new THREE.Group();
  orbitGroup.position.y = 1.48;
  group.add(orbitGroup);

  const drops: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.11 - i * 0.015, 20, 16), chromeMat);
    const a = (i * Math.PI) / 2;
    d.position.set(Math.cos(a) * 0.6, (i % 2 === 0 ? 1 : -1) * 0.15, Math.sin(a) * 0.6);
    orbitGroup.add(d);
    drops.push(d);
  }

  // 9. Orbital ring frame
  const gimbal = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.03, 12, 48), ringMat);
  gimbal.position.y = 1.48;
  gimbal.rotation.x = Math.PI / 3;
  group.add(gimbal);

  const animate: ModelAnimator = (elapsed) => {
    orbitGroup.rotation.y = elapsed * 1.1;
    orbitGroup.rotation.z = Math.sin(elapsed * 0.8) * 0.22;
    gimbal.rotation.y = -elapsed * 0.5;
    const pulse = 1 + Math.sin(elapsed * 2.5) * 0.05;
    coreDrop.scale.set(pulse, 1 / Math.sqrt(pulse), pulse);
    drops.forEach((d, idx) => {
      d.position.y = Math.sin(elapsed * 2.2 + idx * 1.5) * 0.18;
    });
  };

  return { group, animate };
}

function buildTempleModel(): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xece6da,
    roughness: 0.68,
    metalness: 0.04,
  });
  const warmStoneMat = new THREE.MeshStandardMaterial({
    color: 0xd5c9b4,
    roughness: 0.78,
    metalness: 0.02,
  });
  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xd4a448,
    roughness: 0.25,
    metalness: 0.9,
  });

  // 1-2. Stepped stylobate
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 1.75), warmStoneMat);
  step1.position.y = 0.07;
  step1.receiveShadow = true;
  step1.castShadow = true;
  group.add(step1);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.14, 1.54), marbleMat);
  step2.position.y = 0.21;
  step2.receiveShadow = true;
  step2.castShadow = true;
  group.add(step2);

  // 3. Inner cella sanctuary
  const cella = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.95, 0.82), warmStoneMat);
  cella.position.y = 0.28 + 0.475;
  cella.castShadow = true;
  group.add(cella);

  // 4. Perimeter Doric columns (10 columns)
  const colGeo = new THREE.CylinderGeometry(0.068, 0.084, 0.98, 14);
  const xCoords = [-0.88, -0.44, 0, 0.44, 0.88];
  const zCoords = [-0.62, 0.62];

  for (const x of xCoords) {
    for (const z of zCoords) {
      const col = new THREE.Mesh(colGeo, marbleMat);
      col.position.set(x, 0.28 + 0.49, z);
      col.castShadow = true;
      col.receiveShadow = true;
      group.add(col);
    }
  }

  // 5. Architrave entablature
  const architrave = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.18, 1.5), marbleMat);
  architrave.position.y = 0.28 + 0.98 + 0.09;
  architrave.castShadow = true;
  group.add(architrave);

  // 6. Triangular pediment (ExtrudeGeometry)
  const pedimentShape = new THREE.Shape();
  pedimentShape.moveTo(-0.78, 0);
  pedimentShape.lineTo(0.78, 0);
  pedimentShape.lineTo(0, 0.36);
  pedimentShape.closePath();

  const pedimentGeo = new THREE.ExtrudeGeometry(pedimentShape, {
    depth: 2.02,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  pedimentGeo.center();
  const pediment = new THREE.Mesh(pedimentGeo, marbleMat);
  pediment.rotation.y = Math.PI / 2;
  pediment.position.y = 0.28 + 1.16 + 0.18;
  pediment.castShadow = true;
  group.add(pediment);

  // 7. Golden acroterion crest
  const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), goldAccentMat);
  crest.position.set(1.0, 0.28 + 1.56, 0);
  group.add(crest);

  const animate: ModelAnimator = (elapsed) => {
    group.rotation.y = elapsed * 0.22;
  };

  return { group, animate };
}

function buildCompassModel(isSoftwareGl: boolean): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x3b271c,
    roughness: 0.65,
    metalness: 0.08,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9a84e,
    roughness: 0.24,
    metalness: 0.92,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xf4efe4,
    roughness: 0.45,
    metalness: 0.05,
  });
  const northNeedleMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.28,
    metalness: 0.55,
  });
  const southNeedleMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.3,
    metalness: 0.75,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.05,
    metalness: 0,
    transmission: isSoftwareGl ? 0 : 0.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.25 : 1,
    ior: 1.5,
    depthWrite: false,
  });

  // 1. Mahogany octagonal base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.22, 0.2, 8), woodMat);
  base.position.y = 0.1;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // 2. Brass gimbal cradle
  const gimbal = new THREE.Group();
  gimbal.position.y = 0.65;
  gimbal.rotation.x = THREE.MathUtils.degToRad(34);
  group.add(gimbal);

  const outerCase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.24, 36), brassMat);
  outerCase.castShadow = true;
  gimbal.add(outerCase);

  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.06, 14, 48), brassMat);
  bezel.rotation.x = Math.PI / 2;
  bezel.position.y = 0.12;
  gimbal.add(bezel);

  // 3. Compass rose disc
  const rose = new THREE.Mesh(new THREE.CircleGeometry(0.88, 40), faceMat);
  rose.rotation.x = -Math.PI / 2;
  rose.position.y = 0.125;
  gimbal.add(rose);

  // 4. Magnetic needle pivot
  const needlePivot = new THREE.Group();
  needlePivot.position.y = 0.16;
  gimbal.add(needlePivot);

  const northTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.65, 4), northNeedleMat);
  northTip.rotation.x = -Math.PI / 2;
  northTip.position.z = -0.32;
  needlePivot.add(northTip);

  const southTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.65, 4), southNeedleMat);
  southTip.rotation.x = Math.PI / 2;
  southTip.position.z = 0.32;
  needlePivot.add(southTip);

  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16), brassMat);
  needlePivot.add(pin);

  // 5. Glass cover
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), glassMat);
  lens.rotation.x = -Math.PI / 2;
  lens.position.y = 0.22;
  lens.renderOrder = 4;
  gimbal.add(lens);

  const animate: ModelAnimator = (elapsed) => {
    group.rotation.y = elapsed * 0.25;
    needlePivot.rotation.y = -group.rotation.y + Math.sin(elapsed * 2.1) * 0.12;
  };

  return { group, animate };
}

function buildTrophyModel(): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0x1e2534,
    roughness: 0.72,
    metalness: 0.2,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4c44e,
    roughness: 0.18,
    metalness: 0.94,
    clearcoat: 0.9,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.35,
    metalness: 0.8,
  });

  // 1. Stepped marble plinth
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.36, 1.3), marbleMat);
  base.position.y = 0.18;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 0.2, 24), trimMat);
  collar.position.y = 0.46;
  group.add(collar);

  // 2. Lathe chalice silhouette
  const profile = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.14, 0.35),
    new THREE.Vector2(0.18, 0.65),
    new THREE.Vector2(0.68, 1.15),
    new THREE.Vector2(0.76, 1.68),
    new THREE.Vector2(0.66, 1.68),
    new THREE.Vector2(0.54, 1.2),
    new THREE.Vector2(0.01, 0.98),
  ];
  const cup = new THREE.Mesh(new THREE.LatheGeometry(profile, 36), goldMat);
  cup.position.y = 0.56;
  cup.castShadow = true;
  group.add(cup);

  // 3-4. Twin handles
  [-1, 1].forEach((side) => {
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.055, 12, 28, Math.PI * 1.15),
      goldMat
    );
    handle.position.set(side * 0.66, 1.72, 0);
    handle.rotation.z = side === 1 ? -Math.PI * 0.58 : Math.PI * 0.58;
    handle.castShadow = true;
    group.add(handle);
  });

  // 5. Floating star emblem
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), goldMat);
  star.position.y = 2.62;
  group.add(star);

  const animate: ModelAnimator = (elapsed) => {
    group.rotation.y = elapsed * 0.38;
    star.rotation.y = -elapsed * 1.2;
    star.position.y = 2.62 + Math.sin(elapsed * 2.4) * 0.06;
  };

  return { group, animate };
}

function buildCinemaModel(): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.48,
    metalness: 0.65,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe2b154,
    roughness: 0.25,
    metalness: 0.92,
  });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.2,
    clearcoat: 1.0,
  });
  const beamMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfbbf24,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  // 1. Tripod stand
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.18, 16), brassMat);
  hub.position.y = 0.88;
  group.add(hub);

  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 1.05, 10), bodyMat);
    leg.position.set(Math.sin(a) * 0.34, 0.45, Math.cos(a) * 0.34);
    leg.rotation.z = -Math.sin(a) * 0.35;
    leg.rotation.x = Math.cos(a) * 0.35;
    leg.castShadow = true;
    group.add(leg);
  }

  // 2. Projector housing
  const cameraBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.64, 1.15), bodyMat);
  cameraBody.position.y = 1.32;
  cameraBody.castShadow = true;
  group.add(cameraBody);

  // 3. Projection lens barrel
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.45, 24), brassMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 1.32, 0.78);
  group.add(barrel);

  const glassLens = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), lensMat);
  glassLens.scale.set(1, 1, 0.4);
  glassLens.position.set(0, 1.32, 0.99);
  group.add(glassLens);

  const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), beamMat);
  lamp.position.set(0, 1.32, 1.03);
  group.add(lamp);

  // 4-5. Dual rotating film reels
  const reel1 = new THREE.Group();
  reel1.position.set(0.16, 1.98, -0.25);
  const rDisc1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 28), brassMat);
  rDisc1.rotation.z = Math.PI / 2;
  const rHub1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 16), bodyMat);
  rHub1.rotation.z = Math.PI / 2;
  reel1.add(rDisc1, rHub1);
  group.add(reel1);

  const reel2 = reel1.clone();
  reel2.position.set(-0.16, 1.98, 0.32);
  group.add(reel2);

  const animate: ModelAnimator = (elapsed) => {
    group.rotation.y = Math.sin(elapsed * 0.45) * 0.45 + 0.35;
    reel1.rotation.x = elapsed * 2.2;
    reel2.rotation.x = elapsed * 2.2;
    beamMat.emissiveIntensity = 1.1 + Math.sin(elapsed * 5.0) * 0.35;
  };

  return { group, animate };
}

function buildMusicModel(): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x3b261d,
    roughness: 0.62,
    metalness: 0.08,
  });
  const vinylMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.16,
    metalness: 0.35,
    clearcoat: 1.0,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe6b450,
    roughness: 0.24,
    metalness: 0.92,
  });
  const labelMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.45,
    metalness: 0.1,
  });

  // 1. Turntable plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 1.7), walnutMat);
  plinth.position.y = 0.14;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // 2. Platter & Vinyl disc
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.08, 48), goldMat);
  platter.position.set(-0.18, 0.32, 0);
  group.add(platter);

  const vinylGroup = new THREE.Group();
  vinylGroup.position.set(-0.18, 0.375, 0);
  group.add(vinylGroup);

  const record = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.025, 48), vinylMat);
  vinylGroup.add(record);

  const centerLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 28), labelMat);
  vinylGroup.add(centerLabel);

  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.1, 12), goldMat);
  spindle.position.y = 0.04;
  vinylGroup.add(spindle);

  // 3. Tonearm pivot & arm
  const armBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 20), goldMat);
  armBase.position.set(0.76, 0.36, -0.52);
  group.add(armBase);

  const tonearm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.96, 12), goldMat);
  tonearm.rotation.x = Math.PI / 2;
  tonearm.rotation.z = 0.28;
  tonearm.position.set(0.62, 0.46, -0.08);
  group.add(tonearm);

  // 4. Floating acoustic eighth-note sculpture above
  const noteGroup = new THREE.Group();
  noteGroup.position.set(0, 1.45, 0);
  const noteHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 18), goldMat);
  noteHead.scale.set(1.25, 0.85, 0.9);
  noteHead.position.set(-0.15, 0, 0);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 12), goldMat);
  stem.position.set(0.05, 0.45, 0);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.06), goldMat);
  flag.position.set(0.24, 0.85, 0);
  flag.rotation.z = -0.3;
  noteGroup.add(noteHead, stem, flag);
  group.add(noteGroup);

  const animate: ModelAnimator = (elapsed) => {
    group.rotation.y = Math.sin(elapsed * 0.4) * 0.45;
    vinylGroup.rotation.y = -elapsed * 2.0;
    noteGroup.position.y = 1.45 + Math.sin(elapsed * 2.2) * 0.08;
    noteGroup.rotation.y = elapsed * 0.65;
  };

  return { group, animate };
}

function buildGamepadModel(): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    roughness: 0.28,
    metalness: 0.45,
    clearcoat: 0.8,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.78,
    metalness: 0.1,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.1,
    roughness: 0.2,
  });
  const btnMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.7,
    roughness: 0.25,
  });

  // 1. Display stand
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 0.16, 28), gripMat);
  stand.position.y = 0.08;
  stand.receiveShadow = true;
  group.add(stand);

  const controller = new THREE.Group();
  controller.position.y = 1.25;
  controller.rotation.x = -0.35;
  group.add(controller);

  // 2. Main body chassis
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 0.92), shellMat);
  body.castShadow = true;
  controller.add(body);

  // 3-4. Ergonomic side grips
  [-1, 1].forEach((side) => {
    const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.56, 8, 16), gripMat);
    grip.position.set(side * 0.82, -0.14, 0.28);
    grip.rotation.x = Math.PI / 3;
    grip.rotation.z = side * -0.22;
    grip.castShadow = true;
    controller.add(grip);
  });

  // 5-6. Dual analog thumbsticks
  [-0.36, 0.36].forEach((xPos, idx) => {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.14, 20), gripMat);
    stick.position.set(xPos, 0.23, idx === 0 ? 0.12 : 0.18);
    controller.add(stick);
  });

  // 7. D-Pad
  const dpadH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.1), accentMat);
  dpadH.position.set(-0.54, 0.2, -0.15);
  const dpadV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.32), accentMat);
  dpadV.position.set(-0.54, 0.2, -0.15);
  controller.add(dpadH, dpadV);

  // 8. 4 Face Buttons
  const offsets: [number, number][] = [
    [0, -0.13],
    [0.13, 0],
    [0, 0.13],
    [-0.13, 0],
  ];
  offsets.forEach(([ox, oz]) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16), btnMat);
    b.position.set(0.54 + ox, 0.2, -0.15 + oz);
    controller.add(b);
  });

  const animate: ModelAnimator = (elapsed) => {
    group.rotation.y = Math.sin(elapsed * 0.55) * 0.55;
    controller.position.y = 1.25 + Math.sin(elapsed * 2.0) * 0.06;
  };

  return { group, animate };
}

function buildFoodModel(): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const porcelainMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 0.9,
  });
  const silverMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.12,
    metalness: 0.96,
    clearcoat: 0.6,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.24,
    metalness: 0.9,
  });

  // 1. Dining pedestal base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.18, 36), porcelainMat);
  base.position.y = 0.09;
  base.receiveShadow = true;
  group.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.36, 24), goldMat);
  stem.position.y = 0.36;
  group.add(stem);

  // 2. Platter tray
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 0.92, 0.12, 48), porcelainMat);
  plate.position.y = 0.58;
  plate.castShadow = true;
  plate.receiveShadow = true;
  group.add(plate);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.21, 0.03, 12, 56), goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.63;
  group.add(rim);

  // 3. Silver Chef Cloche Dome (gently lifts & hovers!)
  const clocheGroup = new THREE.Group();
  clocheGroup.position.y = 0.64;
  group.add(clocheGroup);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.5),
    silverMat
  );
  dome.castShadow = true;
  clocheGroup.add(dome);

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 16), goldMat);
  knob.position.y = 1.02;
  clocheGroup.add(knob);

  const animate: ModelAnimator = (elapsed) => {
    group.rotation.y = elapsed * 0.3;
    clocheGroup.position.y = 0.64 + Math.max(0, Math.sin(elapsed * 1.4)) * 0.28;
  };

  return { group, animate };
}

function buildAnimalModel(): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x1e2636,
    roughness: 0.74,
    metalness: 0.18,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xc98a4b,
    roughness: 0.32,
    metalness: 0.88,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.24,
    metalness: 0.92,
  });

  // 1. Museum plinth
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.08, 0.26, 24), stoneMat);
  plinth.position.y = 0.13;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // 2. Geometric low-poly stag / lion crest sculpture
  const neck = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.15, 6), bronzeMat);
  neck.position.y = 0.82;
  neck.castShadow = true;
  group.add(neck);

  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), bronzeMat);
  head.position.set(0, 1.48, 0.12);
  head.scale.set(0.88, 1.05, 1.22);
  head.castShadow = true;
  group.add(head);

  // 3-4. Sculpted golden antlers / crown horns
  [-1, 1].forEach((side) => {
    const hornMain = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.82, 8), goldMat);
    hornMain.position.set(side * 0.36, 2.02, -0.02);
    hornMain.rotation.z = side * -0.45;
    hornMain.castShadow = true;
    group.add(hornMain);

    const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.42, 8), goldMat);
    tine.position.set(side * 0.54, 2.15, 0.1);
    tine.rotation.z = side * -0.95;
    group.add(tine);
  });

  // 5. Orbital wildlife ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.022, 10, 56), goldMat);
  ring.position.y = 1.42;
  ring.rotation.x = Math.PI / 3;
  group.add(ring);

  const animate: ModelAnimator = (elapsed) => {
    group.rotation.y = elapsed * 0.3;
    ring.rotation.z = elapsed * 0.55;
  };

  return { group, animate };
}

function buildReligionModel(): { group: THREE.Group; animate: ModelAnimator } {
  const group = new THREE.Group();

  const limestoneMat = new THREE.MeshStandardMaterial({
    color: 0xe5dfd3,
    roughness: 0.72,
    metalness: 0.04,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xeab308,
    roughness: 0.22,
    metalness: 0.92,
    clearcoat: 0.8,
  });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });

  // 1. Stepped sanctuary base
  const step = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.2, 8), limestoneMat);
  step.position.y = 0.1;
  step.receiveShadow = true;
  step.castShadow = true;
  group.add(step);

  // 2. Octagonal colonnade drum
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.94, 0.92, 8), limestoneMat);
  drum.position.y = 0.66;
  drum.castShadow = true;
  group.add(drum);

  // 3. Golden dome cupola
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.86, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.54),
    goldMat
  );
  dome.position.y = 1.12;
  dome.castShadow = true;
  group.add(dome);

  // 4. Finial spire & glowing lantern core
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.55, 12), goldMat);
  spire.position.y = 2.22;
  group.add(spire);

  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.028, 12, 56), lanternGlowMat);
  haloRing.position.y = 1.35;
  haloRing.rotation.x = Math.PI / 2.3;
  group.add(haloRing);

  const animate: ModelAnimator = (elapsed) => {
    group.rotation.y = elapsed * 0.22;
    haloRing.rotation.y = elapsed * 0.45;
    lanternGlowMat.emissiveIntensity = 1.0 + Math.sin(elapsed * 2.5) * 0.35;
  };

  return { group, animate };
}

export function createHeroModel(
  type: ModelType,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): { group: THREE.Group; animate: ModelAnimator } {
  switch (type) {
    case 'skyscraper':
      return buildSkyscraperModel();
    case 'saturn':
      return buildSaturnModel(maxAnisotropy);
    case 'barometer':
      return buildBarometerModel(maxAnisotropy, isSoftwareGl);
    case 'globe':
      return buildGlobeModel(maxAnisotropy);
    case 'lander':
      return buildLanderModel();
    case 'mercury':
      return buildMercuryModel(isSoftwareGl);
    case 'temple':
      return buildTempleModel();
    case 'trophy':
      return buildTrophyModel();
    case 'cinema':
      return buildCinemaModel();
    case 'music':
      return buildMusicModel();
    case 'gamepad':
      return buildGamepadModel();
    case 'food':
      return buildFoodModel();
    case 'animal':
      return buildAnimalModel();
    case 'religion':
      return buildReligionModel();
    case 'compass':
    default:
      return buildCompassModel(isSoftwareGl);
  }
}
