import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

export type DiscoveryModelId =
  | 'solar_system'
  | 'earth_layers'
  | 'water_molecule'
  | 'geometric_solid'
  | 'gear_train'
  | 'plant_cell';

interface ModelSpec {
  id: DiscoveryModelId;
  label: string;
  subtitle: string;
  parts: Record<string, string>;
}

export const DISCOVERY_3D_MODELS: ModelSpec[] = [
  {
    id: 'solar_system',
    label: 'Solar System',
    subtitle: 'Sun, orbital paths, rocky & ringed gas giant planets',
    parts: {
      Sun: 'G-type star containing 99.86% of solar system mass; drives planetary orbits by gravity.',
      Mercury: 'Innermost rocky planet with the fastest orbital speed (~47 km/s).',
      Earth: 'Ocean world in the habitable zone with liquid water, atmosphere, and Moon.',
      Mars: 'Iron-oxide rusty surface; hosts Olympus Mons, the largest volcano in the solar system.',
      Saturn: 'Gas giant surrounded by concentric ice-and-rock rings spanning >280,000 km.',
    },
  },
  {
    id: 'earth_layers',
    label: 'Earth Layers',
    subtitle: 'Cutaway crust, mantle, liquid outer core & solid inner core',
    parts: {
      Crust: 'Thin rocky shell (5–70 km thick) split into tectonic plates.',
      Mantle: 'Hot silicate rock layer (~2,900 km) driving plate motion via slow convection.',
      'Outer Core': 'Liquid iron-nickel shell (~2,200 km) generating Earth’s magnetic field.',
      'Inner Core': 'Dense solid iron-nickel sphere kept solid by extreme pressure.',
    },
  },
  {
    id: 'water_molecule',
    label: 'Water Molecule (H₂O)',
    subtitle: 'Bent 104.5° polar covalent molecule with bonding orbitals',
    parts: {
      'Oxygen Atom': 'High electronegativity pulls shared electrons closer, giving partial negative charge (δ−).',
      'Hydrogen Atom': 'Partial positive charge (δ+) forms hydrogen bonds with neighboring water molecules.',
      'Covalent Bond': 'Shared electron pair linking O and H at a 104.5° bent geometry.',
    },
  },
  {
    id: 'geometric_solid',
    label: 'Architectural Truss & Solids',
    subtitle: 'Triangular rigidity, polyhedron symmetry & base plinth',
    parts: {
      'Triangular Frame': 'Rigid truss geometry distributing loads into axial tension & compression.',
      'Icosahedron Crystal': '20-faced Platonic solid illustrating rotational symmetry.',
      'Stepped Plinth': 'Wide base lowering the center of gravity for static equilibrium.',
    },
  },
  {
    id: 'gear_train',
    label: 'Meshed Gear Train',
    subtitle: 'Driver gear (12T) turning driven gear (20T) for torque ratio',
    parts: {
      'Driver Gear': 'Smaller input gear spinning faster to transfer rotational power.',
      'Driven Gear': 'Larger output gear turning slower with higher mechanical torque.',
      'Steel Shaft': 'Central axle carrying rotation smoothly on bearings.',
      'Machined Base': 'Sturdy frame maintaining constant center distance between gear shafts.',
    },
  },
  {
    id: 'plant_cell',
    label: 'Plant Cell Cutaway',
    subtitle: 'Cell wall, central vacuole, nucleus & green chloroplasts',
    parts: {
      'Cell Wall': 'Rigid cellulose boundary giving plants structural support.',
      Nucleus: 'Stores DNA instructions directing cell growth and protein synthesis.',
      'Central Vacuole': 'Water-filled sac maintaining turgor pressure so leaves stand upright.',
      Chloroplast: 'Solar-powered organelle using chlorophyll for photosynthesis.',
    },
  },
];

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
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

function makeGearMesh(teeth: number, radius: number, thickness: number, mat: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  const innerR = radius * 0.84;
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.42;
    const a3 = a0 + step * 0.64;
    if (i === 0) shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    else shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    shape.lineTo(Math.cos(a1) * radius, Math.sin(a1) * radius);
    shape.lineTo(Math.cos(a2) * radius, Math.sin(a2) * radius);
    shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, radius * 0.22, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 2 });
  geo.center();
  return new THREE.Mesh(geo, mat);
}

