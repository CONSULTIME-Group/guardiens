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

const FORMAT_LABEL: Record<string, string> = { pdf: "PDF", docx: "Word", odt: "Word" };

const LINK_LINE = /^(?:[-*]\s+)?\[([^\]]+)\]\((\/telechargements\/[a-z0-9-]+\.(pdf|docx|odt))\)\s*$/i;

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function stripInlineMarkdown(text: string): string {
  return text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/(^|\s)\*(.+?)\*(?=\s|$)/g, "$1$2");
}

/** La carte dit déjà « Gratuit, sans inscription » : la note ne le répète pas. */
export function withoutFreeMention(note: string): string {
  const rest = note.replace(/^Gratuit(?:e|s|es)?,\s*sans inscription\s*[.:]\s*/i, "").trim();
  return rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : "";
}

export function downloadItemHtml(label: string, href: string, ext: string): string {
  const format = FORMAT_LABEL[ext.toLowerCase()] ?? ext.toUpperCase();
  const parts = label.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
  const title = (parts ? parts[1] : label).trim();
  const details = parts ? parts[2].trim() : format;
  const file = href.split("/").pop() ?? "";
  return (
    `<a class="article-download-item" href="${href}" download data-download-file="${escapeHtml(file)}">` +
    `<span class="article-download-badge">${format}</span>` +
    `<span class="article-download-text"><span class="article-download-title">${escapeHtml(title)}</span>` +
    `<span class="article-download-meta">${escapeHtml(details)} · Gratuit, sans inscription</span></span>` +
    `<span class="article-download-cta">Télécharger</span></a>`
  );
}

export function transformDownloadBlocks(markdown: string): string {
  return markdown.replace(/:::telechargement[ \t]*\n([\s\S]*?):::/g, (whole, inner: string) => {
    const items: string[] = [];
    const notes: string[] = [];
    for (const raw of inner.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      const link = line.match(LINK_LINE);
      if (link) items.push(downloadItemHtml(link[1], link[2], link[3]));
      else notes.push(escapeHtml(stripInlineMarkdown(line)));
    }
    if (!items.length) return inner;
    const label = items.length > 1 ? "Modèles gratuits à télécharger" : "Modèle gratuit à télécharger";
    const noteText = withoutFreeMention(notes.join(" "));
    const note = noteText ? `<p class="article-download-note">${noteText}</p>` : "";
    return `\n<div class="article-download-block"><p class="article-download-label">${label}</p>${items.join("")}${note}</div>\n`;
  });
}
