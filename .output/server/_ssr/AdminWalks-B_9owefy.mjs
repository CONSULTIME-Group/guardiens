import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { i as LoadingState, n as ErrorState, t as EmptyState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { t as logAdminAction } from "./adminJournal-BjyfBT48.mjs";
import { N as walkTags, S as reviewWalk, k as walkErrorMessage, m as fetchAdminWalkQueue } from "./walks-BlicACT3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminWalks-B_9owefy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot CLE5b2a (09/12/2026, maquette « Relecture des balades », GO de Jérémie) :
* /admin/balades. Balades en attente (en relecture et à corriger), la plus
* ancienne d'abord, contrôle automatique, distance au logement gardé, message
* à l'auteur ; Publier, Demander une correction (mot obligatoire), Refuser
* (mot obligatoire). La publication paie 10 points à l'auteur, le prévient et
* remet en file Prerender le guide et la fiche (walk_review).
*/
/** Âge lisible d'une balade en attente : « il y a 3 h », « il y a 2 j ». */
function waitingLabel(iso, now = /* @__PURE__ */ new Date()) {
	const h = Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 36e5));
	if (h < 1) return "à l'instant";
	if (h < 48) return `il y a ${h} h`;
	return `il y a ${Math.floor(h / 24)} j`;
}
function autoCheckLine(w) {
	if (w.auto_flags?.includes("coordonnees_retirees")) return "À vérifier : un numéro, une adresse mail ou un lien retiré du texte.";
	return `Contrôle automatique : rien à signaler (${w.body.length} caractères).`;
}
function WalkReviewCard({ w, onDone }) {
	const [note, setNote] = (0, import_react.useState)(w.review_note ?? "");
	const [busy, setBusy] = (0, import_react.useState)(null);
	const decide = async (decision) => {
		setBusy(decision);
		try {
			const r = await reviewWalk(w.id, decision, note.trim() || null);
			logAdminAction({
				action: `walk_${decision}`,
				targetType: "walk",
				targetId: w.id,
				metadata: { slug: r.slug }
			});
			toast.success(decision === "publiee" ? "Balade publiée." : decision === "a_corriger" ? "Correction demandée." : "Balade refusée.");
			onDone();
		} catch (e) {
			toast.error(walkErrorMessage(e));
		} finally {
			setBusy(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "space-y-3 rounded-2xl border border-border bg-card p-4",
		"data-testid": "admin-walk-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-start justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-lg font-semibold",
					children: w.name ?? w.start_label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						w.city,
						w.author_first_name,
						w.kind === "chien" ? "balade du chien" : w.from_sit ? "après une garde" : "depuis le guide",
						waitingLabel(w.updated_at)
					].filter(Boolean).join(" · ")
				})] }), w.status === "a_corriger" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-[#F6EFE6] px-3 py-1 text-xs font-semibold text-[#8A5D3B]",
					children: "Correction demandée"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `text-sm ${w.auto_flags?.length ? "font-semibold text-[#8A5D3B]" : "text-muted-foreground"}`,
				children: autoCheckLine(w)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[120px_1fr]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-muted-foreground",
						children: "Départ"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [
						w.start_label,
						w.start_from_guide ? " (guide)" : " (posé sur la carte)",
						" · ",
						w.start_lat.toFixed(4),
						", ",
						w.start_lng.toFixed(4)
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-muted-foreground",
						children: "Repères"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: walkTags(w).join(" · ") }),
					w.home_km != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-muted-foreground",
						children: "Logement gardé"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [
						"départ à ",
						String(w.home_km).replace(".", ","),
						" km"
					] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-muted-foreground",
						children: "Guide"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: w.guide_slug ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						className: "text-primary underline-offset-4 hover:underline",
						to: `/guides/${w.guide_slug}`,
						children: ["/guides/", w.guide_slug]
					}) : "aucun" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "whitespace-pre-line rounded-xl bg-muted/40 p-3 text-[15px] leading-relaxed",
				children: w.body
			}),
			w.photos?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: w.photos.map((src) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: src,
					target: "_blank",
					rel: "noreferrer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src,
						alt: "Photo envoyée",
						className: "h-24 w-32 rounded-lg object-cover"
					})
				}, src))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-1 text-sm font-semibold",
				children: ["Message à l'auteur (correction ou refus)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					rows: 2,
					value: note,
					onChange: (e) => setNote(e.target.value),
					placeholder: `Bonjour ${w.author_first_name ?? ""}, merci pour cette balade. Pouvez-vous préciser…`,
					className: "w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-normal"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "min-h-11",
						disabled: !!busy,
						onClick: () => decide("publiee"),
						"data-testid": "admin-walk-publish",
						children: "Publier"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						className: "min-h-11",
						disabled: !!busy || note.trim().length === 0,
						onClick: () => decide("a_corriger"),
						children: "Demander une correction"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						className: "min-h-11",
						disabled: !!busy || note.trim().length === 0,
						onClick: () => decide("refusee"),
						children: "Refuser"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Publier : 10 points à l'auteur, un message, la fiche et le guide remis en file Prerender."
			})
		]
	});
}
function AdminWalks() {
	const qc = useQueryClient();
	const { data, isLoading, error, refetch } = useQuery({
		queryKey: ["admin-walks"],
		queryFn: fetchAdminWalkQueue
	});
	const rows = data ?? [];
	const oldest = rows[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Balades",
				description: "Les balades à relire : celles partagées par les membres et les balades du chien partagées dans un guide. Publier les ajoute au guide de la ville."
			}),
			isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingState, {}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
				detail: String(error.message),
				onRetry: () => void refetch()
			}),
			!isLoading && !error && rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, { children: "Aucune balade en attente." }),
			rows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				"data-testid": "admin-walks-summary",
				children: [
					rows.length,
					" en attente · plus ancienne : ",
					oldest ? waitingLabel(oldest.updated_at) : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: rows.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalkReviewCard, {
					w,
					onDone: () => void qc.invalidateQueries({ queryKey: ["admin-walks"] })
				}, w.id))
			})
		]
	});
}
//#endregion
export { autoCheckLine, AdminWalks as default, waitingLabel };
