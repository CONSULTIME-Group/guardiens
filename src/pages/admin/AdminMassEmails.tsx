import { LEGAL_VERSIONS, frenchDate } from "@/config/legalVersions";
import { segmentLabel } from "@/lib/admin/labels";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ARCHIVED_PRESET_KEYS, exclusionRecap, internalTextBlocking } from "@/lib/admin/massEmailSafety";
import { countsByCampaign, type CampaignCounts, type MassSendRow } from "@/lib/admin/massEmailCounts";
import { fetchAllRows } from "@/lib/admin/fetchAllRows";
import { deferredSentByCampaign, massOutcome, MASS_OUTCOME_LABELS, type DeferredRow, type MassOutcome } from "@/lib/admin/trueCounts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Send, Loader2, Sparkles, Bold, Link as LinkIcon, MailCheck, Copy, AlertTriangle, Check, User } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { EmailGoalSelect } from "@/components/admin/EmailGoalSelect";
import { presetGoal, type Goal } from "@/lib/admin/emailImpact";
import { AUDIENCES, audienceReady, missingBeforeSend, peopleText, recentText, type Audience, type RecentCounts } from "@/lib/admin/massEmailAudience";
import { MassEmailFiltersPanel } from "@/components/admin/mass-email/MassEmailFilters";
import type { MassEmailFilters, Segment } from "@/components/admin/mass-email/filters.types";
import { SEGMENT_LABELS } from "@/components/admin/mass-email/filters.types";

interface MassEmail {
  id: string;
  created_at: string;
  segment: string;
  subject: string;
  body?: string | null;
  cta_label?: string | null;
  cta_url?: string | null;
  recipients_count: number;
  status: string;
  enqueued_count?: number | null;
  sent_count?: number | null;
  failed_count?: number | null;
  skipped_count?: number | null;
  filters?: { sit_id?: string; template_name?: string } | null;
}

export const templatePreviewNotice = (name: string) =>
  `Cet envoi utilise le gabarit ${name}. Le bouton de test vous l'envoie tel qu'il partira.`;

const SPAM_TRIGGERS = ["gratuit", "urgent", "gagnez", "cliquez ici", "promo", "offre limitée", "100%", "argent facile", "félicitations"];


type StatusMeta = {
  label: string;
  variant: "default" | "secondary" | "destructive" | "outline";
  className?: string;
};

const STATUS_META: Record<string, StatusMeta> = {
  pending: { label: "En attente", variant: "outline" },
  enqueuing: { label: "Mise en file", variant: "secondary" },
  sending: { label: "En cours", variant: "secondary", className: "bg-info-soft text-foreground border-transparent" },
  paused: { label: "En pause", variant: "outline", className: "bg-warning-soft text-warning-foreground border-transparent" },
  done: { label: "Terminé", variant: "default" },
  sent: { label: "Envoyé", variant: "default" },
  error: { label: "Erreur", variant: "destructive" },
  cancelled: { label: "Annulée", variant: "outline", className: "bg-muted text-muted-foreground border-transparent line-through" },
};

const CANCELLABLE_STATUSES = new Set(["sending", "paused", "enqueuing"]);

/** Lot ADM9 : motif lisible d'un envoi terminé sans envoi direct. */
const OUTCOME_META: Record<Exclude<MassOutcome, null>, StatusMeta> = {
  sent: STATUS_META.done,
  sent_later: { label: MASS_OUTCOME_LABELS.sent_later, variant: "default" },
  cancelled: { label: MASS_OUTCOME_LABELS.cancelled, variant: "outline", className: "bg-muted text-muted-foreground border-transparent" },
};

// Campagnes prédéfinies
const OSER_SUBJECT = "Et si vous osiez demander, vous aussi ?";
const OSER_BODY = `Bonjour,

Vous connaissez ce moment : un rendez-vous qui tombe mal, un week-end qui s'annonce, et personne pour passer nourrir le chat ou sortir le chien. On encaisse, on s'organise seul, on n'ose pas déranger.

Pourtant, autour de vous, il y a des gens prêts à donner un coup de main, gratuitement, simplement, parce que ça leur fait plaisir.

À Hyères, <strong>Annie</strong> vient de proposer de partager son savoir avec qui en aurait besoin. Et autour d'elle, on voit aussi passer une <strong>séance de Reiki</strong> à échanger contre un service, des <strong>cours de pain maison</strong>, un <strong>coup de main pour un déménagement</strong>, un <strong>café & écoute</strong> partagé un dimanche, ou encore quelques heures pour <strong>arroser les plantes</strong> ou <strong>réceptionner un colis</strong>.

C'est ça, l'entraide chez Guardiens : des gens du coin, des animaux à choyer, des petits services qui font une vraie différence. Pas d'argent, pas d'agence, pas de pression.

La seule chose qui manque encore ? <strong>Votre demande à vous.</strong>

Trois minutes suffisent pour la publier. Et très souvent, c'est la première réponse reçue qui change tout, qui prouve qu'on n'est pas seul, que ça marche, qu'on peut compter sur les autres.

Pour comprendre comment ça fonctionne concrètement, <a href="https://guardiens.fr/actualites/petites-missions-entraide-guardiens?utm_source=mass_email&utm_campaign=oser-2026-05&utm_content=article" style="color:#2C6E49;font-weight:600;text-decoration:underline">lisez notre article dédié à l'Entraide</a>.

Et si c'était aujourd'hui ?

À très vite,
L'équipe Guardiens.`;

const ENTRAIDE_SUBJECT = "L'entraide entre gardiens, c'est ici et c'est gratuit";
const ENTRAIDE_BODY = `Bonjour,

Vous avez une question sur l'éducation de votre animal ? Un doute sur une santé passagère ? Besoin d'un conseil pour un voyage, un déménagement, ou simplement un coup de main pour un arrosage de plantes ?

L'espace Conseil et coup de main est fait pour cela.

Ce n'est pas réservé aux experts : c'est la communauté qui répond, et parfois des professionnels du monde animal aussi. Parmi les personnes inscrites, il y a déjà des soigneurs, des éducateurs, des comportementalistes et d'autres passionnés qui partagent leur expérience librement.

Et ce n'est qu'un début. Petit à petit, nous allons intégrer davantage de professionnels : toiletteurs, vétérinaires, soigneurs, éducateurs, comportementalistes. Ils pourront répondre aux questions de la communauté et vous pourrez aussi les contacter directement via leur espace professionnel.

L'essentiel reste le même : poser une question, échanger, recevoir de l'aide. C'est simple, c'est humain, et c'est gratuit.

Cet espace est gratuit. Il le restera toujours. C'est l'essence même du site : l'entraide et le réseau entre gens qui aiment les animaux.

N'hésitez pas : une question est souvent le début d'une belle rencontre.

À très vite,
L'équipe Guardiens`;

// === Lot « deux emails Entraide » ==========================================
// Texte identique aux gabarits transactionnels
// `entraide-ligne-helps-with` et `entraide-demander-coup-de-main`.

const ENTRAIDE_LIGNE_SUBJECT = "Et si la technologie servait à se rencontrer ?";
const ENTRAIDE_LIGNE_BODY = `Bonjour {prénom},

Une journée devant un ordinateur, une pause sur le téléphone, une soirée sur les réseaux. Nous avons mille façons de communiquer, et si peu d'occasions de nous rencontrer vraiment.

Alors nous nous sommes posé une question : et si la technologie servait justement à l'inverse ? À découvrir qu'à quelques kilomètres de chez soi, quelqu'un a besoin d'un petit coup de main.

Vous avez coché « je veux bien donner un coup de main » sur Guardiens. Il reste une ligne à écrire : ce que vous aimez faire pour les gens du coin.

Cueillir les pommes d'une dame pour qui l'échelle est devenue compliquée. Aider quelqu'un de votre rue à remplir un dossier en ligne. Changer une ampoule au plafond. Ramasser des noix avant la pluie. Pour l'un, c'est un vrai besoin. Pour l'autre, c'est une heure, et souvent un bon moment.

Votre ligne apparaît avec votre prénom et votre ville sur la page Entraide. Quand quelqu'un près de chez vous cherche de l'aide, il vous voit et peut vous écrire.

Se sentir utile, échanger quelques mots, rencontrer quelqu'un : c'est aussi une façon de se faire du bien.

À très vite,
Elisa et Jérémie`;

const ENTRAIDE_DEMANDER_SUBJECT = "Les pommes du jardin d'à côté, et d'autres petits coups de main";
const ENTRAIDE_DEMANDER_BODY = `Bonjour {prénom},

Près de chez vous, il se passe des choses toutes simples.

<strong>Un pommier qui déborde.</strong> Chaque automne, les branches ploient sous les fruits. Monter à l'échelle devient compliqué à 80 ans. Une heure à deux, un panier chacun, et souvent une tarte au bout.

<strong>Un potager à préparer.</strong> Des années à bêcher son jardin, et un dos qui demande un peu d'aide ce printemps. Une matinée ensemble, et tous ses conseils sur les tomates en prime.

<strong>Un dossier en ligne.</strong> Un formulaire pour la retraite, une démarche sur internet. Pour l'un, une montagne. Pour l'autre, vingt minutes autour d'un café.

<strong>Une ampoule au plafond.</strong> Quelqu'un qui préfère garder les pieds au sol, et quelqu'un qui a un escabeau.

<strong>Un colis lourd au troisième étage</strong>, un chat à nourrir un soir de retard, des noix à ramasser avant la pluie.

Des choses qui, pour l'un, sont un vrai besoin, et qui, pour l'autre, coûtent très peu. Et qui, souvent, finissent par une vraie rencontre.

Vous avez un besoin de ce genre ? Décrivez-le en une phrase, avec une date. Les dix personnes disponibles les plus proches le reçoivent. Chaque « Je peux » arrive sur votre tableau de bord : vous choisissez, et la conversation s'ouvre.

Et si quelqu'un autour de vous en a besoin, un parent, une personne âgée de votre rue, vous pouvez publier pour elle, à son adresse, et faire le lien.

En retour : un merci, un café, ou un coup de main quand ce sera votre tour.

La technologie, pour une fois, au service de la rencontre.

Elisa et Jérémie`;


interface CampaignPreset {
  key: string;
  label: string;
  segment: Segment;
  filters: MassEmailFilters;
  subject: string;
  body: string;
  ctaEnabled: boolean;
  ctaLabel: string;
  ctaUrl: string;
  utmEnabled: boolean;
  utmCampaign: string;
  utmContent: string;
}

