/**
 * Lot PRF2 : tout ce que la page du membre lit et écrit. Les deux fiches gardent leurs lectures et leurs
 * écritures d'origine ; une fiche n'est écrite que si le membre a cet espace.
 */
import { useCallback, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSitterProfile, type SitterProfileData } from "@/hooks/useSitterProfile";
import { useOwnerProfile } from "@/hooks/useOwnerProfile";
import { toast } from "@/hooks/use-toast";
import { hydrateReviewers } from "@/lib/hydrateReviewers";
import { sortReviewsNewestFirst } from "@/lib/reviewDates";
import { readAnswers, saveAnswers } from "@/lib/welcomeData";
import { trackProfileSaved } from "@/lib/profileSaved";
import { distinctTastes } from "@/lib/fiche/regles";
import { WORDS, previousOf, tasteWrites, type WordKey, type WordPatch } from "@/lib/maPage";

export interface PageReview { id: string; sit_id: string | null; overall_rating: number | null; comment: string | null; created_at: string; sit_start_date?: string | null; sit_end_date?: string | null; reviewer?: unknown }
export interface PagePhoto { id: string; photo_url: string; caption: string | null }

/* eslint-disable @typescript-eslint/no-explicit-any */
async function readExtras(userId: string) {
  const db = supabase as any;
  const [house, sitting, reviews, welcome, profile] = await Promise.all([
    db.from("owner_gallery").select("id, photo_url, caption, position, created_at").eq("user_id", userId).order("position", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false }),
    db.from("sitter_gallery").select("id, photo_url, caption").eq("user_id", userId).order("created_at", { ascending: false }),
    db.rpc("public_profile_reviews", { p_user_id: userId }),
    db.from("member_welcome").select("*").eq("user_id", userId).maybeSingle(),
    db.from("profiles").select("hero_image_index, created_at").eq("id", userId).maybeSingle(),
  ]);
  // Une panne ne se lit jamais comme « rien » : la page le dit et propose de réessayer.
  const failed = [house, sitting, reviews, welcome, profile].find((r) => r?.error);
  if (failed) throw failed.error;
  const answers = readAnswers(welcome.data);
  return {
    housePhotos: ((house.data ?? []) as PagePhoto[]).filter((p) => p.photo_url),
    sittingPhotos: ((sitting.data ?? []) as PagePhoto[]).filter((p) => p.photo_url),
    reviews: (await hydrateReviewers(sortReviewsNewestFirst((reviews.data ?? []) as any[]))) as PageReview[],
    dream: answers.dreamPlace as string | null,
    answeredAt: answers.answeredAt,
    heroIndex: (profile.data?.hero_image_index ?? null) as number | null,
    since: (profile.data?.created_at ?? null) as string | null,
  };
}

export function useMaPage() {
  const { user } = useAuth();
  const client = useQueryClient();
  const sitter = useSitterProfile();
  const owner = useOwnerProfile();
  const key = ["ma-page", user?.id];
  const extras = useQuery({ queryKey: key, enabled: !!user?.id, queryFn: () => readExtras(user!.id!) });
  const [saving, setSaving] = useState(false);

  // Après un enregistrement, les fiches se relisent : la page déjà ouverte reste affichée.
  const shown = useRef(false);
  if (!sitter.loading && !owner.loading && !sitter.loadError && !owner.loadError && extras.data) shown.current = true;

  const guards = user?.role !== "owner";
  const hosts = user?.role !== "sitter";
  const answers = { sitter: sitter.data, owner: owner.data, dream: extras.data?.dream ?? null };

  const write = async (p: WordPatch): Promise<boolean> => {
    if (p.side === "sitter") return sitter.saveStep(p.patch, { quiet: true });
    if (p.side === "owner") return owner.saveStep(p.patch, { quiet: true });
    try {
      const answeredAt = await saveAnswers(user!.id!, extras.data?.answeredAt ?? {}, p.patch);
      client.setQueryData(key, (old: typeof extras.data) => (old ? { ...old, dream: p.patch.dream_place, answeredAt } : old));
      return true;
    } catch {
      toast({ variant: "destructive", title: "Enregistrement impossible", description: "Votre réponse n'a pas été gardée. Réessayez dans un instant." });
      return false;
    }
  };
  const busy = async <T,>(run: () => Promise<T>): Promise<T> => {
    setSaving(true);
    try { return await run(); } finally { setSaving(false); }
  };

  /** Change un mot ; rend de quoi annuler, ou null si l'écriture a échoué. */
  const saveWord = (word: WordKey, ids: string[]): Promise<WordPatch | null> => busy(async () => {
    const patch = WORDS[word].write(ids);
    const before = previousOf(patch, answers);
    if (!(await write(patch))) return null;
    trackProfileSaved(patch.side === "owner" ? "owner" : "sitter", `page:${word}`, patch.patch);
    return before;
  });
  const undo = (p: WordPatch) => busy(() => write(p));

  /** Prénom, ville, présentation, coup de main : une seule ligne pour la personne, aucune fiche créée. */
  const saveAbout = (patch: Partial<Pick<SitterProfileData, "bio" | "helps_with" | "available_for_help" | "city" | "postal_code" | "country" | "latitude" | "longitude">>) => busy(async () => {
    const ok = await sitter.saveStep(patch, { quiet: true });
    if (ok) trackProfileSaved(guards ? "sitter" : "owner", "page:mots", patch);
    return ok;
  });

  /** Un texte libre d'une des deux fiches (qui m'accompagne, précisions pour le gardien). */
  const saveText = (p: Exclude<WordPatch, { side: "welcome" }>) => busy(async () => {
    const ok = await write(p);
    if (ok) trackProfileSaved(p.side, "page:texte", p.patch);
    return ok;
  });

  const tastes = distinctTastes([...sitter.data.interests, ...owner.data.interests].filter((t) => t && t !== "Autre"));
  const saveTastes = (next: string[]) => busy(async () => {
    const w = tasteWrites({ sitter: sitter.data.interests, owner: owner.data.interests, shown: tastes, next, guards, hosts });
    const s = w.sitter ? await sitter.saveStep({ interests: w.sitter }, { quiet: true }) : true;
    const o = w.owner ? await owner.saveStep({ interests: w.owner }, { quiet: true }) : true;
    if (s && o && (w.sitter || w.owner)) trackProfileSaved(guards ? "sitter" : "owner", "page:gouts", { interests: next });
    return s && o;
  });

  const setHeroIndex = useCallback((heroIndex: number | null) => {
    client.setQueryData(["ma-page", user?.id], (old: typeof extras.data) => (old ? { ...old, heroIndex } : old));
  }, [client, user?.id]);

  return {
    user, guards, hosts, answers, tastes, saving,
    pets: owner.pets, updatePet: owner.updatePet, addPet: owner.addPet, removePet: owner.removePet,
    extras: extras.data ?? null,
    ready: shown.current,
    failed: !shown.current && (!!sitter.loadError || !!owner.loadError || extras.isError),
    retry: () => { void sitter.reload(); void owner.reload(); void extras.refetch(); },
    saveWord, undo, saveAbout, saveText, saveTastes, setHeroIndex,
    uploadAvatar: (file: File) => sitter.uploadAvatar(file, guards ? "sitter_profile" : "owner_profile"),
  };
}
