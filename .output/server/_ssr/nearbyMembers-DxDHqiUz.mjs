import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/nearbyMembers-DxDHqiUz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
async function fetchNearbyMembersCount(lat, lng) {
	const { data, error } = await supabase.rpc("home_members_nearby", {
		p_lat: lat,
		p_lng: lng
	});
	if (error || typeof data !== "number") return null;
	return Math.max(0, data - 1);
}
/** Autres membres à 30 km du point du profil ; null tant que rien n'est lu. */
function useNearbyMembersCount(lat, lng) {
	const [count, setCount] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (typeof lat !== "number" || typeof lng !== "number") return;
		let cancelled = false;
		fetchNearbyMembersCount(lat, lng).then((n) => {
			if (!cancelled) setCount(n);
		}, () => {});
		return () => {
			cancelled = true;
		};
	}, [lat, lng]);
	return count;
}
var membres = (n) => `${n} ${n > 1 ? "membres" : "membre"}`;
var habitent = (n) => n > 1 ? "habitent" : "habite";
/** Textes du bloc « Qui recevra votre sortie », selon le nombre de membres proches. */
function outingNearbyCopy(count, city) {
	const where = city ? `de ${city}` : "de chez vous";
	if (count >= 5) return {
		dense: true,
		figure: membres(count),
		title: `${habitent(count)} à moins de 30 km ${where}.`,
		body: "Ceux qui suivent les sorties la reçoivent dès sa publication. Vous recevez aussi son lien, à envoyer à vos proches : ils prennent leur place gratuitement.",
		footer: `${membres(count)} à moins de 30 km`
	};
	return {
		dense: false,
		figure: null,
		title: "Votre sortie peut lancer le mouvement",
		body: `Guardiens démarre ${city ? `près de ${city}` : "près de chez vous"}${count === 0 ? "" : ` : ${membres(count)} ${habitent(count)} à moins de 30 km`}. Dès la publication, vous recevez le lien de votre sortie : envoyez-le à vos proches et voisins, ils prennent leur place gratuitement.`,
		footer: "Vous recevez son lien à partager"
	};
}
/** Textes du bloc « Qui verra votre chantier ». */
function projetNearbyCopy(count) {
	if (count >= 5) return {
		dense: true,
		figure: membres(count),
		title: `${habitent(count)} à moins de 30 km de chez vous.`,
		body: "Votre chantier leur apparaît dès sa publication, et son lien se partage avec vos proches.",
		footer: ""
	};
	return {
		dense: false,
		figure: null,
		title: "Votre chantier peut lancer le mouvement",
		body: "Guardiens démarre près de chez vous. Dès la publication, vous recevez le lien de votre chantier : envoyez-le à vos proches et voisins, ils créent un compte gratuit pour venir participer.",
		footer: ""
	};
}
var pad = (n) => String(n).padStart(2, "0");
var iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Samedi et dimanche à venir (à partir de demain), au format du champ date. */
function weekendChips(now = /* @__PURE__ */ new Date()) {
	const out = [];
	for (const [day, name] of [[6, "Samedi"], [0, "Dimanche"]]) {
		const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
		while (d.getDay() !== day) d.setDate(d.getDate() + 1);
		out.push({
			value: iso(d),
			label: `${name} ${d.getDate()}`
		});
	}
	return out.sort((a, b) => a.value.localeCompare(b.value));
}
var OUTING_HOUR_CHIPS = [
	{
		value: "10:00",
		label: "10 h"
	},
	{
		value: "14:00",
		label: "14 h"
	},
	{
		value: "19:00",
		label: "19 h"
	}
];
//#endregion
export { weekendChips as a, useNearbyMembersCount as i, outingNearbyCopy as n, projetNearbyCopy as r, OUTING_HOUR_CHIPS as t };
