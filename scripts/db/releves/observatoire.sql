-- Relevé mensuel de l'Observatoire (lot BARO1). Lecture seule.
-- Rend l'entrée à ajouter à la fin de src/data/observatoireReleves.json.
-- Comptes de l'équipe (rôle admin) exclus. `distances` et `sits` : France métropolitaine.
WITH equipe AS (SELECT user_id FROM user_roles WHERE role::text = 'admin'),
jour AS (SELECT (now() AT TIME ZONE 'Europe/Paris')::date AS d),
s AS (
  SELECT s.*, o.latitude AS la, o.longitude AS lo, s.end_date - s.start_date AS nuits, s.start_date - s.published_at::date AS avance
  FROM sits s JOIN profiles o ON o.id = s.user_id
  WHERE s.published_at >= '2026-05-13' AND s.country = 'FR'
    AND o.latitude BETWEEN 41 AND 51.5 AND o.longitude BETWEEN -5.5 AND 10
    AND s.user_id NOT IN (SELECT user_id FROM equipe)
),
c AS (
  SELECT a.sitter_id, a.sit_id, a.created_at, s.published_at,
    2 * 6371 * asin(sqrt(power(sin(radians(p.latitude - s.la) / 2), 2)
      + cos(radians(s.la)) * cos(radians(p.latitude)) * power(sin(radians(p.longitude - s.lo) / 2), 2))) AS km
  FROM applications a JOIN s ON s.id = a.sit_id JOIN profiles p ON p.id = a.sitter_id
  WHERE a.sitter_id NOT IN (SELECT user_id FROM equipe)
),
premiere AS (SELECT extract(epoch FROM min(created_at) - min(published_at)) / 3600 AS h FROM c GROUP BY sit_id),
animaux AS (
  SELECT s.id, bool_or(p.species::text = 'dog') AS chien, bool_or(p.species::text = 'cat') AS chat, count(*) AS n
  FROM s JOIN pets p ON p.property_id = s.property_id GROUP BY s.id
),
pt AS (
  SELECT p.species::text AS espece, p.age, p.alone_duration::text AS seul, pr.user_id
  FROM pets p JOIN properties pr ON pr.id = p.property_id WHERE pr.user_id NOT IN (SELECT user_id FROM equipe)
),
foyers AS (SELECT user_id, count(*) AS n, bool_or(espece = 'dog') AS chien, bool_or(espece = 'cat') AS chat FROM pt GROUP BY user_id),
inscrits AS (
  SELECT count(*) AS n FROM profiles, jour
  WHERE (created_at AT TIME ZONE 'Europe/Paris')::date >= '2026-05-13' AND (created_at AT TIME ZONE 'Europe/Paris')::date < jour.d
    AND id NOT IN (SELECT user_id FROM equipe)
)
SELECT json_build_object(
  'date', (SELECT d FROM jour),
  'alone', json_build_object(
    'cats', (SELECT json_build_object('total', count(*), 'allDay', count(*) FILTER (WHERE seul = 'all_day'), 'six', count(*) FILTER (WHERE seul = '6h'), 'two', count(*) FILTER (WHERE seul = '2h'), 'never', count(*) FILTER (WHERE seul = 'never')) FROM pt WHERE espece = 'cat' AND seul IS NOT NULL),
    'dogs', (SELECT json_build_object('total', count(*), 'allDay', count(*) FILTER (WHERE seul = 'all_day'), 'six', count(*) FILTER (WHERE seul = '6h'), 'two', count(*) FILTER (WHERE seul = '2h'), 'never', count(*) FILTER (WHERE seul = 'never')) FROM pt WHERE espece = 'dog' AND seul IS NOT NULL)),
  'dogOwners', (SELECT json_build_object('total', count(DISTINCT user_id), 'twoHours', count(DISTINCT user_id) FILTER (WHERE seul IN ('2h', 'never'))) FROM pt WHERE espece = 'dog' AND seul IS NOT NULL),
  'homes', (SELECT json_build_object('total', count(*), 'several', count(*) FILTER (WHERE n > 1), 'dogAndCat', count(*) FILTER (WHERE chien AND chat)) FROM foyers),
  'seniors', json_build_object(
    'cats', (SELECT json_build_object('old', count(*) FILTER (WHERE age >= 10), 'total', count(age)) FROM pt WHERE espece = 'cat'),
    'dogs', (SELECT json_build_object('old', count(*) FILTER (WHERE age >= 10), 'total', count(age)) FROM pt WHERE espece = 'dog')),
  'distances', (SELECT json_build_object('total', count(km), 'sitters', count(DISTINCT sitter_id) FILTER (WHERE km IS NOT NULL), 'medianKm', round(percentile_cont(0.5) WITHIN GROUP (ORDER BY km)), 'under30', count(*) FILTER (WHERE km < 30), 'to100', count(*) FILTER (WHERE km >= 30 AND km < 100), 'to300', count(*) FILTER (WHERE km >= 100 AND km <= 300), 'over300', count(*) FILTER (WHERE km > 300)) FROM c),
  'signups', (SELECT json_build_object('total', n, 'perWeek', round(n / ((d - DATE '2026-05-13') / 7.0))) FROM inscrits, jour),
  'sits', (SELECT json_build_object('total', count(*),
      'daysBefore', round(percentile_cont(0.5) WITHIN GROUP (ORDER BY avance)),
      'medianNights', round(percentile_cont(0.5) WITHIN GROUP (ORDER BY nuits)),
      'firstApplicationHours', (SELECT round(percentile_cont(0.5) WITHIN GROUP (ORDER BY h)) FROM premiere WHERE h >= 0),
      'early', count(*) FILTER (WHERE avance > 60),
      'weekend', count(*) FILTER (WHERE extract(isodow FROM start_date) >= 5),
      'animals', (SELECT json_build_object('total', count(*), 'dogs', count(*) FILTER (WHERE chien AND NOT chat), 'cats', count(*) FILTER (WHERE chat AND NOT chien), 'both', count(*) FILTER (WHERE chien AND chat), 'several', count(*) FILTER (WHERE n > 1)) FROM animaux),
      'durations', json_build_array(count(*) FILTER (WHERE nuits <= 3), count(*) FILTER (WHERE nuits BETWEEN 4 AND 7), count(*) FILTER (WHERE nuits BETWEEN 8 AND 14), count(*) FILTER (WHERE nuits BETWEEN 15 AND 30), count(*) FILTER (WHERE nuits > 30))) FROM s)
) AS releve;
