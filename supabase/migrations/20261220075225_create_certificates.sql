create table public.certificates (
  certificate_id text primary key,
  registry text not null,
  issuer text not null,
  certificate_type text not null,
  serial_from text not null,
  serial_to text not null,
  mwh numeric(12,3) not null check (mwh > 0),
  technology text not null,
  generator_name text not null,
  generator_country text not null,
  production_start date not null,
  production_end date not null,
  seller text not null,
  beneficiary text not null,
  consumption_site text not null,
  status text not null check (status in ('Active','Transferred','Redeemed','Expired')),
  redemption_date date,
  linked_vendor_ref text,
  linked_odoo_po text,
  evidence_file text,
  notes text,
  created_at timestamptz not null default now(),
  check (production_end >= production_start)
);
create unique index certificates_serial_range_uq on public.certificates (serial_from, serial_to);
create index certificates_vendor_ref_idx on public.certificates (linked_vendor_ref);
alter table public.certificates enable row level security;
comment on table public.certificates is 'ProofPoint demo: energy attribute certificate register (fictional sample data)';
