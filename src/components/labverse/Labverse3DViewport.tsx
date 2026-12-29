import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Box, Maximize2, Minimize2, RotateCcw, Layers } from 'lucide-react';
import type { LabDomainId } from '../../types/labverse';

interface Labverse3DViewportProps {
  lab: LabDomainId;
  title: string;
  prefer3D: boolean;
  onToggleMode: (use3D: boolean) => void;
  onPartSelect?: (partName: string, description: string) => void;
}

const PART_INFO: Record<LabDomainId, Array<{ name: string; desc: string }>> = {
  physics: [
    { name: 'DC Battery Pack', desc: 'Provides steady adjustable voltage (EMF) to drive current through the circuit.' },
    { name: 'Resistor Coil', desc: 'Opposes electron flow according to Ohm’s Law (V = IR) and converts excess energy gently into heat.' },
    { name: 'Optical Convex Lens', desc: 'Converges parallel light rays at its focal point to form real or magnified virtual images.' },
    { name: 'Lab Base Bench', desc: 'Insulated optical and electrical workbench keeping apparatus level and safe.' },
  ],
  chemistry: [
    { name: 'Graduated Glass Beaker', desc: 'Heat-resistant borosilicate vessel displaying simulated liquid volume and reactions.' },
    { name: 'Reagent Test Tubes', desc: 'Compare pH indicator colour changes, gas bubbles, and precipitates side by side.' },
    { name: 'Conical Flask', desc: 'Tapered neck prevents splashing while swirling simulated acid–base titrations.' },
    { name: 'Retort Stand & Clamp', desc: 'Rigid metallic support holding flasks and thermometers upright safely.' },
  ],
  biology: [
    { name: 'Nucleus / Heart Core', desc: 'Central control hub (cell nucleus) or double-chambered blood pump (heart model).' },
    { name: 'Mitochondria / Energy Unit', desc: 'Generates cellular ATP energy via aerobic respiration.' },
    { name: 'Compound Microscope', desc: 'Magnifies transparent stained specimens (onion peel, cheek cells, stomata) 100×–400×.' },
    { name: 'Cell Membrane / Support', desc: 'Selectively permeable barrier controlling substances entering and leaving the cell.' },
  ],
  math: [
    { name: '3D Solid (Cylinder / Cone)', desc: 'Visualizes curved surface area, base area, and volume relationships (V_cone = ⅓ V_cyl).' },
    { name: 'Coordinate Sphere', desc: 'Demonstrates symmetry, radius scaling, surface area 4πr², and volume ⁴⁄₃πr³.' },
    { name: 'XYZ Axes Grid', desc: 'Three perpendicular Cartesian axes locating points in 3D space (x, y, z).' },
  ],
  computer: [
    { name: 'CPU Processor Socket', desc: 'Executes Fetch–Decode–Execute cycles using ALU, Control Unit, and high-speed registers.' },
    { name: 'RAM Memory Modules', desc: 'Fast volatile memory holding active programs and variables while powered on.' },
    { name: 'SSD Storage Drive', desc: 'Non-volatile solid-state storage keeping OS, files, and projects after shutdown.' },
    { name: 'Motherboard & Data Bus', desc: 'Interconnects CPU, RAM, storage, and I/O via address, data, and control buses.' },
  ],
};

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|WARP/i.test(renderer);
  } catch {
    return true;
  }
}

