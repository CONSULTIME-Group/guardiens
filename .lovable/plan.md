# Audit GA4 de Guardiens (lecture seule)

## Constat principal
Le code n'envoie à GA4 que des pages vues. Aucun événement GA4 nommé `purchase`, `close_convert_lead`, `qualify_lead`, `sign_up`, `generate_lead` ou `ads_conversion_S_inscrire_1` n'existe dans le projet. Zéro événement clé sur sept.–déc. 2026 est donc le résultat attendu du code actuel, pas une panne de collecte.

## Faits lus dans le code

| Sujet | Où | Ce que fait le code |
|---|---|---|
| Initialisation | `src/main.tsx` appelle `initConsent()` ; `src/lib/cookieConsent.ts` (`initConsent`, `initConsentDefaults`, `loadGoogleAnalytics`) | Aucun script dans `index.html` (commentaire ligne 179). Consent Mode v2 posé à « denied », puis gtag.js chargé seulement après accord. Pas de GTM. |
| Measurement ID | `cookieConsent.ts` ligne 74 | `G-9JP4VR1RRP` (en dur). Google Ads : `AW-18547606637`. |
| Pages SPA | `src/components/analytics/PageViewTracker.tsx`, `trackGoogleAnalyticsPageView` | À chaque changement de chemin ou de paramètres : `gtag("event","page_view", { send_to: G-9JP4VR1RRP, page_path, page_location, page_title })`. |
| Inscription | `src/lib/ownerSignupConversion.ts` (`reportConfirmedOwnerSignup`, appelé par `AuthContext.tsx`) → `reportSignupConversion` | Envoie `gtag("event","conversion",{ send_to: "AW-18547606637/ZyrJCOqwr68dEO2ImIxF" })` vers Google Ads seulement, rôles owner ou both, première connexion dans les 5 minutes après confirmation, une fois par compte, et seulement si le volet publicitaire est accepté. Rien n'est envoyé à GA4. Les gardiens ne déclenchent rien. |
| Publication d'annonce, candidature, message, besoin d'entraide | `src/lib/analytics.ts` (`trackEvent`) | Écrits uniquement dans la table interne `analytics_events` (ex. sits_create_*, candidature, message). Aucun appel gtag. |
| Achat | aucun | Pas d'événement `purchase` (Guardiens est gratuit, aucun paiement actif). |
| Consentement | `cookieConsent.ts` (`applyChoice`, `shouldShowBanner`) | Sans « Mesure d'audience » acceptée : GA4 ne se charge pas, `ga-disable` posé, cookies `_ga` effacés. Aucune mesure sans cookie (pas de pings anonymes, gtag.js n'est jamais chargé). Robots et Prerender exclus. |

## Correspondance avec les événements clés configurés
- `purchase` : jamais émis.
- `close_convert_lead`, `qualify_lead` : jamais émis (noms des événements recommandés « lead » de GA4, aucun équivalent dans le code).
- `ads_conversion_S_inscrire_1` : nom typique d'un événement créé dans GA4 pour une conversion Google Ads. La conversion d'inscription part avec `send_to` AW uniquement, donc GA4 ne la voit pas sous ce nom.

## Risques de double comptage des pages vues
1. Premier affichage : `gtag("config", GA_ID, { send_page_view: true })` envoie une page vue, puis `PageViewTracker` envoie la sienne si gtag est déjà présent (accord déjà enregistré au démarrage) : deux vues pour la page d'arrivée.
2. Navigation SPA : si la « mesure améliorée » GA4 (changements d'historique) est active dans le flux, chaque route compte deux fois (GA4 + envoi manuel).
3. Le tracker émet aussi quand seuls les paramètres changent (filtres de /search) : vues GA4 en plus, alors que la base les marque `kind: filter`.
4. Le chargement GA4 et Ads appelle `gtag("js")` deux fois ; sans effet notable, à garder en tête.

## Hypothèses (non vérifiables depuis le code)
- Les 438 vues de /inscription, 178 de /sits/create et 429 de /petites-missions ne viennent que des visiteurs qui ont accepté le bandeau ; le volume réel est plus élevé (la base interne le dira).
- Les événements clés ont été marqués dans GA4 sans qu'aucun événement de ce nom ne soit envoyé ; ou ils étaient prévus pour un autre site ou une ancienne version.
- La mesure améliorée GA4 serait active : à confirmer dans le flux de données (cause possible de vues gonflées).

## Plan correctif minimal (non appliqué)
1. `cookieConsent.ts` : ajouter `trackGa4Event(name, params)` (rien sans accord, `send_to` GA_ID).
2. Brancher quatre événements, envoyés une fois par action réussie :
   - inscription confirmée, tous rôles : `sign_up` { method, role } dans `ownerSignupConversion.ts` (renommer la fonction ou ajouter un appel gardien) ;
   - annonce publiée : `generate_lead` { lead_type: "sit_published" } après la publication réussie (CreateSit, CreateSitExpress, republication) ;
   - candidature envoyée : `qualify_lead` { lead_type: "application" } dans `ApplicationModal` après insertion ;
   - premier message d'une conversation : `close_convert_lead` à éviter tant que le sens « lead converti » n'est pas défini ; proposition : `contact_started`.
   Puis, dans GA4, marquer `sign_up` et `generate_lead` comme événements clés, et rattacher la conversion Ads par import Google Ads plutôt que par un événement nommé à la main. `purchase` reste vide (aucun paiement).
3. Doubles comptes : passer `send_page_view: false` dans `loadGoogleAnalytics` et garder l'envoi manuel seul, ou couper l'envoi manuel et laisser la mesure améliorée ; ne plus envoyer de page vue GA4 quand seuls les paramètres changent.
4. Aucune modification du consentement : les chiffres GA4 resteront partiels par nature.

## Tests prévus
- Vitest : `trackGa4Event` n'appelle rien sans accord, appelle `gtag("event", name, …)` avec `send_to` G-9JP4VR1RRP après accord.
- Vitest : chaque geste (inscription, publication, candidature) émet son événement une seule fois, et pas en cas d'échec.
- Vitest : une seule page vue GA4 au premier affichage et une par changement de route ; aucune sur un changement de paramètres seul.
- Recette réelle : DebugView GA4 avec `?debug_mode` ou Tag Assistant, accord donné, parcours inscription puis publication.
- Comparer pendant 7 jours les comptes GA4 aux lignes `analytics_events` du même geste (écart attendu = refus du bandeau).

## Optionnel
Lire dès maintenant la part d'accord au bandeau et les volumes internes de /inscription, /sits/create, /petites-missions pour chiffrer l'écart GA4.
