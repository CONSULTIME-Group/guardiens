import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as getOptimizedImageUrl } from "./imageOptim-C27gM3Ui.mjs";
import { r as interpolatePlaceholders } from "./contentPlaceholders-CMeAO4IH.mjs";
import { t as g } from "../_libs/marked.mjs";
import { t as purify_default } from "../_libs/dompurify.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ArticleRenderer-YlwGpx8z.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Assainissement du HTML injecte (articles, pages ville).
* Navigateur : DOMPurify, comme avant. Serveur (lot SSR-B) : la liste blanche de
* src/lib/ssr/sanitize.server.ts, deposee par src/server.ts. Sans assainisseur serveur
* disponible, rien n'est rendu plutot que du HTML non verifie.
*/
function sanitizeHtml(html, config) {
	if (typeof window === "undefined") {
		const onServer = globalThis.__guardiensSanitize;
		return onServer ? onServer(html) : "";
	}
	return config ? purify_default.sanitize(html, config) : purify_default.sanitize(html);
}
/**
* Lot ART2 (29/11/2026) : directive :::telechargement des articles du journal.
*
* Syntaxe dans le markdown d'un article :
*
*   :::telechargement
*   - [Livret « Ma maison, mode d'emploi », à remplir (Word, 3 pages)](/telechargements/livret-maison-guardiens.docx)
*   - [Checklist de départ, à imprimer (PDF, 1 page)](/telechargements/checklist-depart-guardiens.pdf)
*   Une phrase facultative qui dit à quoi sert le modèle.
*   :::
*
* Chaque lien vers /telechargements/ devient une carte (format, titre, détails,
* bouton « Télécharger ») ; les autres lignes forment la note sous les cartes.
* La parenthèse finale du libellé donne les détails (« Word, 3 pages »).
* Un bloc sans lien vers /telechargements/ est rendu tel quel, sans carte.
*/
var FORMAT_LABEL = {
	pdf: "PDF",
	docx: "Word",
	odt: "Word"
};
var LINK_LINE = /^(?:[-*]\s+)?\[([^\]]+)\]\((\/telechargements\/[a-z0-9-]+\.(pdf|docx|odt))\)\s*$/i;
function escapeHtml$1(text) {
	return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function stripInlineMarkdown(text) {
	return text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/(^|\s)\*(.+?)\*(?=\s|$)/g, "$1$2");
}
/** La carte dit déjà « Gratuit, sans inscription » : la note ne le répète pas. */
function withoutFreeMention(note) {
	const rest = note.replace(/^Gratuit(?:e|s|es)?,\s*sans inscription\s*[.:]\s*/i, "").trim();
	return rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : "";
}
function downloadItemHtml(label, href, ext) {
	const format = FORMAT_LABEL[ext.toLowerCase()] ?? ext.toUpperCase();
	const parts = label.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
	const title = (parts ? parts[1] : label).trim();
	const details = parts ? parts[2].trim() : format;
	return `<a class="article-download-item" href="${href}" download data-download-file="${escapeHtml$1(href.split("/").pop() ?? "")}"><span class="article-download-badge">${format}</span><span class="article-download-text"><span class="article-download-title">${escapeHtml$1(title)}</span><span class="article-download-meta">${escapeHtml$1(details)} · Gratuit, sans inscription</span></span><span class="article-download-cta">Télécharger</span></a>`;
}
function transformDownloadBlocks(markdown) {
	return markdown.replace(/:::telechargement[ \t]*\n([\s\S]*?):::/g, (whole, inner) => {
		const items = [];
		const notes = [];
		for (const raw of inner.split("\n")) {
			const line = raw.trim();
			if (!line) continue;
			const link = line.match(LINK_LINE);
			if (link) items.push(downloadItemHtml(link[1], link[2], link[3]));
			else notes.push(escapeHtml$1(stripInlineMarkdown(line)));
		}
		if (!items.length) return inner;
		const label = items.length > 1 ? "Modèles gratuits à télécharger" : "Modèle gratuit à télécharger";
		const noteText = withoutFreeMention(notes.join(" "));
		const note = noteText ? `<p class="article-download-note">${noteText}</p>` : "";
		return `\n<div class="article-download-block"><p class="article-download-label">${label}</p>${items.join("")}${note}</div>\n`;
	});
}
var SUITS = {
	"♠": {
		key: "s",
		name: "pique",
		red: false
	},
	"♣": {
		key: "c",
		name: "trèfle",
		red: false
	},
	"♥": {
		key: "h",
		name: "cœur",
		red: true
	},
	"♦": {
		key: "d",
		name: "carreau",
		red: true
	},
	s: {
		key: "s",
		name: "pique",
		red: false
	},
	c: {
		key: "c",
		name: "trèfle",
		red: false
	},
	h: {
		key: "h",
		name: "cœur",
		red: true
	},
	d: {
		key: "d",
		name: "carreau",
		red: true
	}
};
var RANK_NAMES = {
	A: "as",
	K: "roi",
	Q: "dame",
	J: "valet",
	"10": "dix",
	"9": "neuf",
	"8": "huit",
	"7": "sept",
	"6": "six",
	"5": "cinq",
	"4": "quatre",
	"3": "trois",
	"2": "deux"
};
var escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function parseCard(token) {
	let t = token.trim();
	const dim = t.startsWith("~");
	if (dim) t = t.slice(1);
	if (t === "?") return {
		rank: "?",
		suit: null,
		hidden: true,
		dim,
		label: "carte cachée"
	};
	const m = t.match(/^(10|[2-9AKQJ])([♠♣♥♦shdc])$/);
	if (!m) return null;
	const suit = SUITS[m[2]];
	return {
		rank: m[1],
		suit,
		hidden: false,
		dim,
		label: `${RANK_NAMES[m[1]]} de ${suit.name}`
	};
}
/** Symboles des couleurs, dessinés dans une boîte de 20 x 20. */
function suitShape(key) {
	switch (key) {
		case "h": return "<path d=\"M10 18.5C3 13 0.5 8.5 3.2 4.2 5.6 0.8 9.2 1.6 10 5.4 10.8 1.6 14.4 0.8 16.8 4.2 19.5 8.5 17 13 10 18.5Z\"/>";
		case "d": return "<path d=\"M10 0.8 18 10 10 19.2 2 10Z\"/>";
		case "s": return "<path d=\"M10 0.8C10 0.8 1 8 1.8 13 2.5 17 7.6 16.8 9 13.6 9 16.2 8.4 18 6.8 19.2H13.2C11.6 18 11 16.2 11 13.6 12.4 16.8 17.5 17 18.2 13 19 8 10 0.8 10 0.8Z\"/>";
		default: return "<circle cx=\"10\" cy=\"5.6\" r=\"4.3\"/><circle cx=\"5\" cy=\"11.8\" r=\"4.3\"/><circle cx=\"15\" cy=\"11.8\" r=\"4.3\"/><path d=\"M9 12 7.8 19.2H12.2L11 12Z\"/>";
	}
}
function pip(key, cx, cy, size, flip) {
	const s = size / 20;
	return `<g transform="${flip ? `rotate(180 ${cx} ${cy}) ` : ""}translate(${(cx - size / 2).toFixed(2)} ${(cy - size / 2).toFixed(2)}) scale(${s.toFixed(3)})">${suitShape(key)}</g>`;
}
var COL = {
	l: 22,
	c: 35,
	r: 48
};
var ROW4 = [
	26,
	41.7,
	56.3,
	72
];
/** Positions des symboles au centre d'une carte numérotée, comme sur un vrai jeu. */
function pipLayout(rank) {
	const mid = 49;
	switch (rank) {
		case "2": return [[COL.c, 26], [COL.c, 72]];
		case "3": return [
			[COL.c, 26],
			[COL.c, mid],
			[COL.c, 72]
		];
		case "4": return [
			[COL.l, 26],
			[COL.r, 26],
			[COL.l, 72],
			[COL.r, 72]
		];
		case "5": return [
			[COL.l, 26],
			[COL.r, 26],
			[COL.c, mid],
			[COL.l, 72],
			[COL.r, 72]
		];
		case "6": return [
			[COL.l, 26],
			[COL.r, 26],
			[COL.l, mid],
			[COL.r, mid],
			[COL.l, 72],
			[COL.r, 72]
		];
		case "7": return [
			[COL.l, 26],
			[COL.r, 26],
			[COL.c, 37.5],
			[COL.l, mid],
			[COL.r, mid],
			[COL.l, 72],
			[COL.r, 72]
		];
		case "8": return [
			[COL.l, 26],
			[COL.r, 26],
			[COL.c, 37.5],
			[COL.l, mid],
			[COL.r, mid],
			[COL.c, 60.5],
			[COL.l, 72],
			[COL.r, 72]
		];
		case "9": return [...ROW4.flatMap((y) => [[COL.l, y], [COL.r, y]]), [COL.c, mid]];
		default: return [
			...ROW4.flatMap((y) => [[COL.l, y], [COL.r, y]]),
			[COL.c, 33.8],
			[COL.c, 64.2]
		];
	}
}
function cardFaceSvg(card) {
	const key = card.suit.key;
	const rank = card.rank;
	const small = (flip) => {
		const x = 11;
		return `<g${flip ? " transform=\"rotate(180 35 49)\"" : ""}><text x="${x}" y="17" text-anchor="middle" font-size="${rank === "10" ? 13 : 15}" font-weight="700" font-family="Georgia,'Times New Roman',serif" class="article-card-ink">${rank}</text>${pip(key, x, 25, 9, false)}</g>`;
	};
	let center;
	if (rank === "A") center = pip(key, 35, 49, 30, false);
	else if (rank === "J" || rank === "Q" || rank === "K") center = `<rect x="19" y="28" width="32" height="42" rx="3" class="article-card-frame" fill="none" stroke-width="1.4"/><text x="35" y="58" text-anchor="middle" font-size="26" font-weight="700" font-family="Georgia,'Times New Roman',serif" class="article-card-ink">${rank}</text>${pip(key, 25.5, 35, 8, false)}${pip(key, 44.5, 63, 8, true)}`;
	else {
		const mid = 49;
		center = pipLayout(rank).map(([x, y]) => pip(key, x, y, Number(rank) >= 7 ? 10.5 : 13, y > mid)).join("");
	}
	return `<svg class="article-card-svg" viewBox="0 0 70 98" aria-hidden="true" focusable="false"><rect x="1" y="1" width="68" height="96" rx="7" class="article-card-bg"/>${small(false)}${small(true)}${center}</svg>`;
}
function cardHtml(card) {
	const dim = card.dim ? " article-card-dim" : "";
	if (card.hidden) return `<span class="article-card article-card-hidden${dim}" aria-hidden="true"><svg class="article-card-svg" viewBox="0 0 70 98" aria-hidden="true" focusable="false"><rect x="1" y="1" width="68" height="96" rx="7" class="article-card-bg"/><rect x="7" y="7" width="56" height="84" rx="4" class="article-card-back"/></svg></span>`;
	return `<span class="article-card${card.suit.red ? " article-card-red" : ""}${dim}" aria-hidden="true">${cardFaceSvg(card)}</span>`;
}
function barHtml(percent) {
	return `<svg class="article-cards-bar" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect width="100" height="6" rx="3" class="article-cards-bar-track"/><rect width="${Math.max(0, Math.min(100, percent))}" height="6" rx="3" class="article-cards-bar-fill"/></svg>`;
}
/** Transforme chaque bloc :::cartes en rangées de cartes. Un bloc sans carte valide est laissé tel quel. */
function transformCardBlocks(content) {
	return content.replace(/:::cartes\s*\n([\s\S]*?):::/g, (match, inner) => {
		const rows = [];
		for (const raw of inner.split("\n")) {
			const line = raw.trim();
			if (!line) continue;
			const parts = line.split("|").map((p) => p.trim());
			const title = parts[0] ?? "";
			const tokens = (parts[1] ?? "").split(/\s+/).filter(Boolean);
			const cards = tokens.map(parseCard);
			if (!title || !tokens.length || cards.some((c) => c === null)) continue;
			const valid = cards;
			const spoken = valid.map((c) => c.label).join(", ");
			const note = parts[2] ? `<span class="article-cards-note">${escapeHtml(parts[2])}</span>` : "";
			const percent = parts[3] && /^\d{1,3}$/.test(parts[3]) ? barHtml(Number(parts[3])) : "";
			rows.push(`<div class="article-cards-row"><div class="article-cards-text"><span class="article-cards-title">${escapeHtml(title)}</span>${note}${percent}</div><div class="article-cards-hand" role="img" aria-label="${escapeHtml(spoken)}">${valid.map(cardHtml).join("")}</div></div>`);
		}
		if (!rows.length) return match;
		return `<div class="article-cards">${rows.join("")}</div>`;
	});
}
function textOf(html) {
	return html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}