// Lot J2b : préavis légal de 30 jours (CGU v8, article 15). Envoi manuel par
// Jérémie le jour de la publication de la version 9 (16/10/2026), tous les
// comptes actifs ; un membre désinscrit des emails reçoit l'information à
// la connexion (fenêtre de réacceptation) et par l'encadré des pages /cgu et /cgs.
const CGU_V9_SUBJECT = "Nos conditions évoluent le 16 novembre";
const CGU_V9_BODY = `Bonjour,

Guardiens grandit, et nos conditions d'utilisation grandissent avec lui. Nous avons réécrit nos Conditions Générales d'Utilisation (version 9) et nos Conditions Générales de Services (version 3) pour qu'elles décrivent exactement ce que fait Guardiens aujourd'hui. Elles entrent en vigueur le <strong>16 novembre 2026</strong>.

Ce qui change, en bref :
<ul>
<li><strong>Le rôle de chacun est écrit clairement.</strong> Guardiens met à votre disposition des outils (annonces, messagerie, avis, vérification d'identité facultative) ; les gardes et les coups de main sont des accords entre membres, qui les organisent librement.</li>
<li><strong>Les règles pratiques d'une garde sont précisées</strong> : ce qu'on se dit avant de partir, les animaux, les urgences vétérinaires, l'assurance de chacun, le remboursement de frais avancés sur justificatif.</li>
<li><strong>L'entraide a ses repères</strong> : jeux, jardin, courses, trajets, aide aux devoirs en présence d'un parent ; la garde d'enfants reste en dehors de l'entraide.</li>
<li><strong>Toute évolution importante du service vous est annoncée 30 jours à l'avance.</strong></li>
</ul>

Vous pouvez lire les deux textes dès maintenant : <a href="https://guardiens.fr/cgu?version=9" style="color:#2C6E49;font-weight:600;text-decoration:underline">les CGU, version 9</a> et <a href="https://guardiens.fr/cgs?version=3" style="color:#2C6E49;font-weight:600;text-decoration:underline">les CGS, version 3</a>. Lors de votre première connexion à partir du 16 novembre, une case à cocher vous permettra de les accepter.

Guardiens est gratuit. Si ces nouvelles conditions vous conviennent moins, vous pouvez fermer votre compte à tout moment depuis vos paramètres, gratuitement. Une question ? Répondez simplement à cet email, ou écrivez à contact@guardiens.fr.

Merci de faire vivre Guardiens avec nous,

Elisa et Jérémie`;

// Lot CGU10 (14/11/2026) : préavis de la version 10 (article 7 bis Sorties),
// envoyé le jour de la publication, tous les comptes actifs.
const CGU_V10_SUBJECT = "Les sorties arrivent dans nos conditions";
const CGU_V10_BODY = `Bonjour,

Depuis quelques jours, Guardiens permet de proposer des sorties : une belote à quatre, une randonnée, une balade avec les chiens, un atelier. Nos Conditions Générales d'Utilisation accueillent maintenant ces moments partagés, dans une version 10 qui entre en vigueur le <strong>14 décembre 2026</strong>.

Ce qui change, en bref :
<ul>
<li><strong>Un nouvel article 7 bis, Sorties</strong> : l'organisateur fixe le jour, le lieu et le nombre de places, chacun s'inscrit librement et peut libérer sa place à tout moment.</li>
<li><strong>L'argent reste simple</strong> : une sortie est gratuite par défaut, une participation aux frais réels peut être indiquée, et personne ne gagne d'argent à organiser.</li>
<li><strong>Quelques activités restent hors des sorties</strong> : celles qui demandent un encadrement professionnel (plongée, escalade, haute montagne), la garde d'enfants et la vente.</li>
<li><strong>Chacun reste responsable de soi</strong> : une responsabilité civile à jour, et une garantie des accidents de la vie pour les activités sportives.</li>
</ul>

Le reste de nos conditions est inchangé. Vous pouvez lire la version 10 dès maintenant : <a href="https://guardiens.fr/cgu?version=10" style="color:#2C6E49;font-weight:600;text-decoration:underline">les CGU, version 10</a>. Lors de votre première connexion à partir du 14 décembre, une case à cocher vous permettra de l'accepter.

Guardiens est gratuit. Si ces conditions vous conviennent moins, vous pouvez fermer votre compte à tout moment depuis vos paramètres, gratuitement. Une question ? Écrivez-nous à contact@guardiens.fr.

À bientôt sur Guardiens,

Elisa et Jérémie`;

const CGU_V11_EFFECTIVE_ON = LEGAL_VERSIONS.find((v) => v.document === "cgu" && v.version === "11")!.effectiveOn;
/** Lot CGU11 : préavis de l'article 15.2, à envoyer le jour de la publication. */
const CGU_V11_SUBJECT = "Vos avis et vos annonces, mis à l'honneur";
const CGU_V11_BODY = `Bonjour,

Vos avis et vos annonces racontent Guardiens mieux que nous. Depuis le <strong>${frenchDate(CGU_V11_EFFECTIVE_ON)}</strong>, la version 11 de nos Conditions Générales d'Utilisation précise comment nous pouvons les montrer.

Ce qui change, en bref :
<ul>
<li><strong>Ce que nous pouvons montrer, une fois votre accord donné</strong> : un extrait d'avis, une annonce, votre prénom, votre commune, le nom de vos animaux, sur notre accueil, dans nos emails et sur nos réseaux.</li>
<li><strong>Ce que nous vous demanderons toujours à part</strong> : une photo de vous, une publicité, un article de presse.</li>
<li><strong>Ce qui reste privé</strong> : votre nom de famille, votre adresse, vos messages.</li>
<li><strong>La vérification d'identité</strong> : le nom de la pièce est comparé à celui du compte, et tout cas de doute est relu par une personne.</li>
</ul>

Vous préférez rester discret ? Un réglage suffit, à tout moment et sans motif à donner : <a href="https://guardiens.fr/settings?section=privacy" style="color:#2C6E49;font-weight:600;text-decoration:underline">Mise en avant de mes contenus</a>.

À votre prochaine connexion, une case à cocher vous permettra d'accepter cette version. Si ces conditions vous conviennent moins, vous pouvez fermer votre compte à tout moment depuis vos paramètres, gratuitement. Une question ? Écrivez-nous à contact@guardiens.fr.

À bientôt sur Guardiens,

Elisa et Jérémie`;

