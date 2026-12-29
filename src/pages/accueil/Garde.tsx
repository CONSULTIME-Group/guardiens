/** Lot ACC1 : « Une garde, en vrai », puis trois réponses, le mot prêt, et l'envoi. La garde montrée est une annonce ouverte. */
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { ART, AccueilShell, ChipQuestion, MainButton, SaveFailed, TextButton, trackAccueil, useAccueilViewed } from "@/components/accueil/AccueilUI";
import LoadFailed from "@/components/shared/LoadFailed";
import { trackEvent, trackFirstAction } from "@/lib/analytics";
import { invalidateMySentApplications } from "@/lib/dashboardShared";
import { invalidateMyOnboardingStatus } from "@/lib/myProfile";
import { ARRIVAL_ANIMALS, toggleAnimals } from "@/lib/arrival";
import { cityAt } from "@/lib/cityGrammar";
import { applicationWord, loadGarde, openingBio, petsPhrase, rangeFr, saveSitterAnswers, sendApplication, type GardeInfo, type SitterAnswers } from "@/lib/welcomeSit";
import { loadWelcome, type WelcomeState } from "@/lib/welcomeData";
import { Questions } from "./Questions";

type Stage = "vrai" | "questions" | "reponses" | "mot" | "envoye";
const ERRORS = {
  closed: "Cette annonce vient de se fermer aux candidatures. D'autres maisons vous attendent.",
  already: "Vous avez déjà écrit à cette personne : votre mot est dans vos messages.",
  profile: "Il manque quelques lignes à votre profil avant d'envoyer ce mot.",
  failed: "Votre mot n'est pas parti. Il est gardé à l'écran, réessayez.",
} as const;

