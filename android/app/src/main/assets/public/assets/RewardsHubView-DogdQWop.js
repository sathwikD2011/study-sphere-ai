import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { $n as Check, Bn as Clock, Bt as Lock, Dr as ArrowRight, E as Trophy, En as FileCheck2, G as ShoppingBag, I as Star, K as Shield, Ln as Compass, Mr as require_react, N as Swords, Nn as Download, Q as Search, Rn as Coins, ct as Plus, dn as Gift, et as Save, gr as BookOpen, j as Target, l as require_jsx_runtime, lt as Play, nt as RotateCcw, qn as CircleCheck, wr as Award, x as UserCheck, y as Users, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { G as DigitalAvatarSvg, K as UserAvatar, _ as computeDailyMissionsStatus, a as ADVENTURE_WORLDS, c as AVATAR_FRAMES, d as AVATAR_OUTFITS, f as AVATAR_OUTFIT_COLORS, g as SHOP_CATALOG, h as GAMING_BADGES, l as AVATAR_HAIRSTYLES, m as DEFAULT_AVATAR_CONFIG, o as AVATAR_ACCESSORIES, p as AVATAR_SKIN_TONES, s as AVATAR_BACKGROUNDS, u as AVATAR_HAIR_COLORS, v as getLocalDateKey, y as getProfileThemeMeta } from "./index-5vbXhW2x.js";
import { t as E } from "./vendor-pdf-Jli-gJ1J.js";
import { d as playWheelTickSound, f as playWrongSound, r as playClickSound, u as playVictorySound } from "./gameAudio-rcH9TKOE.js";
import { i as BossSpriteAvatar } from "./ArenaBattleVisuals-CGLr8pVq.js";
// src/lib/certificatePdf.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function downloadCertificatePdf(cert) {
	const doc = new E({
		orientation: "landscape",
		unit: "mm",
		format: "a4"
	});
	const width = doc.internal.pageSize.getWidth();
	const height = doc.internal.pageSize.getHeight();
	doc.setFillColor(248, 250, 252);
	doc.rect(0, 0, width, height, "F");
	doc.setDrawColor(79, 70, 229);
	doc.setLineWidth(3.2);
	doc.rect(10, 10, width - 20, height - 20);
	doc.setDrawColor(245, 158, 11);
	doc.setLineWidth(1.1);
	doc.rect(14, 14, width - 28, height - 28);
	doc.setFont("helvetica", "bold");
	doc.setFontSize(13);
	doc.setTextColor(79, 70, 229);
	doc.text("STUDY SPHERE · ACADEMIC EXCELLENCE ACADEMY", width / 2, 32, { align: "center" });
	doc.setFontSize(9);
	doc.setTextColor(100, 116, 139);
	doc.text("MOTTO: \"AIM FULL, GET FULL\" — UNDERSTAND, DON’T MEMORISE", width / 2, 39, { align: "center" });
	doc.setFont("times", "bold");
	doc.setFontSize(34);
	doc.setTextColor(15, 23, 42);
	doc.text("CERTIFICATE OF ACHIEVEMENT", width / 2, 58, { align: "center" });
	doc.setFont("helvetica", "normal");
	doc.setFontSize(13);
	doc.setTextColor(71, 85, 105);
	doc.text("This is proudly presented to", width / 2, 74, { align: "center" });
	doc.setFont("times", "bolditalic");
	doc.setFontSize(30);
	doc.setTextColor(67, 56, 202);
	doc.text(cert.studentName, width / 2, 92, { align: "center" });
	doc.setDrawColor(203, 213, 225);
	doc.setLineWidth(.5);
	doc.line(70, 97, width - 70, 97);
	doc.setFont("helvetica", "normal");
	doc.setFontSize(11);
	doc.setTextColor(71, 85, 105);
	doc.text(`${cert.board} · Class ${cert.classLevel}`, width / 2, 105, { align: "center" });
	doc.setFontSize(13);
	doc.setTextColor(51, 65, 85);
	doc.text("in recognition of earning the verified academic distinction:", width / 2, 119, { align: "center" });
	doc.setFont("helvetica", "bold");
	doc.setFontSize(20);
	doc.setTextColor(15, 23, 42);
	doc.text(cert.achievementTitle, width / 2, 133, { align: "center" });
	if (cert.scoreDetail) {
		doc.setFont("helvetica", "normal");
		doc.setFontSize(12);
		doc.setTextColor(5, 150, 105);
		doc.text(cert.scoreDetail, width / 2, 143, { align: "center" });
	}
	const issueDateStr = new Date(cert.issuedAtMs).toLocaleDateString("en-IN", {
		year: "numeric",
		month: "long",
		day: "numeric"
	});
	doc.setDrawColor(226, 232, 240);
	doc.setFillColor(241, 245, 249);
	doc.roundedRect(24, 158, width - 48, 28, 3, 3, "FD");
	doc.setFont("helvetica", "bold");
	doc.setFontSize(10);
	doc.setTextColor(30, 41, 59);
	doc.text(`Issued Date: ${issueDateStr}`, 34, 169);
	doc.text(`Certificate ID: ${cert.certificateCode}`, width / 2, 169, { align: "center" });
	doc.text("100% Free Student Merit Credential", width - 34, 169, { align: "right" });
	doc.setFont("helvetica", "normal");
	doc.setFontSize(8.5);
	doc.setTextColor(100, 116, 139);
	doc.text(`Verification Signature: ${cert.verificationHash} · Verify authenticity in Study Sphere Certificate Centre`, width / 2, 179, { align: "center" });
	doc.save(`${cert.certificateCode}_${cert.studentName.replace(/\s+/g, "_")}.pdf`);
}
// src/components/AvatarCustomizerPanel.tsx
var import_jsx_runtime = require_jsx_runtime();
var AvatarCustomizerPanel = ({ currentConfig, unlockedItemIds, displayName, onSave, onGoToShop }) => {
	const [draft, setDraft] = (0, import_react.useState)(currentConfig || DEFAULT_AVATAR_CONFIG);
	const [slotTab, setSlotTab] = (0, import_react.useState)("hair");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [savedMsg, setSavedMsg] = (0, import_react.useState)("");
	const isUnlocked = (unlockKey) => unlockKey === "free" || unlockedItemIds.includes(unlockKey);
	const handleSave = async () => {
		setSaving(true);
		setSavedMsg("");
		try {
			await onSave(draft);
			setSavedMsg("Avatar updated across your profile & leaderboards!");
			setTimeout(() => setSavedMsg(""), 3e3);
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-1 lg:grid-cols-12 gap-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 flex flex-col items-center text-center shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), "Digital Scholar Avatar"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DigitalAvatarSvg, {
						config: draft,
						className: "w-32 h-32",
						label: displayName
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm font-bold text-slate-900 dark:text-slate-100",
					children: displayName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400",
					children: "Displayed on Profiles, Leaderboards, Quiz Battles & Squads"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 w-full flex flex-col gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: saving,
							onClick: handleSave,
							className: "w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4" }), saving ? "Saving Avatar..." : "Save Avatar"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setDraft(DEFAULT_AVATAR_CONFIG),
							className: "w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), "Reset to Classic Default"]
						}),
						onGoToShop && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onGoToShop,
							className: "w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300/70 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-amber-800 dark:text-amber-300 px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-3.5 h-3.5" }), "Unlock More in Coin Shop"]
						})
					]
				}),
				savedMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400",
					children: savedMsg
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 mb-4",
					children: [
						{
							id: "hair",
							label: "Hair & Tone"
						},
						{
							id: "outfit",
							label: "Outfits"
						},
						{
							id: "accessory",
							label: "Accessories"
						},
						{
							id: "background",
							label: "Backgrounds"
						},
						{
							id: "frame",
							label: "Frames"
						}
					].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setSlotTab(tab.id),
						className: `px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${slotTab === tab.id ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"}`,
						children: tab.label
					}, tab.id))
				}),
				slotTab === "hair" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
						className: "text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5",
						children: "Hairstyle"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5",
						children: AVATAR_HAIRSTYLES.map((opt) => {
							const unlocked = isUnlocked(opt.unlockKey);
							const selected = draft.hairstyle === opt.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: !unlocked,
								onClick: () => setDraft((prev) => ({
									...prev,
									hairstyle: opt.id
								})),
								className: `relative rounded-xl border p-2.5 text-left transition-all ${selected ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-500" : unlocked ? "border-slate-200 dark:border-slate-800 hover:border-indigo-300" : "border-slate-200/70 dark:border-slate-800/60 opacity-60 cursor-not-allowed"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
										children: opt.label
									}), selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-indigo-600 shrink-0" }) : !unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-amber-500 shrink-0" }) : null]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 mt-0.5",
									children: unlocked ? "Unlocked" : "Shop Item"
								})]
							}, opt.id);
						})
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2",
							children: "Hair Color"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: AVATAR_HAIR_COLORS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								title: c.label,
								onClick: () => setDraft((prev) => ({
									...prev,
									hairColor: c.id
								})),
								style: { backgroundColor: c.id },
								className: `w-8 h-8 rounded-lg border-2 transition-transform ${draft.hairColor === c.id ? "border-indigo-500 scale-110 ring-2 ring-indigo-400/50" : "border-white dark:border-slate-700"}`
							}, c.id))
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2",
							children: "Skin Tone"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: AVATAR_SKIN_TONES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								title: c.label,
								onClick: () => setDraft((prev) => ({
									...prev,
									skinTone: c.id
								})),
								style: { backgroundColor: c.id },
								className: `w-8 h-8 rounded-lg border-2 transition-transform ${draft.skinTone === c.id ? "border-indigo-500 scale-110 ring-2 ring-indigo-400/50" : "border-white dark:border-slate-700"}`
							}, c.id))
						})] })]
					})]
				}),
				slotTab === "outfit" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
						children: AVATAR_OUTFITS.map((opt) => {
							const unlocked = isUnlocked(opt.unlockKey);
							const selected = draft.outfit === opt.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: !unlocked,
								onClick: () => setDraft((prev) => ({
									...prev,
									outfit: opt.id
								})),
								className: `rounded-xl border p-3 text-left transition-all ${selected ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-500" : unlocked ? "border-slate-200 dark:border-slate-800 hover:border-indigo-300" : "border-slate-200/70 dark:border-slate-800/60 opacity-60 cursor-not-allowed"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
										children: opt.label
									}), selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-indigo-600 shrink-0" }) : !unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-amber-500 shrink-0" }) : null]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 mt-0.5",
									children: unlocked ? "Ready to equip" : "Unlock in Coin Shop"
								})]
							}, opt.id);
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
						className: "text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2",
						children: "Outfit Color Accent"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: AVATAR_OUTFIT_COLORS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							title: c.label,
							onClick: () => setDraft((prev) => ({
								...prev,
								outfitColor: c.id
							})),
							style: { backgroundColor: c.id },
							className: `w-8 h-8 rounded-lg border-2 transition-transform ${draft.outfitColor === c.id ? "border-slate-900 dark:border-white scale-110 ring-2 ring-indigo-400/50" : "border-white dark:border-slate-700"}`
						}, c.id))
					})] })]
				}),
				slotTab === "accessory" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
					children: AVATAR_ACCESSORIES.map((opt) => {
						const unlocked = isUnlocked(opt.unlockKey);
						const selected = draft.accessory === opt.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: !unlocked,
							onClick: () => setDraft((prev) => ({
								...prev,
								accessory: opt.id
							})),
							className: `rounded-xl border p-3 text-left transition-all ${selected ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-500" : unlocked ? "border-slate-200 dark:border-slate-800 hover:border-indigo-300" : "border-slate-200/70 dark:border-slate-800/60 opacity-60 cursor-not-allowed"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
									children: opt.label
								}), selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-indigo-600 shrink-0" }) : !unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-amber-500 shrink-0" }) : null]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400 mt-0.5",
								children: unlocked ? "Equipped / Available" : "Unlock in Coin Shop"
							})]
						}, opt.id);
					})
				}),
				slotTab === "background" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
					children: AVATAR_BACKGROUNDS.map((opt) => {
						const unlocked = isUnlocked(opt.unlockKey);
						const selected = draft.background === opt.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: !unlocked,
							onClick: () => setDraft((prev) => ({
								...prev,
								background: opt.id
							})),
							className: `rounded-xl border p-3 text-left transition-all ${selected ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-500" : unlocked ? "border-slate-200 dark:border-slate-800 hover:border-indigo-300" : "border-slate-200/70 dark:border-slate-800/60 opacity-60 cursor-not-allowed"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-8 w-full rounded-lg bg-gradient-to-r ${opt.swatch || "from-indigo-500 to-sky-500"} mb-2` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
									children: opt.label
								}), selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-indigo-600 shrink-0" }) : !unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-amber-500 shrink-0" }) : null]
							})]
						}, opt.id);
					})
				}),
				slotTab === "frame" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
					children: AVATAR_FRAMES.map((opt) => {
						const unlocked = isUnlocked(opt.unlockKey);
						const selected = draft.frame === opt.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: !unlocked,
							onClick: () => setDraft((prev) => ({
								...prev,
								frame: opt.id
							})),
							className: `rounded-xl border p-3 text-left transition-all ${selected ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-500" : unlocked ? "border-slate-200 dark:border-slate-800 hover:border-indigo-300" : "border-slate-200/70 dark:border-slate-800/60 opacity-60 cursor-not-allowed"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
									children: opt.label
								}), selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-indigo-600 shrink-0" }) : !unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-amber-500 shrink-0" }) : null]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400 mt-0.5",
								children: unlocked ? "Unlocked Frame" : "Unlock in Coin Shop"
							})]
						}, opt.id);
					})
				})
			]
		})]
	});
};
// src/components/DailySpinWheel.tsx
var WHEEL_SLICES = [
	{
		id: "jackpot_50",
		label: "+50 Sphere Coins Jackpot",
		shortLabel: "+50 Coins",
		xp: 10,
		coins: 50,
		fill: "#f59e0b",
		textFill: "#0f172a"
	},
	{
		id: "xp_25",
		label: "+25 Academic XP",
		shortLabel: "+25 XP",
		xp: 25,
		coins: 10,
		fill: "#4f46e5",
		textFill: "#ffffff"
	},
	{
		id: "coins_30",
		label: "+30 Sphere Coins",
		shortLabel: "+30 Coins",
		xp: 5,
		coins: 30,
		fill: "#0284c7",
		textFill: "#ffffff"
	},
	{
		id: "xp_40",
		label: "+40 Scholar Boost XP",
		shortLabel: "+40 XP",
		xp: 40,
		coins: 15,
		fill: "#7c3aed",
		textFill: "#ffffff"
	},
	{
		id: "coins_20",
		label: "+20 Sphere Coins",
		shortLabel: "+20 Coins",
		xp: 10,
		coins: 20,
		fill: "#059669",
		textFill: "#ffffff"
	},
	{
		id: "combo_bundle",
		label: "+25 XP & +25 Coins",
		shortLabel: "25 XP + 25C",
		xp: 25,
		coins: 25,
		fill: "#db2777",
		textFill: "#ffffff"
	},
	{
		id: "coins_40",
		label: "+40 Sphere Coins",
		shortLabel: "+40 Coins",
		xp: 10,
		coins: 40,
		fill: "#0ea5e9",
		textFill: "#0f172a"
	},
	{
		id: "xp_35",
		label: "+35 Focus Streak XP",
		shortLabel: "+35 XP",
		xp: 35,
		coins: 15,
		fill: "#6366f1",
		textFill: "#ffffff"
	}
];
function polarToCartesian(cx, cy, r, angleDegFromTop) {
	const rad = (angleDegFromTop - 90) * Math.PI / 180;
	return {
		x: cx + r * Math.cos(rad),
		y: cy + r * Math.sin(rad)
	};
}
function sliceArcPath(cx, cy, r, startAngle, endAngle) {
	const start = polarToCartesian(cx, cy, r, endAngle);
	const end = polarToCartesian(cx, cy, r, startAngle);
	const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
	return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}
var DailySpinWheel = ({ dateKey, claims, onClaimReward, onRewardClaimedMessage }) => {
	const dailySpinClaimKey = `daily_spin_${dateKey}`;
	const todaySpinClaim = (0, import_react.useMemo)(() => claims.find((c) => c.claimKey === dailySpinClaimKey), [claims, dailySpinClaimKey]);
	const [spinning, setSpinning] = (0, import_react.useState)(false);
	const [rotationDeg, setRotationDeg] = (0, import_react.useState)(0);
	const [landedSlice, setLandedSlice] = (0, import_react.useState)(null);
	const [errorText, setErrorText] = (0, import_react.useState)(null);
	const tickTimersRef = (0, import_react.useRef)([]);
	(0, import_react.useEffect)(() => {
		return () => {
			tickTimersRef.current.forEach((id) => window.clearTimeout(id));
			tickTimersRef.current = [];
		};
	}, []);
	const alreadySpunToday = Boolean(todaySpinClaim);
	const handleSpin = () => {
		if (spinning || alreadySpunToday) return;
		playClickSound();
		setErrorText(null);
		setLandedSlice(null);
		setSpinning(true);
		const chosenIndex = Math.floor(Math.random() * WHEEL_SLICES.length);
		const chosenSlice = WHEEL_SLICES[chosenIndex];
		const baseAlignment = (360 - chosenIndex * (360 / WHEEL_SLICES.length)) % 360;
		const jitter = Math.round((Math.random() - .5) * 20);
		const nextRotation = rotationDeg - rotationDeg % 360 + 2160 + baseAlignment + jitter;
		setRotationDeg(nextRotation);
		tickTimersRef.current.forEach((id) => window.clearTimeout(id));
		tickTimersRef.current = [];
		const tickScheduleMs = [
			90,
			180,
			280,
			390,
			510,
			640,
			790,
			960,
			1150,
			1360,
			1600,
			1870,
			2180,
			2520,
			2900,
			3300
		];
		tickScheduleMs.forEach((ms, i) => {
			const id = window.setTimeout(() => {
				playWheelTickSound(1 - i / tickScheduleMs.length);
			}, ms);
			tickTimersRef.current.push(id);
		});
		const settleTimer = window.setTimeout(async () => {
			try {
				const res = await onClaimReward({
					claimKey: dailySpinClaimKey,
					activityType: "challenge",
					xpAmount: chosenSlice.xp,
					coinsRequested: chosenSlice.coins,
					reason: `Daily Lucky Spin: ${chosenSlice.label}`
				});
				setLandedSlice(chosenSlice);
				if (res.awarded) {
					playVictorySound();
					onRewardClaimedMessage?.(`Daily Lucky Spin landed on ${chosenSlice.label} (+${chosenSlice.xp} XP & +${chosenSlice.coins} Coins)!`);
				}
			} catch (err) {
				setErrorText(err instanceof Error ? err.message : "Unable to save daily spin reward right now.");
			} finally {
				setSpinning(false);
			}
		}, 3650);
		tickTimersRef.current.push(settleTimer);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ss-glass-panel rounded-2xl p-5 sm:p-6 border border-amber-500/30 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lg:col-span-5 flex flex-col items-center justify-center relative py-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative z-20 -mb-3",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
					width: "28",
					height: "28",
					viewBox: "0 0 28 28",
					className: "drop-shadow-md",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						points: "14,26 4,4 24,4",
						fill: "#fbbf24",
						stroke: "#0f172a",
						strokeWidth: "2.5"
					})
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative w-60 h-60 sm:w-64 sm:h-64 flex items-center justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-full h-full will-change-transform",
					style: {
						transform: `rotate(${rotationDeg}deg)`,
						transition: spinning ? "transform 3.6s cubic-bezier(0.15, 0.85, 0.25, 1)" : void 0
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						viewBox: "0 0 240 240",
						className: "w-full h-full drop-shadow-xl",
						role: "img",
						"aria-label": "Daily Lucky Spin Reward Wheel",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "120",
								cy: "120",
								r: "116",
								fill: "#0f172a",
								stroke: "#fbbf24",
								strokeWidth: "4"
							}),
							WHEEL_SLICES.map((slice, idx) => {
								const sliceAngle = 360 / WHEEL_SLICES.length;
								const startAngle = idx * sliceAngle - sliceAngle / 2;
								const endAngle = startAngle + sliceAngle;
								const midAngle = idx * sliceAngle;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d: sliceArcPath(120, 120, 110, startAngle, endAngle),
									fill: slice.fill,
									stroke: "#0f172a",
									strokeWidth: "2"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: "120",
									y: "44",
									textAnchor: "middle",
									fill: slice.textFill,
									fontSize: "10",
									fontWeight: "700",
									transform: `rotate(${midAngle} 120 120)`,
									children: slice.shortLabel
								})] }, slice.id);
							}),
							WHEEL_SLICES.map((s, idx) => {
								const pos = polarToCartesian(120, 120, 108, idx * 45 - 22.5);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: pos.x,
									cy: pos.y,
									r: "3.5",
									fill: "#fef08a",
									stroke: "#0f172a",
									strokeWidth: "1"
								}, `peg_${s.id}`);
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "120",
								cy: "120",
								r: "24",
								fill: "#0f172a",
								stroke: "#fbbf24",
								strokeWidth: "3.5"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								x: "120",
								y: "124",
								textAnchor: "middle",
								fill: "#fde047",
								fontSize: "11",
								fontWeight: "800",
								children: "SPIN"
							})
						]
					})
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lg:col-span-7 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gift, { className: "w-4 h-4" }), "Free Daily Scholar Spin · Zero Cost ($0)"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white",
							children: "Daily Lucky Study Wheel"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed",
							children: [
								"Spin once every day for guaranteed Sphere Coins and bonus XP — including a chance at the",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-amber-600 dark:text-amber-300",
									children: "+50 Coins Jackpot"
								}),
								" to unlock new outfits, frames, and themes!"
							]
						})
					]
				}),
				alreadySpunToday && !spinning && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 text-emerald-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-emerald-800 dark:text-emerald-200 space-y-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold",
							children: "Today’s Free Spin Claimed!"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: landedSlice ? `Won ${landedSlice.label} (+${landedSlice.xp} XP & +${landedSlice.coins} Sphere Coins).` : `Today’s reward (+${todaySpinClaim?.xpAwarded ?? 15} XP & Sphere Coins) has been credited to your balance. Come back tomorrow for your next free spin!` })]
					})]
				}),
				errorText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200",
					children: errorText
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: spinning || alreadySpunToday,
						onClick: handleSpin,
						className: "min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-sm px-6 py-3 shadow-lg cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed transition-transform active:scale-95",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), spinning ? "Spinning Wheel..." : alreadySpunToday ? "Daily Spin Claimed" : "Spin Today’s Wheel"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coins, { className: "w-3.5 h-3.5" }), "10–50 Coins"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-3.5 h-3.5" }), "Up to +40 XP"]
						})]
					})]
				})
			]
		})]
	});
};
// src/components/views/RewardsHubView.tsx
var SHOP_FILTERS = [
	{
		id: "all",
		label: "All Items"
	},
	{
		id: "outfit",
		label: "Outfits"
	},
	{
		id: "hairstyle",
		label: "Hairstyles"
	},
	{
		id: "accessory",
		label: "Accessories"
	},
	{
		id: "background",
		label: "Backgrounds"
	},
	{
		id: "frame",
		label: "Frames"
	},
	{
		id: "theme",
		label: "Themes"
	}
];
var RewardsHubView = ({ profile, exams, studyPlans, progressMap, claims, notes, leaderboard, coinsBalance, lifetimeCoins, unlockedItemIds, transactions, completedStageIds, starsByStage, certificates, initialTab = "missions", initialBattleCode = "", initialInviteUid = "", onClaimReward, onShopPurchaseComplete, onSaveAvatarConfig, onEquipProfileTheme, onStageCompleted, onBattleRewardClaimed, onSquadChanged, onCertificateIssued, onInviteFriendToBattle, onNavigate }) => {
	const [activeTab, setActiveTab] = (0, import_react.useState)(initialTab);
	const [feedbackBanner, setFeedbackBanner] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setActiveTab(initialTab);
	}, [initialTab]);
	const todayKey = getLocalDateKey();
	const dailyMetrics = (0, import_react.useMemo)(() => {
		const completedChaptersToday = Object.values(progressMap).filter((c) => c.completed).length;
		const completedStagesToday = completedStageIds.length;
		return {
			quizOrExamCount: claims.some((c) => c.claimKey.startsWith("quiz_battle_") || c.claimKey.startsWith("adv_stage_")) ? 1 : 0,
			studyMinutes: completedStagesToday * 15,
			lessonsCompleted: completedChaptersToday + completedStagesToday + (notes.length > 0 ? 1 : 0),
			revisionsDone: claims.filter((c) => c.activityType === "revision").length,
			mathQuestionsSolved: completedStageIds.some((id) => id.startsWith("maths_")) ? 5 : 0
		};
	}, [
		progressMap,
		completedStageIds,
		claims,
		notes.length
	]);
	const dailyMissions = (0, import_react.useMemo)(() => computeDailyMissionsStatus({
		dateKey: todayKey,
		studyPlans,
		exams,
		claims,
		dailyMetrics
	}), [
		todayKey,
		studyPlans,
		exams,
		claims,
		dailyMetrics
	]);
	const [claimingMissionId, setClaimingMissionId] = (0, import_react.useState)(null);
	const handleClaimMission = async (mission) => {
		if (!mission.completed || mission.claimed) return;
		setClaimingMissionId(mission.id);
		setFeedbackBanner(null);
		try {
			if ((await onClaimReward({
				claimKey: `daily_mission_${todayKey}_${mission.id}`,
				activityType: "challenge",
				xpAmount: mission.xpReward,
				coinsRequested: mission.coinReward,
				reason: `Daily Mission: ${mission.title}`
			})).awarded) {
				playVictorySound();
				setFeedbackBanner({
					kind: "success",
					text: `Completed "${mission.title}" — +${mission.xpReward} XP & +${mission.coinReward} Sphere Coins added!`
				});
			}
		} catch (err) {
			setFeedbackBanner({
				kind: "error",
				text: err instanceof Error ? err.message : "Unable to claim daily mission reward."
			});
		} finally {
			setClaimingMissionId(null);
		}
	};
	const [selectedWorldId, setSelectedWorldId] = (0, import_react.useState)(ADVENTURE_WORLDS[0].id);
	const selectedWorld = (0, import_react.useMemo)(() => ADVENTURE_WORLDS.find((w) => w.id === selectedWorldId) || ADVENTURE_WORLDS[0], [selectedWorldId]);
	const [activeStage, setActiveStage] = (0, import_react.useState)(null);
	const [stageAnswers, setStageAnswers] = (0, import_react.useState)({});
	const [stageSubmitted, setStageSubmitted] = (0, import_react.useState)(false);
	const [submittingStage, setSubmittingStage] = (0, import_react.useState)(false);
	const isStageUnlocked = (world, stageIdx) => {
		if (stageIdx === 0) return true;
		const prevStage = world.stages[stageIdx - 1];
		return prevStage ? completedStageIds.includes(prevStage.id) : true;
	};
	const handleStartStage = (stage) => {
		playClickSound();
		setActiveStage(stage);
		setStageAnswers({});
		setStageSubmitted(false);
	};
	const getWorldBossEmblem = (worldId) => {
		if (worldId === "world_maths") return "numerion";
		if (worldId === "world_science") return "solaris";
		if (worldId === "world_english") return "astraea";
		if (worldId === "world_history") return "sentinel";
		return "alchemist";
	};
	const handleSubmitStageQuiz = async () => {
		if (!activeStage) return;
		const totalQ = activeStage.questions.length;
		const correctCount = activeStage.questions.filter((q) => (stageAnswers[q.id] || "").trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()).length;
		setStageSubmitted(true);
		if (correctCount >= Math.ceil(totalQ * .66)) {
			setSubmittingStage(true);
			try {
				await onStageCompleted(activeStage, correctCount);
				playVictorySound();
				setFeedbackBanner({
					kind: "success",
					text: activeStage.bossName ? `World Boss ${activeStage.bossName} Defeated (${correctCount}/${totalQ})! Claimed +${activeStage.xpReward} XP & +${activeStage.coinReward} Coins!` : `Stage Cleared (${correctCount}/${totalQ})! Unlocked next stage in ${selectedWorld.title}.`
				});
			} catch (err) {
				setFeedbackBanner({
					kind: "error",
					text: err instanceof Error ? err.message : "Could not save stage completion."
				});
			} finally {
				setSubmittingStage(false);
			}
		} else {
			playWrongSound();
			setFeedbackBanner({
				kind: "error",
				text: `Scored ${correctCount}/${totalQ}. Score at least ${Math.ceil(totalQ * .66)}/${totalQ} to defeat this stage!`
			});
		}
	};
	const [battlesList, setBattlesList] = (0, import_react.useState)([]);
	const [activeBattle, setActiveBattle] = (0, import_react.useState)(null);
	const [battleSubject, setBattleSubject] = (0, import_react.useState)("Mathematics");
	const [battleDurationSec, setBattleDurationSec] = (0, import_react.useState)(20);
	const [inviteFriendUid, setInviteFriendUid] = (0, import_react.useState)(initialInviteUid);
	const [joinCodeInput, setJoinCodeInput] = (0, import_react.useState)(initialBattleCode);
	const [battleBusy, setBattleBusy] = (0, import_react.useState)(false);
	const [selectedChoice, setSelectedChoice] = (0, import_react.useState)("");
	const [countdownSec, setCountdownSec] = (0, import_react.useState)(0);
	const battleEventSourceRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (initialBattleCode) setJoinCodeInput(initialBattleCode);
	}, [initialBattleCode]);
	(0, import_react.useEffect)(() => {
		if (initialInviteUid) setInviteFriendUid(initialInviteUid);
	}, [initialInviteUid]);
	const loadBattlesList = async () => {
		try {
			const res = await fetch(`/api/battles/list?uid=${encodeURIComponent(profile.uid)}&classLevel=${encodeURIComponent(profile.classLevel)}`);
			if (res.ok) {
				const data = await res.json();
				if (Array.isArray(data.battles)) setBattlesList(data.battles);
			}
		} catch {}
	};
	(0, import_react.useEffect)(() => {
		if (activeTab === "battles") loadBattlesList();
	}, [activeTab, profile.uid]);
	(0, import_react.useEffect)(() => {
		if (!activeBattle?.battleId) {
			battleEventSourceRef.current?.close();
			battleEventSourceRef.current = null;
			return;
		}
		const es = new EventSource(`/api/battles/stream?battleId=${encodeURIComponent(activeBattle.battleId)}`);
		battleEventSourceRef.current = es;
		es.onmessage = (evt) => {
			try {
				const updated = JSON.parse(evt.data);
				setActiveBattle((prev) => {
					if (prev && prev.currentQuestionIndex !== updated.currentQuestionIndex) setSelectedChoice("");
					return updated;
				});
			} catch {}
		};
		return () => {
			es.close();
			battleEventSourceRef.current = null;
		};
	}, [activeBattle?.battleId]);
	(0, import_react.useEffect)(() => {
		if (!activeBattle || activeBattle.status !== "active" || !activeBattle.questionEndsAtMs) {
			setCountdownSec(0);
			return;
		}
		const updateTimer = () => {
			const rem = Math.max(0, Math.ceil(((activeBattle.questionEndsAtMs || Date.now()) - Date.now()) / 1e3));
			setCountdownSec(rem);
		};
		updateTimer();
		const timer = window.setInterval(updateTimer, 300);
		return () => window.clearInterval(timer);
	}, [
		activeBattle?.battleId,
		activeBattle?.status,
		activeBattle?.questionEndsAtMs
	]);
	const peersForInvite = (0, import_react.useMemo)(() => leaderboard.filter((p) => p.uid !== profile.uid), [leaderboard, profile.uid]);
	const handleCreateBattle = async () => {
		setBattleBusy(true);
		setFeedbackBanner(null);
		try {
			const res = await fetch("/api/battles/create", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					hostUid: profile.uid,
					hostName: profile.nickname || profile.displayName,
					avatarDataUrl: profile.avatarDataUrl,
					avatarConfig: profile.avatarConfig,
					subject: battleSubject,
					classLevel: profile.classLevel,
					questionDurationSec: battleDurationSec,
					invitedUid: inviteFriendUid || void 0
				})
			});
			const data = await res.json();
			if (!res.ok || !data.battle) throw new Error(data.error || "Failed to create Quiz Battle.");
			setActiveBattle(data.battle);
			setSelectedChoice("");
			if (inviteFriendUid) await onInviteFriendToBattle(inviteFriendUid, data.battle.battleId, data.battle.roomCode, battleSubject);
			setFeedbackBanner({
				kind: "success",
				text: `Live Quiz Battle created! Share code ${data.battle.roomCode} or start when ready.`
			});
			loadBattlesList();
		} catch (err) {
			setFeedbackBanner({
				kind: "error",
				text: err instanceof Error ? err.message : "Unable to host Quiz Battle."
			});
		} finally {
			setBattleBusy(false);
		}
	};
	const handleJoinBattle = async (battleIdOrCode) => {
		setBattleBusy(true);
		setFeedbackBanner(null);
		try {
			const res = await fetch("/api/battles/join", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					...battleIdOrCode,
					uid: profile.uid,
					displayName: profile.nickname || profile.displayName,
					avatarDataUrl: profile.avatarDataUrl,
					avatarConfig: profile.avatarConfig
				})
			});
			const data = await res.json();
			if (!res.ok || !data.battle) throw new Error(data.error || "Could not join Battle room.");
			setActiveBattle(data.battle);
			setSelectedChoice("");
		} catch (err) {
			setFeedbackBanner({
				kind: "error",
				text: err instanceof Error ? err.message : "Failed to join Battle room."
			});
		} finally {
			setBattleBusy(false);
		}
	};
	const handleBattleAction = async (action, choice) => {
		if (!activeBattle) return;
		setBattleBusy(true);
		try {
			const res = await fetch("/api/battles/action", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					battleId: activeBattle.battleId,
					uid: profile.uid,
					action,
					...action === "claim_reward" ? { currentXp: profile.xp } : {},
					...choice !== void 0 ? { choice } : {}
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Battle action failed.");
			if (data.battle) setActiveBattle(data.battle);
			const battleClaimKey = `quiz_battle_${activeBattle.battleId}_${profile.uid}`;
			const missingInClaims = !claims.some((c) => c.claimKey === battleClaimKey);
			if (action === "claim_reward" && (data.awarded || data.duplicate && missingInClaims)) {
				playVictorySound();
				const xpDelta = data.xpDelta || (data.isWinner ? 35 : 20);
				const coinsAwarded = data.coinsAwarded || (data.isWinner ? 30 : 15);
				await onBattleRewardClaimed({
					battleId: activeBattle.battleId,
					subject: activeBattle.subject,
					isWinner: Boolean(data.isWinner),
					xpDelta,
					coinsAwarded,
					newCoinsBalance: data.newCoinsBalance ?? coinsBalance + coinsAwarded,
					newXp: data.newXp ?? profile.xp + xpDelta,
					newLevel: data.newLevel ?? profile.level
				});
				setFeedbackBanner({
					kind: "success",
					text: `${data.isWinner ? "Victory Bonus!" : "Duel Completed!"} +${xpDelta} XP & +${coinsAwarded} Sphere Coins.`
				});
			}
		} catch (err) {
			setFeedbackBanner({
				kind: "error",
				text: err instanceof Error ? err.message : "Quiz battle error."
			});
		} finally {
			setBattleBusy(false);
		}
	};
	const [squads, setSquads] = (0, import_react.useState)([]);
	const [squadNameDraft, setSquadNameDraft] = (0, import_react.useState)("");
	const [squadMottoDraft, setSquadMottoDraft] = (0, import_react.useState)("");
	const [squadBusy, setSquadBusy] = (0, import_react.useState)(false);
	const loadSquads = async () => {
		try {
			const res = await fetch(`/api/squads/list?schoolId=${encodeURIComponent(profile.schoolId || "")}&classLevel=${encodeURIComponent(profile.classLevel)}`);
			if (res.ok) {
				const data = await res.json();
				if (Array.isArray(data.squads)) setSquads(data.squads);
			}
		} catch {}
	};
	(0, import_react.useEffect)(() => {
		if (activeTab === "squads") loadSquads();
	}, [
		activeTab,
		profile.schoolId,
		profile.classLevel
	]);
	const mySquad = (0, import_react.useMemo)(() => squads.find((s) => s.members.some((m) => m.uid === profile.uid)), [squads, profile.uid]);
	const handleCreateSquad = async (e) => {
		e.preventDefault();
		if (!squadNameDraft.trim()) return;
		setSquadBusy(true);
		try {
			const res = await fetch("/api/squads/create", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					uid: profile.uid,
					displayName: profile.nickname || profile.displayName,
					avatarDataUrl: profile.avatarDataUrl,
					avatarConfig: profile.avatarConfig,
					name: squadNameDraft.trim(),
					motto: squadMottoDraft.trim() || "Aim Full, Get Full Together",
					board: profile.board,
					classLevel: profile.classLevel,
					section: profile.section || "A",
					schoolId: profile.schoolId || "demo_school"
				})
			});
			const data = await res.json();
			if (!res.ok || !data.squad) throw new Error(data.error || "Could not create squad.");
			setSquadNameDraft("");
			setSquadMottoDraft("");
			await onSquadChanged(data.squad.squadId, data.squad.name);
			await loadSquads();
			setFeedbackBanner({
				kind: "success",
				text: `Squad "${data.squad.name}" created and joined!`
			});
		} catch (err) {
			setFeedbackBanner({
				kind: "error",
				text: err instanceof Error ? err.message : "Unable to create squad."
			});
		} finally {
			setSquadBusy(false);
		}
	};
	const handleJoinSquad = async (squad) => {
		setSquadBusy(true);
		try {
			const res = await fetch("/api/squads/join", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					uid: profile.uid,
					displayName: profile.nickname || profile.displayName,
					avatarDataUrl: profile.avatarDataUrl,
					avatarConfig: profile.avatarConfig,
					squadId: squad.squadId
				})
			});
			const data = await res.json();
			if (!res.ok || !data.squad) throw new Error(data.error || "Could not join squad.");
			await onSquadChanged(data.squad.squadId, data.squad.name);
			await loadSquads();
			setFeedbackBanner({
				kind: "success",
				text: `Joined squad "${data.squad.name}"!`
			});
		} catch (err) {
			setFeedbackBanner({
				kind: "error",
				text: err instanceof Error ? err.message : "Unable to join squad."
			});
		} finally {
			setSquadBusy(false);
		}
	};
	const handleLeaveSquad = async (squadId) => {
		setSquadBusy(true);
		try {
			await fetch("/api/squads/leave", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					uid: profile.uid,
					squadId
				})
			});
			await onSquadChanged(void 0, void 0);
			await loadSquads();
			setFeedbackBanner({
				kind: "success",
				text: "Left squad cleanly."
			});
		} finally {
			setSquadBusy(false);
		}
	};
	const handleContributeSquad = async (squad) => {
		setSquadBusy(true);
		try {
			const res = await fetch("/api/squads/contribute", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					uid: profile.uid,
					squadId: squad.squadId,
					pointsEarned: 25
				})
			});
			const data = await res.json();
			if (!res.ok || !data.squad) throw new Error(data.error || "Contribution failed.");
			await onClaimReward({
				claimKey: `squad_contrib_${todayKey}_${squad.squadId}`,
				activityType: "challenge",
				xpAmount: 15,
				coinsRequested: 15,
				reason: `Daily Squad Study Check-in (${squad.name})`
			});
			await loadSquads();
			playVictorySound();
			setFeedbackBanner({
				kind: "success",
				text: `Contributed +25 Team Study Points to ${squad.name}!`
			});
		} catch (err) {
			setFeedbackBanner({
				kind: "error",
				text: err instanceof Error ? err.message : "Could not contribute points."
			});
		} finally {
			setSquadBusy(false);
		}
	};
	const [shopFilter, setShopFilter] = (0, import_react.useState)("all");
	const [buyingItemId, setBuyingItemId] = (0, import_react.useState)(null);
	const [equippingItemId, setEquippingItemId] = (0, import_react.useState)(null);
	const filteredShopItems = (0, import_react.useMemo)(() => SHOP_CATALOG.filter((item) => shopFilter === "all" || item.category === shopFilter), [shopFilter]);
	const isShopItemEquipped = (item) => {
		const cfg = profile.avatarConfig || DEFAULT_AVATAR_CONFIG;
		if (item.category === "hairstyle") return cfg.hairstyle === item.unlockKey;
		if (item.category === "outfit") return cfg.outfit === item.unlockKey;
		if (item.category === "accessory") return cfg.accessory === item.unlockKey;
		if (item.category === "background") return cfg.background === item.unlockKey;
		if (item.category === "frame") return cfg.frame === item.unlockKey;
		if (item.category === "theme") return profile.profileTheme === item.unlockKey;
		return false;
	};
	const handleEquipShopItem = async (item) => {
		setEquippingItemId(item.id);
		setFeedbackBanner(null);
		try {
			if (item.category === "theme") {
				if (onEquipProfileTheme) await onEquipProfileTheme(item.unlockKey);
			} else {
				const baseCfg = profile.avatarConfig || DEFAULT_AVATAR_CONFIG;
				const patch = {};
				if (item.category === "hairstyle") patch.hairstyle = item.unlockKey;
				if (item.category === "outfit") patch.outfit = item.unlockKey;
				if (item.category === "accessory") patch.accessory = item.unlockKey;
				if (item.category === "background") patch.background = item.unlockKey;
				if (item.category === "frame") patch.frame = item.unlockKey;
				await onSaveAvatarConfig({
					...baseCfg,
					...patch
				});
			}
			playClickSound();
			setFeedbackBanner({
				kind: "success",
				text: `Equipped "${item.name}" across your Study Sphere profile!`
			});
		} catch (err) {
			setFeedbackBanner({
				kind: "error",
				text: err instanceof Error ? err.message : "Unable to apply item right now."
			});
		} finally {
			setEquippingItemId(null);
		}
	};
	const handleBuyShopItem = async (itemId) => {
		setBuyingItemId(itemId);
		setFeedbackBanner(null);
		try {
			const res = await fetch("/api/rewards/shop-buy", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					uid: profile.uid,
					itemId
				})
			});
			const data = await res.json();
			if (!res.ok || !data.purchased || !data.transaction) throw new Error(data.error || "Purchase could not be completed.");
			await onShopPurchaseComplete({
				itemId: data.itemId || itemId,
				newBalance: data.newBalance ?? coinsBalance,
				unlockedItemIds: data.unlockedItemIds || unlockedItemIds,
				transaction: data.transaction
			});
			playVictorySound();
			setFeedbackBanner({
				kind: "success",
				text: `Unlocked item! Click "Equip" below or customize anytime in Avatar Studio.`
			});
		} catch (err) {
			setFeedbackBanner({
				kind: "error",
				text: err instanceof Error ? err.message : "Unable to purchase item."
			});
		} finally {
			setBuyingItemId(null);
		}
	};
	const [verifyCodeInput, setVerifyCodeInput] = (0, import_react.useState)("");
	const [verifyResult, setVerifyResult] = (0, import_react.useState)(null);
	const [issuingKey, setIssuingKey] = (0, import_react.useState)(null);
	const eligibleCertificateMilestones = (0, import_react.useMemo)(() => {
		const unlockedBadgeIds = new Set(claims.map((c) => c.badgeId).filter(Boolean));
		return [
			{
				key: "cert_level_2",
				title: "Study Sphere Rising Scholar (Level 2+)",
				category: "level",
				scoreDetail: `${profile.xp} Verified Academic XP`,
				unlocked: profile.level >= 2 || profile.xp >= 100
			},
			{
				key: "cert_adventure_explorer",
				title: "Learning Adventure Explorer",
				category: "adventure",
				scoreDetail: `${completedStageIds.length} Stages Completed`,
				unlocked: completedStageIds.length >= 2
			},
			{
				key: "cert_badge_maths",
				title: "Maths Master Distinction",
				category: "badge",
				scoreDetail: "85%+ Mastery or Mathematics World Summit",
				unlocked: unlockedBadgeIds.has("maths_master")
			},
			{
				key: "cert_badge_science",
				title: "Science Star Distinction",
				category: "badge",
				scoreDetail: "80%+ Science Evaluation or Science World Clear",
				unlocked: unlockedBadgeIds.has("science_star")
			},
			{
				key: "cert_perfect_score",
				title: "Perfect Score Academic Honour",
				category: "exam",
				scoreDetail: "95%+ Verified Examination Score",
				unlocked: unlockedBadgeIds.has("perfect_score") || exams.some((e) => (e.percentage || 0) >= 95)
			},
			{
				key: "cert_weekly_tournament",
				title: `Class ${profile.classLevel} Weekly Tournament Contender`,
				category: "tournament",
				scoreDetail: "Completed a Live Quiz Battle or reached 100+ Weekly XP",
				unlocked: claims.some((c) => c.claimKey.startsWith("quiz_battle_")) || (profile.weeklyXp || 0) >= 100
			}
		];
	}, [
		claims,
		profile.level,
		profile.xp,
		profile.classLevel,
		profile.weeklyXp,
		completedStageIds.length,
		exams
	]);
	const handleIssueCertificate = async (milestone) => {
		setIssuingKey(milestone.key);
		setFeedbackBanner(null);
		try {
			const res = await fetch("/api/certificates/issue", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					uid: profile.uid,
					studentName: profile.displayName,
					board: profile.board,
					classLevel: profile.classLevel,
					achievementTitle: milestone.title,
					category: milestone.category,
					scoreDetail: milestone.scoreDetail
				})
			});
			const data = await res.json();
			if (!res.ok || !data.certificate) throw new Error(data.error || "Could not issue certificate.");
			await onCertificateIssued(data.certificate);
			playVictorySound();
			setFeedbackBanner({
				kind: "success",
				text: data.alreadyIssued ? `Certificate ${data.certificate.certificateCode} is already in your vault.` : `Issued verifiable Certificate ${data.certificate.certificateCode}!`
			});
		} catch (err) {
			setFeedbackBanner({
				kind: "error",
				text: err instanceof Error ? err.message : "Unable to issue certificate."
			});
		} finally {
			setIssuingKey(null);
		}
	};
	const handleVerifyCertificateCode = async (e) => {
		e.preventDefault();
		const cleaned = verifyCodeInput.trim().toUpperCase();
		if (!cleaned) return;
		setVerifyResult(null);
		try {
			const res = await fetch(`/api/certificates/verify/${encodeURIComponent(cleaned)}`);
			const data = await res.json();
			if (!res.ok || !data.valid || !data.certificate) setVerifyResult({
				valid: false,
				message: data.error || "Certificate code could not be verified."
			});
			else setVerifyResult({
				valid: true,
				message: `Authentic Certificate verified for ${data.certificate.studentName} (${data.certificate.board} Class ${data.certificate.classLevel})`,
				cert: data.certificate
			});
		} catch {
			setVerifyResult({
				valid: false,
				message: "Network error while verifying Certificate ID."
			});
		}
	};
	const TABS = [
		{
			id: "missions",
			label: "Daily Missions",
			icon: Target
		},
		{
			id: "adventure",
			label: "Learning Adventure",
			icon: Compass
		},
		{
			id: "battles",
			label: "Live Quiz Battles",
			icon: Swords
		},
		{
			id: "squads",
			label: "Squads",
			icon: Users
		},
		{
			id: "avatar",
			label: "Avatar Studio",
			icon: Sparkles
		},
		{
			id: "shop",
			label: "Reward Shop",
			icon: ShoppingBag
		},
		{
			id: "certificates",
			label: "Certificates",
			icon: FileCheck2
		}
	];
	const xpIntoLevel = profile.xp % 100;
	const activeProfileTheme = getProfileThemeMeta(profile.profileTheme);
	const classTournamentContenders = (0, import_react.useMemo)(() => [...leaderboard].filter((p) => p.classLevel === profile.classLevel).sort((a, b) => (b.weeklyXp || 0) - (a.weeklyXp || 0)).slice(0, 3), [leaderboard, profile.classLevel]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: `ss-glass-panel rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5 ${activeProfileTheme ? activeProfileTheme.panelClasses : ""}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
						name: profile.nickname || profile.displayName,
						avatarDataUrl: profile.avatarDataUrl,
						avatarConfig: profile.avatarConfig,
						hue: profile.themePreferences?.accent,
						size: "lg"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Lv.",
										profile.level,
										" Scholar"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tabular-nums",
										children: [profile.xp, " Total XP"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tabular-nums",
										children: [profile.streakDays, "d Streak"]
									}),
									activeProfileTheme && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "·"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: activeProfileTheme.accentLabelClass,
										children: activeProfileTheme.label
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-display text-2xl font-bold text-slate-900 dark:text-white truncate",
								children: "Rewards, Quests & Learning Adventure"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-full max-w-xs space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full rounded-full ss-beam transition-all duration-300",
										style: { width: `${Math.max(8, xpIntoLevel)}%` }
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 tabular-nums",
									children: [
										xpIntoLevel,
										"/100 XP toward Level ",
										profile.level + 1,
										" · 100% Free Forever ($0)"
									]
								})]
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-2.5 flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coins, { className: "w-5 h-5 text-amber-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] text-amber-700 dark:text-amber-300 font-medium",
							children: "Sphere Coins (Non-Cash)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-lg font-extrabold tabular-nums text-amber-600 dark:text-amber-400 leading-tight",
							children: coinsBalance
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onNavigate("achievements"),
						className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer whitespace-nowrap",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "w-4 h-4 text-indigo-500" }),
							"View All Badges (",
							GAMING_BADGES.length,
							")"
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-2 overflow-x-auto no-scrollbar pb-1",
				children: TABS.map(({ id, label, icon: Icon }) => {
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							playClickSound();
							setActiveTab(id);
							setFeedbackBanner(null);
						},
						className: `min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 shrink-0 cursor-pointer transition-colors whitespace-nowrap ${activeTab === id ? "border-indigo-500 bg-indigo-600 text-white shadow-sm" : "border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 text-slate-700 dark:text-slate-300 hover:border-indigo-400"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
					}, id);
				})
			}),
			feedbackBanner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "status",
				className: `rounded-xl border px-4 py-3 text-xs font-semibold flex items-center justify-between gap-2 ${feedbackBanner.kind === "success" ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" : "border-rose-500/40 bg-rose-500/12 text-rose-700 dark:text-rose-300"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feedbackBanner.text }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setFeedbackBanner(null),
					className: "underline cursor-pointer shrink-0",
					children: "Dismiss"
				})]
			}),
			activeTab === "missions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DailySpinWheel, {
					dateKey: todayKey,
					claims,
					onClaimReward,
					onRewardClaimedMessage: (msg) => setFeedbackBanner({
						kind: "success",
						text: msg
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display text-lg font-bold text-slate-900 dark:text-white",
							children: [
								"Today’s Study Missions (",
								todayKey,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: "Resets automatically at midnight local time while preserving all earned XP, coins & historical badges."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums",
							children: [
								dailyMissions.filter((m) => m.claimed).length,
								" / ",
								dailyMissions.length,
								" Claimed Today"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-4",
						children: dailyMissions.map((m) => {
							const pct = Math.min(100, Math.round(m.progress / m.target * 100));
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ss-glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-bold text-slate-900 dark:text-white",
											children: m.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-600 dark:text-slate-300 mt-0.5",
											children: m.description
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right shrink-0 text-xs font-bold tabular-nums",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-indigo-600 dark:text-indigo-400",
												children: [
													"+",
													m.xpReward,
													" XP"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-amber-600 dark:text-amber-400",
												children: [
													"+",
													m.coinReward,
													" Coins"
												]
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-[11px] tabular-nums text-slate-500 dark:text-slate-400",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Progress" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												m.progress,
												" / ",
												m.target
											] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: `h-full rounded-full transition-all duration-300 ${m.claimed || m.completed ? "bg-emerald-500" : "ss-beam"}`,
												style: { width: `${Math.max(4, pct)}%` }
											})
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center justify-between gap-2 pt-1",
									children: m.claimed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }), "Reward Claimed Today"]
									}) : m.completed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: claimingMissionId === m.id,
										onClick: () => void handleClaimMission(m),
										className: "w-full min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2 cursor-pointer transition-colors disabled:opacity-60 whitespace-nowrap",
										children: claimingMissionId === m.id ? "Claiming..." : `Claim +${m.xpReward} XP & +${m.coinReward} Coins`
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											if (m.actionSection === "rewards") setActiveTab("adventure");
											else onNavigate(m.actionSection);
										},
										className: "w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-indigo-500 text-xs font-semibold text-slate-800 dark:text-slate-200 px-4 py-2 cursor-pointer whitespace-nowrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Go Complete Mission" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
									})
								})]
							}, m.id);
						})
					})]
				})]
			}),
			activeTab === "adventure" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3",
					children: ADVENTURE_WORLDS.map((world) => {
						const clearedInWorld = world.stages.filter((s) => completedStageIds.includes(s.id)).length;
						const selected = world.id === selectedWorld.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setSelectedWorldId(world.id);
								setActiveStage(null);
							},
							className: `rounded-2xl border p-4 text-left transition-all cursor-pointer ${selected ? "border-indigo-500 bg-indigo-500/10 shadow-sm" : "border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 hover:border-indigo-400"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-1.5 w-12 rounded-full bg-gradient-to-r ${world.accentGradient} mb-2.5` }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-bold text-slate-900 dark:text-white",
									children: world.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums",
									children: [
										clearedInWorld,
										"/",
										world.stages.length,
										" Stages Cleared"
									]
								})
							]
						}, world.id);
					})
				}), !activeStage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl p-6 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-bold text-slate-900 dark:text-white",
							children: selectedWorld.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-600 dark:text-slate-300 mt-0.5",
							children: selectedWorld.tagline
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400",
							children: ["Subject: ", selectedWorld.subject]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-3 gap-4",
						children: selectedWorld.stages.map((stage, idx) => {
							const unlocked = isStageUnlocked(selectedWorld, idx);
							const completed = completedStageIds.includes(stage.id);
							const stars = starsByStage[stage.id] || (completed ? 3 : 0);
							const isBossStage = Boolean(stage.bossName);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-transform duration-200 hover:-translate-y-0.5 ${completed ? "border-emerald-500/45 bg-emerald-500/5" : isBossStage && unlocked ? "border-rose-500/45 bg-gradient-to-br from-rose-500/10 via-white to-amber-500/5 dark:from-rose-950/40 dark:via-slate-900/90 dark:to-amber-950/20" : unlocked ? "border-indigo-500/40 bg-white dark:bg-slate-900/80" : "border-slate-200 dark:border-slate-800 opacity-65"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: `font-bold flex items-center gap-1 ${isBossStage ? "text-rose-600 dark:text-rose-400" : "text-indigo-600 dark:text-indigo-400"}`,
												children: [
													isBossStage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Swords, { className: "w-3.5 h-3.5" }),
													"Stage ",
													stage.stageNumber,
													isBossStage ? " · World Boss" : ""
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-center gap-0.5",
												children: [
													1,
													2,
													3
												].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-3.5 h-3.5 ${n <= stars ? "text-amber-400 fill-amber-400" : "text-slate-300 dark:text-slate-700"}` }, n))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-bold text-slate-900 dark:text-white",
											children: stage.title
										}),
										isBossStage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] font-semibold text-rose-600 dark:text-rose-300",
											children: ["Boss: ", stage.bossName]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500 dark:text-slate-400",
											children: stage.conceptFocus
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] font-semibold tabular-nums text-slate-600 dark:text-slate-300",
										children: [
											"Reward: +",
											stage.xpReward,
											" XP · +",
											stage.coinReward,
											" Coins"
										]
									}), unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => handleStartStage(stage),
										className: `w-full min-h-[40px] rounded-xl text-xs font-semibold px-3 py-2 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${completed ? "border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10" : isBossStage ? "bg-rose-600 hover:bg-rose-500 text-white" : "ss-btn-primary"}`,
										children: [isBossStage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Swords, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5" }), completed ? isBossStage ? "Rematch World Boss" : "Replay Stage Lesson" : isBossStage ? "Battle World Boss" : "Start Stage & Quiz"]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 flex items-center justify-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5" }),
											"Complete Stage ",
											stage.stageNumber - 1,
											" First"
										]
									})]
								})]
							}, stage.id);
						})
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl p-6 space-y-6 ss-pop",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400",
								children: [
									selectedWorld.title,
									" · Stage ",
									activeStage.stageNumber,
									activeStage.bossName ? ` · Boss: ${activeStage.bossName}` : ""
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-xl font-bold text-slate-900 dark:text-white",
								children: activeStage.title
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveStage(null),
								className: "min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer",
								children: "Back to World Map"
							})]
						}),
						activeStage.bossName && (() => {
							const answeredRight = stageSubmitted ? activeStage.questions.filter((q) => (stageAnswers[q.id] || "").trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()).length : 0;
							const bossRemainingPct = stageSubmitted ? Math.max(0, Math.round((activeStage.questions.length - answeredRight) / activeStage.questions.length * 100)) : 100;
							const bossDefeated = stageSubmitted && answeredRight >= Math.ceil(activeStage.questions.length * .66);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-rose-500/35 bg-[#090F24] text-white p-4 flex flex-col sm:flex-row items-center justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossSpriteAvatar, {
										emblemType: getWorldBossEmblem(selectedWorld.id),
										size: 64,
										enraged: !bossDefeated,
										hitReact: bossDefeated,
										idleAnimate: !stageSubmitted
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-bold text-rose-300 uppercase tracking-wider",
											children: activeStage.bossSubtitle || "Final World Boss"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-display text-lg font-bold text-white",
											children: activeStage.bossName
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-slate-300",
											children: bossDefeated ? "Victory! Boss barrier shattered!" : "Answer 2/3+ Boss Questions accurately to conquer this world."
										})
									] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full sm:w-48 space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-xs font-semibold tabular-nums",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-rose-300",
											children: "Boss HP"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: bossDefeated ? "0%" : `${bossRemainingPct}%` })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-2.5 rounded-full bg-slate-800 overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `h-full transition-all duration-300 ${bossDefeated ? "bg-emerald-500" : "bg-rose-500"}`,
											style: { width: `${bossDefeated ? 0 : bossRemainingPct}%` }
										})
									})]
								})]
							});
						})(),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-indigo-500/25 bg-indigo-500/5 p-4 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-4 h-4" }),
										"Concept Briefing: ",
										activeStage.conceptFocus
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-700 dark:text-slate-200 leading-relaxed",
									children: activeStage.lessonSummary
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-5",
									children: activeStage.keyTakeaways.map((tip, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: tip }, idx))
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-sm font-bold text-slate-900 dark:text-white",
								children: [
									activeStage.bossName ? "World Boss Battle Questions" : "Stage Challenge Quiz",
									" (Score ",
									Math.ceil(activeStage.questions.length * .66),
									"/",
									activeStage.questions.length,
									"+ to Clear)"
								]
							}), activeStage.questions.map((q, qIdx) => {
								const chosen = stageAnswers[q.id];
								const isCorrect = (chosen || "").trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4 space-y-3 ${stageSubmitted ? isCorrect ? "ss-pop" : "ss-shake" : ""}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-sm font-semibold text-slate-900 dark:text-white",
											children: [
												"Q",
												qIdx + 1,
												". ",
												q.prompt
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
											children: q.options.map((opt) => {
												const selected = chosen === opt;
												let styleCls = "border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-slate-700 dark:text-slate-200";
												if (stageSubmitted) {
													if (opt === q.correctAnswer) styleCls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold";
													else if (selected && opt !== q.correctAnswer) styleCls = "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
												} else if (selected) styleCls = "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 font-semibold";
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: stageSubmitted,
													onClick: () => setStageAnswers((prev) => ({
														...prev,
														[q.id]: opt
													})),
													className: `min-h-[40px] rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${styleCls}`,
													children: opt
												}, opt);
											})
										}),
										stageSubmitted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: `text-xs ${isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-300"}`,
											children: [isCorrect ? "Correct! " : "Explanation: ", q.explanation]
										})
									]
								}, q.id);
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center justify-end gap-3",
							children: stageSubmitted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveStage(null),
								className: "min-h-[42px] rounded-xl ss-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer",
								children: ["Return to ", selectedWorld.title]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: submittingStage || Object.keys(stageAnswers).length < activeStage.questions.length,
								onClick: () => void handleSubmitStageQuiz(),
								className: "min-h-[42px] rounded-xl ss-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50",
								children: submittingStage ? "Validating Stage..." : "Submit Stage Quiz"
							})
						})
					]
				})]
			}),
			activeTab === "battles" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "space-y-5",
				children: !activeBattle ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-6 ss-glass-panel rounded-2xl p-5 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Swords, { className: "w-4 h-4 text-indigo-500" }), "Host Real-Time Friend Quiz Battle"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: "Invite a classmate or compete head-to-head with live question countdown timers and blind-submit scoring."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-slate-500 mb-1",
										children: "Subject Deck"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: battleSubject,
										onChange: (e) => setBattleSubject(e.target.value),
										className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Mathematics",
												children: "Mathematics"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Science",
												children: "Science"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "English",
												children: "English"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Social Science",
												children: "Social Science"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Geography",
												children: "Geography"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Reasoning",
												children: "Reasoning & Logic"
											})
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-slate-500 mb-1",
										children: "Seconds / Question"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: battleDurationSec,
										onChange: (e) => setBattleDurationSec(Number(e.target.value)),
										className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: 15,
												children: "15 seconds (Blitz)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: 20,
												children: "20 seconds (Standard)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: 30,
												children: "30 seconds (Deep Solve)"
											})
										]
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs text-slate-500 mb-1",
									children: "Notify & Challenge Classmate (Optional)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: inviteFriendUid,
									onChange: (e) => setInviteFriendUid(e.target.value),
									className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: "",
										children: [
											"Open Room (Anyone in Class ",
											profile.classLevel,
											")"
										]
									}), peersForInvite.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: p.uid,
										children: [
											p.nickname || p.displayName,
											" (Class ",
											p.classLevel,
											p.section || "A",
											")"
										]
									}, p.uid))]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: battleBusy,
									onClick: () => void handleCreateBattle(),
									className: "w-full min-h-[42px] rounded-xl ss-btn-primary text-xs font-semibold px-4 py-2 cursor-pointer disabled:opacity-60",
									children: battleBusy ? "Creating Arena..." : "Create Quiz Battle Room"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-6 ss-glass-panel rounded-2xl p-5 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-sm font-bold text-slate-900 dark:text-white",
									children: "Join Room Code or Open Class Battles"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										maxLength: 8,
										value: joinCodeInput,
										onChange: (e) => setJoinCodeInput(e.target.value.toUpperCase()),
										placeholder: "Enter 6-char room code (e.g. A3F91C)",
										className: "flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono uppercase"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: battleBusy || !joinCodeInput.trim(),
										onClick: () => void handleJoinBattle({ roomCode: joinCodeInput.trim() }),
										className: "min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap",
										children: "Join Room"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-semibold text-slate-500 dark:text-slate-400",
										children: [
											"Waiting Rooms in Class ",
											profile.classLevel,
											" (",
											battlesList.length,
											")"
										]
									}), battlesList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 py-3",
										children: "No open quiz battles waiting right now. Create a room on the left and share the code!"
									}) : battlesList.map((room) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-2 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-bold text-slate-900 dark:text-white",
											children: [
												room.subject,
												" · Code ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono",
													children: room.roomCode
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-slate-500 dark:text-slate-400",
											children: [
												"Host: ",
												room.hostName,
												" · ",
												room.players.length,
												"/6 players"
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => void handleJoinBattle({ battleId: room.battleId }),
											className: "rounded-lg bg-indigo-600 text-white px-3 py-1.5 font-semibold cursor-pointer whitespace-nowrap",
											children: "Enter"
										})]
									}, room.battleId))]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-12 ss-glass-panel rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"Class ",
											profile.classLevel,
											" Weekly Championship Tournament"
										] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300",
										children: "Top weekly duelists unlock the Tournament Contender Certificate in Certificate Centre. Current podium:"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap items-center gap-3 pt-1 text-xs",
										children: classTournamentContenders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-slate-500",
											children: [
												"Be the first in Class ",
												profile.classLevel,
												" to score weekly tournament points!"
											]
										}) : classTournamentContenders.map((c, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "inline-flex items-center gap-2 text-slate-800 dark:text-slate-100",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold tabular-nums text-amber-600 dark:text-amber-400",
													children: ["#", idx + 1]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
													name: c.nickname || c.displayName,
													avatarDataUrl: c.avatarDataUrl,
													avatarConfig: c.avatarConfig,
													size: "xs"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold",
													children: c.nickname || c.displayName
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-slate-500 tabular-nums",
													children: [
														"(",
														c.weeklyXp || 0,
														" wk XP)"
													]
												})
											]
										}, c.uid))
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: battleBusy,
									onClick: () => {
										setBattleSubject("Reasoning");
										setInviteFriendUid("");
										(async () => {
											setBattleBusy(true);
											setFeedbackBanner(null);
											try {
												const res = await fetch("/api/battles/create", {
													method: "POST",
													headers: { "Content-Type": "application/json" },
													body: JSON.stringify({
														hostUid: profile.uid,
														hostName: profile.nickname || profile.displayName,
														avatarDataUrl: profile.avatarDataUrl,
														avatarConfig: profile.avatarConfig,
														subject: "Reasoning",
														classLevel: profile.classLevel,
														questionDurationSec: 20
													})
												});
												const data = await res.json();
												if (!res.ok || !data.battle) throw new Error(data.error || "Could not launch tournament duel.");
												setActiveBattle(data.battle);
												setSelectedChoice("");
												loadBattlesList();
											} catch (err) {
												setFeedbackBanner({
													kind: "error",
													text: err instanceof Error ? err.message : "Unable to start tournament duel."
												});
											} finally {
												setBattleBusy(false);
											}
										})();
									},
									className: "min-h-[40px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2 cursor-pointer whitespace-nowrap",
									children: "Start Reasoning Tournament Match"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveTab("certificates"),
									className: "min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer whitespace-nowrap",
									children: "Tournament Certificates"
								})]
							})]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl p-6 space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400",
								children: [
									"Live Quiz Battle · ",
									activeBattle.subject,
									" · Room Code",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono font-bold",
										children: activeBattle.roomCode
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-xl font-bold text-slate-900 dark:text-white",
								children: activeBattle.status === "waiting" ? "Waiting Lobby — Ready Players" : activeBattle.status === "finished" ? "Final Battle Results" : `Question ${activeBattle.currentQuestionIndex + 1} of ${activeBattle.totalQuestions}`
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [activeBattle.status === "active" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/12 px-3 py-1.5 text-xs font-bold tabular-nums text-amber-600 dark:text-amber-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }),
										countdownSec,
										"s"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveBattle(null),
									className: "rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer",
									children: "Leave Lobby View"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
							children: [...activeBattle.players].sort((a, b) => b.score - a.score).map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `rounded-xl border p-3 flex items-center justify-between gap-2 ${p.uid === profile.uid ? "border-indigo-500 bg-indigo-500/10" : "border-slate-200 dark:border-slate-800"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5 min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-bold tabular-nums text-slate-400",
											children: ["#", idx + 1]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
											name: p.displayName,
											avatarDataUrl: p.avatarDataUrl,
											avatarConfig: p.avatarConfig,
											size: "xs"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-bold text-slate-900 dark:text-white truncate",
												children: p.displayName
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] text-slate-500 tabular-nums",
												children: [
													p.correctCount,
													" correct · streak ",
													p.streak
												]
											})]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-sm font-extrabold tabular-nums text-indigo-600 dark:text-indigo-400",
										children: p.score
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-500",
										children: p.answeredCurrent ? "Submitted" : "Thinking"
									})]
								})]
							}, p.uid))
						}),
						activeBattle.status === "waiting" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-dashed border-indigo-400/50 p-6 text-center space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-semibold text-slate-800 dark:text-white",
								children: [
									"Share code ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-indigo-600 dark:text-indigo-400",
										children: activeBattle.roomCode
									}),
									" with a classmate or launch solo practice duel right away."
								]
							}), activeBattle.hostUid === profile.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: battleBusy,
								onClick: () => void handleBattleAction("start"),
								className: "min-h-[42px] rounded-xl ss-btn-primary px-6 py-2 text-xs font-bold cursor-pointer",
								children: "Launch Question 1 Now"
							})]
						}),
						(activeBattle.status === "active" || activeBattle.status === "revealing") && activeBattle.currentQuestion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/70 p-5 space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400",
										children: ["Topic: ", activeBattle.currentQuestion.conceptTag]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-base font-bold text-slate-900 dark:text-white",
										children: activeBattle.currentQuestion.prompt
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
										children: activeBattle.currentQuestion.options.map((opt) => {
											const myAlreadySubmitted = activeBattle.players.find((p) => p.uid === profile.uid)?.answeredCurrent;
											const isReveal = activeBattle.status === "revealing";
											let cls = "border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-slate-800 dark:text-slate-100";
											if (isReveal && activeBattle.lastReveal) {
												if (opt === activeBattle.lastReveal.correctAnswer) cls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold";
												else if (selectedChoice === opt) cls = "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
											} else if (selectedChoice === opt) cls = "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 font-semibold";
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: isReveal || myAlreadySubmitted || battleBusy,
												onClick: () => {
													setSelectedChoice(opt);
													handleBattleAction("answer", opt);
												},
												className: `min-h-[44px] rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${cls}`,
												children: opt
											}, opt);
										})
									}),
									activeBattle.status === "revealing" && activeBattle.lastReveal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-slate-800 dark:text-slate-200 flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["Answer: ", activeBattle.lastReveal.correctAnswer] }),
											" —",
											" ",
											activeBattle.lastReveal.explanation
										] }), activeBattle.hostUid === profile.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: battleBusy,
											onClick: () => void handleBattleAction("next"),
											className: "rounded-lg ss-btn-primary px-4 py-1.5 font-semibold cursor-pointer whitespace-nowrap",
											children: activeBattle.currentQuestionIndex + 1 >= activeBattle.totalQuestions ? "Finish & View Podium" : "Next Question"
										})]
									})
								]
							})
						}),
						activeBattle.status === "finished" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-amber-400/40 bg-amber-500/10 p-5 text-center space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-8 h-8 text-amber-500 mx-auto" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-lg font-extrabold text-slate-900 dark:text-white",
									children: "Quiz Battle Complete!"
								}),
								activeBattle.rewardClaimedBy?.includes(profile.uid) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-emerald-600 dark:text-emerald-400",
									children: "Battle XP & Sphere Coins already claimed!"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: battleBusy,
									onClick: () => void handleBattleAction("claim_reward"),
									className: "min-h-[42px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-6 py-2 cursor-pointer",
									children: "Claim Battle XP & Sphere Coins"
								})
							]
						})
					]
				})
			}),
			activeTab === "squads" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-7 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-display text-lg font-bold text-slate-900 dark:text-white",
						children: ["Study Squads · Class ", profile.classLevel]
					}), squads.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "ss-glass-panel rounded-2xl p-6 text-xs text-slate-500",
						children: "Loading classroom squads..."
					}) : squads.map((sq, idx) => {
						const isMember = sq.members.some((m) => m.uid === profile.uid);
						const goalPct = Math.min(100, Math.round(sq.weeklyGoalProgress / sq.weeklyGoalTarget * 100));
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `ss-glass-panel rounded-2xl p-5 space-y-4 ${isMember ? "border-indigo-500/50" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-4 h-4" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"#",
													idx + 1,
													" Squad Rank"
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													children: "·"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "tabular-nums",
													children: [sq.weeklyScore, " Weekly Pts"]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-base font-bold text-slate-900 dark:text-white mt-0.5",
											children: sq.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-500 dark:text-slate-400",
											children: sq.motto
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center gap-2 shrink-0",
										children: isMember ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: squadBusy,
											onClick: () => void handleContributeSquad(sq),
											className: "min-h-[36px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap",
											children: "+25 Team Check-In"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: squadBusy,
											onClick: () => void handleLeaveSquad(sq.squadId),
											className: "min-h-[36px] rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer",
											children: "Leave"
										})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: squadBusy,
											onClick: () => void handleJoinSquad(sq),
											className: "min-h-[36px] rounded-xl ss-btn-primary px-4 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap",
											children: "Join Squad"
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-[11px] text-slate-600 dark:text-slate-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: sq.weeklyGoalTitle }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums font-semibold",
											children: [
												sq.weeklyGoalProgress,
												"/",
												sq.weeklyGoalTarget
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full rounded-full ss-beam transition-all duration-300",
											style: { width: `${Math.max(4, goalPct)}%` }
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2 pt-1 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1.5",
										children: sq.teamBadges.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-lg border border-amber-400/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300",
											children: b
										}, b))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center -space-x-2",
										children: [sq.members.slice(0, 5).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
											name: m.displayName,
											avatarDataUrl: m.avatarDataUrl,
											avatarConfig: m.avatarConfig,
											size: "xs"
										}, m.uid)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "pl-3 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums",
											children: [sq.members.length, " members"]
										})]
									})]
								})
							]
						}, sq.squadId);
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleCreateSquad,
						className: "ss-glass-panel rounded-2xl p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-indigo-500" }),
									"Create a Class ",
									profile.classLevel,
									" Study Squad"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: "Form a focused team with friends to tackle weekly study targets and climb the Squad Leaderboard."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs text-slate-500 mb-1",
								children: "Squad Name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								maxLength: 40,
								value: squadNameDraft,
								onChange: (e) => setSquadNameDraft(e.target.value),
								placeholder: "e.g., Euler Eagles or Quantum Quants",
								className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs text-slate-500 mb-1",
								children: "Team Motto"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								maxLength: 80,
								value: squadMottoDraft,
								onChange: (e) => setSquadMottoDraft(e.target.value),
								placeholder: "e.g., 95%+ mastery every exam",
								className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: squadBusy || !squadNameDraft.trim(),
								className: "w-full min-h-[42px] rounded-xl ss-btn-primary text-xs font-semibold px-4 py-2 cursor-pointer disabled:opacity-50",
								children: squadBusy ? "Saving..." : mySquad ? "Create & Switch Squad" : "Create Study Squad"
							})
						]
					})
				})]
			}),
			activeTab === "avatar" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarCustomizerPanel, {
				currentConfig: profile.avatarConfig,
				unlockedItemIds,
				displayName: profile.nickname || profile.displayName,
				onSave: onSaveAvatarConfig,
				onGoToShop: () => setActiveTab("shop")
			}),
			activeTab === "shop" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1",
							children: SHOP_FILTERS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShopFilter(f.id),
								className: `min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${shopFilter === f.id ? "bg-indigo-600 text-white" : "border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"}`,
								children: f.label
							}, f.id))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-3",
							children: [profile.profileTheme && profile.profileTheme !== "default" && onEquipProfileTheme && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void onEquipProfileTheme("default"),
								className: "text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white underline cursor-pointer",
								children: "Reset Profile Theme"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums",
								children: [
									"Balance: ",
									coinsBalance,
									" Coins · Lifetime Earned: ",
									lifetimeCoins
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
						children: filteredShopItems.map((item) => {
							const owned = unlockedItemIds.includes(item.id);
							const equipped = owned && isShopItemEquipped(item);
							const levelOk = !item.minLevel || profile.level >= item.minLevel;
							const affordable = coinsBalance >= item.price;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `ss-glass-panel rounded-2xl p-4 flex flex-col justify-between gap-4 ${equipped ? "ring-1 ring-emerald-500/50" : ""}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 text-[11px] font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "uppercase tracking-wider",
												style: { color: item.previewColor },
												children: [
													item.rarity,
													" · ",
													item.category
												]
											}), item.minLevel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-slate-500 dark:text-slate-400 tabular-nums",
												children: [
													"Lv.",
													item.minLevel,
													"+"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-bold text-slate-900 dark:text-white",
											children: item.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-600 dark:text-slate-300",
											children: item.description
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800/80",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 text-sm font-extrabold tabular-nums text-amber-600 dark:text-amber-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coins, { className: "w-4 h-4" }), item.price]
									}), equipped ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4" }), "Equipped"]
									}) : owned ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: equippingItemId === item.id,
										onClick: () => void handleEquipShopItem(item),
										className: "min-h-[34px] rounded-xl border border-emerald-500/45 bg-emerald-500/12 hover:bg-emerald-500/22 text-emerald-700 dark:text-emerald-300 px-3.5 py-1 text-xs font-bold cursor-pointer whitespace-nowrap",
										children: equippingItemId === item.id ? "Applying..." : "Equip"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: !levelOk || !affordable || buyingItemId === item.id,
										onClick: () => void handleBuyShopItem(item.id),
										className: "min-h-[36px] rounded-xl ss-btn-primary px-4 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-45 whitespace-nowrap",
										children: buyingItemId === item.id ? "Unlocking..." : !levelOk ? `Need Lv.${item.minLevel}` : !affordable ? "Low Coins" : "Unlock Now"
									})]
								})]
							}, item.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-5 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-bold text-slate-900 dark:text-white",
							children: "Sphere Coin Transaction Ledger (Immutable Non-Cash History)"
						}), transactions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "No transactions yet — complete a mission or lesson to earn coins!"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-slate-200 dark:divide-slate-800 text-xs max-h-72 overflow-y-auto",
							children: transactions.map((tx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-slate-800 dark:text-slate-100 truncate",
										children: tx.reason
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-500 tabular-nums",
										children: new Date(tx.createdAtMs).toLocaleString()
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right shrink-0 tabular-nums",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `font-bold ${tx.kind === "earn" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`,
										children: [tx.delta >= 0 ? `+${tx.delta}` : tx.delta, " Coins"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-slate-500",
										children: ["Bal: ", tx.balanceAfter]
									})]
								})]
							}, tx.id))
						})]
					})
				]
			}),
			activeTab === "certificates" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-7 space-y-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-5 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-bold text-slate-900 dark:text-white",
							children: "Claim Academic Achievement Certificates"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2.5",
							children: eligibleCertificateMilestones.map((m) => {
								const already = certificates.find((c) => c.achievementTitle === m.title && c.category === m.category);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 flex flex-wrap items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-bold text-slate-900 dark:text-white",
										children: m.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: m.scoreDetail
									})] }), already ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => downloadCertificatePdf(already),
										className: "inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Download PDF"]
									}) : m.unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: issuingKey === m.key,
										onClick: () => void handleIssueCertificate(m),
										className: "rounded-xl ss-btn-primary px-3.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap",
										children: issuingKey === m.key ? "Issuing..." : "Issue Certificate"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 text-[11px] font-medium text-slate-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3" }), "In Progress"]
									})]
								}, m.key);
							})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-5 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-sm font-bold text-slate-900 dark:text-white",
							children: [
								"My Verified Certificates (",
								certificates.length,
								")"
							]
						}), certificates.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "Issue an unlocked milestone certificate above to get a unique Verification ID and printable PDF."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: certificates.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-indigo-500/35 bg-indigo-500/5 p-4 flex flex-wrap items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-0.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-bold text-indigo-600 dark:text-indigo-400 font-mono",
											children: c.certificateCode
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-sm font-bold text-slate-900 dark:text-white",
											children: c.achievementTitle
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-slate-500 dark:text-slate-400",
											children: [
												"Issued ",
												new Date(c.issuedAtMs).toLocaleDateString(),
												" · Sig: ",
												c.verificationHash
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => downloadCertificatePdf(c),
									className: "inline-flex items-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Download PDF"]
								})]
							}, c.id))
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleVerifyCertificateCode,
						className: "ss-glass-panel rounded-2xl p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-indigo-500" }), "Verify Certificate Authenticity"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: "Teachers, parents, or classmates can enter any Study Sphere Certificate ID (e.g. SS-2026-XXXX-XXXX) to verify authenticity against the cryptographic registry."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								value: verifyCodeInput,
								onChange: (e) => setVerifyCodeInput(e.target.value.toUpperCase()),
								placeholder: "SS-2026-XXXX-XXXX",
								className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono uppercase"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "w-full min-h-[40px] rounded-xl ss-btn-primary text-xs font-semibold px-4 py-2 cursor-pointer",
								children: "Verify Certificate ID"
							}),
							verifyResult && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `rounded-xl border p-3.5 text-xs space-y-1 ${verifyResult.valid ? "border-emerald-500/45 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200" : "border-rose-500/45 bg-rose-500/12 text-rose-700 dark:text-rose-200"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-bold flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "w-4 h-4" }), verifyResult.valid ? "VERIFIED AUTHENTIC CREDENTIAL" : "VERIFICATION FAILED"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: verifyResult.message }),
									verifyResult.cert && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-semibold",
										children: ["Distinction: ", verifyResult.cert.achievementTitle]
									})
								]
							})
						]
					})
				})]
			})
		]
	});
};
export { RewardsHubView };