const CAMPAIGN_PRESETS: CampaignPreset[] = [
  {
    // Lot VOEUX1 (31/12/2026) : vœux 2027 avec le film, envoi unique sur
    // accord de Jérémie, tous les comptes actifs. Le film doit être en ligne
    // sur YouTube avant (VOEUX_FILM_URL).
    key: "voeux_2027",
    label: "Vœux 2027, avec le film",
    segment: "tous",
    filters: {
      comptes_actifs: true,
      exclude_suspended: true,
      exclude_admins: true,
      respect_product_optout: true,
      template_name: "voeux-2027",
    },
    subject: "Un film pour vous souhaiter une belle année",
    body: "Gabarit dédié voeux-2027 : vœux d'Elisa et Jérémie, film sur YouTube, trois images, lien vers la recherche près de chez soi, et l'enquête jusqu'au 10 janvier.",
    ctaEnabled: true,
    ctaLabel: "Voir ce qui se passe près de chez moi",
    ctaUrl: "https://guardiens.fr/recherche?utm_source=email&utm_medium=email&utm_campaign=voeux_2027&utm_content=bouton",
    utmEnabled: false,
    utmCampaign: "voeux_2027",
    utmContent: "bouton",
  },
  {
    // Lot VOEUX3 (01/01/2027) : les mêmes vœux avec l'invitation Trustpilot, pour
    // les membres actifs. Liste collée au lancement ; vide, personne ne reçoit rien.
    key: "voeux_2027_actifs",
    label: "Vœux 2027, membres actifs, avec Trustpilot (liste à coller)",
    segment: "tous",
    filters: {
      comptes_actifs: true,
      exclude_suspended: true,
      exclude_admins: true,
      respect_product_optout: true,
      only_user_ids: [],
      template_name: "voeux-2027-actifs",
    },
    subject: "Un film pour vous souhaiter une belle année",
    body: "Gabarit dédié voeux-2027-actifs : le même email que les vœux à tous, avec l'invitation Trustpilot à la place de l'enquête.",
    ctaEnabled: true,
    ctaLabel: "Voir ce qui se passe près de chez moi",
    ctaUrl: "https://guardiens.fr/recherche?utm_source=email&utm_medium=email&utm_campaign=voeux_2027&utm_content=bouton",
    utmEnabled: false,
    utmCampaign: "voeux_2027",
    utmContent: "bouton",
  },
  {
    // Lot VOEUX2 (01/01/2027) : vœux, film et invitation Trustpilot, pour les
    // membres qui ont déjà vécu une garde ou un coup de main. La liste est
    // collée dans « Exclusions » au lancement ; vide, personne ne reçoit rien.
    key: "voeux_2027_avis",
    label: "Vœux 2027 et avis Trustpilot (liste à coller)",
    segment: "tous",
    filters: {
      comptes_actifs: true,
      exclude_suspended: true,
      exclude_admins: true,
      respect_product_optout: true,
      only_user_ids: [],
      template_name: "voeux-2027-avis",
    },
    subject: "Merci, et un film pour vous souhaiter une belle année",
    body: "Gabarit dédié voeux-2027-avis : vœux d'Elisa et Jérémie, film sur YouTube, invitation à raconter son expérience sur Trustpilot, trois scènes à vivre.",
    ctaEnabled: true,
    ctaLabel: "Raconter mon expérience",
    ctaUrl: "https://fr.trustpilot.com/evaluate/guardiens.fr",
    utmEnabled: false,
    utmCampaign: "voeux_2027_avis",
    utmContent: "avis",
  },
  {
    // Lot ENQ2 (22/12/2026) : annonce de la grande enquête des premiers
    // membres, envoi unique sur accord de Jérémie. Membres actifs vus depuis
    // 90 jours, enquête pas encore commencée ; nombre de membres lu au lancement.
    key: "enquete_premiers_membres",
    label: "Annonce de l'enquête des premiers membres (22/12/2026)",
    segment: "tous",
    filters: {
      comptes_actifs: true,
      exclude_suspended: true,
      exclude_admins: true,
      respect_product_optout: true,
      seen_within_days: 90,
      exclude_survey_started: true,
      template_name: "enquete-premiers-membres",
    },
    subject: "Sept questions pour dessiner Guardiens en 2027",
    body: "Gabarit dédié enquete-premiers-membres : lettre d'Elisa et Jérémie, nombre de membres lu au lancement, sept questions jusqu'au 10 janvier, bouton vers le tableau de bord où l'enquête s'ouvre.",
    ctaEnabled: true,
    ctaLabel: "J'offre mon avis",
    ctaUrl: "https://guardiens.fr/dashboard?utm_source=email&utm_medium=email&utm_campaign=enquete_premiers_membres&utm_content=annonce",
    utmEnabled: false,
    utmCampaign: "enquete_premiers_membres",
    utmContent: "annonce",
  },
  {
    // Lot ENQ3 (22/12/2026, « envoie aux 824 aussi » de Jérémie) : deuxième
    // vague de la même annonce, vers les membres dont la dernière visite date
    // de plus de 90 jours. Même gabarit : l'anti-doublon des envois groupés
    // retire ceux qui l'ont déjà reçue. seen_within_days large : toute visite
    // enregistrée compte, les comptes sans aucune visite restent de côté.
    key: "enquete_premiers_membres_vague_2",
    label: "Enquête des premiers membres, deuxième vague : membres vus il y a plus de 90 jours",
    segment: "tous",
    filters: {
      comptes_actifs: true,
      exclude_suspended: true,
      exclude_admins: true,
      respect_product_optout: true,
      seen_within_days: 3650,
      exclude_survey_started: true,
      template_name: "enquete-premiers-membres",
    },
    subject: "Sept questions pour dessiner Guardiens en 2027",
    body: "Même gabarit que l'annonce du 22 décembre. Les membres qui l'ont déjà reçue sont retirés par l'anti-doublon ; restent ceux dont la dernière visite date de plus de 90 jours.",
    ctaEnabled: true,
    ctaLabel: "J'offre mon avis",
    ctaUrl: "https://guardiens.fr/dashboard?utm_source=email&utm_medium=email&utm_campaign=enquete_premiers_membres&utm_content=vague_2",
    utmEnabled: false,
    utmCampaign: "enquete_premiers_membres",
    utmContent: "vague_2",
  },
  {
    // Lot LANC1 (13/12/2026) : annonce du centre de récompenses, envoi sur
    // accord de Jérémie. Grade et points calculés pour chaque destinataire au
    // lancement par send-mass-email ; bouton vers la visite d'Alma.
    key: "lancement_les_cles",
    label: "Annonce du centre de récompenses (13/12/2026)",
    segment: "tous",
    filters: {
      comptes_actifs: true,
      exclude_suspended: true,
      exclude_admins: true,
      respect_product_optout: true,
      template_name: "lancement-les-cles",
    },
    subject: "Vos gestes ont maintenant leurs clés",
    body: "Gabarit dédié lancement-les-cles : titre au prénom, trois repères (grade, gestes de la semaine, collection), partie personnelle par le grade et les points de chaque destinataire, bouton vers la visite d'Alma.",
    ctaEnabled: true,
    ctaLabel: "Faire la visite de mon centre de récompenses",
    ctaUrl: "https://guardiens.fr/recompenses?visite=1&utm_source=email&utm_medium=email&utm_campaign=lancement_les_cles&utm_content=visite",
    utmEnabled: false,
    utmCampaign: "lancement_les_cles",
    utmContent: "visite",
  },
  {
    key: "cgu_v11_preavis",
    label: "Nouvelles CGU v11, mise en avant des contenus",
    segment: "tous",
    filters: { comptes_actifs: true },
    subject: CGU_V11_SUBJECT,
    body: CGU_V11_BODY,
    ctaEnabled: true,
    ctaLabel: "Lire les nouvelles conditions",
    ctaUrl: "https://guardiens.fr/cgu?version=11",
    utmEnabled: false,
    utmCampaign: "cgu-v11-preavis",
    utmContent: "cta",
  },
  {
    key: "cgu_v10_preavis",
    label: "Préavis CGU v10, sorties (14/11/2026)",
    segment: "tous",
    filters: { comptes_actifs: true },
    subject: CGU_V10_SUBJECT,
    body: CGU_V10_BODY,
    ctaEnabled: true,
    ctaLabel: "Lire les nouvelles conditions",
    ctaUrl: "https://guardiens.fr/cgu?version=10",
    utmEnabled: false,
    utmCampaign: "cgu-v10-preavis",
    utmContent: "cta",
  },
  {
    key: "cgu_v9_preavis",
    label: "Préavis CGU v9 (16/10/2026)",
    segment: "tous",
    filters: { comptes_actifs: true },
    subject: CGU_V9_SUBJECT,
    body: CGU_V9_BODY,
    ctaEnabled: true,
    ctaLabel: "Lire les nouvelles conditions",
    ctaUrl: "https://guardiens.fr/cgu?version=9",
    utmEnabled: false,
    utmCampaign: "cgu-v9-preavis",
    utmContent: "cta",
  },
  {
    key: "oser",
    label: "Oser demander",
    segment: "tous",
    filters: {},
    subject: OSER_SUBJECT,
    body: OSER_BODY,
    ctaEnabled: true,
    ctaLabel: "Publier dans l'Entraide",
    ctaUrl: "https://guardiens.fr/petites-missions/creer?type=besoin",
    utmEnabled: true,
    utmCampaign: "oser-2026-05",
    utmContent: "cta",
  },
  {
    key: "entraide",
    label: "Entraide, espace conseil",
    segment: "tous",
    filters: { respect_product_optout: true },
    subject: ENTRAIDE_SUBJECT,
    body: ENTRAIDE_BODY,
    ctaEnabled: true,
    ctaLabel: "Poser ma question",
    ctaUrl: "https://guardiens.fr/petites-missions/creer?type=besoin",
    utmEnabled: true,
    utmCampaign: "entraide-gratuite-2025-07",
    utmContent: "cta",
  },
  {
    key: "entraide_ligne",
    label: "Entraide A, écrire sa ligne",
    segment: "tous",
    filters: {
      comptes_actifs: true,
      available_for_help: true,
      helps_with_empty: true,
      exclude_admins: true,
      respect_product_optout: true,
      template_name: "entraide-ligne-helps-with",
    },
    subject: ENTRAIDE_LIGNE_SUBJECT,
    body: ENTRAIDE_LIGNE_BODY,
    ctaEnabled: true,
    ctaLabel: "J'écris ma ligne",
    ctaUrl: "https://guardiens.fr/ma-ligne?utm_source=email&utm_medium=email&utm_campaign=entraide_ligne",
    utmEnabled: false,
    utmCampaign: "entraide_ligne",
    utmContent: "cta",
  },
  {
    // Relance, brouillon : aucun envoi automatique. Destinataires de la
    // campagne du 22/09 (2d1c2c80), ligne toujours vide, ouvreurs en tête.
    key: "entraide_ligne_relance",
    label: "Entraide A bis, relance de la ligne",
    segment: "tous",
    filters: {
      comptes_actifs: true,
      available_for_help: true,
      helps_with_empty: true,
      exclude_admins: true,
      respect_product_optout: true,
      received_mass_email_id: "2d1c2c80-462d-4edb-9d2b-9c2b525a8d89",
      prioritize_opened: true,
      template_name: "entraide-ligne-relance",
    },
    subject: "Rendre service fait du bien. À vous aussi.",
    body: "Une partie de cartes, un panier de légumes, un trajet en voiture : pour quelqu'un près de chez vous, c'est un vrai coup de main. Pour vous, c'est souvent un bon moment. Dites en une phrase ce que vous aimez faire. Les gens du coin vous trouveront.",
    ctaEnabled: true,
    ctaLabel: "J'écris ma ligne",
    ctaUrl: "https://guardiens.fr/ma-ligne?utm_source=email&utm_medium=email&utm_campaign=entraide_ligne_relance",
    utmEnabled: false,
    utmCampaign: "entraide_ligne_relance",
    utmContent: "cta",
  },
  {
    // Lot E7b (11/10/2026) : aucun envoi automatique. Mêmes gabarit et filtres
    // que la relance, sans le filtre de la campagne du 22/09 : l'anti-doublon
    // par gabarit écarte les 629 personnes qui l'ont déjà reçue. Cible au
    // 11/10 : 121 personnes disponibles sans phrase (base), surtout devenues
    // disponibles par leurs savoir-faire après le 22/09.
    key: "entraide_ligne_nouveaux",
    label: "Entraide A ter, nouveaux disponibles sans phrase",
    segment: "tous",
    filters: {
      comptes_actifs: true,
      available_for_help: true,
      helps_with_empty: true,
      exclude_admins: true,
      respect_product_optout: true,
      template_name: "entraide-ligne-relance",
    },
    subject: "Rendre service fait du bien. À vous aussi.",
    body: "Une partie de cartes, un panier de légumes, un trajet en voiture : pour quelqu'un près de chez vous, c'est un vrai coup de main. Pour vous, c'est souvent un bon moment. Dites en une phrase ce que vous aimez faire. Les gens du coin vous trouveront.",
    ctaEnabled: true,
    ctaLabel: "J'écris ma ligne",
    ctaUrl: "https://guardiens.fr/ma-ligne?utm_source=email&utm_medium=email&utm_campaign=entraide_ligne_nouveaux",
    utmEnabled: false,
    utmCampaign: "entraide_ligne_nouveaux",
    utmContent: "cta",
  },
  {
    // Lot N3 : aucun envoi automatique. Jérémie lance lui-même la campagne.
    key: "owner_noel_2026",
    label: "Propriétaires, Noël 2026",
    segment: "proprios",
    filters: {
      comptes_actifs: true,
      exclude_suspended: true,
      exclude_admins: true,
      respect_product_optout: true,
      never_published_sit: true,
      exclude_founder_followup: true,
      prioritize_recent_openers: true,
      noel_v2_split: true,
      template_name: "owner-noel-2026",
    },
    subject: "Pour Noël, votre maison entre de bonnes mains",
    body: "Gabarit dédié owner-noel-2026, étape J+7 de la séquence propriétaire : mode répondant pour ceux qui ont répondu Noël ou cet hiver, variantes A ou B avec les cinq boutons de période pour les autres, calculés pour chaque destinataire au lancement.",
    ctaEnabled: true,
    ctaLabel: "Je prépare ma garde de Noël",
    ctaUrl: "https://guardiens.fr/sits/create?utm_source=email&utm_medium=email&utm_campaign=owner_noel_2026",
    utmEnabled: false,
    utmCampaign: "owner_noel_2026",
    utmContent: "cta",
  },
  {
    // Lot V1 : aucun envoi automatique. Jérémie lance lui-même la campagne
    // (envoi visé le mardi 27/10/2026). Remplace owner-noel-2026 et l'envoi
    // saisonnier noel-2026 pour les propriétaires jamais publiés.
    key: "owner_noel_v3",
    label: "Propriétaires, Noël v3 (un email, un geste)",
    segment: "proprios",
    filters: {
      comptes_actifs: true,
      exclude_suspended: true,
      exclude_admins: true,
      respect_product_optout: true,
      never_published_sit: true,
      exclude_founder_followup: true,
      prioritize_recent_openers: true,
      noel_v3: true,
      template_name: "owner-noel-v3",
    },
    subject: "Votre annonce de Noël",
    body: "Gabarit dédié owner-noel-v3 : trois variantes choisies pour chaque destinataire au lancement (annonce prête, il manque la photo, trois questions), lien à jeton vers /annonce-noel, gardiens à proximité, témoin de 10 % exclu.",
    ctaEnabled: true,
    ctaLabel: "Voir mon annonce",
    ctaUrl: "https://guardiens.fr/dashboard?utm_source=email&utm_medium=email&utm_campaign=owner_noel_v3",
    utmEnabled: false,
    utmCampaign: "owner_noel_v3",
    utmContent: "cta",
  },
  {
    // Lot V1 : relance J+3, ouvreurs sans clic, page jamais ouverte, jamais
    // publiés. Refusée par le serveur avant 72 heures.
    key: "owner_noel_v3_relance",
    label: "Propriétaires, Noël v3, relance J+3",
    segment: "proprios",
    filters: {
      comptes_actifs: true,
      exclude_suspended: true,
      exclude_admins: true,
      respect_product_optout: true,
      never_published_sit: true,
      exclude_founder_followup: true,
      noel_v3: true,
      template_name: "owner-noel-v3-relance",
    },
    subject: "Votre annonce de Noël vous attend",
    body: "Gabarit dédié owner-noel-v3-relance : même contenu que l'email de Noël v3, variante recalculée au lancement, nouvel objet, envoyé aux ouvreurs sans clic de la dernière campagne owner-noel-v3.",
    ctaEnabled: true,
    ctaLabel: "Voir mon annonce",
    ctaUrl: "https://guardiens.fr/dashboard?utm_source=email&utm_medium=email&utm_campaign=owner_noel_v3_relance",
    utmEnabled: false,
    utmCampaign: "owner_noel_v3_relance",
    utmContent: "cta",
  },
  {
    // Lot N4 : aucun envoi automatique. Jérémie lance lui-même la campagne.
    key: "owner_departure_question",
    label: "Propriétaires, question de départ",
    segment: "proprios",
    filters: {
      comptes_actifs: true,
      exclude_suspended: true,
      exclude_admins: true,
      respect_product_optout: true,
      never_published_sit: true,
      exclude_founder_followup: true,
      prioritize_recent_openers: true,
      exclude_owner_v2_holdout: true,
      exclude_departure_answered: true,
      template_name: "owner-departure-question",
    },
    subject: "Vous partez quand, cette année ?",
    body: "Gabarit dédié owner-departure-question : cinq boutons à jeton personnel vers /ma-periode, créés pour chaque destinataire au lancement.",
    ctaEnabled: true,
    ctaLabel: "Pour Noël",
    ctaUrl: "https://guardiens.fr/ma-periode?utm_source=email&utm_medium=email&utm_campaign=owner_departure_question",
    utmEnabled: false,
    utmCampaign: "owner_departure_question",
    utmContent: "cta",
  },
  {
    // Lot N7 : aucun envoi automatique. Anciens publiants sans annonce à venir.
    key: "owner_departure_question_past",
    label: "Anciens publiants, question de départ",
    segment: "proprios",
    filters: {
      comptes_actifs: true,
      exclude_suspended: true,
      exclude_admins: true,
      respect_product_optout: true,
      past_published_no_upcoming: true,
      exclude_founder_followup: true,
      prioritize_recent_openers: true,
      exclude_owner_v2_holdout: true,
      exclude_departure_answered: true,
      template_name: "owner-departure-question",
    },
    subject: "Vous partez quand, cette année ?",
    body: "Gabarit dédié owner-departure-question : cinq boutons à jeton personnel vers /ma-periode, créés pour chaque destinataire au lancement.",
    ctaEnabled: true,
    ctaLabel: "Pour Noël",
    ctaUrl: "https://guardiens.fr/ma-periode?utm_source=email&utm_medium=email&utm_campaign=owner_departure_question",
    utmEnabled: false,
    utmCampaign: "owner_departure_question",
    utmContent: "cta",
  },
  {
    key: "entraide_demander",
    label: "Entraide B, demander un coup de main",
    segment: "tous",
    filters: {
      comptes_actifs: true,
      exclude_admins: true,
      respect_product_optout: true,
      min_helps_with_profiles: 100,
      template_name: "entraide-demander-coup-de-main",
    },
    subject: ENTRAIDE_DEMANDER_SUBJECT,
    body: ENTRAIDE_DEMANDER_BODY,
    ctaEnabled: true,
    ctaLabel: "Demander un coup de main",
    ctaUrl: "https://guardiens.fr/petites-missions/creer?utm_source=email&utm_medium=email&utm_campaign=entraide_demander",
    utmEnabled: false,
    utmCampaign: "entraide_demander",
    utmContent: "cta",
  },  {
    // Lettre des fondateurs du 17/11/2026 (test 2 validé par Jérémie). Aucun
    // envoi automatique : Jérémie lance la campagne. Tous les membres actifs,
    // désinscrits des emails produit et admins exclus ; les propriétaires
    // inscrits du 09 au 15/11 sans annonce reçoivent leur propre lettre.
    key: "lettre_membres_novembre",
    label: "Lettre des fondateurs, novembre 2026 (tous les membres)",
    segment: "tous",
    filters: {
      comptes_actifs: true,
      exclude_admins: true,
      respect_product_optout: true,
      exclude_user_ids: [
        "9bbc6d29-c043-425a-bd42-603efa852885",
        "36a22855-a0ff-42a8-bde7-5a04edb8efd8",
        "b2cf2934-06b5-472c-8250-f3d2c82b4c0f",
        "ac72bdac-e259-42e0-b898-ed4cb3dc5a7d",
        "ed788985-8797-4a8e-9db4-b0094d377c4c",
        "c4c8db65-61c5-4302-9072-4157da4881fd",
        "67b0fcff-90fe-419c-972a-45eeb4243c5f",
        "b05df2e7-a893-4800-8148-873a28f8f80e",
        "812ccfc8-fae6-46f6-b8e5-8425ea206b80",
        "4bf98df8-56c4-4ad8-87a9-3cd7ad96be2e",
        "8b8783a7-9f64-4171-8741-4b4451b713b1",
        "bc7113e3-e31d-46f7-b7d7-f9f7fc66d75c",
        "f6ef7c0a-f011-4c83-b940-a5e3b3d2e537",
        "597e076b-d67f-4280-852d-38f2d21bcc8e",
        "e2c483d1-be30-42f1-a53c-0b48257dc729",
        "176061a2-8a39-4bd3-a7a0-6bb92442d134",
        "3d0cb3ed-addb-4f0d-883c-d1c3fa420dc1",
        "cb1d484f-9466-47e2-8fde-bf11e68e7635",
        "4aee5faa-ceba-4207-963f-0d9e388d2726",
        "468b8376-2549-4325-9bd4-2ca038377ef8",
        "0a184514-3816-417c-9a98-fb4bdc61b872",
        "6dce2e04-2560-4446-9a07-6089d812b92b",
        "c913b2fb-919f-4848-a192-eb548cb8676b",
        "a533097a-ac3a-4a34-a624-b5f5b3c554a3",
        "44b74fef-a89c-4f0d-9065-0dd2a8cbe10a",
      ],
      template_name: "lettre-membres-novembre",
    },
    subject: "Guardiens grandit grâce à vous : quoi de neuf ?",
    body: "Gabarit dédié lettre-membres-novembre : lettre d'Elisa et Jérémie, nouveautés (entraide, sorties, projets participatifs), question à laquelle on répond par email, avis Google, film Tout au nord.",
    ctaEnabled: false,
    ctaLabel: "",
    ctaUrl: "",
    utmEnabled: false,
    utmCampaign: "lettre_membres_novembre",
    utmContent: "cta",
  },
];


