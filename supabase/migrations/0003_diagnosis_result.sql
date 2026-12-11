-- Run after 0002. Stores the full normalized result so /diagnose/[id] can re-render it.
alter table public.diagnoses add column if not exists result jsonb;
