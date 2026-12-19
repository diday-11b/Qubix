-- Teacher Tools share the existing class memberships and student rewards.
create table private.class_star_goals (
  class_id uuid primary key references public.classes(id) on delete cascade,
  target integer not null check (target > 0)
);

create table private.class_student_stars (
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  stars bigint not null check (stars >= 0),
  primary key (class_id, student_id)
);
create index class_student_stars_student_idx on private.class_student_stars (student_id);

create table private.class_attendance_sessions (
  class_id uuid not null references public.classes(id) on delete cascade,
  attendance_day date not null,
  finalized boolean not null default false,
  primary key (class_id, attendance_day)
);

create table private.class_attendance_records (
  class_id uuid not null,
  attendance_day date not null,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('present', 'absent')),
  primary key (class_id, attendance_day, student_id),
  foreign key (class_id, attendance_day)
    references private.class_attendance_sessions (class_id, attendance_day) on delete cascade
);
create index class_attendance_records_student_idx on private.class_attendance_records (student_id);

create table private.class_tool_requests (
  class_id uuid not null references public.classes(id) on delete cascade,
  request_id uuid not null,
  payload jsonb not null,
  primary key (class_id, request_id)
);

alter table private.class_star_goals enable row level security;
alter table private.class_student_stars enable row level security;
alter table private.class_attendance_sessions enable row level security;
alter table private.class_attendance_records enable row level security;
alter table private.class_tool_requests enable row level security;
revoke all on private.class_star_goals, private.class_student_stars,
  private.class_attendance_sessions, private.class_attendance_records, private.class_tool_requests
  from public, anon, authenticated;

alter table public.reward_rules
  drop constraint reward_rules_reward_type_check,
  add column class_stars_required integer,
  add constraint reward_rules_reward_type_check
    check (reward_type in ('stars', 'points', 'milestone', 'class_star_milestone')),
  add constraint reward_rules_class_stars_check
    check (
      (reward_type = 'class_star_milestone' and class_stars_required is not null
        and class_stars_required > 0 and achievement_slug is not null and sticker is not null)
      or (reward_type <> 'class_star_milestone' and class_stars_required is null)
    );

alter table public.student_reward_events
  drop constraint student_reward_events_check,
  add column class_star_milestone boolean not null default false,
  add constraint student_reward_events_source_check check (
    num_nonnulls(session_id, literacy_attempt_id) + class_star_milestone::integer = 1
    and (not class_star_milestone or (reward_type = 'sticker' and achievement_id is not null))
  );

create unique index student_class_star_sticker_once_idx
  on public.student_reward_events (student_id, rule_slug) where class_star_milestone;

insert into public.achievements (slug, title, description, icon) values
  ('class-star-spark', 'Star Spark', 'Earn five classroom stars in one class.', '✨'),
  ('class-star-owl', 'Golden Owl', 'Earn ten classroom stars in one class.', '🦉'),
  ('class-star-constellation', 'Classroom Constellation', 'Earn twenty-five classroom stars in one class.', '🌟')
on conflict (slug) do nothing;

insert into public.reward_rules
  (slug, title, reward_type, amount, class_stars_required, achievement_slug, sticker) values
  ('class-star-5', 'Star Spark', 'class_star_milestone', 1, 5, 'class-star-spark', '✨'),
  ('class-star-10', 'Golden Owl', 'class_star_milestone', 1, 10, 'class-star-owl', '🦉'),
  ('class-star-25', 'Classroom Constellation', 'class_star_milestone', 1, 25, 'class-star-constellation', '🌟')
on conflict (slug) do nothing;

create function private.teacher_tool_state(target_class uuid, class_day date)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  roster jsonb;
  goal integer;
  total bigint;
  finalized boolean;
