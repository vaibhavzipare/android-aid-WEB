-- Android Aid Phase 1 schema. Run in Supabase: SQL Editor -> New query -> paste -> Run.

-- ───────── Tables ─────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  avatar_url text,
  experience_level text check (experience_level in ('beginner','intermediate','advanced')),
  created_at timestamptz not null default now()
);

create table public.error_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  icon text
);

create table public.android_errors (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category_id uuid references public.error_categories(id) on delete set null,
  error_type text not null,
  raw_pattern text[] not null default '{}',
  normalized_signature text not null unique,
  summary text not null,
  cause text not null,
  severity text not null check (severity in ('low','medium','high','critical')),
  tags text[] not null default '{}',
  official_docs_url text,
  view_count integer not null default 0,
  success_count integer not null default 0,
  fail_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.fixes (
  id uuid primary key default gen_random_uuid(),
  error_id uuid not null references public.android_errors(id) on delete cascade,
  title text not null,
  description text,
  steps jsonb not null default '[]',
  code_snippet text,
  commands text[] not null default '{}',
  applies_to jsonb not null default '{}',
  confidence_score numeric(3,2) not null default 0.90 check (confidence_score between 0 and 1),
  is_verified boolean not null default false,
  is_ai_generated boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.diagnoses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  input_type text,
  -- Prefer storing only sanitized_input; raw_input is optional and may be left null by the API.
  raw_input text,
  sanitized_input text not null,
  detected_error_id uuid references public.android_errors(id) on delete set null,
  selected_fix_id uuid references public.fixes(id) on delete set null,
  ai_response jsonb,
  confidence_score numeric(3,2) check (confidence_score between 0 and 1),
  status text not null default 'completed' check (status in ('completed','needs_context','failed')),
  was_helpful boolean,
  created_at timestamptz not null default now()
);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  diagnosis_id uuid not null references public.diagnoses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  worked boolean not null,
  comment text,
  created_at timestamptz not null default now(),
  unique (diagnosis_id, user_id)
);

-- Added beyond the original spec: powers the "Save fix" button and dashboard.
create table public.saved_fixes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  diagnosis_id uuid not null references public.diagnoses(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, diagnosis_id)
);

-- ───────── Indexes ─────────
create index android_errors_slug_idx on public.android_errors (slug);
create index android_errors_signature_idx on public.android_errors (normalized_signature);
create index android_errors_category_idx on public.android_errors (category_id);
create index fixes_error_id_idx on public.fixes (error_id);
create index diagnoses_user_id_idx on public.diagnoses (user_id);
create index feedback_diagnosis_id_idx on public.feedback (diagnosis_id);
create index saved_fixes_user_id_idx on public.saved_fixes (user_id);

-- ───────── Triggers / functions ─────────
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger android_errors_updated_at before update on public.android_errors
  for each row execute function public.set_updated_at();
create trigger fixes_updated_at before update on public.fixes
  for each row execute function public.set_updated_at();

-- Create a profile row whenever a user signs up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Feedback updates the diagnosis and the error's success/fail counters.
create or replace function public.apply_feedback() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_error uuid;
begin
  update public.diagnoses set was_helpful = new.worked
    where id = new.diagnosis_id returning detected_error_id into v_error;
  if v_error is not null then
    update public.android_errors set
      success_count = success_count + (case when new.worked then 1 else 0 end),
      fail_count = fail_count + (case when new.worked then 0 else 1 end)
    where id = v_error;
  end if;
  return new;
end $$;

create trigger feedback_applied after insert on public.feedback
  for each row execute function public.apply_feedback();

-- Public page-view counter (only touches view_count).
create or replace function public.increment_view_count(p_slug text) returns void
language sql security definer set search_path = '' as $$
  update public.android_errors set view_count = view_count + 1 where slug = p_slug;
$$;
revoke all on function public.increment_view_count(text) from public;
grant execute on function public.increment_view_count(text) to anon, authenticated;

-- ───────── Row Level Security ─────────
alter table public.profiles enable row level security;
alter table public.error_categories enable row level security;
alter table public.android_errors enable row level security;
alter table public.fixes enable row level security;
alter table public.diagnoses enable row level security;
alter table public.feedback enable row level security;
alter table public.saved_fixes enable row level security;

-- Public read-only reference data. No write policies = no public writes
-- (seeding and curation use the service-role key on the server).
create policy "public read categories" on public.error_categories for select to anon, authenticated using (true);
create policy "public read errors" on public.android_errors for select to anon, authenticated using (true);
create policy "public read fixes" on public.fixes for select to anon, authenticated using (true);

create policy "own profile read" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "own profile insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

create policy "own diagnoses read" on public.diagnoses for select to authenticated using (auth.uid() = user_id);
create policy "own diagnoses insert" on public.diagnoses for insert to authenticated with check (auth.uid() = user_id);
create policy "own diagnoses update" on public.diagnoses for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own diagnoses delete" on public.diagnoses for delete to authenticated using (auth.uid() = user_id);

create policy "own feedback read" on public.feedback for select to authenticated using (auth.uid() = user_id);
create policy "own feedback insert" on public.feedback for insert to authenticated with check (
  auth.uid() = user_id
  and exists (select 1 from public.diagnoses d where d.id = diagnosis_id and d.user_id = auth.uid())
);
create policy "own feedback delete" on public.feedback for delete to authenticated using (auth.uid() = user_id);

create policy "own saved read" on public.saved_fixes for select to authenticated using (auth.uid() = user_id);
create policy "own saved insert" on public.saved_fixes for insert to authenticated with check (
  auth.uid() = user_id
  and exists (select 1 from public.diagnoses d where d.id = diagnosis_id and d.user_id = auth.uid())
);
create policy "own saved delete" on public.saved_fixes for delete to authenticated using (auth.uid() = user_id);
-- Run after 0001. Stores example error text, verification steps and risks.
alter table public.android_errors add column if not exists example_error text;
alter table public.fixes add column if not exists verification_steps text[] not null default '{}';
alter table public.fixes add column if not exists possible_risks text[] not null default '{}';
-- Run after 0002. Stores the full normalized result so /diagnose/[id] can re-render it.
alter table public.diagnoses add column if not exists result jsonb;
