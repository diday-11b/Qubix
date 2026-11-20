begin;
select plan(10);
insert into auth.users(id,aud,role,email,encrypted_password,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
 ('00000000-0000-0000-0000-00000000bc01','authenticated','authenticated','bot-a@example.test','','{}','{"display_name":"Bot learner A"}',now(),now()),
 ('00000000-0000-0000-0000-00000000bc02','authenticated','authenticated','bot-b@example.test','','{}','{"display_name":"Bot learner B"}',now(),now())
on conflict(id) do nothing;
select is(has_table_privilege('anon','public.practice_game_results','INSERT'),false,'guests cannot submit account results');
select is(has_table_privilege('authenticated','public.practice_game_results','UPDATE'),false,'practice history is immutable');
select is(has_table_privilege('authenticated','public.practice_game_results','DELETE'),false,'clients cannot delete history');
select is(has_column_privilege('authenticated','public.practice_game_results','practice_only','INSERT'),false,'clients cannot relabel practice as verified');
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000bc01',true);
select lives_ok($$insert into public.practice_game_results(id,user_id,game_slug,difficulty,player_score,bot_score,winner,completed_rounds,total_rounds)
 values('00000000-0000-0000-0000-00000000bc11','00000000-0000-0000-0000-00000000bc01','alien-spelling','easy',95,60,'player',10,10)$$,'owner saves a practice result');
select is((select count(*)::integer from public.practice_game_results),1,'owner can read saved result');
select lives_ok($$insert into public.practice_game_results(id,user_id,game_slug,difficulty,player_score,bot_score,winner,completed_rounds,total_rounds)
 values('00000000-0000-0000-0000-00000000bc11','00000000-0000-0000-0000-00000000bc01','alien-spelling','easy',95,60,'player',10,10)
 on conflict(id) do nothing$$,'repeated save is idempotent');
select is((select count(*)::integer from public.practice_game_results),1,'repeat creates no duplicate');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000bc02',true);
select is((select count(*)::integer from public.practice_game_results),0,'another learner cannot read the result');
select throws_ok($$insert into public.practice_game_results(user_id,game_slug,difficulty,player_score,bot_score,winner,completed_rounds,total_rounds)
 values('00000000-0000-0000-0000-00000000bc01','ship-battle','easy',20,10,'player',10,10)$$,
 '42501','new row violates row-level security policy for table "practice_game_results"','cannot save to another learner account');
select * from finish();
rollback;
