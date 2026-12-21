//#region node_modules/.nitro/vite/services/ssr/assets/parseFaq-DoOQM_n8.js
var FAQ_BLOCK_RE = /:::faq\s*\n([\s\S]*?):::/g;
var BOLD_Q_RE = /^(?:\*\*(.+?)\*\*|#{2,4}\s+(.+?))\s*$/;
/**
* Extract all Q/A pairs from :::faq blocks in raw markdown.
* Returns an empty array when no :::faq block is found.
*/
function parseFaqFromMarkdown(markdown) {
	const items = [];
	let match;
	while ((match = FAQ_BLOCK_RE.exec(markdown)) !== null) {
		const lines = match[1].split("\n");
		let currentQ = "";
		let currentALines = [];
		const flush = () => {
			if (currentQ && currentALines.length > 0) {
				const answer = currentALines.join("\n").trim();
				if (answer) items.push({
					question: currentQ,
					answer
				});
			}
			currentQ = "";
			currentALines = [];
		};
		for (const line of lines) {
			const qMatch = line.trim().match(BOLD_Q_RE);
			if (qMatch) {
				flush();
				currentQ = (qMatch[1] ?? qMatch[2]).trim();
			} else if (currentQ) currentALines.push(line);
		}
		flush();
	}
	return items;
}
/**
* Build a Schema.org FAQPage JSON-LD object from parsed FAQ items.
* Returns null when items is empty.
*/
function buildFaqSchema(items) {
	if (items.length === 0) return null;
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: items.map((item) => ({
			"@type": "Question",
			name: item.question,
			acceptedAnswer: {
				"@type": "Answer",
				text: item.answer.replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim()
			}
		}))
	};
}
//#endregion
export { parseFaqFromMarkdown as n, buildFaqSchema as t };
