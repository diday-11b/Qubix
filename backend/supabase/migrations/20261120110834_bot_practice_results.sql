-- Self-reported bot-practice history. Never used for classroom rewards or verified scores.
create table public.practice_game_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_slug text not null check (game_slug in (
    'alien-spelling', 'ship-battle', 'rabbit-racing', 'claw-machine-toy-drop',
    'potion-lab-alchemy', 'balloon-pop-math-sprint'
  )),
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  player_score integer not null check (player_score between 0 and 10000),
  bot_score integer not null check (bot_score between 0 and 10000),
  winner text not null check (winner in ('player', 'bot', 'tie')),
  completed_rounds smallint not null,
  total_rounds smallint not null,
  practice_only boolean not null default true check (practice_only),
  created_at timestamptz not null default now(),
  constraint practice_round_count check (
    completed_rounds between 0 and total_rounds
    and total_rounds = case when game_slug = 'rabbit-racing' then 30 else 10 end
  )
);
comment on table public.practice_game_results is
  'Private self-reported bot-practice summaries, separate from verified game_sessions and rewards.';
create index practice_game_results_user_created_idx
  on public.practice_game_results (user_id, created_at desc);

alter table public.practice_game_results enable row level security;
revoke all on public.practice_game_results from public, anon, authenticated;
grant select on public.practice_game_results to authenticated;
grant insert (id, user_id, game_slug, difficulty, player_score, bot_score,
  winner, completed_rounds, total_rounds)
  on public.practice_game_results to authenticated;

create policy practice_results_read_own on public.practice_game_results
  for select to authenticated
  using ((select auth.uid()) = user_id
    and not coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false));
create policy practice_results_insert_own on public.practice_game_results
  for insert to authenticated
  with check ((select auth.uid()) = user_id
    and not coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false));
