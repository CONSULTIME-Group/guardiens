import { useState } from "react";
import type { useMaPage } from "@/hooks/useMaPage";
import { wordView, type WordKey, type WordPatch } from "@/lib/maPage";
import type { PhraseControl } from "./Phrase";

/** Ouvrir un mot, l'enregistrer au toucher, revenir en arrière : les mêmes gestes sur la page et dans les réponses détaillées. */
export function usePhrases(p: Pick<ReturnType<typeof useMaPage>, "answers" | "saving" | "saveWord" | "undo">, first: WordKey | null = null): PhraseControl {
  const [open, setOpen] = useState<WordKey | null>(first);
  const [done, setDone] = useState<{ word: WordKey; back: WordPatch } | null>(null);
  return {
    view: (k) => wordView(k, p.answers),
    open, done: done?.word ?? null, saving: p.saving,
    setOpen: (k) => { setOpen(k); setDone(null); },
    onPick: async (k, ids) => {
      const back = await p.saveWord(k, ids);
      if (!back) return;
      setOpen(null);
      setDone({ word: k, back });
      document.getElementById(`mot-${k}`)?.focus({ preventScroll: true });
    },
    onUndo: async () => { if (done && await p.undo(done.back)) setDone(null); },
  };
}
