import "./rolldown-runtime-IU03mCrw.js";
import { K as Shield, Mr as require_react, f as Zap, l as require_jsx_runtime, yn as Flame, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { N as ViggiMascot } from "./index-5vbXhW2x.js";
require_react();
var SPORTS_TEAMS = [
	{
		id: "ind_cric",
		sport: "cricket",
		name: "Team India",
		shortCode: "IND",
		primaryColor: "#1D4ED8",
		secondaryColor: "#0284C7",
		accentColor: "#F97316",
		cityOrNation: "India"
	},
	{
		id: "csk",
		sport: "cricket",
		name: "Chennai Super Kings",
		shortCode: "CSK",
		primaryColor: "#EAB308",
		secondaryColor: "#CA8A04",
		accentColor: "#1E3A8A",
		cityOrNation: "Chennai"
	},
	{
		id: "mi",
		sport: "cricket",
		name: "Mumbai Indians",
		shortCode: "MI",
		primaryColor: "#1D4ED8",
		secondaryColor: "#1E40AF",
		accentColor: "#FACC15",
		cityOrNation: "Mumbai"
	},
	{
		id: "rcb",
		sport: "cricket",
		name: "Royal Challengers",
		shortCode: "RCB",
		primaryColor: "#DC2626",
		secondaryColor: "#111827",
		accentColor: "#FBBF24",
		cityOrNation: "Bengaluru"
	},
	{
		id: "kkr",
		sport: "cricket",
		name: "Kolkata Knight Riders",
		shortCode: "KKR",
		primaryColor: "#6D28D9",
		secondaryColor: "#3B0764",
		accentColor: "#FBBF24",
		cityOrNation: "Kolkata"
	},
	{
		id: "srh",
		sport: "cricket",
		name: "Sunrisers Hyderabad",
		shortCode: "SRH",
		primaryColor: "#EA580C",
		secondaryColor: "#111827",
		accentColor: "#FDE047",
		cityOrNation: "Hyderabad"
	},
	{
		id: "aus_cric",
		sport: "cricket",
		name: "Australia Baggy Greens",
		shortCode: "AUS",
		primaryColor: "#FACC15",
		secondaryColor: "#15803D",
		accentColor: "#166534",
		cityOrNation: "Australia"
	},
	{
		id: "eng_cric",
		sport: "cricket",
		name: "England Three Lions",
		shortCode: "ENG",
		primaryColor: "#1E3A8A",
		secondaryColor: "#E11D48",
		accentColor: "#FFFFFF",
		cityOrNation: "England"
	},
	{
		id: "real_madrid",
		sport: "football",
		name: "Real Madrid",
		shortCode: "RMA",
		primaryColor: "#F8FAFC",
		secondaryColor: "#E2E8F0",
		accentColor: "#F59E0B",
		cityOrNation: "Madrid"
	},
	{
		id: "barcelona",
		sport: "football",
		name: "FC Barcelona",
		shortCode: "BAR",
		primaryColor: "#1D4ED8",
		secondaryColor: "#B91C1C",
		accentColor: "#FACC15",
		cityOrNation: "Barcelona"
	},
	{
		id: "argentina",
		sport: "football",
		name: "Argentina Albiceleste",
		shortCode: "ARG",
		primaryColor: "#38BDF8",
		secondaryColor: "#FFFFFF",
		accentColor: "#FBBF24",
		cityOrNation: "Argentina"
	},
	{
		id: "portugal",
		sport: "football",
		name: "Portugal Seleção",
		shortCode: "POR",
		primaryColor: "#DC2626",
		secondaryColor: "#15803D",
		accentColor: "#FBBF24",
		cityOrNation: "Portugal"
	},
	{
		id: "man_city",
		sport: "football",
		name: "Manchester City",
		shortCode: "MCI",
		primaryColor: "#38BDF8",
		secondaryColor: "#0284C7",
		accentColor: "#FFFFFF",
		cityOrNation: "Manchester"
	},
	{
		id: "psg",
		sport: "football",
		name: "Paris Saint-Germain",
		shortCode: "PSG",
		primaryColor: "#1E3A8A",
		secondaryColor: "#DC2626",
		accentColor: "#FFFFFF",
		cityOrNation: "Paris"
	},
	{
		id: "liverpool",
		sport: "football",
		name: "Liverpool FC",
		shortCode: "LIV",
		primaryColor: "#B91C1C",
		secondaryColor: "#991B1B",
		accentColor: "#FDE047",
		cityOrNation: "Liverpool"
	},
	{
		id: "india_ft",
		sport: "football",
		name: "India Blue Tigers",
		shortCode: "IND",
		primaryColor: "#2563EB",
		secondaryColor: "#1D4ED8",
		accentColor: "#F97316",
		cityOrNation: "India"
	},
	{
		id: "lakers",
		sport: "basketball",
		name: "LA Lakers",
		shortCode: "LAL",
		primaryColor: "#7C3AED",
		secondaryColor: "#FACC15",
		accentColor: "#FFFFFF",
		cityOrNation: "Los Angeles"
	},
	{
		id: "warriors",
		sport: "basketball",
		name: "Golden State Warriors",
		shortCode: "GSW",
		primaryColor: "#1D4ED8",
		secondaryColor: "#FACC15",
		accentColor: "#FFFFFF",
		cityOrNation: "San Francisco"
	},
	{
		id: "celtics",
		sport: "basketball",
		name: "Boston Celtics",
		shortCode: "BOS",
		primaryColor: "#15803D",
		secondaryColor: "#FFFFFF",
		accentColor: "#FBBF24",
		cityOrNation: "Boston"
	},
	{
		id: "bulls",
		sport: "basketball",
		name: "Chicago Bulls",
		shortCode: "CHI",
		primaryColor: "#DC2626",
		secondaryColor: "#111827",
		accentColor: "#FFFFFF",
		cityOrNation: "Chicago"
	},
	{
		id: "usa_bball",
		sport: "basketball",
		name: "Team USA Hoops",
		shortCode: "USA",
		primaryColor: "#1E3A8A",
		secondaryColor: "#DC2626",
		accentColor: "#FFFFFF",
		cityOrNation: "USA"
	},
	{
		id: "ind_badmin",
		sport: "badminton",
		name: "India Shuttlers",
		shortCode: "IND",
		primaryColor: "#0284C7",
		secondaryColor: "#F97316",
		accentColor: "#FFFFFF",
		cityOrNation: "India"
	},
	{
		id: "den_badmin",
		sport: "badminton",
		name: "Denmark Vikings",
		shortCode: "DEN",
		primaryColor: "#DC2626",
		secondaryColor: "#FFFFFF",
		accentColor: "#FBBF24",
		cityOrNation: "Denmark"
	},
	{
		id: "ina_badmin",
		sport: "badminton",
		name: "Indonesia Garuda",
		shortCode: "INA",
		primaryColor: "#B91C1C",
		secondaryColor: "#111827",
		accentColor: "#FACC15",
		cityOrNation: "Indonesia"
	},
	{
		id: "jpn_badmin",
		sport: "badminton",
		name: "Japan Samurai",
		shortCode: "JPN",
		primaryColor: "#1E293B",
		secondaryColor: "#E11D48",
		accentColor: "#FFFFFF",
		cityOrNation: "Japan"
	},
	{
		id: "ind_track",
		sport: "track",
		name: "India Athletics",
		shortCode: "IND",
		primaryColor: "#2563EB",
		secondaryColor: "#F97316",
		accentColor: "#FFFFFF",
		cityOrNation: "India"
	},
	{
		id: "jam_track",
		sport: "track",
		name: "Jamaica Sprint Club",
		shortCode: "JAM",
		primaryColor: "#FACC15",
		secondaryColor: "#15803D",
		accentColor: "#111827",
		cityOrNation: "Jamaica"
	},
	{
		id: "usa_track",
		sport: "track",
		name: "USA Track Stars",
		shortCode: "USA",
		primaryColor: "#1E3A8A",
		secondaryColor: "#DC2626",
		accentColor: "#FFFFFF",
		cityOrNation: "USA"
	},
	{
		id: "ken_track",
		sport: "track",
		name: "Kenya Runners",
		shortCode: "KEN",
		primaryColor: "#DC2626",
		secondaryColor: "#15803D",
		accentColor: "#FFFFFF",
		cityOrNation: "Kenya"
	}
];
var SPORTS_STARS = [
	{
		id: "msd",
		sport: "cricket",
		name: "MS Dhoni",
		shortLabel: "MSD #7",
		jerseyNumber: 7,
		defaultTeamId: "csk",
		signatureMove: "Helicopter Six",
		celebrationShout: "MSD HELICOPTER SIX!",
		skinTone: "#D69E72",
		hairColor: "#1E1B18",
		styleVariant: "power"
	},
	{
		id: "vk",
		sport: "cricket",
		name: "Virat Kohli",
		shortLabel: "VK #18",
		jerseyNumber: 18,
		defaultTeamId: "rcb",
		signatureMove: "Classic Cover Drive",
		celebrationShout: "KING KOHLI CRACKER!",
		skinTone: "#E2B48C",
		hairColor: "#1E1B18",
		styleVariant: "classic"
	},
	{
		id: "rohit",
		sport: "cricket",
		name: "Rohit Sharma",
		shortLabel: "Rohit #45",
		jerseyNumber: 45,
		defaultTeamId: "mi",
		signatureMove: "Pull Shot Six",
		celebrationShout: "HITMAN SUPER PULL!",
		skinTone: "#D69E72",
		hairColor: "#1F2937",
		styleVariant: "power"
	},
	{
		id: "bumrah",
		sport: "cricket",
		name: "Jasprit Bumrah",
		shortLabel: "Bumrah #93",
		jerseyNumber: 93,
		defaultTeamId: "ind_cric",
		signatureMove: "Yorker Precision",
		celebrationShout: "BOOM BOOM STRIKE!",
		skinTone: "#C89267",
		hairColor: "#111827",
		styleVariant: "speed"
	},
	{
		id: "sachin",
		sport: "cricket",
		name: "Sachin Tendulkar",
		shortLabel: "Sachin #10",
		jerseyNumber: 10,
		defaultTeamId: "ind_cric",
		signatureMove: "Straight Drive",
		celebrationShout: "MASTER BLASTER SHOT!",
		skinTone: "#D69E72",
		hairColor: "#1C1917",
		styleVariant: "classic"
	},
	{
		id: "gill",
		sport: "cricket",
		name: "Shubman Gill",
		shortLabel: "Gill #77",
		jerseyNumber: 77,
		defaultTeamId: "ind_cric",
		signatureMove: "Lofted Extra Cover",
		celebrationShout: "PRINCE GILL BOUNDARY!",
		skinTone: "#E5BC96",
		hairColor: "#292524",
		styleVariant: "classic"
	},
	{
		id: "hardik",
		sport: "cricket",
		name: "Hardik Pandya",
		shortLabel: "Hardik #33",
		jerseyNumber: 33,
		defaultTeamId: "mi",
		signatureMove: "No-Look Sixer",
		celebrationShout: "HARDIK POWER SIX!",
		skinTone: "#C68B59",
		hairColor: "#111827",
		styleVariant: "power"
	},
	{
		id: "smriti",
		sport: "cricket",
		name: "Smriti Mandhana",
		shortLabel: "Smriti #18",
		jerseyNumber: 18,
		defaultTeamId: "rcb",
		signatureMove: "Graceful Lofter",
		celebrationShout: "SMRITI CLASSY SIX!",
		skinTone: "#E2B48C",
		hairColor: "#1C1917",
		styleVariant: "classic"
	},
	{
		id: "ronaldo",
		sport: "football",
		name: "Cristiano Ronaldo",
		shortLabel: "Ronaldo #7",
		jerseyNumber: 7,
		defaultTeamId: "portugal",
		signatureMove: "SIUUU Knuckleball",
		celebrationShout: "SIUUU! TOP BIN GOAL!",
		skinTone: "#D69E72",
		hairColor: "#1E1B18",
		styleVariant: "power"
	},
	{
		id: "messi",
		sport: "football",
		name: "Lionel Messi",
		shortLabel: "Messi #10",
		jerseyNumber: 10,
		defaultTeamId: "argentina",
		signatureMove: "Magic Curled Free Kick",
		celebrationShout: "MAGIC LM10 CURL GOAL!",
		skinTone: "#E2B48C",
		hairColor: "#292524",
		styleVariant: "classic"
	},
	{
		id: "mbappe",
		sport: "football",
		name: "Kylian Mbappé",
		shortLabel: "Mbappé #9",
		jerseyNumber: 9,
		defaultTeamId: "real_madrid",
		signatureMove: "Supersonic Finish",
		celebrationShout: "TURBO MBAPPÉ GOAL!",
		skinTone: "#9C6B49",
		hairColor: "#111827",
		styleVariant: "speed"
	},
	{
		id: "haaland",
		sport: "football",
		name: "Erling Haaland",
		shortLabel: "Haaland #9",
		jerseyNumber: 9,
		defaultTeamId: "man_city",
		signatureMove: "Viking Thunderbolt",
		celebrationShout: "HAALAND ROCKET GOAL!",
		skinTone: "#F1D3B3",
		hairColor: "#FDE047",
		styleVariant: "power"
	},
	{
		id: "neymar",
		sport: "football",
		name: "Neymar Jr",
		shortLabel: "Neymar #10",
		jerseyNumber: 10,
		defaultTeamId: "psg",
		signatureMove: "Samba Rainbow Flick",
		celebrationShout: "SAMBA NEYMAR GOAL!",
		skinTone: "#D69E72",
		hairColor: "#1C1917",
		styleVariant: "acrobatic"
	},
	{
		id: "vini",
		sport: "football",
		name: "Vinícius Jr",
		shortLabel: "Vini #7",
		jerseyNumber: 7,
		defaultTeamId: "real_madrid",
		signatureMove: "Baila Curler",
		celebrationShout: "VINI JR TOP CORNER!",
		skinTone: "#8D5B3E",
		hairColor: "#111827",
		styleVariant: "speed"
	},
	{
		id: "salah",
		sport: "football",
		name: "Mohamed Salah",
		shortLabel: "Salah #11",
		jerseyNumber: 11,
		defaultTeamId: "liverpool",
		signatureMove: "Anfield Finesse",
		celebrationShout: "MO SALAH FINESSE GOAL!",
		skinTone: "#C89267",
		hairColor: "#1C1917",
		styleVariant: "classic"
	},
	{
		id: "chhetri",
		sport: "football",
		name: "Sunil Chhetri",
		shortLabel: "Chhetri #11",
		jerseyNumber: 11,
		defaultTeamId: "india_ft",
		signatureMove: "Captain Blue Tiger",
		celebrationShout: "CAPTAIN CHHETRI GOAL!",
		skinTone: "#C89267",
		hairColor: "#111827",
		styleVariant: "classic"
	},
	{
		id: "lebron",
		sport: "basketball",
		name: "LeBron James",
		shortLabel: "LeBron #23",
		jerseyNumber: 23,
		defaultTeamId: "lakers",
		signatureMove: "Tomahawk Dunk",
		celebrationShout: "KING JAMES SWISH!",
		skinTone: "#8D5B3E",
		hairColor: "#111827",
		styleVariant: "power"
	},
	{
		id: "curry",
		sport: "basketball",
		name: "Stephen Curry",
		shortLabel: "Curry #30",
		jerseyNumber: 30,
		defaultTeamId: "warriors",
		signatureMove: "Logo Three-Pointer",
		celebrationShout: "CHEF CURRY FROM DEEP!",
		skinTone: "#D69E72",
		hairColor: "#1E1B18",
		styleVariant: "classic"
	},
	{
		id: "giannis",
		sport: "basketball",
		name: "Giannis Antetokounmpo",
		shortLabel: "Giannis #34",
		jerseyNumber: 34,
		defaultTeamId: "celtics",
		signatureMove: "Eurostep Jam",
		celebrationShout: "GIANNIS EUROSTEP BUCKET!",
		skinTone: "#7D4E35",
		hairColor: "#111827",
		styleVariant: "acrobatic"
	},
	{
		id: "durant",
		sport: "basketball",
		name: "Kevin Durant",
		shortLabel: "KD #35",
		jerseyNumber: 35,
		defaultTeamId: "usa_bball",
		signatureMove: "Unstoppable Pull-Up",
		celebrationShout: "KD PURE SWISH!",
		skinTone: "#8D5B3E",
		hairColor: "#111827",
		styleVariant: "classic"
	},
	{
		id: "jokic",
		sport: "basketball",
		name: "Nikola Jokić",
		shortLabel: "Jokić #15",
		jerseyNumber: 15,
		defaultTeamId: "bulls",
		signatureMove: "Sombor Shuffle",
		celebrationShout: "JOKER RAINBOW THREE!",
		skinTone: "#F1D3B3",
		hairColor: "#57534E",
		styleVariant: "classic"
	},
	{
		id: "sindhu",
		sport: "badminton",
		name: "PV Sindhu",
		shortLabel: "PV Sindhu",
		jerseyNumber: 1,
		defaultTeamId: "ind_badmin",
		signatureMove: "Olympic Jump Smash",
		celebrationShout: "SINDHU THUNDER SMASH!",
		skinTone: "#C89267",
		hairColor: "#111827",
		styleVariant: "power"
	},
	{
		id: "lakshya",
		sport: "badminton",
		name: "Lakshya Sen",
		shortLabel: "Lakshya #9",
		jerseyNumber: 9,
		defaultTeamId: "ind_badmin",
		signatureMove: "Acrobatic Cross Smash",
		celebrationShout: "LAKSHYA CROSS WINNER!",
		skinTone: "#D69E72",
		hairColor: "#1E1B18",
		styleVariant: "acrobatic"
	},
	{
		id: "axelsen",
		sport: "badminton",
		name: "Viktor Axelsen",
		shortLabel: "Axelsen #1",
		jerseyNumber: 1,
		defaultTeamId: "den_badmin",
		signatureMove: "Steep Sky Smash",
		celebrationShout: "AXELSEN STEEP SMASH!",
		skinTone: "#F1D3B3",
		hairColor: "#D97706",
		styleVariant: "power"
	},
	{
		id: "marin",
		sport: "badminton",
		name: "Carolina Marín",
		shortLabel: "Marín #3",
		jerseyNumber: 3,
		defaultTeamId: "jpn_badmin",
		signatureMove: "Fierce Left-Hand Smash",
		celebrationShout: "MARÍN RALLY WINNER!",
		skinTone: "#F1D3B3",
		hairColor: "#78350F",
		styleVariant: "speed"
	},
	{
		id: "tai",
		sport: "badminton",
		name: "Tai Tzu-ying",
		shortLabel: "Tai #1",
		jerseyNumber: 1,
		defaultTeamId: "ina_badmin",
		signatureMove: "Deceptive Net Drop",
		celebrationShout: "MAGIC DECEPTIVE DROP!",
		skinTone: "#E8C5A5",
		hairColor: "#1C1917",
		styleVariant: "acrobatic"
	},
	{
		id: "neeraj",
		sport: "track",
		name: "Neeraj Chopra",
		shortLabel: "Neeraj #1",
		jerseyNumber: 1,
		defaultTeamId: "ind_track",
		signatureMove: "Golden Sprint Turbo",
		celebrationShout: "GOLDEN HURDLE CLEAR!",
		skinTone: "#D69E72",
		hairColor: "#1C1917",
		styleVariant: "power"
	},
	{
		id: "bolt",
		sport: "track",
		name: "Usain Bolt",
		shortLabel: "Bolt 9.58",
		jerseyNumber: 9,
		defaultTeamId: "jam_track",
		signatureMove: "Lightning Bolt Finish",
		celebrationShout: "LIGHTNING BOLT SPRINT!",
		skinTone: "#7D4E35",
		hairColor: "#111827",
		styleVariant: "speed"
	},
	{
		id: "hima",
		sport: "track",
		name: "Hima Das",
		shortLabel: "Hima #4",
		jerseyNumber: 4,
		defaultTeamId: "ind_track",
		signatureMove: "Dhing Express Dash",
		celebrationShout: "DHING EXPRESS SURGE!",
		skinTone: "#C89267",
		hairColor: "#111827",
		styleVariant: "speed"
	},
	{
		id: "lyles",
		sport: "track",
		name: "Noah Lyles",
		shortLabel: "Lyles #1",
		jerseyNumber: 1,
		defaultTeamId: "usa_track",
		signatureMove: "Top-Gear Finish",
		celebrationShout: "WORLD CHAMP SPRINT!",
		skinTone: "#8D5B3E",
		hairColor: "#111827",
		styleVariant: "acrobatic"
	}
];
function getStarsForSport(sport) {
	return SPORTS_STARS.filter((s) => s.sport === sport);
}
function getTeamsForSport(sport) {
	return SPORTS_TEAMS.filter((t) => t.sport === sport);
}
function findSportStar(sport, starId) {
	const list = getStarsForSport(sport);
	return list.find((s) => s.id === starId) || list[0];
}
function findSportTeam(sport, teamId) {
	const list = getTeamsForSport(sport);
	return list.find((t) => t.id === teamId) || list[0];
}
function buildTournamentBracket(sport, userTeamId, userStarId) {
	const teams = getTeamsForSport(sport).filter((t) => t.id !== userTeamId);
	const stars = getStarsForSport(sport).filter((s) => s.id !== userStarId);
	const pickTeam = (idx) => teams[idx % Math.max(1, teams.length)] || getTeamsForSport(sport)[0];
	const pickStar = (idx) => stars[idx % Math.max(1, stars.length)] || getStarsForSport(sport)[0];
	return [
		{
			roundIndex: 0,
			roundName: "Quarterfinal",
			difficulty: "Easy",
			rivalTeam: pickTeam(0),
			rivalStar: pickStar(0),
			questionsPerMatch: 3
		},
		{
			roundIndex: 1,
			roundName: "Semifinal",
			difficulty: "Medium",
			rivalTeam: pickTeam(1),
			rivalStar: pickStar(1),
			questionsPerMatch: 4
		},
		{
			roundIndex: 2,
			roundName: "Grand Final",
			difficulty: "Hard",
			rivalTeam: pickTeam(2),
			rivalStar: pickStar(2),
			questionsPerMatch: 4
		}
	];
}
// src/components/arena/ArenaBattleVisuals.tsx
var import_jsx_runtime = require_jsx_runtime();
var BossSpriteAvatar = ({ emblemType = "numerion", size = 76, enraged = false, hitReact = false, idleAnimate = true, className = "" }) => {
	const paletteMap = {
		numerion: {
			primary: "#6366f1",
			secondary: "#38bdf8",
			glow: "rgba(99, 102, 241, 0.45)"
		},
		solaris: {
			primary: "#f59e0b",
			secondary: "#fb7185",
			glow: "rgba(245, 158, 11, 0.45)"
		},
		sentinel: {
			primary: "#10b981",
			secondary: "#22d3ee",
			glow: "rgba(16, 185, 129, 0.45)"
		},
		astraea: {
			primary: "#d946ef",
			secondary: "#818cf8",
			glow: "rgba(217, 70, 239, 0.45)"
		},
		syllogix: {
			primary: "#8b5cf6",
			secondary: "#38bdf8",
			glow: "rgba(139, 92, 246, 0.45)"
		},
		alchemist: {
			primary: "#14b8a6",
			secondary: "#84cc16",
			glow: "rgba(20, 184, 166, 0.45)"
		},
		omniscience: {
			primary: "#f43f5e",
			secondary: "#fbbf24",
			glow: "rgba(244, 63, 94, 0.55)"
		}
	};
	const pal = paletteMap[emblemType] || paletteMap.numerion;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `relative inline-flex items-center justify-center shrink-0 ${hitReact ? "ss-boss-hit" : idleAnimate ? "ss-boss-idle" : ""} ${className}`,
		style: {
			width: size,
			height: size
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 100 100",
			className: "w-full h-full drop-shadow-lg",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
					id: `bossBg_${emblemType}`,
					cx: "50%",
					cy: "45%",
					r: "55%",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0%",
						stopColor: enraged ? "#fb7185" : pal.secondary,
						stopOpacity: "0.45"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "100%",
						stopColor: pal.primary,
						stopOpacity: "0.12"
					})]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "50",
					r: "44",
					fill: `url(#bossBg_${emblemType})`,
					stroke: enraged ? "#f43f5e" : pal.secondary,
					strokeWidth: enraged ? "3" : "2",
					strokeDasharray: enraged ? "8 4" : void 0
				}),
				emblemType === "numerion" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						points: "50,14 82,34 82,68 50,86 18,68 18,34",
						fill: "#0f172a",
						stroke: "#38bdf8",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "38",
						cy: "48",
						r: "5",
						fill: "#38bdf8"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "62",
						cy: "48",
						r: "5",
						fill: "#38bdf8"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M 38 64 L 50 58 L 62 64",
						stroke: "#818cf8",
						strokeWidth: "3",
						fill: "none",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
						x: "50",
						y: "33",
						textAnchor: "middle",
						fill: "#e0f2fe",
						fontSize: "11",
						fontWeight: "bold",
						children: "π"
					})
				] }),
				emblemType === "solaris" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						points: "50,12 84,74 16,74",
						fill: "#1e1b4b",
						stroke: "#fbbf24",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						points: "50,28 70,66 30,66",
						fill: "#f59e0b",
						opacity: "0.28"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "42",
						cy: "52",
						r: "4.5",
						fill: "#fde047"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "58",
						cy: "52",
						r: "4.5",
						fill: "#fde047"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: "16",
						y1: "44",
						x2: "84",
						y2: "44",
						stroke: "#fb7185",
						strokeWidth: "2",
						strokeDasharray: "3 3"
					})
				] }),
				emblemType === "sentinel" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M50 14 L80 26 V52 C80 70 65 82 50 88 C35 82 20 70 20 52 V26 Z",
						fill: "#064e3b",
						stroke: "#34d399",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "50",
						cy: "48",
						r: "16",
						fill: "none",
						stroke: "#a7f3d0",
						strokeWidth: "2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "50",
						cy: "48",
						rx: "7",
						ry: "16",
						fill: "none",
						stroke: "#22d3ee",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: "34",
						y1: "48",
						x2: "66",
						y2: "48",
						stroke: "#22d3ee",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "44",
						cy: "46",
						r: "3",
						fill: "#fef08a"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "56",
						cy: "46",
						r: "3",
						fill: "#fef08a"
					})
				] }),
				emblemType === "astraea" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "50",
						cy: "54",
						r: "24",
						fill: "#3b0764",
						stroke: "#e879f9",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M 32 32 L 50 14 L 68 32",
						fill: "none",
						stroke: "#f0abfc",
						strokeWidth: "3",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "41",
						cy: "50",
						r: "4.5",
						fill: "#f5d0fe"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "59",
						cy: "50",
						r: "4.5",
						fill: "#f5d0fe"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M 40 64 Q 50 70 60 64",
						stroke: "#818cf8",
						strokeWidth: "2.5",
						fill: "none",
						strokeLinecap: "round"
					})
				] }),
				emblemType === "syllogix" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "24",
						y: "24",
						width: "52",
						height: "52",
						rx: "14",
						transform: "rotate(45 50 50)",
						fill: "#1e1b4b",
						stroke: "#a78bfa",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "50",
						cy: "50",
						rx: "18",
						ry: "10",
						fill: "#0f172a",
						stroke: "#38bdf8",
						strokeWidth: "2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "50",
						cy: "50",
						r: "6",
						fill: enraged ? "#fb7185" : "#38bdf8"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "52",
						cy: "48",
						r: "2",
						fill: "#ffffff"
					})
				] }),
				emblemType === "alchemist" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "50",
						cy: "54",
						r: "24",
						fill: "#042f2e",
						stroke: "#2dd4bf",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "50",
						cy: "54",
						rx: "28",
						ry: "10",
						transform: "rotate(-24 50 54)",
						fill: "none",
						stroke: "#a3e635",
						strokeWidth: "2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "50",
						cy: "54",
						rx: "28",
						ry: "10",
						transform: "rotate(24 50 54)",
						fill: "none",
						stroke: "#38bdf8",
						strokeWidth: "2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "42",
						cy: "50",
						r: "4",
						fill: "#d9f99d"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "58",
						cy: "50",
						r: "4",
						fill: "#d9f99d"
					})
				] }),
				emblemType === "omniscience" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M 22 36 L 32 14 L 50 28 L 68 14 L 78 36 L 74 74 L 50 86 L 26 74 Z",
						fill: "#18181b",
						stroke: "#fbbf24",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "40",
						cy: "50",
						r: "5",
						fill: "#fb7185"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "60",
						cy: "50",
						r: "5",
						fill: "#fb7185"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						points: "50,36 55,44 50,52 45,44",
						fill: "#fbbf24"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M 38 66 L 50 61 L 62 66",
						stroke: "#fb7185",
						strokeWidth: "3",
						fill: "none",
						strokeLinecap: "round"
					})
				] })
			]
		})
	});
};
var BossBattleArenaStage = ({ heroName, boss, bossHp, heroHp, maxHeroHp, bossCombo, hitFlash, shieldActive, lastFloatingText, lastDamageKey }) => {
	const enraged = bossHp > 0 && bossHp <= 50;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "relative rounded-2xl border border-indigo-400/25 bg-[#090F24]/85 px-4 py-4 sm:px-6 overflow-hidden",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-3 items-center gap-3 relative z-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `flex items-center gap-3 ${hitFlash === "good" ? "ss-hero-lunge" : hitFlash === "bad" ? "ss-shake" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `rounded-2xl p-1.5 bg-sky-500/15 border ${shieldActive ? "border-sky-400 ring-2 ring-sky-400/50" : "border-sky-400/35"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ViggiMascot, {
								size: 52,
								mood: hitFlash === "good" ? "sprint" : bossCombo >= 2 ? "competitive" : "guiding"
							})
						}), shieldActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							title: "Aegis Shield Active",
							className: "absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-sky-500 text-white flex items-center justify-center shadow-md",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-3.5 h-3.5" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hidden sm:block min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-bold text-white truncate",
							children: [heroName, " + Viggi"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-sky-300 tabular-nums",
							children: [
								heroHp,
								"/",
								maxHeroHp,
								" Hearts"
							]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex flex-col items-center justify-center min-h-[56px]",
					children: [
						hitFlash === "good" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ss-slash-wave pointer-events-none flex items-center gap-1 text-amber-300 font-bold text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-4 h-4 fill-amber-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-1 w-14 rounded-full bg-gradient-to-r from-sky-400 via-amber-300 to-rose-400" })]
						}, `slash_${lastDamageKey}`),
						enraged ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1 rounded-lg border border-rose-400/45 bg-rose-500/20 px-2.5 py-1 text-[11px] font-bold text-rose-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-3.5 h-3.5 text-rose-300" }), "Phase 2 Enraged"]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] font-bold uppercase tracking-widest text-indigo-300",
							children: "VS Arena Clash"
						}),
						bossCombo >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1 inline-flex items-center gap-1 rounded-lg bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[11px] font-bold text-amber-200 tabular-nums ss-combo-flare",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3 h-3" }),
								"Combo x",
								Math.min(4, 1 + Math.floor(bossCombo / 2))
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex items-center justify-end gap-3",
					children: [
						lastFloatingText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `ss-float-popup pointer-events-none absolute -top-2 right-4 z-20 rounded-lg px-2.5 py-1 text-xs font-extrabold shadow-lg tabular-nums ${hitFlash === "good" ? "bg-emerald-500 text-slate-950" : "bg-rose-600 text-white"}`,
							children: lastFloatingText
						}, `float_${lastDamageKey}`),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden sm:block text-right min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-bold text-white truncate",
								children: boss.bossName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-rose-300 truncate",
								children: [boss.difficulty, " Guardian"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossSpriteAvatar, {
							emblemType: boss.emblemType || "numerion",
							size: 64,
							enraged,
							hitReact: hitFlash === "good",
							idleAnimate: hitFlash !== "good"
						})
					]
				})
			]
		})
	});
};
var ConfettiBurstSvg = ({ active, yOffset = 18 }) => {
	if (!active) return null;
	const sparks = [
		{
			x: 95,
			y: yOffset,
			c: "#FBBF24"
		},
		{
			x: 165,
			y: yOffset + 12,
			c: "#34D399"
		},
		{
			x: 245,
			y: yOffset - 4,
			c: "#38BDF8"
		},
		{
			x: 350,
			y: yOffset + 6,
			c: "#F472B6"
		},
		{
			x: 430,
			y: yOffset - 6,
			c: "#FDE047"
		},
		{
			x: 510,
			y: yOffset + 10,
			c: "#A78BFA"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
		className: "ss-confetti-drop",
		children: sparks.map((s, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: s.x,
			cy: s.y,
			r: "3.5",
			fill: s.c
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: s.x + 12,
			y: s.y + 8,
			width: "5",
			height: "5",
			rx: "1",
			fill: s.c,
			transform: `rotate(30 ${s.x + 12} ${s.y + 8})`
		})] }, idx))
	});
};
var TeamCrestBadge = ({ sport, teamId, size = 24 }) => {
	const team = findSportTeam(sport, teamId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 36 36",
		className: "shrink-0",
		"aria-label": `${team.name} crest`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M6 5 H30 V19 C30 26 24 31 18 33 C12 31 6 26 6 19 Z",
				fill: team.primaryColor,
				stroke: team.accentColor,
				strokeWidth: "2.2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M6 16 H30",
				stroke: team.secondaryColor,
				strokeWidth: "4",
				strokeOpacity: "0.65"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "18",
				y: "22",
				textAnchor: "middle",
				fill: team.primaryColor === "#F8FAFC" || team.primaryColor === "#FACC15" || team.primaryColor === "#EAB308" ? "#0F172A" : "#FFFFFF",
				fontSize: "8.5",
				fontWeight: "900",
				fontFamily: "monospace",
				children: team.shortCode
			})
		]
	});
};
var SportStarAvatar = ({ sport, starId, teamId, size = 40, className = "" }) => {
	const star = findSportStar(sport, starId);
	const team = findSportTeam(sport, teamId || star.defaultTeamId);
	const lightJersey = team.primaryColor === "#F8FAFC" || team.primaryColor === "#FACC15" || team.primaryColor === "#EAB308";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 64 64",
		className: `shrink-0 ${className}`,
		role: "img",
		"aria-label": `${star.name} (${team.shortCode})`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "32",
				r: "29",
				fill: "#0b1326",
				stroke: team.accentColor,
				strokeWidth: "2.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M15 56 C17 44 24 41 32 41 C40 41 47 44 49 56 Z",
				fill: team.primaryColor,
				stroke: team.accentColor,
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "32",
				y: "53",
				textAnchor: "middle",
				fill: lightJersey ? "#0F172A" : "#FFFFFF",
				fontSize: "10",
				fontWeight: "900",
				fontFamily: "monospace",
				children: star.jerseyNumber
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "27",
				r: "10.5",
				fill: star.skinTone
			}),
			sport === "cricket" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M21 25 C21 15 43 15 43 25 Z",
				fill: team.primaryColor,
				stroke: team.accentColor,
				strokeWidth: "1.4"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: star.styleVariant === "power" ? "M21 24 L25 14 L30 18 L34 13 L39 18 L43 16 L42 25 C38 21 26 21 21 24 Z" : "M21 25 C21 15 42 15 43 24 C38 20 26 20 21 25 Z",
				fill: star.hairColor
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "28.5",
				cy: "26",
				r: "1.4",
				fill: "#0F172A"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "35.5",
				cy: "26",
				r: "1.4",
				fill: "#0F172A"
			})
		]
	});
};
var CricketPitchStage = ({ lastShotFx, animKey, selectedShot, star, teamId }) => {
	const starProfile = findSportStar("cricket", star);
	const team = findSportTeam("cricket", teamId || starProfile.defaultTeamId);
	const isSix = lastShotFx === "hit6";
	const isFour = lastShotFx === "hit4";
	const isTwo = lastShotFx === "hit2";
	const isOut = lastShotFx === "out";
	const isHit = isSix || isFour || isTwo;
	const isPower = starProfile.styleVariant === "power";
	const lightJersey = team.primaryColor === "#F8FAFC" || team.primaryColor === "#FACC15" || team.primaryColor === "#EAB308";
	const popHeadline = isSix ? `${starProfile.celebrationShout} +6!` : isFour ? `${starProfile.shortLabel} BOUNDARY +4!` : `${starProfile.shortLabel} +2 RUNS!`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative overflow-hidden rounded-xl border border-emerald-500/25 bg-[#041410] p-2",
		children: [
			isHit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ss-float-popup pointer-events-none absolute right-5 top-2.5 z-20 rounded-lg bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950 shadow-md tabular-nums",
				children: popHeadline
			}, `cric_pop_${animKey}`),
			isOut && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ss-float-popup pointer-events-none absolute left-1/2 -translate-x-1/2 top-2.5 z-20 rounded-lg bg-rose-600 px-3 py-1 text-xs font-extrabold text-white shadow-md",
				children: "TIMBER! CLEAN BOWLED!"
			}, `cric_out_${animKey}`),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 600 154",
				className: "w-full h-36 sm:h-40",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						points: "40,0 190,145 0,145",
						fill: "rgba(56, 189, 248, 0.08)",
						className: "ss-floodlight-pulse"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						points: "560,0 600,145 410,145",
						fill: "rgba(251, 191, 36, 0.08)",
						className: "ss-floodlight-pulse"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "300",
						cy: "78",
						rx: "286",
						ry: "64",
						fill: "rgba(16, 185, 129, 0.14)",
						stroke: "rgba(52, 211, 153, 0.35)",
						strokeWidth: "2",
						strokeDasharray: "8 6"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "185",
						y: "52",
						width: "240",
						height: "52",
						rx: "6",
						fill: "rgba(217, 119, 6, 0.25)",
						stroke: "rgba(251, 191, 36, 0.45)",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: "226",
						y1: "54",
						x2: "226",
						y2: "102",
						stroke: "rgba(248,250,252,0.5)",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: "382",
						y1: "54",
						x2: "382",
						y2: "102",
						stroke: "rgba(248,250,252,0.5)",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						transform: "translate(170, 78)",
						className: lastShotFx === "idle" ? "ss-runner-stride" : "ss-bowler-runup",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "0",
								cy: "-20",
								r: "6",
								fill: "#E2E8F0"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "-6",
								y: "-13",
								width: "12",
								height: "16",
								rx: "4",
								fill: "#F43F5E"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "-2",
								y1: "3",
								x2: "-6",
								y2: "14",
								stroke: "#E2E8F0",
								strokeWidth: "3",
								strokeLinecap: "round"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "3",
								y1: "3",
								x2: "8",
								y2: "14",
								stroke: "#E2E8F0",
								strokeWidth: "3",
								strokeLinecap: "round"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "5",
								y1: "-10",
								x2: "14",
								y2: "-22",
								stroke: "#FDE047",
								strokeWidth: "3",
								strokeLinecap: "round"
							})
						]
					}, `bowler_${animKey}_${lastShotFx}`),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						stroke: "#F8FAFC",
						strokeWidth: "2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "196",
								y1: "66",
								x2: "196",
								y2: "90"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "201",
								y1: "66",
								x2: "201",
								y2: "90"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "206",
								y1: "66",
								x2: "206",
								y2: "90"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						stroke: isOut ? "#FB7185" : "#F8FAFC",
						strokeWidth: "2.5",
						className: isOut ? "ss-wicket-shatter" : "",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "406",
								y1: "66",
								x2: isOut ? 393 : 406,
								y2: "90"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "411",
								y1: "66",
								x2: "411",
								y2: "90"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "416",
								y1: "66",
								x2: isOut ? 430 : 416,
								y2: "90"
							}),
							isOut && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "396",
								y1: "50",
								x2: "408",
								y2: "42",
								stroke: "#FBBF24",
								strokeWidth: "2.5"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "418",
								y1: "44",
								x2: "432",
								y2: "52",
								stroke: "#FBBF24",
								strokeWidth: "2.5"
							})] })
						]
					}, `stumps_${animKey}_${isOut}`),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						transform: "translate(364, 76)",
						className: isOut ? "ss-shake" : isHit ? isPower ? "ss-helicopter-swing" : "ss-vk-coverdrive" : "ss-boss-idle",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "-8",
								y: "8",
								width: "6.5",
								height: "16",
								rx: "2.5",
								fill: "#F8FAFC",
								stroke: team.primaryColor,
								strokeWidth: "1"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "1.5",
								y: "8",
								width: "6.5",
								height: "16",
								rx: "2.5",
								fill: "#F8FAFC",
								stroke: team.primaryColor,
								strokeWidth: "1"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "-10",
								y: "-12",
								width: "20",
								height: "22",
								rx: "5",
								fill: team.primaryColor,
								stroke: team.accentColor,
								strokeWidth: "1.5"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								x: "0",
								y: "3",
								textAnchor: "middle",
								fill: lightJersey ? "#0F172A" : "#FFFFFF",
								fontSize: "9.5",
								fontWeight: "900",
								fontFamily: "monospace",
								children: starProfile.jerseyNumber
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "0",
								cy: "-21",
								r: "8",
								fill: team.primaryColor,
								stroke: team.accentColor,
								strokeWidth: "1.3"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M-7 -20 H4",
								stroke: "#E2E8F0",
								strokeWidth: "1.6",
								strokeLinecap: "round"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								transform: isHit && isPower ? "rotate(-118 -8 -4)" : isHit ? "rotate(-55 -8 -4)" : "rotate(18 -8 -4)",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "-15",
									y: "-26",
									width: "5.5",
									height: "22",
									rx: "2",
									fill: "#FDE68A",
									stroke: "#B45309",
									strokeWidth: "1.2"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "-13.5",
									y: "-6",
									width: "2.5",
									height: "9",
									rx: "1",
									fill: "#0F172A"
								})]
							}),
							isHit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: isPower ? "M -28 -26 A 26 26 0 1 1 22 -24" : "M -30 4 Q -14 -24 14 -26",
								fill: "none",
								stroke: team.accentColor,
								strokeWidth: "2.5",
								strokeDasharray: "6 4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "-32",
								y: "27",
								width: "64",
								height: "14",
								rx: "4",
								fill: "rgba(15,23,42,0.92)",
								stroke: team.accentColor,
								strokeWidth: "1"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
								x: "0",
								y: "37",
								textAnchor: "middle",
								fill: "#FFFFFF",
								fontSize: "8",
								fontWeight: "bold",
								children: [
									team.shortCode,
									" · ",
									starProfile.shortLabel
								]
							})
						]
					}, `bat_${star}_${team.id}_${animKey}_${lastShotFx}`),
					lastShotFx === "idle" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: "ss-boss-idle",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "242",
							cy: "78",
							r: "5.5",
							fill: "#F43F5E",
							stroke: "#FFFFFF",
							strokeWidth: "1"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
							x: "284",
							y: "34",
							textAnchor: "middle",
							fill: "#cbd5e1",
							fontSize: "11",
							fontWeight: "600",
							children: [
								starProfile.name,
								" (",
								team.shortCode,
								") · ",
								selectedShot === 6 ? `${starProfile.signatureMove} Ready` : selectedShot === 4 ? "Boundary Shot Ready" : "Quick Sprint 2 Ready"
							]
						})]
					}),
					isSix && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: "ss-ball-flight",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M 350 72 Q 208 -14 58 24",
							stroke: "#FBBF24",
							strokeWidth: "3.5",
							fill: "none",
							className: "ss-path-draw"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "58",
							cy: "24",
							r: "9",
							fill: "#FBBF24",
							stroke: "#FFFFFF",
							strokeWidth: "2"
						})]
					}, `hit6_${animKey}`),
					isFour && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: "ss-ball-flight",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M 350 72 Q 222 24 72 108",
							stroke: "#38BDF8",
							strokeWidth: "3.5",
							fill: "none",
							className: "ss-path-draw"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "72",
							cy: "108",
							r: "8",
							fill: "#38BDF8",
							stroke: "#FFFFFF",
							strokeWidth: "2"
						})]
					}, `hit4_${animKey}`),
					isTwo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: "ss-ball-flight",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M 350 72 Q 290 48 248 80",
							stroke: "#34D399",
							strokeWidth: "3",
							fill: "none",
							className: "ss-path-draw"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "248",
							cy: "80",
							r: "7",
							fill: "#34D399"
						})]
					}, `hit2_${animKey}`),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfettiBurstSvg, { active: isSix || isFour })
				]
			})
		]
	});
};
var FootballGoalStage = ({ zone, keeperDive, ballState, animKey, star, teamId }) => {
	const starProfile = findSportStar("football", star);
	const team = findSportTeam("football", teamId || starProfile.defaultTeamId);
	const activeDive = ballState === "ready" ? "center" : keeperDive;
	const keeperX = activeDive === "left" ? 195 : activeDive === "right" ? 405 : 300;
	const targetX = zone === "left" ? 185 : zone === "right" ? 415 : 300;
	const isPower = starProfile.styleVariant === "power" || starProfile.styleVariant === "acrobatic";
	const lightJersey = team.primaryColor === "#F8FAFC" || team.primaryColor === "#FACC15";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative overflow-hidden rounded-xl border border-sky-500/25 bg-[#041814] p-2",
		children: [
			ballState === "goal" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ss-float-popup pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 rounded-lg bg-emerald-400 px-3 py-1 text-xs font-extrabold text-slate-950 shadow-md",
				children: starProfile.celebrationShout
			}, `fb_goal_${animKey}`),
			ballState === "saved" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ss-float-popup pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 rounded-lg bg-rose-600 px-3 py-1 text-xs font-extrabold text-white shadow-md",
				children: "KEEPER SAVED!"
			}, `fb_save_${animKey}`),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 600 168",
				className: "w-full h-36 sm:h-40",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						points: "35,0 205,155 0,155",
						fill: "rgba(56, 189, 248, 0.08)",
						className: "ss-floodlight-pulse"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						points: "565,0 600,155 395,155",
						fill: "rgba(52, 211, 153, 0.08)",
						className: "ss-floodlight-pulse"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "0",
						y: "114",
						width: "600",
						height: "54",
						fill: "rgba(16, 185, 129, 0.25)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "300",
						cy: "142",
						rx: "140",
						ry: "18",
						fill: "none",
						stroke: "rgba(248,250,252,0.22)",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: ballState === "goal" ? "ss-net-ripple" : "",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "140",
								y: "14",
								width: "320",
								height: "100",
								fill: "rgba(15, 23, 42, 0.5)",
								stroke: "#F8FAFC",
								strokeWidth: "4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "204",
								y1: "14",
								x2: "204",
								y2: "114",
								stroke: "rgba(248, 250, 252, 0.16)",
								strokeDasharray: "3 3"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "252",
								y1: "14",
								x2: "252",
								y2: "114",
								stroke: "rgba(248, 250, 252, 0.24)",
								strokeDasharray: "4 4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "348",
								y1: "14",
								x2: "348",
								y2: "114",
								stroke: "rgba(248, 250, 252, 0.24)",
								strokeDasharray: "4 4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "396",
								y1: "14",
								x2: "396",
								y2: "114",
								stroke: "rgba(248, 250, 252, 0.16)",
								strokeDasharray: "3 3"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "140",
								y1: "64",
								x2: "460",
								y2: "64",
								stroke: "rgba(248, 250, 252, 0.14)",
								strokeDasharray: "3 3"
							})
						]
					}),
					ballState === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: targetX,
						cy: 38,
						r: "14",
						fill: "rgba(56, 189, 248, 0.22)",
						stroke: "#38BDF8",
						strokeWidth: "2",
						strokeDasharray: "4 3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						style: {
							transform: `translate(${keeperX}px, 78px) rotate(${activeDive === "left" ? -24 : activeDive === "right" ? 24 : 0}deg)`,
							transition: "transform 300ms cubic-bezier(0.22, 1, 0.36, 1)"
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "0",
								cy: "-16",
								r: "10",
								fill: "#FBBF24"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "-13",
								y: "-4",
								width: "26",
								height: "27",
								rx: "6",
								fill: "#F43F5E"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "-18",
								cy: "-8",
								r: "5",
								fill: "#34D399"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "18",
								cy: "-8",
								r: "5",
								fill: "#34D399"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						transform: "translate(238, 126)",
						className: ballState === "goal" ? isPower ? "ss-siuuu-jump" : "ss-messi-glide" : ballState === "saved" ? "ss-shake" : "ss-boss-idle",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "-5",
								y1: "8",
								x2: "-9",
								y2: "23",
								stroke: "#FFFFFF",
								strokeWidth: "4.5",
								strokeLinecap: "round"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "5",
								y1: "8",
								x2: ballState === "ready" ? 9 : 17,
								y2: ballState === "ready" ? 23 : 16,
								stroke: "#FFFFFF",
								strokeWidth: "4.5",
								strokeLinecap: "round"
							}),
							ballState === "goal" && isPower ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "-10",
								y1: "-8",
								x2: "-24",
								y2: "2",
								stroke: starProfile.skinTone,
								strokeWidth: "4",
								strokeLinecap: "round"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "10",
								y1: "-8",
								x2: "24",
								y2: "2",
								stroke: starProfile.skinTone,
								strokeWidth: "4",
								strokeLinecap: "round"
							})] }) : ballState === "goal" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "-10",
								y1: "-8",
								x2: "-16",
								y2: "-26",
								stroke: starProfile.skinTone,
								strokeWidth: "4",
								strokeLinecap: "round"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "10",
								y1: "-8",
								x2: "16",
								y2: "-26",
								stroke: starProfile.skinTone,
								strokeWidth: "4",
								strokeLinecap: "round"
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "-9",
								y1: "-8",
								x2: "-16",
								y2: "2",
								stroke: starProfile.skinTone,
								strokeWidth: "3.5",
								strokeLinecap: "round"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "9",
								y1: "-8",
								x2: "16",
								y2: "2",
								stroke: starProfile.skinTone,
								strokeWidth: "3.5",
								strokeLinecap: "round"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "-10",
								y: "-12",
								width: "20",
								height: "22",
								rx: "5",
								fill: team.primaryColor,
								stroke: team.accentColor,
								strokeWidth: "1.5"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								x: "0",
								y: "3",
								textAnchor: "middle",
								fill: lightJersey ? "#0F172A" : "#FFFFFF",
								fontSize: "9.5",
								fontWeight: "900",
								fontFamily: "monospace",
								children: starProfile.jerseyNumber
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "0",
								cy: "-21",
								r: "7.5",
								fill: starProfile.skinTone
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M-7 -23 L-4 -30 L0 -27 L4 -30 L7 -23 Z",
								fill: starProfile.hairColor
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "-38",
								y: "24",
								width: "76",
								height: "13",
								rx: "4",
								fill: "rgba(15,23,42,0.92)",
								stroke: team.accentColor,
								strokeWidth: "1"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
								x: "0",
								y: "33.5",
								textAnchor: "middle",
								fill: "#FFFFFF",
								fontSize: "7.5",
								fontWeight: "bold",
								children: [
									team.shortCode,
									" · ",
									starProfile.shortLabel.toUpperCase()
								]
							})
						]
					}, `fb_star_${star}_${team.id}_${animKey}_${ballState}`),
					ballState === "ready" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "300",
						cy: "136",
						r: "10",
						fill: "#FFFFFF",
						stroke: "#0F172A",
						strokeWidth: "2.5",
						className: "ss-boss-idle"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: "ss-ball-flight",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: `M 300 136 Q ${isPower ? 300 : zone === "left" ? 355 : 245} 72 ${targetX} 36`,
							stroke: ballState === "goal" ? team.accentColor : "#FB7185",
							strokeWidth: "3.5",
							fill: "none",
							className: "ss-path-draw"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: targetX,
							cy: 36,
							r: "11",
							fill: "#FFFFFF",
							stroke: ballState === "goal" ? "#10B981" : "#E11D48",
							strokeWidth: "3"
						})]
					}, `fb_shot_${animKey}`),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfettiBurstSvg, { active: ballState === "goal" })
				]
			})
		]
	});
};
var TrackRaceStage = ({ heroLabel, trackDistance, rival1, rival2, isHopping, animKey, star = "neeraj", teamId }) => {
	const starProfile = findSportStar("track", star);
	const team = findSportTeam("track", teamId || starProfile.defaultTeamId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-2xl border border-amber-500/25 bg-[#2A1318]/85 p-4 space-y-3",
		children: [
			{
				label: `${starProfile.shortLabel} (${team.shortCode}) · ${heroLabel}`,
				pct: trackDistance,
				bar: "bg-amber-400",
				text: "text-amber-300",
				isHero: true
			},
			{
				label: "Orbit Pacer AI",
				pct: rival1,
				bar: "bg-sky-400",
				text: "text-sky-300",
				isHero: false
			},
			{
				label: "Nebula Pacer AI",
				pct: rival2,
				bar: "bg-violet-400",
				text: "text-violet-300",
				isHero: false
			}
		].map((lane) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `font-semibold ${lane.text}`,
					children: lane.label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "tabular-nums text-slate-300",
					children: [lane.pct, "m / 100m"]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "h-7 rounded-full bg-slate-900/90 border border-slate-700/80 overflow-hidden relative flex items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `h-full rounded-full ${lane.bar} transition-all duration-300 opacity-85`,
						style: { width: `${Math.max(6, Math.min(100, lane.pct))}%` }
					}),
					[
						25,
						50,
						75
					].map((mark) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute top-0 bottom-0 w-0.5 bg-white/30",
						style: { left: `${mark}%` }
					}, mark)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `absolute flex items-center justify-center ${lane.isHero && isHopping ? "ss-hurdle-hop" : "ss-runner-stride"}`,
						style: {
							left: `calc(${Math.max(4, Math.min(93, lane.pct))}% - 12px)`,
							transition: "left 320ms cubic-bezier(0.22, 1, 0.36, 1)"
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							viewBox: "0 0 24 24",
							className: "w-6 h-6",
							"aria-hidden": "true",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "14",
								cy: "5",
								r: "3",
								fill: lane.isHero ? starProfile.skinTone : "#E2E8F0"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M12 8 L9 14 L5 20 M12 10 L17 14 L19 20",
								stroke: lane.isHero ? team.primaryColor : "#38BDF8",
								strokeWidth: "2.5",
								strokeLinecap: "round",
								fill: "none"
							})]
						})
					}, lane.isHero ? `hop_${animKey}` : void 0)
				]
			})]
		}, lane.label))
	});
};
var BasketballCourtStage = ({ arcState, shotChoice, animKey, star = "curry", teamId }) => {
	const starProfile = findSportStar("basketball", star);
	const team = findSportTeam("basketball", teamId || starProfile.defaultTeamId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative overflow-hidden rounded-xl border border-orange-500/25 bg-[#1B100A] p-2",
		children: [
			arcState === "swish" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-float-popup pointer-events-none absolute right-8 top-3 z-20 rounded-lg bg-emerald-400 px-2.5 py-1 text-xs font-extrabold text-slate-950 shadow-md tabular-nums",
				children: [
					starProfile.celebrationShout,
					" +",
					shotChoice,
					"!"
				]
			}, `bb_swish_${animKey}`),
			arcState === "rimout" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ss-float-popup pointer-events-none absolute right-8 top-3 z-20 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-extrabold text-white shadow-md",
				children: "RIMMED OUT!"
			}, `bb_miss_${animKey}`),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 600 148",
				className: "w-full h-32 sm:h-36",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "20",
						y: "118",
						width: "560",
						height: "10",
						rx: "4",
						fill: "rgba(251,146,60,0.3)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "495",
						y: "18",
						width: "12",
						height: "58",
						rx: "2",
						fill: "#F8FAFC"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: "454",
						y1: "50",
						x2: "495",
						y2: "50",
						stroke: "#FB923C",
						strokeWidth: "5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M 458 50 L 464 74 L 486 74 L 491 50",
						fill: "none",
						stroke: "rgba(248,250,252,0.8)",
						strokeWidth: "2",
						className: arcState === "swish" ? "ss-net-ripple" : ""
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						transform: `translate(${shotChoice === 3 ? 105 : 225}, 96)`,
						className: arcState === "swish" ? "ss-dunk-leap" : arcState === "rimout" ? "ss-shake" : "ss-boss-idle",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "-5",
								y1: "8",
								x2: "-8",
								y2: "22",
								stroke: "#FFFFFF",
								strokeWidth: "4",
								strokeLinecap: "round"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "5",
								y1: "8",
								x2: "8",
								y2: "22",
								stroke: "#FFFFFF",
								strokeWidth: "4",
								strokeLinecap: "round"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "-9",
								y: "-12",
								width: "18",
								height: "21",
								rx: "4",
								fill: team.primaryColor,
								stroke: team.accentColor,
								strokeWidth: "1.5"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								x: "0",
								y: "3",
								textAnchor: "middle",
								fill: "#FFFFFF",
								fontSize: "9",
								fontWeight: "900",
								fontFamily: "monospace",
								children: starProfile.jerseyNumber
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "0",
								cy: "-21",
								r: "7.5",
								fill: starProfile.skinTone
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "-32",
								y: "-36",
								width: "64",
								height: "12",
								rx: "4",
								fill: "rgba(15,23,42,0.88)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
								x: "0",
								y: "-27",
								textAnchor: "middle",
								fill: "#FDE047",
								fontSize: "7.5",
								fontWeight: "bold",
								children: [
									team.shortCode,
									" · ",
									starProfile.shortLabel
								]
							})
						]
					}, `bb_player_${star}_${team.id}_${animKey}_${arcState}`),
					arcState === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: shotChoice === 3 ? 132 : 252,
						cy: "92",
						r: "11",
						fill: "#F97316",
						stroke: "#7C2D12",
						strokeWidth: "2",
						className: "ss-boss-idle"
					}),
					arcState === "swish" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: "ss-ball-flight",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: `M ${shotChoice === 3 ? 125 : 245} 78 Q 290 -8 474 54`,
							stroke: "#34D399",
							strokeWidth: "3.5",
							strokeDasharray: "6 4",
							fill: "none",
							className: "ss-path-draw"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "474",
							cy: "58",
							r: "11",
							fill: "#F97316",
							stroke: "#34D399",
							strokeWidth: "3"
						})]
					}, `swish_${animKey}`),
					arcState === "rimout" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: "ss-shake",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M 140 86 Q 310 12 454 46",
							stroke: "#FB7185",
							strokeWidth: "3",
							strokeDasharray: "5 4",
							fill: "none"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "430",
							cy: "72",
							r: "11",
							fill: "#F97316",
							stroke: "#FB7185",
							strokeWidth: "3"
						})]
					}, `rim_${animKey}`),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfettiBurstSvg, { active: arcState === "swish" })
				]
			})
		]
	});
};
var BadmintonCourtStage = ({ shuttleFx, shotPts, animKey, star = "sindhu", teamId }) => {
	const starProfile = findSportStar("badminton", star);
	const team = findSportTeam("badminton", teamId || starProfile.defaultTeamId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative overflow-hidden rounded-xl border border-teal-500/25 bg-[#041815] p-2",
		children: [shuttleFx === "winner" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ss-float-popup pointer-events-none absolute right-8 top-3 z-20 rounded-lg bg-teal-400 px-2.5 py-1 text-xs font-extrabold text-slate-950 shadow-md tabular-nums",
			children: [
				starProfile.celebrationShout,
				" +",
				shotPts,
				"!"
			]
		}, `bad_win_${animKey}`), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 600 132",
			className: "w-full h-28 sm:h-32",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "40",
					y: "24",
					width: "520",
					height: "84",
					fill: "rgba(20,184,166,0.12)",
					stroke: "#2DD4BF",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "300",
					y1: "16",
					x2: "300",
					y2: "112",
					stroke: "#F8FAFC",
					strokeWidth: "3",
					strokeDasharray: "4 3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					transform: "translate(125, 72)",
					className: shuttleFx === "winner" ? "ss-smash-leap" : shuttleFx === "fault" ? "ss-shake" : "ss-boss-idle",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "-8",
							y: "-12",
							width: "16",
							height: "19",
							rx: "4",
							fill: team.primaryColor,
							stroke: team.accentColor,
							strokeWidth: "1.4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "0",
							y: "1",
							textAnchor: "middle",
							fill: "#FFFFFF",
							fontSize: "8.5",
							fontWeight: "900",
							fontFamily: "monospace",
							children: starProfile.jerseyNumber
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "0",
							cy: "-19",
							r: "6.5",
							fill: starProfile.skinTone
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "10",
							y1: "-8",
							x2: "24",
							y2: "-24",
							stroke: "#E2E8F0",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "28",
							cy: "-28",
							rx: "6",
							ry: "9",
							transform: "rotate(35 28 -28)",
							fill: "none",
							stroke: "#34D399",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
							x: "0",
							y: "22",
							textAnchor: "middle",
							fill: "#99F6E4",
							fontSize: "8",
							fontWeight: "bold",
							children: [
								team.shortCode,
								" · ",
								starProfile.shortLabel
							]
						})
					]
				}, `bad_player_${star}_${team.id}_${animKey}_${shuttleFx}`),
				shuttleFx === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "165",
					cy: "52",
					r: "7",
					fill: "#FDE047",
					className: "ss-boss-idle"
				}),
				shuttleFx === "winner" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					className: "ss-ball-flight",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M 155 44 Q 300 4 495 76",
							stroke: "#34D399",
							strokeWidth: "3.5",
							strokeDasharray: "5 4",
							fill: "none",
							className: "ss-path-draw"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
							points: "488,72 502,76 492,84",
							fill: "#F8FAFC"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "497",
							cy: "76",
							r: "5",
							fill: "#FDE047",
							stroke: "#34D399",
							strokeWidth: "2"
						})
					]
				}, `bwin_${animKey}`),
				shuttleFx === "fault" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					className: "ss-shake",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M 155 56 Q 240 28 292 54",
						stroke: "#FB7185",
						strokeWidth: "3",
						strokeDasharray: "4 4",
						fill: "none"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "292",
						cy: "54",
						r: "7",
						fill: "#FB7185"
					})]
				}, `bflt_${animKey}`),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfettiBurstSvg, { active: shuttleFx === "winner" })
			]
		})]
	});
};
var CinemaReelVisualizer = ({ reelNum, totalReels, boxOfficeCr, targetCr, conceptTag }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "rounded-2xl border border-fuchsia-500/25 bg-[#16081D]/90 p-4 space-y-3",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 80 40",
				className: "w-16 h-8 shrink-0",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					className: "ss-reel-spin",
					style: { transformOrigin: "20px 20px" },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "20",
							cy: "20",
							r: "14",
							fill: "#2e1065",
							stroke: "#e879f9",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "20",
							cy: "12",
							r: "3",
							fill: "#f0abfc"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "20",
							cy: "28",
							r: "3",
							fill: "#f0abfc"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "12",
							cy: "20",
							r: "3",
							fill: "#f0abfc"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "28",
							cy: "20",
							r: "3",
							fill: "#f0abfc"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					className: "ss-reel-spin",
					style: { transformOrigin: "54px 20px" },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "54",
							cy: "20",
							r: "14",
							fill: "#2e1065",
							stroke: "#f472b6",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "54",
							cy: "12",
							r: "3",
							fill: "#fbcfe8"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "54",
							cy: "28",
							r: "3",
							fill: "#fbcfe8"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "46",
							cy: "20",
							r: "3",
							fill: "#fbcfe8"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "62",
							cy: "20",
							r: "3",
							fill: "#fbcfe8"
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-xs text-fuchsia-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "font-bold",
					children: [
						"Scene Reel ",
						reelNum,
						" of ",
						totalReels
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-fuchsia-300/80",
					children: conceptTag
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "text-xs font-bold text-amber-300 tabular-nums",
			children: [Math.min(100, Math.round(boxOfficeCr / targetCr * 100)), "% Target"]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-3 rounded-full bg-slate-900 border border-slate-700 overflow-hidden",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-full rounded-full bg-gradient-to-r from-fuchsia-500 via-pink-500 to-amber-400 transition-all duration-300",
			style: { width: `${Math.min(100, boxOfficeCr / targetCr * 100)}%` }
		})
	})]
});
var EscapeVaultStage = ({ digits, activeDialIdx, alarmStrikes, maxStrikes, unlocked }) => {
	const solvedCount = digits.filter((d) => d !== null).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-amber-500/30 bg-gradient-to-br from-slate-950 via-[#0f172a] to-[#1e1b4b] p-4 sm:p-5 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-bold text-amber-300 tracking-wide uppercase",
				children: unlocked ? "Vault Steel Bolts Retracted — Unlocked!" : `Security Lock ${solvedCount} / 4 Digits Cracked`
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "font-semibold text-rose-300 tabular-nums",
				children: [
					"Alarm Strikes: ",
					alarmStrikes,
					" / ",
					maxStrikes
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 md:grid-cols-12 gap-4 items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "md:col-span-4 flex justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 140 140",
					className: "w-28 h-28 sm:w-32 sm:h-32",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "12",
							y: "12",
							width: "116",
							height: "116",
							rx: "18",
							fill: "#0f172a",
							stroke: unlocked ? "#34d399" : "#f59e0b",
							strokeWidth: "3.5"
						}),
						[
							32,
							54,
							86,
							108
						].map((yPos, i) => {
							const boltOpen = digits[i] !== null;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: boltOpen ? 6 : 16,
								y: yPos - 4,
								width: "18",
								height: "8",
								rx: "3",
								fill: boltOpen ? "#34d399" : "#94a3b8",
								className: "transition-all duration-300"
							}, yPos);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							className: "transition-transform duration-500",
							style: {
								transformOrigin: "76px 70px",
								transform: `rotate(${solvedCount * 90}deg)`
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "76",
									cy: "70",
									r: "34",
									fill: "#1e293b",
									stroke: unlocked ? "#34d399" : "#fbbf24",
									strokeWidth: "3"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "76",
									y1: "36",
									x2: "76",
									y2: "104",
									stroke: "#64748b",
									strokeWidth: "3"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "42",
									y1: "70",
									x2: "110",
									y2: "70",
									stroke: "#64748b",
									strokeWidth: "3"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "76",
									cy: "70",
									r: "11",
									fill: unlocked ? "#10b981" : "#f59e0b"
								})
							]
						})
					]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "md:col-span-8 grid grid-cols-4 gap-2 sm:gap-3",
				children: digits.map((val, idx) => {
					const isActive = idx === activeDialIdx && !unlocked;
					const isLocked = val !== null;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-xl border p-3 text-center transition-all ${isLocked ? "border-emerald-400 bg-emerald-500/15 shadow-[0_0_16px_-4px_rgba(16,185,129,0.5)]" : isActive ? "border-amber-400 bg-amber-500/15 ring-2 ring-amber-400/30" : "border-slate-700 bg-slate-900/80"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[10px] font-semibold uppercase tracking-wider text-slate-400",
								children: ["Dial ", idx + 1]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-display text-3xl sm:text-4xl font-extrabold tabular-nums mt-1 text-white",
								children: val !== null ? val : isActive ? "?" : "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] font-semibold mt-1 text-emerald-300",
								children: isLocked ? "Cracked" : isActive ? "Active" : "Locked"
							})
						]
					}, idx);
				})
			})]
		})]
	});
};
var ScrambleRocketStage = ({ solvedCount, targetSolved, combo, boostFx }) => {
	const pct = Math.min(100, Math.round(solvedCount / Math.max(1, targetSolved) * 100));
	const altitudeMeters = solvedCount * 400;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-[#060b1e] via-[#0f172a] to-[#1e1b4b] p-4 space-y-3 overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "font-bold text-sky-300",
				children: [
					"Orbital Altitude: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "tabular-nums text-white",
						children: [altitudeMeters, "m"]
					}),
					" / ",
					targetSolved * 400,
					"m"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "font-semibold text-amber-300 tabular-nums",
				children: ["Streak Boost: x", Math.max(1, combo)]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative h-14 rounded-xl bg-slate-950/90 border border-slate-800 overflow-hidden flex items-center px-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-600/25 via-sky-500/25 to-emerald-400/25 transition-all duration-500",
					style: { width: `${Math.max(6, pct)}%` }
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `relative z-10 transition-all duration-500 flex items-center ${boostFx ? "scale-110" : ""}`,
					style: { marginLeft: `calc(${Math.min(86, Math.max(2, pct * .86))}%)` },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						viewBox: "0 0 60 32",
						className: "w-12 h-7",
						"aria-hidden": "true",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
								points: "4,16 16,11 16,21",
								fill: combo >= 2 ? "#fbbf24" : "#38bdf8"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M 16 10 H 42 L 56 16 L 42 22 H 16 Z",
								fill: "#f8fafc",
								stroke: "#38bdf8",
								strokeWidth: "1.5"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "34",
								cy: "16",
								r: "3.5",
								fill: "#6366f1"
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "ml-auto text-[10px] font-bold text-emerald-300 pr-1 z-10",
					children: "ORBIT"
				})
			]
		})]
	});
};
var HOTSEAT_LADDER_RUNGS = [
	{
		rung: 1,
		ptsLabel: "1,000",
		tier: "Easy",
		xpTotal: 10,
		coinsTotal: 8
	},
	{
		rung: 2,
		ptsLabel: "2,500",
		tier: "Easy",
		xpTotal: 14,
		coinsTotal: 10
	},
	{
		rung: 3,
		ptsLabel: "5,000",
		tier: "Easy",
		xpTotal: 18,
		coinsTotal: 14
	},
	{
		rung: 4,
		ptsLabel: "10,000",
		tier: "Medium",
		safeHaven: true,
		xpTotal: 25,
		coinsTotal: 18
	},
	{
		rung: 5,
		ptsLabel: "25,000",
		tier: "Medium",
		xpTotal: 32,
		coinsTotal: 24
	},
	{
		rung: 6,
		ptsLabel: "50,000",
		tier: "Medium",
		xpTotal: 42,
		coinsTotal: 32
	},
	{
		rung: 7,
		ptsLabel: "75,000",
		tier: "Hard",
		xpTotal: 52,
		coinsTotal: 40
	},
	{
		rung: 8,
		ptsLabel: "1,00,000",
		tier: "Hard",
		xpTotal: 65,
		coinsTotal: 50
	}
];
var MillionaireHotSeatStage = ({ currentRungIdx, status, animKey }) => {
	const activeRung = HOTSEAT_LADDER_RUNGS[Math.min(currentRungIdx, HOTSEAT_LADDER_RUNGS.length - 1)];
	const passedCount = status === "won" ? HOTSEAT_LADDER_RUNGS.length : currentRungIdx;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-amber-500/35 bg-gradient-to-b from-[#0a0f2c] via-[#091230] to-[#050814] p-4 space-y-3 relative overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 600 96",
			className: "w-full h-20 sm:h-24",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: "hotseatBeam",
					x1: "0",
					y1: "0",
					x2: "0",
					y2: "1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0%",
						stopColor: status === "locked_bad" ? "#fb7185" : "#fbbf24",
						stopOpacity: "0.34"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "100%",
						stopColor: "#0f172a",
						stopOpacity: "0"
					})]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: "140,0 245,96 75,96",
					fill: "url(#hotseatBeam)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: "460,0 525,96 355,96",
					fill: "url(#hotseatBeam)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: "300,0 385,96 215,96",
					fill: "url(#hotseatBeam)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "300",
					cy: "82",
					rx: "125",
					ry: "10",
					fill: status === "locked_good" || status === "won" ? "rgba(52,211,153,0.28)" : "rgba(251,191,36,0.22)",
					stroke: status === "locked_bad" ? "#fb7185" : "#fbbf24",
					strokeWidth: "1.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					transform: "translate(300, 52)",
					className: status === "locked_good" || status === "won" ? "ss-pop" : status === "locked_bad" ? "ss-shake" : "ss-boss-idle",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M -22 18 L 22 18 L 16 0 L -16 0 Z",
							fill: "#1e293b",
							stroke: "#fbbf24",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "0",
							cy: "-14",
							r: "11",
							fill: "#f59e0b",
							stroke: "#fef3c7",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
							x: "0",
							y: "-10",
							textAnchor: "middle",
							fill: "#0f172a",
							fontSize: "10",
							fontWeight: "900",
							fontFamily: "monospace",
							children: ["#", activeRung.rung]
						})
					]
				}, `hs_chair_${animKey}_${status}`),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfettiBurstSvg, { active: status === "locked_good" || status === "won" })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-4 sm:grid-cols-8 gap-1.5",
			children: HOTSEAT_LADDER_RUNGS.map((item, idx) => {
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `rounded-lg border px-2 py-1.5 text-center transition-all tabular-nums ${idx === currentRungIdx && status !== "won" ? "border-amber-400 bg-amber-500/25 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.35)]" : idx < passedCount ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200" : item.safeHaven ? "border-sky-400/45 bg-sky-500/10 text-sky-200" : "border-slate-700/80 bg-slate-900/70 text-slate-400"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-[9px] font-semibold uppercase tracking-wide flex items-center justify-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Q", item.rung] }), item.safeHaven && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sky-300",
							children: "· Safe"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-extrabold text-white mt-0.5",
						children: item.ptsLabel
					})]
				}, item.rung);
			})
		})]
	});
};
export { findSportTeam as _, CinemaReelVisualizer as a, FootballGoalStage as c, ScrambleRocketStage as d, SportStarAvatar as f, findSportStar as g, buildTournamentBracket as h, BossSpriteAvatar as i, HOTSEAT_LADDER_RUNGS as l, TrackRaceStage as m, BasketballCourtStage as n, CricketPitchStage as o, TeamCrestBadge as p, BossBattleArenaStage as r, EscapeVaultStage as s, BadmintonCourtStage as t, MillionaireHotSeatStage as u, getStarsForSport as v, getTeamsForSport as y };
