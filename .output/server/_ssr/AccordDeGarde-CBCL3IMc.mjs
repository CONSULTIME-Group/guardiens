import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { i as joinFilled } from "./accordDeGarde-P6yU1DaG.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AccordDeGarde-CBCL3IMc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function BoolDisplay({ value }) {
	if (value === true) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Oui" });
	if (value === false) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Non" });
	if (typeof value === "string" && value.trim()) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: value.trim() });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "italic text-muted-foreground",
		children: "À confirmer"
	});
}
function AccordDeGarde({ garde, role = "proprio", onClose }) {
	const p = garde.proprio.prenom;
	const g = garde.gardien.prenom;
	const scrollRef = (0, import_react.useRef)(null);
	const [hasScrolled, setHasScrolled] = (0, import_react.useState)(false);
	const [isLoading, setIsLoading] = (0, import_react.useState)(false);
	const [alreadySigned, setAlreadySigned] = (0, import_react.useState)(null);
	const [alreadyDeclined, setAlreadyDeclined] = (0, import_react.useState)(null);
	const [declineConfirm, setDeclineConfirm] = (0, import_react.useState)(false);
	const [declining, setDeclining] = (0, import_react.useState)(false);
	const { user } = useAuth();
	(0, import_react.useEffect)(() => {
		if (!user) return;
		const check = async () => {
			const { data } = await supabase.from("garde_accords").select("accepted, accepted_at, declined, declined_at").eq("garde_id", garde.gardeId).eq("user_id", user.id).maybeSingle();
			if (data?.accepted && data?.accepted_at) setAlreadySigned({ accepted_at: data.accepted_at });
			else if (data?.declined) setAlreadyDeclined({ declined_at: data.declined_at ?? null });
		};
		check();
	}, [user, garde.gardeId]);
	(0, import_react.useEffect)(() => {
		trackEvent("accord_dialog_opened", { metadata: {
			sit_id: garde.gardeId,
			role
		} });
	}, []);
	const handleScroll = () => {
		const el = scrollRef.current;
		if (!el) return;
		if (el.scrollTop + el.clientHeight >= el.scrollHeight - 20) setHasScrolled(true);
	};
	const generateHash = async (data) => {
		const encoder = new TextEncoder();
		const content = JSON.stringify(data);
		const buffer = await crypto.subtle.digest("SHA-256", encoder.encode(content));
		return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
	};
	const handleAccept = async () => {
		if (!user) return;
		setIsLoading(true);
		try {
			const hash = await generateHash(garde);
			if (role === "gardien") {
				let ipAddress = null;
				try {
					ipAddress = (await (await fetch("https://api.ipify.org?format=json")).json()).ip || null;
				} catch {}
				trackEvent("accord_signed_gardien", { metadata: {
					sit_id: garde.gardeId,
					garde_id: garde.gardeId
				} });
				const { error } = await supabase.rpc("accept_garde_accord", {
					p_garde_id: garde.gardeId,
					p_document_hash: hash,
					p_document_content: garde,
					p_ip_address: ipAddress
				});
				if (error) throw error;
				toast("Accord signé, merci !");
				setAlreadySigned({ accepted_at: (/* @__PURE__ */ new Date()).toISOString() });
				onClose?.();
			} else {
				trackEvent("accord_signed_owner", { metadata: {
					sit_id: garde.gardeId,
					garde_id: garde.gardeId
				} });
				const { error } = await supabase.rpc("accept_garde_accord", {
					p_garde_id: garde.gardeId,
					p_document_hash: hash,
					p_document_content: garde,
					p_ip_address: null
				});
				if (error) throw error;
				toast("Accord signé. Votre gardien est prévenu et peut le signer à son tour.");
				onClose?.();
			}
		} catch (err) {
			console.error("[AccordDeGarde] accept failed", err);
			toast.error(err?.message || "Une erreur est survenue, réessayez dans un instant.");
		} finally {
			setIsLoading(false);
		}
	};
	const handleDecline = async () => {
		if (!user) return;
		setDeclining(true);
		trackEvent("accord_declined", { metadata: {
			sit_id: garde.gardeId,
			garde_id: garde.gardeId,
			role
		} });
		try {
			const { error } = await supabase.rpc("decline_garde_accord", { p_garde_id: garde.gardeId });
			if (error) throw error;
			setAlreadyDeclined({ declined_at: (/* @__PURE__ */ new Date()).toISOString() });
			setDeclineConfirm(false);
			toast("Votre choix est enregistré. Vous pourrez changer d'avis à tout moment.");
			onClose?.();
		} catch (err) {
			console.error("[AccordDeGarde] decline failed", err);
			toast.error(err?.message || "Une erreur est survenue, réessayez dans un instant.");
		} finally {
			setDeclining(false);
		}
	};
	if (alreadySigned) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-2xl mx-auto bg-card border rounded-xl shadow-sm p-6 text-center space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-10 w-10 text-primary mx-auto" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-semibold text-lg",
				children: "Vous avez signé cet accord de garde"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					"Signé le",
					" ",
					alreadySigned.accepted_at ? format(new Date(alreadySigned.accepted_at), "d MMMM yyyy 'à' HH:mm", { locale: fr }) : ""
				]
			}),
			onClose && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: onClose,
				className: "text-sm text-muted-foreground hover:text-foreground transition-colors mt-2",
				children: "Fermer"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-2xl mx-auto bg-card border rounded-xl shadow-sm flex flex-col max-h-[90vh] overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "shrink-0 px-6 py-4 border-b flex items-start gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-lg",
						children: "Notre accord de garde"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"Garde du ",
							garde.dateDebut,
							" au ",
							garde.dateFin,
							" · ",
							garde.adresse
						]
					})]
				}), onClose && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "text-xl text-muted-foreground hover:text-foreground transition-colors ml-auto shrink-0",
					children: "×"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: scrollRef,
				onScroll: handleScroll,
				className: "flex-1 overflow-y-auto px-6 py-5 space-y-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-2.5 rounded-xl bg-pastel-sage px-3.5 py-3",
						"data-testid": "accord-free-note",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
							className: "h-5 w-5 shrink-0 mt-px text-pastel-sage-ink",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-pastel-sage-ink",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Guardiens est gratuit." }),
								" Cet accord est facultatif : il met par écrit ce que ",
								p,
								" et ",
								g,
								" ont convenu ensemble, et sert de référence commune si une question se pose."
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold text-sm mb-2",
							children: "Les animaux concernés"
						}),
						garde.animaux.map((a, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [
								a.prenom,
								a.espece ? ` · ${a.espece}` : "",
								a.race ? ` · ${a.race}` : "",
								a.age ? ` · ${a.age}` : ""
							]
						}, i)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-1",
							children: "La fiche complète de chaque animal se trouve dans le guide de la maison."
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-semibold text-sm mb-2",
						children: [
							"Ce que ",
							g,
							" prend en charge"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm pl-3 border-l-2 border-primary/30",
								children: "Prendre soin des animaux selon les habitudes décrites dans le guide de la maison, du premier au dernier jour."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm pl-3 border-l-2 border-primary/30",
								children: "Donner des nouvelles régulièrement, une photo ou un message court suffit."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "text-sm pl-3 border-l-2 border-primary/30",
								children: [
									"Prévenir ",
									p,
									" sans attendre en cas d'imprévu, animal, logement, question."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm pl-3 border-l-2 border-primary/30",
								children: "Laisser le logement propre et en bon état au départ."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "text-sm pl-3 border-l-2 border-primary/30",
								children: [
									"Ne pas donner accès au logement à une tierce personne sans accord explicite de ",
									p,
									"."
								]
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-semibold text-sm mb-2",
						children: [
							"Ce que ",
							p,
							" prend en charge"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm pl-3 border-l-2 border-primary/30",
								children: "Transmettre un guide de la maison clair et complet avant le début de la garde."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "text-sm pl-3 border-l-2 border-primary/30",
								children: [
									"Rester joignable. Si ",
									g,
									" a une question urgente, une réponse dans la journée est attendue."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm pl-3 border-l-2 border-primary/30",
								children: "Prévoir la nourriture et les fournitures nécessaires aux animaux."
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold text-sm mb-2",
							children: "Règles de vie dans le logement"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground mb-3",
							children: [
								"Ces informations viennent du guide de la maison de ",
								p,
								". Si un champ est vide, à confirmer directement avec ",
								p,
								" avant la garde."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between border-b py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Animaux dans toutes les pièces" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoolDisplay, { value: garde.reglesVie.animauxPartout })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between border-b py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Invités" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoolDisplay, { value: garde.reglesVie.invites })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between border-b py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Tabac" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoolDisplay, { value: garde.reglesVie.tabac })]
						}),
						garde.reglesVie.autresPrecisions != null && garde.reglesVie.autresPrecisions.trim() !== "" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm mt-3 whitespace-pre-line",
							children: ["Autres précisions : ", garde.reglesVie.autresPrecisions]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold text-sm mb-2",
							children: "Si un animal ne va pas bien"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm mb-3",
							children: "Même avec les meilleurs soins, un imprévu peut arriver. Ce qui a été convenu ici évite d'avoir à improviser au mauvais moment."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-muted rounded-lg p-4 text-sm space-y-1",
							children: [
								garde.proprio.telephone?.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									"Joindre ",
									p,
									" en premier : ",
									garde.proprio.telephone.trim()
								] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									"Joindre ",
									p,
									" en premier, par la messagerie Guardiens."
								] }),
								joinFilled([
									garde.urgences?.vetNom,
									garde.urgences?.vetTel,
									garde.urgences?.vetAdresse
								]) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Vétérinaire habituel : ", joinFilled([
									garde.urgences?.vetNom,
									garde.urgences?.vetTel,
									garde.urgences?.vetAdresse
								])] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "italic text-muted-foreground",
									children: "Le vétérinaire habituel se renseigne dans le guide de la maison."
								}),
								garde.urgences?.urgences24h?.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Urgences 24h/24 : ", garde.urgences.urgences24h.trim()] }),
								joinFilled([garde.contactUrgence?.nom, garde.contactUrgence?.telephone]) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Contact d'urgence : ", joinFilled([garde.contactUrgence?.nom, garde.contactUrgence?.telephone])] })
							]
						}),
						garde.montantVetMax != null && garde.montantVetMax > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 rounded-xl border border-border bg-pastel-honey px-3.5 py-3 space-y-1.5",
							"data-testid": "accord-frais-avances",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold uppercase tracking-wide text-pastel-honey-ink",
									children: "Frais avancés, remboursés sur facture"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm",
									children: [
										"Pour un soin urgent, ",
										g,
										" peut avancer jusqu'à ",
										garde.montantVetMax,
										" € sans attendre. ",
										p,
										" les rembourse sur présentation de la facture."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										"Au-delà, ",
										g,
										" joint ",
										p,
										" avant d'agir. Si ",
										p,
										" reste injoignable et que l'animal en a besoin, ",
										g,
										" agit dans son intérêt et garde les justificatifs."
									]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm mt-3",
							children: [
								"Le montant de soins que ",
								g,
								" peut engager sans attendre se convient entre ",
								p,
								" et ",
								g,
								" avant la garde, par la messagerie. Si l'état de l'animal l'exige et que ",
								p,
								" reste injoignable, ",
								g,
								" agit dans l'intérêt de l'animal et conserve tous les justificatifs, remboursés par ",
								p,
								" sur présentation de la facture."
							]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold text-sm mb-2",
							children: "Si quelque chose se passe dans le logement"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [
								"La première chose à faire est de prévenir ",
								p,
								". ",
								g,
								" ne contacte aucun artisan sans accord préalable, sauf urgence manifeste, fuite d'eau active ou panne de chauffage en hiver."
							]
						}),
						garde.montantLogementMax != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm mt-2",
							children: [
								"Dans ce cas, ",
								g,
								" peut avancer jusqu'à ",
								garde.montantLogementMax,
								" €, remboursés par ",
								p,
								" sur facture."
							]
						}),
						joinFilled([garde.voisinConfiance?.prenom, garde.voisinConfiance?.telephone]) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm mt-2",
							children: ["Personne de confiance : ", joinFilled([garde.voisinConfiance?.prenom, garde.voisinConfiance?.telephone])]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold text-sm mb-2",
							children: "Ce que ce document est vraiment"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [
								"Cette garde est réalisée dans un esprit d'échange et de confiance mutuelle : ",
								p,
								" prête son logement à ",
								g,
								", sans loyer, pour des dates précises, et ",
								g,
								" s'engage à le restituer à la date prévue. Ce n'est ni un contrat de travail, ni un bail d'habitation : ",
								g,
								" ne reçoit aucune rémunération et ne devient jamais locataire."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm mt-3",
							children: "Guardiens génère cet accord à chaque garde confirmée pour que tout soit clair dès le départ : qui fait quoi, jusqu'à quand, et avec quelles limites. Des dates écrites et signées par les deux parties évitent bien des malentendus, et servent de référence commune en cas de question."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm mt-3",
							children: "Le détail juridique de cet accord (il s'agit d'un commodat au sens du code civil) est expliqué dans notre FAQ, pour celles et ceux qui veulent en savoir plus."
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold text-sm mb-2",
							children: "L'assurance"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							"data-testid": "accord-assurance-proprio",
							children: [
								"Avant la garde, ",
								p,
								" prévient son assureur habitation de la présence de ",
								g,
								" et des dates de la garde, et vérifie que son contrat comprend une clause de villégiature. Si ",
								p,
								" est locataire du logement, ",
								p,
								" obtient aussi l'accord écrit de son bailleur."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm mt-3",
							"data-testid": "accord-assurance-gardien",
							children: [
								g,
								" vérifie avant la garde que sa responsabilité civile est active : c'est elle qui répond des dommages causés par ",
								g,
								" au logement ou à d'autres personnes. Elle figure dans la plupart des contrats d'assurance habitation, et l'assureur en fournit une attestation sur demande. Sans responsabilité civile, ",
								g,
								" en souscrit une avant le départ."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm mt-3",
							"data-testid": "accord-assurance-deja",
							children: "Ces garanties figurent déjà dans la plupart des contrats d'assurance habitation : un message à son assureur suffit pour les confirmer, chacun de son côté."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm mt-3",
							children: [
								"Si un animal causait un dommage à une tierce personne pendant la garde, c'est l'assurance habitation de ",
								p,
								" qui a vocation à intervenir, pas la responsabilité de ",
								g,
								". Un point à vérifier avec son assureur avant de partir."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm mt-3",
							children: [
								"Si ",
								g,
								" se blessait dans le logement, chaque partie reste couverte par sa propre assurance. On recommande à ",
								g,
								" de vérifier sa couverture accidents personnelle avant la garde."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "italic text-xs text-muted-foreground mt-2",
							children: "Cet accord ne remplace pas vos assurances respectives."
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-sm mb-2",
						children: "Contacts pendant la garde"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-muted rounded-lg p-4 text-sm space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: joinFilled([
								p,
								garde.proprio.telephone?.trim() || "par la messagerie Guardiens",
								garde.proprio.plagesDisponibilite ? `disponible ${garde.proprio.plagesDisponibilite}` : null
							]) }),
							joinFilled([garde.voisinConfiance?.prenom, garde.voisinConfiance?.telephone]) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: joinFilled([garde.voisinConfiance?.prenom, garde.voisinConfiance?.telephone]) }),
							joinFilled([garde.contactUrgence?.nom, garde.contactUrgence?.telephone]) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Contact d'urgence : ", joinFilled([garde.contactUrgence?.nom, garde.contactUrgence?.telephone])] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Urgences : 15 (SAMU) · 17 (Police) · 18 (Pompiers)" })
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("hr", { className: "border-border my-2" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-xs text-muted-foreground",
						children: "Accord de garde généré par Guardiens, en attente de signature des deux parties."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/faq#qu-est-ce-que-notre-accord-de-garde",
						target: "_blank",
						rel: "noopener noreferrer",
						className: "text-xs text-primary text-center block mt-1",
						children: "En savoir plus sur l'accord de garde →"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "shrink-0 border-t px-6 py-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-sm text-muted-foreground mb-3",
						children: "J'ai lu cet accord et il correspond à ce que nous avons prévu ensemble."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						disabled: !hasScrolled || isLoading,
						onClick: hasScrolled && !isLoading ? handleAccept : void 0,
						className: `w-full py-2 rounded-md text-sm font-medium ${hasScrolled ? "bg-primary text-primary-foreground cursor-pointer" : "bg-muted text-muted-foreground opacity-50 cursor-not-allowed"}`,
						children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-block w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" }) : "Je signe cet accord"
					}),
					alreadyDeclined ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-center text-xs text-muted-foreground",
						children: [
							"Vous avez choisi de ne pas signer cet accord",
							alreadyDeclined.declined_at ? ` le ${format(new Date(alreadyDeclined.declined_at), "d MMMM yyyy", { locale: fr })}` : "",
							". Ce choix est visible de l'autre partie. Vous pouvez changer d'avis en le signant ci-dessus."
						]
					}) : !declineConfirm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						onClose && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: onClose,
							className: "w-full mt-2 min-h-11 text-sm text-muted-foreground hover:text-foreground transition-colors py-1",
							children: "Plus tard"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-center text-xs text-muted-foreground mt-1",
							children: "L'accord reste sur la page de la garde, à signer quand vous voulez."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setDeclineConfirm(true),
							className: "w-full mt-1 min-h-11 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground transition-colors py-1",
							children: "Décliner l'accord"
						})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 rounded-lg border border-border bg-muted/40 p-3 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-center font-medium",
								children: "Vous choisissez de ne pas signer cet accord ?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground text-center",
								children: "Votre choix sera visible de l'autre partie. Vous pourrez changer d'avis à tout moment en revenant ici."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setDeclineConfirm(false),
									className: "flex-1 py-2 rounded-md border border-border bg-card text-sm hover:bg-muted transition-colors",
									children: "Revenir à la lecture"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: handleDecline,
									disabled: declining,
									className: "flex-1 py-2 rounded-md bg-muted text-sm font-medium hover:bg-muted/70 transition-colors disabled:opacity-50",
									children: declining ? "Enregistrement..." : "Oui, je ne le signe pas"
								})]
							})
						]
					})
				]
			})
		]
	});
}
var mockGarde = {
	gardeId: "mock-123",
	dateDebut: "14 mai 2026",
	dateFin: "21 mai 2026",
	adresse: "12 rue de la République, Lyon 69001",
	proprio: {
		prenom: "Claire",
		telephone: "06 12 34 56 78",
		plagesDisponibilite: "9h-20h"
	},
	gardien: { prenom: "Julien" },
	animaux: [{
		prenom: "Milo",
		espece: "Chien",
		race: "Berger Australien",
		age: "3 ans"
	}, {
		prenom: "Luna",
		espece: "Chat",
		race: "Bengal"
	}],
	reglesVie: {
		animauxPartout: true,
		invites: false,
		tabac: null,
		autresPrecisions: "Merci de sortir Milo deux fois par jour minimum."
	},
	voisinConfiance: {
		prenom: "Sophie",
		telephone: "06 98 76 54 32"
	},
	urgences: {
		vetNom: "Dr. Martin",
		vetTel: "04 78 12 34 56",
		vetAdresse: "8 rue Garibaldi, Lyon 69006",
		urgences24h: "04 78 59 00 00"
	},
	montantVetMax: 150,
	montantLogementMax: 100,
	estLongueDuree: false,
	contributionCharges: null
};
function AccordDeGardePreview() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
		name: "robots",
		content: "noindex,nofollow"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordDeGarde, {
		garde: mockGarde,
		onClose: () => {}
	})] });
}
//#endregion
export { AccordDeGardePreview, AccordDeGarde as default };
