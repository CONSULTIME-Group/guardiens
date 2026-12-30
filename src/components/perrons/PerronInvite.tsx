/**
 * Lot PER3 : la proposition du mois sur l'accueil, pour les gardiens comme pour les propriétaires. Une question tirée
 * des goûts du profil, « Oui » ou « Pas ce mois-ci » ; puis le groupe, dès qu'il existe. Éteint avec le drapeau « perrons ».
 */
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { usePerronsEnabled } from "@/hooks/usePerronsEnabled";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "@/lib/router-compat";
import { trackHome } from "@/components/home2/parts";
import { FAMILY_ART, LINK } from "@/components/perrons/PerronUI";
import { Portrait } from "@/components/perrons/room/RoomParts";
import { askToJoin, sayYes } from "@/lib/perronsData";
import { declineIdea, fetchIdea } from "@/lib/perronRoomData";
import { nameOf, type Idea } from "@/lib/perronRoom";
import { activityVerb, count, familyOf, isNamedActivity, monthName, refusalText } from "@/lib/perrons";
import type { OutingCategory } from "@/lib/outings";
import { ofCity } from "@/lib/cityWords";
import { outingDateLabel } from "@/lib/outings";
import fond from "@/assets/perrons/fond-sauge.webp";

const H = "m-0 font-heading text-[27px] font-semibold leading-tight [text-wrap:balance] lg:text-[32px]";

export default function PerronInvite({ space }: { space: "owner" | "sitter" }) {
  const { user } = useAuth();
  const { enabled } = usePerronsEnabled();
  const client = useQueryClient();
  const navigate = useNavigate();
  const key = ["perron-idea", user?.id ?? null];
  const { data: idea } = useQuery({ queryKey: key, queryFn: fetchIdea, enabled: enabled && !!user?.id, staleTime: 60_000 });
  const [busy, setBusy] = useState(false);
  const [asked, setAsked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!enabled || !idea || idea.state === "none") return null;
  if (idea.state === "ask" && !isNamedActivity(idea.activity)) return null;

  const act = async (go: () => Promise<{ ok: boolean; reason?: string; state?: string; slug?: string }>, after?: (r: { state?: string; slug?: string }) => void) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const r = await go();
    setBusy(false);
    if (!r.ok) { setError(refusalText(r.reason)); return; }
    after?.(r);
    await client.invalidateQueries({ queryKey: key });
  };
  const yes = (i: Extract<Idea, { state: "ask" }>) => {
    trackHome(space, "sortie_oui");
    if (i.perron) return act(() => askToJoin(i.perron!, ""), () => setAsked(true));
    return act(() => sayYes({ category: i.category as OutingCategory, activity: i.activity, month: i.month }) as Promise<{ ok: boolean; reason?: string; state?: string; slug?: string }>, (r) => { if (r.state === "opened" && r.slug) navigate(`/perron/${r.slug}`); });
  };

  const verb = isNamedActivity(idea.activity) ? activityVerb(idea.activity) : null;
  const month = monthName(idea.month);
  let title: string;
  let text: string;
  let gestures: React.ReactNode;
  if (asked) {
    title = "Votre demande est envoyée.";
    text = "Un seul oui suffit. Une notification vous préviendra.";
    gestures = null;
  } else if (idea.state === "ask") {
    title = `${verb} en ${month}, ça vous tente ?`;
    text = idea.perron ? `${count(idea.people, "personne", "personnes")} en parlent déjà, à 30 km de chez vous au plus.`.replace("Une personne en parlent", "Une personne en parle")
      : `C'est dans vos goûts. ${idea.others >= 5 ? `${idea.others} autres membres autour ${ofCity(idea.city)} aussi.` : `D'autres membres autour ${ofCity(idea.city)} aussi.`}`;
    gestures = (
      <>
        <Button type="button" size="lg" className="min-w-[132px] text-lg" disabled={busy} aria-busy={busy || undefined} onClick={() => void yes(idea)}>Oui</Button>
        <Button type="button" size="lg" variant="outline" className="text-base" disabled={busy} onClick={() => { trackHome(space, "sortie_non"); void act(() => declineIdea(idea.activity, idea.month)); }}>Pas ce mois-ci</Button>
      </>
    );
  } else if (idea.state === "waiting") {
    title = `C'est noté pour ${month}.`;
    text = `${idea.title}. On vous prévient dès qu'une deuxième personne dit oui, à 30 km à la ronde.`;
    gestures = <Link to={`/perron/${idea.slug}`} onClick={() => trackHome(space, "sortie_attente")} className={LINK}>Voir ou changer d'avis</Link>;
  } else {
    title = idea.status === "dated" && idea.starts_at ? outingDateLabel(idea.starts_at) : `Vous êtes ${count(idea.people.length + 1, "", "").trim().toLowerCase()} à vouloir y aller.`;
    text = idea.status === "dated" ? `${idea.title}. Rendez-vous : ${idea.meeting}.` : `${idea.title}. ${idea.needs_me ? "Le groupe attend votre réponse." : "Le jour se choisit ensemble."}`;
    gestures = <Button asChild size="lg" className="min-w-[160px] text-lg"><Link to={`/perron/${idea.slug}`} onClick={() => trackHome(space, "sortie_entrer")}>{idea.needs_me ? "Entrer et répondre" : "Entrer"}</Link></Button>;
  }

  return (
    <section aria-label="Une sortie près de chez vous" className="relative -mx-2 mt-8 px-7 py-9 lg:mx-0 lg:mt-10 lg:px-14 lg:py-12" data-testid="perron-invite">
      <img src={fond} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full dark:opacity-20" />
      <div className="relative flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-14">
        <img src={FAMILY_ART[familyOf(idea.activity).key]} alt="" loading="lazy" width={160} height={150} className="mx-auto h-[132px] w-[160px] object-contain lg:mx-0 lg:h-[170px] lg:w-[200px]" />
        <div className="flex flex-col items-start gap-3">
          <h2 className={H}>{title}</h2>
          <p className="m-0 max-w-xl text-[17px] leading-relaxed">{text}</p>
          {idea.state === "room" && idea.people.length > 0 && <div className="flex items-center gap-3"><span className="flex pl-3">{idea.people.slice(0, 5).map((p) => <Portrait key={p.id} person={p} size={50} className="-ml-3" />)}</span><span className="text-base text-foreground/75">{idea.people.slice(0, 5).map(nameOf).join(", ")}</span></div>}
          {gestures && <div className="flex flex-wrap items-center gap-3">{gestures}</div>}
          {error && <p role="alert" className="m-0 text-base text-destructive">{error} <Link to="/profile" className={LINK}>Ouvrir mon profil</Link></p>}
        </div>
      </div>
    </section>
  );
}
