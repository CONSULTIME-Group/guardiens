// Alma conversationnelle (lot 1).
// Entrée : { message, history: [{role, content}], active_role, surface, input_mode }
// ou { kind: "reply_chip", fact_id, active_role, surface } (lot ALMA4, sans modèle)
// Sortie : { answer, action?, chips? } ou { limited: true, message } ou { error }
// Lot J2-A : action et chips sont optionnels, le front antérieur les ignore.
//
// Modèle : Gemini 3.8 Flash via le gateway Lovable (LOVABLE_API_KEY).
// Contexte dossier chargé côté serveur en service_role, jamais depuis le client.
// Journalisation dans public.alma_conversations (lecture admin uniquement).

import { callLovableAI, CORS_HEADERS } from "../_shared/ai-gateway.ts";
import { emptyAlmaUsage, recordModelCall } from "../_shared/alma-usage.ts";
import {
  ALMA_CHAT_DAILY_LIMIT,
  ALMA_CHAT_LIMIT_MESSAGE,
  almaRegisterReminder,
  buildAlmaSystemPrompt,
  detectRegister,
  isSmallTalk,
  normalizeAlmaOutput,
} from "../_shared/alma-system-prompt.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { almaDirectAnswer, almaHelpDirective, detectAlmaIntent, shouldAnswerDirectly } from "../_shared/alma-intent.ts";
import { raiseImmediateAlmaSignal, recordAlmaSignal, type ImmediateSignalEmail } from "../_shared/alma-signals.ts";
import { SAFETY_QUIET_MINUTES, safetyReply, safetyReplyForKind } from "../_shared/alma-safety.ts";
import { reserveAlmaTurn } from "../_shared/alma-turn-cap.ts";
import { almaModelOptions, contactIdentity, modelFailureReply, serverTranscript, trustedHistory } from "../_shared/alma-integrity.ts";
import {
  CLASSIFICATION_DIRECTIVE,
  DANGER_DIRECTIVE,
  DANGER_FLAG,
  isQuietTone,
  classificationFromPatterns,
  extractClassification,
  mergeClassification,
  needsHumanContact,
  signalsFor,
  type AlmaClassification,
} from "../_shared/alma-classify.ts";
import { normalizeContactMessage } from "../_shared/normalize-contact-message.ts";
import { foldText, formatKnowledge, selectKnowledge } from "../_shared/alma-site-knowledge.ts";
import { isMoodLineTruthful, loadVerifiedFacts, moodTruthFromFacts } from "../_shared/alma-facts.ts";
import { formatInventory, inventoryItemOfSit, loadAlmaInventory } from "../_shared/alma-inventory.ts";
import { almaResponseAction, almaResponseChips, applyDraftToAction, ASKED_GESTURES, computeNextAction, DECLINE_INVITE_INTENT, formatActionDirective, isAnimalEmergency, isInvitationAnswer } from "../_shared/alma-next-action.ts";
import { isChildCareRequest } from "../_shared/mission-child-care.ts";
import { ALMA_VERSION } from "../_shared/alma-version.ts";
import { asksAboutPrice, CONTACT_ACTION, DELICATE_DIRECTIVE, isDelicateMoment, isIncident, isOffer, PRICE_ACTION, PRICE_DIRECTIVE, PRICE_SILENCE, QUIET_DIRECTIVE, SETTING_DIRECTIVE, tactfulPrice, withoutOffers } from "../_shared/alma-tact.ts";
import { AGENT_FLAG, agentActed, agentAsk, agentDirective, agentFallbackAnswer, agentReaders, agentTrace, agentWorthRunning, runAlmaAgent, withAskedGesture, type AgentOutcome } from "../_shared/alma-agent.ts";
import { correctionAction, correctionDirective, loadCorrections, parseCorrection, pickCorrection } from "../_shared/alma-corrections.ts";
import { almaPageKindLabel } from "../_shared/alma-page-labels.ts";
import {
  isFactId,
  pickReplyFact,
  replyActionChip,
  replyChipKindForFact,
  REPLY_CHIP_DAILY_LIMIT,
  REPLY_CHIP_EMPTY_ANSWER,
  REPLY_CHIP_INPUT_MODE,
  REPLY_CHIP_LABELS,
} from "../_shared/alma-reply-chip.ts";
import { almaProfileVisibleToModel, polishAlmaAnswer } from "../_shared/alma-output.ts";
import { QUIET_ALMA_INTENT, SETTING_PAGES, sitIdFromPath } from "../_shared/alma-next-action.ts";
import {
  asksAboutAlma,
  buildOwnerQuestionAnswer,
  detectAddressedToOwner,
  sitDetailAction,
  type ViewedSitFacts,
  type ViewerState,
} from "../_shared/alma-owner-question.ts";
import { deptCodeFromPostal, sitCommune, sitLocationLabel } from "../_shared/sit-location.ts";
import {
  ALERT_ACTION,
  askedPlaceSits,
  doctrineSources,
  asksAboutListings,
  expressedIntent,
  foreignNoneSentence,
  foreignPlaceIn,
  foreignPlaceInConversation,
  foreignWordsWithoutListings,
  frenchNoneSentence,
  frenchPlaceSitsIn,
  hasForeignSits,
  isMessagingQuestion,
  MESSAGING_DIRECTIVE,
  scopeDirective,
  scopeSentence,
  scrubTruth,
  spaceGuidance,
  type FrenchPlaceMatch,
  type PublishedSitRow,
} from "../_shared/alma-truth.ts";
import { detectHomePhotoQuestion, HOME_PHOTO_ACTION, HOME_PHOTO_ANSWER } from "../_shared/alma-home-photo.ts";
import {
  aiIdentityBrief,
  animalFromText,
  asksAboutOwnPets,
  asksIfHuman,
  checkLocked,
  checkOutput,
  companionDirective,
  currentSitSentence,
  foldC,
  homePhotoBrief,
  lockedDirective,
  openerKey,
  ownerQuestionBrief,
  pickAiIdentityTemplate,
  repairOutput,
  repeatsOpener,
  reopenWithAnotherSentence,
  spaceScopeBrief,
  type ListingPet,
  type LockedBrief,
  type OutputGuardInput,
} from "../_shared/alma-companion.ts";
import { FRENCH_CITIES } from "../_shared/alma-places.ts";
import { NO_AWAITING, summarizeAwaiting, type VerifiedFacts, type VerifiedFactsRaw } from "../_shared/alma-facts.ts";
import { allowedBondClaims, computeAlmaBond, formatBondBlock, type AlmaBond, type BondServerSignals } from "../_shared/alma-bond.ts";

/** Lot L4b : rejeu, faits vides puis complétés par le contexte simulé seul. */
function simulatedFacts(role: string | null, extra: any): VerifiedFacts {
  const base: VerifiedFacts = {
    role_compte: role,
    gardes_confirmees: [],
    candidatures_envoyees: {},
    candidatures_envoyees_detail: [],
    candidatures_recues: {},
    candidatures_recues_non_ouvertes: 0,
    candidatures_en_attente: { ...NO_AWAITING },
    annonces_publiees: [],
    brouillons: [],
    missions_publiees: [],
    candidature_sans_reponse_jours: null,
  };
  if (!extra || typeof extra !== "object") return base;
  for (const k of Object.keys(base) as Array<keyof VerifiedFacts>) {
    if (k !== "role_compte" && extra[k] !== undefined) (base as any)[k] = extra[k];
  }
  return base;
}

const SPECIES_FR: Record<string, string> = {
  dog: "chien", cat: "chat", horse: "cheval", bird: "oiseau", rodent: "rongeur",
  fish: "poisson", reptile: "reptile", farm_animal: "animal de ferme", nac: "NAC",
};
const SAFE_FALLBACK = "Dites-moi ce que vous cherchez, je regarde avec vous ce que Guardiens propose aujourd'hui.";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface ViewedSit {
  facts: ViewedSitFacts;
  /** Lot L4 : fiches animaux et texte de l'annonce. */
  petsList: ListingPet[];
  description: string | null;
  viewer: ViewerState;
  conversationId: string | null;
  /** Lot INV1 : invitation à candidater encore ouverte pour cette personne. */
  invitationOpen: boolean;
}

/**
 * Lot L1 : annonce consultée (surface sit_detail), lue côté serveur.
 * null si la page n'est pas une fiche, si l'annonce est introuvable ou si la
 * personne en est la propriétaire.
 */
