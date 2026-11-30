-- JanSetu 181 Production Schema for Supabase PostgreSQL
-- Paste this into Supabase Dashboard -> SQL Editor -> Run

create table if not exists public.clusters (
  id text primary key,
  index_code text not null,
  title text not null,
  department text not null,
  district text not null,
  block_ward text not null,
  severity text not null,
  root_cause_summary text not null,
  explainable_evidence jsonb not null default '[]'::jsonb,
  sample_hindi_text text not null,
  sample_english_text text not null,
  ticket_count integer not null default 1,
  repeat_rate integer not null default 0,
  premature_closure_rate integer not null default 0,
  trend_delta text not null default 'New',
  avg_resolution_hours integer not null default 24,
  service_standard_ref text not null,
  interventions jsonb not null default '[]'::jsonb,
  status text not null default 'open',
  officer_notes text,
  reviewed_at timestamptz,
  confidence double precision not null default 0.9,
  created_at timestamptz not null default now()
);

create table if not exists public.grievances (
  id text primary key,
  ticket_code text not null,
  redacted_text text not null,
  language text not null,
  department text not null,
  category text not null,
  district text not null,
  block_ward text not null,
  submitted_at timestamptz not null default now(),
  status text not null default 'open',
  reopen_count integer not null default 0,
  is_repeat boolean not null default false,
  cluster_id text not null,
  duplicate_of_id text,
  pii_redacted_types jsonb not null default '[]'::jsonb,
  consent_audio_used boolean not null default false,
  confidence double precision not null default 0.9
);

create table if not exists public.audit_logs (
  id text primary key,
  timestamp timestamptz not null default now(),
  actor text not null,
  action text not null,
  target_id text not null,
  details text not null,
  confidence double precision,
  guardrail_note text not null
);

-- Enable Row Level Security (server uses SUPABASE_SECRET_KEY; public read allowed for dashboard)
alter table public.clusters enable row level security;
alter table public.grievances enable row level security;
alter table public.audit_logs enable row level security;

create policy "Public read clusters" on public.clusters for select using (true);
create policy "Public read grievances" on public.grievances for select using (true);
create policy "Public read audit_logs" on public.audit_logs for select using (true);
