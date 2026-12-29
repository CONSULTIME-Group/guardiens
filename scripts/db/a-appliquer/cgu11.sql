-- Lot CGU11 (27/12/2026, « Ok go » de Jérémie à 21 h 36) : CGU version 11, article 12 bis « Mise en avant des contenus ».
-- À appliquer LE JOUR DE LA PUBLICATION, avec les dates de src/config/legalVersions.ts (préavis de 30 jours, article 15.2).
-- 1. Versions au calendrier. 2. Réglage du membre. 3. Une seule règle : member_can_be_highlighted.
-- 4. L'accueil ne nomme un membre que par cette règle. 5. Une opposition retire l'annonce de la une.
-- Après avis3.sql. Rejouable. Marqueur : cgu11_mise_en_avant.
INSERT INTO public.legal_document_versions (document, version, published_on, effective_on, requires_reaccept) VALUES
  ('cgu', '11', DATE '2026-12-29', DATE '2027-01-28', true),
  ('privacy', '10', DATE '2026-12-29', DATE '2027-01-28', false)
ON CONFLICT (document, version) DO UPDATE
  SET published_on = EXCLUDED.published_on, effective_on = EXCLUDED.effective_on, requires_reaccept = EXCLUDED.requires_reaccept;

ALTER TABLE public.notification_preferences ADD COLUMN IF NOT EXISTS content_highlight boolean NOT NULL DEFAULT true;
COMMENT ON COLUMN public.notification_preferences.content_highlight IS 'cgu11_mise_en_avant : faux = le membre s''oppose à toute mise en avant de ses contenus (CGU 11, article 12 bis.6)';

-- Carte d'information du tableau de bord : numéro de la dernière version des CGU annoncée et vue.
ALTER TABLE public.notification_preferences ADD COLUMN IF NOT EXISTS legal_notice_seen text;
COMMENT ON COLUMN public.notification_preferences.legal_notice_seen IS 'cgu11_mise_en_avant : version des CGU dont l''annonce a été vue sur l''accueil membre';

