import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, DoorOpen, Pause, Play, RotateCcw } from 'lucide-react';
import type { InternalComponentId } from './ThreePcLab';

export type WorkstationPartId =
  | 'monitor'
  | 'keyboard'
  | 'mouse'
  | 'case'
  | 'speaker'
  | 'printer'
  | 'scanner'
  | 'webcam'
  | 'microphone';

export type Lab3DPartId = WorkstationPartId | InternalComponentId;

const INTERNAL_IDS_SET = new Set<string>([
  'cpu',
  'motherboard',
  'ram',
  'ssd',
  'hdd',
  'gpu',
  'psu',
  'cooling',
]);

type CameraPresetKey = 'main' | 'top' | 'input' | 'case' | 'output';

interface ThreeWorkstationLabProps {
  selectedId: Lab3DPartId | null;
  onSelect: (id: Lab3DPartId) => void;
  exploredIds: string[];
  exploredInternalIds?: string[];
}

const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  main: { label: 'Utama', pos: [0.5, 4.15, 8.8], target: [0.0, 0.35, 0.0] },
  top: { label: 'Atas', pos: [0.0, 7.8, 2.2], target: [0.0, 0.2, 0.0] },
  input: { label: 'Input', pos: [-2.2, 2.5, 4.4], target: [-0.9, 0.35, 0.65] },
  case: { label: 'Isi Casing PC', pos: [-0.05, 1.52, 2.08], target: [2.25, 1.0, -0.14] },
  output: { label: 'Output', pos: [-4.6, 2.6, 4.3], target: [-2.2, 0.55, -0.25] },
};

