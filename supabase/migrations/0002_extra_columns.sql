-- Run after 0001. Stores example error text, verification steps and risks.
alter table public.android_errors add column if not exists example_error text;
alter table public.fixes add column if not exists verification_steps text[] not null default '{}';
alter table public.fixes add column if not exists possible_risks text[] not null default '{}';
