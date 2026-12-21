import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { a as fetchMySitterProfile, i as fetchMyProfile, m as useAuth, r as fetchMyOwnerProfile } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as BellRing } from "../_libs/lucide-react12.mjs";
import { t as Bell } from "../_libs/lucide-react13.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as CircleAlert } from "../_libs/lucide-react36.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleQuestionMark } from "../_libs/lucide-react40.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as CreditCard } from "../_libs/lucide-react51.mjs";
import { t as Download } from "../_libs/lucide-react57.mjs";
import { t as EyeOff } from "../_libs/lucide-react62.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as Handshake } from "../_libs/lucide-react78.mjs";
import { t as History } from "../_libs/lucide-react82.mjs";
import { t as Layers } from "../_libs/lucide-react95.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Lock } from "../_libs/lucide-react101.mjs";
import { t as LogOut } from "../_libs/lucide-react102.mjs";
import { t as Mail } from "../_libs/lucide-react104.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as MessageCircle } from "../_libs/lucide-react112.mjs";
import { n as Smartphone, r as Monitor, t as UserCog } from "../_libs/lucide-react116.mjs";
import { t as Moon } from "../_libs/lucide-react117.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as Shield } from "../_libs/lucide-react141.mjs";
import { t as Sun } from "../_libs/lucide-react149.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as Upload } from "../_libs/lucide-react157.mjs";
import { t as User } from "../_libs/lucide-react160.mjs";
import { t as Zap } from "../_libs/lucide-react168.mjs";
import { r as useFeatureFlag } from "./useFeatureFlag-DL25ql65.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { t as PostalCodeCityFields } from "./PostalCodeCityFields-BJsEPaHh.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { t as useAdmin } from "./useAdmin-Ce4K94I0.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as ToggleGroupItem, t as ToggleGroup } from "./toggle-group-D8rD5Xox.mjs";
import { t as Separator } from "./separator-CUD9g08h.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { a as OUTING_ALERT_RADII, i as OUTING_ALERT_COPY } from "./outings-qYWPA0yY.mjs";
import { t as toast$1 } from "./use-toast-KrvZ-dr_.mjs";
import { t as useAlmaFrequency } from "./useAlmaFrequency-B7Avl2h-.mjs";
import { t as useAlmaHidden } from "./useAlmaHidden-CU0AV1TH.mjs";
import { a as installPlatform, t as declareInstalled, u as requestInstall } from "./pwa-install-CRaQ23e4.mjs";
import { n as usePwaInstall } from "./usePwaInstall-BKXzGDYq.mjs";
import { a as compressImageFile } from "./compressImage-BmVg-5mv.mjs";
import { i as useKeysEnabled, n as useGradeSetting } from "./useKeysGrades-Bz7u7-47.mjs";
import { t as OUTINGS_FLAG } from "./outingsFlag-p9Wh8PR7.mjs";
import { t as ActivateRoleDialog } from "./ActivateRoleDialog-Brhq7iLm.mjs";
import { a as getPushConfig, c as markPushOptOut, d as pushSupport, f as repairPushDevice, i as enablePush, m as updatePushPreferences, n as clearPushOptOut, o as getPushState, p as testPushOnDevice, r as disablePush } from "./web-push-Bn_dKZg9.mjs";
import { d as saveMyOutingAlertPreference, r as fetchMyOutingAlertPreference } from "./outingsData-BDuefYUl.mjs";
import { t as SPECIALTY_OPTIONS } from "./proSpecialties-Dds3Bwrv.mjs";
import { n as alertRadiusOptions, o as showMutualAidRadiusLine, r as clampAlertRadius } from "./alertRadius-BHzrjwnf.mjs";
import { u as useRewardsSettings } from "./useKeysRewards-Dww7XQMx.mjs";
import { t as useProfileReputation } from "./useProfileReputation-wOpuIcmf.mjs";
import { n as validateStrongPassword, t as getPasswordStrength } from "./passwordStrength-Z_YLsiU5.mjs";
import { n as useTheme } from "./ThemeContext-DxC87_Po.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Settings-EXDHCEW3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Liste des membres bloqués, avec déblocage.
* La policy "Users can unblock" de blocked_users autorise la suppression
* par le bloqueur, cette carte en est la surface d'usage.
*/
var BlockedMembersCard = () => {
	const { user } = useAuth();
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const load = (0, import_react.useCallback)(async () => {
		if (!user?.id) return;
		setLoading(true);
		const { data: blocks } = await supabase.from("blocked_users").select("id, blocked_id").eq("blocker_id", user.id).order("created_at", { ascending: false });
		const list = blocks ?? [];
		if (list.length === 0) {
			setRows([]);
			setLoading(false);
			return;
		}
		const { data: profiles } = await supabase.from("public_profiles").select("id, first_name, avatar_url").in("id", list.map((b) => b.blocked_id));
		const byId = new Map((profiles ?? []).map((p) => [p.id, p]));
		setRows(list.map((b) => ({
			id: b.id,
			blocked_id: b.blocked_id,
			first_name: byId.get(b.blocked_id)?.first_name ?? null,
			avatar_url: byId.get(b.blocked_id)?.avatar_url ?? null
		})));
		setLoading(false);
	}, [user?.id]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const unblock = async (id) => {
		const { error } = await supabase.from("blocked_users").delete().eq("id", id);
		if (error) {
			toast$1({
				title: "Déblocage impossible",
				description: error.message,
				variant: "destructive"
			});
			return;
		}
		toast$1({ title: "Membre débloqué" });
		await load();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border bg-card p-4 space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-heading font-semibold text-foreground text-sm",
			children: "Membres bloqués"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground mt-1",
			children: "Bloquer un membre ferme ses messages vers vous et lui masque vos publications. Vous pouvez le débloquer à tout moment."
		})] }), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Chargement…"
		}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Votre liste de membres bloqués est vide."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2",
			children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-center gap-3 rounded-lg border border-border p-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
						className: "h-8 w-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							src: r.avatar_url ?? void 0,
							alt: ""
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: (r.first_name ?? "M").slice(0, 1).toUpperCase() })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex-1 min-w-0 text-sm text-foreground truncate",
						children: r.first_name ?? "Membre"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
						trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							children: "Débloquer"
						}),
						title: "Débloquer ce membre ?",
						description: "Il pourra de nouveau vous contacter et voir vos publications.",
						confirmLabel: "Débloquer",
						onConfirm: () => unblock(r.id)
					})
				]
			}, r.id))
		})]
	});
};
/**
* Lot CLE2 (08/12/2026) : réglage « Afficher mon grade sur mon profil » dans
* Paramètres, Confidentialité. Enregistré dans keys_member_settings, hors de
* la table des profils. Visible seulement drapeau keys_enabled ouvert (ou
* compte admin pour la recette).
*/
function GradeSettingRow() {
	const { enabled } = useKeysEnabled();
	const { showGrade, setShowGrade, saving, loading } = useGradeSetting();
	if (!enabled) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1",
		"data-testid": "grade-setting-row",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				htmlFor: "pref-show-grade",
				className: "text-sm",
				children: "Afficher mon grade sur mon profil"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
				id: "pref-show-grade",
				checked: showGrade,
				disabled: saving || loading,
				onCheckedChange: (v) => {
					setShowGrade(v);
				}
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: "Votre titre et votre clé apparaissent sur votre profil et vos candidatures. Vos points restent visibles de vous seul."
		})]
	});
}
/**
* Lots CLE4b et CLE4c (09/12/2026) : réglages « Afficher mes timbres » et
* « Afficher ma ménagerie » dans Paramètres, Confidentialité, sous le réglage
* du grade. Enregistrés dans keys_member_settings. Drapeau keys_enabled ouvert
* (ou compte admin) seulement.
*/
function RewardsSettingRows() {
	const { enabled } = useKeysEnabled();
	const s = useRewardsSettings();
	if (!enabled) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1",
		"data-testid": "menagerie-setting-row",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				htmlFor: "pref-show-menagerie-settings",
				className: "text-sm",
				children: "Afficher ma ménagerie sur mon profil"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
				id: "pref-show-menagerie-settings",
				checked: s.showMenagerie,
				disabled: s.saving || s.loading,
				onCheckedChange: (v) => {
					s.setSetting("show_menagerie", v);
				}
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: "Le nombre d'animaux gardés et de races apparaît sous votre titre."
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1",
		"data-testid": "stamps-setting-row",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				htmlFor: "pref-show-stamps-settings",
				className: "text-sm",
				children: "Afficher mes timbres sur mon profil"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
				id: "pref-show-stamps-settings",
				checked: s.showStamps,
				disabled: s.saving || s.loading,
				onCheckedChange: (v) => {
					s.setSetting("show_stamps", v);
				}
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: "Les communes de vos gardes, coups de main et sorties, avec leur région."
		})]
	})] });
}
var ActiveRolesSection = () => {
	const { user, refreshProfile, switchRole, activeRole } = useAuth();
	useNavigate$1();
	const [target, setTarget] = (0, import_react.useState)(null);
	const [activateDialog, setActivateDialog] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [isAvailable, setIsAvailable] = (0, import_react.useState)(null);
	const [availLoading, setAvailLoading] = (0, import_react.useState)(false);
	if (!user) return null;
	const role = user.role;
	const sitterActive = role === "sitter" || role === "both";
	const ownerActive = role === "owner" || role === "both";
	const hasBothRoles = role === "both";
	if (sitterActive && isAvailable === null) fetchMySitterProfile(user.id, { fresh: true }).then(({ data }) => setIsAvailable(!!data?.is_available));
	const toggleAvailability = async (next) => {
		if (!user) return;
		setAvailLoading(true);
		const { error } = await supabase.from("sitter_profiles").update({ is_available: next }).eq("user_id", user.id);
		setAvailLoading(false);
		if (error) {
			toast.error("Impossible de mettre à jour votre disponibilité.");
			return;
		}
		setIsAvailable(next);
		trackEvent("sitter_availability_toggled", {
			source: "settings",
			metadata: {
				on: next,
				source: "settings"
			}
		});
		toast.success(next ? "Vous êtes désormais visible comme disponible." : "Vous n'apparaissez plus comme disponible. Votre compte reste actif.");
	};
	const handleSetDefault = (next) => {
		if (next === activeRole) return;
		switchRole(next, "reglages");
		toast.success(next === "sitter" ? "Espace gardien défini par défaut." : "Espace propriétaire défini par défaut.");
	};
	const handleToggle = (which) => {
		if (which === "sitter" && !sitterActive) {
			setActivateDialog("gardien");
			return;
		}
		if (which === "owner" && !ownerActive) {
			setActivateDialog("proprio");
			return;
		}
		setTarget(which);
	};
	const confirmDeactivate = async () => {
		if (!target || !user) return;
		setLoading(true);
		try {
			const newRole = target === "sitter" ? "owner" : "sitter";
			const { error } = await supabase.rpc("deactivate_my_space", { p_keep: newRole });
			if (error) {
				const msg = String(error.message || "");
				if (msg.includes("ACTIVE_SITS")) {
					toast.error("Une annonce est en ligne ou une garde est prévue : votre espace propriétaire reste ouvert jusqu'à sa fin.");
					return;
				}
				if (msg.includes("ACTIVE_SITTING")) {
					toast.error("Une garde est prévue : votre espace gardien reste ouvert jusqu'à sa fin.");
					return;
				}
				if (msg.includes("ACTIVE_APPLICATIONS")) {
					toast.error("Une candidature est encore ouverte : retirez-la avant de retirer votre espace gardien.");
					return;
				}
				throw error;
			}
			switchRole(newRole, "retrait_espace");
			await refreshProfile();
			toast.success(target === "sitter" ? "Votre espace gardien a été désactivé." : "Votre espace propriétaire a été désactivé.");
			setTarget(null);
			setTimeout(() => window.location.reload(), 400);
		} catch {
			toast.error("Une erreur est survenue. Réessayez.");
		} finally {
			setLoading(false);
		}
	};
	const isLastRole = role !== "both";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "my-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 mb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCog, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-lg font-semibold",
						children: "Mes espaces actifs"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mb-4",
					children: "Activez ou désactivez vos espaces. Vous gardez votre compte et votre historique."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 rounded-lg border border-border p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									className: "text-sm font-medium",
									children: "Espace propriétaire"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Publier des annonces et trouver un gardien."
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								checked: ownerActive,
								onCheckedChange: () => handleToggle("owner"),
								"aria-label": "Activer ou désactiver l'espace propriétaire"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									className: "text-sm font-medium",
									children: "Espace gardien"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Postuler aux annonces et garder des animaux."
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								checked: sitterActive,
								onCheckedChange: () => handleToggle("sitter"),
								"aria-label": "Activer ou désactiver l'espace gardien"
							})]
						}),
						sitterActive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-4 rounded-md bg-muted/40 border border-border/60 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									className: "text-sm font-medium",
									children: "Disponible pour garder"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Éteignez ce bouton pour mettre votre disponibilité en pause. Vous gardez votre compte, vos avis et votre historique."
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								checked: !!isAvailable,
								disabled: availLoading || isAvailable === null,
								onCheckedChange: toggleAvailability,
								"aria-label": "Indiquer si vous êtes disponible pour garder"
							})]
						}),
						hasBothRoles && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-t border-border pt-4 mt-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium mb-1",
									children: "Espace affiché par défaut"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mb-3",
									children: "Choisissez l'espace ouvert au prochain démarrage. Vous passez de l'un à l'autre à tout moment avec le choix Propriétaire ou Gardien : en haut du menu sur ordinateur, dans le menu Plus sur téléphone."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									role: "radiogroup",
									"aria-label": "Espace par défaut",
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										role: "radio",
										"aria-checked": activeRole === "owner",
										onClick: () => handleSetDefault("owner"),
										className: `rounded-md border px-3 py-2 text-sm text-left transition-colors ${activeRole === "owner" ? "border-primary bg-primary/5 text-foreground" : "border-border bg-card text-muted-foreground hover:border-primary/40"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block font-medium",
											children: "Propriétaire"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-xs text-muted-foreground",
											children: "Mes annonces et candidats"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										role: "radio",
										"aria-checked": activeRole === "sitter",
										onClick: () => handleSetDefault("sitter"),
										className: `rounded-md border px-3 py-2 text-sm text-left transition-colors ${activeRole === "sitter" ? "border-primary bg-primary/5 text-foreground" : "border-border bg-card text-muted-foreground hover:border-primary/40"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block font-medium",
											children: "Gardien"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-xs text-muted-foreground",
											children: "Annonces et candidatures"
										})]
									})]
								})
							]
						})
					]
				})
			]
		}),
		activateDialog && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActivateRoleDialog, {
			open: !!activateDialog,
			onClose: () => setActivateDialog(null),
			targetRole: activateDialog
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!target,
			onOpenChange: (v) => !v && setTarget(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "sm:max-w-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: target === "sitter" ? "Désactiver l'espace gardien ?" : "Désactiver l'espace propriétaire ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "text-sm leading-relaxed",
					children: isLastRole ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "Il s'agit de votre seul espace actif. Pour le désactiver, vous devez d'abord activer l'autre espace, ou supprimer votre compte." }) : target === "sitter" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "Votre profil de gardien sera masqué des recherches. Votre historique et vos avis sont conservés. Une candidature encore ouverte se retire d'abord." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "Votre historique et vos brouillons sont conservés. Une annonce en ligne ou une garde prévue garde votre espace ouvert jusqu'à sa fin." })
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, {
					className: "flex-col sm:flex-col gap-2",
					children: isLastRole ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "w-full",
						onClick: () => {
							setTarget(null);
							setActivateDialog(target === "sitter" ? "proprio" : "gardien");
						},
						children: "Activer l'autre espace"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						className: "w-full",
						onClick: () => {
							setTarget(null);
							document.querySelector("[data-section=\"delete-account\"]")?.scrollIntoView({
								behavior: "smooth",
								block: "center"
							});
						},
						children: "Supprimer mon compte"
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						className: "w-full",
						onClick: confirmDeactivate,
						disabled: loading,
						children: loading ? "Désactivation..." : "Confirmer la désactivation"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						className: "w-full",
						onClick: () => setTarget(null),
						disabled: loading,
						children: "Annuler"
					})] })
				})]
			})
		})
	] });
};
/**
* Conversion HEIC/HEIF vers JPEG, côté navigateur.
*
* Le bucket identity-documents n'accepte que jpeg, png, webp et pdf : un HEIC
* brut d'iPhone doit donc être converti avant l'upload. Contrairement au repli
* tolérant de `compressImage.ts`, cette fonction échoue franchement plutôt que
* de renommer un fichier non converti, pour ne jamais pousser d'octets illisibles.
*/
function isHeicFile(file) {
	const name = file.name.toLowerCase();
	return /heic|heif/i.test(file.type) || name.endsWith(".heic") || name.endsWith(".heif");
}
/** Convertit en JPEG si nécessaire. Lève une erreur si la conversion échoue. */
async function convertHeicToJpeg(file, quality = .92) {
	if (!isHeicFile(file)) return file;
	const { default: heic2any } = await import("../_libs/heic2any.mjs").then((n) => /* @__PURE__ */ __toESM(n.t()));
	const converted = await heic2any({
		blob: file,
		toType: "image/jpeg",
		quality
	});
	const blob = Array.isArray(converted) ? converted[0] : converted;
	if (!blob || !blob.size) throw new Error("HEIC conversion produced an empty file");
	const newName = file.name.replace(/\.(heic|heif)$/i, "") + ".jpg";
	return new File([blob], newName, { type: "image/jpeg" });
}
/** Formate l'heure de réinitialisation du quota, en français. */
function formatResetLabel(resetAt) {
	if (!resetAt || Number.isNaN(resetAt.getTime())) return "dans les 24 heures";
	const heure = resetAt.toLocaleTimeString("fr-FR", {
		hour: "2-digit",
		minute: "2-digit"
	});
	return `le ${resetAt.toLocaleDateString("fr-FR", {
		weekday: "long",
		day: "numeric",
		month: "long"
	})} à ${heure}`;
}
function quotaMessage(attempts, resetAt) {
	return `Quota atteint : ${Math.min(attempts, 5)} vérifications sur 5 ont été utilisées sur les 24 dernières heures. Votre document n'a pas été soumis à la vérification. Le compteur se réinitialise ${formatResetLabel(resetAt)}.`;
}
/** Analyse un échec d'invocation en un message dédié. */
function describeVerifyError(input, ctx) {
	const status = input.status;
	const raw = `${input.body || ""} ${input.message || ""}`.toLowerCase();
	if (status === 429 || raw.includes("limite de 5") || raw.includes("rate limit")) return {
		kind: "quota",
		tone: "error",
		message: quotaMessage(ctx.attempts, ctx.resetAt)
	};
	if (status === 401 || status === 403) return {
		kind: "unauthorized",
		tone: "error",
		message: "Session expirée : reconnectez-vous, puis renvoyez votre document. Rien n'a été soumis."
	};
	if (status === 404 || raw.includes("no document") || raw.includes("document introuvable")) return {
		kind: "document_missing",
		tone: "error",
		message: "Le document n'a pas été retrouvé sur nos serveurs. Renvoyez-le, il n'a pas été analysé."
	};
	if (status === 413 || raw.includes("too large") || raw.includes("payload")) return {
		kind: "too_large",
		tone: "error",
		message: "Le fichier est trop volumineux pour l'analyse automatique. Envoyez une image plus légère (max 10 Mo)."
	};
	if (status === 503 || raw.includes("overloaded") || raw.includes("service unavailable")) return {
		kind: "provider_busy",
		tone: "warning",
		message: "Le service de vérification est saturé pour le moment. Votre document est enregistré et sera examiné manuellement."
	};
	return {
		kind: "unavailable",
		tone: "warning",
		message: "Vérification automatique indisponible. Votre document est enregistré et sera examiné manuellement."
	};
}
var IdentityVerificationSection = ({ user }) => {
	const [status, setStatus] = (0, import_react.useState)("not_submitted");
	const [documentUrl, setDocumentUrl] = (0, import_react.useState)(null);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [loaded, setLoaded] = (0, import_react.useState)(false);
	const [logs, setLogs] = (0, import_react.useState)([]);
	const [previewUrl, setPreviewUrl] = (0, import_react.useState)(null);
	const [uploadProgress, setUploadProgress] = (0, import_react.useState)(0);
	const [selfieUrl, setSelfieUrl] = (0, import_react.useState)(null);
	const [selfiePreview, setSelfiePreview] = (0, import_react.useState)(null);
	const [uploadingSelfie, setUploadingSelfie] = (0, import_react.useState)(false);
	const [converting, setConverting] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		Promise.all([fetchMyProfile(user.id, { fresh: true }), supabase.from("identity_verification_logs").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10)]).then(async ([profileRes, logsRes]) => {
			if (profileRes.data) {
				const data = profileRes.data;
				const docUrl = data.identity_document_url || null;
				const selfie = data.identity_selfie_url || null;
				let currentStatus = data.identity_verified ? "verified" : data.identity_verification_status || "not_submitted";
				if (!data.identity_verified && currentStatus === "not_submitted" && docUrl) {
					const { error: healErr } = await supabase.from("profiles").update({ identity_verification_status: "pending" }).eq("id", user.id);
					if (!healErr) {
						currentStatus = "pending";
						toast.info("Votre document précédent a bien été enregistré, il est en cours de vérification.");
					}
				}
				setStatus(currentStatus);
				setDocumentUrl(docUrl);
				setSelfieUrl(selfie);
				const ctaSource = new URLSearchParams(window.location.search).get("src");
				if (ctaSource) trackEvent("identity_cta_clicked", {
					source: ctaSource,
					metadata: {
						status: currentStatus,
						has_document: !!docUrl
					}
				});
				trackEvent("identity_section_viewed", {
					source: "settings",
					metadata: {
						status: currentStatus,
						has_document: !!docUrl,
						has_selfie: !!selfie
					}
				});
			}
			setLogs(logsRes.data || []);
			setLoaded(true);
		});
	}, [user]);
	const recentLogs = logs.filter((log) => {
		const logDate = new Date(log.created_at);
		return Date.now() - logDate.getTime() < 864e5;
	});
	const todayAttempts = recentLogs.length;
	const rateLimited = todayAttempts >= 5;
	const quotaResetAt = recentLogs.length ? new Date(Math.min(...recentLogs.map((l) => new Date(l.created_at).getTime())) + 864e5) : null;
	const validateFile = (file, maxMb = 10) => {
		if (file.size > maxMb * 1024 * 1024) return `Le fichier ne doit pas dépasser ${maxMb} Mo.`;
		const allowedTypes = [
			"image/jpeg",
			"image/png",
			"image/webp",
			"application/pdf",
			"image/heic",
			"image/heif"
		];
		const ext = file.name.split(".").pop()?.toLowerCase() || "";
		if (!allowedTypes.includes(file.type) && !["heic", "heif"].includes(ext)) return `Votre fichier n'a pas pu être envoyé. Vérifiez le format (JPG, PNG, PDF, HEIC converti automatiquement) et la taille (max ${maxMb} Mo).`;
		return null;
	};
	const handleUpload = async (e) => {
		const file = e.target.files?.[0];
		if (!file || !user) return;
		if (rateLimited) {
			toast.error(quotaMessage(todayAttempts, quotaResetAt));
			trackEvent("identity_upload_failed", {
				source: "settings",
				metadata: {
					kind: "document",
					stage: "quota",
					reason: "daily_limit"
				}
			});
			return;
		}
		trackEvent("identity_file_picked", {
			source: "settings",
			metadata: {
				kind: "document",
				mime: file.type || "unknown",
				size_kb: Math.round(file.size / 1024)
			}
		});
		const validationError = validateFile(file);
		if (validationError) {
			toast.error(validationError);
			trackEvent("identity_upload_failed", {
				source: "settings",
				metadata: {
					kind: "document",
					stage: "validation",
					reason: validationError.slice(0, 160)
				}
			});
			return;
		}
		let source = file;
		if (isHeicFile(file)) {
			setConverting(true);
			try {
				source = await convertHeicToJpeg(file);
			} catch (err) {
				setConverting(false);
				logger.error("HEIC conversion failed", { err: err instanceof Error ? err.message : String(err) });
				toast.error("Cette photo est au format HEIC et n'a pas pu être convertie. Prenez la photo en JPEG (réglage Appareil photo, Format, Plus compatible) ou enregistrez l'image en JPG, puis réessayez.");
				trackEvent("identity_upload_failed", {
					source: "settings",
					metadata: {
						kind: "document",
						stage: "heic_conversion",
						reason: err instanceof Error ? err.message.slice(0, 160) : String(err).slice(0, 160)
					}
				});
				return;
			}
			setConverting(false);
		}
		if (source.type.startsWith("image/")) {
			const reader = new FileReader();
			reader.onload = (ev) => setPreviewUrl(ev.target?.result);
			reader.readAsDataURL(source);
		} else setPreviewUrl(null);
		setUploading(true);
		setUploadProgress(10);
		try {
			const toUpload = source.type === "application/pdf" ? source : await compressImageFile(source, 5, 2048);
			setUploadProgress(30);
			const finalExt = toUpload.name.split(".").pop();
			const path = `${user.id}/identity-document.${finalExt}`;
			setUploadProgress(50);
			await supabase.storage.from("identity-documents").remove([path]);
			const { error: uploadError } = await supabase.storage.from("identity-documents").upload(path, toUpload, {
				upsert: true,
				contentType: toUpload.type || void 0
			});
			if (uploadError) throw uploadError;
			setUploadProgress(80);
			const { error: profileErr } = await supabase.from("profiles").update({
				identity_document_url: path,
				identity_verification_status: "pending"
			}).eq("id", user.id);
			if (profileErr) throw new Error(`Enregistrement du dossier impossible : ${profileErr.message}`);
			setUploadProgress(90);
			setStatus("pending");
			setDocumentUrl(path);
			toast.info("Document envoyé ! Vérification en cours...");
			trackEvent("identity_document_submitted", {
				source: "settings",
				metadata: {
					step: 1,
					has_selfie: !!selfieUrl
				}
			});
			if (selfieUrl) trackEvent("identity_dossier_completed", {
				source: "settings",
				metadata: { status: "pending" }
			});
			try {
				const { data: verifyResult, error: verifyError } = await supabase.functions.invoke("verify-identity");
				if (verifyError) throw verifyError;
				const newStatus = verifyResult?.status || (verifyResult?.verified ? "verified" : "rejected");
				setStatus(newStatus);
				if (newStatus === "verified") {
					toast.success("Identité vérifiée avec succès !");
					trackEvent("identity_verified", {
						source: "settings",
						metadata: { channel: "auto" }
					});
				} else if (newStatus === "needs_review") {
					toast.info("Document reçu. Votre pièce est en cours de vérification par l'équipe.");
					trackEvent("identity_auto_check_failed", {
						source: "settings",
						metadata: {
							status: newStatus,
							reason_kind: "needs_review"
						}
					});
				} else {
					toast.error(verifyResult?.rejection_reason || "Nouvelle photo attendue : envoyez une photo nette de votre pièce entière.");
					trackEvent("identity_rejected", {
						source: "settings",
						metadata: {
							channel: "auto",
							reason: String(verifyResult?.rejection_reason || "unspecified").slice(0, 200)
						}
					});
					trackEvent("identity_auto_check_failed", {
						source: "settings",
						metadata: {
							status: newStatus,
							reason_kind: "rejected"
						}
					});
				}
			} catch (verifyErr) {
				const anyErr = verifyErr;
				let body = "";
				try {
					body = await anyErr?.context?.text?.() || "";
				} catch {
					body = "";
				}
				const info = describeVerifyError({
					status: anyErr?.context?.status,
					body,
					message: anyErr?.message
				}, {
					attempts: todayAttempts + 1,
					resetAt: quotaResetAt
				});
				if (info.tone === "error") toast.error(info.message);
				else toast.warning(info.message);
				trackEvent("identity_auto_check_failed", {
					source: "settings",
					metadata: {
						status: "pending",
						reason_kind: info.kind
					}
				});
			}
			setUploadProgress(100);
		} catch (err) {
			const msg = err instanceof Error ? err.message : String(err);
			logger.error("Settings upload error", { err: msg });
			trackEvent("identity_upload_failed", {
				source: "settings",
				metadata: {
					kind: "document",
					stage: "upload",
					reason: msg.slice(0, 200)
				}
			});
			toast.error(`Envoi impossible : ${msg.slice(0, 160)}`);
			setPreviewUrl(null);
		}
		setTimeout(() => setUploadProgress(0), 1e3);
		setUploading(false);
	};
	const handleSelfieUpload = async (e) => {
		const file = e.target.files?.[0];
		if (!file || !user) return;
		trackEvent("identity_file_picked", {
			source: "settings",
			metadata: {
				kind: "selfie",
				mime: file.type || "unknown",
				size_kb: Math.round(file.size / 1024)
			}
		});
		const validationError = validateFile(file, 25);
		if (validationError) {
			toast.error(validationError);
			trackEvent("identity_upload_failed", {
				source: "settings",
				metadata: {
					kind: "selfie",
					stage: "validation",
					reason: validationError.slice(0, 160)
				}
			});
			return;
		}
		let source = file;
		if (isHeicFile(file)) {
			setConverting(true);
			try {
				source = await convertHeicToJpeg(file);
			} catch (err) {
				setConverting(false);
				logger.error("HEIC conversion failed", { err: err instanceof Error ? err.message : String(err) });
				toast.error("Cette photo est au format HEIC et n'a pas pu être convertie. Prenez la photo en JPEG (réglage Appareil photo, Format, Plus compatible) ou enregistrez l'image en JPG, puis réessayez.");
				return;
			}
			setConverting(false);
		}
		if (source.type.startsWith("image/")) {
			const reader = new FileReader();
			reader.onload = (ev) => setSelfiePreview(ev.target?.result);
			reader.readAsDataURL(source);
		}
		setUploadingSelfie(true);
		try {
			const toUpload = await compressImageFile(source, 5, 2048);
			const finalExt = toUpload.name.split(".").pop();
			const path = `${user.id}/identity-selfie.${finalExt}`;
			await supabase.storage.from("identity-documents").remove([path]);
			const { error: uploadError } = await supabase.storage.from("identity-documents").upload(path, toUpload, {
				upsert: true,
				contentType: toUpload.type || void 0
			});
			if (uploadError) throw uploadError;
			await supabase.from("profiles").update({ identity_selfie_url: path }).eq("id", user.id);
			setSelfieUrl(path);
			toast.success("Selfie envoyé !");
			trackEvent("identity_selfie_submitted", {
				source: "settings",
				metadata: {
					step: 2,
					status
				}
			});
			if (documentUrl) trackEvent("identity_dossier_completed", {
				source: "settings",
				metadata: { status }
			});
		} catch (err) {
			const msg = err instanceof Error ? err.message : String(err);
			toast.error(`Envoi impossible : ${msg.slice(0, 160)}`);
			trackEvent("identity_upload_failed", {
				source: "settings",
				metadata: {
					kind: "selfie",
					stage: "upload",
					reason: msg.slice(0, 200)
				}
			});
			setSelfiePreview(null);
		}
		setUploadingSelfie(false);
	};
	if (!loaded) return null;
	const statusConfig = {
		not_submitted: {
			icon: Upload,
			label: "Non vérifiée",
			desc: "Envoyez une pièce d'identité pour afficher le badge Identité vérifiée sur votre profil.",
			color: "text-muted-foreground"
		},
		pending: {
			icon: Clock,
			label: "Vérification en cours",
			desc: "Votre document est en cours de vérification automatique par IA.",
			color: "text-warning"
		},
		needs_review: {
			icon: Clock,
			label: "Pièce en cours de vérification",
			desc: "L'équipe Guardiens vérifie votre pièce. Vous pouvez aussi envoyer une photo plus nette.",
			color: "text-warning"
		},
		rejected: {
			icon: CircleAlert,
			label: "Nouvelle photo attendue",
			desc: "Envoyez une photo nette de votre pièce d'identité entière, avec toutes les informations bien lisibles.",
			color: "text-destructive"
		},
		verified: {
			icon: CircleCheck,
			label: "Identité vérifiée",
			desc: "Votre identité a été vérifiée. Le badge Identité vérifiée est affiché sur votre profil.",
			color: "text-success"
		}
	};
	const baseCfg = statusConfig[status] || statusConfig.not_submitted;
	const cfg = status === "verified" && !selfieUrl ? {
		...baseCfg,
		label: "Pièce d'identité validée",
		desc: "Votre pièce d'identité est validée. Il reste un selfie pour compléter votre dossier et rassurer davantage les membres."
	} : baseCfg;
	const StatusIcon = cfg.icon;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "verification",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-lg font-semibold",
					children: "Vérification d'identité"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-border p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3 mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${status === "verified" ? "bg-success/15" : status === "pending" || status === "needs_review" ? "bg-warning/15" : status === "rejected" ? "bg-destructive/15" : "bg-muted"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusIcon, { className: `h-5 w-5 ${cfg.color}` })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `text-sm font-medium ${cfg.color}`,
								children: cfg.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-0.5",
								children: cfg.desc
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground/80 mt-2 leading-relaxed",
								children: "Ce que couvre la mention « identité vérifiée » : une pièce d'identité officielle a été fournie et contrôlée automatiquement. C'est un signal de confiance parmi d'autres : vos échanges et votre rencontre le complètent."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground/80 mt-2 leading-relaxed",
								children: "Votre document est stocké dans un espace sécurisé et privé, et supprimé automatiquement de nos serveurs 30 jours après la vérification. Seule l'équipe Guardiens peut le consulter pendant l'examen."
							})
						] })]
					}),
					status !== "verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-muted-foreground space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium text-foreground text-sm",
										children: "Étape 1, Pièce d'identité"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs",
										children: "Documents acceptés :"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
										className: "list-disc list-inside space-y-0.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Carte d'identité (recto)" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Passeport (page photo)" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Permis de conduire" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Titre de séjour" })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2",
										children: "Formats : JPG, PNG, WebP, PDF · Max 10 Mo"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground/80",
										children: "Les photos HEIC d'iPhone sont converties automatiquement en JPG avant l'envoi."
									})
								]
							}),
							uploadProgress > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-xs text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Envoi en cours..." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [uploadProgress, "%"] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-full h-2 bg-muted rounded-full overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full bg-primary rounded-full transition-all duration-300",
										style: { width: `${uploadProgress}%` }
									})
								})]
							}),
							previewUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium text-muted-foreground",
									children: "Aperçu du document :"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: previewUrl,
									alt: "Aperçu",
									className: "max-h-40 rounded-lg border border-border object-contain"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "file",
									accept: "image/jpeg,image/png,image/webp,application/pdf,image/heic,image/heif,.heic,.heif",
									onChange: handleUpload,
									disabled: uploading || converting,
									className: "hidden"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: status === "rejected" ? "default" : "outline",
									size: "sm",
									className: "gap-2 cursor-pointer",
									disabled: uploading || converting || rateLimited,
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4" }), rateLimited ? `Quota atteint (5/24 h)` : converting ? "Conversion de la photo..." : uploading ? "Envoi en cours..." : status === "pending" ? "Renvoyer un document" : status === "needs_review" ? "Retirer et renvoyer un document" : status === "rejected" ? "Soumettre un nouveau document" : "Envoyer ma pièce d'identité"] })
								})]
							}),
							rateLimited && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-destructive",
								children: "Vous avez atteint la limite de 5 vérifications par jour. Réessayez demain."
							})
						]
					}),
					(status !== "verified" || documentUrl && !selfieUrl) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `space-y-2 ${status !== "verified" ? "pt-3 mt-4 border-t border-border" : ""}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium text-foreground",
								children: "Pour aller plus loin, optionnel : selfie de vérification"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Votre pièce d'identité suffit à valider votre identité. Le selfie est facultatif : il ajoute un signal de confiance supplémentaire, visible par les membres."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: documentUrl ? "Prenez un selfie pour confirmer que la pièce vous appartient. Formats : JPG, PNG, WebP (HEIC converti automatiquement)" : "Envoyez d'abord votre pièce d'identité (étape 1) pour débloquer le selfie."
							}),
							selfiePreview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: selfiePreview,
								alt: "Aperçu selfie",
								className: "max-h-32 rounded-lg border border-border object-contain"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "file",
									accept: "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif",
									capture: "user",
									onChange: handleSelfieUpload,
									disabled: uploadingSelfie || !documentUrl,
									className: "hidden"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									className: "gap-2 cursor-pointer",
									disabled: uploadingSelfie || !documentUrl,
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4" }), !documentUrl ? "Pièce d'identité requise" : converting ? "Conversion de la photo..." : uploadingSelfie ? "Envoi en cours..." : selfieUrl ? "Changer le selfie" : "Prendre / envoyer un selfie"] })
								})]
							})
						]
					})
				]
			}),
			logs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 rounded-xl border border-border p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 mb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Historique des vérifications"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: logs.map((log) => {
						const isVerified = log.result === "verified";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `flex items-start gap-3 rounded-lg border px-3 py-2.5 text-sm ${isVerified ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5"}`,
							children: [isVerified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-success mt-0.5 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4 text-destructive mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `font-medium ${isVerified ? "text-success" : "text-destructive"}`,
											children: isVerified ? "Validé" : "Refusé"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-muted-foreground shrink-0",
											children: format(new Date(log.created_at), "d MMM yyyy · HH:mm", { locale: fr })
										})]
									}),
									log.document_type && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: {
											passport: "Passeport",
											national_id: "Carte d'identité",
											drivers_license: "Permis de conduire",
											residence_permit: "Titre de séjour",
											other: "Autre document",
											not_a_document: "Non reconnu"
										}[log.document_type] || log.document_type
									}),
									!isVerified && log.rejection_reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-0.5",
										children: log.rejection_reason
									})
								]
							})]
						}, log.id);
					})
				})]
			})
		]
	});
};
var ProVerificationSection = ({ user }) => {
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [clearing, setClearing] = (0, import_react.useState)(false);
	const [proStatus, setProStatus] = (0, import_react.useState)("none");
	const [specialty, setSpecialty] = (0, import_react.useState)("");
	const loadAll = async () => {
		if (!user?.id) return;
		setLoading(true);
		const { data: profile } = await fetchMyProfile(user.id, { fresh: true });
		if (profile) {
			setProStatus(profile.pro_status ?? "none");
			setSpecialty(profile.pro_specialty ?? "");
		}
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		loadAll();
	}, [user?.id]);
	const saveProfile = async () => {
		if (!user?.id) return;
		setSaving(true);
		const { error } = await supabase.from("profiles").update({ pro_specialty: specialty || null }).eq("id", user.id);
		setSaving(false);
		if (error) {
			toast$1({
				title: "Erreur",
				description: error.message,
				variant: "destructive"
			});
			return;
		}
		toast$1({ title: "Déclaration enregistrée" });
		await loadAll();
	};
	const clearProStatus = async () => {
		if (!user?.id) return;
		setClearing(true);
		const { error } = await supabase.from("profiles").update({ pro_specialty: null }).eq("id", user.id);
		setClearing(false);
		if (error) {
			toast$1({
				title: "Impossible de retirer votre déclaration",
				description: error.message,
				variant: "destructive"
			});
			return;
		}
		setSpecialty("");
		toast$1({ title: "Déclaration retirée" });
		await loadAll();
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 text-sm text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Chargement de votre déclaration…"]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "pro",
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-start gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl bg-primary/10 p-2.5 text-primary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-xl font-bold text-foreground",
							children: "Statut professionnel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground mt-1",
							"data-testid": "pro-status-intro",
							children: [
								"Vous exercez une activité animalière déclarée (éducateur, vétérinaire, toiletteur, comportementaliste, pension agréée) ? Indiquez votre spécialité : elle informe les propriétaires de votre expérience. Sur Guardiens, chaque garde est un échange bénévole et gratuit entre particuliers (",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "/cgu",
									target: "_blank",
									rel: "noopener noreferrer",
									className: "text-primary hover:underline",
									children: "CGU, article 6.3"
								}),
								"). Votre activité professionnelle se mène hors de Guardiens."
							]
						})]
					}),
					proStatus === "declared" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						className: "bg-success/15 text-success border-success/30 hover:bg-success/15",
						children: "Déclaré"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-border bg-card p-5 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5 sm:max-w-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Spécialité" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: specialty,
						onValueChange: setSpecialty,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Sélectionner" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: SPECIALTY_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: o.value,
							children: o.label
						}, o.value)) })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: saveProfile,
					disabled: saving,
					className: "w-full sm:w-auto",
					children: saving ? "Enregistrement…" : "Enregistrer ma déclaration"
				})]
			}),
			(proStatus !== "none" || specialty) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-destructive/30 bg-destructive/5 p-5 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-heading font-semibold text-foreground",
						children: "Retirer ma déclaration"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Votre spécialité est effacée et votre statut repasse à « aucun ». Vous pourrez déclarer à nouveau votre activité plus tard."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
						trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "destructive",
							disabled: clearing,
							className: "w-full sm:w-auto",
							children: clearing ? "Retrait en cours…" : "Retirer ma déclaration"
						}),
						title: "Retirer votre déclaration ?",
						description: "Votre spécialité est effacée et votre statut repasse à « aucun ».",
						confirmLabel: "Retirer",
						destructive: true,
						onConfirm: clearProStatus
					})
				]
			})
		]
	});
};
/**
* Lot SORT4 : réglage de l'alerte « nouvelle sortie » dans Paramètres, Alertes.
* Chaque geste s'enregistre aussitôt, l'ancien réglage revient si l'écriture échoue.
*/
var OutingAlertsCard = ({ postalCode }) => {
	const [pref, setPref] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		fetchMyOutingAlertPreference().then((p) => {
			if (cancelled) return;
			if (p) setPref(p);
			else setFailed(true);
		});
		return () => {
			cancelled = true;
		};
	}, []);
	const save = async (next) => {
		if (!pref || saving) return;
		const previous = pref;
		setPref(next);
		setSaving(true);
		const ok = await saveMyOutingAlertPreference(next);
		setSaving(false);
		if (!ok) {
			setPref(previous);
			toast.error(OUTING_ALERT_COPY.failed);
			return;
		}
		toast.success(OUTING_ALERT_COPY.saved);
		trackEvent("outing_alert_setting_changed", { metadata: {
			enabled: next.enabled,
			radius: next.radius
		} });
	};
	if (failed) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mb-8 rounded-2xl border border-border bg-card p-4",
		"data-testid": "outing-alerts-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-lg font-semibold",
				children: OUTING_ALERT_COPY.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: OUTING_ALERT_COPY.subtitle
			})] }), pref ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
				id: "outing-alerts-switch",
				"aria-label": OUTING_ALERT_COPY.switchLabel,
				checked: pref.enabled,
				disabled: saving,
				onCheckedChange: (v) => save({
					...pref,
					enabled: v
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-6 w-11 rounded-full" })]
		}), pref?.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 flex flex-col gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					id: "outing-alerts-distance",
					className: "text-sm font-semibold",
					children: OUTING_ALERT_COPY.distance
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "radiogroup",
					"aria-labelledby": "outing-alerts-distance",
					className: "grid grid-cols-3 gap-1.5",
					children: OUTING_ALERT_RADII.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "radio",
						"aria-checked": pref.radius === r.value,
						disabled: saving,
						onClick: () => pref.radius !== r.value && save({
							...pref,
							radius: r.value
						}),
						className: `h-12 rounded-xl border text-sm ${pref.radius === r.value ? "border-primary bg-primary/10 font-semibold text-primary" : "border-input bg-card font-medium"}`,
						children: r.label
					}, r.value))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[13px] leading-relaxed text-muted-foreground",
					children: OUTING_ALERT_COPY.quartierHelp(postalCode)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[13px] leading-relaxed text-muted-foreground",
					children: OUTING_ALERT_COPY.rhythm
				})
			]
		})]
	});
};
var AlertsSection = ({ user }) => {
	const [alertes, setAlertes] = (0, import_react.useState)([]);
	const [loadingAlertes, setLoadingAlertes] = (0, import_react.useState)(true);
	const [showForm, setShowForm] = (0, import_react.useState)(false);
	const [editingLabelId, setEditingLabelId] = (0, import_react.useState)(null);
	const [editingLabelValue, setEditingLabelValue] = (0, import_react.useState)("");
	const [deleteTarget, setDeleteTarget] = (0, import_react.useState)(null);
	const outingsOpen = useFeatureFlag(OUTINGS_FLAG).enabled;
	const [myPostalCode, setMyPostalCode] = (0, import_react.useState)(null);
	const [autourDeVous, setAutourDeVous] = (0, import_react.useState)(false);
	const [loadingAutour, setLoadingAutour] = (0, import_react.useState)(true);
	const [formLabel, setFormLabel] = (0, import_react.useState)("");
	const [formZoneType, setFormZoneType] = (0, import_react.useState)("rayon");
	const [formCity, setFormCity] = (0, import_react.useState)("");
	const [formPostalCode, setFormPostalCode] = (0, import_react.useState)("");
	const [formRadiusKm, setFormRadiusKm] = (0, import_react.useState)(15);
	const [formDepartement, setFormDepartement] = (0, import_react.useState)("");
	const [formAlertTypes, setFormAlertTypes] = (0, import_react.useState)(["gardes", "missions"]);
	const [formHeure, setFormHeure] = (0, import_react.useState)("08:00");
	const [formFrequence, setFormFrequence] = (0, import_react.useState)("quotidien");
	const [saving, setSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setFormRadiusKm((r) => clampAlertRadius(r, formAlertTypes));
	}, [formAlertTypes]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		supabase.from("alert_preferences").select("*").eq("user_id", user.id).order("created_at", { ascending: true }).then(({ data }) => {
			setAlertes(data || []);
			setLoadingAlertes(false);
		});
	}, [user]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		fetchMyProfile(user.id, { fresh: true }).then(({ data }) => {
			const prefs = data?.email_preferences;
			setAutourDeVous(prefs?.autour_de_vous ?? false);
			setMyPostalCode(data?.postal_code || null);
			setLoadingAutour(false);
		});
	}, [user]);
	const activeCount = alertes.filter((a) => a.active).length;
	const handleToggleActive = async (alerte) => {
		const newValue = !alerte.active;
		if (newValue && activeCount >= 3) {
			toast.error("Vous avez atteint le maximum de 3 zones actives.");
			return;
		}
		setAlertes((prev) => prev.map((a) => a.id === alerte.id ? {
			...a,
			active: newValue
		} : a));
		await supabase.from("alert_preferences").update({ active: newValue }).eq("id", alerte.id).eq("user_id", user.id);
	};
	const handleLabelBlur = async (alerte) => {
		setEditingLabelId(null);
		const trimmed = editingLabelValue.trim();
		if (!trimmed || trimmed === alerte.label) return;
		setAlertes((prev) => prev.map((a) => a.id === alerte.id ? {
			...a,
			label: trimmed
		} : a));
		await supabase.from("alert_preferences").update({ label: trimmed }).eq("id", alerte.id).eq("user_id", user.id);
	};
	const handleDelete = async () => {
		if (!deleteTarget) return;
		const id = deleteTarget.id;
		setDeleteTarget(null);
		setAlertes((prev) => prev.filter((a) => a.id !== id));
		await supabase.from("alert_preferences").delete().eq("id", id).eq("user_id", user.id);
		toast.success("Alerte supprimée.");
	};
	const resetForm = () => {
		setFormLabel("");
		setFormZoneType("rayon");
		setFormCity("");
		setFormPostalCode("");
		setFormRadiusKm(15);
		setFormDepartement("");
		setFormAlertTypes(["gardes", "missions"]);
		setFormHeure("08:00");
		setFormFrequence("quotidien");
		setShowForm(false);
	};
	const handleCreate = async () => {
		if (!formLabel.trim()) {
			toast.error("Veuillez saisir un nom pour la zone.");
			return;
		}
		if (formAlertTypes.length === 0) {
			toast.error("Sélectionnez au moins un type d'annonce.");
			return;
		}
		if (formZoneType === "rayon" && !formCity) {
			toast.error("Veuillez saisir une ville.");
			return;
		}
		if (formZoneType === "departement" && !/^\d{2,3}$/.test(formDepartement)) {
			toast.error("Veuillez saisir un code département valide (2 ou 3 chiffres).");
			return;
		}
		setSaving(true);
		const { data, error } = await supabase.rpc("create_alert_preference", {
			p_label: formLabel.trim(),
			p_zone_type: formZoneType,
			p_city: formZoneType === "rayon" ? formCity : null,
			p_postal_code: formZoneType === "rayon" ? formPostalCode : null,
			p_radius_km: formZoneType === "rayon" ? formRadiusKm : null,
			p_departement: formZoneType === "departement" ? formDepartement : null,
			p_region_code: formZoneType === "region" ? "FR" : null,
			p_alert_types: formAlertTypes,
			p_heure_envoi: formHeure,
			p_frequence: formFrequence
		});
		setSaving(false);
		if (error) {
			if (error.message?.includes("Maximum 3 zones")) toast.error("Vous avez atteint le maximum de 3 zones actives.");
			else toast.error("Une erreur est survenue. Veuillez réessayer.");
			return;
		}
		setAlertes((prev) => [...prev, {
			id: data,
			label: formLabel.trim(),
			zone_type: formZoneType,
			city: formZoneType === "rayon" ? formCity : null,
			postal_code: formZoneType === "rayon" ? formPostalCode : null,
			radius_km: formZoneType === "rayon" ? formRadiusKm : null,
			departement: formZoneType === "departement" ? formDepartement : null,
			region_code: formZoneType === "region" ? "FR" : null,
			alert_types: formAlertTypes,
			heure_envoi: formHeure,
			frequence: formFrequence,
			active: true,
			created_at: (/* @__PURE__ */ new Date()).toISOString()
		}]);
		toast.success("Alerte créée avec succès.");
		resetForm();
	};
	const handleAutourToggle = async (newValue) => {
		setAutourDeVous(newValue);
		const { error } = await supabase.rpc("patch_my_email_preferences", { p_nearby_daily_digest: newValue });
		const { data: profileData } = await fetchMyProfile(user.id, { fresh: true });
		const currentPrefs = profileData?.email_preferences || {};
		await supabase.from("profiles").update({ email_preferences: {
			...currentPrefs,
			autour_de_vous: newValue
		} }).eq("id", user.id);
		if (error) toast.error("Une erreur est survenue. Veuillez réessayer.");
	};
	const zoneDescription = (a) => {
		if (a.zone_type === "rayon") return a.city ? `${a.city} · ${a.radius_km} km` : `Dans un rayon de ${a.radius_km} km`;
		if (a.zone_type === "departement") return `Département ${a.departement}`;
		return "France entière";
	};
	const firstActiveAlert = alertes.find((a) => a.active);
	const radiusOptions = alertRadiusOptions(formAlertTypes);
	const mutualAidLine = showMutualAidRadiusLine(formAlertTypes, formZoneType, formRadiusKm);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		outingsOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutingAlertsCard, { postalCode: myPostalCode }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 mb-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-lg font-semibold",
					children: "Alertes annonces"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground mb-4",
				children: "Recevez un email quand de nouvelles annonces apparaissent dans vos zones configurées."
			}),
			loadingAlertes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					1,
					2,
					3
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-16 w-full rounded-lg" }, i))
			}) : alertes.length === 0 && !showForm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-muted rounded-lg p-6 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mb-3",
					children: "Vous n'avez pas encore configuré d'alerte."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => setShowForm(true),
					children: "Créer votre première alerte"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: alertes.map((alerte) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-card border rounded-lg p-4 flex items-start gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							"aria-label": `Alerte ${alerte.label || "sans nom"}`,
							checked: alerte.active,
							onCheckedChange: () => handleToggleActive(alerte)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0",
							children: [
								editingLabelId === alerte.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									autoFocus: true,
									value: editingLabelValue,
									onChange: (e) => setEditingLabelValue(e.target.value),
									onBlur: () => handleLabelBlur(alerte),
									onKeyDown: (e) => {
										if (e.key === "Enter") e.target.blur();
									},
									className: "h-7 text-sm font-medium px-1 py-0"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium cursor-pointer hover:underline",
									onClick: () => {
										setEditingLabelId(alerte.id);
										setEditingLabelValue(alerte.label);
									},
									children: alerte.label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: zoneDescription(alerte)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-1 mt-1 flex-wrap",
									children: alerte.alert_types.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "secondary",
										className: "text-xs",
										children: t === "gardes" ? "Gardes" : "Entraide"
									}, t))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: [
										alerte.heure_envoi,
										" · ",
										alerte.frequence === "quotidien" ? "Tous les jours" : "Chaque lundi"
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "icon",
							className: "ml-auto shrink-0",
							onClick: () => setDeleteTarget(alerte),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
						})
					]
				}, alerte.id))
			}), activeCount < 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				className: "w-full mt-3",
				onClick: () => setShowForm(true),
				disabled: showForm,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 mr-1" }), " Ajouter une zone"]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground text-center mt-3",
				children: "Vous avez atteint le maximum de 3 zones actives."
			})] }),
			showForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 border-t pt-4 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Nom de la zone" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Ex : Autour de Lyon",
							value: formLabel,
							onChange: (e) => setFormLabel(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Type de zone" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-2 flex-wrap",
							children: [
								{
									value: "rayon",
									label: "Par rayon"
								},
								{
									value: "departement",
									label: "Par département"
								},
								{
									value: "region",
									label: "France entière"
								}
							].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setFormZoneType(opt.value),
								className: `border rounded-full px-4 py-2 text-sm font-medium transition-colors ${formZoneType === opt.value ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-accent"}`,
								children: opt.label
							}, opt.value))
						})]
					}),
					formZoneType === "rayon" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostalCodeCityFields, {
						city: formCity,
						postalCode: formPostalCode,
						onChange: (partial) => {
							if (partial.city !== void 0) setFormCity(partial.city);
							if (partial.postal_code !== void 0) setFormPostalCode(partial.postal_code);
						},
						required: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Rayon" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-2 flex-wrap",
							children: radiusOptions.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setFormRadiusKm(r),
								className: `border rounded-full px-4 py-2 text-sm font-medium transition-colors ${formRadiusKm === r ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-accent"}`,
								children: [r, " km"]
							}, r))
						})]
					})] }),
					formZoneType === "departement" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Code département (ex : 69, 38, 01)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: formDepartement,
							onChange: (e) => setFormDepartement(e.target.value.replace(/\D/g, "").slice(0, 3)),
							inputMode: "numeric",
							maxLength: 3,
							placeholder: "69",
							className: "w-24"
						})]
					}),
					formZoneType === "region" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Vous recevrez les annonces publiées dans toute la France."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Je veux être alerté(e) pour" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
										id: "alert-gardes",
										checked: formAlertTypes.includes("gardes"),
										onCheckedChange: (checked) => setFormAlertTypes((prev) => checked ? [...prev, "gardes"] : prev.filter((t) => t !== "gardes"))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "alert-gardes",
										className: "text-sm font-normal",
										children: "Gardes"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
										id: "alert-missions",
										checked: formAlertTypes.includes("missions"),
										onCheckedChange: (checked) => setFormAlertTypes((prev) => checked ? [...prev, "missions"] : prev.filter((t) => t !== "missions"))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "alert-missions",
										className: "text-sm font-normal",
										children: "Entraide"
									})]
								})]
							}),
							mutualAidLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Pour l'entraide, vous recevez les besoins à moins de 30 km."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Heure de réception" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: formHeure,
							onValueChange: setFormHeure,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "w-40",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "08:00",
									children: "8h00"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "12:00",
									children: "12h00"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "18:00",
									children: "18h00"
								})
							] })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Fréquence" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-2",
							children: [{
								value: "quotidien",
								label: "Quotidien"
							}, {
								value: "hebdo",
								label: "Hebdomadaire (chaque lundi)"
							}].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setFormFrequence(opt.value),
								className: `border rounded-full px-4 py-2 text-sm font-medium transition-colors ${formFrequence === opt.value ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-accent"}`,
								children: opt.label
							}, opt.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: resetForm,
							children: "Annuler"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: handleCreate,
							disabled: saving,
							children: saving ? "Enregistrement..." : "Enregistrer cette alerte"
						})]
					})
				]
			})
		] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, { className: "my-6" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-lg font-semibold mb-2",
				children: "Autour de vous"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: "Membres disponibles pour aider"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Chaque lundi matin, découvrez les membres disponibles près de chez vous et leurs compétences."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					"aria-label": "Membres disponibles pour aider",
					checked: autourDeVous,
					onCheckedChange: handleAutourToggle,
					disabled: loadingAutour
				})]
			}),
			autourDeVous && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mt-2",
				children: firstActiveAlert ? `Dans un rayon de ${firstActiveAlert.radius_km || 15} km autour de ${firstActiveAlert.city || "votre ville"}` : "Dans un rayon de 15 km autour de votre ville"
			})
		] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!deleteTarget,
			onOpenChange: (open) => !open && setDeleteTarget(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Supprimer cette alerte ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
				"Vous ne recevrez plus d'emails pour la zone « ",
				deleteTarget?.label,
				" »."
			] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => setDeleteTarget(null),
				children: "Annuler"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "destructive",
				onClick: handleDelete,
				children: "Supprimer"
			})] })] })
		})
	] });
};
var OwnerPitchSection = ({ user }) => {
	const [loaded, setLoaded] = (0, import_react.useState)(false);
	const [accept, setAccept] = (0, import_react.useState)(false);
	const [isOwner, setIsOwner] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		(async () => {
			const { data: profile } = await fetchMyProfile(user.id, { fresh: true });
			const ownerRole = profile?.role === "owner" || profile?.role === "both";
			setIsOwner(ownerRole);
			if (ownerRole) {
				const { data } = await fetchMyOwnerProfile(user.id, { fresh: true });
				if (data) setAccept(data.accept_unsolicited_pitches ?? false);
			}
			setLoaded(true);
		})();
	}, [user]);
	if (!loaded || !isOwner) return null;
	const handleToggle = async (v) => {
		setAccept(v);
		const { error } = await supabase.from("owner_profiles").update({ accept_unsolicited_pitches: v }).eq("user_id", user.id);
		if (error) {
			toast.error("Erreur lors de la sauvegarde");
			setAccept(!v);
		} else toast.success(v ? "Les gardiens peuvent vous proposer une garde spontanément." : "Les gardiens ne pourront pas vous démarcher pour une garde.");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 mb-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Handshake, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-heading text-lg font-semibold",
			children: "Propositions de garde"
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "owner-pitch-accept",
					className: "text-sm font-medium",
					children: "Recevoir des propositions de garde en dehors de mes annonces"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-1 leading-relaxed",
					children: "Recommandé : laissez désactivé. Les gardiens passent ainsi par vos annonces publiées, ce qui garantit un cadre clair (dates, animaux, attentes)."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground mt-2 leading-relaxed",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "text-foreground",
						children: "L'Entraide reste toujours ouverte :"
					}), " ce réglage porte sur les seules propositions de garde. Les coups de main ponctuels peuvent vous être proposés librement par les gens du coin."]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
			id: "owner-pitch-accept",
			checked: accept,
			onCheckedChange: handleToggle
		})]
	})] });
};
/**
* Version 1-ligne du SitterEmergencyCard pour le bas du dashboard.
*
* Trois états :
*  - Profil d'urgence actif : rappel avec lien vers les réglages.
*  - Éligible (≥ 5 gardes réalisées ET note moyenne ≥ 4,7/5) :
*    invitation à activer le statut.
*  - Non éligible : état verrouillé factuel, sans CTA d'activation,
*    qui indique la condition restante à débloquer.
*/
/** Seuil de note minimale du statut Gardien d'urgence (règle produit unique). */
var EMERGENCY_MIN_RATING = 4.7;
var SitterEmergencyCardCompact = ({ hasEmergencyProfile, completedSits = 0, avgRating = 0, reviewsCount = 0 }) => {
	if (hasEmergencyProfile) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/settings#emergency",
		className: "group flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-card ring-1 ring-border hover:ring-primary/30 transition-all",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-foreground",
				children: "Profil de gardien d'urgence actif"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground truncate",
				children: "Vous êtes prévenu en cas de garde de dernière minute."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
			className: "h-4 w-4 text-muted-foreground shrink-0 transition-transform group-hover:translate-x-0.5",
			"aria-hidden": "true"
		})]
	});
	const meetsCompleted = completedSits >= 5;
	if (!(meetsCompleted && reviewsCount > 0 && avgRating >= 4.7)) {
		const remaining = Math.max(0, 5 - completedSits);
		const conditionText = !meetsCompleted ? remaining === 5 ? "Se débloque après 5 gardes réalisées." : `Se débloque après ${remaining} garde${remaining > 1 ? "s" : ""} de plus (5 au total).` : `Se débloque avec une note moyenne d'au moins ${EMERGENCY_MIN_RATING.toString().replace(".", ",")}/5.`;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-muted/30 ring-1 ring-border",
			"aria-disabled": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm font-medium text-foreground flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
						className: "h-3.5 w-3.5 text-muted-foreground shrink-0",
						"aria-hidden": "true"
					}), "Gardien d'urgence"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground truncate",
					children: conditionText
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/gardien-urgence",
				className: "text-xs text-muted-foreground hover:text-foreground underline underline-offset-2 shrink-0",
				children: "En savoir plus"
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/gardien-urgence",
		className: "group flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-muted/40 ring-1 ring-dashed ring-border hover:ring-primary/30 transition-all",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-foreground",
				children: "Devenez gardien d'urgence"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground truncate",
				children: "Vous remplissez les conditions. Votre profil s'active depuis votre espace."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
			className: "h-4 w-4 text-muted-foreground shrink-0 transition-transform group-hover:translate-x-0.5",
			"aria-hidden": "true"
		})]
	});
};
/**
* EmailDigestCard, carte unique "Vos rendez-vous email" pour le dashboard
* gardien. Fusionne l'ancien NextDigestCard (digest garde quotidien) et
* NextMissionDigestCard (digest entraide hebdo). Un seul fetch, entraide en
* tête.
*
* Kill switch : masquée si `alma_frequency = silent`.
* Masquée si les deux préférences sont désactivées.
* Analytics : `sitter_email_digest_card_seen` émis une seule fois par montage.
*/
var EmailDigestCard = () => {
	const { user } = useAuth();
	const { frequency, loading: freqLoading } = useAlmaFrequency();
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [sitDigest, setSitDigest] = (0, import_react.useState)(true);
	const [missionDigest, setMissionDigest] = (0, import_react.useState)(true);
	const seenFired = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		let cancelled = false;
		(async () => {
			const { data } = await supabase.from("email_preferences").select("new_sit_digest, new_mission_digest").eq("user_id", user.id).maybeSingle();
			if (cancelled) return;
			setSitDigest(data?.new_sit_digest !== false);
			setMissionDigest(data?.new_mission_digest !== false);
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	const isSilent = frequency === "silent";
	const anyEnabled = sitDigest || missionDigest;
	const visible = !loading && !freqLoading && !isSilent && anyEnabled;
	(0, import_react.useEffect)(() => {
		if (visible && !seenFired.current) {
			seenFired.current = true;
			try {
				trackEvent("sitter_email_digest_card_seen", {});
			} catch {}
		}
	}, [visible]);
	if (isSilent) return null;
	if (loading || freqLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-hidden": "true",
		className: "rounded-2xl border border-border bg-muted/40 p-4 h-[132px] animate-pulse"
	});
	if (!anyEnabled) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-primary/20 bg-primary/5 p-4 flex items-start gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-full bg-primary/15 p-2 shrink-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
				className: "h-4 w-4 text-primary",
				"aria-hidden": "true"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 min-w-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[10px] uppercase tracking-[2px] text-muted-foreground font-semibold",
					children: "Vos rendez-vous email"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-foreground mt-0.5",
					children: "Chaque mardi, ce qui bouge en entraide autour de vous."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-1",
					children: "Et un mot dès qu'une garde correspond à votre profil."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/email-preferences",
					className: "text-xs text-primary underline-offset-4 hover:underline mt-2 inline-block",
					children: "Gérer mes préférences"
				})
			]
		})]
	});
};
function InstallAppSection() {
	const { standalone, knownInstalled, canPrompt } = usePwaInstall();
	const { ios, mobile, embedded } = installPlatform();
	const [message, setMessage] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		trackEvent("pwa_install_guide_viewed", { source: "settings" });
	}, []);
	const install = async () => {
		setBusy(true);
		const outcome = await requestInstall();
		setBusy(false);
		setMessage(outcome === "accepted" ? "Demande acceptée. Suivez les indications de votre appareil." : outcome === "dismissed" ? "Vous pourrez réessayer depuis les paramètres." : "Installez l'application en suivant les étapes ci-dessous.");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-5",
		"aria-labelledby": "install-app-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				id: "install-app-title",
				className: "font-heading text-xl font-semibold flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "h-5 w-5" }), " Installer Guardiens"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground mt-2",
				children: "Retrouvez vos échanges et vos gardes depuis une icône sur votre écran d'accueil."
			})] }),
			standalone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "flex items-center gap-2 rounded-lg border bg-card p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 text-primary" }), " Vous utilisez déjà Guardiens en mode application."]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				knownInstalled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Une installation a déjà été détectée ou indiquée sur ce navigateur. Les rappels restent en pause. Les étapes restent disponibles si besoin."
				}),
				canPrompt && !embedded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: install,
					disabled: busy,
					children: busy ? "Ouverture…" : "Installer Guardiens"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl border bg-card p-5 space-y-3",
					children: embedded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: "Ouvrez Guardiens dans votre navigateur"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: "Depuis le menu de cette application, choisissez « Ouvrir dans le navigateur », ou ouvrez guardiens.fr dans Safari ou Chrome. Retrouvez ensuite cette rubrique dans les paramètres."
					})] }) : ios ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold",
							children: "Sur iPhone ou iPad"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
							className: "list-decimal pl-5 space-y-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Ouvrez le menu de partage de votre navigateur." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Choisissez « Sur l'écran d'accueil » ou « Ajouter à l'écran d'accueil »." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Si « Ouvrir comme app » apparaît, activez cette option, puis touchez « Ajouter »." })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Pour retrouver cette option, ouvrez guardiens.fr dans Safari et recommencez."
						})
					] }) : mobile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: "Sur Android"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
						className: "list-decimal pl-5 space-y-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Ouvrez le menu de votre navigateur, généralement en haut à droite." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Choisissez « Installer l'application » ou « Ajouter à l'écran d'accueil », si cette option est proposée." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Confirmez, puis retrouvez l'icône Guardiens sur votre téléphone." })
						]
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: "Sur votre téléphone"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: "Ouvrez guardiens.fr sur votre téléphone, connectez-vous et retrouvez Paramètres → Installer Guardiens. Sur cet ordinateur, votre navigateur peut aussi proposer une installation dans son menu."
					})] })
				}),
				!knownInstalled && mobile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: declareInstalled,
					children: "Je l'ai déjà installée"
				})
			] }),
			(standalone || knownInstalled) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border bg-card p-4 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: "Étape suivante : les notifications"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: "L'installation n'active pas les notifications. Choisissez ce que vous voulez recevoir sur cet appareil (messages, candidatures, nouvelles annonces près de chez vous), puis faites un test."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/settings?section=notifications",
							children: "Activer les notifications"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm",
				children: message
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Une connexion internet reste nécessaire. Les notifications s'activent séparément, dans la rubrique Notifications sur cet appareil."
			})
		]
	});
}
function PushNotificationsSection() {
	const { user } = useAuth();
	const [config, setConfig] = (0, import_react.useState)({ enabled: false });
	const [prefs, setPrefs] = (0, import_react.useState)({
		messages: true,
		applications: true,
		nearbySits: false
	});
	const [nearbyAvailable, setNearbyAvailable] = (0, import_react.useState)(false);
	const [uncertain, setUncertain] = (0, import_react.useState)(false);
	const [testBusy, setTestBusy] = (0, import_react.useState)(false);
	const [testMessage, setTestMessage] = (0, import_react.useState)("");
	const [subscribed, setSubscribed] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	const [attempt, setAttempt] = (0, import_react.useState)(0);
	const [canRetry, setCanRetry] = (0, import_react.useState)(false);
	const support = pushSupport();
	const currentUser = (0, import_react.useRef)(user?.id);
	currentUser.current = user?.id;
	const denied = typeof Notification !== "undefined" && Notification.permission === "denied";
	(0, import_react.useEffect)(() => {
		let current = true;
		setConfig({ enabled: false });
		setSubscribed(false);
		setMessage("");
		setLoading(true);
		setCanRetry(false);
		setUncertain(false);
		if (!user || support !== "supported") {
			setLoading(false);
			return;
		}
		let configFailed = false;
		let timer;
		const userId = user.id;
		const read = Promise.all([getPushConfig(userId).catch(() => {
			configFailed = true;
			return { enabled: false };
		}), Promise.race([repairPushDevice(userId), new Promise((resolve) => setTimeout(resolve, 6e3))]).catch(() => null).then(() => getPushState(userId))]);
		Promise.race([read, new Promise((_, reject) => {
			timer = setTimeout(() => reject(/* @__PURE__ */ new Error("push_load_timeout")), 12e3);
		})]).then(([settings, state]) => {
			if (!current) return;
			setConfig(settings);
			setSubscribed(state.subscribed);
			setPrefs({
				messages: state.messages,
				applications: state.applications,
				nearbySits: state.nearbySits === true
			});
			setNearbyAvailable(state.nearbyAvailable === true);
			if (state.uncertain) {
				setUncertain(true);
				setMessage("L’état des notifications sur cet appareil n’a pas pu être confirmé. Réessayez dans un instant.");
				setCanRetry(true);
			}
			if (configFailed) {
				setMessage("Le service de notifications est momentanément indisponible. Vos emails restent inchangés.");
				setCanRetry(true);
			}
		}).catch(() => {
			if (current) {
				setMessage("Le service de notifications est momentanément indisponible. Vos emails restent inchangés.");
				setCanRetry(true);
			}
		}).finally(() => {
			clearTimeout(timer);
			if (current) setLoading(false);
		});
		return () => {
			current = false;
			clearTimeout(timer);
		};
	}, [
		user?.id,
		support,
		attempt
	]);
	/** Relit l'état réel après une écriture : l'écran n'affiche que ce que le serveur confirme. */
	async function reload(userId) {
		try {
			const state = await getPushState(userId);
			if (currentUser.current !== userId) return;
			setSubscribed(state.subscribed);
			setUncertain(state.uncertain === true);
			setPrefs({
				messages: state.messages,
				applications: state.applications,
				nearbySits: state.nearbySits === true
			});
			setNearbyAvailable(state.nearbyAvailable === true);
		} catch {
			if (currentUser.current === userId) setUncertain(true);
		}
	}
	const workerError = (error) => error instanceof Error && /^push_worker_/.test(error.message);
	const WORKER_MESSAGE = "La mise à jour des notifications de votre navigateur n’a pas pu être confirmée. Fermez puis rouvrez Guardiens, puis réessayez.";
	async function toggle() {
		if (!user || busy) return;
		const userId = user.id;
		setBusy(true);
		setMessage("");
		try {
			if (subscribed) {
				await disablePush(userId);
				markPushOptOut(userId);
				setSubscribed(false);
				setMessage("Notifications désactivées sur cet appareil.");
				trackEvent("push_disabled", { source: "settings" });
			} else {
				const result = await enablePush(userId, config, prefs);
				clearPushOptOut(userId);
				await reload(userId);
				if (currentUser.current !== userId) return;
				setMessage(result.nearbyRequested && !result.nearbySaved ? "Notifications activées pour les messages et candidatures choisis. Les nouvelles annonces près de chez vous n’ont pas pu être enregistrées : réessayez avec l’interrupteur ci-dessus." : "Notifications activées sur cet appareil. Vous pouvez maintenant les tester.");
				trackEvent("push_enabled", {
					source: "settings",
					metadata: {
						messages: prefs.messages,
						applications: prefs.applications,
						nearby_sits: result.nearbySaved
					}
				});
			}
		} catch (error) {
			setMessage(error instanceof Error && error.message === "push_permission_denied" ? "Autorisez Guardiens dans les réglages de votre navigateur pour recevoir les notifications." : workerError(error) ? WORKER_MESSAGE : "La modification reste à confirmer. Réessayez dans un instant. Vos emails restent inchangés.");
		} finally {
			setBusy(false);
		}
	}
	async function save(next) {
		if (!user || busy) return;
		if (!subscribed) {
			setPrefs(next);
			return;
		}
		const userId = user.id;
		setBusy(true);
		setMessage("");
		try {
			await updatePushPreferences(userId, next);
			setPrefs(next);
			setMessage("Préférences enregistrées pour cet appareil.");
		} catch (error) {
			await reload(userId);
			setMessage(workerError(error) ? WORKER_MESSAGE : "Les préférences restent à enregistrer. Réessayez dans un instant.");
		} finally {
			setBusy(false);
		}
	}
	async function runTest() {
		if (!user || testBusy) return;
		const userId = user.id;
		setTestBusy(true);
		setTestMessage("");
		trackEvent("push_test_requested", { source: "settings" });
		let result = "error";
		try {
			result = await testPushOnDevice(userId);
		} catch {
			result = "uncertain";
		}
		if (result === "stale" || currentUser.current !== userId) {
			setTestBusy(false);
			return;
		}
		trackEvent("push_test_result", {
			source: "settings",
			metadata: { outcome: result }
		});
		setTestMessage(result === "accepted" ? "Notification transmise au service de votre appareil. Vérifiez qu’elle apparaît bien sur votre téléphone." : result === "rate_limited" ? "Un test a déjà été demandé il y a moins de cinq minutes. Vous pourrez en relancer un ensuite." : result === "uncertain" ? "La réponse n’est pas arrivée : un envoi a pu avoir lieu. Vérifiez votre téléphone avant de relancer, au plus tôt dans cinq minutes." : result === "rejected" ? "Le service de votre appareil a refusé la notification. Désactivez puis réactivez les notifications ici." : result === "unavailable" ? "Cet appareil n’est plus actif pour les notifications. Désactivez puis réactivez-les ici. Aucun test n’a été envoyé." : result === "worker_outdated" ? `${WORKER_MESSAGE} Aucun test n’a été envoyé.` : "Le test n’a pas pu être lancé, rien n’a été envoyé. Réessayez dans un instant.");
		if (result === "unavailable") reload(userId);
		setTestBusy(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "push-notifications",
		className: "mb-8 rounded-xl border border-border p-4 space-y-4",
		"aria-labelledby": "push-heading",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, {
					className: "h-5 w-5",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "push-heading",
					className: "font-semibold",
					children: "Notifications sur cet appareil"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Soyez prévenu d’un nouveau message, d’une candidature ou, si vous l’activez, d’une nouvelle annonce près de chez vous, même lorsque Guardiens est fermé. La notification affiche seulement le type d’événement, le détail reste dans Guardiens."
			}),
			support === "ios-install" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: ["Sur iPhone ou iPad, ajoutez d’abord Guardiens à l’écran d’accueil, puis ouvrez-le depuis son icône. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					className: "underline",
					to: "/settings?section=installation",
					children: "Voir les étapes d’installation"
				})]
			}) : support === "unsupported" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: "Sur cet appareil, vos alertes arrivent par email."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				denied && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: "Les notifications sont bloquées dans les réglages de votre navigateur. Vous pouvez y autoriser Guardiens, puis revenir ici."
				}),
				!loading && !config.enabled && !message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: "Les notifications sur cet appareil arrivent bientôt. D’ici là, vos alertes arrivent par email."
				}),
				(config.enabled || subscribed) && !uncertain && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "push-messages",
							children: "Nouveaux messages"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							id: "push-messages",
							checked: prefs.messages,
							disabled: busy,
							onCheckedChange: (messages) => void save({
								...prefs,
								messages
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "push-applications",
							children: "Candidatures et propositions d'aide"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							id: "push-applications",
							checked: prefs.applications,
							disabled: busy,
							onCheckedChange: (applications) => void save({
								...prefs,
								applications
							})
						})]
					}),
					(nearbyAvailable || !subscribed) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
							htmlFor: "push-nearby",
							children: ["Nouvelles annonces près de chez moi", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs font-normal text-muted-foreground",
								children: "Dans le rayon de recherche de votre profil, trois au plus par jour."
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							id: "push-nearby",
							checked: prefs.nearbySits === true,
							disabled: busy,
							onCheckedChange: (nearbySits) => void save({
								...prefs,
								nearbySits
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: subscribed ? "outline" : "default",
						disabled: busy || loading || !subscribed && (denied || !config.enabled || !prefs.messages && !prefs.applications && !prefs.nearbySits),
						onClick: () => void toggle(),
						children: busy ? "Enregistrement…" : subscribed ? "Désactiver sur cet appareil" : "Activer sur cet appareil"
					}),
					subscribed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							disabled: testBusy || busy,
							onClick: () => void runTest(),
							children: testBusy ? "Envoi du test…" : "Tester sur cet appareil"
						}), testMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "text-sm",
							children: testMessage
						})]
					})
				] })
			] }),
			loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm",
				children: "Vérification des notifications…"
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm",
				children: message
			}),
			!loading && canRetry && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				disabled: busy,
				onClick: () => setAttempt((value) => value + 1),
				children: "Réessayer"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Ce choix concerne uniquement cet appareil. Vos préférences email ci-dessous restent indépendantes."
			})
		]
	});
}
var TEAM_ALERT_DEFAULTS = {
	contact_email: false,
	suspicious_email: false,
	health_email: false
};
var TEAM_ALERTS = [
	{
		key: "contact_email",
		label: "Message de contact reçu",
		hint: "Un email dès qu'un message arrive par le formulaire de contact."
	},
	{
		key: "suspicious_email",
		label: "Compte suspect signalé",
		hint: "Un email dès que la détection automatique signale un compte."
	},
	{
		key: "health_email",
		label: "Voyant du site passé au rouge",
		hint: "Un email dès qu'un contrôle automatique du site lève une alerte."
	}
];
function readTeamAlertPrefs(row) {
	return {
		contact_email: row?.contact_email === true,
		suspicious_email: row?.suspicious_email === true,
		health_email: row?.health_email === true
	};
}
/**
* Lot ADM22 : alertes de l'équipe. Visible des comptes admin seulement.
* Chaque interrupteur vaut un email immédiat à l'adresse du compte.
*/
function AdminTeamAlertsSection() {
	const { user } = useAuth();
	const { isAdmin } = useAdmin();
	const [prefs, setPrefs] = (0, import_react.useState)(TEAM_ALERT_DEFAULTS);
	const [loaded, setLoaded] = (0, import_react.useState)(false);
	const [savingKey, setSavingKey] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		let current = true;
		setLoaded(false);
		setMessage("");
		if (!user?.id || !isAdmin) return;
		supabase.from("admin_alert_preferences").select("contact_email, suspicious_email, health_email").eq("user_id", user.id).maybeSingle().then(({ data, error }) => {
			if (!current) return;
			if (error) setMessage("Vos alertes n'ont pas pu être lues. Rechargez la page dans un instant.");
			else {
				setPrefs(readTeamAlertPrefs(data));
				setLoaded(true);
			}
		});
		return () => {
			current = false;
		};
	}, [user?.id, isAdmin]);
	if (!user?.id || !isAdmin) return null;
	const save = async (key, value) => {
		const previous = prefs;
		const next = {
			...prefs,
			[key]: value
		};
		setPrefs(next);
		setSavingKey(key);
		setMessage("");
		const { error } = await supabase.from("admin_alert_preferences").upsert({
			user_id: user.id,
			...next,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}, { onConflict: "user_id" });
		setSavingKey(null);
		if (error) {
			setPrefs(previous);
			setMessage("Ce réglage n'a pas pu être enregistré. Réessayez dans un instant.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "admin-team-alerts",
		className: "mb-8 rounded-xl border border-border bg-muted/30 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-3 flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
					className: "mt-0.5 h-5 w-5 shrink-0 text-primary",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-lg font-semibold",
						children: "Alertes de l'équipe"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"Réservé à l'équipe Guardiens. Un email immédiat à ",
							user.email ?? "votre adresse de compte",
							", en plus du point du matin."
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: TEAM_ALERTS.map(({ key, label, hint }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-h-[44px] items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
							htmlFor: `team-alert-${key}`,
							className: "text-sm",
							children: [label, savingKey === key && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 text-xs text-muted-foreground",
								children: "Enregistrement…"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: hint
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
						id: `team-alert-${key}`,
						"data-testid": `team-alert-${key}`,
						checked: prefs[key],
						disabled: !loaded || savingKey !== null,
						onCheckedChange: (v) => save(key, v)
					})]
				}, key))
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "mt-3 text-sm text-destructive",
				children: message
			})
		]
	});
}
var defaultPrefs = {
	email_new_application: true,
	email_messages: true,
	email_reminders: true,
	email_sitter_suggestions: true,
	email_review_prompts: true,
	message_email_delay: "30min",
	profile_visibility: "all",
	show_last_seen: true
};
var SECTIONS = [
	{
		id: "account",
		label: "Mon compte",
		icon: User,
		group: "Compte"
	},
	{
		id: "security",
		label: "Sécurité et identité",
		icon: Shield,
		group: "Compte"
	},
	{
		id: "spaces",
		label: "Mes espaces",
		icon: Layers,
		group: "Mes espaces"
	},
	{
		id: "owner-pitch",
		label: "Propositions de garde",
		icon: Handshake,
		group: "Mes espaces"
	},
	{
		id: "emergency",
		label: "Gardien d'urgence",
		icon: Zap,
		group: "Mes espaces"
	},
	{
		id: "billing",
		label: "Gratuité",
		icon: CreditCard,
		group: "Mes espaces"
	},
	{
		id: "notifications",
		label: "Notifications",
		icon: Bell,
		group: "Préférences"
	},
	{
		id: "alerts",
		label: "Alertes annonces",
		icon: MapPin,
		group: "Préférences"
	},
	{
		id: "privacy",
		label: "Confidentialité",
		icon: EyeOff,
		group: "Préférences"
	},
	{
		id: "appearance",
		label: "Apparence",
		icon: Sun,
		group: "Préférences"
	},
	{
		id: "installation",
		label: "Installer Guardiens",
		icon: Smartphone,
		group: "Préférences"
	},
	{
		id: "alma",
		label: "Alma",
		icon: MessageCircle,
		group: "Préférences"
	},
	{
		id: "data",
		label: "Mes données",
		icon: Download,
		group: "Aide et données"
	},
	{
		id: "help",
		label: "Aide et liens utiles",
		icon: CircleQuestionMark,
		group: "Aide et données"
	},
	{
		id: "danger",
		label: "Supprimer mon compte",
		icon: TriangleAlert,
		group: "Suppression"
	}
];
var Settings = () => {
	const { user, activeRole } = useAuth();
	const profileHref = (user?.role === "both" ? activeRole : user?.role) === "owner" ? "/owner-profile" : "/profile";
	const [prefs, setPrefs] = (0, import_react.useState)(defaultPrefs);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [savingKey, setSavingKey] = (0, import_react.useState)(null);
	const [activeSection, setActiveSectionState] = (0, import_react.useState)("account");
	const [searchParams, setSearchParams] = useSearchParams();
	const isMobile = useIsMobile();
	const sectionParam = searchParams.get("section") || searchParams.get("tab");
	const hasSectionParam = !!sectionParam && SECTIONS.some((s) => s.id === sectionParam);
	const showSectionList = isMobile && !hasSectionParam;
	const focusParam = searchParams.get("focus");
	const securityPart = SECURITY_PARTS.find((part) => part.id === focusParam)?.id ?? (searchParams.get("src") ? "identity" : null);
	const openSecurityPart = (part) => setSearchParams(part ? {
		section: "security",
		focus: part
	} : { section: "security" });
	const setActiveSection = (id) => {
		setActiveSectionState(id);
		setSearchParams({ section: id });
	};
	(0, import_react.useEffect)(() => {
		const param = searchParams.get("section") || searchParams.get("tab");
		const valid = SECTIONS.map((s) => s.id);
		if (param && valid.includes(param)) setActiveSectionState(param);
	}, [searchParams]);
	const [newEmail, setNewEmail] = (0, import_react.useState)("");
	const [currentPasswordForEmail, setCurrentPasswordForEmail] = (0, import_react.useState)("");
	const [currentPassword, setCurrentPassword] = (0, import_react.useState)("");
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [confirmPassword, setConfirmPassword] = (0, import_react.useState)("");
	const [showCurrent, setShowCurrent] = (0, import_react.useState)(false);
	const [showNew, setShowNew] = (0, import_react.useState)(false);
	const allNotifsOn = (0, import_react.useMemo)(() => prefs.email_new_application && prefs.email_messages && prefs.email_reminders && prefs.email_sitter_suggestions && prefs.email_review_prompts, [prefs]);
	const [deleteOpen, setDeleteOpen] = (0, import_react.useState)(false);
	const [deleteConfirm, setDeleteConfirm] = (0, import_react.useState)("");
	const [deleting, setDeleting] = (0, import_react.useState)(false);
	const [deleteStatus, setDeleteStatus] = (0, import_react.useState)(null);
	const [activeCommitmentsCount, setActiveCommitmentsCount] = (0, import_react.useState)(null);
	const [exporting, setExporting] = (0, import_react.useState)(false);
	const [signingOutOthers, setSigningOutOthers] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		const load = async () => {
			const { data } = await supabase.from("notification_preferences").select("*").eq("user_id", user.id).maybeSingle();
			if (data) setPrefs({
				email_new_application: data.email_new_application,
				email_messages: data.email_messages,
				email_reminders: data.email_reminders,
				email_sitter_suggestions: data.email_sitter_suggestions,
				email_review_prompts: data.email_review_prompts,
				message_email_delay: data.message_email_delay,
				profile_visibility: data.profile_visibility,
				show_last_seen: data.show_last_seen
			});
			setLoading(false);
		};
		load();
	}, [user]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		(async () => {
			const [ownerSits, sitterApps] = await Promise.all([supabase.from("sits").select("id", {
				count: "exact",
				head: true
			}).eq("user_id", user.id).in("status", ["confirmed", "in_progress"]), supabase.from("applications").select("id", {
				count: "exact",
				head: true
			}).eq("sitter_id", user.id).in("status", ["pending", "accepted"])]);
			setActiveCommitmentsCount((ownerSits.count || 0) + (sitterApps.count || 0));
		})();
	}, [user]);
	const savePrefs = async (updated) => {
		if (!user) return;
		const previousPrefs = prefs;
		const newPrefs = {
			...prefs,
			...updated
		};
		setPrefs(newPrefs);
		const key = Object.keys(updated)[0];
		setSavingKey(key);
		const { error } = await supabase.from("notification_preferences").upsert({
			user_id: user.id,
			...newPrefs,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}, { onConflict: "user_id" });
		if (Object.prototype.hasOwnProperty.call(updated, "email_sitter_suggestions") || Object.prototype.hasOwnProperty.call(updated, "email_review_prompts")) await supabase.rpc("patch_my_email_preferences", { p_product_emails: Boolean(newPrefs.email_sitter_suggestions || newPrefs.email_review_prompts) });
		setSavingKey(null);
		if (error) {
			setPrefs(previousPrefs);
			toast.error("Ce réglage reste comme avant : l'enregistrement a échoué. Réessayez dans un instant.");
		} else toast.success("Réglage enregistré");
	};
	const handleMasterToggle = async (v) => {
		await savePrefs({
			email_new_application: v,
			email_messages: v,
			email_reminders: v,
			email_sitter_suggestions: v,
			email_review_prompts: v
		});
	};
	const handleEmailChange = async () => {
		if (!newEmail || !currentPasswordForEmail || !user?.email) {
			toast.error("Veuillez renseigner votre mot de passe actuel.");
			return;
		}
		const { error: reauthErr } = await supabase.auth.signInWithPassword({
			email: user.email,
			password: currentPasswordForEmail
		});
		if (reauthErr) {
			toast.error("Mot de passe actuel incorrect.");
			return;
		}
		const { error } = await supabase.auth.updateUser({ email: newEmail });
		if (error) toast.error(error.message);
		else {
			toast.success("Un email de confirmation a été envoyé à votre nouvelle adresse.");
			setNewEmail("");
			setCurrentPasswordForEmail("");
		}
	};
	const handlePasswordChange = async () => {
		if (!user?.email) return;
		if (!currentPassword) {
			toast.error("Veuillez saisir votre mot de passe actuel.");
			return;
		}
		const validationErr = validateStrongPassword(newPassword);
		if (validationErr) {
			toast.error(validationErr);
			return;
		}
		if (newPassword !== confirmPassword) {
			toast.error("Les mots de passe ne correspondent pas.");
			return;
		}
		const { error: reauthErr } = await supabase.auth.signInWithPassword({
			email: user.email,
			password: currentPassword
		});
		if (reauthErr) {
			toast.error("Mot de passe actuel incorrect.");
			return;
		}
		const { error } = await supabase.auth.updateUser({ password: newPassword });
		if (error) toast.error(error.message);
		else {
			toast.success("Mot de passe mis à jour.");
			setCurrentPassword("");
			setNewPassword("");
			setConfirmPassword("");
		}
	};
	const handleSignOutOtherDevices = async () => {
		setSigningOutOthers(true);
		try {
			const { error } = await supabase.auth.signOut({ scope: "others" });
			if (error) throw error;
			toast.success("Vous êtes déconnecté de tous vos autres appareils.");
		} catch {
			toast.error("Erreur lors de la déconnexion.");
		}
		setSigningOutOthers(false);
	};
	const handleExport = async () => {
		if (!user) return;
		setExporting(true);
		try {
			const [profile, sitterProfile, ownerProfile, properties, sits, applications, reviews] = await Promise.all([
				supabase.from("profiles").select("*").eq("id", user.id).single(),
				supabase.from("sitter_profiles").select("*").eq("user_id", user.id).maybeSingle(),
				supabase.from("owner_profiles").select("*").eq("user_id", user.id).maybeSingle(),
				supabase.from("properties").select("*").eq("user_id", user.id),
				supabase.from("sits").select("*").eq("user_id", user.id),
				supabase.from("applications").select("*").eq("sitter_id", user.id),
				supabase.from("reviews").select("*").or(`reviewer_id.eq.${user.id},reviewee_id.eq.${user.id}`)
			]);
			const propIds = properties.data?.map((p) => p.id) || [];
			const pets = propIds.length > 0 ? await supabase.from("pets").select("*").in("property_id", propIds) : { data: [] };
			const conversations = await supabase.from("conversations").select("*").or(`owner_id.eq.${user.id},sitter_id.eq.${user.id}`);
			const convIds = conversations.data?.map((c) => c.id) || [];
			const messages = convIds.length > 0 ? await supabase.from("messages").select("*").in("conversation_id", convIds) : { data: [] };
			const exportData = {
				exported_at: (/* @__PURE__ */ new Date()).toISOString(),
				profile: profile.data,
				sitter_profile: sitterProfile.data,
				owner_profile: ownerProfile.data,
				properties: properties.data,
				pets: pets.data,
				sits: sits.data,
				applications: applications.data,
				conversations: conversations.data,
				messages: messages.data,
				reviews: reviews.data
			};
			const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = `guardiens-export-${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.json`;
			a.click();
			URL.revokeObjectURL(url);
			toast.success("Export terminé !");
		} catch {
			toast.error("Erreur lors de l'export.");
		}
		setExporting(false);
	};
	const handleDeleteAccount = async () => {
		if (!user || deleteConfirm !== "SUPPRIMER") return;
		setDeleting(true);
		setDeleteStatus(null);
		try {
			const { data, error } = await supabase.functions.invoke("self-delete-account", { body: {} });
			if (error || data?.error) throw new Error(data?.error || error?.message || "Suppression impossible");
			const successMsg = "Compte supprimé. Vous allez être déconnecté.";
			setDeleteStatus({
				type: "success",
				message: successMsg
			});
			toast.success(successMsg);
			setDeleteConfirm("");
			setTimeout(async () => {
				await supabase.auth.signOut();
				window.location.href = "/";
			}, 1500);
		} catch (e) {
			const errorMsg = e?.message ? `Échec de la suppression : ${e.message}` : "Échec de la suppression. Veuillez réessayer dans un instant.";
			setDeleteStatus({
				type: "error",
				message: errorMsg
			});
			toast.error(errorMsg);
		} finally {
			setDeleting(false);
		}
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 md:p-10 text-center text-muted-foreground py-20",
		children: "Chargement..."
	});
	const groupedSections = SECTIONS.reduce((acc, s) => {
		(acc[s.group] ||= []).push(s);
		return acc;
	}, {});
	const renderSection = (id) => {
		switch (id) {
			case "account": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountSection, {
				user,
				profileHref,
				newEmail,
				setNewEmail,
				currentPasswordForEmail,
				setCurrentPasswordForEmail,
				onSubmitEmail: handleEmailChange
			});
			case "security": return securityPart === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SecurityHub, { onOpen: openSecurityPart }) : securityPart === "identity" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IdentityVerificationSection, { user }) : securityPart === "pro" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProVerificationSection, { user }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SecuritySection, {
				part: securityPart,
				user,
				currentPassword,
				setCurrentPassword,
				newPassword,
				setNewPassword,
				confirmPassword,
				setConfirmPassword,
				showCurrent,
				setShowCurrent,
				showNew,
				setShowNew,
				onSubmit: handlePasswordChange,
				onSignOutOthers: handleSignOutOtherDevices,
				signingOutOthers
			});
			case "spaces": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActiveRolesSection, {});
			case "owner-pitch": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerPitchSection, { user });
			case "emergency": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmergencySection, { user });
			case "notifications": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationsSection, {
				prefs,
				savingKey,
				allNotifsOn,
				onMasterToggle: handleMasterToggle,
				onSave: savePrefs
			});
			case "alerts": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertsSection, { user });
			case "privacy": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrivacySection, {
				prefs,
				onSave: savePrefs
			});
			case "appearance": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeSection, {});
			case "installation": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstallAppSection, {});
			case "alma": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaFrequencySection, {});
			case "billing": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BillingSection, { user });
			case "data": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataSection, {
				onExport: handleExport,
				exporting
			});
			case "help": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelpSection, {});
			case "danger": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DangerSection, {
				user,
				activeCommitmentsCount,
				onRequestDelete: () => setDeleteOpen(true)
			});
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Paramètres, Guardiens" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 pb-24 md:pb-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: "Paramètres" }] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-2xl md:text-3xl font-bold mt-4 mb-6",
						children: "Paramètres"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "md:grid md:grid-cols-[260px_1fr] md:gap-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
								className: "hidden md:block",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
									"aria-label": "Navigation des paramètres",
									className: "sticky top-6 space-y-6",
									children: Object.entries(groupedSections).map(([group, items]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 px-3",
										children: group
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "space-y-0.5",
										children: items.map((s) => {
											const Icon = s.icon;
											const isActive = activeSection === s.id;
											const isDanger = s.id === "danger";
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setActiveSection(s.id),
												"aria-current": isActive ? "page" : void 0,
												className: `w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? isDanger ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary" : isDanger ? "text-destructive/80 hover:bg-destructive/5" : "text-foreground hover:bg-accent"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-left",
													children: s.label
												})]
											}) }, s.id);
										})
									})] }, group))
								})
							}),
							showSectionList ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
								"aria-label": "Navigation des paramètres",
								"data-testid": "settings-section-list",
								className: "md:hidden space-y-5",
								children: Object.entries(groupedSections).map(([group, items]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 px-1",
									children: group
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "rounded-xl border border-border bg-card divide-y divide-border overflow-hidden",
									children: items.map((s) => {
										const Icon = s.icon;
										const isDanger = s.id === "danger";
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setActiveSection(s.id),
											className: `w-full min-h-[52px] flex items-center gap-3 px-4 py-3 text-left text-[15px] font-medium ${isDanger ? "text-destructive" : "text-foreground"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
													className: "h-5 w-5 shrink-0",
													"aria-hidden": "true"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "flex-1 min-w-0",
													children: s.label
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
													className: "h-4 w-4 shrink-0 text-muted-foreground",
													"aria-hidden": "true"
												})
											]
										}) }, s.id);
									})
								})] }, group))
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "md:hidden mb-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "settings-back-to-list",
									onClick: () => setSearchParams({}),
									className: "inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-primary",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									}), "Tous les paramètres"]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
								className: `min-w-0 ${showSectionList ? "hidden md:block" : ""}`,
								"data-settings-main": true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-border bg-card p-5 md:p-7",
									children: [activeSection === "security" && securityPart !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "security-back",
										onClick: () => openSecurityPart(null),
										className: "mb-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-primary",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										}), "Sécurité et identité"]
									}), renderSection(activeSection)]
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: deleteOpen,
				onOpenChange: (open) => {
					if (deleting) return;
					setDeleteOpen(open);
					if (!open) setDeleteStatus(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "text-destructive",
						children: "Supprimer mon compte"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
						className: "text-sm leading-relaxed",
						children: [
							"En confirmant, votre compte est ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "immédiatement anonymisé" }),
							". Sont effacés : votre profil (nom, biographie, coordonnées), vos photos, vos documents d'identité et professionnels, vos logements, vos animaux et vos préférences. Sont conservés sous forme anonymisée, sans lien avec une personne identifiable : vos avis, vos messages et vos conversations, afin de préserver l'intégrité des échanges entre membres et du système d'évaluation. Votre adresse email redevient utilisable pour une nouvelle inscription. Cette action est ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "irréversible" }),
							"."
						]
					})] }),
					activeCommitmentsCount !== null && activeCommitmentsCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium text-warning",
							children: "Engagement(s) en cours"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-foreground/80 mt-1",
							children: [
								"Vous avez ",
								activeCommitmentsCount,
								" engagement",
								activeCommitmentsCount > 1 ? "s" : "",
								" actif",
								activeCommitmentsCount > 1 ? "s" : "",
								" (gardes confirmées ou candidatures en attente). Veuillez les finaliser ou annuler avant de supprimer votre compte."
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
							className: "text-sm",
							children: [
								"Tapez ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold",
									children: "SUPPRIMER"
								}),
								" pour confirmer"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: deleteConfirm,
							onChange: (e) => setDeleteConfirm(e.target.value),
							placeholder: "SUPPRIMER",
							disabled: deleting || deleteStatus?.type === "success"
						})]
					}),
					deleting && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "status",
						"aria-live": "polite",
						className: "flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-3 text-sm text-foreground/80",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							className: "h-4 w-4 animate-spin",
							"aria-hidden": "true"
						}), "Suppression en cours…"]
					}),
					deleteStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: deleteStatus.type === "error" ? "alert" : "status",
						"aria-live": "polite",
						className: deleteStatus.type === "success" ? "flex items-start gap-2 rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-foreground" : "flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-foreground",
						children: [deleteStatus.type === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
							className: "h-4 w-4 mt-0.5 text-success",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
							className: "h-4 w-4 mt-0.5 text-destructive",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: deleteStatus.message })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => {
							setDeleteOpen(false);
							setDeleteStatus(null);
						},
						disabled: deleting,
						children: deleteStatus?.type === "success" ? "Fermer" : "Revenir"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						onClick: handleDeleteAccount,
						disabled: deleteConfirm !== "SUPPRIMER" || deleting || deleteStatus?.type === "success" || (activeCommitmentsCount ?? 0) > 0,
						"aria-busy": deleting,
						children: deleting ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							className: "h-4 w-4 mr-2 animate-spin",
							"aria-hidden": "true"
						}), "Suppression en cours…"] }) : deleteStatus?.type === "success" ? "Compte supprimé" : "Supprimer définitivement"
					})] })
				] })
			})
		]
	});
};
var SectionHeader = ({ icon: Icon, title, description }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "mb-5",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 mb-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-heading text-lg font-semibold",
			children: title
		})]
	}), description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted-foreground",
		children: description
	})]
});
var AccountSection = ({ user, profileHref, newEmail, setNewEmail, currentPasswordForEmail, setCurrentPasswordForEmail, onSubmitEmail }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
	icon: User,
	title: "Mon compte",
	description: "Email, photo de profil et identifiants de connexion."
}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "space-y-6",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				className: "text-sm",
				children: "Email actuel"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-foreground",
				children: user?.email
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "new-email",
					children: "Modifier l'email"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "new-email",
					type: "email",
					placeholder: "nouvelle@adresse.com",
					value: newEmail,
					onChange: (e) => setNewEmail(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "current-pw-email",
					type: "password",
					"aria-label": "Mot de passe actuel",
					placeholder: "Mot de passe actuel",
					value: currentPasswordForEmail,
					onChange: (e) => setCurrentPasswordForEmail(e.target.value),
					autoComplete: "current-password"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: onSubmitEmail,
					disabled: !newEmail || !currentPasswordForEmail,
					size: "sm",
					children: "Envoyer le lien de confirmation"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Un email de confirmation sera envoyé à votre nouvelle adresse pour valider le changement."
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			size: "sm",
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: profileHref,
				className: "gap-2",
				children: ["Modifier ma photo de profil", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
			})
		}) })
	]
})] });
var SECURITY_PARTS = [
	{
		id: "password",
		label: "Mot de passe",
		hint: "Modifier le mot de passe de votre compte."
	},
	{
		id: "sessions",
		label: "Appareils connectés",
		hint: "Déconnecter vos autres appareils."
	},
	{
		id: "identity",
		label: "Vérification d'identité",
		hint: "L'écusson qui rassure les autres membres."
	},
	{
		id: "pro",
		label: "Statut professionnel",
		hint: "Déclarer une activité liée aux animaux."
	}
];
var SecurityHub = ({ onOpen }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	"data-testid": "security-hub",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
		icon: Shield,
		title: "Sécurité et identité",
		description: "Quatre sujets, chacun sur sa page."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "divide-y divide-border rounded-xl border border-border",
		children: SECURITY_PARTS.map((part) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => onOpen(part.id),
			className: "flex w-full min-h-[60px] items-center gap-3 px-4 py-2 text-left",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-[15px] font-medium text-foreground",
					children: part.label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-xs text-muted-foreground",
					children: part.hint
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
				className: "h-4 w-4 shrink-0 text-muted-foreground",
				"aria-hidden": "true"
			})]
		}) }, part.id))
	})]
});
var SecuritySection = ({ currentPassword, setCurrentPassword, newPassword, setNewPassword, confirmPassword, setConfirmPassword, showCurrent, setShowCurrent, showNew, setShowNew, onSubmit, onSignOutOthers, signingOutOthers, part }) => {
	const strength = (0, import_react.useMemo)(() => getPasswordStrength(newPassword), [newPassword]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
		icon: part === "sessions" ? LogOut : Shield,
		title: part === "sessions" ? "Appareils connectés" : "Mot de passe",
		description: part === "sessions" ? "Gardez la main sur les appareils où votre compte est ouvert." : "Choisissez un mot de passe que vous utilisez seulement ici."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [part !== "sessions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "current-pw",
					children: "Mot de passe actuel"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "current-pw",
						type: showCurrent ? "text" : "password",
						value: currentPassword,
						onChange: (e) => setCurrentPassword(e.target.value),
						autoComplete: "current-password"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowCurrent(!showCurrent),
						className: "absolute right-0 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-foreground",
						"aria-label": showCurrent ? "Masquer" : "Afficher",
						children: showCurrent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "new-pw",
					children: "Nouveau mot de passe"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "new-pw",
						type: showNew ? "text" : "password",
						value: newPassword,
						onChange: (e) => setNewPassword(e.target.value),
						autoComplete: "new-password"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowNew(!showNew),
						className: "absolute right-0 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-foreground",
						"aria-label": showNew ? "Masquer" : "Afficher",
						children: showNew ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
					})]
				}),
				newPassword && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1",
						children: [
							1,
							2,
							3,
							4
						].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-1 flex-1 rounded-full ${i <= strength.score ? strength.color : "bg-muted"}` }, i))
					}), strength.label && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: ["Force : ", strength.label]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: showNew ? "text" : "password",
					"aria-label": "Confirmer le nouveau mot de passe",
					placeholder: "Confirmer le nouveau mot de passe",
					value: confirmPassword,
					onChange: (e) => setConfirmPassword(e.target.value),
					autoComplete: "new-password"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: onSubmit,
					disabled: !currentPassword || !newPassword || !confirmPassword,
					size: "sm",
					children: "Mettre à jour le mot de passe"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Minimum 8 caractères, avec majuscules, minuscules et chiffres ou symboles."
				})
			]
		}), part === "sessions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					className: "text-sm",
					children: "Sessions actives"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Déconnecter tous vos autres appareils si vous pensez que votre compte est compromis."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: onSignOutOthers,
					disabled: signingOutOthers,
					className: "gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" }), signingOutOthers ? "Déconnexion..." : "Déconnecter tous les autres appareils"]
				})
			]
		})]
	})] });
};
var EMAIL_GROUPS = [{
	title: "Vos échanges",
	hint: "Ce qui attend une réponse de votre part.",
	zonesLink: false,
	rows: [
		{
			key: "email_messages",
			label: "Messages",
			hint: "Un membre vous écrit."
		},
		{
			key: "email_new_application",
			label: "Candidatures",
			hint: "Sur vos annonces."
		},
		{
			key: "email_reminders",
			label: "Rappels de garde",
			hint: "Avant et pendant une garde."
		},
		{
			key: "email_review_prompts",
			label: "Avis à laisser",
			hint: "Après une garde."
		}
	]
}, {
	title: "Près de chez vous",
	hint: "Les nouveautés de votre secteur.",
	zonesLink: true,
	rows: [{
		key: "email_sitter_suggestions",
		label: "Suggestions de gardiens",
		hint: "Pour vos annonces en ligne."
	}]
}];
var NotificationsSection = ({ prefs, savingKey, allNotifsOn, onMasterToggle, onSave }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PushNotificationsSection, {}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
		icon: Bell,
		title: "Par email",
		description: "Choisissez les emails que vous recevez, sujet par sujet."
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "email-all",
					className: "text-sm font-medium",
					children: "Tous les emails"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Bascule rapide pour tous les emails ci-dessous."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					id: "email-all",
					checked: allNotifsOn,
					onCheckedChange: onMasterToggle
				})]
			}),
			EMAIL_GROUPS.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "email-group",
				className: "rounded-xl border border-border p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold",
						children: group.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-2 text-xs text-muted-foreground",
						children: group.hint
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "divide-y divide-border",
						children: [group.rows.map(({ key, label, hint }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex min-h-[56px] items-center justify-between gap-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
									htmlFor: `pref-${key}`,
									className: "text-sm",
									children: [label, savingKey === key && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-2 text-xs text-muted-foreground",
										children: "Enregistrement…"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: hint
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								id: `pref-${key}`,
								checked: prefs[key],
								onCheckedChange: (v) => onSave({ [key]: v })
							})]
						}, key)), group.zonesLink && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/settings?section=alerts",
							className: "flex min-h-[56px] items-center justify-between gap-3 py-2 text-sm text-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block font-medium",
									children: "Mes zones d'alerte"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs text-muted-foreground",
									children: "Annonces et coups de main publiés dans vos zones."
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
								className: "h-4 w-4 shrink-0 text-muted-foreground",
								"aria-hidden": "true"
							})]
						})]
					})
				]
			}, group.title)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						className: "text-sm",
						children: "Rythme des emails de messages"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Un email par conversation au plus sur cette durée."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: prefs.message_email_delay,
					onValueChange: (v) => onSave({ message_email_delay: v }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						className: "w-48",
						"aria-label": "Rythme des emails de messages",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "30min",
							children: "Toutes les 30 min"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "1h",
							children: "Toutes les heures"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "3h",
							children: "Toutes les 3 heures"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "never",
							children: "Jamais"
						})
					] })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pt-3 border-t border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "link",
					size: "sm",
					className: "px-0 gap-1 min-h-[44px]",
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/email-preferences",
						children: ["Voir tous les types d'emails", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5" })]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pt-4 border-t border-border",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3",
					children: "Vos rendez-vous email"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmailDigestCard, {})]
			})
		]
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminTeamAlertsSection, {})
	})
] });
var EmergencySection = ({ user }) => {
	const { data: rep } = useProfileReputation(user?.id);
	const [state, setState] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		let cancelled = false;
		(async () => {
			const [emRes, revRes] = await Promise.all([supabase.from("emergency_sitter_profiles").select("user_id").eq("user_id", user.id).maybeSingle(), supabase.from("reviews").select("id", {
				count: "exact",
				head: true
			}).eq("reviewee_id", user.id).eq("published", true)]);
			if (cancelled) return;
			setState({
				has: !!emRes?.data,
				reviews: revRes?.count ?? 0
			});
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
		icon: Shield,
		title: "Gardien d'urgence",
		description: "Recevez les demandes de garde de dernière minute quand votre profil est éligible."
	}), state === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-16 rounded-xl border border-border bg-muted/30 animate-pulse",
		"aria-hidden": "true"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterEmergencyCardCompact, {
		hasEmergencyProfile: state.has,
		completedSits: rep?.completed_sits ?? 0,
		avgRating: rep?.note_moyenne ?? 0,
		reviewsCount: state.reviews
	})] });
};
var PrivacySection = ({ prefs, onSave }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
	icon: EyeOff,
	title: "Confidentialité",
	description: "Qui peut voir votre profil et vos informations."
}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "space-y-4",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					className: "text-sm",
					children: "Visibilité de mon profil"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: prefs.profile_visibility,
					onValueChange: (v) => onSave({
						profile_visibility: v,
						profile_visibility_seen_at: (/* @__PURE__ */ new Date()).toISOString()
					}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						className: "w-full sm:w-72",
						"aria-label": "Visibilité de mon profil",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "all",
							children: "Visible par tous, y compris Google"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "members",
							children: "Seulement les membres connectés"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "verified",
							children: "Seulement les membres vérifiés"
						})
					] })]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					prefs.profile_visibility === "all" ? "Votre prénom, votre photo, votre ville et votre présentation sont visibles par tous, y compris les moteurs de recherche. " : "Votre profil n'est plus visible des visiteurs ni des moteurs de recherche (le retrait des résultats peut prendre quelques semaines). ",
					"Votre nom, votre email et votre adresse ne sont jamais publics.",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/confidentialite#visibilite",
						className: "text-primary hover:underline",
						children: "Ce qui est visible publiquement"
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeSettingRow, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RewardsSettingRows, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				htmlFor: "pref-show-last-seen",
				className: "text-sm",
				children: "Afficher ma dernière connexion"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
				id: "pref-show-last-seen",
				checked: prefs.show_last_seen,
				onCheckedChange: (v) => onSave({ show_last_seen: v })
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BlockedMembersCard, {})
	]
})] });
var ThemeSection = () => {
	const { theme, setTheme } = useTheme();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
		icon: Sun,
		title: "Apparence",
		description: "Certaines pages gardent toujours le mode clair."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ToggleGroup, {
		type: "single",
		value: theme,
		onValueChange: (v) => v && setTheme(v),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ToggleGroupItem, {
				value: "light",
				"aria-label": "Mode clair",
				className: "gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "h-4 w-4" }), " Clair"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ToggleGroupItem, {
				value: "dark",
				"aria-label": "Mode sombre",
				className: "gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, { className: "h-4 w-4" }), " Sombre"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ToggleGroupItem, {
				value: "system",
				"aria-label": "Système",
				className: "gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monitor, { className: "h-4 w-4" }), " Système"]
			})
		]
	})] });
};
var ALMA_OPTIONS = [
	{
		value: "silent",
		label: "Silencieuse",
		description: "Alma répond quand vous l'appelez. Vous restez maître du tempo."
	},
	{
		value: "low",
		label: "Peu bavarde",
		description: "Seulement l'essentiel : des conseils utiles, liés à ce que vous faites."
	},
	{
		value: "balanced",
		label: "Modérée (recommandée)",
		description: "Un conseil au maximum toutes les 3 minutes, conseils utiles et petites touches d'ambiance."
	},
	{
		value: "talkative",
		label: "Bavarde",
		description: "Un conseil possible toutes les minutes, toutes les familles de contenu."
	}
];
var ALMA_CATEGORY_GROUPS = [
	{
		label: "Animaux",
		types: [
			{
				id: "dog_behavior_tip",
				label: "Comportement du chien"
			},
			{
				id: "cat_behavior_tip",
				label: "Comportement du chat"
			},
			{
				id: "pet_care_tip",
				label: "Soins et bien-être"
			},
			{
				id: "breed_did_you_know",
				label: "Le saviez-vous, races"
			}
		]
	},
	{
		label: "Maison & saison",
		types: [{
			id: "home_care_tip",
			label: "Entretien de la maison"
		}, {
			id: "seasonal_advice",
			label: "Conseils de saison"
		}]
	},
	{
		label: "Entraide & communauté",
		types: [{
			id: "mutual_aid_tip",
			label: "Entraide"
		}, {
			id: "city_did_you_know",
			label: "Le saviez-vous, ville"
		}]
	},
	{
		label: "Ton & ambiance",
		types: [
			{
				id: "animal_humor",
				label: "Humour animalier"
			},
			{
				id: "social_stat",
				label: "Statistiques communautaires"
			},
			{
				id: "alma_moment",
				label: "Moments de notre carnet"
			}
		]
	}
];
var AlmaFrequencySection = () => {
	const { user } = useAuth();
	const { frequency, loading, setFrequency } = useAlmaFrequency();
	const { hidden, setHidden } = useAlmaHidden();
	const [muted, setMuted] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [mutedLoaded, setMutedLoaded] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		let cancelled = false;
		(async () => {
			const { data } = await supabase.from("profiles").select("alma_muted_categories").eq("id", user.id).maybeSingle();
			if (cancelled) return;
			const arr = data?.alma_muted_categories;
			if (Array.isArray(arr)) setMuted(new Set(arr));
			setMutedLoaded(true);
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	const persistMuted = async (next) => {
		if (!user?.id) return;
		setMuted(next);
		await supabase.from("profiles").update({ alma_muted_categories: Array.from(next) }).eq("id", user.id);
	};
	const toggleCategory = (id, enabled) => {
		const next = new Set(muted);
		if (enabled) next.delete(id);
		else next.add(id);
		persistMuted(next);
	};
	const nudgeEnabled = !muted.has("usage_nudge");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
				icon: MessageCircle,
				title: "Afficher Alma",
				description: "Le dock d'Alma peut être complètement masqué. Vous pouvez le réafficher à tout moment ici."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-start gap-3 rounded-lg border border-border bg-card p-4 cursor-pointer select-none",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: !hidden,
					onChange: (e) => setHidden(!e.target.checked),
					className: "mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm font-semibold",
					children: "Afficher Alma dans l'application"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-xs text-muted-foreground mt-0.5",
					children: "Décochez pour masquer complètement le dock. La fréquence ci-dessous reste conservée si vous réactivez l'affichage."
				})] })]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
				icon: MessageCircle,
				title: "Fréquence d'Alma",
				description: "Réglez à quel point la narratrice Guardiens prend la parole dans votre parcours."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				"aria-busy": loading,
				children: ALMA_OPTIONS.map((opt) => {
					const active = frequency === opt.value;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setFrequency(opt.value),
						"aria-pressed": active,
						className: `w-full text-left rounded-lg border p-4 transition-colors ${active ? "border-primary bg-primary/5" : "border-border bg-card hover:bg-accent"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-semibold",
								children: opt.label
							}), active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
								className: "h-4 w-4 text-primary",
								"aria-hidden": "true"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-1",
							children: opt.description
						})]
					}, opt.value);
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
				icon: MessageCircle,
				title: "Types de conseils",
				description: "Choisissez les catégories qu'Alma peut vous partager. Une catégorie décochée reste silencieuse, y compris quand vous sollicitez Alma."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				"aria-busy": !mutedLoaded,
				children: [ALMA_CATEGORY_GROUPS.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-border bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold mb-3",
						children: group.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
						children: group.types.map((t) => {
							const enabled = !muted.has(t.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-sm cursor-pointer select-none",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: enabled,
									onChange: (e) => toggleCategory(t.id, e.target.checked),
									className: "h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.label })]
							}, t.id);
						})
					})]
				}, group.label)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-lg border border-border bg-card p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-start gap-3 cursor-pointer select-none",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: nudgeEnabled,
							onChange: (e) => toggleCategory("usage_nudge", e.target.checked),
							className: "mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-semibold",
							children: "Rappels d'utilisation"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-muted-foreground mt-0.5",
							children: "Petites incitations d'Alma pour vous rappeler une action utile (compléter votre profil, publier une annonce…)."
						})] })]
					})
				})]
			})] })
		]
	});
};
var BillingSection = ({ user }) => {
	const isSitter = user?.role === "sitter" || user?.role === "both";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
		icon: CreditCard,
		title: "Gratuité",
		description: "Guardiens est gratuit pour tous les membres."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-border bg-muted/30 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium",
					children: "Espace propriétaire"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-1",
					children: "Guardiens est gratuit."
				})]
			}),
			isSitter && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-border bg-muted/30 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium",
					children: "Espace gardien"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-1",
					children: "Guardiens est gratuit."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-border bg-muted/30 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium",
					children: "Entraide"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-1",
					children: "Guardiens est gratuit, entraide comprise."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2 pt-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					asChild: true,
					className: "gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/tarifs",
						children: ["Voir nos engagements", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
					})
				})
			})
		]
	})] });
};
var DataSection = ({ onExport, exporting }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
		icon: Download,
		title: "Mes données",
		description: "Exportez l'ensemble de vos données personnelles (RGPD)."
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		variant: "outline",
		onClick: onExport,
		disabled: exporting,
		className: "gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), exporting ? "Export en cours..." : "Exporter mes données (JSON)"]
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-muted-foreground mt-3",
		children: "Inclut votre profil, propriétés, gardes, candidatures, conversations et avis."
	})
] });
var HelpSection = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
	icon: CircleQuestionMark,
	title: "Aide et liens utiles",
	description: "Documentation, conditions et présentation de la plateforme."
}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
	className: "space-y-1",
	children: [
		{
			to: "/dashboard?tour=true",
			label: "Revoir la présentation de Guardiens"
		},
		{
			to: "/faq",
			label: "Foire aux questions"
		},
		{
			to: "/mentions-legales",
			label: "Mentions légales"
		},
		{
			to: "/cgu",
			label: "Conditions générales d'utilisation"
		},
		{
			to: "/cgs",
			label: "Conditions générales de services"
		},
		{
			to: "/confidentialite",
			label: "Politique de confidentialité"
		},
		{
			to: "/cookies",
			label: "Politique cookies"
		},
		{
			to: "/contact",
			label: "Nous contacter"
		}
	].map(({ to, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		className: "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm hover:bg-accent transition-colors",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 text-muted-foreground" })]
	}) }, to))
})] });
var DangerSection = ({ user, activeCommitmentsCount, onRequestDelete }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-xl border border-destructive/30 bg-destructive/5 -m-1 p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 mb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-destructive" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-lg font-semibold text-destructive",
					children: "Supprimer mon compte"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-foreground/80 mb-4",
				children: [
					"La suppression de votre compte est ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "immédiate et irréversible" }),
					". Vos données personnelles sont effacées sur-le-champ."
				]
			}),
			activeCommitmentsCount !== null && activeCommitmentsCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm mb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-medium text-warning",
					children: [
						activeCommitmentsCount,
						" engagement",
						activeCommitmentsCount > 1 ? "s" : "",
						" actif",
						activeCommitmentsCount > 1 ? "s" : ""
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-foreground/80 mt-1",
					children: "Vous devez d'abord finaliser ou annuler vos gardes confirmées et candidatures en attente."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				size: "sm",
				className: "text-destructive border-destructive/30 hover:bg-destructive/10 gap-2",
				onClick: onRequestDelete,
				disabled: (activeCommitmentsCount ?? 0) > 0,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" }), "Supprimer mon compte"]
			})
		]
	});
};
//#endregion
export { Settings as default };
