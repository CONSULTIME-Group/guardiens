import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Mail } from "../_libs/lucide-react104.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { g as adminLabel } from "./labels-C8lv1-8x.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { n as ErrorState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-Bj_w_qst.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { t as DEPT_NAMES } from "./departments-DVbRxmXx.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { t as normalizeCityName } from "./normalizeCity-BNU5Z2GP.mjs";
import { t as PostalCodeCityFields } from "./PostalCodeCityFields-BJsEPaHh.mjs";
import { a as ASSOCIATION_TYPE_VALUES, f as associationSpeciesLabel, l as associationNeedDetailLabel, m as associationTypeLabel, n as ASSOCIATION_NEED_DETAIL_VALUES, r as ASSOCIATION_SPECIES_VALUES, t as ASSOCIATION_NEEDS_VALUES, u as associationNeedLabel } from "./associationLabels-C9zw97pr.mjs";
import { a as isRecentActionConfirmation, n as associationLocalActionReady, o as localActionDay } from "./localUsefulActions-BYLbrCEU.mjs";
import { r as VOLUNTEER_FREQUENCIES } from "./volunteerAvailability-WcA1zXO2.mjs";
import { t as logAdminAction } from "./adminJournal-BjyfBT48.mjs";
import { t as logAdminMessageFailure } from "./adminMessageFailure-DlGX_BNU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminAssociations-B6PyH0TZ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Texte unique de la demande d'accord envoyée aux associations.
* Copie côté application du texte serveur
* `supabase/functions/_shared/association-consent-email.ts`.
* Un test vitest échoue si les deux textes divergent.
*/
var ASSOCIATION_CONSENT_SUBJECT = "Une page pour {name} sur Guardiens";
var buildConsentText = (name, ficheUrl) => `Bonjour,

Je me permets de vous contacter car, avec ma femme Elisa, nous avons créé une plateforme qui a pour objectif de favoriser l'entraide de proximité : garde de maison et d'animaux, coups de main du quotidien, et une page dédiée à chaque association (protection animale, nature, chantiers participatifs, solidarité, randonnées). L'inscription et la mise en relation ne coûtent rien : nous cherchons avant tout à créer un réseau et du lien.

Nous sommes très contents du démarrage, puisque nous avons déjà plus de 1 300 inscrits en quelques mois. Nous aimerions en profiter pour donner de la visibilité à des associations comme la vôtre, afin que vous puissiez vous présenter et peut-être obtenir ce dont vous avez besoin : des dons, du bénévolat ou quoi que ce soit d'autre. On se dit simplement que pour nous, le coût est nul, et que cela peut aider.

Nous aimerions simplement avoir votre accord. Vous pouvez voir ce que nous avons fait pour ${name} ici : ${ficheUrl}
Et découvrir Guardiens ici : https://guardiens.fr

Et évidemment, si vous souhaitez nous donner des informations supplémentaires sur votre association (photos, présentation, logo, lien vers vos dons…), n'hésitez pas !

En attendant votre retour,
Merci à vous,

Jérémie et Elisa
guardiens.fr`;
/** Version copiée dans le presse-papiers depuis l'admin, objet compris. */
var buildConsentEmail = (name, ficheUrl) => `Objet : ${ASSOCIATION_CONSENT_SUBJECT.replace("{name}", name)}

${buildConsentText(name, ficheUrl)}`;
/**
* Bénévolat en association, écran nominatif d'administration.
*
* Lit `volunteer_availability` (accès administrateur par RLS) et rapproche les
* prénoms et adresses depuis `profiles`. L'action de contact reprend le motif
* « Contacter le posteur » de AdminSmallMissions : une boîte de confirmation,
* un message saisi, un envoi par le mécanisme existant
* `admin_send_message_to_user`.
*/
var frequencyLabel = (value) => VOLUNTEER_FREQUENCIES.find((f) => f.value === value)?.label ?? "";
var deptLabel = (code) => DEPT_NAMES[code] ? `${code} ${DEPT_NAMES[code]}` : code;
var shortDate$1 = (value) => value ? new Intl.DateTimeFormat("fr-FR").format(new Date(value)) : "";
var listCell = (values) => (values ?? []).join(", ");
var VolunteersTab = () => {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [departement, setDepartement] = (0, import_react.useState)("all");
	const [onlyAvailable, setOnlyAvailable] = (0, import_react.useState)(true);
	const [contact, setContact] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [loadError, setLoadError] = (0, import_react.useState)(false);
	const [nonce, setNonce] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const load = async () => {
			setLoading(true);
			const { data, error } = await supabase.from("volunteer_availability").select("user_id, available, structure_types, skills, departments, frequency, current_association, created_at").order("created_at", { ascending: false });
			if (error) reportAdminReadError("Bénévoles : déclarations", error);
			if (!cancelled) setLoadError(!!error);
			const list = data ?? [];
			let profiles = [];
			if (list.length > 0) {
				const { data: p } = await supabase.from("profiles").select("id, first_name, email").in("id", list.map((r) => r.user_id));
				profiles = p ?? [];
			}
			const byId = new Map(profiles.map((p) => [p.id, p]));
			if (cancelled) return;
			setRows(list.map((r) => ({
				...r,
				first_name: byId.get(r.user_id)?.first_name ?? null,
				email: byId.get(r.user_id)?.email ?? null
			})));
			setLoading(false);
		};
		load();
		return () => {
			cancelled = true;
		};
	}, [nonce]);
	const departements = (0, import_react.useMemo)(() => {
		const set = /* @__PURE__ */ new Set();
		rows.forEach((r) => (r.departments ?? []).forEach((d) => set.add(d)));
		return Array.from(set).sort((a, b) => a.localeCompare(b, "fr"));
	}, [rows]);
	const filtered = (0, import_react.useMemo)(() => rows.filter((r) => {
		if (onlyAvailable && !r.available) return false;
		if (departement !== "all" && !(r.departments ?? []).includes(departement)) return false;
		return true;
	}), [
		rows,
		onlyAvailable,
		departement
	]);
	const availableRows = rows.filter((r) => r.available);
	const coveredDepartements = new Set(availableRows.flatMap((r) => r.departments ?? [])).size;
	const sendMessage = async () => {
		if (!contact) return;
		const content = message.trim();
		if (!content) {
			toast.error("Le message ne peut pas être vide");
			return;
		}
		setSending(true);
		const { error } = await supabase.rpc("admin_send_message_to_user", {
			p_target_user_id: contact.user_id,
			p_content: content
		});
		setSending(false);
		if (error) {
			await logAdminMessageFailure(contact.user_id, content, error.message);
			toast.error(error.message || "Envoi impossible");
			return;
		}
		toast.success("Message envoyé");
		setContact(null);
		setMessage("");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-2xl font-semibold",
						children: availableRows.length
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "personnes disponibles"
					})]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-2xl font-semibold",
						children: coveredDepartements
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "départements couverts"
					})]
				}) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: departement,
					onChange: (e) => setDepartement(e.target.value),
					className: "h-10 rounded-md border border-input bg-background px-3 text-sm",
					"aria-label": "Département",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "all",
						children: "Tous les départements"
					}), departements.map((code) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: code,
						children: deptLabel(code)
					}, code))]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: onlyAvailable,
						onChange: (e) => setOnlyAvailable(e.target.checked)
					}), "Voir seulement les personnes disponibles"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-md border border-border overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Prénom" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Départements" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Types de structure" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Ce qu'elle peut apporter" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Rythme" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Association actuelle" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Déclarée le" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Actions"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 8,
					className: "py-8 text-center text-muted-foreground",
					children: "Chargement…"
				}) }) : loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 8,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
						detail: "Les déclarations n'ont pas pu être lues.",
						onRetry: () => setNonce((n) => n + 1)
					})
				}) }) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 8,
					className: "py-8 text-center text-muted-foreground",
					children: "Aucune déclaration pour le moment."
				}) }) : filtered.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
						className: "font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.first_name || "Sans prénom" }), r.email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-muted-foreground",
							children: r.email
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-sm text-muted-foreground",
						children: (r.departments ?? []).map(deptLabel).join(", ")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-sm text-muted-foreground",
						children: listCell(r.structure_types)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-sm text-muted-foreground max-w-[280px]",
						children: listCell(r.skills)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-sm text-muted-foreground",
						children: frequencyLabel(r.frequency)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-sm text-muted-foreground",
						children: r.current_association ?? ""
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-sm text-muted-foreground",
						children: shortDate$1(r.created_at)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "icon",
							"aria-label": "Contacter la personne",
							title: "Contacter",
							onClick: () => {
								setContact(r);
								setMessage("");
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4" })
						})
					})
				] }, r.user_id)) })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!contact,
				onOpenChange: (open) => {
					if (!open && !sending) {
						setContact(null);
						setMessage("");
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Contacter la personne" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
						"Envoyer un message à ",
						contact?.first_name || "cette personne",
						" dans sa messagerie Guardiens, au sujet de sa déclaration de bénévolat."
					] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "volunteer-contact-message",
								children: "Message"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "volunteer-contact-message",
								value: message,
								onChange: (e) => setMessage(e.target.value.slice(0, 2e3)),
								placeholder: "Ex : une association de votre département cherche un coup de main, souhaitez-vous que nous fassions la mise en relation ?",
								rows: 5,
								disabled: sending
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [message.length, "/2000"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
						disabled: sending,
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
						onClick: sendMessage,
						disabled: sending,
						children: sending ? "Envoi…" : "Envoyer le message"
					})] })
				] })
			})
		]
	});
};
var countBy = (rows, key) => {
	const acc = /* @__PURE__ */ new Map();
	for (const r of rows) for (const v of r[key] ?? []) acc.set(v, (acc.get(v) ?? 0) + 1);
	return [...acc.entries()].sort((a, b) => b[1] - a[1]);
};
/**
* Compteur des personnes disponibles pour du bénévolat en association.
* Lecture réservée aux administrateurs par les règles d'accès de la table.
*/
var VolunteerAvailabilityCard = () => {
	const { data, isLoading, isError } = useQuery({
		queryKey: ["admin-volunteer-availability"],
		queryFn: async () => {
			const { data, error } = await supabase.from("volunteer_availability").select("structure_types, departments").eq("available", true);
			if (error) {
				reportAdminReadError("Bénévolat en association", error);
				throw error;
			}
			return data ?? [];
		}
	});
	const rows = data ?? [];
	const byStructure = countBy(rows, "structure_types");
	const byDept = countBy(rows, "departments").slice(0, 10);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "Bénévolat en association"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "space-y-4",
		children: isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "text-sm text-destructive",
			children: UNAVAILABLE_LABEL
		}) : isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Chargement…"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-2xl font-semibold",
				children: rows.length
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "personnes disponibles"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium mb-1",
				children: "Par type de structure"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "text-sm text-muted-foreground space-y-1",
				children: byStructure.map(([label, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: n })]
				}, label))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium mb-1",
				children: "Par département"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "text-sm text-muted-foreground space-y-1",
				children: byDept.map(([code, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: DEPT_NAMES[code] ? `${code} ${DEPT_NAMES[code]}` : code }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: n })]
				}, code))
			})] })
		] })
	})] });
};
/** Une action facultative dans un besoin existant ; aucune confirmation implicite. */
function LocalActionEditor({ value, onChange, index }) {
	const a = value ?? {};
	const current = (0, import_react.useRef)(a);
	current.current = a;
	const patch = (next) => {
		const merged = {
			...current.current,
			...next
		};
		current.current = merged;
		onChange(merged);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
		className: "rounded-lg bg-muted/30 p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
			className: "cursor-pointer text-sm font-medium",
			children: "Proposer une action sur les tableaux de bord"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Après confirmation auprès de l’association, précisez où l’action se déroule et jusqu’à quand le besoin reste ouvert. Ces informations sont publiques."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
						checked: a.enabled === true,
						onCheckedChange: (checked) => patch({ enabled: checked === true })
					}), "Proposer cette action aux membres proches"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block space-y-1 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Action concrète" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: a.title ?? "",
						maxLength: 160,
						placeholder: "Aider à la collecte de nourriture samedi",
						onChange: (e) => patch({ title: e.target.value })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostalCodeCityFields, {
					city: a.city ?? "",
					postalCode: a.postal_code ?? "",
					cityId: `local-action-city-${index}`,
					postalId: `local-action-postal-${index}`,
					cityLabel: "Commune où se déroule l’action",
					showAbroadToggle: false,
					onChange: (next) => {
						if (next.latitude !== void 0 && next.postal_code !== void 0 && next.postal_code !== current.current.postal_code) return;
						const locationChanged = next.city !== void 0 && normalizeCityName(next.city).toLowerCase() !== normalizeCityName(current.current.city ?? "").toLowerCase() || next.postal_code !== void 0 && next.postal_code !== current.current.postal_code;
						patch({
							...locationChanged ? {
								latitude: null,
								longitude: null
							} : {},
							...next
						});
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "À partir du" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								value: a.available_from ?? "",
								onChange: (e) => patch({ available_from: e.target.value })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Besoin ouvert jusqu’au" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								value: a.available_until ?? "",
								min: a.available_from,
								onChange: (e) => patch({ available_until: e.target.value })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Horaires ou disponibilité" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: a.when_label ?? "",
								placeholder: "Samedi de 9 h à 12 h, à confirmer ensemble",
								maxLength: 160,
								onChange: (e) => patch({ when_label: e.target.value })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Temps à prévoir" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: a.duration ?? "",
								placeholder: "Deux heures",
								maxLength: 80,
								onChange: (e) => patch({ duration: e.target.value })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Besoin confirmé le" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								max: localActionDay(),
								value: a.confirmed_on ?? "",
								onChange: (e) => patch({ confirmed_on: e.target.value })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Savoir-faire nécessaires, séparés par des virgules" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: a.required_skills?.join(", ") ?? "",
								placeholder: "Couture, conduite…",
								onChange: (e) => patch({ required_skills: e.target.value.split(",").map((s) => s.replace(/^\s+/, "")) })
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
						checked: a.beginner_friendly === true,
						onCheckedChange: (checked) => patch({ beginner_friendly: checked === true })
					}), "Les débutants sont bienvenus"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "La confirmation est à renouveler au bout de 30 jours. Le lien du besoin doit mener à la page de l’organisateur."
				})
			]
		})]
	});
}
var STATUS_LABELS = {
	draft: "Brouillon",
	published: "Publiée",
	archived: "Archivée"
};
var shortDate = (value) => value ? new Intl.DateTimeFormat("fr-FR").format(new Date(value)) : "";
var consentLabel = (row) => {
	switch (row.consent_status) {
		case "requested": return `Demandé le ${shortDate(row.consent_requested_at)}`;
		case "granted": return `Accordé le ${shortDate(row.consent_granted_at)}`;
		case "refused": return "Refusé";
		default: return "En attente";
	}
};
var TEXT_FIELDS = [
	{
		key: "slug",
		label: "Slug"
	},
	{
		key: "name",
		label: "Nom"
	},
	{
		key: "city",
		label: "Ville"
	},
	{
		key: "postal_code",
		label: "Code postal"
	},
	{
		key: "address",
		label: "Adresse postale (lieu ouvert au public uniquement)"
	},
	{
		key: "departement_code",
		label: "Code département"
	},
	{
		key: "siren",
		label: "SIREN"
	},
	{
		key: "rna",
		label: "RNA"
	},
	{
		key: "legal_form",
		label: "Forme juridique"
	},
	{
		key: "website_url",
		label: "Site"
	},
	{
		key: "facebook_url",
		label: "Facebook"
	},
	{
		key: "instagram_url",
		label: "Instagram"
	},
	{
		key: "donation_url",
		label: "Page de dons"
	},
	{
		key: "adoption_url",
		label: "Page adoptions"
	},
	{
		key: "volunteer_url",
		label: "Page bénévolat"
	},
	{
		key: "contact_email",
		label: "Email de contact"
	},
	{
		key: "contact_page_url",
		label: "Page de contact"
	},
	{
		key: "logo_url",
		label: "URL du logo"
	},
	{
		key: "tagline",
		label: "Accroche (120 caractères maximum)"
	},
	{
		key: "founded_year",
		label: "Année de création"
	},
	{
		key: "photo_credit",
		label: "Crédit photo"
	},
	{
		key: "verified_at",
		label: "Vérifiée le (AAAA-MM-JJ)"
	}
];
function AdminAssociations() {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [copying, setCopying] = (0, import_react.useState)(false);
	const [sendingSlug, setSendingSlug] = (0, import_react.useState)(null);
	const load = async () => {
		setLoading(true);
		const { data, error } = await supabase.from("animal_associations").select("*").order("name");
		if (error) reportAdminReadError("Associations : fiches", error);
		setLoadError(!!error);
		setRows(data ?? []);
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const editingPhotos = (0, import_react.useMemo)(() => Array.isArray(editing?.photos) ? editing.photos : [], [editing]);
	const patch = (values) => setEditing((prev) => prev ? {
		...prev,
		...values
	} : prev);
	const persist = async (id, values, journal) => {
		const { error } = await supabase.from("animal_associations").update(values).eq("id", id);
		if (error) {
			toast.error(error.message);
			return false;
		}
		if (journal) {
			const { ok } = await logAdminAction({
				action: journal.action,
				targetType: "association",
				targetId: id,
				metadata: {
					name: journal.name,
					...values
				}
			});
			if (!ok) toast.warning("Enregistré, journal à compléter.");
		}
		await load();
		return true;
	};
	const saveEditing = async () => {
		if (!editing) return;
		const needs = Array.isArray(editing.needs_details) ? editing.needs_details : [];
		const incomplete = needs.flatMap((need, i) => need?.local_action?.enabled && !associationLocalActionReady(need.local_action, need.url) ? [i + 1] : []);
		if (incomplete.length) {
			toast.error(`Action locale incomplète (besoin ${incomplete.join(", ")}) : titre, commune choisie, période, durée, lien, et savoir-faire ou accueil des débutants.`);
			return;
		}
		const stale = needs.flatMap((need, i) => need?.local_action?.enabled && !isRecentActionConfirmation(need.local_action.confirmed_on) ? [i + 1] : []);
		if (stale.length) toast.warning(`Confirmation de plus de 30 jours (besoin ${stale.join(", ")}) : l’action n’est plus proposée aux membres tant qu’elle n’est pas reconfirmée.`);
		setSaving(true);
		const { id, ...values } = editing;
		const raw = values.founded_year;
		values.founded_year = raw === "" || raw === null || raw === void 0 ? null : Number(raw) || null;
		values.address = String(values.address ?? "").trim() || null;
		const ok = await persist(id, values);
		setSaving(false);
		if (ok) {
			toast.success("Fiche enregistrée");
			setEditing(null);
		}
	};
	const recentlyRequested = (row) => {
		if (!row.consent_requested_at) return false;
		return Date.now() - new Date(row.consent_requested_at).getTime() < 2592e6;
	};
	const invokeConsentEmail = async (row, payload) => {
		setSendingSlug(row.slug);
		const { data, error } = await supabase.functions.invoke("send-association-consent-email", { body: {
			slug: row.slug,
			...payload
		} });
		setSendingSlug(null);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(`Envoyé à ${data?.to ?? ""}`);
		await load();
	};
	const sendTest = async (row) => {
		const { data: userData } = await supabase.auth.getUser();
		const adminEmail = userData?.user?.email;
		if (!adminEmail) {
			toast.error("Adresse de l'administrateur introuvable");
			return;
		}
		await invokeConsentEmail(row, {
			mode: "test",
			test_to: adminEmail
		});
	};
	const copyConsentEmail = async (row) => {
		const text = buildConsentEmail(row.name, `https://guardiens.fr/associations/${row.slug}`);
		try {
			await navigator.clipboard.writeText(text);
			toast.success("Email copié");
		} catch {
			toast.error("Copie impossible");
		}
	};
	const copyPhotos = async (row) => {
		setCopying(true);
		const { data, error } = await supabase.functions.invoke("copy-association-photos", { body: { association_id: row.id } });
		setCopying(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(`Photos copiées : ${data?.copied ?? 0}`);
		await load();
	};
	const toggleInArray = (list, value) => list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
	const editingFigures = Array.isArray(editing?.key_figures) ? editing.key_figures : [];
	const editingPress = Array.isArray(editing?.press) ? editing.press : [];
	const editingNeeds = Array.isArray(editing?.needs_details) ? editing.needs_details : [];
	const updatePhoto = (index, values) => patch({ photos: editingPhotos.map((p, i) => i === index ? {
		...p,
		...values
	} : p) });
	const movePhoto = (index, delta) => {
		const target = index + delta;
		if (target < 0 || target >= editingPhotos.length) return;
		const copy = [...editingPhotos];
		[copy[index], copy[target]] = [copy[target], copy[index]];
		patch({ photos: copy });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
			title: "Associations",
			description: "Fiches rédigées par l'équipe Guardiens, publiées sur la page publique des associations."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			defaultValue: "fiches",
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
					value: "fiches",
					children: "Fiches"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
					value: "benevoles",
					children: "Bénévoles"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "benevoles",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolunteersTab, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "fiches",
					className: "space-y-6",
					children: [
						loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Chargement…"
						}) : loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
							detail: "Les fiches n'ont pas pu être lues.",
							onRetry: () => void load()
						}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Aucune fiche pour le moment."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-4 flex flex-wrap items-center gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-semibold text-sm text-foreground",
												children: row.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted-foreground",
												children: [
													associationTypeLabel(row.association_type),
													" · ",
													row.city,
													" ·",
													" ",
													row.departement_code
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted-foreground",
												children: [
													"Accord photos : ",
													consentLabel(row),
													" · Vérifiée le ",
													shortDate(row.verified_at)
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: row.status === "published" ? "default" : "secondary",
										children: STATUS_LABELS[row.status] ?? adminLabel(row.status)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												onClick: () => setEditing(row),
												children: "Modifier"
											}),
											row.status !== "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
												trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													children: "Publier"
												}),
												title: `Publier « ${row.name} » ?`,
												description: "La fiche apparaît sur le site public.",
												confirmLabel: "Publier",
												onConfirm: async () => {
													await persist(row.id, { status: "published" }, {
														action: "association_publish",
														name: row.name
													});
												}
											}),
											row.status === "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
												trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													children: "Dépublier"
												}),
												title: `Dépublier « ${row.name} » ?`,
												description: "La fiche quitte le site public et reste en brouillon.",
												confirmLabel: "Dépublier",
												onConfirm: async () => {
													await persist(row.id, { status: "draft" }, {
														action: "association_unpublish",
														name: row.name
													});
												}
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
												trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													children: "Archiver"
												}),
												title: "Archiver cette association ?",
												description: "La fiche quitte le site public. Vous pourrez la republier ensuite.",
												confirmLabel: "Archiver",
												onConfirm: async () => {
													await persist(row.id, { status: "archived" }, {
														action: "association_archive",
														name: row.name
													});
												}
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
												trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													children: "Demande envoyée"
												}),
												title: "Noter la demande d'accord comme envoyée ?",
												description: `Accord photos de « ${row.name} » : demande envoyée aujourd'hui.`,
												confirmLabel: "Noter la demande",
												onConfirm: async () => {
													await persist(row.id, {
														consent_status: "requested",
														consent_requested_at: (/* @__PURE__ */ new Date()).toISOString()
													}, {
														action: "association_consent_requested",
														name: row.name
													});
												}
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
												trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													children: "Accord reçu"
												}),
												title: "Enregistrer l'accord photos ?",
												description: `Photos et logo de « ${row.name} » s'affichent sur le site public dès l'enregistrement. Gardez l'écrit de l'association.`,
												confirmLabel: "Enregistrer l'accord",
												onConfirm: async () => {
													await persist(row.id, {
														consent_status: "granted",
														consent_granted_at: (/* @__PURE__ */ new Date()).toISOString()
													}, {
														action: "association_consent_granted",
														name: row.name
													});
												}
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
												trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													children: "Refus"
												}),
												title: "Enregistrer le refus de l'association ?",
												description: `Photos et logo de « ${row.name} » restent masqués, les initiales s'affichent.`,
												confirmLabel: "Enregistrer le refus",
												onConfirm: async () => {
													await persist(row.id, { consent_status: "refused" }, {
														action: "association_consent_refused",
														name: row.name
													});
												}
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												onClick: () => copyConsentEmail(row),
												children: "Copier l'email de demande"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												disabled: sendingSlug === row.slug,
												onClick: () => sendTest(row),
												children: "M'envoyer un test"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
												trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													disabled: !row.contact_email || recentlyRequested(row) || sendingSlug === row.slug,
													children: "Envoyer la demande"
												}),
												title: "Envoyer la demande d'accord ?",
												description: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
													"Destinataire : ",
													row.contact_email ?? "",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
													"Objet : ",
													ASSOCIATION_CONSENT_SUBJECT.replace("{name}", row.name),
													recentlyRequested(row) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
														"Demande déjà envoyée le ",
														shortDate(row.consent_requested_at)
													] })
												] }),
												confirmLabel: "Envoyer",
												onConfirm: () => invokeConsentEmail(row, { mode: "send" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												disabled: row.consent_status !== "granted" || copying,
												onClick: () => copyPhotos(row),
												children: "Copier les photos dans notre stockage"
											})
										]
									})
								]
							}) }, row.id))
						}),
						editing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "font-semibold text-foreground",
									children: ["Édition : ", editing.name]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 md:grid-cols-2",
									children: [TEXT_FIELDS.map((field) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "text-sm space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: field.label
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: editing[field.key] ?? "",
											onChange: (e) => patch({ [field.key]: e.target.value })
										})]
									}, String(field.key))), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "text-sm space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "Type"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											className: "h-10 w-full rounded-md border border-input bg-background px-3 text-sm",
											value: editing.association_type,
											onChange: (e) => patch({ association_type: e.target.value }),
											children: ASSOCIATION_TYPE_VALUES.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: v,
												children: associationTypeLabel(v)
											}, v))
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-sm space-y-1 block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Présentation"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										rows: 8,
										value: editing.description ?? "",
										onChange: (e) => patch({ description: e.target.value })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-4 md:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground mb-2",
										children: "Espèces accueillies"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-1",
										children: ASSOCIATION_SPECIES_VALUES.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-2 text-sm",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
												checked: editing.species?.includes(v),
												onCheckedChange: () => patch({ species: toggleInArray(editing.species ?? [], v) })
											}), associationSpeciesLabel(v)]
										}, v))
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground mb-2",
										children: "Besoins du moment"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-1",
										children: ASSOCIATION_NEEDS_VALUES.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-2 text-sm",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
												checked: editing.needs?.includes(v),
												onCheckedChange: () => patch({ needs: toggleInArray(editing.needs ?? [], v) })
											}), associationNeedLabel(v)]
										}, v))
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground",
											children: "Photos"
										}),
										editingPhotos.map((photo, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border border-border p-3 space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: photo.url,
													placeholder: "URL de la photo",
													onChange: (e) => updatePhoto(index, { url: e.target.value })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: photo.alt ?? "",
													placeholder: "Texte alternatif",
													onChange: (e) => updatePhoto(index, { alt: e.target.value })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: photo.source_page_url ?? "",
													placeholder: "Page source",
													onChange: (e) => updatePhoto(index, { source_page_url: e.target.value })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap gap-2",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: "secondary",
															children: photo.hosting === "storage" ? "Notre stockage" : "Site de l'association"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "sm",
															variant: "outline",
															onClick: () => movePhoto(index, -1),
															children: "Monter"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "sm",
															variant: "outline",
															onClick: () => movePhoto(index, 1),
															children: "Descendre"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "sm",
															variant: "outline",
															onClick: () => patch({ photos: editingPhotos.filter((_, i) => i !== index) }),
															children: "Retirer"
														})
													]
												})
											]
										}, index)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => patch({ photos: [...editingPhotos, {
												url: "",
												alt: "",
												source_page_url: "",
												hosting: "external"
											}] }),
											children: "Ajouter une photo"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground",
											children: "Chiffres clés"
										}),
										editingFigures.map((figure, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border border-border p-3 space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: figure.value ?? "",
													placeholder: "Valeur",
													onChange: (e) => patch({ key_figures: editingFigures.map((f, i) => i === index ? {
														...f,
														value: e.target.value
													} : f) })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: figure.label ?? "",
													placeholder: "Libellé",
													onChange: (e) => patch({ key_figures: editingFigures.map((f, i) => i === index ? {
														...f,
														label: e.target.value
													} : f) })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: figure.year ?? "",
													placeholder: "Année",
													onChange: (e) => patch({ key_figures: editingFigures.map((f, i) => i === index ? {
														...f,
														year: e.target.value
													} : f) })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: figure.source_url ?? "",
													placeholder: "URL de la source",
													onChange: (e) => patch({ key_figures: editingFigures.map((f, i) => i === index ? {
														...f,
														source_url: e.target.value
													} : f) })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													onClick: () => patch({ key_figures: editingFigures.filter((_, i) => i !== index) }),
													children: "Retirer"
												})
											]
										}, index)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => patch({ key_figures: [...editingFigures, {
												value: "",
												label: "",
												year: "",
												source_url: ""
											}] }),
											children: "Ajouter un chiffre clé"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground",
											children: "Revue de presse"
										}),
										editingPress.map((article, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border border-border p-3 space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: article.media ?? "",
													placeholder: "Média",
													onChange: (e) => patch({ press: editingPress.map((a, i) => i === index ? {
														...a,
														media: e.target.value
													} : a) })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: article.title ?? "",
													placeholder: "Titre",
													onChange: (e) => patch({ press: editingPress.map((a, i) => i === index ? {
														...a,
														title: e.target.value
													} : a) })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: article.date ?? "",
													placeholder: "Date (AAAA-MM-JJ)",
													onChange: (e) => patch({ press: editingPress.map((a, i) => i === index ? {
														...a,
														date: e.target.value
													} : a) })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: article.url ?? "",
													placeholder: "URL de l'article",
													onChange: (e) => patch({ press: editingPress.map((a, i) => i === index ? {
														...a,
														url: e.target.value
													} : a) })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													onClick: () => patch({ press: editingPress.filter((_, i) => i !== index) }),
													children: "Retirer"
												})
											]
										}, index)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => patch({ press: [...editingPress, {
												media: "",
												title: "",
												date: "",
												url: ""
											}] }),
											children: "Ajouter un article"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground",
											children: "Détail des besoins"
										}),
										editingNeeds.map((need, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border border-border p-3 space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
													className: "h-10 w-full rounded-md border border-input bg-background px-3 text-sm",
													value: need.need ?? "benevoles",
													onChange: (e) => patch({ needs_details: editingNeeds.map((n, i) => i === index ? {
														...n,
														need: e.target.value
													} : n) }),
													children: ASSOCIATION_NEED_DETAIL_VALUES.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: v,
														children: associationNeedDetailLabel(v)
													}, v))
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
													rows: 2,
													value: need.detail ?? "",
													placeholder: "Détail du besoin",
													onChange: (e) => patch({ needs_details: editingNeeds.map((n, i) => i === index ? {
														...n,
														detail: e.target.value
													} : n) })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: need.url ?? "",
													placeholder: "URL de l'association",
													onChange: (e) => patch({ needs_details: editingNeeds.map((n, i) => i === index ? {
														...n,
														url: e.target.value
													} : n) })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													onClick: () => patch({ needs_details: editingNeeds.filter((_, i) => i !== index) }),
													children: "Retirer"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalActionEditor, {
													index,
													value: need.local_action,
													onChange: (local_action) => setEditing((current) => current ? {
														...current,
														needs_details: current.needs_details.map((n, i) => i === index ? {
															...n,
															local_action
														} : n)
													} : current)
												})
											]
										}, index)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => patch({ needs_details: [...editingNeeds, {
												need: "benevoles",
												detail: "",
												url: ""
											}] }),
											children: "Ajouter un besoin détaillé"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-sm space-y-1 block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Note interne"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										rows: 3,
										value: editing.internal_note ?? "",
										onChange: (e) => patch({ internal_note: e.target.value })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-sm space-y-1 block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Note sur l'accord"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										rows: 2,
										value: editing.consent_note ?? "",
										onChange: (e) => patch({ consent_note: e.target.value })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										onClick: saveEditing,
										disabled: saving,
										children: "Enregistrer"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										onClick: () => setEditing(null),
										children: "Fermer"
									})]
								})
							]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolunteerAvailabilityCard, {})
					]
				})
			]
		})]
	});
}
//#endregion
export { AdminAssociations as default };
