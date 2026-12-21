import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { n as reportAdminReadError } from "./readError-XAr8jo_E.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { i as LoadingState, n as ErrorState, r as KpiTile, t as EmptyState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { t as logAdminAction } from "./adminJournal-BjyfBT48.mjs";
import { n as ToggleGroupItem, t as ToggleGroup } from "./toggle-group-D8rD5Xox.mjs";
import { g as outingDateLabel, o as OUTING_CATEGORIES } from "./outings-qYWPA0yY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminOutings-BmsMdSp9.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot SORT5 : lecture et pilotage des sorties dans l'espace admin.
* Règles pures (états, compteurs, libellés) et les deux appels de la page.
* Les fonctions SQL du lot sont absentes des types générés tant que la
* migration 0149 n'est pas en base, d'où le client non typé de ce seul fichier.
*/
var db = supabase;
var ADMIN_OUTING_SOURCES = [
	{
		value: "site",
		label: "Site"
	},
	{
		value: "lien",
		label: "Lien partagé"
	},
	{
		value: "alerte",
		label: "Alerte"
	},
	{
		value: "garde",
		label: "Garde"
	}
];
var ADMIN_OUTING_FLAGS = [
	{
		key: "sorties",
		label: "Rubrique"
	},
	{
		key: "sorties_emails",
		label: "Emails de service"
	},
	{
		key: "sorties_alertes",
		label: "Alerte nouvelle sortie"
	}
];
var ADMIN_OUTING_STATE_LABEL = {
	hidden: "Masquée",
	cancelled: "Annulée",
	past: "Passée",
	full: "Complète",
	open: "Ouverte"
};
/** L'état lu par un admin : le masquage prime, puis l'annulation, puis la date. */
function adminOutingState(row, now = /* @__PURE__ */ new Date()) {
	if (row.hidden_at) return "hidden";
	if (row.status === "cancelled") return "cancelled";
	if (new Date(row.starts_at).getTime() <= now.getTime()) return "past";
	if (row.reserved + row.taken >= row.capacity) return "full";
	return "open";
}
/** « 3 sur 4 » : places prises (déjà là et inscrits) sur la capacité. */
function adminPlacesLabel(row) {
	return `${row.reserved + row.taken} sur ${row.capacity}`;
}
/** « 2 site, 1 lien partagé » : l'origine des inscrits, dans l'ordre du menu. */
function adminSourcesLabel(sources) {
	const parts = ADMIN_OUTING_SOURCES.map((s) => ({
		n: Number(sources?.[s.value] ?? 0),
		label: s.label.toLowerCase()
	})).filter((s) => s.n > 0).map((s) => `${s.n} ${s.label}`);
	return parts.length ? parts.join(", ") : "Aucun inscrit";
}
/** Part des sorties qui ont au moins un inscrit, en pourcentage entier. */
function adminFillRate(counters) {
	if (!counters.published_total) return null;
	return Math.round(counters.with_attendee / counters.published_total * 100);
}
/** Dernière visite de l'organisateur, en jours pleins. */
function daysSince(iso, now = /* @__PURE__ */ new Date()) {
	if (!iso) return null;
	const ms = now.getTime() - new Date(iso).getTime();
	if (Number.isNaN(ms)) return null;
	return Math.max(0, Math.floor(ms / 864e5));
}
function lastSeenLabel(iso, now = /* @__PURE__ */ new Date()) {
	const d = daysSince(iso, now);
	if (d === null) return "Visite inconnue";
	if (d === 0) return "Vu aujourd'hui";
	if (d === 1) return "Vu hier";
	return `Vu il y a ${d} jours`;
}
/** Un organisateur absent depuis 30 jours laisse une sortie à venir sans réponse. */
function organizerAway(row, now = /* @__PURE__ */ new Date()) {
	if (row.status !== "open" || row.hidden_at) return false;
	if (new Date(row.starts_at).getTime() <= now.getTime()) return false;
	const d = daysSince(row.organizer_last_seen_at, now);
	return d === null || d >= 30;
}
/** « À regarder » : masquée, signalée, ou organisateur absent d'une sortie à venir. */
function filterAdminOutings(rows, filter, now = /* @__PURE__ */ new Date()) {
	if (filter === "upcoming") return rows.filter((r) => ["open", "full"].includes(adminOutingState(r, now)));
	if (filter === "attention") return rows.filter((r) => Boolean(r.hidden_at) || r.reports_open > 0 || organizerAway(r, now));
	return rows;
}
function toNumber(v) {
	const n = Number(v);
	return Number.isFinite(n) ? n : 0;
}
function normalizeOverview(raw) {
	const data = raw ?? {};
	const c = data.counters ?? {};
	const rows = Array.isArray(data.outings) ? data.outings : [];
	return {
		generated_at: typeof data.generated_at === "string" ? data.generated_at : (/* @__PURE__ */ new Date()).toISOString(),
		counters: {
			published_total: toNumber(c.published_total),
			published_30d: toNumber(c.published_30d),
			upcoming_open: toNumber(c.upcoming_open),
			with_attendee: toNumber(c.with_attendee),
			organizers: toNumber(c.organizers),
			cancelled: toNumber(c.cancelled),
			hidden: toNumber(c.hidden),
			joins_total: toNumber(c.joins_total),
			joins_by_source: c.joins_by_source ?? {},
			left_total: toNumber(c.left_total),
			alerts_sent: toNumber(c.alerts_sent),
			alerts_sent_7d: toNumber(c.alerts_sent_7d),
			alerts_stopped: toNumber(c.alerts_stopped),
			alerts_radius: c.alerts_radius ?? {},
			reports_open: toNumber(c.reports_open),
			flags: c.flags ?? {}
		},
		outings: rows.map((r) => ({
			...r,
			capacity: toNumber(r.capacity),
			reserved: toNumber(r.reserved),
			taken: toNumber(r.taken),
			alerts_sent: toNumber(r.alerts_sent),
			reports_open: toNumber(r.reports_open),
			sources: r.sources ?? {}
		}))
	};
}
async function fetchAdminOutingsOverview() {
	const { data, error } = await db.rpc("admin_outings_overview", { p_limit: 200 });
	if (error) throw error;
	return normalizeOverview(data);
}
async function setAdminOutingHidden(outingId, hidden) {
	const { data, error } = await db.rpc("admin_outing_set_hidden", {
		p_outing: outingId,
		p_hidden: hidden
	});
	if (error) return { ok: false };
	return { ok: data?.ok === true };
}
/**
* Lot ENT-ADM1, volet Sorties (29/11/2026) : écran de lancement quand aucune
* sortie n'est publiée, et phrase juste sur l'alerte sorties. Module pur.
*/
/** Clé de regroupement d'une ville : sans accents, sans casse, espaces et tirets unifiés. */
function cityKey(city) {
	return city.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[-'’\s]+/g, " ").trim();
}
var SMALL = /* @__PURE__ */ new Set([
	"de",
	"du",
	"des",
	"la",
	"le",
	"les",
	"sur",
	"en",
	"et",
	"aux",
	"au"
]);
/** « saint-denis » devient « Saint-Denis », les petits mots restent en minuscules. */
function cityDisplay(city) {
	return city.trim().toLowerCase().split(/(\s+|-)/).map((w, i) => i > 0 && SMALL.has(w) || /^(\s+|-)$/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join("");
}
/** Les villes de profil qui comptent le plus de membres vus récemment. */
function topActiveCities(rows, limit = 5) {
	const counts = /* @__PURE__ */ new Map();
	for (const r of rows) {
		const raw = r.city?.trim();
		if (!raw) continue;
		const k = cityKey(raw);
		if (!k) continue;
		const cur = counts.get(k);
		if (cur) cur.n += 1;
		else counts.set(k, {
			label: cityDisplay(raw),
			n: 1
		});
	}
	return [...counts.values()].sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, "fr")).slice(0, limit).map((c) => ({
		city: c.label,
		members: c.n
	}));
}
/**
* L'alerte sorties est allumée par défaut : elle part à chaque membre actif du
* rayon, sauf à ceux qui l'ont coupée. Un membre qui coupe tous ses emails la
* coupe aussi (reprise ALR6 du 14/11/2026). Ces choix se respectent.
*/
function outingAlertLine(stopped) {
	if (stopped <= 0) return "L'alerte sorties part à tous les membres actifs du rayon d'une sortie.";
	return `L'alerte sorties part à tous les membres actifs du rayon d'une sortie, sauf ${stopped} ${stopped > 1 ? "membres qui l'ont coupée" : "membre qui l'a coupée"}.`;
}
var QUERY_KEY = ["admin-outings-overview"];
var STATE_TONE = {
	hidden: "bg-destructive/10 text-destructive",
	cancelled: "bg-muted text-muted-foreground",
	past: "bg-muted text-muted-foreground",
	full: "bg-pastel-honey text-pastel-honey-ink",
	open: "bg-pastel-sage text-pastel-sage-ink"
};
function categoryLabel(value) {
	return OUTING_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}