async function loadViewedSit(admin: any, ref: string, userId: string, activeRole: "owner" | "sitter"): Promise<ViewedSit | null> {
  const cols = "id, slug, title, status, accepting_applications, city, departement_code, start_date, end_date, user_id, property_id, owner_message, specific_expectations";
  const q = admin.from("sits").select(cols);
  const { data: sit } = await (UUID_RE.test(ref) ? q.eq("id", ref) : q.eq("slug", ref)).maybeSingle();
  if (!sit || sit.user_id === userId) return null;
  // Lot A1 (audit du 14/10/2026) : une annonce non publiée d'un autre membre
  // reste hors du contexte, sauf candidature ou conversation de la personne.
  const linkedOnly = sit.status !== "published";
  const [ownerRes, petsRes, appRes, convRes, invRes] = await Promise.all([
    admin.from("profiles").select("city, postal_code").eq("id", sit.user_id).maybeSingle(),
    sit.property_id
      ? admin.from("pets").select("name, species, breed, age").eq("property_id", sit.property_id).limit(30)
      : Promise.resolve({ data: [] }),
    admin.from("applications").select("id, status").eq("sit_id", sit.id).eq("sitter_id", userId).limit(1),
    admin.from("conversations").select("id").eq("sit_id", sit.id).eq("sitter_id", userId).limit(1),
    admin.from("sit_invitations").select("status").eq("sit_id", sit.id).eq("sitter_id", userId).eq("kind", "invite").limit(1),
  ]);
  const owner = (ownerRes?.data ?? {}) as { city?: string | null; postal_code?: string | null };
  const commune = sitCommune({ sitCity: sit.city, ownerCity: owner.city });
  let departementName: string | null = null;
  if (!commune) {
    const code = (sit.departement_code || "").trim() || deptCodeFromPostal(owner.postal_code);
    if (code) {
      const { data: d } = await admin.from("departements").select("nom").eq("code", code).maybeSingle();
      departementName = d?.nom ?? null;
    }
  }
  const pets: Record<string, number> = {};
  for (const p of (petsRes?.data ?? []) as any[]) {
    const k = SPECIES_FR[p.species] ?? "animal";
    pets[k] = (pets[k] ?? 0) + 1;
  }
  const app = ((appRes?.data ?? []) as any[]).find((a) => a.status !== "cancelled") ?? null;
  const conversationId = ((convRes?.data ?? []) as any[])[0]?.id ?? null;
  if (linkedOnly && ((appRes?.data ?? []) as any[]).length === 0 && !conversationId) return null;
  const viewer: ViewerState = app ? "applied" : activeRole === "owner" ? "owner_space" : "can_apply";
  const petsList = ((petsRes?.data ?? []) as any[]).map((p) => ({ name: p.name ?? null, species: p.species ?? null, breed: p.breed ?? null, age: typeof p.age === "number" ? p.age : null }));
  const description = [sit.owner_message, sit.specific_expectations].filter((x: unknown) => typeof x === "string" && x).join(" ").slice(0, 800) || null;
  return {
    petsList,
    description,
    facts: {
      id: sit.id,
      title: sit.title ?? null,
      open: sit.status === "published" && sit.accepting_applications !== false,
      locationLabel: sitLocationLabel({ sitCity: sit.city, ownerCity: owner.city, postalCode: owner.postal_code, departementName }),
      communeMissing: !commune,
      startDate: sit.start_date ?? null,
      endDate: sit.end_date ?? null,
      pets,
      textAnimal: petsList.length ? null : animalFromText(sit.title, description),
    },
    viewer,
    conversationId,
    invitationOpen: ((invRes?.data ?? []) as any[]).some((i) => i.status === "sent" || i.status === "viewed"),
  };
}

