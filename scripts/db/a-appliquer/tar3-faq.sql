-- Lot TAR3 : question de la FAQ sur la suite de la gratuité. À jouer au feu vert de Jérémie (mi-janvier 2027), avec la publication du site.
-- Rejouable : une seule ligne par question.
INSERT INTO public.faq_entries (question, answer, category, sort_order, published)
SELECT 'Guardiens restera-t-il gratuit ?', $a$Guardiens est gratuit pour tous au moins jusqu'au 30 juin 2027. Un jour, nous demanderons une contribution à la communauté : vous serez prévenus par email au moins 30 jours avant, et vous choisirez librement d'y souscrire.

Le pourquoi et la suite, en détail : [page Tarifs](/tarifs).$a$, 'Tarifs', 8, true
WHERE NOT EXISTS (SELECT 1 FROM public.faq_entries WHERE question = 'Guardiens restera-t-il gratuit ?');
