import { forwardRef, type AnchorHTMLAttributes } from "react";
import { trackEvent } from "@/lib/analytics";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "target" | "rel"> & {
  slug: string;
  /** Ce que la personne vient chercher : benevoles, dons, site, facebook... */
  kind: string;
  href: string;
};

const hostOf = (href: string): string | null => {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
};

/**
 * Lien vers une association, compté (lot ASSO-5a) : l'utilité de la rubrique se lit aux personnes
 * envoyées chez elles. L'envoi survit au changement de page (transport beacon).
 */
const AssociationExternalLink = forwardRef<HTMLAnchorElement, Props>(({ slug, kind, href, onClick, ...rest }, ref) => (
  <a
    ref={ref}
    {...rest}
    href={href}
    target="_blank"
    rel="noopener"
    onClick={(e) => {
      onClick?.(e);
      void trackEvent("association_link_clicked", {
        source: "association_page",
        metadata: { slug, kind, host: hostOf(href) },
        transport: "beacon",
      });
    }}
  />
));
AssociationExternalLink.displayName = "AssociationExternalLink";

export default AssociationExternalLink;
