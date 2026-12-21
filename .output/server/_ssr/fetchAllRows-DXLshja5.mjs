//#region node_modules/.nitro/vite/services/ssr/assets/fetchAllRows-DXLshja5.js
async function fetchAllRows(page, opts = {}) {
	const pageSize = opts.pageSize ?? 1e3;
	const cap = opts.cap ?? 5e4;
	const rows = [];
	let pages = 0;
	while (rows.length < cap) {
		const from = rows.length;
		const to = Math.min(from + pageSize, cap) - 1;
		const { data, error } = await page(from, to);
		if (error) throw error;
		pages++;
		const chunk = data ?? [];
		rows.push(...chunk);
		if (chunk.length < to - from + 1) return {
			rows,
			truncated: false,
			pages
		};
	}
	return {
		rows,
		truncated: true,
		pages
	};
}
//#endregion
export { fetchAllRows as t };
