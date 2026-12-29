import "./rolldown-runtime-IU03mCrw.js";
import { Mr as require_react, l as require_jsx_runtime } from "./vendor-ui-BomUguzy.js";
import { St as EDUCATION_BOARDS } from "./index-5vbXhW2x.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var GROUPS = [
	"Andhra Pradesh & Telangana",
	"National & International",
	"Indian State Boards"
];
var BoardSelect = ({ value, onChange, className = "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm", ariaLabel = "Education Board" }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
		"aria-label": ariaLabel,
		value,
		onChange: (e) => onChange(e.target.value),
		className,
		children: GROUPS.map((groupName) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
			label: groupName,
			children: EDUCATION_BOARDS.filter((b) => b.group === groupName).map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: b.id,
				children: b.label
			}, b.id))
		}, groupName))
	});
};
export { BoardSelect as t };
