/**
 * Lot ENQ1c (22/12/2026) : point de montage de l'enquête, à la racine du site,
 * pour un membre connecté. Le fichier de l'enquête se charge une fois la page
 * affichée, et seulement jusqu'à la clôture. Un échec de chargement ne fait
 * jamais tomber la page.
 */
import { Suspense, lazy, useEffect, useState } from "react";
import { useLocation } from "@/lib/router-compat";
import { surveyIsOpen, surveyRoute, surveySettled } from "@/lib/surveyRules";
import { setSurveyGate, useSurveyGate } from "@/lib/surveyGate";

function SurveyUnavailable() {
  useEffect(() => { setSurveyGate({ active: false }); }, []);
  return null;
}

const MemberSurvey = lazy(() => import("./MemberSurvey").catch(() => ({ default: SurveyUnavailable as never })));

/** Temps libre du navigateur, 2 s au plus. */
function whenIdle(run: () => void): void {
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(run, { timeout: 2000 });
  else window.setTimeout(run, 2000);
}

const release = (active: boolean) => setSurveyGate({ active });

export default function MemberSurveyMount() {
  const { pathname, search } = useLocation();
  const { onboarding } = useSurveyGate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    // Les autres fenêtres attendent dès maintenant que l'enquête ait décidé.
    if (surveyIsOpen() && surveyRoute(pathname, search) && !surveySettled()) release(true);
    whenIdle(() => { if (alive) setReady(true); });
    return () => { alive = false; release(false); };
    // Une seule fois par connexion : MemberSurvey tient ensuite le relais à jour.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!ready || !surveyIsOpen()) return null;
  return (
    <Suspense fallback={null}>
      <MemberSurvey paused={onboarding} onActiveChange={release} />
    </Suspense>
  );
}
