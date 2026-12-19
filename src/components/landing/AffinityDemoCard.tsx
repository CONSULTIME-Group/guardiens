import { useRef } from "react";
import { Link } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/react";
import { CheckCircle2, MinusCircle } from "lucide-react";
import { useAffinityDemo } from "@/hooks/useAffinityDemo";
import { useImpressionOnce } from "@/hooks/useImpressionOnce";
import { trackEvent } from "@/lib/analytics";

/**
 * Preuve visuelle du score d'affinité (exemple illustratif, liste de
 * critères pondérés, lien vers l'explication complète). Extrait de
 * l'ancienne section AffinityScoreShowcase, supprimée le 06/09/2026 car
 * elle répétait la carte 01 de ConfianceSection. Depuis le lot HOME8
 * (13/11/2026) le bloc vit dans ChoisirSection et porte l'ancre "#matching" :
 * texte à gauche, carte à droite à partir de 768 px.
 */
export default function AffinityDemoCard() {
  const { t } = useTranslation();
  const demo = useAffinityDemo();
  const ref = useRef<HTMLDivElement>(null);
  useImpressionOnce(ref, "affinity_showcase", () => {
    void trackEvent("affinity_showcase_seen");
  });

  const bullets = [
    t("landing.affinity.bullet1"),
    t("landing.affinity.bullet2"),
    t("landing.affinity.bullet3"),
  ];

  return (
    <div id="matching" ref={ref} className="scroll-mt-24 mt-8 md:mt-12 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-start md:gap-12">
      <div>
        <ul className="grid grid-cols-1 gap-3 md:gap-4 md:text-lg">
          {bullets.map((b, i) => (
            <li key={i} className="flex gap-3 text-foreground/85">
              <CheckCircle2 className="w-5 h-5 mt-0.5 text-primary shrink-0" aria-hidden="true" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5">
          <Link
            to="/a-propos#affinite"
            onClick={() =>
              void trackEvent("affinity_showcase_cta_clicked", {
                metadata: { destination: "/a-propos#affinite" },
              })
            }
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-3 border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors font-body text-sm"
          >
            {t("landing.affinity.cta")}
          </Link>
        </div>
      </div>

      <div className="mt-7 w-full rounded-2xl border border-border bg-card p-6 shadow-sm md:mt-0 md:p-8">
        <div className="flex items-center justify-between mb-4">
          <span className="font-body text-xs uppercase tracking-widest text-foreground/75">
            {t("landing.affinity.demo_label")}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-3 py-1 font-body text-sm font-semibold tabular-nums">
            {demo.score}&nbsp;% · {demo.matchedCount}/{demo.totalCount}
          </span>
        </div>
        <div className="flex items-center gap-3 mb-6 text-sm text-foreground/70">
          <span className="font-semibold text-foreground">{demo.ownerName}</span>
          <span aria-hidden="true">↔</span>
          <span className="font-semibold text-foreground">{demo.sitterName}</span>
        </div>
        <ul className="space-y-2.5">
          {demo.breakdown.map((b) => (
            <li key={b.criterion} className="flex items-start gap-3 text-sm">
              {b.matched ? (
                <CheckCircle2 className="w-4 h-4 mt-0.5 text-primary shrink-0" aria-hidden="true" />
              ) : (
                <MinusCircle className="w-4 h-4 mt-0.5 text-foreground/30 shrink-0" aria-hidden="true" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span className={b.matched ? "text-foreground" : "text-foreground/70"}>{b.criterion}</span>
                  <span className="text-[13px] text-foreground/70 tabular-nums shrink-0">{b.weight}&nbsp;%</span>
                </div>
                <div className="text-[13px] text-foreground/70">{b.note}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
