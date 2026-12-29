import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';

export type InternalComponentId =
  | 'cpu'
  | 'motherboard'
  | 'ram'
  | 'ssd'
  | 'hdd'
  | 'gpu'
  | 'psu'
  | 'cooling';

interface ThreePcLabProps {
  selectedId: InternalComponentId | null;
  onSelect: (id: InternalComponentId) => void;
  exploredIds: string[];
}

interface ExplodeEntry {
  group: THREE.Group;
  base: THREE.Vector3;
  offset: THREE.Vector3;
  id?: InternalComponentId;
  meshes: THREE.Mesh[];
}

const _vec3 = new THREE.Vector3();

function createPcbTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0d1f2d';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(34, 211, 238, 0.18)';
  ctx.lineWidth = 1.5;
  for (let i = 14; i < 244; i += 18) {
    ctx.beginPath();
    ctx.moveTo(10, i);
    ctx.lineTo(70, i);
    ctx.lineTo(90, i + 8);
    ctx.lineTo(190, i + 8);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(13, 148, 136, 0.3)';
  ctx.lineWidth = 2;
  for (let x = 32; x < 230; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 14);
    ctx.lineTo(x, 110);
    ctx.lineTo(x + 10, 130);
    ctx.lineTo(x + 10, 240);
    ctx.stroke();
  }
  ctx.fillStyle = '#f59e0b';
  for (let i = 0; i < 28; i++) {
    const px = 20 + ((i * 53) % 216);
    const py = 20 + ((i * 89) % 216);
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMetalLidTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, '#cbd5e1');
  grad.addColorStop(0.5, '#94a3b8');
  grad.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.strokeRect(9, 9, 110, 110);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 64, 58);

  ctx.fillStyle = '#0d9488';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('PROCESSOR', 64, 82);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 9, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.22)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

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

