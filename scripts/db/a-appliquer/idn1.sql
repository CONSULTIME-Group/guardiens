-- Lot IDN1 (23/12/2026, « ok go » de Jérémie) : le nom de la pièce est comparé à celui du compte, aucune pièce n'est refusée automatiquement.
-- Rejouable. Repères : idn1_controles, idn1_purge, idn1_noms.

-- 1. Ce que la personne a écrit et ce que l'outil a lu. Lecture réservée à l'équipe, une ligne par membre, effacée 30 jours après la décision.
CREATE TABLE IF NOT EXISTS public.identity_checks (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  declared_first text CHECK (char_length(declared_first) <= 80),
  declared_last text CHECK (char_length(declared_last) <= 80),
  read_first text,
  read_last text,
  read_usage text,
  document_type text,
  document_country text,
  expires_on date,
  is_complete boolean,
  is_sharp boolean,
  has_watermark boolean,
  reasons text[] NOT NULL DEFAULT '{}',
  notes text[] NOT NULL DEFAULT '{}',
  read_at timestamptz,
  checked_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.identity_checks IS 'idn1_controles : nom écrit par le membre et nom lu sur la pièce, réservés à l''équipe, effacés 30 jours après la décision';
ALTER TABLE public.identity_checks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.identity_checks FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.identity_checks TO authenticated;
GRANT ALL ON TABLE public.identity_checks TO service_role;
DROP POLICY IF EXISTS "Admins read identity checks" ON public.identity_checks;
CREATE POLICY "Admins read identity checks" ON public.identity_checks FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- 2. Un compte supprimé emporte ces noms tout de suite.
CREATE OR REPLACE FUNCTION public.drop_identity_checks_on_deletion()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
BEGIN
  DELETE FROM public.identity_checks WHERE user_id = NEW.id;
  RETURN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public.drop_identity_checks_on_deletion() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_drop_identity_checks ON public.profiles;
CREATE TRIGGER trg_drop_identity_checks AFTER UPDATE OF account_status ON public.profiles
  FOR EACH ROW WHEN (NEW.account_status = 'deleted' AND OLD.account_status IS DISTINCT FROM NEW.account_status)
  EXECUTE FUNCTION public.drop_identity_checks_on_deletion();

-- 3. Effacement des noms, 30 jours après la décision (ou après l'envoi sans décision, hors dossier en attente).
CREATE OR REPLACE FUNCTION public.purge_identity_checks(_retention_days integer DEFAULT 30)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- idn1_noms
DECLARE v_n integer;
BEGIN
  DELETE FROM public.identity_checks c USING public.profiles p
   WHERE p.id = c.user_id
     AND coalesce(p.identity_verification_status, '') NOT IN ('pending', 'needs_review')
     AND greatest(c.checked_at, (SELECT max(l.created_at) FROM public.identity_verification_logs l
                                  WHERE l.user_id = c.user_id AND l.result IN ('verified', 'rejected'))) < now() - make_interval(days => _retention_days);
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END $fn$;
REVOKE ALL ON FUNCTION public.purge_identity_checks(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_identity_checks(integer) TO service_role;

-- 4. Une pièce validée avant le journal des décisions n'était jamais effacée (un seul dossier au 23/12/2026) : la date d'envoi fait foi.
CREATE OR REPLACE FUNCTION public.list_identity_documents_to_purge(_retention_days integer DEFAULT 30)
RETURNS TABLE(user_id uuid, object_name text, decided_at timestamptz, decision text)
LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $fn$
  -- idn1_purge
  WITH last_decision AS (
    SELECT l.user_id, max(l.created_at) AS decided_at, (array_agg(l.result ORDER BY l.created_at DESC))[1] AS decision
      FROM public.identity_verification_logs l WHERE l.result IN ('verified', 'rejected') GROUP BY l.user_id
  )
  SELECT p.id, o.name, coalesce(ld.decided_at, o.created_at), coalesce(ld.decision, p.identity_verification_status)
    FROM storage.objects o
    JOIN public.profiles p ON p.id::text = (storage.foldername(o.name))[1]
    LEFT JOIN last_decision ld ON ld.user_id = p.id
   WHERE o.bucket_id = 'identity-documents'
     AND p.identity_verification_status IN ('verified', 'rejected')
     AND coalesce(ld.decided_at, o.created_at) < now() - make_interval(days => _retention_days);
$fn$;
REVOKE ALL ON FUNCTION public.list_identity_documents_to_purge(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.list_identity_documents_to_purge(integer) TO service_role;

-- 5. Politique de confidentialité, version 8 : comparaison du nom, plus aucun refus automatique.
INSERT INTO public.legal_document_versions (document, version, published_on, effective_on, requires_reaccept)
VALUES ('privacy', '8', '2026-12-23', '2026-12-23', false)
ON CONFLICT DO NOTHING;
