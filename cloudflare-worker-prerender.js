// MIROIR DE DOCUMENTATION, CE FICHIER NE DÉPLOIE RIEN.
// La source de vérité est l'éditeur Cloudflare (Workers & Pages >
// guardiens-prerender > Edit code). Le code sous le repère « CODE DÉPLOYÉ »
// est la version active 1267b9f1 (v7.7 du 13/11/2026) : la v7.6 (f6ea93ce),
// plus deux saisies dans l'éditeur le 13/11/2026 vers 17 h 45 (lot HOME4) :
// la ligne « export default { » du gestionnaire devient
// « const guardiensWorker = { », et le bloc « v7.7 : en-têtes de sécurité »
// est collé en fin de fichier (724 lignes dans l'éditeur). Retour arrière :
// liste des versions de l'éditeur, remettre f6ea93ce en version active.
// Le bloc d'historique au-dessus du repère n'existe que dans ce miroir. Toute
// modification faite ici reste sans effet sur la production tant qu'elle n'est
// pas reportée dans l'éditeur Cloudflare.

/**
 * Cloudflare Worker — Prerender.io proxy for guardiens.fr
 * ========================================================
 * Deploy: Cloudflare Dashboard > Workers & Pages > guardiens-prerender > Edit code
 *         ou `npx wrangler deploy`
 * Route:  guardiens.fr/* + *guardiens.fr/*
 *
 * ══ v10 (2026-12-20) : CACHE DES FICHIERS PUBLICS ET DU SITEMAP ══
 *
 *  Audit Cloudflare du 20/12 (claude/tech/audit-cloudflare-20-decembre-2026.md) :
 *  le Worker est branché en domaine personnalisé, les règles de page de la zone
 *  (cache de /fonts, /assets, hero) ne s'appliquent pas. /assets était déjà gardé
 *  par le Worker ; polices et images publiques sortaient sans durée de cache et
 *  repassaient par l'origine à chaque fois.
 *  1. Polices et images publiques (sans empreinte) : gardées un jour dans le cache
 *     edge, navigateur un jour puis réutilisation pendant 7 jours le temps de
 *     revérifier. Seul un 200 de type image ou police est gardé (une page HTML de
 *     repli n'est jamais figée). Paramètres conservés dans la clé (?v= reste un
 *     moyen de forcer une nouvelle version).
 *  2. /sitemap.xml : copie valide gardée une heure dans le cache edge (1,8 s par
 *     lecture auparavant). Une erreur de l'amont n'est jamais gardée.
 *  3. La redirection www passe désormais par une règle de redirection de la zone
 *     (301). Celle du Worker reste en secours.
 *
 * ══ v9 (2026-12-20) : PLUS DE PRERENDER, AUDIT DU CODE ══
 *
 *  Prerender n'est plus appelé (robots basculés le 20/12 à 21 h 55, jeton supprimé
 *  à 22 h 00). Audit du code v8 (claude/lots/worker-v8-cache-html-bascule-robots-
 *  20-decembre-2026.md, section « Audit ») traité ici :
 *  1. Branche Prerender retirée (envoi au service, alignement du HTML, feuille
 *     de style en ligne, délais, outils SEO, Bytespider, injection du JSON-LD
 *     des profils) : 924 lignes de code déployé ramenées à environ 620.
 *  2. Robots : rendu serveur à l'adresse canonique, variante ordinateur. Une
 *     5xx ou une lecture en échec donne un seul nouvel essai sans cache, puis
 *     la première réponse sous 500 est servie (serveBot).
 *  3. Plus d'injection du JSON-LD des profils : le serveur rend Person et
 *     Service, l'injection les doublait sur les replis.
 *  4. Origine muette : 25 s d'attente des en-têtes au plus, puis page
 *     d'attente 503 non gardée (originUnavailable). Un long téléchargement
 *     déjà commencé n'est jamais coupé.
 *  5. Cookie technique de l'hébergement (__cf_bm, domaine lovable.app) retiré
 *     des réponses HTML.
 *  6. Copie gardée 15 minutes au plus (1 heure en v8), fraîcheur inchangée
 *     (5 minutes).
 *  Ahrefs et Semrush passent en visiteurs et reçoivent la page complète depuis
 *  le cache. Débogage : WORKER_DEBUG = '1' (PRERENDER_DEBUG reste lu).
 *
 * ══ v11 (2026-12-24) : COPIES GARDÉES 24 HEURES, SI LEUR VERSION EST EN LIGNE ══
 *
 *  MESURE du 24/12/2026 (web_vital, téléphone, 75e centile) : attente du serveur de 430 ms
 *  avant le rendu serveur, 1 233 ms après. Les copies expiraient au bout de 15 minutes : avec
 *  le trafic du site, 6 visites de l'accueil sur 76 seulement en profitaient.
 *  CORRIGÉ : 24 heures (1 heure pour annonces, profils, entraide, sorties), rafraîchies en
 *  arrière-plan dès 5 minutes, avec contrôle du fichier d'entrée à l'origine.
 *
 * ══ v12 (2026-12-26) : COPIES COMMUNES À TOUS LES CENTRES, REFAITES APRÈS CHAQUE PUBLICATION ══
 *
 *  MESURE du 26/12/2026 (web_vital, téléphone) : v11 sans effet, 1 177 ms au 75e centile contre
 *  1 274 avant elle, 0 visite de l'accueil sur 34 sous 400 ms. Le cache edge est propre à chaque
 *  centre Cloudflare et chaque publication périme les copies (26 versions en trois jours).
 *  1. STOCKAGE COMMUN (liaison KV « HTML_KV ») derrière le cache du centre. Sans la liaison, le
 *     Worker se comporte comme la v11 (hors point 4) : c'est le premier retour arrière.
 *  2. PRÉPARATION (déclencheur programmé, chaque minute) : si le fichier d'entrée connu a disparu
 *     de l'origine, une publication a eu lieu et les pages de WARM_PAGES, plus les annonces du
 *     sitemap, sont refaites. Celles qui durent 1 heure le sont aussi toutes les 50 minutes.
 *  3. VERSION VÉRIFIÉE À CHAQUE FOIS avec le stockage commun : la v11 servait sans contrôle une
 *     copie de moins de 5 minutes, même après une publication (constaté le 26/12).
 *  4. PARAMÈTRES DE GOOGLE (gad_*, gbraid, wbraid, srsltid) : ils n'empêchent plus la copie.
 *  Lecture : x-guardiens-html (hit, stale, miss, forced, bypass) et server-timing (lieu, centre).
 *
 * ══ v15 (2026-12-30, PAS ENCORE EN LIGNE) : LES LECTURES DU SITE NE SONT PAS DES PAGES ══
 *
 *  1. Un robot qui exécute la page lit /api/lecture (lot DATA1). Le Worker traitait cette lecture
 *     comme une page de robot et en retirait les paramètres : photos, prénoms et animaux refusés
 *     (« Précisez un lieu ou une personne », 30/12). /api/ passe désormais tel quel.
 *  2. « guardiens.fr// » (lien venu de ChatGPT, 26/12) : redirection 301 vers l'adresse simple.
 *
 * ══ v14 (2026-12-30, en ligne) : UNE PUBLICATION NE PÉRIME PLUS LES COPIES ══
 *
 *  MESURE du 30/12/2026 (web_vital, téléphone, pages venues de Google, 75e centile) : 532 ms quand
 *  le site n'est pas republié, 1 408 ms quand les publications se suivent (12 à 14 par jour).
 *  Lovable retire les fichiers de la version précédente : les copies de pages devenaient inutiles.
 *  1. FICHIERS GARDÉS : après une publication, le Worker lit /fichiers-version.json et range les
 *     fichiers JavaScript et CSS nouveaux dans HTML_KV, trois jours. Une fois tous rangés, la
 *     version entre dans la liste « versions:1 ».
 *  2. COPIE D'UNE VERSION GARDÉE : servie jusqu'à 24 heures après son remplacement, pendant
 *     qu'elle est refaite. Sans question à l'origine. Les robots, eux, reçoivent une page à neuf.
 *  3. FICHIER RETIRÉ par Lovable : rendu depuis HTML_KV.
 *  4. URGENCE : une heure dans scripts/retrait-copies.json retire les copies plus anciennes à la
 *     publication suivante. À la main : supprimer la clé « versions:1 » de l'espace KV.
 *  Sans /fichiers-version.json, tout se passe comme en v13.
 *
 * ══ v13 (2026-12-28) : TOUTES LES PAGES VENUES DE GOOGLE SONT PRÉPARÉES ══
 *
 *  MESURE du 28/12/2026 (web_vital, téléphone, 75e centile, depuis la v12) : accueil 771 ms, mais
 *  villes, guides, races, articles, départements et associations 1 601 ms (52 visites), car la v12
 *  n'en préparait qu'une douzaine sur environ 600.
 *  1. SUITE : quand une version tient depuis 20 minutes, les autres pages publiques du sitemap
 *     sont refaites au téléphone, 60 par minute au plus. Une copie récente n'est pas refaite.
 *  2. PLAFOND : 1 800 pages par jour. Des publications rapprochées ne lancent pas la suite.
 *  3. /house-sitting, /races et /guides/marrakech passent avec les pages les plus vues.
 *
 * ══ v8 (2026-12-20) : CACHE HTML DU RENDU SERVEUR, BASCULE DES ROBOTS ══
 *
 *  CONTEXTE : depuis le 20/12/2026 (vers 17 h 25), l'origine Lovable rend les
 *  pages publiques côté serveur (TanStack Start). Son cache HTML vit dans la
 *  mémoire de chaque instance (l'API de cache lève une erreur sur
 *  l'hébergement Lovable) : mesuré le 20/12 à 17 h 50, /house-sitting/lyon
 *  revenait en « miss » à chaque requête, 1,5 à 2,4 s au premier rendu.
 *
 *  1. CACHE HTML (variable SSR_HTML_CACHE = '1'). Une page gardable par
 *     l'origine (en-têtes x-ssr-cacheable et x-ssr-variant) est gardée dans le
 *     cache edge, une entrée par adresse et par variante (ordinateur,
 *     téléphone), mêmes règles que l'origine : familles publiques, aucun
 *     paramètre hors mesure, 200 complets seulement. Fraîche 5 minutes ;
 *     de 5 minutes à 1 heure, servie pendant qu'un rafraîchissement part en
 *     arrière-plan ; au-delà, rendue à neuf. Un rechargement forcé du
 *     navigateur rend à neuf. Le navigateur reçoit toujours
 *     « private, no-cache ». En-tête de lecture : x-guardiens-html.
 *  2. BASCULE DES ROBOTS (variable SSR_BOT_FAMILIES, liste de premiers
 *     segments séparés par des virgules, « accueil » pour /, « * » pour
 *     tout). Un robot sur une famille listée reçoit le HTML du rendu serveur
 *     (variante ordinateur, comme la copie Prerender) au lieu de Prerender.
 *     Une 404 ou une redirection de l'origine est relayée ; une 5xx ou une
 *     panne repart vers Prerender tant qu'il est abonné.
 *  3. INVARIANT 4 AJUSTÉ : le HTML de Prerender n'entre toujours pas dans le
 *     cache edge. Celui du rendu serveur y entre, avec une durée bornée
 *     (1 heure au plus) au lieu d'une purge.
 *
 *  Variables vides : comportement identique au v7.8.
 *
 * ══ v7.6 (2026-11-13) : BALISE GOOGLEBOT RETIRÉE DES COPIES SERVIES AUX ROBOTS ══
 *
 *  MESURE du 13/11/2026 : Googlebot pour smartphone reçoit encore la balise
 *  `<meta name="googlebot" content="noindex, nofollow">` sur 21 pages d'un
 *  échantillon de 39 URL du sitemap (accueil, /tarifs, /annonces, pages
 *  villes de Paris, Marseille, Toulouse, Nantes). Les mêmes pages lues en
 *  Googlebot ordinateur sont propres. Search Console : accueil « Exclue par
 *  la balise noindex », exploration du 12/11/2026 par Googlebot smartphone.
 *
 *  CAUSE : Prerender garde une copie par type d'appareil. La relance de
 *  `consume-seo-dirty` rafraîchit la copie ordinateur ; les copies smartphone
 *  rendues avant le correctif SEO-GB1 du 10/11 restent servies jusqu'à leur
 *  expiration (168 heures).
 *
 *  CORRIGÉ : `alignBotHtml` retire `meta[name="googlebot"]` de toute réponse
 *  HTML de Prerender. Aucun rendu consommé. La balise `robots` n'est pas
 *  touchée : une page en noindex voulu le reste.
 *
 * ══ v7.5 (2026-11-12) : HTML DES ROBOTS ALIGNÉ SUR LES FICHIERS EN LIGNE ══
 *
 *  MESURE du 12/11/2026, 25 URL du sitemap demandées en Googlebot : 12
 *  citaient une feuille de style `/assets/index-*.css` d'une ancienne mise en
 *  ligne, qui répondait 404 (annonces, races, /petites-missions/ville, des
 *  villes et des articles). Une copie Prerender vit jusqu'à 7 jours, l'origine
 *  Lovable retire les fichiers des anciennes mises en ligne : Google rendait
 *  ces pages sans mise en forme. Même cause, second effet : le HTML des robots
 *  gardait 68 `<link rel="modulepreload">` (les scripts, eux, sont retirés par
 *  Prerender), et Cloudflare comptait sur 7 jours 2 190 réponses 4xx à
 *  Googlebot sur 9 590 requêtes, les chemins en tête étant tous des
 *  `/assets/*.js`.
 *
 *  CORRIGÉ : `alignBotHtml` (HTMLRewriter, corps relayé en flux) retire les
 *  modulepreload et pose la feuille de style en ligne sur toute réponse HTML
 *  de Prerender, 200 comme 404. La feuille de style en ligne est lue sur
 *  l'index de l'origine par `currentCssHref`, gardée 5 minutes en mémoire, en
 *  parallèle de l'appel Prerender (aucune attente ajoutée, 1,5 s au plus si
 *  l'origine se tait). Lecture en échec : dernière valeur connue, nouvel essai
 *  une minute plus tard, et sans valeur le href reste celui de la copie. Aucun
 *  rendu consommé, aucun changement pour un visiteur.
 *
 *  LIMITE CONNUE : seule `/assets/index-*.css` est réalignée. Une feuille de
 *  style de morceau (ex. `mapTiles-*.css`) garde le nom de la copie.
 *
 *  TESTS : 21 scénarios dans le runtime workerd (miniflare) contre le v7.4,
 *  dont la vraie page /house-sitting/lyon du 12/11 ; visiteurs, fichiers,
 *  sitemap, `?lang=`, www, replis 403, 429 et 5xx identiques au v7.4.
 *  RECETTE en production le 12/11/2026 (version be02d9c5, retour arrière
 *  1474474e) : 25 URL sur 25 en Googlebot avec feuille de style en 200 et
 *  zéro modulepreload, 404 gardée en 404 noindex.
 *
 * ══ v7.4 (2026-10-04) : SITEMAP VIVANT, VARIANTES ?lang= EN 301 ══
 *
 *  `/sitemap.xml` relaie la fonction Supabase `sitemap` (503 en cas de panne
 *  de l'amont, jamais de repli sur le fichier du build) ; les anciennes
 *  variantes `?lang=` reçoivent une redirection permanente vers l'URL sans ce
 *  paramètre. Version 1474474e, voir
 *  claude/reprise-seo-constats-claude-4-octobre-2026.md.
 *
 * ══ v7.3 (2026-09-07) : 404 RELAYÉES, JSON-LD BOTS SEULS, 304 SANS CORPS ══
 *
 *  1. LES 404 DE PRERENDER SONT RELAYÉES. Jusqu'ici un 404 Prerender partait
 *     en repli origine : le crawler recevait un shell React en 200, donc un
 *     soft-404 indexable pour une URL inexistante. La règle Ignored URL
 *     `/gardiens/` qui justifiait ce repli n'existe pas : vérifié le
 *     07/09/2026 dans le dashboard Prerender (Cache Manager > Ignored URLs),
 *     les 8 règles portent toutes sur des paramètres de query string
 *     (`lang=`, `?q=`, `?profil=`, `?focus=`, `?filter=`, `?ville=`, `utm_`,
 *     `fbclid=`), aucune sur un chemin. CORRIGÉ : cas 404 dédié
 *     (`notfound-passthrough`), le repli origine ne concerne plus que 403,
 *     429 et 5xx.
 *
 *  2. LE JSON-LD N'EST INJECTÉ QUE POUR LES BOTS. `serveOrigin` sert aussi le
 *     chemin `bypass`, donc chaque visite humaine d'une fiche gardien lisait
 *     tout le HTML en mémoire et ajoutait un aller-retour vers la fonction
 *     profile-jsonld pour un balisage qu'aucun navigateur n'exploite.
 *     CORRIGÉ : `profileMatch` n'est calculé que si `isBot`.
 *
 *  3. `withDiagHeaders` NE PEUT PLUS LEVER D'ERREUR 1101. `fetchOrigin`
 *     retransmet les en-têtes conditionnels de la requête (If-None-Match,
 *     If-Modified-Since), l'origine peut donc répondre 304. Construire une
 *     Response avec un corps sur 204/205/304 lève une TypeError, page perdue.
 *     CORRIGÉ : `NO_BODY_STATUSES`, le corps est remplacé par `null` sur ces
 *     statuts.
 *
 *  4. `isImmutableAsset` TESTE LE CHEMIN EFFONDRÉ. `//assets/index.js` ne
 *     commence pas par `/assets/` et ratait le cache edge, donc repartait en
 *     transit origine à chaque hit.
 *     CORRIGÉ : `canonicalPath` appliqué dans `isImmutableAsset`, et dans
 *     `serveImmutableAsset` pour l'URL d'origine comme pour la clé de cache.
 *
 *  TESTS DE VALIDATION passés le 07/09/2026 sur le Worker déployé :
 *  `/departement/06` avec user-agent Googlebot renvoie 404, là où il
 *  renvoyait 200 avec le shell React vide ; `/gardiens/{uuid}` renvoie 200
 *  avec son contenu prérendu réel et sa canonique auto-référente ;
 *  `/house-sitting/lyon` renvoie 200 en `index, follow`.
 *
 * ══ v7.2 (2026-09-05) — CACHE EDGE DES FICHIERS À NOM HACHÉ ══
 *
 *  MESURE du 05/09/2026 sur la page d'accueil : les 44 fichiers statiques
 *  revenaient tous en `cf-cache-status: BYPASS`, médiane 306 ms, p90 481 ms,
 *  pour 17 ms d'attente serveur. Le temps perdu était du transit, pas de
 *  l'origine. Cause : `fetchOrigin` transmet les cookies de session dans la
 *  sous-requête, ce qui interdit à Cloudflare de stocker ou de servir la
 *  réponse depuis son cache.
 *
 *  CORRIGÉ : court-circuit `serveImmutableAsset`, placé avant toute détection
 *  de bot, pour les préfixes `/assets/` et `/lovable-uploads/`. Sous-requête
 *  sans cookie, réponse stockée dans le cache edge via la Cache API et
 *  renvoyée avec `Cache-Control: immutable`.
 *
 *  CE N'EST PAS UNE REMISE EN CAUSE DU « NON RETENU » CI-DESSOUS. Ce qui était
 *  écarté, c'est la mise en cache edge du HTML PRÉRENDU : le pipeline
 *  `seo_dirty_at` ne sait pas purger cette couche, donc du vieux HTML resterait
 *  servi après déploiement. Ici, seuls sont mis en cache des fichiers dont le
 *  nom porte une empreinte de contenu (hash Vite, UUID d'upload). Un contenu
 *  différent produit un nom différent, donc ce cache ne peut pas devenir
 *  obsolète et n'a rien à purger. Le HTML n'entre jamais dans ce chemin.
 *
 *  Pilotage par la Cache API plutôt que par `cf: { cacheTtl }` : avec
 *  `cacheTtl`, une 404 transitoire pendant un déploiement serait figée un an à
 *  la frontière. Ici, seul un 200 franc est stocké.
 *
 * ══ v7.1 (2026-08-11) — CORRECTIFS D'AUDIT, avant tout déploiement ══
 *
 *  Le v7 n'a jamais été déployé. Un audit adversarial a trouvé dix défauts,
 *  tous reproduits en test. Les voici, avec ce qui a été fait.
 *
 *  A1. `injectProfileJsonLd` consommait le corps de la réponse d'origine dans
 *      un `Promise.all`, puis retournait cette même réponse depuis son `catch`.
 *      Si l'appel à la fonction Supabase rejetait (réseau, DNS, TLS), le
 *      runtime tentait de streamer un corps déjà lu : erreur 1101, page profil
 *      perdue. Défaut hérité du v6, mais le v7 en augmentait la fréquence en
 *      basculant tout le volume ahrefs/semrush sur ce chemin.
 *      CORRIGÉ : une seule lecture du corps, hors `Promise.all`, et un
 *      `passthrough()` réutilisable sur tous les chemins d'échec.
 *
 *  A2. Une réponse 3xx de Prerender partait en `fallback-upstream-error` :
 *      le render était facturé, la réponse jetée, une sous-requête origine
 *      ajoutée, et le crawler recevait un shell React en 200 au lieu d'une
 *      redirection. Soft-404 et double coût.
 *      CORRIGÉ : les 3xx sont relayés tels quels.
 *      CORRIGÉ EN v7.3 pour les 404 : la règle Ignored URL `/gardiens/` qui
 *      justifiait le repli n'existe pas côté Prerender (vérifié le
 *      07/09/2026, Cache Manager > Ignored URLs : les 8 règles portent
 *      uniquement sur des paramètres de query string). Les fiches gardien
 *      sont bien rendues et en cache. Voir l'entrée v7.3 ci-dessus. Le repli
 *      origine ne concerne plus que 403, 429 et 5xx.
 *
 *  A3. `replace(/\/+$/, '')` ne traitait que les slashs finaux. `//admin`
 *      contournait `isNeverPrerendered`, et `/guides//mon-guide` créait une
 *      seconde entrée de cache facturée pour la même page.
 *      CORRIGÉ : effondrement des slashs multiples dans les deux fonctions.
 *
 *  A4. `http://guardiens.fr/faq` et `https://guardiens.fr/faq` étaient deux
 *      entrées de cache distinctes, chacune facturée. Idem pour un port ou un
 *      sous-domaine, alors que la route `*guardiens.fr/*` les capte tous.
 *      CORRIGÉ : protocole, port et hôte forcés à la forme canonique.
 *
 *  A5. `IGNORED_EXTENSIONS` est ancré sur `$`, donc `/assets/hero.png/` ne
 *      matchait pas, puis la normalisation retirait le slash final et envoyait
 *      un PNG se faire rendre en navigateur headless.
 *      CORRIGÉ : le test porte sur le pathname normalisé.
 *
 *  A10. `PRERENDER_KEEP_PARAMS` : la clé de cache n'était pas stable. `?Page=2`
 *      et `?page=2` produisaient deux renders, et `?p=2&p=3` perdait la seconde
 *      valeur en silence. Code dormant (liste vide) mais piège à retardement.
 *      CORRIGÉ : nom en minuscules, valeurs multiples jointes.
 *
 *  A11. `html.replace(/<\/head>/i, tagged)` interprète `$&` et $backtick. Une
 *      bio de gardien contenant ces caractères dupliquait une portion
 *      arbitraire du HTML dans le `<head>`. Reproduit en test.
 *      CORRIGÉ : remplacement par fonction.
 *
 *  B1. Les trois chemins de secours ne posaient jamais le JSON-LD. Quand
 *      Prerender tombait, Googlebot recevait un `/gardiens/:uuid` sans le
 *      moindre Schema.org, alors que le chemin humain était couvert.
 *      CORRIGÉ : `serveOrigin()` factorise les quatre sorties.
 *
 *  B2. Retirer ahrefsbot et semrushbot casse Ahrefs Site Audit et Semrush Site
 *      Audit, qui ne verraient plus qu'un shell vide. C'est la seule mesure
 *      externe du rendu, au moment précis où les pages villes, races et guides
 *      s'industrialisent.
 *      CORRIGÉ : mj12bot et dotbot restent retirés, sans discussion.
 *      ahrefsbot et semrushbot passent derrière `PRERENDER_ALLOW_SEO_TOOLS`,
 *      désactivé par défaut, à mettre à '1' le temps d'un audit.
 *
 *  B4. Un timeout de 20 s appliqué aux bots sociaux, qui coupent entre 3 et
 *      10 s, garantissait le pire : aperçu de partage vide ET render facturé.
 *      CORRIGÉ : 8 s pour les bots sociaux, 20 s pour les autres.
 *
 *  C4. Le 301 www vers apex sur un POST fait perdre le corps de la requête.
 *      CORRIGÉ : 308, qui préserve la méthode.
 *
 *  C5. `console.log` sur chaque requête bot, à volume de crawl à cinq chiffres.
 *      CORRIGÉ : conditionné à `PRERENDER_DEBUG`.
 *
 *  C6. `new RegExp([].join('|'))` matche TOUTE chaîne. Si `OPTIONAL_BOT_AGENTS`
 *      ou `BOT_AGENTS` devenait vide, tout le trafic humain aurait été traité
 *      comme du bot. Reproduit en test.
 *      CORRIGÉ : garde-fou `/(?!)/` sur liste vide.
 *
 *  NON RETENU, et c'est un choix. Mettre les réponses Prerender en cache edge
 *  Cloudflare (`cf: { cacheTtl }`) économiserait probablement plus que la
 *  normalisation d'URL. Écarté : cela ajoute une seconde couche de cache que le
 *  pipeline `seo_dirty_at` ne sait pas purger, ce qui réintroduit exactement le
 *  piège de l'ancien HTML servi après déploiement déjà documenté sur ce projet.
 *  À n'envisager qu'avec une purge edge branchée sur le même pipeline.
 *
 *  CONTRÔLE DE SÉCURITÉ. `isNeverPrerendered` et `normalizePrerenderUrl` ont
 *  été passés sur les 713 URLs du sitemap de production : zéro bloquée par
 *  erreur, zéro altérée. La comparaison de préfixes est segmentaire, donc
 *  `/devenir-home-sitter` survit à `/dev`, `/departement/...` à `/dev`,
 *  `/pros` à `/pros/inscription`.
 *
 * ══ v7 (2026-08-11) — maîtrise de la consommation de renders Prerender ══
 *
 *  CONSTAT MESURÉ le 11/08/2026 sur le dashboard Prerender :
 *  15 581 renders consommés le 9 août sur un quota mensuel de 25 000, soit
 *  83 % du cycle en une journée. Prerender gardait 1 437 URLs en cache pour
 *  866 URLs déclarées dans les sitemaps. L'écart était constitué de variantes
 *  à query string, chacune facturée comme un render distinct.
 *
 *  1. NORMALISATION D'URL. `fetchPrerender` recevait `request.url` complet.
 *     Le Worker envoie désormais une URL canonique, sans query string sauf
 *     whitelist explicite. Effet de bord assumé : un bot qui demande `?lang=en`
 *     reçoit le rendu canonique FR. Correct tant qu'aucun cluster hreflang
 *     n'est déclaré.
 *  2. USER-AGENT TRANSMIS, sans quoi Prerender classe 100 % du trafic en
 *     « Others » et les rapports Crawler Type sont inexploitables.
 *  3. CRAWLERS SEO COMMERCIAUX, voir B2 ci-dessus.
 *  4. TIMEOUT 10 s vers 20 s, voir B4 ci-dessus.
 *  5. ROUTES FONCTIONNELLES EXCLUES, `NEVER_PRERENDER_PREFIXES`.
 *
 * ══ v6 (2026-07-28) ══
 *  - Liste des crawlers IA complétée (oai-searchbot, meta-externalagent,
 *    amazonbot, applebot-extended, mistralai-user, duckassistbot, cohere-ai,
 *    youbot). oai-searchbot est le crawler de recherche de ChatGPT, distinct
 *    de gptbot qui sert l'entraînement.
 *  - En-têtes X-Prerender-* conditionnés à env.PRERENDER_DEBUG === '1'.
 *  - bytespider isolé, activable par env.PRERENDER_ALLOW_BYTESPIDER.
 */

