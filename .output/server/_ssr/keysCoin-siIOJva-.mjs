//#region node_modules/.nitro/vite/services/ssr/assets/keysCoin-siIOJva-.js
var COIN_COLUMNS = "guide_slug,city,region,window_from,window_to,gardes,coups_de_main,sorties,balades,questions,nouveaux,gestes,season_start,season_target,season_done,season_reached";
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
function parts(iso) {
	const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
	if (!m) return null;
	return {
		y: Number(m[1]),
		m: Number(m[2]),
		d: Number(m[3])
	};
}
function dayLabel(p, withYear) {
	return `${p.d === 1 ? "1er" : String(p.d)} ${MONTHS[p.m - 1]}${withYear ? ` ${p.y}` : ""}`;
}
/** « du 10 septembre au 9 décembre 2026 » (l'année du début seulement si elle diffère). */
function coinDateLine(from, to) {
	const a = parts(from);
	const b = parts(to);
	if (!a || !b) return "";
	return `du ${dayLabel(a, a.y !== b.y)} au ${dayLabel(b, true)}`;
}
/** Nom de la saison : « hiver 2026-2027 », « printemps 2027 ». */
function seasonName(seasonStart) {
	const p = parts(seasonStart);
	if (!p) return "";
	if (p.m === 12) return `hiver ${p.y}-${p.y + 1}`;
	if (p.m === 3) return `printemps ${p.y}`;
	if (p.m === 6) return `été ${p.y}`;
	return `automne ${p.y}`;
}
/** Cachet court de la saison : « HIVER 26-27 », « ÉTÉ 27 ». */
function seasonPostmark(seasonStart) {
	const p = parts(seasonStart);
	if (!p) return "";
	const yy = (y) => String(y).slice(2);
	const name = seasonName(seasonStart).split(" ")[0].toUpperCase();
	return p.m === 12 ? `${name} ${yy(p.y)}-${yy(p.y + 1)}` : `${name} ${yy(p.y)}`;
}
var plural = (n, one, many) => n > 1 ? many : one;
/** Chiffres à afficher, dans l'ordre de la maquette, sans les zéros. */
function coinFigures(s) {
	return [
		{
			key: "gardes",
			n: s.gardes,
			label: plural(s.gardes, "garde", "gardes")
		},
		{
			key: "coups_de_main",
			n: s.coups_de_main,
			label: plural(s.coups_de_main, "coup de main", "coups de main")
		},
		{
			key: "sorties",
			n: s.sorties,
			label: plural(s.sorties, "sortie", "sorties")
		},
		{
			key: "balades",
			n: s.balades,
			label: plural(s.balades, "balade", "balades")
		},
		{
			key: "questions",
			n: s.questions,
			label: plural(s.questions, "question", "questions")
		},
		{
			key: "nouveaux",
			n: s.nouveaux,
			label: plural(s.nouveaux, "nouveau membre", "nouveaux membres")
		}
	].filter((f) => f.n > 0);
}
function coinShown(s) {
	return !!s && s.gestes >= 3;
}
/** Phrase lue par les robots et les lecteurs d'écran, datée. */
function coinSentence(s) {
	const figs = coinFigures(s).map((f) => `${f.n} ${f.label}`);
	const list = figs.length > 1 ? `${figs.slice(0, -1).join(", ")} et ${figs[figs.length - 1]}` : figs[0] ?? "";
	return `${coinDateLine(s.window_from, s.window_to).replace(/^du/, "Du")}, à 15 km de ${s.city} : ${list}.`;
}
var SEASON_ARTICLE = {
	hiver: {
		le: "l'hiver",
		du: "de l'hiver"
	},
	printemps: {
		le: "le printemps",
		du: "du printemps"
	},
	été: {
		le: "l'été",
		du: "de l'été"
	},
	automne: {
		le: "l'automne",
		du: "de l'automne"
	}
};
function seasonTitle(s) {
	return `Objectif ${(SEASON_ARTICLE[seasonName(s.season_start).split(" ")[0]] ?? SEASON_ARTICLE.hiver).du} : ${s.season_target} gestes à plusieurs`;
}
var SEASON_HOW = "Une annonce, un coup de main, une sortie ou une balade à moins de 15 km : un cercle se remplit. Objectif atteint : 20 points et le timbre de la saison pour chaque membre qui a participé.";
/** Phrase en italique sous les cercles. */
function seasonWhisper(s) {
	const season = seasonName(s.season_start).split(" ")[0];
	const art = SEASON_ARTICLE[season] ?? SEASON_ARTICLE.hiver;
	if (s.season_reached || s.season_done >= s.season_target) return `Le coin de ${s.city} a fait son ${season}.`;
	if (s.season_done === 0) return `Le premier geste ${art.du} attend quelqu'un.`;
	const left = s.season_target - s.season_done;
	return `Encore ${left} ${plural(left, "geste", "gestes")} pour boucler ${art.le}.`;
}
function seasonCircles(target, done) {
	if (target > 12 || target <= 0) return null;
	return {
		total: target,
		filled: Math.max(0, Math.min(done, target))
	};
}
function shareWalkHref(guideSlug) {
	return `/balades/partager?ville=${encodeURIComponent(guideSlug)}`;
}
var PROPOSE_OUTING_HREF = "/sorties/proposer";
//#endregion
export { coinFigures as a, seasonCircles as c, seasonTitle as d, seasonWhisper as f, coinDateLine as i, seasonName as l, PROPOSE_OUTING_HREF as n, coinSentence as o, shareWalkHref as p, SEASON_HOW as r, coinShown as s, COIN_COLUMNS as t, seasonPostmark as u };
