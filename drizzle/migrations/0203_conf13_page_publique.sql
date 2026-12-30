-- Lot CONF13 : politique de confidentialité 13, ce que montre la page publique d'un membre.
-- Rejouable. Marqueur : conf13_page_publique.
-- Même date que src/config/legalVersions.ts. Information complétée, aucune acceptation demandée.
INSERT INTO public.legal_document_versions (document, version, published_on, effective_on, requires_reaccept) VALUES
  ('privacy', '13', DATE '2027-01-01', DATE '2027-01-01', false)
ON CONFLICT (document, version) DO UPDATE
  SET published_on = EXCLUDED.published_on, effective_on = EXCLUDED.effective_on, requires_reaccept = EXCLUDED.requires_reaccept;
