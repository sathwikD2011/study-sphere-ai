import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Box,
  Copy,
  Download,
  Layers,
  Maximize2,
  Minimize2,
  Plus,
  RotateCcw,
  RotateCw,
  Save,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';

export type BuilderEnvironmentId =
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'math'
  | 'computer'
  | 'electronics'
  | 'engineering'
  | 'medical'
  | 'environment'
  | 'research';

export interface PlacedLabItem {
  id: string;
  catalogId: string;
  label: string;
  category: string;
  x: number; // world X (-4.2..4.2)
  z: number; // world Z (-2.6..2.6)
  rotation: number; // degrees -180..180
  scale: number; // 0.6..1.8
  color: string;
  note?: string;
}

export interface SavedLabRoom {
  id: string;
  name: string;
  environment: BuilderEnvironmentId;
  items: PlacedLabItem[];
  updatedAtIso: string;
}

interface EquipmentCatalogItem {
  id: string;
  label: string;
  category: 'Furniture & Safety' | 'Physics' | 'Chemistry' | 'Biology' | 'Mathematics' | 'Computer' | 'Electronics & Engg' | 'Medical & Env';
  color: string;
  shape: 'bench' | 'cabinet' | 'sink' | 'safety' | 'battery' | 'resistor' | 'lens' | 'magnet' | 'pendulum' | 'meter' | 'beaker' | 'tubes' | 'flask' | 'balance' | 'microscope' | 'cell' | 'anatomy' | 'solid' | 'board' | 'pc' | 'circuit' | 'robot' | 'sensor';
}

const ENVIRONMENTS: Array<{
  id: BuilderEnvironmentId;
  label: string;
  floorHex: number;
  wallHex: number;
  accentHex: number;
  badge: string;
}> = [
  { id: 'physics', label: 'Physics Laboratory', floorHex: 0x1e293b, wallHex: 0x162238, accentHex: 0x38bdf8, badge: 'Optics, Circuits & Forces' },
  { id: 'chemistry', label: 'Chemistry Laboratory', floorHex: 0x1d2b2a, wallHex: 0x142624, accentHex: 0x34d399, badge: 'Glassware, pH & Reactions' },
  { id: 'biology', label: 'Biology Laboratory', floorHex: 0x1f2b22, wallHex: 0x172419, accentHex: 0xa3e635, badge: 'Microscopy & Anatomy' },
  { id: 'math', label: 'Mathematics Laboratory', floorHex: 0x222036, wallHex: 0x19172b, accentHex: 0xa78bfa, badge: '3D Solids & Graph Boards' },
  { id: 'computer', label: 'Computer Laboratory', floorHex: 0x1e2530, wallHex: 0x141b26, accentHex: 0xfbbf24, badge: 'Hardware, Networks & Code' },
  { id: 'electronics', label: 'Electronics Laboratory', floorHex: 0x26231d, wallHex: 0x1d1a14, accentHex: 0xf59e0b, badge: 'PCBs, Sensors & Signals' },
  { id: 'engineering', label: 'Engineering Laboratory', floorHex: 0x23272e, wallHex: 0x181c22, accentHex: 0x60a5fa, badge: 'Robotics, CAD & Loads' },
  { id: 'medical', label: 'Medical Learning Lab', floorHex: 0x1f2833, wallHex: 0x1a2634, accentHex: 0x2dd4bf, badge: 'Anatomy & Diagnostics (Edu)' },
  { id: 'environment', label: 'Environmental Science Lab', floorHex: 0x1a2c29, wallHex: 0x122220, accentHex: 0x4ade80, badge: 'Water, Air & Ecosystems' },
  { id: 'research', label: 'Research Laboratory', floorHex: 0x202230, wallHex: 0x151722, accentHex: 0x818cf8, badge: 'Multi-Disciplinary Bench' },
];