/** utm_campaign saisi, sinon objet slugifié (clé anti-doublon des emails libres). */
export function campaignKey(utmCampaign: string, subject: string): string {
  const auto = subject
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    .slice(0, 40) || "campagne";
  return utmCampaign.trim() || auto;
}

const PANEL = "rounded-2xl border border-border bg-card p-4 sm:p-6";
const H2 = "font-heading text-xl font-semibold text-foreground sm:text-[22px]";

const AdminMassEmails = () => {
  // Lot A8 : page vide au chargement, aucune campagne pré-remplie.
  // Lot OUT3 : aucun destinataire choisi d'avance, le compte et l'envoi attendent ce choix.
  const [audience, setAudience] = useState<Audience | null>(null);
  const [tool, setTool] = useState<"ai" | "old" | null>(null);
  const [recent, setRecent] = useState<RecentCounts | null>(null);
  const [segment, setSegment] = useState<Segment>("tous");
  const [filters, setFilters] = useState<MassEmailFilters>({});
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [ctaEnabled, setCtaEnabled] = useState(false);
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [utmEnabled, setUtmEnabled] = useState(true);
  const [utmCampaign, setUtmCampaign] = useState("");
  const [utmContent, setUtmContent] = useState("cta");

  // UI state
  const [recipientCount, setRecipientCount] = useState<number | null>(null);
  const [helpsWithCount, setHelpsWithCount] = useState<number | null>(null);
  const [variantCounts, setVariantCounts] = useState<{ a: number; b: number } | null>(null);
  const [departureCounts, setDepartureCounts] = useState<{ holdout: number | null; answered: number | null; pressure?: number | null; received?: number | null; admins?: number | null } | null>(null);
  const [noelV2Counts, setNoelV2Counts] = useState<{ noel: number; hiver: number; other: number } | null>(null);
  const [noelTestMode, setNoelTestMode] = useState<"responder_noel" | "responder_hiver" | "variant_a" | "variant_b">("responder_noel");
  const [noelV3TestMode, setNoelV3TestMode] = useState<"pret" | "photo" | "logement">("pret");
  const [noelV3Counts, setNoelV3Counts] = useState<{ pret: number; photo: number; logement: number; hold: number; received: number; relance: number | null } | null>(null);

  const [countLoading, setCountLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmInput, setConfirmInput] = useState("");
  const [sending, setSending] = useState(false);
  const [activePreset, setActivePreset] = useState<string>("");
  /** Lot IMP1 : ce qu'on attend de cet envoi, relu par « Impact de mes envois ». */
  const [goal, setGoal] = useState<Goal | null>(null);

  // Assistant IA
  const [aiObjective, setAiObjective] = useState("");
  const [aiAudience, setAiAudience] = useState("");
  const [aiTone, setAiTone] = useState("chaleureux");
  const [aiKeyPoints, setAiKeyPoints] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [subjectSuggestions, setSubjectSuggestions] = useState<string[]>([]);

  // Test send
  const [testLoading, setTestLoading] = useState(false);

  // Ref textarea corps (mise en forme)
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);
  // Ref panneau IA (scroll)
  const aiPanelRef = useRef<HTMLDivElement | null>(null);

  // Pré-brief depuis l'analyse IA
  const [searchParams, setSearchParams] = useSearchParams();
  useEffect(() => {
    const objective = searchParams.get("ai_objective");
    const points = searchParams.get("ai_points");
    if (!objective && !points) return;
    if (objective) setAiObjective(objective.slice(0, 400));
    if (points) setAiKeyPoints(points.slice(0, 400));
    setTool("ai");
    toast.success("Brief pré-rempli depuis l'analyse IA");
    const next = new URLSearchParams(searchParams);
    next.delete("ai_objective");
    next.delete("ai_points");
    setSearchParams(next, { replace: true });
    requestAnimationFrame(() => {
      aiPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const callAi = useCallback(async (payload: Record<string, unknown>) => {
    setAiLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-draft-mass-email", { body: payload });
      if (error) throw new Error((error as { message?: string }).message || "Erreur assistant IA");
      if (data?.error) throw new Error(data.error);
      return data;
    } catch (e) {
      toast.error((e as Error).message || "Erreur assistant IA");
      return null;
    } finally {
      setAiLoading(false);
    }
  }, []);

  const handleAiGenerate = async () => {
    if (!aiObjective.trim()) { toast.error("Précisez l'objectif de l'email."); return; }
    const data = await callAi({
      action: "generate",
      brief: {
        objective: aiObjective.trim(),
        audience: aiAudience.trim(),
        tone: aiTone.trim(),
        key_points: aiKeyPoints.trim(),
      },
    });
    if (data?.subject) setSubject(String(data.subject).slice(0, 100));
    if (data?.body) setBody(String(data.body).slice(0, 2000));
    if (data?.subject || data?.body) toast.success("Brouillon généré.");
  };

  const handleAiRefine = async (action: "shorten" | "warmer" | "proofread") => {
    if (!body.trim()) return;
    const data = await callAi({ action, subject, body });
    if (data?.subject) setSubject(String(data.subject).slice(0, 100));
    if (data?.body) setBody(String(data.body).slice(0, 2000));
    if (data?.subject || data?.body) toast.success("Brouillon mis à jour.");
  };

  const handleAiSubjects = async () => {
    const data = await callAi({ action: "subjects", subject, body });
    const list = Array.isArray(data?.subjects) ? data.subjects.slice(0, 3) : [];
    if (list.length === 0) { toast.error("Aucune proposition reçue."); return; }
    setSubjectSuggestions(list.map(String));
  };

  const applyBodyTransform = (transform: (sel: string) => string, fallback?: string) => {
    const el = bodyRef.current;
    const current = body;
    let start = current.length;
    let end = current.length;
    if (el) { start = el.selectionStart ?? current.length; end = el.selectionEnd ?? current.length; }
    const selected = current.slice(start, end);
    const replacement = selected ? transform(selected) : (fallback ?? transform(""));
    const next = (current.slice(0, start) + replacement + current.slice(end)).slice(0, 2000);
    setBody(next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const caret = Math.min(2000, start + replacement.length);
      el.setSelectionRange(caret, caret);
    });
  };

  const handleBold = () => {
    applyBodyTransform((s) => `<strong>${s}</strong>`, "<strong></strong>");
  };

  const handleLink = () => {
    const url = window.prompt("URL du lien (https:// obligatoire)");
    if (!url) return;
    if (!url.startsWith("https://")) {
      toast.error("L'URL doit commencer par https://");
      return;
    }
    applyBodyTransform((s) => `<a href="${url}">${s || url}</a>`);
  };

  const handleInsertFirstName = () => {
    applyBodyTransform((s) => `{prénom}${s}`, "{prénom}");
  };



  const handleSendTest = async () => {
    if (!subject.trim() || body.trim().length < 20) return;
    setTestLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-send-test-email", {
        body: {
          subject: subject.trim(),
          body: body.trim(),
          cta_label: ctaEnabled ? ctaLabel.trim() : undefined,
          cta_url: ctaEnabled ? withUtm(ctaUrl.trim()) : undefined,
          template_name: filters.template_name || undefined,
          ...(filters.template_name === "owner-noel-2026" ? { noel_test_mode: noelTestMode } : {}),
          ...(filters.noel_v3 ? { noel_v3_test_mode: noelV3TestMode } : {}),
        },
      });
      if (error) throw new Error((error as { message?: string }).message || "Erreur d'envoi test");
      if (data?.error) throw new Error(data.error);
      toast.success(`Email de test envoyé à ${data?.to ?? "vous"}`);
    } catch (e) {
      toast.error((e as Error).message || "Erreur d'envoi test");
    } finally {
      setTestLoading(false);
    }
  };


  const applyPreset = useCallback((key: string) => {
    if (ARCHIVED_PRESET_KEYS.has(key)) return;
    const p = CAMPAIGN_PRESETS.find((x) => x.key === key);
    if (!p) return;
    setSegment(p.segment);
    setFilters(p.filters);
    setGoal(presetGoal(p.filters.template_name));
    setSubject(p.subject);
    setBody(p.body);
    setCtaEnabled(p.ctaEnabled);
    setCtaLabel(p.ctaLabel);
    setCtaUrl(p.ctaUrl);
    setUtmEnabled(p.utmEnabled);
    setUtmCampaign(p.utmCampaign);
    setUtmContent(p.utmContent);
    setActivePreset(key);
    setAudience("preset");
  }, []);

  // History
  const [history, setHistory] = useState<MassEmail[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyCounts, setHistoryCounts] = useState<Map<string, CampaignCounts> | null>(null);
  const [historyDeferred, setHistoryDeferred] = useState<Map<string, number> | null>(null);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    const { data } = await supabase
      .from("mass_emails")
      .select("id, created_at, segment, subject, body, cta_label, cta_url, recipients_count, status, enqueued_count, sent_count, failed_count, skipped_count, filters")
      .order("created_at", { ascending: false })
      .limit(20);
    const rows = (data as MassEmail[]) || [];
    setHistory(rows);
    // Lot A8 : destinataires et envoyés lus dans mass_email_sends (hors ignorés).
    let counts: Map<string, CampaignCounts> | null = null;
    try {
      const ids = rows.map((r) => r.id);
      const res = ids.length ? await fetchAllRows<MassSendRow>((from, to) =>
        supabase.from("mass_email_sends").select("mass_email_id,recipient_email,status,first_clicked_at")
          .in("mass_email_id", ids).order("created_at", { ascending: true }).order("id", { ascending: true }).range(from, to) as any) : { rows: [] as MassSendRow[] };
      counts = countsByCampaign(res.rows);
      setHistoryCounts(counts);
    } catch (e) {
      console.error("[AdminMassEmails] compteurs d'envoi indisponibles", e);
      setHistoryCounts(null);
    }
    // Lot ADM9 : un envoi « Terminé » sans envoi direct a pu partir plus tard
    // par la file des reports (heures calmes, plafond) ; on lit ses reports
    // envoyés dans email_deferred_queue pour afficher « Envoyé plus tard » ou « Annulé ».
    if (counts) {
      try {
        const candidates = rows.filter((r) => massOutcome(r.status, counts!.get(r.id)?.sent ?? 0, 0) !== null);
        const prefixes = new Set<string>();
        for (const r of candidates) {
          const sit = r.segment === "listing_proximity" ? r.filters?.sit_id : undefined;
          if (sit && /^[0-9a-f-]{36}$/i.test(sit)) prefixes.add(`listing-proximity-${sit}-`);
          else prefixes.add(`mass-${r.id}-`);
        }
        const deferred: DeferredRow[] = [];
        for (const prefix of prefixes) {
          const res = await fetchAllRows<DeferredRow>((from, to) =>
            supabase.from("email_deferred_queue").select("id,idempotency_key,status,created_at")
              .like("idempotency_key", `${prefix}%`).eq("status", "sent")
              .order("id", { ascending: true }).range(from, to) as any);
          deferred.push(...res.rows);
        }
        setHistoryDeferred(deferredSentByCampaign(rows, deferred));
      } catch (e) {
        console.error("[AdminMassEmails] reports indisponibles", e);
        setHistoryDeferred(null);
      }
    }
    setHistoryLoading(false);
  }, []);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  // Cancel campaign
  const [cancelTarget, setCancelTarget] = useState<MassEmail | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const handleCancelCampaign = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const { error } = await supabase.functions.invoke("cancel-mass-email", {
        body: { campaign_id: cancelTarget.id },
      });
      if (error) throw error;
      toast.success("Campagne annulée");
      setCancelTarget(null);
      await loadHistory();
    } catch (e) {
      toast.error(`Annulation impossible : ${(e as Error).message ?? "erreur inconnue"}`);
    } finally {
      setCancelling(false);
    }
  };

  // Lot A8 : retour à une campagne vide (préréglage, gabarit, corps, exclusions).
  const resetCampaign = useCallback(() => {
    setActivePreset("");
    setGoal(null);
    setSubject("");
    setBody("");
    setCtaEnabled(false);
    setCtaLabel("");
    setCtaUrl("");
    setUtmCampaign("");
    setUtmContent("cta");
  }, []);

  const handleDuplicate = useCallback((row: MassEmail) => {
    // Dupliquer ne reprend que l'objet : le corps d'une campagne à gabarit est
    // une note interne, il ne doit jamais pouvoir repartir.
    // Lot OUT3 : les destinataires se choisissent à nouveau.
    resetCampaign();
    setAudience(null);
    setSegment("tous");
    setFilters({});
    setTool(null);
    setSubject((row.subject || "").slice(0, 100));
    toast.success("Objet repris. Choisissez les destinataires et écrivez le message.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [resetCampaign]);




  const ready = audienceReady(audience, segment, filters);

  // Debounced recipient count
  useEffect(() => {
    // Lot OUT3 : rien à compter tant que les destinataires ne sont pas choisis.
    if (!ready) {
      setRecipientCount(null);
      setRecent(null);
      setCountLoading(false);
      return undefined;
    }
    setCountLoading(true);
    const timer = setTimeout(async () => {
      try {
        const { data, error } = await supabase.functions.invoke("send-mass-email", {
          body: { mode: "count", segment, filters, utm_campaign: filters.template_name ? undefined : campaignKey(utmCampaign, subject) },
        });
        if (error) throw error;
        setRecipientCount(data?.count ?? 0);
        setRecent(data?.recent ?? null);
        setHelpsWithCount(
          typeof data?.helps_with_count === "number" ? data.helps_with_count : null,
        );
        setVariantCounts(
          typeof data?.variant_a === "number" && typeof data?.variant_b === "number"
            ? { a: data.variant_a, b: data.variant_b }
            : null,
        );
        setDepartureCounts(
          typeof data?.holdout_excluded === "number" || typeof data?.already_answered === "number" || typeof data?.pressure_excluded === "number" || typeof data?.already_received === "number"
            ? { holdout: data.holdout_excluded ?? null, answered: data.already_answered ?? null, pressure: data.pressure_excluded ?? null, received: data.already_received ?? null, admins: data.admins_excluded ?? null }
            : null,
        );
        setNoelV3Counts(
          data?.noel_v3_variants
            ? {
                pret: data.noel_v3_variants.pret ?? 0,
                photo: data.noel_v3_variants.photo ?? 0,
                logement: data.noel_v3_variants.logement ?? 0,
                hold: data.departure_hold_excluded ?? 0,
                received: data.noel_already_received ?? 0,
                relance: typeof data.relance_targets === "number" ? data.relance_targets : null,
              }
            : null,
        );
        setNoelV2Counts(
          typeof data?.responders_noel === "number"
            ? { noel: data.responders_noel, hiver: data.responders_hiver ?? 0, other: data.other_period_excluded ?? 0 }
            : null,
        );
      } catch {
        setNoelV3Counts(null);
        setNoelV2Counts(null);
        setDepartureCounts(null);
        setRecipientCount(null);
        setRecent(null);
        setHelpsWithCount(null);
        setVariantCounts(null);
      }
      setCountLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [ready, segment, filters, utmCampaign, subject]);

  // Garde de vivier : un email qui renvoie vers la page Entraide n'a de sens
  // que si cette page montre assez de personnes disponibles.
  const helpsWithRequired = filters.min_helps_with_profiles ?? 0;
  const helpsWithBlocked =
    helpsWithRequired > 0 && helpsWithCount !== null && helpsWithCount < helpsWithRequired;

  // Lot A8 : un corps rendu au destinataire ne contient jamais de texte interne.
  const internalBlock = internalTextBlocking(body, filters.template_name);

  const isValid =
    ready &&
    subject.trim().length > 0 &&
    body.trim().length >= 20 &&
    goal !== null &&
    (recipientCount ?? 0) > 0 &&
    !helpsWithBlocked &&
    internalBlock.length === 0 &&
    (!ctaEnabled || (ctaLabel.trim().length > 0 && ctaUrl.startsWith("https://")));


  const effectiveCampaign = campaignKey(utmCampaign, subject);

  /** Ajoute les UTM à une URL guardiens.fr ; laisse intacte une URL externe. */
  const withUtm = (rawUrl: string): string => {
    try {
      const u = new URL(rawUrl);
      const isInternal = /(^|\.)guardiens\.fr$|lovable\.app$/.test(u.hostname);
      if (!isInternal || !utmEnabled) return rawUrl;
      u.searchParams.set("utm_source", "email");
      u.searchParams.set("utm_medium", "transac");
      u.searchParams.set("utm_campaign", effectiveCampaign);
      u.searchParams.set("utm_content", utmContent.trim() || "cta");
      return u.toString();
    } catch {
      return rawUrl;
    }
  };

  const handleSend = async () => {
    setConfirmOpen(false);
    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-mass-email", {
        body: {
          mode: "send",
          segment,
          filters,
          subject: subject.trim(),
          body: body.trim(),
          cta_label: ctaEnabled ? ctaLabel.trim() : undefined,
          cta_url: ctaEnabled ? withUtm(ctaUrl.trim()) : undefined,
          // Garde-fou serveur : refus si l'audience a changé depuis le compte affiché.
          utm_campaign: filters.template_name ? undefined : effectiveCampaign,
          // Lot A8 : le nombre saisi à la confirmation, refusé par le serveur s'il diffère.
          expected_count: Number(confirmInput),
          goal,
          ...(typeof recipientCount === "number" ? { expected_recipient_count: recipientCount } : {}),
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const launched = typeof data?.queued === "number" ? data.queued : typeof data?.sent === "number" ? data.sent : 0;
      toast.success(`Envoi lancé, ${launched} emails en cours d'expédition`);
      setSubject(""); setBody(""); setCtaEnabled(false); setCtaLabel(""); setCtaUrl("");
      setAudience(null); setActivePreset(""); setGoal(null); setSegment("tous"); setFilters({});
      loadHistory();
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de l'envoi");
    } finally {
      setSending(false);
    }
  };

  const previewBody = body.replace(/\{prénom\}/gi, "Camille");
  const previewSubject = subject.replace(/\{prénom\}/gi, "Camille");
  const previewHtml = buildPreviewHtml(previewSubject, previewBody, ctaEnabled ? ctaLabel : undefined, ctaEnabled ? withUtm(ctaUrl) : undefined);

  // Contrôle qualité non bloquant
  const lowerBody = body.toLowerCase();
  const spamFound = SPAM_TRIGGERS.filter((w) => lowerBody.includes(w.toLowerCase()));
  const hasInsecureLinks = /http:\/\//i.test(body);

  // Lot OUT3 : dernier envoi parti à toute la base, dit avant d'en préparer un autre.
  const lastToAll = history.find((r) => r.segment === "tous" && (historyCounts?.get(r.id)?.sent ?? 0) >= 300);
  const chooseAudience = (next: Audience) => {
    setAudience(next);
    setActivePreset("");
    setSegment("tous");
    setFilters({});
  };
  const missing = missingBeforeSend({ ready, subject, body, count: recipientCount, counting: countLoading, goal });

  return (
    <div className="mx-auto max-w-[1160px]">
      <AdminPageHeader title="Préparer un envoi" />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <section className={PANEL} aria-labelledby="envoi-qui">
            <h2 id="envoi-qui" className={H2}>À qui ?</h2>
            <fieldset className="mt-2">
              <legend className="sr-only">Destinataires</legend>
              <div className="divide-y divide-border">
                {AUDIENCES.map((a) => (
                  <label key={a.key} className="flex min-h-14 cursor-pointer items-start gap-3 py-3">
                    <input type="radio" name="audience" value={a.key} checked={audience === a.key} onChange={() => chooseAudience(a.key)} className="mt-0.5 h-5 w-5 shrink-0 accent-primary" />
                    <span>
                      <span className="block text-[17px] font-semibold text-foreground">{a.label}</span>
                      <span className="block text-[15px] text-muted-foreground">
                        {a.hint}{a.key === "all" && lastToAll ? ` Dernier envoi à tous : ${format(new Date(lastToAll.created_at), "d MMMM", { locale: fr })}.` : ""}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            {audience === "preset" && (
              <p className="mt-2 rounded-lg bg-muted/50 p-3 text-base text-foreground">
                Destinataires de la campagne « {CAMPAIGN_PRESETS.find((p) => p.key === activePreset)?.label} ».
              </p>
            )}
            {audience && (
              <MassEmailFiltersPanel
                audience={audience}
                segment={segment}
                setSegment={setSegment}
                filters={filters}
                setFilters={setFilters}
                onTargetingPreset={resetCampaign}
              />
            )}
          </section>

          <section className={PANEL} aria-labelledby="envoi-quoi">
            <h2 id="envoi-quoi" className={H2}>Quel message ?</h2>
            <div className="mb-4 mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="outline" className="min-h-11 rounded-full px-5 text-base" aria-expanded={tool === "ai"} onClick={() => setTool(tool === "ai" ? null : "ai")}>Rédiger avec l'IA</Button>
              <Button size="sm" variant="outline" className="min-h-11 rounded-full px-5 text-base" aria-expanded={tool === "old"} onClick={() => setTool(tool === "old" ? null : "old")}>Reprendre un ancien envoi</Button>
            </div>
            <div ref={aiPanelRef} />
            {tool === "ai" && (
            <div className="mb-5 space-y-3 rounded-xl border border-border p-4" data-testid="envoi-ia">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ai-objective">Objectif</Label>
                  <Textarea
                    id="ai-objective"
                    rows={2}
                    placeholder="Ex : inviter à publier une première petite mission"
                    value={aiObjective}
                    onChange={(e) => setAiObjective(e.target.value.slice(0, 400))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ai-audience">Audience</Label>
                  <Input
                    id="ai-audience"
                    placeholder="Ex : membres inscrits n'ayant jamais publié"
                    value={aiAudience}
                    onChange={(e) => setAiAudience(e.target.value.slice(0, 200))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ai-tone">Ton</Label>
                  <Input
                    id="ai-tone"
                    placeholder="Ex : chaleureux, direct"
                    value={aiTone}
                    onChange={(e) => setAiTone(e.target.value.slice(0, 100))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ai-key-points">Points clés</Label>
                  <Textarea
                    id="ai-key-points"
                    rows={2}
                    placeholder="Ex : gratuit, 3 minutes, exemples concrets"
                    value={aiKeyPoints}
                    onChange={(e) => setAiKeyPoints(e.target.value.slice(0, 400))}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <Button size="sm" onClick={handleAiGenerate} disabled={aiLoading || !aiObjective.trim()}>
                  {aiLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
                  Générer le brouillon
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleAiRefine("shorten")} disabled={aiLoading || !body.trim()}>
                  Raccourcir
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleAiRefine("warmer")} disabled={aiLoading || !body.trim()}>
                  Réchauffer le ton
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleAiRefine("proofread")} disabled={aiLoading || !body.trim()}>
                  Corriger
                </Button>
                <Button size="sm" variant="outline" onClick={handleAiSubjects} disabled={aiLoading || !body.trim()}>
                  3 idées d'objet
                </Button>
              </div>

              {subjectSuggestions.length > 0 && (
                <div className="pt-2 space-y-1.5">
                  <p className="text-xs text-muted-foreground">Cliquez pour appliquer :</p>
                  <div className="flex flex-wrap gap-2">
                    {subjectSuggestions.map((s, i) => (
                      <Button
                        key={i}
                        size="sm"
                        variant="secondary"
                        className="h-auto py-1.5 px-3 text-xs whitespace-normal text-left"
                        onClick={() => { setSubject(s.slice(0, 100)); setSubjectSuggestions([]); }}
                      >
                        {s}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            )}
            {tool === "old" && (
              <div className="mb-5 rounded-xl border border-border p-4" data-testid="envoi-anciens">
                <h3 className="text-base font-semibold text-foreground">Reprendre l'objet d'un envoi</h3>
                <ul className="mt-1 divide-y divide-border">
                  {history.filter((r) => r.segment !== "listing_proximity" && r.segment !== "proximity").slice(0, 6).map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
                      <span className="min-w-0 text-base text-foreground">{r.subject}, {format(new Date(r.created_at), "d MMMM", { locale: fr })}</span>
                      <Button size="sm" variant="outline" className="min-h-11" onClick={() => handleDuplicate(r)}>Reprendre</Button>
                    </li>
                  ))}
                </ul>
                <details className="mt-3">
                  <summary className="min-h-11 cursor-pointer py-2 text-base font-semibold text-foreground">Campagnes préparées, avec leurs destinataires</summary>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {CAMPAIGN_PRESETS.filter((p) => !ARCHIVED_PRESET_KEYS.has(p.key)).map((p) => (
                      <Button key={p.key} variant="outline" size="sm" className={cn("h-auto min-h-11 whitespace-normal text-left", activePreset === p.key && "border-primary")} aria-pressed={activePreset === p.key} onClick={() => applyPreset(p.key)}>
                        {p.label}
                      </Button>
                    ))}
                  </div>
                </details>
                <details className="text-sm text-muted-foreground" data-testid="archived-presets">
                  <summary className="min-h-11 cursor-pointer py-2">Archivés</summary>
                  <ul className="space-y-1 pl-4">
                    {CAMPAIGN_PRESETS.filter((p) => ARCHIVED_PRESET_KEYS.has(p.key)).map((p) => (
                      <li key={p.key}>{p.label} ({p.utmCampaign}), non sélectionnable pour un envoi</li>
                    ))}
                  </ul>
                </details>
              </div>
            )}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="subject">Objet</Label>
                <Input
                  id="subject"
                  placeholder="Objet de l'email"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value.slice(0, 100))}
                  maxLength={100}
                />
                <p className="text-xs text-muted-foreground text-right">{subject.length}/100</p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="body">Corps du message</Label>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={handleBold}>
                    <Bold className="h-3.5 w-3.5 mr-1.5" /> Gras
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={handleLink}>
                    <LinkIcon className="h-3.5 w-3.5 mr-1.5" /> Lien
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={handleInsertFirstName}>
                    <User className="h-3.5 w-3.5 mr-1.5" /> Insérer {"{prénom}"}
                  </Button>
                </div>
                <Textarea
                  id="body"
                  ref={bodyRef}
                  placeholder="Rédigez votre message ici…"
                  value={body}
                  onChange={(e) => setBody(e.target.value.slice(0, 2000))}
                  maxLength={2000}
                  rows={8}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Mise en forme : gras et liens via les boutons ci-dessus. Les retours à la ligne sont conservés.
                </p>
                <p className="text-xs text-muted-foreground">
                  Astuce : insérez {"{prénom}"} pour personnaliser (remplacé par le prénom de chaque destinataire, ou « Bonjour » si le prénom est absent).
                </p>
                <p className="text-xs text-muted-foreground text-right">{body.length}/2000</p>
              </div>



              <div className="flex items-center justify-between pt-2 border-t border-border">
                <Label htmlFor="cta-toggle" className="text-sm">Ajouter un bouton d'action</Label>
                <Switch id="cta-toggle" checked={ctaEnabled} onCheckedChange={setCtaEnabled} />
              </div>

              {ctaEnabled && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="cta-label">Libellé du bouton</Label>
                      <Input id="cta-label" placeholder="Découvrir" value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cta-url">URL cible</Label>
                      <Input id="cta-url" placeholder="https://guardiens.fr/..." value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} />
                      {ctaUrl && !ctaUrl.startsWith("https://") && (
                        <p className="text-xs text-destructive">L'URL doit commencer par https://</p>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="utm-toggle" className="text-sm">Suivi UTM (liens internes)</Label>
                        <p className="text-xs text-muted-foreground">Ajouté automatiquement aux URL guardiens.fr</p>
                      </div>
                      <Switch id="utm-toggle" checked={utmEnabled} onCheckedChange={setUtmEnabled} />
                    </div>

                    {utmEnabled && (
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label htmlFor="utm-campaign">utm_campaign</Label>
                          <Input
                            id="utm-campaign"
                            placeholder={campaignKey("", subject)}
                            value={utmCampaign}
                            onChange={(e) => setUtmCampaign(e.target.value.replace(/[^a-z0-9-]/gi, "-").toLowerCase())}
                          />
                          <p className="text-xs text-muted-foreground">Auto depuis l'objet si vide</p>
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="utm-content">utm_content</Label>
                          <Input
                            id="utm-content"
                            placeholder="cta"
                            value={utmContent}
                            onChange={(e) => setUtmContent(e.target.value.replace(/[^a-z0-9-_]/gi, "-").toLowerCase())}
                          />
                          <p className="text-xs text-muted-foreground">Ex : cta, article, footer</p>
                        </div>
                        {ctaUrl.startsWith("https://") && (
                          <div className="col-span-2 text-xs text-muted-foreground break-all bg-muted/40 p-2 rounded">
                            <span className="font-medium">URL finale :</span> {withUtm(ctaUrl)}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        <section className={cn(PANEL, "space-y-3 lg:sticky lg:top-4")} aria-labelledby="envoi-avant">
          <h2 id="envoi-avant" className={H2}>Avant d'envoyer</h2>
          <div className="space-y-1.5">
            <Label htmlFor="envoi-objectif" className="text-base">Ce que vous attendez de cet envoi</Label>
            <EmailGoalSelect id="envoi-objectif" value={goal} onChange={setGoal} className="w-full" />
            <p className="text-[15px] text-muted-foreground">La page Impact de mes envois comptera les membres qui l'ont fait.</p>
          </div>
          <div aria-live="polite" className="space-y-2 text-base text-foreground" data-testid="envoi-resume">
            {!ready ? (
              <p>Choisissez les destinataires et écrivez le message. Vous verrez ici le nombre de personnes, ce qu'elles ont déjà reçu cette semaine et l'email tel qu'il arrivera.</p>
            ) : countLoading ? (
              <p className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Calcul des destinataires…</p>
            ) : recipientCount === null ? (
              <p>Le nombre de destinataires n'a pas pu être lu. L'envoi reste fermé.</p>
            ) : (
              <>
                <p className="text-xl font-semibold">{peopleText(recipientCount)}</p>
                {recentText(recent, recipientCount) && <p>{recentText(recent, recipientCount)}</p>}
              </>
            )}
          </div>
            {internalBlock.length > 0 && (
              <p className="text-xs font-medium text-destructive bg-destructive/10 rounded-lg p-3" data-testid="internal-text-block">
                Envoi bloqué : le corps contient un texte interne ({internalBlock.join(", ")}). Réécrivez le message avant l'envoi.
              </p>
            )}
            {helpsWithBlocked && (
              <p className="text-xs font-medium text-warning-foreground bg-warning-soft rounded-lg p-3">
                Envoi bloqué : {helpsWithCount} profils ont renseigné leur ligne d'entraide,
                le minimum requis est {helpsWithRequired}. Lancez d'abord le segment A,
                « écrire sa ligne », puis revenez ici.
              </p>
            )}

            {filters.noel_v3 && (
              <div className="space-y-1.5">
                <Label htmlFor="noel-v3-test-mode" className="text-xs text-muted-foreground">Variante du test</Label>
                <select
                  id="noel-v3-test-mode"
                  value={noelV3TestMode}
                  onChange={(e) => setNoelV3TestMode(e.target.value as "pret" | "photo" | "logement")}
                  className="w-full h-11 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="pret">Annonce prête</option>
                  <option value="photo">Il manque la photo</option>
                  <option value="logement">Trois questions</option>
                </select>
              </div>
            )}
            {filters.template_name === "owner-noel-2026" && (
              <div className="space-y-1.5">
                <Label htmlFor="noel-test-mode" className="text-xs text-muted-foreground">Version du test</Label>
                <select
                  id="noel-test-mode"
                  value={noelTestMode}
                  onChange={(e) => setNoelTestMode(e.target.value as "responder_noel" | "responder_hiver" | "variant_a" | "variant_b")}
                  className="w-full h-11 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="responder_noel">Mode répondant Noël</option>
                  <option value="responder_hiver">Mode répondant hiver</option>
                  <option value="variant_a">Variante A, non-répondant</option>
                  <option value="variant_b">Variante B, non-répondant</option>
                </select>
              </div>
            )}
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="min-h-12 w-full rounded-full text-base"
            disabled={testLoading || !subject.trim() || body.trim().length < 20}
            onClick={handleSendTest}
          >
            {testLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <MailCheck className="h-4 w-4 mr-2" />}
            M'envoyer un essai
          </Button>
          <Button
            size="sm"
            className="min-h-12 w-full rounded-full text-base font-semibold"
            disabled={!isValid || sending || countLoading}
            onClick={() => setPreviewOpen(true)}
          >
            {isValid && !countLoading ? "Voir l'email, puis envoyer" : "Envoyer"}
          </Button>
          {missing && <p className="text-[15px] text-muted-foreground" data-testid="envoi-manque">{missing}</p>}
        </section>
      </div>

      <details className={cn(PANEL, "mt-5")} open={history.some((r) => CANCELLABLE_STATUSES.has(r.status) && r.status !== "paused") || undefined}>
        <summary className={cn(H2, "min-h-11 cursor-pointer")}>Envois précédents</summary>
        {historyLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
        ) : history.length === 0 ? (
          <p className="py-6 text-base text-muted-foreground">Aucun envoi pour l'instant.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Segment</TableHead>
                      <TableHead>Objet</TableHead>
                      <TableHead className="text-right">Dest.</TableHead>
                      <TableHead>Progression</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.map((row) => {
                      const live = historyCounts?.get(row.id);
                      const sent = live ? live.sent : 0;
                      const later = historyDeferred?.get(row.id) ?? 0;
                      // Lot ADM9 : « Terminé » à 0 envoyé relu avec son motif.
                      const outcome = live && historyDeferred ? massOutcome(row.status, sent, later) : null;
                      const meta = outcome ? OUTCOME_META[outcome] : STATUS_META[row.status] ?? { label: row.status, variant: "outline" as const };
                      const enq = row.enqueued_count ?? 0;
                      const failed = row.failed_count ?? 0;
                      const skipped = row.skipped_count ?? 0;
                      const hasCounters = enq > 0 || sent > 0 || failed > 0 || skipped > 0;
                      const canCancel = CANCELLABLE_STATUSES.has(row.status);
                      return (
                        <TableRow key={row.id}>
                          <TableCell className="text-xs whitespace-nowrap">
                            {format(new Date(row.created_at), "dd MMM yyyy", { locale: fr })}
                          </TableCell>
                          <TableCell className="text-xs">{SEGMENT_LABELS[row.segment] || segmentLabel(row.segment)}</TableCell>
                          <TableCell className="text-xs max-w-[120px] truncate">{row.subject}</TableCell>
                          <TableCell className="text-xs text-right">{live ? live.recipients : historyCounts ? 0 : "?"}</TableCell>
                          <TableCell className="text-xs">
                            {hasCounters ? (
                              <span className="tabular-nums">
                                {sent}
                                {enq > 0 ? ` / ${enq}` : ""}
                                {(failed > 0 || skipped > 0) && (
                                  <span className="text-muted-foreground">
                                    {failed > 0 ? ` · ${failed} échec${failed > 1 ? "s" : ""}` : ""}
                                    {skipped > 0 ? ` · ${skipped} ignoré${skipped > 1 ? "s" : ""}` : ""}
                                  </span>
                                )}
                                {outcome === "sent_later" && (
                                  <span className="text-muted-foreground">{` · ${later} parti${later > 1 ? "s" : ""} plus tard`}</span>
                                )}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">·</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant={meta.variant} className={`text-[10px] ${meta.className ?? ""}`}>
                              {meta.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs"
                                onClick={() => handleDuplicate(row)}
                                title="Reprendre l'objet de cet envoi"
                              >
                                <Copy className="h-3 w-3 mr-1" /> Reprendre
                              </Button>
                              {canCancel ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs"
                                  onClick={() => setCancelTarget(row)}
                                >
                                  Annuler
                                </Button>
                              ) : null}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
          </div>
        )}
      </details>

      {/* Écran d'aperçu complet (récap + rendu) avant la confirmation finale */}
      <Dialog
        open={previewOpen}
        onOpenChange={(open) => {
          setPreviewOpen(open);
          if (!open) setConfirmInput("");
        }}
      >
        <DialogContent className="max-w-5xl max-h-[92vh] overflow-y-auto p-0">
          <DialogHeader className="px-6 pt-6 pb-2">
            <DialogTitle>Aperçu complet de l'envoi</DialogTitle>
            <DialogDescription>
              Vérifiez chaque élément. L'envoi est définitif et irréversible une fois confirmé.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 px-6 pb-6">
            {/* Colonne récap */}
            <div className="space-y-4">
              <div className="rounded-lg border border-border p-4 space-y-3">
                <h3 className="text-sm font-semibold">Audience</h3>
                <div className="text-sm space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Segment</span>
                    <Badge variant="outline">{SEGMENT_LABELS[segment] || segmentLabel(segment)}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Destinataires</span>
                    <span className="font-semibold text-base">{recipientCount ?? 0}</span>
                  </div>
                  {noelV3Counts && (
                    <>
                      {noelV3Counts.relance !== null && (
                        <div className="flex items-center justify-between" data-testid="noel-v3-relance">
                          <span className="text-muted-foreground">Ouvreurs sans clic du J0</span>
                          <span className="font-medium">{noelV3Counts.relance}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between" data-testid="noel-v3-pret">
                        <span className="text-muted-foreground">Annonce prête</span>
                        <span className="font-medium">{noelV3Counts.pret}</span>
                      </div>
                      <div className="flex items-center justify-between" data-testid="noel-v3-photo">
                        <span className="text-muted-foreground">Il manque la photo</span>
                        <span className="font-medium">{noelV3Counts.photo}</span>
                      </div>
                      <div className="flex items-center justify-between" data-testid="noel-v3-logement">
                        <span className="text-muted-foreground">Trois questions</span>
                        <span className="font-medium">{noelV3Counts.logement}</span>
                      </div>
                      <div className="flex items-center justify-between" data-testid="noel-v3-hold">
                        <span className="text-muted-foreground">Exclus, départ au printemps, en été ou plus tard</span>
                        <span className="font-medium">{noelV3Counts.hold}</span>
                      </div>
                      <div className="flex items-center justify-between" data-testid="noel-v3-received">
                        <span className="text-muted-foreground">Exclus, email de Noël déjà reçu</span>
                        <span className="font-medium">{noelV3Counts.received}</span>
                      </div>
                    </>
                  )}
                  {noelV2Counts && (
                    <>
                      <div className="flex items-center justify-between" data-testid="noel-responders-noel">
                        <span className="text-muted-foreground">Répondants Noël</span>
                        <span className="font-medium">{noelV2Counts.noel}</span>
                      </div>
                      <div className="flex items-center justify-between" data-testid="noel-responders-hiver">
                        <span className="text-muted-foreground">Répondants hiver</span>
                        <span className="font-medium">{noelV2Counts.hiver}</span>
                      </div>
                    </>
                  )}
                  {variantCounts && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">{noelV2Counts ? "Non-répondants A (gardiens proches)" : "Variante A (gardiens proches)"}</span>
                        <span className="font-medium">{variantCounts.a}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">{noelV2Counts ? "Non-répondants B (commune à ajouter)" : "Variante B (commune à ajouter)"}</span>
                        <span className="font-medium">{variantCounts.b}</span>
                      </div>
                    </>
                  )}
                  {departureCounts && (
                    <>
                      {departureCounts.holdout !== null && (
                        <div className="flex items-center justify-between" data-testid="departure-holdout-count">
                          <span className="text-muted-foreground">Groupe témoin exclu</span>
                          <span className="font-medium">{departureCounts.holdout}</span>
                        </div>
                      )}
                      {departureCounts.answered !== null && (
                        <div className="flex items-center justify-between" data-testid="departure-answered-count">
                          <span className="text-muted-foreground">Déjà répondu</span>
                          <span className="font-medium">{departureCounts.answered}</span>
                        </div>
                      )}
                      {typeof departureCounts.pressure === "number" && (
                        <div className="flex items-center justify-between" data-testid="pressure-excluded-count">
                          <span className="text-muted-foreground">Exclus car 3 emails ou plus en 7 jours</span>
                          <span className="font-medium">{departureCounts.pressure}</span>
                        </div>
                      )}
                      {typeof departureCounts.received === "number" && (
                        <div className="flex items-center justify-between" data-testid="already-received-count">
                          <span className="text-muted-foreground">Déjà reçu, exclus</span>
                          <span className="font-medium">{departureCounts.received}</span>
                        </div>
                      )}
                      {noelV2Counts && (
                        <div className="flex items-center justify-between" data-testid="noel-other-period">
                          <span className="text-muted-foreground">Exclus, autre période</span>
                          <span className="font-medium">{noelV2Counts.other}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="rounded-lg border border-border p-4 space-y-3">
                <h3 className="text-sm font-semibold">Contenu</h3>
                <div className="text-sm space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Objet</span>
                    <span className="font-medium text-right max-w-[60%] truncate">{subject || "·"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Corps</span>
                    <span>{body.length} car.</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Bouton d'action</span>
                    <span>{ctaEnabled ? `« ${ctaLabel} »` : "Aucun"}</span>
                  </div>
                </div>
              </div>

              {ctaEnabled && (
                <div className="rounded-lg border border-border p-4 space-y-2">
                  <h3 className="text-sm font-semibold">Lien & tracking</h3>
                  <div className="text-xs text-muted-foreground break-all bg-muted/40 p-2 rounded">
                    {withUtm(ctaUrl) || "·"}
                  </div>
                  {utmEnabled && (
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      <Badge variant="secondary">campaign : {effectiveCampaign}</Badge>
                      <Badge variant="secondary">content : {utmContent || "cta"}</Badge>
                    </div>
                  )}
                </div>
              )}

              <div className="rounded-lg border border-border p-4 space-y-2">
                <h3 className="text-sm font-semibold">Contrôle qualité</h3>
                <p className="text-xs text-muted-foreground">Indicatif : l'envoi reste possible.</p>
                <ul className="space-y-1.5 text-xs">
                  <li className="flex items-start gap-2">
                    {spamFound.length > 0 ? (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5 mt-0.5 text-warning-foreground shrink-0" />
                        <span>Mots déclencheurs spam détectés : <span className="font-medium">{spamFound.join(", ")}</span></span>
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5 mt-0.5 text-success shrink-0" />
                        <span>Aucun mot déclencheur spam repéré.</span>
                      </>
                    )}
                  </li>
                  <li className="flex items-start gap-2">
                    {hasInsecureLinks ? (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5 mt-0.5 text-destructive shrink-0" />
                        <span>Lien non sécurisé (http://) présent dans le corps.</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5 mt-0.5 text-success shrink-0" />
                        <span>Aucun lien non sécurisé.</span>
                      </>
                    )}
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-3.5 w-3.5 mt-0.5 text-success shrink-0" />
                    <span>Lien de désinscription présent (auto).</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-lg border border-warning/40 bg-warning-soft/40 p-4 text-xs text-warning-foreground">
                <strong>Action irréversible.</strong> Une fois confirmé, l'email part immédiatement
                vers <strong>{recipientCount ?? 0}</strong> destinataires. Aucun rappel possible.
              </div>
            </div>

            {/* Colonne rendu HTML */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Rendu de l'email</h3>
              {filters.template_name ? (
                <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
                  {templatePreviewNotice(filters.template_name)}
                </p>
              ) : (
                <div
                  className="border border-border rounded-lg overflow-hidden bg-white max-h-[60vh] overflow-y-auto"
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              )}
            </div>
          </div>

          <div className="border-t border-border px-6 py-4 flex flex-col sm:flex-row gap-2 justify-end bg-muted/30">
            <Button variant="ghost" onClick={() => setPreviewOpen(false)}>
              Retour à l'édition
            </Button>
            <Button
              onClick={() => {
                setConfirmInput("");
                setConfirmOpen(true);
              }}
              disabled={!isValid}
            >
              Procéder à la confirmation finale
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation finale, saisie obligatoire du nombre de destinataires */}
      <AlertDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirmOpen(open);
          if (!open) setConfirmInput("");
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Dernier feu vert</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 text-sm">
                <p>
                  Pour confirmer l'envoi à <strong>{recipientCount ?? 0} destinataires</strong>{" "}
                  ({SEGMENT_LABELS[segment] || segmentLabel(segment)}), saisissez le nombre exact ci-dessous.
                </p>
                <ul className="list-disc pl-5 text-xs text-muted-foreground" data-testid="exclusion-recap">
                  {exclusionRecap({
                    received: departureCounts?.received, holdout: departureCounts?.holdout,
                    pressure: departureCounts?.pressure, answered: departureCounts?.answered, admins: departureCounts?.admins,
                  }).map((l) => <li key={l}>{l}</li>)}
                </ul>
                <Input
                  autoFocus
                  inputMode="numeric"
                  placeholder={String(recipientCount ?? 0)}
                  value={confirmInput}
                  onChange={(e) => setConfirmInput(e.target.value.replace(/\D/g, ""))}
                />
                {ctaEnabled && utmEnabled && ctaUrl.startsWith("https://") && (
                  <p className="text-xs text-muted-foreground">
                    Tracking : <code>{effectiveCampaign}</code> / <code>{utmContent || "cta"}</code>
                  </p>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleSend}
              disabled={
                sending ||
                recipientCount === null ||
                Number(confirmInput) !== recipientCount
              }
            >
              {sending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Envoi en cours…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" /> Envoyer maintenant
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirmation d'annulation de campagne */}
      <AlertDialog open={!!cancelTarget} onOpenChange={(open) => { if (!open && !cancelling) setCancelTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Annuler cette campagne ?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2 text-sm">
                <div><span className="text-muted-foreground">Objet :</span> {cancelTarget?.subject}</div>
                <div>
                  <span className="text-muted-foreground">Statut actuel :</span>{" "}
                  {cancelTarget ? (STATUS_META[cancelTarget.status]?.label ?? cancelTarget.status) : ""}
                </div>
                <p className="text-muted-foreground">
                  Les emails déjà envoyés ne peuvent pas être rappelés. Les destinataires restants ne recevront rien.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={cancelling}>Retour</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleCancelCampaign(); }}
              disabled={cancelling}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {cancelling ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Annulation…</>
              ) : (
                "Annuler la campagne"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

function buildPreviewHtml(subject: string, body: string, ctaLabel?: string, ctaUrl?: string): string {
  const escapedSubject = (subject || "Objet de l'email").replace(/</g, "&lt;");
  // body : on autorise le HTML inline (mêmes règles que l'edge function buildHtml)
  const renderedBody = body || "Corps du message…";
  const ctaBlock = ctaLabel && ctaUrl
    ? `<tr><td align="center" style="padding:32px 0 8px">
<a href="${ctaUrl}" style="display:inline-block;padding:14px 32px;background-color:#2C6E49;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:600;font-size:16px;box-shadow:0 4px 12px rgba(44,110,73,0.25)">${ctaLabel.replace(/</g, "&lt;")}</a>
</td></tr>`
    : "";

  return `<div style="background-color:#FAF9F6;padding:24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.04)">
<tr><td style="padding:0;background:linear-gradient(135deg,#2C6E49 0%,#3a8a5d 100%);height:6px;line-height:6px;font-size:0">&nbsp;</td></tr>
<tr><td style="padding:24px 32px 8px;text-align:center;background-color:#ffffff">
<img src="https://guardiens.fr/logo-guardiens.png" alt="Guardiens" width="110" style="display:block;margin:0 auto;height:auto"/>
</td></tr>
<tr><td style="padding:20px 32px 8px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#1a1a1a;font-weight:700">${escapedSubject}</h1>
<div style="margin:0;font-size:14px;line-height:1.75;color:#3a3a3a;white-space:pre-line">${renderedBody}</div>
</td></tr>
${ctaBlock}
<tr><td style="padding:24px 32px"></td></tr>
<tr><td style="padding:18px 32px;border-top:1px solid #eee;background-color:#FAF9F6;text-align:center">
<p style="margin:0 0 4px;font-size:12px;color:#555;font-weight:600">Guardiens</p>
<p style="margin:0;font-size:11px;color:#888">L'entraide locale entre propriétaires et gardiens d'animaux.</p>
</td></tr>
</table>
</td></tr></table></div>`;
}

export default AdminMassEmails;