export const ThreePcLab: React.FC<ThreePcLabProps> = ({
  selectedId,
  onSelect,
  exploredIds,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelect);
  const selectedIdRef = useRef(selectedId);
  const explodeTargetRef = useRef(0.65);
  const resetCamRef = useRef<(() => void) | null>(null);
  const applyHighlightRef = useRef<((id: InternalComponentId | null) => void) | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);

  const [explodeValue, setExplodeValue] = useState(65);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
    if (applyHighlightRef.current) {
      applyHighlightRef.current(selectedId);
    }
    if (requestRenderRef.current) {
      requestRenderRef.current();
    }
  }, [selectedId]);

  const handleExplodeChange = (val: number) => {
    setExplodeValue(val);
    explodeTargetRef.current = val / 100;
    if (requestRenderRef.current) {
      requestRenderRef.current();
    }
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

      const width = container.clientWidth || 640;
      const height = container.clientHeight || 420;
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
        'Visualisasi 3D komponen internal komputer desktop'
      );
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#091322');
      scene.fog = new THREE.Fog('#091322', 14, 28);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmrem.dispose();

      const aspect = width / height;
      const getDefaultCamPos = (a: number): THREE.Vector3 => {
        if (a < 0.9) return new THREE.Vector3(10.6, 5.2, 12.6);
        if (a < 1.15) return new THREE.Vector3(8.8, 4.4, 10.4);
        return new THREE.Vector3(7.1, 3.7, 8.2);
      };

      const camera = new THREE.PerspectiveCamera(38, aspect, 0.1, 60);
      const defaultCamPos = getDefaultCamPos(aspect);
      const defaultTarget = new THREE.Vector3(0, -0.28, 0);
      camera.position.copy(defaultCamPos);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.copy(defaultTarget);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.minDistance = 3.2;
      controls.maxDistance = 18.0;
      controls.maxPolarAngle = Math.PI * 0.62;
      controls.update();

      // Balanced warm/cool studio rig
      const hemi = new THREE.HemisphereLight('#93c5fd', '#0f172a', 1.1);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight('#fff3db', 2.0);
      keyLight.position.set(6, 8, 5);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#22d3ee', 1.1);
      rimLight.position.set(-6, 4, -5);
      scene.add(rimLight);

      // Floor grid & contact shadow
      const grid = new THREE.GridHelper(16, 16, '#1e3a5f', '#102a43');
      grid.position.y = -2.32;
      scene.add(grid);

      const shadowTex = createRadialShadowTexture();
      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(8.5, 8.5),
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.7,
        })
      );
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = -2.3;
      scene.add(shadowPlane);

      // Procedural Textures
      const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      const pcbTex = createPcbTexture();
      pcbTex.anisotropy = maxAniso;
      const cpuLidTex = createMetalLidTexture('CPU');
      cpuLidTex.anisotropy = maxAniso;

      const disposables: { dispose: () => void }[] = [pcbTex, cpuLidTex, shadowTex, envTex];
      const entries: ExplodeEntry[] = [];
      const interactables: THREE.Mesh[] = [];

      const registerPart = (
        id: InternalComponentId,
        label: string,
        group: THREE.Group,
        base: THREE.Vector3,
        offset: THREE.Vector3
      ) => {
        const meshes: THREE.Mesh[] = [];
        group.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const m = child as THREE.Mesh;
            m.castShadow = !isSoftwareGl;
            m.receiveShadow = !isSoftwareGl;
            m.userData.componentId = id;
            m.userData.label = label;
            meshes.push(m);
            interactables.push(m);
          }
        });
        group.position.copy(base).addScaledVector(offset, explodeTargetRef.current);
        scene.add(group);
        entries.push({ group, base, offset, id, meshes });
      };

      // 0. Back & Top/Bottom Case Frame (non-interactive shell)
      const caseGroup = new THREE.Group();
      const frameMat = new THREE.MeshStandardMaterial({
        color: '#1e293b',
        metalness: 0.6,
        roughness: 0.45,
      });
      const backPanel = new THREE.Mesh(new THREE.BoxGeometry(3.5, 4.3, 0.12), frameMat);
      backPanel.position.set(0, 0, -0.95);
      const topPanel = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.12, 1.9), frameMat);
      topPanel.position.set(0, 2.15, -0.05);
      const bottomPanel = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.14, 1.9), frameMat);
      bottomPanel.position.set(0, -2.15, -0.05);
      const frontBezel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.3, 1.9), frameMat);
      frontBezel.position.set(1.75, 0, -0.05);
      const accentStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 3.6, 0.08),
        new THREE.MeshStandardMaterial({
          color: '#22d3ee',
          emissive: '#0891b2',
          emissiveIntensity: 0.7,
          roughness: 0.25,
          metalness: 0.1,
        })
      );
      accentStrip.position.set(1.83, 0, 0.72);
      caseGroup.add(backPanel, topPanel, bottomPanel, frontBezel, accentStrip);
      scene.add(caseGroup);
      entries.push({
        group: caseGroup,
        base: new THREE.Vector3(0, 0, 0),
        offset: new THREE.Vector3(0, 0, -1.35),
        meshes: [],
      });

      // Tempered Glass Side Panel (slides forward)
      const glassGroup = new THREE.Group();
      const glassMat = new THREE.MeshStandardMaterial({
        color: '#93c5fd',
        metalness: 0.12,
        roughness: 0.1,
        transparent: true,
        opacity: 0.15,
        depthWrite: false,
      });
      const glassPane = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.1, 0.06), glassMat);
      glassPane.position.set(0, 0, 0.96);
      glassPane.renderOrder = 10;
      const glassRim = new THREE.Mesh(
        new THREE.BoxGeometry(3.46, 0.08, 0.08),
        new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4, metalness: 0.7 })
      );
      glassRim.position.set(0, 2.05, 0.96);
      const glassRimBot = glassRim.clone();
      glassRimBot.position.set(0, -2.05, 0.96);
      glassGroup.add(glassPane, glassRim, glassRimBot);
      scene.add(glassGroup);
      entries.push({
        group: glassGroup,
        base: new THREE.Vector3(0, 0, 0),
        offset: new THREE.Vector3(0, 0, 2.15),
        meshes: [],
      });

      // 1. Motherboard
      const moboGroup = new THREE.Group();
      const moboBoard = new THREE.Mesh(
        new THREE.BoxGeometry(2.55, 2.95, 0.1),
        new THREE.MeshStandardMaterial({
          map: pcbTex,
          color: '#ffffff',
          roughness: 0.62,
          metalness: 0.18,
        })
      );
      const ioShield = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 1.15, 0.34),
        new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.85, roughness: 0.25 })
      );
      ioShield.position.set(-1.14, 0.72, 0.18);
      const chipset = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.56, 0.16),
        new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.6, roughness: 0.35 })
      );
      chipset.position.set(0.66, -0.78, 0.12);
      const vrmBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, 1.0, 0.24),
        new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.75, roughness: 0.3 })
      );
      vrmBar.position.set(-0.78, 0.75, 0.16);
      moboGroup.add(moboBoard, ioShield, chipset, vrmBar);
      registerPart(
        'motherboard',
        'Motherboard',
        moboGroup,
        new THREE.Vector3(-0.18, 0.36, -0.58),
        new THREE.Vector3(0, 0, -0.45)
      );

      // 2. CPU / Prosesor
      const cpuGroup = new THREE.Group();
      const cpuSub = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.62, 0.06),
        new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.55, metalness: 0.2 })
      );
      const cpuLid = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.5, 0.08),
        new THREE.MeshStandardMaterial({
          map: cpuLidTex,
          color: '#ffffff',
          metalness: 0.85,
          roughness: 0.25,
        })
      );
      cpuLid.position.z = 0.05;
      const cpuGoldRim = new THREE.Mesh(
        new THREE.BoxGeometry(0.64, 0.64, 0.02),
        new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.9, roughness: 0.2 })
      );
      cpuGoldRim.position.z = -0.02;
      cpuGroup.add(cpuSub, cpuLid, cpuGoldRim);
      registerPart(
        'cpu',
        'CPU / Prosesor',
        cpuGroup,
        new THREE.Vector3(-0.34, 0.92, -0.42),
        new THREE.Vector3(0, 0.32, 0.55)
      );

      // 3. Sistem Pendingin (Cooler)
      const coolGroup = new THREE.Group();
      const finMat = new THREE.MeshStandardMaterial({
        color: '#cbd5e1',
        metalness: 0.82,
        roughness: 0.28,
      });
      const finBlock = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.44), finMat);
      const fanRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.14, 24),
        new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.6, metalness: 0.15 })
      );
      fanRing.rotation.x = Math.PI / 2;
      fanRing.position.z = 0.26;
      const fanHub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.18, 16),
        new THREE.MeshStandardMaterial({
          color: '#22d3ee',
          emissive: '#0891b2',
          emissiveIntensity: 0.35,
          roughness: 0.25,
          metalness: 0.3,
        })
      );
      fanHub.rotation.x = Math.PI / 2;
      fanHub.position.z = 0.27;
      for (let i = 0; i < 4; i++) {
        const pipe = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 0.8, 10),
          new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.9, roughness: 0.22 })
        );
        pipe.position.set(-0.24 + i * 0.16, 0, -0.22);
        coolGroup.add(pipe);
      }
      coolGroup.add(finBlock, fanRing, fanHub);
      registerPart(
        'cooling',
        'Sistem Pendingin',
        coolGroup,
        new THREE.Vector3(-0.34, 0.92, -0.02),
        new THREE.Vector3(0, 0.52, 1.38)
      );

      // 4. RAM (2 Sticks)
      const ramGroup = new THREE.Group();
      for (let i = 0; i < 2; i++) {
        const stick = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 1.18, 0.32),
          new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.72, roughness: 0.32 })
        );
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.095, 1.1, 0.06),
          new THREE.MeshStandardMaterial({
            color: '#22d3ee',
            emissive: '#06b6d4',
            emissiveIntensity: 0.55,
            roughness: 0.2,
          })
        );
        bar.position.z = 0.16;
        const pins = new THREE.Mesh(
          new THREE.BoxGeometry(0.04, 1.08, 0.05),
          new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.92, roughness: 0.2 })
        );
        pins.position.z = -0.17;
        stick.add(body, bar, pins);
        stick.position.x = i * 0.2;
        ramGroup.add(stick);
      }
      registerPart(
        'ram',
        'RAM (Memori Sementara)',
        ramGroup,
        new THREE.Vector3(0.42, 0.92, -0.34),
        new THREE.Vector3(0.55, 0.28, 0.92)
      );

      // 5. GPU / Kartu Grafis
      const gpuGroup = new THREE.Group();
      const gpuBody = new THREE.Mesh(
        new THREE.BoxGeometry(2.15, 0.32, 0.78),
        new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.38 })
      );
      const gpuStripe = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.07, 0.06),
        new THREE.MeshStandardMaterial({
          color: '#2563eb',
          emissive: '#2563eb',
          emissiveIntensity: 0.55,
          roughness: 0.25,
        })
      );
      gpuStripe.position.set(0.05, 0.14, 0.38);
      for (let i = 0; i < 2; i++) {
        const gFan = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 0.06, 20),
          new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.5, metalness: 0.3 })
        );
        gFan.position.set(-0.45 + i * 0.85, -0.16, 0);
        gpuGroup.add(gFan);
      }
      const bracket = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.62, 0.82),
        new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.85, roughness: 0.25 })
      );
      bracket.position.set(-1.1, 0, 0);
      gpuGroup.add(gpuBody, gpuStripe, bracket);
      registerPart(
        'gpu',
        'GPU / Kartu Grafis',
        gpuGroup,
        new THREE.Vector3(-0.24, -0.14, -0.04),
        new THREE.Vector3(-0.25, -0.06, 1.32)
      );

      // 6. SSD (M.2 NVMe)
      const ssdGroup = new THREE.Group();
      const ssdPcb = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.22, 0.06),
        new THREE.MeshStandardMaterial({ color: '#0b1220', roughness: 0.55, metalness: 0.25 })
      );
      const ssdChip1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.16, 0.04),
        new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.6 })
      );
      ssdChip1.position.set(-0.18, 0, 0.04);
      const ssdChip2 = ssdChip1.clone();
      ssdChip2.position.set(0.12, 0, 0.04);
      const ssdLabel = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.16, 0.04),
        new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.4, roughness: 0.35 })
      );
      ssdLabel.position.set(0.32, 0, 0.04);
      ssdGroup.add(ssdPcb, ssdChip1, ssdChip2, ssdLabel);
      registerPart(
        'ssd',
        'SSD (Solid State Drive)',
        ssdGroup,
        new THREE.Vector3(-0.1, -0.58, -0.4),
        new THREE.Vector3(-0.55, -0.25, 0.9)
      );

      // 7. HDD (3.5" Hard Disk Drive)
      const hddGroup = new THREE.Group();
      const hddBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.28, 1.2),
        new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.72, roughness: 0.36 })
      );
      const hddTop = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.04, 1.08),
        new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.85, roughness: 0.24 })
      );
      hddTop.position.y = 0.15;
      const platter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.34, 0.05, 24),
        new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.9, roughness: 0.15 })
      );
      platter.position.set(0, 0.16, -0.05);
      hddGroup.add(hddBody, hddTop, platter);
      registerPart(
        'hdd',
        'HDD (Hard Disk Drive)',
        hddGroup,
        new THREE.Vector3(1.12, -1.48, -0.15),
        new THREE.Vector3(1.05, -0.12, 0.55)
      );

      // 8. PSU (Power Supply Unit)
      const psuGroup = new THREE.Group();
      const psuBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.42, 0.84, 1.18),
        new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.45, roughness: 0.62 })
      );
      const psuGrille = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.36, 0.06, 20),
        new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.75, roughness: 0.35 })
      );
      psuGrille.position.set(0, 0.43, 0);
      const psuBadge = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.2, 0.04),
        new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.4, metalness: 0.25 })
      );
      psuBadge.position.set(-0.28, 0, 0.6);
      const cableStub = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.24, 0.18),
        new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.5, metalness: 0.2 })
      );
      cableStub.position.set(0.76, -0.1, 0);
      psuGroup.add(psuBox, psuGrille, psuBadge, cableStub);
      registerPart(
        'psu',
        'Power Supply Unit (PSU)',
        psuGroup,
        new THREE.Vector3(-0.78, -1.52, -0.12),
        new THREE.Vector3(-0.98, -0.35, 0.45)
      );

      // Store original emissive colors for clean highlighting
      const originalEmissive = new Map<THREE.MeshStandardMaterial, { hex: number; intensity: number }>();
      for (const m of interactables) {
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat && mat.emissive && !originalEmissive.has(mat)) {
          originalEmissive.set(mat, {
            hex: mat.emissive.getHex(),
            intensity: mat.emissiveIntensity,
          });
        }
      }

      // Crisp wireframe selection outline (preserves brushed metal CPU lid, PCB & gold pins)
      const tmpSelGeo = new THREE.BoxGeometry(1, 1, 1);
      const selBoxGeo = new THREE.EdgesGeometry(tmpSelGeo);
      tmpSelGeo.dispose();
      const selBoxMat = new THREE.LineBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0.85,
      });
      const selBox = new THREE.LineSegments(selBoxGeo, selBoxMat);
      selBox.visible = false;
      scene.add(selBox);

      const _selBounds = new THREE.Box3();
      const _selSize = new THREE.Vector3();
      const _selCenter = new THREE.Vector3();

      let hoveredId: InternalComponentId | null = null;

      const updateSelBox = (activeId: InternalComponentId | null) => {
        const entry = activeId ? entries.find((e) => e.id === activeId) : undefined;
        if (entry) {
          entry.group.updateWorldMatrix(true, true);
          _selBounds.setFromObject(entry.group);
          _selBounds.expandByScalar(0.06);
          _selBounds.getSize(_selSize);
          _selBounds.getCenter(_selCenter);
          selBox.position.copy(_selCenter);
          selBox.scale.copy(_selSize);
          selBox.visible = true;
        } else {
          selBox.visible = false;
        }
      };

      const applyHighlight = (activeId: InternalComponentId | null) => {
        for (const entry of entries) {
          if (!entry.id) continue;
          const isHovered = entry.id === hoveredId && entry.id !== activeId;
          for (const mesh of entry.meshes) {
            const mat = mesh.material as THREE.MeshStandardMaterial;
            if (!mat || !mat.emissive || mat.emissiveMap) continue;
            const orig = originalEmissive.get(mat);
            if (isHovered) {
              mat.emissive.setHex(0x0d9488);
              mat.emissiveIntensity = 0.08;
            } else if (orig) {
              mat.emissive.setHex(orig.hex);
              mat.emissiveIntensity = orig.intensity;
            }
          }
        }
        updateSelBox(activeId);
      };
      applyHighlightRef.current = applyHighlight;
      applyHighlight(selectedIdRef.current);

      // On-demand render & software-WebGL pacing
      let frameId = 0;
      let disposed = false;
      let currentExplode = explodeTargetRef.current;
      let renderBusy = false;
      let renderDirty = false;
      let lastTime = performance.now();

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

      const requestRender = () => {
        if (disposed) return;
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame(() => {
          if (disposed) return;
          renderDirty = false;
          const now = performance.now();
          const dt = Math.min(0.05, (now - lastTime) / 1000);
          lastTime = now;

          const diff = Math.abs(explodeTargetRef.current - currentExplode);
          let needsAnother = false;
          if (diff > 0.004) {
            currentExplode = THREE.MathUtils.damp(
              currentExplode,
              explodeTargetRef.current,
              9,
              dt || 0.016
            );
            for (const entry of entries) {
              _vec3.copy(entry.base).addScaledVector(entry.offset, currentExplode);
              entry.group.position.copy(_vec3);
            }
            updateSelBox(selectedIdRef.current);
            if (!isSoftwareGl) renderer.shadowMap.needsUpdate = true;
            needsAnother = true;
          }

          controls.update();
          renderer.render(scene, camera);

          const done = () => {
            renderBusy = false;
            if (renderDirty || needsAnother) {
              requestRender();
            }
          };
          if (isSoftwareGl) afterDraw(done);
          else done();
        });
      };
      requestRenderRef.current = requestRender;

      controls.addEventListener('change', requestRender);

      resetCamRef.current = () => {
        camera.position.copy(getDefaultCamPos(camera.aspect));
        controls.target.copy(defaultTarget);
        controls.update();
        requestRender();
      };

      // Pointer raycasting (click & throttled hover)
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let pointerDownPos = { x: 0, y: 0 };
      let isPointerDown = false;
      let lastHoverCheck = 0;

      const updatePointer = (ev: PointerEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      };

      const onPointerDown = (ev: PointerEvent) => {
        isPointerDown = true;
        pointerDownPos = { x: ev.clientX, y: ev.clientY };
      };

      const onPointerUp = (ev: PointerEvent) => {
        isPointerDown = false;
        const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
        if (dist > 6) return; // Dragged orbit controls
        updatePointer(ev);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactables, false);
        if (hits.length > 0) {
          const cid = hits[0].object.userData.componentId as InternalComponentId | undefined;
          if (cid) {
            onSelectRef.current(cid);
          }
        }
      };

      const onPointerMove = (ev: PointerEvent) => {
        if (isPointerDown) return;
        const now = performance.now();
        if (now - lastHoverCheck < 80) return;
        lastHoverCheck = now;
        updatePointer(ev);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactables, false);
        if (hits.length > 0) {
          const cid = hits[0].object.userData.componentId as InternalComponentId;
          const lbl = hits[0].object.userData.label as string;
          if (hoveredId !== cid) {
            hoveredId = cid;
            setHoveredLabel(lbl);
            renderer.domElement.style.cursor = 'pointer';
            applyHighlight(selectedIdRef.current);
            requestRender();
          }
        } else if (hoveredId !== null) {
          hoveredId = null;
          setHoveredLabel(null);
          renderer.domElement.style.cursor = 'grab';
          applyHighlight(selectedIdRef.current);
          requestRender();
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
        const w = container.clientWidth || 640;
        const h = container.clientHeight || 420;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      };
      const ro = new ResizeObserver(onResize);
      ro.observe(container);

      // First frame
      renderer.render(scene, camera);
      requestRender();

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
      <div className="relative rounded-2xl overflow-hidden bg-[#091322] border border-white/10 p-4">
        <img
          src="/src/assets/images/mission_internal_blueprint_1798514061024.jpg"
          alt="Ilustrasi exploded view komponen internal komputer"
          referrerPolicy="no-referrer"
          className="w-full h-[360px] object-cover rounded-xl"
        />
        <p className="mt-3 text-xs text-slate-300 text-center">
          Perangkat tidak mendukung tampilan 3D WebGL. Gunakan tombol komponen di bawah untuk mengeksplorasi setiap bagian.
        </p>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-[400px] sm:h-[460px] rounded-2xl overflow-hidden bg-[#091322] border border-white/15"
      data-testid="pc-3d-viewport"
      data-selected={selectedId ?? 'none'}
      data-explored={exploredIds.length}
    >
      {/* Dedicated empty container for Three.js canvas */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Minimal Top Overlay (no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
        <div className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#0B1220]/85 border border-white/10 text-[11px] sm:text-xs text-slate-200 truncate">
          {hoveredLabel ? (
            `Klik: ${hoveredLabel}`
          ) : (
            <>
              <span className="sm:hidden">Seret · Zoom · Klik komponen</span>
              <span className="hidden sm:inline">Seret untuk memutar · Klik komponen</span>
            </>
          )}
        </div>
        <div className="shrink-0 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#0B1220]/85 border border-white/10 text-[11px] sm:text-xs font-mono tabular-nums text-[#22D3EE] whitespace-nowrap">
          Dieksplorasi: {exploredIds.length}/8
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (no backdrop-filter over WebGL) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[560px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#102A43]/95 border border-white/15 text-[11px] font-medium text-slate-200 hover:text-white"
        >
          {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{dockCollapsed ? 'Tampilkan Kontrol 3D' : 'Sembunyikan Kontrol'}</span>
        </button>
        {!dockCollapsed && (
          <div className="w-full rounded-xl bg-[#0B1220]/92 border border-white/15 px-4 py-2.5 flex items-center justify-between gap-4">
            <label className="flex-1 flex items-center gap-3 text-xs text-slate-200">
              <span className="whitespace-nowrap shrink-0">Exploded View</span>
              <input
                type="range"
                min={0}
                max={100}
                value={explodeValue}
                onChange={(e) => handleExplodeChange(Number(e.target.value))}
                aria-label="Atur jarak pisah komponen 3D"
                className="w-full accent-[#22D3EE]"
              />
              <span className="font-mono tabular-nums text-[#22D3EE] w-9 text-right">
                {explodeValue}%
              </span>
            </label>
            <button
              type="button"
              onClick={() => resetCamRef.current?.()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#102A43] hover:bg-[#1a3c5e] border border-white/15 text-xs font-medium text-[#F8FAFC] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Kamera</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
