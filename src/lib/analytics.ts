/**
 * Lightweight analytics, fire-and-forget.
 * Tous les événements sont insérés dans `analytics_events` sans bloquer l'UI.
 * Échec silencieux (RLS, réseau, etc.), jamais d'exception remontée.
 */
import { maskPrivateMetadata } from "@/lib/urlPrivacy";
import { supabase } from "@/integrations/supabase/client";
import { getDeviceContext } from "@/lib/deviceContext";
import { getSafeLocalStorage, getSafeSessionStorage } from "@/lib/storageFallback";
import { getStoredConsent } from "@/lib/cookieConsent";
import { isMeasureBlocked } from "@/lib/measureOptOut";

export type EventType =
  // Lot FG0 : ouverture d'une fiche publique gardien, avec sa provenance.
  | "sitter_profile_opened"
  // Lot FP1 : clic sur une fiche publique (target, facet, profile_role).
  | "public_profile_clicked"
  // Lot PRF1 : rubrique du profil enregistrée (section, noms des champs, jamais leur contenu).
  | "profile_section_saved"
  // Lot ASSO-5a : lien vers une association, depuis sa fiche (slug, kind, host).
  | "association_link_clicked"
  | "fiche_question_clicked"
  | "fiche_album_opened"
  // Lot SORT1 : sorties à places comptées.
  | "outings_list_viewed"
  | "outing_propose_clicked"
  // Lot MEN1 : page Annonces.
  | "listing_type_clicked"            // Coups de main ou Sorties depuis /annonces (type, city)
  | "also_nearby_clicked"             // « Aussi près de chez vous » (kind, km)
  // Lot PER2 : la rubrique des perrons.
  | "perron_wish"                     // « Ça me dit » (activity, month, member)
  | "perron_join_opened"              // « Ça me dit » sur un perron ouvert (perron, member)
  | "perron_joined"                   // entrée directe dans un groupe (perron)
  | "publish_chooser_viewed"
  | "publish_chooser_clicked"
  // Lot PUB-R1 : base avant le passage du rond « Dispo » à « Publier ».
  | "bottom_nav_fab_clicked"           // rond central du téléphone (label, to, role, path)
  | "alma_gesture_shown"              // Lot ALM4 : geste proposé par Alma (gesture, source accueil ou conversation)
  | "alma_gesture_later"              // Lot ALM4 : « Plus tard » sur un geste proposé
  | "alma_gesture_done"               // Lot ALM5 : geste fait dans la conversation (gesture, choice)
  | "sitter_availability_toggled"      // interrupteur « Je suis disponible » (on, source)
  | "alma_idea_shown"                 // Lot ALM7 : idée d'Alma sur l'accueil (idea)
  | "alma_idea_picked"
  | "alma_idea_later"
  | "alma_circle_shown"               // Lot ALM7 : ouvrir sa maison pendant sa propre garde (sit_id)
  | "alma_circle_opened"
  | "alma_circle_closed"
  | "alma_publish_step"               // Lot ALP1 : Alma accompagne la publication (step)
  | "alma_publish_later"              // Lot ALP1 : retour choisi (about, days)
  | "alma_publish_solution"           // Lot ALP1 : « J'ai trouvé une solution »
  | "garde_step"                      // Lot PUBL4 : écran de la garde affiché (step)
  | "garde_facon"                     // Lot PUBL4 : passage ou accueil choisi, vers le coup de main (facon, from)
  | "visitor_prep_step"               // Lot ALM11 : /commencer, écran affiché (step, kind)
  | "visitor_prep_door"               // Lot ALM11 : envie choisie (door)
  | "visitor_prep_kept"               // Lot ALM11 : préparation gardée, vers l'inscription (kind)
  | "home_variant_seen"               // Lots ALM11, ALM13 : version de l'accueil (variant)
  | "alma_bubble_shown"               // Lot ALM13 : bulle d'Alma affichée
  | "alma_bubble_opened"              // Lot ALM13 : bulle dépliée (idea)
  | "alma_bubble_clicked"             // Lot ALM13 : choix dans la bulle (choice)
  | "alma_agent_shown"                // Lot ALM6 : résultats et préparations de l'agent (results, tasks)
  | "alma_advice_clicked"             // Lot CON1 : lien suivi depuis /conseils (topic, to)
  | "outing_form_opened"
  | "outing_form_abandoned"            // Lot SORT-CH1 : départ sans publication (last_field, mode)
  | "outing_submit_blocked"            // Lot SORT-CH1 : « Publier » refusé par la validation (fields)
  | "outing_publish_failed"            // Lot SORT-CH1 : enregistrement refusé (hint, error)
  | "outing_published"
  | "outing_viewed"
  | "outing_join_needs_account"
  | "outing_joined"
  | "outing_left"
  | "outing_link_shared"
  | "outing_directions_clicked"        // Lot SORT15 : « Itinéraire » vers le lieu choisi
  | "outing_attendee_removed"
  | "outing_cancelled"
  | "outing_updated"
  | "outing_alert_setting_changed"
  | "outing_alert_stopped"
  | "outing_alert_resumed"
  // Lot SC3 : question des trajets au moment où elle compte (candidature, page d'annonce).
  | "trips_prompt_seen"
  | "trips_prompt_answered"
  | "trips_prompt_snoozed"
  // Lot SC4 : question « voiture nécessaire » posée au propriétaire après publication.
  | "owner_car_question_answered"
  | "local_useful_action_clicked"   // Tableau de bord : type, identifiant et rayon, sans coordonnées.
  // Lot V1, email de Noël v3 : écran affiché et clic sur « Publier mon annonce ».
  | "noel_v3_page_step"
  | "noel_v3_publish_clicked"
  | "pwa_install_guide_viewed"
  | "pwa_install_clicked"
  | "pwa_install_choice"
  | "pwa_install_suggestion_shown"
  | "pwa_install_declared"
  | "pwa_installed"
  | "pwa_app_open"
  | "pwa_install_cta_shown"
  | "pwa_install_cta_clicked"
  | "pwa_install_cta_dismissed"
  | "push_activation_cta_shown"
  | "push_activation_cta_clicked"
  | "push_enabled"
  | "push_resubscribe_shown"
  | "ads_signup_conversion_sent"                // Lot SRC1 : conversion Google Ads réellement envoyée (role)
  | "push_resubscribe_clicked"
  | "push_offer_shown"
  | "push_offer_clicked"
  | "push_offer_postponed"
  | "push_renewed_silently"
  | "signup_role_applied"
  | "signup_terms_reminder_clicked"            // Lot COOK1 : rappel « Il reste à cocher la case des conditions » touché
  | "arrival_step_viewed"            // Lot 1 arrivée v2 (step C1..P4)
  | "arrival_step_completed"
  | "arrival_p1_resumed_from_create" // Lot C1 : compte v2 incomplet renvoyé de /sits/create vers P1
  | "signup_mailbox_opened"          // C3 : bouton messagerie (provider)
  | "arrival_owner_period_selected"  // P2 (periode)
  | "arrival_doors_viewed"           // Lot ARR1 : trois portes (flow, open)
  | "arrival_door_opened"            // Lot ARR1 (door, flow)
  | "arrival_door_completed"         // Lot ARR1 (door, choice, flow)
  | "arrival_e1_idea_clicked"        // Lot E1-v2 : idée de demande touchée
  | "arrival_g5_need_clicked"        // Lot G-ENT2 : « Je peux » sur un besoin proche
  | "arrival_g5_offer_published"     // Lot G-ENT2 : proposition publiée (helps_with)
  | "arrival_g5_owner_mirror_clicked" // Lot G-ENT2 : « Faites garder votre maison »
  | "arrival_owner_also_selected"    // P4 (garder, coup_de_main)
  | "published_profile_boost_clicked" // Lot ONB1 : complément de profil choisi sur l'annonce en ligne (item, sit_id)
  | "arrival_install_clicked"        // N1 (lot 2)
  | "arrival_push_enabled"           // N1 (nearby)
  | "arrival_push_skipped"           // N1
  | "push_disabled"
  | "push_test_requested"
  | "push_test_result"
  | "page_view"
  | "web_vital"                               // Lot P2b : LCP, INP, CLS, FCP, TTFB, plus longue tâche
  | "city_other_way_clicked"                  // Lot VIL4 : « Vous venez pour autre chose ? » (city ou department, way: garder|aide|sortie)
  | "city_page_viewed"                        // Vue page ville SEO (slug, residents, proximite)
  | "signup_started"
  | "signup_role_selected"
  | "signup_form_submitted"
  | "signup_completed"
  | "signup_failed"
  | "signup_form_blocked"         // Submit cliqué mais bloqué côté client (CGU non cochées, etc.)
  | "signup_form_focused"         // 1er focus sur un champ du formulaire (mesure friction)
  | "signup_email_confirmed"      // Email cliqué + session active
  | "user_activated"
  | "onboarding_started"          // Modale d'onboarding ouverte
  | "onboarding_step_completed"   // Étape terminée (metadata.step: 0|1|2)
  | "onboarding_completed"        // Profil 100% activé
  | "onboarding_dismissed"        // Modale fermée avant la fin
  | "onboarding_shown"            // Étape /onboarding/affinity affichée (role, needs_sitter, needs_owner)
  | "onboarding_role_selected"    // Rôle choisi dans l'étape d'affinité (role)
  | "onboarding_abandoned"        // Étape /onboarding/affinity quittée sans finir (role, via?)
  // Funnel affinité (nouveaux noms canoniques, coexistent avec onboarding_* legacy)
  | "affinity_onboarding_started"      // Mount de /onboarding/affinity (role, profile_created_at)
  | "affinity_onboarding_role_selected"// Sélection du rôle (role)
  | "affinity_onboarding_step_completed" // Chaque étape franchie (step_index, step_name)
  | "affinity_onboarding_completed"    // Submit final (total_steps, duration_seconds)
  | "affinity_onboarding_abandoned"    // Unmount sans complétion (last_step_index, last_step_name, duration_seconds)
  | "first_action"                // Première vraie action (metadata.kind)
  | "cta_click"
  | "download_clicked"
  | "cta_proprio_clicked"
  | "cta_sitter_clicked"
  | "active_role_switched"              // Lot NAV-V1 : passage d'un espace à l'autre (from, to, source)
  | "sits_create_location_chosen"       // Lot PREF1 : lieu de la garde choisi à l'étape 1 (location)
  | "sits_create_next_blocked"          // Lot PREF1 : « Suivant » refusé, champs manquants (step, fields)
  | "sit_missing_viewed"               // Lot C1 : annonce retirée ouverte (souvent depuis une notification)
  | "sits_create_setup_sitter_exit"     // Lot NAV-V1 : lien « annonces de garde » depuis l'écran préalable (role)
  | "cta_aid_clicked"
  | "cta_projet_clicked"
  | "login_completed"
  | "cp_recovered"
  | "search_empty_action"
  | "search_outofzone_impression"
  | "search_outofzone_click"
  | "search_auto_widened"
  | "search_distance_band_changed"
  | "search_environment_filter"
  | "review_next_dates_clicked"
  | "review_submit_blocked"
  | "review_next_dates_opened"
  | "sit_end_check_answered"
  // Lot VID1 : appel vidéo en rendez-vous
  | "video_call_sheet_opened"
  | "video_call_proposed"
  | "video_call_answered"
  | "video_call_room_opened"
  | "video_call_room_failed"
  | "need_chip_prefix"
  | "projet_submit_blocked"
  | "aide_card_opened"
  | "review_next_dates_publish"
  | "review_next_dates_proposed"
  | "review_next_dates_draft_incomplete"
  | "sit_story_seen"
  | "sit_story_saved"
  | "sit_story_later"
  | "sits_express_reason_chip"
  | "sit_view"
  | "sit_apply_clicked"
  | "sit_apply_blocked"
  | "apply_gate_inline_opened"
  | "apply_gate_field_completed"
  | "apply_gate_threshold_reached"
  | "apply_gate_abandoned"
  | "apply_gate_unreachable"
  | "sit_share_clicked"
  | "editorial_share_clicked"
  | "referral_link_copied"
  | "page_view_pre_launch"
  | "cta_complete_profile"
  | "advantage_link_click"
  | "fb_referral_landing"      // Visiteur arrivé depuis Facebook (referrer ou utm_source=facebook)
  | "fb_referral_feedback"     // Réaction au prompt de feedback (metadata.reaction)
  | "fb_referral_dismissed"    // Prompt fermé sans feedback
  | "ai_referral_landing"     // Visiteur arrivé depuis une IA génératrice (metadata.engine)
  // Mesure before/after : impact de la mini-bio sur MissionCard --------------
  // Tag de cohorte dans metadata.release (ex: "mission_card_bio_v1_2026_05_17").
  | "exp_mission_bio_exposure" // 1ère impression de la liste missions (release, mission_count)
  | "exp_mission_bio_click"    // Clic sur une MissionCard (release, has_bio, position)
  | "exp_mission_bio_scroll"  // Scroll max atteint sur la liste (release, max_scroll_pct, is_mobile)
  | "affinity_badge_seen"     // Badge d'affinité affiché (context: sit_detail|public_profile|search|favorites, score, total)
  | "interests_focus_click"  // Clic sur l'indicateur de progression OU le CTA cockpit menant au champ Centres d'intérêt (source: indicator|cockpit_cta, count actuel)
  // Workflow acceptation candidature ----------------------------------------
  // Reponse a une candidature en un clic depuis un email -------------------
  | "application_quick_decline"      // Refus poli confirme (source: email|app, result)
  | "application_quick_thinking"     // Reponse « pas encore decide » (source: email|app, result)
  | "application_accepted"          // RPC accept_application OK (application_id, sit_id)
  | "sit_confirmed"                 // Sit passe à confirmed (sit_id, auto_rejected_count)
  | "application_accept_failed"     // RPC accept_application KO (reason, application_id)
  | "accord_dialog_opened"          // Modale AccordDeGarde ouverte (sit_id, role)
  | "accord_signed_owner"           // Owner signe l'accord (sit_id, garde_id)
  | "accord_signed_gardien"         // Gardien signe l'accord (sit_id, garde_id)
  | "accord_declined"               // Refus explicite de signer le commodat (sit_id, role)
  | "accord_dialog_closed_unsigned" // Modale fermée sans signer (sit_id, role, scroll_completed)
  | "sit_owner_state_viewed"        // État vu côté owner (sit_id, state)
  // Module Questions & conseils -----------------------------------------------
  | "question_create_submit"   // Question publiée (metadata.category)
  | "question_view"            // Vue d'une question (metadata.id)
  | "answer_submit"            // Réponse publiée (metadata.question_id, is_first_answer, is_reply)
  | "answer_helpful_click"     // Vote utile sur une réponse (metadata.answer_id)
  | "question_mark_resolved"   // Auteur marque la question comme résolue
  // Dashboard new-user (Casse A) ---------------------------------------------
  | "dashboard_cta_clicked"           // Clic CTA dashboard (cta, is_first_time, user_role)
  | "dashboard_first_time_view"       // Premier affichage dashboard nouveau (user_role, view_variant)
  // Lot L4, récit de l'accueil (arène tableau de bord v2) ----------------------
  | "dashboard_story_seen"            // Récit affiché (space, chapter, compact, above_fold)
  | "dashboard_story_cta_clicked"     // Clic du bouton du récit (space, chapter, href)
  | "dashboard_frieze_step_clicked"   // Réservé : étape de la frise (étapes inertes au lot L4)
  // Lot L6, page d'une candidature reçue ----------------------------------------
  | "application_page_opened"         // Page /candidatures/:id ouverte par le propriétaire (application_id, status)
  | "application_page_reply"          // « Répondre à {prénom} » (application_id)
  | "application_page_declined"       // Déclin avec un mot aimable (application_id, kind_word : rang du mot proposé, -1 si réécrit)
  | "dashboard_prepare_sheet_opened"  // Lot L9 : feuille « Préparer votre arrivée » ouverte (chapter)
  | "movement_view"                   // Lot D4 : tuiles « Depuis votre dernière visite » affichées (space, mode, keys)
  | "movement_click"                  // Lot D4 : tuile cliquée (space, mode, key)
  | "dashboard_block_seen"            // Lot D5 : bloc de l'accueil vu, une fois par session (block, space, layout, above_fold, viewport_h)
  | "keys_first_gesture_clicked"      // Lot CLE12 : premier geste confirmé proposé au grade 1 (key)
  | "keys_next_step_clicked"          // Lot CLE16 : prochain pas du centre de récompenses (key, week, second)
  | "keys_rewards_row_opened"         // Lot CLE16 : ligne ouverte sur le centre de récompenses (row)
  | "keys_google_review_clicked"      // Lot CLE12 : ligne « avis Google » du centre de récompenses
  | "keys_quest_clicked"              // Lot CLE3 : bouton d'une quête de la semaine (code, rank, role)
  | "question_posted"                 // Lot QDC1 : question publiée depuis /questions (question_id, category, with_details)
  | "answer_posted"                   // Lot QDC1 : réponse publiée depuis /questions (question_id, is_first_answer)
  | "questions_search"                // Lot QDC1 : recherche dans /questions (query_length, results), sans le texte cherché
  | "question_expanded"               // Lot QDC1 : question dépliée (question_id, from_search)
  | "community_report"                // Lot QDC1 : signalement d'une question ou d'une réponse (item_type, item_id, already)
  | "dashboard_block_clicked"         // Lot D5 : lien ou bouton d'un bloc de l'accueil (block, space, layout, kind, href sans paramètres)
  | "dashboard_alert_zone_seen"       // Lot D7 (état G3) : carte « Votre zone d'alerte » vue (zones, counts, nearest_km, full)
  | "dashboard_prepare_sheet_sent"    // Lot L9 : message de préparation envoyé (slot, meeting, edited)
  | "checklist_item_completed"        // Item checklist coché (item_name, order)
  | "checklist_all_completed"         // Checklist finalisée (user_role, time_seconds_since_signup)
  | "sitter_no_nearby_sit_shown"      // Empty state annonces (radius_km, alert_subscribed)
  | "owner_alert_subscribed"          // Owner s'abonne aux alertes (type)
  // Chantier 4 Casse A : reprise brouillon annonce -----------------------------
  | "dashboard_draft_card_seen"         // Impression de la carte "annonce en cours" (sit_id)
  | "dashboard_draft_card_resume_clicked" // Clic "Reprendre" (sit_id, days_since_created)
  | "dashboard_draft_card_deleted"      // Suppression brouillon depuis dashboard (sit_id, days_since_created)
  | "sit_draft_saved_manually"          // Clic "Reprendre plus tard" dans /sits/create (sit_id)
  | "sit_exit_choice_shown"            // Écran de choix affiché : annonce prête, sortie sans publier (exit)
  | "sit_exit_choice_publish"          // Choix de sortie : publier maintenant (sit_id)
  | "sit_exit_choice_keep_draft"       // Choix de sortie : garder en brouillon (reason ou "skipped")
  | "sit_draft_autosave_failed"         // Auto-save Supabase KO après 3 retries (sit_id, error_code)
  | "sit_draft_resumed"                // Reprise d'un brouillon (sit_id, restored_step, dates_cleared)
  | "sit_publish_attempted"            // Clic sur publier (blockers, step)
  | "sit_publish_succeeded"            // Annonce publiée (sit_id, duration_ms)
  | "sit_first_publish"                // Toute première annonce du compte (minutes_since_signup, first_session)
  | "sit_publish_blocked"              // Publication refusée (blockers, step)
  | "sit_animal_mention_prompt_shown"  // Signal animaux affiché : texte avec animaux, fiche sans animaux (sit_id)
  | "sit_unpublished"                  // Dépublication (reason, open_applications, declined_first, days_since_published)
  | "sit_remove_sitter_question"       // Lot SUPPR2 : « Avez-vous choisi votre gardien ? » (answer: shown, yes, no, confirmed)
  | "unpublish_redirected_to_accept"   // Motif « via la plateforme » : garde confirmée au lieu d'une dépublication

  | "sit_animal_mention_add_pets"      // Signal animaux : choix d'ajouter les animaux (sit_id)
  | "sit_animal_mention_publish_anyway" // Signal animaux : publication maintenue sans animal (sit_id)
  // Recommandation de photos du logement au moment de publier ----------------
  | "sit_cover_refused"                     // Lot PHOTO11 : couverture refusée (sit_id, step, reason, score, photo_count)
  | "sit_cover_drawing"                     // Publie avec un dessin en attendant (sit_id)
  | "sit_cover_chosen"                      // Couverture gardée ou changée avant publication (sit_id, changed)
  | "sit_cover_closed"                      // Écran de couverture fermé sans publier (sit_id, step)
  | "sit_cover_improved"                    // Couverture changée sur une annonce en ligne (sit_id)

  // Hygiène ré-audit : events émis en prod, désormais typés -------------------
  | "signup_terms_checked"             // CGU cochées (metadata.step: 1 | 2)
  | "dashboard_error"                  // Erreur boundary dashboard (metadata.error_type, component?)
  | "admin_ga4_diag_test"              // Test diagnostic GA4 admin (metadata.result: 'ok' | 'ko', message?)
  // Chantier funnel signup granulaire : sous-étapes du formulaire /inscription
  | "signup_page_loaded"               // Mount de la page /inscription
  | "signup_email_entered"             // 1er blur du champ email si non vide
  | "signup_password_entered"          // 1er blur du champ password si non vide
  | "signup_submit_clicked"            // Clic sur submit AVANT toute validation
  // Chantier 2.3 Casse A : NBA nouveau gardien --------------------------------
  | "sitter_first_nba_seen"            // 1×/session (sits_count, avg_affinity_score)
  | "sitter_first_nba_card_clicked"    // Clic sur une des 3 cards (sit_id, affinity_score, position)
  | "see_all_sits_clicked"             // Clic "Voir toutes les annonces" (source)
  | "sitter_no_nearby_empty_state_seen" // 1×/session (total_published, radius_km)
  | "sitter_alert_subscribed"          // Inscription alerte (type, radius_km)
  | "owner_publish_bar_clicked"        // Lot RCH6 : « Publier ma garde » depuis /recherche-gardiens ou /annonces (source)
  | "sitter_alert_modify_radius"       // Modification du rayon (old_km, new_km)
  | "sitter_secondary_card_clicked"    // Clic carte secondaire (type: missions|breeds|guides)
  | "sitter_alert_confirmation_seen"   // Toast/message post-inscription alerte (radius_km)
  | "sitter_next_digest_card_seen"     // Carte "prochain digest" sur dashboard gardien (déprécié, remplacé par sitter_email_digest_card_seen)
  | "sitter_digest_sent"               // Envoi digest quotidien (sitter_id, sits_count, email_id?)
  | "sitter_digest_opened"             // Ouverture email digest (sitter_id, email_id?)
  | "sitter_digest_cta_clicked"        // Clic CTA "Postuler en 1 clic" (sitter_id, sit_id, position, affinity_score, email_id?)
  | "sitter_digest_apply_from_email"   // Candidature depuis digest (sitter_id, sit_id, email_id?)
  | "sitter_digest_optin_toggled"      // Toggle opt-in dans /email-preferences (enabled)
  // Owner Pass 2 (publish 40 % + nurturing renforcé) -----------------------
  | "owner_incomplete_profile_badge_seen"      // Badge affiché à l'owner sur son annonce (profile_completion, fields_remaining?)
  | "owner_incomplete_profile_badge_clicked"   // Clic sur le badge, redirect /profile
  | "owner_publish_with_incomplete_profile_modal_seen"  // Modale nudge à l'ouverture (profile_completion)
  | "owner_publish_with_incomplete_profile_confirmed"   // Owner confirme la publication malgré profil < 80 %
  | "email_owner_no_sit_j21_sent"              // Envoi step J+21 séquence owner-no-sit-relance
  // Pivot pricing "gratuit sans deadline" -----------------------------------
  | "pricing_baseline_seen"            // Impression du bloc éditorial baseline (surface: tarifs|landing_faq|my_subscription|observatoire)
  | "pricing_faq_expanded"             // Ouverture d'une question de la FAQ tarifs (question_id)
  | "pricing_cta_clicked"
  | "cta_signup_clicked"
  | "home_family_clicked"
  | "home_manifesto_clicked"
  | "home_reviews_swiped"              // Lot AVIS1 : avis de l'accueil glissés au téléphone
  | "home_click"
  | "home_city_answer_seen"            // Lot VILLE1 : réponse de la ville affichée (members, radius)
  | "home_taste_picked"                // Lot HOME17 : goût touché dans « un groupe se forme » (taste)
  | "signup_visit_linked"
  | "cta_outing_clicked"              // Lot TAR1 : clic sur un bouton de la page tarifs (cta)
  // Admin refresh IA articles post-pivot -------------------------------------
  | "admin_article_refresh_previewed"       // Aperçu du refresh IA (article_id, slug)
  | "admin_article_refresh_applied"         // Refresh IA appliqué (article_id, slug, changes_count)
  | "admin_article_batch_refresh_started"   // Batch démarré (count)
  | "admin_article_batch_refresh_completed" // Batch fini (success_count, error_count)
  | "admin_article_pillar_validated_manually" // Pilier sorti manuellement du noindex (article_id, slug)
  // Pros vérifiés SIRET (Chantier badge + admin toggle) ---------------------
  | "pro_verified_badge_seen"            // Impression du badge Vérifié (pro_id, surface: 'detail'|'card_annuaire'|'card_listing')
  | "pros_filter_verified_toggled"       // Toggle filtre "Vérifiés uniquement" (enabled, category, ville)
  | "pro_admin_verification_toggled"     // Admin toggle SIRET vérifié (pro_id, verified, admin_id)
  | "pro_verification_request_clicked"    // Pro demande la vérification depuis son espace (pro_id)
  // Landing sections stratégiques pass 2 ------------------------------------
  | "affinity_showcase_seen"              // Impression vitrine score d'affinité (1x/session)
  | "affinity_showcase_cta_clicked"       // Clic CTA "Comprendre le score" (destination)
  | "international_strip_seen"            // Impression bandeau international (1x/session)
  | "international_strip_card_clicked"    // Clic sur une card international (card_id)
  | "pros_showcase_seen"                  // Impression vitrine pros animaliers (1x/session)
  | "pros_showcase_card_clicked"          // Clic sur une card pros (card_id)
  // Owner Pass 3 (concierge IA + carte 3 gardiens) --------------------------
  | "owner_draft_from_prompt_input_seen"        // Impression du composant "1 phrase" (1×/session)
  | "owner_draft_from_prompt_generated"         // Génération réussie (prompt_length, generated_length, confidence, draft_id)
  | "owner_draft_from_prompt_published"         // Publication d'un sit issu d'un draft généré par prompt (sit_id)
  | "owner_draft_from_prompt_voice_used"        // Utilisation de la dictée vocale pour remplir le prompt (chars)
 | "owner_first_nba_gardiens_seen"             // Impression carte 3 gardiens (sitters_count, avg_affinity)
 | "owner_primary_action_publish_draft_click"  // Clic « Reprendre et publier » sur la carte d'activation
 | "owner_primary_action_seen"                 // Impression carte d'activation goulot (action, has_nearby)
  | "owner_first_nba_gardien_card_clicked"      // Clic sur une des 3 cards (sitter_id, affinity_score, distance_km, position)
  | "owner_intent_draft_from_prompt_from_email"// Arrivée sur dashboard depuis email ?intent=draft_from_prompt
  | "owner_dashboard_nba_choice"                // NBA dominante retenue au 1er rendu dashboard owner (variant)
  | "sits_create_alma_bubble_seen"              // Bulle Alma inline vue sur /sits/create (formulaire vierge)
  | "sits_create_alma_intent_clicked"           // Clic "Décrire en une phrase" sur /sits/create
  | "sits_create_alma_dismissed"                // Dismiss définitif de la bulle Alma sur /sits/create
  | "sits_create_welcome_seen"                  // Lot ANN1 : premier écran rassurant vu (proof local|national|none, count)
  | "sits_create_need_sorted"                   // Lot ANN1 : Alma a trié le besoin (kind coup_de_main|incertain)
  | "sits_create_need_choice"                   // Lot ANN1 : choix du membre après le tri (choice garde|entraide, from)
  // EntraideHub Pass 1 (UX + fixes workflow) --------------------------------
  | "mission_created_incomplete_profile"        // Mission publiée avec profil < 40 % (profile_completion)
  | "entraide_empty_state_template_clicked"     // Exemple cliquable empty state (tab, template_key)
  | "entraide_all_status_default_used"          // Fallback filtre status=all car <20 missions (missions_count)
  | "mission_expired_badge_seen"                // Badge "date dépassée" impression (mission_id, days_overdue)
  | "mission_expired_reschedule_clicked"        // Clic "Reporter" sur mission expirée (mission_id)
  | "mission_rescheduled"                       // Lot X2 : nouvelle date enregistrée par l'auteur (mission_id, with_period)
  | "mission_description_edited"                // Description enregistrée par l'auteur (mission_id)
  // Mesure entraide (parité avec sit_view) ----------------------------------
  | "mission_view"                              // Vue d'une fiche entraide (mission_id, category, mission_type, has_photo, has_exchange_offer, viewer_type)
  | "mission_card_clicked"                      // Clic sur une carte du fil (mission_id, position, category, surface, distance_km?)
  | "mission_response_source"                   // Réponse envoyée (mission_id, source: feed|digest_email|invitation|direct, utm_campaign?)
  // EntraideHub Pass 1, vagues 2-3 (modale réponse + workflow) ---------------

  | "mission_can_help"                          // « Je peux » sur un besoin d'entraide (source: email | page)
  | "mission_self_offer_redirected"            // Lot LIS10 : besoin rédigé comme une offre de gardien, orienté vers le profil
  | "mission_response_modal_opened"             // Ouverture modale de réponse depuis sidebar (mission_id, mission_type)
  | "mission_response_submitted_from_modal"     // Envoi depuis la modale (mission_id, has_template)
  | "mission_accept_response_cascade_choice"    // Mode choisi lors de l'acceptation (mode: keep|decline_others, pending_count)
  | "mission_response_withdrawn"                // Réponse retirée par son auteur (mission_id, response_id)
  // EntraideHub Pass 2 (digest missions + géoloc + attrition composer) --------
  | "entraide_geoloc_banner_shown"              // Banner géoloc EntraideHub affiché (1x/user, localStorage)
  | "entraide_geoloc_banner_accepted"           // Clic "Utiliser ma position" sur le banner
  | "entraide_geoloc_banner_dismissed"          // Fermeture du banner (X ou "Plus tard")
  | "mission_composer_opened"                   // Ouverture de /petites-missions/creer (type: besoin|offre)
  | "mission_composer_step1_completed"          // Passage étape 1 vers étape 2 (titre saisi)
  | "mission_composer_step2_completed"          // Passage étape 2 vers étape 3 (détail complété)
  | "mission_composer_step3_completed"          // Lot PUBL2 : jour et lieu donnés, relecture ouverte
  | "mission_composer_field_abandoned"          // Blur sans valeur suffisante sur un champ obligatoire (field)
  | "mission_composer_submitted"                // Submit form réussi (mission_id, category, mission_type)
  | "mission_composer_abandoned"                // Unmount avec step >= 1 sans submit (last_step, has_title)
  | "home_city_submitted"                       // Ville saisie dans le hero de la home
  | "home_quick_help_clicked"                   // Exemple de coup de main choisi sur la home
  | "mission_composer_published_unchanged_template" // Publie une mission mot pour mot depuis un modèle (template_id)
  | "mission_to_sit_redirect"                     // Mission ressemblant à une garde redirigée vers le formulaire d'annonce
  | "mission_multi_day_sit_redirect"              // Garde de plusieurs jours orientée vers le canal des annonces de garde
  // Composeur de projet participatif (/projets/publier) ----------------------
  | "projet_composer_opened"                    // Ouverture du formulaire de projet
  | "projet_composer_step1_completed"           // Passage étape 1 vers étape 2
  | "projet_composer_step2_completed"           // Passage étape 2 vers étape 3
  | "projet_composer_step3_completed"           // Passage étape 3 vers étape 4 (lot PUBL3)
  | "projet_composer_field_abandoned"           // Blur du titre ou de la description sous le minimum (field, length)
  | "projet_composer_submitted"                 // Publication réussie (mission_id, category, mission_type, nature_projet, nb_transmis, nb_attendus, has_free_text ; M1)
  | "projet_composer_abandoned"                 // Départ sans publication (last_step, last_field, has_title, title_len)
  // Alma Pass 1 (assistant incarné sur 6 moments transactionnels) --------------
  | "alma_message_opener_seen"                  // Bulle brise-glace Messages affichée (audience, has_sit, has_mission)
  | "alma_message_opener_generated"             // Brouillon premier message généré (audience, has_sit, has_mission)
  | "alma_message_opener_sent"                  // Premier message envoyé avec brouillon Alma
  | "alma_bio_bubble_seen"                      // Bulle bio/motivation affichée (field: bio|motivation)
  | "alma_bio_drafts_generated"                 // 3 brouillons bio générés
  | "alma_bio_draft_selected"                   // Brouillon bio choisi (draft_index, tone)
  | "alma_application_bubble_seen"              // Bulle lettre candidature affichée (sit_id)
  | "alma_application_letter_generated"         // Lettre candidature générée (sit_id)
  | "alma_application_sent_with_draft"          // Candidature envoyée avec brouillon Alma (sit_id)
  | "alma_application_sent_without_draft"       // Candidature envoyée sans brouillon Alma (sit_id)
  | "alma_affinity_explain_clicked"             // Clic "Comprendre mon score" (sit_id, score)
  | "alma_affinity_explanation_seen"            // Explication affinité affichée (mode)
  | "alma_affinity_profile_action_clicked"      // Clic CTA "Améliorer mon profil" (target_field)
  | "alma_silent_sit_bubble_seen"               // Bulle relance annonce silencieuse (sit_id, days_since_publish)
  | "alma_silent_sit_action_clicked"            // Action rapide relance annonce (sit_id, action_id)
  | "alma_review_bubble_seen"                   // Bulle brouillon avis affichée (sit_id, role)
  | "alma_review_draft_generated"               // Brouillon avis généré (sit_id, role)
  | "alma_review_submitted_with_draft"          // Avis publié avec brouillon Alma (sit_id, role)
  | "alma_review_submitted_without_draft"       // Avis publié sans brouillon Alma (sit_id, role)
  // Alma Pass 2 : WelcomeBackDigest ----------------------------------------
  | "alma_welcomeback_seen"                     // Digest affiché (variant, audience, signals)
  | "alma_welcomeback_action_clicked"           // Action cliquée depuis digest (variant, action_id)
  | "alma_welcomeback_dismissed"                // Digest fermé (variant)
  // Alma Pass 2 Tour 2 : guide maison génératif ----------------------------
  | "alma_house_guide_bubble_seen"              // Bulle Alma affichée dans le formulaire guide maison
  | "alma_house_guide_generated"                // Génération réussie des trames (sections_filled)
  | "alma_house_guide_section_edited"           // 1ère édition d'une section pré-remplie par Alma (section)
  | "alma_house_guide_saved_with_draft"         // Guide finalisé avec au moins une trame Alma conservée
  // Alma Pass 2 Tour 2 : fit gardien sur PublicSitterProfile ---------------
  | "alma_fit_gardien_seen"                     // Bulle fit gardien affichée (sitter_id, sit_id, score)
  | "alma_fit_gardien_reciprocity_shown"        // Bonus reciprocity affiché (sitter_id, sit_id, views)
  | "alma_invite_from_alma_clicked"             // Clic CTA Inviter depuis la bulle Alma (sitter_id, sit_id)
  | "sit_invite_opened"                         // Lot I1 : ouverture du choix d'annonce à proposer (source, sitter_id)
  | "sit_proposal_opened"                       // Lot I2 : « Lui proposer ma garde » ouvert (sitter_id)
  | "sit_proposal_blocked"                      // Lot I2 : brouillon incomplet (sit_id, blockers)
  | "sit_proposal_complete_start"               // Lot I2 : clic « Compléter ma garde » ou « Préparer ma garde »
  | "sit_proposal_sent"                         // Lot I2 : proposition privée envoyée (sit_id, sitter_id)
  | "sit_proposal_viewed"                       // Lot I2 : proposition ouverte par le gardien
  | "sit_proposal_accepted"                     // Lot I2 : oui du gardien
  | "sit_proposal_declined"                     // Lot I2 : non du gardien
  | "sit_proposal_question"                     // Lot I2 : question posée au propriétaire
  | "sit_invitation_decline_opened"             // Lot INV1 : fenêtre « Indisponible à ces dates » ouverte (source banner ou email)
  | "sit_invitation_declined"                   // Lot INV1 : réponse envoyée au propriétaire (sit_id, invitation_id, edited)
  | "sit_invitation_decline_failed"              // Lot INV2 : échec de l'envoi du déclin (sit_id, invitation_id, reason)
  | "dog_walk_opened"                            // Lot CLE5b1 : formulaire « balade préférée du chien » ouvert (source)
  | "dog_walk_saved"                             // Lot CLE5b1 : balade du chien enregistrée (shared, start_from_guide)
  | "dog_walk_login_clicked"                     // Lot CLE5b1 : visiteur, « Voir le départ et les conseils de la maison »
  | "keys_rewards_viewed"                       // Lot CLE4b : ouverture de la page Récompenses (cartes, timbres)
  // Lot ENQ1 : enquête des premiers membres (metadata.question, action, source).
  | "member_survey_shown"
  | "member_survey_started"
  | "member_survey_answered"
  | "member_survey_later"
  | "member_survey_completed"
  | "member_survey_trustpilot_clicked"         // Lot TRU2 : avis Trustpilot depuis le mot de fin
  // Lot ENQ4 : formulaire public de l'enquête (/enquete).
  | "public_survey_shown"
  | "public_survey_started"
  | "public_survey_answered"
  | "public_survey_completed"
  | "public_survey_signup_clicked"
  | "survey_social_clicked"                      // Lot ENQ5 : réseau ouvert depuis le merci (metadata.network, source : membre ou public)
  | "keys_welcome_shown"                        // Lot CLE7 : accueil de Les clés affiché
  | "keys_welcome_done"                         // Lot CLE7 : accueil fermé (metadata.action : grade ou plus_tard, step)
  | "keys_tour_started"                         // Lot LANC1 : visite d'Alma lancée (metadata.source : annonce, email, relance)
  | "keys_tour_step"                            // Lot LANC1 : étape de la visite affichée (metadata.step, key)
  | "keys_tour_done"                            // Lot LANC1 : visite finie ou passée (metadata.completed, step, source)
  | "keys_tour_end_clicked"                     // Lot LANC1 : bouton de fin de visite (metadata.target)
  | "keys_profile_cards_set"                    // Lot CLE4b : cartes choisies pour le profil (nombre)
  | "walk_share_opened"                         // Lot CLE5b2a : ouverture de « Partager une balade » (source guide ou review_thanks)
  | "walk_share_form_shown"                     // Lot BAL1 : formulaire de balade affiché (metadata.source : recompenses, guide, garde, correction)
  | "walk_shared"                               // Lot CLE5b2a : balade envoyée en relecture
  | "walk_thanked"                              // Lot CLE5b2a : « Merci pour la balade »
  | "fiche2_conversation_opened"                // Lot FICHE2 : « Relire mon message », « Écrire à {prénom} » (metadata.state)
  | "fiche2_application_withdrawn"              // Lot FICHE2 : candidature retirée depuis la fiche
  | "fiche2_guide_opened"                       // Lot FICHE2 : « Ouvrir le guide » de « Avant la garde »
  | "fiche2_guide_requested"                    // Lot FICHE2 : « Demander le guide à {prénom} » envoyé
  | "fiche2_nearby_clicked"                     // Lot FICHE2 : garde proche après une candidature close
  | "walk_block_clicked"                        // Lot CLE5b2b : bloc balades d'une page ville ou d'un article
  | "coin_block_clicked"                        // Lot CLE6 : bloc « Le coin » (guide, page ville, tableau de bord)
  | "season_card_clicked"                      // Lot SAIS2 : carte de saison « Cet hiver » de l'espace membre
  | "keys_chip_clicked"                         // Lot CLE8 : pastille « Mes clés » de l'en-tête
  | "keys_band_clicked"                         // Lot CLE8 : bandeau carnet du tableau de bord
  | "dashboard_aussi_clicked"                   // Lot LIS2 : ligne « Aussi pour vous » du tableau de bord (allure pinceau)
  | "sidebar_menu_clicked"                      // Lot NAV1 : entrée du menu de l'ordinateur (et du compte, « compte:… »)
  | "public_nav_clicked"                        // Lot BARRE1 : lien de la barre publique ou de son menu (to, place, from, member)
  | "public_footer_clicked"                     // Lot PIED2 : lien du pied de page public (to, group, member)
  | "public_menu_opened"                        // Lot BARRE1 : ouverture du menu public au téléphone (from, member)
  | "look_menu_clicked"                         // Lot LIS3 : entrée du menu du téléphone (allure pinceau)
  | "application_letter_opened"                 // Lot POST2 : fenêtre « le gardien écrit » ouverte (sit_id, phone, resumed)
  | "application_letter_nudged"                 // Lot POST2 : envoi demandé sans un mot, invitation affichée
  | "application_letter_sent"                   // Lot POST2 : candidature partie (note_length, answers, alma)
  | "application_note_reworked"                 // Lot POST2 : relecture demandée à Alma (écrit par la fonction)
  | "application_note_choice"                   // Lot POST2 : version gardée après relecture (choice : alma, mine)
  | "application_idea_added"                    // Lot LIS8 : phrase ajoutée au mot de candidature au téléphone
  // Alma Pass 2 Tour 3 : empty search + notif summary ---------------------
  | "alma_empty_search_bubble_seen"             // Bulle empty search affichée (restrictive_filter, radius, zone_mode)
  | "alma_empty_search_action_clicked"          // Action empty search cliquée (action_id, restrictive_filter?, zone_mode, is_visitor)
  | "alma_whisper_card_clicked"                 // Lot A6 : carte Alma d'un profil public cliquée (is_visitor, surface, action)
  | "owner_publish_cta_clicked"                 // Lot A6 : bouton « Publier mon annonce de garde » (source)
  | "alma_notif_summary_seen"                   // Résumé notifs affiché (unread, applications, messages, social)
  | "alma_notif_urgent_filter_clicked"          // Filtre "3 urgentes" cliqué (audience)
  // Alma Pass 4 : narratrice cross-page ------------------------------------
  | "alma_moment_shown"                         // Lot A7 : bulle d'un moment ou d'un passage de stade (rule_key, kind, stage)
  | "alma_moment_clicked"                       // Lot A7 : bouton de la bulle de moment (rule_key, kind, href)
  | "alma_whisper_emitted"                      // Whisper narratif affiché (whisper_type, surface, priority)
  | "alma_whisper_dismissed"                    // Whisper fermé (whisper_type, reason)
  | "alma_whisper_action_clicked"               // Action d'un whisper cliquée (whisper_type, action_id)
  | "alma_whisper_reply_clicked"                // Lot ALMA4 : puce de réponse sous un aperçu (chip, fact_id, fact_type, surface)
 | "alma_frequency_changed"                    // Slider fréquence Alma modifié (from, to)
 | "alma_blacklisted_type"                     // Whisper type blacklisté 30j après 3 dismiss (whisper_type)
 // Pass 3, republish + welcome cross-canal ----------------------------------
 | "alma_republish_bubble_seen"                // Bandeau Alma republication affiché (sit_id)
 | "alma_republish_mode_selected"              // Mode choisi dans la modale republish (mode: copy|adapt, sit_id)
 | "alma_republish_published"                  // Nouvelle annonce publiée à partir d'une republication (original_sit_id, new_sit_id, mode)
 | "alma_republish_adapted"                    // Champs réécrits par Alma en mode adapt (source_sit_id)
  | "alma_welcome_email_sent"                   // Welcome email post-signup signé Alma envoyé
  | "alma_dashboard_first_meeting_seen"         // Dashboard ouvert avec ?welcome=alma (first meeting)
  // EntraideHub Pass 3 : cycle de vie + digest hebdo + badges profil ---------
  | "mission_auto_closed"                       // Mission clôturée automatiquement (mission_id, close_reason, age_days)
  | "mission_nudge_sent"                        // Nudge envoyé (nudge_type: feedback|no_response, mission_id)
  | "mutual_aid_weekly_digest_sent"             // Digest hebdo envoyé (recipient_count)
  | "mutual_aid_weekly_digest_opened"           // Digest hebdo ouvert (pixel)
  | "mutual_aid_weekly_digest_cta_clicked"      // Clic CTA depuis digest hebdo (section, url)
  | "profile_mission_badges_seen"               // Section badges d'entraide impressée sur profil (profile_id, badges_count)
  | "next_mission_digest_card_seen"             // Carte "prochain digest mardi" affichée sur dashboard
  | "entraide_feed_chip_toggled"                // Chip filter mobile toggled (filter_types)
  | "entraide_feed_default_view"                // Vue par défaut du feed unifié mobile (une fois par session)
  | "entraide_idea_tile_clicked"                // Lot E4 : tuile « Une idée pour commencer » (tile_id, source = page d'origine ; idea, authenticated)
  | "alma_rail_action_clicked"                  // Lot E5 : lien direct de la carte Alma du tableau de bord (action_id, action, variant, href ; M1)
  | "push_send_attempted"                       // Lot M1, serveur : avant l'appel au service de push (channel, subscription_id, endpoint_host, job_id, event_kind)
  | "push_send_succeeded"                       // Lot M1, serveur : réponse 2xx du service de push (http_status, duration_ms)
  | "push_send_failed"                          // Lot M1, serveur : échec (http_status, endpoint_host, reason, duration_ms)
  | "admin_mutual_aid_dashboard_seen"           // Dashboard admin entraide affiché (1x par montage)
  | "admin_alma_dashboard_seen"                 // Dashboard admin Alma affiché (1x par montage)
  | "admin_alma_export_csv_clicked"             // Export CSV depuis dashboard admin Alma
  // Alma Pass 5, compagnon culturel -----------------------------------------
  | "alma_cultural_fact_seen"                   // Fait culturel affiché (fact_id, fact_type, surface)
  | "alma_cowrite_shown"                        // Lot ALMA2 : aide « Écrire avec Alma » à l'écran (moment)
  | "alma_cowrite_used"                         // Lot ALMA2 : brouillon d'Alma inséré (moment)
  | "alma_cowrite_sent"                         // Lot ALMA2 : texte écrit avec Alma envoyé ou publié (moment, edited)
  | "google_review_link_clicked"                // Lot ALMA3 : lien vers le formulaire d'avis Google (source)
  | "trustpilot_invite_shown"                   // Lot TRU3 : message Trustpilot de l'accueil affiché (reminder)
  | "trustpilot_invite_clicked"                 // Lot TRU3 : lien Trustpilot ouvert depuis l'accueil (source)
  | "trustpilot_invite_later"                   // Lot TRU3 : « Plus tard » dans le message de l'accueil (reminder)
  | "alma_cultural_fact_action_clicked"         // Clic action "En savoir plus" (fact_id, source_url)
  | "alma_cultural_fact_dismissed"              // Fait culturel fermé (fact_id, reason)
  | "admin_alma_cultural_facts_tab_seen"        // Onglet admin cultural facts affiché
  | "admin_alma_cultural_fact_toggled"          // Désactivation/réactivation d'un fait (fact_id, active)
  | "admin_alma_matching_diagnosis_run"         // Simulation diagnostic matching depuis admin (surface, role)

  // Alma évolution étape 1, usage_nudge + next tip ------------------------
  | "alma_next_tip_delivered"                   // Conseil "un autre" tiré (fact_id, kind, surface)
  | "alma_next_tip_empty"                       // Pool épuisé pour cette surface (surface)
  | "alma_usage_nudge_seen"                     // Usage nudge affiché (fact_id, surface, cta_action)
  | "alma_topbar_button_clicked"                // Bouton persistant Alma cliqué en topbar (surface)
  | "alma_first_meeting_cta_clicked"            // CTA principal du premier contact Alma cliqué (role, cta_action)
  | "alma_action_clicked"                       // Lot A3 : lien suivi depuis la conversation d'Alma (reason, kind, path sans paramètres, surface)
  // Funnel création d'annonce ---------------------------------------------------
  | "sits_create_step_started"                  // Étape du wizard CreateSit entamée (step)
  | "sits_create_step_completed"                // Étape terminée (step, duration_ms)
  | "sits_create_abandoned"                     // Wizard quitté sans publication (step, has_draft, exit ; étape 0 : step0_last_field, step0_draft_saved, step0_form_shown)
  | "sits_create_reopened"                      // Lot PUB2 : formulaire rouvert dans le même onglet sous 30 min après une fermeture ou un rechargement (closed_step, gap_s, navigation)
  | "sit_draft_local_copy_discarded"            // Lot PUB2 : copie locale écartée car le brouillon a changé en base depuis (reason)
  | "sits_create_preflight_blocked"             // Écran de prérequis affiché avant l'étape 0 (missing, profile_completion)
  | "sits_create_setup_shown"                   // Écran de mise en route affiché (missing)
  | "sits_create_entry_state"                   // Lot ENT1 : premier affichage du formulaire, une fois par visite (missing parmi property, city, first_name ; profile_completion)
  | "sits_create_inline_housing_saved"          // Lot ENT1 : logement créé depuis le formulaire (type)
  | "sits_create_inline_identity_saved"         // Lot ENT1 : commune ou prénom écrits depuis le formulaire (fields)
  | "sits_create_save_needs_housing"            // Lot ENT1 : clic sur « Enregistrer » sans logement
  | "sits_create_setup_completed"               // Mise en route terminée (duration_ms, filled)
  | "sits_create_setup_quit"                    // Mise en route quittée vers le tableau de bord (missing)
  | "sits_express_seen"                         // Parcours express affiché (lot N5, period)
  | "sits_express_photo_added"                  // Photo ajoutée depuis le parcours express (period)
  | "sits_express_dates_picked"                 // Dates choisies en express (period, method preset ou autres)
  | "sits_express_text_edited"                  // Texte proposé modifié en express (period)
  | "sits_express_published"                    // Annonce publiée depuis le parcours express (period)
  | "sits_express_switch_to_steps"              // Bascule de l'express vers le formulaire détaillé (period)
  | "application_submitted"                     // Candidature envoyée (source, used_alma_draft, message_length)
  | "application_sent_unedited_draft"           // Candidature envoyée avec brouillon Alma non modifié (sit_id)
  // Vague 14, tracking des sections vedettes des dashboards ---------------
  | "dashboard_star_seen"                        // Impression 1×/session d'une section vedette (surface, variant, ...)
  | "dashboard_star_cta_clicked"                 // Clic CTA principal d'une section vedette (surface, variant, ...)
  // Parcours vérification d'identité ---------------------------------------
  | "identity_section_viewed"                    // Section de vérification ouverte (status, has_document, has_selfie)
  | "identity_document_submitted"                // Pièce d'identité envoyée (step)
  | "identity_auto_check_failed"                 // Vérification automatique en échec ou refus (status, reason_kind)
  | "identity_selfie_submitted"                  // Selfie envoyé (step, status)
  | "identity_dossier_completed"                 // Document et selfie présents (status)
  | "identity_cta_clicked"                       // Arrivée depuis un point d'entrée (source)
  | "identity_file_picked"                       // Fichier choisi (kind, mime, size_kb)
  | "identity_upload_failed"                     // Échec technique (kind, stage, reason)
  | "identity_verified"                          // Vérification acceptée (channel)
  | "identity_rejected"                          // Vérification refusée (channel, reason)
  // Page /mon-secteur : atterrissage dédié des relances code postal manquant
  | "secteur_page_opened"                        // Ouverture de la page
  | "secteur_saved"                              // Secteur enregistré (postal_code, city, radius_km)
  | "secteur_abandoned"                          // Page modifiée puis quittée sans enregistrement
  | "secteur_sits_found"                         // Gardes trouvées dans le rayon (count, radius_km)
  | "avatar_compression_failed"                  // Échec définitif compression avatar, repli 512px inclus (ext, size_kb)
  // Uploads photo : échec définitif du parcours, repli dégradé inclus (ext, size_kb)
  | "member_action_refused"                     // Lot REC2 : refus de la base affiché à un membre (cible, message)
  | "sitter_gallery_upload_failed"               // Galerie gardien (SitterGallery)
  | "avatar_upload_failed"                       // Photo de profil : échec par étape (lot PHOTO5)
  | "avatar_file_selected"                       // Photo de profil : fichier reçu du sélecteur (lot PHOTO5)
  | "avatar_crop_opened"                         // Photo de profil : cadrage ouvert (lot PHOTO7, new ou recrop)
  | "avatar_saved"                               // Photo de profil : enregistrée (lot PHOTO7, surface)
  | "avatar_picker_opened"                       // Photo de profil : sélecteur ouvert (lot PHOTO5)
  | "experience_photo_upload_failed"             // Animaux gardés par le passé (StepExperience)
  | "pet_photo_upload_failed"                    // Photo animal (PetForm, usePetPhoto)
  | "message_photo_upload_failed"                // Photo envoyée en messagerie (Messages)
  | "message_thread_unavailable"                 // Lot LIEN1 : fil rattaché à un autre compte, ouvert par un lien (Messages)
  | "mission_photo_upload_failed"                // Photo de petite mission (MissionPhotoUpload)
  | "article_cover_upload_failed"                // Couverture d'article (ArticleEditor)
  | "helps_line_page_viewed"                     // Écran /ma-ligne ouvert
  | "helps_line_example_clicked"                 // Exemple cliqué sous le champ
  | "helps_line_saved"                           // Ligne enregistrée
  | "helps_line_money_shown"                     // Message argent affiché
  | "helps_line_token_expired";                  // Jeton expiré, révoqué ou invalide



