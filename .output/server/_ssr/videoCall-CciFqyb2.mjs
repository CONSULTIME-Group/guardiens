//#region node_modules/.nitro/vite/services/ssr/assets/videoCall-CciFqyb2.js
var VIDEO_CALL_DEFAULT_NOTE = "Avec plaisir pour un appel, une vingtaine de minutes.";
var MIN = 6e4;
var DAYS = [
	"dimanche",
	"lundi",
	"mardi",
	"mercredi",
	"jeudi",
	"vendredi",
	"samedi"
];
var MONTHS = [
	"janvier",
	"février",
	"mars",
	"avril",
	"mai",
	"juin",
	"juillet",
	"août",
	"septembre",
	"octobre",
	"novembre",
	"décembre"
];
/** Date et heure à Paris, quel que soit le fuseau de l'appareil. */
function parisParts(at) {
	const f = new Intl.DateTimeFormat("en-GB", {
		timeZone: "Europe/Paris",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		hourCycle: "h23",
		weekday: "short"
	});
	const p = Object.fromEntries(f.formatToParts(at).map((x) => [x.type, x.value]));
	const dow = [
		"Sun",
		"Mon",
		"Tue",
		"Wed",
		"Thu",
		"Fri",
		"Sat"
	].indexOf(String(p.weekday));
	return {
		y: Number(p.year),
		m: Number(p.month),
		d: Number(p.day),
		h: Number(p.hour),
		min: Number(p.minute),
		dow
	};
}
/** Instant correspondant à une date et une heure de Paris. */
function parisDate(y, m, d, h, min = 0) {
	const guess = new Date(Date.UTC(y, m - 1, d, h, min));
	const p = parisParts(guess);
	const offsetMin = (Date.UTC(p.y, p.m - 1, p.d, p.h, p.min) - guess.getTime()) / MIN;
	return /* @__PURE__ */ new Date(guess.getTime() - offsetMin * MIN);
}
function hourLabel(at) {
	const p = parisParts(at);
	return `${p.h} h${p.min ? ` ${String(p.min).padStart(2, "0")}` : ""}`;
}
/** « vendredi 18 décembre à 18 h », comme video_call_when_label en base. */
function whenLabel(at) {
	const p = parisParts(at);
	return `${DAYS[p.dow]} ${p.d} ${MONTHS[p.m - 1]} à ${hourLabel(at)}`;
}
/** « aujourd'hui, 18 h », « demain, 18 h » ou « vendredi 18 décembre, 18 h ». */
function relativeWhen(at, now = /* @__PURE__ */ new Date()) {
	const a = parisParts(at);
	const n = parisParts(now);
	const dayA = Date.UTC(a.y, a.m - 1, a.d);
	const dayN = Date.UTC(n.y, n.m - 1, n.d);
	const diff = Math.round((dayA - dayN) / (1440 * MIN));
	if (diff === 0) return `aujourd'hui, ${hourLabel(at)}`;
	if (diff === 1) return `demain, ${hourLabel(at)}`;
	return `${DAYS[a.dow]} ${a.d} ${MONTHS[a.m - 1]}, ${hourLabel(at)}`;
}
/**
* Moments proposés : « Maintenant », ce soir 19 h (jusqu'à 18 h), demain 18 h,
* samedi 10 h (le prochain samedi qui n'est ni aujourd'hui ni demain).
*/
function slotChips(now = /* @__PURE__ */ new Date()) {
	const p = parisParts(now);
	const chips = [{
		key: "now",
		label: "Maintenant",
		at: null,
		now: true
	}];
	if (p.h < 18) chips.push({
		key: "tonight",
		label: "Ce soir, 19 h",
		at: parisDate(p.y, p.m, p.d, 19)
	});
	const tomorrow = new Date(Date.UTC(p.y, p.m - 1, p.d + 1));
	chips.push({
		key: "tomorrow",
		label: "Demain, 18 h",
		at: parisDate(tomorrow.getUTCFullYear(), tomorrow.getUTCMonth() + 1, tomorrow.getUTCDate(), 18)
	});
	let ahead = (6 - p.dow + 7) % 7;
	if (ahead < 2) ahead += 7;
	const sat = new Date(Date.UTC(p.y, p.m - 1, p.d + ahead));
	chips.push({
		key: "saturday",
		label: "Samedi, 10 h",
		at: parisDate(sat.getUTCFullYear(), sat.getUTCMonth() + 1, sat.getUTCDate(), 10)
	});
	return chips;
}
/** Moment choisi dans « Un autre moment » (champs date et heure de l'appareil, lus comme heure de Paris). */
function customSlot(date, time) {
	const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
	const tm = /^(\d{2}):(\d{2})$/.exec(time);
	if (!dm || !tm) return null;
	return parisDate(Number(dm[1]), Number(dm[2]), Number(dm[3]), Number(tm[1]), Number(tm[2]));
}
/** Même règle que la base : au moins 5 minutes plus tard, au plus 60 jours. */
function slotError(at, now = /* @__PURE__ */ new Date()) {
	if (!at) return "Choisissez un moment.";
	if (at.getTime() < now.getTime() + 5 * MIN) return "Choisissez un moment à venir.";
	if (at.getTime() > now.getTime() + 86400 * MIN) return "Choisissez un moment dans les deux mois.";
	return null;
}
/** Ce que la carte montre au membre qui la lit. */
function callView(call, userId, now = /* @__PURE__ */ new Date()) {
	const slot = new Date(call.slot_at).getTime();
	const t = now.getTime();
	if (call.status === "replaced" || call.status === "rescheduled") return "superseded";
	if (call.status === "declined") return "declined";
	if (call.status === "proposed") {
		if (!(call.is_now ? slot + 30 * MIN > t : slot + call.duration_min * MIN > t)) return "expired";
		return call.invitee_id === userId ? "to_answer" : "waiting";
	}
	if (t > slot + (call.duration_min + 60) * MIN) return "past";
	if (t >= slot - 10 * MIN) return "open";
	return "planned";
}
/** Heure d'ouverture de la salle : 10 minutes avant le créneau. */
function joinOpensAt(call) {
	return /* @__PURE__ */ new Date(new Date(call.slot_at).getTime() - 10 * MIN);
}
/** Bandeau du fil : appel accepté, salle ouverte ou créneau dans les 24 heures. */
function bannerCall(calls, userId, now = /* @__PURE__ */ new Date()) {
	const t = now.getTime();
	return calls.filter((c) => {
		const v = callView(c, userId, now);
		if (v === "open") return true;
		return v === "planned" && new Date(c.slot_at).getTime() - t < 1440 * MIN;
	}).sort((a, b) => new Date(a.slot_at).getTime() - new Date(b.slot_at).getTime())[0] ?? null;
}
/** Messages de propositions remplacées qui suivent une autre proposition remplacée : une seule ligne pour la série. */
function hiddenSupersededMessageIds(messages, calls) {
	const byId = new Map(calls.map((c) => [c.id, c]));
	const hidden = /* @__PURE__ */ new Set();
	let previousSuperseded = false;
	for (const m of messages) {
		const callId = m.metadata?.kind === "video_call" ? m.metadata?.call_id : void 0;
		const call = callId ? byId.get(callId) : void 0;
		const superseded = !!call && (call.status === "replaced" || call.status === "rescheduled");
		if (superseded && previousSuperseded) hidden.add(m.id);
		previousSuperseded = superseded;
	}
	return hidden;
}
/** Fichier d'agenda (.ics) d'un appel accepté. */
function icsContent(call, otherFirstName, origin) {
	const start = new Date(call.slot_at);
	const end = new Date(start.getTime() + call.duration_min * MIN);
	const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
	const link = `${origin}/appel/${call.id}`;
	return [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Guardiens//Appel video//FR",
		"BEGIN:VEVENT",
		`UID:${call.id}@guardiens.fr`,
		`DTSTAMP:${stamp(/* @__PURE__ */ new Date())}`,
		`DTSTART:${stamp(start)}`,
		`DTEND:${stamp(end)}`,
		`SUMMARY:Appel vidéo avec ${otherFirstName} (Guardiens)`,
		`DESCRIPTION:La salle s'ouvre 10 minutes avant : ${link}`,
		`URL:${link}`,
		"END:VEVENT",
		"END:VCALENDAR"
	].join("\r\n");
}
/** Message d'erreur d'une RPC d'appel, en mots du membre. */
function callErrorMessage(message) {
	const m = String(message ?? "");
	if (m.includes("too_many")) return "Vous avez déjà proposé plusieurs appels aujourd'hui dans cette conversation. Écrivez plutôt un message.";
	if (m.includes("bad_slot")) return "Choisissez un moment à venir, dans les deux mois.";
	if (m.includes("expired")) return "Cette proposition est passée. Proposez un autre moment.";
	if (m.includes("already_answered")) return "Cette proposition a déjà reçu une réponse.";
	return "La proposition n'est pas partie. Réessayez dans un instant.";
}
//#endregion
export { customSlot as a, icsContent as c, slotChips as d, slotError as f, callView as i, joinOpensAt as l, bannerCall as n, hiddenSupersededMessageIds as o, whenLabel as p, callErrorMessage as r, hourLabel as s, VIDEO_CALL_DEFAULT_NOTE as t, relativeWhen as u };
