create table public.emission_factors (
  factor_id text primary key,
  activity text not null,
  unit text not null,
  kgco2e_per_unit numeric(12,6) not null check (kgco2e_per_unit >= 0),
  factor_year int not null,
  source text not null,
  source_url text,
  licence text,
  notes text
);
create table public.emissions_inventory (
  line_id text primary key,
  reporting_year int not null,
  scope text not null check (scope in ('Scope 1','Scope 2','Scope 3')),
  scope2_method text check (scope2_method in ('location-based','market-based')),
  category text not null,
  activity text not null,
  quantity numeric(14,3) not null check (quantity >= 0),
  unit text not null,
  factor_id text not null references public.emission_factors(factor_id),
  evidence_odoo_po text,
  evidence_meter_id text references public.meters(meter_id),
  evidence_certificates text,
  notes text,
  check ((scope = 'Scope 2') = (scope2_method is not null))
);
alter table public.emission_factors enable row level security;
alter table public.emissions_inventory enable row level security;
comment on table public.emissions_inventory is 'ProofPoint demo: 2026 GHG inventory for HQ site (fictional organisation, real public factors)';

insert into public.emission_factors values
('EF-UAE-GRID-2024','Grid electricity, United Arab Emirates','kWh',0.468,2024,'Ember, lifecycle carbon intensity of electricity generation (via Our World in Data)','https://ourworldindata.org/grapher/carbon-intensity-electricity','CC BY 4.0','Lifecycle generation average. Used for location-based Scope 2 and, in the demo, as a proxy for the residual mix (no UAE residual mix published).'),
('EF-DIESEL-UK-2025','Diesel, average biofuel blend, combustion','litre',2.57082,2025,'UK Government GHG conversion factors for company reporting 2025 (DESNZ/Defra)','https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2025','Open Government Licence v3.0','Scope 1 tank-to-wheel. No UAE-specific diesel factor used.'),
('EF-EAC-SOLAR-0','Electricity backed by redeemed solar energy attribute certificates','kWh',0,2026,'GHG Protocol Scope 2 Guidance, market-based method','https://ghgprotocol.org/scope_2_guidance',null,'Zero only when certificates are redeemed for the consumer, period and site.');

insert into public.emissions_inventory values
('S1-DIESEL-2026',2026,'Scope 1',null,'Stationary combustion','Diesel for standby generators',8000,'litre','EF-DIESEL-UK-2025','P00009',null,null,'Quantity from Odoo purchase order'),
('S2L-GRID-2026',2026,'Scope 2','location-based','Purchased electricity','Grid electricity imported at HQ',2500000,'kWh','EF-UAE-GRID-2024','P00007','MTR-HQ-GRID-01',null,'Metered total matches CityGrid orders'),
('S2L-SOLAR-2026',2026,'Scope 2','location-based','Purchased electricity','Solar PPA electricity delivered to HQ',1150000,'kWh','EF-UAE-GRID-2024','P00002-P00005','MTR-HQ-PV-01',null,'Location-based applies the grid average to all consumption'),
('S2M-SOLAR-2026',2026,'Scope 2','market-based','Purchased electricity','Solar PPA electricity with redeemed certificates',1150000,'kWh','EF-EAC-SOLAR-0','P00002-P00005','MTR-HQ-PV-01','DEMO-IREC-AE-SFS1-2026Q1..Q4','1,150 MWh of certificates redeemed for ProofPoint, HQ site, 2026'),
('S2M-GREEN-2026',2026,'Scope 2','market-based','Purchased electricity','Green tariff top-up WITHOUT certificates',50000,'kWh','EF-UAE-GRID-2024','P00006','MTR-HQ-GRID-01',null,'No certificate on file: cannot be counted as zero. Treated at grid/residual proxy.'),
('S2M-GRID-2026',2026,'Scope 2','market-based','Purchased electricity','Remaining grid electricity (standard supply)',2450000,'kWh','EF-UAE-GRID-2024','P00007','MTR-HQ-GRID-01',null,'2,500 MWh metered minus the 50 MWh green tariff portion');

create view public.emissions_inventory_calc with (security_invoker = true) as
select i.*, f.kgco2e_per_unit, round(i.quantity * f.kgco2e_per_unit / 1000, 3) as tco2e, f.source as factor_source
from public.emissions_inventory i join public.emission_factors f using (factor_id);

create view public.emissions_summary with (security_invoker = true) as
select reporting_year, scope, coalesce(scope2_method,'n/a') as scope2_method, round(sum(tco2e),3) as tco2e
from public.emissions_inventory_calc group by 1,2,3;
