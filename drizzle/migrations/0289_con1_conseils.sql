-- Lot CON1 (30/12/2026) : textes et saisons des conseils d'Alma, relus. Rejouable. Aucune suppression.
-- Chaque ligne n'est touchée que si son texte ou sa saison est encore celui relevé le 30/12/2026.
-- Marqueur : con1_conseils.

-- Aucune source pour « 40 km par jour en agility ».
UPDATE public.alma_cultural_facts
   SET content = 'Le Berger Australien a besoin de bouger et de réfléchir chaque jour : prévoyez de vraies sorties et des jeux.'
 WHERE id = '739a4b50-aa49-41f5-bd98-0ee5940ecd3b' AND content LIKE '%40 km par jour%';

-- « d'après nos données » : aucun relevé ne l'appuie. Le conseil est éteint, il reste en base.
UPDATE public.alma_cultural_facts SET active = false
 WHERE id = '262a2f75-74e4-4b0d-9868-3202b838da1f' AND content LIKE '%d''après nos données%';

-- Les épillets se rencontrent surtout de la fin du printemps à la fin de l'été.
UPDATE public.alma_cultural_facts
   SET content = 'Aux beaux jours, les épillets se glissent dans les coussinets et les oreilles : inspectez votre chien après chaque balade.',
       seasonal_start_month = 5, seasonal_end_month = 9
 WHERE id = '88c3d757-b298-4c8e-ab06-ee60f609041d' AND content LIKE 'En automne, les épillets%';

UPDATE public.alma_cultural_facts SET seasonal_start_month = 3, seasonal_end_month = 5
 WHERE id = 'f49675cf-8651-422b-9a5d-4b3864abb246' AND seasonal_start_month IS NULL AND seasonal_end_month IS NULL;

-- « Les chats cherchent la chaleur des moteurs l'hiver » était montré de juin à août.
UPDATE public.alma_cultural_facts SET seasonal_start_month = 11, seasonal_end_month = 3
 WHERE id = 'fd0b6105-e7fb-4acb-8c2a-9d18554d812d' AND seasonal_start_month = 6 AND seasonal_end_month = 8;

-- La rencontre reste facultative.
UPDATE public.alma_cultural_facts
   SET content = 'Un échange avant la garde, par message, par téléphone ou autour d''un café si vous le souhaitez tous les deux, permet déjà de faire connaissance.'
 WHERE id = '9bcc9a66-7e95-4f9a-8a98-dae9126d08de' AND content LIKE 'Une première rencontre avant la garde%';

-- « comptent double » : rien ne l'appuie.
UPDATE public.alma_cultural_facts
   SET content = 'Soignez vos premières gardes : vos premiers avis parleront pour vous.'
 WHERE id = '1e30a73e-bdf5-4b9a-ace2-f1f80d1c1113' AND content LIKE '%comptent double%';
