-- Lot ASSUR1 (21/12/2026) : l'assurance expliquée dans l'article
-- /actualites/house-sitting-cadre-juridique-france, avec le message type à l'assureur (RES, 21/12/2026).
--
-- APPLIQUÉE le 21/12/2026 à 22h33 (Paris) en production, après fusion de la
-- pull request #741 et publication du site. Article passé de 7 443 à 10 033
-- caractères ; sauvegarde dans public._backup_articles_assur1_20261221 (1 ligne).
-- Écart avec ce fichier à l'exécution : le journal seo_action_log refuse le type
-- « contenu » (types admis : titre_description, indexnow, redirection, noindex,
-- fusion, traite, gabarit) ; l'exécution a utilisé « traite ». Ce fichier est
-- corrigé en conséquence, ne pas le rejouer (la garde de version l'arrêterait).
--
-- Ce que fait la transaction, sur le seul champ content d'un article :
--  1. la section « Quelle assurance vérifier avant la garde ? » devient
--     « Qui paie en cas de problème pendant une garde ? » (tableau par
--     situation, trois questions par rôle, carte de téléchargement) ;
--  2. deux questions s'ajoutent à la FAQ, avant « Un contrat est-il obligatoire ? » ;
--  3. la ligne des sources cite aussi les articles 1880 et 1884 du Code civil.
-- Titre, meta_title, meta_description, excerpt et adresse : inchangés.
--
-- Sauvegarde : public._backup_articles_assur1_20261221 (ligne entière, avant
-- modification, service_role seul) et l'ancien texte de la section dans admin_notes.
-- Retour arrière :
--   UPDATE public.articles a SET content = b.content
--     FROM public._backup_articles_assur1_20261221 b WHERE a.id = b.id;
--
-- Garde de version : l'article doit porter le updated_at relevé le 21/12/2026
-- (2026-12-21 12:41:05.390344+00), sinon la transaction s'arrête (article modifié depuis : à préparer
-- de nouveau). Chaque remplacement est vérifié (exactement une occurrence).
BEGIN;

CREATE TABLE IF NOT EXISTS public._backup_articles_assur1_20261221 AS
  SELECT * FROM public.articles WHERE false;
REVOKE ALL ON public._backup_articles_assur1_20261221 FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public._backup_articles_assur1_20261221 TO service_role;
ALTER TABLE public._backup_articles_assur1_20261221 ENABLE ROW LEVEL SECURITY;

DO $assur1$
DECLARE
  a public.articles%ROWTYPE;
  v_old_start int;
  v_old_end int;
  v_old_section text;
  v_new_section text := $s$## Qui paie en cas de problème pendant une garde ?

**Chaque sinistre se rattache à l’un des deux contrats d’assurance, selon son origine : celui du propriétaire pour le logement, celui du gardien pour les dommages qu’il cause.** Les garanties viennent des contrats de chacun ; Guardiens fournit les documents pour les mettre en place avant le départ.

| Situation | Contrat qui intervient en premier | À vérifier avant le départ |
|---|---|---|
| Incendie, dégât des eaux ou tempête | Assurance habitation du propriétaire | La clause de villégiature et l’information de l’assureur sur les dates |
| Dommage causé au logement par le gardien | Responsabilité civile du gardien, si son contrat le prévoit | Que le contrat couvre les dommages au logement prêté (certains contrats excluent les biens confiés) |
| Dommage causé par un animal | Assurance du propriétaire de l’animal ou de la personne qui s’en sert, selon les circonstances (article 1243) | La responsabilité civile de chacun |
| Blessure du gardien | Couverture accidents personnelle du gardien | Garantie accidents de la vie ou équivalent |
| Vol | Assurance habitation du propriétaire, selon ses conditions de vol | Objets de valeur rangés dans un endroit fermé avant l’arrivée |

Le Code civil demande au gardien de veiller à la conservation du logement prêté (article 1880). L’usure due au seul usage normal, hors faute du gardien, reste à la charge du propriétaire (article 1884).

### Trois questions à poser à son assureur

**Le propriétaire**

1. Mon contrat comprend-il la clause de villégiature, et les dates de la garde sont-elles à déclarer ?
2. Qui règle la franchise si un sinistre survient pendant la garde ? Le plus simple est de la convenir par écrit avec le gardien.
3. Mes conditions de vol restent-elles valables quand un gardien occupe la maison ?

**Le gardien**

