import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as LookFold } from "./LookFold-CeoG7Uzf.mjs";
import { r as haversineDistance } from "./geocode--nw7k58q.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/missionsCityContent-RYC0ssMF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DAY_MS = 864e5;
var proofDistanceKm = (proof, origin) => {
	if (!origin || proof.latitude_approx === null || proof.longitude_approx === null) return null;
	return haversineDistance(origin[0], origin[1], proof.latitude_approx, proof.longitude_approx);
};
var recency = (proof) => proof.happened_at ? new Date(proof.happened_at).getTime() : 0;
/**
* Les plus récentes dans le rayon, sinon les plus récentes de France.
* Le résultat est toujours plafonné à PROOF_LIMIT.
*/
function selectProofs(proofs, origin, limit = 3) {
	const byRecency = [...proofs].sort((a, b) => recency(b) - recency(a));
	if (origin) {
		const near = byRecency.filter((proof) => {
			const distance = proofDistanceKm(proof, origin);
			return distance !== null && distance <= 50;
		});
		if (near.length > 0) return near.slice(0, limit);
	}
	return byRecency.slice(0, limit);
}
/** Date en semaine : « aujourd'hui », « hier », « il y a 3 jours », « il y a 2 semaines ». */
function weekLabel(value, now = /* @__PURE__ */ new Date()) {
	if (!value) return "Récemment";
	const then = new Date(value);
	if (Number.isNaN(then.getTime())) return "Récemment";
	const days = Math.max(0, Math.floor((now.getTime() - then.getTime()) / DAY_MS));
	if (days === 0) return "Aujourd'hui";
	if (days === 1) return "Hier";
	if (days < 7) return `Il y a ${days} jours`;
	const weeks = Math.floor(days / 7);
	if (weeks === 1) return "Il y a une semaine";
	if (weeks < 5) return `Il y a ${weeks} semaines`;
	const months = Math.max(1, Math.floor(days / 30));
	return months === 1 ? "Il y a un mois" : `Il y a ${months} mois`;
}
/**
* Phrase de preuve, une ligne, prénoms et ville seulement.
*
* Lot E19 : la vue ne livre les prénoms qu'avec l'accord des deux personnes ;
* sans les deux prénoms, la phrase dit seulement « près de {ville} ».
*/
function proofSentence(proof) {
	const owner = proof.owner_first_name?.trim();
	const helper = proof.helper_first_name?.trim();
	const cityName = proof.city?.trim();
	if (owner && helper) return `${owner} a reçu un coup de main de ${helper}${cityName ? ` à ${cityName}` : ""}.`;
	if (!cityName) return "Un coup de main a eu lieu près de chez vous.";
	return `Un coup de main a eu lieu ${/^[aeiouyàâäéèêëîïôöùûü]/i.test(cityName) ? "près d'" : "près de "}${cityName}.`;
}
/**
* Une rencontre confirmée près de chez vous. Prénoms, ville, mot laissé, date
* en semaine. Aucune adresse, aucun nom de famille, aucune photo du lieu.
*/
var EntraideProofCard = ({ proof, now }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
	className: "rounded-lg border border-border bg-card p-4 sm:p-5",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs font-semibold text-primary",
			children: weekLabel(proof.happened_at, now)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm leading-relaxed text-foreground",
			children: proofSentence(proof)
		}),
		proof.word && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-3 border-l-2 border-primary/40 pl-3 text-sm italic leading-relaxed text-muted-foreground",
			children: [
				"« ",
				proof.word,
				" »"
			]
		})
	]
});
/**
* « Ça s'est passé près de chez vous » : au plus trois rencontres confirmées,
* les plus récentes dans un rayon de cinquante kilomètres, sinon les plus
* récentes de France.
*/
var EntraideProofs = ({ origin = null, title = "Ça s'est passé près de chez vous", look = false }) => {
	const [proofs, setProofs] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const load = async () => {
			const { data } = await supabase.from("public_entraide_proofs").select("mission_id, helper_first_name, owner_first_name, city, latitude_approx, longitude_approx, word, happened_at").order("happened_at", { ascending: false }).limit(60);
			if (!cancelled) setProofs(data || []);
		};
		load();
		return () => {
			cancelled = true;
		};
	}, []);
	const shown = selectProofs(proofs, origin, 3);
	if (shown.length === 0) return null;
	if (look) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
		id: "preuves",
		title,
		sub: shown.length === 1 ? "1 coup de main rendu" : `${shown.length} coups de main rendus`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-4",
			children: shown.map((proof) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideProofCard, { proof }, proof.mission_id))
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-10 border-t border-border pt-8",
		"aria-labelledby": "entraide-proofs-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			id: "entraide-proofs-title",
			className: "font-heading text-2xl font-semibold text-foreground",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-5 grid gap-4 md:grid-cols-3",
			children: shown.map((proof) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideProofCard, { proof }, proof.mission_id))
		})]
	});
};
var MISSIONS_CITIES = {
	lyon: {
		slug: "lyon",
		cityName: "Lyon",
		coordinates: {
			lat: 45.764,
			lng: 4.8357
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Lyon : coups de main | Guardiens",
		metaDescription: "À Lyon, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Lyon, un coup de main à la fois",
		intro: "Nourrir un chat à la Croix-Rousse, réceptionner un colis à Vaise ou arroser un balcon à Villeurbanne peut devenir le début d'une vraie rencontre.",
		heroImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/01._Panorama_de_Lyon_pris_depuis_le_toit_de_la_Basilique_de_Fourvi%C3%A8re.jpg/960px-01._Panorama_de_Lyon_pris_depuis_le_toit_de_la_Basilique_de_Fourvi%C3%A8re.jpg",
		heroAlt: "Vue de Lyon",
		sections: [
			{
				heading: "Pourquoi cela compte à Lyon",
				body: "À Lyon, un besoin très simple peut ouvrir une vraie conversation. Nourrir un chat à la Croix-Rousse, réceptionner un colis à Vaise ou arroser un balcon à Villeurbanne donne une raison concrète de se rencontrer. Le geste compte, bien sûr, mais il crée surtout un premier contact entre des personnes qui vivent à proximité. Guardiens rend ce contact visible et facile à proposer. Chacun peut exprimer ce qui lui serait utile, puis découvrir les gens du coin prêts à répondre. La confiance se construit à partir d'un échange clair, choisi et ancré dans le quotidien. Une porte s'ouvre, quelques mots s'échangent, un visage devient familier. La technologie reste à sa place : elle rapproche un besoin et une disponibilité. La rencontre, elle, appartient aux personnes. À Lyon et autour, chaque coup de main peut ainsi devenir le début d'une relation locale qui se prolonge naturellement."
			},
			{
				heading: "Ce qui s'échange à Lyon et autour",
				body: "Les coups de main prennent la forme de la vie ordinaire. À la Croix-Rousse, une personne peut chercher quelqu'un pour nourrir son chat. À Vaise, une autre souhaite faire réceptionner un colis. À Villeurbanne, quelques plantes attendent un arrosage pendant une absence. On peut aussi proposer de porter un objet, partager un trajet, accompagner une course, expliquer un outil numérique ou transmettre un savoir-faire. Ces gestes ont un point commun : ils sont assez précis pour permettre une réponse simple. La personne qui aide sait ce qui est attendu, celle qui formule son besoin choisit le moment et les conditions qui lui conviennent. Autour de Lyon, de Caluire-et-Cuire à Tassin-la-Demi-Lune, cette clarté facilite les premières rencontres. Un service rendu devient alors une occasion de discuter, de découvrir une personne du coin et, parfois, d'imaginer un prochain échange."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous décrivez votre besoin avec vos mots, votre ville et le moment souhaité. Dix personnes du coin reçoivent alors votre demande. L'une d'elles dit « Je peux ». Vous échangez directement pour préciser le rendez-vous, le geste attendu et ce que vous souhaitez proposer en retour. Cette progression garde chaque décision entre vos mains. La carte permet aussi de voir les besoins ouverts et les personnes disponibles autour de Lyon. Vous pouvez parcourir les profils, lire les savoir-faire proposés et écrire à la personne qui vous semble correspondre. Après le coup de main, chacun peut confirmer la rencontre et laisser un mot sur l'autre personne. Ce retour raconte une expérience humaine, avec un prénom, une ville et une attention partagée. Il aide les prochains membres à comprendre que derrière chaque besoin se trouve une rencontre réelle entre gens du coin."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide repose sur une circulation simple : vous recevez aujourd'hui, vous donnez demain, selon vos possibilités. Le retour peut prendre la forme d'un autre service, d'un savoir-faire transmis, d'une attention ou d'un moment partagé. Chacun apporte ce qu'il sait faire et demande ce qui lui serait utile. Cette souplesse crée une relation équilibrée, fondée sur l'accord entre les personnes. À Lyon, le lien se construit ainsi à partir de gestes concrets et de rendez-vous choisis. Le coup de main sert de point de départ. La confiance grandit ensuite grâce à la parole tenue, au mot laissé après la rencontre et à la possibilité de se retrouver. Guardiens facilite la mise en relation, puis laisse toute la place à l'échange humain. De besoin en besoin, les gens du coin deviennent des visages connus et des personnes sur lesquelles chacun peut compter."
			}
		],
		faq: [
			{
				q: "Quelles communes autour de Lyon apparaissent dans le rayon ?",
				a: "La carte couvre Lyon et les communes proches selon leur distance réelle, notamment Villeurbanne, Caluire-et-Cuire et Tassin-la-Demi-Lune. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Lyon ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour de Lyon peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Lyon ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Lyon ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	},
	marseille: {
		slug: "marseille",
		cityName: "Marseille",
		coordinates: {
			lat: 43.2965,
			lng: 5.3698
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Marseille : coups de main | Guardiens",
		metaDescription: "À Marseille, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Marseille, un coup de main à la fois",
		intro: "Nourrir un chat au Panier, réceptionner un colis à la Plaine ou arroser des plantes vers Aubagne peut devenir le début d'une vraie rencontre.",
		sections: [
			{
				heading: "Pourquoi cela compte à Marseille",
				body: "À Marseille, un besoin quotidien peut devenir une invitation à se rencontrer. Nourrir un chat au Panier, réceptionner un colis à la Plaine ou arroser des plantes du côté d'Aubagne crée un motif clair pour entrer en contact. Guardiens relie une personne qui exprime ce qui lui serait utile à des gens du coin disponibles pour donner un coup de main. Le service ouvre la conversation, puis chacun choisit la suite. Quelques messages permettent de préciser le rendez-vous, une porte s'ouvre et deux personnes qui vivaient à proximité se découvrent enfin. La technologie facilite ce premier pas tout en laissant la relation se construire librement. À Marseille et autour, l'Entraide transforme ainsi les gestes ordinaires en occasions de faire connaissance. Une aide ponctuelle peut devenir un prénom retenu, une discussion qui se prolonge et une confiance locale qui grandit au fil des échanges."
			},
			{
				heading: "Ce qui s'échange à Marseille et autour",
				body: "Les coups de main partent de situations familières. Au Panier, une personne peut demander une visite pour son chat. À la Plaine, quelqu'un cherche une présence pour réceptionner un colis. Vers Aubagne, des plantes ont besoin d'eau pendant une absence. D'autres besoins concernent une course, un objet à déplacer, un appareil à comprendre, un trajet à partager ou un savoir-faire à transmettre. Chaque demande décrit un geste précis et un moment possible. Cette simplicité permet à une personne disponible de se reconnaître immédiatement dans le besoin et de répondre en confiance. Marseille, Allauch, Aubagne ou Plan-de-Cuques deviennent alors les points de départ d'échanges choisis entre gens du coin. Le service rendu reste concret, tandis que la rencontre ouvre un espace plus large : quelques mots, une attention, la découverte d'une personne et l'envie possible de se revoir pour un autre coup de main."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous écrivez ce dont vous avez besoin, indiquez votre ville et proposez le moment qui vous convient. Dix personnes du coin reçoivent votre demande. L'une d'elles dit « Je peux ». Vous poursuivez alors la conversation directement pour préciser le rendez-vous, le geste et l'attention prévue en retour. La carte rassemble les besoins ouverts et les personnes disponibles autour de Marseille. Elle permet de repérer ce qui se passe près de chez vous, puis de consulter les profils et les savoir-faire proposés. Vous restez libre de choisir la personne avec laquelle vous souhaitez échanger. Une fois le coup de main réalisé, chacun peut confirmer la rencontre et écrire quelques mots sur l'autre personne. Ces preuves racontent des échanges réels avec des prénoms et des villes. Elles donnent confiance et montrent que l'Entraide prend vie à travers des rencontres concrètes entre gens du coin."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide avance grâce à une réciprocité souple. Vous pouvez demander un coup de main aujourd'hui et proposer votre disponibilité une autre fois. Le retour se décide ensemble : un service, un savoir-faire, une attention ou un moment partagé. Cette liberté respecte les possibilités de chacun et place les deux personnes sur un pied d'égalité. À Marseille, la relation commence avec un besoin formulé clairement. Elle grandit grâce au rendez-vous tenu, à la conversation et à la confiance créée sur place. Le coup de main devient le prétexte d'une rencontre qui pourra compter au-delà du geste initial. Guardiens organise la mise en relation et rend visibles les disponibilités du coin. Les personnes font le reste, avec leurs mots, leur temps et ce qu'elles souhaitent transmettre. Chaque échange contribue ainsi à rendre les liens locaux plus simples, plus directs et plus vivants."
			}
		],
		faq: [
			{
				q: "Quelles communes autour de Marseille apparaissent dans le rayon ?",
				a: "La carte couvre Marseille et les communes proches selon leur distance réelle, notamment Allauch, Aubagne et Plan-de-Cuques. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Marseille ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour de Marseille peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Marseille ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Marseille ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	},
	strasbourg: {
		slug: "strasbourg",
		cityName: "Strasbourg",
		coordinates: {
			lat: 48.5734,
			lng: 7.7521
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Strasbourg : coups de main | Guardiens",
		metaDescription: "À Strasbourg, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Strasbourg, un coup de main à la fois",
		intro: "Nourrir un chat à la Krutenau, réceptionner un colis à Neudorf ou arroser des plantes à Schiltigheim peut devenir le début d'une vraie rencontre.",
		sections: [
			{
				heading: "Pourquoi cela compte à Strasbourg",
				body: "À Strasbourg, un besoin concret peut rapprocher des personnes qui vivent à quelques rues. Nourrir un chat à la Krutenau, réceptionner un colis à Neudorf ou arroser des plantes à Schiltigheim offre une raison simple de faire connaissance. Guardiens met en relation la personne qui exprime son besoin et les gens du coin prêts à donner un coup de main. La demande est claire, la réponse reste libre et la conversation commence autour d'un geste utile. La technologie facilite cette première étape, puis la rencontre prend toute sa place. Un rendez-vous choisi permet d'associer un prénom à un visage et de découvrir une personne disponible près de chez soi. À Strasbourg et autour, l'Entraide transforme ainsi le quotidien en occasions de créer des liens. Chaque coup de main peut ouvrir une relation locale fondée sur l'attention, la parole tenue et l'envie de participer à son tour."
			},
			{
				heading: "Ce qui s'échange à Strasbourg et autour",
				body: "Les échanges commencent avec des besoins faciles à comprendre. À la Krutenau, une personne peut chercher quelqu'un pour passer voir son chat. À Neudorf, une autre souhaite faire réceptionner un colis. À Schiltigheim, quelques plantes attendent un arrosage. Un coup de main peut aussi concerner une course, un meuble à déplacer, un trajet, un outil numérique ou une compétence à partager. Le lieu et le moment donnent un cadre concret à la demande. La personne disponible peut alors répondre en sachant comment elle peut être utile. Strasbourg, Illkirch-Graffenstaden, Bischheim ou Ostwald deviennent les points de départ de rencontres entre gens du coin. Le geste apporte une réponse immédiate, tandis que l'échange crée une proximité nouvelle. Une discussion commence, un savoir-faire circule et une prochaine occasion de s'entraider peut apparaître naturellement."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous indiquez votre besoin, votre ville et le moment souhaité. Dix personnes du coin reçoivent votre demande. L'une d'elles dit « Je peux ». Vous échangez ensuite directement pour convenir du rendez-vous, préciser le geste et choisir ensemble l'attention proposée en retour. La carte présente les besoins ouverts et les personnes disponibles autour de Strasbourg. Vous pouvez découvrir les profils, lire les coups de main proposés et contacter la personne qui correspond à votre situation. Chaque étape reste lisible et chaque choix vous appartient. Après la rencontre, vous pouvez confirmer que le coup de main a eu lieu et laisser quelques mots sur l'autre personne. Ces retours associent un prénom, une ville et une expérience vécue. Ils rendent les échanges visibles et donnent aux prochains membres une image concrète de l'Entraide entre gens du coin."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide forme une chaîne de gestes choisis. Vous pouvez recevoir un coup de main lorsque vous en avez besoin, puis offrir votre temps ou votre savoir-faire quand l'occasion se présente. Le retour se construit ensemble et peut prendre plusieurs formes : un service futur, une compétence transmise, une attention ou un moment partagé. Cette souplesse permet à chacun de contribuer selon ses possibilités. À Strasbourg, le besoin crée le premier contact. La rencontre donne ensuite sa valeur à l'échange. Un rendez-vous tenu, quelques mots et une expérience confirmée font grandir la confiance entre les personnes. Guardiens rend les besoins et les disponibilités visibles, tout en laissant les gens du coin décider de leur relation. De coup de main en coup de main, les échanges installent une proximité concrète et donnent envie de participer à son tour."
			}
		],
		faq: [
			{
				q: "Quelles communes autour de Strasbourg apparaissent dans le rayon ?",
				a: "La carte couvre Strasbourg et les communes proches selon leur distance réelle, notamment Schiltigheim, Illkirch-Graffenstaden et Bischheim. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Strasbourg ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour de Strasbourg peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Strasbourg ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Strasbourg ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	},
	paris: {
		slug: "paris",
		cityName: "Paris",
		coordinates: {
			lat: 48.8566,
			lng: 2.3522
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Paris : coups de main | Guardiens",
		metaDescription: "À Paris, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Paris, un coup de main à la fois",
		intro: "Nourrir un chat à Belleville, réceptionner un colis aux Batignolles ou arroser un balcon à Montreuil peut devenir le début d'une vraie rencontre.",
		sections: [
			{
				heading: "Pourquoi cela compte à Paris",
				body: "À Paris, les gens vivent près les uns des autres et se croisent souvent en silence. Un besoin concret change cela. Nourrir un chat à Belleville, réceptionner un colis aux Batignolles ou arroser un balcon du côté de Montreuil donne une raison claire de faire connaissance. Guardiens rapproche la personne qui exprime ce qui lui serait utile et les gens du coin disponibles pour donner un coup de main. La demande reste simple, la réponse reste libre, et la conversation démarre autour d'un geste utile. Une porte s'ouvre sur un palier, quelques mots s'échangent, un prénom se retient. La technologie facilite ce premier pas, puis laisse la relation se construire entre les personnes. À Paris et autour, l'Entraide transforme ainsi une journée ordinaire en occasion de rencontrer quelqu'un qui habite à quelques rues."
			},
			{
				heading: "Ce qui s'échange à Paris et autour",
				body: "Les coups de main naissent de la vie quotidienne. À Belleville, une personne cherche quelqu'un pour passer voir son chat. Aux Batignolles, une autre souhaite faire réceptionner un colis. À Bastille, un arrosage attend pendant un déplacement. D'autres besoins concernent une course à rapporter, un carton à monter, un appareil à comprendre, un trajet à partager ou un savoir-faire à transmettre. Chaque demande décrit un geste précis et un moment possible, ce qui permet à une personne disponible de se reconnaître immédiatement. Paris, Montreuil, Saint-Denis, Vincennes ou Boulogne-Billancourt deviennent alors les points de départ d'échanges choisis entre gens du coin. Le service rendu reste concret. La rencontre, elle, ouvre un espace plus large : une discussion, une attention, la découverte d'une personne et l'envie possible de se revoir."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous décrivez votre besoin avec vos mots, votre ville et le moment souhaité. Dix personnes du coin reçoivent votre demande. L'une d'elles dit « Je peux ». Vous échangez ensuite directement pour convenir du rendez-vous, préciser le geste attendu et choisir ensemble l'attention proposée en retour. La carte rassemble les besoins ouverts et les personnes disponibles autour de Paris. Vous pouvez parcourir les profils, lire les coups de main proposés et écrire à la personne qui correspond à votre situation. Chaque décision vous appartient. Après le coup de main, chacun peut confirmer la rencontre et laisser quelques mots sur l'autre personne. Ces retours associent un prénom, une ville et une expérience vécue. Ils montrent aux prochains membres que derrière chaque besoin se trouve une rencontre réelle entre gens du coin."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide repose sur une circulation simple : vous recevez lorsque vous en avez besoin, vous donnez quand l'occasion se présente. Le retour se décide ensemble et peut prendre la forme d'un autre service, d'un savoir-faire transmis, d'une attention ou d'un moment partagé. Chacun apporte ce qu'il sait faire et demande ce qui lui serait utile. À Paris, cette souplesse compte, car les emplois du temps sont serrés et les distances se mesurent en minutes de marche. Le besoin crée le premier contact, le rendez-vous tenu fait grandir la confiance, et le mot laissé après la rencontre donne sa valeur à l'échange. Guardiens rend les besoins et les disponibilités visibles, puis laisse toute la place aux personnes. De coup de main en coup de main, les gens du coin deviennent des visages familiers."
			}
		],
		faq: [
			{
				q: "Quelles communes autour de Paris apparaissent dans le rayon ?",
				a: "La carte couvre Paris et les communes proches selon leur distance réelle, notamment Montreuil, Saint-Denis, Vincennes et Boulogne-Billancourt. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Paris ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour de Paris peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Paris ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Paris ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	},
	toulouse: {
		slug: "toulouse",
		cityName: "Toulouse",
		coordinates: {
			lat: 43.6047,
			lng: 1.4442
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Toulouse : coups de main | Guardiens",
		metaDescription: "À Toulouse, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Toulouse, un coup de main à la fois",
		intro: "Nourrir un chat à Saint-Cyprien, réceptionner un colis aux Carmes ou arroser des plantes à Blagnac peut devenir le début d'une vraie rencontre.",
		sections: [
			{
				heading: "Pourquoi cela compte à Toulouse",
				body: "À Toulouse, la vie de quartier reste vivante et une demande simple suffit souvent à ouvrir une conversation. Nourrir un chat à Saint-Cyprien, réceptionner un colis aux Carmes ou arroser des plantes du côté de Blagnac donne un motif clair pour se rencontrer. Guardiens relie la personne qui exprime son besoin aux gens du coin prêts à donner un coup de main. Le geste apporte une réponse concrète, et il crée surtout un premier contact entre des personnes qui vivent à proximité. Chacun choisit le moment, les conditions et la suite. La technologie se contente de rapprocher un besoin et une disponibilité. À Toulouse et autour, l'Entraide rend ce rapprochement visible et facile à proposer, pour que la rencontre commence par quelque chose d'utile et se prolonge ensuite librement."
			},
			{
				heading: "Ce qui s'échange à Toulouse et autour",
				body: "Les coups de main prennent la forme de la vie ordinaire. À Saint-Cyprien, une personne cherche une visite pour son chat. Aux Carmes, quelqu'un souhaite faire réceptionner un colis. À Saint-Michel, des plantes attendent un arrosage pendant une absence. On peut aussi proposer de porter un objet, partager un trajet, accompagner une course, expliquer un outil numérique ou transmettre un savoir-faire. Ces demandes ont un point commun : elles sont assez précises pour permettre une réponse simple. La personne qui aide sait ce qui est attendu, celle qui formule son besoin garde la main sur le moment et le cadre. De Blagnac à Colomiers, en passant par Balma et Tournefeuille, cette clarté facilite les premières rencontres entre gens du coin et donne envie de recommencer."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous indiquez votre besoin, votre ville et le moment qui vous convient. Dix personnes du coin reçoivent la demande. L'une d'elles dit « Je peux ». Vous poursuivez la conversation directement pour préciser le rendez-vous, le geste attendu et ce que vous souhaitez proposer en retour. La carte montre les besoins ouverts et les personnes disponibles autour de Toulouse. Elle permet de voir ce qui se passe près de chez vous, de consulter les profils et de choisir librement la personne à qui écrire. Une fois le coup de main réalisé, chacun peut confirmer la rencontre et laisser un mot sur l'autre personne. Ces retours racontent une expérience humaine, avec un prénom, une ville et une attention partagée. Ils donnent confiance aux membres suivants et rendent l'Entraide tangible."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide avance grâce à une réciprocité souple. Vous pouvez demander un coup de main aujourd'hui et offrir votre disponibilité une autre fois. Le retour se construit ensemble : un service futur, une compétence transmise, une attention ou un moment partagé. Cette liberté respecte les possibilités de chacun et place les deux personnes sur un pied d'égalité. À Toulouse, la relation démarre avec un besoin formulé clairement, puis grandit avec le rendez-vous tenu et la parole échangée. Le coup de main sert de point de départ, la rencontre lui donne sa valeur. Guardiens organise la mise en relation et rend visibles les disponibilités du coin. Les personnes font le reste, avec leur temps, leurs mots et ce qu'elles souhaitent transmettre. Ainsi, les liens locaux deviennent plus simples, plus directs et plus vivants."
			}
		],
		faq: [
			{
				q: "Quelles communes autour de Toulouse apparaissent dans le rayon ?",
				a: "La carte couvre Toulouse et les communes proches selon leur distance réelle, notamment Blagnac, Colomiers, Balma et Tournefeuille. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Toulouse ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour de Toulouse peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Toulouse ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Toulouse ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	},
	lille: {
		slug: "lille",
		cityName: "Lille",
		coordinates: {
			lat: 50.6292,
			lng: 3.0573
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Lille : coups de main | Guardiens",
		metaDescription: "À Lille, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Lille, un coup de main à la fois",
		intro: "Nourrir un chat à Wazemmes, réceptionner un colis dans le Vieux-Lille ou arroser des plantes à Lambersart peut devenir le début d'une vraie rencontre.",
		sections: [
			{
				heading: "Pourquoi cela compte à Lille",
				body: "À Lille, les rues se parcourent vite et les gens vivent près les uns des autres. Un besoin très simple peut donc ouvrir une vraie conversation. Nourrir un chat à Wazemmes, réceptionner un colis dans le Vieux-Lille ou arroser des plantes à Lambersart donne une raison concrète de se rencontrer. Guardiens rend cette possibilité visible : une personne dit ce qui lui serait utile, les gens du coin disponibles le découvrent et répondent s'ils le souhaitent. Le geste rend service, et il crée surtout un premier lien entre des personnes qui habitent à quelques minutes. La confiance se construit à partir d'un échange clair et choisi. À Lille et autour, chaque coup de main peut ainsi devenir le début d'une relation locale qui se prolonge naturellement."
			},
			{
				heading: "Ce qui s'échange à Lille et autour",
				body: "Les échanges partent de situations familières. À Wazemmes, une personne cherche quelqu'un pour nourrir son chat. À Fives, une autre souhaite faire réceptionner un colis. Dans le Vieux-Lille, quelques plantes attendent de l'eau pendant un déplacement. Un coup de main peut aussi concerner une course, un meuble à déplacer, un trajet partagé, un outil numérique à comprendre ou une compétence à transmettre. Le lieu et le moment donnent un cadre précis à la demande, et la personne disponible sait immédiatement comment elle peut être utile. Roubaix, Tourcoing, Villeneuve-d'Ascq et Lambersart entrent dans le même mouvement. Le service reste concret, tandis que l'échange crée une proximité nouvelle : une discussion commence, un savoir-faire circule, une prochaine occasion de s'entraider apparaît."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous décrivez votre besoin avec vos mots, votre ville et le moment souhaité. Dix personnes du coin reçoivent votre demande. L'une d'elles dit « Je peux ». Vous convenez ensuite directement du rendez-vous, du geste attendu et de l'attention proposée en retour. La carte présente les besoins ouverts et les personnes disponibles autour de Lille. Vous pouvez découvrir les profils, lire les coups de main proposés et contacter la personne qui correspond à votre situation. Chaque étape reste lisible et chaque choix vous appartient. Après la rencontre, vous pouvez confirmer que le coup de main a eu lieu et laisser quelques mots sur l'autre personne. Ces retours associent un prénom, une ville et une expérience vécue, et donnent aux prochains membres une image concrète de l'Entraide entre gens du coin."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide forme une chaîne de gestes choisis. Vous pouvez recevoir un coup de main lorsque vous en avez besoin, puis offrir votre temps ou votre savoir-faire quand l'occasion se présente. Le retour se décide ensemble et prend la forme qui convient aux deux personnes : un service, une compétence, une attention ou un moment partagé. Cette souplesse permet à chacun de contribuer selon ses possibilités. À Lille, le besoin crée le premier contact, et la rencontre donne ensuite sa valeur à l'échange. Un rendez-vous tenu, quelques mots et une expérience confirmée font grandir la confiance. Guardiens rend les besoins et les disponibilités visibles, tout en laissant les gens du coin décider de leur relation. De coup de main en coup de main, une proximité concrète s'installe."
			}
		],
		faq: [
			{
				q: "Quelles communes autour de Lille apparaissent dans le rayon ?",
				a: "La carte couvre Lille et les communes proches selon leur distance réelle, notamment Roubaix, Tourcoing, Villeneuve-d'Ascq et Lambersart. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Lille ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour de Lille peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Lille ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Lille ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	},
	annecy: {
		slug: "annecy",
		cityName: "Annecy",
		coordinates: {
			lat: 45.8992,
			lng: 6.1294
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Annecy : coups de main | Guardiens",
		metaDescription: "À Annecy, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Annecy, un coup de main à la fois",
		intro: "Nourrir un chat dans la Vieille Ville, réceptionner un colis à Novel ou arroser des plantes à Cran-Gevrier peut devenir le début d'une vraie rencontre.",
		sections: [
			{
				heading: "Pourquoi cela compte à Annecy",
				body: "À Annecy, la vie s'organise autour de trajets courts et de quartiers à taille humaine. Un besoin simple suffit alors pour créer un contact. Nourrir un chat dans la Vieille Ville, réceptionner un colis à Novel ou arroser des plantes à Cran-Gevrier donne une raison concrète de se rencontrer. Guardiens met en relation la personne qui exprime son besoin et les gens du coin disponibles pour donner un coup de main. La demande est claire, la réponse reste libre, et la conversation commence autour d'un geste utile. La technologie facilite cette première étape, puis la rencontre prend toute sa place. À Annecy et autour, un rendez-vous choisi permet d'associer un prénom à un visage et de découvrir une personne disponible près de chez soi."
			},
			{
				heading: "Ce qui s'échange à Annecy et autour",
				body: "Les coups de main naissent du quotidien. Dans la Vieille Ville, une personne cherche une visite pour son chat. À Annecy-le-Vieux, une autre souhaite faire réceptionner un colis. À Seynod, des plantes attendent un arrosage pendant une absence. D'autres besoins concernent une course, un objet à transporter, un trajet à partager, un appareil à expliquer ou un savoir-faire à transmettre. Chaque demande décrit un geste précis et un moment possible, ce qui rend la réponse facile. Épagny Metz-Tessy, Sevrier et Cran-Gevrier appartiennent au même bassin de vie et entrent naturellement dans le rayon. Le service rendu reste concret, tandis que la rencontre ouvre un espace plus large : quelques mots, une attention, la découverte d'une personne et l'envie possible de se revoir."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous indiquez votre besoin, votre ville et le moment souhaité. Dix personnes du coin reçoivent la demande. L'une d'elles dit « Je peux ». Vous échangez alors directement pour convenir du rendez-vous, préciser le geste et choisir ensemble ce qui sera proposé en retour. La carte rassemble les besoins ouverts et les personnes disponibles autour d'Annecy. Elle permet de voir ce qui se passe près de chez vous, de parcourir les profils et d'écrire à la personne qui vous semble correspondre. Après le coup de main, chacun peut confirmer la rencontre et laisser un mot sur l'autre personne. Ces retours racontent une expérience humaine, avec un prénom, une ville et une attention partagée. Ils aident les membres suivants à comprendre ce que l'Entraide produit vraiment."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide repose sur une circulation simple : vous recevez aujourd'hui, vous donnez demain, selon vos possibilités. Le retour peut prendre la forme d'un autre service, d'un savoir-faire transmis, d'une attention ou d'un moment partagé. Chacun apporte ce qu'il sait faire et demande ce qui lui serait utile. À Annecy, cette souplesse convient à des rythmes variés, entre saisons chargées et périodes plus calmes. Le coup de main sert de point de départ, puis la confiance grandit grâce à la parole tenue et au mot laissé après la rencontre. Guardiens facilite la mise en relation et laisse ensuite toute la place à l'échange humain. De besoin en besoin, les gens du coin deviennent des visages connus et des personnes sur lesquelles compter."
			}
		],
		faq: [
			{
				q: "Quelles communes autour d'Annecy apparaissent dans le rayon ?",
				a: "La carte couvre Annecy et les communes proches selon leur distance réelle, notamment Épagny Metz-Tessy, Sevrier et Poisy. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Annecy ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour d'Annecy peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Annecy ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Annecy ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	},
	nice: {
		slug: "nice",
		cityName: "Nice",
		coordinates: {
			lat: 43.7102,
			lng: 7.262
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Nice : coups de main | Guardiens",
		metaDescription: "À Nice, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Nice, un coup de main à la fois",
		intro: "Nourrir un chat à Riquier, réceptionner un colis à Libération ou arroser des plantes à Cimiez peut devenir le début d'une vraie rencontre.",
		sections: [
			{
				heading: "Pourquoi cela compte à Nice",
				body: "À Nice, les quartiers ont chacun leur rythme et les habitants se croisent souvent au même endroit. Un besoin concret suffit pour transformer ces croisements en rencontres. Nourrir un chat à Riquier, réceptionner un colis à Libération ou arroser des plantes à Cimiez donne une raison claire d'entrer en contact. Guardiens relie une personne qui exprime ce qui lui serait utile à des gens du coin disponibles pour donner un coup de main. Le service ouvre la conversation, puis chacun choisit la suite. Quelques messages suffisent pour convenir d'un rendez-vous. La technologie facilite ce premier pas et laisse la relation se construire librement. À Nice et autour, une aide ponctuelle peut ainsi devenir un prénom retenu et une confiance locale qui grandit."
			},
			{
				heading: "Ce qui s'échange à Nice et autour",
				body: "Les échanges partent de la vie ordinaire. À Riquier, une personne cherche quelqu'un pour passer voir son chat. Au Port, une autre souhaite faire réceptionner un colis. À Cimiez, quelques plantes attendent de l'eau pendant un déplacement. D'autres besoins concernent une course, un objet à porter, un trajet à partager, un outil numérique à comprendre ou une compétence à transmettre. Chaque demande reste assez précise pour permettre une réponse simple et rapide. Saint-Laurent-du-Var, Cagnes-sur-Mer et La Trinité font partie du même bassin de vie et entrent dans le rayon. Le geste rend service tout de suite, tandis que l'échange crée une proximité nouvelle entre gens du coin, avec une discussion, une attention et parfois l'envie d'un prochain rendez-vous."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous écrivez ce dont vous avez besoin, indiquez votre ville et proposez le moment qui vous convient. Dix personnes du coin reçoivent votre demande. L'une d'elles dit « Je peux ». Vous poursuivez la conversation directement pour préciser le rendez-vous, le geste et l'attention prévue en retour. La carte rassemble les besoins ouverts et les personnes disponibles autour de Nice. Elle permet de repérer ce qui se passe près de chez vous, puis de consulter les profils et les savoir-faire proposés. Vous restez libre de choisir la personne avec laquelle échanger. Une fois le coup de main réalisé, chacun peut confirmer la rencontre et écrire quelques mots sur l'autre personne. Ces preuves racontent des échanges réels, avec des prénoms et des villes, et donnent confiance."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide avance grâce à une réciprocité souple. Vous pouvez demander un coup de main lorsque vous en avez besoin et proposer votre disponibilité une autre fois. Le retour se décide ensemble : un service, un savoir-faire, une attention ou un moment partagé. Cette liberté respecte les possibilités de chacun et met les deux personnes sur un pied d'égalité. À Nice, la relation commence avec un besoin formulé clairement, puis grandit grâce au rendez-vous tenu et à la conversation. Le coup de main devient le prétexte d'une rencontre qui compte au-delà du geste initial. Guardiens organise la mise en relation et rend visibles les disponibilités du coin. Les personnes font le reste, avec leur temps, leurs mots et ce qu'elles souhaitent transmettre."
			}
		],
		faq: [
			{
				q: "Quelles communes autour de Nice apparaissent dans le rayon ?",
				a: "La carte couvre Nice et les communes proches selon leur distance réelle, notamment Saint-Laurent-du-Var, Cagnes-sur-Mer et La Trinité. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Nice ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour de Nice peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Nice ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Nice ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	},
	nantes: {
		slug: "nantes",
		cityName: "Nantes",
		coordinates: {
			lat: 47.2184,
			lng: -1.5536
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Nantes : coups de main | Guardiens",
		metaDescription: "À Nantes, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Nantes, un coup de main à la fois",
		intro: "Nourrir un chat à Chantenay, réceptionner un colis aux Hauts-Pavés ou arroser des plantes à Rezé peut devenir le début d'une vraie rencontre.",
		sections: [
			{
				heading: "Pourquoi cela compte à Nantes",
				body: "À Nantes, la vie de quartier tient une grande place et un besoin simple peut ouvrir une vraie conversation. Nourrir un chat à Chantenay, réceptionner un colis aux Hauts-Pavés ou arroser des plantes du côté de Rezé donne une raison concrète de se rencontrer. Guardiens rend ce contact visible et facile à proposer : chacun exprime ce qui lui serait utile, puis découvre les gens du coin prêts à répondre. Le geste rend service, et il crée surtout un premier lien entre des personnes qui vivent à proximité. La confiance se construit à partir d'un échange clair, choisi et ancré dans le quotidien. À Nantes et autour, chaque coup de main peut devenir le début d'une relation locale qui se prolonge naturellement."
			},
			{
				heading: "Ce qui s'échange à Nantes et autour",
				body: "Les coups de main prennent la forme de la vie ordinaire. À Chantenay, une personne cherche une visite pour son chat. À Doulon, une autre souhaite faire réceptionner un colis. Sur l'Île de Nantes, des plantes attendent un arrosage pendant une absence. On peut aussi proposer de porter un objet, partager un trajet, accompagner une course, expliquer un outil numérique ou transmettre un savoir-faire. Ces demandes sont assez précises pour permettre une réponse simple : la personne qui aide sait ce qui est attendu, celle qui formule son besoin garde la main sur le moment et le cadre. Saint-Herblain, Orvault, Rezé et Vertou appartiennent au même bassin de vie et facilitent ainsi les premières rencontres entre gens du coin."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous décrivez votre besoin avec vos mots, votre ville et le moment souhaité. Dix personnes du coin reçoivent votre demande. L'une d'elles dit « Je peux ». Vous échangez ensuite directement pour convenir du rendez-vous, préciser le geste attendu et choisir l'attention proposée en retour. La carte montre les besoins ouverts et les personnes disponibles autour de Nantes. Vous pouvez parcourir les profils, lire les coups de main proposés et écrire à la personne qui vous semble correspondre. Après la rencontre, chacun peut confirmer que le coup de main a eu lieu et laisser quelques mots sur l'autre personne. Ces retours associent un prénom, une ville et une expérience vécue. Ils rendent l'Entraide concrète pour les membres suivants."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide repose sur une circulation simple : vous recevez aujourd'hui, vous donnez demain, selon vos possibilités. Le retour peut prendre la forme d'un autre service, d'un savoir-faire transmis, d'une attention ou d'un moment partagé. Chacun apporte ce qu'il sait faire et demande ce qui lui serait utile. À Nantes, le lien se construit ainsi à partir de gestes concrets et de rendez-vous choisis. Le coup de main sert de point de départ. La confiance grandit ensuite grâce à la parole tenue, au mot laissé après la rencontre et à la possibilité de se retrouver. Guardiens facilite la mise en relation, puis laisse toute la place à l'échange humain entre les personnes du coin."
			}
		],
		faq: [
			{
				q: "Quelles communes autour de Nantes apparaissent dans le rayon ?",
				a: "La carte couvre Nantes et les communes proches selon leur distance réelle, notamment Rezé, Saint-Herblain, Orvault et Vertou. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Nantes ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour de Nantes peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Nantes ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Nantes ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	},
	"saint-etienne": {
		slug: "saint-etienne",
		cityName: "Saint-Étienne",
		coordinates: {
			lat: 45.4397,
			lng: 4.3872
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Saint-Étienne : coups de main | Guardiens",
		metaDescription: "À Saint-Étienne, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Saint-Étienne, un coup de main à la fois",
		intro: "Nourrir un chat à Bellevue, réceptionner un colis à Châteaucreux ou arroser des plantes à Saint-Priest-en-Jarez peut devenir le début d'une vraie rencontre.",
		sections: [
			{
				heading: "Pourquoi cela compte à Saint-Étienne",
				body: "À Saint-Étienne, les quartiers gardent une forte identité et les habitants se reconnaissent vite. Un besoin concret suffit alors pour créer un contact. Nourrir un chat à Bellevue, réceptionner un colis à Châteaucreux ou arroser des plantes du côté de Saint-Priest-en-Jarez donne une raison claire de faire connaissance. Guardiens met en relation la personne qui exprime son besoin et les gens du coin disponibles pour donner un coup de main. La demande est simple, la réponse reste libre, et la conversation commence autour d'un geste utile. La technologie facilite cette première étape, puis la rencontre prend toute sa place. À Saint-Étienne et autour, un rendez-vous choisi permet d'associer un prénom à un visage et de découvrir une personne disponible près de chez soi."
			},
			{
				heading: "Ce qui s'échange à Saint-Étienne et autour",
				body: "Les échanges commencent avec des besoins faciles à comprendre. À Bellevue, une personne cherche quelqu'un pour passer voir son chat. Au Crêt-de-Roc, une autre souhaite faire réceptionner un colis. À Carnot, quelques plantes attendent de l'eau. Un coup de main peut aussi concerner une course, un meuble à déplacer, un trajet, un outil numérique ou une compétence à partager. Le lieu et le moment donnent un cadre concret à la demande, ce qui permet à une personne disponible de répondre en sachant comment elle sera utile. Saint-Chamond, Firminy, La Ricamarie et Saint-Priest-en-Jarez entrent dans le même mouvement. Le geste apporte une réponse immédiate, tandis que l'échange crée une proximité nouvelle entre gens du coin."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous indiquez votre besoin, votre ville et le moment souhaité. Dix personnes du coin reçoivent votre demande. L'une d'elles dit « Je peux ». Vous convenez ensuite directement du rendez-vous, du geste attendu et de l'attention proposée en retour. La carte présente les besoins ouverts et les personnes disponibles autour de Saint-Étienne. Vous pouvez découvrir les profils, lire les coups de main proposés et contacter la personne qui correspond à votre situation. Chaque étape reste lisible et chaque choix vous appartient. Après la rencontre, vous pouvez confirmer que le coup de main a eu lieu et laisser quelques mots sur l'autre personne. Ces retours associent un prénom, une ville et une expérience vécue, et donnent une image concrète de l'Entraide."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide forme une chaîne de gestes choisis. Vous pouvez recevoir un coup de main lorsque vous en avez besoin, puis offrir votre temps ou votre savoir-faire quand l'occasion se présente. Le retour se construit ensemble et peut prendre plusieurs formes : un service futur, une compétence transmise, une attention ou un moment partagé. Cette souplesse permet à chacun de contribuer selon ses possibilités. À Saint-Étienne, le besoin crée le premier contact, et la rencontre donne ensuite sa valeur à l'échange. Un rendez-vous tenu, quelques mots et une expérience confirmée font grandir la confiance entre les personnes. Guardiens rend les besoins et les disponibilités visibles, tout en laissant les gens du coin décider de leur relation."
			}
		],
		faq: [
			{
				q: "Quelles communes autour de Saint-Étienne apparaissent dans le rayon ?",
				a: "La carte couvre Saint-Étienne et les communes proches selon leur distance réelle, notamment Saint-Chamond, Firminy, Saint-Priest-en-Jarez et La Ricamarie. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Saint-Étienne ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour de Saint-Étienne peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Saint-Étienne ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Saint-Étienne ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	},
	rennes: {
		slug: "rennes",
		cityName: "Rennes",
		coordinates: {
			lat: 48.1173,
			lng: -1.6778
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Rennes : coups de main | Guardiens",
		metaDescription: "À Rennes, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Rennes, un coup de main à la fois",
		intro: "Nourrir un chat près du Thabor, réceptionner un colis à Sainte-Anne ou arroser des plantes à Cesson-Sévigné peut devenir le début d'une vraie rencontre.",
		sections: [
			{
				heading: "Pourquoi cela compte à Rennes",
				body: "À Rennes, les distances restent courtes et la vie de quartier reste animée. Un besoin simple peut donc ouvrir une vraie conversation. Nourrir un chat près du Thabor, réceptionner un colis à Sainte-Anne ou arroser des plantes du côté de Cesson-Sévigné donne une raison concrète de se rencontrer. Guardiens rapproche la personne qui exprime ce qui lui serait utile et les gens du coin prêts à donner un coup de main. Le geste rend service, et il crée surtout un premier contact entre des personnes qui vivent à proximité. Chacun choisit le moment, les conditions et la suite. À Rennes et autour, l'Entraide transforme ainsi le quotidien en occasions de créer des liens durables."
			},
			{
				heading: "Ce qui s'échange à Rennes et autour",
				body: "Les coups de main naissent de situations familières. À Villejean, une personne cherche une visite pour son chat. À Bourg-l'Évêque, une autre souhaite faire réceptionner un colis. À Sainte-Anne, quelques plantes attendent un arrosage pendant une absence. D'autres besoins concernent une course, un carton à porter, un trajet à partager, un appareil à expliquer ou un savoir-faire à transmettre. Chaque demande décrit un geste précis et un moment possible, ce qui rend la réponse facile et confiante. Cesson-Sévigné, Saint-Grégoire, Bruz et Chantepie appartiennent au même bassin de vie et entrent dans le rayon. Le service rendu reste concret, tandis que la rencontre ouvre un espace plus large entre gens du coin."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous décrivez votre besoin avec vos mots, votre ville et le moment souhaité. Dix personnes du coin reçoivent la demande. L'une d'elles dit « Je peux ». Vous échangez ensuite directement pour convenir du rendez-vous, préciser le geste attendu et choisir ce qui sera proposé en retour. La carte rassemble les besoins ouverts et les personnes disponibles autour de Rennes. Vous pouvez parcourir les profils, lire les coups de main proposés et écrire à la personne qui vous semble correspondre. Après le coup de main, chacun peut confirmer la rencontre et laisser un mot sur l'autre personne. Ces retours racontent une expérience humaine, avec un prénom, une ville et une attention partagée."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide repose sur une circulation simple : vous recevez lorsque vous en avez besoin, vous donnez quand l'occasion se présente. Le retour se décide ensemble et peut prendre la forme d'un autre service, d'un savoir-faire transmis, d'une attention ou d'un moment partagé. Chacun apporte ce qu'il sait faire et demande ce qui lui serait utile. À Rennes, cette souplesse crée une relation équilibrée, fondée sur l'accord entre les personnes. Le coup de main sert de point de départ, la confiance grandit grâce à la parole tenue et au mot laissé après la rencontre. Guardiens facilite la mise en relation, puis laisse toute la place à l'échange humain."
			}
		],
		faq: [
			{
				q: "Quelles communes autour de Rennes apparaissent dans le rayon ?",
				a: "La carte couvre Rennes et les communes proches selon leur distance réelle, notamment Cesson-Sévigné, Saint-Grégoire, Bruz et Chantepie. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Rennes ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour de Rennes peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Rennes ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Rennes ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	},
	montpellier: {
		slug: "montpellier",
		cityName: "Montpellier",
		coordinates: {
			lat: 43.6108,
			lng: 3.8767
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Montpellier : coups de main | Guardiens",
		metaDescription: "À Montpellier, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Montpellier, un coup de main à la fois",
		intro: "Nourrir un chat dans l'Écusson, réceptionner un colis aux Beaux-Arts ou arroser des plantes à Castelnau-le-Lez peut devenir le début d'une vraie rencontre.",
		sections: [
			{
				heading: "Pourquoi cela compte à Montpellier",
				body: "À Montpellier, les quartiers se traversent vite et les habitants partagent souvent les mêmes rues. Un besoin concret suffit alors pour créer un contact. Nourrir un chat dans l'Écusson, réceptionner un colis aux Beaux-Arts ou arroser des plantes du côté de Castelnau-le-Lez donne une raison claire d'entrer en conversation. Guardiens relie la personne qui exprime son besoin aux gens du coin disponibles pour donner un coup de main. Le service ouvre l'échange, puis chacun choisit la suite. Quelques messages permettent de convenir d'un rendez-vous et deux personnes qui vivaient à proximité se découvrent enfin. À Montpellier et autour, l'Entraide transforme les gestes ordinaires en occasions de faire connaissance."
			},
			{
				heading: "Ce qui s'échange à Montpellier et autour",
				body: "Les échanges partent de la vie quotidienne. Dans l'Écusson, une personne cherche quelqu'un pour nourrir son chat. À Port-Marianne, une autre souhaite faire réceptionner un colis. Aux Arceaux, des plantes attendent de l'eau pendant une absence. D'autres besoins concernent une course, un objet à déplacer, un trajet partagé, un outil numérique à comprendre ou une compétence à transmettre. Chaque demande reste assez précise pour permettre une réponse simple. Castelnau-le-Lez, Lattes, Juvignac et Pérols appartiennent au même bassin de vie et entrent dans le rayon. Le geste rend service tout de suite, tandis que l'échange crée une proximité nouvelle et une envie possible de se revoir pour un autre coup de main."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous écrivez ce dont vous avez besoin, indiquez votre ville et proposez le moment qui vous convient. Dix personnes du coin reçoivent votre demande. L'une d'elles dit « Je peux ». Vous poursuivez la conversation directement pour préciser le rendez-vous, le geste et l'attention prévue en retour. La carte rassemble les besoins ouverts et les personnes disponibles autour de Montpellier. Elle permet de repérer ce qui se passe près de chez vous, puis de consulter les profils et les savoir-faire proposés. Une fois le coup de main réalisé, chacun peut confirmer la rencontre et écrire quelques mots sur l'autre personne. Ces preuves racontent des échanges réels, avec des prénoms et des villes."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide avance grâce à une réciprocité souple. Vous pouvez demander un coup de main aujourd'hui et proposer votre disponibilité une autre fois. Le retour se construit ensemble : un service futur, une compétence transmise, une attention ou un moment partagé. Cette liberté respecte les possibilités de chacun et place les deux personnes sur un pied d'égalité. À Montpellier, la relation commence avec un besoin formulé clairement, puis grandit avec le rendez-vous tenu et la conversation. Le coup de main devient le prétexte d'une rencontre qui compte au-delà du geste initial. Guardiens organise la mise en relation et rend visibles les disponibilités du coin."
			}
		],
		faq: [
			{
				q: "Quelles communes autour de Montpellier apparaissent dans le rayon ?",
				a: "La carte couvre Montpellier et les communes proches selon leur distance réelle, notamment Castelnau-le-Lez, Lattes, Juvignac et Pérols. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Montpellier ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour de Montpellier peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Montpellier ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Montpellier ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	},
	grenoble: {
		slug: "grenoble",
		cityName: "Grenoble",
		coordinates: {
			lat: 45.1885,
			lng: 5.7245
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Grenoble : coups de main | Guardiens",
		metaDescription: "À Grenoble, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Grenoble, un coup de main à la fois",
		intro: "Nourrir un chat à Championnet, réceptionner un colis à Saint-Bruno ou arroser des plantes à Échirolles peut devenir le début d'une vraie rencontre.",
		sections: [
			{
				heading: "Pourquoi cela compte à Grenoble",
				body: "À Grenoble, la ville se parcourt facilement et les quartiers gardent une vie propre. Un besoin simple peut donc ouvrir une vraie conversation. Nourrir un chat à Championnet, réceptionner un colis à Saint-Bruno ou arroser des plantes du côté d'Échirolles donne une raison concrète de se rencontrer. Guardiens rend ce contact visible et facile à proposer : chacun exprime ce qui lui serait utile, puis découvre les gens du coin prêts à répondre. La confiance se construit à partir d'un échange clair, choisi et ancré dans le quotidien. La technologie reste à sa place, elle rapproche un besoin et une disponibilité. À Grenoble et autour, la rencontre appartient ensuite aux personnes."
			},
			{
				heading: "Ce qui s'échange à Grenoble et autour",
				body: "Les coups de main prennent la forme de la vie ordinaire. À l'Île Verte, une personne cherche une visite pour son chat. À Saint-Bruno, une autre souhaite faire réceptionner un colis. À Championnet, quelques plantes attendent un arrosage pendant une absence. On peut aussi proposer de porter un objet, partager un trajet, accompagner une course, expliquer un outil numérique ou transmettre un savoir-faire. Ces demandes sont assez précises pour permettre une réponse simple et confiante. Échirolles, Saint-Martin-d'Hères, Fontaine et Meylan appartiennent au même bassin de vie et entrent dans le rayon. Le service rendu devient alors une occasion de discuter et de découvrir une personne du coin."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous indiquez votre besoin, votre ville et le moment souhaité. Dix personnes du coin reçoivent votre demande. L'une d'elles dit « Je peux ». Vous échangez ensuite directement pour convenir du rendez-vous, préciser le geste attendu et choisir l'attention proposée en retour. La carte montre les besoins ouverts et les personnes disponibles autour de Grenoble. Vous pouvez parcourir les profils, lire les coups de main proposés et écrire à la personne qui vous semble correspondre. Après la rencontre, chacun peut confirmer que le coup de main a eu lieu et laisser quelques mots sur l'autre personne. Ces retours rendent l'Entraide concrète pour les membres suivants."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide repose sur une circulation simple : vous recevez aujourd'hui, vous donnez demain, selon vos possibilités. Le retour peut prendre la forme d'un autre service, d'un savoir-faire transmis, d'une attention ou d'un moment partagé. Chacun apporte ce qu'il sait faire et demande ce qui lui serait utile. À Grenoble, le lien se construit à partir de gestes concrets et de rendez-vous choisis. Le coup de main sert de point de départ. La confiance grandit ensuite grâce à la parole tenue, au mot laissé après la rencontre et à la possibilité de se retrouver. Guardiens facilite la mise en relation, puis laisse toute la place à l'échange humain."
			}
		],
		faq: [
			{
				q: "Quelles communes autour de Grenoble apparaissent dans le rayon ?",
				a: "La carte couvre Grenoble et les communes proches selon leur distance réelle, notamment Échirolles, Saint-Martin-d'Hères, Fontaine et Meylan. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Grenoble ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour de Grenoble peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Grenoble ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Grenoble ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	},
	bordeaux: {
		slug: "bordeaux",
		cityName: "Bordeaux",
		coordinates: {
			lat: 44.8378,
			lng: -.5792
		},
		radiusKm: 30,
		metaTitle: "Recréer du lien à Bordeaux : coups de main | Guardiens",
		metaDescription: "À Bordeaux, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
		h1: "Recréer du lien à Bordeaux, un coup de main à la fois",
		intro: "Nourrir un chat aux Chartrons, réceptionner un colis à Saint-Michel ou arroser des plantes à Talence peut devenir le début d'une vraie rencontre.",
		sections: [
			{
				heading: "Pourquoi cela compte à Bordeaux",
				body: "À Bordeaux, les quartiers ont chacun leur atmosphère et les habitants se croisent souvent aux mêmes endroits. Un besoin concret suffit pour transformer ces croisements en rencontres. Nourrir un chat aux Chartrons, réceptionner un colis à Saint-Michel ou arroser des plantes du côté de Talence donne une raison claire de faire connaissance. Guardiens met en relation la personne qui exprime son besoin et les gens du coin disponibles pour donner un coup de main. La demande est simple, la réponse reste libre, et la conversation commence autour d'un geste utile. À Bordeaux et autour, un rendez-vous choisi permet d'associer un prénom à un visage et de découvrir une personne disponible près de chez soi."
			},
			{
				heading: "Ce qui s'échange à Bordeaux et autour",
				body: "Les échanges commencent avec des besoins faciles à comprendre. Aux Chartrons, une personne cherche quelqu'un pour passer voir son chat. À Nansouty, une autre souhaite faire réceptionner un colis. À Bacalan, quelques plantes attendent de l'eau pendant une absence. Un coup de main peut aussi concerner une course, un meuble à déplacer, un trajet, un outil numérique ou une compétence à partager. Le lieu et le moment donnent un cadre concret à la demande. Talence, Mérignac, Bègles et Le Bouscat appartiennent au même bassin de vie et entrent dans le rayon. Le geste apporte une réponse immédiate, tandis que l'échange crée une proximité nouvelle entre gens du coin."
			},
			{
				heading: "Comment le coup de main commence",
				body: "Vous décrivez votre besoin avec vos mots, votre ville et le moment souhaité. Dix personnes du coin reçoivent la demande. L'une d'elles dit « Je peux ». Vous convenez ensuite directement du rendez-vous, du geste attendu et de l'attention proposée en retour. La carte présente les besoins ouverts et les personnes disponibles autour de Bordeaux. Vous pouvez découvrir les profils, lire les coups de main proposés et contacter la personne qui correspond à votre situation. Chaque étape reste lisible et chaque choix vous appartient. Après la rencontre, vous pouvez confirmer que le coup de main a eu lieu et laisser quelques mots sur l'autre personne."
			},
			{
				heading: "Une logique d'échange",
				body: "L'Entraide forme une chaîne de gestes choisis. Vous pouvez recevoir un coup de main lorsque vous en avez besoin, puis offrir votre temps ou votre savoir-faire quand l'occasion se présente. Le retour se construit ensemble et peut prendre plusieurs formes : un service futur, une compétence transmise, une attention ou un moment partagé. Cette souplesse permet à chacun de contribuer selon ses possibilités. À Bordeaux, le besoin crée le premier contact, et la rencontre donne ensuite sa valeur à l'échange. Un rendez-vous tenu, quelques mots et une expérience confirmée font grandir la confiance entre les personnes du coin."
			}
		],
		faq: [
			{
				q: "Quelles communes autour de Bordeaux apparaissent dans le rayon ?",
				a: "La carte couvre Bordeaux et les communes proches selon leur distance réelle, notamment Talence, Mérignac, Bègles et Le Bouscat. Les besoins et les personnes sont classés par proximité."
			},
			{
				q: "Que faire lorsque le fil est calme aujourd'hui à Bordeaux ?",
				a: "Décrivez votre besoin. Il reste visible et les personnes disponibles autour de Bordeaux peuvent le découvrir puis dire « Je peux »."
			},
			{
				q: "Qui peut utiliser l'Entraide à Bordeaux ?",
				a: "L'Entraide est ouverte à tous les membres. Vous convenez ensemble d'un service ou d'une attention en retour."
			},
			{
				q: "Quelle différence avec une garde de maison à Bordeaux ?",
				a: "L'Entraide répond à un besoin ponctuel dans la journée. Une garde de maison couvre un séjour de plusieurs jours sur place."
			}
		]
	}
};
var MISSIONS_CITY_SLUGS = Object.keys(MISSIONS_CITIES);
//#endregion
export { MISSIONS_CITIES as n, MISSIONS_CITY_SLUGS as r, EntraideProofs as t };