const Garde = () => {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const id = pathname.replace(/\/+$/, "").split("/").pop() ?? "";
  const [g, setG] = useState<GardeInfo | null>(null);
  const [me, setMe] = useState<WelcomeState | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed" | "gone">("loading");
  const [stage, setStage] = useState<Stage>("vrai");
  const [a, setA] = useState<SitterAnswers>({ free: null, animals: [], comes: null });
  const [word, setWord] = useState("");
  const [edited, setEdited] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [problem, setProblem] = useState<keyof typeof ERRORS | null>(null);

  const load = () => {
    if (!user) return;
    setState("loading");
    Promise.all([loadGarde(id, user.id), loadWelcome(user.id)]).then(([garde, w]) => { setG(garde); setMe(w); setState(garde && garde.open && !garde.mine ? "ready" : "gone"); }).catch(() => setState("failed"));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [user?.id, id]);
  useEffect(() => { if (g && me && !edited) setWord(applicationWord(g, me, a)); }, [g, me, a, edited]);
  useAccueilViewed(`garde-${stage}`, state === "ready");

  if (!user) return null;
  if (state === "loading") return <main className="acc" aria-busy="true" />;
  if (state === "failed") return <AccueilShell step="garde" title="Une garde"><LoadFailed what="cette garde" onRetry={load} /></AccueilShell>;
  if (state === "gone" || !g || !me) return (
    <AccueilShell step="garde-partie" title="Une garde" foot={<MainButton onClick={() => navigate("/annonces")}>Voir les gardes ouvertes</MainButton>}>
      <img src={ART.arrivee()} alt="" aria-hidden="true" className="acc-art mx-auto h-[220px]" /><h1 className="mt-4 text-center">Cette maison a trouvé son gardien</h1><p className="acc-lead mt-2 text-center">D'autres vous attendent.</p>
    </AccueilShell>
  );

  const who = g.ownerName || "ce propriétaire";
  const range = rangeFr(g.startDate, g.endDate);
  const pets = petsPhrase(g.pets, "ses");
  const next = (from: Stage, to: Stage) => { trackAccueil("completed", `garde-${from}`, { sit_id: g.id }); setStage(to); };
  const ready = !!a.free && !!a.comes && (g.pets.length === 0 || a.animals.length > 0);

  const send = async () => {
    if (busy || !word.trim() || !ready) return;
    setBusy(true); setFailed(false); setProblem(null);
    try {
      await saveSitterAnswers(user.id, me.role, me, a);
      const out = await sendApplication(user.id, g, word);
      await invalidateMyOnboardingStatus(user.id);
      void Promise.resolve(refreshProfile?.()).catch(() => {});
      if ("reason" in out) { setProblem(out.reason); return; }
      invalidateMySentApplications(user.id);
      void trackEvent("application_submitted", { source: "accueil", metadata: { source: "accueil", sit_id: g.id, message_length: word.trim().length, edited } });
      void trackFirstAction("application_sent", { sit_id: g.id });
      next("mot", "envoye");
    } catch { setFailed(true); } finally { setBusy(false); }
  };
  const wordField = (rows: number) => (
    <label className="acc-field"><span className="lg:text-[var(--acc-terra)]">{`Votre mot à ${who}`}</span>
      <textarea rows={rows} value={word} maxLength={2000} onChange={(e) => { setWord(e.target.value); setEdited(true); }} /></label>
  );
  const alerts = <>
    <SaveFailed show={failed} />
    {problem && <div role="alert" className="mt-4 text-destructive"><p>{ERRORS[problem]}</p>
      {problem === "profile" && <TextButton onClick={() => navigate(`/profile?section=identite&next=${encodeURIComponent(pathname)}`)}>Compléter mon profil</TextButton>}
      {problem === "closed" && <TextButton onClick={() => navigate("/annonces")}>Voir les gardes ouvertes</TextButton>}
      {problem === "already" && <TextButton onClick={() => navigate("/messages")}>Ouvrir mes messages</TextButton>}</div>}
  </>;

  if (stage === "questions") return <Questions kind="gardien" onBack={() => setStage("vrai")} />;

  if (stage === "vrai") {
    const cards = [
      { art: ART.lettre(), title: "On s'écrit", text: `Vous envoyez un mot. ${who === "ce propriétaire" ? "Le propriétaire" : who} répond, vous vous appelez.` },
      { art: ART.clesPetit, title: "On se confie les clés", text: g.pets.length ? "On vous montre la maison et les habitudes des animaux." : "On vous montre la maison et ses habitudes." },
      { art: ART.chatDort(), title: "On vit là-bas", text: "Vous êtes chez vous le temps du séjour, et vous donnez des nouvelles." },
      { art: ART.sortie(), title: "On se raconte", text: "Au retour, chacun laisse un avis à l'autre." },
    ];
    return (
      <AccueilShell step="garde-vrai" title="Une garde, en vrai" onBack={() => navigate(-1)} centerFoot
        foot={g.applied ? <MainButton onClick={() => navigate("/mes-candidatures")}>Voir ma candidature</MainButton> : <><MainButton onClick={() => next("vrai", "reponses")}>{g.ownerName ? `Je me propose à ${g.ownerName}` : "Je me propose"}</MainButton><TextButton onClick={() => setStage("questions")}>J'ai une question</TextButton></>}>
        <h1 className="lg:text-center">Une garde, en vrai</h1>
        <p className="acc-lead mt-2 lg:text-center">{`${g.ownerName || "Un propriétaire"} quitte ${g.city}${range ? ` ${range}` : ""}. ${pets ? `${pets.charAt(0).toUpperCase()}${pets.slice(1)} ${g.pets.length > 1 ? "restent" : "reste"} à la maison.` : "La maison reste vivante."}`}</p>
        {g.cover && <img src={g.cover} alt={`La maison ${cityAt(g.city)}`} className="mt-4 h-[118px] w-full rounded-[18px] object-cover lg:hidden" />}
        <ul className="mt-3 lg:mt-7 lg:grid lg:grid-cols-4 lg:gap-9">{cards.map((c) => (
          <li key={c.title} className="flex items-center gap-4 py-2 lg:block"><img src={c.art} alt="" aria-hidden="true" className="acc-art h-[74px] w-[78px] flex-none lg:h-[170px] lg:w-full" />
            <div><h2 className="acc-serif text-[19px] font-semibold lg:mt-3 lg:text-2xl">{c.title}</h2><p style={{ color: "var(--acc-mut)" }}>{c.text}</p></div></li>))}</ul>
      </AccueilShell>
    );
  }

  if (stage === "reponses") return (
    <AccueilShell step="garde-reponses" title="Votre mot" onBack={() => setStage("vrai")} right={null}
      foot={<><span className="contents lg:hidden"><MainButton disabled={!ready} onClick={() => next("reponses", "mot")}>Écrire mon mot</MainButton></span><span className="hidden lg:contents"><MainButton disabled={!ready} busy={busy} onClick={send}>Envoyer ma candidature</MainButton></span><TextButton onClick={() => { trackAccueil("completed", "garde-reponses", { sit_id: g.id, choice: "autres_dates" }); navigate("/annonces"); }}>Ces dates ne me vont pas</TextButton></>}>
      <div className="acc-two !items-start">
        <div>
          <h1>Trois réponses, et votre mot est prêt</h1>
          <ChipQuestion id="libre" label={range ? `Libre ${range}\u00a0?` : "Libre à ces dates ?"} options={[{ value: "oui", label: "Oui, tout du long" }, { value: "presque", label: "Presque, à voir" }]} value={a.free ? [a.free] : []} onPick={(v) => setA({ ...a, free: v as SitterAnswers["free"] })} />
          <ChipQuestion id="animaux" label="À l'aise avec" multiple options={ARRIVAL_ANIMALS.map((x) => ({ value: x, label: x }))} value={a.animals} onPick={(v) => setA({ ...a, animals: toggleAnimals(a.animals, a.animals.includes(v) ? a.animals.filter((x) => x !== v) : [...a.animals, v]) })} />
          <ChipQuestion id="venir" label="Vous venez" options={[{ value: "Solo", label: "En solo" }, { value: "Couple", label: "En couple" }, { value: "Famille", label: "En famille" }]} value={a.comes ? [a.comes] : []} onPick={(v) => setA({ ...a, comes: v as SitterAnswers["comes"] })} />
          <p className="acc-rule mt-5 pt-4" style={{ color: "var(--acc-mut)" }}><b className="font-semibold" style={{ color: "var(--acc-ink)" }}>Votre profil s'ouvrira ainsi, si votre présentation est vide.</b> {openingBio(me, a)}</p>
        </div>
        <div className="acc-side">{wordField(13)}{alerts}</div>
      </div>
    </AccueilShell>
  );

  if (stage === "mot") return (
    <AccueilShell step="garde-mot" title="Votre mot" onBack={() => setStage("reponses")} foot={<MainButton busy={busy} disabled={!word.trim()} onClick={send}>Envoyer ma candidature</MainButton>}>
      <h1>{`Votre mot à ${who}`}</h1><p className="acc-lead mb-4 mt-2">Il est prêt. Une phrase bien à vous fera la différence.</p>
      {wordField(13)}{alerts}
    </AccueilShell>
  );

  return (
    <AccueilShell step="garde-envoye" title="Votre mot est parti">
      <div className="acc-two !items-start">
        <section className="text-center lg:text-left"><img src={ART.lettre()} alt="" aria-hidden="true" className="acc-art mx-auto h-[160px] lg:h-[230px]" />
          <h1 className="mt-3">{g.ownerName ? `Votre mot est parti chez ${g.ownerName}` : "Votre mot est parti"}</h1>
          <p className="mt-3">Sa réponse arrivera dans vos messages. En attendant, vous pouvez écrire ailleurs.</p>
          <TextButton onClick={() => navigate("/annonces")}>Voir d'autres gardes</TextButton></section>
        <section data-phone-only className="acc-rule mt-5 pt-5 lg:mt-0 lg:pt-0"><img src={ART.chalet()} alt="" aria-hidden="true" className="acc-art mx-auto hidden h-[230px] lg:block" />
          <h2 className="acc-serif text-2xl font-semibold lg:mt-3 lg:text-[32px] lg:leading-tight">Et votre maison, qui la garde quand vous partez&nbsp;?</h2>
          <p className="mb-4 mt-2" style={{ color: "var(--acc-mut)" }}>Un membre y séjourne et en prend soin, avec vos animaux ou sans eux.</p>
          <div className="acc-foot !p-0"><MainButton onClick={() => { trackAccueil("completed", "garde-envoye", { choice: "maison" }); navigate("/arrivee/partir"); }}>Faire garder ma maison</MainButton><TextButton onClick={() => navigate("/dashboard")}>Une autre fois</TextButton></div></section>
      </div>
    </AccueilShell>
  );
};
export default Garde;