// ═══ CODE DÉPLOYÉ : v14 (en ligne le 30/12/2026 à 16 h 04, version 3f957ae7 ; avant lui : v13, version 2cfa3f4a). Variables : SSR_HTML_CACHE = 1. Liaison KV : HTML_KV (espace guardiens_html). Déclencheur : * * * * *. Retour arrière : version 2cfa3f4a ═══
/**
 * guardiens-prerender, v14 (30/12/2026)
 * Proxy de guardiens.fr devant l'hébergement Lovable. Route : guardiens.fr/* et *guardiens.fr/*
 *
 * Historique détaillé, mesures et audits : dépôt Lovable, cloudflare-worker-prerender.js.
 * Depuis le 20/12/2026, l'origine rend les pages côté serveur (TanStack Start) : robots et
 * visiteurs reçoivent ce rendu, Prerender.io n'est plus appelé.
 *
 * INVARIANTS À NE PAS CASSER
 *  1. Un robot reçoit l'adresse canonique (sans paramètre ni barre finale) et la variante
 *     ordinateur : un paramètre ne crée pas de page en double.
 *  2. Un robot sur un écran privé (NEVER_PRERENDER_PREFIXES) reçoit x-robots-tag noindex.
 *  3. Le HTML entre dans le cache edge pour 24 heures au plus (1 heure pour les annonces, les
 *     profils, l'entraide et les sorties ; fraîcheur 5 minutes), une entrée par adresse et par
 *     variante, et seulement s'il est complet (src/lib/ssr/htmlCache.server.ts). Passé 5 minutes,
 *     une copie n'est servie que si son fichier d'entrée existe encore à l'origine (v11). Avec
 *     le stockage commun HTML_KV (v12), ce contrôle a lieu quel que soit l'âge de la copie.
 *  4. Les fichiers à empreinte (/assets/, /lovable-uploads/) sont gardés un an.
 *  4 bis. Polices et images publiques sans empreinte : un jour au plus (edge et navigateur),
 *     seulement un 200 de type image ou police. Sitemap : une heure, seulement s'il est valide.
 *  5. Une origine qui ne répond pas en 25 s donne une page d'attente 503, jamais un blocage.
 */

