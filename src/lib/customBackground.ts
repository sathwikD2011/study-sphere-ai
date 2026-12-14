import type { CSSProperties } from 'react';
import type { CustomBackgroundPattern, ThemePreferences, ThemePreset } from '../types/studySphere';

export const CUSTOM_BG_EVENT = 'ss-custom-bg-changed';

function storageKey(uid?: string): string {
  return `ss_custom_wallpaper_${uid || 'guest'}`;
}

export function loadCustomWallpaperDataUrl(uid?: string): string {
  try {
    return localStorage.getItem(storageKey(uid)) || '';
  } catch {
    return '';
  }
}

export function saveCustomWallpaperDataUrl(uid: string | undefined, dataUrl: string): void {
  try {
    if (dataUrl) {
      localStorage.setItem(storageKey(uid), dataUrl);
    } else {
      localStorage.removeItem(storageKey(uid));
    }
    window.dispatchEvent(new CustomEvent(CUSTOM_BG_EVENT, { detail: { uid: uid || 'guest' } }));
  } catch {
    throw new Error('Image is too large for browser storage. Please choose a smaller photo.');
  }
}

export async function compressBackgroundImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a JPG, PNG, or WebP image.');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = objectUrl;
    });

    const maxDim = 1440;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas image processing unavailable.');
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Keep encoded size compact (~120–320 KB) so localStorage stores reliably
    let encoded = canvas.toDataURL('image/webp', 0.8);
    if (!encoded.startsWith('data:image/webp') || encoded.length > 650_000) {
      encoded = canvas.toDataURL('image/jpeg', 0.78);
    }
    if (encoded.length > 900_000) {
      encoded = canvas.toDataURL('image/jpeg', 0.6);
    }
    return encoded;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export interface SceneOption {
  id: ThemePreset;
  label: string;
  desc: string;
  swatchDark: string;
  swatchLight: string;
}

export const BACKGROUND_SCENE_OPTIONS: SceneOption[] = [
  {
    id: 'cosmic',
    label: 'Cosmic Observatory',
    desc: 'Deep space indigo with twinkling constellations',
    swatchDark: 'linear-gradient(135deg, #050814, #1e1b4b, #0c4a6e)',
    swatchLight: 'linear-gradient(135deg, #eef2ff, #e0f2fe, #f5f3ff)',
  },
  {
    id: 'aurora',
    label: 'Aurora Borealis',
    desc: 'Northern emerald and arctic cyan ribbons',
    swatchDark: 'linear-gradient(135deg, #041b17, #064e3b, #0f172a)',
    swatchLight: 'linear-gradient(135deg, #ecfdf5, #cffafe, #f0f9ff)',
  },
  {
    id: 'nebula',
    label: 'Violet Nebula',
    desc: 'Magenta starclouds and deep violet glow',
    swatchDark: 'linear-gradient(135deg, #160928, #4c1d95, #831843)',
    swatchLight: 'linear-gradient(135deg, #f5f3ff, #fce7f3, #eef2ff)',
  },
  {
    id: 'stadium',
    label: 'Floodlit Stadium',
    desc: 'Night turf emerald and championship floodlights',
    swatchDark: 'linear-gradient(135deg, #031912, #064e3b, #082f49)',
    swatchLight: 'linear-gradient(135deg, #ecfdf5, #e0f2fe, #fefce8)',
  },
  {
    id: 'ocean',
    label: 'Deep Ocean Horizon',
    desc: 'Calm sapphire and aqua wave gradients',
    swatchDark: 'linear-gradient(135deg, #041428, #0c4a6e, #155e75)',
    swatchLight: 'linear-gradient(135deg, #e0f2fe, #cffafe, #eff6ff)',
  },
  {
    id: 'sunset',
    label: 'Golden Sunset',
    desc: 'Warm dusk crimson fading into twilight slate',
    swatchDark: 'linear-gradient(135deg, #270e1f, #7c2d12, #1e1b4b)',
    swatchLight: 'linear-gradient(135deg, #fff7ed, #ffe4e6, #fef3c7)',
  },
  {
    id: 'forest',
    label: 'Quiet Forest Study',
    desc: 'Botanical pine green for deep focus sessions',
    swatchDark: 'linear-gradient(135deg, #071912, #14532d, #0f172a)',
    swatchLight: 'linear-gradient(135deg, #f0fdf4, #dcfce7, #f8fafc)',
  },
  {
    id: 'solar',
    label: 'Solar Amber',
    desc: 'Radiant amber energy and warm coral sheen',
    swatchDark: 'linear-gradient(135deg, #1c1008, #78350f, #4c0519)',
    swatchLight: 'linear-gradient(135deg, #fffbeb, #fff1f2, #fef3c7)',
  },
  {
    id: 'minimal',
    label: 'Clean Minimal',
    desc: 'Zero distractions pure crisp reading surface',
    swatchDark: 'linear-gradient(135deg, #090d16, #111827)',
    swatchLight: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
  },
];

