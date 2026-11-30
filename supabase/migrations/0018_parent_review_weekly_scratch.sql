-- Zoralia — les parents notent les missions, les routines de la semaine et le jeu à gratter.
--
--   • Le parent marque chaque mission « réussie » ou « pas réussie » (l'enfant ne demande plus rien). Il peut corriger
--     pendant 7 jours : les pas donnés par erreur sont retirés, les coffres déjà ouverts et les badges restent acquis.
--   • Missions du jour rangées en Matin / Journée / Soir.
--   • Nouvelle catégorie « weekly » (routines de la semaine) : notées du vendredi 17 h au dimanche soir, rattrapage le lundi.
--   • Jeu à gratter : 6 cases (les 6 faces du dé, une chacune), débloqué par au moins 2 routines de la semaine réussies.
--
-- Rien de ce qui a déjà été gagné (pas, pépites, coffres, badges, historique) n'est modifié.

-- ───────────────────────── Tables ─────────────────────────

alter table zoralia.missions drop constraint missions_category_check;
alter table zoralia.missions add constraint missions_category_check check (category in ('daily', 'heroic', 'surprise', 'weekly'));
alter table zoralia.missions add column period text check (period in ('morning', 'day', 'evening'));
alter table zoralia.missions add column sort_order int not null default 1000;
grant insert (period) on zoralia.missions to authenticated;
grant update (period) on zoralia.missions to authenticated;

-- `weekly` : note d'une routine de la semaine (due_date = le dimanche de la semaine).
alter table zoralia.mission_occurrences add column weekly boolean not null default false;

alter table zoralia.step_transactions drop constraint step_transactions_type_check;
alter table zoralia.step_transactions add constraint step_transactions_type_check
  check (type in ('mission_steps', 'parent_adjustment_steps', 'migration', 'dice_steps', 'mission_correction', 'scratch_steps'));
-- Seule une correction de mission peut retirer des pas.
alter table zoralia.step_transactions drop constraint step_transactions_amount_check;
alter table zoralia.step_transactions add constraint step_transactions_amount_check
  check (amount > 0 or (amount < 0 and type = 'mission_correction'));

alter table zoralia.points_transactions drop constraint points_transactions_type_check;
alter table zoralia.points_transactions add constraint points_transactions_type_check check (type in (
  'mission_reward', 'shop_purchase', 'family_treasure_contribution', 'dice_bonus',
  'parent_adjustment_credit', 'parent_adjustment_debit', 'refund', 'chest_reward', 'scratch_bonus'));

create table zoralia.scratch_cards (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references zoralia.families on delete cascade,
  child_id uuid not null references zoralia.children on delete cascade,
  week_end date not null,
  cells text[] not null check (array_length(cells, 1) = 6),
  picked int not null check (picked between 0 and 5),
  result_key text not null check (result_key in ('lose', 'steps1', 'steps2', 'pep1', 'pep2', 'chest2')),
  result_payload jsonb not null default '{}',
  scratched_at timestamptz not null default now(),
  unique (child_id, week_end)
);
create index on zoralia.scratch_cards (family_id, scratched_at desc);
alter table zoralia.scratch_cards enable row level security;
create policy scratch_select on zoralia.scratch_cards for select to authenticated using (zoralia.is_family_member(family_id));
revoke all on zoralia.scratch_cards from anon, authenticated;
grant select on zoralia.scratch_cards to authenticated;

-- ───────────────────────── La semaine (internes) ─────────────────────────

create function zoralia_private.local_now(p_family uuid) returns timestamp
language sql stable security definer set search_path = zoralia as $$
  select now() at time zone timezone from zoralia.families where id = p_family
$$;

-- Le dimanche qui termine la semaine (lundi → dimanche) d'un jour donné.
create function zoralia_private.week_end(p_day date) returns date
language sql immutable as $$ select p_day + (7 - extract(isodow from p_day)::int) $$;

-- Peut-on noter la semaine qui finit le dimanche p_end ? Première note : du vendredi 17 h au lundi soir.
-- Correction d'une note déjà posée : jusqu'à 7 jours après le dimanche.
create function zoralia_private.weekly_open(p_end date, p_now timestamp, p_noted boolean) returns boolean
language sql immutable as $$
  select case when p_noted then p_now::date between p_end - 2 and p_end + 7
              else p_now >= (p_end - 2) + time '17:00' and p_now::date <= p_end + 1 end
$$;

-- Une routine de la semaine ne se note que par la semaine (pas par l'ancienne demande du jour).
create function zoralia_private.guard_weekly() returns trigger
language plpgsql security definer set search_path = zoralia as $$
begin
  if not new.weekly and exists (select 1 from zoralia.missions where id = new.mission_id and category = 'weekly') then
    raise exception 'not_available' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger mission_occurrences_guard_weekly before insert on zoralia.mission_occurrences
  for each row execute function zoralia_private.guard_weekly();

-- ───────────────────────── Notes du parent ─────────────────────────

-- Met les pas d'une mission en accord avec sa note : ajoute ce qui manque ou retire ce qui a été donné.
create function zoralia_private.settle_steps(p_occ uuid, p_child uuid, p_target int, p_title text) returns void
language plpgsql security definer set search_path = zoralia as $$
declare v_delta int;
begin
  select p_target - coalesce(sum(amount), 0) into v_delta from zoralia.step_transactions
   where child_id = p_child and reference_id = p_occ and type in ('mission_steps', 'mission_correction');
  if v_delta > 0 then
    perform zoralia_private.add_steps(p_child, v_delta, 'mission_steps', p_occ, p_title, null);
    perform zoralia_private.award_chests(p_child);
    perform zoralia_private.award_badges(p_child);
  elsif v_delta < 0 then
    perform zoralia_private.add_steps(p_child, v_delta, 'mission_correction', p_occ, p_title, null);
  end if;
end $$;

-- p_status : 'approved' (réussie), 'rejected' (pas réussie) ou NULL (effacer la note).
create function zoralia.review_mission(p_mission uuid, p_child uuid, p_day date, p_status text) returns void
language plpgsql security definer set search_path = zoralia as $$
declare v_family uuid; m zoralia.missions; o zoralia.mission_occurrences; v_noted boolean; v_now timestamp;
        v_day date := p_day; v_weekly boolean := false;
begin
  v_family := zoralia_private.lock_child(p_child);
  perform zoralia_private.require_parent(v_family);
  if p_status is not null and p_status not in ('approved', 'rejected') then raise exception 'invalid_state' using errcode = 'P0001'; end if;
  select * into m from zoralia.missions where id = p_mission and family_id = v_family;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  v_now := zoralia_private.local_now(v_family);

  -- Ancienne demande envoyée par l'enfant et jamais tranchée : acceptée quel que soit son âge.
  select * into o from zoralia.mission_occurrences
   where mission_id = p_mission and child_id = p_child and due_date = p_day and status = 'claimed' for update;
  v_noted := found;
  if not v_noted then
    v_weekly := m.category = 'weekly';
    if v_weekly then v_day := zoralia_private.week_end(p_day); end if;
    select * into o from zoralia.mission_occurrences
     where mission_id = p_mission and child_id = p_child and due_date = v_day for update;
    v_noted := found;
    if v_noted and o.weekly <> v_weekly then raise exception 'not_available' using errcode = 'P0001'; end if;
    if v_weekly then
      if not zoralia_private.weekly_open(v_day, v_now, v_noted) then raise exception 'outside_window' using errcode = 'P0001'; end if;
    elsif v_day > v_now::date or v_day < v_now::date - 6 then
      raise exception 'outside_window' using errcode = 'P0001';
    end if;
  end if;

  if not v_noted then
    if p_status is null then return; end if;
    if not zoralia_private.mission_available(p_mission, p_child, v_day) then raise exception 'not_available' using errcode = 'P0001'; end if;
    insert into zoralia.mission_occurrences (mission_id, child_id, due_date, status, reviewed_at, reviewed_by, weekly)
    values (p_mission, p_child, v_day, p_status, now(), auth.uid(), v_weekly) returning * into o;
  elsif p_status is null then
    perform zoralia_private.settle_steps(o.id, p_child, 0, m.title);
    delete from zoralia.mission_occurrences where id = o.id;
    return;
  elsif o.status = p_status then
    return;
  else
    update zoralia.mission_occurrences set status = p_status, reviewed_at = now(), reviewed_by = auth.uid() where id = o.id;
  end if;
  perform zoralia_private.settle_steps(o.id, p_child, case when p_status = 'approved' then m.points else 0 end, m.title);
end $$;

-- Le dé du jour ne compte pas les routines de la semaine (elles ont leur propre jeu).
create or replace function zoralia_private.validated_today(p_child uuid) returns int
language sql stable security definer set search_path = zoralia as $$
  select count(*)::int
  from zoralia.mission_occurrences o
  join zoralia.missions m on m.id = o.mission_id
  join zoralia.families f on f.id = m.family_id
  where o.child_id = p_child and o.status = 'approved' and not o.weekly
    and (o.reviewed_at at time zone f.timezone)::date = (now() at time zone f.timezone)::date
$$;

-- ───────────────────────── Dé et jeu à gratter : mêmes six gains ─────────────────────────

-- Verse le gain d'une face et renvoie ce qui a réellement été donné.
create function zoralia_private.apply_face(p_child uuid, p_face text, p_ref uuid, p_step_type text, p_point_type text, p_desc text, p_key text)
returns jsonb language plpgsql security definer set search_path = zoralia as $$
declare v_family uuid; v_payload jsonb := '{}'; v_t zoralia.family_treasures; v_add int;
begin
  v_family := zoralia_private.lock_child(p_child);
  case p_face
    when 'steps1' then v_payload := '{"steps":1}';
    when 'steps2' then v_payload := '{"steps":2}';
    when 'pep1' then v_payload := '{"pepites":1}';
    when 'pep2' then v_payload := '{"pepites":2}';
    when 'chest2' then
      select * into v_t from zoralia.family_treasures where family_id = v_family and status = 'active' for update;
      if found and v_t.target_points > v_t.current_points then
        v_add := least(2, v_t.target_points - v_t.current_points);
        v_payload := jsonb_build_object('chest', v_add);
      else v_payload := '{"pepites":2,"fallback":true}';   -- pas de coffre à remplir : l'enfant reçoit les 2 pépites
      end if;
    else v_payload := '{}';
  end case;

  if v_payload ? 'steps' then
    perform zoralia_private.add_steps(p_child, (v_payload ->> 'steps')::int, p_step_type, p_ref, p_desc, p_key);
    perform zoralia_private.award_chests(p_child); perform zoralia_private.award_badges(p_child);
  end if;
  if v_payload ? 'pepites' then
    perform zoralia_private.add_points(p_child, (v_payload ->> 'pepites')::int, p_point_type, p_ref, p_desc, p_key);
  end if;
  if v_payload ? 'chest' then
    update zoralia.family_treasures set current_points = current_points + v_add,
           status = case when current_points + v_add >= target_points then 'reached' else status end where id = v_t.id;
    insert into zoralia.treasure_contributions (treasure_id, child_id, amount) values (v_t.id, p_child, v_add);
  end if;
  return v_payload;
end $$;

create or replace function zoralia_private.perform_roll(p_child uuid, p_face text) returns jsonb
language plpgsql security definer set search_path = zoralia as $$
declare v_family uuid; v_roll uuid := gen_random_uuid(); v_payload jsonb;
begin
  v_family := zoralia_private.lock_child(p_child);
  v_payload := zoralia_private.apply_face(p_child, p_face, v_roll, 'dice_steps', 'dice_bonus', 'Dé du destin', 'dice:' || v_roll);
  insert into zoralia.dice_rolls (id, family_id, child_id, result_key, result_payload, roll_date)
  values (v_roll, v_family, p_child, p_face, v_payload, zoralia_private.local_today(v_family));
  return jsonb_build_object('id', v_roll, 'result_key', p_face, 'result_payload', v_payload);
end $$;

create function zoralia_private.weekly_done(p_child uuid, p_end date) returns int
language sql stable security definer set search_path = zoralia as $$
  select count(*)::int from zoralia.mission_occurrences
   where child_id = p_child and weekly and due_date = p_end and status = 'approved'
$$;

-- Carte à gratter disponible : la semaine passée en priorité (si pas encore grattée), sinon la semaine en cours.
create function zoralia_private.scratch_state(p_child uuid) returns jsonb
language plpgsql stable security definer set search_path = zoralia as $$
declare v_family uuid; v_cur date; v_week date; v_done int; v_need constant int := 2;
begin
  select family_id into v_family from zoralia.children where id = p_child;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  v_cur := zoralia_private.week_end(zoralia_private.local_now(v_family)::date);
  foreach v_week in array array[v_cur - 7, v_cur] loop
    v_done := zoralia_private.weekly_done(p_child, v_week);
    if v_done >= v_need and not exists (select 1 from zoralia.scratch_cards where child_id = p_child and week_end = v_week) then
      return jsonb_build_object('eligible', true, 'scratched', false, 'week_end', v_week, 'progress', v_done, 'threshold', v_need);
    end if;
  end loop;
  return jsonb_build_object('eligible', false, 'week_end', v_cur, 'progress', zoralia_private.weekly_done(p_child, v_cur), 'threshold', v_need,
    'scratched', exists (select 1 from zoralia.scratch_cards where child_id = p_child and week_end = v_cur));
end $$;

create function zoralia.scratch_eligibility(p_child uuid) returns jsonb
language plpgsql stable security definer set search_path = zoralia as $$
declare v_family uuid;
begin
  select family_id into v_family from zoralia.children where id = p_child;
  perform zoralia_private.require_parent(v_family);
  return zoralia_private.scratch_state(p_child);
end $$;

-- Enregistre une carte et verse le gain de la case grattée. Appelée par play_scratch (cases mélangées) et par les tests (cases imposées).
create function zoralia_private.perform_scratch(p_child uuid, p_end date, p_cells text[], p_cell int) returns jsonb
language plpgsql security definer set search_path = zoralia as $$
declare v_family uuid; v_id uuid := gen_random_uuid(); v_face text := p_cells[p_cell + 1]; v_payload jsonb;
begin
  v_family := zoralia_private.lock_child(p_child);
  v_payload := zoralia_private.apply_face(p_child, v_face, v_id, 'scratch_steps', 'scratch_bonus', 'Jeu à gratter', 'scratch:' || v_id);
  insert into zoralia.scratch_cards (id, family_id, child_id, week_end, cells, picked, result_key, result_payload)
  values (v_id, v_family, p_child, p_end, p_cells, p_cell, v_face, v_payload);
  return jsonb_build_object('id', v_id, 'week_end', p_end, 'cells', p_cells, 'picked', p_cell, 'result_key', v_face, 'result_payload', v_payload);
end $$;

-- L'enfant choisit une case (0 à 5) ; les six gains sont répartis au hasard, donc chacun a 1 chance sur 6.
create function zoralia.play_scratch(p_child uuid, p_cell int) returns jsonb
language plpgsql security definer set search_path = zoralia as $$
declare v_family uuid; v_state jsonb; v_cells text[];
begin
  v_family := zoralia_private.lock_child(p_child);
  perform zoralia_private.require_parent(v_family);
  if p_cell is null or p_cell not between 0 and 5 then raise exception 'invalid_amount' using errcode = 'P0001'; end if;
  v_state := zoralia_private.scratch_state(p_child);
  if not (v_state ->> 'eligible')::boolean then
    if (v_state ->> 'scratched')::boolean then raise exception 'already_scratched' using errcode = 'P0001'; end if;
    raise exception 'not_eligible' using errcode = 'P0001';
  end if;
  select array_agg(zoralia_private.dice_face(n) order by random()) into v_cells from generate_series(0, 5) n;
  return zoralia_private.perform_scratch(p_child, (v_state ->> 'week_end')::date, v_cells, p_cell);
end $$;

-- ───────────────────────── Remise à zéro et export ─────────────────────────

create or replace function zoralia.reset_family_activity(p_family uuid) returns void
language plpgsql security definer set search_path = zoralia as $$
declare v_latest uuid;
begin
  perform zoralia_private.require_parent(p_family);

  delete from zoralia.mission_occurrences where mission_id in (select id from zoralia.missions where family_id = p_family);
  delete from zoralia.reward_redemptions where family_id = p_family;
  delete from zoralia.treasure_contributions where treasure_id in (select id from zoralia.family_treasures where family_id = p_family);
  delete from zoralia.chest_claims where child_id in (select id from zoralia.children where family_id = p_family);
  delete from zoralia.child_badges where child_id in (select id from zoralia.children where family_id = p_family);
  delete from zoralia.dice_rolls where family_id = p_family;
  delete from zoralia.scratch_cards where family_id = p_family;
  delete from zoralia.step_transactions where family_id = p_family;
  delete from zoralia.points_transactions where family_id = p_family;

  select id into v_latest from zoralia.family_treasures where family_id = p_family order by created_at desc limit 1;
  update zoralia.family_treasures set status = 'archived' where family_id = p_family and id is distinct from v_latest;
  update zoralia.family_treasures set current_points = 0, status = 'active' where id = v_latest;
end $$;

create or replace function zoralia.export_family(p_family uuid) returns jsonb
language plpgsql stable security definer set search_path = zoralia as $$
begin
  perform zoralia_private.require_parent(p_family);
  return jsonb_build_object(
    'family', (select to_jsonb(f) from zoralia.families f where id = p_family),
    'settings', (select to_jsonb(s) from zoralia.family_settings s where family_id = p_family),
    'children', coalesce((select jsonb_agg(to_jsonb(c)) from zoralia.children c where family_id = p_family), '[]'),
    'missions', coalesce((select jsonb_agg(to_jsonb(m)) from zoralia.missions m where family_id = p_family), '[]'),
    'occurrences', coalesce((select jsonb_agg(to_jsonb(o)) from zoralia.mission_occurrences o
                              join zoralia.missions m on m.id = o.mission_id where m.family_id = p_family), '[]'),
    'steps', coalesce((select jsonb_agg(to_jsonb(t)) from zoralia.step_transactions t where family_id = p_family), '[]'),
    'chests', coalesce((select jsonb_agg(to_jsonb(k)) from zoralia.chest_claims k
                         join zoralia.children c on c.id = k.child_id where c.family_id = p_family), '[]'),
    'transactions', coalesce((select jsonb_agg(to_jsonb(t)) from zoralia.points_transactions t where family_id = p_family), '[]'),
    'rewards', coalesce((select jsonb_agg(to_jsonb(r)) from zoralia.shop_rewards r where family_id = p_family), '[]'),
    'redemptions', coalesce((select jsonb_agg(to_jsonb(d)) from zoralia.reward_redemptions d where family_id = p_family), '[]'),
    'treasures', coalesce((select jsonb_agg(to_jsonb(t)) from zoralia.family_treasures t where family_id = p_family), '[]'),
    'dice_rolls', coalesce((select jsonb_agg(to_jsonb(d)) from zoralia.dice_rolls d where family_id = p_family), '[]'),
    'scratch_cards', coalesce((select jsonb_agg(to_jsonb(s)) from zoralia.scratch_cards s where family_id = p_family), '[]'));
end $$;

-- ───────────────────────── Liste de départ ─────────────────────────

drop function zoralia_private.starter_mission_list();
create function zoralia_private.starter_mission_list()
returns table (ord int, title text, description text, category text, points int, icon text, period text)
language sql immutable as $$
  select * from (values
    (1,  'Je me prépare sans conflit', '', 'daily', 1, '😊', 'morning'),
    (2,  'Je réussis mon matin', 'Habillage, dents, chaussures.', 'daily', 1, '🌅', 'morning'),
    (3,  'J''ai un bon comportement', '', 'daily', 1, '😇', 'day'),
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

create or replace function zoralia_private.seed_starter_missions(p_family uuid, p_user uuid) returns void
language plpgsql security definer set search_path = zoralia as $$
begin
  insert into zoralia.missions (family_id, title, description, category, points, icon, period, sort_order, requires_approval, created_by, created_at)
  select p_family, v.title, v.description, v.category, v.points, v.icon, v.period, v.ord, true, p_user,
         now() + v.ord * interval '1 millisecond'
  from zoralia_private.starter_mission_list() v
  where not exists (select 1 from zoralia.missions m where m.family_id = p_family and m.title = v.title);
end $$;

-- ───────────────────────── Foyers existants ─────────────────────────
-- Les missions sont renommées / rangées sur place (même identifiant) : l'historique reste attaché.

-- Comparaison de titres tolérante : apostrophe courbe ou droite, majuscules, espaces en trop.
create function zoralia_private.title_key(p text) returns text
language sql immutable as $$ select lower(btrim(regexp_replace(replace(p, '’', ''''), '\s+', ' ', 'g'))) $$;

update zoralia.missions m set title = 'J''écoute mes parents'
 where zoralia_private.title_key(m.title) = zoralia_private.title_key('J''écoute du 1er coup')
   and not exists (select 1 from zoralia.missions o where o.family_id = m.family_id
                    and zoralia_private.title_key(o.title) = zoralia_private.title_key('J''écoute mes parents'));
update zoralia.missions set title = 'Je fais un temps de lecture'
 where zoralia_private.title_key(title) = 'je fait un temps de lecture';

-- Les trois nouveautés, disponibles à partir d'aujourd'hui (pas de rattrapage sur les jours passés).
insert into zoralia.missions (family_id, title, description, category, points, icon, period, sort_order, starts_at, requires_approval, created_by)
select f.id, v.title, v.description, v.category, v.points, v.icon, v.period, v.ord, zoralia_private.local_today(f.id), true, f.created_by
  from zoralia.families f cross join zoralia_private.starter_mission_list() v
 where v.title in ('J''ai un bon comportement', 'J''écoute mes parents', 'Je fais un temps de lecture')
   and not exists (select 1 from zoralia.missions m where m.family_id = f.id
                    and zoralia_private.title_key(m.title) = zoralia_private.title_key(v.title));

-- Matin / Journée / Soir, et ordre d'affichage.
update zoralia.missions m set category = 'daily', period = l.period, sort_order = l.ord
  from zoralia_private.starter_mission_list() l
 where l.category = 'daily' and zoralia_private.title_key(m.title) = zoralia_private.title_key(l.title);
update zoralia.missions m set description = l.description
  from zoralia_private.starter_mission_list() l
 where l.title in ('Je me lave les mains', 'J''écoute mes parents') and zoralia_private.title_key(m.title) = zoralia_private.title_key(l.title);
update zoralia.missions m set sort_order = l.ord
  from zoralia_private.starter_mission_list() l
 where l.category = 'heroic' and m.category = 'heroic' and zoralia_private.title_key(m.title) = zoralia_private.title_key(l.title);

-- Les trois routines de la semaine (5 / 5 / 3 pas), à partir de la semaine en cours.
update zoralia.missions m
   set category = 'weekly', points = l.points, period = null, sort_order = l.ord, recurrence = '{"type":"daily"}',
       starts_at = greatest(m.starts_at, zoralia_private.week_end(zoralia_private.local_today(m.family_id)) - 6)
  from zoralia_private.starter_mission_list() l
 where l.category = 'weekly' and zoralia_private.title_key(m.title) = zoralia_private.title_key(l.title);

revoke execute on all functions in schema zoralia from public, anon;
grant execute on all functions in schema zoralia to authenticated;
