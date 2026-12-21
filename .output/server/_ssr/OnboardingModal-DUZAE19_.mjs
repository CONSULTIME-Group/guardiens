import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { a as fetchMySitterProfile, i as fetchMyProfile, m as useAuth, r as fetchMyOwnerProfile } from "./AuthContext-DiC29hUm.mjs";
import { t as Camera } from "../_libs/lucide-react26.mjs";
import { t as CircleCheckBig } from "../_libs/lucide-react37.mjs";
import { t as Circle } from "../_libs/lucide-react44.mjs";
import { t as User } from "../_libs/lucide-react160.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as COUNTRIES } from "./countries-C8eZLPvL.mjs";
import { t as PostalCodeCityFields } from "./PostalCodeCityFields-BJsEPaHh.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { r as compressAvatarFile } from "./compressImage-BmVg-5mv.mjs";
import { i as readPublishIntent, t as clearPublishIntent } from "./postOnboardingIntent-DXCAwzu7.mjs";
import { t as hasMoneyMention } from "./missionContentGuards-BNy0rHHo.mjs";
import { n as deriveCategoriesFromCompetences, t as SKILL_CATEGORIES } from "./categories-D1okexcP.mjs";
import { t as Progress } from "./progress-BP7Z0Kcp.mjs";
import { t as ChipSelect } from "./ChipSelect-CxcT3Aqa.mjs";
import { t as final_arrivee_240_default } from "./final-arrivee-240-7XB1xp5C.mjs";
import { t as univers_entraide_320_default } from "./univers-entraide-320-BwQYLITH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/OnboardingModal-DUZAE19_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var LIFESTYLE_OPTIONS = [
	"Sportif / grandes balades",
	"Joueur",
	"Tranquille / casanier",
	"Lève-tôt",
	"Couche-tard",
	"En télétravail",
	"Famille"
];
var OnboardingModal = ({ open, onClose, onMinimalComplete }) => {
	const { user, activeRole, refreshProfile, logout } = useAuth();
	const navigate = useNavigate$1();
	const [slide, setSlide] = (0, import_react.useState)(0);
	const [activeTab, setActiveTab] = (0, import_react.useState)(() => activeRole === "owner" ? "proprio" : "gardien");
	const [dontShowAgain, setDontShowAgain] = (0, import_react.useState)(false);
	const dontShowRef = (0, import_react.useRef)(false);
	const userRole = user?.role || "sitter";
	const usesSitterScoring = userRole === "sitter" || userRole === "both";
	const isOwnerOnly = userRole === "owner";
	const [firstName, setFirstName] = (0, import_react.useState)("");
	const [postalCode, setPostalCode] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
	const [country, setCountry] = (0, import_react.useState)("FR");
	const [minimalSaved, setMinimalSaved] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const livesAbroad = country !== "FR";
	const [avatarUrl, setAvatarUrl] = (0, import_react.useState)("");
	const [bio, setBio] = (0, import_react.useState)("");
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const fileRef = (0, import_react.useRef)(null);
	const [lifestyle, setLifestyle] = (0, import_react.useState)([]);
	const [pickedCompetences, setPickedCompetences] = (0, import_react.useState)([]);
	const [helpsWith, setHelpsWith] = (0, import_react.useState)("");
	const [liveCompletion, setLiveCompletion] = (0, import_react.useState)(0);
	const fieldsValid = firstName.trim().length > 0 && city.trim().length > 0 && (livesAbroad ? country.trim().length > 0 : postalCode.length === 5);
	(0, import_react.useEffect)(() => {
		let score = 0;
		if (firstName.trim() && (postalCode || livesAbroad) && city.trim()) score += 10;
		if (avatarUrl) score += 20;
		if (usesSitterScoring) {
			if (bio.length >= 50) score += 15;
			if (pickedCompetences.length > 0) score += 10;
			if (lifestyle.length > 0) score += 10;
		} else {
			if (bio.length >= 50) score += 10;
			if (pickedCompetences.length > 0) score += 10;
		}
		setLiveCompletion(score);
	}, [
		firstName,
		postalCode,
		avatarUrl,
		bio,
		pickedCompetences,
		lifestyle,
		usesSitterScoring
	]);
	(0, import_react.useEffect)(() => {
		if (!user || !open) return;
		const load = async () => {
			const { data: p } = await fetchMyProfile(user.id, { fresh: true });
			if (p) {
				if (p.first_name) setFirstName(p.first_name);
				if (p.postal_code) setPostalCode(p.postal_code);
				if (p.city) setCity(p.city);
				if (p.country) {
					const raw = String(p.country).trim();
					const byCode = COUNTRIES.find((c) => c.code.toUpperCase() === raw.toUpperCase());
					const byName = COUNTRIES.find((c) => c.name.toLowerCase() === raw.toLowerCase());
					setCountry(byCode?.code ?? byName?.code ?? raw);
				}
				if (p.avatar_url) setAvatarUrl(p.avatar_url);
				if (p.bio) setBio(p.bio);
				if (p.helps_with) setHelpsWith(p.helps_with);
				if (p.onboarding_minimal_completed) setMinimalSaved(true);
			}
			if (usesSitterScoring) {
				const { data: sp } = await fetchMySitterProfile(user.id, { fresh: true });
				if (sp?.lifestyle && Array.isArray(sp.lifestyle)) setLifestyle(sp.lifestyle);
				if (sp?.competences && Array.isArray(sp.competences)) setPickedCompetences(sp.competences);
			} else {
				const { data: op } = await fetchMyOwnerProfile(user.id, { fresh: true });
				if (op?.competences && Array.isArray(op.competences)) setPickedCompetences(op.competences);
			}
		};
		load();
	}, [user, open]);
	const startedTrackedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (open) {
			setSlide(0);
			setDontShowAgain(false);
			dontShowRef.current = false;
			setActiveTab(activeRole === "owner" ? "proprio" : "gardien");
			if (!startedTrackedRef.current && user?.id) {
				startedTrackedRef.current = true;
				trackEvent("onboarding_started", {
					source: "/onboarding",
					metadata: {
						role: user.role || null,
						user_id: user.id
					}
				});
			}
		} else startedTrackedRef.current = false;
	}, [
		open,
		activeRole,
		user?.id,
		user?.role
	]);
	const handleNextRef = (0, import_react.useRef)(async () => {});
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const handler = (e) => {
			if (e.key === "ArrowRight") handleNextRef.current();
			if (e.key === "ArrowLeft") setSlide((s) => Math.max(s - 1, 0));
		};
		window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	}, [open]);
	const saveMinimalFields = async () => {
		if (!user || saving) return false;
		setSaving(true);
		const { error } = await supabase.from("profiles").update({
			first_name: firstName.trim(),
			postal_code: livesAbroad ? null : postalCode,
			city: city.trim(),
			country: country.trim() || "FR",
			onboarding_minimal_completed: true
		}).eq("id", user.id);
		setSaving(false);
		if (error) {
			toast.error("Erreur", { description: "Veuillez réessayer." });
			return false;
		}
		setMinimalSaved(true);
		refreshProfile();
		onMinimalComplete?.();
		return true;
	};
	const savePhotoAndBio = async () => {
		if (!user) return;
		const updates = {};
		if (bio.trim().length > 0) updates.bio = bio.trim();
		if (Object.keys(updates).length > 0) await supabase.from("profiles").update(updates).eq("id", user.id);
	};
	const saveCompetencesAndLifestyle = async () => {
		if (!user) return;
		const cleanHelpsWith = helpsWith.trim();
		if (cleanHelpsWith && hasMoneyMention(cleanHelpsWith)) {
			toast.error("Décrivez un coup de main sans mention d'argent.");
			return;
		}
		const safeCompetences = Array.from(new Set((pickedCompetences || []).filter((c) => typeof c === "string" && c.trim().length > 0))).slice(0, 10);
		const derivedCategories = deriveCategoriesFromCompetences(safeCompetences);
		const { data: existing } = await fetchMyProfile(user.id, { fresh: true });
		const profileUpdates = {
			skill_categories: derivedCategories,
			helps_with: cleanHelpsWith || null
		};
		if ((safeCompetences.length > 0 || cleanHelpsWith) && !existing?.available_for_help) profileUpdates.available_for_help = true;
		await supabase.from("profiles").update(profileUpdates).eq("id", user.id);
		if (userRole === "sitter" || userRole === "both") await supabase.from("sitter_profiles").upsert({
			user_id: user.id,
			competences: safeCompetences,
			...lifestyle.length > 0 ? { lifestyle } : {}
		}, { onConflict: "user_id" });
		if (userRole === "owner" || userRole === "both") await supabase.from("owner_profiles").upsert({
			user_id: user.id,
			competences: safeCompetences,
			competences_disponible: safeCompetences.length > 0
		}, { onConflict: "user_id" });
	};
	const handleAvatarUpload = async (e) => {
		const file = e.currentTarget.files?.[0];
		if (!file || !user) return;
		e.currentTarget.value = "";
		if (file.type && !file.type.startsWith("image/") && !/heic|heif/i.test(file.name)) {
			toast.error("Format non supporté. Utilisez une image JPG, PNG, WebP ou HEIC.");
			return;
		}
		if (file.size > 15728640) {
			toast.error("Image trop lourde (max 15 Mo). Réduisez la taille puis réessayez.");
			return;
		}
		setUploading(true);
		try {
			let toUpload;
			try {
				toUpload = await compressAvatarFile(file);
			} catch (compressErr) {
				console.warn("[avatar] compression failed", compressErr);
				toast.error("Impossible de traiter cette image. Essayez une autre photo.");
				return;
			}
			let ext = (toUpload.name.split(".").pop() || "jpg").toLowerCase();
			if (/heic|heif/.test(ext) || /heic|heif/i.test(toUpload.type)) {
				toast.error("Cette photo est au format HEIC et n'a pas pu être convertie. Enregistrez-la en JPG depuis votre téléphone, puis réessayez.");
				return;
			}
			if (!/^(jpe?g|png|webp)$/.test(ext)) ext = "jpg";
			const path = `${user.id}/avatar.${ext}`;
			const { error: uploadError } = await supabase.storage.from("avatars").upload(path, toUpload, {
				upsert: true,
				contentType: toUpload.type || void 0
			});
			if (uploadError) throw uploadError;
			const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
			const url = `${urlData.publicUrl}?t=${Date.now()}`;
			const { error: updateError } = await supabase.from("profiles").update({ avatar_url: url }).eq("id", user.id);
			if (updateError) throw updateError;
			setAvatarUrl(url);
			toast.success("Photo de profil mise à jour.");
		} catch (err) {
			console.error("[avatar] upload failed", err);
			const msg = err?.message || "Erreur inconnue";
			toast.error(`Envoi de la photo impossible : ${msg}`);
		} finally {
			setUploading(false);
		}
	};
	const handleNext = async () => {
		if (slide === 0 && !minimalSaved) {
			if (!fieldsValid) return;
			if (!await saveMinimalFields()) return;
		}
		if (slide === 1) await savePhotoAndBio();
		if (slide === 2) await saveCompetencesAndLifestyle();
		if (slide <= 2 && user?.id) try {
			trackEvent("onboarding_step_completed", {
				source: "/onboarding",
				metadata: {
					step: slide,
					step_name: [
						"fields",
						"photo_bio",
						"skills_lifestyle"
					][slide],
					role: user.role || null,
					user_id: user.id,
					completion: liveCompletion
				}
			});
		} catch {}
		if (slide < 5) setSlide((s) => s + 1);
	};
	(0, import_react.useEffect)(() => {
		handleNextRef.current = handleNext;
	});
	const canDismiss = minimalSaved;
	const dismiss = (0, import_react.useCallback)(async () => {
		if (!canDismiss) return;
		if (slide === 1) await savePhotoAndBio();
		if (slide === 2) await saveCompetencesAndLifestyle();
		if (user) {
			const updates = { onboarding_dismissed_at: (/* @__PURE__ */ new Date()).toISOString() };
			if (dontShowRef.current) updates.onboarding_completed = true;
			await supabase.from("profiles").update(updates).eq("id", user.id);
			refreshProfile();
			try {
				trackEvent(dontShowRef.current ? "onboarding_completed" : "onboarding_dismissed", {
					source: "/onboarding",
					metadata: {
						slide,
						role: user.role || null,
						user_id: user.id,
						completion: liveCompletion
					}
				});
			} catch {}
		}
		onClose();
	}, [
		user,
		onClose,
		canDismiss,
		refreshProfile,
		slide,
		bio,
		lifestyle,
		pickedCompetences,
		avatarUrl,
		liveCompletion
	]);
	const publishIntent = readPublishIntent();
	const completeOnboarding = async (destination) => {
		if (user) {
			await supabase.rpc("calculate_profile_completion", { p_user_id: user.id });
			await supabase.from("profiles").update({ onboarding_completed: true }).eq("id", user.id);
			refreshProfile();
			try {
				trackEvent("onboarding_completed", {
					source: "/onboarding",
					metadata: {
						destination,
						role: user.role || null,
						user_id: user.id,
						completion: liveCompletion
					}
				});
			} catch {}
		}
		onClose();
		if (destination === publishIntent) clearPublishIntent();
		requestAnimationFrame(() => navigate(destination));
	};
	const leaveToLogin = async () => {
		onClose();
		try {
			[
				"guardiens_active_role",
				"onboarding_owner_dismissed",
				"first_dashboard_seen",
				"first_dashboard_role"
			].forEach((k) => {
				try {
					localStorage.removeItem(k);
				} catch {}
			});
			try {
				sessionStorage.clear();
			} catch {}
		} catch {}
		await logout();
		requestAnimationFrame(() => navigate("/login", { replace: true }));
	};
	const [confirmLogout, setConfirmLogout] = (0, import_react.useState)(false);
	if (!open) return null;
	const handleOpenChange = (next) => {
		if (!next && canDismiss) dismiss();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: handleOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			onEscapeKeyDown: (e) => {
				if (!canDismiss) e.preventDefault();
			},
			onPointerDownOutside: (e) => e.preventDefault(),
			onInteractOutside: (e) => e.preventDefault(),
			className: `max-w-2xl w-[calc(100%-1.5rem)] sm:w-full max-h-[90vh] overflow-y-auto p-6 md:p-10 rounded-2xl ${canDismiss ? "" : "[&>button.absolute]:hidden"}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "sr-only",
					children: "Bienvenue sur Guardiens"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "sr-only",
					children: "Quelques étapes pour préparer votre profil et faire connaissance avec la communauté."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute left-6 top-4 z-10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setConfirmLogout(true),
						className: "text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline transition-colors",
						children: "Retour à la connexion"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"aria-live": "polite",
					className: "sr-only",
					children: minimalSaved && slide === 0 ? "Vos informations ont été enregistrées." : ""
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-5 sm:pt-0 mb-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center justify-between mb-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground font-medium",
							children: slide === 0 ? "Étape 1 sur 3, Faisons connaissance" : slide === 1 ? "Étape 2 sur 3, Votre première impression" : slide === 2 ? "Étape 3 sur 3, Vos savoir-faire" : "Découverte de Guardiens"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
						value: slide <= 2 ? (slide + 1) / 3 * 100 : 100,
						className: "h-1.5"
					})]
				}),
				slide >= 3 && userRole === "both" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-center gap-1 mb-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("gardien"),
						className: `px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${activeTab === "gardien" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`,
						children: "Parcours gardien"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("proprio"),
						className: `px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${activeTab === "proprio" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`,
						children: "Parcours propriétaire"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-h-[320px]",
					children: [
						slide === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-heading text-2xl font-bold text-foreground",
										children: "Bienvenue sur Guardiens."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-base text-foreground/80 leading-relaxed mt-2",
										children: "Rendez votre profil attractif. Commençons par faire connaissance."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground italic mt-2",
										children: "Vous pourrez tout modifier plus tard depuis votre profil."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: "/assets/accueil-rencontre-440-DTqrqpye.webp",
										alt: "",
										"aria-hidden": "true",
										loading: "lazy",
										width: 120,
										height: 120,
										className: "hidden md:block absolute -top-4 -right-2 w-24 h-24 object-contain mix-blend-multiply opacity-90 select-none pointer-events-none"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4 bg-muted/50 rounded-xl p-5 border border-border",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "onb-firstname",
											children: "Votre prénom"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "onb-firstname",
											placeholder: "Ex : Marie",
											autoFocus: true,
											maxLength: 50,
											value: firstName,
											onChange: (e) => setFirstName(e.target.value),
											className: "rounded-lg h-12",
											disabled: minimalSaved
										})]
									}),
									!livesAbroad ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostalCodeCityFields, {
										city,
										postalCode,
										onChange: (partial) => {
											if (partial.city !== void 0) setCity(partial.city);
											if (partial.postal_code !== void 0) setPostalCode(partial.postal_code);
										},
										cityLabel: "Votre ville",
										postalLabel: "Code postal",
										className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
										inputClassName: "rounded-lg h-12",
										disabled: minimalSaved,
										showAbroadToggle: false
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "onb-city",
												children: "Votre ville"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "onb-city",
												placeholder: "Ex : Bruxelles",
												value: city,
												onChange: (e) => setCity(e.target.value),
												className: "rounded-lg h-12",
												disabled: minimalSaved,
												maxLength: 100
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "onb-country",
												children: "Pays"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
												value: country === "FR" ? "" : country,
												onValueChange: (v) => setCountry(v),
												disabled: minimalSaved,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
													id: "onb-country",
													className: "rounded-lg h-12",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Sélectionner un pays" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, {
													className: "max-h-72",
													children: COUNTRIES.filter((c) => c.code !== "FR").map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: c.code,
														children: c.name
													}, c.code))
												})]
											})]
										})]
									}),
									!minimalSaved && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											if (livesAbroad) {
												setCountry("FR");
												setCity("");
											} else {
												setCountry("");
												setPostalCode("");
												setCity("");
											}
										},
										className: "text-xs text-primary hover:underline",
										children: livesAbroad ? "Je vis en France" : "Je vis à l'étranger"
									}),
									minimalSaved && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-primary font-medium flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-4 h-4" }), " Informations enregistrées"]
									})
								]
							})]
						}),
						slide === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-2xl font-bold text-foreground",
									children: "La première impression, c'est ici."
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-base text-foreground/80 leading-relaxed mt-2",
									children: userRole === "both" ? "Votre photo et votre bio sont la première chose que les autres voient. Une photo nette et quelques mots sincères suffisent." : isOwnerOnly ? "Les gardiens regardent votre photo et votre bio en premier. Une photo nette et quelques mots sincères suffisent." : "Les propriétaires regardent votre photo et votre bio en premier. Une photo nette et quelques mots sincères suffisent."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col sm:flex-row gap-6",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center gap-2 flex-shrink-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => fileRef.current?.click(),
												className: "w-24 h-24 rounded-full bg-muted border-2 border-dashed border-border flex items-center justify-center overflow-hidden hover:border-primary transition-colors",
												children: avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: avatarImageUrl(avatarUrl, 96),
													alt: "Avatar",
													className: "w-full h-full object-cover"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-7 h-7 text-muted-foreground" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												ref: fileRef,
												type: "file",
												accept: "image/*",
												className: "hidden",
												onChange: handleAvatarUpload
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-muted-foreground",
												children: uploading ? "Envoi…" : avatarUrl ? "Changer la photo" : "Ajouter une photo"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "onb-bio",
												children: "Présentez-vous en quelques mots"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
												id: "onb-bio",
												value: bio,
												onChange: (e) => setBio(e.target.value),
												placeholder: "Présentez-vous en quelques mots, ce qui vous fait aimer les animaux suffit.",
												className: "rounded-lg min-h-[120px] resize-none",
												maxLength: 2e3
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: `text-xs ${bio.length >= 50 ? "text-primary" : "text-muted-foreground"}`,
												children: [
													bio.length,
													"/50 caractères min.",
													bio.length >= 50 && ", OK"
												]
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-muted/50 rounded-xl p-4 border border-border",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground uppercase tracking-widest mb-3",
										children: "Aperçu de votre profil public"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-12 h-12 rounded-full bg-muted border border-border flex items-center justify-center overflow-hidden flex-shrink-0",
											children: avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: avatarImageUrl(avatarUrl, 48),
												alt: "Votre photo de profil",
												className: "w-full h-full object-cover"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-5 h-5 text-muted-foreground/50" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-semibold",
													children: firstName || "Votre prénom"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground",
													children: city || "Votre ville"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-foreground/70 mt-1 line-clamp-2",
													children: bio || /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "italic text-muted-foreground",
														children: "Votre bio apparaîtra ici…"
													})
												})
											]
										})]
									})]
								})
							]
						}),
						slide === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-2xl font-bold text-foreground",
									children: "Vos compétences apparaissent sur votre profil."
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-base text-foreground/80 leading-relaxed mt-2",
									children: userRole === "both" ? "Gardiens et propriétaires les voient avant même de vous écrire. Sélectionnez ce qui vous correspond." : isOwnerOnly ? "Les gardiens les voient avant même de vous écrire. Sélectionnez ce qui vous correspond." : "Les propriétaires les voient avant même de vous écrire. Sélectionnez ce qui vous correspond."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Ce que vous savez faire" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground -mt-1",
											children: "Piochez ce qui vous correspond. Vous pourrez en ajouter d'autres plus tard depuis votre profil."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-3",
											children: SKILL_CATEGORIES.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5",
												children: cat.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-1.5",
												children: cat.suggestions.map((label) => {
													const selected = pickedCompetences.includes(label);
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setPickedCompetences((prev) => prev.includes(label) ? prev.filter((k) => k !== label) : [...prev, label]),
														className: `rounded-full border px-3 py-1.5 text-xs transition-colors ${selected ? "bg-primary text-primary-foreground border-primary" : "bg-background text-foreground border-border hover:border-primary/40"}`,
														children: [selected ? "✓ " : "+ ", label]
													}, label);
												})
											})] }, cat.key))
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "onboarding-helps-with",
											children: "Ce que vous aimez faire pour les gens du coin, en une phrase"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											id: "onboarding-helps-with",
											value: helpsWith,
											onChange: (event) => setHelpsWith(event.target.value),
											maxLength: 200,
											placeholder: "Arroser des plantes, faire quelques courses, monter une étagère..."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: [
												"En échange d'un merci ou d'un service. ",
												helpsWith.length,
												"/200"
											]
										})
									]
								}),
								usesSitterScoring && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 pt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Et un peu de vous : votre style de vie" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
										options: LIFESTYLE_OPTIONS,
										selected: lifestyle,
										onChange: setLifestyle
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-muted/50 rounded-xl p-4 border border-border",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground uppercase tracking-widest mb-3",
										children: "Sur votre profil public"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-1.5",
										children: [
											pickedCompetences.length === 0 && (usesSitterScoring ? lifestyle.length === 0 : true) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground italic",
												children: "Sélectionnez pour voir l'aperçu…"
											}),
											pickedCompetences.map((label) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bg-primary text-primary-foreground text-xs px-2.5 py-1 rounded-full",
												children: label
											}, label)),
											usesSitterScoring && lifestyle.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-full",
												children: l
											}, l))
										]
									})]
								})
							]
						}),
						slide === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideSlide, {}),
						slide === 4 && activeTab === "gardien" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterParcoursSlide, {}),
						slide === 4 && activeTab === "proprio" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerParcoursSlide, {}),
						slide === 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-2xl font-bold text-foreground",
									children: "Votre profil est prêt."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-base text-foreground/80 leading-relaxed",
									children: liveCompletion >= 40 ? "Bravo ! Votre profil est déjà bien rempli. La communauté peut vous découvrir." : "Vous pouvez encore améliorer votre profil depuis vos paramètres. En attendant, explorez !"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-muted/50 rounded-xl p-5 border border-border space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold",
												children: "Votre profil"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm font-bold text-primary",
												children: [liveCompletion, "%"]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
											value: liveCompletion,
											className: "h-2"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2 text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5",
													children: [firstName && (postalCode || livesAbroad) && city ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-3.5 h-3.5 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "w-3.5 h-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: firstName && (postalCode || livesAbroad) && city ? "text-foreground" : "text-muted-foreground",
														children: "Prénom & localisation"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5",
													children: [avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-3.5 h-3.5 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "w-3.5 h-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: avatarUrl ? "text-foreground" : "text-muted-foreground",
														children: "Photo de profil"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5",
													children: [bio.length >= 50 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-3.5 h-3.5 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "w-3.5 h-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: bio.length >= 50 ? "text-foreground" : "text-muted-foreground",
														children: "Bio"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5",
													children: [pickedCompetences.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-3.5 h-3.5 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "w-3.5 h-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: pickedCompetences.length > 0 ? "text-foreground" : "text-muted-foreground",
														children: "Compétences"
													})]
												}),
												usesSitterScoring && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5",
													children: [lifestyle.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-3.5 h-3.5 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "w-3.5 h-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: lifestyle.length > 0 ? "text-foreground" : "text-muted-foreground",
														children: "Style de vie"
													})]
												})
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-col gap-2",
									children: publishIntent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										className: "w-full",
										onClick: () => completeOnboarding(publishIntent),
										children: "Publier ma demande →"
									}) : userRole === "both" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										className: "w-full",
										onClick: () => completeOnboarding("/search"),
										children: "Explorer les annonces →"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										className: "w-full",
										onClick: () => completeOnboarding("/sits/create"),
										children: "Publier une annonce →"
									})] }) : isOwnerOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										className: "w-full",
										onClick: () => completeOnboarding("/sits/create"),
										children: "Publier une annonce →"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										className: "w-full",
										onClick: () => completeOnboarding("/search"),
										children: "Explorer les annonces →"
									})
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between mt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-col gap-1",
						children: canDismiss && slide < 5 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-1.5 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: dontShowAgain,
									onChange: (e) => {
										setDontShowAgain(e.target.checked);
										dontShowRef.current = e.target.checked;
									},
									className: "accent-primary w-3.5 h-3.5"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Ne plus afficher"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: dismiss,
								className: "text-xs text-muted-foreground underline-offset-4 hover:underline transition-colors ml-2",
								children: "Reprendre plus tard"
							})]
						}) }) : null
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [
							slide > 0 && slide < 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								onClick: () => setSlide((s) => s - 1),
								children: "Précédent"
							}),
							slide >= 1 && slide <= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: handleNext,
								className: "text-muted-foreground hover:text-foreground",
								children: "Passer cette étape"
							}),
							slide < 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								onClick: handleNext,
								disabled: slide === 0 && !fieldsValid && !minimalSaved,
								children: slide === 0 && !minimalSaved ? saving ? "Enregistrement…" : "C'est parti →" : "Suivant"
							})
						]
					})]
				})
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
		open: confirmLogout,
		onOpenChange: setConfirmLogout,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Quitter et se déconnecter ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "Vos informations déjà enregistrées sont conservées. Vous reprendrez votre profil à votre prochaine connexion." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Continuer mon profil" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
			onClick: leaveToLogin,
			children: "Se déconnecter"
		})] })] })
	})] });
};
var EntraideSlide = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "space-y-5",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-heading text-2xl font-bold text-foreground",
			children: "Au-delà des gardes : l'entraide entre gens du coin."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-base text-foreground/80 leading-relaxed",
			children: "Promener un chien ce soir. Arroser un potager le week-end. Partager un conseil sur une race que vous connaissez bien."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-base text-foreground/80 leading-relaxed",
			children: "L'entraide, c'est l'échange au quotidien, vos compétences contre un repas, un service rendu, une connexion qui dure. Jamais d'argent. Juste du concret."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex justify-center pt-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: univers_entraide_320_default,
				alt: "",
				"aria-hidden": "true",
				loading: "lazy",
				width: 220,
				height: 220,
				className: "w-44 h-44 md:w-56 md:h-56 object-contain mix-blend-multiply select-none pointer-events-none"
			})
		})
	]
});
var SitterParcoursSlide = () => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-heading text-2xl font-bold text-foreground",
			children: "Une garde, c'est simple."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "flex flex-col gap-4 mt-2",
			children: [
				{
					title: "Vous postulez",
					desc: "Un message sincère et direct. C'est votre première impression."
				},
				{
					title: "Vous échangez",
					desc: "Une conversation, quelques questions. Souvent une rencontre avant le départ."
				},
				{
					title: "La garde est confirmée",
					desc: "Un accord est généré automatiquement. Chacun valide à son rythme."
				},
				{
					title: "Vous vous évaluez mutuellement",
					desc: "Un avis croisé, des écussons choisis. Une relation qui peut durer."
				}
			].map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-start gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold mt-0.5",
					children: i + 1
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold text-sm text-foreground",
					children: s.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground leading-relaxed",
					children: s.desc
				})] })]
			}, i))
		})]
	});
};
var OwnerParcoursSlide = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "space-y-5",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-heading text-2xl font-bold text-foreground",
			children: "Notre accord de garde."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-base text-foreground/80 leading-relaxed",
			children: "Quand la garde est confirmée, Guardiens génère automatiquement un document qui résume ce que vous avez prévu ensemble. Chacun lit. Chacun valide. Vous partez l'esprit léger."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex justify-center pt-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: final_arrivee_240_default,
				alt: "",
				"aria-hidden": "true",
				loading: "lazy",
				width: 220,
				height: 220,
				className: "w-44 h-44 md:w-56 md:h-56 object-contain mix-blend-multiply select-none pointer-events-none"
			})
		})
	]
});
//#endregion
export { OnboardingModal as default };
