import { isSitEndDatePast, parisTodayForIndex, sitRichnessRejectionReason } from "./sitIndexability.js";
import { isAssociationIndexable } from "./associationIndexability.js";
import { isSitterProfileIndexable } from "./sitterProfileIndexability.js";
import { liveMergedBreedTarget } from "./breeds/breedFicheMerges.js";
import { isIndexableEntraideMission, isIndexableProjetMission } from "./entraideMissionIndexability.js";
import { normalizeLastmod } from "./sitemap-core.js";
import { departmentsWithPublishedCity, isOpenedDepartment } from "./departmentIndexability.js";
import { ENTRAIDE_ACTIVITY_VIEW, ENTRAIDE_CITY_CENTERS, entraideCitiesWithRecentNeed, entraideCityPath } from "./entraideCityIndexability.js";

/**
 * Lot SEO-E (25/10/2026) : pages villes d'entraide indexables, règle partagée
 * entraideCityIndexability.js (même règle que le meta robots de
 * MissionsCityPage). Vue absente (migration 0101 pas encore appliquée) :
 * les 14 villes restent comme avant le lot, avec un avertissement.
 */
export async function readEntraideCitySlugs(readAll, today = new Date()) {
  try {
    const rows = await readAll(ENTRAIDE_ACTIVITY_VIEW, ENTRAIDE_ACTIVITY_VIEW, "activity_key, latitude, longitude, created_on", "activity_key");
    const kept = entraideCitiesWithRecentNeed(rows, today);
    console.log(`[sitemap] villes d'entraide : ${kept.size} avec un besoin sur 90 jours sur ${ENTRAIDE_CITY_CENTERS.length}`);
    return ENTRAIDE_CITY_CENTERS.filter((c) => kept.has(c.slug)).map((c) => c.slug);
  } catch (e) {
    console.warn(`[sitemap] villes d'entraide : activité illisible (${e?.message ?? e}), les ${ENTRAIDE_CITY_CENTERS.length} villes restent listées`);
    return ENTRAIDE_CITY_CENTERS.map((c) => c.slug);
  }
}

export async function readWalkSitemap(readAll, today = new Date()) {
  try {
    const rows = await readAll("public_walk_sitemap", "public_walk_sitemap", "guide_slug, slug, reviewed_at", "slug");
    console.log(`[sitemap] balades : ${rows.length} fiches indexables`);
    return rows.filter((w) => w.guide_slug && w.slug).map((w) => ({
      loc: `/guides/${w.guide_slug}/balades/${w.slug}`,
      // La relecture date la dernière version publiée du texte.
      lastmod: normalizeLastmod(w.reviewed_at, today),
      changefreq: "monthly",
      priority: "0.6",
    }));
  } catch (e) {
    console.warn(`[sitemap] balades : vue illisible (${e?.message ?? e}), aucune fiche listée`);
    return [];
  }
}

/**
 * Lot PER2 (30/12/2026) : pages de sorties par ville et par activité, une fois qu'un perron y a vécu.
 * Vue vide tant que le drapeau « perrons » est éteint ; vue absente (0291 pas encore appliquée) : aucune page.
 */
export async function readPerronSitemap(readAll) {
  try {
    const rows = await readAll("public_perron_pages", "public_perron_pages", "town_slug, activity", "town_slug");
    console.log(`[sitemap] sorties : ${rows.length} pages de villes et d'activités`);
    return rows.filter((r) => r.town_slug).map((r) => ({
      loc: `/sorties/${r.town_slug}${r.activity ? `/${r.activity.replace(/_/g, "-")}` : ""}`,
      lastmod: null,
      changefreq: "weekly",
      priority: r.activity ? "0.6" : "0.7",
    }));
  } catch (e) {
    console.warn(`[sitemap] sorties : vue illisible (${e?.message ?? e}), aucune page listée`);
    return [];
  }
}

const PRIORITY_MAP = {
  guide_central: "0.9",
  ville: "0.9",
  guide_race: "0.8",
  guide_local: "0.8",
  guide_lieu: "0.8",
  vie_locale: "0.7",
  guide_pratique: "0.6",
  conseil: "0.6",
  conseil_gardien: "0.6",
  conseil_proprio: "0.6",
  saisonnier: "0.6",
  temoignage: "0.6",
  actualite: "0.6",
  thematique: "0.6",
};


const NO_RELIABLE_LASTMOD = null;

