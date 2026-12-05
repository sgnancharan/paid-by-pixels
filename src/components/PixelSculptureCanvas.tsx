import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import type { RenderQualityProfile } from '../lib/webgl';

interface PixelSculptureCanvasProps {
  readonly quality: RenderQualityProfile;
  readonly scrollProgressRef: MutableRefObject<number>;
  readonly pointerRef: MutableRefObject<{ x: number; y: number }>;
  readonly onContextError: () => void;
}

function createCheckerTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#edece5';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#171715';
    const step = size / 4;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        if ((x + y) % 2 === 0) {
          ctx.fillRect(x * step, y * step, step, step);
        }
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  return texture;
}

function createRightFaceTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#42423a');
    grad.addColorStop(1, '#171715');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#f1efe6';
    ctx.fillRect(0, 0, size * 0.25, size);

    ctx.fillStyle = '#d5ff3f';
    ctx.fillRect(size * 0.5, 0, size * 0.25, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  return texture;
}

function createTopFaceTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f1efe6';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#171715';
    ctx.fillRect(size * 0.25, 0, size * 0.25, size * 0.75);
    ctx.fillRect(size * 0.25, size * 0.75, size * 0.75, size * 0.25);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  return texture;
}

export default function PixelSculptureCanvas({
  quality,
  scrollProgressRef,
  pointerRef,
  onContextError,
}: PixelSculptureCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: quality.antialias,
        powerPreference: quality.lowPower ? 'low-power' : 'high-performance',
      });
    } catch {
      onContextError();
      return;
    }

    const disposables: Array<{ dispose: () => void }> = [];

    renderer.setPixelRatio(quality.maxDpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'sculpture-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.replaceChildren(renderer.domElement);

    const scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
    camera.position.set(6.2, 4.7, 6.2);
    camera.lookAt(0, 0, 0);

    renderer.setSize(width, height, false);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.9);
    keyLight.position.set(6, 10, 4);
    const rimLight = new THREE.DirectionalLight(0xd5ff3f, 0.45);
    rimLight.position.set(-6, -3, -5);
    scene.add(ambientLight, keyLight, rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const coreGroup = new THREE.Group();
    rootGroup.add(coreGroup);

    const checkerTex = createCheckerTexture();
    const rightTex = createRightFaceTexture();
    const topTex = createTopFaceTexture();
    disposables.push(checkerTex, rightTex, topTex);

    const matRight = new THREE.MeshStandardMaterial({
      map: rightTex,
      roughness: 0.8,
      metalness: 0.05,
    });
    const matLeftCheck = new THREE.MeshStandardMaterial({
      map: checkerTex,
      roughness: 0.85,
      metalness: 0.02,
    });
    const matTop = new THREE.MeshStandardMaterial({
      map: topTex,
      roughness: 0.75,
      metalness: 0.02,
    });
    const matInk = new THREE.MeshStandardMaterial({
      color: 0x171715,
      roughness: 0.7,
      metalness: 0.05,
    });
    const matIvory = new THREE.MeshStandardMaterial({
      color: 0xf1efe6,
      roughness: 0.75,
      metalness: 0.02,
    });
    disposables.push(matRight, matLeftCheck, matTop, matInk, matIvory);

    const cubeGeo = new THREE.BoxGeometry(1.75, 1.88, 1.75);
    const cubeMaterials = [matRight, matInk, matTop, matInk, matLeftCheck, matInk];
    const coreCube = new THREE.Mesh(cubeGeo, cubeMaterials);
    coreGroup.add(coreCube);

    const cubeEdgesGeo = new THREE.EdgesGeometry(cubeGeo);
    const edgeLineMat = new THREE.LineBasicMaterial({ color: 0x171715 });
    const coreEdges = new THREE.LineSegments(cubeEdgesGeo, edgeLineMat);
    coreGroup.add(coreEdges);
    disposables.push(cubeGeo, cubeEdgesGeo, edgeLineMat);

    const stepGeo = new THREE.BoxGeometry(0.58, 0.62, 0.24);
    const stepEdgeGeo = new THREE.EdgesGeometry(stepGeo);
    disposables.push(stepGeo, stepEdgeGeo);

    const stepSpecs: Array<{ pos: [number, number, number]; mat: THREE.Material }> = [
      { pos: [-0.58, 0.62, 0.92], mat: matInk },
      { pos: [0.0, 0.0, 0.92], mat: matIvory },
      { pos: [0.58, -0.62, 0.92], mat: matInk },
    ];

    const stepMeshes: THREE.Mesh[] = [];
    for (const spec of stepSpecs) {
      const step = new THREE.Mesh(stepGeo, spec.mat);
      step.position.set(...spec.pos);
      step.add(new THREE.LineSegments(stepEdgeGeo, edgeLineMat));
      coreGroup.add(step);
      stepMeshes.push(step);
    }

    const satSpecs: Array<{
      size: number;
      basePos: [number, number, number];
      rot: [number, number, number];
      mat: THREE.Material;
    }> = [
      { size: 0.32, basePos: [-1.75, 1.15, 0.6], rot: [0.2, 0.3, -0.22], mat: matInk },
      { size: 0.36, basePos: [1.58, -0.82, 0.45], rot: [-0.15, 0.4, 0.22], mat: matInk },
      { size: 0.18, basePos: [-1.52, -1.18, 0.95], rot: [0.1, -0.2, 0.15], mat: matInk },
      { size: 0.22, basePos: [1.25, 1.25, -0.5], rot: [0.2, 0.1, 0.3], mat: matIvory },
    ];

    const satellites: Array<{ mesh: THREE.Mesh; basePos: THREE.Vector3 }> = [];
    for (const spec of satSpecs) {
      const geo = new THREE.BoxGeometry(spec.size, spec.size, spec.size);
      const edges = new THREE.EdgesGeometry(geo);
      disposables.push(geo, edges);
      const mesh = new THREE.Mesh(geo, spec.mat);
      mesh.position.set(...spec.basePos);
      mesh.rotation.set(...spec.rot);
      mesh.add(new THREE.LineSegments(edges, edgeLineMat));
      rootGroup.add(mesh);
      satellites.push({ mesh, basePos: new THREE.Vector3(...spec.basePos) });
    }

    const ring1Curve = new THREE.EllipseCurve(0, 0, 2.55, 1.42, 0, Math.PI * 2, false, 0);
    const ring1Pts = ring1Curve.getPoints(96).map((p) => new THREE.Vector3(p.x, p.y, 0));
    const ring1Geo = new THREE.BufferGeometry().setFromPoints(ring1Pts);
    const ring1Mat = new THREE.LineBasicMaterial({ color: 0x171715 });
    const ring1Group = new THREE.Group();
    ring1Group.rotation.set(0.32, 0.25, -0.54);
    ring1Group.add(new THREE.LineLoop(ring1Geo, ring1Mat));

    const nodeSphereGeo = new THREE.SphereGeometry(0.11, 14, 14);
    const nodeSmallGeo = new THREE.SphereGeometry(0.075, 12, 12);
    const nodeSmallEdgesGeo = new THREE.EdgesGeometry(nodeSmallGeo);
    const node1 = new THREE.Mesh(nodeSphereGeo, matInk);
    node1.position.set(-2.22, -0.7, 0);
    const node2 = new THREE.Mesh(nodeSmallGeo, matIvory);
    node2.position.set(2.05, 0.85, 0);
    node2.add(new THREE.LineSegments(nodeSmallEdgesGeo, edgeLineMat));
    ring1Group.add(node1, node2);
    rootGroup.add(ring1Group);
    disposables.push(ring1Geo, ring1Mat, nodeSphereGeo, nodeSmallGeo, nodeSmallEdgesGeo);

    const ring2Curve = new THREE.EllipseCurve(0, 0, 2.38, 1.98, 0, Math.PI * 2, false, 0);
    const ring2Pts = ring2Curve.getPoints(96).map((p) => new THREE.Vector3(p.x, p.y, 0));
    const ring2Geo = new THREE.BufferGeometry().setFromPoints(ring2Pts);
    const ring2Mat = new THREE.LineDashedMaterial({
      color: 0x171715,
      dashSize: 0.14,
      gapSize: 0.16,
    });
    const ring2Line = new THREE.LineLoop(ring2Geo, ring2Mat);
    ring2Line.computeLineDistances();

    const ring2Group = new THREE.Group();
    ring2Group.rotation.set(-0.28, -0.2, 0.66);
    ring2Group.add(ring2Line);

    const markerCubeGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    const markerCube = new THREE.Mesh(markerCubeGeo, matInk);
    markerCube.position.set(0, 1.98, 0);
    ring2Group.add(markerCube);
    rootGroup.add(ring2Group);
    disposables.push(ring2Geo, ring2Mat, markerCubeGeo);

    // Frame-rate-independent loop state with clamped dt to prevent post-pause jumps
    let isVisible = true;
    let isTabActive = document.visibilityState !== 'hidden';
    let isContextLost = false;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsedTime = 0;

    const currentRot = { x: 0, y: 0 };
    const currentPos = { x: 0, y: 0 };
    const DAMP_RATE = 7.5;
    const MAX_DT = 0.05;

    const renderFrame = (now: number) => {
      if (!isVisible || !isTabActive || isContextLost) {
        rafId = 0;
        return;
      }

      const rawDt = Math.max(0, (now - lastTime) * 0.001);
      const dt = Math.min(rawDt, MAX_DT);
      lastTime = now;
      elapsedTime += dt;

      const damp = 1 - Math.exp(-DAMP_RATE * dt);
      const scrollP = scrollProgressRef.current;
      const ptr = pointerRef.current;

      const targetRotY = ptr.x * 0.38 + scrollP * 0.72;
      const targetRotX = -ptr.y * 0.24 + scrollP * 0.22;
      const targetPosX = ptr.x * 0.16;
      const targetPosY = -ptr.y * 0.12 + Math.sin(elapsedTime * 1.4) * 0.07;

      currentRot.x += (targetRotX - currentRot.x) * damp;
      currentRot.y += (targetRotY - currentRot.y) * damp;
      currentPos.x += (targetPosX - currentPos.x) * damp;
      currentPos.y += (targetPosY - currentPos.y) * damp;

      coreGroup.rotation.set(currentRot.x, currentRot.y, 0);
      coreGroup.position.set(currentPos.x, currentPos.y, 0);
      coreGroup.scale.setScalar(1 - scrollP * 0.08);

      stepMeshes.forEach((mesh, idx) => {
        mesh.position.z = 0.92 + scrollP * (0.28 + idx * 0.08);
      });

      satellites.forEach(({ mesh, basePos }, idx) => {
        const expand = 1 + scrollP * 0.25;
        mesh.position.set(
          basePos.x * expand + currentPos.x * 0.6,
          basePos.y * expand + Math.sin(elapsedTime * 1.6 + idx * 1.3) * 0.08,
          basePos.z * expand,
        );
        mesh.rotation.x += 0.18 * dt;
        mesh.rotation.y += 0.24 * dt;
      });

      ring1Group.rotation.z = -0.54 + elapsedTime * 0.16 + scrollP * 0.45;
      ring1Group.rotation.x = 0.32 + currentRot.x * 0.5;
      ring2Group.rotation.z = 0.66 - elapsedTime * 0.11 - scrollP * 0.35;
      ring2Group.rotation.y = -0.2 + currentRot.y * 0.5;

      try {
        renderer.render(scene, camera);
      } catch {
        stopLoop();
        onContextError();
        return;
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (!rafId && isVisible && isTabActive && !isContextLost) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onWebglContextLost = (event: Event) => {
      event.preventDefault();
      isContextLost = true;
      stopLoop();
      onContextError();
    };

    const onWebglContextRestored = () => {
      isContextLost = false;
      startLoop();
    };

    renderer.domElement.addEventListener('webglcontextlost', onWebglContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onWebglContextRestored);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      isTabActive = document.visibilityState !== 'hidden';
      if (isTabActive) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width === 0 || rect.height === 0 || isContextLost) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height, false);
      try {
        renderer.render(scene, camera);
      } catch {
        stopLoop();
        onContextError();
      }
    });
    resizeObserver.observe(container);

    startLoop();

    return () => {
      stopLoop();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', onWebglContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onWebglContextRestored);

      for (const item of disposables) {
        item.dispose();
      }
      renderer.renderLists.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [quality, scrollProgressRef, pointerRef, onContextError]);

  return (
    <div
      ref={containerRef}
      className="sculpture-stage"
      aria-hidden="true"
      data-testid="three-sculpture"
    />
  );
}
