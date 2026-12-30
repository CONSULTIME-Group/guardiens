/**
 * Lots CLE4b à CLE16 (27/12/2026) : le centre de récompenses du membre connecté. La clé et le prochain pas,
 * les six clés, les cartes, puis des lignes à ouvrir (ménagerie, carte de France, défi du coin, guide des
 * points, visite d'Alma). Même page au téléphone et à l'ordinateur.
 * Drapeau keys_enabled fermé : la page renvoie au tableau de bord, sauf pour un compte admin (recette).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import { Navigate } from "@/lib/router-compat";
import PageMeta from "@/components/PageMeta";
import { useKeysEnabled, useMyGrade } from "@/hooks/useKeysGrades";
import { useMyCoin } from "@/hooks/useKeysCoin";
import KeysTour, { startKeysTour } from "@/components/keys/KeysTour";
import { useMyMenagerie, useMyRewards, useRewardsSettings, type RewardCard, type RewardStamp } from "@/hooks/useKeysRewards";
import { SeasonStampsSection } from "@/components/keys/KeysCoinCard";
import { CoinDetails, GoogleReviewLine, LINK, PointsGuide, RewardRow, RewardsTop, SectionTitle, SixKeys, useSpace } from "@/components/keys/Rewards";
import { CARNET_LABEL, coinChallengeTitle } from "@/lib/keysCarnet";
import { nearCards } from "@/lib/rewardsStep";
import { TOUR_RELAUNCH } from "@/lib/keysTour";
import { cn } from "@/lib/utils";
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
      <p className="mt-1 text-[16px] text-muted-foreground">{label}</p>
    </div>
  );
}

export function MenagerieSection({ m }: { m: MyMenagerie }) {
  const settings = useRewardsSettings();
  const s = m.sitter;
  const owner = (m.owner?.pets ?? []).map((p) => ({ p, line: ownerPendantLine(p) })).filter((x) => x.line);
  const since = s ? sinceLabel(s.since) : null;
  const records = s ? recordLines(s) : [];
  const team = s ? teamLine(s.by_species) : null;
  const profileLine = s ? menagerieProfileLine(s.animals, s.breeds) : null;

  return (
    <div className="flex flex-col gap-4" data-testid="menagerie-section">
      {s && (
        <>
          <p className="flex items-end gap-3.5 text-foreground" data-testid="menagerie-total">
            <span className="font-heading text-[64px] font-semibold leading-[0.9] text-primary">{fmt(s.animals)}</span>
            <span className="mb-1 text-[16px] leading-snug text-[#3D3A33]">{s.animals > 1 ? "animaux gardés" : "animal gardé"}{since ? ` ${since}` : ""}</span>
          </p>
          {/* Lot CLE11 : une aquarelle par espèce gardée. */}
          <ul className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-5" aria-label="Par espèce" data-testid="menagerie-species">
            {speciesChips(s.by_species).map((c) => (
              <li key={c.species} className="flex flex-col items-center gap-1 text-center">
                <img src={speciesImage(c.species)} alt="" width={400} height={400} loading="lazy" className="h-[68px] w-[68px] object-contain" />
                <strong className="font-heading text-[21px] font-semibold leading-none text-foreground">{fmt(c.count)}</strong>
                <span className="text-[16px] text-[#524E47]">{c.label === "NAC" ? c.label : c.label.toLowerCase()}</span>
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
              <p className="text-[16px] font-semibold text-[#7A5A1E]">Vos records</p>
              <ul className="mt-1.5 space-y-1.5" data-testid="menagerie-records">
                {records.map((r) => (
                  <li key={r.key} className="text-[16px] leading-snug text-foreground">
                    <strong className="font-semibold">{r.label} :</strong> {r.text}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {team && <p className="font-heading text-[16.5px] italic text-[#7A5A1E]" data-testid="menagerie-team">{team}</p>}
        </>
      )}

      {owner.length > 0 && (
        <div className={s ? "mt-[16px] border-t border-border pt-[14px]" : "mt-[12px]"} data-testid="menagerie-owner">
          <p className="text-[16px] font-semibold text-[#7A5A1E]">Vos animaux, côté gardiens</p>
          <ul className="mt-1.5 space-y-1.5">
            {owner.map(({ p, line }, i) => (
              <li key={`${p.name}-${i}`} className="text-[16px] leading-snug text-foreground">{line}</li>
            ))}
          </ul>
        </div>
      )}

      {profileLine && (
        <div className="mt-[16px] flex items-center justify-between gap-4 rounded-[14px] border border-border px-[14px] py-[10px]">
          <Label htmlFor="pref-show-menagerie" className="text-[16px] leading-snug">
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
    </div>
  );
}

/** Rien à raconter (ni animal gardé, ni gardien passé) : la ligne ne s'affiche pas. */
const hasMenagerie = (m: MyMenagerie | null | undefined): m is MyMenagerie => !!m && (!!m.sitter || (m.owner?.pets ?? []).some((p) => !!ownerPendantLine(p)));

function CardTile({ c, full, selected, onToggle, disabled }: { c: RewardCard; full: boolean; selected: boolean; onToggle: () => void; disabled: boolean }) {
  return (
    <li className="flex min-w-0 flex-col items-center gap-1 text-center" data-testid={c.earned ? `reward-card-${c.code}` : `reward-card-locked-${c.code}`}>
      <img src={cardImage(c.code)} alt="" loading="lazy" width={400} height={400} className={cn("h-[116px] w-[116px] object-contain lg:h-[140px] lg:w-[140px]", !c.earned && "opacity-70 saturate-[.35]")} />
      <strong className="font-heading text-[18px] font-semibold leading-tight text-foreground">{c.titre}</strong>
      <span className="text-[16px] leading-snug text-[#524E47]">{c.condition}</span>
      {c.earned && (
        <span className="flex items-center gap-1 text-[16px] font-semibold text-primary">
          <Check className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />{c.new ? "Nouvelle" : "Gagnée"}
        </span>
      )}
      {c.earned && full && (
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-[16px] text-foreground">
          <input type="checkbox" checked={selected} disabled={disabled && !selected} onChange={onToggle} className="h-5 w-5 accent-[hsl(var(--primary))]" data-testid={`reward-card-profile-${c.code}`} />
          Sur mon profil
        </label>
      )}
    </li>
  );
}

export function CardsSection({ cards, onSave, saving }: { cards: RewardCard[]; onSave: (codes: string[]) => Promise<unknown>; saving: boolean }) {
  const earned = cards.filter((c) => c.earned);
  const shownInit = useMemo(() => earned.filter((c) => c.shown).map((c) => c.code), [cards]); // eslint-disable-line react-hooks/exhaustive-deps
  const [shown, setShown] = useState<string[]>(shownInit);
  const [all, setAll] = useState(false);
  useEffect(() => setShown(shownInit), [shownInit]);
  const space = useSpace();
  const visible = all ? [...earned, ...cards.filter((c) => !c.earned)] : nearCards(cards, space);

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
    <section id="cartes" aria-labelledby="cartes-h" className="flex scroll-mt-24 flex-col gap-5" data-testid="cards-section">
      <div className="flex flex-col gap-1.5">
        <SectionTitle id="cartes-h" title={earned.length > 0 ? "Vos cartes" : "Vos prochaines cartes"} />
        {all && earned.length > 0 && <p className="m-0 text-[16px] text-[#524E47]" data-testid="cards-choice">Choisissez jusqu'à trois cartes à montrer sur votre profil.</p>}
      </div>
      <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-7 p-0 lg:grid-cols-4 lg:gap-x-7">
        {visible.map((c) => (
          <CardTile key={c.code} c={c} full={all} selected={shown.includes(c.code)} disabled={saving || shown.length >= PROFILE_CARDS_MAX} onToggle={() => { void toggle(c.code); }} />
        ))}
      </ul>
      {cards.length > 4 && (
        <button type="button" aria-expanded={all} onClick={() => setAll((a) => !a)} className={cn(LINK, "self-center")} data-testid="cards-toggle-all">
          {all ? "Replier" : `Voir les ${cards.length} cartes`}
        </button>
      )}
    </section>
  );
}

export function StampsSection({ stamps }: { stamps: RewardStamp[] }) {
  const settings = useRewardsSettings();
  const groups = groupStamps(stamps);
  const regions = groups.filter((g) => stampImage(g.region));
  return (
    <div className="flex flex-col gap-4" data-testid="stamps-section">
      {stamps.length > 0 && <FranceStampsMap stamps={stamps} size={340} />}
      {stamps.length === 0 ? (
        <p className="text-[16px] leading-snug text-foreground">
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
              <span className="text-[16px] text-[#3D3A33]" data-testid="stamps-regions-count">
                {regions.length} {regions.length > 1 ? "timbres de région" : "timbre de région"}
              </span>
            </div>
          )}
          <details className="group" data-testid="stamps-communes">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-[16px] font-semibold text-primary underline-offset-4 hover:underline">
              Voir les communes
            </summary>
            <div className="mt-2 space-y-3">
              {groups.map((g) => (
                <div key={g.region}>
                  <p className="text-[16px] font-semibold text-[#7A5A1E]">{g.label}</p>
                  <ul className="mt-1 flex flex-wrap gap-1.5">
                    {g.communes.map((c) => (
                      <li key={c} className="rounded-[10px] border border-[#E4D3BF] bg-[#FBF7F1] px-2.5 py-1 text-[16px] text-foreground">{c}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        </>
      )}
      <div className="mt-auto flex items-center justify-between gap-4 border-t border-border pt-3">
        <Label htmlFor="pref-show-stamps" className="text-[16px]">Afficher mes timbres sur mon profil</Label>
        <Switch
          id="pref-show-stamps"
          checked={settings.showStamps}
          disabled={settings.saving || settings.loading}
          onCheckedChange={(v) => { void settings.setSetting("show_stamps", v); }}
          data-testid="stamps-profile-switch"
        />
      </div>
    </div>
  );
}

const communes = (n: number) => `${n} ${n > 1 ? "communes" : "commune"}`;

export default function Recompenses() {
  const { enabled, loading } = useKeysEnabled();
  const { rewards, markSeen, setProfileCards, savingCards } = useMyRewards();
  const { menagerie } = useMyMenagerie();
  const { grade } = useMyGrade();
  const coin = useMyCoin();
  const seenOnce = useRef(false);

  useEffect(() => {
    if (!rewards || seenOnce.current) return;
    seenOnce.current = true;
    trackEvent("keys_rewards_viewed", { metadata: { cards: rewards.cards.filter((c) => c.earned).length, stamps: rewards.stamps.length } });
    if (rewards.cards.some((c) => c.new) || rewards.stamps.some((s) => s.new)) void markSeen().catch(() => undefined);
  }, [rewards, markSeen]);

  if (!loading && !enabled) return <Navigate to="/dashboard" replace />;

  const animals = menagerie?.sitter ? menagerieProfileLine(menagerie.sitter.animals, menagerie.sitter.breeds) : null;

  return (
    <div className="mx-auto flex max-w-[1064px] flex-col gap-11 px-4 pb-14 pt-6 sm:px-6 lg:gap-[60px] lg:px-8 lg:pt-10" data-testid="rewards-page">
      <PageMeta title={CARNET_LABEL} description="Votre centre de récompenses Guardiens : votre clé, votre prochain pas, vos cartes, votre ménagerie et votre carte de France." noindex nofollow />
      <div className="flex flex-col gap-4 lg:gap-[26px]">
        <h1 className="font-heading text-[28px] font-semibold leading-[1.1] text-foreground lg:text-[44px]">{CARNET_LABEL}</h1>
        <RewardsTop />
      </div>
      <SixKeys />
      {rewards && rewards.cards.length > 0 && <CardsSection cards={rewards.cards} onSave={setProfileCards} saving={savingCards} />}
      {grade && (
        <div className="grid items-start gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          <ul className="m-0 list-none border-b border-[#E4D9C8] p-0" data-tour="collection" data-testid="rewards-rows">
            {hasMenagerie(menagerie) && (
              <RewardRow id="menagerie" title="Votre ménagerie" sub={animals ?? "Vos animaux et leurs gardiens"}><MenagerieSection m={menagerie} /></RewardRow>
            )}
            {rewards && (
              <RewardRow id="carte" title="Votre carte de France" sub={rewards.stamps.length > 0 ? communes(rewards.stamps.length) : "Un premier timbre avec votre première garde"}>
                <StampsSection stamps={rewards.stamps} />
                <SeasonStampsSection />
              </RewardRow>
            )}
            {coin && coin.season_done > 0 && (
              <RewardRow id="coin" title={coinChallengeTitle(coin)} sub={`${coin.season_done} geste${coin.season_done > 1 ? "s" : ""} sur ${coin.season_target}`}><CoinDetails coin={coin} /></RewardRow>
            )}
            <RewardRow id="guide-points" title="Le guide des points" sub="Ce que rapporte chaque geste"><PointsGuide /></RewardRow>
            <li className="border-t border-[#E4D9C8]">
              <button type="button" onClick={() => startKeysTour()} className="flex min-h-[68px] w-full items-center justify-between gap-3 text-left font-heading text-[19px] font-semibold text-foreground" data-testid="rewards-relaunch-tour">
                {TOUR_RELAUNCH}<ChevronRight className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              </button>
            </li>
          </ul>
          <GoogleReviewLine />
        </div>
      )}
      {/* Lot LANC1 : visite guidée d'Alma (?visite=1 ou « Revoir la visite »). */}
      <KeysTour level={grade?.level ?? 1} ready={!loading && !!grade && !!rewards} />
    </div>
  );
}
