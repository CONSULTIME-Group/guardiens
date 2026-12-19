/**
 * G4, Savoir-faire (lot 2, facultatif ; corrigé au lot E1 le 11/10/2026).
 * Les savoir-faire vivent dans le profil du rôle (sitter_profiles et/ou
 * owner_profiles.competences, 10 au plus), les catégories dérivées et la
 * disponibilité dans profiles, la phrase libre dans profiles.helps_with
 * (200 caractères au plus). Un savoir-faire ou une phrase rend disponible
 * pour l'entraide.
 * Lot G-ENT1 (01/11/2026) : interrupteur visible « Je veux bien qu'on me
 * demande un coup de main », activé par défaut. C'est lui qui écrit
 * available_for_help au clic sur Continuer, savoir-faire choisis ou non.
 */
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "@/lib/router-compat";
import Head from "@/components/seo/Head";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { fetchMyOwnerProfile, fetchMyProfile, fetchMySitterProfile, invalidateMyProfile } from "@/lib/myProfile";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { SKILL_CATEGORIES, deriveCategoriesFromCompetences } from "@/lib/skills/categories";
import { afterG4, readCarry } from "@/lib/arrival";
import { hasMoneyMention } from "@/lib/missionContentGuards";
import { HOMEWORK_SKILL_NOTE, isHomeworkSkill } from "@/lib/missionHomework";
import { ArrivalShell, Eyebrow, Gouache, MultiChoice, SaveError, trackArrival, useArrivalT, useArrivalViewed } from "@/components/arrival/ArrivalUI";
const spotJardin = new URL("../../assets/aquarelles/univers-entraide-320.webp", import.meta.url).href;

/** Plafonds en base : max_competences (10) et profiles_helps_with_len (200). */
export const G4_MAX_COMPETENCES = 10;
export const G4_MAX_HELPS_WITH = 200;

type Row = Record<string, unknown>;
export type G4Writes = { profile: Row; sitter: Row | null; owner: Row | null };

/** Écritures de G4, pures : rien n'est écrit si rien n'est renseigné. */
export function buildG4Writes(i: { userId: string; role: string | null; competences: string[]; helpsWith: string; available?: boolean }): G4Writes | null {
  const competences = Array.from(new Set(i.competences.map((c) => c.trim()).filter(Boolean))).slice(0, G4_MAX_COMPETENCES);
  const phrase = i.helpsWith.trim().slice(0, G4_MAX_HELPS_WITH);
  const explicit = typeof i.available === "boolean";
  if (!explicit && !competences.length && !phrase) return null;
  const available = explicit ? (i.available as boolean) : true;
  const profile: Row = { available_for_help: available };
  let sitter: Row | null = null;
  let owner: Row | null = null;
  if (competences.length) {
    profile.skill_categories = deriveCategoriesFromCompetences(competences);
    if (i.role !== "owner") sitter = { user_id: i.userId, competences };
    if (i.role === "owner" || i.role === "both") owner = { user_id: i.userId, competences, competences_disponible: available };
  }
  if (phrase) profile.helps_with = phrase;
  return { profile, sitter, owner };
}

