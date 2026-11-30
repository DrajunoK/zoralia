-- Zoralia — routines du jour : « Je respecte les horaires » arrive le matin, « J'ai un bon comportement » quitte la journée
-- (le comportement est déjà noté dans les routines de la semaine).

create or replace function zoralia_private.starter_mission_list()
returns table (ord int, title text, description text, category text, points int, icon text, period text)
language sql immutable as $$
  select * from (values
    (1,  'Je me prépare sans conflit', '', 'daily', 1, '😊', 'morning'),
    (2,  'Je réussis mon matin', 'Habillage, dents, chaussures.', 'daily', 1, '🌅', 'morning'),
    (3,  'Je respecte les horaires', '', 'daily', 1, '⏰', 'morning'),
    (4,  'Mettre la table', '', 'daily', 1, '🍽️', 'day'),
    (5,  'Débarrasser la table', '', 'daily', 1, '🧽', 'day'),
    (6,  'Ranger ma chambre', '', 'daily', 1, '🧸', 'day'),
    (7,  'Je mange correctement', 'Avec ma fourchette et mon couteau, et je ne me lève pas de table.', 'daily', 1, '🍴', 'day'),
    (8,  'Je me lave les mains', 'Avant de manger, après les toilettes, en rentrant de l''école…', 'daily', 1, '🧼', 'day'),
    (9,  'Pendre mon manteau', '', 'daily', 1, '🧥', 'day'),
    (10, 'Ranger mes chaussures', '', 'daily', 1, '👟', 'day'),
    (11, 'J''écoute mes parents', 'Sans les faire répéter 1000 fois.', 'daily', 1, '👂', 'day'),
    (12, 'Je parle gentiment et poliment', '', 'daily', 1, '💬', 'day'),
    (13, 'J''aide mes parents à sortir les affaires de la voiture', '', 'daily', 1, '🚗', 'day'),
    (14, 'Ranger et retourner mes habits', '', 'daily', 1, '👕', 'evening'),
    (15, 'Mettre mes habits au sale', '', 'daily', 1, '🧺', 'evening'),
    (16, 'Je me brosse les dents', '', 'daily', 1, '🪥', 'evening'),
    (17, 'Je mets mon pyjama', '', 'daily', 1, '👘', 'evening'),
    (18, 'Je fais un temps de lecture', '', 'daily', 1, '📖', 'evening'),
    (19, 'Je m''endors sans perturber mes parents', '', 'daily', 1, '😴', 'evening'),
    (20, 'Je reste dans mon lit la nuit', '', 'daily', 1, '🛌', 'evening'),
    (21, 'Je maîtrise mes émotions', '', 'heroic', 3, '🧘', null),
    (22, 'Je suis courageux(se)', '', 'heroic', 3, '🦁', null),
    (23, 'Je termine mes missions', '', 'heroic', 2, '🏁', null),
    (24, 'Aider sans qu''on le demande', '', 'heroic', 3, '🤝', null),
    (25, 'Gérer une dispute calmement', '', 'heroic', 3, '🕊️', null),
    (26, 'Très bon travail à l''école', '', 'weekly', 5, '📚', null),
    (27, 'Très bon comportement à la maison et en famille', '', 'weekly', 5, '🏡', null),
    (28, 'Je fais mes devoirs correctement et sans râler', '', 'weekly', 3, '✏️', null)
  ) as v(ord, title, description, category, points, icon, period)
$$;

-- Foyers existants : ajoutée à partir d'aujourd'hui (pas de rattrapage sur les jours passés), après « Je réussis mon matin ».
insert into zoralia.missions (family_id, title, description, category, points, icon, period, sort_order, starts_at, requires_approval, created_by)
select f.id, v.title, v.description, v.category, v.points, v.icon, v.period, 2, zoralia_private.local_today(f.id), true, f.created_by
  from zoralia.families f cross join zoralia_private.starter_mission_list() v
 where v.title = 'Je respecte les horaires'
   and not exists (select 1 from zoralia.missions m where m.family_id = f.id
                    and zoralia_private.title_key(m.title) = zoralia_private.title_key(v.title));

-- « J'ai un bon comportement » (routine du jour) : supprimée si elle n'a jamais été notée ; sinon seulement désactivée,
-- pour garder les notes et les pas déjà gagnés.
update zoralia.missions m set is_active = false
 where m.category = 'daily' and zoralia_private.title_key(m.title) = zoralia_private.title_key('J''ai un bon comportement')
   and exists (select 1 from zoralia.mission_occurrences o where o.mission_id = m.id);
delete from zoralia.missions m
 where m.category = 'daily' and zoralia_private.title_key(m.title) = zoralia_private.title_key('J''ai un bon comportement')
   and not exists (select 1 from zoralia.mission_occurrences o where o.mission_id = m.id);
