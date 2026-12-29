import React from 'react';
import { Volume2 } from 'lucide-react';
import { COMIC_THEME_PALETTES } from '../../lib/comicVideoExporter';
import type {
  ComicBackgroundTheme,
  ComicCharacterTrait,
  ComicPanel,
  ComicTranslationPack,
} from '../../types/studySphere';

function fallbackColor(name: string): string {
  const colors = ['#2563EB', '#D97706', '#059669', '#7C3AED', '#DC2626', '#0891B2'];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return colors[Math.abs(h) % colors.length];
}

function CharacterFigureSvg({
  name,
  x,
  trait,
  mood,
}: {
  name: string;
  x: number;
  trait?: ComicCharacterTrait;
  mood: ComicPanel['mood'];
}) {
  const skin = trait?.skinTone || '#D9A077';
  const hair = trait?.hairColor || '#1E293B';
  const outfit = trait?.outfitColor || fallbackColor(name);
  const accent = trait?.accentColor || '#FACC15';

  const mouthPath =
    mood === 'excited' || mood === 'triumphant'
      ? 'M -11 11 Q 0 22 11 11'
      : mood === 'surprised'
        ? 'M -5 13 A 5 6 0 1 0 5 13 A 5 6 0 1 0 -5 13'
        : mood === 'dramatic'
          ? 'M -10 15 Q 0 9 10 15'
          : 'M -9 12 Q 0 18 9 12';

  return (
    <g transform={`translate(${x}, 186)`}>
      {trait?.accessory === 'cape' && (
        <polygon points="-32,-38 32,-38 50,48 -50,48" fill={accent} stroke="#0F172A" strokeWidth="2.5" />
      )}
      <rect x="-27" y="-36" width="54" height="72" rx="16" fill={outfit} stroke="#0F172A" strokeWidth="2.8" />
      <rect x="-6" y="-32" width="12" height="44" rx="4" fill={accent} opacity="0.9" />
      {trait?.accessory === 'scarf' && (
        <path d="M -26 -35 Q 0 -22 26 -35 L 22 -24 Q 0 -13 -22 -24 Z" fill={accent} stroke="#0F172A" strokeWidth="2" />
      )}
      <g transform="translate(0, -64)">
        <circle cx="0" cy="0" r="27" fill={skin} stroke="#0F172A" strokeWidth="2.8" />
        <path d="M -27 -4 A 27 25 0 0 1 27 -4 Q 16 -16 0 -14 Q -16 -16 -27 -4 Z" fill={hair} stroke="#0F172A" strokeWidth="2" />
        {trait?.accessory === 'crown' && (
          <polygon points="-16,-24 -10,-39 -1,-28 8,-39 15,-24" fill="#FACC15" stroke="#0F172A" strokeWidth="2" />
        )}
        {trait?.accessory === 'headband' && (
          <rect x="-26" y="-16" width="52" height="6" rx="3" fill={accent} stroke="#0F172A" strokeWidth="1.5" />
        )}
        <circle cx="-9" cy="-1" r="3" fill="#0F172A" />
        <circle cx="9" cy="-1" r="3" fill="#0F172A" />
        {(trait?.accessory === 'glasses' || trait?.accessory === 'lab_goggles') && (
          <g fill="none" stroke={trait.accessory === 'lab_goggles' ? accent : '#0F172A'} strokeWidth="2.4">
            <rect x="-18" y="-8" width="14" height="12" rx="3" />
            <rect x="4" y="-8" width="14" height="12" rx="3" />
            <line x1="-4" y1="-2" x2="4" y2="-2" />
          </g>
        )}
        <path d={mouthPath} fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <rect x="-34" y="20" width="68" height="18" rx="5" fill="#0F172A" opacity="0.86" />
      <text x="0" y="32" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700">
        {name.slice(0, 12)}
      </text>
    </g>
  );
}