interface TrackOptions {
  source?: string;
  metadata?: Record<string, any>;
  /**
   * "beacon" : envoi survivant à la fermeture de page (sortie réelle).
   * Défaut : envoi standard via le client, non bloquant.
   */
  transport?: "default" | "beacon";
  /** Ligne sans identifiant de membre (mesures techniques, lot P2b). */
  anonymous?: boolean;
}

/**
 * Enrichit les métadonnées avec le contexte d'appareil dérivé.
 * La chaîne de user agent brute n'est jamais stockée, seulement les champs
 * catégoriels qui en sont déduits.
 */
let memoryVisitId: string | null = null;

/**
 * Lot HOME3 (13/11/2026) : identifiant de visite. Aléatoire, sans lien avec la
 * personne ni l'appareil. Chaque événement le porte : on peut ainsi relier un
 * clic de la home à l'inscription ou à la publication de la même visite.
 * Même règle que la source d'inscription (lot SRC1) : il s'écrit dans le
 * stockage de session de l'onglet seulement après l'accord cookies ; sans
 * accord, il vit en mémoire et s'éteint au rechargement de la page.
 */
export function getVisitId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const consented = getStoredConsent() === "granted";
    const store = consented ? getSafeSessionStorage() : null;
    if (!memoryVisitId) {
      const known = store?.getItem(VISIT_KEY);
      if (known && /^[a-z0-9]{12,32}$/.test(known)) memoryVisitId = known;
    }
    if (!memoryVisitId) {
      const bytes = new Uint8Array(12);
      crypto.getRandomValues(bytes);
      memoryVisitId = Array.from(bytes, (b) => (b % 36).toString(36)).join("") + Date.now().toString(36).slice(-4);
    }
    if (store && store.getItem(VISIT_KEY) !== memoryVisitId) store.setItem(VISIT_KEY, memoryVisitId);
    return memoryVisitId;
  } catch {
    return memoryVisitId;
  }
}
const VISIT_KEY = "g_visit";

