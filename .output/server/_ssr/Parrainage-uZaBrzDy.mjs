import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as Copy } from "../_libs/lucide-react50.mjs";
import { t as Mail } from "../_libs/lucide-react104.mjs";
import { t as MessageCircle } from "../_libs/lucide-react112.mjs";
import { t as Share2 } from "../_libs/lucide-react137.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as safeUUID } from "./uuid-DJIradAG.mjs";
import { t as Progress } from "./progress-BP7Z0Kcp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Parrainage-uZaBrzDy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ParrainagePage = () => {
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const [code, setCode] = (0, import_react.useState)(null);
	const [myCount, setMyCount] = (0, import_react.useState)(0);
	const [totalCount, setTotalCount] = (0, import_react.useState)(0);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { count: total } = await supabase.from("referrals").select("id", {
				count: "exact",
				head: true
			}).in("status", ["activated", "rewarded"]);
			if (cancelled) return;
			setTotalCount(total ?? 0);
			if (!user?.id) {
				setLoading(false);
				return;
			}
			const { data: prof } = await supabase.from("profiles").select("referral_code").eq("id", user.id).maybeSingle();
			let c = prof?.referral_code ?? null;
			if (!c) {
				c = safeUUID().replace(/-/g, "").slice(0, 8);
				await supabase.from("profiles").update({ referral_code: c }).eq("id", user.id);
			}
			if (cancelled) return;
			setCode(c);
			const { count: mine } = await supabase.from("referrals").select("id", {
				count: "exact",
				head: true
			}).eq("referrer_id", user.id).in("status", ["activated", "rewarded"]);
			if (cancelled) return;
			setMyCount(mine ?? 0);
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	const url = code ? `https://guardiens.fr/inscription?ref=${code}` : "";
	const trackedUrl = (channel) => {
		if (!url) return url;
		try {
			const u = new URL(url);
			u.searchParams.set("utm_source", channel);
			u.searchParams.set("utm_medium", "referral");
			u.searchParams.set("utm_campaign", "parrainage");
			return u.toString();
		} catch {
			return url;
		}
	};
	const shareTextFor = (channel) => `Je vous invite à rejoindre Guardiens, la communauté de garde d'animaux entre gens du coin : ${trackedUrl(channel)}`;
	const copy = () => {
		navigator.clipboard.writeText(trackedUrl("copy"));
		toast.success("Lien copié");
	};
	const shareWhatsApp = () => {
		window.open(`https://wa.me/?text=${encodeURIComponent(shareTextFor("whatsapp"))}`, "_blank", "noopener");
	};
	const shareSMS = () => {
		window.location.href = `sms:?&body=${encodeURIComponent(shareTextFor("sms"))}`;
	};
	const shareEmail = () => {
		window.location.href = `mailto:?subject=${encodeURIComponent("Rejoignez Guardiens")}&body=${encodeURIComponent(shareTextFor("email"))}`;
	};
	const shareNative = async () => {
		if (navigator.share) try {
			await navigator.share({
				title: "Guardiens",
				text: shareTextFor("native"),
				url: trackedUrl("native")
			});
		} catch {}
		else copy();
	};
	const tiers = [
		{
			count: 3,
			label: "3 filleuls",
			reward: "Mise en avant sur votre profil public"
		},
		{
			count: 5,
			label: "5 filleuls",
			reward: "Badge Ambassadeur permanent"
		},
		{
			count: 10,
			label: "10 filleuls",
			reward: "Statut Ambassadeur, accès prioritaire support"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: "Parrainage Guardiens, invitez vos proches",
			description: "Invitez vos proches à rejoindre Guardiens, gratuit pour tous. Chaque filleul fait grandir la communauté près de chez vous et vous rapproche des paliers Ambassadeur."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: "Parrainage" }] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-3xl mx-auto px-4 sm:px-6 pt-2 pb-8 md:pb-12 space-y-5 md:space-y-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl sm:text-3xl md:text-4xl font-semibold text-foreground",
					children: "Faites grandir la communauté"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground font-body mt-2",
					children: "Plus nous sommes nombreux, plus les gardes de confiance se trouvent près de chez vous. Invitez vos proches : chaque inscription compte dans vos paliers de récompense."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "py-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-4 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-heading text-3xl md:text-4xl font-semibold text-primary",
							children: totalCount
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground mt-1 uppercase tracking-wide",
							children: "activations parrainées"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-heading text-3xl md:text-4xl font-semibold text-foreground",
							children: myCount
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground mt-1 uppercase tracking-wide",
							children: "vos filleuls actifs"
						})] })]
					})
				}) }),
				!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-lg",
					children: "Connectez-vous pour récupérer votre lien"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground font-body",
						children: "Votre lien de parrainage est généré automatiquement après connexion."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => navigate("/login"),
						children: ["Se connecter ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-2 h-4 w-4" })]
					})]
				})] }) : loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "py-6 text-sm text-muted-foreground",
					children: "Chargement…"
				}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-lg",
					children: "Votre lien de parrainage"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								readOnly: true,
								value: url,
								className: "flex-1 bg-muted border border-border rounded-lg px-3 py-2 text-sm text-muted-foreground font-body truncate"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								onClick: copy,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4 mr-1" }), " Copier"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "secondary",
									size: "sm",
									onClick: shareWhatsApp,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-4 w-4 mr-1" }), " WhatsApp"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "secondary",
									size: "sm",
									onClick: shareSMS,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-4 w-4 mr-1" }), " SMS"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "secondary",
									size: "sm",
									onClick: shareEmail,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 mr-1" }), " Email"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "secondary",
									size: "sm",
									onClick: shareNative,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "h-4 w-4 mr-1" }), " Partager"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground font-body",
							children: "Chaque filleul compte dans vos paliers : mise en avant sur votre profil, badge puis statut Ambassadeur."
						})
					]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-lg",
					children: "Paliers de récompense"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [(() => {
					const nextTier = tiers.find((tt) => myCount < tt.count);
					const prevCount = nextTier ? [...tiers].reverse().find((tt) => myCount >= tt.count)?.count ?? 0 : tiers[tiers.length - 1].count;
					const target = nextTier?.count ?? prevCount;
					const pct = nextTier ? Math.round((myCount - prevCount) / (target - prevCount) * 100) : 100;
					const remaining = nextTier ? nextTier.count - myCount : 0;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-5 rounded-xl bg-muted/40 p-4 border border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline justify-between gap-2 mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-medium text-foreground",
									children: nextTier ? `Plus que ${remaining} filleul${remaining > 1 ? "s" : ""} avant : ${nextTier.label}` : "Tous les paliers atteints, merci de faire grandir la communauté."
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground tabular-nums shrink-0",
									children: [
										myCount,
										"/",
										target
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
								value: pct,
								className: "h-2"
							}),
							nextTier && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground mt-2",
								children: [
									"Récompense au palier suivant : ",
									nextTier.reward.toLowerCase(),
									"."
								]
							})
						]
					});
				})(), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: tiers.map((t) => {
						const reached = myCount >= t.count;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-start gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${reached ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`,
								children: t.count
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `text-sm font-medium ${reached ? "text-foreground" : "text-muted-foreground"}`,
									children: t.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-muted-foreground font-body",
									children: t.reward
								})]
							})]
						}, t.count);
					})
				})] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-lg",
					children: "Comment ça marche"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
					className: "space-y-2 text-sm text-muted-foreground font-body list-decimal pl-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Vous partagez votre lien personnel à un proche." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Votre filleul crée son compte via votre lien." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Dès qu'il active son espace, son inscription compte dans vos filleuls." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "À 3, 5 puis 10 filleuls, vous débloquez les paliers de récompense." })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/cgs",
						className: "text-xs text-primary underline",
						children: "Conditions du programme"
					})
				})] })] })
			]
		})
	] });
};
//#endregion
export { ParrainagePage as default };
