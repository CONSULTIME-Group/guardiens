import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, s as useParams$1 } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { o as pinceauProps } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { t as PET_SPECIES_LABELS } from "./petLabels-DCdS3d38.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { r as useHideBottomNav } from "./ChromeVisibility-CwQs55Sr.mjs";
import { t as formatFirstName } from "./formatFirstName-BSQ3QQx9.mjs";
import { t as ENVIRONMENTS } from "./environments-DF4QaIEu.mjs";
import { a as HANDOVER_CHOICES, d as answeredCount, f as answeredLine, g as planStory, h as emptyAnswers, i as CAR_CHOICES, l as TASK_CHOICES, m as composeRoutine, n as ALONE_CHOICES, o as MEAL_CHOICES, p as composeHouseLine, r as CARE_CHOICES, s as PLACE_EQUIPMENTS, t as ACTIVITY_CHOICES, u as WALK_CHOICES } from "./sitStory-BDsuGKyS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SitStory-CXZmWBJU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot DEP4 (16/12/2026) : « Racontez la journée », juste après la publication.
* Téléphone : trois écrans au plus (animaux, maison, pendant la garde), seuls
* ceux qui ont une question. Ordinateur : une page, l'annonce en direct à
* droite. Aucune question n'est reposée quand sa réponse est connue ; sans
* question, la page passe directement à la suite (paramètre next).
*/
/** Suite après l'écran : seulement un chemin interne. */
function storyNext(raw, sitId) {
	return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : `/sits/${sitId}`;
}
var SCREEN_TITLES = {
	animaux: "les animaux",
	maison: "la maison",
	garde: "pendant la garde"
};
function Chip({ on, onClick, children, testId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-pressed": on,
		"data-testid": testId,
		onClick,
		className: `min-h-[44px] rounded-full border-[1.5px] px-4 text-left text-[15px] font-medium leading-tight transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary/60"}`,
		children
	});
}
function Row({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[15px] font-semibold text-foreground/85",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children
		})]
	});
}
function Block({ title, hint, children, testId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-testid": testId,
		className: "space-y-3 rounded-2xl border border-border bg-card p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-[20px] leading-tight text-foreground",
				children: title
			}),
			hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[14px] text-muted-foreground",
				children: hint
			}),
			children
		]
	});
}
function Known({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "flex items-center gap-2 text-[14px] font-semibold text-primary",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				className: "h-3 w-3",
				"aria-hidden": true
			})
		}), children]
	});
}
var SitStory = () => {
	const { id = "" } = useParams$1();
	const [params] = useSearchParams();
	const navigate = useNavigate$1();
	const { user } = useAuth();
	const isMobile = useIsMobile();
	const { toast } = useToast();
	const next = storyNext(params.get("next"), id);
	const [data, setData] = (0, import_react.useState)(null);
	const [answers, setAnswers] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)(0);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [edited, setEdited] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const seenRef = (0, import_react.useRef)(false);
	useHideBottomNav(true);
	(0, import_react.useEffect)(() => {
		const prev = document.title;
		document.title = "Racontez la journée | Guardiens";
		return () => {
			document.title = prev;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!user || !id) return;
		let alive = true;
		(async () => {
			try {
				const { data: sit } = await supabase.from("sits").select("id, user_id, title, daily_routine, environments, property_id").eq("id", id).maybeSingle();
				if (!sit || sit.user_id !== user.id) {
					if (alive) navigate(next, { replace: true });
					return;
				}
				const [{ data: property }, { data: pets }, { data: owner }] = await Promise.all([
					supabase.from("properties").select("id, environment, equipments, car_required_answered_at").eq("id", sit.property_id).maybeSingle(),
					supabase.from("pets").select("id, name, species, alone_duration, walk_duration, activity_level, medication, special_needs").eq("property_id", sit.property_id).order("name"),
					supabase.from("owner_profiles").select("environments, handover_preference").eq("user_id", user.id).maybeSingle()
				]);
				const plan = planStory({
					pets: pets ?? [],
					dailyRoutine: sit.daily_routine,
					sitEnvironments: sit.environments,
					ownerEnvironments: owner?.environments ?? null,
					propertyEnvironment: property?.environment ?? null,
					equipments: property?.equipments ?? null,
					carAnswered: !!property?.car_required_answered_at,
					handover: owner?.handover_preference ?? null
				});
				if (!alive) return;
				if (plan.count === 0) {
					navigate(next, { replace: true });
					return;
				}
				setData({
					sitId: sit.id,
					title: sit.title,
					dailyRoutine: sit.daily_routine ?? "",
					plan,
					propertyId: sit.property_id
				});
				setAnswers(emptyAnswers(plan));
			} catch {
				if (alive) navigate(next, { replace: true });
			}
		})();
		return () => {
			alive = false;
		};
	}, [user?.id, id]);
	(0, import_react.useEffect)(() => {
		if (!data || seenRef.current) return;
		seenRef.current = true;
		trackEvent("sit_story_seen", {
			source: "sit_story",
			metadata: {
				sit_id: data.sitId,
				questions: data.plan.count,
				screens: data.plan.screens,
				phone: isMobile
			}
		});
	}, [data, isMobile]);
	const routine = (0, import_react.useMemo)(() => data && answers ? composeRoutine(data.plan, answers) : "", [data, answers]);
	const houseLine = (0, import_react.useMemo)(() => answers ? composeHouseLine(answers) : "", [answers]);
	if (!data || !answers) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-[640px] px-4 py-10 text-center text-muted-foreground",
		"data-testid": "sit-story-loading",
		children: "Un instant…"
	});
	const { plan } = data;
	const done = answeredCount(plan, answers);
	const routineText = edited ?? routine;
	const petName = (p) => formatFirstName(p.name) || "Votre animal";
	const allNames = plan.pets.map((q) => petName(q.pet));
	const namesLine = allNames.length <= 1 ? allNames.join("") : `${allNames.slice(0, -1).join(", ")} et ${allNames[allNames.length - 1]}`;
	const setPet = (petId, patch) => setAnswers((a) => a ? {
		...a,
		pets: {
			...a.pets,
			[petId]: {
				...a.pets[petId] ?? {},
				...patch
			}
		}
	} : a);
	const toggle = (list, v) => list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
	const later = () => {
		trackEvent("sit_story_later", {
			source: "sit_story",
			metadata: {
				sit_id: data.sitId,
				answered: done,
				screen
			}
		});
		navigate(next);
	};
	const save = async () => {
		if (saving) return;
		setSaving(true);
		const failures = [];
		const fields = [];
		const run = async (name, q) => {
			const { error } = await q;
			if (error) failures.push(name);
			else fields.push(name);
		};
		const jobs = [];
		for (const q of plan.pets) {
			const p = answers.pets[q.pet.id];
			if (!p) continue;
			const patch = {};
			if (q.alone && p.alone) patch.alone_duration = p.alone;
			if (q.walk && p.walk) patch.walk_duration = p.walk;
			if (q.activity && p.activity) patch.activity_level = p.activity;
			if (q.care && p.care === "traitement") patch.medication = (p.careNote ?? "").trim() || "Traitement à donner";
			if (q.care && p.care === "regime") patch.special_needs = (p.careNote ?? "").trim() || "Régime à suivre";
			if (Object.keys(patch).length) jobs.push(run("pets", supabase.from("pets").update(patch).eq("id", q.pet.id)));
		}
		const sitPatch = {};
		if ((plan.tasks || plan.meals) && routineText.trim()) sitPatch.daily_routine = routineText.trim().slice(0, 1500);
		if (plan.environments && answers.environments.length) sitPatch.environments = answers.environments;
		if (Object.keys(sitPatch).length) jobs.push(run("sit", supabase.from("sits").update(sitPatch).eq("id", data.sitId)));
		const propPatch = {};
		if (plan.equipments && answers.equipments.length) propPatch.equipments = answers.equipments;
		if (plan.car && answers.car !== void 0) {
			propPatch.car_required = answers.car;
			propPatch.car_required_answered_at = (/* @__PURE__ */ new Date()).toISOString();
		}
		if (Object.keys(propPatch).length) jobs.push(run("property", supabase.from("properties").update(propPatch).eq("id", data.propertyId)));
		const ownerPatch = {};
		if (plan.environments && answers.environments.length && plan.knownEnvironments.length === 0) ownerPatch.environments = answers.environments;
		if (plan.handover && answers.handover) ownerPatch.handover_preference = answers.handover;
		if (Object.keys(ownerPatch).length && user) jobs.push(run("owner", supabase.from("owner_profiles").update(ownerPatch).eq("user_id", user.id)));
		await Promise.all(jobs);
		trackEvent("sit_story_saved", {
			source: "sit_story",
			metadata: {
				sit_id: data.sitId,
				answered: done,
				questions: plan.count,
				fields,
				failures,
				edited_text: edited !== null,
				phone: isMobile
			}
		});
		setSaving(false);
		if (failures.length) toast({
			title: "Une partie n'est pas enregistrée",
			description: "Votre annonce reste en ligne. Vous pourrez compléter depuis Mes annonces.",
			variant: "destructive"
		});
		else if (fields.length) toast({
			title: "C'est ajouté à votre annonce",
			description: "Les gardiens le lisent avant de postuler."
		});
		navigate(next);
	};
	const petBlocks = plan.pets.filter((q) => q.alone || q.walk || q.activity || q.care).map((q) => {
		const p = answers.pets[q.pet.id] ?? {};
		const species = PET_SPECIES_LABELS[q.pet.species] ?? "Animal";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Block, {
			title: `${petName(q.pet)} · ${species}`,
			testId: `story-pet-${q.pet.id}`,
			children: [
				q.alone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Temps de solitude, au plus",
					children: ALONE_CHOICES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
						on: p.alone === c.value,
						onClick: () => setPet(q.pet.id, { alone: c.value }),
						children: c.label
					}, c.value))
				}),
				q.walk && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Sa balade par jour",
					children: WALK_CHOICES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
						on: p.walk === c.value,
						onClick: () => setPet(q.pet.id, { walk: c.value }),
						children: c.label
					}, c.value))
				}),
				q.activity && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Son énergie",
					children: ACTIVITY_CHOICES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
						on: p.activity === c.value,
						onClick: () => setPet(q.pet.id, { activity: c.value }),
						children: c.label
					}, c.value))
				}),
				q.care && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Un soin particulier",
					children: CARE_CHOICES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
						on: p.care === c.value,
						onClick: () => setPet(q.pet.id, { care: c.value }),
						children: c.label
					}, c.value))
				}),
				q.care && (p.care === "traitement" || p.care === "regime") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: `care-${q.pet.id}`,
						className: "text-[14px] font-semibold text-foreground/85",
						children: p.care === "traitement" ? "Son traitement, en quelques mots" : "Son régime, en quelques mots"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: `care-${q.pet.id}`,
						maxLength: 160,
						className: "h-12 text-base",
						value: p.careNote ?? "",
						onChange: (e) => setPet(q.pet.id, { careNote: e.target.value })
					})]
				})
			]
		}, q.pet.id);
	});
	const mealsBlock = plan.meals && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
		title: "Les repas",
		testId: "story-meals",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: MEAL_CHOICES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
				on: answers.meals === m,
				onClick: () => setAnswers({
					...answers,
					meals: answers.meals === m ? void 0 : m
				}),
				children: m
			}, m))
		})
	}, "meals");
	const envBlock = plan.environments && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Block, {
		title: "Où est la maison ?",
		hint: "Plusieurs choix possibles. Les gardiens cherchent avec ces mots.",
		testId: "story-environments",
		children: [plan.knownEnvironments.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Known, { children: "Repris de votre profil, modifiable" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: ENVIRONMENTS.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
				testId: `story-env-${e.key}`,
				on: answers.environments.includes(e.key),
				onClick: () => setAnswers({
					...answers,
					environments: toggle(answers.environments, e.key)
				}),
				children: e.label
			}, e.key))
		})]
	}, "env");
	const equipBlock = plan.equipments && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
		title: "Sur place",
		hint: "Plusieurs choix possibles",
		testId: "story-equipments",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: PLACE_EQUIPMENTS.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
				on: answers.equipments.includes(e),
				onClick: () => setAnswers({
					...answers,
					equipments: toggle(answers.equipments, e)
				}),
				children: e
			}, e))
		})
	}, "equip");
	const carBlock = plan.car && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
		title: "Pour vivre la garde",
		testId: "story-car",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: CAR_CHOICES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
				on: answers.car === c.value,
				onClick: () => setAnswers({
					...answers,
					car: c.value
				}),
				children: c.label
			}, String(c.value)))
		})
	}, "car");
	const tasksBlock = plan.tasks && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
		title: "Pendant la garde, aussi",
		hint: "Plusieurs choix possibles",
		testId: "story-tasks",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: TASK_CHOICES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
				on: answers.tasks.includes(t),
				onClick: () => setAnswers({
					...answers,
					tasks: toggle(answers.tasks, t)
				}),
				children: t
			}, t))
		})
	}, "tasks");
	const handoverBlock = plan.handover && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
		title: "La remise des clés",
		hint: "Vous en décidez ensemble ensuite, ceci donne une idée au gardien.",
		testId: "story-handover",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: HANDOVER_CHOICES.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
				on: answers.handover === h.value,
				onClick: () => setAnswers({
					...answers,
					handover: answers.handover === h.value ? void 0 : h.value
				}),
				children: h.label
			}, h.value))
		})
	}, "handover");
	const preview = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-2 rounded-2xl bg-primary/5 p-5",
		"data-testid": "story-preview",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[13px] font-bold uppercase tracking-[0.12em] text-primary",
				children: "Ce que les gardiens liront"
			}),
			editing && (plan.tasks || plan.meals) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				"aria-label": "Texte de la journée",
				className: "min-h-[140px] text-base",
				maxLength: 1500,
				value: routineText,
				onChange: (e) => setEdited(e.target.value)
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[16px] leading-relaxed text-foreground",
				"data-testid": "story-preview-text",
				children: routineText || "Vos réponses s'écrivent ici, au fil des touches."
			}),
			houseLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[16px] leading-relaxed text-foreground",
				children: houseLine
			}),
			(plan.tasks || plan.meals) && routineText && !editing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-[15px] font-semibold text-primary underline-offset-4 hover:underline",
				onClick: () => setEditing(true),
				children: "Modifier le texte"
			})
		]
	});
	const byScreen = {
		animaux: [...petBlocks, mealsBlock].filter(Boolean),
		maison: [
			envBlock,
			equipBlock,
			carBlock
		].filter(Boolean),
		garde: [tasksBlock, handoverBlock].filter(Boolean)
	};
	const eyebrow = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.12em] text-primary",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "flex h-[22px] w-[22px] items-center justify-center rounded-full bg-primary text-primary-foreground",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				className: "h-3.5 w-3.5",
				"aria-hidden": true
			})
		}), "Votre annonce est en ligne"]
	});
	const primaryLabel = "Ajouter à mon annonce";
	if (isMobile) {
		const screens = plan.screens;
		const current = screens[Math.min(screen, screens.length - 1)];
		const last = screen >= screens.length - 1;
		const nextLabel = last ? primaryLabel : `Suivant : ${SCREEN_TITLES[screens[screen + 1]]}`;
		const heading = current === "animaux" ? `Racontez la journée de ${namesLine}` : current === "maison" ? "Votre maison, en quelques touches" : "Pendant la garde";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-[100dvh] bg-background pb-32",
			"data-testid": "sit-story",
			"data-screen": current,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto w-full max-w-[640px] space-y-4 px-4 pt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [eyebrow, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "story-later",
							className: "min-h-11 shrink-0 text-[15px] text-muted-foreground underline underline-offset-4",
							onClick: later,
							children: "Plus tard"
						})]
					}),
					screens.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						"aria-hidden": true,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-1.5",
							children: screens.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-[5px] flex-1 rounded ${i <= screen ? "bg-primary" : "bg-border"}` }, s))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[14px] text-muted-foreground",
							children: [
								screen + 1,
								" sur ",
								screens.length,
								" · ",
								SCREEN_TITLES[current]
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-[26px] leading-tight text-foreground",
						children: heading
					}),
					current === "animaux" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[16px] text-foreground/80",
						children: "Vos réponses restent sur leur profil, pour toutes vos prochaines annonces."
					}),
					current === "maison" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[16px] text-foreground/80",
						children: "Les gardiens qui aiment la mer, la montagne ou la ville la trouvent plus vite."
					}),
					byScreen[current],
					last && preview
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "fixed inset-x-0 bottom-[var(--cookie-banner-h,0px)] z-40 border-t border-border bg-background/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur",
				"data-testid": "story-footer",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto w-full max-w-[640px] space-y-1.5",
					children: [done > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-[13px] text-foreground/75",
						"data-testid": "story-count",
						children: answeredLine(done)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						className: "h-[50px] w-full rounded-full text-[16px]",
						disabled: saving,
						...pinceauProps(nextLabel),
						onClick: () => {
							if (last) save();
							else {
								setScreen(screen + 1);
								window.scrollTo({ top: 0 });
							}
						},
						children: saving ? "Enregistrement…" : nextLabel
					})]
				})
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[100dvh] bg-background",
		"data-testid": "sit-story",
		"data-screen": "all",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto grid w-full max-w-[1280px] grid-cols-[1fr_380px] gap-10 px-8 py-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					eyebrow,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-[34px] leading-tight text-foreground",
						children: plan.screens.includes("animaux") ? `Racontez la journée de ${namesLine}` : "Racontez la garde et votre maison"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[17px] text-foreground/80",
						children: "Vos réponses restent sur votre profil, pour toutes vos prochaines annonces."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "columns-1 gap-4 lg:columns-2 [&>section]:mb-4 [&>section]:break-inside-avoid",
						children: [
							...byScreen.animaux,
							...byScreen.maison,
							...byScreen.garde
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-6 pb-10",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								className: "h-[52px] w-[300px] rounded-full text-[16px]",
								disabled: saving,
								...pinceauProps(primaryLabel),
								onClick: () => void save(),
								children: saving ? "Enregistrement…" : primaryLabel
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-[16px] text-muted-foreground underline underline-offset-4",
								onClick: later,
								children: "Plus tard"
							}),
							done > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[15px] text-foreground/70",
								"data-testid": "story-count",
								children: answeredLine(done)
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "sticky top-6 self-start space-y-3 rounded-[22px] border border-border bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[13px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]",
						children: "Votre annonce, en direct"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-heading text-[21px] leading-tight text-foreground",
						children: data.title
					}),
					preview
				]
			})]
		})
	});
};
//#endregion
export { SitStory as default, storyNext };
