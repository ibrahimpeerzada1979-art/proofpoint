"""Write supabase/seed/05_sample_company_certificates.sql from data/sample_companies.json.

Run from the repository root:  python3 scripts/gen_company_certs.py
Certificate ids, serials and fields follow the same rules as the app's demo records (app/app.js, demoRecords).
"""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), '..')
D = json.load(open(os.path.join(ROOT, 'data', 'sample_companies.json')))
QD = {1: ('01-01', '03-31', '04-15'), 2: ('04-01', '06-30', '07-15'), 3: ('07-01', '09-30', '10-15'), 4: ('10-01', '12-31', None)}
GEN = {'Solar PV': 'Sunfield Solar Park 1 (fictional)', 'Wind': 'Hajar Ridge Wind Farm (fictional)'}
q = lambda v: 'null' if v is None else "'" + str(v).replace("'", "''") + "'"
rows = []
for co in D['companies']:
    abbr = ''.join(w[0] for w in co['name'].split())[:3].upper()
    for o in co['orders']:
        ct = o.get('cert')
        if not ct: continue
        yr = ct.get('year', 2026); cid = f"DEMO-IREC-AE-{abbr}-{yr}Q{ct['q']}{ct.get('tag', '')}"
        s, e, red = QD[ct['q']]; status = ct.get('status', 'Redeemed'); tech = ct.get('technology', 'Solar PV')
        red_date = None if status != 'Redeemed' else (f'{yr}-{red}' if red else f'{yr + 1}-01-15')
        seller = D['vendors'][o['vendor']]
        rows.append('(' + ','.join([q(cid), q('Demo I-REC style registry (fictional)'), q('Demo Issuer (fictional)'), q('Energy attribute certificate'),
            q(f"{abbr}-{yr}-{ct['from']:06d}"), q(f"{abbr}-{yr}-{ct['to']:06d}"), str(ct['mwh']), q(tech), q(GEN.get(tech, 'Demo generator (fictional)')),
            q(ct.get('country', 'United Arab Emirates')), q(f'{yr}-{s}'), q(f'{yr}-{e}'), q(seller), q(ct.get('beneficiary', co['name'])),
            q(ct.get('site', co['site'])), q(status), q(red_date), q(o['ref']), q(o.get('po')), q(cid + '.pdf'), q('Sample data for ProofPoint testing: ' + co['name'])]) + ')')
sql = ('-- Fictional certificates for the invented test companies (generated from data/sample_companies.json by scripts/gen_company_certs.py).\n'
       'insert into public.certificates (certificate_id, registry, issuer, certificate_type, serial_from, serial_to, mwh, technology, generator_name, generator_country, '
       'production_start, production_end, seller, beneficiary, consumption_site, status, redemption_date, linked_vendor_ref, linked_odoo_po, evidence_file, notes) values\n'
       + ',\n'.join(rows) + '\non conflict do nothing;\n')
open(os.path.join(ROOT, 'supabase', 'seed', '05_sample_company_certificates.sql'), 'w').write(sql)
print(len(rows), 'certificates')
