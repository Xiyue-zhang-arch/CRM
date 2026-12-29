-- Only the authenticated CRM server accesses case records through its PG pool.
create schema if not exists crm_ops;
revoke all on schema crm_ops from public, anon, authenticated;
create table if not exists crm_ops.cases (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 signal_key text not null,
 signal jsonb not null,
 evidence text not null,
 plan text not null,
 owner_id uuid references auth.users(id) on delete set null,
 due_at timestamptz not null,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 state text not null default 'pending' check(state in ('pending','active','rejected','closed','followup')),
 decided_by uuid references auth.users(id) on delete set null,
 decided_at timestamptz,
 task_id uuid references public.crm_tasks(id) on delete set null,
 outcome text,
 reviewed_by uuid references auth.users(id) on delete set null,
 reviewed_at timestamptz,
 review_signal jsonb
);
create unique index if not exists cases_open_signal on crm_ops.cases(organization_id,signal_key)
 where state in ('pending','active');
create index if not exists cases_org_date on crm_ops.cases(organization_id,created_at desc);
alter table crm_ops.cases enable row level security;
revoke all on crm_ops.cases from public,anon,authenticated;
