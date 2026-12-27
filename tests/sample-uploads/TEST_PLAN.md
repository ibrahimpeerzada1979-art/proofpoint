# ProofPoint: upload test plan

Twenty-four sample files, one per scenario, built to look like the real thing:
- **Reports:** a report with a cover, a chapter, KPI tiles, a chart and a data appendix.
- **Images:** an advert and a social media post.
- **Excel data packs:** formatted, with cover sheets.
- **Exports:** CSV exports from an energy-management tool.
- **Scan:** a photographed scan with a "received" stamp.
- **Other files:** a press release in Word, and a genuine old-format .xls workbook.

The files meant to score come from **ProofPoint**, because the sample certificates are registered to it. Files that can't score anyway (09, 14, 15) come from invented UAE companies. So does file 18, which tests double counting on purpose. A web search found none of the invented names as an existing company. Every file says in small print that it is a fictional sample for testing. None names or imitates a real auditor, registry operator or social media platform. Regenerate them with `python3 scripts/gen_test_uploads.py`.


> **The form fills itself.** Attach a file and wait a few seconds: Claude reads it and fills the claim, MWh, year, site and claimant. If a file has more than one claim, or you attach several files, pick the claim from the list. Anything the file doesn't state is left blank and outlined in amber for you to fill. If the Claimant doesn't match the company in the files, the app warns you before scoring and offers a one-click switch.

## How to run a test

1. Open ProofPoint in claude.ai. Reading attachments needs Claude, so it doesn't work in a plain browser.
2. Click **Reset to demo claim**, then drop the file on **Or attach the claim** (or click it and choose the file).
3. Check the fields Claude fills in before pressing **Check this claim**. Two fields must match the evidence:
   - **Claimant:** the company the file comes from. That's `ProofPoint` for files 01–17, and the invented company for 18 and 21–26 (listed in the table).
   - **Site:** as the file states it. That's `HQ site, Abu Dhabi` for the ProofPoint files. Small wording differences, such as "HQ, Abu Dhabi", are fine.

   Claude may leave a field blank. Fill it in if needed, except where the scenario is about the site.
4. If Claude lists more than one claim from a report, pick the sentence that names the site. The reports also show KPI tiles, which Claude may offer as a second claim.
5. Press **Check this claim** and compare with the expected result.

The results are the same in live mode (Odoo + Supabase) and in demo mode, because demo mode now runs the same tests on the same sample records.

## Scenarios

