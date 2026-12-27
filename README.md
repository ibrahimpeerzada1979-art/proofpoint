<p><img src="brand/proofpoint-logo-light.png" alt="ProofPoint™" height="56"></p>

# ProofPoint™

**An eye for evidence. A nose for nonsense.**

ProofPoint checks renewable-energy claims ("our HQ ran on 1,200 MWh of renewable electricity in 2026") against the evidence behind them: purchase orders, energy attribute certificates, smart-meter readings, the emissions inventory and third-party assurance reports. Five rule-based tests produce the score; Claude explains the result, quoting the source documents word for word; a named human approves it before anything is published or emailed.

> **AI explains. Maths decides. A human signs.**

<img src="brand/team-i4-logo-light.png" alt="Team I4 logo" width="40" align="left"> Developed by **Team I4** for the AI Fellowship demo day. All company, supplier, certificate and audit data in this repository is **fictional sample data**.

---

## How it works

```mermaid
flowchart LR
  U[User: claim text,<br/>or a PDF / screenshot] --> APP[ProofPoint app<br/>claude.ai artifact]
  APP -- read-only --> ODOO[(Odoo Purchase<br/>orders and lines)]
  APP --> SB[(Supabase<br/>certificates, meters,<br/>emissions inventory)]
  APP --> T{Five evidence tests<br/>deterministic code}
  SB --> RAG[Evidence library<br/>full-text search]
  T --> AI[Claude explains,<br/>cites passages S1, S2...]
  RAG --> AI
  AI --> QC[Word-for-word<br/>quote check]
  QC --> SAVE[(claim_checks<br/>pending human review)]
  SAVE --> REV[Reviewer approves<br/>or rejects]
  REV --> Q[(Email queue)]
  Q --> N8N[n8n: email approved<br/>reports via Outlook]
```

| Test | What it checks |
|---|---|
| Provenance | Every document traces back to a genuine source |
| Match | Certificates line up with PO, vendor reference and volume |
| Coverage | Evidence covers the site, period and volume claimed |
| No double counting | No megawatt-hour is claimed twice |
| Rule fit | Technology and country fit the claim rules |

On the sample data the headline claim scores **95.8% (Partly supported)**: 1,150 of 1,200 MWh are backed by redeemed certificates; the 50 MWh green-tariff top-up (Odoo P00006, GGP-SPOT-0917) has none.

## What's in this repository

| Folder | Contents |
|---|---|
| `app/` | The ProofPoint web app (claude.ai artifact): claim checker, attachments, review queue, Governance page, shareable badges (Platinum, Gold, Silver, Bronze) and a private receipt for improvement, glossary, English/Arabic, light/dark, easy-read mode. `vendor/` holds PDF.js (Apache-2.0). |
| `n8n/` | `ProofPoint_claim_check.json` (webhook → Odoo + Supabase → five tests → evidence search → Claude → save) and `ProofPoint_email_reports.json` (every 5 min: email approved reports via Outlook). |
| `supabase/migrations/` | All ten schema migrations, in order, including the simulated half-hourly meter readings and the `search_evidence` retrieval function. |
| `supabase/seed/` | Certificate register, evidence-library passages, service-role grants, example reviewer. |
| `data/odoo/` | CSVs to import into Odoo Purchase (vendors, products, purchase orders) and the certificate register. |
| `data/evidence/` | Demo certificate redemption statements (Q1–Q4) and third-party reports (limited assurance, ISO 14001 surveillance audit). |
| `rag/` | The evidence-library passages as JSON. |
| `frontend-lovable/` | Prompt for the alternative Lovable front end (black and neon). |
| `scripts/` | Python generators for the sample CSVs and PDFs (`reportlab`). |
| `tests/` | `node tests/run_tests.js`: scoring (app and n8n agree), quote check, citation numbering, email recipients. |

## Set it up

1. **Supabase.** Create a project, then run `supabase/migrations/*.sql` in filename order, followed by `supabase/seed/*.sql` (edit `04_reviewers.example.sql` first).
2. **Odoo.** In Purchase, import `data/odoo/1_vendors.csv`, `2_products.csv`, `3_purchase_orders.csv`, then confirm the orders. (Order numbers may differ from P00002–P00011 in a fresh database; update `linked_odoo_po` in the certificate register to match.)
3. **App.** Publish `app/` as a claude.ai artifact with these capabilities: `mcp` (Supabase `execute_sql`, Odoo `search_read`), `sample` (with images), `user` (profile, email), `assets`, `downloads`, `tts`, `dictation`. Viewers connect their own Supabase and Odoo connectors; without them the app runs in demo mode.
4. **n8n.** Import both workflows, connect the Supabase (service role), Anthropic and Microsoft Outlook credentials, and activate.
5. **Check it.** `node tests/run_tests.js` should print *All tests passed*.