begin
  if (select private.current_role()) is distinct from 'teacher'
    or not (select private.is_class_teacher(target_class)) then
    raise exception 'This class is unavailable to your teacher account.' using errcode = '42501';
  end if;

  if class_day is null then
    select g.target into goal from private.class_star_goals g where g.class_id = target_class;
    select coalesce(sum(s.stars), 0),
      coalesce(jsonb_agg(jsonb_build_object(
        'id', p.id, 'displayName', p.display_name, 'avatarId', p.avatar_id, 'language', p.preferred_language,
        'stars', coalesce(s.stars, 0),
        'stickers', (select coalesce(jsonb_agg(jsonb_build_object('title', r.title, 'icon', r.sticker)
            order by r.class_stars_required, r.slug), '[]'::jsonb)
          from public.student_reward_events e
          join public.reward_rules r on r.slug = e.rule_slug
          where e.student_id = p.id and e.class_star_milestone),
        'nextMilestone', (select jsonb_build_object('title', r.title, 'target', r.class_stars_required)
          from public.reward_rules r
          where r.active and r.reward_type = 'class_star_milestone'
            and not exists (select 1 from public.student_reward_events e
              where e.student_id = p.id and e.rule_slug = r.slug and e.class_star_milestone)
          order by r.class_stars_required, r.slug limit 1)
      ) order by p.display_name, p.id), '[]'::jsonb)
    into total, roster
    from public.class_members m
    join public.profiles p on p.id = m.student_id and p.role = 'student'
    left join private.class_student_stars s on s.class_id = m.class_id and s.student_id = m.student_id
    where m.class_id = target_class;

    return jsonb_build_object('goal', goal, 'total', total, 'students', roster,
      'milestonesConfigured', exists (
        select 1 from public.reward_rules r where r.active and r.reward_type = 'class_star_milestone'
      ));
  end if;

  select a.finalized into finalized from private.class_attendance_sessions a
  where a.class_id = target_class and a.attendance_day = class_day;

  -- Keep the day's saved roll call visible when a learner leaves the class.
  with attendance as (
    select a.student_id, a.status from private.class_attendance_records a
    where a.class_id = target_class and a.attendance_day = class_day
  ), roll_call as (
    select m.student_id, true as active_member from public.class_members m where m.class_id = target_class
    union all
    select a.student_id, false from attendance a
    where not exists (select 1 from public.class_members m
      where m.class_id = target_class and m.student_id = a.student_id)
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id, 'displayName', p.display_name, 'language', p.preferred_language,
    'activeMember', m.active_member, 'status', coalesce(a.status, 'pending')
  ) order by p.display_name, p.id), '[]'::jsonb)
  into roster
  from roll_call m
  join public.profiles p on p.id = m.student_id and p.role = 'student'
  left join attendance a on a.student_id = p.id;

  return jsonb_build_object('students', roster, 'finalized', coalesce(finalized, false));
end;
$$;

create function private.save_teacher_tool(
  target_class uuid, change_id uuid, action text, class_day date, target_students uuid[], goal_target integer
)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  request_payload jsonb;
  previous_payload jsonb;
  roster_ids uuid[];
  student uuid;
  is_finalized boolean;
