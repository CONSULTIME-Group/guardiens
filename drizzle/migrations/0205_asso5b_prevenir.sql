-- Lot ASSO-5b : donner de son temps à une association, toutes les causes, et case « Prévenez-moi par email ».
-- Rejouable. Marqueur : asso5b_prevenir.
-- Aucune réponse existante n'est réécrite. La case email est vide pour tout le monde au départ.
ALTER TABLE public.volunteer_availability
  ADD COLUMN IF NOT EXISTS causes text[],
  ADD COLUMN IF NOT EXISTS notify_email boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS notify_consented_at timestamptz,
  ADD COLUMN IF NOT EXISTS notify_text_version text;

COMMENT ON COLUMN public.volunteer_availability.causes IS 'Causes choisies. NULL : réponse d''avant le lot ASSO-5b, qui ne parlait que des animaux.';
COMMENT ON COLUMN public.volunteer_availability.notify_consented_at IS 'Date de l''accord aux emails, posée par la base.';

-- La base date l'accord : ni le navigateur ni une mise à jour voisine ne la choisit.
CREATE OR REPLACE FUNCTION public.volunteer_notify_consent()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public', 'pg_temp' AS $fn$
BEGIN
  -- asso5b_prevenir
  IF NOT NEW.available THEN NEW.notify_email := false; END IF;
  IF NOT NEW.notify_email THEN
    NEW.notify_consented_at := NULL;
    NEW.notify_text_version := NULL;
  ELSIF NEW.notify_text_version IS NULL THEN
    RAISE EXCEPTION 'asso5b_prevenir: accord sans version du texte';
  ELSIF TG_OP = 'UPDATE' AND OLD.notify_email AND OLD.notify_text_version = NEW.notify_text_version THEN
    NEW.notify_consented_at := OLD.notify_consented_at;
  ELSE
    NEW.notify_consented_at := now();
  END IF;
  RETURN NEW;
END $fn$;
REVOKE ALL ON FUNCTION public.volunteer_notify_consent() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_volunteer_notify_consent ON public.volunteer_availability;
CREATE TRIGGER trg_volunteer_notify_consent BEFORE INSERT OR UPDATE ON public.volunteer_availability
  FOR EACH ROW EXECUTE FUNCTION public.volunteer_notify_consent();

-- Politique de confidentialité 14, même date que src/config/legalVersions.ts.
INSERT INTO public.legal_document_versions (document, version, published_on, effective_on, requires_reaccept) VALUES
  ('privacy', '14', DATE '2027-01-02', DATE '2027-01-02', false)
ON CONFLICT (document, version) DO UPDATE
  SET published_on = EXCLUDED.published_on, effective_on = EXCLUDED.effective_on, requires_reaccept = EXCLUDED.requires_reaccept;
