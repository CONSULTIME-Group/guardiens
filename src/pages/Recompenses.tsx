/**
 * Lot CLE9 (10/12/2026, maquette v2 « Mes récompenses, en trois temps ») :
 * la page dit à quoi elle sert, puis se lit en trois temps (mon grade, gagner
 * des points, ma collection), sur deux colonnes à l'ordinateur.
 *
 * Lots CLE4b et CLE4c (09/12/2026, maquette « Récompenses » du canevas CLE4 et
 * CLE5, section ménagerie ajoutée le 09/12, « ok go » de Jérémie) : la page
 * Récompenses du membre connecté.
 *
 * Grade et quêtes (blocs du tableau de bord), ménagerie (animaux gardés,
 * espèces, races, jours, records, côté propriétaire gardiens et jours par
 * animal), cartes (trois au choix sur le profil), timbres par commune, barème.
 * Drapeau keys_enabled fermé : la page renvoie au tableau de bord, sauf pour un
 * compte admin (recette).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Navigate, useSearchParams } from "@/lib/router-compat";
import { ChevronDown } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { isLookOn } from "@/lib/lookPreview";
import PageMeta from "@/components/PageMeta";
import { useKeysEnabled, useMyGrade } from "@/hooks/useKeysGrades";
import KeysTour from "@/components/keys/KeysTour";
import { useMyMenagerie, useMyRewards, useRewardsSettings, type RewardCard, type RewardStamp } from "@/hooks/useKeysRewards";
import { SeasonStampsSection } from "@/components/keys/KeysCoinCard";
import { CarnetSection } from "@/components/keys/Carnet";
import { GradeHero, HandRule, PointsGuide, RewardsHeader, RewardsSoon, SectionTitle, Trousseau, WeekSection } from "@/components/keys/Rewards";
import { ALBUM_SUB, CARNET_LABEL } from "@/lib/keysCarnet";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  cardImage,
  groupStamps,
  stampImage,
  menagerieProfileLine,
  ownerPendantLine,
  recordLines,
  sinceLabel,
  speciesChips,
  speciesImage,
  teamLine,
  type MyMenagerie,
} from "@/lib/keysMenagerie";
import { trackEvent } from "@/lib/analytics";
import FranceStampsMap from "@/components/keys/FranceStampsMap";

export const PROFILE_CARDS_MAX = 3;
const fmt = (n: number) => n.toLocaleString("fr-FR");

function Tile({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-[14px] bg-[#F6EFE6] px-[12px] py-[10px]">
      <p className="font-heading text-[24px] font-semibold leading-none text-foreground">{fmt(value)}</p>
      <p className="mt-1 text-[12.5px] text-muted-foreground">{label}</p>
    </div>
  );
}

export function MenagerieSection({ m }: { m: MyMenagerie }) {
  const settings = useRewardsSettings();
  const s = m.sitter;
  const owner = (m.owner?.pets ?? []).map((p) => ({ p, line: ownerPendantLine(p) })).filter((x) => x.line);
  if (!s && owner.length === 0) return null;
  const since = s ? sinceLabel(s.since) : null;
  const records = s ? recordLines(s) : [];
  const team = s ? teamLine(s.by_species) : null;
  const profileLine = s ? menagerieProfileLine(s.animals, s.breeds) : null;

  return (
    <CarnetSection id="menagerie" title="Ma ménagerie" sub={since} testId="menagerie-section">

      {s && (
        <>
          <p className="flex items-end gap-3.5 text-foreground" data-testid="menagerie-total">
            <span className="font-heading text-[64px] font-semibold leading-[0.9] text-primary">{fmt(s.animals)}</span>
            <span className="mb-1 text-[15px] leading-snug text-[#3D3A33]">{s.animals > 1 ? "animaux gardés" : "animal gardé"}</span>
          </p>
          {/* Lot CLE11 : une aquarelle par espèce gardée. */}
          <ul className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-5" aria-label="Par espèce" data-testid="menagerie-species">
            {speciesChips(s.by_species).map((c) => (
              <li key={c.species} className="flex flex-col items-center gap-1 text-center">
                <img src={speciesImage(c.species)} alt="" width={400} height={400} loading="lazy" className="h-[68px] w-[68px] object-contain" />
                <strong className="font-heading text-[21px] font-semibold leading-none text-foreground">{fmt(c.count)}</strong>
                <span className="text-[12.5px] text-[#524E47]">{c.label === "NAC" ? c.label : c.label.toLowerCase()}</span>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Tile value={s.breeds} label={s.breeds > 1 ? "races différentes" : "race"} />
            <Tile value={s.days} label="jours sur place" />
            <Tile value={s.gardes} label={s.gardes > 1 ? "gardes réalisées" : "garde réalisée"} />
            <Tile value={s.communes} label={s.communes > 1 ? "communes" : "commune"} />
          </div>
          {records.length > 0 && (
            <div className="mt-[16px]">
              <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#8A5D3B]">Vos records</p>
              <ul className="mt-1.5 space-y-1.5" data-testid="menagerie-records">
                {records.map((r) => (
                  <li key={r.key} className="text-[14.5px] leading-snug text-foreground">
                    <strong className="font-semibold">{r.label} :</strong> {r.text}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {team && <p className="font-heading text-[16.5px] italic text-[#8A5D3B]" data-testid="menagerie-team">{team}</p>}
        </>
      )}

      {owner.length > 0 && (
        <div className={s ? "mt-[16px] border-t border-border pt-[14px]" : "mt-[12px]"} data-testid="menagerie-owner">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#8A5D3B]">Vos animaux, côté gardiens</p>
          <ul className="mt-1.5 space-y-1.5">
            {owner.map(({ p, line }, i) => (
              <li key={`${p.name}-${i}`} className="text-[14.5px] leading-snug text-foreground">{line}</li>
            ))}
          </ul>
        </div>
      )}

      {profileLine && (
        <div className="mt-[16px] flex items-center justify-between gap-4 rounded-[14px] border border-border px-[14px] py-[10px]">
          <Label htmlFor="pref-show-menagerie" className="text-[14px] leading-snug">
            Afficher sur mon profil : « {profileLine} »
          </Label>
          <Switch
            id="pref-show-menagerie"
            checked={settings.showMenagerie}
            disabled={settings.saving || settings.loading}
            onCheckedChange={(v) => { void settings.setSetting("show_menagerie", v); }}
            data-testid="menagerie-profile-switch"
          />
        </div>
      )}
    </CarnetSection>
  );
}

function CardTile({ c, selected, onToggle, disabled, extra = false }: { c: RewardCard; selected: boolean; onToggle: () => void; disabled: boolean; extra?: boolean }) {
  const [open, setOpen] = useState(false);
  // Lot CLE9 : 12 cartes visibles à l'ordinateur (deux rangées de six), 8 au téléphone.
  const hide = extra ? "lg:flex max-lg:hidden" : "";
  if (!c.earned) {
    return (
      <li className={extra ? "max-lg:hidden" : undefined}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex min-h-[96px] w-full flex-col justify-between rounded-[16px] border border-dashed border-[#CDBFAE] bg-background px-[12px] py-[10px] text-left text-muted-foreground"
          data-testid={`reward-card-locked-${c.code}`}
        >
          <img src={cardImage(c.code)} alt="" loading="lazy" width={400} height={400} className="mx-auto h-[84px] w-[84px] object-contain opacity-40 grayscale" />
          <span className="text-[14px] font-semibold">{c.titre}</span>
          {open
            ? <span className="mt-1 text-[12.5px] leading-snug text-foreground">{c.condition} +{c.points} points avec la carte.</span>
            : <span className="mt-1 text-[12px]">À gagner</span>}
        </button>
      </li>
    );
  }
  return (
    <li
      className={`flex min-h-[96px] flex-col justify-between rounded-[16px] border border-[#E4D3BF] bg-[#F6EFE6] px-[12px] py-[10px] ${hide}`}
      data-testid={`reward-card-${c.code}`}
    >
      <img src={cardImage(c.code)} alt={c.titre} loading="lazy" width={400} height={400} className="mx-auto h-[84px] w-[84px] object-contain" />
      <div className="flex items-start justify-between gap-2">
        <span className="text-[14px] font-semibold text-foreground">{c.titre}</span>
        {c.new && <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">Nouvelle</span>}
      </div>
      {/* Lot CLE10b : une carte gagnée garde la trace de ce qui l'a donnée. */}
      {c.condition && <p className="mt-1 text-[12.5px] leading-snug text-[#524E47]" data-testid={`reward-card-how-${c.code}`}>{c.condition}</p>}
      <label className="mt-2 inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[12.5px] text-foreground">
        <input
          type="checkbox"
          checked={selected}
          disabled={disabled && !selected}
          onChange={onToggle}
          className="h-4 w-4 accent-[hsl(var(--primary))]"
          data-testid={`reward-card-profile-${c.code}`}
        />
        Sur mon profil
      </label>
    </li>
  );
}

export function CardsSection({ cards, onSave, saving }: { cards: RewardCard[]; onSave: (codes: string[]) => Promise<unknown>; saving: boolean }) {
  const earned = cards.filter((c) => c.earned);
  const shownInit = useMemo(() => earned.filter((c) => c.shown).map((c) => c.code), [cards]); // eslint-disable-line react-hooks/exhaustive-deps
  const [shown, setShown] = useState<string[]>(shownInit);
  const [all, setAll] = useState(false);
  useEffect(() => setShown(shownInit), [shownInit]);
  const sorted = [...earned, ...cards.filter((c) => !c.earned)];
  const visible = all ? sorted : sorted.slice(0, 12);

  const toggle = async (code: string) => {
    const next = shown.includes(code) ? shown.filter((x) => x !== code) : [...shown, code];
    if (next.length > PROFILE_CARDS_MAX) return;
    const prev = shown;
    setShown(next);
    try {
      await onSave(next);
      trackEvent("keys_profile_cards_set", { metadata: { count: next.length } });
    } catch {
      setShown(prev);
      toast.error("L'enregistrement a échoué. Réessayez dans un instant.");
    }
  };

  return (
    <CarnetSection id="cartes" title="Mes cartes" sub={`${earned.length} sur ${cards.length}`} testId="cards-section">
      <p className="-mt-2 text-[14px] text-muted-foreground">
        <span data-testid="cards-count" className="sr-only">{earned.length} sur {cards.length}. </span>Une carte pour chaque première fois, trois au choix sur votre profil.
      </p>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6 lg:gap-3.5">
        {visible.map((c, i) => (
          <CardTile
            key={c.code}
            extra={!all && i >= 8}
            c={c}
            selected={shown.includes(c.code)}
            disabled={saving || shown.length >= PROFILE_CARDS_MAX}
            onToggle={() => { void toggle(c.code); }}
          />
        ))}
      </ul>
      {sorted.length > 8 && (sorted.length > 12 || !all) && (
        <button
          type="button"
          onClick={() => setAll((a) => !a)}
          className={`mt-[6px] inline-flex min-h-[44px] items-center self-center text-[14px] font-semibold text-primary hover:underline underline-offset-4 ${sorted.length <= 12 ? "lg:hidden" : ""}`}
          data-testid="cards-toggle-all"
        >
          {all ? "Replier" : `Voir les ${sorted.length} cartes`}
        </button>
      )}
    </CarnetSection>
  );
}

export { groupStamps };

export function StampsSection({ stamps }: { stamps: RewardStamp[] }) {
  const settings = useRewardsSettings();
  const groups = groupStamps(stamps);
  const regions = groups.filter((g) => stampImage(g.region));
  return (
    <CarnetSection
      id="carte"
      title="Ma carte de France"
      sub={stamps.length > 0 ? `${stamps.length} ${stamps.length > 1 ? "communes" : "commune"}` : null}
      testId="stamps-section"
    >
      {stamps.length > 0 && <FranceStampsMap stamps={stamps} size={340} />}
      {stamps.length === 0 ? (
        <p className="text-[14px] leading-snug text-foreground">
          Votre premier timbre arrive avec votre première garde, votre premier coup de main ou votre première sortie.
        </p>
      ) : (
        <>
          {regions.length > 0 && (
            <div className="flex items-center gap-2 border-t border-dashed border-[#DCCDB6] pt-4">
              <ul className="m-0 flex list-none items-center p-0" aria-label="Timbres de région">
                {regions.slice(0, 4).map((g, i) => (
                  <li key={g.region} className={i > 0 ? "-ml-3" : undefined}>
                    <img src={stampImage(g.region)!} alt={`Timbre ${g.label}`} loading="lazy" width={400} height={400} className={`h-12 w-12 object-contain ${i % 2 ? "rotate-[5deg]" : "-rotate-[5deg]"}`} />
                  </li>
                ))}
              </ul>
              <span className="text-[13.5px] text-[#3D3A33]" data-testid="stamps-regions-count">
                {regions.length} {regions.length > 1 ? "timbres de région" : "timbre de région"}
              </span>
            </div>
          )}
          <details className="group" data-testid="stamps-communes">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-[14px] font-semibold text-primary underline-offset-4 hover:underline">
              Voir les communes
            </summary>
            <div className="mt-2 space-y-3">
              {groups.map((g) => (
                <div key={g.region}>
                  <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#8A5D3B]">{g.label}</p>
                  <ul className="mt-1 flex flex-wrap gap-1.5">
                    {g.communes.map((c) => (
                      <li key={c} className="rounded-[10px] border border-[#E4D3BF] bg-[#FBF7F1] px-2.5 py-1 text-[13px] text-foreground">{c}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        </>
      )}
      <div className="mt-auto flex items-center justify-between gap-4 border-t border-border pt-3">
        <Label htmlFor="pref-show-stamps" className="text-[14px]">Afficher mes timbres sur mon profil</Label>
        <Switch
          id="pref-show-stamps"
          checked={settings.showStamps}
          disabled={settings.saving || settings.loading}
          onCheckedChange={(v) => { void settings.setSetting("show_stamps", v); }}
          data-testid="stamps-profile-switch"
        />
      </div>
    </CarnetSection>
  );
}

/**
 * Lot LIS7 (14/12/2026, maquette « Récompenses · après » du canevas v5, « Ok go tout » de Jérémie) :
 * au téléphone avec l'allure, le grade et les gestes de la semaine d'abord, le reste replié
 * sur une ligne qui dit ce qu'il contient. Replié = non monté (la visite d'Alma saute l'étape).
 */
export const REWARDS_FOLD_TITLES = { collection: "Votre collection", grades: "Les six grades" } as const;

/** Lot CLE16 : le bloc replié qui contient la cible de chaque lien de la page. */
export const REWARDS_FOLD_OF: Readonly<Record<string, "collection" | "grades">> = { "#album": "collection", "#cartes": "collection", "#trousseau": "grades" };

export function RewardsFold({ id, anchor, title, sub, open, onToggle, children }: { id: string; anchor?: string; title: string; sub: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <section id={anchor} className="scroll-mt-24 flex flex-col" data-testid={`rewards-fold-${id}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex min-h-[68px] w-full items-center gap-3 border-b border-border text-left"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[18px] font-semibold text-foreground">{title}</span>
          <span className="text-[16px] text-muted-foreground">{sub}</span>
        </span>
        <ChevronDown className={`h-[22px] w-[22px] shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && <div className="flex flex-col gap-[18px] pt-4">{children}</div>}
    </section>
  );
}

export default function Recompenses() {
  const { enabled, loading } = useKeysEnabled();
  const { rewards, markSeen, setProfileCards, savingCards } = useMyRewards();
  const { menagerie } = useMyMenagerie();
  const { grade } = useMyGrade();
  const seenOnce = useRef(false);
  const [params] = useSearchParams();
  // Lot CLE16 : la page reste dépliée dès que la visite d'Alma a commencé. L'adresse perd ?visite=1
  // en route : lue seule, elle repliait la page sous la visite (étapes 5 à 7 sans leur bloc).
  const [toured, setToured] = useState(false);
  const onTourStart = useCallback(() => setToured(true), []);
  const lookPhone = useIsMobile() && isLookOn() && !toured && params.get("visite") !== "1";
  const [folds, setFolds] = useState<{ collection: boolean; grades: boolean }>({ collection: false, grades: false });
  const toggleFold = (k: "collection" | "grades") => setFolds((f) => ({ ...f, [k]: !f[k] }));
  // Un lien de la page ouvre d'abord le bloc replié qu'il vise : le navigateur y descend ensuite tout seul.
  const openTarget = (e: React.MouseEvent) => {
    const hash = (e.target as Element).closest?.('a[href^="#"]')?.getAttribute("href") ?? "";
    const fold = REWARDS_FOLD_OF[hash];
    if (lookPhone && fold && !folds[fold]) flushSync(() => setFolds((f) => ({ ...f, [fold]: true })));
  };

  useEffect(() => {
    if (!rewards || seenOnce.current) return;
    seenOnce.current = true;
    trackEvent("keys_rewards_viewed", { metadata: { cards: rewards.cards.filter((c) => c.earned).length, stamps: rewards.stamps.length } });
    if (rewards.cards.some((c) => c.new) || rewards.stamps.some((s) => s.new)) void markSeen().catch(() => undefined);
  }, [rewards, markSeen]);

  if (!loading && !enabled) return <Navigate to="/dashboard" replace />;

  const profileLine = menagerie?.sitter ? menagerieProfileLine(menagerie.sitter.animals, menagerie.sitter.breeds) : null;
  const hasMenagerie = !!menagerie && (!!menagerie.sitter || (menagerie.owner?.pets?.length ?? 0) > 0);

  return (
    <div className="relative" data-testid="rewards-page" onClickCapture={openTarget}>
      <div className="mx-auto flex max-w-[1060px] flex-col gap-9 px-4 pb-14 pt-6 sm:px-6 lg:gap-[46px] lg:px-8 lg:pt-10">
        <PageMeta title={CARNET_LABEL} description="Votre centre de récompenses Guardiens : votre grade, votre ménagerie, votre carte de France, vos cartes et ce qui rapporte des points." noindex nofollow />
        <RewardsHeader />
        <GradeHero cards={rewards?.cards ?? []} menagerieLine={profileLine} />

        {/* Lot CLE12 : ce qui fait agir vient juste sous le grade. */}
        <WeekSection />

        {lookPhone ? (
          <div className="flex flex-col" data-testid="rewards-look-folds">
            <RewardsFold id="collection" anchor="album" title={REWARDS_FOLD_TITLES.collection} sub={profileLine || ALBUM_SUB} open={folds.collection} onToggle={() => toggleFold("collection")}>
              <div data-tour="collection" className="grid gap-4">
                {hasMenagerie && menagerie && <MenagerieSection m={menagerie} />}
                {rewards && <StampsSection stamps={rewards.stamps} />}
              </div>
              {rewards && <CardsSection cards={rewards.cards} onSave={setProfileCards} saving={savingCards} />}
              <SeasonStampsSection />
            </RewardsFold>
            <RewardsFold id="grades" title={REWARDS_FOLD_TITLES.grades} sub="Ce que demande chaque clé" open={folds.grades} onToggle={() => toggleFold("grades")}>
              <Trousseau />
            </RewardsFold>
            <div className="pt-4"><PointsGuide /></div>
          </div>
        ) : (
          <>
        {/* Retour du 12/12 : la ménagerie et la carte de France en grand, en haut. */}
        <section id="album" aria-labelledby="album-h" className="scroll-mt-24 flex flex-col gap-[18px]" data-testid="rewards-album">
          <SectionTitle id="album-h" title="Votre collection" sub={ALBUM_SUB} />
          <div data-tour="collection" className={`grid gap-4 lg:gap-6 ${hasMenagerie && rewards ? "lg:grid-cols-2" : ""}`}>
            {hasMenagerie && menagerie && <MenagerieSection m={menagerie} />}
            {rewards && <StampsSection stamps={rewards.stamps} />}
          </div>
          {rewards && <CardsSection cards={rewards.cards} onSave={setProfileCards} saving={savingCards} />}
          <SeasonStampsSection />
        </section>

        <HandRule />
        <Trousseau />
        <RewardsSoon />
        <PointsGuide />
          </>
        )}
      </div>
      {/* Lot LANC1 : visite guidée d'Alma (?visite=1 ou « Revoir la visite »). */}
      <KeysTour level={grade?.level ?? 1} ready={!loading && !!grade && !!rewards} onStart={onTourStart} />
    </div>
  );
}