const CANONICAL_ORIGIN = 'guardiens.fr';
const LOVABLE_ORIGIN_HOST = 'guardiens.lovable.app';

const IGNORED_EXTENSIONS = /\.(js|css|xml|less|png|jpg|jpeg|gif|pdf|doc|docx|odt|txt|ico|rss|zip|mp3|rar|exe|wmv|avi|ppt|mpg|mpeg|tif|wav|mov|psd|ai|xls|mp4|m4a|swf|dat|dmg|iso|flv|m4v|torrent|ttf|woff|woff2|svg|eot|webp|avif|webm|json)$/i;

/**
 * Écrans privés : un robot qui les demande reçoit x-robots-tag noindex (nom
 * historique conservé, la liste date de l'époque Prerender).
 *
 * ATTENTION. Les préfixes d'un seul segment court (/go, /dev, /test, /acces,
 * /review, /profil) bloquent définitivement ces URLs exactes. Créer un jour une
 * page publique /acces ou /review la désindexerait en silence, sans erreur.
 * Revérifier à chaque ajout de route publique.
 */
const NEVER_PRERENDER_PREFIXES = [
  '/admin',
  '/dashboard',
  '/login',
  '/connexion',
  '/se-connecter',
  '/inscription',
  '/register',
  '/auth',
  '/forgot-password',
  '/mot-de-passe-oublie',
  '/reset-password',
  '/messages',
  '/messagerie',
  '/settings',
  '/parametres',
  '/profile',
  '/profil',
  '/notifications',
  '/sits',
  '/mes-candidatures',
  '/mes-avis',
  '/favoris',
  '/mon-secteur',
  '/mon-abonnement',
  '/owner-profile',
  '/house-guide',
  '/review',
  '/onboarding',
  '/pros/inscription',
  '/pros/mon-espace',
  '/unsubscribe',
  '/go',
  '/acces',
  '/candidature',
  '/email-preferences',
  '/preferences-email',
  '/test',
  '/dev',
  '/planche-badges',
  '/test-accord',
  // Lot W9 (29/11/2026) : /search est en noindex (SearchPage) et Prerender la refaisait
  // chaque semaine sur deux appareils. La recherche indexable est /annonces.
  '/search',
];

