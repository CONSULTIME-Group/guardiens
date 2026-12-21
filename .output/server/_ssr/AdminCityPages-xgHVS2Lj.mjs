import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as Zap } from "../_libs/lucide-react168.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { a as Pager, c as usePagedSearch, o as SearchInput } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminCityPages-xgHVS2Lj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TOP_CITIES_FRANCE = [
	{
		name: "Paris",
		department: "Paris",
		departmentCode: "75"
	},
	{
		name: "Marseille",
		department: "Bouches-du-Rhône",
		departmentCode: "13"
	},
	{
		name: "Lyon",
		department: "Rhône",
		departmentCode: "69"
	},
	{
		name: "Toulouse",
		department: "Haute-Garonne",
		departmentCode: "31"
	},
	{
		name: "Nice",
		department: "Alpes-Maritimes",
		departmentCode: "06"
	},
	{
		name: "Nantes",
		department: "Loire-Atlantique",
		departmentCode: "44"
	},
	{
		name: "Montpellier",
		department: "Hérault",
		departmentCode: "34"
	},
	{
		name: "Strasbourg",
		department: "Bas-Rhin",
		departmentCode: "67"
	},
	{
		name: "Bordeaux",
		department: "Gironde",
		departmentCode: "33"
	},
	{
		name: "Lille",
		department: "Nord",
		departmentCode: "59"
	},
	{
		name: "Rennes",
		department: "Ille-et-Vilaine",
		departmentCode: "35"
	},
	{
		name: "Reims",
		department: "Marne",
		departmentCode: "51"
	},
	{
		name: "Le Havre",
		department: "Seine-Maritime",
		departmentCode: "76"
	},
	{
		name: "Saint-Étienne",
		department: "Loire",
		departmentCode: "42"
	},
	{
		name: "Toulon",
		department: "Var",
		departmentCode: "83"
	},
	{
		name: "Grenoble",
		department: "Isère",
		departmentCode: "38"
	},
	{
		name: "Dijon",
		department: "Côte-d'Or",
		departmentCode: "21"
	},
	{
		name: "Angers",
		department: "Maine-et-Loire",
		departmentCode: "49"
	},
	{
		name: "Nîmes",
		department: "Gard",
		departmentCode: "30"
	},
	{
		name: "Villeurbanne",
		department: "Rhône",
		departmentCode: "69"
	},
	{
		name: "Saint-Denis",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Le Mans",
		department: "Sarthe",
		departmentCode: "72"
	},
	{
		name: "Aix-en-Provence",
		department: "Bouches-du-Rhône",
		departmentCode: "13"
	},
	{
		name: "Clermont-Ferrand",
		department: "Puy-de-Dôme",
		departmentCode: "63"
	},
	{
		name: "Brest",
		department: "Finistère",
		departmentCode: "29"
	},
	{
		name: "Tours",
		department: "Indre-et-Loire",
		departmentCode: "37"
	},
	{
		name: "Amiens",
		department: "Somme",
		departmentCode: "80"
	},
	{
		name: "Limoges",
		department: "Haute-Vienne",
		departmentCode: "87"
	},
	{
		name: "Annecy",
		department: "Haute-Savoie",
		departmentCode: "74"
	},
	{
		name: "Perpignan",
		department: "Pyrénées-Orientales",
		departmentCode: "66"
	},
	{
		name: "Boulogne-Billancourt",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Metz",
		department: "Moselle",
		departmentCode: "57"
	},
	{
		name: "Besançon",
		department: "Doubs",
		departmentCode: "25"
	},
	{
		name: "Orléans",
		department: "Loiret",
		departmentCode: "45"
	},
	{
		name: "Saint-Denis",
		department: "La Réunion",
		departmentCode: "974"
	},
	{
		name: "Rouen",
		department: "Seine-Maritime",
		departmentCode: "76"
	},
	{
		name: "Argenteuil",
		department: "Val-d'Oise",
		departmentCode: "95"
	},
	{
		name: "Montreuil",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Mulhouse",
		department: "Haut-Rhin",
		departmentCode: "68"
	},
	{
		name: "Caen",
		department: "Calvados",
		departmentCode: "14"
	},
	{
		name: "Nancy",
		department: "Meurthe-et-Moselle",
		departmentCode: "54"
	},
	{
		name: "Saint-Paul",
		department: "La Réunion",
		departmentCode: "974"
	},
	{
		name: "Tourcoing",
		department: "Nord",
		departmentCode: "59"
	},
	{
		name: "Roubaix",
		department: "Nord",
		departmentCode: "59"
	},
	{
		name: "Nanterre",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Vitry-sur-Seine",
		department: "Val-de-Marne",
		departmentCode: "94"
	},
	{
		name: "Avignon",
		department: "Vaucluse",
		departmentCode: "84"
	},
	{
		name: "Créteil",
		department: "Val-de-Marne",
		departmentCode: "94"
	},
	{
		name: "Poitiers",
		department: "Vienne",
		departmentCode: "86"
	},
	{
		name: "Dunkerque",
		department: "Nord",
		departmentCode: "59"
	},
	{
		name: "Aubervilliers",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Versailles",
		department: "Yvelines",
		departmentCode: "78"
	},
	{
		name: "Aulnay-sous-Bois",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Asnières-sur-Seine",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Colombes",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Saint-Pierre",
		department: "La Réunion",
		departmentCode: "974"
	},
	{
		name: "Courbevoie",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Fort-de-France",
		department: "Martinique",
		departmentCode: "972"
	},
	{
		name: "Cherbourg-en-Cotentin",
		department: "Manche",
		departmentCode: "50"
	},
	{
		name: "Rueil-Malmaison",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Pau",
		department: "Pyrénées-Atlantiques",
		departmentCode: "64"
	},
	{
		name: "Champigny-sur-Marne",
		department: "Val-de-Marne",
		departmentCode: "94"
	},
	{
		name: "Béziers",
		department: "Hérault",
		departmentCode: "34"
	},
	{
		name: "La Rochelle",
		department: "Charente-Maritime",
		departmentCode: "17"
	},
	{
		name: "Antibes",
		department: "Alpes-Maritimes",
		departmentCode: "06"
	},
	{
		name: "Saint-Maur-des-Fossés",
		department: "Val-de-Marne",
		departmentCode: "94"
	},
	{
		name: "Calais",
		department: "Pas-de-Calais",
		departmentCode: "62"
	},
	{
		name: "Cannes",
		department: "Alpes-Maritimes",
		departmentCode: "06"
	},
	{
		name: "Mérignac",
		department: "Gironde",
		departmentCode: "33"
	},
	{
		name: "Drancy",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Ajaccio",
		department: "Corse-du-Sud",
		departmentCode: "2A"
	},
	{
		name: "Bourges",
		department: "Cher",
		departmentCode: "18"
	},
	{
		name: "Issy-les-Moulineaux",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Levallois-Perret",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "La Seyne-sur-Mer",
		department: "Var",
		departmentCode: "83"
	},
	{
		name: "Quimper",
		department: "Finistère",
		departmentCode: "29"
	},
	{
		name: "Noisy-le-Grand",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Villeneuve-d'Ascq",
		department: "Nord",
		departmentCode: "59"
	},
	{
		name: "Neuilly-sur-Seine",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Valence",
		department: "Drôme",
		departmentCode: "26"
	},
	{
		name: "Antony",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Cergy",
		department: "Val-d'Oise",
		departmentCode: "95"
	},
	{
		name: "Vénissieux",
		department: "Rhône",
		departmentCode: "69"
	},
	{
		name: "Pessac",
		department: "Gironde",
		departmentCode: "33"
	},
	{
		name: "Troyes",
		department: "Aube",
		departmentCode: "10"
	},
	{
		name: "Clichy",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Ivry-sur-Seine",
		department: "Val-de-Marne",
		departmentCode: "94"
	},
	{
		name: "Chambéry",
		department: "Savoie",
		departmentCode: "73"
	},
	{
		name: "Lorient",
		department: "Morbihan",
		departmentCode: "56"
	},
	{
		name: "Pantin",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Maisons-Alfort",
		department: "Val-de-Marne",
		departmentCode: "94"
	},
	{
		name: "Niort",
		department: "Deux-Sèvres",
		departmentCode: "79"
	},
	{
		name: "Sarcelles",
		department: "Val-d'Oise",
		departmentCode: "95"
	},
	{
		name: "Villejuif",
		department: "Val-de-Marne",
		departmentCode: "94"
	},
	{
		name: "Hyères",
		department: "Var",
		departmentCode: "83"
	},
	{
		name: "Saint-Quentin",
		department: "Aisne",
		departmentCode: "02"
	},
	{
		name: "Le Tampon",
		department: "La Réunion",
		departmentCode: "974"
	},
	{
		name: "Beauvais",
		department: "Oise",
		departmentCode: "60"
	},
	{
		name: "Épinay-sur-Seine",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Cholet",
		department: "Maine-et-Loire",
		departmentCode: "49"
	},
	{
		name: "Meaux",
		department: "Seine-et-Marne",
		departmentCode: "77"
	},
	{
		name: "Chelles",
		department: "Seine-et-Marne",
		departmentCode: "77"
	},
	{
		name: "Vannes",
		department: "Morbihan",
		departmentCode: "56"
	},
	{
		name: "Bondy",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Fontenay-sous-Bois",
		department: "Val-de-Marne",
		departmentCode: "94"
	},
	{
		name: "Fréjus",
		department: "Var",
		departmentCode: "83"
	},
	{
		name: "Arles",
		department: "Bouches-du-Rhône",
		departmentCode: "13"
	},
	{
		name: "Clamart",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Sevran",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Bayonne",
		department: "Pyrénées-Atlantiques",
		departmentCode: "64"
	},
	{
		name: "Cagnes-sur-Mer",
		department: "Alpes-Maritimes",
		departmentCode: "06"
	},
	{
		name: "Laval",
		department: "Mayenne",
		departmentCode: "53"
	},
	{
		name: "Narbonne",
		department: "Aude",
		departmentCode: "11"
	},
	{
		name: "Saint-Nazaire",
		department: "Loire-Atlantique",
		departmentCode: "44"
	},
	{
		name: "Évry-Courcouronnes",
		department: "Essonne",
		departmentCode: "91"
	},
	{
		name: "Belfort",
		department: "Territoire de Belfort",
		departmentCode: "90"
	},
	{
		name: "Vincennes",
		department: "Val-de-Marne",
		departmentCode: "94"
	},
	{
		name: "Sartrouville",
		department: "Yvelines",
		departmentCode: "78"
	},
	{
		name: "Évreux",
		department: "Eure",
		departmentCode: "27"
	},
	{
		name: "Charleville-Mézières",
		department: "Ardennes",
		departmentCode: "08"
	},
	{
		name: "Brive-la-Gaillarde",
		department: "Corrèze",
		departmentCode: "19"
	},
	{
		name: "Albi",
		department: "Tarn",
		departmentCode: "81"
	},
	{
		name: "Saint-André",
		department: "La Réunion",
		departmentCode: "974"
	},
	{
		name: "Carcassonne",
		department: "Aude",
		departmentCode: "11"
	},
	{
		name: "Bobigny",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Suresnes",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Blois",
		department: "Loir-et-Cher",
		departmentCode: "41"
	},
	{
		name: "Aubagne",
		department: "Bouches-du-Rhône",
		departmentCode: "13"
	},
	{
		name: "Châteauroux",
		department: "Indre",
		departmentCode: "36"
	},
	{
		name: "Saint-Brieuc",
		department: "Côtes-d'Armor",
		departmentCode: "22"
	},
	{
		name: "Châlons-en-Champagne",
		department: "Marne",
		departmentCode: "51"
	},
	{
		name: "Salon-de-Provence",
		department: "Bouches-du-Rhône",
		departmentCode: "13"
	},
	{
		name: "Massy",
		department: "Essonne",
		departmentCode: "91"
	},
	{
		name: "Mantes-la-Jolie",
		department: "Yvelines",
		departmentCode: "78"
	},
	{
		name: "Saint-Malo",
		department: "Ille-et-Vilaine",
		departmentCode: "35"
	},
	{
		name: "Vaulx-en-Velin",
		department: "Rhône",
		departmentCode: "69"
	},
	{
		name: "Puteaux",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Rosny-sous-Bois",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Livry-Gargan",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Saint-Laurent-du-Maroni",
		department: "Guyane",
		departmentCode: "973"
	},
	{
		name: "Choisy-le-Roi",
		department: "Val-de-Marne",
		departmentCode: "94"
	},
	{
		name: "Saint-Herblain",
		department: "Loire-Atlantique",
		departmentCode: "44"
	},
	{
		name: "Caluire-et-Cuire",
		department: "Rhône",
		departmentCode: "69"
	},
	{
		name: "Noisy-le-Sec",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Garges-lès-Gonesse",
		department: "Val-d'Oise",
		departmentCode: "95"
	},
	{
		name: "Talence",
		department: "Gironde",
		departmentCode: "33"
	},
	{
		name: "Alfortville",
		department: "Val-de-Marne",
		departmentCode: "94"
	},
	{
		name: "Cayenne",
		department: "Guyane",
		departmentCode: "973"
	},
	{
		name: "Bastia",
		department: "Haute-Corse",
		departmentCode: "2B"
	},
	{
		name: "Gennevilliers",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Bagneux",
		department: "Hauts-de-Seine",
		departmentCode: "92"
	},
	{
		name: "Saint-Louis",
		department: "La Réunion",
		departmentCode: "974"
	},
	{
		name: "Le Blanc-Mesnil",
		department: "Seine-Saint-Denis",
		departmentCode: "93"
	},
	{
		name: "Compiègne",
		department: "Oise",
		departmentCode: "60"
	}
];
var AdminCityPages = () => {
	const [city, setCity] = (0, import_react.useState)("");
	const [department, setDepartment] = (0, import_react.useState)("");
	const [generating, setGenerating] = (0, import_react.useState)(false);
	const [batchRunning, setBatchRunning] = (0, import_react.useState)(false);
	const [batchProgress, setBatchProgress] = (0, import_react.useState)(null);
	const [regeneratingId, setRegeneratingId] = (0, import_react.useState)(null);
	const [pendingDelete, setPendingDelete] = (0, import_react.useState)(null);
	const [pendingUnpublish, setPendingUnpublish] = (0, import_react.useState)(null);
	const [pendingRegenerate, setPendingRegenerate] = (0, import_react.useState)(null);
	const [toggling, setToggling] = (0, import_react.useState)(null);
	const logAdminAction = async (payload) => {
		const { data: userData } = await supabase.auth.getUser();
		const admin_id = userData?.user?.id;
		if (!admin_id) return;
		await supabase.from("admin_action_logs").insert({
			admin_id,
			...payload
		});
	};
	const { data: pages, refetch } = useQuery({
		queryKey: ["admin-city-pages"],
		queryFn: async () => {
			const { data, error } = await supabase.from("seo_city_pages").select("*").order("city");
			if (error) throw error;
			return data;
		}
	});
	const handleGenerate = async () => {
		if (!city.trim()) {
			toast.error("Entrez un nom de ville");
			return;
		}
		setGenerating(true);
		try {
			const { error } = await supabase.functions.invoke("generate-city-page", { body: {
				city: city.trim(),
				department: department.trim() || void 0
			} });
			if (error) throw error;
			toast.success(`Page créée pour ${city}`);
			setCity("");
			setDepartment("");
			refetch();
		} catch (err) {
			toast.error(`Erreur : ${err.message}`);
		} finally {
			setGenerating(false);
		}
	};
	const handleBatchTop150 = async () => {
		if (batchRunning) return;
		const existingSlugs = new Set((pages ?? []).map((p) => p.city.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")));
		const todo = TOP_CITIES_FRANCE.filter((c) => !existingSlugs.has(c.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")));
		if (todo.length === 0) {
			toast.success("Les 150 villes sont déjà générées.");
			return;
		}
		setBatchRunning(true);
		setBatchProgress({
			done: 0,
			total: todo.length,
			ok: 0,
			skipped: 0,
			failed: 0
		});
		let ok = 0, skipped = 0, failed = 0;
		for (let i = 0; i < todo.length; i++) {
			const c = todo[i];
			try {
				const { error } = await supabase.functions.invoke("generate-city-page", { body: {
					city: c.name,
					department: c.department
				} });
				if (error) failed++;
				else ok++;
			} catch {
				failed++;
			}
			setBatchProgress({
				done: i + 1,
				total: todo.length,
				ok,
				skipped,
				failed
			});
			await new Promise((r) => setTimeout(r, 1500));
		}
		setBatchRunning(false);
		toast.success(`Batch terminé : ${ok} créées, ${failed} échecs`);
		refetch();
	};
	const confirmDelete = async () => {
		if (!pendingDelete) return;
		const { error } = await supabase.from("seo_city_pages").delete().eq("id", pendingDelete.id);
		if (error) toast.error("Erreur lors de la suppression");
		else {
			toast.success("Page supprimée");
			refetch();
		}
		setPendingDelete(null);
	};
	const handleTogglePublish = async (id, published) => {
		const { error } = await supabase.from("seo_city_pages").update({ published: !published }).eq("id", id);
		if (error) toast.error("Erreur");
		else {
			toast.success(published ? "Page dépubliée" : "Page publiée");
			refetch();
		}
	};
	const handleRegenerate = async (page) => {
		if (regeneratingId) return;
		setRegeneratingId(page.id);
		try {
			const { error } = await supabase.functions.invoke("generate-city-page", { body: {
				city: page.city,
				department: page.department,
				force: true
			} });
			if (error) throw error;
			toast.success(`Contenu régénéré pour ${page.city}`);
			refetch();
		} catch (err) {
			toast.error(`Erreur : ${err.message}`);
		} finally {
			setRegeneratingId(null);
		}
	};
	const paged = usePagedSearch(pages ?? [], (p) => `${p.city ?? ""} ${p.department ?? ""}`);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Pages villes",
				description: "Pages d'accueil par ville, générées pour le référencement."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-lg",
				children: "Générer une nouvelle page ville"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Nom de la ville (ex: Lyon, Annecy...)",
							value: city,
							onChange: (e) => setCity(e.target.value),
							className: "flex-1"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Département (optionnel)",
							value: department,
							onChange: (e) => setDepartment(e.target.value),
							className: "sm:w-56"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: handleGenerate,
							disabled: generating || batchRunning,
							className: "gap-2",
							children: [generating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), "Générer"]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-md border border-dashed p-4 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium text-sm",
							children: "Génération par lot"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Génère les pages des 150 plus grandes villes de France. Les villes déjà créées sont ignorées. ~4 min pour 150 villes."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
							trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								disabled: batchRunning || generating,
								variant: "secondary",
								className: "gap-2",
								children: [batchRunning ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-4 w-4" }), "Générer le top 150"]
							}),
							title: "Générer les pages des 150 plus grandes villes ?",
							description: "Les villes déjà créées sont ignorées. La génération dure environ 4 minutes et consomme des crédits IA.",
							confirmLabel: "Lancer la génération",
							onConfirm: handleBatchTop150
						})]
					}), batchProgress && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-muted-foreground",
						children: [
							"Progression : ",
							batchProgress.done,
							" / ",
							batchProgress.total,
							" · ",
							batchProgress.ok,
							" OK · ",
							batchProgress.failed,
							" échecs"
						]
					})]
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchInput, {
					value: paged.query,
					onChange: paged.setQuery,
					placeholder: "Rechercher une ville"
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [paged.visible.map((page) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-4 flex items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 mb-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-semibold text-foreground",
									children: page.city
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: page.published ? "default" : "secondary",
									children: page.published ? "Publiée" : "Brouillon"
								}),
								page.department && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: page.department
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground truncate",
							children: page.meta_description
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								disabled: toggling === page.id,
								onClick: () => {
									if (page.published) setPendingUnpublish({
										id: page.id,
										city: page.city
									});
									else handleTogglePublish(page.id, page.published);
								},
								children: page.published ? "Dépublier" : "Publier"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "icon",
								onClick: () => setPendingRegenerate(page),
								disabled: !!regeneratingId,
								title: "Régénérer le contenu IA",
								children: regeneratingId === page.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: `/house-sitting/${page.slug}`,
								target: "_blank",
								rel: "noopener",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "icon",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "icon",
								onClick: () => setPendingDelete({
									id: page.id,
									city: page.city
								}),
								className: "text-destructive hover:text-destructive",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
							})
						]
					})]
				}) }, page.id)), pages?.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center text-muted-foreground py-8",
					children: "Aucune page ville créée. Utilisez le formulaire ci-dessus pour en générer."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!pendingDelete,
				onOpenChange: (o) => !o && setPendingDelete(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Supprimer la page ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"La page de ",
					pendingDelete?.city,
					" sera définitivement supprimée."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: confirmDelete,
					className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
					children: "Supprimer"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!pendingUnpublish,
				onOpenChange: (o) => !o && setPendingUnpublish(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Dépublier cette page ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"La page de ",
					pendingUnpublish?.city,
					", potentiellement indexée par Google, sera retirée du site public."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: async () => {
						const p = pendingUnpublish;
						if (!p) return;
						setPendingUnpublish(null);
						setToggling(p.id);
						await handleTogglePublish(p.id, true);
						await logAdminAction({
							action: "content_unpublish",
							target_type: "city_page",
							target_id: p.id,
							metadata: { title: p.city }
						});
						setToggling(null);
					},
					children: "Dépublier"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!pendingRegenerate,
				onOpenChange: (o) => !o && setPendingRegenerate(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Régénérer le contenu IA ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"Le contenu existant de ",
					pendingRegenerate?.city,
					" sera écrasé par une nouvelle génération IA. Action non annulable."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: async () => {
						const p = pendingRegenerate;
						if (!p) return;
						setPendingRegenerate(null);
						await handleRegenerate(p);
						await logAdminAction({
							action: "content_ai_regenerate",
							target_type: "city_page",
							target_id: p.id,
							metadata: { title: p.city }
						});
					},
					children: "Régénérer"
				})] })] })
			})
		]
	});
};
//#endregion
export { AdminCityPages as default };