function buildLabScene(lab: LabDomainId, group: THREE.Group): {
  clickables: THREE.Object3D[];
  animate: (t: number) => void;
} {
  const clickables: THREE.Object3D[] = [];
  const register = (obj: THREE.Object3D, name: string, desc: string) => {
    obj.userData = { partName: name, partDesc: desc };
    obj.traverse((child) => {
      child.userData = { partName: name, partDesc: desc };
    });
    clickables.push(obj);
    group.add(obj);
  };

  // Bench floor slab shared across labs
  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.25, 3.6),
    new THREE.MeshStandardMaterial({ color: lab === 'math' ? 0x1e293b : 0x243044, roughness: 0.72, metalness: 0.12 })
  );
  bench.position.set(0, -0.125, 0);
  bench.receiveShadow = true;
  register(bench, 'Lab Base Bench', 'Insulated interactive laboratory bench supporting equipment.');

  if (lab === 'physics') {
    // Battery pack
    const battery = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.9, 0.75),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45, metalness: 0.25 })
    );
    body.position.y = 0.45;
    const posTerm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.22, 16),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.6 })
    );
    posTerm.position.set(0.3, 0.98, 0);
    const negTerm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.22, 16),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.7 })
    );
    negTerm.position.set(-0.3, 0.98, 0);
    battery.add(body, posTerm, negTerm);
    battery.position.set(-1.9, 0, -0.3);
    register(battery, PART_INFO.physics[0].name, PART_INFO.physics[0].desc);

    // Resistor coil & glowing bulb
    const resistorGroup = new THREE.Group();
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.14, 0.85),
      new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.6, metalness: 0.1 })
    );
    board.position.y = 0.07;
    const coil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 1.0, 18),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.65 })
    );
    coil.rotation.z = Math.PI / 2;
    coil.position.set(0, 0.45, 0);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 20, 20),
      new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.65, roughness: 0.2 })
    );
    bulb.position.set(0, 0.95, 0);
    resistorGroup.add(board, coil, bulb);
    resistorGroup.position.set(0, 0, -0.3);
    register(resistorGroup, PART_INFO.physics[1].name, PART_INFO.physics[1].desc);

    // Convex Lens on stand
    const optics = new THREE.Group();
    const standBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.42, 0.14, 20),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.7 })
    );
    standBase.position.y = 0.07;
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.9, 12),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.85 })
    );
    pillar.position.y = 0.55;
    const lens = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 24, 24),
      new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, transmission: 0.65, transparent: true, opacity: 0.72, roughness: 0.08, ior: 1.5 })
    );
    lens.scale.set(0.22, 1, 1);
    lens.position.y = 1.25;
    optics.add(standBase, pillar, lens);
    optics.position.set(1.9, 0, -0.3);
    register(optics, PART_INFO.physics[2].name, PART_INFO.physics[2].desc);

    // Connecting wire loop
    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.6, 1.0, -0.3),
      new THREE.Vector3(-1.0, 1.18, 0.1),
      new THREE.Vector3(-0.5, 0.45, -0.3),
    ]);
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(wireCurve, 24, 0.035, 8, false),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5, metalness: 0.2 })
    );
    group.add(wire);

    return {
      clickables,
      animate: (t) => {
        (bulb.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + 0.35 * Math.sin(t * 2.4);
        lens.rotation.y = Math.sin(t * 0.6) * 0.18;
      },
    };
  }

  if (lab === 'chemistry') {
    // Beaker with glowing simulated liquid
    const beakerGroup = new THREE.Group();
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.62, 1.5, 28, 1, true),
      new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.32, roughness: 0.08, side: THREE.DoubleSide })
    );
    glass.position.y = 0.75;
    const liquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.59, 0.58, 0.9, 28),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.22, transparent: true, opacity: 0.85, roughness: 0.18 })
    );
    liquid.position.y = 0.47;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.65, 0.035, 10, 28),
      new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.2, metalness: 0.3 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.5;
    beakerGroup.add(glass, liquid, rim);
    beakerGroup.position.set(-1.3, 0, 0);
    register(beakerGroup, PART_INFO.chemistry[0].name, PART_INFO.chemistry[0].desc);

    // Test Tube Rack with 4 colored solutions
    const rack = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.12, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 })
    );
    base.position.y = 0.06;
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.08, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82 })
    );
    bar.position.y = 0.95;
    rack.add(base, bar);
    const tubeColors = [0xef4444, 0xf59e0b, 0x3b82f6, 0xa855f7];
    tubeColors.forEach((col, idx) => {
      const t = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 1.35, 16),
        new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.82, roughness: 0.2 })
      );
      t.position.set(-0.68 + idx * 0.45, 0.8, 0);
      rack.add(t);
    });
    rack.position.set(1.2, 0, -0.35);
    register(rack, PART_INFO.chemistry[1].name, PART_INFO.chemistry[1].desc);

    // Retort stand
    const stand = new THREE.Group();
    const sBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.1, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.7 })
    );
    sBase.position.y = 0.05;
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 2.3, 12),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.88 })
    );
    rod.position.set(-0.28, 1.2, 0);
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.08, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.8 })
    );
    arm.position.set(0.08, 1.85, 0);
    stand.add(sBase, rod, arm);
    stand.position.set(0.1, 0, 0.8);
    register(stand, PART_INFO.chemistry[3].name, PART_INFO.chemistry[3].desc);

    // Bubbles
    const bubbleGroup = new THREE.Group();
    const bubbles: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xa7f3d0, emissive: 0x6ee7b7, emissiveIntensity: 0.5 })
      );
      b.position.set(-1.3 + Math.sin(i * 1.4) * 0.28, 0.2 + i * 0.18, Math.cos(i * 1.7) * 0.22);
      bubbles.push(b);
      bubbleGroup.add(b);
    }
    group.add(bubbleGroup);

    return {
      clickables,
      animate: (t) => {
        bubbles.forEach((b, i) => {
          b.position.y = 0.2 + ((t * 0.55 + i * 0.23) % 0.95);
        });
      },
    };
  }

  if (lab === 'biology') {
    // Non-graphic Cell / Organ Explorer Model
    const cellGroup = new THREE.Group();
    const membrane = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 28, 28),
      new THREE.MeshPhysicalMaterial({ color: 0x4ade80, transparent: true, opacity: 0.28, roughness: 0.3, side: THREE.DoubleSide })
    );
    membrane.position.y = 1.2;
    const nucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0x8b5cf6, emissive: 0x5b21b6, emissiveIntensity: 0.35, roughness: 0.35 })
    );
    nucleus.position.set(0, 1.2, 0);
    cellGroup.add(membrane, nucleus);
    cellGroup.position.set(-1.05, 0, 0);
    register(cellGroup, PART_INFO.biology[0].name, PART_INFO.biology[0].desc);

    const mito = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.16, 0.38, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })
    );
    mito.position.set(-0.4, 1.65, 0.5);
    mito.rotation.z = 0.7;
    register(mito, PART_INFO.biology[1].name, PART_INFO.biology[1].desc);

    // Microscope model
    const scope = new THREE.Group();
    const sBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.16, 1.1),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.3 })
    );
    sBase.position.y = 0.08;
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 1.45, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.4 })
    );
    arm.position.set(0, 0.85, -0.35);
    arm.rotation.x = 0.15;
    const stage = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.08, 0.7),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.5 })
    );
    stage.position.set(0, 0.72, 0.08);
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 0.95, 16),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.25, metalness: 0.75 })
    );
    tube.position.set(0, 1.48, 0.04);
    tube.rotation.x = -0.25;
    scope.add(sBase, arm, stage, tube);
    scope.position.set(1.45, 0, 0);
    register(scope, PART_INFO.biology[2].name, PART_INFO.biology[2].desc);

    return {
      clickables,
      animate: (t) => {
        const pulse = 1 + 0.06 * Math.sin(t * 2.2);
        nucleus.scale.set(pulse, pulse, pulse);
        cellGroup.rotation.y = t * 0.25;
      },
    };
  }

  if (lab === 'math') {
    const grid = new THREE.GridHelper(5.6, 14, 0x6366f1, 0x334155);
    grid.position.y = 0.02;
    group.add(grid);

    const cylGroup = new THREE.Group();
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 1.6, 28),
      new THREE.MeshStandardMaterial({ color: 0x6366f1, transparent: true, opacity: 0.75, roughness: 0.25, metalness: 0.2 })
    );
    cyl.position.y = 0.8;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.62, 1.6, 28),
      new THREE.MeshStandardMaterial({ color: 0xec4899, wireframe: true })
    );
    cone.position.y = 0.8;
    cylGroup.add(cyl, cone);
    cylGroup.position.set(-1.35, 0, 0);
    register(cylGroup, PART_INFO.math[0].name, PART_INFO.math[0].desc);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, 28, 28),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.22, metalness: 0.35 })
    );
    sphere.position.set(1.25, 0.85, 0);
    register(sphere, PART_INFO.math[1].name, PART_INFO.math[1].desc);

    const axes = new THREE.AxesHelper(2.2);
    axes.position.set(0, 0.03, 0);
    group.add(axes);

    return {
      clickables,
      animate: (t) => {
        cylGroup.rotation.y = t * 0.45;
        sphere.rotation.y = -t * 0.35;
      },
    };
  }

  // Computer Lab — Motherboard + CPU + RAM + SSD
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.14, 2.5),
    new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.55, metalness: 0.2 })
  );
  pcb.position.y = 0.08;
  register(pcb, PART_INFO.computer[3].name, PART_INFO.computer[3].desc);

  const cpu = new THREE.Group();
  const chip = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.22, 1.05),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.85 })
  );
  chip.position.y = 0.25;
  const ring = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.08, 1.2),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.5 })
  );
  ring.position.y = 0.17;
  cpu.add(chip, ring);
  cpu.position.set(-0.65, 0, -0.1);
  register(cpu, PART_INFO.computer[0].name, PART_INFO.computer[0].desc);

  const ramGroup = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const stick = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.65, 1.45),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35, metalness: 0.5 })
    );
    stick.position.set(0.75 + i * 0.32, 0.45, -0.15);
    ramGroup.add(stick);
  }
  register(ramGroup, PART_INFO.computer[1].name, PART_INFO.computer[1].desc);

  const ssd = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.18, 0.52),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.65 })
  );
  ssd.position.set(-0.4, 0.22, 0.88);
  register(ssd, PART_INFO.computer[2].name, PART_INFO.computer[2].desc);

  return {
    clickables,
    animate: (t) => {
      (ring.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.35 + 0.45 * Math.abs(Math.sin(t * 2.8));
    },
  };
}

