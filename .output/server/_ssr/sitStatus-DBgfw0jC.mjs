//#region node_modules/.nitro/vite/services/ssr/assets/sitStatus-DBgfw0jC.js
/**
* Lot ADM11 (25/10/2026, demande de Jérémie) : sur /admin/listings, la photo de
* couverture et la version en ligne d'une annonce s'ouvrent en un clic depuis la
* ligne. La version en ligne est la page publique /annonces/:id, lisible pour
* les statuts que get_public_sit sert à un visiteur.
*/
var PUBLIC_SIT_STATUSES = [
	"published",
	"confirmed",
	"in_progress",
	"completed",
	"archived"
];
function listingLiveUrl(listing) {
	if (!listing.id || !listing.status) return null;
	return PUBLIC_SIT_STATUSES.includes(listing.status) ? `/annonces/${listing.id}` : null;
}
var Constants = { public: { Enums: {
	activity_level: [
		"calm",
		"moderate",
		"sportive"
	],
	alma_frequency: [
		"silent",
		"low",
		"balanced",
		"talkative"
	],
	alone_duration: [
		"never",
		"2h",
		"6h",
		"all_day"
	],
	analysis_request_status: [
		"new",
		"in_progress",
		"done",
		"archived"
	],
	analysis_request_type: [
		"city",
		"breed",
		"places",
		"pros",
		"other"
	],
	app_role: [
		"admin",
		"moderator",
		"user"
	],
	application_status: [
		"pending",
		"viewed",
		"discussing",
		"accepted",
		"rejected",
		"cancelled"
	],
	community_question_category: [
		"animaux",
		"jardin",
		"maison",
		"garde",
		"autre"
	],
	community_question_status: [
		"open",
		"resolved",
		"closed"
	],
	conversation_context: [
		"sit_application",
		"sitter_inquiry",
		"mission_help",
		"owner_pitch",
		"helper_inquiry"
	],
	gallery_source: ["guardiens", "external"],
	guide_place_category: [
		"dog_park",
		"walk_trail",
		"vet",
		"dog_friendly_cafe",
		"dog_friendly_restaurant",
		"pet_shop",
		"water_point",
		"general_park"
	],
	mission_sit_mode: [
		"at_home",
		"visits",
		"at_helper"
	],
	mission_type_enum: ["besoin", "offre"],
	owner_gallery_category: [
		"home_life",
		"animals_life",
		"garden",
		"neighborhood",
		"seasonal"
	],
	pet_species: [
		"dog",
		"cat",
		"horse",
		"bird",
		"rodent",
		"fish",
		"reptile",
		"farm_animal",
		"nac"
	],
	pro_category: [
		"veterinaire",
		"pet_sitter_pro",
		"educateur",
		"toiletteur",
		"osteopathe",
		"dresseur_sportif",
		"transporteur",
		"photographe"
	],
	pro_doc_type_enum: [
		"diploma_acaced",
		"diploma_other",
		"siret_kbis",
		"insurance_rc_pro",
		"certification",
		"other"
	],
	pro_moderation_status: [
		"pending",
		"approved",
		"rejected"
	],
	pro_pricing_tier: ["standard", "verified"],
	pro_profile_status_enum: [
		"none",
		"pending",
		"verified",
		"rejected",
		"declared"
	],
	pro_verification_status_enum: [
		"pending",
		"auto_approved",
		"auto_rejected",
		"needs_review",
		"approved",
		"rejected"
	],
	property_environment: [
		"city_center",
		"suburban",
		"countryside",
		"mountain",
		"seaside",
		"forest"
	],
	property_type: [
		"apartment",
		"house",
		"farm",
		"chalet",
		"other"
	],
	sit_status: [
		"draft",
		"published",
		"confirmed",
		"in_progress",
		"completed",
		"cancelled",
		"archived",
		"expired"
	],
	small_mission_category: [
		"animals",
		"garden",
		"house",
		"skills",
		"errand",
		"transport",
		"company",
		"other",
		"projet"
	],
	small_mission_response_status: [
		"pending",
		"accepted",
		"declined",
		"withdrawn"
	],
	small_mission_status: [
		"open",
		"in_progress",
		"completed",
		"cancelled"
	],
	subscription_plan: [
		"free_launch",
		"founder_free",
		"annual_sitter",
		"owner_free",
		"monthly",
		"one_shot",
		"prorata",
		"annuel"
	],
	subscription_status: [
		"active",
		"expired",
		"cancelled",
		"trial",
		"past_due"
	],
	user_role: [
		"owner",
		"sitter",
		"both"
	],
	verification_status: [
		"pending",
		"verified",
		"rejected"
	],
	walk_duration: [
		"none",
		"30min",
		"1h",
		"2h_plus"
	]
} } };
/**
* Liste de repli explicite. Elle ne sert QUE si l'enum de la base devient
* illisible au runtime : sans elle, un filtre renverrait un tableau vide et
* l'écran admin n'afficherait plus aucune garde.
*/
var SIT_STATUS_FALLBACK = [
	"draft",
	"published",
	"confirmed",
	"in_progress",
	"completed",
	"cancelled",
	"archived",
	"expired"
];
/**
* Liste canonique des statuts de garde, lue directement depuis l'enum de la base.
* Ne jamais recopier cette liste à la main : tout statut ajouté en base doit
* apparaître ici automatiquement.
*/
var SIT_STATUSES = Constants?.public?.Enums?.sit_status ?? [];
/** Libellés admin, un par statut existant. Vouvoiement, pas d'emoji. */
var SIT_STATUS_LABELS = {
	draft: {
		label: "Brouillon",
		variant: "outline"
	},
	published: {
		label: "En ligne",
		variant: "default"
	},
	confirmed: {
		label: "Confirmée",
		variant: "secondary"
	},
	in_progress: {
		label: "En cours",
		variant: "default"
	},
	completed: {
		label: "Terminée",
		variant: "secondary"
	},
	cancelled: {
		label: "Annulée",
		variant: "outline"
	},
	archived: {
		label: "Archivée",
		variant: "secondary"
	},
	expired: {
		label: "Expirée",
		variant: "outline"
	}
};
/** Libellés courts pour les compteurs et tableaux de bord. */
var SIT_STATUS_SHORT_LABELS = {
	draft: "Brouillons",
	published: "Publiées",
	confirmed: "Confirmées",
	in_progress: "En cours",
	completed: "Terminées",
	cancelled: "Annulées",
	archived: "Archivées",
	expired: "Expirées"
};
/**
* Source de vérité effective. Si l'enum de la base est vide ou illisible au
* runtime, on retombe sur la liste de repli et on signale l'anomalie, plutôt
* que de renvoyer un tableau vide qui masquerait toutes les gardes.
*/
var canonicalSitStatuses = () => {
	if (SIT_STATUSES.length > 0) return [...SIT_STATUSES];
	console.error("sitStatus : l'enum sit_status est vide au runtime, repli sur la liste de secours.");
	return [...SIT_STATUS_FALLBACK];
};
var isSitStatus = (value) => typeof value === "string" && canonicalSitStatuses().includes(value);
/**
* Un statut non reconnu n'emprunte jamais l'identité d'un autre statut :
* on affiche la valeur brute pour qu'elle saute aux yeux.
*/
var resolveSitStatusBadge = (status) => {
	if (isSitStatus(status)) return SIT_STATUS_LABELS[status];
	return {
		label: `Statut inconnu : ${typeof status === "string" && status.trim() ? status : "non renseigné"}`,
		variant: "destructive"
	};
};
//#endregion
export { resolveSitStatusBadge as a, listingLiveUrl as i, canonicalSitStatuses as n, isSitStatus as r, SIT_STATUS_SHORT_LABELS as t };