const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createMonitorScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 256, 160);
  bg.addColorStop(0, '#071426');
  bg.addColorStop(1, '#0d2b45');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 160);

  ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 256; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 160);
    ctx.stroke();
  }
  for (let y = 0; y < 160; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(0, 0, 256, 20);
  ctx.fillStyle = '#22d3ee';
  ctx.font = 'bold 9px sans-serif';
  ctx.fillText('KOMPUTER LAB 3D', 10, 13);
  ctx.fillStyle = '#f59e0b';
  ctx.font = '7px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('OUTPUT VISUAL', 246, 13);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f2337';
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 1.5;
  ctx.fillRect(18, 32, 134, 104);
  ctx.strokeRect(18, 32, 134, 104);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 9px sans-serif';
  ctx.fillText('Laporan Informatika', 28, 49);
  ctx.fillStyle = '#94a3b8';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(28, 60 + i * 10, i === 5 ? 64 : 110, 4);
  }

  ctx.fillStyle = '#0b192c';
  ctx.fillRect(162, 32, 76, 104);
  const bars = [
    { label: 'IN', h: 36, color: '#22d3ee' },
    { label: 'CPU', h: 60, color: '#2563eb' },
    { label: 'RAM', h: 46, color: '#f59e0b' },
    { label: 'OUT', h: 52, color: '#0d9488' },
  ];
  bars.forEach((b, i) => {
    const bx = 171 + i * 16;
    ctx.fillStyle = b.color;
    ctx.fillRect(bx, 116 - b.h, 10, b.h);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 6px monospace';
    ctx.fillText(b.label, bx - 1, 126);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKeyboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 96);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(5, 5, 246, 86);

  const rows = [14, 13, 12, 10];
  rows.forEach((cols, r) => {
    const keyW = (236 - (cols - 1) * 3) / cols;
    const y = 11 + r * 15;
    for (let c = 0; c < cols; c++) {
      const x = 10 + c * (keyW + 3);
      ctx.fillStyle = c === 0 && r > 0 ? '#1d4ed8' : '#334155';
      ctx.fillRect(x, y, keyW, 12);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x + 2, y + 2, keyW - 4, 2);
    }
  });
  ctx.fillStyle = '#334155';
  ctx.fillRect(10, 72, 31, 13);
  ctx.fillRect(44, 72, 26, 13);
  ctx.fillStyle = '#0891b2';
  ctx.fillRect(73, 72, 106, 13);
  ctx.fillStyle = '#334155';
  ctx.fillRect(182, 72, 29, 13);
  ctx.fillRect(214, 72, 32, 13);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPaperTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(12, 12, 104, 10);
  ctx.fillStyle = '#475569';
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(12, 34 + i * 10, i % 3 === 2 ? 70 : 102, 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDeskShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 12, 64, 64, 61);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(0.65, 'rgba(0,0,0,0.18)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function createMiniPcbTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0d1f2d';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(34, 211, 238, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 16; i < 240; i += 20) {
    ctx.beginPath();
    ctx.moveTo(12, i);
    ctx.lineTo(80, i);
    ctx.lineTo(100, i + 10);
    ctx.lineTo(220, i + 10);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(13, 148, 136, 0.36)';
  ctx.lineWidth = 2;
  for (let x = 28; x < 236; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 14);
    ctx.lineTo(x, 140);
    ctx.lineTo(x + 12, 160);
    ctx.lineTo(x + 12, 242);
    ctx.stroke();
  }
  ctx.fillStyle = '#f59e0b';
  for (let i = 0; i < 24; i++) {
    ctx.beginPath();
    ctx.arc(22 + ((i * 53) % 210), 22 + ((i * 89) % 210), 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMiniCpuLidTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, '#e2e8f0');
  grad.addColorStop(0.5, '#94a3b8');
  grad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, 108, 108);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CPU', 64, 58);
  ctx.fillStyle = '#0d9488';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('PROSESOR', 64, 86);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface DataPacket {
  curve: THREE.CatmullRomCurve3;
  mesh: THREE.Mesh;
  speed: number;
  t: number;
}

export const ThreeWorkstationLab: React.FC<ThreeWorkstationLabProps> = ({
  selectedId,
  onSelect,
  exploredIds,
  exploredInternalIds = [],
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelect);
  const selectedIdRef = useRef(selectedId);
  const applyHighlightRef = useRef<((id: Lab3DPartId | null) => void) | null>(null);
  const startPresetRef = useRef<((key: CameraPresetKey) => void) | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const dataFlowRef = useRef(false);
  const glassOpenRef = useRef(false);

  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [dataFlowOn, setDataFlowOn] = useState(false);
  const [glassOpen, setGlassOpen] = useState(false);
  const [activePreset, setActivePreset] = useState<CameraPresetKey>('main');
  const [dockCollapsed, setDockCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [webglError, setWebglError] = useState(false);

  const totalExplored = new Set([...exploredIds, ...exploredInternalIds]).size;

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
    applyHighlightRef.current?.(selectedId);
    if (selectedId && INTERNAL_IDS_SET.has(selectedId)) {
      if (!glassOpenRef.current) {
        glassOpenRef.current = true;
        setGlassOpen(true);
      }
      setActivePreset('case');
      startPresetRef.current?.('case');
    }
    requestRenderRef.current?.();
  }, [selectedId]);

  const handleToggleDataFlow = () => {
    setDataFlowOn((prev) => {
      const next = !prev;
      dataFlowRef.current = next;
      requestRenderRef.current?.();
      return next;
    });
  };

  const handleToggleGlass = () => {
    setGlassOpen((prev) => {
      const next = !prev;
      glassOpenRef.current = next;
      requestRenderRef.current?.();
      return next;
    });
  };

  const handlePreset = (key: CameraPresetKey) => {
    setActivePreset(key);
    if (key === 'case' && !glassOpenRef.current) {
      glassOpenRef.current = true;
      setGlassOpen(true);
    }
    startPresetRef.current?.(key);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const isSoftwareGl = detectSoftwareGl();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });

      const width = container.clientWidth || 800;
      const height = container.clientHeight || 480;
      renderer.setSize(width, height);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = !isSoftwareGl;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.setAttribute(
        'aria-label',
        'Laboratorium komputer 3D interaktif dengan perangkat input, output, casing PC, dan aliran data'
      );
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#091322');
      scene.fog = new THREE.Fog('#091322', 13, 28);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmrem.dispose();

      const aspect = width / height;
      const getMainCameraPos = (a: number): [number, number, number] => {
        if (a < 0.9) return [0.4, 5.4, 13.8];
        if (a < 1.15) return [0.45, 4.7, 11.2];
        return CAMERA_PRESETS.main.pos;
      };

      const camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 60);
      camera.position.set(...getMainCameraPos(aspect));

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(...CAMERA_PRESETS.main.target);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.minDistance = 2.6;
      controls.maxDistance = 16.5;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.update();

      // Studio 3-point warm/cool lighting (no extra PointLight for faster fragment shading)
      const hemi = new THREE.HemisphereLight('#a5d8ff', '#1e293b', 1.35);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight('#fff3db', 2.15);
      keyLight.position.set(5.5, 9, 6);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.left = -6.5;
      keyLight.shadow.camera.right = 6.5;
      keyLight.shadow.camera.top = 6.5;
      keyLight.shadow.camera.bottom = -6.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#22d3ee', 1.25);
      rimLight.position.set(-6, 4.5, -5);
      scene.add(rimLight);

      // Floor grid & contact shadow underneath workbench
      const grid = new THREE.GridHelper(22, 22, '#1e3a5f', '#0f2337');
      grid.position.y = -1.6;
      scene.add(grid);

      const shadowTex = createDeskShadowTexture();
      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(10.5, 5.8),
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.65,
        })
      );
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = -1.58;
      scene.add(shadowPlane);

      // Procedural Textures (capped anisotropy for smooth mobile GPU performance)
      const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      const screenTex = createMonitorScreenTexture();
      screenTex.anisotropy = maxAniso;
      const kbTex = createKeyboardTexture();
      kbTex.anisotropy = maxAniso;
      const paperTex = createPaperTexture();
      paperTex.anisotropy = maxAniso;
      const miniPcbTex = createMiniPcbTexture();
      miniPcbTex.anisotropy = maxAniso;
      const miniCpuTex = createMiniCpuLidTexture();
      miniCpuTex.anisotropy = maxAniso;
      const disposables: { dispose: () => void }[] = [
        screenTex,
        kbTex,
        paperTex,
        miniPcbTex,
        miniCpuTex,
        shadowTex,
        envTex,
      ];

      // Shared Workbench Desk (top flush at y = 0)
      const deskGroup = new THREE.Group();
      const deskTopMat = new THREE.MeshStandardMaterial({
        color: '#172538',
        roughness: 0.68,
        metalness: 0.14,
      });
      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.16, 3.2), deskTopMat);
      deskTop.position.set(0, -0.08, 0);
      deskTop.receiveShadow = !isSoftwareGl;
      deskTop.castShadow = !isSoftwareGl;

      const edgeStrip = new THREE.Mesh(
        new THREE.BoxGeometry(7.64, 0.04, 0.04),
        new THREE.MeshStandardMaterial({
          color: '#22d3ee',
          emissive: '#0891b2',
          emissiveIntensity: 0.45,
          roughness: 0.3,
        })
      );
      edgeStrip.position.set(0, -0.02, 1.6);

      const legMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        metalness: 0.72,
        roughness: 0.38,
      });
      const legPositions: [number, number][] = [
        [-3.4, -1.25],
        [3.4, -1.25],
        [-3.4, 1.25],
        [3.4, 1.25],
      ];
      legPositions.forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.44, 0.14), legMat);
        leg.position.set(lx, -0.88, lz);
        leg.castShadow = !isSoftwareGl;
        deskGroup.add(leg);
      });

      const deskMat = new THREE.Mesh(
        new THREE.BoxGeometry(2.65, 0.02, 1.25),
        new THREE.MeshStandardMaterial({
          color: '#0b1220',
          roughness: 0.92,
          metalness: 0.05,
        })
      );
      deskMat.position.set(-0.2, 0.01, 0.78);
      deskMat.receiveShadow = !isSoftwareGl;

      deskGroup.add(deskTop, edgeStrip, deskMat);
      scene.add(deskGroup);

      // Registry for interactive devices (9 desk + 8 internal PC parts)
      const partMeshes: Record<Lab3DPartId, THREE.Mesh[]> = {
        monitor: [],
        keyboard: [],
        mouse: [],
        case: [],
        speaker: [],
        printer: [],
        scanner: [],
        webcam: [],
        microphone: [],
        cpu: [],
        motherboard: [],
        ram: [],
        ssd: [],
        hdd: [],
        gpu: [],
        psu: [],
        cooling: [],
      };
      const partGroups: Partial<Record<Lab3DPartId, THREE.Group>> = {};
      const interactables: THREE.Mesh[] = [];

      const registerDevice = (id: Lab3DPartId, label: string, group: THREE.Group, parent: THREE.Object3D = scene) => {
        partGroups[id] = group;
        group.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const m = child as THREE.Mesh;
            m.castShadow = !isSoftwareGl;
            m.receiveShadow = !isSoftwareGl;
            m.userData.partId = id;
            m.userData.label = label;
            partMeshes[id].push(m);
            interactables.push(m);
          }
        });
        parent.add(group);
      };

      // 1. Monitor (Output) — centered at x = -0.2, z = -0.58
      const monitorGroup = new THREE.Group();
      const darkMetal = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.35 });
      const matteShell = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.25, roughness: 0.62 });
      const monBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.56), darkMetal);
      monBase.position.set(0, 0.03, 0);
      const monStem = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.74, 0.12), darkMetal);
      monStem.position.set(0, 0.4, -0.1);
      const monBody = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.38, 0.12), matteShell);
      monBody.position.set(0, 1.18, -0.02);
      const monScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 1.24),
        new THREE.MeshStandardMaterial({
          map: screenTex,
          emissiveMap: screenTex,
          emissive: '#ffffff',
          emissiveIntensity: 0.48,
          roughness: 0.18,
          metalness: 0.08,
        })
      );
      monScreen.position.set(0, 1.18, 0.045);
      const monLed = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.025, 0.02),
        new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 0.9 })
      );
      monLed.position.set(0.95, 0.53, 0.05);
      monitorGroup.add(monBase, monStem, monBody, monScreen, monLed);
      monitorGroup.position.set(-0.2, 0, -0.58);
      registerDevice('monitor', 'Monitor (Output)', monitorGroup);

      // 2. Webcam (Input) — mounted on top edge of monitor
      const webcamGroup = new THREE.Group();
      const camClip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.18), darkMetal);
      const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.13, 0.16), matteShell);
      camBody.position.set(0, 0.08, 0.02);
      const camLensRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.05, 18),
        new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.85, roughness: 0.22 })
      );
      camLensRing.rotation.x = Math.PI / 2;
      camLensRing.position.set(0, 0.08, 0.11);
      const camGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, 0.02, 16),
        new THREE.MeshStandardMaterial({
          color: '#22d3ee',
          emissive: '#0891b2',
          emissiveIntensity: 0.65,
          roughness: 0.08,
          metalness: 0.2,
        })
      );
      camGlass.rotation.x = Math.PI / 2;
      camGlass.position.set(0, 0.08, 0.13);
      webcamGroup.add(camClip, camBody, camLensRing, camGlass);
      webcamGroup.position.set(-0.2, 1.88, -0.6);
      registerDevice('webcam', 'Webcam (Input)', webcamGroup);

      // 3. Keyboard (Input)
      const kbGroup = new THREE.Group();
      const kbBase = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.07, 0.62), darkMetal);
      kbBase.position.y = 0.055;
      const kbFace = new THREE.Mesh(
        new THREE.PlaneGeometry(1.62, 0.56),
        new THREE.MeshStandardMaterial({
          map: kbTex,
          roughness: 0.55,
          metalness: 0.12,
        })
      );
      kbFace.rotation.x = -Math.PI / 2;
      kbFace.position.set(0, 0.092, 0);
      const kbBar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.03, 0.08), matteShell);
      kbBar.position.set(0, 0.04, -0.26);
      kbGroup.add(kbBase, kbFace, kbBar);
      kbGroup.rotation.x = 0.06;
      kbGroup.position.set(-0.42, 0.0, 0.82);
      registerDevice('keyboard', 'Keyboard (Input)', kbGroup);

      // 4. Mouse (Input)
      const mouseGroup = new THREE.Group();
      const mouseBody = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 20, 14),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.42, metalness: 0.25 })
      );
      mouseBody.scale.set(0.88, 0.55, 1.38);
      mouseBody.position.y = 0.07;
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.03, 14),
        new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#0891b2', emissiveIntensity: 0.5 })
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(0, 0.135, -0.07);
      const mouseRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.15, 0.012, 8, 22),
        new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#06b6d4', emissiveIntensity: 0.45 })
      );
      mouseRim.rotation.x = Math.PI / 2;
      mouseRim.scale.set(0.95, 1.38, 1);
      mouseRim.position.set(0, 0.03, 0);
      mouseGroup.add(mouseBody, wheel, mouseRim);
      mouseGroup.position.set(0.82, 0.0, 0.85);
      registerDevice('mouse', 'Mouse (Input)', mouseGroup);

      // 5. Hollow Cutaway PC Tower (Casing Komputer — NOT CPU!) + 8 clickable internal components
      const caseGroup = new THREE.Group();
      caseGroup.position.set(2.25, 0, -0.18);
      scene.add(caseGroup);

      const shellGroup = new THREE.Group();
      const towerMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.68, roughness: 0.36 });
      const innerMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.45, roughness: 0.58 });

      const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 1.82), towerMat);
      basePlate.position.set(0, 0.04, 0);
      const topPlate = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 1.82), towerMat);
      topPlate.position.set(0, 2.0, 0);
      const backPlate = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.92, 0.08), towerMat);
      backPlate.position.set(0, 1.02, -0.87);
      const rightPlate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.92, 1.82), towerMat);
      rightPlate.position.set(0.48, 1.02, 0);
      const moboTray = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.84, 1.66), innerMat);
      moboTray.position.set(0.42, 1.02, 0);
      const frontBezel = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.92, 0.08), towerMat);
      frontBezel.position.set(0, 1.02, 0.87);

      // Left frame border trim around glass opening
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.68), darkMetal);
      railTop.position.set(-0.49, 1.93, 0);
      const railBot = railTop.clone();
      railBot.position.set(-0.49, 0.11, 0);
      const railBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.88, 0.06), darkMetal);
      railBack.position.set(-0.49, 1.02, -0.82);
      const railFront = railBack.clone();
      railFront.position.set(-0.49, 1.02, 0.82);

      const frontStripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 1.72, 0.05),
        new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#0891b2', emissiveIntensity: 0.78 })
      );
      frontStripe.position.set(-0.34, 1.02, 0.915);
      const powerBtn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.04, 16),
        new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#f59e0b', emissiveIntensity: 0.78 })
      );
      powerBtn.position.set(0.28, 2.05, 0.64);

      shellGroup.add(
        basePlate,
        topPlate,
        backPlate,
        rightPlate,
        moboTray,
        frontBezel,
        railTop,
        railBot,
        railBack,
        railFront,
        frontStripe,
        powerBtn
      );
      registerDevice('case', 'Casing Komputer (Bukan CPU!)', shellGroup, caseGroup);

      // Sliding tempered-glass left panel (lightweight MeshStandardMaterial; NOT in interactables so clicks pass through!)
      const glassPanelMat = new THREE.MeshStandardMaterial({
        color: '#93c5fd',
        transparent: true,
        opacity: 0.16,
        roughness: 0.1,
        metalness: 0.12,
        depthWrite: false,
      });
      const glassSide = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.78, 1.62), glassPanelMat);
      glassSide.renderOrder = 10;
      glassSide.position.set(-0.51, 1.02, 0);
      caseGroup.add(glassSide);

      // === 8 Clickable Internal PC Components inside the Case (facing -X) ===
      // 5a. Motherboard (vertical against right tray)
      const moboGroup = new THREE.Group();
      const moboBoard = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 1.24, 1.06),
        new THREE.MeshStandardMaterial({
          map: miniPcbTex,
          color: '#ffffff',
          roughness: 0.58,
          metalness: 0.2,
        })
      );
      const ioShield = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.44, 0.12),
        new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.85, roughness: 0.25 })
      );
      ioShield.position.set(-0.08, 0.30, -0.46);
      const chipset = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.24, 0.24),
        new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.35 })
      );
      chipset.position.set(-0.05, -0.32, 0.26);
      const vrmBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.42, 0.10),
        new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.72, roughness: 0.3 })
      );
      vrmBar.position.set(-0.05, 0.28, -0.34);
      moboGroup.add(moboBoard, ioShield, chipset, vrmBar);
      moboGroup.position.set(0.36, 1.15, -0.06);
      registerDevice('motherboard', 'Motherboard (Internal)', moboGroup, caseGroup);

      // 5b. CPU / Prosesor (visible square IHS lid facing -X)
      const cpuGroup = new THREE.Group();
      const cpuSub = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.30, 0.30),
        new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.52, metalness: 0.22 })
      );
      const cpuGold = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.31, 0.31),
        new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.9, roughness: 0.2 })
      );
      cpuGold.position.x = 0.015;
      const cpuLid = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.24, 0.24),
        new THREE.MeshStandardMaterial({
          map: miniCpuTex,
          color: '#ffffff',
          metalness: 0.82,
          roughness: 0.24,
        })
      );
      cpuLid.position.x = -0.025;
      cpuGroup.add(cpuGold, cpuSub, cpuLid);
      cpuGroup.position.set(0.31, 1.38, -0.18);
      registerDevice('cpu', 'CPU / Prosesor (Internal)', cpuGroup, caseGroup);

      // 5c. Sistem Pendingin (Top radiator fan + rear exhaust fan so CPU remains unobstructed!)
      const coolGroup = new THREE.Group();
      const radBlock = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.14, 0.96),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.8, roughness: 0.3 })
      );
      radBlock.position.set(0.08, 1.84, -0.12);
      const topFanMat = new THREE.MeshStandardMaterial({
        color: '#22d3ee',
        emissive: '#0891b2',
        emissiveIntensity: 0.55,
        roughness: 0.25,
      });
      [-0.24, 0.18].forEach((fz) => {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 18), matteShell);
        ring.position.set(0.08, 1.75, fz - 0.1);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 14), topFanMat);
        hub.position.set(0.08, 1.74, fz - 0.1);
        coolGroup.add(ring, hub);
      });
      // Rear exhaust fan
      const rearFrame = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.08), matteShell);
      rearFrame.position.set(0.08, 1.42, -0.78);
      const rearHub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 18), topFanMat);
      rearHub.rotation.x = Math.PI / 2;
      rearHub.position.set(0.08, 1.42, -0.78);
      // Copper heatpipes linking top radiator down to upper CPU socket edge
      const pipeMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.9, roughness: 0.22 });
      [-0.23, -0.13].forEach((pz) => {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.24, 8), pipeMat);
        pipe.position.set(0.24, 1.62, pz);
        coolGroup.add(pipe);
      });
      coolGroup.add(radBlock, rearFrame, rearHub);
      registerDevice('cooling', 'Sistem Pendingin (Internal)', coolGroup, caseGroup);

      // 5d. RAM (2 vertical DDR sticks with cyan RGB bar)
      const ramGroup = new THREE.Group();
      for (let i = 0; i < 2; i++) {
        const stick = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.48, 0.045),
          new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.72, roughness: 0.32 })
        );
        const rgbBar = new THREE.Mesh(
          new THREE.BoxGeometry(0.03, 0.46, 0.048),
          new THREE.MeshStandardMaterial({
            color: '#22d3ee',
            emissive: '#06b6d4',
            emissiveIntensity: 0.7,
            roughness: 0.2,
          })
        );
        rgbBar.position.x = -0.07;
        const pins = new THREE.Mesh(
          new THREE.BoxGeometry(0.03, 0.45, 0.025),
          new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.92, roughness: 0.2 })
        );
        pins.position.x = 0.075;
        stick.add(body, rgbBar, pins);
        stick.position.z = i * 0.095;
        ramGroup.add(stick);
      }
      ramGroup.position.set(0.25, 1.38, 0.16);
      registerDevice('ram', 'RAM / Memori Sementara (Internal)', ramGroup, caseGroup);

      // 5e. GPU / Kartu Grafis (horizontal card protruding toward -X)
      const gpuGroup = new THREE.Group();
      const gpuBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.15, 0.88),
        new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.38 })
      );
      const gpuStripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.04, 0.72),
        new THREE.MeshStandardMaterial({
          color: '#2563eb',
          emissive: '#2563eb',
          emissiveIntensity: 0.68,
          roughness: 0.25,
        })
      );
      gpuStripe.position.set(-0.245, 0.03, 0.02);
      const gpuBracket = new THREE.Mesh(
        new THREE.BoxGeometry(0.52, 0.22, 0.04),
        new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.85, roughness: 0.25 })
      );
      gpuBracket.position.set(0, -0.02, -0.45);
      [-0.18, 0.22].forEach((gz) => {
        const gf = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 16), matteShell);
        gf.position.set(0, -0.08, gz);
        gpuGroup.add(gf);
      });
      gpuGroup.add(gpuBody, gpuStripe, gpuBracket);
      gpuGroup.position.set(0.10, 0.90, -0.10);
      registerDevice('gpu', 'GPU / Kartu Grafis (Internal)', gpuGroup, caseGroup);

      // 5f. SSD M.2 NVMe (flat against motherboard below GPU)
      const ssdGroup = new THREE.Group();
      const ssdPcb = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.12, 0.38),
        new THREE.MeshStandardMaterial({ color: '#0b1220', roughness: 0.52, metalness: 0.25 })
      );
      const ssdChip = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, 0.08, 0.11),
        new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.62 })
      );
      ssdChip.position.set(-0.022, 0, -0.08);
      const ssdChip2 = ssdChip.clone();
      ssdChip2.position.set(-0.022, 0, 0.05);
      const ssdLabel = new THREE.Mesh(
        new THREE.BoxGeometry(0.026, 0.09, 0.07),
        new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.35, roughness: 0.38 })
      );
      ssdLabel.position.set(-0.022, 0, 0.15);
      ssdGroup.add(ssdPcb, ssdChip, ssdChip2, ssdLabel);
      ssdGroup.position.set(0.31, 0.68, -0.10);
      registerDevice('ssd', 'SSD M.2 NVMe (Internal)', ssdGroup, caseGroup);

      // 5g. HDD 3.5" (drive bay bottom-front)
      const hddGroup = new THREE.Group();
      const hddBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.16, 0.52),
        new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.72, roughness: 0.36 })
      );
      const hddTop = new THREE.Mesh(
        new THREE.BoxGeometry(0.50, 0.025, 0.46),
        new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.85, roughness: 0.24 })
      );
      hddTop.position.y = 0.085;
      const platter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.03, 20),
        new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.9, roughness: 0.15 })
      );
      platter.position.set(0, 0.095, 0);
      hddGroup.add(hddBody, hddTop, platter);
      hddGroup.position.set(0.06, 0.26, 0.44);
      registerDevice('hdd', 'HDD 3.5" (Internal)', hddGroup, caseGroup);

      // 5h. PSU (Power Supply Unit — bottom-back floor)
      const psuGroup = new THREE.Group();
      const psuBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.36, 0.58),
        new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.45, roughness: 0.6 })
      );
      const psuBadge = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.11, 0.24),
        new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.38, metalness: 0.25 })
      );
      psuBadge.position.set(-0.32, 0.02, -0.05);
      const psuStub = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.14, 0.12),
        new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.48, metalness: 0.2 })
      );
      psuStub.position.set(-0.08, -0.04, 0.33);
      psuGroup.add(psuBox, psuBadge, psuStub);
      psuGroup.position.set(0.08, 0.26, -0.44);
      registerDevice('psu', 'Power Supply Unit / PSU (Internal)', psuGroup, caseGroup);

      // 6. Twin Speakers (Output)
      const speakerGroup = new THREE.Group();
      [-1.7, 1.28].forEach((sx) => {
        const cab = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.62, 0.42), matteShell);
        cab.position.set(sx, 0.31, -0.45);
        const woofer = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.08, 0.04, 20),
          new THREE.MeshStandardMaterial({ color: '#0d9488', metalness: 0.55, roughness: 0.32 })
        );
        woofer.rotation.x = Math.PI / 2;
        woofer.position.set(sx, 0.23, -0.24);
        const tweeter = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.04, 0.03, 16),
          new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.85, roughness: 0.2 })
        );
        tweeter.rotation.x = Math.PI / 2;
        tweeter.position.set(sx, 0.46, -0.24);
        speakerGroup.add(cab, woofer, tweeter);
      });
      registerDevice('speaker', 'Speaker (Output)', speakerGroup);

      // 7. Printer (Output)
      const printerGroup = new THREE.Group();
      const prBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 0.56, 0.92),
        new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.58, metalness: 0.22 })
      );
      prBody.position.set(0, 0.28, 0);
      const prTop = new THREE.Mesh(
        new THREE.BoxGeometry(1.06, 0.08, 0.62),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.42, metalness: 0.45 })
      );
      prTop.position.set(0, 0.58, -0.06);
      const prPanel = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.14, 0.05),
        new THREE.MeshStandardMaterial({ color: '#0d9488', emissive: '#0d9488', emissiveIntensity: 0.5 })
      );
      prPanel.position.set(0.26, 0.48, 0.46);
      const paperOut = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.015, 0.48),
        new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.85, metalness: 0.02 })
      );
      paperOut.position.set(0, 0.12, 0.52);
      const paperIn = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.36, 0.04),
        new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.9 })
      );
      paperIn.rotation.x = -0.25;
      paperIn.position.set(0, 0.68, -0.34);
      printerGroup.add(prBody, prTop, prPanel, paperOut, paperIn);
      printerGroup.position.set(-2.72, 0, -0.15);
      registerDevice('printer', 'Printer (Output)', printerGroup);

      // 8. Scanner (Input)
      const scannerGroup = new THREE.Group();
      const scBase = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.14, 0.82),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.48, metalness: 0.45 })
      );
      scBase.position.y = 0.07;
      const scGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(0.92, 0.64),
        new THREE.MeshStandardMaterial({
          color: '#22d3ee',
          emissive: '#0891b2',
          emissiveIntensity: 0.35,
          roughness: 0.12,
          metalness: 0.15,
        })
      );
      scGlass.rotation.x = -Math.PI / 2;
      scGlass.position.set(0, 0.143, 0);
      const scLidPivot = new THREE.Group();
      scLidPivot.position.set(0, 0.14, -0.39);
      const scLid = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.05, 0.8),
        new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.52, metalness: 0.32 })
      );
      scLid.position.set(0, 0.025, 0.4);
      scLidPivot.rotation.x = -0.36;
      scLidPivot.add(scLid);
      scannerGroup.add(scBase, scGlass, scLidPivot);
      scannerGroup.position.set(-2.55, 0, 0.92);
      registerDevice('scanner', 'Scanner (Input)', scannerGroup);

      // 9. Microphone (Input)
      const micGroup = new THREE.Group();
      const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.05, 20), darkMetal);
      micBase.position.y = 0.025;
      const micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 12), darkMetal);
      micStem.position.set(0, 0.26, -0.02);
      const micHead = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.075, 0.14, 10, 18),
        new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.88, roughness: 0.24 })
      );
      micHead.position.set(0, 0.52, 0.02);
      micHead.rotation.x = 0.22;
      const micRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.09, 0.014, 8, 20),
        new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#0891b2', emissiveIntensity: 0.6 })
      );
      micRing.position.set(0, 0.45, 0.01);
      micGroup.add(micBase, micStem, micHead, micRing);
      micGroup.position.set(1.22, 0, 0.32);
      registerDevice('microphone', 'Mikrofon (Input)', micGroup);

      // Cables & Animated Data Flow Packets (TubeGeometry)
      const cableDefs: { pts: [number, number, number][]; color: string; speed: number }[] = [
        // Keyboard -> PC Tower (INPUT)
        {
          pts: [[-0.42, 0.04, 0.52], [0.4, 0.03, 0.18], [1.8, 0.08, 0.15]],
          color: '#22d3ee',
          speed: 0.42,
        },
        // Mouse -> PC Tower (INPUT)
        {
          pts: [[0.82, 0.03, 0.6], [1.3, 0.03, 0.32], [1.8, 0.12, 0.18]],
          color: '#22d3ee',
          speed: 0.52,
        },
        // Microphone -> PC Tower (INPUT)
        {
          pts: [[1.22, 0.03, 0.2], [1.65, 0.04, 0.08], [1.82, 0.24, -0.04]],
          color: '#22d3ee',
          speed: 0.58,
        },
        // Scanner -> PC Tower (INPUT)
        {
          pts: [[-2.05, 0.05, 0.66], [-0.4, 0.025, 0.18], [1.78, 0.06, 0.02]],
          color: '#22d3ee',
          speed: 0.34,
        },
        // Webcam -> PC Tower (INPUT)
        {
          pts: [[-0.2, 1.82, -0.66], [0.85, 1.48, -0.78], [1.92, 1.12, -0.58]],
          color: '#22d3ee',
          speed: 0.46,
        },
        // PC Tower -> Monitor (OUTPUT)
        {
          pts: [[1.8, 0.85, -0.52], [0.92, 0.62, -0.78], [-0.15, 0.64, -0.68]],
          color: '#2dd4bf',
          speed: 0.5,
        },
        // PC Tower -> Printer (OUTPUT)
        {
          pts: [[1.8, 0.28, -0.68], [-0.2, 0.04, -0.96], [-2.22, 0.18, -0.45]],
          color: '#f59e0b',
          speed: 0.36,
        },
      ];

      const packets: DataPacket[] = [];
      const packetGeo = new THREE.SphereGeometry(0.052, 8, 6);
      cableDefs.forEach((def, idx) => {
        const vecs = def.pts.map((p) => new THREE.Vector3(...p));
        const curve = new THREE.CatmullRomCurve3(vecs);
        const tubeGeo = new THREE.TubeGeometry(curve, 14, 0.018, 5, false);
        const tubeMat = new THREE.MeshStandardMaterial({
          color: def.color,
          emissive: def.color,
          emissiveIntensity: 0.28,
          roughness: 0.45,
          metalness: 0.2,
          transparent: true,
          opacity: 0.72,
        });
        scene.add(new THREE.Mesh(tubeGeo, tubeMat));

        const pkt = new THREE.Mesh(
          packetGeo,
          new THREE.MeshBasicMaterial({ color: def.color })
        );
        const initT = (idx * 0.17 + 0.35) % 1;
        curve.getPointAt(initT, _vec3);
        pkt.position.copy(_vec3);
        pkt.visible = true;
        scene.add(pkt);
        packets.push({ curve, mesh: pkt, speed: def.speed, t: initT });
      });

      // Highlighting support
      const originalEmissive = new Map<THREE.MeshStandardMaterial, { hex: number; intensity: number }>();
      for (const m of interactables) {
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat && mat.emissive && !originalEmissive.has(mat)) {
          originalEmissive.set(mat, { hex: mat.emissive.getHex(), intensity: mat.emissiveIntensity });
        }
      }

      // Sleek crisp wireframe selection box (preserves realistic dark metal & glass)
      const tmpSelBoxGeo = new THREE.BoxGeometry(1, 1, 1);
      const selBoxGeo = new THREE.EdgesGeometry(tmpSelBoxGeo);
      tmpSelBoxGeo.dispose();
      const selBoxMat = new THREE.LineBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0.78,
      });
      const selBox = new THREE.LineSegments(selBoxGeo, selBoxMat);
      selBox.visible = false;
      scene.add(selBox);

      const _selBounds = new THREE.Box3();
      const _selSize = new THREE.Vector3();
      const _selCenter = new THREE.Vector3();

      let hoveredId: Lab3DPartId | null = null;
      const applyHighlight = (activeId: Lab3DPartId | null) => {
        (Object.keys(partMeshes) as Lab3DPartId[]).forEach((pid) => {
          const isHov = pid === hoveredId && pid !== activeId;
          for (const mesh of partMeshes[pid]) {
            const mat = mesh.material as THREE.MeshStandardMaterial;
            if (!mat || !mat.emissive || mat.emissiveMap || mat.transparent) continue;
            const orig = originalEmissive.get(mat);
            if (isHov) {
              mat.emissive.setHex(0x0d9488);
              mat.emissiveIntensity = 0.08;
            } else if (orig) {
              mat.emissive.setHex(orig.hex);
              mat.emissiveIntensity = orig.intensity;
            }
          }
        });

        const group = activeId ? partGroups[activeId] : undefined;
        if (group) {
          group.updateWorldMatrix(true, true);
          _selBounds.setFromObject(group);
          _selBounds.expandByScalar(activeId && INTERNAL_IDS_SET.has(activeId) ? 0.03 : 0.05);
          _selBounds.getSize(_selSize);
          _selBounds.getCenter(_selCenter);
          selBox.position.copy(_selCenter);
          selBox.scale.copy(_selSize);
          selBox.visible = true;
        } else {
          selBox.visible = false;
        }
      };
      applyHighlightRef.current = applyHighlight;
      applyHighlight(selectedIdRef.current);

      // Camera transition + paced loop
      let transitionActive = false;
      let frameId = 0;
      let disposed = false;
      let lastTime = performance.now();
      let loopScheduled = false;

      startPresetRef.current = (key: CameraPresetKey) => {
        const p = CAMERA_PRESETS[key];
        const pos = key === 'main' ? getMainCameraPos(camera.aspect) : p.pos;
        _targetPos.set(...pos);
        _targetLook.set(...p.target);
        transitionActive = true;
        scheduleNext();
      };

      controls.addEventListener('start', () => {
        transitionActive = false;
      });

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl.fenceSync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      }

      const tick = () => {
        loopScheduled = false;
        if (disposed) return;
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (transitionActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 9, dt || 0.016);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 9, dt || 0.016);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 9, dt || 0.016);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 9, dt || 0.016);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 9, dt || 0.016);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 9, dt || 0.016);
          if (
            camera.position.distanceTo(_targetPos) < 0.05 &&
            controls.target.distanceTo(_targetLook) < 0.05
          ) {
            transitionActive = false;
          }
        }

        // Smoothly open/close glass side panel
        const targetGlassX = glassOpenRef.current ? -1.42 : -0.51;
        const targetGlassOp = glassOpenRef.current ? 0.0 : 0.16;
        let glassMoving = false;
        if (Math.abs(glassSide.position.x - targetGlassX) > 0.01) {
          glassSide.position.x = THREE.MathUtils.damp(glassSide.position.x, targetGlassX, 9, dt || 0.016);
          glassPanelMat.opacity = THREE.MathUtils.damp(glassPanelMat.opacity, targetGlassOp, 9, dt || 0.016);
          glassMoving = true;
        } else {
          glassSide.position.x = targetGlassX;
          glassPanelMat.opacity = targetGlassOp;
        }
        glassSide.visible = glassPanelMat.opacity > 0.01;

        const animatePackets = dataFlowRef.current;
        if (animatePackets) {
          for (const p of packets) {
            p.t = (p.t + dt * p.speed) % 1;
            p.curve.getPointAt(p.t, _vec3);
            p.mesh.position.copy(_vec3);
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const keepRunning = animatePackets || transitionActive || glassMoving;
        if (keepRunning) {
          if (isSoftwareGl) {
            loopScheduled = true;
            afterDraw(tick);
          } else {
            loopScheduled = true;
            frameId = requestAnimationFrame(tick);
          }
        }
      };

      const scheduleNext = () => {
        if (disposed || loopScheduled) return;
        loopScheduled = true;
        if (isSoftwareGl) {
          frameId = window.setTimeout(tick, 16);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };
      requestRenderRef.current = scheduleNext;

      controls.addEventListener('change', () => {
        if (!loopScheduled && !disposed) {
          scheduleNext();
        }
      });

      // Raycasting
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let downPos = { x: 0, y: 0 };
      let isPointerDown = false;
      let lastHover = 0;

      const updatePointer = (ev: PointerEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      };

      const onPointerDown = (ev: PointerEvent) => {
        isPointerDown = true;
        downPos = { x: ev.clientX, y: ev.clientY };
      };
      const onPointerUp = (ev: PointerEvent) => {
        isPointerDown = false;
        if (Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) > 6) return;
        updatePointer(ev);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactables, false);
        if (hits.length > 0) {
          const pid = hits[0].object.userData.partId as Lab3DPartId | undefined;
          if (pid) onSelectRef.current(pid);
        }
      };
      const onPointerMove = (ev: PointerEvent) => {
        if (isPointerDown) return;
        const now = performance.now();
        if (now - lastHover < 80) return;
        lastHover = now;
        updatePointer(ev);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactables, false);
        if (hits.length > 0) {
          const pid = hits[0].object.userData.partId as Lab3DPartId;
          const lbl = hits[0].object.userData.label as string;
          if (hoveredId !== pid) {
            hoveredId = pid;
            setHoveredLabel(lbl);
            renderer.domElement.style.cursor = 'pointer';
            applyHighlight(selectedIdRef.current);
            scheduleNext();
          }
        } else if (hoveredId !== null) {
          hoveredId = null;
          setHoveredLabel(null);
          renderer.domElement.style.cursor = 'grab';
          applyHighlight(selectedIdRef.current);
          scheduleNext();
        }
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);
      renderer.domElement.addEventListener('pointermove', onPointerMove);

      const onContextLost = (e: Event) => {
        e.preventDefault();
        setWebglError(true);
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);

      const onResize = () => {
        if (!container || disposed) return;
        const w = container.clientWidth || 800;
        const h = container.clientHeight || 480;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        scheduleNext();
      };
      const ro = new ResizeObserver(onResize);
      ro.observe(container);

      // Single crisp initial frame (0% idle CPU/GPU until user interacts or plays data flow)
      renderer.render(scene, camera);

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        ro.disconnect();
        controls.dispose();
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        const geoSet = new Set<THREE.BufferGeometry>();
        const matSet = new Set<THREE.Material>();
        scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) geoSet.add(mesh.geometry);
          if (mesh.material) {
            if (Array.isArray(mesh.material)) mesh.material.forEach((m) => matSet.add(m));
            else matSet.add(mesh.material);
          }
        });
        geoSet.forEach((g) => g.dispose());
        matSet.forEach((m) => m.dispose());
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
      };
    } catch {
      setWebglError(true);
    }
  }, []);

  if (webglError) {
    return (
      <div className="rounded-2xl overflow-hidden bg-[#091322] border border-white/10 p-4 space-y-3">
        <img
          src="/src/assets/images/hero_komputer_lab_1798514070004.jpg"
          alt="Ilustrasi meja laboratorium komputer"
          referrerPolicy="no-referrer"
          className="w-full h-[380px] object-cover rounded-xl"
        />
        <p className="text-xs text-slate-300 text-center">
          Perangkat tidak mendukung tampilan 3D WebGL. Gunakan daftar tombol perangkat di bawah untuk mempelajari setiap bagian.
        </p>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-[460px] sm:h-[520px] rounded-2xl overflow-hidden bg-[#091322] border border-white/15"
      data-testid="lab3d-workstation-viewport"
      data-selected={selectedId ?? 'none'}
      data-flow={dataFlowOn ? 'on' : 'off'}
    >
      {/* Dedicated isolated container for WebGL canvas */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Minimal Top Overlay (no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
        <div className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#0B1220]/88 border border-white/10 text-[11px] sm:text-xs text-slate-200 truncate">
          {hoveredLabel ? (
            `Klik: ${hoveredLabel}`
          ) : (
            <>
              <span className="sm:hidden">Seret · Zoom · Klik perangkat</span>
              <span className="hidden sm:inline">Seret untuk memutar · Gulir untuk zoom · Klik perangkat</span>
            </>
          )}
        </div>
        <div className="shrink-0 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#0B1220]/88 border border-white/10 text-[11px] sm:text-xs font-mono tabular-nums text-[#22D3EE] whitespace-nowrap">
          Dieksplorasi: {totalExplored}/17
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[900px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#102A43]/95 border border-white/15 text-[11px] font-medium text-slate-200 hover:text-white"
        >
          {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{dockCollapsed ? 'Tampilkan Kontrol Lab 3D' : 'Sembunyikan Kontrol'}</span>
        </button>

        {!dockCollapsed && (
          <div className="w-full rounded-xl bg-[#0B1220]/94 border border-white/15 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sudut kamera 3D">
              {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handlePreset(key)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    activePreset === key
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#102A43] text-slate-300 border border-white/10 hover:text-white'
                  }`}
                >
                  {CAMERA_PRESETS[key].label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleGlass}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                  glassOpen
                    ? 'bg-[#F59E0B]/20 border-[#F59E0B] text-amber-200'
                    : 'bg-[#102A43] border-white/15 text-slate-300 hover:text-white'
                }`}
              >
                <DoorOpen className="w-3.5 h-3.5" />
                <span>{glassOpen ? 'Tutup Kaca' : 'Buka Kaca'}</span>
              </button>
              <button
                type="button"
                onClick={handleToggleDataFlow}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                  dataFlowOn
                    ? 'bg-[#0D9488]/25 border-[#2DD4BF] text-[#2DD4BF]'
                    : 'bg-[#102A43] border-white/15 text-slate-300 hover:text-white'
                }`}
              >
                {dataFlowOn ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{dataFlowOn ? 'Aliran Data: Aktif' : 'Putar Aliran Data'}</span>
              </button>
              <button
                type="button"
                onClick={() => handlePreset('main')}
                title="Reset sudut kamera"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#102A43] hover:bg-[#1a3c5e] border border-white/15 text-xs text-slate-200 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