const CATALOG: EquipmentCatalogItem[] = [
  // Furniture & Safety
  { id: 'workbench', label: 'Epoxy Workbench', category: 'Furniture & Safety', color: '#475569', shape: 'bench' },
  { id: 'cabinet', label: 'Storage Cabinet', category: 'Furniture & Safety', color: '#64748b', shape: 'cabinet' },
  { id: 'sink', label: 'Laboratory Sink', category: 'Furniture & Safety', color: '#94a3b8', shape: 'sink' },
  { id: 'safety_station', label: 'Eye-Wash / Safety Station', category: 'Furniture & Safety', color: '#22c55e', shape: 'safety' },
  // Physics
  { id: 'battery', label: 'DC Battery Pack', category: 'Physics', color: '#0ea5e9', shape: 'battery' },
  { id: 'resistor_board', label: 'Circuit / Resistor Board', category: 'Physics', color: '#38bdf8', shape: 'resistor' },
  { id: 'optics_lens', label: 'Convex Lens & Stand', category: 'Physics', color: '#7dd3fc', shape: 'lens' },
  { id: 'bar_magnet', label: 'Bar Magnet Set', category: 'Physics', color: '#ef4444', shape: 'magnet' },
  { id: 'pendulum', label: 'Simple Pendulum Stand', category: 'Physics', color: '#0284c7', shape: 'pendulum' },
  { id: 'voltmeter', label: 'Ammeter / Voltmeter', category: 'Physics', color: '#0369a1', shape: 'meter' },
  // Chemistry
  { id: 'beaker', label: 'Borosilicate Beaker', category: 'Chemistry', color: '#10b981', shape: 'beaker' },
  { id: 'test_tubes', label: 'Test Tube Rack', category: 'Chemistry', color: '#34d399', shape: 'tubes' },
  { id: 'conical_flask', label: 'Conical Flask', category: 'Chemistry', color: '#059669', shape: 'flask' },
  { id: 'balance', label: 'Digital Balance', category: 'Chemistry', color: '#6ee7b7', shape: 'balance' },
  // Biology
  { id: 'microscope', label: 'Compound Microscope', category: 'Biology', color: '#84cc16', shape: 'microscope' },
  { id: 'cell_model', label: 'Plant / Animal Cell Model', category: 'Biology', color: '#a3e635', shape: 'cell' },
  { id: 'anatomy_model', label: 'Human Anatomy Model', category: 'Biology', color: '#f97316', shape: 'anatomy' },
  // Math
  { id: 'geo_solid', label: '3D Geometry Solid Set', category: 'Mathematics', color: '#8b5cf6', shape: 'solid' },
  { id: 'graph_board', label: 'Interactive Graph Board', category: 'Mathematics', color: '#a78bfa', shape: 'board' },
  // Computer
  { id: 'workstation_pc', label: 'Virtual Computer Rig', category: 'Computer', color: '#f59e0b', shape: 'pc' },
  { id: 'motherboard', label: 'CPU / Motherboard Tray', category: 'Computer', color: '#fbbf24', shape: 'circuit' },
  // Electronics & Engg
  { id: 'mcu_kit', label: 'Electronics & MCU Bench', category: 'Electronics & Engg', color: '#d97706', shape: 'circuit' },
  { id: 'robot_arm', label: '2-DOF Robotics Arm', category: 'Electronics & Engg', color: '#60a5fa', shape: 'robot' },
  { id: 'oscilloscope', label: 'Oscilloscope Unit', category: 'Electronics & Engg', color: '#3b82f6', shape: 'meter' },
  // Medical & Env
  { id: 'imaging_console', label: 'Medical Imaging Console', category: 'Medical & Env', color: '#14b8a6', shape: 'pc' },
  { id: 'env_sensor', label: 'Air & Water Sensor Pod', category: 'Medical & Env', color: '#4ade80', shape: 'sensor' },
];