const BOT_AGENTS = [
  'googlebot', 'bingbot', 'slurp', 'duckduckbot', 'yandexbot',
  'baiduspider', 'applebot',
  'chatgpt-user', 'gptbot', 'oai-searchbot', 'google-extended', 'claudebot', 'claude-web', 'claude-searchbot',
  'anthropic-ai', 'perplexitybot', 'perplexity-user', 'meta-externalagent',
  'meta-externalfetcher', 'amazonbot', 'applebot-extended', 'mistralai-user',
  'duckassistbot', 'cohere-ai', 'youbot',
  'facebookexternalhit', 'facebot', 'twitterbot', 'linkedinbot',
  'slackbot', 'whatsapp', 'telegrambot', 'discordbot',
  'pinterestbot', 'redditbot',
  // mj12bot et dotbot retirés définitivement : aucune contrepartie business.
];

// new RegExp([].join('|')) matche TOUTE chaîne : sur liste vide, tout le trafic
// humain serait traité comme du bot. Garde-fou obligatoire.
const safeRegex = (list) => (list.length ? new RegExp(list.join('|'), 'i') : /(?!)/);

const BOT_REGEX = safeRegex(BOT_AGENTS);

/** Effondre les slashs multiples et retire les slashs finaux. */
function canonicalPath(pathname) {
  const p = pathname.replace(/\/{2,}/g, '/').replace(/\/+$/, '');
  return p || '/';
}

// Comparaison segmentaire : /devenir-home-sitter survit à /dev,
// /departement/... aussi, /pros à /pros/inscription.
function isNeverPrerendered(pathname) {
  const p = canonicalPath(pathname).toLowerCase();
  return NEVER_PRERENDER_PREFIXES.some((prefix) => p === prefix || p.startsWith(prefix + '/'));
}

/**
 * URL canonique soumise à Prerender : https, hôte apex sans port, chemin sans
 * slash multiple ni slash final, query réduite à la whitelist et triée. Sans
 * cela, http et https, un port, un sous-domaine ou un paramètre de tracking
 * créent chacun une entrée de cache facturée pour la même page.
 */
function normalizePrerenderUrl(rawUrl) {
  const u = new URL(rawUrl);
  u.hash = '';
  u.search = '';
  u.protocol = 'https:';
  u.port = '';
  u.hostname = CANONICAL_ORIGIN;
  u.pathname = canonicalPath(u.pathname);
  return u.toString();
}

function detectBot(request, normalizedPath) {
  const ua = request.headers.get('user-agent') || '';
  const reasons = [];
  // Test sur le chemin NORMALISÉ : sinon /assets/hero.png/ échappe à l'ancre $.
  if (IGNORED_EXTENSIONS.test(normalizedPath)) reasons.push('static-asset');
  if (request.method !== 'GET' && request.method !== 'HEAD') reasons.push('non-get');
  if (isNeverPrerendered(normalizedPath)) reasons.push('non-indexable-route');
  // v15 : une lecture de données garde ses paramètres, ce n'est pas une page.
  if (normalizedPath.startsWith('/api/')) reasons.push('api');
  // Ahrefs, Semrush et Bytespider passent en visiteurs : ils reçoivent la page complète
  // depuis le cache, comme tout le monde.
  return { isBot: BOT_REGEX.test(ua), ua, reasons };
}

/** Statuts sans corps : y attacher un body lève une TypeError, donc une 1101. */
const NO_BODY_STATUSES = new Set([204, 205, 304]);

function withDiagHeaders(response, diag, debug) {
  if (!debug) return response;
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(diag)) {
    // Un UA hostile peut contenir des octets que Headers.set refuse, et cet
    // appel est hors de tout try.
    const safe = String(v).replace(/[^\x20-\x7E]/g, '?').slice(0, 200);
    try {
      headers.set(k, safe);
    } catch (_e) { /* en-tête invalide, on l'omet */ }
  }
  // fetchOrigin retransmet les en-têtes conditionnels, donc l'origine peut
  // répondre 304.
  return new Response(NO_BODY_STATUSES.has(response.status) ? null : response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

// On tape le serveur Lovable avec le bon Host pour contourner la redirection
// guardiens.lovable.app vers guardiens.fr.
async function fetchOrigin(request, search) {
  const url = new URL(request.url);
  // L'origine reçoit l'URL COMPLÈTE, query comprise : la normalisation ne
  // concerne que Prerender, jamais ce que voit un humain.
  const originUrl = `https://${LOVABLE_ORIGIN_HOST}${url.pathname}${search === undefined ? url.search : search}`;

  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.set('x-forwarded-host', CANONICAL_ORIGIN);
  headers.set('x-forwarded-proto', 'https');
  headers.set('x-lovable-skip-redirect', '1');

  // Délai sur l'arrivée des en-têtes seulement : un long téléchargement n'est jamais coupé.
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('origin-timeout')), ORIGIN_TIMEOUT_MS);
  });
  try {
    return await Promise.race([
      fetch(originUrl, {
        method: request.method,
        headers,
        body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
        redirect: 'manual',
      }),
      timeout,
    ]);
  } finally {
    clearTimeout(timer);
  }
}

const ORIGIN_TIMEOUT_MS = 25000;

/** Page d'attente quand l'origine ne répond pas : jamais gardée, réessai conseillé. */
function originUnavailable(request) {
  const html = request.method === 'HEAD' ? null :
    '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>Guardiens revient dans un instant</title></head>' +
    '<body style="font-family:system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 1.5rem;color:#2b2b2b">' +
    '<h1 style="font-size:1.4rem">Guardiens revient dans un instant</h1>' +
    '<p>La page met plus de temps que prévu à arriver. Rechargez dans quelques secondes.</p></body></html>';
  return new Response(html, {
    status: 503,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'retry-after': '30' },
  });
}

/**
 * Cache edge réservé aux fichiers dont le nom porte une empreinte de contenu
 * (hash Vite, UUID d'upload). Un contenu différent produit un nom différent,
 * donc ce cache ne peut pas devenir obsolète et n'a rien à purger. Le HTML
 * n'entre jamais ici, voir l'invariant 4.
 */
const IMMUTABLE_PREFIXES = ['/assets/', '/lovable-uploads/'];
const IMMUTABLE_TTL = 31536000;

function isImmutableAsset(pathname) {
  const p = canonicalPath(pathname);
  return IMMUTABLE_PREFIXES.some((prefix) => p.startsWith(prefix));
}

async function serveImmutableAsset(request, ctx, kv) {
  const url = new URL(request.url);
  // Chemin effondré et query retirée : un nom haché ne change jamais de
  // contenu, donc ?v=123 ou un slash doublé ne doivent pas créer une seconde
  // entrée de cache.
  const originUrl = `https://${LOVABLE_ORIGIN_HOST}${canonicalPath(url.pathname)}`;
  const cacheKey = new Request(originUrl, { method: 'GET' });
  const cache = caches.default;

  const cached = await cache.match(cacheKey);
  if (cached) {
    const hit = new Response(cached.body, cached);
    hit.headers.set('x-guardiens-asset-cache', 'hit');
    return hit;
  }

  // La seule présence d'un cookie ou d'une autorisation suffit à faire basculer
  // Cloudflare en BYPASS.
  const headers = new Headers(request.headers);
  headers.delete('cookie');
  headers.delete('authorization');
  headers.delete('host');
  headers.delete('range');
  headers.set('x-forwarded-host', CANONICAL_ORIGIN);
  headers.set('x-forwarded-proto', 'https');
  headers.set('x-lovable-skip-redirect', '1');

  let originResponse;
  try {
    originResponse = await fetch(originUrl, { method: 'GET', headers, redirect: 'manual' });
  } catch (err) {
    // Jamais de page blanche sur un asset : le fichier gardé, sinon le chemin normal.
    const kept = await keptFile(kv, url.pathname);
    return kept ? sendKeptFile(kept, cacheKey, cache, ctx) : fetchOrigin(request);
  }
  // v14 : fichier d'une version remplacée, retiré par l'hébergement.
  if (originResponse.status === 404) {
    const kept = await keptFile(kv, url.pathname);
    if (kept) return sendKeptFile(kept, cacheKey, cache, ctx);
  }

  // Seul un 200 franc est stocké : une 404 transitoire pendant un déploiement
  // ne doit pas être figée un an à la frontière.
  if (originResponse.status !== 200) return originResponse;

  const out = new Response(originResponse.body, originResponse);
  out.headers.set('cache-control', `public, max-age=${IMMUTABLE_TTL}, immutable`);
  out.headers.delete('set-cookie');
  out.headers.set('x-guardiens-asset-cache', 'stored');
  ctx.waitUntil(cache.put(cacheKey, out.clone()));
  return out;
}

