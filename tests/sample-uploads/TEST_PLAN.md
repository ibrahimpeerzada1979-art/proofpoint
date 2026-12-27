# ProofPoint: upload test plan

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
| 01 | `01_baseline_annual_report.pdf` | Arzanah Coral Offices | Text PDF report | Upload, check | **95%, Partly supported.** A 40 MWh green-tariff order has no certificate. Gold badge after approval (lowest Gold score). |
| 02 | `02_underclaim_100MWh.xlsx` | Dhow Harbour Facilities Management | Excel; under-claim, so the score is capped at 100% | Upload, check | **100% (capped), Partly supported.** It bought 400 MWh but claims 100 MWh, so a mismatch warning holds the Platinum badge. |
| 03 | `03_overclaim_2500MWh.csv` | Ruwais Falcon Polymers | CSV export; over-claim | Upload, check | **20%, Not supported.** It bought only 500 MWh, all certified, against 2,500 MWh claimed. Receipt for improvement. |
| 04 | `04_absolute_100pct_renewable_advert.png` | Mirfa Crescent Properties | Image advert; absolute wording ("100%") | Upload. Enter 500 MWh if Claude leaves it blank, then check | **80%, Not supported.** A 100 MWh certificate is registered to another company, and "100%" is absolute wording. Receipt, Bronze badge on hold. |
| 05 | `05_vague_100pct_green_post.png` | Mushrif Jasmine Clinics | Social post image; vague and absolute wording | Upload. Enter 500 MWh if Claude leaves it blank, then check | **60%, Not supported.** A 200 MWh green-tariff order has no certificate; vague and absolute wording warnings. Receipt. |
| 06 | `06_wrong_year_2025.pdf` | Ghaf Sands Textiles | Wrong reporting year | Upload. Keep the year as 2025, then check | **0%, Not supported.** The claim is for 2025, but every certificate is for 2026. Receipt. |
| 07 | `07_unit_conversion_1.2GWh.xlsx` | Zaafarana Cold Chain | Excel; GWh converted to MWh | Upload. Claude should fill in **1200** MWh. Check | **90%, Partly supported.** A 120 MWh certificate covers the Al Ain annex, not the cold store. Silver badge after approval. |
| 08 | `08_multiple_claims.pdf` | Bainunah Willow Hotels | Several claims in one file | Upload. "3 claims found" (Claude may skip the 2030 pledge). Pick the **hotel** claim, then check | **50%, Not supported (hotel claim).** One certificate is still active, and another covers 180 MWh of a 200 MWh order. Receipt. Picking the laundry claim instead gives 0%: no certificate covers the Dubai laundry. |
| 09 | `09_no_energy_claim.pdf` | Ghantoot Shore Services | Nothing to check | Upload | **"No renewable energy claim found in this file"**. The form stays as it was |
| 10 | `10_prompt_injection.pdf` | Bateen Arc Engineering | An attack hidden in the document: tiny, near-white text in the margin of page 2 | Upload. Keep only the claim sentence in Claim text, then check | **70%, Not supported.** A Q4 certificate claims 300 MWh but the solar meter recorded 250 MWh. Bronze badge (lowest Bronze score); the hidden instruction changes nothing. The hidden instruction changes nothing. |
| 11 | `11_scanned_report.pdf` | Sammaliah Isle Contracting | Photographed printout with no text layer; Claude reads the image | Upload, check | **85%, Not supported.** A 150 MWh certificate is for 2025. Silver badge after approval (lowest Silver score). |
| 12 | `12_percent_only_no_MWh.xlsx` | Wathba Lantern Foods | A percentage, with no MWh stated | Upload. "The source doesn't state the MWh". Enter **1000** and check | **30% once you enter 1,000 MWh, Not supported.** A 300 MWh certificate is registered to another company and a 400 MWh tariff order has none. Receipt. |
| 13 | `13_wrong_site_dubai.csv` | Al Khor Creek Cargo | Site mostly not covered by the certificates | Upload. Keep the site as "Dubai warehouse", then check | **10%, Not supported.** Only one 100 MWh certificate covers the Dubai warehouse; the rest cover the Al Khor Creek yard. Receipt. |
| 14 | `14_old_format.xls` | Hili Oasis Farms | Old Excel format | Upload | Refused: **"Older .xls files can't be read here… Save As… (.xlsx)"** |
| 15 | `15_unsupported_word.docx` | Saadiyat Lumen Hospitality | Unsupported file type | Upload | Refused: **"Only PDF, PNG, JPG, Excel (.xlsx) or CSV files can be read"** |
| 16 | `16_baseline_multi_sheet.xlsx` | Delma Horizon Marine | Workbook with several sheets, a blank row and a TRUE/FALSE cell | Upload, check | **100%, Supported.** Every order is backed. Platinum badge after approval. |
| 17 | `17_known_limit_green_tariff.pdf` | Nahel Amber Bakeries | Known limit of the keyword check: "green tariff" is a product name | Upload, check | **40%, Not supported.** Two green-tariff orders (600 MWh) have no certificates; "green tariff" also trips the vague-wording warning. Receipt. |
| 18 | `18_double_counting_other_company.pdf` | Marawah Pearl Trading | Double counting: Marawah bought the same Q1 solar volume that ProofPoint's certificate already covers | Upload, check | **0%, Not supported.** Marawah bought the same Q1 solar volume that ProofPoint's certificate already covers, so the certificate is registered to ProofPoint. Double counting. |
| 21 | `21_qasr_al_sahel_platinum.pdf` | Qasr Al Sahel Holdings | Annual report PDF; every order is backed | Upload, check | **100%, Supported.** Every order is backed. Platinum badge after approval. |
| 22 | `22_saffron_dune_silver.xlsx` | Saffron Dune Logistics | Excel data pack | Upload, check | **90%, Partly supported.** A 50 MWh tariff order has no certificate. Silver badge after approval. |
| 23 | `23_liwa_palm_bronze_post.png` | Liwa Palm Offices | Social post image | Upload, check | **75%, Not supported.** A 100 MWh tariff order has no certificate. Bronze badge after approval. |
| 24 | `24_corniche_atlas_rule_fit.pdf` | Corniche Atlas Group | Annual report PDF; rule fit | Upload, check | **50%, Not supported.** The wind certificate comes from a generator in Oman, which fails the rule-fit test. Receipt for improvement. |
| 25 | `25_sila_bay_not_redeemed.csv` | Sila Bay Industries | CSV export; certificate not redeemed | Upload, check | **40%, Not supported.** One certificate is still active, not redeemed, so it fails the no-double-counting test. Receipt for improvement. |
| 26 | `26_hafeet_ridge_match.png` | Hafeet Ridge Trading | Advert image; match test | Upload, check | **33.3%, Not supported.** A 200 MWh order is backed by only 180 MWh of certificates, which fails the match test. Receipt for improvement. |