/** Remise à zéro pour les tests. */
export function __resetVisitIdForTests(): void { memoryVisitId = null; }

function withDeviceContext(raw?: Record<string, any>): Record<string, any> | null {
  const metadata = maskPrivateMetadata(raw);
  const device = getDeviceContext();
  const visit = getVisitId();
  if (!device && !visit) return metadata ?? null;
  return { ...(metadata ?? {}), ...(device ?? {}), ...(visit ? { visit_id: visit } : {}) };
}

/**
 * Lot HOME3 : description d'un clic sur la home, pour les liens et boutons
 * restés sans événement. Section (ancre de la section parente), destination
 * et libellé court. Renvoie null hors lien et hors bouton.
 */
export function describeHomeClick(target: Element | null): { section: string; href: string | null; label: string } | null {
  const el = target?.closest?.("a, button");
  if (!el) return null;
  const section = el.closest("section[id]")?.id ?? "hors-section";
  const href = el.getAttribute("href");
  const label = (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);
  return { section, href: href ? href.split("?")[0].slice(0, 120) : null, label };
}


/**
 * Lit la session Supabase de façon purement synchrone, sans réseau ni
 * promesse : la clé de stockage du client est recalculée depuis l'URL
 * (`sb-<ref>-auth-token`) et le jeton en est extrait. Renvoie null hors
 * navigateur, sans session, ou sur donnée corrompue.
 */
