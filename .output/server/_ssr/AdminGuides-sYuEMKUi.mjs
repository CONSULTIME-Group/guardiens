import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { t as useMutation } from "../_libs/tanstack__react-query3.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { a as Pager, c as usePagedSearch, o as SearchInput } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { o as countPlacesByGuide } from "./trueCounts-CWmJCYZU.mjs";
import { n as refreshAdminBadges } from "./useAdminBadges-DmbGYpv9.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminGuides-sYuEMKUi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AdminGuides = () => {
	const queryClient = useQueryClient();
	const [city, setCity] = (0, import_react.useState)("");
	const [postalCode, setPostalCode] = (0, import_react.useState)("");
	const [department, setDepartment] = (0, import_react.useState)("");
	const [countryCode, setCountryCode] = (0, import_react.useState)("FR");
	const [requestPlace, setRequestPlace] = (0, import_react.useState)(null);
	const [generating, setGenerating] = (0, import_react.useState)(false);
	const [pendingDelete, setPendingDelete] = (0, import_react.useState)(null);
	const [pendingUnpublish, setPendingUnpublish] = (0, import_react.useState)(null);
	const logAdminAction = async (payload) => {
		const { data: userData } = await supabase.auth.getUser();
		const admin_id = userData?.user?.id;
		if (!admin_id) return;
		await supabase.from("admin_action_logs").insert({
			admin_id,
			...payload
		});
	};
	const { data: guides = [], isLoading } = useQuery({
		queryKey: ["admin-guides"],
		queryFn: async () => {
			const { data, error } = await supabase.from("city_guides").select("*").order("department").order("city");
			if (error) throw error;
			return data || [];
		}
	});
	const { data: placeCounts = {} } = useQuery({
		queryKey: ["admin-guide-place-counts", guides.map((g) => g.id).join(",")],
		enabled: guides.length > 0,
		queryFn: async () => {
			const ids = guides.map((g) => g.id);
			const { rows } = await fetchAllRows((from, to) => supabase.from("city_guide_places").select("id, city_guide_id").in("city_guide_id", ids).order("id", { ascending: true }).range(from, to));
			return countPlacesByGuide(rows);
		}
	});
	const { data: requests = [] } = useQuery({
		queryKey: ["admin-guide-requests"],
		queryFn: async () => {
			const { data, error } = await supabase.from("guide_requests").select("*").eq("status", "pending").order("active_sits_count", { ascending: false });
			if (error) throw error;
			return data || [];
		}
	});
	const dismissRequest = useMutation({
		mutationFn: async (id) => {
			const { error } = await supabase.from("guide_requests").update({ status: "dismissed" }).eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin-guide-requests"] });
			refreshAdminBadges();
			toast.success("Demande écartée");
		}
	});
	const prefillFromRequest = (req) => {
		setCity(req.city || "");
		setPostalCode(req.postal_code || "");
		setDepartment(req.department || "");
		setRequestPlace({
			country: req.country ?? null,
			latitude: req.latitude ?? null,
			longitude: req.longitude ?? null
		});
		setCountryCode((req.country || "FR").toUpperCase());
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const generateGuide = async () => {
		if (!city) return;
		setGenerating(true);
		try {
			const { data, error } = await supabase.functions.invoke("generate-city-guide", { body: {
				city,
				postal_code: postalCode,
				department,
				country: (requestPlace?.country || countryCode || "FR").toUpperCase(),
				latitude: requestPlace?.latitude ?? void 0,
				longitude: requestPlace?.longitude ?? void 0
			} });
			if (error) {
				const res = error.context;
				let msg = error.message;
				try {
					const body = await res?.clone().json();
					if (body?.error) msg = body.error;
				} catch {}
				toast.error(msg);
				return;
			}
			toast.success(`Guide créé pour ${data.city} : lieux sourcés et publication dans une minute environ`);
			setCity("");
			setPostalCode("");
			setDepartment("");
			setRequestPlace(null);
			setCountryCode("FR");
			queryClient.invalidateQueries({ queryKey: ["admin-guides"] });
			queryClient.invalidateQueries({ queryKey: ["admin-guide-place-counts"] });
			refreshAdminBadges();
		} catch (err) {
			toast.error("Erreur: " + err.message);
		} finally {
			setGenerating(false);
		}
	};
	const toggleMutation = useMutation({
		mutationFn: async ({ id, published }) => {
			const { error } = await supabase.from("city_guides").update({ published }).eq("id", id);
			if (error) throw error;
		},
		onSuccess: (_, vars) => {
			queryClient.invalidateQueries({ queryKey: ["admin-guides"] });
			toast.success(vars.published ? "Guide publié" : "Guide dépublié");
		},
		onError: (err) => toast.error("Erreur: " + err.message)
	});
	const deleteMutation = useMutation({
		mutationFn: async (id) => {
			const { error } = await supabase.from("city_guides").delete().eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin-guides"] });
			toast.success("Guide supprimé");
			setPendingDelete(null);
		},
		onError: (err) => toast.error("Erreur: " + err.message)
	});
	const paged = usePagedSearch(guides ?? [], (g) => `${g.city ?? ""} ${g.department ?? ""} ${g.postal_code ?? ""}`);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Guides locaux",
				description: `${guides.length} guides · lieux sourcés OpenStreetMap, introduction rédigée par IA`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Générer un guide"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-3 flex-wrap",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Ville (ex: Lyon)",
						value: city,
						onChange: (e) => {
							setCity(e.target.value);
							setRequestPlace(null);
						},
						className: "w-48"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Code postal",
						value: postalCode,
						onChange: (e) => setPostalCode(e.target.value),
						className: "w-32"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Département (ex: Rhône)",
						value: department,
						onChange: (e) => setDepartment(e.target.value),
						className: "w-48"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Pays (FR, CA, MA...)",
						"aria-label": "Code pays",
						value: countryCode,
						maxLength: 2,
						onChange: (e) => {
							setCountryCode(e.target.value.toUpperCase());
							setRequestPlace(null);
						},
						className: "w-24"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: generateGuide,
						disabled: !city || generating,
						className: "gap-2",
						children: [generating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), generating ? "Génération..." : "Générer"]
					})
				]
			}), generating && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mt-2",
				children: "La génération prend ~30s (intro + 5 catégories de lieux)."
			})] })] }),
			requests.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "border-warning/40 bg-warning/5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "text-base flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-warning" }),
						"Villes en demande (",
						requests.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Annonces actives sans guide local rattaché. Le guide se liera automatiquement à toutes les annonces dès sa publication."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: requests.map((req) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 p-3 bg-background border border-border rounded-lg",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 text-warning shrink-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium text-sm",
									children: req.city
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										req.department && `Dépt ${req.department} • `,
										req.active_sits_count,
										" annonce",
										req.active_sits_count > 1 ? "s" : "",
										" active",
										req.active_sits_count > 1 ? "s" : ""
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "default",
								onClick: () => prefillFromRequest(req),
								className: "gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3.5 w-3.5" }), " Créer le guide"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
								trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									title: "Écarter cette demande",
									"aria-label": "Écarter cette demande de guide",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4 text-muted-foreground" })
								}),
								title: "Écarter cette demande ?",
								description: `La demande pour « ${req.city} » disparaîtra de la liste. Vous pourrez toujours créer un guide manuellement plus tard.`,
								confirmLabel: "Écarter",
								onConfirm: () => dismissRequest.mutate(req.id)
							})
						]
					}, req.id))
				}) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchInput, {
					value: paged.query,
					onChange: paged.setQuery,
					placeholder: "Rechercher un guide"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-sm text-muted-foreground",
					children: [paged.total, " résultats"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pager, {
				page: paged.page,
				total: paged.total,
				onPage: paged.setPage
			}),
			isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					1,
					2,
					3
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-16 bg-muted animate-pulse rounded-lg" }, i))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: paged.visible.map((guide) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 p-4 bg-card border border-border rounded-lg",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 text-primary shrink-0" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-sm text-foreground",
								children: guide.city
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									guide.department,
									" • ",
									placeCounts[guide.id] || 0,
									" lieux"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: guide.published,
							disabled: toggleMutation.isPending,
							onCheckedChange: (checked) => {
								if (!checked) setPendingUnpublish(guide);
								else toggleMutation.mutate({
									id: guide.id,
									published: true
								});
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `/guides/${guide.slug}`,
							target: "_blank",
							rel: "noopener",
							className: "text-muted-foreground hover:text-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "icon",
							variant: "ghost",
							onClick: () => setPendingDelete(guide),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
						})
					]
				}, guide.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!pendingDelete,
				onOpenChange: (o) => !o && setPendingDelete(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Supprimer ce guide ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"Le guide de ",
					pendingDelete?.city,
					" et tous ses lieux associés seront supprimés."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: () => pendingDelete && deleteMutation.mutate(pendingDelete.id),
					className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
					children: "Supprimer"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!pendingUnpublish,
				onOpenChange: (o) => !o && setPendingUnpublish(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Dépublier ce guide ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"Le guide de ",
					pendingUnpublish?.city,
					", potentiellement indexé par Google, sera retiré du site public."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: async () => {
						const g = pendingUnpublish;
						if (!g) return;
						setPendingUnpublish(null);
						await toggleMutation.mutateAsync({
							id: g.id,
							published: false
						});
						await logAdminAction({
							action: "content_unpublish",
							target_type: "guide",
							target_id: g.id,
							metadata: { title: g.city }
						});
					},
					children: "Dépublier"
				})] })] })
			})
		]
	});
};
//#endregion
export { AdminGuides as default };