export const GRADIENT_PRESET_PAIRS: Array<{
  name: string;
  color1: string;
  color2: string;
  angle: number;
}> = [
  { name: 'Midnight Prism', color1: '#1e1b4b', color2: '#0f766e', angle: 135 },
  { name: 'Cyber Dawn', color1: '#312e81', color2: '#be185d', angle: 120 },
  { name: 'Emerald Dusk', color1: '#064e3b', color2: '#0c4a6e', angle: 145 },
  { name: 'Sunset Flame', color1: '#7c2d12', color2: '#581c87', angle: 135 },
  { name: 'Sky Frost', color1: '#dbeafe', color2: '#fae8ff', angle: 135 },
  { name: 'Mint Parchment', color1: '#dcfce7', color2: '#fef9c3', angle: 130 },
];

export const CURATED_WALLPAPER_BACKDROPS: Array<{
  id: string;
  label: string;
  url: string;
}> = [
  {
    id: 'observatory',
    label: 'Cosmic Observatory',
    url: '/src/assets/images/futuristic_observatory_hero_1796733532814.jpg',
  },
  {
    id: 'stadium',
    label: 'Pro Stadium Arena',
    url: '/src/assets/images/arena_pro_stadium_scholar_1796733534887.jpg',
  },
  {
    id: 'devices',
    label: 'Neon Study Desk',
    url: '/src/assets/images/futuristic_book_devices_emblem_1796733533362.jpg',
  },
];

export function buildPatternOverlayStyle(pattern: CustomBackgroundPattern | undefined, isDark: boolean): CSSProperties {
  if (!pattern || pattern === 'none') return {};
  const ink = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(79, 70, 229, 0.09)';
  if (pattern === 'grid') {
    return {
      backgroundImage: `linear-gradient(to right, ${ink} 1px, transparent 1px), linear-gradient(to bottom, ${ink} 1px, transparent 1px)`,
      backgroundSize: '36px 36px',
    };
  }
  if (pattern === 'dots') {
    return {
      backgroundImage: `radial-gradient(${ink} 1.4px, transparent 1.4px)`,
      backgroundSize: '22px 22px',
    };
  }
  return {
    backgroundImage: `radial-gradient(${isDark ? 'rgba(255,255,255,0.22)' : 'rgba(99,102,241,0.16)'} 1.2px, transparent 1.2px), radial-gradient(${ink} 1px, transparent 1px)`,
    backgroundSize: '58px 58px, 31px 31px',
    backgroundPosition: '0 0, 15px 15px',
  };
}

export function resolveGradientPreviewStyle(prefs?: Partial<ThemePreferences>): CSSProperties {
  const c1 = prefs?.customBgColor1 || '#1e1b4b';
  const c2 = prefs?.customBgColor2 || '#0c4a6e';
  const angle = typeof prefs?.customBgAngle === 'number' ? prefs.customBgAngle : 135;
  return {
    backgroundImage: `linear-gradient(${angle}deg, ${c1}, ${c2})`,
  };
}
