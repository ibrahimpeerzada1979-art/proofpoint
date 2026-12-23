create table public.meters (
  meter_id text primary key,
  meter_name text not null,
  meter_type text not null check (meter_type in ('PV generation feed','Grid incomer')),
  site text not null,
  supplier text,
  linked_vendor_ref text,
  installed_under_po text,
  interval_minutes int not null default 30,
  notes text
);
create table public.meter_readings (
  meter_id text not null references public.meters(meter_id),
  interval_start timestamptz not null,
  interval_end timestamptz not null,
  kwh numeric(12,4) not null check (kwh >= 0),
  quality_flag text not null default 'actual' check (quality_flag in ('actual','estimated','missing')),
  source text not null default 'Simulated smart meter (demo)',
  primary key (meter_id, interval_start),
  check (interval_end > interval_start)
);
create index meter_readings_start_idx on public.meter_readings (interval_start);
alter table public.meters enable row level security;
alter table public.meter_readings enable row level security;
comment on table public.meters is 'ProofPoint demo: smart meters at HQ site (fictional sample data)';
comment on table public.meter_readings is 'ProofPoint demo: simulated half-hourly readings, 2026, Asia/Dubai';

insert into public.meters values
('MTR-HQ-PV-01','HQ solar PPA delivery point','PV generation feed','HQ site, Abu Dhabi','Sunfield Solar PPA LLC','PPA-SUN-2026','P00008',30,'Measures solar electricity delivered under the PPA'),
('MTR-HQ-GRID-01','HQ main grid incomer','Grid incomer','HQ site, Abu Dhabi','CityGrid Utilities PJSC','CG-ACC-88410','P00008',30,'Measures electricity imported from the grid (includes the 50 MWh green tariff top-up)');

-- simulated readings, scaled to match invoiced/certified totals
with slots as (
  select ts, ts + interval '30 minutes' as te,
         extract(epoch from (ts at time zone 'Asia/Dubai')::time)/3600.0 + 0.25 as h,
         extract(doy from ts at time zone 'Asia/Dubai') as doy,
         extract(isodow from ts at time zone 'Asia/Dubai') as dow,
         extract(quarter from ts at time zone 'Asia/Dubai') as q,
         case when extract(month from ts at time zone 'Asia/Dubai') <= 6 then 1 else 2 end as hy,
         (abs(hashtext(ts::text)) % 1000)/1000.0 as rnd
  from generate_series(timestamptz '2026-01-01 00:00+04', timestamptz '2026-12-31 23:30+04', interval '30 minutes') ts
), pv as (
  select *, 6.25 - 0.7*cos(2*pi()*(doy-172)/365) as sr, 18.25 + 0.75*cos(2*pi()*(doy-172)/365) as ss from slots
), pv_raw as (
  select ts, te, q,
    case when h > sr and h < ss then power(sin(pi()*(h-sr)/(ss-sr)),1.2) * (0.85 + 0.15*rnd) else 0 end as w
  from pv
), pv_scaled as (
  select ts, te, w / sum(w) over (partition by q) * (case q when 4 then 250000 else 300000 end) as kwh from pv_raw
), grid_raw as (
  select ts, te, hy,
    (0.55 + 0.35*(1 + cos(2*pi()*(doy-200)/365))/2)
    * (case when dow in (6,7) then 0.7 else 1.0 end)
    * (case when h between 7.5 and 18 then 1.45 else 0.85 end)
    * (0.92 + 0.16*rnd) as w
  from slots
), grid_scaled as (
  select ts, te, w / sum(w) over (partition by hy) * (case hy when 1 then 1200000 else 1300000 end) as kwh from grid_raw
)
insert into public.meter_readings (meter_id, interval_start, interval_end, kwh)
select 'MTR-HQ-PV-01', ts, te, round(kwh::numeric,4) from pv_scaled
union all
select 'MTR-HQ-GRID-01', ts, te, round(kwh::numeric,4) from grid_scaled;

create view public.meter_totals_quarterly with (security_invoker = true) as
select r.meter_id, m.meter_type, m.linked_vendor_ref,
       extract(year from r.interval_start at time zone 'Asia/Dubai')::int as yr,
       extract(quarter from r.interval_start at time zone 'Asia/Dubai')::int as qtr,
       round(sum(r.kwh)/1000, 3) as mwh,
       count(*) as readings,
       count(*) filter (where r.quality_flag <> 'actual') as non_actual
from public.meter_readings r join public.meters m using (meter_id)
group by 1,2,3,4,5;
