import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import {
  Check,
  Sparkles as SparklesIcon,
  ShieldCheck,
  VolumeX,
  Volume2,
  Calendar,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  HeartHandshake,
  ScanLine,
  X,
  SlidersHorizontal
} from 'lucide-react';

/**
 * ============================================================================
 * PEARL — THE ART OF GENTLE SMILES
 * Mobile-First Interactive 3D Journey
 * ============================================================================
 * Architecture:
 * 1. Procedural 3D Molar Tooth Sculpture (4-cusp organic crown + 3-pronged roots)
 *    - Pearlescent ceramic core (MeshPhysicalMaterial with clearcoat & sheen)
 *    - Swirling translucent aquamarine/cerulean glass ribbons (transmission & IOR)
 *    - Digital Smile Planning precision wireframe grid & luminous bounding frame
 *    - Touch-friendly orbit/pinch-to-zoom & smooth damping controller
 * 2. Silent-by-default Web Audio API gentle harmonic chime synthesizer
 * 3. GSAP choreographed reveals & stage transitions with strict reduced-motion support
 * 4. Frosted-glass mobile-first UI with swipe/scroll/stepper navigation & booking drawer
 */

// ----------------------------------------------------------------------------
// 1. WEB AUDIO SYNTHESIZER (Strictly Silent by Default)
// ----------------------------------------------------------------------------
class GentleAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
  }

  setEnabled(val) {
    this.enabled = val;
    if (val && !this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (val && this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playChime(freq = 528, duration = 0.45) {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.035, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch (e) {
      // Silently ignore if browser blocks audio
    }
  }
}

const soundEngine = new GentleAudioEngine();

// ----------------------------------------------------------------------------
// 2. PROCEDURAL 3D SCULPTURAL TOOTH GEOMETRY GENERATOR
// ----------------------------------------------------------------------------
function createSculpturalToothGeometry() {
  const geo = new THREE.SphereGeometry(1, 96, 96);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ny = v.y;
    const angle = Math.atan2(v.z, v.x);
    const radial = Math.sqrt(v.x * v.x + v.z * v.z);

    let x = v.x;
    let y = v.y;
    let z = v.z;

    if (ny >= -0.15) {
      const t = (ny + 0.15) / 1.15;
      const squircle = 1 + 0.11 * Math.cos(4 * (angle - Math.PI / 4));
      const widthProfile =
        (0.86 + 0.24 * Math.sin(t * Math.PI * 0.85)) * squircle;

      x = (v.x / (radial || 1)) * radial * widthProfile * 1.05;
      z = (v.z / (radial || 1)) * radial * widthProfile * 0.96;

      if (t > 0.45) {
        const topFactor = Math.pow((t - 0.45) / 0.55, 1.6);
        const cusp1 = Math.exp(-((x - 0.44) ** 2 + (z - 0.4) ** 2) * 3.8);
        const cusp2 = Math.exp(-((x + 0.44) ** 2 + (z - 0.4) ** 2) * 3.8);
        const cusp3 = Math.exp(-((x - 0.42) ** 2 + (z + 0.4) ** 2) * 3.8);
        const cusp4 = Math.exp(-((x + 0.42) ** 2 + (z + 0.4) ** 2) * 3.8);
        const centralFossa = Math.exp(-(x * x + z * z) * 4.5);

        const cuspBoost =
          (cusp1 + cusp2 + cusp3 + cusp4) * 0.28 - centralFossa * 0.22;
        y = -0.15 + t * 1.08 + topFactor * cuspBoost;
      } else {
        y = -0.15 + t * 1.08;
      }
    } else {
      const rt = Math.min(1, (-0.15 - ny) / 0.85);
      const rootCenters = [
        { rx: -0.34, rz: 0.26, curveX: -0.14, curveZ: 0.08, len: 1.0 },
        { rx: 0.34, rz: 0.26, curveX: 0.14, curveZ: 0.08, len: 0.96 },
        { rx: 0.0, rz: -0.34, curveX: 0.04, curveZ: -0.14, len: 1.04 }
      ];

      let bestRoot = rootCenters[0];
      let minDist = Infinity;
      for (const rc of rootCenters) {
        const d = Math.hypot(v.x - rc.rx, v.z - rc.rz);
        if (d < minDist) {
          minDist = d;
          bestRoot = rc;
        }
      }

      const splitBlend = Math.pow(rt, 0.72);
      const taper = Math.max(0.06, (1 - Math.pow(rt, 1.35)) * 0.46);

      const neckX = v.x * 0.84;
      const neckZ = v.z * 0.78;

      const targetCenterX =
        bestRoot.rx * (0.75 + 0.35 * rt) + bestRoot.curveX * Math.pow(rt, 1.8);
      const targetCenterZ =
        bestRoot.rz * (0.75 + 0.35 * rt) + bestRoot.curveZ * Math.pow(rt, 1.8);

      const localX = (v.x - bestRoot.rx * 0.5) * taper;
      const localZ = (v.z - bestRoot.rz * 0.5) * taper;

      x = THREE.MathUtils.lerp(neckX, targetCenterX + localX, splitBlend);
      z = THREE.MathUtils.lerp(neckZ, targetCenterZ + localZ, splitBlend);
      y = -0.15 - rt * 1.18 * bestRoot.len;
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

function createGlassRibbonGeometries() {
  const ribbons = [];
  const ribbonConfigs = [
    { phase: 0, radiusOffset: 0.028, tubeRadius: 0.042, turns: 0.68 },
    { phase: 0.55, radiusOffset: 0.032, tubeRadius: 0.032, turns: 0.62 },
    { phase: 2.8, radiusOffset: 0.026, tubeRadius: 0.036, turns: 0.65 }
  ];

  ribbonConfigs.forEach((cfg) => {
    const points = [];
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = THREE.MathUtils.lerp(0.86, -1.05, t);
      const angle = cfg.phase + t * Math.PI * 2 * cfg.turns;

      let rScale = 0.85;
      if (y > -0.15) {
        const ct = (y + 0.15) / 1.05;
        const squircle = 1 + 0.1 * Math.cos(4 * (angle - Math.PI / 4));
        rScale = (0.86 + 0.22 * Math.sin(ct * Math.PI * 0.85)) * squircle;
      } else {
        const rt = Math.min(1, (-0.15 - y) / 1.1);
        rScale = 0.82 * (1 - rt * 0.58);
      }

      const r = rScale + cfg.radiusOffset;
      points.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    ribbons.push(new THREE.TubeGeometry(curve, 64, cfg.tubeRadius, 14, false));
  });

  return ribbons;
}

// Create a soft studio environment texture procedurally without external URLs
function createProceduralStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#cbe3f7');

  const panelGeo = new THREE.PlaneGeometry(10, 10);
  const topLight = new THREE.Mesh(
    panelGeo,
    new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })
  );
  topLight.position.set(0, 6, 2);
  topLight.rotation.x = Math.PI / 2.3;
  envScene.add(topLight);

  const leftLight = new THREE.Mesh(
    panelGeo,
    new THREE.MeshBasicMaterial({ color: '#9cd6ff', side: THREE.DoubleSide })
  );
  leftLight.position.set(-6, 1, 3);
  leftLight.rotation.y = Math.PI / 2.5;
  envScene.add(leftLight);

  const rightLight = new THREE.Mesh(
    panelGeo,
    new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })
  );
  rightLight.position.set(6, 2, -2);
  rightLight.rotation.y = -Math.PI / 2.5;
  envScene.add(rightLight);

  const renderTarget = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return renderTarget.texture;
}