function readSyncSession(): { accessToken: string; userId: string } | null {
  try {
    if (typeof window === "undefined") return null;
    const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
    if (!url) return null;
    const ref = new URL(url).hostname.split(".")[0];
    if (!ref) return null;
    const raw = getSafeLocalStorage()?.getItem(`sb-${ref}-auth-token`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const accessToken = typeof parsed?.access_token === "string" ? parsed.access_token : null;
    const userId = typeof parsed?.user?.id === "string" ? parsed.user.id : null;
    if (!accessToken || !userId) return null;
    return { accessToken, userId };
  } catch {
    return null;
  }
}

/**
 * Envoi synchrone survivant à la fermeture de page.
 * `navigator.sendBeacon` a été abandonné : mesuré en production, le service
 * REST répond 503 à ses POST (apikey en paramètre d'URL, Content-Type de
 * Blob), et toutes les balises étaient perdues. `fetch` avec
 * `keepalive: true` offre la même survie à la fermeture et renvoie 201.
 * Si une session est lisible de façon synchrone, l'événement est rattaché
 * au membre (Authorization + user_id) ; sinon il reste anonyme, avec
 * Authorization portant la clé publique. La fonction reste synchrone.
 */
export function trackEventBeacon(eventType: EventType, opts: TrackOptions = {}): boolean {
  try {
    if (typeof window === "undefined") return false;
    // Lot perf 1 : robots, navigateurs pilotés et laboratoire jamais comptés.
    if (isMeasureBlocked()) return false;
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return false;

    const session = readSyncSession();
    const endpoint = `${url}/rest/v1/analytics_events`;
    const body = JSON.stringify({
      user_id: opts.anonymous ? null : session?.userId ?? null,
      event_type: eventType,
      source: opts.source ?? null,
      metadata: withDeviceContext(opts.metadata),
    });

    void fetch(endpoint, {
      method: "POST",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        apikey: key,
        Prefer: "return=minimal",
        Authorization: `Bearer ${session?.accessToken ?? key}`,
      },
      body,
    }).catch(() => undefined);
    return true;
  } catch {
    return false;
  }
}


