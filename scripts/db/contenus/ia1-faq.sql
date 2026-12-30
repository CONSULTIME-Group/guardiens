-- Lot IA1 (30/12/2026) : la FAQ parle de tous les services. Contenu seul, aucune structure.
-- L'ancienne version de chaque ligne modifiée est gardée dans content_versions (déclencheur out4_keep_version).
BEGIN;

UPDATE public.faq_entries SET answer = $t$Guardiens est un site français et gratuit où des particuliers se gardent la maison et les animaux, se donnent des coups de main et sortent ensemble. On y trouve aussi des chantiers participatifs, des associations à aider et des guides pour promener son chien, ville par ville. Alma, l'assistante du site, répond aux membres et les aide à préparer une annonce ou une sortie.

**Pour une garde.** Le propriétaire publie ses dates, ses animaux et des photos de la maison. Les gardiens à proximité lui écrivent, il échange avec eux et il choisit. Pendant la garde, le gardien vit dans la maison, s'occupe des animaux et donne des nouvelles. À la fin, chacun laisse un avis.

**Pour un coup de main.** Vous décrivez votre besoin : un jardin à arroser, un colis à recevoir, une étagère à monter. Les membres proches répondent « Je peux », et vous choisissez avec qui échanger. Tout se passe dans l'[entraide](/petites-missions).

**Pour une sortie.** Vous proposez un jour, un lieu et un nombre de places pour une randonnée, une partie de cartes ou un marché. Les membres proches s'inscrivent. Voir les [sorties](/sorties).

Pour bien démarrer : [Réussir sa première garde](/actualites/reussir-premiere-garde-house-sitting) · [Choisir son gardien](/actualites/choisir-gardien-bons-criteres)$t$
WHERE id = '3322cc84-1b6b-4270-87e9-f1697694e9d3';

UPDATE public.faq_entries SET
  question = 'Que vous apporte une garde à domicile ?',
  answer = replace(answer, '[Bien-être animal pendant votre absence](/actualites/bien-etre-animal-pendant-absence)', '[Faire garder ses animaux chez soi](/actualites/garde-animaux-domicile-chien-chat)')
WHERE id = '0d1e4ab0-5b28-4f16-b6de-c38c456cb514';

UPDATE public.faq_entries SET
  question = 'C''est quoi un coup de main ?',
  answer = $t$Un service rendu entre membres, en temps et en savoir-faire.

Un potager à arroser pendant deux semaines. Un chien à promener le week-end. Un colis à réceptionner. Un meuble à monter. Des poules à nourrir. Des conseils de jardinage contre un repas.

En retour : un bon repas cuisiné, des légumes du jardin, un service rendu à votre tour. Vous voyez ça ensemble.

Les coups de main sont ouverts à tous les membres, gardiens comme propriétaires, dont le profil atteint 30 %.

[Voir les coups de main près de chez vous](/petites-missions)$t$
WHERE id = 'd3808396-da82-45fb-b273-0fc28745e0d3';

UPDATE public.faq_entries SET
  question = 'Pourquoi les coups de main se font-ils sans argent ?',
  answer = $t$Parce que l'entraide commence là où l'on s'échange du temps.

On a voulu construire un réseau où les gens s'ouvrent, s'échangent des services et se font confiance. Un potager arrosé contre un repas partagé, des conseils de jardinage contre un coup de main le week-end. Ce type d'échange existe depuis toujours, Guardiens lui donne un cadre et une communauté.

Il y a aussi une raison pratique : avec l'argent arrivent les déclarations, l'assurance et la responsabilité d'une prestation. Un échange entre particuliers reste simple.

En savoir plus : [L'entraide sur Guardiens](/actualites/petites-missions-entraide-guardiens)$t$
WHERE id = '89ed5166-78fa-45f4-bb41-06391eb988fa';

INSERT INTO public.faq_entries (id, question, answer, category, sort_order, published) VALUES
('1a1f0001-3012-4026-8a01-000000000001', 'Que peut-on faire sur Guardiens, en plus de la garde ?', $t$Un seul compte ouvre tout.

- Demander ou donner un [coup de main](/petites-missions) : jardin, courses, trajet, bricolage
- [Sortir à plusieurs](/sorties) : randonnée, partie de cartes, sport, marché
- Rejoindre ou lancer un [chantier participatif](/projets)
- Donner de son temps à [une association](/associations)
- Trouver où promener son chien dans nos [guides de ville](/guides)$t$, 'Fonctionnement', 2, true),
('1a1f0001-3012-4026-8a01-000000000002', 'Comment trouver des gens avec qui marcher ou jouer aux cartes ?', $t$Proposez une sortie : une activité, un jour, un lieu et un nombre de places. Les membres proches la voient et s'inscrivent. Vous pouvez aussi envoyer son lien à vos proches.

Vous préférez rejoindre ? Les [sorties à venir](/sorties) sont ouvertes à tous les membres, propriétaires comme gardiens.

Pour vous lancer : [Organiser une sortie à plusieurs](/actualites/organiser-une-sortie-a-plusieurs)$t$, 'Sorties', 32, true),
('1a1f0001-3012-4026-8a01-000000000003', 'Comment marche un groupe de sortie ?', $t$Vous dites ce qui vous tente et quel mois. Dès que vous êtes deux à avoir la même envie au même endroit, un groupe se forme.

Chacun indique les jours qui lui vont, et le groupe retient celui qui convient au plus grand nombre. Un capitaine fixe l'heure et le lieu du rendez-vous. Vous échangez dans une conversation réservée au groupe, et vous pouvez libérer votre place si le jour ne vous va plus.

Voir les [sorties](/sorties).$t$, 'Sorties', 33, false),
('1a1f0001-3012-4026-8a01-000000000004', 'Qui est Alma ?', $t$C'est l'assistante de Guardiens, une petite chienne à l'aquarelle.

Dans votre espace, elle répond à vos questions sur le site. Elle cherche des gardes, des coups de main ou des sorties, et prépare vos textes. Vous relisez, puis c'est vous qui publiez.

[Les conseils d'Alma](/conseils) sont ouverts à tous.$t$, 'Fonctionnement', 6, true)
ON CONFLICT (id) DO NOTHING;

COMMIT;