function escapeAttr(value) {
	return value.replace(/&(?!(?:[a-z]+|#\d+|#x[0-9a-f]+);)/gi, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function labelTableForCards(table) {
	const thead = table.match(/<thead[\s\S]*?<\/thead>/i);
	if (!thead) return {
		html: table,
		cards: false
	};
	const labels = [...thead[0].matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)].map((m) => textOf(m[1]));
	if (labels.length < 2 || labels.length > 4) return {
		html: table,
		cards: false
	};
	return {
		html: table.replace(/<tbody[\s\S]*?<\/tbody>/i, (body) => body.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi, (row) => {
			let column = 0;
			return row.replace(/<td\b([^>]*)>/gi, (cell, attrs) => {
				const label = labels[column++];
				return label ? `<td${attrs} data-label="${escapeAttr(label)}">` : cell;
			});
		})),
		cards: true
	};
}
/**
* Lot ART2 (29/11/2026) : un tableau clé et valeur s'écrit en Markdown avec un
* en-tête vide (« | | | »), seule façon d'avoir un tableau sans titres de
* colonnes. L'en-tête vide rendait une bande grise sans texte : il est retiré
* et le tableau porte la classe article-table-keyvalue (première colonne en
* libellé).
*/
function dropEmptyTableHead(table) {
	const thead = table.match(/<thead[\s\S]*?<\/thead>/i);
	if (!thead) return table;
	const cells = [...thead[0].matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)].map((m) => textOf(m[1]));
	if (!cells.length || cells.some((c) => c.length > 0)) return table;
	return table.replace(thead[0], "").replace(/<table\b([^>]*)>/i, (_m, attrs) => `<table${attrs} class="article-table-keyvalue">`);
}
var SB = "https://erhccyqevdyevpyctsjj.supabase.co/storage/v1/object/public/property-photos/articles-inline";
var ARTICLE_IMAGES = {
	"/images/parc-tete-dor-chiens-lyon.jpg": `${SB}/parc-tete-dor-chiens-lyon.webp`,
	"/images/golden-retriever-tete-dor-lyon.jpg": `${SB}/golden-retriever-tete-dor-lyon.webp`,
	"/images/parc-parilly-labrador-lyon.jpg": `${SB}/parc-parilly-labrador-lyon.webp`,
	"/images/grenoble-confiance-cafe.jpg": `${SB}/grenoble-confiance-cafe.webp`,
	"/images/border-collie-feyssine-lyon.jpg": `${SB}/border-collie-feyssine-lyon.webp`,
	"/images/lyon-confiance-cafe.jpg": `${SB}/lyon-confiance-cafe.webp`,
	"/images/boom-petsitting-confluence-lyon.jpg": `${SB}/boom-petsitting-confluence-lyon.webp`,
	"/images/golden-retriever-interieur-vieux-lyon.jpg": `${SB}/golden-retriever-interieur-vieux-lyon.webp`,
	"/images/villa-ouest-lyonnais-vide.jpg": `${SB}/villa-ouest-lyonnais-vide.webp`,
	"/images/berger-australien-feyssine-lyon.jpg": `${SB}/berger-australien-feyssine-lyon.webp`,
	"/images/saint-etienne-confiance-cafe.jpg": `${SB}/saint-etienne-confiance-cafe.webp`,
	"/images/garde-animaux-croix-rousse-lyon.jpg": `${SB}/garde-animaux-croix-rousse-lyon.webp`,
	"/images/lyon-hero-quais.jpg": `${SB}/lyon-hero-quais.webp`,
	"/images/lyon-chat-fenetre.jpg": `${SB}/lyon-chat-fenetre.webp`,
	"/images/venissieux-parilly-chat.jpg": `${SB}/venissieux-parilly-chat.webp`,
	"/images/chambery-elephants-chien.jpg": `${SB}/chambery-elephants-chien.webp`,
	"/images/saint-etienne-parc-chien.jpg": `${SB}/saint-etienne-parc-chien.webp`,
	"/images/golden-retriever-quais-lyon.jpg": `${SB}/golden-retriever-quais-lyon.webp`,
	"/images/valence-chat-drome.jpg": `${SB}/valence-chat-drome.webp`,
	"/images/garde-animaux-appartement-lyon.jpg": `${SB}/garde-animaux-appartement-lyon.webp`,
	"/images/valence-confiance-cafe.jpg": `${SB}/valence-confiance-cafe.webp`,
	"/images/berger-australien-interieur-lyon.jpg": `${SB}/berger-australien-interieur-lyon.webp`,
	"/images/gardien-bellecour-lyon.jpg": `${SB}/gardien-bellecour-lyon.webp`,
	"/images/clermont-jaude-chien.jpg": `${SB}/clermont-jaude-chien.webp`,
	"/images/boom-petsitting-homeoffice-lyon.jpg": `${SB}/boom-petsitting-homeoffice-lyon.webp`,
	"/images/valence-parc-chien.jpg": `${SB}/valence-parc-chien.webp`,
	"/images/villeurbanne-gratteciel-chien.jpg": `${SB}/villeurbanne-gratteciel-chien.webp`,
	"/images/grenoble-bastille-chien.jpg": `${SB}/grenoble-bastille-chien.webp`,
	"/images/grenoble-chat-chartreuse.jpg": `${SB}/grenoble-chat-chartreuse.webp`,
	"/images/saint-etienne-chat-forez.jpg": `${SB}/saint-etienne-chat-forez.webp`,
	"/images/chambery-chat-bauges.jpg": `${SB}/chambery-chat-bauges.webp`,
	"/images/chambery-confiance-rue.jpg": `${SB}/chambery-confiance-rue.webp`,
	"/images/aix-les-bains-villa-lac.jpg": `${SB}/aix-les-bains-villa-lac.webp`,
	"/images/border-collie-interieur-croix-rousse.jpg": `${SB}/border-collie-interieur-croix-rousse.webp`,
	"/images/bouledogue-francais-vieux-lyon.jpg": `${SB}/bouledogue-francais-vieux-lyon.webp`,
	"/images/bouledogue-francais-interieur-lyon6.jpg": `${SB}/bouledogue-francais-interieur-lyon6.webp`,
	"/images/fondateurs-guardiens-quais-lyon.jpg": `${SB}/fondateurs-guardiens-quais-lyon.webp`,
	"/images/profil-gardien-laptop-lyon.jpg": `${SB}/profil-gardien-laptop-lyon.webp`,
	"/images/gardien-teletravail-ouest-lyon.jpg": `${SB}/gardien-teletravail-ouest-lyon.webp`,
	"/images/pension-chien-alternatives-cover.jpg": `${SB}/pension-chien-alternatives-cover.webp`,
	"/images/garde-animal-hospitalisation-cover.jpg": `${SB}/garde-animal-hospitalisation-cover.webp`,
	"/images/garde-chat-domicile-lyon.jpg": `${SB}/garde-chat-domicile-lyon.webp`,
	"/images/garde-chat-presquile-lyon.jpg": `${SB}/garde-chat-presquile-lyon.webp`,
	"/images/s-absenter-animal-guide-cover.jpg": `${SB}/s-absenter-animal-guide-cover.webp`
};
function resolveImagePath(path) {
	return ARTICLE_IMAGES[path] || path;
}
function resolveArticleImages(html) {
	return html.replace(/src="(\/images\/[^"]+)"/g, (match, path) => {
		const resolved = ARTICLE_IMAGES[path];
		if (!resolved) return match;
		return `src="${getOptimizedImageUrl(resolved, 800, 75)}"`;
	});
}
var CTA_DEFAUT = {
	midText: "Vous êtes propriétaire d'animaux ou vous aimez les animaux ?",
	midPrimary: {
		label: "Rejoindre la communauté",
		href: "/inscription?role=owner",
		role: "owner"
	},
	midSecondary: {
		label: "Devenir gardien",
		href: "/inscription?role=sitter",
		role: "sitter"
	},
	endHeading: "Prêt à rejoindre la communauté ?",
	endText: "Créez votre profil et rejoignez les gardiens de votre secteur.",
	endPrimary: {
		label: "Créer mon profil propriétaire",
		href: "/inscription?role=owner",
		role: "owner"
	},
	endSecondary: {
		label: "Devenir gardien",
		href: "/inscription?role=sitter",
		role: "sitter"
	}
};
/**
* Le rôle "projet" est volontairement hors de la liste traitée par
* adaptEndCTAsForRole : ces libellés survivent tels quels, y compris pour
* une personne connectée, parce qu'ils portent le sujet de l'article.
*/
var EXPAT_OWNER_ARTICLE_SLUG = "expat-proprietaire-faire-garder-maison-etranger";
var REUNION_OWNER_ARTICLE_SLUG = "garde-kaz-house-sitting-la-reunion";
var TAHITI_OWNER_ARTICLE_SLUG = "garde-maison-animaux-tahiti";
var CALEDONIE_OWNER_ARTICLE_SLUG = "garde-maison-animaux-nouvelle-caledonie";
var PENSION_OWNER_ARTICLE_SLUG = "pension-chien-alternatives-guide";
var LONG_STAY_OWNER_ARTICLE_SLUG = "vacances-longues-garde-animal-2-semaines";
var CHOOSING_OWNER_ARTICLE_SLUG = "choisir-gardien-bons-criteres";
var NO_PETS_OWNER_ARTICLE_SLUG = "garder-une-maison-ce-n-est-pas-garder-un-animal";
var LISTING_OWNER_ARTICLE_SLUG = "rediger-bonne-annonce-house-sitting";
var PREPARATION_OWNER_ARTICLE_SLUG = "preparer-maison-avant-garde";
var CHRISTMAS_OWNER_ARTICLE_SLUG = "house-sitting-noel-fetes-fin-annee";
var WEEKEND_OWNER_ARTICLE_SLUG = "house-sitting-week-end-court-sejour-aura";
var WINTER_OWNER_ARTICLE_SLUG = "house-sitting-hiver-montagne-savoie";
var GARDEN_OWNER_ARTICLE_SLUG = "entretenir-jardin-pendant-absence";
var PLANTS_OWNER_ARTICLE_SLUG = "arroser-plantes-pendant-vacances-guide";
var SECURITY_OWNER_ARTICLE_SLUG = "securiser-maison-absence-prolongee";
var FRANCE_EXPAT_OWNER_ARTICLE_SLUG = "francais-etranger-garde-maison-france";
var RECIPROCAL_OWNER_ARTICLE_SLUG = "echange-reciproque-garde-maison-expatries";
var DOG_OWNER_ARTICLE_SLUG = "garde-chien-faire-garder-son-chien";
var CAT_OWNER_ARTICLE_SLUG = "garde-chat-domicile-house-sitting";
var TRUST_OWNER_ARTICLE_SLUG = "securite-confiance-house-sitting";
var AGREEMENT_OWNER_ARTICLE_SLUG = "commodat-garde-guardiens";
var INCIDENT_OWNER_ARTICLE_SLUG = "gerer-imprevu-pendant-garde";
var HOSPITAL_OWNER_ARTICLE_SLUG = "faire-garder-animal-pendant-hospitalisation";
var PREPARATION_ONLY_OWNER_ARTICLE_SLUGS = /* @__PURE__ */ new Set([
	INCIDENT_OWNER_ARTICLE_SLUG,
	HOSPITAL_OWNER_ARTICLE_SLUG,
	"accueillir-gardien-bonnes-pratiques",
	"checklist-partir-vacances-animaux",
	"bien-etre-animal-pendant-absence",
	"s-absenter-avec-animal-guide-solutions-2026",
	"veterinaire-urgence-annecy-haute-savoie",
	"veterinaire-urgence-grenoble-isere",
	"veterinaire-urgence-lyon-guide",
	"garde-ferme-animaux-monts-du-lyonnais",
	"meilleures-villes-vivre-chien-autour-lyon",
	"parcs-balades-chiens-annecy-guide",
	"parcs-balades-chiens-grenoble-guide",
	"bengal-guide-race",
	"berger-allemand-guide-race",
	"berger-australien-guide-race",
	"border-collie-guide-race-complet",
	"bouledogue-francais-guide-race-complet",
	"cavalier-king-charles-guide-race",
	"golden-retriever-guide-race-complet",
	"labrador-retriever-guide-race",
	"maine-coon-guide-race",
	"malinois-guide-race-complet",
	"persan-guide-race",
	"siamois-guide-race",
	"house-sitting-cadre-juridique-france",
	"parcs-chiens-lyon-guide-complet",
	"chien-reactif-agressif-garde-solutions",
	"garde-animaux-haute-savoie-guide",
	"pet-sitting-clermont-ferrand"
]);
var WELCOME_OWNER_ARTICLE_SLUG = "accueillir-gardien-bonnes-pratiques";
var DEPARTURE_OWNER_ARTICLE_SLUG = "checklist-partir-vacances-animaux";
var AT_HOME_OWNER_ARTICLE_SLUG = "garde-animaux-domicile-chien-chat";
var WELFARE_OWNER_ARTICLE_SLUG = "bien-etre-animal-pendant-absence";
var ENTRUST_HOME_OWNER_ARTICLE_SLUG = "confier-sa-maison-absence-risques";
var ABSENCE_SITUATIONS_OWNER_ARTICLE_SLUG = "s-absenter-avec-animal-guide-solutions-2026";
var LYON_HOLIDAY_DOG_OWNER_ARTICLE_SLUG = "ou-faire-garder-chien-lyon-vacances";
var LYON_CAT_OWNER_ARTICLE_SLUG = "garde-chat-domicile-lyon";
var CROIX_ROUSSE_OWNER_ARTICLE_SLUG = "garde-animaux-croix-rousse-lyon";
var PRESQUILE_CAT_OWNER_ARTICLE_SLUG = "garde-chat-presquile-lyon";
var LYON_HUB_OWNER_ARTICLE_SLUG = "pet-sitting-lyon-guide-complet";
var WEST_LYON_OWNER_ARTICLE_SLUG = "pet-sitting-lyon-ouest-lyonnais";
var FRANCE_PRACTICAL_OWNER_ARTICLE_SLUG = "house-sitting-auvergne-rhone-alpes";
var SUMMER_OWNER_ARTICLE_SLUG = "house-sitting-ete-aura-guide";
var SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG = "garde-animaux-savoie-guide";
var HAUTE_SAVOIE_STAY_OWNER_ARTICLE_SLUG = "house-sitting-haute-savoie-annecy-megeve";
var ANNECY_VET_CONTACT_ARTICLE_SLUG = "veterinaire-urgence-annecy-haute-savoie";
var GRENOBLE_VET_CONTACT_ARTICLE_SLUG = "veterinaire-urgence-grenoble-isere";
var LYON_VET_CONTACT_ARTICLE_SLUG = "veterinaire-urgence-lyon-guide";
var PROJECT_GUIDE_ARTICLE_SLUGS = /* @__PURE__ */ new Set([
	"chantier-participatif-low-tech-participer-lancer-projet",
	"chantier-participatif-projet-collectif-cadre-legal",
	"apprendre-menuiserie-permaculture-ecoconstruction-gratuitement"
]);
var RESOURCE_GUIDE_ARTICLE_SLUGS = /* @__PURE__ */ new Set([
	"preparer-maison-avant-vacances",
	"proprietaire-preparer-garde-maison",
	"pet-sitting-grenoble-guide",
	"petites-missions-entraide-guide",
	"pet-sitting-chambery-savoie",
	"pet-sitting-clermont-ferrand-guide",
	"malinois-lyon-guide-race",
	"pet-sitting-annecy-guide",
	"house-sitting-saint-etienne-guide",
	"house-sitting-vs-pension-comparatif",
	"house-sitting-grenoble",
	"house-sitting-lyon",
	"house-sitting-caluire-et-cuire",
	"house-sitting-chambery",
	"house-sitting-annecy",
	"house-sitting-aura-guide-complet",
	"guide-house-sitting-lyon",
	"guide-lieu-meilleurs-parcs-chiens-lyon",
	"gardiennage-maison-vacances-aura",
	"golden-retriever-lyon-guide-race",
	"garde-a-domicile-vs-pension",
	"garde-chien-lyon-solutions",
	"devenir-pet-sitter-guide-debutant",
	"erreurs-premiere-garde",
	"conseils-garder-chien",
	"devenir-gardien-guide-complet",
	"bouledogue-francais-lyon-guide-race",
	"conseil-gardien-creer-profil-attractif-lyon",
	"berger-australien-guide",
	"border-collie-lyon-guide-race",
	"abandon-animaux-france-chiffres-causes"
]);
var MIXED_GUIDE_ARTICLE_SLUGS = /* @__PURE__ */ new Set([
	"c-est-quoi-le-house-sitting",
	"premiers-pas-sur-guardiens",
	"comment-fonctionne-guardiens-et-le-house-sitting-entre-particuliers",
	"notre-histoire-pet-sitting-argentine-lyon"
]);
var ENTRAIDE_GUIDE_ARTICLE_SLUGS = /* @__PURE__ */ new Set([
	"technologie-recreer-lien-pres-de-chez-soi",
	"se-sentir-utile-pres-de-chez-soi",
	"petites-missions-entraide-guardiens",
	"reseau-entraide-quartier-lyon-aura",
	"oser-demander-coup-de-main-pres-de-chez-soi",
	"jardinage-entraide-quartier-lyon",
	"jardinage-entraide-locale-grenoble",
	"jardinage-entraide-quartier-annecy",
	"idees-coups-de-main-entraide-pres-de-chez-soi",
	"courses-aide-domicile-entraide-senior-lyon",
	"demenagement-entraide-locale-france",
	"bricolage-montage-meubles-entraide-grenoble-lyon",
	"arroser-plantes-vacances-annecy",
	"arroser-plantes-vacances-grenoble",
	"arroser-plantes-vacances-lyon"
]);
var SITTER_PROFILE_GUIDE_ARTICLE_SLUGS = /* @__PURE__ */ new Set([
	"creer-profil-gardien-attractif",
	"comment-devenir-home-sitter-france-guide-debutant",
	"devenir-gardien-pro-animalier",
	"devenir-gardien-urgence-guardiens"
]);
var SITTER_GUIDE_ARTICLE_SLUGS = /* @__PURE__ */ new Set([
	...SITTER_PROFILE_GUIDE_ARTICLE_SLUGS,
	"temoignage-premiere-garde-auvergne",
	"voyager-gratuitement-france-house-sitting",
	"devenir-gardien-maison-etranger",
	"reussir-premiere-garde-house-sitting",
	"gerer-animaux-difficiles-garde",
	"boom-pet-sitting-lyon-2026"
]);
var AIX_HOME_OWNER_ARTICLE_SLUG = "house-sitting-aix-les-bains";
var FARM_HOME_OWNER_ARTICLE_SLUG = "garde-ferme-animaux-monts-du-lyonnais";
var GRENOBLE_STAY_OWNER_ARTICLE_SLUG = "pet-sitting-grenoble-chartreuse";
var SAINT_ETIENNE_OWNER_ARTICLE_SLUG = "pet-sitting-saint-etienne-loire";
var VALENCE_OWNER_ARTICLE_SLUG = "pet-sitting-valence-drome";
var VENISSIEUX_OWNER_ARTICLE_SLUG = "pet-sitting-venissieux";
var VILLEURBANNE_OWNER_ARTICLE_SLUG = "pet-sitting-villeurbanne";
var VILLES_CHIEN_OWNER_ARTICLE_SLUG = "meilleures-villes-vivre-chien-autour-lyon";
var ANNECY_WALKS_OWNER_ARTICLE_SLUG = "parcs-balades-chiens-annecy-guide";
var GRENOBLE_WALKS_OWNER_ARTICLE_SLUG = "parcs-balades-chiens-grenoble-guide";
var BENGAL_OWNER_ARTICLE_SLUG = "bengal-guide-race";
var BERGER_ALLEMAND_OWNER_ARTICLE_SLUG = "berger-allemand-guide-race";
var BERGER_AUSTRALIEN_OWNER_ARTICLE_SLUG = "berger-australien-guide-race";
var BORDER_COLLIE_OWNER_ARTICLE_SLUG = "border-collie-guide-race-complet";
var BOULEDOGUE_FRANCAIS_OWNER_ARTICLE_SLUG = "bouledogue-francais-guide-race-complet";
var CAVALIER_OWNER_ARTICLE_SLUG = "cavalier-king-charles-guide-race";
var GOLDEN_OWNER_ARTICLE_SLUG = "golden-retriever-guide-race-complet";
var LABRADOR_OWNER_ARTICLE_SLUG = "labrador-retriever-guide-race";
var MAINE_COON_OWNER_ARTICLE_SLUG = "maine-coon-guide-race";
var MALINOIS_OWNER_ARTICLE_SLUG = "malinois-guide-race-complet";
var PERSAN_OWNER_ARTICLE_SLUG = "persan-guide-race";
var SIAMOIS_OWNER_ARTICLE_SLUG = "siamois-guide-race";
var LEGAL_HOME_OWNER_ARTICLE_SLUG = "house-sitting-cadre-juridique-france";
var LYON_WALKS_OWNER_ARTICLE_SLUG = "parcs-chiens-lyon-guide-complet";
var REACTIVE_DOG_OWNER_ARTICLE_SLUG = "chien-reactif-agressif-garde-solutions";
var HAUTE_SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG = "garde-animaux-haute-savoie-guide";
var CLERMONT_ANIMALS_OWNER_ARTICLE_SLUG = "pet-sitting-clermont-ferrand";
var OWNER_GUIDE_ARTICLE_SLUGS = /* @__PURE__ */ new Set([
	CLERMONT_ANIMALS_OWNER_ARTICLE_SLUG,
	REACTIVE_DOG_OWNER_ARTICLE_SLUG,
	HAUTE_SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG,
	LEGAL_HOME_OWNER_ARTICLE_SLUG,
	LYON_WALKS_OWNER_ARTICLE_SLUG,
	SIAMOIS_OWNER_ARTICLE_SLUG,
	PERSAN_OWNER_ARTICLE_SLUG,
	MAINE_COON_OWNER_ARTICLE_SLUG,
	MALINOIS_OWNER_ARTICLE_SLUG,
	LABRADOR_OWNER_ARTICLE_SLUG,
	GOLDEN_OWNER_ARTICLE_SLUG,
	CAVALIER_OWNER_ARTICLE_SLUG,
	BORDER_COLLIE_OWNER_ARTICLE_SLUG,
	BOULEDOGUE_FRANCAIS_OWNER_ARTICLE_SLUG,
	BERGER_ALLEMAND_OWNER_ARTICLE_SLUG,
	BERGER_AUSTRALIEN_OWNER_ARTICLE_SLUG,
	BENGAL_OWNER_ARTICLE_SLUG,
	ANNECY_WALKS_OWNER_ARTICLE_SLUG,
	GRENOBLE_WALKS_OWNER_ARTICLE_SLUG,
	VILLES_CHIEN_OWNER_ARTICLE_SLUG,
	VILLEURBANNE_OWNER_ARTICLE_SLUG,
	VALENCE_OWNER_ARTICLE_SLUG,
	VENISSIEUX_OWNER_ARTICLE_SLUG,
	GRENOBLE_STAY_OWNER_ARTICLE_SLUG,
	SAINT_ETIENNE_OWNER_ARTICLE_SLUG,
	AIX_HOME_OWNER_ARTICLE_SLUG,
	FARM_HOME_OWNER_ARTICLE_SLUG,
	LYON_VET_CONTACT_ARTICLE_SLUG,
	ANNECY_VET_CONTACT_ARTICLE_SLUG,
	GRENOBLE_VET_CONTACT_ARTICLE_SLUG,
	SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG,
	HAUTE_SAVOIE_STAY_OWNER_ARTICLE_SLUG,
	FRANCE_PRACTICAL_OWNER_ARTICLE_SLUG,
	SUMMER_OWNER_ARTICLE_SLUG,
	LYON_HUB_OWNER_ARTICLE_SLUG,
	WEST_LYON_OWNER_ARTICLE_SLUG,
	CROIX_ROUSSE_OWNER_ARTICLE_SLUG,
	PRESQUILE_CAT_OWNER_ARTICLE_SLUG,
	LYON_HOLIDAY_DOG_OWNER_ARTICLE_SLUG,
	LYON_CAT_OWNER_ARTICLE_SLUG,
	ENTRUST_HOME_OWNER_ARTICLE_SLUG,
	ABSENCE_SITUATIONS_OWNER_ARTICLE_SLUG,
	AT_HOME_OWNER_ARTICLE_SLUG,
	WELFARE_OWNER_ARTICLE_SLUG,
	WELCOME_OWNER_ARTICLE_SLUG,
	DEPARTURE_OWNER_ARTICLE_SLUG,
	INCIDENT_OWNER_ARTICLE_SLUG,
	HOSPITAL_OWNER_ARTICLE_SLUG,
	TRUST_OWNER_ARTICLE_SLUG,
	AGREEMENT_OWNER_ARTICLE_SLUG,
	DOG_OWNER_ARTICLE_SLUG,
	CAT_OWNER_ARTICLE_SLUG,
	EXPAT_OWNER_ARTICLE_SLUG,
	REUNION_OWNER_ARTICLE_SLUG,
	TAHITI_OWNER_ARTICLE_SLUG,
	CALEDONIE_OWNER_ARTICLE_SLUG,
	PENSION_OWNER_ARTICLE_SLUG,
	LONG_STAY_OWNER_ARTICLE_SLUG,
	CHOOSING_OWNER_ARTICLE_SLUG,
	NO_PETS_OWNER_ARTICLE_SLUG,
	LISTING_OWNER_ARTICLE_SLUG,
	PREPARATION_OWNER_ARTICLE_SLUG,
	CHRISTMAS_OWNER_ARTICLE_SLUG,
	WEEKEND_OWNER_ARTICLE_SLUG,
	WINTER_OWNER_ARTICLE_SLUG,
	GARDEN_OWNER_ARTICLE_SLUG,
	PLANTS_OWNER_ARTICLE_SLUG,
	SECURITY_OWNER_ARTICLE_SLUG,
	FRANCE_EXPAT_OWNER_ARTICLE_SLUG,
	RECIPROCAL_OWNER_ARTICLE_SLUG
]);
var CTA_PAR_SLUG = {
	[CLERMONT_ANIMALS_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une absence à Clermont-Ferrand ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Décrire les besoins de votre future garde",
		"endText": "Précisez vos dates, les accès, les animaux éventuels et la présence attendue. Les disponibilités et les conditions se confirment ensuite avec la personne intéressée.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[REACTIVE_DOG_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde adaptée à votre chien ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Décrire les conditions réelles de votre garde",
		"endText": "Présentez les réactions connues, la présence et les capacités nécessaires. Vous pourrez échanger sur les limites et décider si une garde peut être confirmée.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[HAUTE_SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous avez une absence à préparer en Haute-Savoie ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Préparer une demande adaptée à votre logement",
		"endText": "Décrivez votre secteur, les accès, les besoins des animaux et la présence attendue avant d’échanger avec les personnes intéressées.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[LEGAL_HOME_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde de maison ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Décrire une garde aux conditions claires",
		"endText": "Après avoir vérifié les conditions du logement et les assurances, précisez vos dates, la présence et les tâches attendues. Les modalités se confirment avec la personne intéressée.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[LYON_WALKS_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez aussi une garde ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Préparer les promenades de votre future garde",
		"endText": "Décrivez les habitudes de votre chien, les parcours et la présence attendue avant d’échanger avec les personnes intéressées.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	"proprietaire-preparer-garde-maison": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/preparer-maison-avant-garde",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/preparer-maison-avant-garde",
			"role": "ressource"
		}
	},
	"preparer-maison-avant-vacances": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/preparer-maison-avant-garde",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/preparer-maison-avant-garde",
			"role": "ressource"
		}
	},
	"pet-sitting-grenoble-guide": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pet-sitting-grenoble-chartreuse",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pet-sitting-grenoble-chartreuse",
			"role": "ressource"
		}
	},
	"pet-sitting-clermont-ferrand-guide": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pet-sitting-clermont-ferrand",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pet-sitting-clermont-ferrand",
			"role": "ressource"
		}
	},
	"pet-sitting-chambery-savoie": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/chambery",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/chambery",
			"role": "ressource"
		}
	},
	"pet-sitting-annecy-guide": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/annecy",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/annecy",
			"role": "ressource"
		}
	},
	"malinois-lyon-guide-race": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/malinois-guide-race-complet",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/malinois-guide-race-complet",
			"role": "ressource"
		}
	},
	"house-sitting-vs-pension-comparatif": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pension-chien-alternatives-guide",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pension-chien-alternatives-guide",
			"role": "ressource"
		}
	},
	"house-sitting-saint-etienne-guide": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pet-sitting-saint-etienne-loire",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pet-sitting-saint-etienne-loire",
			"role": "ressource"
		}
	},
	"house-sitting-lyon": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/lyon",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/lyon",
			"role": "ressource"
		}
	},
	"house-sitting-grenoble": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/grenoble",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/grenoble",
			"role": "ressource"
		}
	},
	"house-sitting-chambery": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/chambery",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/chambery",
			"role": "ressource"
		}
	},
	"house-sitting-caluire-et-cuire": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/lyon",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/lyon",
			"role": "ressource"
		}
	},
	"house-sitting-aura-guide-complet": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/voyager-gratuitement-france-house-sitting",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/voyager-gratuitement-france-house-sitting",
			"role": "ressource"
		}
	},
	"house-sitting-annecy": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/annecy",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/house-sitting/annecy",
			"role": "ressource"
		}
	},
	"guide-lieu-meilleurs-parcs-chiens-lyon": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/parcs-chiens-lyon-guide-complet",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/parcs-chiens-lyon-guide-complet",
			"role": "ressource"
		}
	},
	"guide-house-sitting-lyon": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pet-sitting-lyon-guide-complet",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pet-sitting-lyon-guide-complet",
			"role": "ressource"
		}
	},
	"golden-retriever-lyon-guide-race": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/golden-retriever-guide-race-complet",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/golden-retriever-guide-race-complet",
			"role": "ressource"
		}
	},
	"gardiennage-maison-vacances-aura": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/house-sitting-auvergne-rhone-alpes",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/house-sitting-auvergne-rhone-alpes",
			"role": "ressource"
		}
	},
	"garde-chien-lyon-solutions": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pet-sitting-lyon-guide-complet",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pet-sitting-lyon-guide-complet",
			"role": "ressource"
		}
	},
	"garde-a-domicile-vs-pension": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pension-chien-alternatives-guide",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/pension-chien-alternatives-guide",
			"role": "ressource"
		}
	},
	"erreurs-premiere-garde": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/reussir-premiere-garde-house-sitting",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/reussir-premiere-garde-house-sitting",
			"role": "ressource"
		}
	},
	"devenir-pet-sitter-guide-debutant": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/creer-profil-gardien-attractif",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/creer-profil-gardien-attractif",
			"role": "ressource"
		}
	},
	"devenir-gardien-guide-complet": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/creer-profil-gardien-attractif",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/creer-profil-gardien-attractif",
			"role": "ressource"
		}
	},
	"conseils-garder-chien": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/reussir-premiere-garde-house-sitting",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/reussir-premiere-garde-house-sitting",
			"role": "ressource"
		}
	},
	"conseil-gardien-creer-profil-attractif-lyon": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/creer-profil-gardien-attractif",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/creer-profil-gardien-attractif",
			"role": "ressource"
		}
	},
	"bouledogue-francais-lyon-guide-race": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/bouledogue-francais-guide-race-complet",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/bouledogue-francais-guide-race-complet",
			"role": "ressource"
		}
	},
	"border-collie-lyon-guide-race": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/border-collie-guide-race-complet",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/border-collie-guide-race-complet",
			"role": "ressource"
		}
	},
	"berger-australien-guide": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/berger-australien-guide-race",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Retrouvez les préparatifs, les questions utiles et les conditions à convenir dans le guide consacré à ce besoin.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/berger-australien-guide-race",
			"role": "ressource"
		}
	},
	[SIAMOIS_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez la garde de votre Siamois ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Présenter les habitudes de votre Siamois",
		"endText": "Précisez les dates, la présence et les consignes utiles, puis échangez avec les personnes intéressées avant de confirmer.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[PERSAN_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Présenter les habitudes et soins de votre Persan",
		"endText": "Précisez les dates, la présence et les gestes nécessaires, puis échangez avec les personnes intéressées avant de confirmer.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[MAINE_COON_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Présenter les habitudes de votre Maine Coon",
		"endText": "Précisez les dates, la présence et les consignes utiles, puis échangez avec les personnes intéressées avant de confirmer.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[MALINOIS_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Présenter les habitudes de votre Malinois",
		"endText": "Précisez les dates, la présence et les consignes utiles, puis échangez avec les personnes intéressées avant de confirmer.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[LABRADOR_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez la garde de votre Labrador ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Présenter les habitudes de votre Labrador",
		"endText": "Décrivez repas, sorties, présence et précautions utiles, puis échangez avec les personnes intéressées avant de confirmer.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[GOLDEN_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez la garde de votre Golden ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Présenter les habitudes de votre Golden pour préparer sa garde",
		"endText": "Décrivez les dates, la présence, les sorties et les consignes importantes, puis échangez avec les personnes intéressées avant de confirmer.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[CAVALIER_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez la garde de votre Cavalier ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Présenter les besoins de votre Cavalier dans une annonce",
		"endText": "Décrivez les dates, les habitudes et les soins éventuels. Échangez sur les possibilités du gardien avant de confirmer le séjour.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[BORDER_COLLIE_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez la garde de votre chien ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Décrire les besoins de votre chien pour organiser sa garde",
		"endText": "Précisez les dates, les sorties, la présence et les contraintes importantes, puis échangez avec les personnes intéressées avant de confirmer.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[BOULEDOGUE_FRANCAIS_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez la garde de votre chien ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Décrire les besoins de votre chien pour organiser sa garde",
		"endText": "Précisez les dates, les sorties, la présence et les contraintes importantes, puis échangez avec les personnes intéressées avant de confirmer.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[BERGER_ALLEMAND_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez la garde de votre Berger allemand ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Présenter les habitudes de votre chien dans votre annonce",
		"endText": "Précisez les dates, la présence, les sorties et les contraintes à assurer. Échangez avec les personnes intéressées avant de confirmer un séjour.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[BERGER_AUSTRALIEN_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez la garde de votre Berger australien ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Présenter les habitudes de votre chien dans votre annonce",
		"endText": "Précisez les dates, la présence, les sorties et les contraintes à assurer. Échangez avec les personnes intéressées avant de confirmer un séjour.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[BENGAL_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez la garde de votre Bengal ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Décrire les habitudes de votre chat pour préparer sa garde",
		"endText": "Précisez les dates, le logement, la présence et les routines à assurer. Vous pourrez échanger avec les gardiens intéressés avant de confirmer.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	"abandon-animaux-france-chiffres-causes": {
		"midText": "Vous préparez une absence temporaire ?",
		"midPrimary": {
			"label": "Préparer une garde pendant une hospitalisation",
			"href": "/actualites/faire-garder-animal-pendant-hospitalisation",
			"role": "ressource"
		},
		"endHeading": "Organiser une aide pendant une absence temporaire",
		"endText": "Le guide d’hospitalisation aide à préparer les besoins, les consignes et le relais, sans garantie de solution immédiate.",
		"endPrimary": {
			"label": "Préparer une garde pendant une hospitalisation",
			"href": "/actualites/faire-garder-animal-pendant-hospitalisation",
			"role": "ressource"
		}
	},
	"temoignage-premiere-garde-auvergne": {
		"midText": "Vous envisagez une garde à la campagne ?",
		"midPrimary": {
			"label": "Consulter les annonces de garde",
			"href": "/search",
			"role": "sitter"
		},
		"endHeading": "Chercher un séjour compatible avec vos possibilités",
		"endText": "Lisez les tâches, les accès et les conditions proposées, puis posez vos questions avant de confirmer une garde.",
		"endPrimary": {
			"label": "Consulter les annonces de garde",
			"href": "/search",
			"role": "sitter"
		}
	},
	"voyager-gratuitement-france-house-sitting": {
		"midText": "Vous préparez un séjour de house-sitting ?",
		"midPrimary": {
			"label": "Consulter les annonces de garde",
			"href": "/search",
			"role": "sitter"
		},
		"endHeading": "Chercher un séjour adapté à votre organisation",
		"endText": "Lisez les tâches, les conditions du logement et les dates proposées, puis échangez avant de confirmer votre voyage.",
		"endPrimary": {
			"label": "Consulter les annonces de garde",
			"href": "/search",
			"role": "sitter"
		}
	},
	"notre-histoire-pet-sitting-argentine-lyon": {
		"midText": "Vous souhaitez participer au réseau ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"midSecondary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		},
		"endHeading": "Participer à cette histoire",
		"endText": "Vous pouvez décrire votre besoin de garde ou présenter vos possibilités comme gardien. Vos retours nous aideront à améliorer Guardiens.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endSecondary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		}
	},
	"premiers-pas-sur-guardiens": {
		"midText": "Vous préparez une garde de maison ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"midSecondary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		},
		"endHeading": "Choisir votre première démarche",
		"endText": "Vous souhaitez confier votre logement ? Préparez une annonce. Vous souhaitez proposer des gardes ? Présentez votre expérience et vos possibilités dans votre profil.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endSecondary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		}
	},
	"comment-fonctionne-guardiens-et-le-house-sitting-entre-particuliers": {
		"midText": "Vous préparez une garde de maison ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"midSecondary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		},
		"endHeading": "Préparer un échange qui vous convient",
		"endText": "Décrivez votre besoin de garde ou présentez ce que vous pouvez assurer. Vous pourrez échanger avant de confirmer un séjour.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endSecondary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		}
	},
	"devenir-gardien-pro-animalier": {
		"midText": "Vous souhaitez présenter vos possibilités de garde ?",
		"midPrimary": {
			"label": "Mettre à jour mon profil",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		},
		"endHeading": "Présenter votre activité et vos formations",
		"endText": "Indiquez la spécialité et les formations qui correspondent à votre parcours, puis précisez les tâches que vous pouvez assurer pendant une garde.",
		"endPrimary": {
			"label": "Mettre à jour mon profil",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		}
	},
	"devenir-gardien-urgence-guardiens": {
		"midText": "Vous souhaitez présenter vos possibilités de garde ?",
		"midPrimary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		},
		"endHeading": "Participer aux gardes classiques dès aujourd’hui",
		"endText": "Présentez vos possibilités pour des séjours préparés avec les propriétaires. Cette démarche ne vaut pas activation du futur réseau d’urgence.",
		"endPrimary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		}
	},
	"comment-devenir-home-sitter-france-guide-debutant": {
		"midText": "Vous préparez un séjour de house-sitting ?",
		"midPrimary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		},
		"endHeading": "Présenter vos possibilités pour une première garde",
		"endText": "Décrivez votre expérience, votre organisation et les séjours que vous pouvez envisager avant de contacter un propriétaire.",
		"endPrimary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		}
	},
	"devenir-gardien-maison-etranger": {
		"midText": "Vous préparez un séjour de house-sitting ?",
		"midPrimary": {
			"label": "Consulter les annonces de garde",
			"href": "/search",
			"role": "sitter"
		},
		"endHeading": "Chercher une garde compatible avec votre projet",
		"endText": "Consultez les annonces disponibles, puis clarifiez les responsabilités et les conditions de voyage avant de confirmer un séjour.",
		"endPrimary": {
			"label": "Consulter les annonces de garde",
			"href": "/search",
			"role": "sitter"
		}
	},
	"creer-profil-gardien-attractif": {
		"midText": "Vous préparez un séjour de house-sitting ?",
		"midPrimary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		},
		"endHeading": "Présenter votre expérience et vos disponibilités",
		"endText": "Mettez à jour votre profil avec des informations concrètes sur les tâches que vous connaissez et les séjours que vous pouvez envisager.",
		"endPrimary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		}
	},
	"reussir-premiere-garde-house-sitting": {
		"midText": "Vous préparez un séjour de house-sitting ?",
		"midPrimary": {
			"label": "Consulter les annonces de garde",
			"href": "/search",
			"role": "sitter"
		},
		"endHeading": "Chercher une première garde adaptée à vos possibilités",
		"endText": "Lisez les tâches, les soins et les conditions de séjour, puis posez vos questions avant de confirmer votre disponibilité.",
		"endPrimary": {
			"label": "Consulter les annonces de garde",
			"href": "/search",
			"role": "sitter"
		}
	},
	[ANNECY_WALKS_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde avec des promenades à Annecy ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Préparer les sorties pendant votre absence",
		"endText": "Présentez vos dates, le logement et les besoins de votre chien pour échanger sur les promenades et l’organisation du séjour.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[GRENOBLE_WALKS_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde avec des promenades à Grenoble ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Organiser la garde et les promenades de votre chien",
		"endText": "Décrivez vos dates, le logement et les soins et sorties nécessaires pour préparer les échanges avec les personnes intéressées.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[VILLES_CHIEN_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde après votre installation ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Organiser une garde depuis votre nouveau logement",
		"endText": "Décrivez vos dates, les accès au logement et les besoins de votre chien pour échanger avec les personnes intéressées par un séjour chez vous.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	"arroser-plantes-vacances-lyon": {
		"midText": "Vous cherchez un relais pour vos plantes ?",
		"midPrimary": {
			"label": "Publier mon besoin d’arrosage",
			"href": "/petites-missions/creer",
			"role": "entraide"
		},
		"endHeading": "Chercher un coup de main pour vos plantes à Lyon",
		"endText": "Présentez le secteur, les dates, les plantes et les conditions de passage pour préparer les échanges avec les personnes intéressées.",
		"endPrimary": {
			"label": "Publier mon besoin d’arrosage",
			"href": "/petites-missions/creer",
			"role": "entraide"
		}
	},
	"arroser-plantes-vacances-annecy": {
		"midText": "Vous cherchez un relais pour vos plantes ?",
		"midPrimary": {
			"label": "Publier mon besoin d’arrosage",
			"href": "/petites-missions/creer",
			"role": "entraide"
		},
		"endHeading": "Préparer un coup de main à Annecy",
		"endText": "Décrivez les dates, les plantes, les passages et les conditions d’accès pour échanger avec les personnes intéressées.",
		"endPrimary": {
			"label": "Publier mon besoin d’arrosage",
			"href": "/petites-missions/creer",
			"role": "entraide"
		}
	},
	"arroser-plantes-vacances-grenoble": {
		"midText": "Vous cherchez un relais pour vos plantes ?",
		"midPrimary": {
			"label": "Publier mon besoin d’arrosage",
			"href": "/petites-missions/creer",
			"role": "entraide"
		},
		"endHeading": "Préparer un coup de main à Grenoble",
		"endText": "Décrivez les dates, les plantes, les passages et les conditions d’accès pour échanger avec les personnes intéressées.",
		"endPrimary": {
			"label": "Publier mon besoin d’arrosage",
			"href": "/petites-missions/creer",
			"role": "entraide"
		}
	},
	["boom-pet-sitting-lyon-2026"]: {
		"midText": "Vous préparez un séjour en télétravail ?",
		"midPrimary": {
			"label": "Consulter les annonces de garde",
			"href": "/search",
			"role": "sitter"
		},
		"endHeading": "Chercher un séjour compatible avec votre travail",
		"endText": "Lisez les soins et les conditions de séjour, puis posez vos questions sur la présence, le logement et la connexion avant de confirmer.",
		"endPrimary": {
			"label": "Consulter les annonces de garde",
			"href": "/search",
			"role": "sitter"
		}
	},
	[VILLEURBANNE_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde à Villeurbanne ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Préparer votre garde à Villeurbanne",
		"endText": "Présentez vos dates, les soins, les sorties et les conditions de séjour pour vérifier les possibilités avec les personnes intéressées.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[VALENCE_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde à Valence ou dans son agglomération ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Préparer votre garde à Valence",
		"endText": "Présentez vos dates, votre logement et les besoins des animaux pour préparer les échanges et les conditions du séjour.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[VENISSIEUX_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde de votre logement à Vénissieux ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Organiser votre garde à Vénissieux",
		"endText": "Décrivez les dates, les soins, les accès et les conditions d’hébergement pour vérifier ensemble si le séjour convient.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[GRENOBLE_STAY_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde de votre logement à Grenoble ou en Chartreuse ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Préparer votre garde à Grenoble ou en Chartreuse",
		"endText": "Décrivez les dates, les accès, les soins et les sorties nécessaires pour préparer les échanges avec les personnes intéressées.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[SAINT_ETIENNE_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde de votre maison et de vos animaux ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Organiser votre garde à Saint-Étienne et dans la Loire",
		"endText": "Présentez votre logement, vos dates et les besoins des animaux pour vérifier les possibilités de séjour et les tâches avant de confirmer.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[AIX_HOME_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde de votre logement à Aix-les-Bains ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Préparer votre garde à Aix-les-Bains",
		"endText": "Décrivez les dates, le logement, les accès et les besoins des animaux pour échanger avec les personnes intéressées.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[FARM_HOME_OWNER_ARTICLE_SLUG]: {
		"midText": "Votre besoin relève d’une garde domestique ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Décrire une garde adaptée à votre maison et vos animaux",
		"endText": "Pour une garde domestique, précisez les animaux, les tâches, les compétences nécessaires et le relais. Pour le fonctionnement d’une exploitation, contactez le service de remplacement adapté.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	["gerer-animaux-difficiles-garde"]: {
		"midText": "Vous préparez votre prochaine garde ?",
		"midPrimary": {
			"label": "Consulter les annonces de garde",
			"href": "/search",
			"role": "sitter"
		},
		"endHeading": "Choisir une garde adaptée à votre expérience",
		"endText": "Lisez les besoins des animaux et les tâches prévues, puis posez vos questions au propriétaire avant de vous engager.",
		"endPrimary": {
			"label": "Consulter les annonces de garde",
			"href": "/search",
			"role": "sitter"
		}
	},
	[LYON_VET_CONTACT_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde à venir ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Préparer une prochaine absence à Lyon",
		"endText": "Décrivez votre logement et les besoins des animaux pour préparer une garde future, les contacts et le relais avant de confirmer.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[ANNECY_VET_CONTACT_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde à venir ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Préparer une prochaine absence",
		"endText": "Pour une garde future, décrivez votre logement et les besoins de vos animaux. Échangez sur les contacts vétérinaires et les solutions de relais avant de confirmer.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[GRENOBLE_VET_CONTACT_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde à venir ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Organiser une prochaine garde chez vous",
		"endText": "Présentez vos dates, votre logement et les besoins des animaux pour préparer les échanges et les consignes avant votre absence.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous envisagez un gardien hébergé pour vos animaux en Savoie ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous préparez une garde de vos animaux chez vous ?",
		"endText": "Présentez votre logement, les dates et les soins et sorties nécessaires pour échanger avec les personnes intéressées par un séjour en Savoie.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[HAUTE_SAVOIE_STAY_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous souhaitez accueillir un gardien dans votre logement en Haute-Savoie ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous préparez une garde de votre appartement, maison ou chalet ?",
		"endText": "Décrivez le logement, les accès, vos dates et les tâches nécessaires pour préparer les échanges avec les personnes intéressées.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[FRANCE_PRACTICAL_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous envisagez de confier votre logement pendant une absence ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous souhaitez proposer une garde adaptée à votre logement ?",
		"endText": "Décrivez les dates, les accès et les besoins de la maison et des animaux pour préparer les échanges avec les personnes intéressées.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[SUMMER_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une garde de votre maison pour l’été ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous souhaitez accueillir un gardien pendant vos vacances d’été ?",
		"endText": "Présentez le logement, les dates et les besoins de vos animaux pour préparer un séjour compatible avec les soins et les tâches prévus.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[LYON_HUB_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous envisagez un gardien hébergé pour vos animaux à Lyon ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous souhaitez proposer un séjour dans votre logement ?",
		"endText": "Présentez vos dates, votre logement à Lyon et les besoins de vos animaux pour échanger avec les personnes intéressées.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[WEST_LYON_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous souhaitez accueillir un gardien dans votre maison de l’Ouest lyonnais ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous préparez une garde de votre maison et de vos animaux ?",
		"endText": "Décrivez le logement, les accès, les dates et les tâches convenues pour préparer un séjour compatible avec les besoins de chacun.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[CROIX_ROUSSE_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous souhaitez accueillir un gardien à la Croix-Rousse ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous préparez une garde dans les pentes ou sur le plateau ?",
		"endText": "Présentez votre logement, les accès, vos dates et les besoins de vos animaux pour échanger avec les personnes intéressées par un séjour chez vous.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[PRESQUILE_CAT_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous envisagez un gardien hébergé pour votre chat sur la Presqu’île ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous souhaitez préparer une garde de votre chat chez vous ?",
		"endText": "Décrivez votre appartement, les dates et les besoins de votre chat pour échanger avec les personnes intéressées par un séjour sur la Presqu’île.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[LYON_HOLIDAY_DOG_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous souhaitez que votre chien reste chez vous à Lyon pendant vos vacances ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous préparez une garde à domicile pour vos vacances ?",
		"endText": "Présentez votre logement à Lyon, vos dates et les sorties et soins nécessaires pour échanger avec les personnes intéressées par un séjour chez vous.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[LYON_CAT_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous envisagez un gardien hébergé pour votre chat à Lyon ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous souhaitez accueillir un gardien auprès de votre chat ?",
		"endText": "Décrivez votre logement, les dates et les besoins de votre chat pour préparer les échanges avec les personnes intéressées.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[ENTRUST_HOME_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous souhaitez accueillir un gardien chez vous pendant votre absence ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous préparez une garde de votre maison ?",
		"endText": "Présentez les dates, le logement et les tâches à assurer pour échanger avec les personnes intéressées par un séjour chez vous.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[ABSENCE_SITUATIONS_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une prochaine garde à domicile ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous envisagez un gardien hébergé pour une prochaine absence ?",
		"endText": "Décrivez vos dates, le logement proposé et les besoins de vos animaux pour préparer une garde compatible avec leur quotidien.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[AT_HOME_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous souhaitez faire garder vos animaux chez vous ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous préparez une garde de vos animaux à domicile ?",
		"endText": "Présentez votre logement, les dates et les besoins de chaque animal pour échanger avec les personnes intéressées par un séjour chez vous.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[WELFARE_OWNER_ARTICLE_SLUG]: {
		"midText": "Vous préparez une prochaine garde pour votre animal ?",
		"midPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endHeading": "Vous cherchez une garde adaptée pour une prochaine absence ?",
		"endText": "Décrivez les besoins de votre animal, vos dates et le logement proposé pour préparer le séjour d’un gardien chez vous.",
		"endPrimary": {
			"label": "Publier mon annonce de garde",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		}
	},
	[WELCOME_OWNER_ARTICLE_SLUG]: {
		midText: "Vous préparez une prochaine garde ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous cherchez encore un gardien pour une prochaine absence ?",
		endText: "Décrivez votre logement, les dates et les tâches prévues pour échanger avec les personnes intéressées avant d’organiser leur arrivée.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[DEPARTURE_OWNER_ARTICLE_SLUG]: {
		midText: "Vous n’avez pas encore confirmé votre garde ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous n’avez pas encore trouvé de gardien ?",
		endText: "Présentez vos dates et les besoins de vos animaux pour préparer une garde à l’avance. La publication d’une annonce ne constitue pas une prise en charge confirmée.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[INCIDENT_OWNER_ARTICLE_SLUG]: {
		midText: "Vous préparez une prochaine garde à l’avance ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous préparez une prochaine absence ?",
		endText: "Décrivez vos dates, le logement et les tâches à convenir pour organiser une garde à l’avance. Une annonce ne remplace pas une aide immédiate si un problème est en cours.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[HOSPITAL_OWNER_ARTICLE_SLUG]: {
		midText: "Vous avez le temps d’organiser une garde avant votre hospitalisation ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Votre hospitalisation est prévue et vous préparez la garde ?",
		endText: "Présentez les dates connues et les besoins de votre animal. Si une prise en charge est nécessaire aujourd’hui, organisez d’abord un relais confirmé.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[TRUST_OWNER_ARTICLE_SLUG]: {
		midText: "Vous préparez la garde de votre maison ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Présentez votre besoin pour préparer une garde qui vous convient",
		endText: "Décrivez votre logement, les dates et les tâches prévues, puis échangez avec les personnes intéressées sur l’organisation du séjour.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[AGREEMENT_OWNER_ARTICLE_SLUG]: {
		midText: "Vous souhaitez organiser une garde chez vous ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Commencez par décrire la garde dont vous avez besoin",
		endText: "Indiquez vos dates, le logement et les tâches à convenir. L’accord de garde sera proposé après confirmation du séjour.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[DOG_OWNER_ARTICLE_SLUG]: {
		midText: "Vous envisagez une garde de votre chien chez vous ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous cherchez un gardien pour votre chien à domicile ?",
		endText: "Présentez vos dates, votre logement, les habitudes de votre chien et la présence nécessaire pour échanger avec les personnes intéressées.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[CAT_OWNER_ARTICLE_SLUG]: {
		midText: "Vous souhaitez accueillir un gardien pour votre chat ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Votre chat reste chez lui pendant votre absence ?",
		endText: "Décrivez vos dates, le logement proposé et les soins de votre chat pour préparer le séjour d’un gardien chez vous.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[FRANCE_EXPAT_OWNER_ARTICLE_SLUG]: {
		midText: "Vous cherchez un gardien pour votre maison restée en France ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous préparez la garde de votre maison en France ?",
		endText: "Présentez votre logement, vos dates et les tâches prévues, puis échangez avec les personnes intéressées pour préparer leur arrivée.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[RECIPROCAL_OWNER_ARTICLE_SLUG]: {
		midText: "Vous souhaitez présenter votre besoin de garde ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Commencez par la garde dont votre maison a besoin",
		endText: "Décrivez le logement, vos dates et les tâches prévues. Un éventuel retour de garde se discutera et se confirmera séparément.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[PLANTS_OWNER_ARTICLE_SLUG]: {
		midText: "Vous cherchez un gardien pour votre maison et vos plantes ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous souhaitez une présence dans votre maison pendant votre absence ?",
		endText: "Présentez le logement, vos dates et les soins de vos plantes à convenir, avec les autres tâches de garde prévues.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[SECURITY_OWNER_ARTICLE_SLUG]: {
		midText: "Vous envisagez d’accueillir un gardien pendant votre absence ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous préférez que quelqu’un habite votre maison ?",
		endText: "Décrivez votre logement, vos dates et les tâches courantes prévues pour échanger avec les personnes intéressées par la garde.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[WINTER_OWNER_ARTICLE_SLUG]: {
		midText: "Vous cherchez quelqu’un pour votre chalet cet hiver ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous préparez une absence de votre chalet ?",
		endText: "Présentez vos dates, le logement, les conditions d’accès et les tâches prévues pour échanger avec les personnes intéressées.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[GARDEN_OWNER_ARTICLE_SLUG]: {
		midText: "Vous cherchez un gardien pour votre maison et votre jardin ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Votre maison et votre jardin ont besoin d’un relais ?",
		endText: "Indiquez vos dates, le logement proposé et les soins courants du jardin à convenir, avec ou sans animaux.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[CHRISTMAS_OWNER_ARTICLE_SLUG]: {
		midText: "Vous cherchez un gardien pour Noël ou le Nouvel An ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous préparez un départ pendant les fêtes ?",
		endText: "Présentez votre maison, vos dates et la présence attendue pendant les réveillons, puis échangez avec les personnes intéressées.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[WEEKEND_OWNER_ARTICLE_SLUG]: {
		midText: "Vous cherchez quelqu’un pour votre maison le temps d’un week-end ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Votre prochain week-end se prépare ?",
		endText: "Indiquez vos dates, les besoins de votre maison et les horaires à couvrir pour organiser la garde avec les personnes intéressées.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[LISTING_OWNER_ARTICLE_SLUG]: {
		midText: "Vous préparez une annonce de garde pour votre maison ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Votre besoin de garde est prêt à être présenté ?",
		endText: "Rassemblez vos dates, les photos du logement et les tâches prévues, puis présentez votre garde aux personnes intéressées.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[PREPARATION_OWNER_ARTICLE_SLUG]: {
		midText: "Vous préparez votre maison et cherchez encore un gardien ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous cherchez encore quelqu’un pour votre maison ?",
		endText: "Présentez votre logement, vos dates et les tâches prévues. Les consignes détaillées se transmettront ensuite à la personne retenue.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[CHOOSING_OWNER_ARTICLE_SLUG]: {
		midText: "Vous cherchez un gardien pour votre maison ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Votre besoin de garde est prêt à être présenté ?",
		endText: "Décrivez votre maison, vos dates et les tâches prévues, puis échangez avec les personnes intéressées pour choisir votre gardien.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[NO_PETS_OWNER_ARTICLE_SLUG]: {
		midText: "Vous souhaitez faire garder votre maison sans animaux ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Votre maison a besoin d’attention pendant votre absence ?",
		endText: "Présentez votre logement, vos dates et les tâches à assurer, même sans animaux à garder, puis échangez avec les personnes intéressées.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[PENSION_OWNER_ARTICLE_SLUG]: {
		midText: "Vous envisagez un gardien hébergé chez vous pour votre chien ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous préférez faire garder votre chien à la maison ?",
		endText: "Présentez votre logement, vos dates et les besoins de votre chien, puis échangez avec les personnes intéressées par la garde.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[LONG_STAY_OWNER_ARTICLE_SLUG]: {
		midText: "Vous cherchez un gardien pour plusieurs semaines ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous préparez deux semaines d’absence ou davantage ?",
		endText: "Indiquez toutes vos dates, les besoins de vos animaux et le logement proposé pour organiser votre garde avec les personnes intéressées.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[CALEDONIE_OWNER_ARTICLE_SLUG]: {
		midText: "Vous cherchez un gardien pour votre maison en Nouvelle-Calédonie ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous préparez une absence du Caillou ?",
		endText: "Présentez votre logement, vos dates et le quotidien de vos animaux, puis échangez avec les personnes intéressées.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[TAHITI_OWNER_ARTICLE_SLUG]: {
		midText: "Vous cherchez un gardien pour votre maison à Tahiti ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous préparez une absence à Tahiti ?",
		endText: "Présentez votre commune, vos dates et les besoins de votre maison et de vos animaux.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[REUNION_OWNER_ARTICLE_SLUG]: {
		midText: "Vous cherchez quelqu’un pour votre maison à La Réunion ?",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous préparez votre départ de La Réunion ?",
		endText: "Présentez votre commune, vos dates et votre maison, puis échangez avec les personnes intéressées.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	[EXPAT_OWNER_ARTICLE_SLUG]: {
		midText: "Vous préparez une absence ? Présentez votre maison et les besoins de vos animaux.",
		midPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		},
		endHeading: "Vous préparez votre prochain départ ?",
		endText: "Présentez votre maison, vos dates et les besoins de vos animaux, puis faites connaissance avec les personnes intéressées.",
		endPrimary: {
			label: "Publier mon annonce de garde",
			href: "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			role: "owner"
		}
	},
	"oser-demander-coup-de-main-pres-de-chez-soi": {
		"midText": "Vous avez une aide ponctuelle à organiser ?",
		"midPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		},
		"endHeading": "Décrire une première demande simplement",
		"endText": "Présentez le besoin, le secteur et les conditions utiles. Vous déciderez ensuite avec la personne intéressée si l’échange convient à chacun.",
		"endPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		}
	},
	"idees-coups-de-main-entraide-pres-de-chez-soi": {
		"midText": "Vous avez une première idée de coup de main ?",
		"midPrimary": {
			"label": "Découvrir l’entraide près de chez moi",
			"href": "/petites-missions",
			"role": "entraide"
		},
		"endHeading": "Choisir un premier coup de main",
		"endText": "Consultez les besoins, présentez vos savoir-faire ou préparez une demande précise. L’échange se construit ensuite avec les personnes intéressées.",
		"endPrimary": {
			"label": "Découvrir l’entraide près de chez moi",
			"href": "/petites-missions",
			"role": "entraide"
		}
	},
	"se-sentir-utile-pres-de-chez-soi": {
		"midText": "Vous souhaitez donner un coup de main ?",
		"midPrimary": {
			"label": "Proposer mon aide",
			"href": "/profile?section=savoir-faire",
			"role": "entraide"
		},
		"endHeading": "Présenter ce que vous savez et souhaitez faire",
		"endText": "Présentez vos compétences et vos limites. Les conditions de chaque coup de main se conviennent ensuite avec la personne concernée.",
		"endPrimary": {
			"label": "Proposer mon aide",
			"href": "/profile?section=savoir-faire",
			"role": "entraide"
		}
	},
	"petites-missions-entraide-guardiens": {
		"midText": "Vous avez une aide ponctuelle à organiser ?",
		"midPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		},
		"endHeading": "Décrire votre besoin ponctuel",
		"endText": "Précisez la tâche, le lieu et les conditions utiles, puis échangez avec les personnes intéressées avant de convenir de l’organisation.",
		"endPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		}
	},
	"petites-missions-entraide-guide": {
		"midText": "Retrouver les repères détaillés",
		"midPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/petites-missions-entraide-guardiens",
			"role": "ressource"
		},
		"endHeading": "Poursuivre avec le guide actuel",
		"endText": "Pour aider, dites sur votre profil ce que vous savez faire. Le guide actuel détaille les démarches pour demander un coup de main et proposer votre aide.",
		"endPrimary": {
			"label": "Lire le guide actuel",
			"href": "/actualites/petites-missions-entraide-guardiens",
			"role": "ressource"
		}
	},
	"bricolage-montage-meubles-entraide-grenoble-lyon": {
		"midText": "Vous avez un petit montage à préparer ?",
		"midPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		},
		"endHeading": "Décrire le coup de main dont vous avez besoin",
		"endText": "Indiquez le meuble, les gestes attendus, le matériel et les accès. Échangez sur les limites et les conditions avant de convenir du rendez-vous.",
		"endPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		}
	},
	"courses-aide-domicile-entraide-senior-lyon": {
		"midText": "Vous avez une aide ponctuelle à organiser ?",
		"midPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		},
		"endHeading": "Décrire une aide ponctuelle, avec la personne concernée",
		"endText": "Précisez la tâche, le lieu et les conditions utiles, puis échangez avec les personnes intéressées avant de convenir de l’organisation.",
		"endPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		}
	},
	"demenagement-entraide-locale-france": {
		"midText": "Vous avez une aide ponctuelle à organiser ?",
		"midPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		},
		"endHeading": "Préparer une demande d’aide au déménagement",
		"endText": "Décrivez les objets, les accès et la tâche proposée. Confirmez les conditions avec la personne qui accepte, sans compter sur une réponse avant cet échange.",
		"endPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		}
	},
	"jardinage-entraide-locale-grenoble": {
		"midText": "Vous avez une aide ponctuelle à organiser ?",
		"midPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		},
		"endHeading": "Décrire votre coup de main au jardin à Grenoble",
		"endText": "Précisez la tâche, le lieu et les conditions utiles, puis échangez avec les personnes intéressées avant de convenir de l’organisation.",
		"endPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		}
	},
	"jardinage-entraide-quartier-annecy": {
		"midText": "Vous avez une aide ponctuelle à organiser ?",
		"midPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		},
		"endHeading": "Préparer votre demande de jardinage à Annecy",
		"endText": "Précisez la tâche, les accès et le matériel. Échangez sur les conditions et les règles du lieu avant de convenir du coup de main.",
		"endPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		}
	},
	"jardinage-entraide-quartier-lyon": {
		"midText": "Vous avez une aide ponctuelle à organiser ?",
		"midPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		},
		"endHeading": "Décrire votre coup de main au jardin à Lyon",
		"endText": "Précisez une tâche limitée, le matériel et les accès, puis échangez avec les personnes intéressées avant de convenir des conditions.",
		"endPrimary": {
			"label": "Demander un coup de main",
			"href": "/petites-missions/creer",
			"role": "entraide"
		}
	},
	"reseau-entraide-quartier-lyon-aura": {
		"midText": "Vous cherchez une première occasion d’échanger ?",
		"midPrimary": {
			"label": "Découvrir l’entraide près de chez moi",
			"href": "/petites-missions",
			"role": "entraide"
		},
		"endHeading": "Découvrir un premier échange près de chez vous",
		"endText": "Consultez les besoins et choisissez ce qui correspond à vos capacités et disponibilités. Les conditions se construisent ensuite avec la personne intéressée.",
		"endPrimary": {
			"label": "Découvrir l’entraide près de chez moi",
			"href": "/petites-missions",
			"role": "entraide"
		}
	},
	"chantier-participatif-projet-collectif-cadre-legal": {
		"midText": "Vous préparez un projet participatif ?",
		"midPrimary": {
			"label": "Décrire mon projet participatif",
			"href": "/projets/publier",
			"role": "projet"
		},
		"endHeading": "Préparer un projet dans le cadre de Guardiens",
		"endText": "Après vérification des activités, des conditions d’accueil et de vos assurances, décrivez ce que vous souhaitez partager et transmettre.",
		"endPrimary": {
			"label": "Décrire mon projet participatif",
			"href": "/projets/publier",
			"role": "projet"
		}
	},
	"technologie-recreer-lien-pres-de-chez-soi": {
		"midText": "Vous avez envie de commencer un échange ?",
		"midPrimary": {
			"label": "Découvrir l’entraide près de chez moi",
			"href": "/petites-missions",
			"role": "entraide"
		},
		"endHeading": "Découvrir une première occasion de s’entraider",
		"endText": "Consultez les besoins, présentez vos savoir-faire ou préparez votre demande. Les conditions se conviennent ensuite avec la personne intéressée.",
		"endPrimary": {
			"label": "Découvrir l’entraide près de chez moi",
			"href": "/petites-missions",
			"role": "entraide"
		}
	},
	"chantier-participatif-low-tech-participer-lancer-projet": {
		"midText": "Vous préparez un projet participatif ?",
		"midPrimary": {
			"label": "Consulter les projets participatifs",
			"href": "/projets",
			"role": "projet"
		},
		"endHeading": "Trouver un projet adapté à votre niveau",
		"endText": "Lisez les savoir-faire et les conditions proposées, puis échangez avec le porteur avant d’organiser votre venue.",
		"endPrimary": {
			"label": "Consulter les projets participatifs",
			"href": "/projets",
			"role": "projet"
		}
	},
	"c-est-quoi-le-house-sitting": {
		"midText": "Vous souhaitez faire garder votre maison ou proposer une garde ?",
		"midPrimary": {
			"label": "Préparer mon annonce",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"midSecondary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		},
		"endHeading": "Préparer une garde selon votre besoin",
		"endText": "Décrivez votre logement et la présence attendue, ou présentez vos expériences et limites comme gardien. Les conditions se construisent ensuite dans l’échange.",
		"endPrimary": {
			"label": "Préparer mon annonce",
			"href": "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
			"role": "owner"
		},
		"endSecondary": {
			"label": "Préparer mon profil gardien",
			"href": "/inscription?role=sitter&redirect=%2Fprofile",
			"role": "sitter"
		}
	},
	"apprendre-menuiserie-permaculture-ecoconstruction-gratuitement": {
		"midText": "Vous souhaitez apprendre en participant à un projet ?",
		"midPrimary": {
			"label": "Consulter les projets participatifs",
			"href": "/projets",
			"role": "projet"
		},
		"endHeading": "Chercher un projet adapté à votre niveau",
		"endText": "Lisez les savoir-faire attendus et transmis, puis échangez sur les tâches et les conditions avant de proposer votre participation.",
		"endPrimary": {
			"label": "Consulter les projets participatifs",
			"href": "/projets",
			"role": "projet"
		}
	}
};
/**
* Routes réservées aux membres : un visiteur anonyme qui clique tombe sur un
* mur. On passe par la page d'inscription, qui renvoie vers la cible après
* création du compte. Un membre déjà connecté est envoyé directement vers la
* cible par PublicOnlyRoute, qui lit le paramètre redirect.
*/
var ROUTES_MEMBRES = [
	"/projets/publier",
	"/petites-missions/creer",
	"/sits/create",
	"/dashboard",
	"/profile"
];
/** Réécrit une destination réservée aux membres en passage par l'inscription. */
function rewriteMemberHref(href) {
	if (!href.startsWith("/")) return href;
	const path = href.split(/[?#]/)[0];
	if (!ROUTES_MEMBRES.includes(path)) return href;
	return `/inscription?redirect=${encodeURIComponent(href)}`;
}
/** Applique la réécriture aux liens internes du contenu markdown rendu. */
function rewriteMemberLinksInHtml(html) {
	return html.replace(/href="(\/[^"]*)"/g, (full, href) => {
		const rewritten = rewriteMemberHref(href);
		return rewritten === href ? full : `href="${rewritten}"`;
	});
}
function withRewrittenHrefs(copy) {
	const link = (btn) => btn ? {
		...btn,
		href: rewriteMemberHref(btn.href)
	} : btn;
	return {
		...copy,
		midPrimary: link(copy.midPrimary),
		midSecondary: link(copy.midSecondary),
		endPrimary: link(copy.endPrimary),
		endSecondary: link(copy.endSecondary)
	};
}
/**
* Articles guides refondus (mise en page de lecture dédiée) : ancres portées
* par les titres, liens éditoriaux soulignés, tableau ajusté. Liste fermée,
* les autres articles gardent le rendu historique.
*/
var GUIDE_ARTICLE_SLUGS = /* @__PURE__ */ new Set([
	CLERMONT_ANIMALS_OWNER_ARTICLE_SLUG,
	REACTIVE_DOG_OWNER_ARTICLE_SLUG,
	HAUTE_SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG,
	LEGAL_HOME_OWNER_ARTICLE_SLUG,
	LYON_WALKS_OWNER_ARTICLE_SLUG,
	SIAMOIS_OWNER_ARTICLE_SLUG,
	PERSAN_OWNER_ARTICLE_SLUG,
	MAINE_COON_OWNER_ARTICLE_SLUG,
	MALINOIS_OWNER_ARTICLE_SLUG,
	LABRADOR_OWNER_ARTICLE_SLUG,
	GOLDEN_OWNER_ARTICLE_SLUG,
	CAVALIER_OWNER_ARTICLE_SLUG,
	BORDER_COLLIE_OWNER_ARTICLE_SLUG,
	BOULEDOGUE_FRANCAIS_OWNER_ARTICLE_SLUG,
	BERGER_ALLEMAND_OWNER_ARTICLE_SLUG,
	BERGER_AUSTRALIEN_OWNER_ARTICLE_SLUG,
	...PROJECT_GUIDE_ARTICLE_SLUGS,
	BENGAL_OWNER_ARTICLE_SLUG,
	...RESOURCE_GUIDE_ARTICLE_SLUGS,
	...MIXED_GUIDE_ARTICLE_SLUGS,
	ANNECY_WALKS_OWNER_ARTICLE_SLUG,
	GRENOBLE_WALKS_OWNER_ARTICLE_SLUG,
	VILLES_CHIEN_OWNER_ARTICLE_SLUG,
	...ENTRAIDE_GUIDE_ARTICLE_SLUGS,
	VILLEURBANNE_OWNER_ARTICLE_SLUG,
	VALENCE_OWNER_ARTICLE_SLUG,
	VENISSIEUX_OWNER_ARTICLE_SLUG,
	GRENOBLE_STAY_OWNER_ARTICLE_SLUG,
	SAINT_ETIENNE_OWNER_ARTICLE_SLUG,
	AIX_HOME_OWNER_ARTICLE_SLUG,
	FARM_HOME_OWNER_ARTICLE_SLUG,
	...SITTER_GUIDE_ARTICLE_SLUGS,
	LYON_VET_CONTACT_ARTICLE_SLUG,
	ANNECY_VET_CONTACT_ARTICLE_SLUG,
	GRENOBLE_VET_CONTACT_ARTICLE_SLUG,
	SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG,
	HAUTE_SAVOIE_STAY_OWNER_ARTICLE_SLUG,
	FRANCE_PRACTICAL_OWNER_ARTICLE_SLUG,
	SUMMER_OWNER_ARTICLE_SLUG,
	LYON_HUB_OWNER_ARTICLE_SLUG,
	WEST_LYON_OWNER_ARTICLE_SLUG,
	CROIX_ROUSSE_OWNER_ARTICLE_SLUG,
	PRESQUILE_CAT_OWNER_ARTICLE_SLUG,
	LYON_HOLIDAY_DOG_OWNER_ARTICLE_SLUG,
	LYON_CAT_OWNER_ARTICLE_SLUG,
	ENTRUST_HOME_OWNER_ARTICLE_SLUG,
	ABSENCE_SITUATIONS_OWNER_ARTICLE_SLUG,
	AT_HOME_OWNER_ARTICLE_SLUG,
	WELFARE_OWNER_ARTICLE_SLUG,
	WELCOME_OWNER_ARTICLE_SLUG,
	DEPARTURE_OWNER_ARTICLE_SLUG,
	INCIDENT_OWNER_ARTICLE_SLUG,
	HOSPITAL_OWNER_ARTICLE_SLUG,
	TRUST_OWNER_ARTICLE_SLUG,
	AGREEMENT_OWNER_ARTICLE_SLUG,
	DOG_OWNER_ARTICLE_SLUG,
	CAT_OWNER_ARTICLE_SLUG,
	FRANCE_EXPAT_OWNER_ARTICLE_SLUG,
	RECIPROCAL_OWNER_ARTICLE_SLUG,
	PLANTS_OWNER_ARTICLE_SLUG,
	SECURITY_OWNER_ARTICLE_SLUG,
	WINTER_OWNER_ARTICLE_SLUG,
	GARDEN_OWNER_ARTICLE_SLUG,
	CHRISTMAS_OWNER_ARTICLE_SLUG,
	WEEKEND_OWNER_ARTICLE_SLUG,
	LISTING_OWNER_ARTICLE_SLUG,
	PREPARATION_OWNER_ARTICLE_SLUG,
	CHOOSING_OWNER_ARTICLE_SLUG,
	NO_PETS_OWNER_ARTICLE_SLUG,
	"expat-proprietaire-faire-garder-maison-etranger",
	REUNION_OWNER_ARTICLE_SLUG,
	TAHITI_OWNER_ARTICLE_SLUG,
	CALEDONIE_OWNER_ARTICLE_SLUG,
	"pension-chien-alternatives-guide",
	"vacances-longues-garde-animal-2-semaines"
]);
/** Déplace l'ancre vide `<h2><a id="x"></a>Titre` sur le titre lui-même. */
function hoistHeadingAnchors(html) {
	return html.replace(/<(h[23])>\s*<a id="([a-z0-9-]+)"><\/a>/g, "<$1 id=\"$2\">");
}
function ctaCopyPour(slug) {
	return withRewrittenHrefs(slug && CTA_PAR_SLUG[slug] || CTA_DEFAUT);
}
/** Inject mid-article CTA after the 2nd <h2> */
function injectCTA(html, slug) {
	let h2Count = 0;
	const slugAttr = slug ? ` data-article-slug="${slug}"` : "";
	const copy = ctaCopyPour(slug);
	return html.replace(/<h2/g, (match) => {
		h2Count++;
		if (h2Count === 3) return `<div class="article-cta-block" data-cta-block="mid"><div class="article-cta-inner"><p class="article-cta-text">${copy.midText}</p><div class="article-cta-buttons"><a href="${copy.midPrimary.href}" class="article-cta-btn article-cta-btn-primary" data-article-cta="true" data-cta-position="mid" data-cta-role="${copy.midPrimary.role}"${slugAttr}>${copy.midPrimary.label}</a>${copy.midSecondary ? `<a href="${copy.midSecondary.href}" class="article-cta-btn article-cta-btn-secondary" data-article-cta="true" data-cta-position="mid" data-cta-role="${copy.midSecondary.role}"${slugAttr}>${copy.midSecondary.label}</a>` : ""}</div></div></div>\n${match}`;
		return match;
	});
}
/** Transform :::saviez-vous ... ::: blocks */
function transformFactBoxes(content) {
	return content.replace(/:::saviez-vous\s*\n([\s\S]*?):::/g, (_, inner) => `<div class="fact-box"><div class="fact-box-icon">💡</div><div class="fact-box-content"><p class="fact-box-label">Le saviez-vous ?</p>${g.parse(inner.trim(), { async: false })}</div></div>`);
}
/** Transform :::faq ... ::: blocks into visual Q/A HTML */
/**
* Lot ART3 (29/11/2026) : un bloc :::faq placé juste sous un titre H2 de questions
* (« ## Questions fréquentes… », ancre #faq) a déjà son titre ; l'intitulé
* « Foire aux questions » s'y ajoutait et la page portait deux H2 de suite.
*/
function faqBlockHasOwnHeading(before) {
	const lines = before.split("\n").map((l) => l.trim()).filter(Boolean);
	const last = lines[lines.length - 1] ?? "";
	return /^##\s/.test(last) && (/id=["']faq["']/i.test(last) || /questions?|faq|foire/i.test(last));
}
function transformFaqBlocks(content, omitHeading = false) {
	return content.replace(/:::faq\s*\n([\s\S]*?):::/g, (_match, inner, offset) => {
		const lines = inner.split("\n");
		let html = omitHeading || faqBlockHasOwnHeading(content.slice(0, offset)) ? "<div class=\"article-faq-block\">" : "<div class=\"article-faq-block\"><h2 class=\"article-faq-heading\">Foire aux questions</h2>";
		let currentQ = "";
		let currentA = [];
		const flush = () => {
			if (currentQ && currentA.length) {
				const answer = g.parse(currentA.join("\n").trim(), { async: false });
				html += `<details class="article-faq-item"><summary class="article-faq-summary"><h3 class="article-faq-question">${currentQ}</h3></summary><div class="article-faq-answer">${answer}</div></details>`;
			}
			currentQ = "";
			currentA = [];
		};
		for (const line of lines) {
			const qMatch = line.trim().match(/^(?:\*\*(.+?)\*\*|#{2,4}\s+(.+?))\s*$/);
			if (qMatch) {
				flush();
				currentQ = (qMatch[1] ?? qMatch[2]).trim();
			} else if (currentQ) currentA.push(line);
		}
		flush();
		html += "</div>";
		return html;
	});
}
/** Add banded backgrounds to H2 sections */
function addBandedSections(html) {
	return html.split(/(?=<h2)/).map((part, i) => {
		if (i > 0 && i % 2 === 0 && part.startsWith("<h2")) return `<div class="article-banded-section">${part}</div>`;
		return part;
	}).join("");
}
/** Add end-of-article CTA */
function addEndCTA(html, slug) {
	const slugAttr = slug ? ` data-article-slug="${slug}"` : "";
	const copy = ctaCopyPour(slug);
	return html + `<div class="article-cta-block article-cta-end"><div class="article-cta-inner"><p class="article-cta-heading">${copy.endHeading}</p><p class="article-cta-text">${copy.endText}</p><div class="article-cta-buttons"><a href="${copy.endPrimary.href}" class="article-cta-btn article-cta-btn-primary" data-article-cta="true" data-cta-position="end" data-cta-role="${copy.endPrimary.role}"${slugAttr}>${copy.endPrimary.label}</a>${copy.endSecondary ? `<a href="${copy.endSecondary.href}" class="article-cta-btn article-cta-btn-secondary" data-article-cta="true" data-cta-position="end" data-cta-role="${copy.endSecondary.role}"${slugAttr}>${copy.endSecondary.label}</a>` : ""}</div></div></div>`;
}
/**
* Adapte UNIQUEMENT les CTAs end-article (data-cta-position="end") au rôle.
*
* Les liens éditoriaux placés à la main dans le markdown
* (ex. `[s'inscrire](/inscription?role=owner)` dans un paragraphe pédagogique)
* ne sont JAMAIS touchés, ils n'ont pas l'attribut `data-cta-position="end"`.
*
* Le CTA mid-article n'est pas réécrit non plus : il est masqué en CSS pour
* les utilisateurs logués via le sélecteur `[data-cta-block="mid"]`.
*/
function adaptEndCTAsForRole(html, role, slug) {
	if (!role) return html;
	return html.replace(/<a\b([^>]*?\bdata-cta-position="end"[^>]*?)>([^<]*)<\/a>/g, (full, attrs, _inner) => {
		const dataRole = attrs.match(/\bdata-cta-role="([^"]+)"/)?.[1] || null;
		if (PROJECT_GUIDE_ARTICLE_SLUGS.has(slug ?? "") && dataRole === "projet") {
			const href = CTA_PAR_SLUG[slug].endPrimary.href;
			return `<a${attrs.replace(/href="[^"]*"/, `href="${href}"`)}>${_inner}</a>`;
		}
		if (MIXED_GUIDE_ARTICLE_SLUGS.has(slug ?? "") && (dataRole === "owner" || dataRole === "sitter")) {
			const href = dataRole === "owner" ? "/sits/create" : "/profile";
			return `<a${attrs.replace(/href="[^"]*"/, `href="${href}"`)}>${_inner}</a>`;
		}
		if (ENTRAIDE_GUIDE_ARTICLE_SLUGS.has(slug ?? "") && dataRole === "entraide") {
			const href = CTA_PAR_SLUG[slug].endPrimary.href;
			return `<a${attrs.replace(/href="[^"]*"/, `href="${href}"`)}>${_inner}</a>`;
		}
		if (SITTER_PROFILE_GUIDE_ARTICLE_SLUGS.has(slug ?? "") && dataRole === "sitter") return `<a${attrs.replace(/href="[^"]*"/, "href=\"/profile\"")}>${_inner}</a>`;
		if (SITTER_GUIDE_ARTICLE_SLUGS.has(slug ?? "") && dataRole === "sitter") return full;
		if (OWNER_GUIDE_ARTICLE_SLUGS.has(slug ?? "") && dataRole === "owner") return `<a${attrs.replace(/href="[^"]*"/, "href=\"/sits/create\"")}>${_inner}</a>`;
		if (role === "owner" || role === "both") {
			if (dataRole === "owner") return `<a${attrs.replace(/href="[^"]*"/, "href=\"/sits/create\"")}>Publier une annonce →</a>`;
			if (dataRole === "sitter") return `<a${attrs.replace(/href="[^"]*"/, "href=\"/search\"")}>Trouver une garde près de chez vous →</a>`;
		}
		if (role === "sitter") {
			if (dataRole === "sitter" || dataRole === "owner") return `<a${attrs.replace(/href="[^"]*"/, "href=\"/search\"")}>Trouver une garde près de chez vous →</a>`;
		}
		return full;
	});
}
/** Strip leading H1 from content to avoid double-H1 */
function stripLeadingH1(md) {
	return md.replace(/^#\s+.+\n+/, "");
}
/**
* Enveloppe chaque tableau dans un conteneur à défilement horizontal.
* Sans cela, un tableau comparatif déborde du viewport sur mobile et casse
* la mise en page de la page entière.
*/
function wrapTables(html) {
	return html.replace(/<table[\s\S]*?<\/table>/g, (raw) => {
		const { html: labelled, cards } = labelTableForCards(dropEmptyTableHead(raw));
		return `<div class="article-table-scroll${cards ? " article-table-cards" : ""}" role="region" tabindex="0">${labelled}</div>`;
	});
}
function ArticleRenderer({ content, userRole, slug, placeholderValues }) {
	const preprocessed = transformFaqBlocks(transformFactBoxes(transformCardBlocks(transformDownloadBlocks(stripLeadingH1(interpolatePlaceholders(content, placeholderValues ?? {}))))), PROJECT_GUIDE_ARTICLE_SLUGS.has(slug ?? "") || RESOURCE_GUIDE_ARTICLE_SLUGS.has(slug ?? "") || MIXED_GUIDE_ARTICLE_SLUGS.has(slug ?? "") || ENTRAIDE_GUIDE_ARTICLE_SLUGS.has(slug ?? "") || slug === "c-est-quoi-le-house-sitting" || slug === "pet-sitting-clermont-ferrand" || slug === "chien-reactif-agressif-garde-solutions" || slug === "garde-animaux-haute-savoie-guide" || slug === "house-sitting-cadre-juridique-france" || slug === "parcs-chiens-lyon-guide-complet" || slug === "siamois-guide-race" || slug === "persan-guide-race" || slug === "maine-coon-guide-race" || slug === "malinois-guide-race-complet" || slug === "labrador-retriever-guide-race" || slug === "golden-retriever-guide-race-complet" || slug === "cavalier-king-charles-guide-race" || slug === "border-collie-guide-race-complet" || slug === "bouledogue-francais-guide-race-complet" || slug === "berger-allemand-guide-race" || slug === "berger-australien-guide-race" || slug === "bengal-guide-race" || slug === "parcs-balades-chiens-annecy-guide" || slug === "parcs-balades-chiens-grenoble-guide" || slug === "meilleures-villes-vivre-chien-autour-lyon" || slug === "pet-sitting-villeurbanne" || slug === "pet-sitting-valence-drome" || slug === "pet-sitting-venissieux" || slug === "pet-sitting-grenoble-chartreuse" || slug === "pet-sitting-saint-etienne-loire" || slug === "house-sitting-aix-les-bains" || slug === "garde-ferme-animaux-monts-du-lyonnais" || SITTER_GUIDE_ARTICLE_SLUGS.has(slug ?? "") || slug === "veterinaire-urgence-lyon-guide" || slug === "veterinaire-urgence-annecy-haute-savoie" || slug === "veterinaire-urgence-grenoble-isere" || slug === "garde-animaux-savoie-guide" || slug === "house-sitting-haute-savoie-annecy-megeve" || slug === "house-sitting-auvergne-rhone-alpes" || slug === "house-sitting-ete-aura-guide" || slug === "pet-sitting-lyon-guide-complet" || slug === "pet-sitting-lyon-ouest-lyonnais" || slug === "garde-animaux-croix-rousse-lyon" || slug === "garde-chat-presquile-lyon" || slug === "ou-faire-garder-chien-lyon-vacances" || slug === "garde-chat-domicile-lyon" || slug === "confier-sa-maison-absence-risques" || slug === "s-absenter-avec-animal-guide-solutions-2026" || slug === "garde-animaux-domicile-chien-chat" || slug === "bien-etre-animal-pendant-absence" || slug === "rediger-bonne-annonce-house-sitting" || slug === "preparer-maison-avant-garde" || slug === "house-sitting-noel-fetes-fin-annee" || slug === "house-sitting-week-end-court-sejour-aura" || slug === "house-sitting-hiver-montagne-savoie" || slug === "entretenir-jardin-pendant-absence" || slug === "arroser-plantes-pendant-vacances-guide" || slug === "securiser-maison-absence-prolongee" || slug === "francais-etranger-garde-maison-france" || slug === "echange-reciproque-garde-maison-expatries" || slug === "garde-chien-faire-garder-son-chien" || slug === "garde-chat-domicile-house-sitting" || slug === "securite-confiance-house-sitting" || slug === "commodat-garde-guardiens" || slug === "gerer-imprevu-pendant-garde" || slug === "faire-garder-animal-pendant-hospitalisation" || slug === "accueillir-gardien-bonnes-pratiques" || slug === "checklist-partir-vacances-animaux");
	let html = g.parse(preprocessed, { async: false });
	html = resolveArticleImages(html);
	html = rewriteMemberLinksInHtml(html);
	if (OWNER_GUIDE_ARTICLE_SLUGS.has(slug ?? "")) html = html.replace(/<p><strong><a href="\/inscription\?role=owner(?:&amp;|&)redirect=%2Fsits%2Fcreate">Publier mon annonce de garde<\/a><\/strong><\/p>\s*/g, "");
	else if (slug === "guardiens-gratuit-mot-des-fondateurs") {} else if (!SITTER_GUIDE_ARTICLE_SLUGS.has(slug ?? "") && !ENTRAIDE_GUIDE_ARTICLE_SLUGS.has(slug ?? "") && !MIXED_GUIDE_ARTICLE_SLUGS.has(slug ?? "") && !RESOURCE_GUIDE_ARTICLE_SLUGS.has(slug ?? "") && !PROJECT_GUIDE_ARTICLE_SLUGS.has(slug ?? "")) html = injectCTA(html, slug);
	html = addBandedSections(html);
	if (slug !== "guardiens-gratuit-mot-des-fondateurs") {
		html = addEndCTA(html, slug);
		html = adaptEndCTAsForRole(html, userRole, slug);
	}
	html = wrapTables(html);
	const isGuide = !!slug && GUIDE_ARTICLE_SLUGS.has(slug);
	if (isGuide) {
		html = hoistHeadingAnchors(html);
		html = html.replace(/<div class="article-table-scroll( article-table-cards)?" role="region" tabindex="0">/g, (_m, cards) => cards ? "<p class=\"article-table-hint article-table-hint-cards\">Faites glisser le tableau pour voir toutes les colonnes.</p><div class=\"article-table-scroll article-table-cards\" role=\"region\" tabindex=\"0\" aria-label=\"Tableau comparatif\">" : "<p class=\"article-table-hint\">Faites glisser le tableau pour voir toutes les colonnes.</p><div class=\"article-table-scroll\" role=\"region\" tabindex=\"0\" aria-label=\"Tableau comparatif, défilement horizontal\">");
	}
	const safeHtml = sanitizeHtml(html, { ADD_ATTR: [
		"target",
		"rel",
		"data-user-logged-in",
		"loading",
		"decoding"
	] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: isGuide ? "article-rich-content article-guide" : "article-rich-content",
		"data-user-logged-in": userRole ? "true" : "false",
		dangerouslySetInnerHTML: { __html: safeHtml }
	});
}
//#endregion
export { WEEKEND_OWNER_ARTICLE_SLUG as $, LYON_CAT_OWNER_ARTICLE_SLUG as A, PRESQUILE_CAT_OWNER_ARTICLE_SLUG as B, GRENOBLE_STAY_OWNER_ARTICLE_SLUG as C, HAUTE_SAVOIE_STAY_OWNER_ARTICLE_SLUG as D, HAUTE_SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG as E, MALINOIS_OWNER_ARTICLE_SLUG as F, SECURITY_OWNER_ARTICLE_SLUG as G, RECIPROCAL_OWNER_ARTICLE_SLUG as H, OWNER_GUIDE_ARTICLE_SLUGS as I, TRUST_OWNER_ARTICLE_SLUG as J, SIAMOIS_OWNER_ARTICLE_SLUG as K, PERSAN_OWNER_ARTICLE_SLUG as L, LYON_HUB_OWNER_ARTICLE_SLUG as M, LYON_WALKS_OWNER_ARTICLE_SLUG as N, LABRADOR_OWNER_ARTICLE_SLUG as O, MAINE_COON_OWNER_ARTICLE_SLUG as P, VILLEURBANNE_OWNER_ARTICLE_SLUG as Q, PLANTS_OWNER_ARTICLE_SLUG as R, GOLDEN_OWNER_ARTICLE_SLUG as S, GUIDE_ARTICLE_SLUGS as T, SAINT_ETIENNE_OWNER_ARTICLE_SLUG as U, REACTIVE_DOG_OWNER_ARTICLE_SLUG as V, SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG as W, VENISSIEUX_OWNER_ARTICLE_SLUG as X, VALENCE_OWNER_ARTICLE_SLUG as Y, VILLES_CHIEN_OWNER_ARTICLE_SLUG as Z, DEPARTURE_OWNER_ARTICLE_SLUG as _, AT_HOME_OWNER_ARTICLE_SLUG as a, sanitizeHtml as at, FARM_HOME_OWNER_ARTICLE_SLUG as b, BERGER_ALLEMAND_OWNER_ARTICLE_SLUG as c, BOULEDOGUE_FRANCAIS_OWNER_ARTICLE_SLUG as d, WELCOME_OWNER_ARTICLE_SLUG as et, CAVALIER_OWNER_ARTICLE_SLUG as f, CROIX_ROUSSE_OWNER_ARTICLE_SLUG as g, CLERMONT_ANIMALS_OWNER_ARTICLE_SLUG as h, ANNECY_WALKS_OWNER_ARTICLE_SLUG as i, resolveImagePath as it, LYON_HOLIDAY_DOG_OWNER_ARTICLE_SLUG as j, LEGAL_HOME_OWNER_ARTICLE_SLUG as k, BERGER_AUSTRALIEN_OWNER_ARTICLE_SLUG as l, CHRISTMAS_OWNER_ARTICLE_SLUG as m, AGREEMENT_OWNER_ARTICLE_SLUG as n, WEST_LYON_OWNER_ARTICLE_SLUG as nt, ArticleRenderer as o, CHOOSING_OWNER_ARTICLE_SLUG as p, SUMMER_OWNER_ARTICLE_SLUG as q, AIX_HOME_OWNER_ARTICLE_SLUG as r, WINTER_OWNER_ARTICLE_SLUG as rt, BENGAL_OWNER_ARTICLE_SLUG as s, ABSENCE_SITUATIONS_OWNER_ARTICLE_SLUG as t, WELFARE_OWNER_ARTICLE_SLUG as tt, BORDER_COLLIE_OWNER_ARTICLE_SLUG as u, DOG_OWNER_ARTICLE_SLUG as v, GRENOBLE_WALKS_OWNER_ARTICLE_SLUG as w, FRANCE_PRACTICAL_OWNER_ARTICLE_SLUG as x, ENTRUST_HOME_OWNER_ARTICLE_SLUG as y, PREPARATION_ONLY_OWNER_ARTICLE_SLUGS as z };