function tagInteractive(obj: THREE.Object3D, partName: string) {
  obj.traverse((child) => {
    child.userData.partName = partName;
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

function buildModelGroup(id: DiscoveryModelId): { group: THREE.Group; animate: (dt: number, elapsed: number) => void } {
  const group = new THREE.Group();

  if (id === 'solar_system') {
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.9, roughness: 0.4 })
    );
    tagInteractive(sun, 'Sun');
    group.add(sun);

    const orbitSpecs = [
      { name: 'Mercury', r: 1.65, size: 0.16, color: 0x94a3b8, speed: 1.4, ring: false },
      { name: 'Earth', r: 2.55, size: 0.28, color: 0x0ea5e9, speed: 0.85, ring: false },
      { name: 'Mars', r: 3.35, size: 0.22, color: 0xea580c, speed: 0.62, ring: false },
      { name: 'Saturn', r: 4.55, size: 0.42, color: 0xfde047, speed: 0.38, ring: true },
    ];
    const pivots: Array<{ pivot: THREE.Group; speed: number }> = [];
    for (const p of orbitSpecs) {
      const ringLine = new THREE.Mesh(
        new THREE.TorusGeometry(p.r, 0.015, 8, 72),
        new THREE.MeshBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.45 })
      );
      ringLine.rotation.x = Math.PI / 2;
      group.add(ringLine);

      const pivot = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(p.size, 24, 24),
        new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.55, metalness: 0.1 })
      );
      body.position.set(p.r, 0, 0);
      tagInteractive(body, p.name);
      pivot.add(body);

      if (p.ring) {
        const satRing = new THREE.Mesh(
          new THREE.RingGeometry(p.size * 1.35, p.size * 2.05, 48),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, side: THREE.DoubleSide, roughness: 0.6, transparent: true, opacity: 0.82 })
        );
        satRing.rotation.x = Math.PI / 2.6;
        satRing.position.copy(body.position);
        satRing.userData.partName = 'Saturn';
        pivot.add(satRing);
      }
      group.add(pivot);
      pivots.push({ pivot, speed: p.speed });
    }
    return {
      group,
      animate: (dt) => {
        for (const item of pivots) item.pivot.rotation.y += dt * item.speed;
      },
    };
  }

  if (id === 'earth_layers') {
    const phi = Math.PI * 1.5;
    const crust = new THREE.Mesh(
      new THREE.SphereGeometry(2.3, 40, 32, 0, phi),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.55, metalness: 0.05 })
    );
    const mantle = new THREE.Mesh(
      new THREE.SphereGeometry(2.08, 36, 28, 0, phi),
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.72, metalness: 0.05 })
    );
    const outer = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 32, 24, 0, phi),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.25, roughness: 0.35 })
    );
    const inner = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 28, 24),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.45, metalness: 0.8, roughness: 0.2 })
    );
    // Cap flat cutaway faces for clean read
    const capMatM = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.75, side: THREE.DoubleSide });
    const cap1 = new THREE.Mesh(new THREE.CircleGeometry(2.08, 36), capMatM);
    const cap2 = cap1.clone();
    cap2.rotation.y = Math.PI / 2;
    tagInteractive(crust, 'Crust');
    tagInteractive(mantle, 'Mantle');
    tagInteractive(outer, 'Outer Core');
    tagInteractive(inner, 'Inner Core');
    cap1.userData.partName = 'Mantle';
    cap2.userData.partName = 'Mantle';
    group.add(crust, mantle, outer, inner, cap1, cap2);
    return {
      group,
      animate: (dt) => {
        group.rotation.y += dt * 0.22;
      },
    };
  }

  if (id === 'water_molecule') {
    const angleRad = (104.5 * Math.PI) / 180;
    const bondLen = 1.95;
    const ox = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 36, 36),
      new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.22, metalness: 0.08, clearcoat: 0.8 })
    );
    tagInteractive(ox, 'Oxygen Atom');
    group.add(ox);

    const hMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.05, clearcoat: 0.9 });
    const bMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.65 });

    for (const sign of [-1, 1]) {
      const a = sign * (angleRad / 2);
      const hx = Math.sin(a) * bondLen;
      const hy = -Math.cos(a) * bondLen;
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.5, 28, 28), hMat);
      h.position.set(hx, hy, 0);
      tagInteractive(h, 'Hydrogen Atom');
      group.add(h);

      const dir = new THREE.Vector3(hx, hy, 0);
      const bond = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, dir.length() * 0.85, 20), bMat);
      bond.position.copy(dir).multiplyScalar(0.5);
      bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      tagInteractive(bond, 'Covalent Bond');
      group.add(bond);
    }
    group.position.y = 0.35;
    return {
      group,
      animate: (dt) => {
        group.rotation.y += dt * 0.35;
      },
    };
  }

  if (id === 'geometric_solid') {
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.55, 0.32, 32),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.25 })
    );
    plinth.position.y = -1.2;
    tagInteractive(plinth, 'Stepped Plinth');

    const crystal = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 0),
      new THREE.MeshPhysicalMaterial({ color: 0x8b5cf6, roughness: 0.18, metalness: 0.25, clearcoat: 1 })
    );
    crystal.position.y = 0.45;
    tagInteractive(crystal, 'Icosahedron Crystal');

    const wire = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.95, 0),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, wireframe: true, roughness: 0.4 })
    );
    wire.position.y = 0.45;
    tagInteractive(wire, 'Triangular Frame');
    group.add(plinth, crystal, wire);
    return {
      group,
      animate: (dt) => {
        crystal.rotation.y += dt * 0.45;
        crystal.rotation.x += dt * 0.15;
        wire.rotation.y -= dt * 0.2;
      },
    };
  }

  if (id === 'gear_train') {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.36, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.28 })
    );
    base.position.y = -1.6;
    tagInteractive(base, 'Machined Base');

    const driver = makeGearMesh(12, 1.05, 0.42, new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.85, roughness: 0.24 }));
    driver.position.set(-1.32, 0.05, 0);
    tagInteractive(driver, 'Driver Gear');

    const driven = makeGearMesh(20, 1.72, 0.42, new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.28 }));
    driven.position.set(1.26, 0.05, 0);
    tagInteractive(driven, 'Driven Gear');

    const shaftMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.15 });
    const shaft1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.25, 20), shaftMat);
    shaft1.rotation.x = Math.PI / 2;
    shaft1.position.copy(driver.position);
    const shaft2 = shaft1.clone();
    shaft2.position.copy(driven.position);
    tagInteractive(shaft1, 'Steel Shaft');
    tagInteractive(shaft2, 'Steel Shaft');
    group.add(base, driver, driven, shaft1, shaft2);
    return {
      group,
      animate: (dt) => {
        driver.rotation.z += dt * 1.1;
        driven.rotation.z -= dt * (1.1 * (12 / 20));
      },
    };
  }

  // plant_cell
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.15, 2.8),
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.78, metalness: 0.05 })
  );
  wall.position.y = -0.35;
  tagInteractive(wall, 'Cell Wall');

  const innerFloor = new THREE.Mesh(
    new THREE.BoxGeometry(3.85, 0.98, 2.45),
    new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.55 })
  );
  innerFloor.position.y = -0.15;
  tagInteractive(innerFloor, 'Cell Wall');

  const vacuole = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.65, 1.35),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78, roughness: 0.15, clearcoat: 0.9 })
  );
  vacuole.position.set(-0.6, 0.35, 0);
  tagInteractive(vacuole, 'Central Vacuole');

  const nucleus = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 28, 28),
    new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.45 })
  );
  nucleus.position.set(1.05, 0.48, -0.2);
  tagInteractive(nucleus, 'Nucleus');

  const chloroMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4 });
  const cCoords: Array<[number, number, number]> = [
    [0.9, 0.42, 0.72],
    [-1.4, 0.42, 0.78],
    [-1.3, 0.42, -0.82],
    [0.2, 0.42, -0.88],
  ];
  for (const [cx, cy, cz] of cCoords) {
    const ch = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.34, 8, 16), chloroMat);
    ch.rotation.z = Math.PI / 2;
    ch.position.set(cx, cy, cz);
    tagInteractive(ch, 'Chloroplast');
    group.add(ch);
  }
  group.add(wall, innerFloor, vacuole, nucleus);
  return {
    group,
    animate: (dt) => {
      group.rotation.y += dt * 0.22;
    },
  };
}

