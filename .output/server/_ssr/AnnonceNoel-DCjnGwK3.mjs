import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as Camera } from "../_libs/lucide-react26.mjs";
import { n as DoorOpen, t as Sofa } from "../_libs/lucide-react56.mjs";
import { t as Image } from "../_libs/lucide-react89.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Trees } from "../_libs/lucide-react154.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { a as compressImageFile } from "./compressImage-BmVg-5mv.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AnnonceNoel-DCjnGwK3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NOEL_V3_TEMPLATES = {
	pret: "owner-noel-v3-pret",
	photo: "owner-noel-v3-photo",
	logement: "owner-noel-v3-logement"
};
[...Object.values(NOEL_V3_TEMPLATES)];
[...Object.values(NOEL_V3_TEMPLATES)];
/**
* Preuve affichée dans les emails et la page. Base du 14/10/2026 : 46
* annonces sur 63 publiées ont reçu une candidature (73 %), première
* candidature en 23 heures (médiane). « Près de 3 sur 4 » plutôt que
* « 3 sur 4 » : 73 % est sous 75 %.
*/
var NOEL_V3_PROOF = "Près de 3 annonces publiées sur 4 reçoivent des candidatures, les premières arrivent en général sous 24 heures.";
var NOEL_V3_FREE_LINE = "Guardiens est gratuit. Les gardiens vous écrivent, et c'est vous qui choisissez.";
var NOEL_DATE_OPTIONS = {
	vacances: {
		start: "2026-12-19",
		end: "2027-01-03",
		label: "Toutes les vacances, du 19 décembre au 3 janvier"
	},
	noel: {
		start: "2026-12-20",
		end: "2026-12-27",
		label: "Noël, du 20 au 27 décembre"
	},
	nouvel_an: {
		start: "2026-12-26",
		end: "2027-01-02",
		label: "Le Nouvel An, du 26 décembre au 2 janvier"
	}
};
NOEL_DATE_OPTIONS.vacances;
var MONTHS = [
	"janvier",
	"février",
	"mars",
	"avril",
	"mai",
	"juin",
	"juillet",
	"août",
	"septembre",
	"octobre",
	"novembre",
	"décembre"
];
/** « 19 décembre », « 1er janvier ». */
function frDay(iso) {
	const [, m, d] = iso.split("-").map((x) => parseInt(x, 10));
	return `${d === 1 ? "1er" : d} ${MONTHS[(m || 1) - 1]}`;
}
/** « Du 19 décembre au 3 janvier ». */
function frRange(start, end) {
	return `Du ${frDay(start)} au ${frDay(end)}`;
}
/** Première lettre en majuscule, affichage seulement. */
function capitalizeName(name) {
	const n = (name ?? "").trim();
	return n ? n.charAt(0).toLocaleUpperCase("fr-FR") + n.slice(1) : "";
}
/** « Mila », « Mila et Rex », « Mila, Rex et Nala ». Aucun genre deviné. */
function petNamesLabel(names) {
	const n = names.map(capitalizeName).filter(Boolean);
	if (n.length === 0) return "";
	if (n.length === 1) return n[0];
	return `${n.slice(0, -1).join(", ")} et ${n[n.length - 1]}`;
}
/**
* Email de Noël v3 (lot V1) : appel de la fonction annonce-noel et règles
* pures de la page /annonce-noel/:jeton. Logique de dates, d'animaux et de
* textes partagée avec le serveur (supabase/functions/_shared/owner-noel-v3.ts).
*/
async function callAnnonceNoel(token, body) {
	const { data, error } = await supabase.functions.invoke("annonce-noel", { body: {
		token,
		...body
	} });
	if (error) {
		const ctx = error.context;
		try {
			return ctx ? await ctx.json() : {
				ok: false,
				reason: "error"
			};
		} catch {
			return {
				ok: false,
				reason: "error"
			};
		}
	}
	return data;
}
/**
* Prochain écran. Les questions (animaux, dates) ne s'ouvrent que pour un
* logement décrit sur cette page : un propriétaire qui avait déjà décrit son
* logement va droit à la photo ou à l'annonce, dates modifiables ensuite.
*/
function nextStep(s) {
	if (!s.has_property) return "logement";
	if (s.questions && !s.pets_answered) return "pets";
	if (s.questions && !s.dates_answered) return "dates";
	if (s.photo_count === 0) return "photo";
	return "ready";
}
/** « 1 sur 3 » à « 3 sur 3 » pour les questions, rien ailleurs. */
function stepLabel(step) {
	if (step === "logement") return "1 sur 3";
	if (step === "pets") return "2 sur 3";
	if (step === "dates") return "3 sur 3";
	return null;
}
var PLACE_TYPES = [
	{
		type: "house",
		label: "Une maison",
		noted: "Une maison, c'est noté"
	},
	{
		type: "apartment",
		label: "Un appartement",
		noted: "Un appartement, c'est noté"
	},
	{
		type: "other",
		label: "Un autre lieu",
		noted: "C'est noté"
	}
];
var notedLine = (type) => PLACE_TYPES.find((p) => p.type === type)?.noted ?? "C'est noté";
var isPlaceType = (v) => v === "house" || v === "apartment" || v === "other";
/** Adresse de publication : la fiche de l'annonce, connexion demandée si besoin. */
var publishHref = (draftId) => `/sits/${draftId}?publier=1`;
var editHref = (draftId) => `/sits/${draftId}/edit`;
/** Libellé de proximité de l'écran prêt : « 90 gardiens à moins de 50 km la découvrent dès sa publication. » */
function readyNearbyLine(count) {
	if (!count || count <= 0) return null;
	return `${count === 1 ? "1 gardien" : `${count} gardiens`} à moins de 50 km ${count === 1 ? "la découvre" : "la découvrent"} dès sa publication.`;
}
/** Extension acceptée par la fonction (jpg, jpeg, png, webp). */
function photoExt(file) {
	const t = (file.type ?? "").toLowerCase();
	if (t === "image/png") return "png";
	if (t === "image/webp") return "webp";
	return "jpg";
}
/**
* /annonce-noel/:token (lot V1, email de Noël v3)
*
* Page mobile à jeton, sans connexion : trois questions pour qui n'avait pas
* décrit son logement (logement, animaux, dates), une photo, puis l'annonce
* préparée côté serveur. La publication passe par la fiche de l'annonce, avec
* connexion. Maquettes Claude Design « Guardiens · Email Noël v3 »
* (PageQuestions, PagePhoto, PagePrete).
*/
var TYPE_WORD = {
	house: "Maison",
	apartment: "Appartement",
	farm: "Ferme",
	chalet: "Chalet",
	other: "Logement"
};
var PET_CHOICES = [
	{
		kind: "dog",
		label: "Un chien",
		placeholder: "Prénom du chien"
	},
	{
		kind: "cat",
		label: "Un chat",
		placeholder: "Prénom du chat"
	},
	{
		kind: "other",
		label: "D'autres animaux",
		placeholder: "Prénom de l'animal"
	}
];
var todayIso = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(/* @__PURE__ */ new Date());
var Shell = ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
	className: "min-h-screen min-w-0 bg-background px-4 pb-16 pt-6",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: "Votre annonce de Noël | Guardiens",
		description: "Votre annonce de Noël, préparée en quelques gestes.",
		noindex: true
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-[520px]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-6 font-heading text-[22px] font-semibold text-primary",
			children: "guardiens"
		}), children]
	})]
});
var Eyebrow = ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
	className: "text-[12px] font-semibold uppercase tracking-[0.14em] text-[#8A5C38]",
	children
});
var Progress = ({ step }) => {
	const label = stepLabel(step);
	if (!label) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-6",
		"data-testid": "noel-progress",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-1.5 w-full overflow-hidden rounded-full bg-muted",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-full rounded-full bg-primary transition-all",
				style: { width: `${step === "logement" ? 33 : step === "pets" ? 66 : 100}%` }
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-[13px] text-muted-foreground",
			children: label
		})]
	});
};
var Faces = ({ sitters }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "flex shrink-0",
	children: sitters.slice(0, 3).map((s, i) => s.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: avatarImageUrl(s.avatarUrl, 80),
		alt: s.firstName,
		className: `h-10 w-10 rounded-full border-2 border-background object-cover ${i ? "-ml-2.5" : ""}`
	}, s.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `flex h-10 w-10 items-center justify-center rounded-full border-2 border-background bg-primary/10 font-heading font-semibold text-primary ${i ? "-ml-2.5" : ""}`,
		children: (s.firstName || "G").charAt(0).toUpperCase()
	}, s.id))
});
var AnnonceNoel = () => {
	const { token = "" } = useParams$1();
	const [params] = useSearchParams();
	const [view, setView] = (0, import_react.useState)({ kind: "loading" });
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [actionError, setActionError] = (0, import_react.useState)(null);
	const started = (0, import_react.useRef)(false);
	const tracked = (0, import_react.useRef)("");
	const apply = (0, import_react.useCallback)(async (body) => {
		const res = await callAnnonceNoel(token, body);
		if (!res.ok) {
			const state = res.state;
			const reason = res.reason;
			if (state && state !== "valid") {
				setView({
					kind: "error",
					state
				});
				return null;
			}
			if (reason === "rate_limited") {
				setView({
					kind: "error",
					reason
				});
				return null;
			}
			setActionError("Ce choix n'a pas pu être enregistré. Réessayez dans un instant.");
			return null;
		}
		let data = res;
		if (!data.published && nextStep(data) === "ready" && !data.draft) {
			const prepared = await callAnnonceNoel(token, { mode: "prepare" });
			if (prepared.ok) data = prepared;
		}
		setActionError(null);
		setView({
			kind: "ready",
			data
		});
		return data;
	}, [token]);
	(0, import_react.useEffect)(() => {
		if (started.current) return;
		started.current = true;
		(async () => {
			const first = await apply({ mode: "peek" });
			const type = params.get("type");
			if (first && !first.has_property && isPlaceType(type)) {
				setBusy(true);
				try {
					await apply({
						mode: "property",
						type
					});
				} finally {
					setBusy(false);
				}
			}
		})();
	}, [apply, params]);
	const run = async (body) => {
		setBusy(true);
		try {
			await apply(body);
		} finally {
			setBusy(false);
		}
	};
	const data = view.kind === "ready" ? view.data : null;
	const step = data ? data.published ? null : nextStep(data) : null;
	(0, import_react.useEffect)(() => {
		if (!data || !step || tracked.current === step) return;
		tracked.current = step;
		trackEvent("noel_v3_page_step", {
			source: "annonce_noel",
			anonymous: true,
			metadata: {
				step,
				variant: data.variant
			}
		});
	}, [data, step]);
	if (view.kind === "loading") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-muted-foreground",
		children: "Un instant…"
	}) });
	if (view.kind === "error") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-testid": "noel-error",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-heading text-[26px] leading-tight text-foreground",
			children: view.reason === "rate_limited" ? "Beaucoup de demandes en peu de temps. Réessayez dans quelques minutes." : "Ce lien a expiré. Retrouvez votre annonce en vous connectant à votre espace."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			className: "mt-6 h-[50px] rounded-full px-8 text-[16px]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login?redirect=/dashboard",
				children: "Me connecter"
			})
		})]
	}) });
	const d = view.data;
	if (d.published) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-testid": "noel-published",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-[28px] leading-tight text-foreground",
				children: "Votre annonce est en ligne."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-[16px] leading-relaxed text-muted-foreground",
				children: "Les gardiens à proximité la découvrent et vous écrivent. Vous les retrouvez dans votre espace."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "mt-6 h-[50px] rounded-full px-8 text-[16px]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/dashboard",
					children: "Aller à mon espace"
				})
			})
		]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		step && step !== "ready" && step !== "photo" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, { step }) : null,
		actionError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-4 rounded-xl bg-destructive/10 p-3 text-[14px] text-destructive",
			role: "alert",
			children: actionError
		}) : null,
		step === "logement" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceStep, {
			busy,
			onPick: (type) => run({
				mode: "property",
				type
			})
		}),
		step === "pets" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PetsStep, {
			busy,
			noted: notedLine(d.property_type),
			onSubmit: (b) => run(b)
		}),
		step === "dates" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DatesStep, {
			busy,
			onSubmit: (b) => run(b)
		}),
		step === "photo" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoStep, {
			token,
			data: d,
			questions: d.questions,
			onDone: (b) => run(b),
			onError: setActionError
		}),
		step === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadyStep, {
			data: d,
			busy,
			onRetry: () => run({ mode: "prepare" })
		})
	] });
};
var PlaceStep = ({ busy, onPick }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	"data-testid": "noel-step-logement",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Votre annonce de Noël" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-2 font-heading text-[28px] leading-tight text-foreground",
			children: "Vous vivez dans :"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-5 grid gap-3",
			children: PLACE_TYPES.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				disabled: busy,
				onClick: () => onPick(p.type),
				className: "h-[54px] justify-start rounded-2xl px-5 text-[16px] font-semibold",
				children: p.label
			}, p.type))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-[14px] text-muted-foreground",
			children: "Ensuite : qui reste à la maison, vos dates, une photo."
		})
	]
});
var PetsStep = ({ busy, noted, onSubmit }) => {
	const [kinds, setKinds] = (0, import_react.useState)([]);
	const [alone, setAlone] = (0, import_react.useState)(false);
	const [names, setNames] = (0, import_react.useState)({});
	const toggle = (k) => {
		setAlone(false);
		setKinds((cur) => cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]);
	};
	const ready = alone || kinds.length > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-testid": "noel-step-pets",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[14px] font-medium text-primary",
				children: noted
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-heading text-[28px] leading-tight text-foreground",
				children: "Qui reste à la maison ?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 grid grid-cols-2 gap-3",
				children: [PET_CHOICES.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: kinds.includes(p.kind) ? "default" : "outline",
					"aria-pressed": kinds.includes(p.kind),
					onClick: () => toggle(p.kind),
					className: "h-[52px] rounded-2xl text-[15px] font-semibold",
					children: p.label
				}, p.kind)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: alone ? "default" : "outline",
					"aria-pressed": alone,
					onClick: () => {
						setAlone(true);
						setKinds([]);
					},
					className: "h-[52px] rounded-2xl text-[15px] font-semibold",
					children: "La maison seule"
				})]
			}),
			kinds.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 grid gap-3",
				children: kinds.map((k) => {
					const c = PET_CHOICES.find((p) => p.kind === k);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1.5 text-[14px] text-muted-foreground",
						children: ["Son prénom", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: names[k] ?? "",
							maxLength: 40,
							placeholder: c.placeholder,
							onChange: (e) => setNames((n) => ({
								...n,
								[k]: e.target.value
							})),
							className: "h-[48px] rounded-xl border border-input bg-background px-4 text-[16px] text-foreground"
						})]
					}, k);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-[14px] text-muted-foreground",
				children: "Plusieurs animaux ? Choisissez-les tous, vous ajoutez leurs prénoms ensuite."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				disabled: !ready || busy,
				className: "mt-6 h-[52px] w-full rounded-full text-[16px]",
				onClick: () => onSubmit(alone ? {
					mode: "pets",
					none: true
				} : {
					mode: "pets",
					pets: kinds.map((k) => ({
						kind: k,
						...names[k]?.trim() ? { name: names[k].trim() } : {}
					}))
				}),
				children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : "Continuer"
			})
		]
	});
};
var DatesStep = ({ busy, onSubmit }) => {
	const [choice, setChoice] = (0, import_react.useState)(null);
	const [start, setStart] = (0, import_react.useState)("");
	const [end, setEnd] = (0, import_react.useState)("");
	const today = todayIso();
	const ready = choice !== null && (choice !== "autres" || !!start && !!end && start >= today && end > start);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-testid": "noel-step-dates",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-[28px] leading-tight text-foreground",
				children: "Vous partez quand ?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 grid gap-3",
				children: [Object.keys(NOEL_DATE_OPTIONS).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: choice === k ? "default" : "outline",
					"aria-pressed": choice === k,
					onClick: () => setChoice(k),
					className: "h-auto min-h-[52px] justify-start whitespace-normal rounded-2xl px-5 py-3 text-left text-[15px] font-semibold",
					children: NOEL_DATE_OPTIONS[k].label
				}, k)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: choice === "autres" ? "default" : "outline",
					"aria-pressed": choice === "autres",
					onClick: () => setChoice("autres"),
					className: "h-[52px] justify-start rounded-2xl px-5 text-[15px] font-semibold",
					children: "D'autres dates"
				})]
			}),
			choice === "autres" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "grid gap-1.5 text-[14px] text-muted-foreground",
					children: ["Départ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "date",
						min: today,
						value: start,
						onChange: (e) => setStart(e.target.value),
						className: "h-[48px] rounded-xl border border-input bg-background px-3 text-[16px] text-foreground"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "grid gap-1.5 text-[14px] text-muted-foreground",
					children: ["Retour", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "date",
						min: start || today,
						value: end,
						onChange: (e) => setEnd(e.target.value),
						className: "h-[48px] rounded-xl border border-input bg-background px-3 text-[16px] text-foreground"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-[14px] text-muted-foreground",
				children: "Vos dates restent modifiables jusqu'à la publication."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				disabled: !ready || busy,
				className: "mt-6 h-[52px] w-full rounded-full text-[16px]",
				onClick: () => onSubmit(choice === "autres" ? {
					mode: "dates",
					start,
					end
				} : {
					mode: "dates",
					choice
				}),
				children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : "Continuer"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-center text-[14px] text-muted-foreground",
				children: "Ensuite, une photo de chez vous."
			})
		]
	});
};
var PhotoStep = ({ token, data, questions, onDone, onError }) => {
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const camera = (0, import_react.useRef)(null);
	const gallery = (0, import_react.useRef)(null);
	const send = async (file) => {
		if (!file) return;
		setUploading(true);
		onError(null);
		try {
			const compressed = await compressImageFile(file, 5, 1200);
			const slot = await callAnnonceNoel(token, {
				mode: "photo_url",
				ext: photoExt(compressed)
			});
			if (!slot.ok || !slot.path || !slot.upload_token) throw new Error("upload_url");
			const { error } = await supabase.storage.from("property-photos").uploadToSignedUrl(slot.path, slot.upload_token, compressed, { contentType: compressed.type || "image/jpeg" });
			if (error) throw error;
			await onDone({
				mode: "photo_done",
				path: slot.path
			});
		} catch {
			onError("La photo n'a pas pu être envoyée. Réessayez, ou choisissez-en une autre.");
		} finally {
			setUploading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-testid": "noel-step-photo",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: questions ? "Dernière étape" : "Votre annonce de Noël" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-heading text-[28px] leading-tight text-foreground",
				children: "Une photo de chez vous."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-[16px] leading-relaxed text-muted-foreground",
				children: "C'est la première chose que voient les gardiens. Une pièce de vie, le jardin ou l'entrée, à la lumière du jour, téléphone tenu à l'horizontale."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 grid grid-cols-3 gap-3",
				children: [
					{
						icon: Sofa,
						label: "Le salon"
					},
					{
						icon: Trees,
						label: "Le jardin"
					},
					{
						icon: DoorOpen,
						label: "L'entrée"
					}
				].map(({ icon: Icon, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-3 text-[13px] text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
						className: "h-6 w-6 text-primary",
						"aria-hidden": true
					}), label]
				}, label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: camera,
				type: "file",
				accept: "image/*",
				capture: "environment",
				className: "hidden",
				"data-testid": "noel-camera",
				onChange: (e) => {
					send(e.target.files?.[0]);
					e.target.value = "";
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: gallery,
				type: "file",
				accept: "image/*",
				className: "hidden",
				"data-testid": "noel-gallery",
				onChange: (e) => {
					send(e.target.files?.[0]);
					e.target.value = "";
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				disabled: uploading,
				className: "mt-6 h-[52px] w-full rounded-full text-[16px]",
				onClick: () => camera.current?.click(),
				children: uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-5 w-5 animate-spin" }), "Envoi de la photo…"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "mr-2 h-5 w-5" }), "Prendre une photo"] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				disabled: uploading,
				className: "mt-3 h-[52px] w-full rounded-full text-[16px]",
				onClick: () => gallery.current?.click(),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "mr-2 h-5 w-5" }), "Choisir dans ma galerie"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-center text-[14px] text-muted-foreground",
				children: "Vous changez votre photo quand vous voulez, depuis votre profil."
			}),
			data.nearby?.label ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-6 text-[14px] text-muted-foreground",
				children: [
					data.nearby.label,
					". ",
					NOEL_V3_PROOF
				]
			}) : null
		]
	});
};
var ReadyStep = ({ data, busy, onRetry }) => {
	const draft = data.draft;
	if (!draft) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-testid": "noel-ready-missing",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-heading text-[26px] leading-tight text-foreground",
			children: "Votre annonce se prépare."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			disabled: busy,
			className: "mt-6 h-[52px] w-full rounded-full text-[16px]",
			onClick: onRetry,
			children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : "Préparer mon annonce"
		})]
	});
	const photo = draft.cover_photo_url || data.photo_url;
	const dates = draft.start_date && draft.end_date ? frRange(draft.start_date, draft.end_date) : frRange(data.dates.start, data.dates.end);
	const pets = petNamesLabel(data.pets.map((p) => p.name));
	const meta = [
		dates,
		TYPE_WORD[data.property_type ?? ""] ?? "Logement",
		pets
	].filter(Boolean).join(" · ");
	const nearbyLine = data.has_city ? readyNearbyLine(data.nearby?.count) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-testid": "noel-step-ready",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-[30px] leading-tight text-foreground",
				children: "Votre annonce de Noël est prête."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-[16px] text-muted-foreground",
				children: "Relisez-la, puis publiez. Vous pourrez la modifier ensuite."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "mt-5 overflow-hidden rounded-2xl border border-border bg-card",
				children: [photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: photo,
					alt: "Votre photo du logement",
					className: "aspect-[4/3] w-full object-cover"
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-[21px] leading-snug text-foreground",
							children: draft.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-[14px] text-muted-foreground",
							children: meta
						}),
						draft.text ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 whitespace-pre-line text-[15px] leading-relaxed text-foreground",
							children: draft.text
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: editHref(draft.id),
							className: "mt-3 inline-block text-[15px] font-semibold text-primary underline-offset-4 hover:underline",
							children: "Modifier le texte ou les dates"
						})
					]
				})]
			}),
			nearbyLine ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 flex items-center gap-3",
				"data-testid": "noel-ready-nearby",
				children: [data.nearby?.sitters?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Faces, { sitters: data.nearby.sitters }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[15px] text-foreground",
					children: nearbyLine
				})]
			}) : !data.has_city ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 rounded-2xl border border-border bg-card p-4",
				"data-testid": "noel-ready-no-city",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[15px] text-foreground",
					children: "Ajoutez votre commune : votre annonce apparaît aux gardiens qui habitent à proximité."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/owner-profile",
					className: "mt-2 inline-block text-[15px] font-semibold text-primary underline-offset-4 hover:underline",
					children: "Ajouter ma commune"
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "mt-6 h-[54px] w-full rounded-full text-[17px] font-semibold",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: publishHref(draft.id),
					"data-testid": "noel-publish",
					onClick: () => {
						trackEvent("noel_v3_publish_clicked", {
							source: "annonce_noel",
							anonymous: true,
							metadata: { variant: data.variant }
						});
					},
					children: "Publier mon annonce"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-center text-[14px] text-muted-foreground",
				children: NOEL_V3_FREE_LINE
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-center text-[13px] text-muted-foreground",
				children: "La publication se fait depuis votre compte Guardiens."
			})
		]
	});
};
//#endregion
export { AnnonceNoel as default };
