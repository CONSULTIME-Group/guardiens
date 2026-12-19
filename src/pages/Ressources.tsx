import { useMemo } from "react";
import { Link, useSearchParams } from "@/lib/router-compat";
import PageMeta from "@/components/PageMeta";
import { SITE_URL } from "@/lib/seo";
import { trackEvent } from "@/lib/analytics";
import {
  visibleRessources,
  RESSOURCE_UNIVERS,
  ressourceHref,
  ressourcesJsonLd,
  type Ressource,
  type RessourceUnivers,
} from "@/data/ressources";
import { breedGuideHref, breedGuideList } from "@/data/breedGuides";
import { breedFicheHref } from "@/data/breedLinks";

/**
 * Lot RES6 (29/11/2026) : bibliothèque des modèles et documents à télécharger.
 * Catalogue figé dans src/data/ressources.ts (rendu identique pour les robots),
 * une section par univers, un filtre porté par l'adresse (?univers=).
 */

export const RESSOURCES_TITLE = "Modèles et documents gratuits à télécharger";
const META_TITLE = "Modèles gratuits à télécharger : garde, entraide, jeux | Guardiens";
const META_DESCRIPTION =
  "Accord de garde, livret de la maison, fiche animal, carnet du gardien, affichette d'entraide, charte de chantier et feuilles de score : des modèles Word et PDF gratuits, sans inscription.";

function RessourceCard({ r }: { r: Ressource }) {
  return (
    <li className="flex flex-col rounded-2xl border border-border bg-card p-4 sm:p-5" data-testid="ressource-card">
      <div className="flex items-start gap-3">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary"
          aria-hidden="true"
        >
          {r.format}
        </span>
        <div className="min-w-0">
          <h3 className="font-semibold leading-snug text-foreground">{r.title}</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {r.format}, {r.pages} {r.pages > 1 ? "pages" : "page"} · Gratuit, sans inscription
          </p>
        </div>
      </div>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-foreground/80">{r.description}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <a
          href={ressourceHref(r)}
          download
          data-download-file={r.file}
          onClick={() =>
            trackEvent("download_clicked", {
              source: "ressources",
              metadata: { file: r.file, univers: r.univers },
            })
          }
          className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Télécharger
        </a>
        <Link
          to={`/actualites/${r.articleSlug}`}
          className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Lire le guide : {r.articleTitle}
        </Link>
      </div>
    </li>
  );
}

export default function Ressources() {
  const [params, setParams] = useSearchParams();
  const raw = params.get("univers");
  const active = RESSOURCE_UNIVERS.some((u) => u.key === raw) ? (raw as RessourceUnivers) : null;

  const list = useMemo(() => visibleRessources(), []);
  const sections = useMemo(
    () =>
      RESSOURCE_UNIVERS.filter((u) => !active || u.key === active).map((u) => ({
        ...u,
        items: list.filter((r) => r.univers === u.key),
      })),
    [active, list],
  );

  const choose = (key: RessourceUnivers | null) => {
    const next = new URLSearchParams(params);
    if (key) next.set("univers", key);
    else next.delete("univers");
    setParams(next, { replace: true });
  };

  return (
    <div className="bg-background">
      <PageMeta
        title={META_TITLE}
        description={META_DESCRIPTION}
        path="/ressources"
        canonical={`${SITE_URL}/ressources`}
        jsonLd={ressourcesJsonLd(SITE_URL, list)}
      />

      <div className="container mx-auto max-w-5xl min-w-0 px-4 py-6 md:py-10">
        <header className="mb-6 md:mb-8">
          <h1 className="font-heading text-2xl font-bold md:text-4xl">{RESSOURCES_TITLE}</h1>
          <p className="mt-3 max-w-3xl text-base text-muted-foreground md:text-lg">
            Des modèles Word à remplir et des PDF à imprimer, pour préparer une garde, la vivre, demander un coup de
            main, organiser un chantier ou une soirée jeux. Chaque document est gratuit, sans inscription, et s'appuie
            sur un guide qui explique comment s'en servir.
          </p>
        </header>

        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Univers">
          {[{ key: null as RessourceUnivers | null, label: "Tout" }, ...RESSOURCE_UNIVERS].map((u) => {
            const on = active === u.key;
            return (
              <button
                key={u.label}
                type="button"
                aria-pressed={on}
                onClick={() => choose(u.key)}
                className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${
                  on
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted/40"
                }`}
              >
                {u.label}
              </button>
            );
          })}
        </div>

        {sections.map((s) => (
          <section key={s.key} className="mb-10" aria-labelledby={`univers-${s.key}`} data-testid="ressources-section">
            <h2 id={`univers-${s.key}`} className="font-heading text-xl font-bold md:text-2xl">
              {s.label}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground md:text-base">{s.intro}</p>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {s.items.map((r) => (
                <RessourceCard key={r.file} r={r} />
              ))}
            </ul>
          </section>
        ))}

        {!active && (
          <section className="mb-10" aria-labelledby="guides-races" data-testid="ressources-guides-races">
            <h2 id="guides-races" className="font-heading text-xl font-bold md:text-2xl">
              Guides par race
            </h2>
            <p className="mt-1 text-sm text-muted-foreground md:text-base">
              Un PDF de 4 pages par race : des conseils pour l'adopter, le nourrir et le soigner, une fiche propriétaire
              à remplir et une fiche gardien avec carnet de bord.
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {breedGuideList().map((g) => (
                <li
                  key={g.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3"
                  data-testid="guide-race-item"
                >
                  <Link
                    to={breedFicheHref({ species: g.species, breed: g.breed })}
                    className="min-w-0 truncate text-sm font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {g.name}
                  </Link>
                  <a
                    href={breedGuideHref(g.guide)}
                    download
                    data-download-file={g.guide.file}
                    aria-label={`Télécharger le guide ${g.guide.label}`}
                    onClick={() =>
                      trackEvent("download_clicked", { source: "ressources", metadata: { file: g.guide.file, univers: "races" } })
                    }
                    className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-primary px-4 text-sm font-semibold text-primary hover:bg-primary/5"
                  >
                    PDF
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm">
              <Link to="/races" className="font-medium text-primary underline-offset-4 hover:underline">
                Toutes les fiches de race
              </Link>
            </p>
          </section>
        )}

        <section className="rounded-2xl bg-primary/5 p-5 md:p-6">
          <h2 className="font-heading text-lg font-bold md:text-xl">Pour la suite, sur Guardiens</h2>
          <p className="mt-2 text-sm text-foreground/80 md:text-base">
            Guardiens est gratuit. Vous partez bientôt ? Publiez votre annonce, les gardiens proches de chez vous la
            reçoivent par email. Une envie de jouer ou un coup de main à donner ? Les membres près de chez vous vous
            attendent.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/sits/create"
              className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Publier une annonce de garde
            </Link>
            <Link
              to="/sorties/proposer"
              className="inline-flex min-h-11 items-center rounded-full border border-primary px-5 text-sm font-semibold text-primary hover:bg-primary/5"
            >
              Proposer une soirée jeux
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