begin
  if (select private.current_role()) is distinct from 'teacher' then
    raise exception 'Teacher access is required.' using errcode = '42501';
  end if;

  -- Serialize changes for this class, including finalization and simultaneous bulk awards.
  perform 1 from public.classes c
    where c.id = target_class and c.teacher_id = (select auth.uid()) for no key update;
  if not found then
    raise exception 'This class is unavailable to your teacher account.' using errcode = '42501';
  end if;

  if change_id is null or action is null or
    (class_day is null and action not in ('goal', 'award', 'remove', 'award_all', 'remove_all')) or
    (class_day is not null and action not in ('check_in', 'present', 'absent', 'pending', 'finalize')) then
    raise exception 'Invalid classroom tool request.' using errcode = '22023';
  end if;

  request_payload := jsonb_build_array(action, class_day, target_students, goal_target);
  insert into private.class_tool_requests (class_id, request_id, payload)
    values (target_class, change_id, request_payload) on conflict do nothing;
  if not found then
    select r.payload into previous_payload from private.class_tool_requests r
      where r.class_id = target_class and r.request_id = change_id;
    if previous_payload <> request_payload then
      raise exception 'This classroom request already has different details.' using errcode = '22023';
    end if;
    return private.teacher_tool_state(target_class, class_day);
  end if;

  if action = 'goal' then
    if goal_target is null or goal_target < 1 then
      raise exception 'Choose a class goal of one star or more.' using errcode = '22023';
    end if;
    insert into private.class_star_goals (class_id, target) values (target_class, goal_target)
      on conflict (class_id) do update set target = excluded.target;

  elsif class_day is null then
    select array(
      select m.student_id from public.class_members m
      join public.profiles p on p.id = m.student_id and p.role = 'student'
      where m.class_id = target_class order by m.student_id for share of m
    ) into roster_ids;

    if coalesce(cardinality(target_students), 0) = 0
      or (action in ('award_all', 'remove_all') and target_students <> roster_ids)
      or (action in ('award', 'remove') and (cardinality(target_students) <> 1
         or target_students[1] is null or not (target_students[1] = any(roster_ids)))) then
      raise exception 'The class roster changed. Reload it before awarding or removing stars.' using errcode = '22023';
    end if;

    if action in ('award', 'award_all') then
      with awarded as (
        insert into private.class_student_stars as totals (class_id, student_id, stars)
        select target_class, id, 1 from unnest(target_students) as ids(id)
        on conflict (class_id, student_id) do update set stars = totals.stars + 1
        returning student_id, stars
      ), eligible as (
        select a.student_id, b.id as achievement_id, r.slug, r.amount
        from awarded a join public.reward_rules r on r.active
          and r.reward_type = 'class_star_milestone' and r.class_stars_required <= a.stars
        join public.achievements b on b.slug = r.achievement_slug
      ), unlocked as (
        insert into public.student_achievements (student_id, achievement_id)
        select e.student_id, e.achievement_id from eligible e order by e.student_id, e.achievement_id
        on conflict do nothing returning student_id, achievement_id
      )
      insert into public.student_reward_events
        (student_id, rule_slug, reward_type, amount, achievement_id, class_star_milestone)
      select e.student_id, e.slug, 'sticker', e.amount, e.achievement_id, true from eligible e
      join unlocked u on u.student_id = e.student_id and u.achievement_id = e.achievement_id
      on conflict do nothing;
    else
      update private.class_student_stars s set stars = s.stars - 1
        where s.class_id = target_class and s.student_id = any(target_students) and s.stars > 0;
    end if;

  else
    insert into private.class_attendance_sessions (class_id, attendance_day)
      values (target_class, class_day) on conflict do nothing;
    select a.finalized into is_finalized from private.class_attendance_sessions a
      where a.class_id = target_class and a.attendance_day = class_day;

    if action = 'finalize' then
      if is_finalized then
        return private.teacher_tool_state(target_class, class_day);
      end if;
      insert into private.class_attendance_records (class_id, attendance_day, student_id, status)
        select target_class, class_day, m.student_id, 'absent' from public.class_members m
        join public.profiles p on p.id = m.student_id and p.role = 'student'
        where m.class_id = target_class
        on conflict do nothing;
      update private.class_attendance_sessions a set finalized = true
        where a.class_id = target_class and a.attendance_day = class_day;
    else
      student := target_students[1];
      if cardinality(target_students) is distinct from 1 or student is null or
        not exists (
          select 1 from public.class_members m join public.profiles p on p.id = m.student_id and p.role = 'student'
          where m.class_id = target_class and m.student_id = student
        ) and (action = 'check_in' or not exists (
          select 1 from private.class_attendance_records a join public.profiles p on p.id = a.student_id and p.role = 'student'
          where a.class_id = target_class and a.attendance_day = class_day and a.student_id = student
        )) then
        raise exception 'This learner is unavailable for this class and date.' using errcode = '42501';
      end if;

      if action = 'check_in' then
        if is_finalized then
          raise exception 'Attendance is finalized. Use Correct record to make changes.' using errcode = '22023';
        end if;
        insert into private.class_attendance_records (class_id, attendance_day, student_id, status)
          values (target_class, class_day, student, 'present')
          on conflict (class_id, attendance_day, student_id) do update set status = excluded.status;
      elsif action = 'pending' then
        if is_finalized then
          raise exception 'A finalized record must be present or absent.' using errcode = '22023';
        end if;
        delete from private.class_attendance_records a
          where a.class_id = target_class and a.attendance_day = class_day and a.student_id = student;
      else
        insert into private.class_attendance_records (class_id, attendance_day, student_id, status)
          values (target_class, class_day, student, action)
          on conflict (class_id, attendance_day, student_id) do update set status = excluded.status;
      end if;
    end if;
  end if;

  return private.teacher_tool_state(target_class, class_day);
end;
$$;

create function public.get_teacher_tool(target_class uuid, class_day date default null)
returns jsonb language sql stable security invoker set search_path = ''
as $$ select private.teacher_tool_state(target_class, class_day) $$;

create function public.save_teacher_tool(
  target_class uuid, change_id uuid, action text, class_day date default null,
  target_students uuid[] default null, goal_target integer default null
)
returns jsonb language sql security invoker set search_path = ''
as $$ select private.save_teacher_tool(target_class, change_id, action, class_day, target_students, goal_target) $$;

revoke all on function private.teacher_tool_state(uuid, date),
  private.save_teacher_tool(uuid, uuid, text, date, uuid[], integer),
  public.get_teacher_tool(uuid, date),
  public.save_teacher_tool(uuid, uuid, text, date, uuid[], integer)
  from public, anon, authenticated;
grant execute on function private.teacher_tool_state(uuid, date),
  private.save_teacher_tool(uuid, uuid, text, date, uuid[], integer),
  public.get_teacher_tool(uuid, date),
  public.save_teacher_tool(uuid, uuid, text, date, uuid[], integer) to authenticated;
