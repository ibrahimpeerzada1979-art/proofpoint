Build "ProofPoint", a web app that checks renewable-energy claims against evidence and returns a score, a verdict and the proof behind it. It must feel premium, calm and extremely easy to use, with a dry, witty personality in the small print (never in the results themselves).

## 1. Look and feel
- Theme: black and neon green. Background #050505, panels #0F0F0F and #161616, borders #1F1F1F.
- Neon green #39FF14 is the accent for buttons, the score dial, active states, links and key numbers. Use a soft neon glow (box-shadow) only on the primary button, the score dial and focused elements.
- Body text off-white #EDEDE9, secondary text #A3A3A3. Never use neon green for long body text (readability).
- Status colours: Supported #39FF14, Partly supported #FFB020 (amber), Not supported #FF4D4D (red). Always pair colour with an icon and a word, never colour alone.
- Fonts (load from Google Fonts): "Space Grotesk" for headings, "Inter" for body, "JetBrains Mono" for IDs, numbers and evidence references (e.g. P00006, DEMO-IREC-AE-SFS1-2026Q1).
- Subtle background: faint animated grid or slow-moving particle network in very low-contrast green. Respect prefers-reduced-motion (no animation, static final state).
- Rounded cards (16px), generous spacing, max content width 1200px, fully responsive down to mobile.

## 2. Pages and flow
Top navigation: logo "ProofPoint" with a small neon check-mark icon, links "Check a claim", "How it works", "Glossary", "Review queue" (only when logged in), and a Login button.

### A. Home / Check a claim (default page)
- Hero headline: "Claims are cheap. Proof isn't."
- Sub-line: "Paste an energy claim. We check it against purchase orders, certificates, meter data, emissions records and auditors, then show you exactly what holds up."
- A single, friendly form card with fields: Claim text (textarea), Claimed renewable electricity (MWh, number), Reporting year, Site, Claimant (organisation), Country.
- Prefill with the demo: "1,200 MWh of renewable electricity at HQ in 2026", 1200, 2026, "HQ site, Abu Dhabi", "ProofPoint", "United Arab Emirates". Add a small "Reset to demo claim" link.
- Inline validation with plain-English hints (e.g. "MWh must be more than zero. Even modest claims count.").
- Primary button: "Check the receipts".
- On submit, POST the form as JSON to the URL in VITE_N8N_WEBHOOK_URL with keys: claim_text, claimed_mwh, reporting_year, site, claimant, country.

### B. Checking (loading state, can take up to 30 seconds)
Show a five-step progress tracker that lights up in neon one by one: Procurement records → Certificates → Metered data → Emissions inventory → Third-party records. Rotate witty status lines every 3 seconds:
- "Interrogating the paperwork…"
- "Asking the solar panels for an alibi…"
- "Counting every megawatt-hour once. Only once."
- "Checking certificates haven't been to two parties…"
- "Politely ignoring adjectives…"
- "Cross-examining the meter…"
If the request fails, show: "Our evidence courier got lost. Please try again in a moment." with a Retry button and the technical error hidden behind a "Show details" toggle.

### C. Result page (from the JSON response)
1. Verdict header: large animated score dial (counts up from 0 to score_pct, neon ring), verdict badge (Supported / Partly supported / Not supported) and one witty one-liner:
   - Supported: "Receipts on file. Brag responsibly."
   - Partly supported: "Mostly true. The rest needs paperwork, not adjectives."
   - Not supported: "Bold claim. Thin evidence."
2. Big-number strip: Claimed MWh vs Verified MWh vs Gap MWh (claimed_mwh minus verified_mwh), with a horizontal bar showing verified (neon) vs gap (amber).
3. Five test tiles from test_results (provenance, match, coverage, no_double_counting, rule_fit). Each tile shows "passed X of Y", a tick or warning icon, and a one-line plain-English description. Clicking a tile filters the evidence table to the lines that failed that test.
4. Evidence table from line_results: Odoo PO, Vendor, Vendor reference, MWh, Certificates, Verified (tick/cross), Reason. Failed rows highlighted with an amber left glow and the reason in plain English. Each row expands to show the five individual tests and the evidence file names.
5. AI explanation card: ai_summary and ai_recommended_wording, clearly labelled "AI explanation · pending human review" with a small info icon. Add a "Copy safe wording" button for ai_recommended_wording (toast: "Copied. Now go claim responsibly.").
6. Governance flags from governance_flags, if any, in an amber callout.
7. Actions: "Check another claim", "Download summary (PDF)" (print-friendly view), "Share link".

### D. How it works
A simple animated 5-step explainer (evidence sources → five tests → score → AI explanation → human review), plus a short "What we never do" list: "We never let AI change the score. We never publish without a human. We never count a certificate twice."

### E. Glossary
Searchable A–Z list of every term in section 3, each with its definition and an example.