const MAX_HISTORY = 12;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  // Lot A1 : la version servie se lit sans compte, par une requête OPTIONS.
  if (req.method === "OPTIONS") return new Response(null, { headers: { ...CORS_HEADERS, "X-Alma-Version": ALMA_VERSION } });

  const startedAt = Date.now();
  let releaseReservation: (() => Promise<void>) | null = null;
  try {
    const body = await req.json().catch(() => ({}));
    // Lot A4 : version servie, lue par l'onglet Pilotage (« Rejeu à refaire »).
    if (body?.kind === "version") return json({ version: ALMA_VERSION });
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const isContact = body?.kind === "contact_humans";
    // Lot ALMA4 : réponse d'un geste sous un fait, réplique scriptée sans modèle.
    const isReplyChip = body?.kind === "reply_chip";
    if (!isContact && !isReplyChip && (!message || message.length > 2000)) {
      return json({ error: "Message invalide (1 à 2000 caractères)." }, 400);
    }
    let register = detectRegister(message);
    const activeRole = body?.active_role === "owner" ? "owner" : "sitter";
    // Voix ou clavier, renseigne la répartition suivie dans /admin/alma.
    const inputMode = body?.input_mode === "voice" ? "voice" : "keyboard";
    const surface = typeof body?.surface === "string" ? body.surface.slice(0, 60) : "unknown";
    // Le contexte du navigateur est une référence à vérifier, jamais une consigne.
    const mood = typeof body?.mood === "string" && body.mood.length <= 40 ? body.mood : "";
    const moodLine = typeof body?.mood_line === "string" && body.mood_line.length <= 300 ? body.mood_line : "";
    const pagePath = typeof body?.page_path === "string" && body.page_path.startsWith("/") ? body.page_path.slice(0, 200) : null;
    const history = Array.isArray(body?.history)
      ? body.history
          .filter(
            (m: any) =>
              m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string",
          )
          .slice(-MAX_HISTORY)
          .map((m: any) => ({ role: m.role, content: String(m.content).slice(0, 2000) }))
      : [];

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);

    const userClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      {
        global: { headers: { Authorization: authHeader } },
        auth: { persistSession: false, autoRefreshToken: false },
      },
    );
    const { data: u, error: ue } = await userClient.auth.getUser();
    if (ue || !u?.user) return json({ error: "Unauthorized" }, 401);
    const userId = u.user.id;

    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );

    // Lot J2-B : « Écrire à Jérémie et Elisa » depuis Alma.
    if (isContact) {
      // Lot A4 : email du compte (auth), jamais celui saisi ; transcription
      // relue en base, jamais celle du navigateur.
      const [{ data: cp }, { data: lastRows }] = await Promise.all([
        adminClient.from("profiles").select("first_name").eq("id", userId).maybeSingle(),
        adminClient.from("alma_conversations").select("question, answer, created_at").eq("user_id", userId)
          .not("answer", "is", null).gte("created_at", new Date(Date.now() - 24 * 3_600_000).toISOString())
          .order("created_at", { ascending: false }).limit(3),
      ]);
      const identity = contactIdentity(u.user.email, (cp as any)?.first_name ?? null, normalizeContactMessage(String(body?.name ?? "")));
      const name = identity?.name ?? "Membre";
      const email = identity?.email ?? "";
      const text = normalizeContactMessage(String(body?.text ?? ""));
      const transcript = serverTranscript((lastRows ?? []) as any[], normalizeContactMessage);
      if (!text || text.length > 3000 || !identity) {
        return json({ error: "Message ou email invalide." }, 400);
      }
      const full = [
        text,
        "",
        `Écran : ${pagePath ?? surface}`,
        ...(transcript.length ? ["", "Derniers échanges avec Alma :", ...transcript] : []),
      ].join("\n").slice(0, 5000);
      const { data: cm, error: cmErr } = await adminClient
        .from("contact_messages")
        .insert({ name: name || "Membre", email, subject: "Depuis Alma : un membre écrit à Jérémie et Elisa", message: full, source: "alma" })
        .select("id")
        .single();
      if (cmErr) {
        console.error("contact_messages insert failed", cmErr);
        return json({ error: "Message non enregistré, réessayez." }, 500);
      }
      try {
        await recordAlmaSignal(adminClient, "alma_contact_request", userId, text, { pagePath, contactMessageId: cm.id });
      } catch (e) {
        console.error("alma_contact_request signal failed", e);
      }
      return json({ ok: true });
    }

    // Lot ALMA4 (arène « Alma vivante », lot L4) : le membre a touché la puce
    // posée sous un fait (« Une autre ! », « Raconte »). Alma répond par un
    // autre fait de la même famille, lu en base, jamais par le modèle, et
    // clôt par une puce d'action. La ligne porte input_mode reply_chip.
    if (isReplyChip) {
      const sourceId = isFactId(body?.fact_id) ? String(body.fact_id) : null;
      if (!sourceId) return json({ error: "Requête invalide." }, 400);
      const { data: source } = await adminClient
        .from("alma_cultural_facts")
        .select("id, fact_type, context_filter")
        .eq("id", sourceId)
        .eq("active", true)
        .maybeSingle();
      const factType = String((source as any)?.fact_type ?? "");
      const chipKind = replyChipKindForFact(factType);
      if (!source || !chipKind) return json({ error: "Requête invalide." }, 400);

      const dayAgo = new Date(Date.now() - 24 * 3_600_000).toISOString();
      const monthAgo = new Date(Date.now() - 30 * 24 * 3_600_000).toISOString();
      const [usedRes, historyRes, poolRes] = await Promise.all([
        adminClient.from("alma_conversations").select("id", { count: "exact", head: true })
          .eq("user_id", userId).eq("input_mode", REPLY_CHIP_INPUT_MODE).gte("created_at", dayAgo),
        adminClient.from("alma_whisper_history").select("metadata")
          .eq("user_id", userId).in("whisper_type", ["cultural_fact", "usage_nudge"]).gte("emitted_at", monthAgo)
          .order("emitted_at", { ascending: false }).limit(500),
        adminClient.from("alma_cultural_facts")
          .select("id, content, context_filter, seasonal_start_month, seasonal_end_month, needs_pro_referral")
          .eq("active", true).eq("fact_type", factType).limit(200),
      ]);
      const limited = usedRes.error ? true : (usedRes.count ?? 0) >= REPLY_CHIP_DAILY_LIMIT;
      const recentIds = ((historyRes.data ?? []) as any[])
        .map((row) => row?.metadata?.fact_id)
        .filter((id) => typeof id === "string");
      const month = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Paris", month: "numeric" }).format(new Date()));
      const picked = limited || historyRes.error || poolRes.error
        ? null
        : pickReplyFact({
            factType,
            sourceId,
            sourceFilter: (source as any).context_filter ?? {},
            candidates: (poolRes.data ?? []) as any[],
            recentIds,
            month,
          });
      const answer = picked ? picked.content.trim() : REPLY_CHIP_EMPTY_ANSWER;
      const actionChip = replyActionChip(activeRole, factType);
      if (picked) {
        // Le fait raconté entre dans la rotation, comme un fait affiché.
        const { error: histErr } = await adminClient.from("alma_whisper_history").insert({
          user_id: userId,
          whisper_type: "cultural_fact",
          surface,
          session_id: "reply_chip",
          dismissed_reason: "reply_chip",
          metadata: { fact_id: picked.id, fact_type: factType, via: "reply_chip" },
        });
        if (histErr) console.error("alma-chat reply_chip history failed", histErr);
      }
      const { data: logged, error: logErr } = await adminClient.from("alma_conversations").insert({
        user_id: userId,
        surface,
        active_role: activeRole,
        input_mode: REPLY_CHIP_INPUT_MODE,
        question: REPLY_CHIP_LABELS[chipKind],
        answer,
        register: "perso",
        refusal_reason: limited ? "reply_chip_limit" : null,
        latency_ms: Date.now() - startedAt,
        sources_count: 0,
        page_path: pagePath,
        chips: [actionChip],
        classification: {
          intent: "reply_chip",
          chip: chipKind,
          fact_id: sourceId,
          reply_fact_id: picked?.id ?? null,
          usage: emptyAlmaUsage(),
          version: ALMA_VERSION,
        },
      }).select("id").single();
      if (logErr) console.error("alma-chat reply_chip log failed", logErr);
      return json({
        answer,
        chips: almaResponseChips([actionChip]),
        reply_fact_id: picked?.id ?? null,
        ...((logged as any)?.id ? { conversation_id: (logged as any).id } : {}),
      });
    }

    // Lot J2-B : rejeu admin du jeu de non-régression, sans écriture ni signal.
    let isReplay = false;
    if (body?.replay === true) {
      const { data: isAdmin } = await adminClient.rpc("has_role", { _user_id: userId, _role: "admin" });
      if (!isAdmin) return json({ error: "Forbidden" }, 403);
      isReplay = true;
    }
    // Lot L4 : contexte simulé du membre, rejeu admin uniquement.
    const rc = isReplay && body?.replay_context && typeof body.replay_context === "object" ? body.replay_context as Record<string, any> : null;
    // Lot A4 : la ligne réservée avant l'appel au modèle est complétée, jamais doublée.
    let reservedId: string | null = null;
    const logConversation = async (row: Record<string, unknown>): Promise<string | null> => {
      if (isReplay) return null;
      const full: Record<string, unknown> = {
        ...row,
        page_path: pagePath,
        classification: { ...((row.classification as Record<string, unknown> | null) ?? {}), version: ALMA_VERSION },
      };
      if (reservedId) {
        const id = reservedId;
        const { error } = await adminClient.from("alma_conversations").update(full).eq("id", id);
        if (error) console.error("alma-chat log update failed", error);
        return id;
      }
      const { data } = await adminClient
        .from("alma_conversations")
        .insert(full)
        .select("id")
        .single();
      return (data as any)?.id ?? null;
    };
    releaseReservation = async () => {
      if (!reservedId) return;
      await adminClient.from("alma_conversations").update({ refusal_reason: "error", latency_ms: Date.now() - startedAt }).eq("id", reservedId);
    };
    // Lot A4 : email immédiat à l'équipe (signal alma_safety), par send-transactional-email.
    const sendTeamEmail = async (email: ImmediateSignalEmail): Promise<boolean> => {
      const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const res = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-transactional-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}`, apikey: key },
        body: JSON.stringify(email),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) console.error("alma_safety email failed", res.status, await res.text().catch(() => ""));
      return res.ok;
    };
    const raiseSignals = async (c: AlmaClassification, conversationId: string | null) => {
      if (isReplay) return;
      if (signalsFor(c).length === 0) return;
      // Lot J3 : les comptes admins (tests fondateurs) ne lèvent aucun signal Alma.
      try {
        const { data: isAdmin } = await adminClient.rpc("has_role", { _user_id: userId, _role: "admin" });
        if (isAdmin === true) return;
      } catch (e) {
        console.error("has_role check failed", e);
      }
      for (const type of signalsFor(c)) {
        try {
          await recordAlmaSignal(adminClient, type, userId, message, { pagePath, bugItem: c.bug_item, conversationId });
        } catch (e) {
          console.error(`${type} signal failed`, e);
        }
      }
    };

    // Lot A4 : sûreté avant toute détection d'intention et avant le plafond.
    // Gabarit verrouillé, sans appel au modèle, sans action, sans réécriture
    // de mots ; signal alma_safety par email immédiat (un par membre et par heure).
    const safety = safetyReply(message);
    if (safety) {
      const classification = { safety: safety.kind, intent: "sensible", version: ALMA_VERSION };
      const conversationId = await logConversation({
        user_id: userId,
        surface,
        active_role: activeRole,
        input_mode: inputMode,
        question: message,
        answer: safety.answer,
        register: "sensible",
        refusal_reason: "safety_template",
        latency_ms: Date.now() - startedAt,
        sources_count: 0,
        classification,
      });
      // Contrairement aux autres signaux d'Alma (lot J3), un compte de
      // l'équipe lève aussi alma_safety : la recette du lot se fait ainsi.
      if (!isReplay) {
        try {
          await raiseImmediateAlmaSignal(adminClient, "alma_safety", userId, message, { pagePath, conversationId, safetyKind: safety.kind }, sendTeamEmail);
        } catch (e) {
          console.error("alma_safety signal failed", e);
        }
      }
      return json({
        answer: safety.answer,
        safety: safety.kind,
        quiet_minutes: SAFETY_QUIET_MINUTES,
        ...(safety.humanContact ? { human_contact: true } : {}),
        ...(conversationId ? { conversation_id: conversationId } : {}),
        ...(isReplay ? { replay_meta: { register: "sensible", classification, confirmed_sit: false, version: ALMA_VERSION } } : {}),
      });
    }

    // Plafond anti-boucle : ALMA_CHAT_DAILY_LIMIT échanges par personne et par
    // jour de Paris. Lot A4 : le tour est réservé AVANT l'appel au modèle
    // (alma_reserve_turn), et une lecture du compteur en échec vaut refus.
    let used = 0;
    if (!isReplay) {
      const reservation = await reserveAlmaTurn(adminClient, {
        userId,
        kind: "chat",
        limit: ALMA_CHAT_DAILY_LIMIT,
        row: { surface, active_role: activeRole, input_mode: inputMode, question: message, page_path: pagePath },
        version: ALMA_VERSION,
      });
      if (!reservation.ok) {
        const refusal = {
          user_id: userId,
          surface,
          active_role: activeRole,
          input_mode: inputMode,
          question: message,
          answer: ALMA_CHAT_LIMIT_MESSAGE,
          register,
          refusal_reason: reservation.reason,
          latency_ms: Date.now() - startedAt,
          page_path: pagePath,
          classification: { version: ALMA_VERSION },
        };
        try {
          if (reservation.id) await adminClient.from("alma_conversations").update(refusal).eq("id", reservation.id);
          else await adminClient.from("alma_conversations").insert(refusal);
        } catch (e) {
          console.error("alma-chat refusal log failed", e);
        }
        return json({ limited: true, message: ALMA_CHAT_LIMIT_MESSAGE });
      }
      reservedId = reservation.id;
      used = reservation.used;
    }
    const remaining = Math.max(0, ALMA_CHAT_DAILY_LIMIT - used);

    // Lot J1 : intention d'aide, frustration, départ.
    const intent = detectAlmaIntent(
      message,
      history.filter((m: any) => m.role === "user").map((m: any) => m.content),
    );
    // Lot J2-B : la réponse fixe ne sert qu'en secours (départ poli, ou
    // frustration maximale sans question). Sinon le modèle répond d'abord.
    if (shouldAnswerDirectly(intent)) {
      const direct = almaDirectAnswer(intent)!;
      // Lot A3 : réponse fixe, aucun appel au modèle.
      const classification = { ...classificationFromPatterns(intent), usage: emptyAlmaUsage() };
      const conversationId = await logConversation({
        user_id: userId,
        surface,
        active_role: activeRole,
        input_mode: inputMode,
        question: message,
        answer: direct,
        register,
        refusal_reason: null,
        latency_ms: Date.now() - startedAt,
        sources_count: 0,
        classification,
      });
      await raiseSignals(classification, conversationId);
      const human = needsHumanContact(classification);
      return json({
        answer: direct,
        remaining,
        ...(human ? { human_contact: true } : {}),
        ...(conversationId ? { conversation_id: conversationId } : {}),
        ...(isReplay ? { replay_meta: { register, classification, confirmed_sit: false, version: ALMA_VERSION } } : {}),
      });
    }
    // Lot ALM2 : danger et ton jugés par le modèle. Ouvert aux membres par le
    // drapeau alma_danger_ia ; en rejeu admin, seulement sur trial_danger.
    // Une lecture du drapeau en échec garde le comportement d'avant.
    let judgeDanger = isReplay && body?.trial_danger === true;
    if (!isReplay) {
      try {
        const { data: flag } = await adminClient.from("feature_flags").select("enabled").eq("key", DANGER_FLAG).maybeSingle();
        judgeDanger = (flag as any)?.enabled === true;
      } catch (e) {
        console.error("alma-chat danger flag failed", e);
      }
    }
    // Lots L2 et L4 : photo du logement, faits verrouillés, voix libre.
    let locked: LockedBrief | null = null;
    let lockedChips: Array<{ label: string; path: string }> = [];
    if (detectHomePhotoQuestion(message)) {
      locked = homePhotoBrief(HOME_PHOTO_ACTION, HOME_PHOTO_ANSWER);
    } else if (asksIfHuman(message)) {
      // Lot L4, transparence : Alma dit qu'elle est une IA, jamais de déni.
      locked = aiIdentityBrief();
    }
    // Lot A1 : ni urgence animale ni garde d'enfants ne s'orientent vers une publication.
    const helpDirective = isAnimalEmergency(message) || isChildCareRequest(message) ? null : almaHelpDirective(intent);

    // Lot L1 : fiche d'annonce consultée.
    const viewedRef = sitIdFromPath(pagePath);
    let viewed: ViewedSit | null = null;
    if (viewedRef) {
      try {
        viewed = await loadViewedSit(adminClient, viewedRef, userId, activeRole);
      } catch (e) {
        console.error("alma-chat viewed sit failed", e);
      }
    }
    const viewedOpen = viewed && viewed.facts.open ? viewed : null;
    // Lot INV3 (08/12/2026) : un gardien invité qui se dit indisponible répond à l'invitation ;
    // ni « question au propriétaire » ni « Postuler », l'action reste « Indisponible à ces dates ».
    const declinesInvite = Boolean(viewedOpen?.invitationOpen) && DECLINE_INVITE_INTENT.test(foldText(message));
    const ownerQuestionByPattern = Boolean(viewed) && !locked && !declinesInvite && detectAddressedToOwner(message);
    const aboutAlma = asksAboutAlma(message);
    // Une question au « vous » sur une fiche n'ouvre jamais le carnet personnel.
    if (viewed && register === "perso" && !aboutAlma) register = "reassurance";
    const viewedAction = viewedOpen
      ? sitDetailAction(viewedOpen.facts.id, viewedOpen.viewer, viewedOpen.conversationId)
      : null;
    // Lot L4 : question au propriétaire, faits de la fiche verrouillés, voix libre.
    const ownerBriefFor = (v: ViewedSit) => ownerQuestionBrief({
      locationLabel: v.facts.locationLabel,
      communeMissing: v.facts.communeMissing,
      startDate: v.facts.startDate,
      endDate: v.facts.endDate,
      pets: v.petsList,
      title: v.facts.title,
      description: v.description,
      viewer: v.viewer,
      action: viewedAction ?? sitDetailAction(v.facts.id, v.viewer, v.conversationId),
      template: buildOwnerQuestionAnswer(v.facts, v.viewer),
    });
    if (!locked && ownerQuestionByPattern && viewed) locked = ownerBriefFor(viewed);

    // Contexte dossier, chargé côté serveur.
    const [profileRes, sitterRes, ownerRes] = await Promise.all([
      adminClient
        .from("profiles")
        .select("first_name, city, profile_completion, identity_verified, role, postal_code, departement_code, country, latitude, longitude, created_at")
        .eq("id", userId)
        .maybeSingle(),
      adminClient
        .from("sitter_profiles")
        .select("animal_types, experience_years, competences")
        .eq("user_id", userId)
        .maybeSingle(),
      adminClient
        .from("owner_profiles")
        .select("competences, competences_disponible, presence_expected")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

    // Lot J2-A : faits vérifiés (les deux côtés pour un membre both) et inventaire autour.
    const todayIso = new Date().toISOString().slice(0, 10);
    const prof = (profileRes.data ?? {}) as any;
    if (rc?.first_name !== undefined) prof.first_name = rc.first_name;
    if (rc?.city !== undefined) prof.city = rc.city;
    const rcRole = rc?.account_role;
    const accountRole = rcRole === "owner" || rcRole === "sitter" || rcRole === "both"
      ? rcRole
      : prof.role === "owner" || prof.role === "sitter" || prof.role === "both" ? prof.role : null;
    // Lot L4b : en rejeu, aucune donnée du compte admin ne se mêle au membre simulé.
    if (rc) {
      prof.first_name = rc.first_name ?? null;
      prof.city = rc.city ?? null;
      prof.postal_code = rc.postal_code ?? null;
      prof.departement_code = rc.departement_code ?? null;
      prof.latitude = rc.latitude ?? null;
      prof.longitude = rc.longitude ?? null;
      prof.profile_completion = null;
      prof.identity_verified = null;
    }
    // Lot A7 : les lignes lues par les faits nourrissent aussi le lien, sans lecture de plus.
    const factsRaw: VerifiedFactsRaw = { ownSits: [], sent: [], missions: [] };
    const [facts, inventory] = await Promise.all([
      rc ? Promise.resolve(simulatedFacts(accountRole, rc.facts)) : loadVerifiedFacts(adminClient, userId, accountRole, todayIso, factsRaw).catch(() => null),
      loadAlmaInventory(adminClient, prof, todayIso).catch(() => null),
    ]);

    // Lot L4 : compagnon. Ses animaux (tous rôles) et ses 20 dernières réponses
    // d'Alma (continuité de moins de 7 jours, amorces à ne pas répéter).
    const safeRead = async (f: () => any) => { try { return await f(); } catch { return { data: [] }; } };
    // Lot A7 : le lien avec Alma. Une lecture (my_alma_bond_signals, jeton du
    // membre) ; si la fonction manque, une seule lecture de secours : premier
    // échange et nombre d'échanges. En rejeu, seul replay_context.bond compte.
    const readBondSignals = async (): Promise<BondServerSignals | null> => {
      if (rc) return rc.bond && typeof rc.bond === "object" ? rc.bond as BondServerSignals : null;
      try {
        const { data: sig, error: sigErr } = await userClient.rpc("my_alma_bond_signals");
        if (!sigErr && sig && typeof sig === "object" && !Array.isArray(sig)) return sig as BondServerSignals;
        const { data: first, count: exchanges } = await adminClient
          .from("alma_conversations")
          .select("created_at", { count: "exact" })
          .eq("user_id", userId)
          .not("answer", "is", null)
          .order("created_at", { ascending: true })
          .limit(1);
        return { member_since: prof.created_at ?? null, alma_exchanges: exchanges ?? 0, alma_first_at: (first as any[] | null)?.[0]?.created_at ?? null };
      } catch (e) {
        console.error("alma-chat bond signals failed", e);
        return null;
      }
    };
    const [myPetsRes, recentRes, bondSignals] = await Promise.all([
      rc
        ? Promise.resolve({ data: Array.isArray(rc.pets) ? rc.pets : [] })
        : safeRead(() => adminClient.from("pets").select("name, species, breed, age, properties!inner(user_id)").eq("properties.user_id", userId).limit(10)),
      rc
        ? Promise.resolve({ data: (Array.isArray(rc.recent_answers) ? rc.recent_answers : []).map((a: string) => ({ answer: a, question: "", created_at: new Date().toISOString() })) })
        : safeRead(() => adminClient.from("alma_conversations").select("question, answer, created_at").eq("user_id", userId).not("answer", "is", null).order("created_at", { ascending: false }).limit(20)),
      readBondSignals(),
    ]);
    let bond: AlmaBond | null = null;
    try {
      const server = bondSignals;
      if (server) {
        bond = computeAlmaBond({
          today: todayIso,
          activeRole,
          profileCompletion: typeof prof.profile_completion === "number" ? prof.profile_completion : null,
          ownSits: factsRaw.ownSits.map((x) => ({ id: x.id, status: x.status, published_at: x.published_at ?? null, created_at: x.created_at ?? null, start_date: x.start_date, end_date: x.end_date })),
          sentApplications: factsRaw.sent.map((a) => ({ sit_id: a.sit_id, status: a.status, created_at: a.created_at, sit: a.sit ? { id: a.sit.id, status: a.sit.status, start_date: a.sit.start_date, end_date: a.sit.end_date } : null })),
          missions: factsRaw.missions.map((m) => ({ id: m.id, status: m.status, created_at: m.created_at ?? null })),
          server,
        });
      }
    } catch (e) {
      console.error("alma-chat bond failed", e);
      bond = null;
    }
    const myPets: ListingPet[] = ((myPetsRes?.data ?? []) as any[]).map((p) => ({ name: p.name ?? null, species: p.species ?? null, breed: p.breed ?? null, age: typeof p.age === "number" ? p.age : null }));
    const recentRows = ((recentRes?.data ?? []) as any[]).filter((r) => typeof r?.answer === "string" && r.answer);
    const recentAnswers: string[] = recentRows.map((r) => r.answer);
    // Lot A4 : un tour « assistant » du navigateur ne fait foi que s'il est
    // une réponse d'Alma relue en base ; sinon il ne nourrit ni le modèle ni
    // le filet de sortie. En rejeu admin, l'historique simulé reste tel quel.
    const trusted = rc ? { history, dropped: 0 } : trustedHistory(history, recentAnswers);
    const trustedTurns = trusted.history;
    // Lot L4b : le gabarit de repli varie aussi son ouverture.
    if (locked?.kind === "ai_identity") locked = aiIdentityBrief(pickAiIdentityTemplate(recentAnswers));
    const lastRow = rc?.last_exchange
      ? { question: String(rc.last_exchange.question ?? ""), answer: String(rc.last_exchange.answer ?? ""), created_at: new Date(Date.now() - Number(rc.last_exchange.days_ago ?? 1) * 86_400_000).toISOString() }
      : recentRows.find((r) => r.question);
    const lastDays = lastRow ? Math.floor((Date.now() - new Date(lastRow.created_at).getTime()) / 86_400_000) : 99;
    const lastExchange = lastRow && lastDays < 7 && lastRow.question && history.length === 0
      ? { question: lastRow.question, answer: lastRow.answer ?? "", daysAgo: lastDays }
      : null;

    // Lot L3 : espace actif, périmètre réel (lu en base), brouillons.
    const previousUser = history.filter((m: any) => m.role === "user").map((m: any) => m.content);
    const expressed = expressedIntent(message, previousUser);
    const guidance = viewed ? null : spaceGuidance({ accountRole, activeRole, intent: expressed });
    let publishedRows: PublishedSitRow[] = [];
    try {
      const { data } = await adminClient
        .from("sits")
        .select("id, slug, title, country, city, departement_code, start_date, end_date")
        .eq("status", "published")
        .eq("accepting_applications", true)
        // Lot A5 : annonces ouvertes seulement (règle isOpenSit du site, fin incluse).
        .or(`end_date.is.null,end_date.gte.${todayIso}`)
        .limit(1000);
      publishedRows = Array.isArray(data) ? (data as PublishedSitRow[]) : [];
    } catch (e) {
      console.error("alma-chat published sits failed", e);
    }
    const foreignOpen = hasForeignSits(publishedRows);
    const placeAsked = asksAboutListings(message) || expressed === "sitter";
    // Lot L4b : une relance (« Où est cette page ? ») garde le lieu demandé avant.
    const foreign = placeAsked
      ? (expressed === "sitter" ? foreignPlaceInConversation(message, previousUser) : foreignPlaceIn(message))
      : null;
    const foreignNone = foreign && !publishedRows.some((r) => ((r.country || "") + "").toUpperCase() === foreign.iso) ? foreign : null;
    // Lot L4b : départements lus à chaque tour, ils nourrissent aussi le filet de sortie.
    let departements: any[] = [];
    try {
      const { data } = await adminClient.from("departements").select("code, nom, nom_region");
      departements = Array.isArray(data) ? (data as any[]) : [];
    } catch (e) {
      console.error("alma-chat departements failed", e);
    }
    let frenchNone: FrenchPlaceMatch | null = null;
    const frenchMatch = !foreign && placeAsked ? frenchPlaceSitsIn(message, departements, publishedRows) : null;
    if (frenchMatch && frenchMatch.count === 0) frenchNone = { label: frenchMatch.label, count: 0 };
    // Lot A5 : le lieu demandé hors du département de la personne (Québec,
    // Papeete, une autre région) fait entrer ses annonces dans l'inventaire.
    if (inventory && placeAsked) {
      const asked = askedPlaceSits({ foreign, french: frenchMatch, rows: publishedRows, personDept: inventory.departement });
      if (asked.length) {
        inventory.hors_departement = asked.map(inventoryItemOfSit);
        inventory.lieu_demande_hors_france = Boolean(foreign);
      }
    }
    // Lot A5 : périmètre dit depuis les pays des annonces publiées et ouvertes.
    const scope = scopeSentence(publishedRows);
    if (!locked && !viewed && (guidance || foreignNone || frenchNone)) {
      const placeSentence = foreignNone ? foreignNoneSentence(foreignNone.inCountry, publishedRows) : frenchNone ? frenchNoneSentence(frenchNone.label) : null;
      const truthAnswer = [placeSentence, guidance?.sentence ?? null].filter(Boolean).join(" ");
      const truthAction = guidance
        ? (foreignNone && guidance.switchable ? { ...guidance.action, label: "Passer en espace gardien et voir les gardes en France" } : guidance.action)
        : ALERT_ACTION;
      lockedChips = guidance && (foreignNone || frenchNone)
        ? [{ label: ALERT_ACTION.label, path: ALERT_ACTION.path }]
        : !guidance && foreignNone ? [{ label: "Voir les gardes en France", path: "/annonces" }] : [];
      // Lot L4 : le lieu demandé (« toscane ») n'est jamais nommé comme disponible.
      const placeWords: string[] = foreignNone
        ? ([message, ...previousUser].join(" ").match(/\b(?:en|au|aux|à|dans le|dans la)\s+([A-Za-zÀ-ÿ'-]{3,})/gi) ?? [])
            .map((m: string) => m.split(/\s+/).pop() ?? "")
            .filter((w: string) => !foldC(foreignNone.inCountry).includes(foldC(w)) && !/^(france|polyn)/i.test(foldC(w)))
        : [];
      locked = spaceScopeBrief({
        spaceSentence: guidance?.sentence ?? null,
        switchable: Boolean(guidance?.switchable),
        foreignInCountry: foreignNone ? foreignNone.inCountry : null,
        frenchNoneLabel: frenchNone ? frenchNone.label : null,
        askedPlaceWords: placeWords.map((w) => w.charAt(0).toUpperCase() + w.slice(1)),
        scopeSentence: scope,
        action: truthAction,
        template: truthAnswer,
      });
    }
    const messagingAsked = isMessagingQuestion(message);

    // Seul le texte actif du catalogue serveur peut devenir une consigne d'humeur.
    const moodMessages: Array<{ role: "system"; content: string }> = [];
    // Lot J2-A : l'humeur reste un décor (petite conversation ou registre perso)
    // et ne raconte jamais une garde ou un départ que la base ne confirme pas.
    const moodAllowed = (register === "perso" || isSmallTalk(message)) &&
      Boolean(facts) && isMoodLineTruthful(moodLine, moodTruthFromFacts(facts!, todayIso));
    if (mood && moodLine && !helpDirective && moodAllowed && !(viewed && !aboutAlma)) {
      try {
        const { data: verifiedMood, error: moodError } = await adminClient
          .from("alma_moods")
          .select("mood, content")
          .eq("active", true)
          .eq("mood", mood)
          .eq("content", moodLine)
          .limit(1)
          .maybeSingle();
        if (!moodError && verifiedMood) {
          moodMessages.push({
            role: "system",
            content: `Ton humeur en ce moment : ${verifiedMood.mood}. Ce que tu vis aujourd'hui : ${verifiedMood.content}`,
          });
        }
      } catch {
        // L'humeur est facultative : une erreur de catalogue ne bloque pas le chat.
      }
    }

    // Ce qui manque au profil, selon le barème officiel de complétion.
    // Sans lui, l'amorce « Qu'est-ce qui manque à mon profil ? » reste sans réponse.
    let baremeProfil: string | null = null;
    let profilACompleter: Array<{ champ: string; libelle: string; points: number }> = [];
    let profilACompleterCharge = false;
    try {
      if (rc) throw new Error("rejeu simulé");
      const { data, error } = await adminClient.rpc("profile_completion_missing", {
        p_user_id: userId,
        p_role: activeRole,
      });
      if (error) throw error;
      const rows = Array.isArray(data) ? data : [];
      profilACompleterCharge = true;
      baremeProfil = rows.length > 0 ? (rows[0] as any).bareme ?? null : null;
      profilACompleter = rows.map((r: any) => ({
        champ: r.champ,
        libelle: r.libelle,
        points: r.points,
      }));
    } catch (_e) {
      profilACompleter = [];
    }

    /** Les textes longs saturent le contexte, six cents caractères suffisent à relire une annonce. */
    const cut = (v: unknown): string | null =>
      typeof v === "string" && v.length > 0 ? v.slice(0, 600) : null;

    let sits: unknown[] = [];
    let applications: unknown[] = [];
    let pets: unknown[] = [];
    if (rc) {
      // Lot L4b : rejeu, le dossier ne contient que le contexte simulé.
      pets = Array.isArray(rc.pets) ? rc.pets : [];
    } else if (activeRole === "owner") {
      const [sitsRes, propsRes] = await Promise.all([
        adminClient
          .from("sits")
          .select(
            "id, title, status, city, start_date, end_date, owner_message, daily_routine, sitter_expectations, specific_expectations, flexibility_notes, is_urgent, accepting_applications, cover_photo_url, published_at, property_id",
          )
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(3),
        adminClient.from("properties").select("id, description").eq("user_id", userId).limit(5),
      ]);
      const rawSits = (sitsRes.data ?? []) as any[];
      const properties = (propsRes.data ?? []) as any[];
      const propertyIds = properties.map((p) => p.id);
      if (propertyIds.length > 0) {
        const { data } = await adminClient
          .from("pets")
          .select("name, species, age")
          .in("property_id", propertyIds)
          .limit(10);
        pets = data ?? [];
      }

      const sitIds = rawSits.map((s) => s.id);
      let rawApplications: any[] = [];
      if (sitIds.length > 0) {
        const { data } = await adminClient
          .from("applications")
          .select("sit_id, status, created_at, viewed_at")
          .in("sit_id", sitIds)
          .limit(50);
        rawApplications = (data ?? []) as any[];
      }
      applications = rawApplications;

      sits = rawSits.map((s) => {
        const mine = rawApplications.filter((a) => a.sit_id === s.id);
        return {
          id: s.id,
          title: s.title,
          status: s.status,
          city: s.city,
          start_date: s.start_date,
          end_date: s.end_date,
          owner_message: cut(s.owner_message),
          daily_routine: cut(s.daily_routine),
          sitter_expectations: cut(s.sitter_expectations),
          specific_expectations: cut(s.specific_expectations),
          flexibility_notes: cut(s.flexibility_notes),
          is_urgent: s.is_urgent,
          accepting_applications: s.accepting_applications,
          a_une_photo: Boolean(s.cover_photo_url),
          published_at: s.published_at,
          logement_description: cut(
            properties.find((p) => p.id === s.property_id)?.description,
          ),
          candidatures_recues: mine.length,
          candidatures_non_lues: mine.filter((a) => a.viewed_at === null).length,
          // Lot A2 : règle X3a, pending, viewed et discussing sur annonce ouverte.
          candidatures_en_attente: summarizeAwaiting(
            mine.map((a, i) => ({ id: `${s.id}:${i}`, sit_id: s.id, status: a.status, created_at: a.created_at })),
            { [s.id]: s.status },
          ).count,
        };
      });
    } else {
      const { data } = await adminClient
        .from("applications")
        .select("sit_id, status, created_at, sits(title, city, start_date, end_date)")
        .eq("sitter_id", userId)
        .order("created_at", { ascending: false })
        .limit(10);
      applications = ((data ?? []) as any[]).map((a) => ({
        sit_id: a.sit_id,
        status: a.status,
        created_at: a.created_at,
        annonce_titre: a.sits?.title ?? null,
        annonce_ville: a.sits?.city ?? null,
        annonce_debut: a.sits?.start_date ?? null,
        annonce_fin: a.sits?.end_date ?? null,
      }));
    }

    const completion = helpDirective ? null : profilACompleterCharge
      ? 100 - profilACompleter.reduce((total, item) => total + item.points, 0)
      : prof.profile_completion ?? null;
    // Lot L1 : sur une annonce ouverte, aucune autre annonce n'est proposée.
    if (viewedOpen && inventory) inventory.gardes = [];
    // Lot ALM8 : sous une plainte, une panne ou un incident, aucune proposition,
    // ni dans le contexte du modèle, ni en bouton. Le prix, seulement sur question.
    const quietAsked = QUIET_ALMA_INTENT.test(foldText(message));
    const delicate = !locked && !viewed && !quietAsked && isDelicateMoment(message, intent);
    const priceAsked = asksAboutPrice(message, previousUser);
    if (delicate && inventory) {
      Object.assign(inventory, { gardes: [], demandes_entraide: [], offres_entraide: [], projets: [], questions_sans_reponse: [], hors_departement: [] });
    }
    // Lot ALM5 : invitation ouverte, lue seulement quand la question en parle.
    let openInvitationSitId: string | null = null;
    if (!viewed && !rc && activeRole === "sitter" && isInvitationAnswer(message)) {
      const { data: invites, error: invitesError } = await adminClient
        .from("sit_invitations")
        .select("sit_id, created_at, sits!inner(status)")
        .eq("sitter_id", userId)
        .eq("kind", "invite")
        .in("status", ["sent", "viewed"])
        .eq("sits.status", "published")
        .order("created_at", { ascending: false })
        .limit(1);
      if (invitesError) console.error("alma-chat invitations failed", invitesError.message);
      openInvitationSitId = (invites as any[] | null)?.[0]?.sit_id ?? null;
    }
    const rawNext = facts && inventory
      ? computeNextAction({
          viewedSit: viewedAction ? { id: viewedOpen!.facts.id, action: viewedAction } : null,
          viewedSitInvitationOpen: Boolean(viewedOpen?.invitationOpen),
          openInvitationSitId,
          facts,
          inventory,
          accountRole,
          activeRole,
          question: message,
          register,
          helpIntent: Boolean(helpDirective),
          largeAnimals: Boolean((intent as any).largeAnimals),
          completion,
          profileAlreadySuggested: trustedTurns.some((m: any) => m.role === "assistant" && /\/(owner-)?profile\b/.test(m.content)),
          pagePath,
          sitterIntent: expressed === "sitter",
          foreignOpen,
          today: todayIso,
        })
      : null;
    const computedNext = rawNext && quietAsked
      ? { ...rawNext, chips: [] }
      : rawNext && delicate
      ? withoutOffers(rawNext, isIncident(message) ? null : CONTACT_ACTION)
      : rawNext && priceAsked && !viewed ? withoutOffers(rawNext, PRICE_ACTION) : rawNext;
    // Lot ALM1 : la réponse vérifiée par l'équipe, et la page qu'elle ouvre.
    // En rejeu, une correction à l'essai remplace celles de la base.
    const trial = isReplay ? parseCorrection(body?.trial_correction) : null;
    const correction = locked ? null : trial ?? pickCorrection(message, await loadCorrections(adminClient));
    // Lot ALM5 : un geste demandé garde sa place, la correction garde son texte.
    const askedGesture = ASKED_GESTURES.includes(computedNext?.action?.reason ?? "");
    const fixedAction = correction && !askedGesture ? correctionAction(correction) : null;
    let next = fixedAction
      ? { action: fixedAction, chips: (computedNext?.chips ?? []).filter((c) => c.path !== fixedAction.path), placement: "end" as const }
      : computedNext;
    const knowledge = selectKnowledge({ question: message, role: activeRole, both: accountRole === "both" });

    // Lot J4 : au dessus de 40 %, le score n'est transmis au modèle que si la
    // question porte sur le profil. Sinon il le citait sans qu'on le demande.
    const showProfile = !helpDirective && almaProfileVisibleToModel(completion, message);
    const dossier = {
      prenom: prof.first_name ?? null,
      ville: prof.city ?? null,
      completion_profil: showProfile ? completion : null,
      identite_verifiee: prof.identity_verified ?? null,
      // Lot J1 : qui cherche de l'aide n'entend pas parler de points de profil.
      bareme_profil: showProfile ? baremeProfil : null,
      profil_a_completer: showProfile ? profilACompleter : [],
      role_actif: activeRole,
      // Lot ALM1 : le nom de la page réelle ; « listings » valait aussi pour le profil, les réglages et la messagerie.
      ecran_courant: (pagePath && almaPageKindLabel(pagePath)) || surface,
      profil_gardien: rc ? null : sitterRes.data ?? null,
      profil_proprietaire: rc ? null : ownerRes.data ?? null,
      annonces: sits,
      animaux: pets,
      candidatures: applications,
    };

    // Sources Guardiens : articles, FAQ, conseils et pages de ville.
    // Sans elles, le prompt ordonne de citer des sources invisibles.
    // Sur le registre perso, aucune recherche : la biographie d'Alma n'est pas
    // dans le corpus, la recherche ne rendrait que du hors sujet.
    let sources: any[] = [];
    if (register !== "perso") {
      try {
        const { data } = await adminClient.rpc("search_alma_knowledge", {
          p_query: message,
          p_limit: 3,
        });
        // Lot A5 : aucune source qui compare avec la pension.
        sources = Array.isArray(data) ? doctrineSources(data) : [];
      } catch (_e) {
        sources = [];
      }
    }

    const sourcesMessages =
      register === "perso"
        ? []
        : [
            {
              role: "system" as const,
              content:
                sources.length > 0
                  ? `Ces sources viennent d'une recherche automatique, elles ne répondent pas toujours à la question posée. Cite celle qui répond, ignore les autres, et n'en cite aucune si aucune ne répond.\nSources Guardiens trouvées pour cette question. Tu peux les citer et donner leur lien. Tu ne cites aucun autre lien que ceux de cette liste.\n${sources
                      .map((s: any) => `[${s.source}] ${s.title}, ${s.url}, ${s.snippet ?? ""}`)
                      .join("\n")}`
                  : "Aucune source Guardiens trouvée pour cette question. Réponds de ta voix, sans citer de lien d'article.",
            },
          ];

    // Lot L4 : compagnon, données réelles seulement.
    const companion = companionDirective({
      firstName: prof.first_name ?? null,
      city: prof.city ?? null,
      pets: myPets,
      currentSit: facts ? currentSitSentence(facts, todayIso) : null,
      listings: (facts?.annonces_publiees ?? []).map((a: any) => a.titre).filter(Boolean),
      lastExchange,
      recentOpeners: [...new Set(recentAnswers.map(openerKey).filter((k) => k.split(" ").length >= 3))],
      freeTalk: register === "perso" || isSmallTalk(message),
    });
    const actionMessage = next ? { role: "system" as const, content: formatActionDirective(next) } : null;
    let baseMessages = [
        { role: "system", content: buildAlmaSystemPrompt(register) },
        ...moodMessages,
        ...sourcesMessages,
        {
          role: "system",
          content: `Dossier de la personne qui te parle, ce sont ses données, tu peux les citer. Les champs null sont simplement absents :\n${JSON.stringify(dossier, null, 2)}`,
        },
        { role: "system", content: formatKnowledge(knowledge) },
        ...(facts ? [{ role: "system" as const, content: `FAITS VÉRIFIÉS, seule base de toute phrase qui affirme un fait sur la personne :\n${JSON.stringify(facts, null, 2)}` }] : []),
        ...(inventory && !delicate ? [{ role: "system" as const, content: formatInventory(inventory, { foreignOpen }) }] : []),
        ...trustedTurns,
        { role: "system", content: almaRegisterReminder(register) },
        ...(viewed
          ? [{
              role: "system" as const,
              content: `FICHE D'ANNONCE CONSULTÉE, ce que l'annonce contient réellement :\n${JSON.stringify(viewed.facts, null, 2)}\nLa personne te parle depuis cette fiche. Une question au « vous » sur le logement, la commune, les animaux, les dates, les horaires ou les consignes s'adresse au propriétaire, pas à toi : donne ce que la fiche contient, puis indique que le propriétaire répondra à sa candidature. Ne raconte jamais ta propre vie (Lyon, Córdoba, Elisa, tes chats), sauf si on t'interroge sur toi par ton nom.${viewed.facts.open ? " Ne propose aucune autre annonce que celle-ci." : ""}`,
            }]
          : []),
        ...(actionMessage ? [actionMessage] : []),
        ...(helpDirective ? [{ role: "system" as const, content: helpDirective }] : []),
        { role: "system" as const, content: scopeDirective(publishedRows) },
        ...(messagingAsked ? [{ role: "system" as const, content: MESSAGING_DIRECTIVE }] : []),
        ...(bond ? [{ role: "system" as const, content: formatBondBlock(bond, todayIso) }] : []),
        { role: "system" as const, content: companion },
        ...(locked ? [{ role: "system" as const, content: lockedDirective(locked) }] : []),
        ...(correction ? [{ role: "system" as const, content: correctionDirective(correction) }] : []),
        ...(delicate ? [{ role: "system" as const, content: DELICATE_DIRECTIVE }] : []),
        ...(quietAsked ? [{ role: "system" as const, content: QUIET_DIRECTIVE }] : []),
        ...(!quietAsked && !locked && SETTING_PAGES.has(next?.action?.reason ?? "") ? [{ role: "system" as const, content: SETTING_DIRECTIVE }] : []),
        { role: "system" as const, content: priceAsked ? PRICE_DIRECTIVE : PRICE_SILENCE },
        { role: "system", content: CLASSIFICATION_DIRECTIVE },
        ...(judgeDanger ? [{ role: "system" as const, content: DANGER_DIRECTIVE }] : []),
        { role: "user", content: message },
    ];
    // Lot A3 : appels au modèle et jetons du tour, dans classification.usage.
    const usage = emptyAlmaUsage();
    const askModel = async (extra?: string) => {
      // Lot A4 : appel borné pour Alma seule (15 s, max_tokens).
      const res = await callLovableAI(almaModelOptions({
        model: "google/gemini-3.8-flash",
        reasoning_effort: "low",
        // 0.85 : à 0.6 le modèle retombe sur les mêmes ouvertures.
        temperature: 0.85,
        messages: (extra
          ? [...baseMessages.slice(0, -1), { role: "system" as const, content: extra }, baseMessages[baseMessages.length - 1]]
          : baseMessages) as any,
      }));
      recordModelCall(usage, res);
      return res;
    };
    // Lot ALM6 : Alma cherche et prépare. Ouvert aux membres par le drapeau
    // alma_agent, à l'équipe avant eux ; en rejeu admin, seulement sur trial_agent.
    // Une fiche consultée, un fait verrouillé, une correction de l'équipe, une
    // urgence ou une plainte gardent le chemin habituel.
    const agentFits = !delicate && !quietAsked && !locked && !correction && !viewed && register !== "perso" && !intent.frustration && !intent.leaving &&
      !isAnimalEmergency(message) && !isChildCareRequest(message) && agentWorthRunning(message, trustedTurns.length > 0);
    const agentOpen = async (): Promise<boolean> => {
      if (isReplay) return body?.trial_agent === true;
      const { data: flag, error: flagError } = await adminClient.from("feature_flags").select("enabled").eq("key", AGENT_FLAG).maybeSingle();
      if (flagError) return false;
      if ((flag as any)?.enabled === true) return true;
      const { data: isAdmin } = await adminClient.rpc("has_role", { _user_id: userId, _role: "admin" });
      return isAdmin === true;
    };
    const runAgent = async (): Promise<AgentOutcome | null> => {
      if (!agentFits) return null;
      try {
        if (!(await agentOpen())) return null;
        return await runAlmaAgent({
          ctx: {
            today: todayIso,
            activeRole,
            accountRole,
            city: prof.city ?? null,
            departement: inventory?.departement ?? null,
            departements,
            ownSits: factsRaw.ownSits.filter((x) => x.status === "published").map((x) => ({ id: x.id, title: x.title ?? null })),
            completion,
            openInvitationSitId,
          },
          read: agentReaders(adminClient, { userId, latitude: prof.latitude ?? null, longitude: prof.longitude ?? null, today: todayIso, simulated: Boolean(rc) }),
          ask: agentAsk(callLovableAI, (x) => recordModelCall(usage, x)),
          message,
          turns: trustedTurns,
        });
      } catch (e) {
        console.error("alma-chat agent failed", e);
        return null;
      }
    };
    // La réponse simple s'écrit en même temps : sans outil utile, le membre n'attend rien de plus.
    const [first, worked] = await Promise.all([askModel(), runAgent()]);
    let r = first;
    let outcome: AgentOutcome | null = agentActed(worked) ? withAskedGesture(worked, askedGesture ? next?.action : null) : null;
    if (outcome && first.ok && judgeDanger) {
      // Danger ou tristesse : la réponse écrite sans l'agent reste la seule.
      const mind = mergeClassification(extractClassification(first.data?.choices?.[0]?.message?.content ?? "").classification, intent);
      if (safetyReplyForKind(mind.danger) || isQuietTone(mind)) outcome = null;
    }
    if (outcome) {
      next = null;
      baseMessages = [
        ...baseMessages.slice(0, -1).filter((m) => m !== actionMessage),
        { role: "system" as const, content: agentDirective(outcome) },
        baseMessages[baseMessages.length - 1],
      ];
      r = await askModel();
      if (!r.ok) r = { ok: true, data: { choices: [{ message: { content: agentFallbackAnswer(outcome) } }] } };
    }

    if (!r.ok) {
      // Secours : frustration ou départ, la réponse fixe prend le relais.
      // Lot L1 : une question au propriétaire reçoit la réponse factuelle.
      // Lot A4 : un délai dépassé (15 s) rend une réponse de repli journalisée.
      const reply = modelFailureReply(r, {
        lockedTemplate: locked ? locked.template : null,
        directAnswer: intent.frustration || intent.leaving ? almaDirectAnswer(intent) : null,
      });
      const fallback = reply?.answer ?? null;
      const classification: AlmaClassification = { ...classificationFromPatterns(intent), ...(locked ? { fallback_template: true, unanswered: false } : {}), usage } as AlmaClassification;
      const conversationId = await logConversation({
        user_id: userId,
        surface,
        active_role: activeRole,
        input_mode: inputMode,
        question: message,
        answer: fallback,
        register,
        refusal_reason: reply?.refusalReason ?? r.code ?? `gateway_${r.status}`,
        latency_ms: Date.now() - startedAt,
        sources_count: sources.length,
        classification,
        // Lot NAV-V1 (OBS1) : le bouton et les suggestions envoyés au membre
        // sur une réponse de repli sont journalisés comme sur le chemin normal.
        proposed_action: fallback && locked?.action ? locked.action : null,
        chips: fallback && lockedChips.length ? lockedChips : null,
      });
      await raiseSignals(classification, conversationId);
      if (fallback) {
        return json({
          answer: fallback,
          remaining,
          ...(locked?.action ? { action: almaResponseAction(locked.action) } : {}),
          ...(lockedChips.length ? { chips: almaResponseChips(lockedChips) } : {}),
          human_contact: true,
          ...(conversationId ? { conversation_id: conversationId } : {}),
        });
      }
      return json({ error: r.error, code: r.code }, r.status === 402 || r.status === 429 ? r.status : 502);
    }

    const rawOutput: string = r.data?.choices?.[0]?.message?.content ?? "";
    const extracted = extractClassification(rawOutput);
    if (!extracted.classification) {
      // Lot J3 : la ligne CLASSEMENT manque ou est illisible, on le journalise.
      console.error("alma-chat classement absent", JSON.stringify({
        finish_reason: r.data?.choices?.[0]?.finish_reason ?? null,
        length: rawOutput.length,
        has_marker: /CLASSEMENT/i.test(rawOutput),
        tail: rawOutput.slice(-160),
      }));
    }
    const merged = mergeClassification(extracted.classification, intent);
    // Lot ALM2 : un danger jugé par le modèle reçoit le même gabarit verrouillé
    // et le même email immédiat que la liste de mots ; sa réponse est écartée.
    const judged = judgeDanger ? safetyReplyForKind(merged.danger) : null;
    if (judged) {
      const classification = { ...merged, safety: judged.kind, intent: "sensible", unanswered: false, safety_source: "model", usage, version: ALMA_VERSION };
      const conversationId = await logConversation({
        user_id: userId,
        surface,
        active_role: activeRole,
        input_mode: inputMode,
        question: message,
        answer: judged.answer,
        register: "sensible",
        refusal_reason: "safety_template",
        latency_ms: Date.now() - startedAt,
        sources_count: 0,
        classification,
      });
      if (!isReplay) {
        try {
          await raiseImmediateAlmaSignal(adminClient, "alma_safety", userId, message, { pagePath, conversationId, safetyKind: judged.kind }, sendTeamEmail);
        } catch (e) {
          console.error("alma_safety signal failed", e);
        }
      }
      return json({
        answer: judged.answer,
        safety: judged.kind,
        quiet_minutes: SAFETY_QUIET_MINUTES,
        remaining,
        ...(judged.humanContact ? { human_contact: true } : {}),
        ...(conversationId ? { conversation_id: conversationId } : {}),
        ...(isReplay ? { replay_meta: { register: "sensible", classification, confirmed_sit: false, version: ALMA_VERSION } } : {}),
      });
    }
    // Lot ALM2 : tristesse ou réflexion, la réponse part sans bouton.
    const quietTone = judgeDanger && isQuietTone(merged);
    const addressedToOwner = Boolean(viewed) && !declinesInvite && (ownerQuestionByPattern || merged.addressed_to_owner === true);
    // Lot L4 : une question au propriétaire repérée par le modèle seul est
    // contrôlée sur les mêmes faits verrouillés.
    if (!locked && addressedToOwner && viewed) locked = ownerBriefFor(viewed);
    const classification: AlmaClassification = {
      ...merged,
      addressed_to_owner: addressedToOwner,
      // La réponse factuelle couvre la question : pas de signal « sans réponse ».
      unanswered: addressedToOwner || locked ? false : merged.unanswered,
    } as AlmaClassification;
    const drafted = applyDraftToAction(
      normalizeAlmaOutput(extracted.answer),
      locked?.action ?? next?.action ?? (declinesInvite ? null : viewedAction) ?? null,
      locked?.action ? lockedChips : next?.chips ?? [],
    );
    // Lot J4 : mots proscrits reformulés, anecdote déplacée après l'information.
    const quiet = Boolean(helpDirective) || intent.frustration || classification.frustration >= 2 ||
      classification.bug_suspected || classification.intent === "aide_recherchee";
    // Une correction écrite par l'équipe garde ses mots sur le prix.
    const finish = (raw: string) =>
      tactfulPrice(scrubTruth(polishAlmaAnswer(raw, { perso: register === "perso", quiet }), { messaging: messagingAsked, foreignOpen }), priceAsked || Boolean(correction));
    // Lot ALM8 : plainte lue par le modèle seul, la proposition s'efface aussi.
    const misplaced = !delicate && !locked && classification.frustration >= 2 && isOffer(next?.action?.reason) && next?.action?.reason !== "rien_de_proche";
    let answer = finish(drafted.answer);
    // Lot L4 : contrôle après génération.
    //  - faits verrouillés : un manque ou un interdit fait retomber sur le gabarit ;
    //  - amorce répétée, ou animal du membre non nommé : une seule relance.
    let retried = false;
    const softIssues = (text: string): string[] => {
      const out: string[] = [];
      if (repeatsOpener(text, recentAnswers)) out.push("amorce_repetee");
      if (misplaced && !retried) out.push("proposition_deplacee");
      if (myPets.length && asksAboutOwnPets(message) && !myPets.some((p) => p.name && foldC(text).includes(foldC(p.name)))) out.push("animal_non_nomme");
      return out;
    };
    const actionLabels = [locked?.action?.label, next?.action?.label, viewedAction?.label, drafted.action?.label, ...drafted.chips.map((c: any) => c.label)]
      .filter((x): x is string => typeof x === "string" && x.length > 0);
    const placeNames = [
      ...FRENCH_CITIES,
      ...departements.map((d: any) => d.nom).filter(Boolean),
      ...[...new Set(departements.map((d: any) => d.nom_region).filter(Boolean))] as string[],
    ];
    const memberText = foldC([
      message,
      ...trustedTurns.map((m: any) => String(m?.content ?? "")),
      JSON.stringify(facts ?? {}),
      JSON.stringify(dossier),
      prof.city ?? "",
      myPets.map((p) => [p.name, p.breed].filter(Boolean).join(" ")).join(" "),
      lastExchange ? lastExchange.question + " " + lastExchange.answer : "",
    ].join(" \n "));
    const guard: OutputGuardInput = {
      memberText,
      contextText: foldC([
        memberText,
        viewed ? JSON.stringify(viewed.facts) + " " + (viewed.description ?? "") : "",
        inventory ? formatInventory(inventory, { foreignOpen }) : "",
        sources.map((x: any) => `${x.title ?? ""} ${x.snippet ?? ""} ${x.url ?? ""}`).join(" "),
        locked ? locked.facts.map((x) => x.text).join(" ") + " " + locked.template : "",
        next ? JSON.stringify(next) : "",
        outcome ? outcome.notes.join(" ") : "",
      ].join(" \n ")),
      gazetteer: placeNames,
      noListingPlaces: foreignWordsWithoutListings(publishedRows),
      actionLabels,
      hasPriorExchange: trustedTurns.length > 0 || Boolean(lastExchange),
      allowAlmaBio: register === "perso" || aboutAlma,
      // Lot A7 : un moment évoqué doit figurer dans le lien ou dans les faits.
      ...(bond ? { allowedClaims: allowedBondClaims(bond, facts) } : {}),
    };
    const hardIssues = (text: string) => [...(locked ? checkLocked(text, locked) : []), ...checkOutput(text, guard)];
    let issues = [...hardIssues(answer), ...softIssues(answer)];
    if (answer && issues.length) {
      retried = true;
      const feedback = [
        "RELECTURE DE TA RÉPONSE PRÉCÉDENTE, à corriger :",
        ...issues.map((x) => x === "amorce_repetee" ? "- Elle commence comme une réponse récente : commence autrement."
          : x === "proposition_deplacee" ? "- La personne est mécontente : occupe-toi de son problème, sans proposer ni garde, ni coup de main, ni sortie, ni candidature."
          : x === "animal_non_nomme" ? `- Nomme ses animaux : ${myPets.map((p) => p.name).filter(Boolean).join(", ")}.`
          : x.startsWith("manque:") ? `- Fait obligatoire absent : ${x.slice(7)}.`
          : x.startsWith("lieu_sans_annonce:") ? `- Lieu sans aucune annonce (${x.split(":")[1]}) : ne le cite que pour dire qu'il n'y a aucune garde dans ce pays aujourd'hui, jamais comme destination.`
          : x.startsWith("lieu_hors_faits:") ? `- Lieu absent des faits (${x.split(":")[1]}) : retire-le, ne cite que des lieux présents dans ses faits ou sa question.`
          : x === "echange_fantome" ? "- Tu évoques un échange passé qui n'existe pas : retire cette référence."
          : x.startsWith("moment_fantome:") ? `- Tu évoques un moment (${x.split(":")[1].replace(/_/g, " ")}) absent de votre lien et de ses faits : retire cette phrase.`
          : x === "libelle_recopie" ? "- Tu recopies le libellé d'un bouton avec sa majuscule : décris l'action avec tes mots."
          : `- Contenu interdit : ${x.replace("interdit:", "")}.`),
        `Ta réponse précédente : « ${answer.slice(0, 600)} »`,
      ].join("\n");
      const r2 = await askModel(feedback);
      if (r2.ok) {
        const raw2: string = r2.data?.choices?.[0]?.message?.content ?? "";
        // Lot A1 : la ligne BROUILLON de la relance est retirée comme la première.
        const second = finish(applyDraftToAction(normalizeAlmaOutput(extractClassification(raw2).answer), null).answer);
        const issues2 = [...hardIssues(second), ...softIssues(second)];
        if (second && issues2.length < issues.length) { answer = second; issues = issues2; }
      }
    }
    // Lot L4b : filet de sortie sur le texte final, quel que soit le chemin.
    // Réparation déterministe d'abord (verbe de bouton, phrases fautives),
    // puis contrôle des faits verrouillés sur ce texte réparé.
    const guardIssuesBefore = checkOutput(answer, guard);
    if (guardIssuesBefore.length) answer = repairOutput(answer, guard);
    const hard = locked ? checkLocked(answer, locked) : [];
    if (locked && hard.length) {
      answer = locked.template;
      (classification as any).fallback_template = true;
      (classification as any).fallback_issues = hard;
    } else if (locked) {
      (classification as any).fallback_template = false;
    }
    if (!answer && guardIssuesBefore.length) {
      answer = SAFE_FALLBACK;
      (classification as any).fallback_template = true;
    }
    const guardAfter = checkOutput(answer, guard);
    if (guardAfter.length) {
      // Dernier rempart : un gabarit maison ne cite jamais de lieu hors faits.
      answer = locked ? locked.template : SAFE_FALLBACK;
      (classification as any).fallback_template = true;
    }
    // Lot L4c : contrôle de répétition sur le texte final, gabarit compris.
    // Aucun nouvel appel au modèle : on ouvre par une autre phrase de la même
    // réponse, revalidée sur les mêmes contrôles que le texte d'origine.
    if (answer && repeatsOpener(answer, recentAnswers)) {
      const reopened = reopenWithAnotherSentence(answer, recentAnswers, (t) =>
        checkOutput(t, guard).length === 0 && (!locked || checkLocked(t, locked).length === 0));
      if (reopened) {
        answer = reopened;
        (classification as any).reopened = true;
      } else {
        (classification as any).opener_repeated = true;
      }
    }
    if (guardIssuesBefore.length) (classification as any).output_guard = guardIssuesBefore;
    if (retried) (classification as any).retried = true;
    if (outcome) (classification as any).agent = agentTrace(outcome);
    (classification as any).usage = usage;
    if (trusted.dropped) (classification as any).history_dropped = trusted.dropped;
    if (issues.some((x) => !x.startsWith("manque:") && !x.startsWith("interdit:")) && !(classification as any).fallback_template) {
      (classification as any).soft_issues = issues;
    }
    if (!answer) {
      await logConversation({
        user_id: userId,
        surface,
        active_role: activeRole,
        input_mode: inputMode,
        question: message,
        answer: null,
        register,
        refusal_reason: "empty_answer",
        latency_ms: Date.now() - startedAt,
        sources_count: sources.length,
        classification,
      });
      return json({ error: "Réponse indisponible pour l'instant." }, 502);
    }

    const human = needsHumanContact(classification);
    // Lot J3 : l'action principale reste toujours celle du moteur. En
    // frustration, bug ou départ, « Écrire à Jérémie et Elisa » s'affiche en
    // lien secondaire (human_contact), jamais à la place de l'action.
    const action = quietTone || misplaced ? null : locked?.action ?? (declinesInvite ? drafted.action : viewedAction && (addressedToOwner || !drafted.action) ? viewedAction : drafted.action);
    const chips = quietTone || misplaced ? [] : drafted.chips;
    // Lot ALM6 : ce que l'agent a trouvé et préparé, en cartes sous la réponse.
    const work = outcome && !quietTone ? { results: outcome.results, tasks: outcome.tasks } : null;
    const conversationId = await logConversation({
      user_id: userId,
      surface,
      active_role: activeRole,
      input_mode: inputMode,
      question: message,
      answer,
      register,
      refusal_reason: null,
      latency_ms: Date.now() - startedAt,
      sources_count: sources.length,
      classification,
      proposed_action: action ?? null,
      chips: chips.length ? chips : null,
    });
    await raiseSignals(classification, conversationId);

    return json({
      answer,
      remaining,
      ...(action ? { action: almaResponseAction(action) } : {}),
      ...(chips.length ? { chips: almaResponseChips(chips) } : {}),
      ...(work?.results.length ? { results: work.results } : {}),
      ...(work?.tasks.length ? { tasks: work.tasks } : {}),
      ...(human ? { human_contact: true } : {}),
      ...(conversationId ? { conversation_id: conversationId } : {}),
      ...(isReplay
        ? { replay_meta: { register, classification, confirmed_sit: Boolean(facts && facts.gardes_confirmees.length > 0), version: ALMA_VERSION } }
        : {}),
    });
  } catch (e) {
    console.error("alma-chat error", e);
    try {
      await releaseReservation?.();
    } catch {
      // La réservation reste comptée : mieux vaut un tour perdu qu'un plafond ouvert.
    }
    return json({ error: "Erreur inattendue." }, 500);
  }
});
