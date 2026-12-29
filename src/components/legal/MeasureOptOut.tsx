import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { isMeasureOptedOut, setMeasureOptOut } from "@/lib/measureOptOut";

/** Lot RGPD6 : couper la mesure interne depuis ce navigateur. */
const MeasureOptOut = () => {
  const [measured, setMeasured] = useState(true);
  const [failed, setFailed] = useState(false);
  useEffect(() => setMeasured(!isMeasureOptedOut()), []);

  const change = (next: boolean) => {
    const optedOut = setMeasureOptOut(!next);
    setMeasured(!optedOut);
    setFailed(optedOut === next);
  };

  return (
    <div className="not-prose my-4">
      <label htmlFor="mesure-interne" className="flex min-h-11 cursor-pointer items-center justify-between gap-4 text-foreground">
        <span className="font-medium">Compter mes visites sur Guardiens</span>
        <Switch id="mesure-interne" checked={measured} onCheckedChange={change} />
      </label>
      <p role="status" className="text-sm text-muted-foreground">
        {failed
          ? "Votre navigateur a refusé d'enregistrer ce choix. Écrivez-nous à contact@guardiens.fr."
          : measured
            ? "La mesure interne est active sur ce navigateur."
            : "C'est noté : vos visites depuis ce navigateur ne sont plus comptées."}
      </p>
    </div>
  );
};

export default MeasureOptOut;
