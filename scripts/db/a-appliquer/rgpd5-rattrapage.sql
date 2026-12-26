-- Lot RGPD5, rattrapage des comptes déjà effacés. DÉFINITIF : à lancer seulement sur un accord séparé de Jérémie.
-- Attendu au 26/12/2026 : 44 comptes, 13 liens Google, 27 extraits de modération, 2 appareils notifiés.
SELECT count(*) AS comptes,
       sum((r ->> 'identities')::int) AS liens_google,
       sum((r ->> 'moderation')::int) AS extraits,
       sum((r ->> 'push')::int) AS appareils
  FROM (SELECT public.erase_account_leftovers(id) AS r FROM public.profiles WHERE account_status = 'deleted') t;
