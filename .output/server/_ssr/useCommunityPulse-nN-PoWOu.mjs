import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as communityTotals } from "./community-totals-b0jkiQvS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useCommunityPulse-nN-PoWOu.js
/**
* useCommunityPulse, agrège des chiffres RÉELS de vitalité communautaire
* à afficher sur le dashboard (bandeau « Le pouls de la communauté »).
*
* Sources : RPC `get_public_stats` (source primaire). Aucun chiffre inventé.
* Les offsets fondateurs (maisons gardées + animaux accompagnés sur la période
* 2021-2026 par Jérémie et Elisa, déjà cités sur la Landing et dans
* cityContent.ts) sont ajoutés au comptage courant pour éviter d'écraser
* l'historique légitime.
*/
function useCommunityPulse() {
	return useQuery({
		queryKey: ["community-pulse"],
		staleTime: 6e5,
		gcTime: 36e5,
		queryFn: async () => {
			const { data: rows } = await supabase.rpc("get_public_stats");
			const row = Array.isArray(rows) ? rows[0] : rows;
			const totals = communityTotals(row);
			return {
				maisonsGardees: totals.houses,
				animauxAccompagnes: totals.animals,
				totalInscrits: typeof row?.total_inscrits === "number" ? row.total_inscrits : 0,
				missionsEntraide: typeof row?.missions_entraide === "number" ? row.missions_entraide : 0
			};
		}
	});
}
//#endregion
export { useCommunityPulse as t };