const ArriveeSavoirFaire = () => {
  const t = useArrivalT();
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const carry = readCarry(params);
  const nextUrl = afterG4(carry);
  const [loading, setLoading] = useState(true);
  const [competences, setCompetences] = useState<string[]>([]);
  const [helpsWith, setHelpsWith] = useState("");
  const [available, setAvailable] = useState(true);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [moneyError, setMoneyError] = useState(false);
  const [atMax, setAtMax] = useState(false);
  const choose = (next: string[]) => {
    setAtMax(next.length > G4_MAX_COMPETENCES);
    setCompetences(next.slice(0, G4_MAX_COMPETENCES));
  };

  const role: string = user?.role ?? (carry.flow === "owner" ? "owner" : "sitter");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const none = Promise.resolve({ data: null });
    Promise.all([
      fetchMyProfile(user.id, { fresh: true }),
      role === "owner" ? none : fetchMySitterProfile(user.id, { fresh: true }),
      role === "sitter" ? none : fetchMyOwnerProfile(user.id, { fresh: true }),
    ]).then(([me, sitter, owner]) => {
      if (cancelled) return;
      const p = (me.data ?? {}) as { helps_with?: string | null; available_for_help?: boolean | null };
      const list = (row: unknown) => {
        const c = (row as { competences?: string[] | null } | null)?.competences;
        return Array.isArray(c) ? c : [];
      };
      // Double rôle : réunion des deux listes, rien n'est perdu à l'enregistrement.
      setCompetences(Array.from(new Set([...list(sitter.data), ...list(owner.data)])).slice(0, G4_MAX_COMPETENCES));
      setHelpsWith(p.helps_with || "");
      // Activé par défaut ; un « non » déjà enregistré par la personne est respecté.
      if (p.available_for_help === false && (p.helps_with || list(sitter.data).length || list(owner.data).length)) setAvailable(false);
      setLoading(false);
    }).catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [user, role]);
  useArrivalViewed("G4", !loading);

  const save = async () => {
    if (!user) return;
    setSaving(true);
    setFailed(false);
    setMoneyError(false);
    if (helpsWith.trim() && hasMoneyMention(helpsWith)) { setSaving(false); setMoneyError(true); return; }
    const writes = buildG4Writes({ userId: user.id, role, competences, helpsWith, available });
    if (writes) {
      // Profil du rôle d'abord : la disponibilité n'est posée qu'une fois les savoir-faire enregistrés.
      if (writes.sitter) {
        const { error } = await supabase.from("sitter_profiles").upsert(writes.sitter as any, { onConflict: "user_id" });
        if (error) { setSaving(false); setFailed(true); return; }
      }
      if (writes.owner) {
        const { error } = await supabase.from("owner_profiles").upsert(writes.owner as any, { onConflict: "user_id" });
        if (error) { setSaving(false); setFailed(true); return; }
      }
      const { error } = await supabase.from("profiles").update(writes.profile as any).eq("id", user.id);
      if (error) { setSaving(false); setFailed(true); return; }
      invalidateMyProfile(user.id);
      invalidateMyProfile(user.id, "my-sitter-profile");
      invalidateMyProfile(user.id, "my-owner-profile");
    }
    trackArrival("completed", "G4");
    void Promise.resolve(refreshProfile?.()).catch(() => {});
    navigate(nextUrl);
  };

  if (!user || loading) return null;
  const sitter = carry.flow === "sitter";

  return (
    <ArrivalShell header={t("arrival.g4.header")} sitterStep={sitter ? { current: "skills" } : undefined}>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <Gouache src={spotJardin} size={150} />
      <div className="space-y-3">
        <Eyebrow>{t("arrival.g4.eyebrow")}</Eyebrow>
        <h1 className="text-3xl font-semibold">{t("arrival.g4.title")}</h1>
        <p className="text-foreground/80">{t("arrival.g4.text")}</p>
      </div>
      {SKILL_CATEGORIES.map((cat) => {
        const own = competences.filter((c) => !SKILL_CATEGORIES.some((k) => k.suggestions.includes(c)));
        const list = cat.key === "competences" ? [...cat.suggestions, ...own] : cat.suggestions;
        return (
          <MultiChoice key={cat.key} label={t(`arrival.g4.groups.${cat.key}`)} value={competences.filter((c) => list.includes(c))}
            options={list.map((s) => ({ value: s, label: s }))}
            onChange={(v) => choose([...competences.filter((c) => !list.includes(c)), ...v])} />
        );
      })}
      {/* Lot J2d : conditions de l'aide aux devoirs (CGU 7.4). */}
      {competences.some(isHomeworkSkill) && (
        <p role="note" className="text-sm text-muted-foreground">{HOMEWORK_SKILL_NOTE}</p>
      )}
      <div className="space-y-2">
        <Label htmlFor="g4-free">{t("arrival.g4.free_label")}</Label>
        <Textarea id="g4-free" className="arrival-field" rows={3} maxLength={G4_MAX_HELPS_WITH} value={helpsWith} onChange={(e) => setHelpsWith(e.target.value)} />
        <p className="text-sm text-muted-foreground">{t("arrival.g4.free_help")}</p>
      </div>
      <label htmlFor="g4-available" className="flex cursor-pointer items-start gap-[14px] rounded-2xl bg-[#E6EFE9] p-[14px]" data-testid="g4-available">
        <Switch id="g4-available" checked={available} onCheckedChange={setAvailable} className="mt-0.5 shrink-0" />
        <span className="text-sm leading-snug text-[#235741]">
          <strong className="block font-semibold">{t("arrival.g4.available_title")}</strong>
          {t("arrival.g4.available_text")}
        </span>
      </label>
      {atMax && <p role="status" className="text-sm text-muted-foreground">{t("arrival.g4.max")}</p>}
      {moneyError && <p role="alert" className="text-sm text-destructive">{t("arrival.g4.money")}</p>}
      <SaveError show={failed} />
      <button type="button" className="arrival-primary" onClick={save} disabled={saving}>{t("arrival.continue")}</button>
      <p className="text-center"><button type="button" className="arrival-link text-sm" onClick={() => navigate(nextUrl)}>{t("arrival.g4.later")}</button></p>
    </ArrivalShell>
  );
};

export default ArriveeSavoirFaire;