/**
 * Track un événement de manière non-bloquante.
 * Fonctionne aussi bien pour les visiteurs anonymes que connectés.
 */
export async function trackEvent(eventType: EventType, opts: TrackOptions = {}) {
  if (opts.transport === "beacon") {
    trackEventBeacon(eventType, opts);
    return;
  }
  if (isMeasureBlocked()) return;
  try {
    // Lot P1b : identifiant lu dans la session locale, jamais d'appel réseau
    // auth/v1/user par événement.
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user ?? null;

    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.debug("[analytics]", eventType, {
        user_id: user?.id ?? null,
        source: opts.source ?? null,
        metadata: opts.metadata ?? null,
      });
    }

    await supabase.from("analytics_events").insert({
      user_id: opts.anonymous ? null : user?.id ?? null,
      event_type: eventType,
      source: opts.source ?? null,
      metadata: withDeviceContext(opts.metadata),
    });
  } catch {
    // silencieux
  }
}

/**
 * Helper dédié aux clics sur les CTAs primaires.
 * Centralise le nom + l'emplacement pour faciliter l'analyse de funnel.
 */
export function trackCtaClick(name: string, location: string, extra?: Record<string, any>) {
  void trackEvent("cta_click", {
    source: location,
    metadata: { name, location, ...(extra ?? {}) },
  });
}

