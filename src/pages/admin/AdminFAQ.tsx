/** Lot OUT4 : FAQ, sur le modèle commun des contenus. Les rubriques proposées sont celles du site, une question se masque sans se perdre. */
import { useMemo, useState } from "react";
import { PenLine } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ContentMenuItem, ContentTable } from "@/components/admin/contents/ContentTable";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CONTENTS_KEY, useContentActions } from "@/hooks/useContents";
import { reportAdminReadError } from "@/lib/admin/readError";

interface FaqEntry { id: string; question: string; answer: string; category: string; sort_order: number; published: boolean }
interface FaqForm { id: string | null; question: string; answer: string; category: string }

const AdminFAQ = () => {
  const { refresh } = useContentActions();
  const [form, setForm] = useState<FaqForm | null>(null);
  const [busy, setBusy] = useState(false);
  const { data } = useQuery({
    queryKey: [...CONTENTS_KEY, "faq-entries"],
    staleTime: 0,
    queryFn: async () => {
      const { data: rows, error } = await (supabase.from("faq_entries" as never) as any).select("id, question, answer, category, sort_order, published").order("sort_order", { ascending: true });
      if (error) { reportAdminReadError("FAQ", error); throw error; }
      return rows as FaqEntry[];
    },
  });
  const entries = data ?? [];
  /** Les rubriques en ligne, dans l'ordre du site : une question ne peut plus en ouvrir une en double. */
  const categories = useMemo(() => [...new Set((data ?? []).filter((e) => e.published).map((e) => e.category))], [data]);

  const save = async () => {
    if (!form) return;
    setBusy(true);
    const values = { question: form.question.trim(), answer: form.answer.trim(), category: form.category };
    const table = supabase.from("faq_entries" as never) as any;
    // Une nouvelle question se range à la fin de sa rubrique.
    const last = Math.max(0, ...entries.filter((e) => e.category === form.category).map((e) => e.sort_order));
    const { error } = form.id ? await table.update(values).eq("id", form.id) : await table.insert({ ...values, sort_order: last + 1 });
    setBusy(false);
    if (error) { toast.error("La question n'a pas pu être enregistrée."); return; }
    toast.success(form.id ? "Question mise à jour" : "Question ajoutée");
    setForm(null);
    await refresh();
  };

  return (
    <>
      <ContentTable kind="faq"
        action={<Button size="sm" className="min-h-12 shrink-0 rounded-full px-5 text-base font-semibold" disabled={!data} onClick={() => setForm({ id: null, question: "", answer: "", category: categories[0] ?? "Fonctionnement" })}>Ajouter une question</Button>}
        hideText="La question quitte la page FAQ. Elle est gardée et se remet en ligne en un geste."
        menu={(r) => {
          const e = entries.find((x) => x.id === r.id);
          return e && <ContentMenuItem icon={<PenLine className="h-4 w-4" />} title="Modifier" text="Question, réponse et rubrique" onSelect={() => setForm({ id: e.id, question: e.question, answer: e.answer, category: e.category })} />;
        }}
      />
      <Dialog open={!!form} onOpenChange={(o) => { if (!o) setForm(null); }}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{form?.id ? "Modifier la question" : "Ajouter une question"}</DialogTitle>
            <DialogDescription>{form?.id ? "L'ancien texte reste dans les versions précédentes." : "Elle paraît sur la page FAQ dès l'enregistrement."}</DialogDescription>
          </DialogHeader>
          {form && (
            <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (form.question.trim() && form.answer.trim() && !busy) void save(); }}>
              <label className="grid gap-1.5 text-base">Question<Input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className="h-12 text-base" /></label>
              <label className="grid gap-1.5 text-base">Réponse<Textarea rows={7} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} className="text-base" /></label>
              <label className="grid gap-1.5 text-base">Rubrique
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="h-12 rounded-md border border-input bg-background px-3 text-base">
                  {[...new Set([...categories, form.category])].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <Button type="submit" className="min-h-12 text-base" disabled={!form.question.trim() || !form.answer.trim() || busy}>Enregistrer</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminFAQ;
