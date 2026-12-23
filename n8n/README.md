# n8n workflows

**ProofPoint_claim_check.json**: POST a claim to the webhook; the workflow reads Odoo purchase orders and lines, the Supabase certificate register, meter totals and emissions inventory, runs the five tests, searches the evidence library, asks Claude for a cited explanation (quotes checked word for word), saves the check as *pending human review* and responds with the result.

**ProofPoint_email_reports.json**: every 5 minutes, picks up checks a human has approved whose report is queued, emails a summary with the full HTML report attached (Microsoft Outlook node; swap for Gmail if preferred), and records sent or failed in Supabase.

Credentials to connect after import: Supabase (service role), Odoo, Anthropic API (HTTP header), Microsoft Outlook. Credential IDs are left blank in the files; no secrets are included.