// === v10 : polices et images publiques (sans empreinte) ===
// Le dossier public de l'application sert ses fichiers sans cache-control. Leur
// nom ne change pas quand le contenu change : un jour au plus, jamais un an.
const STATIC_PUBLIC_RE = /\.(woff2?|ttf|otf|webp|avif|png|jpe?g|gif|svg|ico)$/i;
const STATIC_PUBLIC_TYPE_RE = /^(image\/|font\/|application\/(font|x-font|vnd\.ms-fontobject))/i;
const STATIC_PUBLIC_TTL = 86400;
const STATIC_PUBLIC_SWR = 604800;

function isStaticPublic(pathname) {
  return STATIC_PUBLIC_RE.test(canonicalPath(pathname));
}

async function serveStaticPublic(request, ctx) {
  const url = new URL(request.url);
  const originUrl = `https://${LOVABLE_ORIGIN_HOST}${canonicalPath(url.pathname)}${url.search}`;
  const cacheKey = new Request(originUrl, { method: 'GET' });
  const cache = caches.default;

  const cached = await cache.match(cacheKey);
  if (cached) {
    const hit = new Response(cached.body, cached);
    hit.headers.set('x-guardiens-asset-cache', 'hit');
    return hit;
  }

  const headers = new Headers(request.headers);
  headers.delete('cookie');
  headers.delete('authorization');
  headers.delete('host');
  headers.delete('range');
  headers.set('x-forwarded-host', CANONICAL_ORIGIN);
  headers.set('x-forwarded-proto', 'https');
  headers.set('x-lovable-skip-redirect', '1');

  let originResponse;
  try {
    originResponse = await fetch(originUrl, { method: 'GET', headers, redirect: 'manual' });
  } catch (err) {
    return fetchOrigin(request);
  }

  // Seul un vrai fichier est gardé : une page HTML de repli en 200 ou une 404
  // pendant une publication ne doivent pas être figées.
  const type = originResponse.headers.get('content-type') || '';
  if (originResponse.status !== 200 || !STATIC_PUBLIC_TYPE_RE.test(type)) return originResponse;

  const out = new Response(originResponse.body, originResponse);
  out.headers.set(
    'cache-control',
    `public, max-age=${STATIC_PUBLIC_TTL}, stale-while-revalidate=${STATIC_PUBLIC_SWR}`,
  );
  out.headers.delete('set-cookie');
  out.headers.set('x-guardiens-asset-cache', 'stored');
  ctx.waitUntil(cache.put(cacheKey, out.clone()));
  return out;
}

// === v7.4 : sitemap vivant sous le domaine principal ===
// /sitemap.xml relaie la fonction Supabase `sitemap`, qui lit les sources
// publiques à chaque appel (cache interne 60 s). Aucun repli vers le fichier
// statique du build : une panne de l'amont répond 503, le moteur réessaie.
// L'amont n'appelle jamais guardiens.fr/sitemap.xml : pas de boucle.
const LIVE_SITEMAP_URL = 'https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/sitemap';
const SITEMAP_TIMEOUT_MS = 15000;
const SITEMAP_MAX_BYTES = 5 * 1024 * 1024;
const SITEMAP_LOC_PREFIX = '<loc>https://guardiens.fr/';

async function serveLiveSitemap(request, fetchImpl = fetch) {
  const method = request.method;
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });
  }
  const fail = (reason) =>
    new Response(method === 'HEAD' ? null : 'Sitemap temporairement indisponible.\n', {
      status: 503,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-store',
        'retry-after': '600',
        'x-sitemap-status': reason,
      },
    });

  let upstream;
  try {
    upstream = await fetchImpl(LIVE_SITEMAP_URL, {
      method: 'GET',
      headers: { accept: 'application/xml' },
      signal: AbortSignal.timeout(SITEMAP_TIMEOUT_MS),
    });
  } catch (_e) {
    return fail('upstream-unreachable');
  }
  if (upstream.status !== 200) return fail('upstream-' + upstream.status);
  const declared = Number(upstream.headers.get('content-length') || 0);
  if (declared > SITEMAP_MAX_BYTES) return fail('too-large');

  let body;
  try {
    body = await upstream.text();
  } catch (_e) {
    return fail('upstream-truncated');
  }
  if (body.length > SITEMAP_MAX_BYTES) return fail('too-large');
  const trimmed = body.trim();
  if (!trimmed.startsWith('<?xml') || !/<urlset[\s>]/.test(trimmed) || !trimmed.endsWith('</urlset>')) {
    return fail('invalid-xml');
  }
  const locs = trimmed.match(/<loc>[^<]*<\/loc>/g) || [];
  if (locs.length === 0) return fail('empty');
  if (locs.some((l) => !l.startsWith(SITEMAP_LOC_PREFIX))) return fail('foreign-host');

  return new Response(method === 'HEAD' ? null : body, {
    status: 200,
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'no-store',
      'x-sitemap-status': 'live',
      'x-sitemap-urls': String(locs.length),
    },
  });
}

// === v10 : sitemap gardé une heure ===
// Une lecture de la fonction Supabase coûte environ 1,8 s. Seule une réponse
// validée par serveLiveSitemap (200, XML complet, adresses du site) est gardée.
const SITEMAP_CACHE_KEY = `https://${LOVABLE_ORIGIN_HOST}/__guardiens-edge/sitemap.xml?v=1`;
const SITEMAP_TTL = 3600;

async function serveCachedSitemap(request, ctx, fetchImpl = fetch) {
  const method = request.method;
  if (method !== 'GET' && method !== 'HEAD') return serveLiveSitemap(request, fetchImpl);
  const cache = caches.default;
  const key = new Request(SITEMAP_CACHE_KEY, { method: 'GET' });
  const cached = await cache.match(key);
  if (cached) {
    const hit = new Response(method === 'HEAD' ? null : cached.body, cached);
    hit.headers.set('x-sitemap-cache', 'hit');
    return hit;
  }
  const live = await serveLiveSitemap(new Request(request.url, { method: 'GET' }), fetchImpl);
  if (live.status !== 200) {
    return method === 'HEAD' ? new Response(null, live) : live;
  }
  const out = new Response(live.body, live);
  out.headers.set('cache-control', `public, max-age=${SITEMAP_TTL}`);
  out.headers.set('x-sitemap-cache', 'miss');
  ctx.waitUntil(cache.put(key, out.clone()));
  return method === 'HEAD' ? new Response(null, out) : out;
}

// === v7.4 : anciennes variantes ?lang= ===
// Guardiens est monolingue depuis le 17/08/2026 et l'application n'émet aucun
// lien ?lang=. Les variantes encore connues de Google reçoivent une vraie
// redirection permanente vers l'URL sans ce paramètre (les autres paramètres
// sont conservés), au lieu d'un 200 canonicalisé.
function langRedirect(urlObj, method) {
  if (method !== 'GET' && method !== 'HEAD') return null;
  if (!urlObj.searchParams.has('lang')) return null;
  const target = new URL(urlObj.toString());
  target.protocol = 'https:';
  target.hostname = CANONICAL_ORIGIN;
  target.port = '';
  target.searchParams.delete('lang');
  return new Response(null, {
    status: 301,
    headers: { location: target.toString(), 'cache-control': 'public, max-age=86400' },
  });
}

// === v8 : cache HTML du rendu serveur et bascule des robots (20/12/2026) ===
// Mêmes règles que l'origine (src/lib/ssr/htmlCache.server.ts et guessMobile
// de src/server.ts). Une page n'est stockée que si l'origine confirme la même
// variante : un écart de règles ne garde donc rien de faux.
const SSR_PUBLIC_FAMILIES =
  /^\/(?:$|(?:tarifs|faq|contact|a-propos|manifeste|gardien-urgence|grades|associations|actualites|guides|house-sitting|departement|races|auteurs|gardiens|annonces|petites-missions|sorties|projets|pros)(?:\/|$))/;
const SSR_PRIVATE_LEAF = /\/(?:creer|proposer|publier|alertes|modifier|edit|demo)(?:\/|$)/;
const SSR_TRACKING_PARAM = /^(?:utm_[a-z]+|fbclid|gclid|msclkid|ref)$/i;
// v12 : paramètres de Google que l'origine ne connaît pas. Ils lui sont cachés, sinon elle
// déclare la page non gardable. Le navigateur, lui, les garde dans son adresse.
const GOOGLE_PARAM = /^(?:gad_[a-z]+|gbraid|wbraid|srsltid)$/i;
const SSR_CRAWLER_RE =
  /bot\b|bot\/|crawl|spider|slurp|facebookexternalhit|whatsapp\/|telegrambot|prerender|bingpreview|linkedinbot|embedly|quora link|pinterestbot|pinterest\/0|vkshare|yandex|baidu|duckduck|applebot|gptbot|claude|perplexity|anthropic|ccbot|bytespider|amazonbot|mistral|google-inspectiontool|googleother/i;
const HTML_FRESH_MS = 5 * 60 * 1000;
// v11 : une copie dont la version est toujours en ligne sert bien au-delà de 15 minutes.
// Annonces, profils, entraide et sorties changent dans la journée : 1 heure. Le reste : 24 heures.
const HTML_KEEP_S = 15 * 60;
const HTML_KEEP_LIVE_S = 60 * 60;
const HTML_KEEP_DAY_S = 24 * 60 * 60;
const HTML_LIVE_FAMILIES = /^\/(?:annonces|gardiens|petites-missions|sorties|projets)(?:\/|$)/;
const HTML_STORED_AT = 'x-guardiens-html-stored-at';
const HTML_ENTRY = 'x-guardiens-html-entry';
const HTML_ENTRY_RE = /<script\b[^>]*\bsrc="(\/assets\/[A-Za-z0-9_.-]+\.js)"/;
const ENTRY_CHECK_TIMEOUT_MS = 1500;

function ssrMobile(request) {
  const ua = request.headers.get('user-agent') || '';
  if (!ua || SSR_CRAWLER_RE.test(ua)) return false;
  if (request.headers.get('sec-ch-ua-mobile') === '?1') return true;
  if (/iPad|Tablet/i.test(ua)) return false;
  return /Mobi|iPhone|iPod|Android.+Mobile/i.test(ua);
}

/** Clé de cache, ou null si la page n'est pas gardable. */
function htmlCacheKey(request, urlObj) {
  if (request.method !== 'GET') return null;
  const path = canonicalPath(urlObj.pathname);
  if (!SSR_PUBLIC_FAMILIES.test(path) || SSR_PRIVATE_LEAF.test(path)) return null;
  for (const name of urlObj.searchParams.keys()) if (!SSR_TRACKING_PARAM.test(name) && !GOOGLE_PARAM.test(name)) return null;
  const variant = ssrMobile(request) ? 'm' : 'd';
  return {
    variant,
    path,
    key: new Request(`https://${CANONICAL_ORIGIN}${path}?__ssr=${variant}`, { method: 'GET' }),
  };
}

