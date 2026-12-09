/**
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
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import PageMeta from "@/components/PageMeta";
import { useAuth } from "@/contexts/AuthContext";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import { useMyMenagerie, useMyRewards, useRewardsSettings, type RewardCard, type RewardStamp } from "@/hooks/useKeysRewards";
import KeysDashboardCard from "@/components/keys/KeysDashboardCard";
import KeysQuestsCard from "@/components/keys/KeysQuestsCard";
import DashEyebrow from "@/components/dashboard/owner/DashEyebrow";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { GRADES_PAGE_PATH } from "@/lib/keysGrades";
import {
  cardImage,
  stampImage,
  stampRegionLabel,
  menagerieProfileLine,
  ownerPendantLine,
  recordLines,
  sinceLabel,
  speciesChips,
  teamLine,
  type MyMenagerie,
} from "@/lib/keysMenagerie";
import { trackEvent } from "@/lib/analytics";

export const PROFILE_CARDS_MAX = 3;
const card = "rounded-[22px] bg-card border border-border p-[22px]";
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
    <section aria-labelledby="menagerie-titre" className={card} data-testid="menagerie-section">
      <h2 id="menagerie-titre" className="sr-only">Votre ménagerie</h2>
      <div className="flex items-center justify-between gap-3">
        <DashEyebrow>Votre ménagerie</DashEyebrow>
        {since && <span className="text-[12.5px] text-muted-foreground">{since}</span>}
      </div>

      {s && (
        <>
          <p className="mt-[12px] font-heading text-[28px] font-semibold leading-tight text-foreground" data-testid="menagerie-total">
            {fmt(s.animals)} {s.animals > 1 ? "animaux gardés" : "animal gardé"}
          </p>
          <ul className="mt-[10px] flex flex-wrap gap-2" aria-label="Par espèce">
            {speciesChips(s.by_species).map((c) => (
              <li key={c.species} className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[13.5px] text-primary">
                {c.label} <strong className="font-semibold">{c.count}</strong>
              </li>
            ))}
          </ul>
          <div className="mt-[14px] grid grid-cols-2 gap-2 sm:grid-cols-4">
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
          {team && <p className="mt-[12px] text-[14.5px] italic text-foreground" data-testid="menagerie-team">{team}</p>}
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
    </section>
  );
}

function CardTile({ c, selected, onToggle, disabled }: { c: RewardCard; selected: boolean; onToggle: () => void; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  if (!c.earned) {
    return (
      <li>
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
      className="flex min-h-[96px] flex-col justify-between rounded-[16px] border border-[#E4D3BF] bg-[#F6EFE6] px-[12px] py-[10px]"
      data-testid={`reward-card-${c.code}`}
    >
      <img src={cardImage(c.code)} alt={c.titre} loading="lazy" width={400} height={400} className="mx-auto h-[84px] w-[84px] object-contain" />
      <div className="flex items-start justify-between gap-2">
        <span className="text-[14px] font-semibold text-foreground">{c.titre}</span>
        {c.new && <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">Nouvelle</span>}
      </div>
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
  const visible = all ? sorted : sorted.slice(0, 8);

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
    <section aria-labelledby="cartes-titre" className={card} data-testid="cards-section">
      <h2 id="cartes-titre" className="sr-only">Vos cartes</h2>
      <div className="flex items-center justify-between gap-3">
        <DashEyebrow>Vos cartes</DashEyebrow>
        <span className="text-[12.5px] text-muted-foreground" data-testid="cards-count">
          {earned.length} sur {cards.length}
        </span>
      </div>
      <p className="mt-[10px] text-[14px] leading-snug text-foreground">
        Chaque première fois devient une carte peinte. Les cartes en pointillés restent à gagner : touchez-en une pour voir comment l'obtenir.
        Choisissez jusqu'à trois cartes pour votre profil.
      </p>
      <ul className="mt-[12px] grid grid-cols-2 gap-2 sm:grid-cols-3">
        {visible.map((c) => (
          <CardTile
            key={c.code}
            c={c}
            selected={shown.includes(c.code)}
            disabled={saving || shown.length >= PROFILE_CARDS_MAX}
            onToggle={() => { void toggle(c.code); }}
          />
        ))}
      </ul>
      {sorted.length > 8 && (
        <button
          type="button"
          onClick={() => setAll((a) => !a)}
          className="mt-[6px] inline-flex min-h-[44px] items-center text-[13.5px] font-semibold text-primary hover:underline underline-offset-4"
          data-testid="cards-toggle-all"
        >
          {all ? "Replier" : `Voir les ${sorted.length} cartes`}
        </button>
      )}
    </section>
  );
}

export function groupStamps(stamps: RewardStamp[]): Array<{ region: string; label: string; communes: string[] }> {
  const map = new Map<string, string[]>();
  for (const s of stamps) {
    const r = s.region || "inconnue";
    map.set(r, [...(map.get(r) ?? []), s.commune]);
  }
  return [...map.entries()]
    .map(([region, communes]) => ({ region, label: stampRegionLabel(region), communes }))
    .sort((a, b) => b.communes.length - a.communes.length || a.label.localeCompare(b.label, "fr"));
}

export function StampsSection({ stamps }: { stamps: RewardStamp[] }) {
  const settings = useRewardsSettings();
  const groups = groupStamps(stamps);
  return (
    <section aria-labelledby="timbres-titre" className={card} data-testid="stamps-section">
      <h2 id="timbres-titre" className="sr-only">Vos timbres</h2>
      <div className="flex items-center justify-between gap-3">
        <DashEyebrow>Vos timbres</DashEyebrow>
        <span className="text-[12.5px] text-muted-foreground">
          {stamps.length} {stamps.length > 1 ? "communes" : "commune"}
        </span>
      </div>
      {stamps.length === 0 ? (
        <p className="mt-[10px] text-[14px] leading-snug text-foreground">
          Votre premier timbre arrive avec votre première garde, votre premier coup de main ou votre première sortie.
        </p>
      ) : (
        <div className="mt-[10px] space-y-3">
          {groups.map((g) => (
            <div key={g.region} className="flex items-start gap-3">
              {stampImage(g.region) && (
                <img src={stampImage(g.region)!} alt={`Timbre ${g.label}`} loading="lazy" width={400} height={400} className="h-[64px] w-[64px] shrink-0 object-contain" />
              )}
              <div className="min-w-0">
              <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#8A5D3B]">{g.label}</p>
              <ul className="mt-1 flex flex-wrap gap-2">
                {g.communes.map((c) => (
                  <li key={c} className="rounded-[10px] border border-[#E4D3BF] bg-[#FBF7F1] px-3 py-1.5 text-[13.5px] text-foreground">{c}</li>
                ))}
              </ul>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="mt-[12px] text-[13px] leading-snug text-muted-foreground">
        Un timbre par commune où vous avez gardé, aidé ou partagé une sortie.
      </p>
      <div className="mt-[10px] flex items-center justify-between gap-4">
        <Label htmlFor="pref-show-stamps" className="text-[14px]">Afficher mes timbres sur mon profil</Label>
        <Switch
          id="pref-show-stamps"
          checked={settings.showStamps}
          disabled={settings.saving || settings.loading}
          onCheckedChange={(v) => { void settings.setSetting("show_stamps", v); }}
          data-testid="stamps-profile-switch"
        />
      </div>
    </section>
  );
}

export default function Recompenses() {
  const { user, activeRole } = useAuth();
  const { enabled, loading } = useKeysEnabled();
  const { rewards, markSeen, setProfileCards, savingCards } = useMyRewards();
  const { menagerie } = useMyMenagerie();
  const seenOnce = useRef(false);

  useEffect(() => {
    if (!rewards || seenOnce.current) return;
    seenOnce.current = true;
    trackEvent("keys_rewards_viewed", { metadata: { cards: rewards.cards.filter((c) => c.earned).length, stamps: rewards.stamps.length } });
    if (rewards.cards.some((c) => c.new) || rewards.stamps.some((s) => s.new)) void markSeen().catch(() => undefined);
  }, [rewards, markSeen]);

  if (!loading && !enabled) return <Navigate to="/dashboard" replace />;
  const role: "owner" | "sitter" = (user?.role === "both" ? activeRole : user?.role) === "owner" ? "owner" : "sitter";

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 pb-10 pt-5" data-testid="rewards-page">
      <PageMeta title="Mes récompenses" description="Vos clés, votre ménagerie, vos cartes et vos timbres." noindex nofollow />
      <h1 className="font-heading text-[30px] font-semibold leading-tight text-foreground">Récompenses</h1>
      <KeysDashboardCard role={role} />
      <KeysQuestsCard role={role} />
      {menagerie && <MenagerieSection m={menagerie} />}
      {rewards && <CardsSection cards={rewards.cards} onSave={setProfileCards} saving={savingCards} />}
      {rewards && <StampsSection stamps={rewards.stamps} />}
      <section className={card} aria-labelledby="bareme-titre">
        <h2 id="bareme-titre" className="sr-only">Comment gagner des points</h2>
        <DashEyebrow>Comment gagner des points</DashEyebrow>
        <p className="mt-[10px] text-[14px] leading-snug text-foreground">
          Une garde réalisée rapporte 30 points, un coup de main réalisé 15, une balade publiée après relecture 10.
        </p>
        <Link
          to={GRADES_PAGE_PATH}
          className="mt-[4px] inline-flex min-h-[44px] items-center text-[13.5px] font-semibold text-primary hover:underline underline-offset-4"
        >
          Voir les six grades et le barème
        </Link>
        <div className="mt-[8px] rounded-[14px] bg-[#F6EFE6] px-[14px] py-[12px]">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#8A5D3B]">Récompenses en préparation</p>
          <p className="mt-1 text-[14px] leading-snug text-foreground">
            Nous travaillons à de vraies récompenses. Vos points comptent déjà, depuis votre première garde.
          </p>
        </div>
      </section>
    </div>
  );
}
