import { SOCIAL_LINKS } from "@/data/socialLinks";
// Lot P2b : constante légère, siteRoutes (22 Ko) reste hors de la page d'accueil.
import { HOME_OG_IMAGE } from "@/data/siteConstants";
import { SITE_DEFINITION } from "@/data/siteDefinition";

// Mise à jour manuelle à chaque retouche du contenu de la home.
const HOME_CONTENT_LAST_MODIFIED = "2026-12-30";

const SERVICES = [
  {
    id: "service-garde",
    name: "Garde de maison et d'animaux entre particuliers",
    description: "Un gardien habite chez le propriétaire pendant son absence et s'occupe de ses animaux (house-sitting).",
    path: "/house-sitting",
    serviceType: ["House-sitting", "Pet sitting", "Garde d'animaux à domicile", "Garde de maison", "Garde de chien", "Garde de chat"],
  },
  {
    id: "service-entraide",
    name: "Coups de main entre particuliers",
    description: "Potager, courses, trajets, bricolage : une personne décrit son besoin, les membres proches répondent.",
    path: "/petites-missions",
    serviceType: ["Entraide locale", "Coup de main"],
  },
  {
    id: "service-sorties",
    name: "Sorties entre particuliers",
    description: "Randonnées, parties de cartes, sport, marchés : des moments à plusieurs, près de chez soi.",
    path: "/sorties",
    serviceType: ["Sorties entre particuliers", "Randonnée à plusieurs", "Jeux de cartes à plusieurs"],
  },
];

const HOME_SERVICES = SERVICES.map(({ id, path, ...service }) => ({
  "@type": "Service",
  "@id": `https://guardiens.fr/#${id}`,
  ...service,
  url: `https://guardiens.fr${path}`,
  provider: { "@id": "https://guardiens.fr/#organization" },
  areaServed: { "@type": "Country", name: "France" },
}));

/**
 * JSON-LD consolidé de la page d'accueil : un seul @graph
 * (Organization, WebSite, WebPage, BreadcrumbList, Service, Person).
 * Lot HOME11 (13/12/2026) : le balisage des questions quitte l'accueil avec
 * leur bloc (Google demande des questions visibles) ; il reste sur /faq.
 * Lot IA1 (30/12/2026) : un Service par activité, chacun relié à sa page.
 */
export default function HomeJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": "https://guardiens.fr/#organization",
              name: "Guardiens",
              alternateName: ["Guardiens.fr", "House-sitting Guardiens"],
              url: "https://guardiens.fr",
              logo: {
                "@type": "ImageObject",
                url: "https://guardiens.fr/icons/icon-512.png",
                width: 512,
                height: 512,
              },
              description: SITE_DEFINITION,
              areaServed: { "@type": "Country", name: "France" },
              knowsAbout: [
                "House-sitting",
                "Pet-sitting",
                "Garde d'animaux à domicile",
                "Garde de maison",
                "Garde de jardin pendant une absence",
                "Garde de chien",
                "Garde de chat",
                "Entraide entre particuliers",
                "Sorties, randonnées et jeux de cartes entre particuliers",
                "Balades avec un chien",
                "Bénévolat dans les associations",
                "Score d'affinité entre propriétaires et gardiens",
                "Guides de race et de ville",
                "Chantiers participatifs entre particuliers",
              ],
              slogan: "Près de chez vous, il y a toujours quelqu'un.",
              foundingDate: "2026-05-13",
              identifier: {
                "@type": "PropertyValue",
                propertyID: "SIRET",
                value: "894 864 040 00015",
              },
              founder: [
                { "@id": "https://guardiens.fr/#founder-jeremie" },
                { "@id": "https://guardiens.fr/#founder-elisa" },
              ],
              address: {
                "@type": "PostalAddress",
                streetAddress: "22 rue Juiverie",
                postalCode: "69005",
                addressLocality: "Lyon",
                addressCountry: "FR",
              },
              email: "contact@guardiens.fr",
              sameAs: [
                ...SOCIAL_LINKS.map((s) => s.url),
                "https://maps.app.goo.gl/wBCoMpnyRu8GbrTV7",
              ],

            },
            {
              "@type": "WebSite",
              "@id": "https://guardiens.fr/#website",
              name: "Guardiens",
              url: "https://guardiens.fr",
              inLanguage: "fr-FR",
              publisher: { "@id": "https://guardiens.fr/#organization" },
            },
            {
              "@type": "WebPage",
              "@id": "https://guardiens.fr/#webpage",
              url: "https://guardiens.fr/",
              name: "Garde de maison et d'animaux, entraide et sorties | Guardiens",
              description:
                "Faites garder maison et animaux par un gardien proche, rendez-vous service, sortez ensemble, partout en France. Guardiens est gratuit.",
              inLanguage: "fr-FR",
              isPartOf: { "@id": "https://guardiens.fr/#website" },
              about: { "@id": "https://guardiens.fr/#organization" },
              primaryImageOfPage: {
                "@type": "ImageObject",
                url: HOME_OG_IMAGE,
              },
              dateModified: HOME_CONTENT_LAST_MODIFIED,
              mainEntity: HOME_SERVICES.map((service) => ({ "@id": service["@id"] })),
            },
            {
              "@type": "BreadcrumbList",
              "@id": "https://guardiens.fr/#breadcrumb",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Accueil",
                  item: "https://guardiens.fr/",
                },
              ],
            },
            ...HOME_SERVICES,
            {
              "@type": "Person",
              "@id": "https://guardiens.fr/#founder-jeremie",
              name: "Jérémie Martinot",
              jobTitle: "Cofondateur",
              worksFor: { "@id": "https://guardiens.fr/#organization" },
              url: "https://guardiens.fr/a-propos",
              sameAs: ["https://www.linkedin.com/in/jeremiemartinot"],
            },
            {
              "@type": "Person",
              "@id": "https://guardiens.fr/#founder-elisa",
              name: "Elisa",
              jobTitle: "Cofondatrice",
              worksFor: { "@id": "https://guardiens.fr/#organization" },
              url: "https://guardiens.fr/a-propos",
            },
          ],
        }),
      }}
    />
  );
}

