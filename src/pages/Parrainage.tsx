/**
 * Lot PAR1 (29/12/2026, maquette validée par Jérémie) : une invitation, deux étapes
 * qui rapportent des points, et le suivi de chaque filleul.
 */
import { useQuery } from "@tanstack/react-query";
import { Copy, Mail, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import PageMeta from "@/components/PageMeta";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import LoadFailed from "@/components/shared/LoadFailed";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { formatFirstName } from "@/lib/formatFirstName";
import letter from "@/assets/aquarelles/es-vide-lettre-384.webp";

type Step = "inscrit" | "profil" | "actif";
interface MyReferrals { code: string; referrals: Array<{ first_name: string | null; step: Step; points: number }> }

const STEP_LABEL: Record<Step, string> = {
  inscrit: "Inscription faite, profil en cours",
  profil: "Profil rempli",
  actif: "Première annonce ou première garde faite",
};
const REWARDS = [
  { label: "Son profil est rempli à 60 %", points: 10 },
  { label: "Sa première annonce ou sa première garde", points: 25 },
];

const inviteUrl = (code: string, channel: string) =>
  `https://guardiens.fr/inscription?ref=${encodeURIComponent(code)}&utm_source=${channel}&utm_medium=referral&utm_campaign=parrainage`;
const INVITE_TEXT = "Je vous invite sur Guardiens : on y garde des maisons et des animaux, et on se donne des coups de main entre gens du coin. C'est gratuit.";
const track = (channel: string) => void trackEvent("referral_link_copied", { source: "/parrainage", metadata: { channel } });

async function copyLink(code: string) {
  try {
    await navigator.clipboard.writeText(inviteUrl(code, "copy"));
    track("copy");
    toast.success("Lien copié");
  } catch {
    toast.error("La copie a échoué. Sélectionnez le lien affiché pour le copier.");
  }
}

async function shareLink(code: string) {
  if (!navigator.share) return copyLink(code);
  try {
    await navigator.share({ title: "Guardiens", text: INVITE_TEXT, url: inviteUrl(code, "native") });
    track("native");
  } catch { /* fenêtre de partage refermée */ }
}

function Invite({ code }: { code: string }) {
  const mail = `mailto:?subject=${encodeURIComponent("Une invitation sur Guardiens")}&body=${encodeURIComponent(`${INVITE_TEXT}\n\n${inviteUrl(code, "email")}`)}`;
  return (
    <div className="space-y-3" data-testid="referral-invite">
      <Button size="lg" className="min-h-12 w-full md:hidden" onClick={() => void shareLink(code)}>
        <Share2 className="mr-2 h-5 w-5" aria-hidden="true" /> Envoyer mon invitation
      </Button>
      <Button variant="outline" className="min-h-12 w-full md:hidden" onClick={() => void copyLink(code)}>
        <Copy className="mr-2 h-5 w-5" aria-hidden="true" /> Copier mon lien
      </Button>
      <p className="select-all break-all rounded-xl bg-muted px-4 py-3 text-[15px] text-foreground">{`https://guardiens.fr/inscription?ref=${code}`}</p>
      <div className="hidden items-center gap-3 md:flex">
        <Button size="lg" onClick={() => void copyLink(code)}>
          <Copy className="mr-2 h-5 w-5" aria-hidden="true" /> Copier mon lien
        </Button>
        <Button variant="outline" className="min-h-12" asChild>
          <a href={mail} onClick={() => track("email")}><Mail className="mr-2 h-5 w-5" aria-hidden="true" /> Envoyer par email</a>
        </Button>
      </div>
    </div>
  );
}

function Referrals({ items }: { items: MyReferrals["referrals"] }) {
  return (
    <section aria-labelledby="mes-filleuls" className="space-y-2">
      <h2 id="mes-filleuls" className="font-heading text-2xl font-semibold text-foreground">Vos filleuls</h2>
      {items.length === 0 ? (
        <p className="text-base leading-relaxed text-muted-foreground">Votre premier filleul s'affichera ici dès son inscription avec votre lien.</p>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((r, i) => (
            <li key={i} className="flex items-center justify-between gap-4 py-3.5">
              <span className="min-w-0">
                <span className="block text-base font-medium text-foreground">{r.first_name ? formatFirstName(r.first_name) : "Nouveau membre"}</span>
                <span className="block text-[15px] text-muted-foreground">{STEP_LABEL[r.step] ?? STEP_LABEL.inscrit}</span>
              </span>
              <span className="shrink-0 text-base font-semibold text-primary">{r.points > 0 ? `+${r.points} points` : r.step === "inscrit" ? "En route" : ""}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const ParrainagePage = () => {
  const { user, loading } = useAuth();
  const { data, isError, refetch } = useQuery({
    queryKey: ["my-referrals", user?.id],
    enabled: !!user?.id,
    queryFn: async (): Promise<MyReferrals> => {
      const { data: res, error } = await supabase.rpc("my_referrals");
      if (error) throw error;
      const r = res as unknown as MyReferrals | null;
      if (!r?.code) throw new Error("referral_code_missing");
      return { code: r.code, referrals: Array.isArray(r.referrals) ? r.referrals : [] };
    },
  });

  return (
    <div>
      <PageMeta
        title="Parrainage Guardiens, invitez vos proches"
        description="Invitez un ami sur Guardiens avec votre lien personnel. Guardiens est gratuit, et chaque filleul vous rapporte des points."
      />
      <PageBreadcrumb items={[{ label: "Parrainage" }]} />

      <div className="mx-auto max-w-5xl space-y-10 px-4 pb-12 pt-2 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2 md:gap-14">
          <div className="space-y-5">
            <header className="space-y-3">
              <img src={letter} alt="" width={384} height={384} className="h-24 w-24 object-contain md:h-32 md:w-32" />
              <h1 className="font-heading text-3xl font-semibold text-foreground md:text-4xl">Invitez quelqu'un que vous aimez bien</h1>
              <p className="text-base leading-relaxed text-muted-foreground md:text-lg">Un ami qui voyage, une amie qui adore les chats. Guardiens est gratuit.</p>
            </header>
            {data ? (
              <Invite code={data.code} />
            ) : isError ? (
              <LoadFailed what="Votre lien d'invitation est momentanément indisponible." onRetry={() => void refetch()} />
            ) : user || loading ? (
              <p role="status" className="min-h-24 text-base text-muted-foreground">Chargement de votre lien…</p>
            ) : (
              <div className="space-y-3">
                <p className="text-base text-foreground">Votre lien personnel vous attend dans votre compte.</p>
                <Button size="lg" className="min-h-12 w-full md:w-auto" asChild>
                  <Link to="/login?redirect=/parrainage">Me connecter</Link>
                </Button>
              </div>
            )}
          </div>

          <section aria-labelledby="points-parrain" className="space-y-2 md:self-center">
            <h2 id="points-parrain" className="font-heading text-2xl font-semibold text-foreground">Vos points, en deux étapes</h2>
            <ol className="divide-y divide-border">
              {REWARDS.map((r) => (
                <li key={r.points} className="flex items-center justify-between gap-4 py-3.5 text-base text-foreground">
                  <span>{r.label}</span>
                  <span className="shrink-0 font-semibold text-primary">+{r.points} points</span>
                </li>
              ))}
            </ol>
            <p className="text-[15px] leading-relaxed text-muted-foreground">
              Jusqu'à 5 filleuls récompensés par an. Les points arrivent dans la nuit et comptent pour{" "}
              <Link to="/grades" className="text-primary underline underline-offset-2">votre grade</Link>.
            </p>
          </section>
        </div>
        {data && <Referrals items={data.referrals} />}
      </div>
    </div>
  );
};

export default ParrainagePage;
