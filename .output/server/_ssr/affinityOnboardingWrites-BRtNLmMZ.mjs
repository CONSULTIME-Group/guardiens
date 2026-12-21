//#region node_modules/.nitro/vite/services/ssr/assets/affinityOnboardingWrites-BRtNLmMZ.js
function filled(row, values) {
	for (const [k, v] of Object.entries(values)) if (Array.isArray(v) ? v.length > 0 : typeof v === "string" ? v.trim() !== "" : v != null) row[k] = v;
	return row;
}
function buildAffinityWrites(i) {
	const profile = {};
	if (i.currentRole !== i.chosenRole) profile.role = i.chosenRole;
	if (i.needsPostal && i.postalCode.trim()) {
		profile.postal_code = i.postalCode.trim();
		if (i.departementCode) profile.departement_code = i.departementCode;
	}
	const shared = {
		life_pace: i.lifePace,
		interests: i.interests,
		languages: i.languages
	};
	const sitter = i.showSitterBlock ? filled({ user_id: i.userId }, {
		animal_types: i.animalTypes,
		work_during_sit: i.workDuringSit,
		sitter_type: i.sitterType,
		has_vehicle: i.hasVehicle ?? null,
		has_license: i.hasLicense ?? null,
		...shared
	}) : null;
	const owner = i.showOwnerBlock ? filled({ user_id: i.userId }, {
		presence_expected: i.presenceExpected,
		preferred_sitter_types: i.preferredSitterTypes,
		home_ambiance: i.homeAmbiance,
		...shared
	}) : null;
	return {
		profile: Object.keys(profile).length ? profile : null,
		sitter,
		owner
	};
}
//#endregion
export { buildAffinityWrites as t };
