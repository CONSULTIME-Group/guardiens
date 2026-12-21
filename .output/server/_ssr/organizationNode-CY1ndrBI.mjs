//#region node_modules/.nitro/vite/services/ssr/assets/organizationNode-CY1ndrBI.js
var ORGANIZATION_NODE = {
	"@type": "Organization",
	"@id": "https://guardiens.fr/#organization",
	name: "Guardiens",
	url: "https://guardiens.fr",
	logo: {
		"@type": "ImageObject",
		url: "https://guardiens.fr/icons/icon-512.png",
		width: 512,
		height: 512
	}
};
/** Enveloppe un schéma dans un @graph contenant aussi le nœud Organization. */
function withOrganizationGraph(schema) {
	const { "@context": _ctx, ...rest } = schema;
	return {
		"@context": "https://schema.org",
		"@graph": [ORGANIZATION_NODE, rest]
	};
}
//#endregion
export { withOrganizationGraph as n, ORGANIZATION_NODE as t };
