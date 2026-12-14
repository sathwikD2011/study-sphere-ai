import React, { useState } from 'react';
import { Check, Lock, RotateCcw, Save, ShoppingBag, Sparkles } from 'lucide-react';
import type { AvatarConfig } from '../types/studySphere';
import {
  AVATAR_ACCESSORIES,
  AVATAR_BACKGROUNDS,
  AVATAR_FRAMES,
  AVATAR_HAIR_COLORS,
  AVATAR_HAIRSTYLES,
  AVATAR_OUTFIT_COLORS,
  AVATAR_OUTFITS,
  AVATAR_SKIN_TONES,
  DEFAULT_AVATAR_CONFIG,
} from '../data/gamingRewards';
import { DigitalAvatarSvg } from './UserAvatar';

interface AvatarCustomizerPanelProps {
  currentConfig?: AvatarConfig;
  unlockedItemIds: string[];
  displayName: string;
  onSave: (config: AvatarConfig) => Promise<void> | void;
  onGoToShop?: () => void;
}

type SlotTab = 'hair' | 'outfit' | 'accessory' | 'background' | 'frame';

export const AvatarCustomizerPanel: React.FC<AvatarCustomizerPanelProps> = ({
  currentConfig,
  unlockedItemIds,
  displayName,
  onSave,
  onGoToShop,
}) => {
  const [draft, setDraft] = useState<AvatarConfig>(currentConfig || DEFAULT_AVATAR_CONFIG);
  const [slotTab, setSlotTab] = useState<SlotTab>('hair');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const isUnlocked = (unlockKey: string) =>
    unlockKey === 'free' || unlockedItemIds.includes(unlockKey);

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg('');
    try {
      await onSave(draft);
      setSavedMsg('Avatar updated across your profile & leaderboards!');
      setTimeout(() => setSavedMsg(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Preview Card */}
      <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 flex flex-col items-center text-center shadow-sm">
        <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
          <Sparkles className="w-3.5 h-3.5" />
          Digital Scholar Avatar
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center">
          <DigitalAvatarSvg config={draft} className="w-32 h-32" label={displayName} />
        </div>
        <p className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-100">{displayName}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Displayed on Profiles, Leaderboards, Quiz Battles & Squads
        </p>

        <div className="mt-4 w-full flex flex-col gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Avatar...' : 'Save Avatar'}
          </button>
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_AVATAR_CONFIG)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Classic Default
          </button>
          {onGoToShop && (
            <button
              type="button"
              onClick={onGoToShop}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300/70 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-amber-800 dark:text-amber-300 px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Unlock More in Coin Shop
            </button>
          )}
        </div>
        {savedMsg && (
          <p className="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">{savedMsg}</p>
        )}
      </div>

      {/* Customizer Controls */}
      <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 shadow-sm">
        <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
          {(
            [
              { id: 'hair', label: 'Hair & Tone' },
              { id: 'outfit', label: 'Outfits' },
              { id: 'accessory', label: 'Accessories' },
              { id: 'background', label: 'Backgrounds' },
              { id: 'frame', label: 'Frames' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSlotTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                slotTab === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {slotTab === 'hair' && (
          <div className="space-y-5">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                Hairstyle
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {AVATAR_HAIRSTYLES.map((opt) => {
                  const unlocked = isUnlocked(opt.unlockKey);
                  const selected = draft.hairstyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => setDraft((prev) => ({ ...prev, hairstyle: opt.id }))}
                      className={`relative rounded-xl border p-2.5 text-left transition-all ${
                        selected
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-500'
                          : unlocked
                            ? 'border-slate-200 dark:border-slate-800 hover:border-indigo-300'
                            : 'border-slate-200/70 dark:border-slate-800/60 opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {opt.label}
                        </span>
                        {selected ? (
                          <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        ) : !unlocked ? (
                          <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        ) : null}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {unlocked ? 'Unlocked' : 'Shop Item'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Hair Color
                </h4>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_HAIR_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      title={c.label}
                      onClick={() => setDraft((prev) => ({ ...prev, hairColor: c.id }))}
                      style={{ backgroundColor: c.id }}
                      className={`w-8 h-8 rounded-lg border-2 transition-transform ${
                        draft.hairColor === c.id
                          ? 'border-indigo-500 scale-110 ring-2 ring-indigo-400/50'
                          : 'border-white dark:border-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Skin Tone
                </h4>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_SKIN_TONES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      title={c.label}
                      onClick={() => setDraft((prev) => ({ ...prev, skinTone: c.id }))}
                      style={{ backgroundColor: c.id }}
                      className={`w-8 h-8 rounded-lg border-2 transition-transform ${
                        draft.skinTone === c.id
                          ? 'border-indigo-500 scale-110 ring-2 ring-indigo-400/50'
                          : 'border-white dark:border-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {slotTab === 'outfit' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {AVATAR_OUTFITS.map((opt) => {
                const unlocked = isUnlocked(opt.unlockKey);
                const selected = draft.outfit === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => setDraft((prev) => ({ ...prev, outfit: opt.id }))}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      selected
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-500'
                        : unlocked
                          ? 'border-slate-200 dark:border-slate-800 hover:border-indigo-300'
                          : 'border-slate-200/70 dark:border-slate-800/60 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {opt.label}
                      </span>
                      {selected ? (
                        <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      ) : !unlocked ? (
                        <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      ) : null}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {unlocked ? 'Ready to equip' : 'Unlock in Coin Shop'}
                    </p>
                  </button>
                );
              })}
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Outfit Color Accent
              </h4>
              <div className="flex flex-wrap gap-2">
                {AVATAR_OUTFIT_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.label}
                    onClick={() => setDraft((prev) => ({ ...prev, outfitColor: c.id }))}
                    style={{ backgroundColor: c.id }}
                    className={`w-8 h-8 rounded-lg border-2 transition-transform ${
                      draft.outfitColor === c.id
                        ? 'border-slate-900 dark:border-white scale-110 ring-2 ring-indigo-400/50'
                        : 'border-white dark:border-slate-700'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {slotTab === 'accessory' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {AVATAR_ACCESSORIES.map((opt) => {
              const unlocked = isUnlocked(opt.unlockKey);
              const selected = draft.accessory === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => setDraft((prev) => ({ ...prev, accessory: opt.id }))}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-500'
                      : unlocked
                        ? 'border-slate-200 dark:border-slate-800 hover:border-indigo-300'
                        : 'border-slate-200/70 dark:border-slate-800/60 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {opt.label}
                    </span>
                    {selected ? (
                      <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    ) : !unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    ) : null}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {unlocked ? 'Equipped / Available' : 'Unlock in Coin Shop'}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {slotTab === 'background' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {AVATAR_BACKGROUNDS.map((opt) => {
              const unlocked = isUnlocked(opt.unlockKey);
              const selected = draft.background === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => setDraft((prev) => ({ ...prev, background: opt.id }))}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-500'
                      : unlocked
                        ? 'border-slate-200 dark:border-slate-800 hover:border-indigo-300'
                        : 'border-slate-200/70 dark:border-slate-800/60 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <div className={`h-8 w-full rounded-lg bg-gradient-to-r ${opt.swatch || 'from-indigo-500 to-sky-500'} mb-2`} />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {opt.label}
                    </span>
                    {selected ? (
                      <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    ) : !unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {slotTab === 'frame' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {AVATAR_FRAMES.map((opt) => {
              const unlocked = isUnlocked(opt.unlockKey);
              const selected = draft.frame === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => setDraft((prev) => ({ ...prev, frame: opt.id }))}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-500'
                      : unlocked
                        ? 'border-slate-200 dark:border-slate-800 hover:border-indigo-300'
                        : 'border-slate-200/70 dark:border-slate-800/60 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {opt.label}
                    </span>
                    {selected ? (
                      <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    ) : !unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    ) : null}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {unlocked ? 'Unlocked Frame' : 'Unlock in Coin Shop'}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