function buildTemplateItems(env: BuilderEnvironmentId): PlacedLabItem[] {
  const mk = (id: string, catalogId: string, x: number, z: number, rot = 0, scale = 1, note?: string): PlacedLabItem => {
    const def = CATALOG.find((c) => c.id === catalogId) || CATALOG[0];
    return { id, catalogId: def.id, label: def.label, category: def.category, x, z, rotation: rot, scale, color: def.color, note };
  };

  const base = [
    mk('t_cab', 'cabinet', -3.6, -2.1, 0, 1.0, 'Apparatus Storage'),
    mk('t_safe', 'safety_station', 3.7, -2.1, 0, 1.0, 'Safety First'),
    mk('t_sink', 'sink', 2.0, -2.1, 0, 1.0, 'Wash Station'),
  ];

  switch (env) {
    case 'chemistry':
      return [...base, mk('t_b1', 'workbench', 0, 0, 0, 1.2), mk('t_eq1', 'beaker', -0.9, 0, 0, 1.0, 'Simulated Aqueous'), mk('t_eq2', 'test_tubes', 0, 0, 0, 1.0, 'Indicators'), mk('t_eq3', 'conical_flask', 0.9, 0, 0, 1.0), mk('t_eq4', 'balance', 2.2, 0.4, -20, 1.0)];
    case 'biology':
      return [...base, mk('t_b1', 'workbench', 0, 0, 0, 1.2), mk('t_eq1', 'microscope', -1.0, 0.1, 15, 1.1), mk('t_eq2', 'cell_model', 0.2, 0, 0, 1.0), mk('t_eq3', 'anatomy_model', 1.6, 0.2, -10, 1.0)];
    case 'math':
      return [...base, mk('t_eq1', 'graph_board', 0, -1.6, 0, 1.2), mk('t_eq2', 'geo_solid', -0.8, 0.3, 0, 1.2), mk('t_eq3', 'geo_solid', 0.9, 0.4, 45, 1.0)];
    case 'computer':
      return [...base, mk('t_b1', 'workbench', 0, 0, 0, 1.2), mk('t_eq1', 'workstation_pc', -1.0, 0, 0, 1.0), mk('t_eq2', 'motherboard', 0.5, 0.1, 0, 1.1), mk('t_eq3', 'oscilloscope', 1.9, 0.1, -15, 0.95)];
    case 'electronics':
      return [...base, mk('t_b1', 'workbench', 0, 0, 0, 1.2), mk('t_eq1', 'mcu_kit', -0.9, 0, 0, 1.0), mk('t_eq2', 'oscilloscope', 0.4, 0, 0, 1.0), mk('t_eq3', 'battery', 1.5, 0.2, 0, 1.0)];
    case 'engineering':
      return [...base, mk('t_b1', 'workbench', 0, 0, 0, 1.2), mk('t_eq1', 'robot_arm', -0.7, 0.1, 0, 1.15), mk('t_eq2', 'oscilloscope', 1.0, 0.1, -10, 1.0), mk('t_eq3', 'workstation_pc', 2.4, 0.4, -25, 1.0)];
    case 'medical':
      return [...base, mk('t_eq1', 'anatomy_model', -1.0, 0.1, 10, 1.15), mk('t_eq2', 'microscope', 0.4, 0.1, 0, 1.0), mk('t_eq3', 'imaging_console', 1.9, 0.2, -20, 1.0, 'Educational only')];
    case 'environment':
      return [...base, mk('t_b1', 'workbench', 0, 0, 0, 1.2), mk('t_eq1', 'env_sensor', -1.0, 0, 0, 1.1), mk('t_eq2', 'beaker', 0.2, 0, 0, 1.0, 'Water Sample'), mk('t_eq3', 'microscope', 1.2, 0, 0, 1.0)];
    case 'research':
      return [...base, mk('t_b1', 'workbench', 0, 0, 0, 1.2), mk('t_eq1', 'microscope', -1.1, 0, 0, 1.0), mk('t_eq2', 'beaker', -0.1, 0, 0, 1.0), mk('t_eq3', 'workstation_pc', 1.1, 0, 0, 1.0)];
    default:
      return [...base, mk('t_b1', 'workbench', 0, 0, 0, 1.2), mk('t_eq1', 'battery', -1.2, 0, 0, 1.0, 'DC Supply'), mk('t_eq2', 'resistor_board', -0.2, 0, 0, 1.0), mk('t_eq3', 'voltmeter', 0.8, 0, 0, 1.0), mk('t_eq4', 'optics_lens', 1.9, 0.2, 0, 1.0)];
  }
}

