import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createHeroModel, disposeObject3D, type ModelAnimator, type ModelType } from './proceduralModels';

export type QuizPhase = 'welcome' | 'question' | 'suspense' | 'reveal' | 'summary';

export interface QuizStage3DProps {
  phase: QuizPhase;
  modelType: ModelType;
  options: string[];
  correctIndex: number;
  selectedIndex: number | null;
  eliminatedIndices?: number[];
  timeRemaining: number;
  totalTime: number;
  questionKey: string;
  webglLostTitle?: string;
  webglLostBody?: string;
  onSelectPodium: (index: number) => void;
}

interface PodiumUnit {
  index: number;
  group: THREE.Group;
  bodyMesh: THREE.Mesh;
  trimMat: THREE.MeshStandardMaterial;
  plaqueMat: THREE.MeshStandardMaterial;
  plaqueTex: THREE.CanvasTexture;
  hitBox: THREE.Mesh;
  basePos: THREE.Vector3;
  targetY: number;
  targetScale: number;
  active: boolean;
}

const LETTERS = ['A', 'B', 'C', 'D'];

// Pre-allocated math helpers outside render loop (zero GC)
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 1.2, 0);
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _pointer = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function drawPodiumPlaque(
  canvas: HTMLCanvasElement,
  letter: string,
  label: string,
  accentHex: string
) {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  // Dark metallic plaque background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#182133');
  bg.addColorStop(1, '#0d131f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Crisp border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Letter
  ctx.fillStyle = accentHex;
  ctx.font = '800 132px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, w / 2, h * 0.42);

  // Subtle divider
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(48, h * 0.68, w - 96, 3);

  // Option label truncated neatly
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  const maxChars = 16;
  const text = label.length > maxChars ? `${label.slice(0, maxChars - 1)}…` : label;
  ctx.fillText(text, w / 2, h * 0.82);
}

export function QuizStage3D({
  phase,
  modelType,
  options,
  correctIndex,
  selectedIndex,
  eliminatedIndices = [],
  timeRemaining,
  totalTime,
  questionKey,
  webglLostTitle = 'Escena 3D pausada',
  webglLostBody = 'El contexto gráfico WebGL se está recuperando. Puedes continuar respondiendo con normalidad.',
  onSelectPodium,
}: QuizStage3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Latest props synced to mutable ref so Three.js scene never tears down on UI state changes
  const stateRef = useRef({
    phase,
    modelType,
    options,
    correctIndex,
    selectedIndex,
    eliminatedIndices,
    timeRemaining,
    totalTime,
    questionKey,
    onSelectPodium,
  });
  stateRef.current = {
    phase,
    modelType,
    options,
    correctIndex,
    selectedIndex,
    eliminatedIndices,
    timeRemaining,
    totalTime,
    questionKey,
    onSelectPodium,
  };

  // Trigger model swap only when questionKey or modelType changes
  const modelSwitchRef = useRef<((type: ModelType, opts: string[]) => void) | null>(null);
  const podiumLayoutRef = useRef<((opts: string[]) => void) | null>(null);
  const particleTriggerRef = useRef<((pos: THREE.Vector3, isWin: boolean) => void) | null>(null);

  useEffect(() => {
    modelSwitchRef.current?.(modelType, stateRef.current.options);
  }, [modelType, questionKey]);

  useEffect(() => {
    podiumLayoutRef.current?.(options);
  }, [options]);

  useEffect(() => {
    if (phase === 'reveal') {
      const angleStep = Math.PI * 0.68;
      const count = Math.max(options.length, 3);
      const startAngle = -angleStep / 2;
      const step = count > 1 ? angleStep / (count - 1) : 0;
      const a = startAngle + correctIndex * step;
      const r = 4.4;
      const targetPos = new THREE.Vector3(Math.sin(a) * r, 2.3, -Math.cos(a) * r + 0.9);
      const isWin = selectedIndex === correctIndex;
      particleTriggerRef.current?.(targetPos, isWin);
    }
  }, [phase, correctIndex, selectedIndex, options.length]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

    // Scene & Fog
    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(0x0b0f17);
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(0x0b0f17, 0.032);

    // Procedural Studio IBL
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Camera
    const aspect = container.clientWidth / Math.max(1, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(44, aspect, 0.1, 80);
    camera.position.set(0, 4.4, 9.8);
    camera.lookAt(_currentLook);

    // Three-point Studio Lighting + Reveal SpotLight
    const hemiLight = new THREE.HemisphereLight(0x88b4ff, 0x161a26, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.0);
    keyLight.position.set(6, 11, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 30;
    const d = 9;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4f9cf9, 0.85);
    rimLight.position.set(-6, 6, -8);
    scene.add(rimLight);

    const revealSpot = new THREE.SpotLight(0x10b981, 0, 20, Math.PI / 7, 0.55, 1.5);
    revealSpot.position.set(0, 9.5, 2.5);
    scene.add(revealSpot);
    scene.add(revealSpot.target);

    // Studio Architecture Stage
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Main dark obsidian studio floor
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x101622,
      roughness: 0.42,
      metalness: 0.35,
    });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(18, 18, 0.2, 64), floorMat);
    floor.position.y = -0.1;
    floor.receiveShadow = true;
    stageGroup.add(floor);

    // Brushed metallic outer stage rings (offset Y >= 0.02 to avoid z-fighting)
    const metalRingMat = new THREE.MeshPhysicalMaterial({
      color: 0x334155,
      roughness: 0.24,
      metalness: 0.9,
      anisotropy: 0.75,
    });
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(5.6, 5.85, 72), metalRingMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.02;
    stageGroup.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.RingGeometry(2.45, 2.55, 64), metalRingMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.02;
    stageGroup.add(innerRing);

    // Architectural studio perimeter pillars (InstancedMesh)
    const pillarCount = 16;
    const pillarGeo = new THREE.BoxGeometry(0.32, 6.2, 0.32);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x1a2233,
      roughness: 0.5,
      metalness: 0.65,
    });
    const pillars = new THREE.InstancedMesh(pillarGeo, pillarMat, pillarCount);
    for (let i = 0; i < pillarCount; i++) {
      const angle = (i / pillarCount) * Math.PI * 2;
      const rad = 11.8;
      _dummy.position.set(Math.cos(angle) * rad, 3.1, Math.sin(angle) * rad);
      _dummy.rotation.set(0, -angle, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      pillars.setMatrixAt(i, _dummy.matrix);
    }
    pillars.computeBoundingSphere();
    stageGroup.add(pillars);

    // Central Pedestal (multi-part)
    const plinthGroup = new THREE.Group();
    stageGroup.add(plinthGroup);

    const plinthBaseMat = new THREE.MeshStandardMaterial({
      color: 0x171f2e,
      roughness: 0.55,
      metalness: 0.45,
    });
    const plinthTopMat = new THREE.MeshPhysicalMaterial({
      color: 0x263147,
      roughness: 0.2,
      metalness: 0.85,
      clearcoat: 0.8,
    });
    const plinthGlowMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.8,
      roughness: 0.3,
    });

    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.95, 0.22, 40), plinthBaseMat);
    pBase.position.y = 0.11;
    pBase.receiveShadow = true;
    pBase.castShadow = true;
    plinthGroup.add(pBase);

    const pNeck = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.56, 0.24, 40), plinthTopMat);
    pNeck.position.y = 0.34;
    pNeck.receiveShadow = true;
    pNeck.castShadow = true;
    plinthGroup.add(pNeck);

    const pTrim = new THREE.Mesh(new THREE.TorusGeometry(1.44, 0.028, 12, 64), plinthGlowMat);
    pTrim.rotation.x = Math.PI / 2;
    pTrim.position.y = 0.455;
    plinthGroup.add(pTrim);

    // 3D Countdown Segmented Ring around central pedestal (InstancedMesh)
    const segCount = 36;
    const segGeo = new THREE.BoxGeometry(0.16, 0.05, 0.26);
    const segMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.3,
      metalness: 0.5,
      emissive: 0x222222,
    });
    const timerSegments = new THREE.InstancedMesh(segGeo, segMat, segCount);
    timerSegments.frustumCulled = false;
    stageGroup.add(timerSegments);

    // Hero Model Container seated flush on central pedestal top (y = 0.46)
    const heroAnchor = new THREE.Group();
    heroAnchor.position.y = 0.46;
    scene.add(heroAnchor);

    let currentHeroGroup: THREE.Group | null = null;
    let currentHeroAnimate: ModelAnimator | null = null;
    let modelIntroProgress = 1;

    // 4 Interactive 3D Answer Monoliths
    const podiums: PodiumUnit[] = [];
    const hitTargets: THREE.Mesh[] = [];
    const podiumBaseGeo = new THREE.BoxGeometry(1.38, 0.24, 1.05);
    const podiumBodyGeo = new THREE.BoxGeometry(1.12, 1.55, 0.78);
    const podiumTrimGeo = new THREE.BoxGeometry(1.18, 0.08, 0.84);
    const plaqueGeo = new THREE.PlaneGeometry(0.92, 0.92);
    const hitGeo = new THREE.BoxGeometry(1.45, 2.1, 1.15);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    for (let i = 0; i < 4; i++) {
      const pGroup = new THREE.Group();
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x161e2e,
        roughness: 0.6,
        metalness: 0.35,
      });
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: 0x1e293b,
        roughness: 0.32,
        metalness: 0.75,
        clearcoat: 0.4,
      });
      const trimMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.6,
      });

      const plaqueCanvas = document.createElement('canvas');
      plaqueCanvas.width = 256;
      plaqueCanvas.height = 256;
      drawPodiumPlaque(plaqueCanvas, LETTERS[i], `Opción ${LETTERS[i]}`, '#f59e0b');
      const plaqueTex = new THREE.CanvasTexture(plaqueCanvas);
      plaqueTex.colorSpace = THREE.SRGBColorSpace;
      plaqueTex.anisotropy = maxAnisotropy;

      const plaqueMat = new THREE.MeshStandardMaterial({
        map: plaqueTex,
        roughness: 0.35,
        metalness: 0.15,
        emissive: 0x111827,
        emissiveIntensity: 0.35,
      });

      const baseMesh = new THREE.Mesh(podiumBaseGeo, baseMat);
      baseMesh.position.y = 0.12;
      baseMesh.castShadow = true;
      baseMesh.receiveShadow = true;
      pGroup.add(baseMesh);

      const bodyMesh = new THREE.Mesh(podiumBodyGeo, bodyMat);
      bodyMesh.position.y = 0.24 + 0.775;
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      pGroup.add(bodyMesh);

      const topTrim = new THREE.Mesh(podiumTrimGeo, trimMat);
      topTrim.position.y = 0.24 + 1.55 + 0.04;
      pGroup.add(topTrim);

      const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaqueMesh.position.set(0, 1.05, 0.398);
      pGroup.add(plaqueMesh);

      const hitBox = new THREE.Mesh(hitGeo, hitMat);
      hitBox.position.y = 1.05;
      hitBox.layers.set(1);
      hitBox.userData.podiumIndex = i;
      pGroup.add(hitBox);
      hitTargets.push(hitBox);

      scene.add(pGroup);

      podiums.push({
        index: i,
        group: pGroup,
        bodyMesh,
        trimMat,
        plaqueMat,
        plaqueTex,
        hitBox,
        basePos: new THREE.Vector3(),
        targetY: 0,
        targetScale: 1,
        active: true,
      });
    }

    const layoutPodiums = (opts: string[]) => {
      const activeCount = Math.min(4, Math.max(1, opts.length));
      const arcSpan = activeCount === 3 ? Math.PI * 0.56 : Math.PI * 0.7;
      const startAngle = -arcSpan / 2;
      const step = activeCount > 1 ? arcSpan / (activeCount - 1) : 0;
      const radius = 4.45;

      podiums.forEach((p, idx) => {
        if (idx < activeCount) {
          p.active = true;
          const a = startAngle + idx * step;
          const x = Math.sin(a) * radius;
          const z = -Math.cos(a) * radius + 0.9;
          p.basePos.set(x, 0, z);
          p.group.position.set(x, p.group.position.y, z);
          p.group.lookAt(0, p.group.position.y, 4.8);
          p.hitBox.layers.set(1);

          const canvas = p.plaqueTex.image as HTMLCanvasElement;
          drawPodiumPlaque(canvas, LETTERS[idx], opts[idx] || '', '#f59e0b');
          p.plaqueTex.needsUpdate = true;
        } else {
          p.active = false;
          p.hitBox.layers.set(2);
        }
      });
    };

    const switchHeroModel = (type: ModelType, opts: string[]) => {
      if (currentHeroGroup) {
        heroAnchor.remove(currentHeroGroup);
        disposeObject3D(currentHeroGroup);
        currentHeroGroup = null;
        currentHeroAnimate = null;
      }

      const built = createHeroModel(type, maxAnisotropy, isSoftwareGl);
      currentHeroGroup = built.group;
      currentHeroAnimate = built.animate;
      heroAnchor.add(currentHeroGroup);
      heroAnchor.scale.setScalar(0.05);
      modelIntroProgress = 0;

      layoutPodiums(opts);
    };

    modelSwitchRef.current = switchHeroModel;
    podiumLayoutRef.current = layoutPodiums;
    switchHeroModel(stateRef.current.modelType, stateRef.current.options);

    // Celebration Particles System (Points)
    const particleCount = 72;
    const pPositions = new Float32Array(particleCount * 3);
    const pVelocities = new Float32Array(particleCount * 3);
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x34d399,
      size: 0.16,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    particles.frustumCulled = false;
    scene.add(particles);

    let particleLife = 0;
    particleTriggerRef.current = (origin: THREE.Vector3, isWin: boolean) => {
      pMat.color.setHex(isWin ? 0x34d399 : 0xfbbf24);
      const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        posAttr.setXYZ(i, origin.x, origin.y, origin.z);
        const theta = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 2.8;
        pVelocities[i * 3] = Math.cos(theta) * speed * 0.65;
        pVelocities[i * 3 + 1] = 2.2 + Math.random() * 3.5;
        pVelocities[i * 3 + 2] = Math.sin(theta) * speed * 0.65;
      }
      posAttr.needsUpdate = true;
      particleLife = 1.0;
    };

    // Raycasting & Touch/Pointer Orbit Inspection
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let hoveredIdx: number | null = null;
    let isDragging = false;
    let downX = 0;
    let downY = 0;
    let totalMove = 0;
    let dragYaw = 0;
    let dragPitch = 0;
    let lastRaycastTime = 0;

    const updatePointerNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      downX = e.clientX;
      downY = e.clientY;
      totalMove = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - downX;
        const dy = e.clientY - downY;
        totalMove += Math.hypot(dx, dy);
        downX = e.clientX;
        downY = e.clientY;
        dragYaw = THREE.MathUtils.clamp(dragYaw - dx * 0.0055, -0.75, 0.75);
        dragPitch = THREE.MathUtils.clamp(dragPitch + dy * 0.004, -0.35, 0.45);
        return;
      }

      // Throttled hover raycast on desktop
      const now = performance.now();
      if (now - lastRaycastTime < 55) return;
      lastRaycastTime = now;

      if (stateRef.current.phase !== 'question') {
        if (hoveredIdx !== null) {
          hoveredIdx = null;
          renderer.domElement.style.cursor = 'grab';
        }
        return;
      }

      updatePointerNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.podiumIndex as number;
        if (!stateRef.current.eliminatedIndices.includes(idx)) {
          hoveredIdx = idx;
          renderer.domElement.style.cursor = 'pointer';
        } else {
          hoveredIdx = null;
          renderer.domElement.style.cursor = 'grab';
        }
      } else {
        hoveredIdx = null;
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;

      // Tap / Click on a 3D podium when movement < 12px
      if (totalMove < 12 && stateRef.current.phase === 'question') {
        updatePointerNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(_pointer, camera);
        const hits = raycaster.intersectObjects(hitTargets, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.podiumIndex as number;
          if (
            idx < stateRef.current.options.length &&
            !stateRef.current.eliminatedIndices.includes(idx)
          ) {
            stateRef.current.onSelectPodium(idx);
          }
        }
      }
    };

    const canvasEl = renderer.domElement;
    canvasEl.style.cursor = 'grab';
    canvasEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // Context Loss Handling
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);

    // Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      // Slightly widen FOV on narrow portrait Android viewports so all 4 podiums frame nicely
      camera.fov = w < h ? 54 : 44;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Pre-warm shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Track last reveal plaque state to update plaque canvas only on state transition
    let lastVisualKey = '';

    // Animation Loop
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      // 1. Model intro scale-in and live animation
      if (modelIntroProgress < 1) {
        modelIntroProgress = Math.min(1, modelIntroProgress + delta * 3.2);
        const eased = 1 - Math.pow(1 - modelIntroProgress, 3);
        heroAnchor.scale.setScalar(0.05 + eased * 0.95);
      }
      currentHeroAnimate?.(elapsed, delta);

      // 2. Smoothly decay manual drag offset when not dragging
      if (!isDragging) {
        dragYaw = THREE.MathUtils.damp(dragYaw, 0, 2.2, delta);
        dragPitch = THREE.MathUtils.damp(dragPitch, 0, 2.2, delta);
      }

      // 3. Countdown 3D segmented ring
      const ratio = st.totalTime > 0 ? THREE.MathUtils.clamp(st.timeRemaining / st.totalTime, 0, 1) : 1;
      const urgent = st.phase === 'question' && st.timeRemaining <= 3 && st.timeRemaining > 0;

      for (let i = 0; i < segCount; i++) {
        const angle = (i / segCount) * Math.PI * 2 - Math.PI / 2;
        const radius = 2.12;
        const segThreshold = (i + 1) / segCount;
        const lit = st.phase === 'welcome' ? true : segThreshold <= ratio + 0.01;

        _dummy.position.set(Math.cos(angle) * radius, 0.035, Math.sin(angle) * radius);
        _dummy.rotation.set(0, -angle, 0);
        const scaleY = lit ? (urgent ? 1.45 : 1.0) : 0.35;
        _dummy.scale.set(1, scaleY, lit ? 1 : 0.6);
        _dummy.updateMatrix();
        timerSegments.setMatrixAt(i, _dummy.matrix);

        if (!lit) {
          _color.setHex(0x1e293b);
        } else if (st.phase === 'suspense') {
          _color.setHex(0xf97316);
        } else if (st.phase === 'reveal') {
          _color.setHex(st.selectedIndex === st.correctIndex ? 0x10b981 : 0xf59e0b);
        } else if (urgent) {
          _color.setHex(0xef4444);
        } else if (ratio < 0.5) {
          _color.setHex(0xf59e0b);
        } else {
          _color.setHex(0x38bdf8);
        }
        timerSegments.setColorAt(i, _color);
      }
      timerSegments.instanceMatrix.needsUpdate = true;
      if (timerSegments.instanceColor) timerSegments.instanceColor.needsUpdate = true;

      // Central plinth trim color
      if (st.phase === 'suspense') {
        plinthGlowMat.color.setHex(0xf97316);
        plinthGlowMat.emissive.setHex(0xf97316);
      } else if (st.phase === 'reveal') {
        plinthGlowMat.color.setHex(st.selectedIndex === st.correctIndex ? 0x10b981 : 0xf59e0b);
        plinthGlowMat.emissive.setHex(st.selectedIndex === st.correctIndex ? 0x10b981 : 0xf59e0b);
      } else if (urgent) {
        plinthGlowMat.color.setHex(0xef4444);
        plinthGlowMat.emissive.setHex(0xef4444);
      } else {
        plinthGlowMat.color.setHex(0xf59e0b);
        plinthGlowMat.emissive.setHex(0xf59e0b);
      }

      // 4. Update Answer Podiums (elevation, colors, plaques)
      const elimKey = st.eliminatedIndices.join(',');
      const visualKey = `${st.questionKey}-${st.phase}-${st.selectedIndex}-${elimKey}`;
      const needsPlaqueRedraw = visualKey !== lastVisualKey;
      if (needsPlaqueRedraw) {
        lastVisualKey = visualKey;
      }

      podiums.forEach((p, idx) => {
        if (!p.active) {
          p.group.position.y = THREE.MathUtils.damp(p.group.position.y, -2.2, 6, delta);
          p.group.visible = p.group.position.y > -2.0;
          return;
        }
        p.group.visible = true;

        const isEliminated = st.eliminatedIndices.includes(idx);
        let targetY = 0;
        let emissiveHex = 0xf59e0b;
        let emissiveInt = 0.28;
        let accentHex = '#f59e0b';

        if (st.phase === 'suspense') {
          if (idx === st.selectedIndex) {
            targetY = 0.44 + Math.sin(elapsed * 7.5) * 0.03;
            emissiveHex = 0xf97316;
            emissiveInt = 1.25;
            accentHex = '#fb923c';
          } else {
            targetY = -0.22;
            emissiveHex = 0x334155;
            emissiveInt = 0.1;
            accentHex = '#475569';
          }
        } else if (st.phase === 'reveal') {
          if (idx === st.correctIndex) {
            targetY = 0.78 + Math.sin(elapsed * 3.0) * 0.05;
            emissiveHex = 0x10b981;
            emissiveInt = 1.4;
            accentHex = '#10b981';
          } else if (idx === st.selectedIndex) {
            targetY = -0.22;
            emissiveHex = 0xef4444;
            emissiveInt = 0.9;
            accentHex = '#ef4444';
          } else {
            targetY = -0.28;
            emissiveHex = 0x334155;
            emissiveInt = 0.1;
            accentHex = '#475569';
          }
        } else if (st.phase === 'question') {
          if (isEliminated) {
            targetY = -0.34;
            emissiveHex = 0x1e293b;
            emissiveInt = 0.06;
            accentHex = '#334155';
          } else if (hoveredIdx === idx) {
            targetY = 0.2;
            emissiveHex = 0xfbbf24;
            emissiveInt = 0.85;
            accentHex = '#fbbf24';
          } else {
            targetY = Math.sin(elapsed * 1.5 + idx * 0.9) * 0.03;
          }
        }

        p.group.position.y = THREE.MathUtils.damp(p.group.position.y, targetY, 6.5, delta);
        p.trimMat.color.setHex(emissiveHex);
        p.trimMat.emissive.setHex(emissiveHex);
        p.trimMat.emissiveIntensity = THREE.MathUtils.damp(
          p.trimMat.emissiveIntensity,
          emissiveInt,
          6,
          delta
        );

        if (needsPlaqueRedraw) {
          const canvas = p.plaqueTex.image as HTMLCanvasElement;
          drawPodiumPlaque(canvas, LETTERS[idx], st.options[idx] || '', accentHex);
          p.plaqueTex.needsUpdate = true;
        }
      });

      // 5. Smooth Camera Choreography + Reveal Spotlight
      const isPortrait = camera.aspect < 0.9;
      if (st.phase === 'welcome') {
        const orbitAngle = elapsed * 0.24 + dragYaw;
        _camTargetPos.set(
          Math.sin(orbitAngle) * (isPortrait ? 10.4 : 8.8),
          4.1 + dragPitch * 2.2,
          Math.cos(orbitAngle) * (isPortrait ? 10.4 : 8.8)
        );
        _camTargetLook.set(0, 1.0, 0);
        revealSpot.intensity = THREE.MathUtils.damp(revealSpot.intensity, 0, 5, delta);
      } else if (st.phase === 'suspense') {
        const pickPodium = st.selectedIndex !== null ? podiums[st.selectedIndex] : null;
        const sx = pickPodium ? pickPodium.basePos.x : 0;
        const sz = pickPodium ? pickPodium.basePos.z : -3.5;

        _camTargetPos.set(
          sx * 0.42 + Math.sin(dragYaw) * 2.5,
          isPortrait ? 3.5 : 3.3 + dragPitch * 1.6,
          (isPortrait ? 8.4 : 7.3) + sz * 0.1
        );
        _camTargetLook.set(sx * 0.52, isPortrait ? 0.55 : 1.0, sz * 0.52);

        revealSpot.target.position.set(sx, 1.2, sz);
        revealSpot.color.setHex(0xf97316);
        revealSpot.intensity = THREE.MathUtils.damp(revealSpot.intensity, 22, 6, delta);
      } else if (st.phase === 'reveal') {
        const winPodium = podiums[st.correctIndex];
        const wx = winPodium ? winPodium.basePos.x : 0;
        const wz = winPodium ? winPodium.basePos.z : -3.5;

        _camTargetPos.set(
          wx * 0.52 + Math.sin(dragYaw) * 3.0,
          isPortrait ? 3.55 : 3.25 + dragPitch * 1.8,
          (isPortrait ? 8.2 : 7.1) + wz * 0.12
        );
        _camTargetLook.set(wx * 0.65, isPortrait ? 0.55 : 1.05, wz * 0.65);

        revealSpot.target.position.set(wx, 1.2, wz);
        revealSpot.color.setHex(0x10b981);
        revealSpot.intensity = THREE.MathUtils.damp(revealSpot.intensity, 28, 5, delta);
      } else if (st.phase === 'summary') {
        const orbitAngle = elapsed * 0.18 + dragYaw;
        _camTargetPos.set(Math.sin(orbitAngle) * 10.2, 5.1, Math.cos(orbitAngle) * 10.2);
        _camTargetLook.set(0, 1.1, 0);
        revealSpot.intensity = THREE.MathUtils.damp(revealSpot.intensity, 0, 5, delta);
      } else {
        // Active question (push in gently during urgent last 3 seconds)
        const zoomZ = urgent ? (isPortrait ? 9.2 : 7.8) : isPortrait ? 10.2 : 8.7;
        const camY = urgent ? 3.35 : 3.75;
        _camTargetPos.set(
          Math.sin(dragYaw) * 5.2 + Math.sin(elapsed * 0.35) * 0.45,
          camY + dragPitch * 2.0,
          Math.cos(dragYaw) * zoomZ
        );
        // Aim slightly lower on portrait so 3D centerpiece sits cleanly above mobile bottom dock
        _camTargetLook.set(0, isPortrait ? 0.35 : 0.85, -0.5);
        revealSpot.intensity = THREE.MathUtils.damp(revealSpot.intensity, 0, 6, delta);
      }

      const camLambda = st.phase === 'reveal' || st.phase === 'suspense' ? 4.4 : 3.4;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, camLambda, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, camLambda, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, camLambda, delta);

      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _camTargetLook.x, camLambda, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _camTargetLook.y, camLambda, delta);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _camTargetLook.z, camLambda, delta);
      camera.lookAt(_currentLook);

      // 6. Celebration Particles Update
      if (particleLife > 0) {
        particleLife = Math.max(0, particleLife - delta * 0.72);
        pMat.opacity = particleLife;
        const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          const ix = i * 3;
          pVelocities[ix + 1] -= 5.4 * delta;
          posAttr.array[ix] += pVelocities[ix] * delta;
          posAttr.array[ix + 1] = Math.max(0.1, posAttr.array[ix + 1] + pVelocities[ix + 1] * delta);
          posAttr.array[ix + 2] += pVelocities[ix + 2] * delta;
        }
        posAttr.needsUpdate = true;
      } else {
        pMat.opacity = 0;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();

      canvasEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);

      if (currentHeroGroup) {
        disposeObject3D(currentHeroGroup);
      }
      disposeObject3D(scene);
      envTex.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />
      {contextLost && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0b0f17]/95 p-6 text-center">
          <div className="max-w-sm rounded-2xl border border-white/10 bg-slate-900 p-6">
            <h2 className="font-display text-lg font-semibold text-white">
              {webglLostTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              {webglLostBody}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
