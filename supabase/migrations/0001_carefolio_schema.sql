-- Carefolio Initial Schema, RLS, Storage & Share Token Resolver

create extension if not exists pgcrypto;

-- 1. Patients profile table (1:1 with auth.users)
create table if not exists public.patients (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  date_of_birth date,
  sex text check (sex in ('male', 'female', 'other') or sex is null),
  blood_group text check (blood_group in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') or blood_group is null),
  phone text,
  emergency_contact text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'bn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Allergies
create table if not exists public.allergies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  allergen text not null,
  normalized_allergen text not null,
  reaction text,
  severity text not null default 'moderate' check (severity in ('mild', 'moderate', 'severe')),
  created_at timestamptz not null default now()
);

-- 3. Uploaded medical documents (prescriptions, lab reports, discharge summaries)
create table if not exists public.medical_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  doc_type text not null default 'prescription' check (doc_type in ('prescription', 'lab_report', 'discharge_summary', 'other')),
  storage_path text not null,
  clinic_name text,
  doctor_name text,
  visit_date date,
  patient_summary_en text,
  patient_summary_bn text,
  raw_extraction jsonb,
  status text not null default 'uploaded' check (status in ('uploaded', 'extracted', 'confirmed')),
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 4. Medications (structured from Snap to Save or added manually)
create table if not exists public.medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  document_id uuid references public.medical_documents(id) on delete set null,
  brand_name text not null,
  generic_name text not null,
  drug_class text,
  is_antibiotic boolean not null default false,
  dosage text,
  frequency_text text,
  duration_days integer check (duration_days is null or duration_days > 0),
  start_date date not null default current_date,
  end_date date,
  prescriber_clinic text,
  status text not null default 'active' check (status in ('active', 'completed', 'stopped')),
  instructions_plain_en text,
  instructions_plain_bn text,
  created_at timestamptz not null default now()
);

-- 5. Lab results (normalized by test_key for side-by-side trend comparison)
create table if not exists public.lab_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  document_id uuid references public.medical_documents(id) on delete set null,
  test_key text not null,
  test_name text not null,
  value_numeric double precision,
  value_text text not null,
  unit text,
  ref_low double precision,
  ref_high double precision,
  flag text not null default 'normal' check (flag in ('low', 'normal', 'high', 'critical')),
  tested_at date not null default current_date,
  lab_name text,
  created_at timestamptz not null default now()
);

-- 6. Temporary expiring QR share tokens (stores SHA-256 hex digest only)
create table if not exists public.share_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  token_hash text not null unique check (token_hash ~ '^[a-f0-9]{64}$'),
  label text not null default 'Clinic Visit',
  include_images boolean not null default false,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  access_count integer not null default 0,
  last_accessed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Indexes for RLS and core Carefolio queries
create index if not exists idx_allergies_user_id on public.allergies (user_id);
create index if not exists idx_medical_documents_user_visit on public.medical_documents (user_id, visit_date desc, created_at desc);
create index if not exists idx_medications_user_start on public.medications (user_id, start_date desc);
create index if not exists idx_medications_user_antibiotic on public.medications (user_id, is_antibiotic, start_date desc);
create index if not exists idx_lab_results_user_key_date on public.lab_results (user_id, test_key, tested_at desc);
create index if not exists idx_share_tokens_user_created on public.share_tokens (user_id, created_at desc);

-- Enable RLS on all public tables
alter table public.patients enable row level security;
alter table public.allergies enable row level security;
alter table public.medical_documents enable row level security;
alter table public.medications enable row level security;
alter table public.lab_results enable row level security;
alter table public.share_tokens enable row level security;