function forcedReload(request) {
  const cc = (request.headers.get('cache-control') || '').toLowerCase();
  const pragma = (request.headers.get('pragma') || '').toLowerCase();
  return cc.includes('no-cache') || pragma.includes('no-cache');
}

// L'hébergement Lovable pose un cookie technique Cloudflare (__cf_bm, domaine
// lovable.app) sur chaque réponse (constat du 20/12/2026). Il est retiré de la
// copie gardée ; tout autre cookie interdit le stockage.
const CF_TECH_COOKIE_RE = /^\s*(?:__cf_bm|_cfuvid|cf_clearance)=/i;

function setCookies(headers) {
  if (typeof headers.getSetCookie === 'function') return headers.getSetCookie();
  const raw = headers.get('set-cookie');
  return raw ? [raw] : [];
}

function isStorableHtml(response, variant) {
  const h = response.headers;
  return (
    response.status === 200 &&
    (h.get('content-type') || '').includes('text/html') &&
    h.has('x-ssr-cacheable') &&
    !h.has('x-ssr-failed') &&
    setCookies(h).every((c) => CF_TECH_COOKIE_RE.test(c)) &&
    h.get('x-ssr-variant') === variant
  );
}

/**
 * Copie stockée : l'API de cache refuse une réponse « private, no-cache ». Le nom du fichier
 * d'entrée est noté avec elle ; sans lui, la copie garde l'ancienne durée de 15 minutes.
 */
async function toStored(response, path) {
  const html = await response.text();
  const entry = (html.match(HTML_ENTRY_RE) || [])[1];
  const keep = !entry ? HTML_KEEP_S : HTML_LIVE_FAMILIES.test(path) ? HTML_KEEP_LIVE_S : HTML_KEEP_DAY_S;
  const out = new Response(html, { status: response.status, headers: response.headers });
  out.headers.set('cache-control', `public, max-age=${keep}`);
  out.headers.set(HTML_STORED_AT, String(Date.now()));
  if (entry) out.headers.set(HTML_ENTRY, entry);
  out.headers.delete('content-length');
  out.headers.delete('set-cookie');
  // Copie gardée en clair : avec « content-encoding » conservé, le cache rend
  // des octets déjà compressés que le Worker compresse une seconde fois
  // (constaté dans workerd le 20/12/2026). Cloudflare recompresse en sortie.
  out.headers.delete('content-encoding');
  return out;
}

/**
 * La version de cette copie est-elle toujours en ligne ? Une publication Lovable retire les
 * fichiers de la version précédente (constat du 24/12/2026 : 404 à l'origine) : une copie qui
 * les cite s'afficherait avec des boutons sans effet. La question va à l'origine, jamais au
 * cache des fichiers, qui garde un an des morceaux d'anciennes versions.
 */
async function entryIsLive(cached) {
  const entry = cached.headers.get(HTML_ENTRY);
  if (!entry) return true; // copie courte, 15 minutes au plus
  return (await entryStatus(entry)) === 200;
}

/** Statut du fichier d'entrée à l'origine, 0 quand elle ne répond pas. */
async function entryStatus(entry) {
  try {
    const r = await fetch(`https://${LOVABLE_ORIGIN_HOST}${entry}`, {
      method: 'HEAD',
      redirect: 'manual',
      headers: { 'x-forwarded-host': CANONICAL_ORIGIN, 'x-forwarded-proto': 'https', 'x-lovable-skip-redirect': '1' },
      signal: AbortSignal.timeout(ENTRY_CHECK_TIMEOUT_MS),
    });
    return r.status;
  } catch (_e) {
    return 0;
  }
}

// === v12 : stockage commun à tous les centres (Workers KV) ===
// Une valeur : les en-têtes en JSON sur la première ligne, puis le HTML. Une panne du stockage
// ne casse jamais une page : la lecture rend « rien », l'écriture est ignorée.
const KV_PREFIX = 'html:1:';
const KV_CACHE_TTL_S = 30;
const KV_READ_TIMEOUT_MS = 1000;
const KV_HEADERS = ['content-type', 'x-ssr-cacheable', 'x-ssr-variant', 'x-ssr-passes', 'x-ssr-queries', 'referrer-policy', 'x-content-type-options', 'cache-control', HTML_STORED_AT, HTML_ENTRY];

const kvKey = (slot) => KV_PREFIX + slot.variant + ':' + slot.path;