/**
 * Variante qui accepte un user_id explicite (utile juste après signup
 * quand la session n'est pas encore propagée).
 */
export async function trackEventWithUserId(
  userId: string | null,
  eventType: EventType,
  opts: TrackOptions = {}
) {
  try {
    if (!userId) return;
    if (isMeasureBlocked()) return;

    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.debug("[analytics]", eventType, {
        user_id: userId,
        source: opts.source ?? null,
        metadata: opts.metadata ?? null,
      });
    }

    await supabase.from("analytics_events").insert({
      user_id: userId,
      event_type: eventType,
      source: opts.source ?? null,
      metadata: withDeviceContext(opts.metadata),
    });
  } catch {
    // silencieux
  }
}

/**
 * Émet `first_action` une seule fois par utilisateur (déduplication via localStorage).
 * À appeler après une vraie 1ère action métier : création d'annonce, candidature,
 * 1er message, création mission d'entraide, etc.
 */
export async function trackFirstAction(
  kind: "sit_created" | "application_sent" | "message_sent" | "mission_created",
  extraMetadata: Record<string, any> = {}
) {
  try {
    const user = (await supabase.auth.getSession()).data.session?.user ?? null; // P1b : session locale
    if (!user?.id) return;
    const flagKey = `first_action_tracked_${user.id}`;
    if (typeof window !== "undefined" && localStorage.getItem(flagKey)) return;
    if (typeof window !== "undefined") localStorage.setItem(flagKey, "1");
    await trackEventWithUserId(user.id, "first_action", {
      source: (typeof window !== "undefined" ? window.location.pathname : null) as never,
      metadata: { kind, ...extraMetadata },
    });
  } catch {
    // silencieux
  }
}

/**
 * Normalise une erreur de signup Supabase vers un code stable pour le funnel.
 */
export function mapSignupError(message: string | undefined | null): string {
  const m = (message || "").toLowerCase();
  if (m.includes("already registered") || m.includes("already been registered") || m.includes("user already")) {
    return "already_registered";
  }
  if (
    m.includes("password should be at least") ||
    m.includes("weak_password") ||
    m.includes("weak password") ||
    m.includes("password is too weak") ||
    m.includes("password is known to be weak") ||
    m.includes("pwned")
  ) {
    return "weak_password";
  }
  if (m.includes("invalid email") || m.includes("email address") && m.includes("invalid")) {
    return "invalid_email";
  }
  if (m === "timeout") {
    return "timeout";
  }
  // Lot INS-1 : second envoi dans la minute, ou trop de demandes.
  if (m.includes("for security purposes") || m.includes("rate limit") || m.includes("too many requests")) {
    return "rate_limited";
  }
  return "unknown";
}
