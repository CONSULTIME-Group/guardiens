//#region node_modules/.nitro/vite/services/ssr/assets/whisper-types-DCr9BgeW.js
var WHISPER_PRIORITY = {
	owner_reciprocal_interest: "P0",
	owner_conversation_stagnant: "P0",
	long_absence_return: "P0",
	sitter_popular_sit_context: "P1",
	owner_active_sitter_context: "P1",
	owner_traffic_no_action: "P1",
	sitter_reactive_owner_context: "P2",
	owner_view_trend_up: "P2",
	usage_nudge: "P2",
	community_google_review: "P2",
	cultural_fact: "P3"
};
/**
* Configuration des whispers proactifs actionnables (P0 à P2).
* "low" = filet nouveau (peu bavarde). "talkative" pensé pour un conseil
* possible à chaque changement de page (cooldown court anti-spam).
*/
var FREQUENCY_CONFIG = {
	silent: {
		maxPerSession: 0,
		cooldownMs: Infinity
	},
	low: {
		maxPerSession: 3,
		cooldownMs: 6e5
	},
	balanced: {
		maxPerSession: 5,
		cooldownMs: 15e4
	},
	talkative: {
		maxPerSession: 12,
		cooldownMs: 25e3
	}
};
/**
* Quotas dédiés au compagnon culturel (P3), indépendants du quota général.
* Modèle validé fondateur : le réglage de fréquence est le SEUL levier.
*  - silent    : rien.
*  - low       : pas de timer, déclenchement uniquement contextuel (le filtrage
*                de famille "utile" est appliqué côté RPC via p_frequency='low').
*  - balanced  : cooldown de session de 3 minutes entre deux messages.
*  - talkative : cooldown de session de 1 minute entre deux messages.
* La déduplication de session reste active à tous les niveaux.
*/
var CULTURAL_FACT_LIMITS = {
	silent: {
		maxPerSession: 0,
		cooldownMs: Infinity
	},
	low: {
		maxPerSession: 3,
		cooldownMs: 0
	},
	balanced: {
		maxPerSession: 12,
		cooldownMs: 18e4
	},
	talkative: {
		maxPerSession: 30,
		cooldownMs: 6e4
	}
};
//#endregion
export { FREQUENCY_CONFIG as n, WHISPER_PRIORITY as r, CULTURAL_FACT_LIMITS as t };