function BackdropArt({ theme }: { theme: ComicBackgroundTheme }) {
  const pal = COMIC_THEME_PALETTES[theme] || COMIC_THEME_PALETTES.lab_day;
  const gradId = `cg_${theme}`;
  return (
    <svg viewBox="0 0 400 240" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.skyTop} />
          <stop offset="100%" stopColor={pal.skyBottom} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="400" height="240" fill={`url(#${gradId})`} />
      {theme === 'space_cosmos' && (
        <g fill="#FFFFFF" opacity="0.8">
          <circle cx="44" cy="36" r="1.6" />
          <circle cx="112" cy="64" r="2.2" />
          <circle cx="210" cy="28" r="1.5" />
          <circle cx="290" cy="54" r="2" />
          <circle cx="350" cy="32" r="1.4" />
          <circle cx="330" cy="88" r="24" fill={pal.accent} opacity="0.45" />
          <ellipse cx="330" cy="88" rx="38" ry="8" fill="none" stroke="#E0E7FF" strokeWidth="2" opacity="0.65" />
        </g>
      )}
      {theme === 'city_dusk' && (
        <g fill="#0F172A" opacity="0.5">
          <rect x="18" y="102" width="48" height="80" />
          <rect x="74" y="76" width="58" height="106" />
          <rect x="276" y="88" width="52" height="94" />
          <rect x="336" y="108" width="48" height="74" />
        </g>
      )}
      {theme === 'lab_day' && (
        <g stroke={pal.accent} strokeWidth="2" opacity="0.28" fill="none">
          <rect x="26" y="42" width="110" height="68" rx="4" />
          <path d="M 320 120 L 306 168 L 352 168 L 338 120 Z" fill={pal.accent} opacity="0.18" />
          <circle cx="329" cy="108" r="6" />
        </g>
      )}
      {theme === 'notebook_grid' && (
        <g stroke="#3B82F6" strokeWidth="0.8" opacity="0.22">
          {Array.from({ length: 14 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 30} y1="0" x2={i * 30} y2="240" />
          ))}
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 30} x2="400" y2={i * 30} />
          ))}
        </g>
      )}
      {theme === 'forest_bright' && (
        <g fill="#15803D" opacity="0.32">
          <circle cx="52" cy="126" r="44" />
          <circle cx="342" cy="122" r="52" />
          <circle cx="110" cy="144" r="28" />
        </g>
      )}
      <rect x="0" y="176" width="400" height="64" fill={pal.ground} opacity="0.88" />
    </svg>
  );
}

interface ComicPanelRendererProps {
  panel: ComicPanel;
  characters?: ComicCharacterTrait[];
  customImageUrl?: string | null;
  translation?: ComicTranslationPack['panelTranslations'][string];
  bilingualMode?: boolean;
  highContrast?: boolean;
  textScale?: number;
  selected?: boolean;
  compact?: boolean;
  onSelect?: () => void;
  onSpeakPanel?: (panel: ComicPanel) => void;
}

