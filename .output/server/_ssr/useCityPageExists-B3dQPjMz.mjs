import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as CITIES } from "./cities-Da6pwi49.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useCityPageExists-B3dQPjMz.js
var STATIC_CITY_SLUGS = new Set(CITIES.map((c) => c.slug));
/**
* Indique si une page ville /house-sitting/<slug> est réellement servie :
* ville statique (src/data/cities.ts) ou ligne seo_city_pages publiée.
*
* Garde-fou maillage interne : tout lien vers une page ville inexistante
* produit un 404 crawlable (régression SEO constatée via Search Console).
* En cas d'erreur réseau, fail-closed : le lien n'est pas rendu.
*/
var useCityPageExists = (slug) => {
	const { data } = useQuery({
		queryKey: ["city-page-exists", slug],
		enabled: !!slug && !STATIC_CITY_SLUGS.has(slug),
		staleTime: 3e5,
		queryFn: async () => {
			const { data, error } = await supabase.from("seo_city_pages").select("slug").eq("slug", slug).eq("published", true).not("slug", "like", "test-%").maybeSingle();
			if (error) return null;
			return data;
		}
	});
	return Boolean(slug && (STATIC_CITY_SLUGS.has(slug) || data));
};
//#endregion
export { useCityPageExists as t };