-- Patients policies
create policy "patients_select_own" on public.patients
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "patients_insert_own" on public.patients
  for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "patients_update_own" on public.patients
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Allergies policies
create policy "allergies_select_own" on public.allergies
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "allergies_insert_own" on public.allergies
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "allergies_update_own" on public.allergies
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "allergies_delete_own" on public.allergies
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Medical documents policies
create policy "medical_documents_select_own" on public.medical_documents
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "medical_documents_insert_own" on public.medical_documents
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "medical_documents_update_own" on public.medical_documents
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "medical_documents_delete_own" on public.medical_documents
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Medications policies
create policy "medications_select_own" on public.medications
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "medications_insert_own" on public.medications
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "medications_update_own" on public.medications
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "medications_delete_own" on public.medications
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Lab results policies
create policy "lab_results_select_own" on public.lab_results
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "lab_results_insert_own" on public.lab_results
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "lab_results_update_own" on public.lab_results
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "lab_results_delete_own" on public.lab_results
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Share tokens policies
create policy "share_tokens_select_own" on public.share_tokens
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "share_tokens_insert_own" on public.share_tokens
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "share_tokens_update_own" on public.share_tokens
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "share_tokens_delete_own" on public.share_tokens
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Private storage bucket for uploaded prescriptions and lab reports
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'medical-docs',
  'medical-docs',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "medical_docs_select_own" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'medical-docs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "medical_docs_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'medical-docs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "medical_docs_update_own" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'medical-docs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'medical-docs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "medical_docs_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'medical-docs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Token-scoped Doctor View resolver (validates SHA-256 token hash without exposing RLS to anon)
create or replace function public.resolve_share_token(p_token_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token record;
  v_patient jsonb;
  v_allergies jsonb;
  v_medications jsonb;
  v_labs jsonb;
  v_documents jsonb;
begin
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    return jsonb_build_object('valid', false, 'reason', 'invalid');
  end if;

  update public.share_tokens
  set access_count = access_count + 1,
      last_accessed_at = now()
  where token_hash = p_token_hash
    and revoked_at is null
    and expires_at > now()
  returning id, user_id, label, include_images, expires_at
  into v_token;

  if not found then
    return jsonb_build_object('valid', false, 'reason', 'expired_or_revoked');
  end if;

  select jsonb_build_object(
    'full_name', p.full_name,
    'date_of_birth', p.date_of_birth,
    'sex', p.sex,
    'blood_group', p.blood_group
  )
  into v_patient
  from public.patients p
  where p.id = v_token.user_id;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', a.id,
      'allergen', a.allergen,
      'normalized_allergen', a.normalized_allergen,
      'reaction', a.reaction,
      'severity', a.severity
    ) order by a.created_at desc
  ), '[]'::jsonb)
  into v_allergies
  from public.allergies a
  where a.user_id = v_token.user_id;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', m.id,
      'brand_name', m.brand_name,
      'generic_name', m.generic_name,
      'drug_class', m.drug_class,
      'is_antibiotic', m.is_antibiotic,
      'dosage', m.dosage,
      'frequency_text', m.frequency_text,
      'duration_days', m.duration_days,
      'start_date', m.start_date,
      'end_date', m.end_date,
      'prescriber_clinic', m.prescriber_clinic,
      'status', m.status
    ) order by m.start_date desc, m.created_at desc
  ), '[]'::jsonb)
  into v_medications
  from public.medications m
  where m.user_id = v_token.user_id;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', l.id,
      'test_key', l.test_key,
      'test_name', l.test_name,
      'value_numeric', l.value_numeric,
      'value_text', l.value_text,
      'unit', l.unit,
      'ref_low', l.ref_low,
      'ref_high', l.ref_high,
      'flag', l.flag,
      'tested_at', l.tested_at,
      'lab_name', l.lab_name
    ) order by l.tested_at desc, l.created_at desc
  ), '[]'::jsonb)
  into v_labs
  from public.lab_results l
  where l.user_id = v_token.user_id;

  if v_token.include_images then
    select coalesce(jsonb_agg(
      jsonb_build_object(
        'id', d.id,
        'doc_type', d.doc_type,
        'storage_path', d.storage_path,
        'clinic_name', d.clinic_name,
        'doctor_name', d.doctor_name,
        'visit_date', d.visit_date
      ) order by d.visit_date desc nulls last, d.created_at desc
    ), '[]'::jsonb)
    into v_documents
    from public.medical_documents d
    where d.user_id = v_token.user_id
      and d.status = 'confirmed';
  else
    v_documents := '[]'::jsonb;
  end if;

  return jsonb_build_object(
    'valid', true,
    'label', v_token.label,
    'include_images', v_token.include_images,
    'expires_at', v_token.expires_at,
    'patient', coalesce(v_patient, '{}'::jsonb),
    'allergies', v_allergies,
    'medications', v_medications,
    'lab_results', v_labs,
    'documents', v_documents
  );
end;
$$;
