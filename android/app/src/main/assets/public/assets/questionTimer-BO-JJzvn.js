// src/lib/questionTimer.ts
/**
* Returns the per-question timer budget (in seconds) inside the Game Arena
* strictly scaled to question / encounter difficulty:
*  - Easy / Scout / Basic Practice -> 20s
*  - Medium / Challenger / Board Standard -> 30s
*  - Hard / Legend / Competitive -> 45s
*/
function getArenaQuestionSeconds(difficulty) {
	const norm = (difficulty || "").toLowerCase();
	if (norm.includes("hard") || norm.includes("legend") || norm.includes("comp")) return 45;
	if (norm.includes("easy") || norm.includes("scout") || norm.includes("basic")) return 20;
	return 30;
}
function getArenaDifficultyLabel(difficulty) {
	const norm = (difficulty || "").toLowerCase();
	if (norm.includes("hard") || norm.includes("legend") || norm.includes("comp")) return "Hard";
	if (norm.includes("easy") || norm.includes("scout") || norm.includes("basic")) return "Easy";
	return "Medium";
}
/**
* Computes per-question difficulty label inside Exams & Quizzes
* combining exam difficulty & individual question type/marks.
*/
function getQuestionDifficultyLabel(examDifficulty, qType, marks = 1) {
	const typeNorm = (qType || "mcq").toLowerCase();
	const diffNorm = (examDifficulty || "Board Standard").toLowerCase();
	if (typeNorm === "long" || typeNorm === "application" || typeNorm === "critical_thinking" || marks >= 4 || diffNorm.includes("comp") && typeNorm !== "true_false") return "Hard";
	if (diffNorm.includes("basic") && (typeNorm === "mcq" || typeNorm === "true_false" || typeNorm === "fill_blank") && marks <= 1) return "Easy";
	if (typeNorm === "true_false" && !diffNorm.includes("comp")) return "Easy";
	return "Medium";
}
/**
* Computes recommended per-question countdown seconds in Exams
* scaled cleanly by question difficulty and answer length format.
*/
function getExamQuestionSeconds(examDifficulty, qType, marks = 1) {
	const typeNorm = (qType || "mcq").toLowerCase();
	const tier = getQuestionDifficultyLabel(examDifficulty, qType, marks);
	if (typeNorm === "long" || typeNorm === "application" || typeNorm === "critical_thinking" || marks >= 4) return tier === "Hard" ? 120 : tier === "Medium" ? 90 : 60;
	if (typeNorm === "short" || typeNorm === "numerical" || marks >= 2) return tier === "Hard" ? 60 : tier === "Medium" ? 45 : 35;
	return tier === "Hard" ? 45 : tier === "Medium" ? 30 : 20;
}
function formatShortSeconds(seconds) {
	const safe = Math.max(0, Math.round(seconds));
	if (safe < 60) return `${safe}s`;
	return `${Math.floor(safe / 60)}:${(safe % 60).toString().padStart(2, "0")}`;
}
export { getQuestionDifficultyLabel as a, getExamQuestionSeconds as i, getArenaDifficultyLabel as n, getArenaQuestionSeconds as r, formatShortSeconds as t };
