/** Lot ACC1 : l'annonce est en ligne, puis le gardien idéal. Une préférence trie les candidatures, elle n'en retire aucune. */
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { ART, AccueilShell, ChipQuestion, MainButton, SaveFailed, TextButton, trackAccueil, useAccueilViewed } from "@/components/accueil/AccueilUI";
import LoadFailed from "@/components/shared/LoadFailed";
import { supabase } from "@/integrations/supabase/client";
import { fetchMyOwnerProfile, fetchMyProfile, invalidateMyOnboardingStatus } from "@/lib/myProfile";
import { buildAffinityWrites } from "@/lib/affinityOnboardingWrites";
import { markArrivalOnboardingDone } from "@/lib/arrivalOnboardingDone";
import { ARRIVAL_PRESENCE_OPTIONS } from "@/lib/arrival";
import { sanitizeRedirect } from "@/lib/safeRedirect";
import { trackEvent } from "@/lib/analytics";

/** Les libellés de la maquette sur les valeurs que l'affinité sait déjà lire. Le télétravail se demande une fois, avec la présence. */
export const IDEAL = [
  { value: "Retraité·e", label: "À la retraite", phrase: "une personne retraitée" }, { value: "Couple", label: "En couple", phrase: "un couple" }, { value: "Actif·ve solo", label: "En solo", phrase: "une personne seule" },
  { value: "Télétravailleur·euse", label: "En télétravail", phrase: "une personne en télétravail" }, { value: "Famille", label: "En famille", phrase: "une famille" }, { value: "Sans préférence", label: "Peu importe", phrase: "une personne attentive" },
] as const;
const PACES = [{ value: "calme", label: "Calme" }, { value: "equilibre", label: "Équilibré" }, { value: "actif", label: "Actif" }];
const PRESENCE_PHRASE: Record<string, string> = { "100% sur place": "là toute la journée", "Télétravail OK": "en télétravail chez moi", "Absences courtes OK": "libre de s'absenter quelques heures" };

export const toggleIdeal = (cur: string[], v: string): string[] => cur.includes(v) ? cur.filter((x) => x !== v) : v === "Sans préférence" ? [v] : [...cur.filter((x) => x !== "Sans préférence"), v];
export function idealSentence(ideal: string[], presence: string, pace: string): string {
  const who = IDEAL.filter((o) => ideal.includes(o.value)).map((o) => o.phrase);
  if (!who.length && !presence && !pace) return "";
  const head = who.length > 1 ? `${who.slice(0, -1).join(", ")} ou ${who[who.length - 1]}` : who[0] ?? "une personne attentive";
  return `J'aimerais ${[head, PRESENCE_PHRASE[presence]].filter(Boolean).join(", ")}${pace ? `, au rythme ${pace === "equilibre" ? "équilibré" : pace}` : ""}.`;
}

