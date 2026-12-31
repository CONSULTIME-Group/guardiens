/** Citation réelle de la bio, coupée proprement sur un mot. */
export function cardQuote(bio: string | null | undefined, max = 120): string | null {
  const t = (bio ?? "").replace(/\s+/g, " ").trim();
  if (!t) return null;
  const m = t.match(/^[^.!?…]+[.!?…]/);
  const first = (m ? m[0] : t).trim();
  if (first.length <= max) return first;
  const cut = first.slice(0, max + 1);
  const sp = cut.lastIndexOf(" ");
  const base = (sp > max * 0.5 ? cut.slice(0, sp) : first.slice(0, max)).replace(/[\s,;:.]+$/, "");
  return `${base}…`;
}
