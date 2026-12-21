//#region node_modules/.nitro/vite/services/ssr/assets/requestSeq-CQvSq5Pr.js
function createSeqGuard() {
	let current = 0;
	return {
		next: () => ++current,
		isCurrent: (token) => token === current
	};
}
/** Échappe % et _ pour un motif ilike, puis entoure de jokers. */
function ilikeContains(term) {
	return `%${term.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_")}%`;
}
//#endregion
export { ilikeContains as n, createSeqGuard as t };