// ----------------------------------------------------------------------------
// 3. THREE.JS INTERACTIVE VIEWPORT COMPONENT (Mobile Touch + Pinch + Mouse)
// ----------------------------------------------------------------------------
function SculpturalToothViewport({ stage, reducedMotion, onInteract }) {
  const mountRef = useRef(null);
  const stateRef = useRef({ stage, reducedMotion, onInteract });

  useEffect(() => {
    stateRef.current = { stage, reducedMotion, onInteract };
  }, [stage, reducedMotion, onInteract]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.1, width < 640 ? 4.45 : 3.75);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const envMap = createProceduralStudioEnvMap(renderer);
    scene.environment = envMap;

    // Studio & Iridescent Lighting
    const ambientLight = new THREE.AmbientLight('#eef7ff', 0.95);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#ffffff', 1.65);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#7bc8f6', 0.9);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    const bottomGlow = new THREE.PointLight('#3ca1e6', 0.95, 10);
    bottomGlow.position.set(0, -2.5, 2.5);
    scene.add(bottomGlow);

    // Sculptural Tooth Root Group
    const toothGroup = new THREE.Group();
    toothGroup.position.set(0, 0.05, 0);
    toothGroup.scale.setScalar(0.92);
    scene.add(toothGroup);

    // 1. Core Pearlescent Ceramic Molar
    const toothGeometry = createSculpturalToothGeometry();
    const ceramicMaterial = new THREE.MeshPhysicalMaterial({
      color: '#f7fbff',
      emissive: '#cce4f8',
      emissiveIntensity: 0.08,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      ior: 1.48,
      reflectivity: 0.9,
      iridescence: 0.35,
      iridescenceIOR: 1.3,
      sheen: 0.55,
      sheenRoughness: 0.25,
      sheenColor: new THREE.Color('#9ad2fa')
    });
    const toothMesh = new THREE.Mesh(toothGeometry, ceramicMaterial);
    toothGroup.add(toothMesh);

    // 2. Swirling Translucent Cerulean & Aquamarine Crystal Ribbons
    const ribbonGeometries = createGlassRibbonGeometries();
    const ribbonMaterials = [];
    ribbonGeometries.forEach((rGeo, idx) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: idx === 1 ? '#57b8f7' : '#2a8fd8',
        emissive: '#1e7bc4',
        emissiveIntensity: 0.14,
        roughness: 0.06,
        metalness: 0.0,
        transmission: 0.78,
        thickness: 0.55,
        ior: 1.46,
        transparent: true,
        opacity: 0.85,
        clearcoat: 1,
        clearcoatRoughness: 0.05
      });
      ribbonMaterials.push(mat);
      const ribbonMesh = new THREE.Mesh(rGeo, mat);
      ribbonMesh.scale.setScalar(1.005);
      toothGroup.add(ribbonMesh);
    });

    // 3. Precision Digital Smile Planning Wireframe Overlay
    const wireframeMat = new THREE.MeshBasicMaterial({
      color: '#e8f7ff',
      wireframe: true,
      transparent: true,
      opacity: 0.14
    });
    const wireframeMesh = new THREE.Mesh(toothGeometry, wireframeMat);
    wireframeMesh.scale.setScalar(1.008);
    toothGroup.add(wireframeMesh);

    // 4. Luminous 3D Bounding Frame & Glowing Corner Nodes
    const boxGroup = new THREE.Group();
    toothGroup.add(boxGroup);

    const w = 1.12;
    const hTop = 1.04;
    const hBot = -1.28;
    const d = 1.06;
    const linePts = [
      [-w, hTop, -d], [w, hTop, -d],
      [w, hTop, -d], [w, hTop, d],
      [w, hTop, d], [-w, hTop, d],
      [-w, hTop, d], [-w, hTop, -d],
      [-w, hTop, -d], [-w, hBot, -d],
      [w, hTop, -d], [w, hBot, -d],
      [w, hTop, d], [w, hBot, d],
      [-w, hTop, d], [-w, hBot, d],
      [-w, 0.05, -d], [w, 0.05, -d],
      [w, 0.05, -d], [w, 0.05, d],
      [w, 0.05, d], [-w, 0.05, d],
      [-w, 0.05, d], [-w, 0.05, -d]
    ];
    const boxLineGeo = new THREE.BufferGeometry();
    boxLineGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(linePts.flat(), 3)
    );
    const boxLineMat = new THREE.LineBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.45
    });
    const boxLines = new THREE.LineSegments(boxLineGeo, boxLineMat);
    boxGroup.add(boxLines);

    const topCorners = [
      [-w, hTop, -d],
      [w, hTop, -d],
      [w, hTop, d],
      [-w, hTop, d]
    ];
    const cornerCoreGeo = new THREE.SphereGeometry(0.032, 16, 16);
    const cornerHaloGeo = new THREE.SphereGeometry(0.075, 16, 16);
    const cornerMaterials = [];

    topCorners.forEach((pos) => {
      const coreMat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.95
      });
      const haloMat = new THREE.MeshBasicMaterial({
        color: '#7dd3fc',
        transparent: true,
        opacity: 0.35
      });
      cornerMaterials.push({ coreMat, haloMat });

      const nodeGroup = new THREE.Group();
      nodeGroup.position.set(pos[0], pos[1], pos[2]);
      nodeGroup.add(new THREE.Mesh(cornerCoreGeo, coreMat));
      nodeGroup.add(new THREE.Mesh(cornerHaloGeo, haloMat));
      boxGroup.add(nodeGroup);
    });

    // Horizontal Laser Scan Ring
    const scanRingGeo = new THREE.RingGeometry(0.92, 0.96, 64);
    const scanRingMat = new THREE.MeshBasicMaterial({
      color: '#bae6fd',
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide
    });
    const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
    scanRing.rotation.x = -Math.PI / 2;
    boxGroup.add(scanRing);

    // Subtle Floating Luminous Particles
    const particleCount = 24;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 3.2;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 3.0;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 2.4;
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(particlePositions, 3)
    );
    const particlesMat = new THREE.PointsMaterial({
      color: '#ffffff',
      size: 0.032,
      transparent: true,
      opacity: 0.5
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // Soft Ground Contact Shadow Disc
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    const grad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, 'rgba(15, 53, 87, 0.24)');
    grad.addColorStop(1, 'rgba(15, 53, 87, 0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.2),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.52;
    scene.add(shadowPlane);

    // Interactive Drag-to-Rotate & Pinch-to-Zoom State
    let isDragging = false;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let targetRotY = 0;
    let targetTiltX = 0.06;
    let userZoomOffset = 0;
    let initialPinchDist = null;

    const canvasEl = renderer.domElement;

    const onPointerDown = (e) => {
      if (e.pointerType === 'touch' && !e.isPrimary) return;
      isDragging = true;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      stateRef.current.onInteract?.();
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevPointerX;
      const dy = e.clientY - prevPointerY;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;

      targetRotY += dx * 0.0085;
      targetTiltX = THREE.MathUtils.clamp(
        targetTiltX + dy * 0.005,
        -0.45,
        0.55
      );
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onTouchStart = (e) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        initialPinchDist = Math.hypot(dx, dy);
      }
    };

    const onTouchMove = (e) => {
      if (e.touches.length === 2 && initialPinchDist) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const delta = (initialPinchDist - dist) * 0.006;
        initialPinchDist = dist;
        userZoomOffset = THREE.MathUtils.clamp(
          userZoomOffset + delta,
          -1.1,
          1.4
        );
      }
    };

    const onTouchEnd = () => {
      initialPinchDist = null;
    };

    canvasEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvasEl.addEventListener('touchstart', onTouchStart, { passive: true });
    canvasEl.addEventListener('touchmove', onTouchMove, { passive: true });
    canvasEl.addEventListener('touchend', onTouchEnd);

    // Resize Observer
    const handleResize = () => {
      if (!container) return;
      const wNew = container.clientWidth || window.innerWidth;
      const hNew = container.clientHeight || window.innerHeight;
      camera.aspect = wNew / hNew;
      camera.updateProjectionMatrix();
      renderer.setSize(wNew, hNew);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const { stage: currentStage, reducedMotion: isReduced } = stateRef.current;

      // Responsive Camera Distance
      const isMobile = (container.clientWidth || window.innerWidth) < 640;
      const baseZ = isMobile ? 4.45 : 3.75;
      const stageZoom = currentStage === 1 ? -0.25 : currentStage === 2 ? -0.15 : 0;
      const desiredZ = baseZ + stageZoom + userZoomOffset;
      const desiredY = isMobile ? 0.12 : 0.08;

      camera.position.z = THREE.MathUtils.lerp(camera.position.z, desiredZ, delta * 4);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredY, delta * 4);
      camera.lookAt(0, -0.05, 0);

      // Stage-specific Visual Interpolation
      const targetWireOpacity =
        currentStage === 1 ? 0.34 : currentStage === 0 ? 0.14 : currentStage === 3 ? 0.12 : 0.02;
      const targetBoxScale = currentStage === 1 ? 1.0 : currentStage === 0 ? 0.96 : 0.85;
      const targetBoxOpacity = currentStage === 1 ? 0.82 : currentStage === 0 ? 0.42 : 0.0;
      const targetGlassOpacity = currentStage === 2 ? 0.94 : 0.8;

      wireframeMat.opacity = THREE.MathUtils.lerp(
        wireframeMat.opacity,
        targetWireOpacity,
        delta * 5
      );

      ribbonMaterials.forEach((m) => {
        m.opacity = THREE.MathUtils.lerp(m.opacity, targetGlassOpacity, delta * 5);
      });

      const nextScale = THREE.MathUtils.lerp(boxGroup.scale.x, targetBoxScale, delta * 5);
      boxGroup.scale.setScalar(nextScale);

      boxLineMat.opacity = THREE.MathUtils.lerp(
        boxLineMat.opacity,
        targetBoxOpacity * 0.55,
        delta * 5
      );
      boxLines.visible = boxLineMat.opacity > 0.015;

      cornerMaterials.forEach(({ coreMat, haloMat }) => {
        coreMat.opacity = THREE.MathUtils.lerp(coreMat.opacity, targetBoxOpacity, delta * 5);
        haloMat.opacity = THREE.MathUtils.lerp(
          haloMat.opacity,
          targetBoxOpacity * 0.4,
          delta * 5
        );
      });

      // Scan Ring Animation
      if (currentStage === 1 || currentStage === 0) {
        scanRing.visible = targetBoxOpacity > 0.05;
        scanRing.position.y = isReduced ? 0.15 : Math.sin(elapsed * 1.8) * 0.85;
        scanRingMat.opacity = THREE.MathUtils.lerp(
          scanRingMat.opacity,
          currentStage === 1 ? 0.55 : 0.2,
          delta * 5
        );
      } else {
        scanRing.visible = false;
      }

      // Gentle Auto-Rotation & Levitation
      if (!isReduced && !isDragging) {
        targetRotY += delta * 0.24;
        toothGroup.position.y = 0.05 + Math.sin(elapsed * 1.35) * 0.055;
      } else if (isReduced) {
        toothGroup.position.y = 0.05;
      }

      const stageBaseTilt = currentStage === 1 ? 0.14 : currentStage === 2 ? -0.06 : 0.06;
      const finalTiltX = isDragging ? targetTiltX : THREE.MathUtils.lerp(targetTiltX, stageBaseTilt, delta * 2);
      if (!isDragging) targetTiltX = finalTiltX;

      toothGroup.rotation.y = THREE.MathUtils.lerp(toothGroup.rotation.y, targetRotY, delta * 8);
      toothGroup.rotation.x = THREE.MathUtils.lerp(toothGroup.rotation.x, finalTiltX, delta * 6);

      particles.visible = !isReduced;
      if (!isReduced) {
        particles.rotation.y = elapsed * 0.05;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvasEl.removeEventListener('touchstart', onTouchStart);
      canvasEl.removeEventListener('touchmove', onTouchMove);
      canvasEl.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('resize', handleResize);

      toothGeometry.dispose();
      ceramicMaterial.dispose();
      ribbonGeometries.forEach((g) => g.dispose());
      ribbonMaterials.forEach((m) => m.dispose());
      wireframeMat.dispose();
      boxLineGeo.dispose();
      boxLineMat.dispose();
      cornerCoreGeo.dispose();
      cornerHaloGeo.dispose();
      scanRingGeo.dispose();
      scanRingMat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      shadowTex.dispose();
      envMap.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing"
    />
  );
}