/**
* Lot SORT5 : les sorties vues par un admin. Une lecture (admin_outings_overview)
* pour les compteurs de pilotage et la liste ; masquer et rétablir passent par
* une confirmation et laissent une ligne au journal.
*/
function AdminOutings() {
	const queryClient = useQueryClient();
	const [filter, setFilter] = (0, import_react.useState)("all");
	const { data, isLoading, isError, refetch } = useQuery({
		queryKey: QUERY_KEY,
		queryFn: async () => {
			try {
				return await fetchAdminOutingsOverview();
			} catch (error) {
				reportAdminReadError("admin_outings_overview", error);
				throw error;
			}
		},
		staleTime: 6e4,
		retry: 1
	});
	const rows = (0, import_react.useMemo)(() => filterAdminOutings(data?.outings ?? [], filter), [data, filter]);
	const toggleHidden = async (row, hidden) => {
		if (!(await setAdminOutingHidden(row.id, hidden)).ok) {
			toast.error(hidden ? "Masquage impossible pour le moment." : "Rétablissement impossible pour le moment.");
			return;
		}
		const logged = await logAdminAction({
			action: hidden ? "outing_hidden" : "outing_restored",
			targetType: "outing",
			targetId: row.id,
			metadata: {
				title: row.title,
				reports_open: row.reports_open
			}
		});
		const done = hidden ? "Sortie masquée" : "Sortie rétablie";
		if (logged.ok) toast.success(done);
		else toast.warning(`${done}, journal à compléter.`);
		await queryClient.invalidateQueries({ queryKey: QUERY_KEY });
	};
	const c = data?.counters;
	const fill = c ? adminFillRate(c) : null;
	const launching = !!c && c.published_total === 0;
	const cities = useQuery({
		queryKey: ["admin-outings-active-cities"],
		enabled: launching,
		staleTime: 6e5,
		queryFn: async () => {
			const since = (/* @__PURE__ */ new Date(Date.now() - 2592e6)).toISOString();
			try {
				const { rows } = await fetchAllRows((from, to) => supabase.from("profiles").select("id, city").gte("last_seen_at", since).order("id", { ascending: true }).range(from, to));
				return topActiveCities(rows, 5);
			} catch (error) {
				reportAdminReadError("Sorties : villes actives", error);
				throw error;
			}
		}
	});
	const settings = c && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-label": "État des drapeaux",
		className: "flex flex-wrap gap-2",
		children: ADMIN_OUTING_FLAGS.map((f) => {
			const on = c.flags[f.key] === true;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				"data-testid": `flag-${f.key}`,
				className: cn("rounded-full px-3 py-1 text-xs font-medium", on ? "bg-pastel-sage text-pastel-sage-ink" : "bg-muted text-muted-foreground"),
				children: [
					f.label,
					" : ",
					on ? "allumé" : "éteint"
				]
			}, f.key);
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Alerte sorties",
		className: "rounded-xl border border-border bg-card p-4 space-y-1",
		"data-testid": "outing-alert-block",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-base font-semibold",
				children: "Alerte sorties"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: outingAlertLine(c.alerts_stopped)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Relevé du 29/11/2026 : 116 membres l'ont coupée en se désinscrivant de tous les emails (reprise du 14/11), 1 membre l'a coupée elle-même. Leur choix reste tel quel."
			})
		]
	})] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
			title: "Sorties",
			description: "Les sorties proposées par les membres, leurs inscrits et les alertes. Masquer retire une sortie des listes et de sa fiche."
		}), isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingState, {}) : isError || !data || !c ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, { onRetry: () => refetch() }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			launching ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": "Lancer les sorties",
				className: "rounded-xl border border-primary/30 bg-pastel-sage/30 p-5 space-y-3",
				"data-testid": "outing-launch",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-lg font-semibold",
						children: "La rubrique attend sa première sortie"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: "Une première sortie montre l'exemple : une balade, une soirée jeux, un atelier au jardin. Les membres du rayon la reçoivent par l'alerte sorties."
					}),
					cities.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Lecture des villes…"
					}) : cities.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Villes indisponibles pour le moment."
					}) : (cities.data?.length ?? 0) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mb-1",
						children: "Villes où les membres sont le plus actifs ce mois-ci (ville du profil)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "flex flex-wrap gap-2",
						"data-testid": "outing-launch-cities",
						children: cities.data.map((city) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-full bg-card border border-border px-3 py-1 text-sm",
							children: [
								city.city,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tabular-nums text-muted-foreground",
									children: [
										"· ",
										city.members,
										" ",
										city.members > 1 ? "membres" : "membre"
									]
								})
							]
						}, city.city))
					})] }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "min-h-11",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/sorties/proposer",
							"data-testid": "outing-launch-cta",
							children: "Proposer la première sortie"
						})
					})
				]
			}) : settings,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				open: !launching,
				className: "space-y-3 [&>summary]:cursor-pointer",
				"data-testid": "outing-pilotage",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
						className: "text-sm font-medium text-muted-foreground",
						children: launching ? "Réglages et chiffres de pilotage" : "Chiffres de pilotage"
					}),
					launching && settings,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-label": "Pilotage",
						className: "grid grid-cols-2 gap-3 lg:grid-cols-4 mt-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
								label: "Sorties publiées",
								value: c.published_total,
								hint: `${c.published_30d} sur 30 jours, ${c.organizers} ${c.organizers > 1 ? "organisateurs" : "organisateur"}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
								label: "Avec au moins un inscrit",
								value: c.with_attendee,
								hint: fill === null ? "Aucune sortie publiée" : `${fill} % des sorties publiées`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
								label: "« Je viens »",
								value: c.joins_total,
								hint: adminSourcesLabel(c.joins_by_source)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
								label: "Alertes posées",
								value: c.alerts_sent,
								hint: `${c.alerts_sent_7d} sur 7 jours`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
								label: "À venir, ouvertes",
								value: c.upcoming_open
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
								label: "Annulées",
								value: c.cancelled,
								hint: `${c.left_total} places libérées par des inscrits`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
								label: "Masquées",
								value: c.hidden,
								tone: c.hidden > 0 ? "warning" : "default"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
								label: "Signalements ouverts",
								value: c.reports_open,
								tone: c.reports_open > 0 ? "destructive" : "default",
								hint: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/admin/reports",
									className: "underline",
									children: "Ouvrir les signalements"
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-label": "Origine des inscrits",
						className: "rounded-xl border border-border bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-base font-semibold",
							children: "Origine des « Je viens »"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
							className: "mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4",
							children: ADMIN_OUTING_SOURCES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-xs text-muted-foreground",
								children: s.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "font-heading text-xl font-semibold tabular-nums",
								children: Number(c.joins_by_source[s.value] ?? 0)
							})] }, s.value))
						})]
					})
				]
			}),
			!launching && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": "Liste des sorties",
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-heading text-base font-semibold",
						children: [
							rows.length,
							" ",
							rows.length > 1 ? "sorties" : "sortie"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ToggleGroup, {
						type: "single",
						value: filter,
						onValueChange: (v) => v && setFilter(v),
						variant: "outline",
						size: "sm",
						"aria-label": "Filtrer les sorties",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleGroupItem, {
								value: "all",
								children: "Toutes"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleGroupItem, {
								value: "upcoming",
								children: "À venir"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleGroupItem, {
								value: "attention",
								children: "À regarder"
							})
						]
					})]
				}), rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, { children: filter === "all" ? "Aucune sortie publiée pour le moment." : "Aucune sortie dans cette vue." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: rows.map((row) => {
						const state = adminOutingState(row);
						const away = organizerAway(row);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							"data-testid": "admin-outing-row",
							className: "rounded-xl border border-border bg-card p-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
													to: `/sorties/${row.slug}`,
													className: "font-medium text-foreground underline-offset-2 hover:underline",
													children: row.title
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: cn("rounded-full px-2 py-0.5 text-xs font-medium", STATE_TONE[state]),
													children: ADMIN_OUTING_STATE_LABEL[state]
												}),
												row.reports_open > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive",
													children: [
														row.reports_open,
														" ",
														row.reports_open > 1 ? "signalements" : "signalement"
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm text-muted-foreground",
											children: [
												outingDateLabel(row.starts_at),
												" · ",
												categoryLabel(row.category),
												row.place_kind === "online" ? " · En ligne" : row.city ? ` · ${row.city}` : ""
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-medium tabular-nums",
													children: adminPlacesLabel(row)
												}),
												" places prises ·",
												" ",
												adminSourcesLabel(row.sources),
												row.alerts_sent > 0 ? ` · ${row.alerts_sent} ${row.alerts_sent > 1 ? "alertes posées" : "alerte posée"}` : ""
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: cn("text-sm", away ? "text-destructive" : "text-muted-foreground"),
											children: [
												"Organisée par",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
													to: `/admin/users?user=${row.organizer_id}`,
													className: "underline",
													children: row.organizer_first_name || "un membre"
												}),
												" ",
												"· ",
												lastSeenLabel(row.organizer_last_seen_at)
											]
										})
									]
								}), row.hidden_at ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
									trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										size: "sm",
										children: "Rétablir"
									}),
									title: "Rétablir cette sortie ?",
									description: `« ${row.title} » revient dans les listes et sa fiche redevient lisible. Les signalements se traitent dans leur écran.`,
									confirmLabel: "Rétablir",
									onConfirm: () => toggleHidden(row, false)
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
									trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										size: "sm",
										children: "Masquer"
									}),
									title: "Masquer cette sortie ?",
									description: `« ${row.title} » sort des listes et sa fiche se ferme. Les inscrits restent sans message : écrivez-leur si la sortie est maintenue ailleurs.`,
									confirmLabel: "Masquer",
									destructive: true,
									onConfirm: () => toggleHidden(row, true)
								})]
							})
						}, row.id);
					})
				})]
			})
		] })]
	});
}
//#endregion
export { AdminOutings as default };
