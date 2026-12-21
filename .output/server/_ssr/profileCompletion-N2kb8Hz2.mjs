//#region node_modules/.nitro/vite/services/ssr/assets/profileCompletion-N2kb8Hz2.js
var affinityPoints = (count) => count >= 3 ? 10 : count === 2 ? 6 : count === 1 ? 3 : 0;
function locationOk(d) {
	const isFR = (d.country || "FR") === "FR";
	return !!d.first_name && (isFR ? !!d.postal_code : !!d.city);
}
/** Barème Gardien : total = 100. */
function computeSitterCompletion(d) {
	const affinityCount = [
		(d.interests?.length ?? 0) >= 3,
		(d.languages?.length ?? 0) > 0,
		!!d.life_pace,
		(d.animal_types?.length ?? 0) > 0
	].filter(Boolean).length;
	const affinityOk = affinityCount >= 3;
	const galleryCount = d.sitter_gallery_count ?? (d.has_sitter_gallery ? 1 : 0);
	const galleryPoints = galleryCount >= 3 ? 10 : galleryCount >= 1 ? 4 : 0;
	const galleryOk = galleryCount >= 3;
	const items = [
		{
			key: "location",
			label: "Prénom et code postal",
			points: 15,
			ok: locationOk(d),
			href: "/profile?section=identite"
		},
		{
			key: "avatar",
			label: "Photo de profil",
			points: 20,
			ok: !!d.avatar_url,
			href: "/profile?section=identite"
		},
		{
			key: "bio",
			label: "Présentation de 50 caractères ou plus",
			points: 15,
			ok: (d.bio?.length ?? 0) >= 50,
			href: "/profile?section=identite"
		},
		{
			key: "competences",
			label: "Savoir-faire",
			points: 15,
			ok: (d.competences?.length ?? 0) > 0,
			href: "/profile?section=competences"
		},
		{
			key: "lifestyle",
			label: "Vos habitudes",
			points: 10,
			ok: (d.lifestyle?.length ?? 0) > 0,
			href: "/profile?section=profil"
		},
		{
			key: "gallery",
			label: "Galerie de 3 photos",
			points: 10,
			ok: galleryOk,
			hint: galleryCount > 0 && !galleryOk ? `${galleryCount} photo${galleryCount > 1 ? "s" : ""} pour l'instant.` : void 0,
			href: "/profile?section=galerie"
		},
		{
			key: "identity",
			label: "Identité vérifiée",
			points: 5,
			ok: !!d.identity_verified,
			hint: "Traitée par notre équipe après envoi de vos documents.",
			href: "/profile?section=identite"
		},
		{
			key: "affinity",
			label: "Affinités (3 sur 4)",
			points: 10,
			ok: affinityOk,
			hint: `Complété à ${affinityCount}/4.`,
			href: "/profile?section=profil"
		}
	];
	const baseScore = items.reduce((s, i) => s + (i.ok ? i.points : 0), 0);
	const partialAffinity = affinityOk ? 0 : affinityPoints(affinityCount);
	return {
		score: Math.min(100, baseScore - (affinityOk ? 10 : 0) + (affinityOk ? 10 : partialAffinity) + (galleryOk ? 0 : galleryPoints)),
		items,
		missing: items.filter((i) => !i.ok)
	};
}
/** Barème Propriétaire : total = 100. */
function computeOwnerCompletion(d) {
	const affinityCount = [
		(d.interests?.length ?? 0) >= 3,
		(d.languages?.length ?? 0) > 0,
		!!d.life_pace,
		(d.home_ambiance?.length ?? 0) > 0,
		(d.preferred_sitter_types?.length ?? 0) > 0
	].filter(Boolean).length;
	const affinityOk = affinityCount >= 3;
	const items = [
		{
			key: "location",
			label: "Prénom et code postal",
			points: 10,
			ok: locationOk(d),
			href: "/owner-profile?section=identity"
		},
		{
			key: "avatar",
			label: "Photo de profil",
			points: 10,
			ok: !!d.avatar_url,
			href: "/owner-profile?section=identity"
		},
		{
			key: "bio",
			label: "Présentation de 50 caractères ou plus",
			points: 10,
			ok: (d.bio?.length ?? 0) >= 50,
			href: "/owner-profile?section=identity"
		},
		{
			key: "owner_competences",
			label: "Savoir-faire à partager",
			points: 10,
			ok: (d.owner_competences?.length ?? 0) > 0,
			href: "/owner-profile?section=skills"
		},
		{
			key: "pet",
			label: "Au moins un animal présenté",
			points: 20,
			ok: !!d.has_pet,
			href: "/owner-profile?section=animals"
		},
		{
			key: "property_desc",
			label: "Logement décrit (50 caractères ou plus)",
			points: 10,
			ok: (d.property_description?.length ?? 0) >= 50,
			href: "/owner-profile?section=housing"
		},
		{
			key: "gallery",
			label: "Une photo de votre maison",
			points: 15,
			ok: !!d.has_owner_gallery,
			href: "/owner-profile?section=gallery"
		},
		{
			key: "identity",
			label: "Identité vérifiée",
			points: 5,
			ok: !!d.identity_verified,
			hint: "Traitée par notre équipe après envoi de vos documents.",
			href: "/owner-profile?section=identity"
		},
		{
			key: "affinity",
			label: "Affinités (3 sur 5)",
			points: 10,
			ok: affinityOk,
			hint: `Complété à ${affinityCount}/5.`,
			href: "/owner-profile?section=rules"
		}
	];
	const baseScore = items.reduce((s, i) => s + (i.ok ? i.points : 0), 0);
	const partialAffinity = affinityOk ? 0 : affinityPoints(affinityCount);
	return {
		score: Math.min(100, baseScore - (items.find((i) => i.key === "affinity").ok ? 10 : 0) + (affinityOk ? 10 : partialAffinity)),
		items,
		missing: items.filter((i) => !i.ok)
	};
}
//#endregion
export { computeSitterCompletion as n, computeOwnerCompletion as t };