-- Opposition : prend effet tout de suite, quelle que soit la version des CGU.
CREATE OR REPLACE FUNCTION public.member_opposes_highlight(p_user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT EXISTS (SELECT 1 FROM public.notification_preferences np WHERE np.user_id = p_user AND np.content_highlight IS FALSE);
$function$;

-- Mise en avant nominative : compte actif, profil visible par tous, aucune opposition,
-- et une version 11 ou suivante des CGU acceptée et en vigueur.
CREATE OR REPLACE FUNCTION public.member_can_be_highlighted(p_user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  -- cgu11_mise_en_avant
  SELECT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_user AND p.account_status = 'active')
    AND NOT public.member_opposes_highlight(p_user)
    AND NOT EXISTS (SELECT 1 FROM public.notification_preferences np WHERE np.user_id = p_user AND COALESCE(np.profile_visibility, 'all') <> 'all')
    AND EXISTS (
      SELECT 1 FROM public.legal_acceptances a
      JOIN public.legal_document_versions v ON v.document = a.document AND v.version = a.version
      WHERE a.user_id = p_user AND a.document = 'cgu' AND a.version ~ '^\d+$' AND a.version::integer >= 11
        AND v.effective_on <= (now() AT TIME ZONE 'Europe/Paris')::date
    );
$function$;
REVOKE EXECUTE ON FUNCTION public.member_opposes_highlight(uuid), public.member_can_be_highlighted(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.member_opposes_highlight(uuid), public.member_can_be_highlighted(uuid) TO service_role;

-- Forme nominative d'une garde : titre, commune et extraits propres, tous remplis ou tous vides.
ALTER TABLE public.home_review_pairs
  ADD COLUMN IF NOT EXISTS named_title text, ADD COLUMN IF NOT EXISTS named_place text,
  ADD COLUMN IF NOT EXISTS named_owner_excerpt text, ADD COLUMN IF NOT EXISTS named_sitter_excerpt text;
ALTER TABLE public.home_review_pairs DROP CONSTRAINT IF EXISTS home_review_pairs_named_complete;
ALTER TABLE public.home_review_pairs ADD CONSTRAINT home_review_pairs_named_complete CHECK (
  num_nonnulls(named_title, named_place, named_owner_excerpt, named_sitter_excerpt) IN (0, 4)
  AND char_length(COALESCE(named_title, '')) <= 60 AND char_length(COALESCE(named_place, '')) <= 60
  AND char_length(COALESCE(named_owner_excerpt, '')) <= 220 AND char_length(COALESCE(named_sitter_excerpt, '')) <= 220);

DROP FUNCTION IF EXISTS public.home_review_pairs_public();
CREATE FUNCTION public.home_review_pairs_public()
RETURNS TABLE(place text, days integer, season text, season_year integer,
  owner_text text, owner_label text, sitter_text text, sitter_label text,
  title text, owner_name text, sitter_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  -- avis2_deux_voix, avis3_accord, cgu11_mise_en_avant
  WITH shown AS (
    SELECT hp.*, s.start_date, s.end_date, op.first_name AS o_name, gp.first_name AS g_name,
      regexp_replace(o.comment, '\s+', ' ', 'g') AS o_comment, regexp_replace(g.comment, '\s+', ' ', 'g') AS g_comment,
      -- avis3_accord : un accord exprès noté vaut pour cette garde, sans attendre les CGU 11.
      hp.consent_on IS NOT NULL OR (public.member_can_be_highlighted(o.reviewer_id) AND public.member_can_be_highlighted(g.reviewer_id)) AS both_agree
    FROM public.home_review_pairs hp
    JOIN public.reviews o ON o.id = hp.owner_review_id
    JOIN public.reviews g ON g.id = hp.sitter_review_id AND g.sit_id = o.sit_id
    JOIN public.sits s ON s.id = o.sit_id AND s.user_id = o.reviewer_id
    JOIN public.profiles op ON op.id = o.reviewer_id
    JOIN public.profiles gp ON gp.id = g.reviewer_id
    WHERE g.reviewee_id = o.reviewer_id AND o.reviewee_id = g.reviewer_id
      AND o.published IS TRUE AND o.moderation_status = 'valide' AND o.moderation_hidden_at IS NULL
      AND g.published IS TRUE AND g.moderation_status = 'valide' AND g.moderation_hidden_at IS NULL
      AND op.account_status = 'active' AND gp.account_status = 'active'
      AND s.end_date > s.start_date
      AND NOT public.member_opposes_highlight(o.reviewer_id) AND NOT public.member_opposes_highlight(g.reviewer_id)
      AND NOT EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id IN (o.reviewer_id, g.reviewer_id) AND ur.role = 'admin'::public.app_role)
  ), choice AS (
    SELECT x.*, (x.both_agree AND x.named_title IS NOT NULL
        AND btrim(COALESCE(x.o_name, '')) <> '' AND btrim(COALESCE(x.g_name, '')) <> ''
        AND position(x.named_owner_excerpt IN x.o_comment) > 0 AND position(x.named_sitter_excerpt IN x.g_comment) > 0) AS named
    FROM shown x
  )
  SELECT CASE WHEN c.named THEN c.named_place ELSE c.place END,
    (c.end_date::date - c.start_date::date)::integer,
    CASE WHEN extract(month FROM c.start_date) IN (12, 1, 2) THEN 'hiver'
         WHEN extract(month FROM c.start_date) IN (3, 4, 5) THEN 'printemps'
         WHEN extract(month FROM c.start_date) IN (6, 7, 8) THEN 'ete' ELSE 'automne' END,
    extract(year FROM c.start_date)::integer,
    CASE WHEN c.named THEN c.named_owner_excerpt ELSE c.owner_excerpt END, c.owner_label,
    CASE WHEN c.named THEN c.named_sitter_excerpt ELSE c.sitter_excerpt END, c.sitter_label,
    CASE WHEN c.named THEN c.named_title END, CASE WHEN c.named THEN c.o_name END, CASE WHEN c.named THEN c.g_name END
  FROM choice c
  WHERE c.named OR (position(c.owner_excerpt IN c.o_comment) > 0 AND position(c.sitter_excerpt IN c.g_comment) > 0)
  ORDER BY c.position, c.created_at LIMIT 3;
$function$;
REVOKE EXECUTE ON FUNCTION public.home_review_pairs_public() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.home_review_pairs_public() TO anon, authenticated, service_role;

-- Avis récents (repli de l'accueil) : prénom et commune, donc réservés aux membres couverts par la règle.
CREATE OR REPLACE FUNCTION public.home_social_proof()
RETURNS TABLE(proof_type text, first_name text, city text, proof_text text, happened_at timestamp with time zone)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  -- cgu11_mise_en_avant
  WITH eligible_reviews AS (
    SELECT 'avis'::text AS proof_type, author.first_name, author.city, left(btrim(r.comment), 500) AS proof_text, r.created_at AS happened_at
    FROM public.reviews r JOIN public.profiles author ON author.id = r.reviewer_id
    WHERE r.published IS TRUE AND r.moderation_status = 'valide' AND r.moderation_hidden_at IS NULL AND btrim(COALESCE(r.comment, '')) <> ''
      AND public.member_can_be_highlighted(r.reviewer_id) AND public.member_can_be_highlighted(r.reviewee_id)
      AND NOT EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id IN (r.reviewer_id, r.reviewee_id) AND ur.role = 'admin'::public.app_role)
  ), eligible_help AS (
    SELECT 'entraide'::text AS proof_type, giver.first_name, COALESCE(giver.city, m.city) AS city, left(btrim(f.comment), 500) AS proof_text, f.created_at AS happened_at
    FROM public.mission_feedbacks f JOIN public.small_missions m ON m.id = f.mission_id JOIN public.profiles giver ON giver.id = f.giver_id
    WHERE f.positive IS TRUE AND f.public_ok IS TRUE AND f.comment_moderation = 'ok' AND btrim(COALESCE(f.comment, '')) <> ''
      AND m.close_reason = 'meetup_confirmed' AND m.moderation_hidden_at IS NULL AND m.hidden_at IS NULL
      AND public.member_can_be_highlighted(f.giver_id) AND public.member_can_be_highlighted(f.receiver_id)
      AND EXISTS (SELECT 1 FROM public.mission_feedbacks f_other WHERE f_other.mission_id = f.mission_id AND f_other.giver_id = f.receiver_id AND f_other.positive IS TRUE AND f_other.public_ok IS TRUE)
      AND NOT EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id IN (f.giver_id, f.receiver_id) AND ur.role = 'admin'::public.app_role)
  )
  SELECT proof_type, first_name, city, proof_text, happened_at
  FROM (SELECT * FROM eligible_reviews UNION ALL SELECT * FROM eligible_help) proofs
  WHERE btrim(COALESCE(first_name, '')) <> '' AND happened_at IS NOT NULL
  ORDER BY happened_at DESC LIMIT 6;
$function$;

-- À la une : un membre qui s'oppose n'est plus épinglé, et son épingle tombe au moment où il s'oppose.
CREATE OR REPLACE FUNCTION public.admin_set_home_featured(p_sit uuid, p_on boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  -- vit2_a_la_une : réservé aux admins.
  -- vit3_trois_a_la_une : trois annonces épinglées au plus.
  -- cgu11_mise_en_avant : jamais l'annonce d'un membre qui s'oppose.
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF NOT p_on THEN
    DELETE FROM public.home_featured_sit WHERE sit_id = p_sit;
    RETURN false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.sits s WHERE s.id = p_sit AND s.status = 'published') THEN
    RAISE EXCEPTION 'sit_not_published' USING ERRCODE = 'P0001';
  END IF;
  IF EXISTS (SELECT 1 FROM public.sits s WHERE s.id = p_sit AND public.member_opposes_highlight(s.user_id)) THEN
    RAISE EXCEPTION 'member_opposes_highlight' USING ERRCODE = 'P0001', HINT = 'member_opposes_highlight';
  END IF;
  DELETE FROM public.home_featured_sit f
  WHERE NOT EXISTS (
    SELECT 1 FROM public.sits s
    WHERE s.id = f.sit_id
      AND s.status = 'published'
      AND (s.end_date IS NULL OR s.end_date >= (now() AT TIME ZONE 'Europe/Paris')::date)
  );
  IF NOT EXISTS (SELECT 1 FROM public.home_featured_sit WHERE sit_id = p_sit)
     AND (SELECT count(*) FROM public.home_featured_sit) >= 3 THEN
    RAISE EXCEPTION 'featured_limit' USING ERRCODE = 'P0001', HINT = 'home_featured_limit';
  END IF;
  INSERT INTO public.home_featured_sit (sit_id, featured_by)
  VALUES (p_sit, auth.uid())
  ON CONFLICT (sit_id) DO UPDATE SET featured_at = now(), featured_by = excluded.featured_by;
  RETURN true;
END;
$function$;

CREATE OR REPLACE FUNCTION public.highlight_opposition_unpins()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  DELETE FROM public.home_featured_sit f USING public.sits s WHERE s.id = f.sit_id AND s.user_id = NEW.user_id;
  RETURN NEW;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.highlight_opposition_unpins() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS highlight_opposition_unpins ON public.notification_preferences;
CREATE TRIGGER highlight_opposition_unpins AFTER INSERT OR UPDATE OF content_highlight ON public.notification_preferences
  FOR EACH ROW WHEN (NEW.content_highlight IS FALSE) EXECUTE FUNCTION public.highlight_opposition_unpins();