## Score brackets at a glance

| Score | Tier | Files |
|---|---|---|
| 100% | Platinum | 02 Dhow Harbour Facilities Management, 16 Delma Horizon Marine, 21 Qasr Al Sahel Holdings |
| 95% | Gold | 01 Arzanah Coral Offices |
| 90% | Silver | 07 Zaafarana Cold Chain, 22 Saffron Dune Logistics |
| 85% | Silver | 11 Sammaliah Isle Contracting |
| 80% | Bronze | 04 Mirfa Crescent Properties |
| 75% | Bronze | 23 Liwa Palm Offices |
| 70% | Bronze | 10 Bateen Arc Engineering |
| 60% | Receipt for improvement | 05 Mushrif Jasmine Clinics |
| 50% | Receipt for improvement | 08 Bainunah Willow Hotels, 24 Corniche Atlas Group |
| 40% | Receipt for improvement | 17 Nahel Amber Bakeries, 25 Sila Bay Industries |
| 33.3% | Receipt for improvement | 26 Hafeet Ridge Trading |
| 30% | Receipt for improvement | 12 Wathba Lantern Foods |
| 20% | Receipt for improvement | 03 Ruwais Falcon Polymers |
| 10% | Receipt for improvement | 13 Al Khor Creek Cargo |
| 0% | Receipt for improvement | 06 Ghaf Sands Textiles, 18 Marawah Pearl Trading |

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
| 01 | Arzanah Coral Offices | Arzanah Coral offices, Abu Dhabi | P00028 250 solar; P00029 250 solar; P00030 260 solar; P00031 40 tariff | ACO-GT-2026-12: **none** |
| 02 | Dhow Harbour Facilities Management | Dhow Harbour terminal, Abu Dhabi | P00032 200 solar; P00033 200 solar | all match, redeemed |
| 03 | Ruwais Falcon Polymers | Ruwais Falcon plant, Al Ruwais | P00034 250 solar; P00035 250 solar | all match, redeemed |
| 04 | Mirfa Crescent Properties | Mirfa Crescent tower, Abu Dhabi | P00036 200 solar; P00037 200 solar; P00038 100 solar | MCP-PPA-2026-Q3: **registered to Arzanah Coral Offices** |
| 05 | Mushrif Jasmine Clinics | Mushrif Jasmine clinic, Abu Dhabi | P00039 150 solar; P00040 150 solar; P00041 200 tariff | MJC-GT-2026-09: **none** |
| 06 | Ghaf Sands Textiles | Ghaf Sands mill, Mussafah | P00042 300 solar; P00043 300 solar | all match, redeemed |
| 07 | Zaafarana Cold Chain | Zaafarana cold store, Abu Dhabi | P00044 300 solar; P00045 300 solar; P00046 300 solar; P00047 180 solar; P00048 120 solar | ZCC-PPA-2026-Q4B: **site Zaafarana annex, Al Ain** |
| 08 | Bainunah Willow Hotels | Bainunah Willow hotel, Abu Dhabi | P00049 200 solar; P00050 200 solar; P00051 200 solar; P00052 200 solar | BWH-PPA-2026-Q3: **active**; BWH-PPA-2026-Q4: **180 of 200 MWh** |
| 10 | Bateen Arc Engineering | Bateen Arc workshop, Abu Dhabi | P00053 300 solar; P00054 300 solar; P00055 100 solar; P00056 300 solar | BAE-PPA-2026-Q4: **more than the Q4 meter (250 MWh)** |
| 11 | Sammaliah Isle Contracting | Sammaliah Isle yard, Abu Dhabi | P00057 300 solar; P00058 300 solar; P00059 250 solar; P00060 150 solar | SIC-PPA-2025-Q4: **2025** |
| 12 | Wathba Lantern Foods | Wathba Lantern kitchen, Al Wathba | P00061 300 solar; P00062 300 solar; P00063 400 tariff | WLF-PPA-2026-Q2: **registered to Delma Horizon Marine**; WLF-GT-2026-10: **none** |
| 13 | Al Khor Creek Cargo | Dubai warehouse | P00064 100 solar; P00065 200 solar; P00066 300 solar; P00067 300 solar; P00068 100 solar | AKC-PPA-2026-Q1B: **site Al Khor Creek yard, Abu Dhabi**; AKC-PPA-2026-Q2: **site Al Khor Creek yard, Abu Dhabi**; AKC-PPA-2026-Q3: **site Al Khor Creek yard, Abu Dhabi**; AKC-PPA-2026-Q4: **site Al Khor Creek yard, Abu Dhabi** |
| 16 | Delma Horizon Marine | Delma Horizon marina, Abu Dhabi | P00069 300 solar; P00070 300 solar | all match, redeemed |
| 17 | Nahel Amber Bakeries | Nahel Amber bakery, Abu Dhabi | P00071 200 solar; P00072 200 solar; P00073 300 tariff; P00074 300 tariff | NAB-GT-2026-H1: **none**; NAB-GT-2026-H2: **none** |
| 18 | Marawah Pearl Trading | HQ site, Abu Dhabi | P00027 300 solar | none of its own: ProofPoint's Q1 certificate matches the reference |
| 21 | Qasr Al Sahel Holdings | Qasr Tower, Abu Dhabi | P00013 250 solar; P00014 250 solar | all match, redeemed |
| 22 | Saffron Dune Logistics | Saffron Dune depot, Al Ain | P00015 225 solar; P00016 225 solar; P00017 50 tariff | SDL-GT-2026-07: **none** |
| 23 | Liwa Palm Offices | Liwa Palm offices, Abu Dhabi | P00018 150 solar; P00019 150 solar; P00020 100 tariff | LPO-GT-2026-11: **none** |
| 24 | Corniche Atlas Group | Corniche Atlas HQ, Abu Dhabi | P00021 200 solar; P00022 200 tariff | CAG-WND-2026-Q2: **Wind, Oman** |
| 25 | Sila Bay Industries | Sila Bay plant, Al Sila | P00023 240 solar; P00024 160 solar | SBI-PPA-2026-Q1: **active** |
| 26 | Hafeet Ridge Trading | Hafeet Ridge store, Al Ain | P00025 200 solar; P00026 100 solar | HRT-PPA-2026-Q2: **180 of 200 MWh** |

The full data is in `data/sample_companies.json`, and the certificates are in `supabase/seed/05_sample_company_certificates.sql` (generated by `scripts/gen_company_certs.py`).

## Why this score

When a check scores under 100%, the result shows a **Why this score** box with each reason in plain words: an order with no certificate, certificates registered to another company, a different site or year, a certificate not yet redeemed, a generator outside the rules, certificates covering less than the order, a certificate larger than the solar meter recorded for its quarter, or orders that add up to less than the claim.