function buildEquipmentMesh(item: PlacedLabItem): THREE.Group {
  const def = CATALOG.find((c) => c.id === item.catalogId);
  const shape = def?.shape || 'beaker';
  const color = new THREE.Color(item.color || '#38bdf8');
  const g = new THREE.Group();

  const stdMat = (col: THREE.Color | number, rough = 0.45, metal = 0.25) =>
    new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal });

  switch (shape) {
    case 'bench': {
      const top = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.2), stdMat(0x273244, 0.55, 0.1));
      top.position.y = 0.72;
      g.add(top);
      [[-1.4, -0.45], [1.4, -0.45], [-1.4, 0.45], [1.4, 0.45]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 0.1), stdMat(0x64748b, 0.4, 0.6));
        leg.position.set(lx, 0.36, lz);
        g.add(leg);
      });
      break;
    }
    case 'cabinet': {
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.65, 0.6), stdMat(0x475569, 0.5, 0.3));
      body.position.y = 0.825;
      g.add(body);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 0.62), stdMat(0x94a3b8, 0.3, 0.6));
      stripe.position.y = 0.9;
      g.add(stripe);
      break;
    }
    case 'sink': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.82, 0.65), stdMat(0x64748b, 0.45, 0.35));
      base.position.y = 0.41;
      g.add(base);
      const basin = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.44), stdMat(0xcbd5e1, 0.25, 0.7));
      basin.position.y = 0.83;
      g.add(basin);
      const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 10), stdMat(0xe2e8f0, 0.2, 0.9));
      faucet.position.set(0, 1.0, -0.22);
      g.add(faucet);
      break;
    }
    case 'safety': {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.6, 12), stdMat(0x22c55e, 0.35, 0.3));
      pole.position.y = 0.8;
      g.add(pole);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.18, 16), stdMat(0x4ade80, 0.3, 0.25));
      bowl.position.set(0, 0.95, 0.16);
      g.add(bowl);
      const sign = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.05), stdMat(0x16a34a, 0.4, 0.1));
      sign.position.y = 1.68;
      g.add(sign);
      break;
    }
    case 'microscope': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.56), stdMat(0x334155, 0.4, 0.5));
      base.position.y = 0.83;
      g.add(base);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.65, 0.12), stdMat(0xe2e8f0, 0.3, 0.6));
      arm.position.set(0, 1.16, -0.16);
      arm.rotation.x = 0.2;
      g.add(arm);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.42, 14), stdMat(color, 0.25, 0.5));
      tube.position.set(0, 1.44, 0.04);
      tube.rotation.x = -0.35;
      g.add(tube);
      break;
    }
    case 'beaker': {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.46, 20), new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.48, roughness: 0.1 }));
      cup.position.y = 1.02;
      g.add(cup);
      const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.165, 0.26, 20), stdMat(color, 0.2, 0.1));
      liq.position.y = 0.93;
      g.add(liq);
      break;
    }
    case 'flask': {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 20), new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.48, roughness: 0.1 }));
      cone.position.y = 1.04;
      g.add(cone);
      const liq = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.22, 20), stdMat(color, 0.25, 0.1));
      liq.position.y = 0.91;
      g.add(liq);
      break;
    }
    case 'tubes': {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.22), stdMat(0x64748b, 0.6, 0.2));
      rack.position.y = 0.89;
      g.add(rack);
      [-0.22, 0, 0.22].forEach((tx, idx) => {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.42, 14), stdMat(idx === 0 ? 0xef4444 : idx === 1 ? 0x22c55e : 0x3b82f6, 0.2, 0.1));
        tube.position.set(tx, 1.12, 0);
        g.add(tube);
      });
      break;
    }
    case 'anatomy': {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.1, 18), stdMat(0x334155));
      stand.position.y = 0.05;
      g.add(stand);
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.88, 16), stdMat(0xfdba74, 0.6, 0.05));
      torso.position.y = 0.56;
      g.add(torso);
      const heart = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), stdMat(0xef4444, 0.4, 0.1));
      heart.position.set(0.06, 0.72, 0.18);
      g.add(heart);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), stdMat(0xfed7aa, 0.6, 0.05));
      head.position.y = 1.2;
      g.add(head);
      break;
    }
    case 'cell': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.08, 18), stdMat(0x334155));
      base.position.y = 0.84;
      g.add(base);
      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), stdMat(color, 0.35, 0.15));
      shell.scale.y = 0.7;
      shell.position.y = 1.08;
      g.add(shell);
      const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), stdMat(0x7c3aed, 0.3, 0.2));
      nuc.position.set(0, 1.18, 0.12);
      g.add(nuc);
      break;
    }
    case 'solid': {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.56, 20), stdMat(color, 0.3, 0.2));
      cone.position.set(0, 0.28, 0);
      g.add(cone);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 18), stdMat(0x38bdf8, 0.25, 0.2));
      ball.position.set(0.36, 0.2, 0.12);
      g.add(ball);
      break;
    }
    case 'board': {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.1, 0.08), stdMat(0x0f172a, 0.4, 0.1));
      panel.position.y = 1.3;
      g.add(panel);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 0.05), stdMat(color, 0.4, 0.4));
      frame.position.set(0, 1.3, -0.02);
      g.add(frame);
      break;
    }
    case 'robot': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.2, 18), stdMat(0x334155, 0.35, 0.7));
      base.position.y = 0.89;
      g.add(base);
      const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.58, 0.12), stdMat(color, 0.3, 0.6));
      arm1.position.set(0, 1.22, 0.06);
      arm1.rotation.z = -0.35;
      g.add(arm1);
      const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.1), stdMat(0xf59e0b, 0.3, 0.6));
      arm2.position.set(0.28, 1.48, 0.06);
      g.add(arm2);
      break;
    }
    case 'pc': {
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.06), stdMat(0x0f172a, 0.25, 0.4));
      screen.position.y = 1.14;
      g.add(screen);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.38), new THREE.MeshBasicMaterial({ color }));
      glow.position.set(0, 1.14, 0.032);
      g.add(glow);
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.18), stdMat(0x475569));
      stand.position.y = 0.87;
      g.add(stand);
      break;
    }
    case 'lens': {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.22), stdMat(0x334155));
      stand.position.y = 0.92;
      g.add(stand);
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 22), new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65, roughness: 0.08 }));
      glass.rotation.x = Math.PI / 2;
      glass.position.y = 1.24;
      g.add(glass);
      break;
    }
    default: {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.44), stdMat(color, 0.35, 0.35));
      box.position.y = 0.96;
      g.add(box);
      const accent = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.04), stdMat(0x0f172a, 0.2, 0.5));
      accent.position.set(0, 0.99, 0.22);
      g.add(accent);
      break;
    }
  }
  return g;
}

function isSoftwareWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    return /SwiftShader|llvmpipe|WARP/i.test(String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || ''));
  } catch {
    return true;
  }
}

function getRoomKey(uid: string): string {
  return `ss_labverse_rooms_v2_${uid || 'guest'}`;
}

function loadRooms(uid: string): SavedLabRoom[] {
  try {
    const raw = localStorage.getItem(getRoomKey(uid));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const LabBuilderPanel: React.FC<{ uid: string }> = ({ uid }) => {
  const [rooms, setRooms] = useState<SavedLabRoom[]>(() => loadRooms(uid));
  const [roomName, setRoomName] = useState('Physics Optics & Circuit Lab');
  const [environment, setEnvironment] = useState<BuilderEnvironmentId>('physics');
  const [items, setItems] = useState<PlacedLabItem[]>(() => buildTemplateItems('physics'));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>(() => (isSoftwareWebGL() ? '2d' : '3d'));
  const [fullscreen, setFullscreen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [importText, setImportText] = useState('');
  const [showImport, setShowImport] = useState(false);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const floor2DRef = useRef<HTMLDivElement | null>(null);
  const dragging2DRef = useRef<string | null>(null);

  useEffect(() => {
    setRooms(loadRooms(uid));
  }, [uid]);

  useEffect(() => {
    try {
      localStorage.setItem(getRoomKey(uid), JSON.stringify(rooms));
    } catch {
      // Ignore quota
    }
  }, [uid, rooms]);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2600);
  };

  const envMeta = useMemo(
    () => ENVIRONMENTS.find((e) => e.id === environment) || ENVIRONMENTS[0],
    [environment]
  );

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) || null,
    [items, selectedId]
  );

  const visibleCatalog = useMemo(
    () => (catFilter === 'All' ? CATALOG : CATALOG.filter((c) => c.category === catFilter)),
    [catFilter]
  );

  // Real Three.js 3D Room & Interactive Placed Equipment
  useEffect(() => {
    if (viewMode !== '3d' || !mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 440;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(envMeta.wallHex);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 60);
    camera.position.set(0, 4.9, 7.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minDistance = 3.2;
    controls.maxDistance = 14;
    controls.target.set(0, 0.9, -0.3);

    // Lighting — overhead lab illumination + warm fill
    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.15);
    keyLight.position.set(5, 9, 6);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(envMeta.accentHex, 1.4, 18);
    rimLight.position.set(-4, 4, -2);
    scene.add(rimLight);

    // Room floor & walls
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(10.4, 0.16, 6.8),
      new THREE.MeshStandardMaterial({ color: envMeta.floorHex, roughness: 0.78, metalness: 0.1 })
    );
    floor.position.y = -0.08;
    scene.add(floor);

    const grid = new THREE.GridHelper(10, 20, envMeta.accentHex, 0x334155);
    grid.position.y = 0.01;
    scene.add(grid);

    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(10.4, 3.6, 0.15),
      new THREE.MeshStandardMaterial({ color: envMeta.wallHex, roughness: 0.85 })
    );
    backWall.position.set(0, 1.8, -3.4);
    scene.add(backWall);

    // Overhead fluorescent strips
    [-2.4, 0, 2.4].forEach((lx) => {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.06, 0.25),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
      );
      strip.position.set(lx, 3.4, -0.4);
      scene.add(strip);
    });

    // Placed interactive objects
    const clickables: THREE.Object3D[] = [];
    items.forEach((it) => {
      const meshGroup = buildEquipmentMesh(it);
      meshGroup.position.set(it.x, 0, it.z);
      meshGroup.rotation.y = (it.rotation * Math.PI) / 180;
      meshGroup.scale.setScalar(it.scale);
      meshGroup.traverse((c) => {
        c.userData = { placedId: it.id };
      });
      if (it.id === selectedId) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.45, 0.56, 24),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.04;
        meshGroup.add(ring);
      }
      clickables.push(meshGroup);
      scene.add(meshGroup);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickables, true);
      if (hits[0]?.object?.userData?.placedId) {
        setSelectedId(String(hits[0].object.userData.placedId));
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop);
      controls.update();
      renderer.render(scene, camera);
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      controls.dispose();
      renderer.dispose();
    };
  }, [viewMode, envMeta, items, selectedId]);

  const addItem = (def: EquipmentCatalogItem) => {
    const next: PlacedLabItem = {
      id: `eq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      catalogId: def.id,
      label: def.label,
      category: def.category,
      x: Number((-1.8 + ((items.length * 0.85) % 3.8)).toFixed(2)),
      z: Number((-0.8 + ((items.length * 0.55) % 2.0)).toFixed(2)),
      rotation: 0,
      scale: 1,
      color: def.color,
    };
    setItems((prev) => [...prev, next]);
    setSelectedId(next.id);
  };

  const updateSelected = (patch: Partial<PlacedLabItem>) => {
    if (!selectedId) return;
    setItems((prev) => prev.map((it) => (it.id === selectedId ? { ...it, ...patch } : it)));
  };

  const saveRoom = () => {
    const rm: SavedLabRoom = {
      id: `rm_${Date.now().toString(36)}`,
      name: roomName.trim() || `${envMeta.label} Layout`,
      environment,
      items: items.map((i) => ({ ...i })),
      updatedAtIso: new Date().toISOString(),
    };
    setRooms((prev) => [rm, ...prev].slice(0, 25));
    flash(`Saved "${rm.name}".`);
  };

  const exportShareJson = () => {
    const json = JSON.stringify({ name: roomName, environment, items }, null, 2);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(json).then(
        () => flash('Copied shareable lab JSON to clipboard!'),
        () => downloadJson(json)
      );
    } else {
      downloadJson(json);
    }
  };

  const downloadJson = (json: string) => {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LABVERSE_${roomName.replace(/[^a-z0-9]+/gi, '_') || 'lab'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(importText) as Partial<SavedLabRoom>;
      if (!Array.isArray(parsed.items)) throw new Error('Missing items array');
      if (parsed.environment && ENVIRONMENTS.some((e) => e.id === parsed.environment)) {
        setEnvironment(parsed.environment);
      }
      setRoomName(parsed.name || 'Imported Virtual Lab');
      setItems(parsed.items);
      setImportText('');
      setShowImport(false);
      flash('Imported shared laboratory layout!');
    } catch {
      flash('Invalid lab layout JSON. Please paste valid exported code.');
    }
  };

  return (
    <div className={`space-y-4 ${fullscreen ? 'fixed inset-0 z-50 bg-slate-950 p-4 overflow-y-auto' : ''}`}>
      {/* Controls Header */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <input
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              aria-label="Laboratory name"
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm font-medium text-slate-900 dark:text-white"
            />
            <select
              value={environment}
              onChange={(e) => {
                const nextEnv = e.target.value as BuilderEnvironmentId;
                setEnvironment(nextEnv);
                setItems(buildTemplateItems(nextEnv));
                setRoomName(ENVIRONMENTS.find((x) => x.id === nextEnv)?.label || 'My Lab');
                setSelectedId(null);
              }}
              aria-label="Choose laboratory environment"
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-slate-900 dark:text-white"
            >
              {ENVIRONMENTS.map((env) => (
                <option key={env.id} value={env.id}>{env.label}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewMode((v) => (v === '3d' ? '2d' : '3d'))}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {viewMode === '3d' ? <Layers className="w-3.5 h-3.5" /> : <Box className="w-3.5 h-3.5" />}
              {viewMode === '3d' ? '2D Floorplan' : '3D Room'}
            </button>
            <button
              type="button"
              onClick={saveRoom}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Save
            </button>
            <button
              type="button"
              onClick={exportShareJson}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>
            <button
              type="button"
              onClick={() => setShowImport((v) => !v)}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" /> Import
            </button>
            <button
              type="button"
              onClick={() => {
                setItems([]);
                setSelectedId(null);
                flash('Cleared room — build from scratch!');
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Empty
            </button>
            <button
              type="button"
              onClick={() => setFullscreen((v) => !v)}
              aria-label="Toggle fullscreen lab builder"
              className="min-h-[36px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
        {showImport && (
          <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
            <input
              type="text"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Paste shared LABVERSE room JSON here..."
              className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
            <button
              type="button"
              onClick={handleImportJson}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
            >
              Load Shared Lab
            </button>
          </div>
        )}
        {notice && <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{notice}</p>}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Equipment Catalogue */}
        <div className="xl:col-span-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-3 space-y-2.5 max-h-[500px] overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              Equipment ({CATALOG.length})
            </h3>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-[11px]"
            >
              <option>All</option>
              <option>Furniture & Safety</option>
              <option>Physics</option>
              <option>Chemistry</option>
              <option>Biology</option>
              <option>Mathematics</option>
              <option>Computer</option>
              <option>Electronics & Engg</option>
              <option>Medical & Env</option>
            </select>
          </div>
          <div className="space-y-1">
            {visibleCatalog.map((eq) => (
              <button
                key={eq.id}
                type="button"
                onClick={() => addItem(eq)}
                className="w-full text-left px-2.5 py-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400 flex items-center justify-between gap-2 text-xs cursor-pointer"
              >
                <span className="truncate font-medium text-slate-800 dark:text-slate-100">{eq.label}</span>
                <Plus className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* 3D Viewport OR 2D Drag-and-Drop Fallback */}
        <div className="xl:col-span-6 space-y-2">
          {viewMode === '3d' ? (
            <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-950">
              <div ref={mountRef} className="w-full h-[430px] sm:h-[470px]" />
              <div className="absolute top-3 left-3 text-[11px] font-medium text-slate-200 bg-slate-900/75 px-2.5 py-1 rounded-lg pointer-events-none">
                {envMeta.label} · Drag to orbit · Scroll/pinch to zoom · Click object to select
              </div>
            </div>
          ) : (
            <div
              ref={floor2DRef}
              onPointerMove={(e) => {
                const dragId = dragging2DRef.current;
                if (!dragId || !floor2DRef.current) return;
                const rect = floor2DRef.current.getBoundingClientRect();
                const x = Number((((e.clientX - rect.left) / rect.width - 0.5) * 8.4).toFixed(2));
                const z = Number((((e.clientY - rect.top) / rect.height - 0.5) * 5.2).toFixed(2));
                setItems((prev) =>
                  prev.map((it) =>
                    it.id === dragId
                      ? { ...it, x: Math.max(-4.2, Math.min(4.2, x)), z: Math.max(-2.6, Math.min(2.6, z)) }
                      : it
                  )
                );
              }}
              onPointerUp={() => { dragging2DRef.current = null; }}
              onPointerLeave={() => { dragging2DRef.current = null; }}
              className="relative w-full h-[430px] sm:h-[470px] rounded-2xl border border-slate-700 bg-slate-950 overflow-hidden select-none touch-none"
              style={{
                backgroundImage: 'linear-gradient(rgba(99,102,241,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.14) 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            >
              <div className="absolute top-3 left-3 text-[11px] text-slate-300 pointer-events-none">
                2D Floorplan ({envMeta.label}) — Drag items to position
              </div>
              {items.map((it) => {
                const leftPct = 50 + (it.x / 8.8) * 100;
                const topPct = 50 + (it.z / 5.6) * 100;
                return (
                  <div
                    key={it.id}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelectedId(it.id);
                      dragging2DRef.current = it.id;
                    }}
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      transform: `translate(-50%, -50%) rotate(${it.rotation}deg) scale(${it.scale})`,
                    }}
                    className={`absolute px-2.5 py-1.5 rounded-lg text-[10px] font-semibold text-white cursor-grab border ${
                      it.id === selectedId
                        ? 'border-sky-300 bg-sky-900/90 ring-2 ring-sky-400/60 z-20'
                        : 'border-white/25 bg-slate-800/85 z-10'
                    }`}
                  >
                    {it.label}
                  </div>
                );
              })}
            </div>
          )}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Simulated 3D laboratory layout for educational planning & practice. Switch to 2D Floorplan anytime on low-memory devices.
          </p>
        </div>

        {/* Position / Rotate / Scale Controls & Saved Rooms */}
        <div className="xl:col-span-3 space-y-3">
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-3.5 space-y-2.5 text-xs">
            <h3 className="font-semibold text-slate-900 dark:text-white">Transform Selected</h3>
            {!selectedItem ? (
              <p className="text-slate-500 dark:text-slate-400">Click any 3D instrument inside the room to move, rotate, resize, duplicate, or delete it.</p>
            ) : (
              <div className="space-y-2.5">
                <p className="font-semibold text-indigo-600 dark:text-indigo-300">{selectedItem.label}</p>
                <label className="block space-y-0.5">
                  <div className="flex justify-between"><span>Left / Right (X)</span><span className="tabular-nums">{selectedItem.x.toFixed(1)}m</span></div>
                  <input type="range" min={-4.0} max={4.0} step={0.1} value={selectedItem.x} onChange={(e) => updateSelected({ x: Number(e.target.value) })} className="w-full" />
                </label>
                <label className="block space-y-0.5">
                  <div className="flex justify-between"><span>Front / Back (Z)</span><span className="tabular-nums">{selectedItem.z.toFixed(1)}m</span></div>
                  <input type="range" min={-2.5} max={2.5} step={0.1} value={selectedItem.z} onChange={(e) => updateSelected({ z: Number(e.target.value) })} className="w-full" />
                </label>
                <label className="block space-y-0.5">
                  <div className="flex justify-between"><span>Rotate (Y)</span><span className="tabular-nums">{selectedItem.rotation}°</span></div>
                  <input type="range" min={-180} max={180} step={5} value={selectedItem.rotation} onChange={(e) => updateSelected({ rotation: Number(e.target.value) })} className="w-full" />
                </label>
                <label className="block space-y-0.5">
                  <div className="flex justify-between"><span>Scale</span><span className="tabular-nums">{selectedItem.scale.toFixed(1)}×</span></div>
                  <input type="range" min={0.6} max={1.8} step={0.1} value={selectedItem.scale} onChange={(e) => updateSelected({ scale: Number(e.target.value) })} className="w-full" />
                </label>
                <input
                  type="text"
                  value={selectedItem.note || ''}
                  onChange={(e) => updateSelected({ note: e.target.value })}
                  placeholder="Label / safety note"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const copy: PlacedLabItem = { ...selectedItem, id: `eq_${Date.now().toString(36)}`, x: Math.min(4, selectedItem.x + 0.6) };
                      setItems((prev) => [...prev, copy]);
                      setSelectedId(copy.id);
                    }}
                    className="flex-1 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" /> Dup
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSelected({ rotation: ((selectedItem.rotation + 45 + 180) % 360) - 180 })}
                    className="flex-1 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <RotateCw className="w-3 h-3" /> 45°
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setItems((prev) => prev.filter((x) => x.id !== selectedItem.id));
                      setSelectedId(null);
                    }}
                    className="flex-1 py-1.5 rounded-lg border border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-300 inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Del
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900 dark:text-white">Saved Labs ({rooms.length})</h3>
              <button type="button" onClick={() => downloadJson(JSON.stringify({ name: roomName, environment, items }, null, 2))} className="text-[11px] text-indigo-500 inline-flex items-center gap-1 cursor-pointer">
                <Download className="w-3 h-3" /> File
              </button>
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {rooms.map((rm) => (
                <div key={rm.id} className="flex items-center justify-between gap-2 p-2 rounded-lg border border-slate-200/70 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setRoomName(rm.name);
                      setEnvironment(rm.environment);
                      setItems(rm.items.map((i) => ({ ...i })));
                      setSelectedId(rm.items[0]?.id || null);
                      flash(`Opened "${rm.name}".`);
                    }}
                    className="text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <p className="font-semibold truncate text-slate-900 dark:text-white">{rm.name}</p>
                    <p className="text-[10px] text-slate-500">{rm.items.length} objects · {new Date(rm.updatedAtIso).toLocaleDateString()}</p>
                  </button>
                  <button type="button" onClick={() => setRooms((prev) => prev.filter((x) => x.id !== rm.id))} className="text-slate-400 hover:text-rose-500 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {rooms.length === 0 && <p className="text-slate-500">Save layouts to reopen or duplicate later.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