interface Discovery3DExplorerProps {
  initialModel?: DiscoveryModelId;
}

export const Discovery3DExplorer: React.FC<Discovery3DExplorerProps> = ({
  initialModel = 'solar_system',
}) => {
  const [activeModelId, setActiveModelId] = useState<DiscoveryModelId>(initialModel);
  const [selectedPart, setSelectedPart] = useState<{ name: string; desc: string } | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeModelRef = useRef<ModelSpec>(
    DISCOVERY_3D_MODELS.find((m) => m.id === initialModel) || DISCOVERY_3D_MODELS[0]
  );
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  useEffect(() => {
    setActiveModelId(initialModel);
  }, [initialModel]);

  useEffect(() => {
    const spec = DISCOVERY_3D_MODELS.find((m) => m.id === activeModelId) || DISCOVERY_3D_MODELS[0];
    activeModelRef.current = spec;
    const firstPart = Object.entries(spec.parts)[0];
    setSelectedPart(firstPart ? { name: firstPart[0], desc: firstPart[1] } : null);
  }, [activeModelId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 360);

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
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1021);
    scene.fog = new THREE.FogExp2(0x0b1021, 0.04);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 3.6, 8.2);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 3.2;
    controls.maxDistance = 16;
    controlsRef.current = controls;

    // Warm key + cool fill + rim lighting
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.9);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff1d6, 1.9);
    key.position.set(6, 9, 7);
    key.castShadow = !isSoftwareGl;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rim.position.set(-7, 4, -6);
    scene.add(rim);

    // Subtle cosmic starfield
    const starsGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 44;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 28;
      starPositions[i * 3 + 2] = -8 - Math.random() * 24;
    }
    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    scene.add(new THREE.Points(starsGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.09, transparent: true, opacity: 0.65 })));

    const built = buildModelGroup(activeModelId);
    scene.add(built.group);

    // Raycast on pointer click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(built.group.children, true);
      if (hits.length > 0) {
        const partName = hits[0].object.userData?.partName as string | undefined;
        if (partName && activeModelRef.current.parts[partName]) {
          setSelectedPart({ name: partName, desc: activeModelRef.current.parts[partName] });
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (sync) gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      built.animate(dt, now / 1000);
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      controls.dispose();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [activeModelId]);

  const currentSpec = DISCOVERY_3D_MODELS.find((m) => m.id === activeModelId) || DISCOVERY_3D_MODELS[0];

  const handleResetView = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0, 3.6, 8.2);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  return (
    <div className="relative rounded-2xl overflow-hidden border border-indigo-500/30 bg-[#0b1021] min-h-[460px] h-[520px]">
      {/* Isolated WebGL canvas mount */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Minimal top-left title spec */}
      <div className="absolute top-3 left-3 max-w-[85%] rounded-xl px-3.5 py-2 border border-white/15 bg-slate-950/85 text-white pointer-events-none">
        <p className="text-xs font-bold tracking-wide">{currentSpec.label}</p>
        <p className="text-[11px] text-slate-300">{currentSpec.subtitle} · Drag to orbit, tap parts to inspect</p>
      </div>

      {/* Reset camera button top-right */}
      <button
        type="button"
        onClick={handleResetView}
        className="absolute top-3 right-3 rounded-xl px-2.5 py-1.5 border border-white/20 bg-slate-950/85 text-white text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-slate-900 cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" /> Reset View
      </button>

      {/* Collapsible unified bottom dock (no backdrop-blur over WebGL) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[94%] max-w-[880px] flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="rounded-full px-3 py-1 border border-white/20 bg-slate-950/90 text-[11px] font-semibold text-slate-200 inline-flex items-center gap-1 cursor-pointer hover:bg-slate-900"
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          {dockOpen ? 'Hide Controls' : 'Show Controls'}
        </button>

        {dockOpen && (
          <div className="w-full rounded-2xl border border-white/15 bg-slate-950/92 p-3 space-y-2.5 text-white">
            <div className="flex flex-wrap gap-1.5">
              {DISCOVERY_3D_MODELS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveModelId(m.id)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                    activeModelId === m.id
                      ? 'bg-indigo-600 border-indigo-400 text-white'
                      : 'bg-slate-900 border-white/15 text-slate-300 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            {selectedPart && (
              <div className="rounded-xl bg-slate-900/95 border border-white/10 px-3 py-2 text-xs">
                <span className="font-bold text-sky-300">{selectedPart.name}:</span>{' '}
                <span className="text-slate-200">{selectedPart.desc}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
