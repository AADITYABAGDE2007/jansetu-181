-- JanSetu AI — Complete 17-Table Supabase PostgreSQL Schema
-- Separates sensitive citizen PII from analytical grievance records.

create extension if not exists "pgcrypto";

-- 1. profiles (RBAC roles)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  full_name text not null,
  email text unique not null,
  role text not null check (role in ('state_admin','department_officer','district_officer','data_analyst')),
  department_id uuid,
  district_id uuid,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. departments
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  nodal_role text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. districts
create table if not exists public.districts (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  division text not null,
  latitude double precision not null,
  longitude double precision not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. blocks
create table if not exists public.blocks (
  id uuid primary key default gen_random_uuid(),
  district_id uuid not null references public.districts(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. villages
create table if not exists public.villages (
  id uuid primary key default gen_random_uuid(),
  block_id uuid not null references public.blocks(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. grievance_import_batches
create table if not exists public.grievance_import_batches (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  uploaded_by uuid references public.profiles(id),
  total_rows integer not null default 0,
  valid_rows integer not null default 0,
  invalid_rows integer not null default 0,
  duplicate_rows integer not null default 0,
  status text not null default 'completed',
  error_report jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. grievance_clusters
create table if not exists public.grievance_clusters (
  id uuid primary key default gen_random_uuid(),
  cluster_code text unique not null,
  title text not null,
  department_id uuid references public.departments(id),
  district_id uuid references public.districts(id),
  block_name text,
  category text not null,
  grievance_count integer not null default 0,
  first_occurrence timestamptz not null,
  latest_occurrence timestamptz not null,
  recurrence_frequency text not null,
  avg_similarity double precision not null default 0.85,
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. grievances (De-identified analytical records)
create table if not exists public.grievances (
  id uuid primary key default gen_random_uuid(),
  grievance_code text unique not null,
  batch_id uuid references public.grievance_import_batches(id),
  department_id uuid references public.departments(id),
  district_id uuid references public.districts(id),
  block_id uuid references public.blocks(id),
  village_id uuid references public.villages(id),
  cluster_id uuid references public.grievance_clusters(id),
  category text not null,
  masked_description text not null,
  normalized_text text not null,
  submission_date timestamptz not null,
  status text not null,
  priority text not null check (priority in ('Critical','High','Medium','Low')),
  is_repeat boolean not null default false,
  reopen_count integer not null default 0,
  similarity_score double precision not null default 0,
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. grievance_similarity_matches
create table if not exists public.grievance_similarity_matches (
  id uuid primary key default gen_random_uuid(),
  source_grievance_id uuid not null references public.grievances(id) on delete cascade,
  target_grievance_id uuid not null references public.grievances(id) on delete cascade,
  similarity_score double precision not null,
  match_band text not null check (match_band in ('very_high','high','possible')),
  match_reasons jsonb not null default '[]'::jsonb,
  analyst_status text not null default 'pending' check (analyst_status in ('pending','confirmed','rejected')),
  reviewed_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. root_causes
create table if not exists public.root_causes (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid references public.grievance_clusters(id) on delete cascade,
  department_id uuid references public.departments(id),
  root_cause_category text not null,
  probable_cause text not null,
  affected_locations jsonb not null default '[]'::jsonb,
  related_grievance_count integer not null default 0,
  confidence_level text not null check (confidence_level in ('High','Medium','Low')),
  alternative_explanations jsonb not null default '[]'::jsonb,
  missing_evidence jsonb not null default '[]'::jsonb,
  verification_steps jsonb not null default '[]'::jsonb,
  verification_status text not null default 'unverified' check (verification_status in ('unverified','verified','modified','rejected')),
  officer_notes text,
  verified_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. root_cause_evidence
create table if not exists public.root_cause_evidence (
  id uuid primary key default gen_random_uuid(),
  root_cause_id uuid not null references public.root_causes(id) on delete cascade,
  evidence_type text not null,
  description text not null,
  metric_value text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. preventive_recommendations
create table if not exists public.preventive_recommendations (
  id uuid primary key default gen_random_uuid(),
  root_cause_id uuid references public.root_causes(id) on delete cascade,
  department_id uuid references public.departments(id),
  title text not null,
  responsible_role text not null,
  affected_area text not null,
  priority text not null check (priority in ('Critical','High','Medium','Low')),
  priority_score integer not null default 50,
  expected_outcome text not null,
  supporting_evidence text not null,
  suggested_deadline date,
  verification_method text not null,
  status text not null default 'proposed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. preventive_actions
create table if not exists public.preventive_actions (
  id uuid primary key default gen_random_uuid(),
  recommendation_id uuid references public.preventive_recommendations(id) on delete set null,
  department_id uuid references public.departments(id),
  district_id uuid references public.districts(id),
  title text not null,
  assigned_team text not null,
  deadline date,
  status text not null check (status in ('Pending','Accepted','In Progress','Under Verification','Completed','Rejected','Overdue')),
  action_description text,
  evidence_url text,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 14. action_updates
create table if not exists public.action_updates (
  id uuid primary key default gen_random_uuid(),
  action_id uuid not null references public.preventive_actions(id) on delete cascade,
  updated_by uuid references public.profiles(id),
  previous_status text,
  new_status text not null,
  note text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 15. alerts
create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  alert_type text not null,
  severity text not null check (severity in ('Critical','High','Medium','Low')),
  title text not null,
  description text not null,
  district_name text,
  department_name text,
  is_acknowledged boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 16. audit_logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  actor_role text not null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  details text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 17. analytics_snapshots
create table if not exists public.analytics_snapshots (
  id uuid primary key default gen_random_uuid(),
  snapshot_date date not null,
  total_grievances integer not null,
  repeat_grievances integer not null,
  repeat_rate double precision not null,
  active_clusters integer not null,
  actions_completed integer not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for fast filtering
create index if not exists idx_grievances_dept on public.grievances(department_id);
create index if not exists idx_grievances_dist on public.grievances(district_id);
create index if not exists idx_grievances_cluster on public.grievances(cluster_id);
create index if not exists idx_grievances_date on public.grievances(submission_date);
create index if not exists idx_grievances_repeat on public.grievances(is_repeat);
create index if not exists idx_root_causes_status on public.root_causes(verification_status);
create index if not exists idx_actions_status on public.preventive_actions(status);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.departments enable row level security;
alter table public.districts enable row level security;
alter table public.blocks enable row level security;
alter table public.villages enable row level security;
alter table public.grievances enable row level security;
alter table public.grievance_import_batches enable row level security;
alter table public.grievance_similarity_matches enable row level security;
alter table public.grievance_clusters enable row level security;
alter table public.root_causes enable row level security;
alter table public.root_cause_evidence enable row level security;
alter table public.preventive_recommendations enable row level security;
alter table public.preventive_actions enable row level security;
alter table public.action_updates enable row level security;
alter table public.alerts enable row level security;
alter table public.audit_logs enable row level security;
alter table public.analytics_snapshots enable row level security;

-- Read policies for authenticated/demo dashboard
create policy "Public read depts" on public.departments for select using (true);
create policy "Public read districts" on public.districts for select using (true);
create policy "Public read grievances" on public.grievances for select using (true);
create policy "Public read clusters" on public.grievance_clusters for select using (true);
create policy "Public read root_causes" on public.root_causes for select using (true);
create policy "Public read recommendations" on public.preventive_recommendations for select using (true);
create policy "Public read actions" on public.preventive_actions for select using (true);
create policy "Public read alerts" on public.alerts for select using (true);