// ----------------------------------------------------------------------------
// 4. MAIN APPLICATION COMPONENT
// ----------------------------------------------------------------------------
export default function App() {
  const [activeStage, setActiveStage] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingSubmitted, setBookingSubmitted] = useState(false);
  const [hasInteracted3D, setHasInteracted3D] = useState(false);

  // Silent by default state
  const [audioEnabled, setAudioEnabled] = useState(false);

  // Accessibility: detect OS prefers-reduced-motion + allow user override toggle
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [manualReducedMotion, setManualReducedMotion] = useState(null);
  const reducedMotion =
    manualReducedMotion !== null ? manualReducedMotion : systemReducedMotion;

  // Booking form state
  const [selectedTreatment, setSelectedTreatment] = useState('Cosmetic');
  const [selectedComfort, setSelectedComfort] = useState('Quiet Acoustic Suite');
  const [selectedTime, setSelectedTime] = useState('Morning • 09:30');
  const [patientName, setPatientName] = useState('');

  // Refs for reveal choreography & mobile touch swipe detection
  const appRef = useRef(null);
  const stageContentRef = useRef(null);
  const touchStartY = useRef(null);
  const touchStartX = useRef(null);
  const wheelCooldown = useRef(false);

  const stages = useMemo(
    () => [
      { id: 0, label: 'Overview', short: '01' },
      { id: 1, label: 'Precision', short: '02' },
      { id: 2, label: 'Comfort', short: '03' },
      { id: 3, label: 'Care', short: '04' }
    ],
    []
  );

  // Monitor OS prefers-reduced-motion preference
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSystemReducedMotion(mq.matches);
    const handler = (e) => setSystemReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Choreographed initial hero reveal using Web Animations API (GSAP-style stagger & easing)
  useEffect(() => {
    if (!appRef.current) return;
    const items = Array.from(appRef.current.querySelectorAll('.gsap-hero-reveal'));
    const animations = items.map((el, idx) => {
      if (reducedMotion) {
        el.style.opacity = '1';
        el.style.transform = 'none';
        return null;
      }
      return el.animate(
        [
          { opacity: 0, transform: 'translateY(18px)' },
          { opacity: 1, transform: 'translateY(0px)' }
        ],
        {
          duration: 750,
          delay: idx * 80,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both'
        }
      );
    });

    return () => {
      animations.forEach((anim) => anim && anim.cancel());
    };
  }, [reducedMotion]);

  // Choreographed stage transition reveal whenever activeStage changes
  useEffect(() => {
    if (!stageContentRef.current) return;
    const items = Array.from(
      stageContentRef.current.querySelectorAll('.gsap-stage-item')
    );
    const animations = items.map((el, idx) => {
      if (reducedMotion) {
        return el.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 200,
          easing: 'linear',
          fill: 'both'
        });
      }
      return el.animate(
        [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'translateY(0px)' }
        ],
        {
          duration: 550,
          delay: idx * 65,
          easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
          fill: 'both'
        }
      );
    });

    return () => {
      animations.forEach((anim) => anim && anim.cancel());
    };
  }, [activeStage, reducedMotion]);

  const changeStage = useCallback(
    (nextIndex) => {
      const clamped = Math.max(0, Math.min(stages.length - 1, nextIndex));
      if (clamped !== activeStage) {
        setActiveStage(clamped);
        const freqs = [440, 528, 594, 660];
        soundEngine.playChime(freqs[clamped] || 528, 0.42);
      }
    },
    [activeStage, stages.length]
  );

  const toggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    soundEngine.setEnabled(next);
    if (next) {
      soundEngine.playChime(528, 0.5);
    }
  };

  // Mobile-first vertical swipe handler on non-canvas UI regions
  const handleTouchStart = (e) => {
    if (bookingOpen) return;
    touchStartY.current = e.touches[0].clientY;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (bookingOpen || touchStartY.current === null) return;
    const deltaY = touchStartY.current - e.changedTouches[0].clientY;
    const deltaX = touchStartX.current - e.changedTouches[0].clientX;
    touchStartY.current = null;
    touchStartX.current = null;

    if (Math.abs(deltaY) > 58 && Math.abs(deltaY) > Math.abs(deltaX) * 1.4) {
      if (deltaY > 0 && activeStage < stages.length - 1) {
        changeStage(activeStage + 1);
      } else if (deltaY < 0 && activeStage > 0) {
        changeStage(activeStage - 1);
      }
    }
  };

  // Desktop trackpad / wheel step navigation
  const handleWheel = (e) => {
    if (bookingOpen || wheelCooldown.current) return;
    if (Math.abs(e.deltaY) > 38) {
      wheelCooldown.current = true;
      setTimeout(() => {
        wheelCooldown.current = false;
      }, 650);

      if (e.deltaY > 0 && activeStage < stages.length - 1) {
        changeStage(activeStage + 1);
      } else if (e.deltaY < 0 && activeStage > 0) {
        changeStage(activeStage - 1);
      }
    }
  };

  const handleOpenBooking = (preselectedTreatment) => {
    if (preselectedTreatment) {
      setSelectedTreatment(preselectedTreatment);
    }
    setBookingSubmitted(false);
    setBookingOpen(true);
    soundEngine.playChime(660, 0.45);
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    setBookingSubmitted(true);
    soundEngine.playChime(784, 0.6);
  };

  return (
    <div
      ref={appRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
      className="relative w-full h-[100dvh] overflow-hidden select-none font-sans text-[#0F3557]"
      style={{
        background:
          'radial-gradient(circle at 50% 38%, #EDF4FA 0%, #B8D6EE 46%, #7FAFD9 100%)'
      }}
    >
      {/* Google Font Import for Plus Jakarta Sans */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        body, * {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .pearl-glass {
          background: rgba(255, 255, 255, 0.56);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.68);
          box-shadow: 0 12px 36px -8px rgba(15, 53, 87, 0.14);
        }
        .pearl-glass-deep {
          background: rgba(22, 69, 110, 0.54);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.42);
          box-shadow: 0 12px 32px -8px rgba(15, 53, 87, 0.22);
        }
        @keyframes slowSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-badge {
          animation: slowSpin 18s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .spin-badge {
            animation: none !important;
          }
        }
      `}</style>

      {/* Ambient Atmospheric Glow Aura behind 3D Molar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="w-[82vw] max-w-[540px] aspect-square rounded-full opacity-75 blur-3xl transition-all duration-700"
          style={{
            background:
              activeStage === 2
                ? 'radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(123,200,246,0.48) 55%, rgba(60,161,230,0) 75%)'
                : 'radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(164,200,232,0.42) 55%, rgba(15,53,87,0) 75%)'
          }}
        />
      </div>

      {/* ====================================================================
          CENTRAL 3D VIEWPORT (Interactive Touch Orbit & Pinch Zoom)
      ==================================================================== */}
      <div
        className="absolute inset-0 z-10 touch-pan-y"
        aria-label="Interactive 3D sculptural molar tooth. Drag to rotate, pinch to zoom."
      >
        <SculpturalToothViewport
          stage={activeStage}
          reducedMotion={reducedMotion}
          onInteract={() => setHasInteracted3D(true)}
        />
      </div>

      {/* ====================================================================
          TOP NAVIGATION & ACCESSIBILITY / SILENT-BY-DEFAULT BAR
      ==================================================================== */}
      <header className="relative z-30 flex items-center justify-between px-4 sm:px-8 pt-4 sm:pt-6">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={() => changeStage(0)}
          className="gsap-hero-reveal flex items-center gap-2.5 min-h-[44px] pr-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3557] rounded-full"
          aria-label="Pearl — Return to start"
        >
          <span className="relative flex items-center justify-center w-9 h-9 rounded-full bg-white/75 border border-white shadow-sm">
            <span className="w-5 h-5 rounded-full border-[2.5px] border-[#0F3557] flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3CA1E6]" />
            </span>
          </span>
          <span className="flex flex-col">
            <span className="text-lg sm:text-xl font-bold tracking-tight text-[#0F3557] leading-none">
              Pearl
            </span>
            <span className="text-[10px] font-medium tracking-[0.14em] uppercase text-[#1C4B76]/80 mt-0.5 hidden xs:inline">
              Gentle Smiles
            </span>
          </span>
        </button>

        {/* Desktop Quick Stage Links */}
        <nav
          aria-label="Journey sections"
          className="gsap-hero-reveal hidden md:flex items-center gap-1 pearl-glass rounded-full px-2 py-1"
        >
          {stages.map((s) => {
            const isActive = activeStage === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => changeStage(s.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all min-h-[38px] ${
                  isActive
                    ? 'bg-[#0F3557] text-white shadow-sm'
                    : 'text-[#0F3557]/80 hover:text-[#0F3557] hover:bg-white/50'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Reduced Motion Toggle, Silent-by-default Sound Toggle, Book Visit CTA */}
        <div className="gsap-hero-reveal flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setManualReducedMotion(!reducedMotion)}
            title={
              reducedMotion
                ? 'Reduced motion active (tap to enable motion)'
                : 'Motion active (tap to reduce motion)'
            }
            aria-label={
              reducedMotion ? 'Enable animations' : 'Reduce motion animations'
            }
            aria-pressed={reducedMotion}
            className={`pearl-glass flex items-center justify-center w-11 h-11 rounded-full transition-colors ${
              reducedMotion ? 'bg-[#0F3557] text-white border-[#0F3557]' : 'text-[#0F3557]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleAudio}
            title={
              audioEnabled
                ? 'Gentle harmonic chimes ON'
                : 'Silent by default (tap for gentle chimes)'
            }
            aria-label={
              audioEnabled ? 'Mute gentle UI chimes' : 'Unmute gentle UI chimes'
            }
            aria-pressed={audioEnabled}
            className="pearl-glass flex items-center gap-1.5 px-3 h-11 rounded-full text-xs font-medium text-[#0F3557] transition-all hover:bg-white/75"
          >
            {audioEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-[#1C4B76]" />
                <span className="hidden sm:inline">Chimes On</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-[#0F3557]/70" />
                <span className="hidden sm:inline">Silent</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleOpenBooking()}
            className="bg-[#0F3557] hover:bg-[#1C4B76] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold px-4 sm:px-5 h-11 rounded-full shadow-lg shadow-[#0F3557]/20 transition-all flex items-center gap-1.5"
          >
            <span>Book Visit</span>
          </button>
        </div>
      </header>

      {/* ====================================================================
          STAGE OVERLAY CONTENT
      ==================================================================== */}
      <main
        ref={stageContentRef}
        className="pointer-events-none relative z-20 flex flex-col justify-between h-[calc(100dvh-76px)] sm:h-[calc(100dvh-88px)] px-4 sm:px-8 pb-5 sm:pb-7"
      >
        {/* TOP HERO / STAGE HEADLINE AREA */}
        <div className="pt-2 sm:pt-4 text-center max-w-xl mx-auto">
          {activeStage === 0 && (
            <>
              <p className="gsap-stage-item text-[10px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#0F3557]/80 mb-1.5">
                PRECISION DENTISTRY &bull; PERSONALIZED CARE
              </p>
              <h1 className="gsap-stage-item text-[28px] sm:text-5xl font-bold tracking-tight text-white drop-shadow-[0_2px_14px_rgba(15,53,87,0.28)] leading-[1.12]">
                Pearl: The art of gentle smiles.
              </h1>
              <p className="gsap-stage-item mt-2 sm:mt-3 text-xs sm:text-base font-medium text-[#0F3557]/90 max-w-md mx-auto leading-relaxed">
                Modern restorative &amp; cosmetic dentistry designed around precision,
                comfort, and results that feel completely natural.
              </p>
            </>
          )}

          {activeStage === 1 && (
            <>
              <p className="gsap-stage-item text-[10px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#0F3557]/80 mb-1.5">
                02 &bull; DIGITAL SMILE PLANNING
              </p>
              <h2 className="gsap-stage-item text-2xl sm:text-4xl font-bold tracking-tight text-white drop-shadow-[0_2px_14px_rgba(15,53,87,0.28)] leading-tight">
                Micro-accurate 3D mapping.
              </h2>
              <p className="gsap-stage-item mt-2 text-xs sm:text-sm font-medium text-[#0F3557]/90 max-w-md mx-auto">
                Every contour is digitally previewed in micron-level detail before
                treatment begins—eliminating guesswork and preserving healthy enamel.
              </p>
            </>
          )}

          {activeStage === 2 && (
            <>
              <p className="gsap-stage-item text-[10px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#0F3557]/80 mb-1.5">
                03 &bull; SENSORY-FIRST GENTLE CARE
              </p>
              <h2 className="gsap-stage-item text-2xl sm:text-4xl font-bold tracking-tight text-white drop-shadow-[0_2px_14px_rgba(15,53,87,0.28)] leading-tight">
                Calm, quiet, unhurried.
              </h2>
              <p className="gsap-stage-item mt-2 text-xs sm:text-sm font-medium text-[#0F3557]/90 max-w-md mx-auto">
                Warm crystalline aesthetics, computer-guided painless micro-anesthesia,
                and whisper-quiet suites crafted for anxious patients.
              </p>
            </>
          )}

          {activeStage === 3 && (
            <>
              <p className="gsap-stage-item text-[10px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#0F3557]/80 mb-1.5">
                04 &bull; TAILORED TREATMENTS
              </p>
              <h2 className="gsap-stage-item text-2xl sm:text-4xl font-bold tracking-tight text-white drop-shadow-[0_2px_14px_rgba(15,53,87,0.28)] leading-tight">
                Natural harmony, built to last.
              </h2>
            </>
          )}
        </div>

        {/* MIDDLE FLOATING CALLOUT PILLS */}
        <div className="my-auto w-full max-w-4xl mx-auto">
          {activeStage === 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4 px-1">
              <button
                type="button"
                onClick={() => changeStage(1)}
                className="gsap-stage-item pointer-events-auto pearl-glass hover:bg-white/75 active:scale-[0.98] transition-all rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center gap-3 self-start sm:self-auto max-w-[240px] sm:max-w-[260px] text-left"
              >
                <span className="w-8 h-8 rounded-full bg-[#0F3557] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Check className="w-4 h-4 stroke-[2.5]" />
                </span>
                <span>
                  <span className="block text-xs sm:text-sm font-bold text-[#0F3557]">
                    Precision
                  </span>
                  <span className="block text-[11px] text-[#1C4B76] leading-tight">
                    Digital Smile Planning
                  </span>
                </span>
              </button>

              {!hasInteracted3D && (
                <div className="gsap-stage-item hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/40 backdrop-blur-md border border-white/50 text-[11px] font-medium text-[#0F3557]/80">
                  <Eye className="w-3.5 h-3.5" />
                  <span>Drag 3D tooth to inspect</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => changeStage(2)}
                className="gsap-stage-item pointer-events-auto pearl-glass-deep hover:bg-[#16456E]/70 active:scale-[0.98] transition-all rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center gap-3 self-end sm:self-auto max-w-[240px] sm:max-w-[260px] text-left text-white"
              >
                <span className="w-8 h-8 rounded-full bg-white text-[#0F3557] flex items-center justify-center shrink-0 shadow-sm">
                  <Check className="w-4 h-4 stroke-[2.5]" />
                </span>
                <span>
                  <span className="block text-xs sm:text-sm font-bold text-white">
                    Comfort
                  </span>
                  <span className="block text-[11px] text-white/85 leading-tight">
                    Gentle, patient-first care
                  </span>
                </span>
              </button>
            </div>
          )}

          {activeStage === 1 && (
            <div className="flex justify-center sm:justify-start">
              <div className="gsap-stage-item pointer-events-auto pearl-glass rounded-3xl p-4 sm:p-5 max-w-sm">
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="w-8 h-8 rounded-xl bg-[#0F3557] text-white flex items-center justify-center">
                    <ScanLine className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#0F3557]">
                      3D Optical Scan Active
                    </h3>
                    <p className="text-[11px] text-[#1C4B76]">
                      20-micron ceramic fit accuracy
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#0F3557]/85 leading-relaxed mb-3">
                  Rotate the wireframe model to inspect cusp symmetry and root
                  alignment mapped by our low-dose optical scanner.
                </p>
                <div className="flex items-center gap-2 text-[11px] font-semibold text-[#0F3557]">
                  <span className="px-2.5 py-1 rounded-full bg-white/70 border border-white">
                    No messy impressions
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/70 border border-white">
                    Same-day preview
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeStage === 2 && (
            <div className="flex justify-center sm:justify-end">
              <div className="gsap-stage-item pointer-events-auto pearl-glass rounded-3xl p-4 sm:p-5 max-w-sm">
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="w-8 h-8 rounded-xl bg-[#3CA1E6] text-white flex items-center justify-center">
                    <HeartHandshake className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#0F3557]">
                      Zero-Anxiety Protocol
                    </h3>
                    <p className="text-[11px] text-[#1C4B76]">
                      Designed for sensitive smiles
                    </p>
                  </div>
                </div>
                <ul className="space-y-1.5 text-xs text-[#0F3557]/90">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#1C4B76] shrink-0" />
                    <span>Warmed, computer-regulated micro-numbing</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#1C4B76] shrink-0" />
                    <span>Active acoustic cancellation &amp; ceiling cinema</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#1C4B76] shrink-0" />
                    <span>Hand-signal pause control at any moment</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeStage === 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 max-w-3xl mx-auto">
              {[
                {
                  title: 'Restorative',
                  desc: 'Biomimetic porcelain inlays & enamel-preserving care.',
                  tag: 'Biomimetic'
                },
                {
                  title: 'Cosmetic',
                  desc: 'Ultra-thin hand-layered veneers & gentle whitening.',
                  tag: 'Natural Light'
                },
                {
                  title: 'Implants',
                  desc: 'Computer-guided titanium & ceramic root restoration.',
                  tag: '3D Guided'
                }
              ].map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => handleOpenBooking(item.title)}
                  className="gsap-stage-item pointer-events-auto pearl-glass hover:bg-white/80 active:scale-[0.98] transition-all rounded-2xl p-3.5 sm:p-4 text-left flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#1C4B76]">
                        {item.tag}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#0F3557] opacity-70 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-[#0F3557]">
                      {item.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-[#0F3557]/80 mt-1 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ====================================================================
            BOTTOM TRUST BAR, PRIMARY CTA & THUMB-FRIENDLY JOURNEY STEPPER
        ==================================================================== */}
        <div className="w-full max-w-5xl mx-auto flex flex-col gap-3">
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => handleOpenBooking()}
              className="pointer-events-auto bg-[#0F3557] hover:bg-[#1C4B76] active:scale-[0.98] text-white font-semibold text-sm sm:text-base px-7 py-3.5 rounded-full shadow-xl shadow-[#0F3557]/25 transition-all flex items-center gap-2 min-h-[48px]"
            >
              <Calendar className="w-4 h-4 text-[#7BC8F6]" />
              <span>Book a Consultation</span>
            </button>
            <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] uppercase text-white/90 drop-shadow-sm">
              RESTORATIVE &nbsp;/&nbsp; COSMETIC &nbsp;/&nbsp; IMPLANTS
            </p>
          </div>

          <div className="flex items-end justify-between gap-2 pt-1">
            <div className="gsap-hero-reveal text-left">
              <div className="text-xl sm:text-3xl font-bold text-white leading-none drop-shadow-sm">
                1,500+
              </div>
              <div className="text-[10px] sm:text-xs font-medium text-white/90 leading-tight mt-1 max-w-[130px] sm:max-w-[165px]">
                patients cared for with precision
              </div>
            </div>

            <div
              role="navigation"
              aria-label="Journey step controls"
              className="pointer-events-auto pearl-glass rounded-full p-1 flex items-center gap-1"
            >
              <button
                type="button"
                onClick={() => changeStage(activeStage - 1)}
                disabled={activeStage === 0}
                aria-label="Previous journey step"
                className="w-11 h-11 rounded-full flex items-center justify-center text-[#0F3557] disabled:opacity-30 hover:bg-white/60 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5 px-1">
                {stages.map((s) => {
                  const active = s.id === activeStage;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => changeStage(s.id)}
                      aria-label={`Step ${s.id + 1}: ${s.label}`}
                      aria-current={active ? 'step' : undefined}
                      className={`h-11 px-2.5 rounded-full flex items-center justify-center transition-all text-xs font-bold ${
                        active
                          ? 'bg-[#0F3557] text-white min-w-[68px]'
                          : 'text-[#0F3557]/75 hover:bg-white/50 min-w-[36px]'
                      }`}
                    >
                      {active ? s.label : s.short}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => changeStage(activeStage + 1)}
                disabled={activeStage === stages.length - 1}
                aria-label="Next journey step"
                className="w-11 h-11 rounded-full flex items-center justify-center text-[#0F3557] disabled:opacity-30 hover:bg-white/60 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                changeStage(activeStage < stages.length - 1 ? activeStage + 1 : 0)
              }
              aria-label="Advance journey stage"
              className="pointer-events-auto relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-transform shrink-0"
            >
              <svg
                viewBox="0 0 100 100"
                className="w-full h-full spin-badge opacity-90"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="pearlCirclePath"
                    d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                  />
                </defs>
                <text
                  fill="#ffffff"
                  fontSize="10.5"
                  fontWeight="600"
                  letterSpacing="2.4"
                >
                  <textPath href="#pearlCirclePath">
                    SWIPE OR TAP &bull; EXPLORE &bull;
                  </textPath>
                </text>
              </svg>
              <span className="absolute w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white/65 bg-white/15 backdrop-blur-sm flex items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5 text-white rotate-90" />
              </span>
            </button>
          </div>
        </div>
      </main>

      {/* ====================================================================
          INTERACTIVE CONSULTATION FROSTED DRAWER / MODAL
      ==================================================================== */}
      {bookingOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-drawer-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0F3557]/35 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white/88 backdrop-blur-2xl border border-white shadow-2xl p-5 sm:p-6 text-[#0F3557] max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#1C4B76]">
                  PEARL CONCIERGE
                </span>
                <h2
                  id="booking-drawer-title"
                  className="text-xl font-bold text-[#0F3557]"
                >
                  Reserve Your Gentle Visit
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBookingOpen(false)}
                aria-label="Close consultation drawer"
                className="w-11 h-11 rounded-full bg-[#EDF4FA] hover:bg-[#D6E7F5] flex items-center justify-center text-[#0F3557] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingSubmitted ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#0F3557] text-white flex items-center justify-center mx-auto shadow-lg">
                  <Check className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-[#0F3557]">
                    We look forward to welcoming you
                    {patientName.trim() ? `, ${patientName.trim()}` : ''}.
                  </h3>
                  <p className="text-xs sm:text-sm text-[#1C4B76] max-w-xs mx-auto">
                    Your {selectedTreatment.toLowerCase()} consultation is reserved
                    with <strong>{selectedComfort}</strong> ({selectedTime}).
                  </p>
                </div>
                <div className="rounded-2xl bg-[#EDF4FA] p-3.5 text-xs text-[#0F3557]/85 flex items-center justify-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#1C4B76] shrink-0" />
                  <span>Complimentary 3D Digital Smile Preview included</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingOpen(false)}
                  className="w-full h-12 rounded-full bg-[#0F3557] text-white font-semibold text-sm hover:bg-[#1C4B76] transition-colors"
                >
                  Return to 3D Journey
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#1C4B76] mb-2">
                    1. Treatment Focus
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Restorative', 'Cosmetic', 'Implants'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedTreatment(t)}
                        className={`min-h-[44px] px-2 rounded-xl text-xs font-semibold border transition-all ${
                          selectedTreatment === t
                            ? 'bg-[#0F3557] text-white border-[#0F3557] shadow-sm'
                            : 'bg-white/70 text-[#0F3557] border-[#D6E7F5] hover:bg-white'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#1C4B76] mb-2">
                    2. Gentle Comfort Preference
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      'Quiet Acoustic Suite',
                      'Step-by-Step Pacing',
                      'Warm Micro-Numbing',
                      'First-Visit Conversation Only'
                    ].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelectedComfort(c)}
                        className={`min-h-[44px] px-3 rounded-xl text-xs font-medium border text-left flex items-center justify-between transition-all ${
                          selectedComfort === c
                            ? 'bg-[#D6E7F5] text-[#0F3557] border-[#0F3557] font-semibold'
                            : 'bg-white/70 text-[#0F3557]/85 border-[#D6E7F5] hover:bg-white'
                        }`}
                      >
                        <span>{c}</span>
                        {selectedComfort === c && (
                          <Check className="w-3.5 h-3.5 text-[#0F3557] shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="pearl-time-select"
                      className="block text-xs font-bold uppercase tracking-wider text-[#1C4B76] mb-1.5"
                    >
                      3. Preferred Window
                    </label>
                    <select
                      id="pearl-time-select"
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      className="w-full h-11 rounded-xl bg-white/85 border border-[#D6E7F5] px-3 text-xs font-semibold text-[#0F3557] focus:outline-none focus:border-[#0F3557]"
                    >
                      <option>Morning &bull; 09:30</option>
                      <option>Midday &bull; 12:15</option>
                      <option>Afternoon &bull; 15:00</option>
                      <option>Evening &bull; 17:30</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="pearl-patient-name"
                      className="block text-xs font-bold uppercase tracking-wider text-[#1C4B76] mb-1.5"
                    >
                      Your Name (Optional)
                    </label>
                    <input
                      id="pearl-patient-name"
                      type="text"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="e.g., Elena"
                      className="w-full h-11 rounded-xl bg-white/85 border border-[#D6E7F5] px-3 text-xs font-medium text-[#0F3557] placeholder:text-[#0F3557]/40 focus:outline-none focus:border-[#0F3557]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-full bg-[#0F3557] hover:bg-[#1C4B76] active:scale-[0.99] text-white font-semibold text-sm shadow-lg shadow-[#0F3557]/20 transition-all flex items-center justify-center gap-2 mt-2"
                >
                  <SparklesIcon className="w-4 h-4 text-[#7BC8F6]" />
                  <span>Confirm Gentle Consultation</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}