import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { i as startConversation } from "./conversation-CF0uIE-S.mjs";
import { n as publicFirstName, t as capitalizeFirstName } from "./displayName-Cn8PBXP8.mjs";
import { n as MISSION_SPOT_SMALL, r as missionSpotKey, t as MISSION_SPOT_LARGE } from "./missionSpotImages-DHsaz7MO.mjs";
import { c as sitModeLine, r as isMissionSitMode } from "./missionSitMode-BQRx8Q38.mjs";
import { t as MissionBadgesReceived } from "./MissionBadgesReceived-CkuvRzPl.mjs";
import { t as HelpCounts } from "./HelpCounts-CUNnEZQC.mjs";
import { t as needExcerpt } from "./needExcerpt-Dfemzo-8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/EntraideCards-BpgWJ5e_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Libellés surtout utiles pendant une garde : gardés, mais montrés après les autres. */
var SIT_SPECIFIC = /m[ée]dicament|premiers secours|piscine/i;
function shorten(label) {
	if (label.length <= 40) return label;
	const cut = label.slice(0, 39);
	const space = cut.lastIndexOf(" ");
	return `${(space > 20 ? cut.slice(0, space) : cut).replace(/[\s,;:]+$/, "")}…`;
}
/**
* Savoir-faire à montrer : nettoyés, sans doublon (casse et accents),
* libellés propres à la garde en dernier, 40 caractères et 4 au plus.
*/
function helperSkills(competences, max = 4) {
	const seen = /* @__PURE__ */ new Set();
	const all = [];
	for (const raw of competences ?? []) {
		const label = (raw ?? "").replace(/\s+/g, " ").trim();
		if (!label) continue;
		const key = label.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		all.push(label);
	}
	return [...all.filter((l) => !SIT_SPECIFIC.test(l)), ...all.filter((l) => SIT_SPECIFIC.test(l))].slice(0, max).map(shorten);
}
/** La personne dit pour quoi elle peut aider. */
function helperSaysHow(helper) {
	return helperSkills(helper.competences).length > 0 || !!helper.helps_with?.trim();
}
var DAY_MS = 864e5;
function daysSince(day, today) {
	if (!day) return null;
	const parsed = Date.parse(`${day.slice(0, 10)}T00:00:00Z`);
	if (Number.isNaN(parsed)) return null;
	const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
	return Math.max(0, Math.round((todayUtc - parsed) / DAY_MS));
}
/** Signal d'activité affiché sous le prénom, seulement quand il est récent. */
function helperActivityLabel(lastActiveOn, today = /* @__PURE__ */ new Date()) {
	const days = daysSince(lastActiveOn, today);
	if (days === null) return null;
	if (days <= 7) return "En ligne cette semaine";
	if (days <= 30) return "En ligne ce mois-ci";
	return null;
}
/**
* Ordre de la liste. Lieu connu : dans un rayon de 30 km, les personnes qui
* disent pour quoi elles peuvent aider d'abord, puis les autres, chacun par
* distance ; au-delà, la distance seule. Lieu inconnu : celles qui disent
* pour quoi elles peuvent aider d'abord, puis l'activité la plus récente.
* Tri stable, aucune personne retirée.
*/
function sortHelpers(helpers, distanceOf) {
	const rank = helpers.map((helper, index) => {
		const distance = distanceOf ? distanceOf(helper) : null;
		const says = helperSaysHow(helper);
		return {
			helper,
			index,
			tier: !distanceOf ? says ? 0 : 1 : distance !== null && distance <= 30 ? says ? 0 : 1 : 2,
			distance,
			active: helper.last_active_on ? Date.parse(`${helper.last_active_on.slice(0, 10)}T00:00:00Z`) || 0 : 0
		};
	});
	rank.sort((a, b) => {
		if (a.tier !== b.tier) return a.tier - b.tier;
		if (distanceOf) {
			if (a.distance !== null && b.distance !== null && a.distance !== b.distance) return a.distance - b.distance;
			if (a.distance !== null && b.distance === null) return -1;
			if (a.distance === null && b.distance !== null) return 1;
		}
		if (a.active !== b.active) return b.active - a.active;
		return a.index - b.index;
	});
	return rank.map((entry) => entry.helper);
}
/** Premier message prérempli, modifiable avant envoi. */
function helperFirstMessage(firstName, skills) {
	const greet = firstName ? `Bonjour ${firstName},` : "Bonjour,";
	const named = skills.slice(0, 2);
	return `${greet}\n\n${named.length > 0 ? `J'ai vu que vous proposez votre aide pour : ${named.join(", ")}.` : "J'ai vu que vous êtes disponible pour donner un coup de main."} J'aurais peut-être besoin d'un coup de main bientôt, pourrait-on en parler ?\n\nMerci !`;
}
var dateLabel = (need) => {
	const value = need.end_date || need.date_needed;
	if (!value) return "À convenir ensemble";
	return new Intl.DateTimeFormat("fr-FR", {
		day: "numeric",
		month: "long",
		year: "numeric"
	}).format(new Date(value));
};
var locationLabel = (city, distance, showDistance) => {
	const place = capitalizeFirstName(city) || "Près de chez vous";
	if (!showDistance || distance === null) return place;
	if (distance < 2) return `${place}, tout près de chez vous`;
	return `${place}, à ${Math.round(distance)} km`;
};
var NeedCard = ({ need, distance, showDistance, compact = false }) => {
	const photo = need.photos?.[0] || null;
	const [avatarFailed, setAvatarFailed] = (0, import_react.useState)(false);
	const authorAvatar = !photo && !avatarFailed ? need.author_avatar_url || null : null;
	const authorName = capitalizeFirstName(need.author_first_name) || null;
	const spot = !photo && !authorAvatar ? MISSION_SPOT_LARGE[missionSpotKey(need.category, need.title)] : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: `border border-border bg-card ${compact ? "p-3" : "p-4 sm:p-5"} rounded-lg`,
		children: [
			photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `overflow-hidden rounded-md border border-border bg-muted ${compact ? "mb-3" : "mb-4"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: photo,
					alt: "",
					width: 640,
					height: 480,
					loading: "lazy",
					decoding: "async",
					className: "aspect-[4/3] w-full object-cover"
				})
			}) : authorAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `overflow-hidden rounded-md border border-border bg-muted ${compact ? "mb-3" : "mb-4"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: avatarImageUrl(authorAvatar, 640),
					alt: authorName ? `Portrait de ${authorName}, auteur du besoin` : "Portrait de l'auteur du besoin",
					width: 640,
					height: 480,
					loading: "lazy",
					decoding: "async",
					onError: () => setAvatarFailed(true),
					className: "aspect-[4/3] w-full object-cover"
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md border border-border bg-muted/40 ${compact ? "mb-3" : "mb-4"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: spot ?? void 0,
					alt: "",
					"aria-hidden": "true",
					width: 480,
					height: 480,
					loading: "lazy",
					decoding: "async",
					"data-testid": "need-card-spot",
					className: "h-[85%] w-auto object-contain"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-heading text-lg font-semibold text-foreground",
				children: need.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground",
				children: [
					photo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: dateLabel(need) }),
					!photo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: locationLabel(need.city, distance, showDistance) }),
					!photo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: dateLabel(need) }),
					need.response_count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						need.response_count,
						" personne",
						need.response_count > 1 ? "s ont" : " a",
						" dit je peux"
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				size: "sm",
				className: "mt-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/petites-missions/${need.slug || need.id}`,
					children: "Voir le détail"
				})
			})
		]
	});
};
/** Lot E13 : lieu, date et nombre de « Je peux », partagés par la ligne et la fenêtre. */
function needMetaLine(need, distance) {
	const city = capitalizeFirstName(need.city) || "Près de chez vous";
	return [
		distance === null ? city : distance < 2 ? `${city}, tout près de chez vous` : `à ${Math.round(distance)} km, ${city}`,
		isMissionSitMode(need.sit_mode) ? sitModeLine(need.sit_mode, capitalizeFirstName(need.author_first_name) || null) : null,
		dateLabel(need),
		need.response_count > 0 ? `${need.response_count} « Je peux »` : null
	].filter(Boolean).join(" · ");
}
/**
* Ligne de besoin, vue liste de l'Entraide.
* Lot E13 (24/10/2026) : sur téléphone, le titre prend toute la largeur (le
* bouton passe sous l'extrait), en police de lecture et non de titre, et un
* extrait de la description dit ce qui est demandé avant le « Je peux ».
* La ligne entière ouvre le détail, le bouton reste au-dessus.
*/
var NeedRow = ({ need, distance, state, onCanHelp, pending = false, look = null }) => {
	const photo = need.photos?.[0] || null;
	const [avatarFailed, setAvatarFailed] = (0, import_react.useState)(false);
	const authorAvatar = !photo && !avatarFailed ? need.author_avatar_url || null : null;
	const authorName = capitalizeFirstName(need.author_first_name) || null;
	const meta = needMetaLine(need, distance);
	const excerpt = needExcerpt(need.description, need.title, 280);
	const thumb = "h-14 w-14 sm:h-[72px] sm:w-[72px] shrink-0 rounded-md border border-border";
	if (look) {
		const lookThumb = "h-[52px] w-[52px] shrink-0 rounded-xl object-cover";
		const lookMeta = state === "own" ? `${meta} · Votre besoin` : state === "responded" ? `${meta} · Vous avez dit je peux` : meta;
		const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: photo,
				alt: "",
				width: 52,
				height: 52,
				loading: "lazy",
				decoding: "async",
				className: lookThumb
			}) : authorAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: avatarImageUrl(authorAvatar, 104),
				alt: "",
				width: 52,
				height: 52,
				loading: "lazy",
				decoding: "async",
				onError: () => setAvatarFailed(true),
				className: lookThumb
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: MISSION_SPOT_SMALL[missionSpotKey(need.category, need.title)],
				alt: "",
				"aria-hidden": "true",
				width: 52,
				height: 52,
				loading: "lazy",
				decoding: "async",
				className: `${lookThumb} bg-muted/40 object-contain p-1`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex min-w-0 flex-1 flex-col gap-0.5 text-left",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "m-0 font-body line-clamp-2 text-[17px] font-semibold leading-snug text-foreground",
					children: need.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "line-clamp-2 text-[15px] leading-snug text-muted-foreground",
					children: lookMeta
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
				className: "h-[22px] w-[22px] shrink-0 text-muted-foreground",
				"aria-hidden": "true"
			})
		] });
		const rowClass = "flex min-h-[84px] w-full items-center gap-3 py-2.5 text-foreground no-underline";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: "border-b border-border",
			"data-testid": "need-row",
			"data-look-row": look,
			children: look === "help" && state === "default" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onCanHelp,
				disabled: pending,
				className: rowClass,
				"aria-label": `${need.title}. Je peux aider`,
				children: inner
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: `/petites-missions/${need.slug || need.id}`,
				className: rowClass,
				children: inner
			})
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "relative grid grid-cols-[56px_minmax(0,1fr)] gap-x-3 gap-y-2 rounded-lg border border-border bg-card p-3 sm:grid-cols-[72px_minmax(0,1fr)] sm:p-4",
		"data-testid": "need-row",
		children: [
			photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: photo,
				alt: "",
				width: 72,
				height: 72,
				loading: "lazy",
				decoding: "async",
				className: `${thumb} object-cover sm:row-span-3`
			}) : authorAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: avatarImageUrl(authorAvatar, 144),
				alt: authorName ? `Portrait de ${authorName}, auteur du besoin` : "Portrait de l'auteur du besoin",
				width: 72,
				height: 72,
				loading: "lazy",
				decoding: "async",
				onError: () => setAvatarFailed(true),
				className: `${thumb} object-cover sm:row-span-3`
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: MISSION_SPOT_SMALL[missionSpotKey(need.category, need.title)],
				alt: "",
				"aria-hidden": "true",
				width: 72,
				height: 72,
				loading: "lazy",
				decoding: "async",
				"data-testid": "need-row-spot",
				className: `${thumb} bg-muted/40 object-contain p-1 sm:row-span-3`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "self-center font-body line-clamp-3 text-[15px] font-semibold leading-snug text-foreground sm:line-clamp-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/petites-missions/${need.slug || need.id}`,
					className: "after:absolute after:inset-0 after:content-['']",
					children: need.title
				})
			}),
			excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "col-span-2 line-clamp-2 text-sm leading-relaxed text-foreground/80 sm:col-span-1 sm:col-start-2",
				"data-testid": "need-row-excerpt",
				children: excerpt
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:col-start-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "min-w-0 line-clamp-2 text-xs leading-snug text-muted-foreground",
					children: meta
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative z-10 shrink-0",
					children: state === "own" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-semibold text-muted-foreground",
						children: "Votre besoin"
					}) : state === "responded" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-semibold text-primary",
						children: "Vous avez dit je peux"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						className: "min-h-11 rounded-full px-5",
						onClick: onCanHelp,
						disabled: pending,
						children: pending ? "Envoi..." : "Je peux"
					})
				})]
			})
		]
	});
};
/**
* Ouvre la conversation avec une personne prête à aider, premier message
* prérempli (lot E3). Sert aussi au retour d'inscription (?contact=, lot E4).
*/
async function openHelperConversation(helper, navigate) {
	const firstName = capitalizeFirstName(publicFirstName(helper.first_name)) || "";
	try {
		const { conversationId, error } = await startConversation({
			otherUserId: helper.id,
			context: "helper_inquiry"
		});
		if (!conversationId) {
			toast.error(error?.includes("soi-même") ? "Cette carte est la vôtre." : "La conversation sera disponible dans un instant. Réessayez.");
			return false;
		}
		const draft = helperFirstMessage(firstName, helperSkills(helper.competences));
		navigate(`/messages?c=${conversationId}&draft=${encodeURIComponent(draft)}`);
		return true;
	} catch {
		toast.error("La conversation sera disponible dans un instant. Réessayez.");
		return false;
	}
}
var HelperCard = ({ helper, distance, showDistance, compact = false, counts, badgeRows }) => {
	const { isAuthenticated } = useAuth();
	const navigate = useNavigate$1();
	const [opening, setOpening] = (0, import_react.useState)(false);
	const firstName = capitalizeFirstName(publicFirstName(helper.first_name)) || "Membre";
	const skills = helperSkills(helper.competences);
	const activity = helperActivityLabel(helper.last_active_on);
	const contact = async () => {
		if (!isAuthenticated) {
			navigate(`/inscription?redirect=${encodeURIComponent(`/petites-missions?contact=${helper.id}`)}`);
			return;
		}
		if (opening) return;
		setOpening(true);
		try {
			await openHelperConversation(helper, navigate);
		} finally {
			setOpening(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: `border border-border bg-card ${compact ? "p-3" : "p-4 sm:p-5"} rounded-lg`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
						className: "h-12 w-12 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							src: helper.avatar_url || void 0,
							alt: `Portrait de ${firstName}`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: firstName.charAt(0).toUpperCase() })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-heading text-lg font-semibold text-foreground",
								"data-testid": "helper-name",
								children: firstName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [locationLabel(helper.city, distance, showDistance), activity && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-primary",
									children: activity
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelpCounts, {
								userId: helper.id,
								className: "mt-1",
								counts
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionBadgesReceived, {
						profileId: helper.id,
						variant: "compact",
						rows: badgeRows
					})
				]
			}),
			skills.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: `mt-3 text-sm text-foreground ${compact ? "line-clamp-2" : ""}`,
				"data-testid": "helper-skills",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					children: "Peut vous aider pour : "
				}), skills.join(", ")]
			}),
			helper.helps_with?.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm leading-relaxed text-foreground",
				children: helper.helps_with.trim()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				size: "sm",
				variant: "outline",
				className: "mt-4",
				onClick: contact,
				disabled: opening,
				children: opening ? "Ouverture..." : `Écrire à ${firstName}`
			})
		]
	});
};
//#endregion
export { openHelperConversation as a, needMetaLine as i, NeedCard as n, sortHelpers as o, NeedRow as r, HelperCard as t };