### F. Review queue (login required, Supabase email auth)
- Read rows from the Supabase table `claim_checks`, newest first: date, claim_text, verdict badge, score, review_status.
- Opening a row shows the same result view as page C, plus "Approve" and "Reject" buttons.
- Approve/Reject updates ONLY review_status ('approved' or 'rejected'), reviewer (the logged-in user's email, lowercase) and reviewed_at (now). Ask for confirmation first ("Approve this check? Your name goes on it.").
- If the user is logged in but sees no rows, show: "Nothing to review, or you're not on the reviewer list yet. Ask an admin to add your email."
- Empty queue when there are reviewers: "No claims yet. Suspiciously clean."

## 3. Hover definitions (key feature)
Create a reusable <Term> component. Wherever a glossary term appears anywhere in the UI (headings, tiles, table headers, AI text, glossary), show it with a dotted neon underline. On hover (desktop), keyboard focus (Tab) or tap (mobile), show a dark tooltip card (max 320px) with the term in bold, a one-sentence definition, and a "See glossary" link. Tooltips must be accessible (role="tooltip", aria-describedby, close on Escape). Auto-detect these terms in ai_summary text and wrap them.

Glossary (use exactly these definitions):
- Greenwashing: Making a product, service or company sound more environmentally friendly than the evidence supports.
- Renewable energy claim: A public statement that some or all of the electricity used came from renewable sources such as solar or wind.
- Energy attribute certificate (EAC): A tradable record proving that 1 MWh of electricity was generated from a specific source, at a specific place and time.
- I-REC: A widely used international standard for energy attribute certificates, common in markets such as the UAE.
- Certificate redemption: Permanently cancelling a certificate on behalf of a named user so nobody else can claim the same megawatt-hour.
- Double counting: Two parties (or two reports) claiming the same renewable megawatt-hour or emissions reduction.
- Power purchase agreement (PPA): A long-term contract to buy electricity directly from a specific generator, often a solar or wind farm.
- Green tariff: An electricity product sold as renewable by a supplier; only credible when backed by certificates.
- MWh (megawatt-hour): A unit of energy equal to 1,000 kWh, roughly what 30 UAE homes might use in a few days. Use "a unit of energy equal to 1,000 kilowatt-hours" if space is short.
- tCO2e: Tonnes of carbon dioxide equivalent, a common unit that expresses all greenhouse gases as the amount of CO2 with the same warming effect.
- Emission factor: The amount of greenhouse gas released per unit of activity, for example kg CO2e per kWh of grid electricity.
- Scope 1 emissions: Direct emissions from sources an organisation owns or controls, such as diesel burned in its generators.
- Scope 2 emissions: Indirect emissions from the electricity, heat or cooling an organisation buys.
- Location-based method: Calculates Scope 2 emissions using the average emission factor of the local grid.
- Market-based method: Calculates Scope 2 emissions using the contracts and certificates an organisation actually holds.
- Residual mix: The grid emission factor left after certified renewable electricity has been removed, so it is not counted twice.
- Provenance: Proof of where a piece of evidence came from and that it is genuine.
- Match test: Checks that the certificates line up with the purchase order, vendor reference and volume.
- Coverage test: Checks that the evidence covers the claimed site, period and volume, and that meters back it up.
- Rule fit: Checks that the evidence meets the rules for the claim, such as technology type and country.
- Evidence score: The share of the claimed volume that passes all five tests.
- Limited assurance: An independent review that checks evidence enough to say nothing appears wrong; lighter than a full audit.
- ISO 14001: The international standard for environmental management systems.
- Human-in-the-loop: A person reviews and approves an AI-supported result before it is used or published.
- GHG Protocol: The most widely used global standard for measuring and reporting greenhouse gas emissions.

## 4. Witty touches (keep them light, never on evidence or verdict details)
- Footer: "No trees were harmed in checking this claim. Some adjectives were."
- 404 page: "This page has been greenwashed out of existence." with a button "Back to the evidence".
- Easter egg: typing "100% green" in the claim field shows a small toast: "Bold. Let's see the receipts."
- Hover on the logo: the check mark briefly glows and a tooltip says "Trust, but verify. Mostly verify."
- Keep wit to microcopy, loading states, empty states and errors. Results, numbers, evidence and AI text stay strictly professional.

## 5. User-friendliness rules
- One primary action per screen; plain English everywhere; no jargon without a <Term> tooltip.
- Keyboard navigable, visible focus rings (neon), WCAG AA contrast, screen-reader labels on all icons.
- Mobile-first layout: tables become stacked cards on small screens; tooltips open on tap.
- Every number shows its unit (MWh, %, tCO2e).
- Skeleton loaders instead of blank screens; toasts for success and errors.

## 6. Data and security rules
- Claim checks go only through VITE_N8N_WEBHOOK_URL. Do not call Odoo, Anthropic or n8n credentials from the browser.
- Use the connected Supabase project only for login and the Review queue (table `claim_checks`). Do NOT create, alter or delete any database tables or policies.
- Never use or ask for a Supabase service role key in the app. Use the anon (publishable) key only.
- Example webhook response fields to render: claim_text, claimant, site, reporting_year, claimed_mwh, verified_mwh, score_pct, verdict, test_results{provenance|match|coverage|no_double_counting|rule_fit: {passed, of}}, line_results[{odoo_po, vendor, vendor_ref, product, mwh, certificates[], certificate_mwh, evidence_files[], tests{...}, verified, verified_mwh, reason}], governance_flags[], ai_summary, ai_recommended_wording, review_status. The response may be an array; use the first item.
- Until the webhook is set, include a "Demo mode" toggle that loads this sample result: score_pct 95.8, verdict "Partly supported", claimed_mwh 1200, verified_mwh 1150; four Sunfield Solar PPA lines (P00002–P00005, 300/300/300/250 MWh) verified; one line P00006, Gulf Green Power Trading FZE, GGP-SPOT-0917, 50 MWh, not verified, reason "No certificate found for this vendor reference".

Before building, show me a short plan of the pages and components, then build page A, B and C first.
