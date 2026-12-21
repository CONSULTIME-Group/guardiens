//#region node_modules/.nitro/vite/services/ssr/assets/csv-BM00pmrW.js
function csvCell(value) {
	let s = value === null || value === void 0 ? "" : String(value);
	if (/^[=+\-@]/.test(s)) s = `'${s}`;
	return `"${s.replace(/"/g, "\"\"")}"`;
}
function buildCsv(header, rows, sep = ",") {
	return "﻿" + [header, ...rows].map((r) => r.map(csvCell).join(sep)).join("\n");
}
function downloadCsv(content, filename) {
	const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
//#endregion
export { downloadCsv as n, buildCsv as t };