## Website sweep

Instead of attaching a document, you can sweep a company's website for green claims. Enter the address under **Or sweep a website**:

- **Quick sweep** uses Claude's web search from the app. It takes about a minute and links to each page. It only finds pages that search engines have indexed, and it keeps the search excerpt as the dated copy.
- **Deep crawl** queues the address in Supabase. The n8n workflow `n8n/ProofPoint_website_sweep.json` crawls it within about 2 minutes. The crawler:
  - stays inside the start page's folder on the same site
  - obeys robots.txt
  - pauses between pages and reads up to 50 of them
  - keeps the full text of each page, dated and with a SHA-256 hash, for the audit trail

Both show a scorecard: every claim found, its page, and risk flags from the wording (vague, absolute, no figures, future pledge). **Check this claim** sends one to the five tests, and the check is linked back to the sweep. Tables: `website_sweeps`, `sweep_pages`, `sweep_claims`.

To test the deep crawl, turn on GitHub Pages for this repository (Settings › Pages › Deploy from a branch › main, `/docs`). Then crawl the fictional site at `https://ibrahimpeerzada1979-art.github.io/proofpoint/sample-site/index.html`. `docs/sample-site/README.md` lists the claims it should find. The crawl code lives in `n8n/sweep/`, and `scripts/build_sweep_workflow.py` rebuilds the workflow from it.

## Badges

A check earns a badge once a human approves it (demo results get a watermarked "DEMO · SAMPLE DATA" badge for demo day): **Platinum** (100%, Receipts Royalty), **Gold** (95–99%, Gold-Standard Green), **Silver** (85–94%, Mostly Receipts), **Bronze** (70–84%, Green, with Footnotes). Badges download as square or story-size PNGs and post to LinkedIn, X, Facebook, WhatsApp, Telegram, Reddit, Threads, Bluesky and email (Instagram and TikTok via download and copied caption).

Below 70% there is no badge. The check gets a **receipt for improvement** instead: an itemised till receipt showing which tests are paid and which are owed, the MWh of proof still due, the distance to Bronze, wording that is safe to publish today and a coach's note. It stays private by design: it can be downloaded, and it is included in the downloaded report and the emailed report, but it has no social sharing buttons.

## Governance controls

| Control | ISO/IEC 42001 | NIST AI RMF | UAE AI Charter | EU AI Act |
|---|---|---|---|---|
| Deterministic scoring (AI cannot change the score) | A.6 life cycle | Measure, Manage | Safety | Good practice |
| Grounded, cited explanations with word-for-word quote check | A.7, A.8 | Measure, Manage | Transparency | Art. 50 transparency |
| Human in the loop (named reviewer, timestamp) | A.9 use of AI systems | Govern, Manage | Human oversight; Accountability | Art. 14 principle (voluntary) |
| Full audit trail | A.6; clause 9 | Govern, Measure | Accountability | Art. 12 practice (voluntary) |
| AI clearly labelled; consent before Claude is used | A.8 | Govern, Map | Transparency | Art. 50 (from 2 Aug 2026) |
| Least-privilege data access (read-only Odoo, RLS) | A.4, A.7 | Govern, Map | Data privacy | Good practice |
| Prompt-injection defence (claim text treated as data) | A.5, A.6 | Map, Measure, Manage | Safety | Good practice |

Indicative mapping for demonstration, not a certification. The app's Governance page shows these controls with live figures and a red-team test.

## Notices

- Sample data only. Names such as Sunfield Solar PPA LLC, Gulf Green Power Trading FZE and Oasis Assurance Partners are invented. Real public emission factors are cited with their licences in the `emission_factors` table (Ember via Our World in Data, CC BY 4.0; UK Government conversion factors 2025, OGL v3.0).
- PDF.js © Mozilla, Apache License 2.0 (`app/vendor/pdfjs-LICENSE.txt`).
<img src="brand/team-i4-logo-light.png" alt="Team I4 logo" width="32">

- ProofPoint™ and the Team I4 logo™ are trademarks of Team I4. © 2026 Team I4. All rights reserved.
