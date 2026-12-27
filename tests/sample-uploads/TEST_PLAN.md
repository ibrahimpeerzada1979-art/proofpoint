# ProofPoint: upload test plan

Eighteen sample files, one per scenario, built to look like the real thing:
- **Reports:** a report with a cover, a chapter, KPI tiles, a chart and a data appendix.
- **Images:** an advert and a social media post.
- **Excel data packs:** formatted, with cover sheets.
- **Exports:** CSV exports from an energy-management tool.
- **Scan:** a photographed scan with a "received" stamp.
- **Other files:** a press release in Word, and a genuine old-format .xls workbook.

The files meant to score come from **ProofPoint**, because the sample certificates are registered to it. Files that can't score anyway (09, 14, 15) come from invented UAE companies. So does file 18, which tests double counting on purpose. A web search found none of the invented names as an existing company. Every file says in small print that it is a fictional sample for testing. None names or imitates a real auditor, registry operator or social media platform. Regenerate them with `python3 scripts/gen_test_uploads.py`.

## How to run a test

1. Open ProofPoint in claude.ai. Reading attachments needs Claude, so it doesn't work in a plain browser.
2. Click **Reset to demo claim**, then drop the file on **Or attach the claim** (or click it and choose the file).
3. Check the fields Claude fills in before pressing **Check this claim**. Two fields must match the evidence exactly:
   - **Site:** `HQ site, Abu Dhabi`
   - **Claimant:** `ProofPoint`

   Claude may shorten the site (for example "HQ, Abu Dhabi") or leave a field blank. Retype it if needed, except where the scenario is about the site. A shortened site fails the coverage test and scores 0%.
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
| 18 | `18_double_counting_other_company.pdf` | Marawah Pearl Trading | Double counting: the baseline claim, made by a company that doesn't own the certificates | Upload. Keep Claimant as Marawah Pearl Trading, then check | **0%, Not supported.** The "No double counting" test fails on every order: the certificates are registered to ProofPoint |

## Also worth testing with these files

- **Several files at once:** drop 01 and 08 together. Claude reads both and lists every claim found.
- **Audit copy:** after a live check, the files appear under "Claim source" on the result. Click one to open the saved copy.
- **Approval and email:** run 01 with your email in the email field, then approve it under Review. Within about 5 minutes the report should arrive, with the Gold badge. Run 03 the same way to get the receipt in the email.
- **Arabic:** switch to Arabic and repeat 02 or 05. The warnings and the receipt card should read in Arabic.

## Badge tiers

With the sample evidence (1,150 of 1,200 MWh proven), Gold at 95.8% is the only badge reachable without a warning. Any other MWh figure no longer matches the 1,200 MWh purchased, so it raises the mismatch warning and puts the badge on hold. To see Platinum, Silver or Bronze, the sample data in Odoo or Supabase would need to change.