const GardienIdeal = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const sitId = params.get("sit");
  const redirect = sanitizeRedirect(params.get("redirect"));
  const [stage, setStage] = useState<"publiee" | "ideal">(sitId ? "publiee" : "ideal");
  const [owner, setOwner] = useState<{ langs: string[]; interests: string[]; ambiance: string[] } | null>(null);
  const [firstName, setFirstName] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [ideal, setIdeal] = useState<string[]>([]);
  const [presence, setPresence] = useState("");
  const [pace, setPace] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const load = () => {
    if (!user) return;
    setLoadError(false);
    Promise.all([fetchMyOwnerProfile(user.id, { fresh: true }), fetchMyProfile(user.id)]).then(([o, p]) => {
      if ((o as any).error) throw (o as any).error;
      const op = ((o as any).data ?? {}) as Record<string, any>;
      setIdeal(op.preferred_sitter_types ?? []); setPresence(op.presence_expected ?? ""); setPace(op.life_pace ?? "");
      setOwner({ langs: op.languages?.length ? op.languages : ["Français"], interests: op.interests ?? [], ambiance: op.home_ambiance ?? [] });
      setFirstName((((p as any).data?.first_name as string) ?? "").trim());
    }).catch(() => setLoadError(true));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [user?.id]);
  useAccueilViewed(stage === "publiee" ? "publiee" : "gardien-ideal", !!owner);
  if (!user) return null;
  if (loadError) return <AccueilShell step="ideal" title="Votre gardien idéal"><LoadFailed what="vos préférences" onRetry={load} /></AccueilShell>;
  if (!owner) return <main className="acc" aria-busy="true" />;
  const leave = () => navigate(redirect || (sitId ? `/sits/${sitId}` : "/dashboard"));

  if (stage === "publiee") return (
    <AccueilShell step="publiee" title="C'est en ligne">
      <div className="acc-two" data-art="left"><img src={ART.arrivee()} alt="" aria-hidden="true" className="acc-art mx-auto h-[210px] w-full lg:h-[480px]" />
        <div><h1 className="mt-2 text-center lg:text-left">{firstName ? `C'est en ligne, ${firstName}` : "C'est en ligne"}</h1>
          <div className="acc-rule mt-5 pt-5"><p className="acc-over">Et après&nbsp;?</p><p className="mt-2">Des gardiens vont lire votre annonce et vous écrire. Nous vous prévenons dès qu'un premier mot arrive.</p>
            <p className="mb-4 mt-3">D'ici là, dites-nous qui vous aimeriez chez vous : les candidatures les plus proches de vos attentes arrivent en tête.</p></div>
          <div className="acc-foot !p-0"><MainButton onClick={() => { trackAccueil("completed", "publiee"); setStage("ideal"); }}>Décrire mon gardien idéal</MainButton><TextButton onClick={leave}>Voir mon annonce</TextButton></div></div></div>
    </AccueilShell>
  );

  const ok = ideal.length > 0 && !!presence;
  const save = async () => {
    if (busy || !ok) return;
    setBusy(true); setFailed(false);
    try {
      const w = buildAffinityWrites({ userId: user.id, currentRole: (user.role as any) ?? null, chosenRole: (user.role as any) ?? "owner", needsPostal: false, postalCode: "", departementCode: null, showSitterBlock: false, showOwnerBlock: true,
        animalTypes: [], workDuringSit: "", sitterType: "", presenceExpected: presence, preferredSitterTypes: ideal, homeAmbiance: owner.ambiance, lifePace: pace, interests: owner.interests, languages: owner.langs });
      const { error } = await supabase.from("owner_profiles").upsert(w.owner as any, { onConflict: "user_id" });
      if (error) throw error;
      await markArrivalOnboardingDone(user.id, "P3", user.role);
      await invalidateMyOnboardingStatus(user.id);
      void trackEvent("affinity_onboarding_completed", { source: "/arrivee/affinites", metadata: { role: user.role, via: "arrival_v3" } });
      trackAccueil("completed", "gardien-ideal");
      leave();
    } catch { setFailed(true); } finally { setBusy(false); }
  };
  const sentence = idealSentence(ideal, presence, pace);
  return (
    <AccueilShell step="ideal" title="Votre gardien idéal" onBack={sitId ? () => setStage("publiee") : null} foot={<><MainButton busy={busy} disabled={!ok} onClick={save}>Enregistrer</MainButton><TextButton onClick={leave}>Plus tard</TextButton></>}>
      <div className="acc-two"><div>
        {sentence && <p className="acc-serif mb-4 border-b border-[var(--acc-line)] pb-4 text-[22px] font-medium leading-snug lg:hidden">{sentence}</p>}
        <h1>Votre gardien idéal</h1>
        <ChipQuestion id="ideal" label="Plutôt" multiple options={IDEAL.filter((o) => o.value !== "Télétravailleur·euse" || ideal.includes(o.value))} value={ideal} onPick={(v) => setIdeal(toggleIdeal(ideal, v))} />
        <ChipQuestion id="presence" label="Pendant votre absence" options={ARRIVAL_PRESENCE_OPTIONS} value={presence ? [presence] : []} onPick={setPresence} />
        <ChipQuestion id="rythme" label="Votre rythme, chez vous" options={PACES} value={pace ? [pace] : []} onPick={setPace} />
        <p className="mt-4" style={{ color: "var(--acc-mut)" }}>Toutes les candidatures restent visibles.</p><SaveFailed show={failed} /></div>
        <aside className="acc-side" aria-hidden="true"><p className="acc-over mb-3">En une phrase</p><div className="acc-sheet"><img src={ART.banc} alt="" className="acc-art mx-auto h-[220px]" /><p className="acc-serif mt-4 text-2xl font-medium leading-snug">{sentence || "Vos réponses s'écrivent ici."}</p></div></aside></div>
    </AccueilShell>
  );
};
export default GardienIdeal;
