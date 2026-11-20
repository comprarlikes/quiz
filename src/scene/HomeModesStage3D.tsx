import { useEffect, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createHeroModel,
  disposeObject3D,
  type ModelAnimator,
  type ModelType,
} from './proceduralModels';

export type GameModeId = 'classic' | 'blitz' | 'showcase' | 'mixed';

export interface HomeModeConfig {
  id: GameModeId;
  modelType: ModelType;
  camPos: [number, number, number];
  lookOffsetY: number;
}

export const HOME_MODE_CONFIGS: HomeModeConfig[] = [
  {
    id: 'classic',
    modelType: 'skyscraper',
    camPos: [3.2, 2.2, 4.4],
    lookOffsetY: 0,
  },
  {
    id: 'blitz',
    modelType: 'barometer',
    camPos: [2.3, 1.5, 3.6],
    lookOffsetY: 0,
  },
  {
    id: 'showcase',
    modelType: 'cinema',
    camPos: [2.7, 1.8, 3.9],
    lookOffsetY: 0,
  },
  {
    id: 'mixed',
    modelType: 'trophy',
    camPos: [2.6, 1.7, 3.8],
    lookOffsetY: 0,
  },
];

interface HomeModesStage3DProps {
  slotRefs: RefObject<Record<GameModeId, HTMLDivElement | null>>;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
}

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

export function HomeModesStage3D({
  slotRefs,
  scrollContainerRef,
}: HomeModesStage3DProps) {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const isSoftwareGl = detectSoftwareGl();

    // Transparent WebGLRenderer shared across all 4 backgroundless mode scenarios
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.setScissorTest(true);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.pointerEvents = 'none';
    host.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    interface ModeSceneEntry {
      id: GameModeId;
      scene: THREE.Scene;
      camera: THREE.PerspectiveCamera;
      animate: ModelAnimator;
    }

    const entries: ModeSceneEntry[] = HOME_MODE_CONFIGS.map((cfg) => {
      const scene = new THREE.Scene();
      // Strictly backgroundless: no background, no floor, no fog
      scene.background = null;
      scene.environment = envTex;

      const hemi = new THREE.HemisphereLight(0x9ec5ff, 0x1e293b, 0.85);
      scene.add(hemi);

      const key = new THREE.DirectionalLight(0xfff1dc, 2.0);
      key.position.set(4, 7, 5);
      scene.add(key);

      const rim = new THREE.DirectionalLight(0x38bdf8, 0.95);
      rim.position.set(-5, 3, -5);
      scene.add(rim);

      const built = createHeroModel(cfg.modelType, maxAnisotropy, isSoftwareGl);
      const box = new THREE.Box3().setFromObject(built.group);
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);

      // Center model vertically around y = 0 so it sits cleanly inside card viewport
      built.group.position.y -= center.y;
      scene.add(built.group);

      // Locked static camera (zero mouse/touch orbit or drag interaction)
      const camera = new THREE.PerspectiveCamera(38, 1.5, 0.1, 40);
      const maxDim = Math.max(size.x, size.y, size.z, 1.8);
      const distScale = maxDim / 2.2;
      camera.position.set(
        cfg.camPos[0] * distScale,
        cfg.camPos[1] * distScale,
        cfg.camPos[2] * distScale
      );
      camera.lookAt(0, cfg.lookOffsetY, 0);

      return {
        id: cfg.id,
        scene,
        camera,
        animate: built.animate,
      };
    });

    const handleResize = () => {
      if (!host) return;
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
    };
    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(host);

    if (!isSoftwareGl) {
      for (const entry of entries) {
        renderer.compile(entry.scene, entry.camera);
      }
    }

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

      const hostRect = renderer.domElement.getBoundingClientRect();
      const scrollRect = scrollContainerRef.current?.getBoundingClientRect() ?? hostRect;
      const slots = slotRefs.current;

      // Clear full transparent buffer once before scissored passes
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.setScissorTest(true);

      for (const entry of entries) {
        // Keep internal model animations running continuously
        entry.animate(elapsed, delta);

        const slotEl = slots?.[entry.id];
        if (!slotEl || hostRect.width <= 0 || hostRect.height <= 0) continue;

        const rect = slotEl.getBoundingClientRect();
        if (rect.width <= 4 || rect.height <= 4) continue;

        // Clip scissor cleanly to visible scroll region so models never overlap header
        const visLeft = Math.max(rect.left, scrollRect.left, hostRect.left);
        const visRight = Math.min(rect.right, scrollRect.right, hostRect.right);
        const visTop = Math.max(rect.top, scrollRect.top, hostRect.top);
        const visBottom = Math.min(rect.bottom, scrollRect.bottom, hostRect.bottom);

        const scissorW = visRight - visLeft;
        const scissorH = visBottom - visTop;
        if (scissorW <= 2 || scissorH <= 2) continue;

        const vpX = rect.left - hostRect.left;
        const vpY = hostRect.bottom - rect.bottom;
        const scX = visLeft - hostRect.left;
        const scY = hostRect.bottom - visBottom;

        const nextAspect = rect.width / rect.height;
        if (Math.abs(entry.camera.aspect - nextAspect) > 0.01) {
          entry.camera.aspect = nextAspect;
          entry.camera.updateProjectionMatrix();
        }

        renderer.setViewport(vpX, vpY, rect.width, rect.height);
        renderer.setScissor(scX, scY, scissorW, scissorH);
        renderer.render(entry.scene, entry.camera);
      }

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
      for (const entry of entries) {
        disposeObject3D(entry.scene);
      }
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [slotRefs, scrollContainerRef]);

  return (
    <div
      ref={canvasHostRef}
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      aria-hidden="true"
    />
  );
}
