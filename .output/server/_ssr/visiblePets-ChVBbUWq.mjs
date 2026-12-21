import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/visiblePets-ChVBbUWq.js
/**
* Animaux des annonces vues par un gardien (lot Y2, constat P3-10).
*
* La table pets n'est lisible que par le propriétaire et le gardien retenu :
* pour toute autre annonce, la lecture revient vide sans erreur. La vue
* public_pets sert les animaux des annonces publiées ou archivées, non
* masquées. Les propriétés absentes de la vue (garde confirmée ou en cours
* du gardien retenu) sont relues dans pets, une seule fois.
*/
async function readVisiblePets(propertyIds, columns) {
	const ids = Array.from(new Set(propertyIds.filter(Boolean)));
	if (ids.length === 0) return [];
	const { data: publicRows } = await supabase.from("public_pets").select(columns).in("property_id", ids);
	const rows = Array.isArray(publicRows) ? [...publicRows] : [];
	const covered = new Set(rows.map((p) => p.property_id));
	const missing = ids.filter((id) => !covered.has(id));
	if (missing.length > 0) {
		const { data: ownRows } = await supabase.from("pets").select(columns).in("property_id", missing);
		if (Array.isArray(ownRows)) rows.push(...ownRows);
	}
	return rows;
}
//#endregion
export { readVisiblePets as t };
