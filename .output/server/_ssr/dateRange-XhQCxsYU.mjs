import { r as __exportAll } from "../_runtime.mjs";
import { i as __exportAll$1 } from "./heroBank-Cw4tEII8.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as differenceInCalendarDays } from "../_libs/date-fns9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dateRange-XhQCxsYU.js
var dateRange_XhQCxsYU_exports = /* @__PURE__ */ __exportAll({
	n: () => formatSitPeriod,
	t: () => dateRange_exports
});
var dateRange_exports = /* @__PURE__ */ __exportAll$1({ formatSitPeriod: () => formatSitPeriod });
/**
* Formate une période avec dates pleines + durée en jours.
* Exemples :
*  - "21 juin → 5 juillet 2026 · 15 jours"
*  - "21 juin 2026 (1 jour)"
*/
function formatSitPeriod(start, end, options) {
	if (!start) return null;
	const startDate = new Date(start);
	if (isNaN(startDate.getTime())) return null;
	const sameYear = end ? new Date(end).getFullYear() === startDate.getFullYear() : true;
	const startStr = format(startDate, sameYear ? "d MMM" : "d MMM yyyy", { locale: fr });
	if (!end) return `À partir du ${format(startDate, "d MMM yyyy", { locale: fr })}`;
	const endDate = new Date(end);
	if (isNaN(endDate.getTime())) return startStr;
	const endStr = format(endDate, "d MMM yyyy", { locale: fr });
	const days = differenceInCalendarDays(endDate, startDate) + 1;
	if (options?.withDuration === false) return `${startStr} → ${endStr}`;
	return `${startStr} → ${endStr} · ${days} jour${days > 1 ? "s" : ""}`;
}
//#endregion
export { formatSitPeriod as n, dateRange_XhQCxsYU_exports as t };
