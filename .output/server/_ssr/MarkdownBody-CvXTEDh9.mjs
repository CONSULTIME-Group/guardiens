import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Markdown } from "../_libs/react-markdown~FAQ-OLBOG9Py~CityPage-DnT_R0u-~BreedPage-B5DFCn0i+[...].mjs";
import { t as gfmTable } from "../_libs/micromark-extension-gfm-table.mjs";
import { t as gfmStrikethrough } from "../_libs/micromark-extension-gfm-strikethrough~FAQ-OLBOG9Py~CityPage-DnT_R0u-~BreedPage-B5DFCn0i+[...].mjs";
import { t as gfmTaskListItem } from "../_libs/micromark-extension-gfm-task-list-item~FAQ-OLBOG9Py~CityPage-DnT_R0u-~BreedPage-B5DFCn0i+[...].mjs";
import { t as gfmTableFromMarkdown } from "../_libs/mdast-util-gfm-table.mjs";
import { t as gfmStrikethroughFromMarkdown } from "../_libs/mdast-util-gfm-strikethrough.mjs";
import { t as gfmTaskListItemFromMarkdown } from "../_libs/mdast-util-gfm-task-list-item.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MarkdownBody-CvXTEDh9.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Extensions GitHub Flavored Markdown, sans l'autolink littéral.
*
* L'autolink littéral de remark-gfm embarque une expression régulière à
* lookbehind, que Safari iOS avant 16.4 refuse d'analyser : le module entier
* échoue au chargement et la page reste blanche (constaté sur iOS 15.8).
* On compose donc seulement les tableaux, le barré et les listes de tâches.
* Les liens markdown classiques [texte](url) restent pris en charge par le
* coeur de micromark, ils ne dépendent pas de cette extension.
*/
function remarkGfmSansAutolink() {
	const data = this.data();
	const add = (champ, valeurs) => {
		(data[champ] || (data[champ] = [])).push(...valeurs);
	};
	add("micromarkExtensions", [
		gfmTable(),
		gfmStrikethrough(),
		gfmTaskListItem()
	]);
	add("fromMarkdownExtensions", [
		gfmTableFromMarkdown(),
		gfmStrikethroughFromMarkdown(),
		gfmTaskListItemFromMarkdown()
	]);
}
/**
* Rendu markdown enrichi, avec support des tableaux, du texte barré et des
* listes de tâches. Les tableaux larges sont encapsulés dans un conteneur
* défilant horizontalement pour rester lisibles sur mobile sans faire
* déborder la page.
*/
function MarkdownBody({ children, components }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Markdown, {
		remarkPlugins: [remarkGfmSansAutolink],
		components: {
			table: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", {
					className: "w-full border-collapse text-sm min-w-[480px]",
					children
				})
			}),
			thead: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
				className: "bg-muted",
				children
			}),
			th: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
				className: "border-b border-border p-3 text-left font-semibold align-bottom",
				children
			}),
			td: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
				className: "border-b border-border p-3 align-top",
				children
			}),
			tr: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
				className: "border-b border-border last:border-b-0",
				children
			}),
			...components
		},
		children
	});
}
//#endregion
export { MarkdownBody as t };
