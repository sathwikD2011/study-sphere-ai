import React, { useEffect, useState } from 'react';
import {
  Check,
  ImagePlus,
  Layers,
  Palette,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  BACKGROUND_SCENE_OPTIONS,
  buildPatternOverlayStyle,
  compressBackgroundImageFile,
  CURATED_WALLPAPER_BACKDROPS,
  CUSTOM_BG_EVENT,
  GRADIENT_PRESET_PAIRS,
  loadCustomWallpaperDataUrl,
  resolveGradientPreviewStyle,
  saveCustomWallpaperDataUrl,
} from '../lib/customBackground';
import type {
  CustomBackgroundMode,
  CustomBackgroundPattern,
  ThemePreferences,
} from '../types/studySphere';

interface BackgroundStudioPanelProps {
  uid?: string;
  prefs: ThemePreferences;
  onUpdateTheme: (patch: Partial<ThemePreferences>) => Promise<void> | void;
  compact?: boolean;
}

export const BackgroundStudioPanel: React.FC<BackgroundStudioPanelProps> = ({
  uid,
  prefs,
  onUpdateTheme,
  compact = false,
}) => {
  const [wallpaperDataUrl, setWallpaperDataUrl] = useState<string>(() => loadCustomWallpaperDataUrl(uid));
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setWallpaperDataUrl(loadCustomWallpaperDataUrl(uid));
    const sync = () => setWallpaperDataUrl(loadCustomWallpaperDataUrl(uid));
    window.addEventListener(CUSTOM_BG_EVENT, sync);
    return () => window.removeEventListener(CUSTOM_BG_EVENT, sync);
  }, [uid]);

  const bgMode: CustomBackgroundMode = prefs.customBgMode || 'scene';
  const color1 = prefs.customBgColor1 || '#1e1b4b';
  const color2 = prefs.customBgColor2 || '#0c4a6e';
  const angle = typeof prefs.customBgAngle === 'number' ? prefs.customBgAngle : 135;
  const pattern: CustomBackgroundPattern = prefs.customBgPattern || 'none';
  const overlayOpacity = typeof prefs.customBgOpacity === 'number' ? prefs.customBgOpacity : 58;
  const bgBlur = typeof prefs.customBgBlur === 'number' ? prefs.customBgBlur : 0;
  const particlesEnabled =
    prefs.customBgParticles !== undefined ? prefs.customBgParticles : prefs.preset !== 'minimal';

  const activeImageSrc =
    bgMode === 'image' ? (prefs.customBgImageUrl || wallpaperDataUrl || CURATED_WALLPAPER_BACKDROPS[0].url) : '';

  const isDark = prefs.mode === 'dark';

  const handleUploadPhoto = async (file?: File) => {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const encoded = await compressBackgroundImageFile(file);
      saveCustomWallpaperDataUrl(uid, encoded);
      setWallpaperDataUrl(encoded);
      await onUpdateTheme({
        customBgMode: 'image',
        customBgImageUrl: '',
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to save wallpaper image.');
    } finally {
      setUploading(false);
    }
  };

  const handleResetDefault = () => {
    saveCustomWallpaperDataUrl(uid, '');
    setWallpaperDataUrl('');
    void onUpdateTheme({
      preset: 'cosmic',
      customBgMode: 'scene',
      customBgColor1: '#1e1b4b',
      customBgColor2: '#0c4a6e',
      customBgAngle: 135,
      customBgPattern: 'none',
      customBgOpacity: 58,
      customBgBlur: 0,
      customBgParticles: true,
      customBgImageUrl: '',
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-indigo-500" />
            Custom App Background Studio
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Pick a studio scene, mix custom gradient colors, or upload your own wallpaper photo.
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetDefault}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset Default
        </button>
      </div>

      {/* Live Miniature App Preview */}
      <div className="relative h-28 rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden shadow-inner">
        {bgMode === 'gradient' && (
          <div className="absolute inset-0" style={resolveGradientPreviewStyle(prefs)} />
        )}
        {bgMode === 'image' && activeImageSrc && (
          <img
            src={activeImageSrc}
            alt="Custom background preview"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter: bgBlur > 0 ? `blur(${bgBlur}px)` : undefined, transform: bgBlur > 0 ? 'scale(1.06)' : undefined }}
          />
        )}
        {bgMode === 'scene' && (
          <div
            className="absolute inset-0"
            style={{
              background:
                BACKGROUND_SCENE_OPTIONS.find((s) => s.id === prefs.preset)?.[isDark ? 'swatchDark' : 'swatchLight'] ||
                BACKGROUND_SCENE_OPTIONS[0].swatchDark,
            }}
          />
        )}
        {(bgMode === 'image' || bgMode === 'gradient') && (
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: isDark
                ? `rgba(5, 8, 20, ${overlayOpacity / 100})`
                : `rgba(248, 250, 252, ${Math.min(0.85, overlayOpacity / 100)})`,
            }}
          />
        )}
        <div className="absolute inset-0" style={buildPatternOverlayStyle(pattern, isDark)} />
        <div className="relative z-10 h-full p-3 flex items-center justify-between gap-3">
          <div className="rounded-lg border border-white/20 bg-white/15 dark:bg-slate-900/65 backdrop-blur-md px-3 py-2">
            <div className="text-[11px] font-bold text-slate-900 dark:text-white">Study Sphere Preview</div>
            <div className="text-[10px] text-slate-700 dark:text-slate-300">
              {bgMode === 'scene'
                ? `Scene: ${BACKGROUND_SCENE_OPTIONS.find((s) => s.id === prefs.preset)?.label || 'Cosmic'}`
                : bgMode === 'gradient'
                  ? `Custom Gradient (${angle}°)`
                  : 'Custom Wallpaper'}
              {particlesEnabled ? ' · Particles On' : ' · Particles Off'}
            </div>
          </div>
          <div className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-indigo-600 text-white shadow">
            Live Everywhere
          </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
        {([
          { id: 'scene' as CustomBackgroundMode, label: 'Studio Scenes', icon: Sparkles },
          { id: 'gradient' as CustomBackgroundMode, label: 'Color Gradient', icon: Palette },
          { id: 'image' as CustomBackgroundMode, label: 'Photo / Wallpaper', icon: ImagePlus },
        ]).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => void onUpdateTheme({ customBgMode: id })}
            className={`min-h-[38px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              bgMode === id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800/70'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      {/* Mode 1: Studio Scenes */}
      {bgMode === 'scene' && (
        <div className={`grid grid-cols-2 ${compact ? 'sm:grid-cols-3' : 'sm:grid-cols-3 lg:grid-cols-5'} gap-2.5`}>
          {BACKGROUND_SCENE_OPTIONS.map((sc) => {
            const active = prefs.preset === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() =>
                  void onUpdateTheme({
                    preset: sc.id,
                    customBgMode: 'scene',
                    customBgParticles: sc.id === 'minimal' ? false : true,
                  })
                }
                className={`rounded-xl border p-2 text-left cursor-pointer transition-all ${
                  active
                    ? 'border-indigo-500 ring-2 ring-indigo-500/30 bg-indigo-500/8'
                    : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400/60'
                }`}
              >
                <div
                  className="h-10 rounded-lg border border-white/15 mb-1.5 flex items-center justify-end p-1.5"
                  style={{ background: isDark ? sc.swatchDark : sc.swatchLight }}
                >
                  {active && (
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-bold text-slate-900 dark:text-white truncate">{sc.label}</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1">{sc.desc}</div>
              </button>
            );
          })}
        </div>
      )}

      {/* Mode 2: Custom Color Gradient Editor */}
      {bgMode === 'gradient' && (
        <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-slate-950/60">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-200">Start Color</span>
              <input
                type="color"
                value={color1}
                onChange={(e) => void onUpdateTheme({ customBgMode: 'gradient', customBgColor1: e.target.value })}
                className="w-8 h-7 rounded border-0 bg-transparent cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-200">End Color</span>
              <input
                type="color"
                value={color2}
                onChange={(e) => void onUpdateTheme({ customBgMode: 'gradient', customBgColor2: e.target.value })}
                className="w-8 h-7 rounded border-0 bg-transparent cursor-pointer"
              />
            </label>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                <span>Gradient Angle</span>
                <span>{angle}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={angle}
                onChange={(e) => void onUpdateTheme({ customBgMode: 'gradient', customBgAngle: Number(e.target.value) })}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Quick Color Mixes</div>
            <div className="flex flex-wrap gap-2">
              {GRADIENT_PRESET_PAIRS.map((gp) => (
                <button
                  key={gp.name}
                  type="button"
                  onClick={() =>
                    void onUpdateTheme({
                      customBgMode: 'gradient',
                      customBgColor1: gp.color1,
                      customBgColor2: gp.color2,
                      customBgAngle: gp.angle,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-medium hover:border-indigo-500 cursor-pointer"
                >
                  <span
                    className="w-4 h-4 rounded border border-white/25"
                    style={{ backgroundImage: `linear-gradient(${gp.angle}deg, ${gp.color1}, ${gp.color2})` }}
                  />
                  {gp.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mode 3: Custom Image / Curated Wallpaper */}
      {bgMode === 'image' && (
        <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-slate-950/60">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="min-h-[40px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer">
              <ImagePlus className="w-4 h-4" />
              {uploading ? 'Optimizing Image...' : 'Upload Own Photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  void handleUploadPhoto(file);
                }}
              />
            </label>
            {wallpaperDataUrl && (
              <button
                type="button"
                onClick={() => {
                  saveCustomWallpaperDataUrl(uid, '');
                  setWallpaperDataUrl('');
                  void onUpdateTheme({
                    customBgImageUrl: CURATED_WALLPAPER_BACKDROPS[0].url,
                  });
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove Uploaded Photo
              </button>
            )}
          </div>

          {uploadError && (
            <div className="text-xs text-rose-600 dark:text-rose-300">{uploadError}</div>
          )}

          <div className="grid grid-cols-3 gap-2">
            {CURATED_WALLPAPER_BACKDROPS.map((wp) => {
              const selected = (prefs.customBgImageUrl || (!wallpaperDataUrl && CURATED_WALLPAPER_BACKDROPS[0].url)) === wp.url;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() =>
                    void onUpdateTheme({
                      customBgMode: 'image',
                      customBgImageUrl: wp.url,
                    })
                  }
                  className={`rounded-xl border overflow-hidden text-left cursor-pointer ${
                    selected ? 'border-indigo-500 ring-2 ring-indigo-500/30' : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <img src={wp.url} alt={wp.label} className="w-full h-14 object-cover" />
                  <div className="px-2 py-1 text-[10px] font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {wp.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Pattern, Particles & Readability Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1 items-center">
        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            Surface Pattern
          </label>
          <select
            value={pattern}
            onChange={(e) => void onUpdateTheme({ customBgPattern: e.target.value as CustomBackgroundPattern })}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
          >
            <option value="none">None</option>
            <option value="grid">Study Grid</option>
            <option value="dots">Blueprint Dots</option>
            <option value="stars">Starlight Dust</option>
          </select>
        </div>

        {(bgMode === 'gradient' || bgMode === 'image') && (
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
              <span>Readability Dim</span>
              <span>{overlayOpacity}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={85}
              value={overlayOpacity}
              onChange={(e) => void onUpdateTheme({ customBgOpacity: Number(e.target.value) })}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>
        )}

        {bgMode === 'image' && (
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
              <span>Photo Soft Blur</span>
              <span>{bgBlur}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={14}
              value={bgBlur}
              onChange={(e) => void onUpdateTheme({ customBgBlur: Number(e.target.value) })}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>
        )}

        <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer pt-3 sm:pt-4">
          <input
            type="checkbox"
            checked={particlesEnabled}
            onChange={(e) => void onUpdateTheme({ customBgParticles: e.target.checked })}
          />
          <span>Animated Stars &amp; Orbs</span>
        </label>
      </div>
    </div>
  );
};

interface BackgroundStudioModalProps {
  open: boolean;
  onClose: () => void;
  uid?: string;
  prefs: ThemePreferences;
  onUpdateTheme: (patch: Partial<ThemePreferences>) => Promise<void> | void;
}

export const BackgroundStudioModal: React.FC<BackgroundStudioModalProps> = ({
  open,
  onClose,
  uid,
  prefs,
  onUpdateTheme,
}) => {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit App Background"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-w-2xl w-full max-h-[90dvh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Palette className="w-5 h-5 text-indigo-500" />
            Customize App Background
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            aria-label="Close background studio"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <BackgroundStudioPanel
          uid={uid}
          prefs={prefs}
          onUpdateTheme={onUpdateTheme}
          compact
        />

        <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl ss-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