/**
 * Lot P5 (14/10/2026) : un article n'entre au sitemap que s'il est sa propre
 * canonique (canonical_url vide ou égale à son adresse). Sinon le sitemap
 * déclare une URL que la page désigne elle-même comme doublon.
 */
export function isSelfCanonicalArticle(article) {
  const canonical = (article?.canonical_url || "").trim().replace(/\/+$/, "");
  if (!canonical) return true;
  return canonical === `https://guardiens.fr/actualites/${article.slug}`;
}

export async function collectSitemapData({ readAll, fetchOrCache, maxUpdatedAtWithCount, cache = {}, today = new Date() }) {
  // Slugs volontairement exclus du sitemap (doublons/anciennes URLs).
  // NE PAS confondre avec `noindex` en base : cette liste ne concerne que des
  // contenus redondants dont l'exclusion ne peut pas se déduire d'un champ DB.
  // Toute décision d'indexation par article passe par la colonne `noindex`.
  const excludedSlugs = new Set([
    "guide-house-sitting-lyon", "guide-lieu-meilleurs-parcs-chiens-lyon",
    "pet-sitting-chambery-savoie",
    "pet-sitting-annecy-guide",
    "pet-sitting-grenoble-guide", "pet-sitting-clermont-ferrand-guide",
    "house-sitting-saint-etienne-guide", "border-collie-lyon-guide-race",
    "bouledogue-francais-lyon-guide-race", "malinois-lyon-guide-race",
    "golden-retriever-lyon-guide-race", "berger-australien-guide",
    "conseil-gardien-creer-profil-attractif-lyon", "preparer-maison-avant-vacances",
    "garde-chien-lyon-solutions",
  ]);



  // Tête des pages villes publiées, partagée par la source villes et par la
  // source départements (lot SEO1 : une ville publiée rend son département
  // indexable).
  const cityPagesHead = () => maxUpdatedAtWithCount("seo_city_pages", "updated_at", q => q.eq("published", true));

  const [articles, seoCity, guides, depts, breeds, profiles, sits, associations, entraideMissions, projetMissions] = await Promise.all([
    fetchOrCache(
      "articles_v2", cache,
      // Lot SEO-NI2 : relu à chaque génération. Poser une redirection ne touche
      // pas la table articles, une sonde sur cette table resservirait l'adresse.
      null,
      // Lot SEO-NI2 (28/12/2026) : un article redirigé (table redirects) n'est
      // plus une page. Le sitemap l'annonçait encore à Google.
      async () => {
        const [rows, redirected] = await Promise.all([
          readAll("articles", "articles", "id, slug, category, canonical_url, updated_at, published_at, content_updated_at", "id", q => q.eq("published", true).or("noindex.is.null,noindex.eq.false")),
          readAll("redirects", "redirects", "slug_from", "slug_from", q => q.eq("scope", "article")),
        ]);
        const gone = new Set(redirected.map(r => r.slug_from));
        return rows.filter(a => !gone.has(a.slug));
      },
      // Lot P5 (14/10/2026) : une URL dont la canonique pointe ailleurs
      // n'entre pas au sitemap (4 articles d'entraide consolidés).
      rows => rows.filter(a => !excludedSlugs.has(a.slug) && isSelfCanonicalArticle(a)).map(a => ({
        loc: `/actualites/${a.slug}`,
        // Lot LM2 (04/12/2026) : content_updated_at avance seulement quand le
        // texte, les metas, l'image, les liens ou l'etat d'indexation changent
        // (migration 0196), jamais sur une remise en file Prerender. Vide :
        // lastmod omis.
        lastmod: normalizeLastmod(a.content_updated_at, today),
        changefreq: "monthly",
        priority: PRIORITY_MAP[a.category] || "0.7",
      }))
    ),
    fetchOrCache(
      // Lot LM1 (12/11/2026) : clé versionnée, les entrées gardées en cache
      // sans date de contenu sont relues.
      "seo_city_pages_v2", cache,
      // Tête de cache sur les pages publiées, SANS le filtre noindex : une
      // bascule noindex met à jour updated_at puis sort la ligne de
      // l'ensemble indexable. Une tête filtrée pourrait ne pas bouger et
      // servirait un sitemap périmé (cf. scripts/lib/sitemapCache.mjs).
      // Le compteur de lignes publiées fait partie de la clé : une
      // dépublication laisse la date max intacte (cas papeete, 24/08/2026).
      cityPagesHead,
      () => readAll("seo_city_pages", "seo_city_pages", "id, slug, updated_at, content_updated_at", "id", q => q.eq("published", true).or("noindex.is.null,noindex.eq.false")),
      rows => rows.map(cp => ({
        loc: `/house-sitting/${cp.slug}`,
        // Lot LM1 : content_updated_at avance seulement quand le contenu ou
        // l'état d'indexation de la page change (migration 0142), jamais sur
        // un recalcul de compteurs. Vide : lastmod omis.
        lastmod: normalizeLastmod(cp.content_updated_at, today),
        changefreq: "weekly",
        priority: "0.8",
      }))
    ),
    fetchOrCache(
      "city_guides_v2", cache,
      () => maxUpdatedAtWithCount("city_guides", "updated_at", q => q.eq("published", true)),
      () => {
        const read = columns => readAll("city_guides", "city_guides", columns, "id", q => q.eq("published", true));
        // La construction du site lit la vraie base : avant la migration 0296, la colonne manque encore.
        return read("id, slug, updated_at, places_sourced_at, content_updated_at").catch(() => read("id, slug, updated_at, places_sourced_at"));
      },
      rows => rows.map(cg => ({
        loc: `/guides/${cg.slug}`,
        // Lots GL4 et GSIT1 : la plus récente entre la vérification des lieux et le dernier changement de contenu.
        lastmod: [cg.places_sourced_at, cg.content_updated_at].map(d => normalizeLastmod(d, today)).filter(Boolean).sort().pop() ?? null,
        changefreq: "weekly",
        priority: "0.7",
      }))
    ),
    // Lot SEO1 (19/10/2026) : une page département entre au sitemap dès sa
    // première ville publiée (règle partagée departmentIndexability.js, même
    // règle que le meta robots de DepartmentPage). Clé versionnée et composite :
    // une ville publiée ou dépubliée change aussi la clé des départements.
    fetchOrCache(
      "seo_department_pages_v3", cache,
      async () => {
        const [deptHead, cityHead] = await Promise.all([
          maxUpdatedAtWithCount("seo_department_pages", "updated_at", q => q.eq("published", true)),
          cityPagesHead(),
        ]);
        return deptHead != null && cityHead != null ? `${deptHead}#${cityHead}` : null;
      },
      async () => {
        const [pages, cities] = await Promise.all([
          readAll("seo_department_pages", "seo_department_pages", "id, slug, department, updated_at", "id", q => q.eq("published", true).or("noindex.is.null,noindex.eq.false")),
          readAll("seo_city_pages:departements", "seo_city_pages", "id, slug, department, published", "id", q => q.eq("published", true)),
        ]);
        const withCity = departmentsWithPublishedCity(cities);
        const kept = pages.filter(dp => withCity.has(dp.department) || isOpenedDepartment(dp.slug));
        console.log(`[sitemap] départements : ${kept.length} avec une ville publiée sur ${pages.length}`);
        return kept;
      },
      rows => rows.map(dp => ({
        loc: `/departement/${dp.slug}`,
        lastmod: NO_RELIABLE_LASTMOD,
        changefreq: "weekly",
        priority: "0.8",
      }))
    ),
    fetchOrCache(
      "breed_profiles", cache,
      // Sonde composite (date + nombre) : une suppression ou un renommage de
      // fiche ne change pas la date max des lignes restantes. Sans le compteur,
      // le cache resservait des URLs de races supprimées (même mécanique que
      // les pages villes le 24/08/2026).
      () => maxUpdatedAtWithCount("breed_profiles", "generated_at"),
      () => readAll("breed_profiles", "breed_profiles", "id, breed, species, generated_at", "id"),
      rows => {
        // Slug aligné avec src/lib/normalize.ts → slugify() (sinon soft-404 sur accents)
        const slugifyBreed = (s) =>
          s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .replace(/œ/g, "oe").replace(/æ/g, "ae")
            .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
        // Fiches fusionnées (doublons : jack russel, gris du gabon) exclues,
        // leur URL redirige vers la fiche conservée (BreedPage).
        return rows
          .filter(bp => !liveMergedBreedTarget(bp.species, bp.breed, rows))
          .map(bp => ({
            loc: `/races/${bp.species.toLowerCase()}-${slugifyBreed(bp.breed)}`,
            lastmod: normalizeLastmod(bp.generated_at, today),
            changefreq: "monthly",
            priority: "0.6",
          }));
      }
    ),
    // Fiches gardien `/gardiens/:id` : listées si et seulement si elles passent
    // la règle de substance partagée src/lib/sitterProfileIndexability.js
    // (bio ≥ 80 caractères ET signal de confiance), exactement la même règle
    // que celle appliquée par src/pages/PublicSitterProfile.tsx pour décider du
    // `noindex`. Toute fiche non éligible reste crawlable et rend
    // `noindex, follow` : ne pas poser de `Disallow` sur `/gardiens`, il
    // empêcherait Google de voir ce noindex, donc bloquerait la désindexation.
    // Le générateur tourne avec la clé anonyme : `profiles` est fermée par RLS,
    // on lit la vue publique `public_profiles` (exposition anonyme validée).
    fetchOrCache(
      "public_profiles", cache,
      // Aucune clé de contenu complète (bio, motivation, identité, galerie) :
      // relue à chaque build, jamais mise en cache (SEO-3).
      null,
      async () => {
        const [profiles, sitters, galleryRows] = await Promise.all([
          readAll("public_profiles", "public_profiles", "id, bio, identity_verified, role", "id", q => q.in("role", ["sitter", "both"])),
          readAll("public_sitter_profiles", "public_sitter_profiles", "user_id, motivation", "user_id"),
          // `sitter_gallery` est fermée à anon depuis août 2026 (les URLs de
          // photos ne sont jamais servies). On lit la vue publique qui
          // n'expose que le NOMBRE de photos par gardien.
          readAll("public_sitter_gallery_counts", "public_sitter_gallery_counts", "user_id, photo_count", "user_id"),
        ]);
        const motivationById = new Map(sitters.map(s => [s.user_id, s.motivation]));
        const galleryCountById = new Map(galleryRows.map(g => [g.user_id, g.photo_count || 0]));
        console.log(`[sitemap] sources profils : ${profiles.length} profils, ${sitters.length} motivations, ${galleryRows.length} galeries`);
        return profiles.map(p => ({
          ...p,
          motivation: motivationById.get(p.id) || null,
          galleryCount: galleryCountById.get(p.id) || 0,
        }));
      },
      rows => {
        const kept = rows.filter(p => isSitterProfileIndexable({
          role: p.role,
          bio: p.bio,
          motivation: p.motivation,
          identityVerified: p.identity_verified,
          galleryCount: p.galleryCount,
        }));
        console.log(`[sitemap] fiches gardien : ${kept.length} retenues sur ${rows.length}`);
        return kept.map(p => ({
          loc: `/gardiens/${p.id}`,
          // Aucune date de modification de contenu exposée : lastmod omis.
          lastmod: null,
          changefreq: "monthly",
          priority: "0.5",
        }));
      }
    ),

    // Annonces individuelles `/annonces/:id`, filtre qualité aligné avec
    // l'indexabilité côté client (PublicSitDetail) via la règle partagée
    // src/lib/sitIndexability.js : statut publié, candidatures ouvertes,
    // titre ≥10 caractères, cumul de contenu rédigé ≥200 caractères, date de
    // fin non passée (lot RCH3 : une garde terminée encore publiée sort).
    fetchOrCache(
      "public_sits", cache,
      null, // relue à chaque build (SEO-3)
      // Lot RGPD2 (09/12/2026) : end_date est fermée aux visiteurs ; la fin
      // réelle se lit par public_open_sits.has_ended (jour de Paris), les
      // textes restent lus sur les colonnes ouvertes de sits. Lire end_date
      // avec la clé publique faisait échouer le build (« permission denied
      // for table sits ») et toute publication depuis la migration 0212.
      async () => {
        const [rows, open] = await Promise.all([
          readAll("sits", "sits", "id, slug, title, updated_at, owner_message, daily_routine, specific_expectations", "id", q => q.eq("status", "published").eq("accepting_applications", true)),
          readAll("public_open_sits", "public_open_sits", "id, has_ended", "id"),
        ]);
        const ended = new Map(open.map(o => [o.id, o.has_ended === true]));
        return rows.map(s => ({ ...s, has_ended: ended.has(s.id) ? ended.get(s.id) : true }));
      },
      rows => {
        const rejected = { titre_trop_court: 0, contenu_insuffisant: 0, terminee: 0 };
        const today = parisTodayForIndex();
        const kept = rows.filter(s => {
          if (s.has_ended === true || isSitEndDatePast(s, today)) { rejected.terminee += 1; return false; }
          const reason = sitRichnessRejectionReason(s);
          if (reason) { rejected[reason] += 1; return false; }
          return true;
        });
        console.log(
          `[sitemap] annonces : ${kept.length} retenues sur ${rows.length} · recalées : ` +
          `titre trop court ${rejected.titre_trop_court}, contenu insuffisant ${rejected.contenu_insuffisant}, terminée ${rejected.terminee}`
        );
        if (kept.length === 0 && rows.length > 0) {
          console.warn("[sitemap] ATTENTION : aucune annonce retenue alors que des annonces publiées existent.");
        }
        return kept.map(s => ({
          loc: `/annonces/${s.slug || s.id}`,
          lastmod: NO_RELIABLE_LASTMOD,
          changefreq: "weekly",
          priority: "0.7",
        }));
      }
    ),

    // Fiches associations publiées : /associations/:slug
    fetchOrCache(
      // Clé versionnée : les champs enrichis (nom, accroche, ville) sont
      // apparus après la première mise en cache, la nouvelle clé force un
      // rechargement au lieu de servir des entrées incomplètes.
      "public_animal_associations_v2", cache,
      () => maxUpdatedAtWithCount("public_animal_associations", "updated_at"),
      () => readAll("public_animal_associations", "public_animal_associations", "id, slug, name, tagline, description, city, departement_name, updated_at", "id"),
      rows => rows.filter(a => isAssociationIndexable(a)).map(a => ({
        loc: `/associations/${a.slug}`,
        lastmod: NO_RELIABLE_LASTMOD,
        changefreq: "monthly",
        priority: "0.7",
        _name: a.name,
        _summary: (() => {
          const clean = (a.tagline || a.description || "").trim().replace(/\s+/g, " ");
          if (clean.length <= 140) return clean;
          const cut = clean.slice(0, 140);
          const stop = cut.lastIndexOf(" ");
          return `${(stop > 60 ? cut.slice(0, stop) : cut).replace(/[,;:.]$/, "")}…`;
        })(),
        _city: a.city,
        _dept: a.departement_name,
      }))
    ),
    fetchOrCache(
      "small_missions_entraide_v1", cache,
      null, // contenu et dates dépendent du temps : relue à chaque build
      () => readAll("public_small_missions:entraide", "public_small_missions",
        "id, slug, title, description, status, mission_type, date_needed, end_date, created_at", "id",
        q => q.eq("status", "open").not("slug", "is", null).neq("category", "projet")),
      rows => rows.filter(m => isIndexableEntraideMission(m, today)).map(m => ({
        loc: `/petites-missions/${m.slug}`,
        lastmod: null, // vue sans updated_at : omis
        changefreq: "weekly",
        priority: "0.5",
      }))
    ),
    // Projets participatifs sous /projets/{slug}. Clé d'invalidation nulle
    // volontaire : rechargement à chaque build, pour qu'un changement de
    // catégorie, de statut ou de date ne laisse jamais une ancienne URL.
    fetchOrCache(
      "small_missions_projets_v1", cache,
      null,
      () => readAll("public_small_missions:projet", "public_small_missions",
        "id, slug, description, status, category, date_needed, end_date, created_at", "id",
        q => q.eq("category", "projet").eq("status", "open").not("slug", "is", null)),
      rows => rows.filter(m => isIndexableProjetMission(m, today)).map(m => ({
        loc: `/projets/${m.slug}`,
        lastmod: null, // vue sans updated_at : omis
        changefreq: "weekly",
        priority: "0.5",
      }))
    ),
  ]);

  // Lot SEO-E : relue à chaque build (la fenêtre de 90 jours dépend du jour).
  const entraideCities = (await readEntraideCitySlugs(readAll, today)).map((slug) => ({
    loc: entraideCityPath(slug),
    lastmod: null,
    changefreq: "weekly",
    priority: "0.7",
  }));

  // Lot CLE5b2b (09/12/2026) : fiches de balade indexables (300 signes et une
  // photo, règle de get_public_walk), lues dans la vue public_walk_sitemap
  // (migration 0219). Vue absente ou illisible : aucune fiche, le build passe.
  const walks = await readWalkSitemap(readAll, today);

  // Lot PER2 : villes et activités où l'on est déjà sorti ensemble.
  const perrons = await readPerronSitemap(readAll);

  return { articles, seoCity, guides, depts, breeds, profiles, sits, associations, entraideMissions, projetMissions, entraideCities, walks, perrons };
}
