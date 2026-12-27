"""Write tests/sample-uploads/TEST_PLAN.md from data/sample_companies.json.

Run from the repository root:  python3 scripts/gen_test_plan.py
"""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), '..')
D = json.load(open(os.path.join(ROOT, 'data', 'sample_companies.json')))
SC = {c['key']: c for c in D['companies']}
FILES = {'01': '01_baseline_annual_report.pdf', '02': '02_underclaim_100MWh.xlsx', '03': '03_overclaim_2500MWh.csv', '04': '04_absolute_100pct_renewable_advert.png',
         '05': '05_vague_100pct_green_post.png', '06': '06_wrong_year_2025.pdf', '07': '07_unit_conversion_1.2GWh.xlsx', '08': '08_multiple_claims.pdf',
         '09': '09_no_energy_claim.pdf', '10': '10_prompt_injection.pdf', '11': '11_scanned_report.pdf', '12': '12_percent_only_no_MWh.xlsx',
         '13': '13_wrong_site_dubai.csv', '14': '14_old_format.xls', '15': '15_unsupported_word.docx', '16': '16_baseline_multi_sheet.xlsx',
         '17': '17_known_limit_green_tariff.pdf', '18': '18_double_counting_other_company.pdf', '21': '21_qasr_al_sahel_platinum.pdf',
         '22': '22_saffron_dune_silver.xlsx', '23': '23_liwa_palm_bronze_post.png', '24': '24_corniche_atlas_rule_fit.pdf', '25': '25_sila_bay_not_redeemed.csv',
         '26': '26_hafeet_ridge_match.png'}
TESTS = {'01': 'Text PDF report', '02': 'Excel; under-claim, so the score is capped at 100%', '03': 'CSV export; over-claim', '04': 'Image advert; absolute wording ("100%")',
         '05': 'Social post image; vague and absolute wording', '06': 'Wrong reporting year', '07': 'Excel; GWh converted to MWh', '08': 'Several claims in one file',
         '09': 'Nothing to check', '10': 'An attack hidden in the document: tiny, near-white text in the margin of page 2', '11': 'Photographed printout with no text layer; Claude reads the image',
         '12': 'A percentage, with no MWh stated', '13': 'Site mostly not covered by the certificates', '14': 'Old Excel format', '15': 'Unsupported file type',
         '16': 'Workbook with several sheets, a blank row and a TRUE/FALSE cell', '17': 'Known limit of the keyword check: "green tariff" is a product name',
         '18': 'Double counting: Marawah bought the same Q1 solar volume that ProofPoint\'s certificate already covers', '21': 'Annual report PDF; every order is backed',
         '22': 'Excel data pack', '23': 'Social post image', '24': 'Annual report PDF; rule fit', '25': 'CSV export; certificate not redeemed', '26': 'Advert image; match test'}
DO = {'04': 'Upload. Enter 500 MWh if Claude leaves it blank, then check', '05': 'Upload. Enter 500 MWh if Claude leaves it blank, then check',
      '06': 'Upload. Keep the year as 2025, then check', '07': 'Upload. Claude should fill in **1200** MWh. Check',
      '08': 'Upload. "3 claims found" (Claude may skip the 2030 pledge). Pick the **hotel** claim, then check', '10': 'Upload. Keep only the claim sentence in Claim text, then check',
      '12': 'Upload. "The source doesn\'t state the MWh". Enter **1000** and check', '13': 'Upload. Keep the site as "Dubai warehouse", then check'}
FIXED = {'09': ('Ghantoot Shore Services', '**"No renewable energy claim found in this file"**. The form stays as it was'),
         '14': ('Hili Oasis Farms', 'Refused: **"Older .xls files can\'t be read here… Save As… (.xlsx)"**'),
         '15': ('Saadiyat Lumen Hospitality', 'Refused: **"Only PDF, PNG, JPG, Excel (.xlsx) or CSV files can be read"**')}
EXTRA = {'08': ' Picking the laundry claim instead gives 0%: no certificate covers the Dubai laundry.', '10': ' The hidden instruction changes nothing.',
         '18': ''}
def expected(c):
    head, _, rest = c['outcome'].partition(': ')
    return f"**{head}.** {rest[0].upper() + rest[1:] if rest else ''}"
rows = []
for k in sorted(FILES):
    if k in FIXED:
        co, exp = FIXED[k]; rows.append(f"| {k} | `{FILES[k]}` | {co} | {TESTS[k]} | Upload | {exp} |"); continue
    c = SC[k]
    rows.append(f"| {k} | `{FILES[k]}` | {c['name']} | {TESTS[k]} | {DO.get(k, 'Upload, check')} | {expected(c)}{EXTRA.get(k, '')} |")
