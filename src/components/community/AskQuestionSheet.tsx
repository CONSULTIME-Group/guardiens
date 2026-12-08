import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useMyProfile } from "@/lib/myProfile";
import { useIsMobile } from "@/hooks/use-mobile";
import { trackEvent } from "@/lib/analytics";
import { COMMUNITY_CATEGORIES, type CommunityCategory } from "@/lib/communityCategories";
import { QUESTIONS_COPY, QUESTION_BODY_MAX, QUESTION_TITLE_MAX, askIdentityLine } from "@/lib/communityQuestions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";

/**
 * Lot QDC1 (08/12/2026) : poser une question en une feuille.
 * Une ligne de question (120 signes), des précisions facultatives, un sujet.
 * La ville et le point se remplissent en base depuis le profil
 * (community_questions_fill_place) : rien à saisir ici.
 * Feuille du bas au téléphone, fenêtre à l'ordinateur.
 */
const AskQuestionSheet = ({ open, onOpenChange, initialTitle = "", onPosted }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTitle?: string;
  onPosted: (id: string) => void;
}) => {
  const { user } = useAuth();
  const { data: profile } = useMyProfile(user?.id);
  const isMobile = useIsMobile();
  const [title, setTitle] = useState(initialTitle);
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<CommunityCategory>("autre");
  const [busy, setBusy] = useState(false);
  const [seeded, setSeeded] = useState(initialTitle);

  if (seeded !== initialTitle) {
    setSeeded(initialTitle);
    setTitle(initialTitle);
  }

  const city = (profile as { city?: string | null } | null | undefined)?.city ?? null;
  const ready = title.trim().length >= 5;

  const submit = async () => {
    if (!user || !ready) return;
    setBusy(true);
    const { data, error } = await supabase
      .from("community_questions")
      .insert({ author_id: user.id, category, title: title.trim().slice(0, QUESTION_TITLE_MAX), body: body.trim() })
      .select("id")
      .single();
    setBusy(false);
    if (error || !data) {
      const hint = String((error as { hint?: string } | null)?.hint ?? "");
      toast.error(hint === "account_not_active"
        ? "Compte non actif. Écrivez-nous depuis la page Contact pour retrouver l'accès."
        : "Envoi interrompu. Réessayez dans un instant.");
      return;
    }
    trackEvent("question_posted", { metadata: { question_id: data.id, category, with_details: body.trim().length > 0 } });
    toast.success(QUESTIONS_COPY.published);
    setTitle("");
    setBody("");
    setCategory("autre");
    onOpenChange(false);
    onPosted(data.id);
  };

  const form: ReactNode = (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => { e.preventDefault(); void submit(); }}
      data-testid="ask-question-form"
    >
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-foreground">
        {QUESTIONS_COPY.questionLabel}
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={QUESTION_TITLE_MAX}
          placeholder={QUESTIONS_COPY.questionPlaceholder}
          className="h-12 text-base font-normal"
          autoFocus
          data-testid="ask-question-title"
        />
        <span className="self-end text-xs font-normal text-muted-foreground">{title.length}/{QUESTION_TITLE_MAX}</span>
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-foreground">
        <span>{QUESTIONS_COPY.detailsLabel} <span className="font-normal text-muted-foreground">{QUESTIONS_COPY.detailsHint}</span></span>
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={QUESTION_BODY_MAX}
          rows={3}
          className="text-base font-normal"
          data-testid="ask-question-body"
        />
      </label>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold text-foreground">{QUESTIONS_COPY.subjectLegend}</legend>
        <div className="flex flex-wrap gap-2">
          {COMMUNITY_CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              aria-pressed={category === c.key}
              onClick={() => setCategory(c.key)}
              className={`h-11 rounded-full border px-3.5 text-sm ${
                category === c.key ? "border-primary bg-primary/10 font-semibold text-primary" : "border-input bg-card font-medium text-foreground"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </fieldset>
      <p className="text-sm text-muted-foreground" data-testid="ask-question-identity">{askIdentityLine(city)}</p>
      <Button type="submit" size="lg" className="h-12 rounded-2xl text-base" disabled={busy || !ready} data-testid="ask-question-submit">
        {busy ? "Publication…" : QUESTIONS_COPY.publish}
      </Button>
    </form>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="max-h-[92dvh]">
          <DrawerHeader className="text-left">
            <DrawerTitle className="font-heading text-xl">{QUESTIONS_COPY.sheetTitle}</DrawerTitle>
            <DrawerDescription className="sr-only">{QUESTIONS_COPY.introShort}</DrawerDescription>
          </DrawerHeader>
          <div className="overflow-y-auto px-4 pb-6">{form}</div>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">{QUESTIONS_COPY.sheetTitle}</DialogTitle>
          <DialogDescription className="sr-only">{QUESTIONS_COPY.introShort}</DialogDescription>
        </DialogHeader>
        {form}
      </DialogContent>
    </Dialog>
  );
};

export default AskQuestionSheet;