export const ComicPanelRenderer: React.FC<ComicPanelRendererProps> = ({
  panel,
  characters = [],
  customImageUrl,
  translation,
  bilingualMode = false,
  highContrast = false,
  textScale = 1,
  selected = false,
  compact = false,
  onSelect,
  onSpeakPanel,
}) => {
  const charNames = (panel.characterNames?.length ? panel.characterNames : ['Guide']).slice(0, 3);
  const displayCaption = bilingualMode && translation?.caption ? panel.caption : translation?.caption || panel.caption;
  const displaySfx = translation?.sfxText || panel.sfxText;

  return (
    <div
      role="article"
      aria-label={`Panel: ${panel.title}`}
      tabIndex={onSelect ? 0 : undefined}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`relative rounded-xl overflow-hidden transition border-2 ${
        highContrast
          ? 'bg-black text-yellow-200 border-yellow-300'
          : 'bg-white dark:bg-slate-900 border-slate-900 dark:border-slate-300'
      } ${selected ? 'ring-4 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-950' : ''} ${
        onSelect ? 'cursor-pointer' : ''
      } ${compact ? 'min-h-[210px]' : 'min-h-[270px]'} flex flex-col`}
    >
      {/* Artwork Stage */}
      <div className={`relative w-full ${compact ? 'h-[195px]' : 'h-[240px]'} overflow-hidden`}>
        {customImageUrl ? (
          <img
            src={customImageUrl}
            alt={panel.sceneDescription || panel.title}
            className={`w-full h-full object-cover ${highContrast ? 'grayscale contrast-150' : ''}`}
          />
        ) : (
          <div className="relative w-full h-full">
            <BackdropArt theme={panel.backgroundTheme} />
            <svg
              viewBox="0 0 400 240"
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="xMidYMax meet"
              aria-hidden="true"
            >
              {charNames.map((name, idx) => {
                const x =
                  charNames.length === 1
                    ? 200
                    : charNames.length === 2
                      ? idx === 0
                        ? 128
                        : 272
                      : 92 + idx * 108;
                const trait = characters.find((c) => c.name.toLowerCase() === name.toLowerCase());
                return <CharacterFigureSvg key={`${name}_${idx}`} name={name} x={x} trait={trait} mood={panel.mood} />;
              })}
            </svg>
          </div>
        )}

        {/* Top-left Caption Box */}
        {displayCaption && (
          <div
            style={{ fontSize: `${Math.round(11 * textScale)}px` }}
            className={`absolute top-2 left-2 max-w-[74%] rounded-md border px-2 py-1 leading-snug shadow-sm ${
              highContrast
                ? 'bg-black text-yellow-200 border-yellow-300 font-bold'
                : 'bg-amber-100/95 text-slate-900 border-slate-900 font-semibold'
            }`}
          >
            <div>{displayCaption}</div>
            {bilingualMode && translation?.caption && (
              <div className={`mt-0.5 pt-0.5 border-t border-slate-900/20 ${highContrast ? 'text-white' : 'text-indigo-800'}`}>
                {translation.caption}
              </div>
            )}
          </div>
        )}

        {/* SFX Lettering */}
        {displaySfx && (
          <div
            className="absolute top-2 right-2 rotate-[-8deg] font-black tracking-tight uppercase px-2 py-0.5 rounded border-2 border-slate-900 bg-yellow-300 text-slate-900 shadow-md"
            style={{ fontSize: `${Math.round(13 * textScale)}px` }}
          >
            {displaySfx}
          </div>
        )}

        {/* Speech / Thought / Shout Bubbles positioned inside panel */}
        {panel.bubbles.map((b) => {
          const translatedLine = translation?.bubbles?.find((tb) => tb.id === b.id)?.text;
          const mainText = bilingualMode && translatedLine ? b.text : translatedLine || b.text;
          const bubbleStyle =
            highContrast
              ? 'bg-black text-white border-yellow-300'
              : b.kind === 'shout'
                ? 'bg-yellow-200 text-slate-900 border-slate-900 font-bold'
                : b.kind === 'thought'
                  ? 'bg-sky-50 text-slate-900 border-slate-700 border-dashed rounded-2xl'
                  : b.kind === 'whisper'
                    ? 'bg-white/90 text-slate-700 border-slate-500 border-dotted italic'
                    : 'bg-white text-slate-900 border-slate-900';
          return (
            <div
              key={b.id}
              style={{
                left: `${Math.min(82, Math.max(18, b.xPct))}%`,
                top: `${Math.min(72, Math.max(26, b.yPct))}%`,
                transform: 'translate(-50%, -50%)',
                fontSize: `${Math.round(11 * textScale)}px`,
              }}
              className={`absolute max-w-[68%] rounded-xl border-2 px-2.5 py-1.5 shadow-md leading-snug ${bubbleStyle}`}
            >
              <span className="font-extrabold mr-1">{b.speaker}:</span>
              <span>{mainText}</span>
              {bilingualMode && translatedLine && (
                <div className={`mt-0.5 text-[0.92em] ${highContrast ? 'text-yellow-200' : 'text-indigo-700 font-medium'}`}>
                  {translatedLine}
                </div>
              )}
            </div>
          );
        })}

        {/* Quick read-aloud button */}
        {onSpeakPanel && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSpeakPanel(panel);
            }}
            aria-label={`Read aloud panel ${panel.title}`}
            className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-slate-900/80 text-white hover:bg-indigo-600 transition"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Footer Strip */}
      <div
        className={`px-3 py-2 border-t text-xs flex flex-col gap-0.5 ${
          highContrast
            ? 'bg-slate-950 border-yellow-300 text-yellow-100'
            : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold truncate">{panel.title}</span>
          {panel.sfxSound !== 'none' && (
            <span className="uppercase tracking-wider text-[10px] opacity-75 shrink-0">{panel.sfxSound}</span>
          )}
        </div>
        {panel.narrationText && (
          <p style={{ fontSize: `${Math.round(11 * textScale)}px` }} className="leading-snug opacity-90 line-clamp-2">
            {bilingualMode && translation?.narrationText ? panel.narrationText : translation?.narrationText || panel.narrationText}
          </p>
        )}
        {bilingualMode && translation?.narrationText && (
          <p style={{ fontSize: `${Math.round(10.5 * textScale)}px` }} className="text-indigo-700 dark:text-indigo-300 line-clamp-2">
            {translation.narrationText}
          </p>
        )}
      </div>
    </div>
  );
};