1. Ma responsabilité civile vie privée couvre-t-elle les dommages causés au logement que j’occupe, ou exclut-elle les biens confiés ?
2. Puis-je recevoir une attestation de responsabilité civile à remettre au propriétaire ?
3. Un animal confié pendant la garde est-il couvert ?

:::telechargement
- [Message type à son assureur, à envoyer (Word, 1 page)](/telechargements/message-assureur-guardiens.docx)
Les questions ci-dessus, prêtes à envoyer, avec un tableau pour noter les réponses.
:::

L’[accord de garde](/actualites/commodat-garde-guardiens) reprend ces points par écrit pour les deux parties.

$s$;
  v_faq_new text := $f$### Qui paie si le gardien casse quelque chose ?
La responsabilité civile du gardien peut intervenir pour les dommages qu’il cause, selon son contrat : certains contrats excluent les biens confiés, d’où la question à poser à son assureur avant le départ. L’usure due au seul usage normal, hors faute du gardien, reste à la charge du propriétaire (articles 1880 et 1884 du Code civil).

### Le propriétaire doit-il prévenir son assureur avant une garde ?
Oui. Il informe son assureur des dates de la garde et vérifie la clause de villégiature de son contrat (Service Public, fiche F21509).

$f$;
  v_content text;
BEGIN
  SELECT * INTO a FROM public.articles WHERE slug = 'house-sitting-cadre-juridique-france' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ASSUR1 : article introuvable'; END IF;
  IF a.updated_at <> '2026-12-21 12:41:05.390344+00'::timestamptz THEN
    RAISE EXCEPTION 'ASSUR1 : article modifié depuis le 21/12/2026 (updated_at %), à préparer de nouveau', a.updated_at;
  END IF;

  INSERT INTO public._backup_articles_assur1_20261221
    SELECT * FROM public.articles WHERE id = a.id
    AND NOT EXISTS (SELECT 1 FROM public._backup_articles_assur1_20261221 b WHERE b.id = a.id);

  v_content := a.content;

  -- 1. section assurance : de son titre jusqu'au titre suivant
  v_old_start := position('## Quelle assurance vérifier avant la garde ?' in v_content);
  v_old_end := position('## Qui est responsable de l’animal pendant la garde ?' in v_content);
  IF v_old_start = 0 OR v_old_end = 0 OR v_old_end <= v_old_start THEN
    RAISE EXCEPTION 'ASSUR1 : section assurance introuvable';
  END IF;
  v_old_section := substr(v_content, v_old_start, v_old_end - v_old_start);
  v_content := substr(v_content, 1, v_old_start - 1) || v_new_section || substr(v_content, v_old_end);

  -- 2. FAQ
  IF (length(v_content) - length(replace(v_content, '### Un contrat est-il obligatoire ?', ''))) <> length('### Un contrat est-il obligatoire ?') THEN
    RAISE EXCEPTION 'ASSUR1 : question FAQ à une occurrence attendue';
  END IF;
  v_content := replace(v_content, '### Un contrat est-il obligatoire ?', v_faq_new || '### Un contrat est-il obligatoire ?');

  -- 3. sources
  IF (length(v_content) - length(replace(v_content, 'Code civil, articles 1243, 1244, 1875 et 1876 (Légifrance)', ''))) <> length('Code civil, articles 1243, 1244, 1875 et 1876 (Légifrance)') THEN
    RAISE EXCEPTION 'ASSUR1 : ligne des sources à une occurrence attendue';
  END IF;
  v_content := replace(v_content, 'Code civil, articles 1243, 1244, 1875 et 1876 (Légifrance)', 'Code civil, articles 1243, 1244, 1875, 1876, 1880 et 1884 (Légifrance)');

  UPDATE public.articles
     SET content = v_content,
         admin_notes = coalesce(admin_notes || E'\n', '') || '[ASSUR1 21/12/2026] ancien texte de la section assurance : ' || v_old_section
   WHERE id = a.id;

  INSERT INTO public.seo_action_log (kind, path, note, before, after)
  VALUES ('traite', '/actualites/house-sitting-cadre-juridique-france',
          'Lot ASSUR1 : section « Qui paie en cas de problème pendant une garde ? », FAQ, carte de téléchargement du message type à l''assureur. Titre et adresse inchangés.',
          to_jsonb(length(a.content)), to_jsonb(length(v_content)));
END
$assur1$;

COMMIT;
