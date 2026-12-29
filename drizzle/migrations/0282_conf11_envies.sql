-- Politique de confidentialité 11 : article 3.11, réponses à la lettre « Qu'est-ce qui vous ferait envie ? » (lot ENV1).
-- « Go » de Jérémie le 29/12/2026 à 13 h 29. Information complétée, effet à la publication de la nuit du 30/12.
-- Même date que src/config/legalVersions.ts. Rejouable. Marqueur : conf11_envies.
INSERT INTO public.legal_document_versions (document, version, published_on, effective_on, requires_reaccept) VALUES
  ('privacy', '11', DATE '2026-12-30', DATE '2026-12-30', false)
ON CONFLICT (document, version) DO UPDATE
  SET published_on = EXCLUDED.published_on, effective_on = EXCLUDED.effective_on, requires_reaccept = EXCLUDED.requires_reaccept;
