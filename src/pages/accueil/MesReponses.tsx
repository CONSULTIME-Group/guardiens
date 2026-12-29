/** Lot ACC1 : « Ce que vous nous avez dit », et à quoi cela sert. Chaque réponse se change en un geste. */
import { useEffect, useState } from "react";
import { useNavigate } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { AccueilShell, MainButton, SaveFailed, trackAccueil, useAccueilViewed } from "@/components/accueil/AccueilUI";
import LoadFailed from "@/components/shared/LoadFailed";
import { loadWelcome, saveAnswers, type WelcomeState } from "@/lib/welcomeData";
import { DREAM_PLACES, TRAVEL_MODES, editPath, type WelcomeWish } from "@/lib/welcome";
import { detailsFor, tasteLabel, tasteSentence } from "@/lib/tastes";

const WISH: Record<WelcomeWish, string> = { garder: "garder une maison", confier: "confier la vôtre", sortir: "sortir", service: "rendre service", aventure: "vivre une aventure" };

export default function MesReponses() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [s, setS] = useState<WelcomeState | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = () => { if (!user) return; setLoadError(false); loadWelcome(user.id).then(setS).catch(() => setLoadError(true)); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [user?.id]);
  useAccueilViewed("mes-reponses", !!s);
  if (!user) return null;
  if (loadError) return <AccueilShell step="reponses" title="Vos réponses"><LoadFailed what="vos réponses" onRetry={load} /></AccueilShell>;
  if (!s) return <main className="acc" aria-busy="true" />;
  const detail = detailsFor(s.interests).map((d) => tasteSentence(d, s.tastes)).filter(Boolean)[0];
  const rows = [
    { t: "Ce qui vous tente", v: s.wishes.map((w) => WISH[w]).join(", "), seen: true, use: "Pour organiser votre espace", to: editPath("tente") },
    { t: "Vous aimez", v: s.interests.slice(0, 5).map((x) => tasteLabel(x).toLowerCase()).join(", "), seen: true, use: "Pour les sorties et les coups de main", to: editPath("gouts") },
    { t: "En détail", v: detail ?? "", seen: false, use: "Pour les propositions", to: editPath("affiner") },
    { t: "Vous vous déplacez", v: TRAVEL_MODES.find((m) => m.value === s.travelMode)?.label ?? "", seen: true, use: "Pour les gardes et les points de départ", to: editPath("moi") },
    { t: "Vous rêvez d'aller", v: DREAM_PLACES.find((d) => d.value === s.dreamPlace)?.label ?? "", seen: true, use: "Pour donner envie de vous écrire", to: editPath("moi") },
    { t: "Pour une sortie, vous iriez", v: s.outingKm ? `jusqu'à ${s.outingKm} km` : "", seen: false, use: "Pour les sorties", to: editPath("moi") },
  ];
  /** Enregistre l'accord aux propositions ; en échec, la case revient à son état. */
  const proposals = async (on: boolean) => {
    setBusy(true); setFailed(false);
    const before = s;
    setS({ ...s, proposals: on });
    try { setS({ ...before, proposals: on, answeredAt: await saveAnswers(user.id, before.answeredAt, { proposals: on }) }); } catch { setS(before); setFailed(true); } finally { setBusy(false); }
  };
  const confirm = async () => {
    setBusy(true); setFailed(false);
    try { await saveAnswers(user.id, s.answeredAt, {}, ["wishes", "interests", "tastes", "travel_mode", "outing_km", ...(s.dreamPlace ? ["dream_place" as const] : [])]); trackAccueil("completed", "mes-reponses"); navigate("/dashboard"); } catch { setFailed(true); } finally { setBusy(false); }
  };
  return (
    <AccueilShell step="reponses" title="Ce que vous nous avez dit" onBack={() => navigate(-1)} foot={<MainButton busy={busy} onClick={confirm}>Tout est encore vrai</MainButton>}>
      <h1>Ce que vous nous avez dit</h1><p className="acc-lead mt-2">Et à quoi cela sert. Vous changez tout, quand vous voulez.</p>
      <ul className="mt-4 lg:grid lg:grid-cols-2 lg:gap-x-16">{rows.map((r) => (
        <li key={r.t} className="acc-rule flex items-center gap-3 py-3"><div className="min-w-0 flex-1"><p>{r.t} <span className="acc-serif text-lg font-semibold" style={{ color: r.v ? "var(--acc-green)" : "var(--acc-terra)" }}>{r.v || "à préciser"}</span></p><p className="text-[15px]" style={{ color: "var(--acc-mut)" }}>{r.use}. {r.seen ? "Visible sur votre fiche." : "Entre vous et nous."}</p></div>
          <button type="button" className="acc-link" aria-label={`Changer : ${r.t.toLowerCase()}`} onClick={() => navigate(r.to)}>Changer</button></li>))}</ul>
      <label className="acc-rule flex min-h-[60px] items-center gap-3 pt-3"><input type="checkbox" className="h-6 w-6" style={{ accentColor: "var(--acc-green)" }} checked={s.proposals} disabled={busy} onChange={(e) => proposals(e.target.checked)} />Me faire des propositions à partir de mes réponses</label>
      <SaveFailed show={failed} />
    </AccueilShell>
  );
}