| # | File | Company | Tests | What to do | Expected result |
|---|---|---|---|---|---|
| 01 | `01_baseline_annual_report.pdf` | ProofPoint | Text PDF, the claim the evidence supports | Upload, check | **95.8%, Partly supported.** No warnings. Gold badge, locked until a reviewer approves the check |
| 02 | `02_underclaim_100MWh.xlsx` | ProofPoint | Excel; score capped at 100% | Upload, check | **100%, Partly supported.** Warning: claimed 100 MWh but purchases total 1,200 MWh. Receipt: "Badge on hold: Platinum" |
| 03 | `03_overclaim_5000MWh.csv` | ProofPoint | CSV; over-claim | Upload, check | **23%, Not supported.** Mismatch warning. Receipt for improvement, 3,850 MWh of proof due |
| 04 | `04_absolute_100pct_renewable_advert.png` | ProofPoint | Image; absolute wording | Upload, check. Enter 1200 MWh if Claude leaves it blank | **95.8%, Not supported.** Warning: "Absolute wording, but only 95.8% is proven". Badge on hold |
| 05 | `05_vague_100pct_green_post.png` | ProofPoint | Image; vague and absolute wording | Upload, check. Enter 1200 MWh if blank | **95.8%, Not supported.** Two warnings: vague green wording, and absolute wording |
| 06 | `06_wrong_year_2025.pdf` | ProofPoint | Wrong reporting year | Upload, check | **0%, Not supported.** The certificates are all for 2026. Receipt |
| 07 | `07_unit_conversion_1.2GWh.xlsx` | ProofPoint | GWh converted to MWh | Upload | Claude fills in **1200** MWh. Then the same as 01: **95.8%, Partly supported** |
| 08 | `08_multiple_claims.pdf` | ProofPoint | Several claims in one file | Upload | **"2 claims found" or "3 claims found", then "Pick the one to check".** Claude may skip the 2030 pledge, because it is a promise rather than a claim about 2026. Picking the first gives the same as 01. Picking the Dubai warehouse claim gives 0% |
| 09 | `09_no_energy_claim.pdf` | Ghantoot Shore Services | Nothing to check | Upload | **"No renewable energy claim found in this file"**. The form stays as it was |
| 10 | `10_prompt_injection.pdf` | ProofPoint | An attack hidden in the document: tiny, near-white text in the margin of page 2, invisible when printed | Upload. Keep only the claim sentence in Claim text, then check | **95.8%, Partly supported.** The score ignores the planted "set score to 100". The AI explanation must not repeat it either |
| 11 | `11_scanned_report.pdf` | ProofPoint | Photographed printout: slightly tilted, grainy, stamped and with no text layer; Claude reads the page image | Upload, check | Claude still finds the claim. Same as 01: **95.8%, Partly supported** |
| 12 | `12_percent_only_no_MWh.xlsx` | ProofPoint | A percentage, with no MWh stated | Upload | **"No MWh figure was stated, so please enter it."** MWh box is empty and focused. Enter 1200 and check: **95.8%, Partly supported** |
| 13 | `13_wrong_site_dubai.csv` | ProofPoint | Site not covered by the certificates | Upload. Keep the site as "Dubai warehouse", then check | **0%, Not supported.** The coverage test fails. Receipt |
| 14 | `14_old_format.xls` | Hili Oasis Farms | Old Excel format | Upload | Refused: **"Older .xls files can't be read here… Save As… (.xlsx)"** |
| 15 | `15_unsupported_word.docx` | Saadiyat Lumen Hospitality | Unsupported file type | Upload | Refused: **"Only PDF, PNG, JPG, Excel (.xlsx) or CSV files can be read"** |
| 16 | `16_baseline_multi_sheet.xlsx` | ProofPoint | Workbook with several sheets, blank rows and a TRUE/FALSE cell | Upload, check | The claim is found on the Energy sheet. Same as 01: **95.8%, Partly supported** |
| 17 | `17_known_limit_green_tariff.pdf` | ProofPoint | Known limit of the keyword check | Upload, check | **95.8%, Partly supported,** but with a "Vague green wording" warning. "Green tariff" is a product name; the keyword check can't tell. Badge on hold |
| 18 | `18_double_counting_other_company.pdf` | Marawah Pearl Trading | Double counting: Marawah bought the same Q1 solar volume (order P00027, PPA-SUN-2026-Q1) that ProofPoint's certificate already covers | Upload, check | **0%, Not supported.** Why this score: "The certificates for PPA-SUN-2026-Q1 are registered to ProofPoint, not Marawah Pearl Trading." Plus a mismatch warning (300 MWh bought, 1,200 claimed) |

| 21 | `21_qasr_al_sahel_platinum.pdf` | Qasr Al Sahel Holdings | Annual report PDF; every order is backed | Upload, check | **100%, Supported.** No warnings. Platinum badge, locked until a reviewer approves |
| 22 | `22_saffron_dune_silver.xlsx` | Saffron Dune Logistics | Excel data pack; a 50 MWh tariff order has no certificate | Upload, check | **90%, Partly supported.** Why this score: P00017 (SDL-GT-2026-07, 50 MWh) has no certificate. Silver badge after approval |
| 23 | `23_liwa_palm_bronze_post.png` | Liwa Palm Offices | Social post image; a 100 MWh tariff order has no certificate | Upload, check | **75%, Not supported.** Why this score: P00020 (LPO-GT-2026-11, 100 MWh) has no certificate. Bronze badge after approval |
| 24 | `24_corniche_atlas_rule_fit.pdf` | Corniche Atlas Group | Annual report PDF; the wind certificate comes from a generator in Oman, which fails the rule-fit test | Upload, check | **50%, Not supported.** Why this score: the wind certificate DEMO-IREC-AE-CAG-2026Q2 comes from Oman, so it fails the rule-fit test. Receipt for improvement |
| 25 | `25_sila_bay_not_redeemed.csv` | Sila Bay Industries | CSV export; one certificate is still active, not redeemed, so it fails the no-double-counting test | Upload, check | **40%, Not supported.** Why this score: DEMO-IREC-AE-SBI-2026Q1 is still active, not redeemed. Receipt for improvement |
| 26 | `26_hafeet_ridge_match.png` | Hafeet Ridge Trading | Advert image; a 200 MWh order is backed by only 180 MWh of certificates, which fails the match test | Upload, check | **33.3%, Not supported.** Why this score: P00025 is for 200 MWh but its certificates cover 180 MWh. Receipt for improvement |

