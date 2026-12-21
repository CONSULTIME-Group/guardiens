import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/houseGuideRead-1THa7cbZ.js
/**
* Lot L9 (09/11/2026) : la première ouverture du guide de la maison par le
* gardien retenu est enregistrée (applications.guide_read_at, fonction
* mark_house_guide_read, drizzle/migrations/0122_l9_guide_lu.sql). Le
* propriétaire lit alors « {Gardien} a lu le guide de la maison. » sur son
* accueil. Toute erreur est ignorée : la lecture du guide ne dépend jamais de
* cet enregistrement.
*/
async function markHouseGuideRead(propertyId) {
	try {
		const { data, error } = await supabase.rpc.bind(supabase)("mark_house_guide_read", { p_property_id: propertyId });
		return !error && data === true;
	} catch {
		return false;
	}
}
//#endregion
export { markHouseGuideRead as t };
