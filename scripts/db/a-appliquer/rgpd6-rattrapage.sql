-- Lot RGPD6, rattrapage des comptes déjà effacés. DÉFINITIF : à lancer seulement sur un accord séparé de Jérémie.
-- Attendu au 28/12/2026 : 36 comptes liés à la mesure, 6 466 lignes détachées (conservées sans identifiant).
SELECT count(*) FILTER (WHERE (r ->> 'mesure')::int > 0) AS comptes,
       sum((r ->> 'mesure')::int) AS lignes_detachees
  FROM (SELECT public.erase_account_leftovers(id) AS r FROM public.profiles WHERE account_status = 'deleted') t;