export const Labverse3DViewport: React.FC<Labverse3DViewportProps> = ({
  lab,
  title,
  prefer3D,
  onToggleMode,
  onPartSelect,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const [selectedPart, setSelectedPart] = useState<{ name: string; desc: string } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const use3D = prefer3D && !webglError;

  useEffect(() => {
    setSelectedPart(null);
  }, [lab]);

  useEffect(() => {
    if (!use3D || !containerRef.current) return;
    const el = containerRef.current;
    let renderer: THREE.WebGLRenderer;
    const isSoftware = detectSoftwareWebGL();
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftware,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = Math.max(280, el.clientWidth);
    const height = Math.max(240, el.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftware ? 1 : 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1222);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 3.2, 6.4);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minDistance = 2.6;
    controls.maxDistance = 12;
    controls.target.set(0, 0.7, 0);
    controls.update();
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(0xc7d2fe, 0x0f172a, 1.15));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);
    const { clickables, animate } = buildLabScene(lab, rootGroup);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickables, true);
      if (hits.length > 0) {
        const ud = hits[0].object.userData as { partName?: string; partDesc?: string };
        if (ud.partName && ud.partDesc) {
          setSelectedPart({ name: ud.partName, desc: ud.partDesc });
          onPartSelect?.(ud.partName, ud.partDesc);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const clock = new THREE.Clock();
    let rafId = 0;
    const loop = () => {
      rafId = requestAnimationFrame(loop);
      animate(clock.getElapsedTime());
      controls.update();
      renderer.render(scene, camera);
    };
    loop();

    const ro = new ResizeObserver(() => {
      const w = Math.max(280, el.clientWidth);
      const h = Math.max(240, el.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(el);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      controls.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
    };
  }, [lab, use3D, onPartSelect]);

  const handleResetView = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0, 3.2, 6.4);
      controlsRef.current.target.set(0, 0.7, 0);
      controlsRef.current.update();
    }
  };

  const parts = PART_INFO[lab] || [];

  return (
    <div
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden flex flex-col ${
        isFullscreen ? 'fixed inset-3 z-[110] shadow-2xl' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <Box className="w-4 h-4 text-sky-400 shrink-0" />
          <span className="font-semibold text-white truncate">
            {use3D ? '3D Virtual Lab Room' : '2D Equipment Explorer'} · {title}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleMode(!prefer3D)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            {prefer3D ? 'Switch to 2D' : 'Switch to 3D'}
          </button>
          {use3D && (
            <button
              type="button"
              onClick={handleResetView}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset View
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
            aria-label={isFullscreen ? 'Exit full screen' : 'Enter full screen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {use3D ? (
        <div className={`relative w-full ${isFullscreen ? 'flex-1 min-h-[420px]' : 'h-[260px] sm:h-[300px]'}`}>
          <div ref={containerRef} className="w-full h-full touch-none" />
          <div className="pointer-events-none absolute bottom-2 left-3 text-[11px] text-slate-300/90 bg-slate-950/70 px-2.5 py-1 rounded-md">
            Drag to rotate · Scroll/pinch to zoom · Tap any apparatus to inspect
          </div>
        </div>
      ) : (
        <div className="p-4 bg-slate-900/70 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {parts.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => {
                setSelectedPart(p);
                onPartSelect?.(p.name, p.desc);
              }}
              className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                selectedPart?.name === p.name
                  ? 'border-sky-400 bg-sky-500/15'
                  : 'border-slate-700 bg-slate-950/70 hover:border-slate-500'
              }`}
            >
              <div className="text-xs font-semibold text-white">{p.name}</div>
              <div className="text-[11px] text-slate-400 mt-1 leading-relaxed">{p.desc}</div>
            </button>
          ))}
        </div>
      )}

      {selectedPart && (
        <div className="px-4 py-2.5 bg-indigo-950/70 border-t border-indigo-500/30 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <span className="font-semibold text-sky-300">{selectedPart.name}: </span>
            <span className="text-slate-200">{selectedPart.desc}</span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedPart(null)}
            className="text-[11px] text-slate-400 hover:text-white cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};
