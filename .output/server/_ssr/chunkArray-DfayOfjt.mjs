//#region node_modules/.nitro/vite/services/ssr/assets/chunkArray-DfayOfjt.js
function chunkArray(items, size) {
	if (!Number.isInteger(size) || size < 1) throw new Error("La taille du lot doit être un entier positif.");
	const chunks = [];
	for (let index = 0; index < items.length; index += size) chunks.push(items.slice(index, index + size));
	return chunks;
}
//#endregion
export { chunkArray as t };
