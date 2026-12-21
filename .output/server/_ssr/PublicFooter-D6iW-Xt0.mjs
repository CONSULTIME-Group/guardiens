import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { n as PRESS_ARTICLE_URL } from "./PageMeta-DRTp4tER.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { a as openCookiePreferences } from "./cookieConsent-B_6Kwywx.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { s as currentDressing } from "./seasonDressing-B0pn6uBm.mjs";
import { o as SnowLayer, s as Snowdrift } from "./HeroSnow-C6A4b8sn.mjs";
import { t as Facebook } from "../_libs/lucide-react64.mjs";
import { n as Linkedin, r as Instagram, t as Youtube } from "../_libs/lucide-react92.mjs";
import { i as useInAppShell } from "./AppTopBar-Bn0yVFum.mjs";
import { r as useFeatureFlag } from "./useFeatureFlag-DL25ql65.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PublicFooter-D6iW-Xt0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Logos presse détourés, embarqués en data URI pour un rendu immédiat
* (aucune requête réseau, aucun risque de 404 masquée par le fallback SPA).
*
* LE_PROGRES_LOGO : lettrage blanc sur fond transparent, 300 x 40 (WebP),
* prévu pour un affichage à 20 px de haut sur écran haute densité.
* Sur fond clair, appliquer `filter: invert(1)` pour un lettrage sombre.
*/
var LE_PROGRES_LOGO = "data:image/webp;base64,UklGRhQQAABXRUJQVlA4WAoAAAAQAAAAKwEAJwAAQUxQSJMPAAABsP//n+E58rzen6r+jqNFtLZ5d+sN1tZtlhesbdvMZG3btm3bSDITO5kMvl31ef/Q1dU9sxcRE5AEbZJYlChJ+RbxNom3xlojiJWkqDXWCMo1FtFWULJYQawxiDZJUWutFURLkiRJbTKSjkHlX4sllSRJEoNcsYkg1ljB/3trIkoWW4IVoLZhg12OvPySvXZZr6EGMKYMSQA0LL7jHudddvmobfs1AGJjSrZWInLrf6YP0PEkFLQA0HfbnY6+4Oxzjtt1QAMAK4GTrhvX3Ny838XX7AApIljk/KuvbC71imtGiMkTVI67Zlxz/thrjtxy2203rgNgAoLlzh437prm/LHXHDF8+82aACQSJwJs2PxrS5XBzpafLlgKEClkgco2T7ZOZXhyyz2bA0ZCgtUuvao5duzVI7fcdqslASQSEAy6rLm5+boTL59GDSmnXTG2eexVZw2BABCLmhHjXpvO3BkT79u6HjAZ5k/pAylgsSXL71gJJsdgqSqLu19u2FxgBEAFZ7Kw0o1/eU8LmBgLjHixSpLepan3JDn78SGAKWBRd8xHJKk+TVOvJP0rOwAmYHEjy5x++0GNgMlYXMnyX4cBDDD0Q5JU79I0dZ6k/nqKgQUwP836ajqpXwnD0mpabjVtWytCsNT0tJrGOlUlqe8NBwRIcLLrSOOdKkm+f2xfmLwEg18g1XlVBlW9I/XRWtgoi52/I9WpMqzqlLy8F0zourQjjfeqSvKH0yxM4Ia0M01T5zRG0zRNO92zMDDof1uVPnXKXFWn5AfLwwIdDCon9S1hOJXlKheuGTeLysI+VfLRpSFIcApTFlZ1nvx2ZZiQxXafMHUsqk752hqweWJwapWpZ1Hn+Ul/SOB6piyuqSNfXREmcy0dy3V8HkZk4GdUx8Ka8retYdAV0a9Hta0RteTMMkh6x7fqjJSU9VX+uSIkYzBsAVOWmrJ1TZicBAfTe5aZ8vP+Vsoj6bv4xQAj3WaNvMAulppy7kpi/ikLVo9aeZ56jc4hu3geTJyGQ2SVrzdaAAabzGHKXM3mMWXLMmICFntUU2VYvXNOc1jlDbBFNBwiq3wBptsqOIopw955Ve98iFU+ix7jCqauba2oZeezoKY+pH7BANRE5XoXYsqdYSGm7ns6hjVlVp2GWOU9SDIiAybQM+wY9D7EdP6msAVyvQ/RcRvYOFewyz8LW/sFfUiZ60J06S7oKcWrq0UN/nPurNnRJDVAp6ejLkbnzs62kRry+km9wOJMpgx7smP2pJbZJH1Ind8JBoCRu+gY9vR/3nvPg1NIDTm+DBOns2fOmjl79hxS815NTFzx14FVnTKo/OLIPXfbZZ9LPqcLpby7hyhvGTlmdOyoA3c2iDV9+hXc9owPqQHPT+uSPOWfS/ZZpF+/Psvs/yI1QLatBSv9WtWHHCdesXrv3k19t703pQbo+dNiIrAYoo5h5eMb1APoM+YX+gB1zpowEZ7vLdK3X99+/Rbf62P6ANWvjUqesuu6/40ZHTvywOEGh9MHPF9JEGwYRyVV1bnfGnqG5xbo4ZVX6TLKtmUR83Mtcu9TF/DcDRXcpo5Bz59WRO4GE1QDTLm/WDF1bzOknqcBsNYA6833qt573+nPQhLh+AJyk4fpAo7HoSZmen8UTjCOLqNa3Qg11lqbQN5yXZ7BPXuG4zFJjS1YQIraGqw2lxqYv0TUr01iREQqWGY+NeN4ARL8Sh/w+vsyqBgREZtgK+c1pLfCCpaaQw04jkViBIDU4gx6hp8QG/WKWMlWsPY81VBz3IwVksTGmwSXhTx/tBbBBHuQbG/v+PXF17foKUfBojtNviAoUvmGPtCxRlwjBABEGn+gz6R8Ctiyw2vAcS9UkFvBzXQBz4mLIcGeXplVbVlMDIJGFhtf7fzxnffeve/UMRZRL8MgKPiSPjS2wHIwKJjg8pDqws2RWCMApP7oU/dacaWV+wLoGcqtktokvkhxQe3nAToeHuH5Sw7EvJD3JHApU2Y9v6sxkmexgfcBajoMNbiHLuB4JyxyBeust3ovsQbZbrsybuZKSU0SbZHgMg1Q+dcwZG1ikCsiPcNzc3RrstpawTXX6gMJ1X0b8tVhpYj0m0zNON4MuZku4Hg1LCJN7Ut0gZQnQPr8SZ9RbdtQIiAAIBBbSUoSk/yUd3Xc9H4obHEuQ1Tyif3XXNoCQKWuYsQIgJ7y2UknnxR54mkjTYxgqanVzq6urq6F6d5IMsYu0kIlqZw/KK5JjIjYGvyr3TPruRdqfqEPKIfGWdyc4/ggsE6XMsDJfSABEQMk1hpjjMBI3EvGioixNdjDe2Y9R8W1X3bSySdFnnj6TrBYbZpqgF7Jzmkf3XTCxksAgEW2Z5SYrgATNZtBx31NrbXGAIfRMdC2bNTPFYQXfZ8uoB1DsPJcas4aMHHH0wc8PwJ2p8+ZumhO1iLXAnHPIHfVHxlQra6CSl6ZL8IaPEIXIp1n1s158YgVLYz0IJ9GV9OZKxaYpV5VNdU9EOx74hTVjOeHdUmectLqiw8aOHDA7id8Tc+s168aMJQaYlpo44gvgH1zPCf1CRic8OITb3zw1LPZp9947+kdUMnz/Gqt/oMG9h86+qzZVGa9flwRG+XS6M70IRgrG9NrDqnqXUqS7e/tBkjPKaicU4hKksqP7nng/vsfefhP5jqei7o8kp1tWZKeQccLgK3pmVVOXaLIsIgvgVERvzYGLM5iwX1Qk0eyumBhWxtJegYdD4eNK+j4KAwMjiNdXlidI/nYkrD/X2Kd5m2D2qiwpp5B72csLdg2x/FjEXTDmBzHB2EQuNl1eu/CvurGxCmDzimDnj83inQbLI5N6Z1GkVTn2boyTM9RjfCcXZp3Qc9wyneMqURpkLla5WmowTYR76DIZnEHRNyf9xBTRjqejdoYapC5mup+sCigqsVgscG7JFOnqhEkU369lszzQedbu8eRpLpsSvo5pRVN2bIqChS/wZgEW+UoJw6AxO1PF3NQjufvTZDAA0VOQy1uiCh+CAyKkNTUhbvcIwEYYLfXqsymzmseU74JZe78xbqFvrPTM6xdnLFyT3COE9eAQVKa6oSjATHYOKVmqFwXJu6KiM+BfXOUUxfJuVOrqtojVKeNhEGhzq5Oxr4QghFg3ROf+K2zSpLe5dC3r/vEl599/vnnn3/69cP1KBqjvHujNdfcbLujjjjyyCOO23z9fVatRWQB9Vn1aUryhVVhEaea8SHPQ5EAgqZJ9CFds8i1OY6PAKt3sdipzGpJqiRVQ44HIkGc6sL9Vl1n9e2PPfzI7BFHHroiACPGGFMxAPqssf4pr37aQvo8XopKUqlUKkkFxeM2QzcWiE2f2BuwKEB67z0156F6C0DkebqA51liYyR5LifliUD/VvqAdzuIBWBwwcTWP8b/xbxT40jvPXMdbxFbhNMGoDsTg2xl0N5PUUOqMwS50h2Ox5iKMTYJGmNNeW2/ZX///rpLNwSMQZxy2s6bDhm62fP0GSr/BQNYXKohx49hIowsP1c1oNXhqOB5ugxT3oAMkPQZ2GvxPg/Qhc6M8fx5y82GDBn+PX1GtfpvMUVmrWQSY5NIAepWyl3BQoxJBAAO8xogCclF9xwCi9JjPC9apaG+rq6uvgaAsQhGeH6P7LJzNOD0ERM4jyHq3NVh8xIcSses59zlUMFDOZ5fNhrJZAVHMc147oaaPMdnkN26M8CUdyApMmM5GMQbbNTZ3tHR0dG+cOEOYpGVxOJNupAa241RR0kiRUtJuTssgklikBuh/K23saaCm5lm6LkbLAxWma8acHwcxgQkwcDxXgOOD8EYbJtqgI7noyIZEalJTggph6MS84pNjEnwDF1G/dQ1xBSYtqwYibeyKcOedyIJANY+EoFulAjlxujGuH1MRYKIjfq1EQIjQ6o+56MaAxi8TBeg4zUAbGItYB+jY9BzF1iRhp/VB9R3DgcksVnBxXShreNehgGMbNLlM3R8FLbA9KVRvP/f6jXrF6yMihERMQmez+Pm+47Yq9T/jti9KWqbxl6N8U31Je2NBMUjfAgGL9Bl6LkHLKyMyqPnfcsLACTrvk7HoOfviwKwGMs0QGXneQMQrt9xEjW0VQkQ+Zwuo766gdi4mWs09mqMb6ozz6tj1vPjxZB7cIdqRjl+AUtvWwZb5JAdU6ZOiZ408w3IP+GXgMW/ZnkNfVRrACOvqwvRs+29G0+77uavUnqGHfeCAURWnqcaoJKzXjh+x912GnXfBOaWZDEqRMdHYWJInTGl4KSZz+BChuj59cHrNjQ0NqxxLanMOj7Y5kt2ftpSUSV+/0+CweN0GXr+FxYWW9JpiI65juGUn9YaAWBxJdMQ1TNfNW/LMkRqvlKXUZ9uDhNV5ptYc4HXAD3ZMWHCxPELqMqgprt0sGTlzDgt6vSrf8bPISu75zh+UmcAg8uZ5lB96tLUK8OO0/8FAwBi699iGiLVOfXqnTLX6Tao4PoisNifATq+C5NgjwgtWtVjgFtZDdE7Bh3DKd9EV1meXzVieERhx38WxD5Pl6HnCFjA4npWNVTUcfpGMAgarDKBaU5hTcmNShGp/Vpdhr5zA9TghIjCKQ+CLDOeLkRqkGF1HFFeysfRPU/C/JMsds9x/KLeAGJqx9G7EjTltP/AItdg9fFMfRmakr/vLsaWAIuRDDm+XJOguTsOQQXL/MBUQ/GOPA6mQ0uu6m3AcPVacqpnwsbMVK+qWtW9SjpZq6qqTn/KEfT9W51mHfeEBURwMemdRqlLyZ//BYtIi5XeJJ3TOHWe7LhsMAQW12tVVTXVF3Mg9d+o02zK/YHtNdWSqxwFa7DkV2TqNU6d47wjYcHy9wK2ZDeeF7X0AuaOLOkM5v6ZA4uDmf9NkxFADIa8RFK990p675XkxMN6wyDaom7MlyTVe6+k994ryb9u2gCwgMUtzH07z2Ik83/oh5Es328KA4O+580jqd4rSfXek+TLa8MCn0xtaS114uQdgI1bW1rLnjAMJmLwD5NbWrN/bQpTyhEzJrS2trZOnPpWXY5I7WvTWlqzLTO2gwEAA+z74GTGznv+/KUBg4IGqBn91BxGT39sZB1gBZmLZkxobW1tnTi1OU9ksS+mtrRmW6YNxX7TJ7aW2zLp28EQwADrXvZuO2P17ztGAwaAbWosuckCprGxqbHcpgZES0NTY7apHiVXejUGm+oQa3s1hpvqEDYA+u950P1Ptyyc//FjV/xvVQCJoLAkAFbY+6Innp3eNv+dRx85eK/BABKDcE3vxmAvQWxNr8ZwkwV6NZbd1GCQFQvIv0Ze+8RXsxfObX350eN26Q2IAQAAVlA4IFoAAADwBgCdASosASgAPj0ejUUiIaERtAAgA8S0t26ABWJcG5sG5sG5r/SjfF3xsG2hKmoHQth5y42DbSQ0KUecuNVAAP79wXDf//zVCAAAUH//eqgAGx/z2WAAAAA=";
var SOCIAL_LINKS = [
	{
		name: "Facebook",
		label: "Page Facebook Guardiens",
		url: "https://www.facebook.com/profile.php?id=61592310607948"
	},
	{
		name: "Instagram",
		label: "Instagram @guardiens_fr",
		url: "https://www.instagram.com/guardiens_fr/"
	},
	{
		name: "TikTok",
		label: "TikTok @guardiens_fr",
		url: "https://www.tiktok.com/@guardiens_fr"
	},
	{
		name: "YouTube",
		label: "Chaîne YouTube Guardiens",
		url: "https://www.youtube.com/@guardiens_fr"
	},
	{
		name: "LinkedIn",
		label: "Page LinkedIn Guardiens",
		url: "https://www.linkedin.com/company/guardiens/"
	}
];
/** Logo TikTok en tracé simple (lucide-react n'en fournit pas). */
var TikTok = ({ className }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
	viewBox: "0 0 24 24",
	fill: "currentColor",
	className,
	"aria-hidden": "true",
	focusable: "false",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1 0-5.2c.27 0 .53.04.78.12V9.65a5.7 5.7 0 0 0-.78-.05 5.7 5.7 0 1 0 5.68 5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.24-1.48Z" })
});
/** Icône d'un réseau de SOCIAL_LINKS, partagée par la page contact et le pied de page. */
function SocialIcon({ name, className }) {
	switch (name) {
		case "Facebook": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Facebook, {
			className,
			"aria-hidden": "true"
		});
		case "Instagram": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Instagram, {
			className,
			"aria-hidden": "true"
		});
		case "TikTok": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TikTok, { className });
		case "YouTube": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Youtube, {
			className,
			"aria-hidden": "true"
		});
		case "LinkedIn": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Linkedin, {
			className,
			"aria-hidden": "true"
		});
	}
}
function GradesFooterLink({ className }) {
	if (useFeatureFlag("keys_enabled").enabled !== true) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/grades",
		className,
		children: "Les grades Guardiens"
	}) });
}
var PublicFooter = import_react.forwardRef(({ local }, ref) => {
	const [footerSeason] = import_react.useState(() => currentDressing());
	const { t } = useTranslation();
	const inAppShell = useInAppShell();
	const { hasSession } = useAuth();
	if (hasSession && inAppShell) return null;
	const linkCls = "inline-flex items-center min-h-[44px] font-body text-sm text-white/75 hover:text-white transition-colors";
	const GENERIC_CITIES = [
		{
			city: "Lyon",
			slug: "lyon"
		},
		{
			city: "Paris",
			slug: "paris"
		},
		{
			city: "Grenoble",
			slug: "grenoble"
		},
		{
			city: "Strasbourg",
			slug: "strasbourg"
		},
		{
			city: "Annecy",
			slug: "annecy"
		},
		{
			city: "Marseille",
			slug: "marseille"
		},
		{
			city: "Tahiti",
			slug: "tahiti"
		}
	];
	const GENERIC_GUIDES = [
		{
			city: "Lyon",
			slug: "lyon"
		},
		{
			city: "Nantes",
			slug: "nantes"
		},
		{
			city: "Marseille",
			slug: "marseille"
		},
		{
			city: "Chambéry",
			slug: "chambery"
		},
		{
			city: "Paris",
			slug: "paris"
		}
	];
	const MIN_LOCAL_ENTRIES = 2;
	const TARGET_ENTRIES = 4;
	const completeWith = (localEntries, generic) => {
		if (localEntries.length >= MIN_LOCAL_ENTRIES) return localEntries;
		const seen = new Set(localEntries.map((e) => e.slug));
		const out = [...localEntries];
		for (const g of generic) {
			if (out.length >= TARGET_ENTRIES) break;
			if (seen.has(g.slug)) continue;
			seen.add(g.slug);
			out.push(g);
		}
		return out;
	};
	const localDepartments = local && local.departmentSlug ? [{
		name: `${local.departmentName}${local.departmentCode ? ` (${local.departmentCode})` : ""}`,
		slug: local.departmentSlug
	}] : [];
	const cityEntries = local ? completeWith(local.cities, GENERIC_CITIES) : GENERIC_CITIES;
	const departmentEntries = localDepartments;
	const guideEntries = local ? completeWith(local.guides, GENERIC_GUIDES) : GENERIC_GUIDES;
	const heading = "font-body text-xs uppercase tracking-widest text-white/80 mb-4";
	const legalLink = "inline-flex min-h-[44px] min-w-[44px] items-center hover:text-white transition-colors";
	const Sep = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		"aria-hidden": "true",
		className: "hidden sm:inline text-white/55",
		children: "·"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		ref,
		className: "public-footer relative bg-footer border-t border-white/10",
		"aria-labelledby": "footer-title",
		children: [footerSeason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Snowdrift, {
			season: footerSeason,
			edge: "top",
			className: "h-[58px] dark:hidden md:h-[88px]",
			testId: "footer-snowdrift"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SnowLayer, {
			count: 18,
			seed: 13,
			fall: "900px",
			testId: "footer-snow"
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-6xl mx-auto px-6 md:px-12 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "footer-title",
					className: "sr-only",
					children: "Plan du site Guardiens"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							"aria-label": t("footer.sections.by_city"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: heading,
								children: t("footer.sections.by_city")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "space-y-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/house-sitting",
										className: linkCls,
										children: t("footer.links.all_cities")
									}) }),
									cityEntries.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/house-sitting/${c.slug}`,
										className: linkCls,
										children: t("footer.links.house_sitting_city", { city: c.city })
									}) }, c.slug)),
									departmentEntries.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/departement/${d.slug}`,
										className: linkCls,
										children: d.name
									}) }, d.slug)),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/departement",
										className: linkCls,
										children: t("footer.links.all_departments")
									}) })
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							"aria-label": t("footer.sections.walks_guides"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: heading,
								children: t("footer.sections.walks_guides")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "space-y-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/guides",
									className: linkCls,
									children: t("footer.links.all_guides")
								}) }), guideEntries.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/guides/${g.slug}`,
									className: linkCls,
									children: t("footer.links.guide_city", { city: g.city })
								}) }, g.slug))]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							"aria-label": t("footer.sections.mutual_aid"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: heading,
								children: t("footer.sections.mutual_aid")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "space-y-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/petites-missions",
										className: linkCls,
										children: t("footer.links.all_mutual_aid")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/sorties",
										className: linkCls,
										children: t("footer.links.outings")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/projets",
										className: linkCls,
										children: t("footer.links.projects")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/associations",
										className: linkCls,
										children: t("footer.links.associations")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/questions",
										className: linkCls,
										children: t("footer.links.questions")
									}) })
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							"aria-label": t("footer.sections.understand"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: heading,
								children: t("footer.sections.understand")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "space-y-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/actualites/c-est-quoi-le-house-sitting",
										className: linkCls,
										children: t("footer.links.what_is_house_sitting")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/actualites/comment-devenir-home-sitter-france-guide-debutant",
										className: linkCls,
										children: t("footer.links.become_home_sitter")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/races",
										className: linkCls,
										children: t("footer.links.breeds")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/observatoire-garde-animaux",
										className: linkCls,
										children: t("footer.links.observatory")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/ressources",
										className: linkCls,
										children: t("footer.links.downloads")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/actualites",
										className: linkCls,
										children: t("footer.links.articles")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/faq",
										className: linkCls,
										children: t("footer.links.faq")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradesFooterLink, { className: linkCls })
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							"aria-label": t("footer.sections.guardiens"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: heading,
								children: t("footer.sections.guardiens")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "space-y-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/a-propos",
										className: linkCls,
										children: t("footer.links.about")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/tarifs",
										className: linkCls,
										children: t("footer.links.pricing")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/gardien-urgence",
										className: linkCls,
										children: t("footer.links.emergency_sitter")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/contact",
										className: linkCls,
										children: t("footer.links.contact")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/inscription",
										className: linkCls,
										children: t("footer.links.register")
									}) })
								]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-heading text-lg font-semibold text-white/90",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/",
								"aria-label": "Guardiens, accueil",
								className: "hover:opacity-80 transition-opacity",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-primary-on-dark",
									children: "g"
								}), "uardiens"]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-heading italic text-base text-white/85",
							children: t("footer.tagline")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 max-w-md font-body text-sm text-white/70",
							children: t("footer.definition")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							"aria-label": "Guardiens sur les réseaux sociaux",
							className: "mt-2 -ml-2.5 flex items-center gap-1",
							children: SOCIAL_LINKS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: s.url,
								target: "_blank",
								rel: "noopener noreferrer me",
								"aria-label": `${s.label} (nouvel onglet)`,
								title: s.name,
								className: "inline-flex h-11 w-11 items-center justify-center rounded-full text-white/75 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SocialIcon, {
									name: s.name,
									className: "h-5 w-5"
								})
							}) }, s.name))
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						"aria-label": "Informations légales",
						className: "w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 text-sm text-white/75 font-body",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-white/80 font-body py-2 sm:py-0",
								children: t("footer.version", { year: (/* @__PURE__ */ new Date()).getFullYear() })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/mentions-legales",
								className: legalLink,
								children: t("footer.legal.legal_notice")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/cgu",
								className: legalLink,
								children: t("footer.legal.cgu")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/cgs",
								className: legalLink,
								children: t("footer.legal.cgs")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/confidentialite",
								className: legalLink,
								children: t("footer.legal.privacy")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/cookies",
								className: legalLink,
								children: t("footer.legal.cookies")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: openCookiePreferences,
								className: `${legalLink} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm`,
								children: t("footer.legal.manage_cookies")
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: PRESS_ARTICLE_URL,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "inline-flex min-h-[44px] items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black/40",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-body text-[11px] uppercase tracking-[0.16em] text-white/50",
								children: "Vu dans"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: LE_PROGRES_LOGO,
								alt: "Le Progrès",
								width: 300,
								height: 40,
								className: "h-4 w-auto object-contain",
								style: { opacity: .6 },
								loading: "lazy",
								decoding: "async"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-body text-[11px] text-white/50",
								children: "6 septembre 2026"
							})
						]
					})
				})
			]
		})]
	});
});
PublicFooter.displayName = "PublicFooter";
//#endregion
export { SOCIAL_LINKS as n, SocialIcon as r, PublicFooter as t };
