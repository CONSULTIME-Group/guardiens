-- Lot ERRFIX (13/12/2026, dossier de /admin/errors, « ok go » de Jérémie) :
-- admin_analytics_role_breakdown (page Trafic) lit les événements d'une période
-- par l'index created_at puis écarte presque toutes les lignes sur le rôle
-- (7 jours : 16 000 lignes lues, 415 gardées, 1,2 s à chaud, 17,8 s pendant la
-- saturation du 13/12). L'index partiel ne contient que les événements qui
-- portent un rôle : lecture d'index seule, même expression que la fonction.
-- En production, à créer avant en CONCURRENTLY (hors transaction), à une heure
-- creuse, une fois l'instance stable ; IF NOT EXISTS le laisse ici sans effet.
CREATE INDEX IF NOT EXISTS analytics_events_role_created_idx
  ON public.analytics_events (created_at, (metadata ->> 'role'), event_type)
  WHERE (metadata ->> 'role') IN ('owner', 'sitter', 'both');
