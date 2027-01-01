import { Link } from "@/lib/router-compat";
import { INSURANCE_GUIDE_PATH } from "@/lib/insurance";
import tasse from "@/assets/aquarelles/tasse-384.webp";

/**
 * Bloc de réassurance affiché en bas de la fiche annonce, identique pour
 * propriétaire et gardien. Lot ASSUR2 : avant, au moment des clés, et côté assurance.
 */
const SitFooterReassurance = () => (
  <section aria-labelledby="sit-reassurance" className="mt-8 grid items-center gap-3 rounded-2xl border border-border bg-card p-5 sm:grid-cols-[110px_1fr] sm:gap-6">
    <img src={tasse} alt="" width={110} height={110} loading="lazy" decoding="async" className="h-24 w-24 object-contain sm:h-[110px] sm:w-[110px]" />
    <div>
      <h2 id="sit-reassurance" className="m-0 font-heading text-[20px] font-semibold leading-tight">Partir l'esprit tranquille</h2>
      <ul className="m-0 mt-2 list-none space-y-2 p-0 text-[16px] leading-normal text-foreground/80">
        <li><strong className="font-semibold text-foreground">Avant :</strong> le profil, les avis, l'identité vérifiée quand le membre l'a demandée.</li>
        <li><strong className="font-semibold text-foreground">Au moment des clés :</strong> un accord de garde prêt à remplir.</li>
        <li><strong className="font-semibold text-foreground">Et côté assurance :</strong>{" "}
          <Link to={INSURANCE_GUIDE_PATH} className="text-primary underline underline-offset-4">ce que votre contrat prévoit souvent déjà</Link></li>
      </ul>
    </div>
  </section>
);

export default SitFooterReassurance;
