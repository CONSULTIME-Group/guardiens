# Guardiens : règles de travail

À lire en entier avant de toucher au code. Le détail de chaque lot (constat, décision, tests) est dans `docs/decisions/`, un fichier par mois, plus `bloc-lovable.md`. Avant de modifier un écran ou une fonction, chercher son nom dans ce dossier : `grep -rn "NomDuFichier" docs/decisions`.

Ordre de priorité : la demande en cours de Jérémie, ce fichier, puis l'historique. Entre deux entrées d'historique, la plus récente l'emporte.

## 1. Le site en bref

- React 19 et TanStack Start (rendu serveur), Tailwind 4, Supabase, hébergement Lovable derrière un Worker Cloudflare. Site en français uniquement.
- `src/routes/` cite les pages, `src/app/route-kit.tsx` les charge, `src/pages/` les contient. Le code commun au site et aux fonctions serveur vit dans `supabase/functions/_shared/`.
- Les tests sont dans `src/__tests__/<lot>/`.

## 2. Méthode

- Un lot = un périmètre, une branche, une demande de fusion, des tests. Jamais d'envoi direct sur `main`.
- Fusionner seulement quand tous les contrôles sont verts. Un test rouge bloque la publication : on corrige la cause, on ne relève pas un plafond et on ne retire pas un test pour passer.
- Attendent l'accord de Jérémie : fusion, publication, migration, envoi à des membres, suppression, modification de données réelles.
- Rythme des publications (Jérémie, 31/12/2026) : une correction part dès que ses contrôles sont verts, les gros lots sont regroupés en une ou deux mises en ligne par jour. Ne pas publier chaque petit lot séparément en pleine journée : chaque publication périme les copies de pages et ralentit les visiteurs un moment. Ce rythme ne remplace pas l'accord de Jérémie sur le lot. Le passage de nuit (3 h 40) publie ce qui reste.
- Relire une page juste après une publication : avec l'en-tête `Cache-Control: no-cache`, sinon la première lecture peut rendre l'ancienne copie (Worker v14). Correction urgente : `scripts/retrait-copies.json`.
- Une valeur qui change à chaque version (numéro, listes de fichiers) reste dans le fichier d'entrée : `src/app/buildStamp.ts` et `src/app/preloadLists.ts`.
- Une refonte visuelle se montre en maquette avant d'être codée.
- Annoncer « en ligne » seulement après l'avoir relu sur guardiens.fr.
- Un test lit un écran servi, jamais un composant que rien ne monte. Un test de la garde du build ne fige jamais une donnée lue en base.
- Le code que plus rien n'atteint se retire : `npm run check:dead-code`.
- En fin de lot : une entrée en tête du fichier du mois dans `docs/decisions/`, une ligne ici seulement si la règle est durable.

## 3. Base de données

- Toute migration existe en deux exemplaires identiques : `scripts/db/a-appliquer/<lot>.sql` et `drizzle/migrations/<n>_*.sql`. Elle a un test SQL (`npm run test:sql:<lot>`) et son contrat dans `scripts/db/production-contracts.json`.
- Si une migration échoue : s'arrêter et donner l'erreur exacte. Ne supprimer et ne modifier aucune donnée pour la faire passer.
- Une fonction `SECURITY DEFINER` qui exige un membre s'ouvre à `authenticated` et `service_role` ; une fonction de service à `service_role` seul. Ouvrir une fonction aux visiteurs est une décision explicite.
- Un visiteur lit les annonces par la vue `public_open_sits` : une période, jamais une date exacte.
- Seul le propriétaire connecté publie son annonce.
- Les lectures `.in()` sur de longues listes se font par paquets de 150.

## 4. Données personnelles

- Tout effacement de compte fait par l'équipe passe par `executeAdminErasure`. Jamais `deleteUser`, qui emporte les conversations et les avis des autres.
- Une nouvelle colonne ou clé qui porte l'adresse email d'un membre s'ajoute à `anonymize_account_email_logs`.
- Les preuves d'effacement se gardent un an, puis `purge_erasure_proofs` les retire.
- Pièces d'identité : une pièce claire est validée, tout le reste passe devant une personne. Aucun refus automatique. Aucun nom dans les journaux.
- Les textes légaux changent avec leur numéro de version. Responsabilité, modération et résiliation : email aux membres et 30 jours de préavis.
- Nommer un membre pour faire connaître Guardiens (accueil, email, réseaux) passe par `public.member_can_be_highlighted` (CGU 11, article 12 bis). Avant les CGU 11 : forme anonyme.