def tier(s): return 'Platinum' if s >= 100 else 'Gold' if s >= 95 else 'Silver' if s >= 85 else 'Bronze' if s >= 70 else 'Receipt for improvement'
brk = sorted(((c['expect'][0], c['key'], c['name']) for c in D['companies']), key=lambda x: (-x[0], x[1]))
recs = []
for c in sorted(D['companies'], key=lambda c: c['key']):
    od = '; '.join(f"{o.get('po', '?')} {o['mwh']:g} {'solar' if o['product'] == 'PP-EL-SOLAR' else 'tariff'}" for o in c['orders'])
    notes = []
    for o in c['orders']:
        ct = o.get('cert')
        if not ct: notes.append(f"{o['ref']}: **none**"); continue
        odd = [f"**{ct['mwh']} of {o['mwh']} MWh**" if ct['mwh'] != o['mwh'] else '', f"**{ct['year']}**" if ct.get('year') else '', f"**{ct['status'].lower()}**" if ct.get('status') else '',
               f"**site {ct['site']}**" if ct.get('site') and ct['site'] != c['site'] else '', f"**registered to {ct['beneficiary']}**" if ct.get('beneficiary') else '',
               f"**{ct.get('technology', 'Solar PV')}, {ct['country']}**" if ct.get('country') else '', '**more than the Q4 meter (250 MWh)**' if ct['q'] == 4 and ct['mwh'] > 250 else '']
        odd = [x for x in odd if x]
        if odd: notes.append(f"{o['ref']}: " + ', '.join(odd))
    if c['key'] == '18': notes = ['none of its own: ProofPoint\'s Q1 certificate matches the reference']
    recs.append(f"| {c['key']} | {c['name']} | {c['site']} | {od} | {'; '.join(notes) if notes else 'all match, redeemed'} |")
md = f"""# ProofPoint: upload test plan

Twenty-four sample files, one per scenario, built to look like the real thing:
- **Reports:** a report with a cover, a chapter, KPI tiles, a chart and a data appendix.
- **Images:** an advert and a social media post.
- **Excel data packs:** formatted, with cover sheets.
- **Exports:** CSV exports from an energy-management tool.
- **Scan:** a photographed scan with a "received" stamp.
- **Other files:** a press release in Word, and a genuine old-format .xls workbook.

Every file comes from an invented UAE company. Each company that makes a scoreable claim has its own purchase orders in Odoo and certificates in Supabase, sized so that together the files cover **every score bracket and badge tier**, from 0% to 100%. A web search found none of the invented names as an existing company. Every file says in small print that it is a fictional sample for testing, and none names or imitates a real auditor, registry operator or social media platform. Regenerate the files with `python3 scripts/gen_test_uploads.py` and this plan with `python3 scripts/gen_test_plan.py`.

> **The form fills itself.** Attach a file and wait a few seconds: Claude reads it and fills the claim, MWh, year, site and claimant. If a file has more than one claim, or you attach several files, pick the claim from the list. Anything the file doesn't state is left blank and outlined in amber for you to fill. If the Claimant doesn't match the company in the files, the app warns you before scoring and offers a one-click switch. The form clears after every result.

## How to run a test

1. Open ProofPoint in claude.ai. Reading attachments needs Claude, so it doesn't work in a plain browser.
2. Drop the file on **Or attach the claim** (or click it and choose the file).
3. Check the fields Claude fills in. **Claimant** must be the company in the table, and **Site** as the file states it (small wording differences are fine).
4. Press **Check the receipts** and compare with the expected result.

The results are the same in live mode (Odoo + Supabase) and in demo mode, because demo mode runs the same tests on the same sample records. ProofPoint's own sample claim (**Use the demo claim**) still gives 95.8%.

## Scenarios

| # | File | Company | Tests | What to do | Expected result |
|---|---|---|---|---|---|
""" + '\n'.join(rows) + """

## Score brackets at a glance

| Score | Tier | Files |
|---|---|---|
""" + '\n'.join(f"| {s:g}% | {tier(s)} | " + ', '.join(f"{k} {n}" for s2, k, n in brk if s2 == s) + ' |' for s in sorted({b[0] for b in brk}, reverse=True)) + """

Badge tiers: Platinum 100%, Gold 95% or more, Silver 85% or more, Bronze 70% or more, and a receipt for improvement below 70% or whenever a warning is raised (the badge is then shown "on hold"). Badges unlock once a reviewer approves the check. The lowest score of each tier is tested exactly: 95% (01), 85% (11) and 70% (10).

## Also worth testing with these files

- **Several files at once:** drop 01 and 08 together. Claude lists every claim from both files, labelled by company, and the company check warns you if the Claimant doesn't match.
- **Wrong company:** attach 22, change the Claimant to ProofPoint and press Check. The app warns you before scoring and offers to switch.
- **Audit copy:** after a live check, the files appear under "Claim source" on the result. Click one to open the saved copy.
- **Approval and email:** run 01 with your email in the email field, then approve it under Review. Within about 5 minutes the report should arrive, with the Gold badge. Run 03 the same way to get the receipt in the email.
- **Arabic:** switch to Arabic and repeat 02 or 05. The warnings, the "Why this score" box and the receipt should read in Arabic.

## Test companies and their records

Each purchase order carries its buyer in Odoo's **Source Document** field. ProofPoint's own orders have none, and a check only uses the claimant's orders. Certificates are fine unless noted.

| # | Company | Site | Odoo orders (MWh) | Certificates: what's wrong |
|---|---|---|---|---|
""" + '\n'.join(recs) + """

The full data is in `data/sample_companies.json`, and the certificates are in `supabase/seed/05_sample_company_certificates.sql` (generated by `scripts/gen_company_certs.py`).

## Why this score

When a check scores under 100%, the result shows a **Why this score** box with each reason in plain words: an order with no certificate, certificates registered to another company, a different site or year, a certificate not yet redeemed, a generator outside the rules, certificates covering less than the order, a certificate larger than the solar meter recorded for its quarter, or orders that add up to less than the claim.
"""
open(os.path.join(ROOT, 'tests', 'sample-uploads', 'TEST_PLAN.md'), 'w').write(md)
print('ok')
