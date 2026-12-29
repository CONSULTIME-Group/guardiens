-- CGU 11 et politique de confidentialité 10 : effet le jour de leur publication, sans les 30 jours de préavis.
-- Décision de Jérémie du 29/12/2026 à 11 h 28, à titre exceptionnel. Les membres déjà inscrits sont engagés par leur
-- accord exprès (fenêtre d'acceptation) : member_can_be_highlighted exige toujours cette acceptation.
-- Après cgu11.sql. Rejouable. Marqueur : cgu11_effet_immediat.
UPDATE public.legal_document_versions SET effective_on = published_on
 WHERE (document, version) IN (('cgu', '11'), ('privacy', '10')) AND effective_on = DATE '2027-01-28';
