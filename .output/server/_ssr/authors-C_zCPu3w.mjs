//#region node_modules/.nitro/vite/services/ssr/assets/authors-C_zCPu3w.js
/**
* Source unique de vérité pour les auteurs Guardiens.
* Utilisé par : /auteurs/:slug, bloc bio en pied d'article, Schema.org Person.
*
* Note : on n'expose volontairement que le prénom (pas de nom de famille
* en H1, breadcrumb ou Schema.org).
*/
var AUTHORS = [{
	slug: "jeremie",
	firstName: "Jérémie",
	shortBio: "Co-fondateur de Guardiens. 5 ans de house-sitting personnel avec Elisa. 37 maisons gardées, 234 animaux accompagnés en France.",
	longBio: "Co-fondateur de Guardiens. 5 ans de house-sitting personnel avec Elisa. 37 maisons gardées, 234 animaux accompagnés partout en France. Écrit depuis le terrain.",
	photo: "/assets/auteur-jeremie-l_e5u7TB.jpg",
	authorNameVariants: ["Jérémie", "Jérémie Martinot"]
}, {
	slug: "elisa",
	firstName: "Elisa",
	shortBio: "Co-fondatrice de Guardiens. 5 ans de house-sitting à deux avec Jérémie. Sensibilité particulière à l'expérience humaine et à l'attention portée aux animaux.",
	longBio: "Co-fondatrice de Guardiens. 5 ans de house-sitting à deux avec Jérémie. Sensibilité particulière à l'expérience humaine et à l'attention portée aux animaux. Veille à ce que chaque garde soit une rencontre humaine autant qu'un service.",
	photo: "/assets/auteur-elisa-tdA46igC.jpg",
	authorNameVariants: [
		"Elisa",
		"Élisa C.",
		"Elisa C.",
		"Elisa, co-fondatrice de Guardiens"
	]
}];
/** Variantes d'`author_name` correspondant à un article cosigné Jérémie + Elisa. */
var COSIGNED_AUTHOR_VARIANTS = [
	"Jérémie & Elisa",
	"Elisa & Jérémie",
	"Elisa & Jérémie, fondateurs de Guardiens",
	"Jérémie et Elisa",
	"Elisa et Jérémie"
];
function getAuthorBySlug(slug) {
	return AUTHORS.find((a) => a.slug === slug);
}
/**
* Renvoie les auteurs associés à une valeur d'`author_name`.
* - "Jérémie Martinot" → [Jérémie]
* - "Jérémie & Elisa"  → [Jérémie, Elisa]
* - "Guardiens" / "L'équipe Guardiens" → [] (article éditorial collectif)
*/
function resolveAuthors(authorName) {
	if (!authorName) return [];
	if (COSIGNED_AUTHOR_VARIANTS.includes(authorName)) return AUTHORS;
	return AUTHORS.filter((a) => a.authorNameVariants.includes(authorName));
}
/**
* Construit le filtre `or(...)` Supabase pour récupérer les articles
* d'un auteur (toutes variantes orthographiques + cosignés).
*/
function buildAuthorNameFilter(author) {
	return [...author.authorNameVariants, ...COSIGNED_AUTHOR_VARIANTS];
}
/**
* Lot AUT1 (05/12/2026) : filtre PostgREST `or` des articles d'un auteur.
* Chaque valeur est mise entre guillemets (seules « \\ » et « " » s'y échappent),
* car « Elisa & Jérémie, fondateurs de Guardiens » porte une virgule : échappée
* par une barre oblique, elle rendait 400 (PGRST100) et la page « Aucun article ».
*/
function quotePostgrestValue(value) {
	return `"${value.replace(/\\/g, "\\\\").replace(/"/g, "\\\"")}"`;
}
function buildAuthorOrFilter(author) {
	return buildAuthorNameFilter(author).map((v) => `author_name.eq.${quotePostgrestValue(v)}`).join(",");
}
//#endregion
export { getAuthorBySlug as n, resolveAuthors as r, buildAuthorOrFilter as t };
