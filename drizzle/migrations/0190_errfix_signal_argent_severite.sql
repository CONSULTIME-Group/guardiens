-- Lot ERRFIX du 30/11/2026 : le déclencheur qui signale un vocabulaire d'argent
-- ambigu dans un besoin d'entraide écrivait la sévérité « medium », absente de
-- la contrainte admin_signals_severity_check (critical, warning, info). Toute
-- modification d'un besoin dont le texte contient « prix », « tarif », « frais
-- de »... échouait en 400 (23514) côté membre. La sévérité passe à « warning ».
-- Repère : errfix_signal_argent_severite.
CREATE OR REPLACE FUNCTION public.flag_money_wording_on_mission()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  -- errfix_signal_argent_severite
  -- Vocabulaire ambigu : legitime dans une negation ("aucune remuneration"),
  -- suspect autrement. On ne bloque pas, on signale a la moderation.
  c_money_soft text := '(rémunér|remuner|\ysalaire|honoraire|\ytarif|\ycash\y|rembours|\yfrais\s+(de|d''|kilom)|dédommag|dedommag|défraiement|indemnis|indemnit|\yprix\y|\yfacture)';
  v_texte text;
  v_mots text;
BEGIN
  v_texte := coalesce(NEW.title, '') || ' ' || coalesce(NEW.description, '') || ' ' || coalesce(NEW.exchange_offer, '');
  IF v_texte ~* c_money_soft THEN
    SELECT string_agg(DISTINCT lower(x[1]), ', ') INTO v_mots
      FROM regexp_matches(v_texte, c_money_soft, 'gi') x;
    INSERT INTO public.admin_signals (signal_type, severity, entity_type, entity_id, metadata)
    VALUES ('money_wording_mission', 'warning', 'small_mission', NEW.id,
            jsonb_build_object('title', NEW.title, 'city', NEW.city, 'termes', v_mots));
  END IF;
  RETURN NEW;
END;
$function$;
