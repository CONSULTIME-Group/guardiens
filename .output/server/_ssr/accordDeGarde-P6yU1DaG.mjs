//#region node_modules/.nitro/vite/services/ssr/assets/accordDeGarde-P6yU1DaG.js
/** Colonnes de house_guides lues pour l'accord. */
var ACCORD_HOUSE_GUIDE_COLUMNS = "vet_name, vet_phone, vet_address, neighbor_name, neighbor_phone, emergency_contact_name, emergency_contact_phone, forbidden_zones";
/**
* Lot A1 (audit Alma du 14/10/2026) : une trame d'Alma laissée telle quelle
* (« {nom du vétérinaire} ») ne passe jamais dans l'accord, le champ reste vide.
*/
var UNFILLED_PLACEHOLDER = /\{[^{}\n]{2,80}\}/;
/**
* Lot GUIDE1 (22/11/2026) : le guide lu par le gardien ne montre jamais une
* trame restée entre accolades. Les champs concernés reviennent vides.
*/
function withoutUnfilledPlaceholders(row) {
	if (!row) return null;
	const out = { ...row };
	for (const [k, v] of Object.entries(out)) if (typeof v === "string" && UNFILLED_PLACEHOLDER.test(v)) out[k] = "";
	return out;
}
var clean = (v) => {
	const t = typeof v === "string" ? v.trim() : "";
	return UNFILLED_PLACEHOLDER.test(t) ? "" : t;
};
/** Assemble les éléments renseignés, séparés par « · » (aucun séparateur orphelin). */
function joinFilled(parts) {
	return parts.map((x) => clean(x)).filter(Boolean).join(" · ");
}
/** owner_profiles.overnight_guest : "Non", "Oui conjoint/ami", "À discuter", "". */
function mapOvernightGuest(raw) {
	const v = clean(raw);
	if (!v) return null;
	const lower = v.toLowerCase();
	if (lower === "non") return false;
	if (lower.startsWith("à discuter") || lower.startsWith("a discuter")) return null;
	if (lower === "oui conjoint/ami") return "Oui, conjoint ou ami";
	if (lower === "oui") return true;
	return v;
}
/** owner_profiles.smoker_accepted : "Non", "Oui dehors uniquement", "". */
function mapSmokerAccepted(raw) {
	const v = clean(raw);
	if (!v) return null;
	const lower = v.toLowerCase();
	if (lower === "non") return false;
	if (lower === "oui dehors uniquement") return "Dehors uniquement";
	if (lower === "oui") return true;
	return v;
}
function buildAccordDeGardeData(input) {
	const guide = input.guide ?? {};
	const rules = input.ownerRules ?? {};
	const vetNom = clean(guide.vet_name);
	const vetTel = clean(guide.vet_phone);
	const vetAdresse = clean(guide.vet_address);
	const urgences = vetNom || vetTel || vetAdresse ? {
		...vetNom ? { vetNom } : {},
		...vetTel ? { vetTel } : {},
		...vetAdresse ? { vetAdresse } : {}
	} : null;
	const voisinNom = clean(guide.neighbor_name);
	const voisinTel = clean(guide.neighbor_phone);
	const voisinConfiance = voisinNom || voisinTel ? {
		prenom: voisinNom || "Voisin",
		telephone: voisinTel
	} : null;
	const urgNom = clean(guide.emergency_contact_name);
	const urgTel = clean(guide.emergency_contact_phone);
	const contactUrgence = urgNom || urgTel ? {
		nom: urgNom || "Contact d'urgence",
		telephone: urgTel
	} : null;
	const precisions = [];
	const notes = clean(rules.rules_notes);
	if (notes) precisions.push(notes);
	const zones = clean(guide.forbidden_zones);
	if (zones) precisions.push(`Pièces réservées : ${zones}`);
	return {
		gardeId: input.sitId,
		dateDebut: input.dateDebut,
		dateFin: input.dateFin,
		adresse: input.adresse,
		proprio: {
			prenom: input.ownerFirstName || "Le propriétaire",
			telephone: ""
		},
		gardien: { prenom: input.sitterFirstName || "Le gardien" },
		animaux: (input.pets ?? []).map((pet) => ({
			prenom: clean(pet?.name) || "Animal",
			espece: clean(pet?.species),
			race: clean(pet?.breed) || void 0
		})),
		reglesVie: {
			animauxPartout: null,
			invites: mapOvernightGuest(rules.overnight_guest),
			tabac: mapSmokerAccepted(rules.smoker_accepted),
			autresPrecisions: precisions.length > 0 ? precisions.join("\n") : null
		},
		voisinConfiance,
		contactUrgence,
		urgences,
		montantVetMax: null,
		montantLogementMax: null,
		estLongueDuree: false,
		contributionCharges: null
	};
}
/**
* Lit le guide de la maison de la propriété (le plus récent), sans exiger
* sa publication : ce sont les informations du propriétaire lui-même.
* Une lecture en échec rend null (l'accord s'ouvre avec les champs à confirmer).
*/
async function fetchAccordHouseGuide(client, propertyId) {
	if (!propertyId) return null;
	try {
		const { data, error } = await client.from("house_guides").select(ACCORD_HOUSE_GUIDE_COLUMNS).eq("property_id", propertyId).order("updated_at", { ascending: false }).limit(1);
		if (error || !Array.isArray(data) || data.length === 0) return null;
		return data[0];
	} catch {
		return null;
	}
}
//#endregion
export { withoutUnfilledPlaceholders as a, joinFilled as i, buildAccordDeGardeData as n, fetchAccordHouseGuide as r, UNFILLED_PLACEHOLDER as t };
