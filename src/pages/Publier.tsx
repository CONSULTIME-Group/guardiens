import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { ChevronRight } from "lucide-react";
import PageMeta from "@/components/PageMeta";
import { useAuth } from "@/contexts/AuthContext";
import { useOutingsEnabled } from "@/hooks/useOutingsEnabled";
import { trackEvent } from "@/lib/analytics";
import { AVAILABILITY_COPY, PUBLISH_COPY, publishChoices, type PublishKind } from "@/lib/publishChoices";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { fetchMySitterProfile, patchMyProfileCache } from "@/lib/myProfile";
import { toast } from "sonner";
import PublierV2 from "@/components/home2/PublierV2";
import { isHomeV2On } from "@/lib/homeV2";
import spotChat from "@/assets/missions/spot-chat-480.webp";
import spotBricolage from "@/assets/missions/spot-bricolage-480.webp";
import spotJeux from "@/assets/missions/spot-jeux-480.webp";
import spotVerger from "@/assets/missions/spot-verger-480.webp";

const ART: Record<PublishKind, string> = { garde: spotChat, coup_de_main: spotBricolage, sortie: spotJeux, chantier: spotVerger };

/**
 * Lot PUB-R2 : interrupteur « Je suis disponible » en tête de /publier côté
 * gardien. sitter_profiles.is_available décide qui entre dans l'invitation
 * groupée des gardiens les plus proches et dans le filtre « disponibles » de la
 * recherche. Rien n'est affiché tant que la valeur n'est pas lue.
 */
function AvailabilityToggle({ userId }: { userId: string }) {
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancel = false;
    fetchMySitterProfile(userId, { fresh: true }).then(({ data }) => {
      if (!cancel) setOn(!!data?.is_available);
    });
    return () => { cancel = true; };
  }, [userId]);

  if (on === null) return null;

  const toggle = async (next: boolean) => {
    setBusy(true);
    const { error } = await supabase.from("sitter_profiles").update({ is_available: next }).eq("user_id", userId);
    setBusy(false);
    if (error) {
      toast.error(AVAILABILITY_COPY.error);
      return;
    }
    setOn(next);
    patchMyProfileCache(userId, { is_available: next }, "my-sitter-profile");
    void trackEvent("sitter_availability_toggled", { source: "publier", metadata: { on: next, source: "publier" } });
  };

  return (
    <div
      data-testid="publish-availability"
      className={`flex items-center gap-3.5 rounded-2xl border-2 p-4 ${on ? "border-primary bg-primary/10" : "border-border bg-card"}`}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">{AVAILABILITY_COPY.eyebrow}</span>
        <label htmlFor="publish-availability-switch" className="text-[19px] font-semibold leading-snug">
          {AVAILABILITY_COPY.title}
        </label>
        <span className="text-[15px] leading-relaxed text-muted-foreground" aria-live="polite">
          {on ? AVAILABILITY_COPY.on : AVAILABILITY_COPY.off}
        </span>
      </span>
      <Switch id="publish-availability-switch" checked={on} disabled={busy} onCheckedChange={toggle} className="shrink-0" />
    </div>
  );
}

/**
 * Lot SORT9 : le bouton « Publier » mène ici, dans les deux espaces.
 * Une carte par type de publication, la première est celle de l'espace.
 */
const Publier = () => {
  const { user, activeRole } = useAuth();
  const outings = useOutingsEnabled();
  const effectiveRole = user?.role === "both" ? activeRole : user?.role;
  const space = effectiveRole === "owner" ? "owner" : "sitter";
  const sitterOnly = user?.role === "sitter";
  const choices = publishChoices(space, outings.enabled, sitterOnly);

  const homeV2 = isHomeV2On();
  useEffect(() => {
    if (homeV2) return;
    trackEvent("publish_chooser_viewed", { metadata: { space } });
  }, [space, homeV2]);

  if (homeV2) {
    return <PublierV2 userId={user?.id} space={space} outingsOpen={outings.enabled} sitterOnly={sitterOnly} availability={space === "sitter" && user?.id ? <AvailabilityToggle userId={user.id} /> : undefined} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-5 pb-10 pt-6">
      <PageMeta title={PUBLISH_COPY.title} description={PUBLISH_COPY.intro} path="/publier" noindex />
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-[30px] font-bold leading-tight">{PUBLISH_COPY.title}</h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          {choices.length === 4 ? PUBLISH_COPY.intro : PUBLISH_COPY.introThree}
        </p>
      </div>
      {space === "sitter" && user?.id && (
        <>
          <AvailabilityToggle userId={user.id} />
          <p className="mt-1 text-sm font-semibold uppercase tracking-[0.06em] text-muted-foreground">{AVAILABILITY_COPY.others}</p>
        </>
      )}
      <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-4" data-testid="publish-choices">
        {choices.map((c, index) => (
          <li key={c.kind}>
            <Link
              to={c.to}
              onClick={() => trackEvent("publish_chooser_clicked", { metadata: { kind: c.kind, space, rank: index + 1 } })}
              className={`flex h-full items-center gap-3.5 rounded-2xl border-[1.5px] p-4 no-underline text-foreground md:flex-col md:items-start md:p-5 ${
                index === 0 && space === "owner" ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/60"
              }`}
            >
              <img src={ART[c.kind]} alt="" width={76} height={76} className="h-[76px] w-[76px] shrink-0 object-contain md:h-24 md:w-24" />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-pastel-honey-ink">{c.eyebrow}</span>
                <span className="text-[19px] font-semibold leading-snug">{c.title}</span>
                <span className="text-sm leading-relaxed text-muted-foreground">{c.text}</span>
              </span>
              <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-primary md:hidden" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-center text-sm leading-relaxed text-muted-foreground">{PUBLISH_COPY.footer}</p>
    </div>
  );
};

export default Publier;
