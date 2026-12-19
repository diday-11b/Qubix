-- Enable row-level protection for the rules catalog without changing its
-- trusted server-side ownership or existing reward records.
alter table public.reward_rules enable row level security;

-- Keep direct Data API access closed to end-user roles. These are already the
-- existing grants; the explicit statements make the invariant versioned.
revoke all on table public.reward_rules from public, anon, authenticated;
grant all on table public.reward_rules to service_role;