async function readShared(kv, slot) {
  let timer;
  try {
    const raw = await Promise.race([
      kv.get(kvKey(slot), { type: 'text', cacheTtl: KV_CACHE_TTL_S }),
      new Promise((resolve) => { timer = setTimeout(() => resolve(null), KV_READ_TIMEOUT_MS); }),
    ]);
    if (!raw) return undefined;
    const cut = raw.indexOf('\n');
    const copy = new Response(raw.slice(cut + 1), { status: 200, headers: JSON.parse(raw.slice(0, cut)) });
    return remainingSeconds(copy) > 0 ? copy : undefined;
  } catch (_e) {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

async function writeShared(kv, slot, stored) {
  const headers = KV_HEADERS.filter((h) => stored.headers.has(h)).map((h) => [h, stored.headers.get(h)]);
  const ttl = Math.max(60, remainingSeconds(stored));
  await kv.put(kvKey(slot), JSON.stringify(headers) + '\n' + (await stored.text()), { expirationTtl: ttl });
}

/** Secondes de garde qu'il reste à une copie, d'après sa date et sa durée. */
function remainingSeconds(copy) {
  const keep = Number((/max-age=(\d+)/.exec(copy.headers.get('cache-control') || '') || [])[1] || 0);
  const age = (Date.now() - Number(copy.headers.get(HTML_STORED_AT) || 0)) / 1000;
  return Math.floor(keep - age);
}

// === v14 : fichiers et versions gardés après une publication ===
const FILE_LIST_PATH = '/fichiers-version.json';
const FILE_NAME_RE = /^[\w.-]+\.(?:js|css)$/;
const FILE_PREFIX = 'fichier:1:';
const FILE_INDEX = 'fichiers:1';
const FILE_TTL_S = 3 * 24 * 60 * 60;
const FILE_RENEW_MS = 24 * 60 * 60 * 1000;
const FILE_PARALLEL = 10;
const FILE_LIST_MAX = 5000;
const VERSIONS = 'versions:1';
const VERSIONS_MAX = 60;
const OLD_VERSION_MS = 24 * 60 * 60 * 1000;

/** Fichier rangé au passage d'une publication, ou null. Une panne du stockage rend null. */
async function keptFile(kv, pathname) {
  const name = canonicalPath(pathname).replace(/^\/assets\//, '');
  if (!kv || !FILE_NAME_RE.test(name)) return null;
  try {
    const body = await kv.get(FILE_PREFIX + name, { type: 'arrayBuffer', cacheTtl: 3600 });
    return body ? { body, type: name.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8' } : null;
  } catch (_e) {
    return null;
  }
}

function sendKeptFile(kept, cacheKey, cache, ctx) {
  const out = new Response(kept.body, {
    status: 200,
    headers: {
      'content-type': kept.type,
      'cache-control': `public, max-age=${IMMUTABLE_TTL}, immutable`,
      'x-content-type-options': 'nosniff',
      'x-guardiens-asset-cache': 'garde',
    },
  });
  if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(cache.put(cacheKey, out.clone()).catch(() => {}));
  return out;
}

/** Versions dont tous les fichiers sont gardés, la plus récente d'abord : [{ entry, at }]. */
async function keptVersions(kv) {
  if (!kv) return [];
  let timer;
  try {
    const list = await Promise.race([
      kv.get(VERSIONS, { type: 'json', cacheTtl: KV_CACHE_TTL_S }),
      new Promise((resolve) => { timer = setTimeout(() => resolve(null), KV_READ_TIMEOUT_MS); }),
    ]);
    return Array.isArray(list) ? list : [];
  } catch (_e) {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Où en est la version de cette copie : 'courante', 'ancienne' (remplacée, fichiers gardés ; la
 * copie elle-même ne vit que 24 heures) ou 'inconnue' (la question va alors à l'origine, comme en v13).
 */
function versionState(copy, versions) {
  const i = versions.findIndex((v) => v.entry === copy.headers.get(HTML_ENTRY));
  if (i === 0) return 'courante';
  return i > 0 ? 'ancienne' : 'inconnue';
}

/**
 * Range les fichiers de la version en ligne, puis l'inscrit. Une version à moitié rangée n'est
 * jamais inscrite : le passage suivant reprend où celui-ci s'est arrêté.
 */
async function keepVersion(kv, entry, start) {
  const versions = await keptVersions(kv);
  const r = await fetchOrigin(new Request(`https://${CANONICAL_ORIGIN}${FILE_LIST_PATH}`, { headers: { accept: 'application/json', 'cache-control': 'no-cache' } }));
  const list = r.status === 200 ? await r.json().catch(() => null) : null;
  const names = list && Array.isArray(list.files) ? list.files.filter((f) => typeof f === 'string' && FILE_NAME_RE.test(f)) : [];
  if (!names.includes(entry.replace('/assets/', '')) || names.length > FILE_LIST_MAX) return 'sans liste';

  const index = (await kv.get(FILE_INDEX, { type: 'json' })) || {};
  for (const [name, at] of Object.entries(index)) if (start - at > FILE_TTL_S * 1000) delete index[name];
  const todo = names.filter((n) => !(start - index[n] < FILE_RENEW_MS));
  let missing = todo.length;
  const worker = async () => {
    while (todo.length && Date.now() - start < WARM_BUDGET_MS) {
      const name = todo.shift();
      try {
        const file = await fetchOrigin(new Request(`https://${CANONICAL_ORIGIN}/assets/${name}`));
        if (file.status !== 200 || !/javascript|css/.test(file.headers.get('content-type') || '')) continue;
        await kv.put(FILE_PREFIX + name, await file.arrayBuffer(), { expirationTtl: FILE_TTL_S });
        index[name] = start;
        missing--;
      } catch (_e) {
        // Le fichier sera repris au passage suivant.
      }
    }
  };
  await Promise.all(Array.from({ length: FILE_PARALLEL }, worker));
  await kv.put(FILE_INDEX, JSON.stringify(index));
  if (missing) return `${missing} fichiers en attente`;

  const withdrawn = Date.parse(list.avant || '') || 0;
  const others = versions.filter((v, i) => v.entry !== entry && v.at >= withdrawn && start - (i ? versions[i - 1].at : start) < OLD_VERSION_MS);
  // Une version déjà en tête garde son heure d'arrivée : elle date la fin de la précédente.
  const at = versions[0] && versions[0].entry === entry ? versions[0].at : start;
  await kv.put(VERSIONS, JSON.stringify([{ entry, at, seen: start }, ...others].slice(0, VERSIONS_MAX)));
  return `version gardee, ${names.length} fichiers`;
}

/** Range une page fraîche dans le centre et dans le stockage commun. */
async function keepHtml(response, slot, cache, kv) {
  const stored = await toStored(response, slot.path);
  const shared = kv ? writeShared(kv, slot, stored.clone()) : null;
  await Promise.allSettled([cache ? cache.put(slot.key, stored) : null, shared]);
}

/** Réponse au navigateur : jamais gardée hors du Worker. */
function toClient(response, state, place) {
  const out = new Response(NO_BODY_STATUSES.has(response.status) ? null : response.body, response);
  if ((out.headers.get('content-type') || '').includes('text/html')) {
    out.headers.set('cache-control', 'private, no-cache');
  }
  out.headers.delete(HTML_STORED_AT);
  out.headers.delete(HTML_ENTRY);
  out.headers.set('x-guardiens-html', state);
  if (place) out.headers.set('server-timing', `html;desc=${state}, lieu;desc=${place}`);
  // Cookie technique de l'hébergement (domaine lovable.app) : inutile au navigateur.
  const cookies = setCookies(out.headers);
  if (cookies.length) {
    out.headers.delete('set-cookie');
    for (const c of cookies) if (!CF_TECH_COOKIE_RE.test(c)) out.headers.append('set-cookie', c);
  }
  return out;
}

/**
 * HTML du rendu serveur, depuis le cache edge quand c'est possible. Une panne
 * de lecture du cache retombe sur l'origine, une panne d'écriture est ignorée.
 */
async function serveSsrHtml(request, urlObj, ctx, cache, kv, strict = false) {
  const slot = htmlCacheKey(request, urlObj);
  if (!slot || !cache) return toClient(await fetchOrigin(request), 'bypass');
  const canWait = Boolean(ctx && typeof ctx.waitUntil === 'function');
  const forced = forcedReload(request);
  let versions = [];

  if (!forced) {
    let local;
    try {
      local = await cache.match(slot.key);
    } catch (_e) {
      local = undefined;
    }
    versions = await keptVersions(kv);
    // v14 : une copie d'une version remplacée attend, le stockage commun a peut-être mieux.
    const older = local && versionState(local, versions) === 'ancienne' ? local : undefined;
    const served = local && !older && (await serveCopy(local, 'centre'));
    if (served) return served;
    // La copie du centre est absente ou d'une version retirée : celle des autres centres ?
    const shared = kv ? await readShared(kv, slot) : undefined;
    const retired = !older && local && shared && shared.headers.get(HTML_ENTRY) === local.headers.get(HTML_ENTRY);
    if (shared && !retired) {
      const forCentre = shared.clone();
      const ok = await serveCopy(shared, 'commun');
      if (ok) {
        forCentre.headers.set('cache-control', `public, max-age=${Math.max(1, remainingSeconds(forCentre))}`);
        if (canWait) ctx.waitUntil(cache.put(slot.key, forCentre).catch(() => {}));
        return ok;
      }
    }
    const last = older && (await serveCopy(older, 'centre'));
    if (last) return last;
  }

  const response = await fetchPage(request, urlObj);
  if (isStorableHtml(response, slot.variant)) {
    const forClient = response.clone();
    const put = keepHtml(response, slot, cache, kv).catch(() => {});
    if (canWait) ctx.waitUntil(put);
    return toClient(forClient, forced ? 'forced' : 'miss', 'origine');
  }
  return toClient(response, 'bypass');

  /** La copie si elle est servable, sinon null. Passé 5 minutes, elle est refaite derrière. */
  async function serveCopy(copy, place) {
    const fresh = Date.now() - Number(copy.headers.get(HTML_STORED_AT) || 0) < HTML_FRESH_MS;
    if (!fresh && !canWait) return null;
    const version = versionState(copy, versions);
    if (version === 'ancienne' && (strict || !canWait)) return null;
    if (version === 'inconnue' && (!fresh || kv) && !(await entryIsLive(copy))) return null;
    if (fresh && version !== 'ancienne') return toClient(copy, 'hit', place);
    // Rafraîchissement en arrière-plan, sans cookie ni en-tête conditionnel.
    const headers = new Headers(request.headers);
    for (const h of ['cookie', 'authorization', 'if-none-match', 'if-modified-since', 'cache-control', 'pragma']) headers.delete(h);
    ctx.waitUntil(
      fetchPage(new Request(request.url, { method: 'GET', headers }), urlObj)
        .then((page) => {
          if (isStorableHtml(page, slot.variant)) return keepHtml(page, slot, cache, kv);
          // Page retirée ou déplacée : la copie disparaît partout, sans attendre sa fin de garde.
          const gone = page.status === 404 || page.status === 410 || (page.status >= 300 && page.status < 400);
          return gone ? Promise.allSettled([cache.delete(slot.key), kv ? kv.delete(kvKey(slot)) : null]) : null;
        })
        .catch(() => {}),
    );
    return toClient(copy, version === 'ancienne' ? 'old' : 'stale', place);
  }
}

/** Page gardable, demandée sans les paramètres de Google. Une redirection les retrouve. */
async function fetchPage(request, urlObj) {
  const kept = [...urlObj.searchParams].filter(([name]) => !GOOGLE_PARAM.test(name));
  if (kept.length === [...urlObj.searchParams].length) return fetchOrigin(request);
  const search = new URLSearchParams(kept).toString();
  const response = await fetchOrigin(request, search ? `?${search}` : '');
  return response.status >= 300 && response.status < 400 ? fetchOrigin(request) : response;
}

/**
 * HTML d'un robot : rendu serveur à l'adresse canonique. Une 5xx ou une lecture en échec
 * pendant le rendu donne un seul nouvel essai sans cache ; sinon la première réponse est servie.
 */
async function serveBot(request, canonicalUrl, ctx, kv) {
  const canonical = new Request(canonicalUrl, request);
  const markBot = (r) => {
    const out = new Response(NO_BODY_STATUSES.has(r.status) ? null : r.body, r);
    out.headers.set('x-guardiens-bot', 'ssr');
    return out;
  };
  const first = await serveSsrHtml(canonical, new URL(canonicalUrl), ctx, edgeCache(), kv, true);
  if (first.status < 500 && !first.headers.has('x-ssr-failed')) return markBot(first);
  let retry = null;
  try {
    retry = toClient(await fetchOrigin(canonical), 'retry');
  } catch (_e) {
    retry = null;
  }
  if (retry && retry.status < 500 && !retry.headers.has('x-ssr-failed')) return markBot(retry);
  if (first.status < 500 || !retry) return markBot(first);
  return markBot(retry);
}

function edgeCache() {
  try {
    return typeof caches !== 'undefined' && caches.default ? caches.default : null;
  } catch (_e) {
    return null;
  }
}

const sharedStore = (env) => (env && env.HTML_KV && env.SSR_HTML_CACHE === '1' ? env.HTML_KV : null);

// === v12 : préparation des pages après une publication ===
// Pages les plus vues au téléphone et à l'ordinateur (mesures du 12 au 26/12/2026). Les annonces
// en ligne s'y ajoutent, lues dans le sitemap, au téléphone seulement.
const WARM_PAGES = [
  '/', '/annonces', '/petites-missions', '/sorties', '/actualites', '/guides', '/associations', '/tarifs', '/a-propos', '/faq',
  '/actualites/c-est-quoi-le-house-sitting', '/races/dog-berger-creole', '/associations/le-repere-champeon', '/guides/lyon',
  '/house-sitting', '/races', '/guides/marrakech', '/house-sitting/lyon', '/house-sitting/paris', '/house-sitting/tahiti', '/departement/la-reunion', '/departement/martinique',
];
const WARM_ADS_MAX = 40;
const WARM_STATE = 'warm:1';
const WARM_LIVE_EVERY_MS = 50 * 60 * 1000;
const WARM_ALL_EVERY_MS = 20 * 60 * 60 * 1000;
const WARM_BUDGET_MS = 50 * 1000;
const WARM_PARALLEL = 4;
const WARM_UA = {
  m: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36 GuardiensPreparation',
  d: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36 GuardiensPreparation',
};

/** Rend une page à neuf et la range. Renvoie son fichier d'entrée, ou null. */
async function warmPage(path, variant, kv) {
  const request = new Request(`https://${CANONICAL_ORIGIN}${path}`, {
    headers: { 'user-agent': WARM_UA[variant], accept: 'text/html', 'cache-control': 'no-cache' },
  });
  const slot = htmlCacheKey(request, new URL(request.url));
  const page = await fetchOrigin(request);
  if (!slot || !isStorableHtml(page, variant)) return null;
  const stored = await toStored(page, slot.path);
  const entry = stored.headers.get(HTML_ENTRY);
  if (!entry) return null;
  await writeShared(kv, slot, stored);
  return entry;
}

/** Adresses du sitemap, sans paramètre. Une panne rend une liste vide. */
async function sitemapPaths() {
  try {
    const r = await serveLiveSitemap(new Request(`https://${CANONICAL_ORIGIN}/sitemap.xml`));
    if (r.status !== 200) return [];
    const found = (await r.text()).matchAll(/<loc>https:\/\/guardiens\.fr(\/[^<?#]*)<\/loc>/g);
    return [...new Set([...found].map((m) => m[1]))];
  } catch (_e) {
    return [];
  }
}

const liveAdPaths = async () => (await sitemapPaths()).filter((p) => p.startsWith('/annonces/')).slice(0, WARM_ADS_MAX);

// === v13 : la suite, toutes les pages qui reçoivent des visiteurs de Google ===
// Au téléphone seulement, par tranches d'une minute, une fois la version stable : des
// publications rapprochées ne coûtent donc que les pages de WARM_PAGES.
const TAIL_STATE = 'warm:suite:1';
const TAIL_FAMILIES = ['house-sitting', 'guides', 'actualites', 'races', 'departement', 'associations'];
const TAIL_QUIET_MS = 20 * 60 * 1000;
const TAIL_SLICE = 60;
const TAIL_DAY_MAX = 1800;
// Une copie de la version en ligne plus jeune que cela n'est pas refaite. 20 heures entre deux
// passages complets, plus 3 heures : toujours sous les 24 heures de garde.
const TAIL_RECENT_MS = 3 * 60 * 60 * 1000;

async function tailPaths() {
  const all = await sitemapPaths();
  const first = new Set(WARM_PAGES);
  return TAIL_FAMILIES.flatMap((f) => all.filter((p) => p.split('/')[1] === f && !first.has(p)));
}

/** Une tranche de la suite. `state` est l'état de la préparation principale, version en ligne. */
async function prepareTail(kv, state, start) {
  if (!state.allAt || start - state.allAt < TAIL_QUIET_MS) return 'idle';
  let tail = (await kv.get(TAIL_STATE, { type: 'json', cacheTtl: KV_CACHE_TTL_S })) || {};
  const day = new Date(start).toISOString().slice(0, 10);
  const spent = tail.day === day ? tail.spent : 0;
  if (tail.pass !== state.allAt) {
    if (spent >= TAIL_DAY_MAX) return 'idle';
    const paths = await tailPaths();
    if (!paths.length) return 'suite: sitemap vide';
    tail = { pass: state.allAt, paths, next: 0, done: 0, kept: 0, failed: 0 };
  }
  if (tail.next >= tail.paths.length || spent >= TAIL_DAY_MAX) return 'idle';

  const slice = tail.paths.slice(tail.next, tail.next + Math.min(TAIL_SLICE, TAIL_DAY_MAX - spent));
  let taken = 0;
  let rendered = 0;
  const worker = async () => {
    while (taken < slice.length && Date.now() - start < WARM_BUDGET_MS) {
      const path = slice[taken++];
      const copy = await readShared(kv, { variant: 'm', path });
      if (
        copy &&
        copy.headers.get(HTML_ENTRY) === state.entry &&
        start - Number(copy.headers.get(HTML_STORED_AT) || 0) < TAIL_RECENT_MS
      ) {
        tail.kept++;
        continue;
      }
      rendered++;
      if (await warmPage(path, 'm', kv).catch(() => null)) tail.done++;
      else tail.failed++;
    }
  };
  await Promise.all(Array.from({ length: WARM_PARALLEL }, worker));
  tail.next += taken;
  tail.day = day;
  tail.spent = spent + rendered;
  await kv.put(TAIL_STATE, JSON.stringify(tail));
  return `suite ${tail.next}/${tail.paths.length}, ${tail.done} ok, ${tail.kept} deja la, ${tail.failed} ko`;
}

/**
 * Passage programmé, chaque minute. Rien à faire, le cas courant : une seule question légère à
 * l'origine. Une origine muette ne vaut pas publication : on attend le passage suivant.
 */
async function prepare(env) {
  const kv = sharedStore(env);
  if (!kv) return 'off';
  const start = Date.now();
  const state = (await kv.get(WARM_STATE, { type: 'json', cacheTtl: KV_CACHE_TTL_S })) || {};
  const status = state.entry ? await entryStatus(state.entry) : 404;
  if (status !== 200 && status !== 404) return 'origin-silent';
  const published = status === 404;
  const all = published || start - (state.allAt || 0) > WARM_ALL_EVERY_MS;
  if (!all && start - (state.liveAt || 0) < WARM_LIVE_EVERY_MS) {
    // v14 : les fichiers d'abord. Tant qu'il en manque, chaque passage les reprend ; ensuite, une
    // fois par demi-journée, pour qu'ils ne s'effacent pas sous une version qui dure.
    const [current] = await keptVersions(kv);
    if (!current || current.entry !== state.entry || start - current.seen > FILE_RENEW_MS / 2) {
      const kept = await keepVersion(kv, state.entry, start).catch(() => 'fichiers: panne');
      if (kept !== 'sans liste') return kept;
    }
    return prepareTail(kv, state, start);
  }

  // L'accueil d'abord : il donne la version en ligne. Pas encore stable : passage suivant.
  const entry = await warmPage('/', 'm', kv);
  if (!entry || (await entryStatus(entry)) !== 200) return 'not-ready';
  const files = published ? await keepVersion(kv, entry, start).catch(() => 'fichiers: panne') : '';

  const pages = WARM_PAGES.filter((p) => all || HTML_LIVE_FAMILIES.test(p));
  const jobs = [
    ...pages.filter((p) => p !== '/').map((p) => [p, 'm']),
    ...(await liveAdPaths()).map((p) => [p, 'm']),
    ...(all ? [['/', 'd']] : []),
    ...pages.filter((p) => p !== '/').map((p) => [p, 'd']),
  ];
  let done = 1;
  let failed = 0;
  const worker = async () => {
    while (jobs.length && Date.now() - start < WARM_BUDGET_MS) {
      const [path, variant] = jobs.shift();
      const ok = await warmPage(path, variant, kv).catch(() => null);
      if (ok) done++;
      else failed++;
    }
  };
  await Promise.all(Array.from({ length: WARM_PARALLEL }, worker));
  await kv.put(WARM_STATE, JSON.stringify({ entry, liveAt: start, allAt: all ? start : state.allAt, done, failed, left: jobs.length }));
  return `${published ? 'published' : 'refreshed'} ${done} ok, ${failed} ko, ${jobs.length} left ${files}`;
}

const guardiensWorker = {
  async fetch(request, env, ctx) {
    const urlObj = new URL(request.url);
    const pathname = urlObj.pathname;
    const debug = Boolean(env && (env.WORKER_DEBUG === '1' || env.PRERENDER_DEBUG === '1'));

    // 308 et non 301 : préserve la méthode et le corps sur un POST.
    if (urlObj.hostname === 'www.guardiens.fr') {
      const target = `https://${CANONICAL_ORIGIN}${pathname}${urlObj.search}`;
      return new Response(null, { status: 308, headers: { location: target, 'cache-control': 'public, max-age=3600' } });
    }

    // === v7.4 : sitemap vivant, puis redirection des variantes ?lang= ===
    if (pathname === '/sitemap.xml') return serveCachedSitemap(request, ctx);
    const langResponse = langRedirect(urlObj, request.method);
    if (langResponse) return langResponse;

    // Fichiers à empreinte : GET sans Range uniquement, jamais de réponse partielle stockée.
    if (request.method === 'GET' && !request.headers.get('range') && isImmutableAsset(pathname)) {
      return serveImmutableAsset(request, ctx, sharedStore(env));
    }
    if (request.method === 'GET' && !request.headers.get('range') && isStaticPublic(pathname)) {
      return serveStaticPublic(request, ctx);
    }

    // v15 : barres doublées, une seule adresse par page. Domaine écrit en dur : jamais un autre site.
    if ((request.method === 'GET' || request.method === 'HEAD') && pathname.includes('//')) {
      const target = `https://${CANONICAL_ORIGIN}${pathname.replace(/\/{2,}/g, '/')}${urlObj.search}`;
      return new Response(null, { status: 301, headers: { location: target, 'cache-control': 'public, max-age=3600' } });
    }

    // Adresse canonique d'un robot : sans paramètre, sans barre finale.
    const url = normalizePrerenderUrl(request.url);
    const normalizedPath = new URL(url).pathname;
    const { isBot, ua, reasons } = detectBot(request, normalizedPath);
    const diag = (status) =>
      debug
        ? {
            'X-Worker-Version': 'guardiens-prerender-v15',
            'X-Worker-Status': status,
            'X-Worker-Bot': String(isBot),
            'X-Worker-UA': ua || '(empty)',
            'X-Worker-Reasons': reasons.join(',') || 'none',
          }
        : {};

    try {
      // Robot sur un écran privé : la coquille de l'application porte noindex.
      if (isBot && reasons.includes('non-indexable-route')) {
        const r = await fetchOrigin(request);
        const o = new Response(NO_BODY_STATUSES.has(r.status) ? null : r.body, r);
        o.headers.set('x-robots-tag', 'noindex');
        return withDiagHeaders(o, diag('bot-private'), debug);
      }
      // Robot sur une page : rendu serveur, adresse canonique, variante ordinateur.
      if (isBot && reasons.length === 0) {
        return withDiagHeaders(await serveBot(request, url, ctx, sharedStore(env)), diag('bot-ssr'), debug);
      }
      // Visiteur : rendu serveur depuis le cache edge quand il est actif.
      if (!isBot && env && env.SSR_HTML_CACHE === '1') {
        return withDiagHeaders(await serveSsrHtml(request, urlObj, ctx, edgeCache(), sharedStore(env)), diag('visitor'), debug);
      }
      return withDiagHeaders(await fetchOrigin(request), diag('origin'), debug);
    } catch (e) {
      if (debug) console.error('[worker] origine indisponible', String(e && e.message));
      return originUnavailable(request);
    }
  },
};

// === v7.7 : en-têtes de sécurité (lot HOME4, 13/11/2026) ===
// Audit de la home : la page s'affichait dans un cadre tiers, sans
// X-Frame-Options ni Permissions-Policy, HSTS à 30 jours. Les en-têtes sont
// posés en sortie, sur toute réponse du Worker. Une erreur ici rend la
// réponse d'origine telle quelle : la sécurité ajoutée ne casse jamais le site.
const SECURITY_HEADERS = {
  'strict-transport-security': 'max-age=31536000',
  'x-frame-options': 'SAMEORIGIN',
  'permissions-policy': 'camera=(), microphone=(self), geolocation=(self), usb=(), bluetooth=(), serial=(), midi=()',
};
const FRAME_CSP = "frame-ancestors 'self'";

function withSecurityHeaders(response) {
  try {
    if (!response || response.status === 101 || response.webSocket) return response;
    const out = new Response(NO_BODY_STATUSES.has(response.status) ? null : response.body, response);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) out.headers.set(k, v);
    const ct = out.headers.get('content-type') || '';
    if (ct.includes('text/html') && !out.headers.has('content-security-policy')) {
      out.headers.set('content-security-policy', FRAME_CSP);
    }
    return out;
  } catch (_e) {
    return response;
  }
}

export default {
  async fetch(request, env, ctx) {
    const response = await guardiensWorker.fetch(request, env, ctx);
    return withSecurityHeaders(response);
  },
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(prepare(env).then((r) => (r === 'idle' ? null : console.log('[preparation]', r))).catch((e) => console.error('[preparation]', String(e && e.message))));
  },
};