## 5. Écriture et retours à l'écran

- Lire `error` après chaque écriture, avant un message de réussite ou un changement d'écran. Supabase ne lève pas d'exception. Passer par `saveOrWarn` ou `saveQuietly` (`src/lib/checkedWrite.ts`).
- Une lecture principale en échec affiche `LoadFailed`. Un formulaire ne s'ouvre jamais vide après une panne. Contrôle : `npm run check:unchecked-calls`.
- Un message n'annonce un email que s'il est parti.
- Un état de chargement ou une erreur ne s'affiche jamais comme un résultat vide.
- Les messages système d'une conversation sont écrits par la base ou une fonction serveur, jamais par le navigateur.

## 6. Rendu serveur et vitesse

- Aucun état de départ ne lit `window`, `document`, `navigator` ou le stockage du navigateur. Le premier rendu est celui du serveur ; utiliser `useHydrated`.
- Un instant affiché en date passe par `parisDate()`, un jour du calendrier par `calendarDate()` (`src/lib/calendarDate.ts`) : le serveur est à l'heure UTC, le membre peut être au Québec.
- Une route cite sa page directement, ou dans une fonction sans hook qui l'entoure. Un morceau chargé à la demande et visible dès le premier écran se déclare par `Page.firstScreen`.
- `leaflet` et `react-leaflet` ne s'importent jamais dans une page rendue par le serveur : la carte passe par une enveloppe chargée à la demande.
- Une nouvelle famille de pages publiques s'ajoute à `PUBLIC_FAMILIES`. Une page qui dépend du visiteur ou d'un paramètre d'adresse reste hors du cache.
- Une page se charge avec `lazyWithRetry`, jamais avec le `lazy` de React.
- Le poids de démarrage a un plafond testé (`src/__tests__/p2`).

## 7. Textes

- « Guardiens est gratuit », dit simplement : ni durée, ni « offert », ni « 0 € », ni facturation annoncée. Exception : Alma, interrogée sur le prix, dit la contribution à venir (ALM10). La fin de la gratuité est préparée à part et ne se publie que sur accord de Jérémie.
- La rencontre est proposée si les deux le souhaitent. Jamais une étape ni une condition.
- Côté propriétaire, les gardiens sont « à proximité ». Le mot « voisin » ne s'emploie pas.
- Dire ce qu'une chose est. Pas de comparaison, aucun concurrent cité.
- Aucun tiret cadratin ou demi-cadratin.
- Garde d'enfants exclue de l'entraide.
- Le réseau d'urgence est présenté comme à venir.
- Une seule action peinte par écran et par email.

## 8. Chiffres montrés

- Un nombre de membres se compte comme `get_public_stats`.
- « Maisons gardées » et « animaux accompagnés » viennent de `communityTotals`. Ni 37 ni 234 écrits en dur comme compteur.
- Une lecture des visites par canal passe par `site_visits`.
- Aucun chiffre inventé, aucun chiffre sans source.

## 9. Emails, alertes, administration

- Une décision défavorable sur un contenu ou un dossier part par email avec son motif.
- Un email montre des visages de gardiens qui ont une photo, les plus actifs d'abord. Moins de trois : on en montre moins.
- Une relance sur un brouillon lit `draft_reminder_replies`.
- Les envois d'une fonction à l'autre passent par `sendWithinRateLimit`.
- Avant de redéployer un gabarit d'email : `deno check --no-lock`.
- Dans l'administration, un contenu se masque, il ne se supprime pas d'un clic. Un nouvel outil est une ligne de `TOOL_GROUPS`.
- Candidater vite après l'inscription est normal : ce n'est jamais un signal de compte suspect.

## 10. Alma et intelligence artificielle

- Une urgence (animale, danger, détresse) reçoit un texte verrouillé, sans appel au modèle.
- Toute retouche d'un fichier `alma-*` se termine par un déploiement, un rejeu et une question test le jour même.
- Les modèles autorisés et leurs réglages sont verrouillés par `src/__tests__/ai-models-retired.test.ts`. Le repli `gpt-4o-transcribe` est à remplacer avant le 26/02/2027.
- Le modèle lit, le code décide.

<!-- Lovable écrit entre ces deux repères. Ranger ses entrées dans docs/decisions/ quand elles s'accumulent. -->
<!-- LOVABLE:BEGIN -->

<!-- LOVABLE:END -->
