-- Lot DUREE1 (28/12/2026) : la durée d'un coup de main est facultative à l'écran depuis le 16/12
-- (lot DEP-E1), la base l'exigeait encore et refusait la publication. Marqueur : duree1_facultative.
-- La valeur par défaut '' part aussi : validate_small_mission la refuse.
SET LOCAL lock_timeout = '3s';

ALTER TABLE public.small_missions
  ALTER COLUMN duration_estimate DROP DEFAULT,
  ALTER COLUMN duration_estimate DROP NOT NULL;