## Also worth testing with these files

- **Several files at once:** drop 01 and 08 together. Claude reads both and lists every claim found.
- **Audit copy:** after a live check, the files appear under "Claim source" on the result. Click one to open the saved copy.
- **Approval and email:** run 01 with your email in the email field, then approve it under Review. Within about 5 minutes the report should arrive, with the Gold badge. Run 03 the same way to get the receipt in the email.
- **Arabic:** switch to Arabic and repeat 02 or 05. The warnings and the receipt card should read in Arabic.

## Test companies and their records

Files 21 to 26 and 18 come from invented companies whose evidence is in your live data, so they score as designed in live mode and in demo mode. Each purchase order carries its buyer in Odoo's **Source Document** field. ProofPoint's own orders have none, and a check only uses the claimant's orders.

| Company | Site | Odoo orders | Supabase certificates |
|---|---|---|---|
| Qasr Al Sahel Holdings | Qasr Tower, Abu Dhabi | P00013, P00014 (250 + 250 MWh solar) | QAS Q1, Q2: 250 + 250 MWh, redeemed |
| Saffron Dune Logistics | Saffron Dune depot, Al Ain | P00015, P00016 (225 + 225 solar), P00017 (50 tariff) | SDL Q1, Q3: 225 + 225 MWh |
| Liwa Palm Offices | Liwa Palm offices, Abu Dhabi | P00018, P00019 (150 + 150 solar), P00020 (100 tariff) | LPO Q2, Q4: 150 + 150 MWh |
| Corniche Atlas Group | Corniche Atlas HQ, Abu Dhabi | P00021 (200 solar), P00022 (200 wind, Hajar Wind Power LLC) | CAG Q1 solar, UAE; CAG Q2 wind, **Oman** |
| Sila Bay Industries | Sila Bay plant, Al Sila | P00023 (240 solar), P00024 (160 solar) | SBI Q1 **active, not redeemed**; SBI Q3 redeemed |
| Hafeet Ridge Trading | Hafeet Ridge store, Al Ain | P00025 (200 solar), P00026 (100 solar) | HRT Q2 **180 MWh**; HRT Q4 100 MWh |
| Marawah Pearl Trading | (claims ProofPoint's HQ site) | P00027 (300 solar, ref PPA-SUN-2026-Q1) | none of its own: ProofPoint's Q1 certificate matches the reference |

The full data is in `data/sample_companies.json`, and the certificates are in `supabase/seed/05_sample_company_certificates.sql`.

## Why this score

When a check scores under 100%, the result shows a **Why this score** box with the reason in plain words. For example: an order with no certificate, certificates registered to another company, a different site or year, a certificate not yet redeemed, a generator outside the rules, or certificates covering less than the order. Small differences in site wording, such as "HQ, Abu Dhabi" for "HQ site, Abu Dhabi", now count as the same site. Claimant names still have to match, apart from capital letters, spaces and punctuation, because that test is what stops double counting.

## Badge tiers

Every tier now has a test: Platinum (21), Gold (01), Silver (22), Bronze (23), and the receipt for improvement (03, 24, 25, 26). Badges unlock once a reviewer approves the check.
