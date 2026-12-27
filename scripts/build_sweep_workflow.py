"""Build n8n/ProofPoint_website_sweep.json from the code in n8n/sweep/.

Run from the repository root:  python3 scripts/build_sweep_workflow.py
"""
import json, os, uuid

ROOT = os.path.join(os.path.dirname(__file__), '..')
CODE = lambda f: open(os.path.join(ROOT, 'n8n', 'sweep', f)).read()
SB = 'https://liblnfylggcylmvnjsxa.supabase.co/rest/v1/'
SB_CRED = {'supabaseApi': {'id': '', 'name': 'Supabase ProofPoint (service role)'}}
AI_CRED = {'httpHeaderAuth': {'id': '', 'name': 'Anthropic API (x-api-key)'}}


def nid(name): return str(uuid.uuid5(uuid.NAMESPACE_URL, 'proofpoint-sweep/' + name))


def http(name, pos, method, url, body=None, prefer=None, cred=SB_CRED, notes='', **extra):
    p = {'method': method, 'url': '=' + url if '{{' in url else url,
         'authentication': 'predefinedCredentialType', 'nodeCredentialType': 'supabaseApi', 'options': {}}
    hdr = [{'name': 'Prefer', 'value': prefer}] if prefer else []
    if cred is AI_CRED:
        p.update({'authentication': 'genericCredentialType', 'genericAuthType': 'httpHeaderAuth'}); p.pop('nodeCredentialType')
        hdr = [{'name': 'anthropic-version', 'value': '2023-06-01'}]
        p['options'] = {'timeout': 180000}
    if hdr: p.update({'sendHeaders': True, 'headerParameters': {'parameters': hdr}})
    if body: p.update({'sendBody': True, 'specifyBody': 'json', 'jsonBody': body})
    n = {'parameters': p, 'id': nid(name), 'name': name, 'type': 'n8n-nodes-base.httpRequest', 'typeVersion': 4.2, 'position': pos, 'credentials': cred, 'notes': notes}
    n.update(extra); return n


def code(name, pos, file, notes=''):
    return {'parameters': {'jsCode': CODE(file)}, 'id': nid(name), 'name': name, 'type': 'n8n-nodes-base.code', 'typeVersion': 2, 'position': pos, 'notes': notes}


nodes = [
    {'parameters': {'rule': {'interval': [{'field': 'minutes', 'minutesInterval': 2}]}}, 'id': nid('Every 2 minutes'), 'name': 'Every 2 minutes',
     'type': 'n8n-nodes-base.scheduleTrigger', 'typeVersion': 1.2, 'position': [0, 300]},
    http('Supabase: next queued crawl', [220, 300], 'GET', SB + 'website_sweeps?status=eq.queued&mode=eq.deep&order=id.asc&limit=1&select=id,start_url,max_pages',
         notes='The oldest deep crawl the app has queued. Nothing queued means nothing runs.'),
    http('Claim it (mark crawling)', [440, 300], 'PATCH', SB + 'website_sweeps?id=eq.{{ $json.id }}&status=eq.queued',
         body="={{ JSON.stringify({ status: 'crawling', started_at: new Date().toISOString() }) }}", prefer='return=representation',
         notes="Marks the sweep 'crawling' and returns it. If another run already took it, nothing comes back and it is skipped."),
    code('Crawl the site', [660, 300], 'crawl_site.js', notes='Stays inside the start folder, obeys robots.txt, pauses between pages, reads up to max_pages pages.'),
    code('Ask Claude for the claims', [880, 300], 'build_claude_request.js'),
    http('Claude: find the claims', [1100, 300], 'POST', 'https://api.anthropic.com/v1/messages', body='={{ JSON.stringify($json.body) }}', cred=AI_CRED,
         notes='Finds the green claims, word for word, page by page. Page text is treated as data only.', onError='continueRegularOutput'),
    code("Read Claude's answer", [1320, 300], 'read_claims.js', notes='Checks each claim appears word for word and adds the risk flags the app uses.'),
    http('Supabase: save page copies', [1540, 300], 'POST', SB + 'sweep_pages', body='={{ JSON.stringify($json.pages) }}', prefer='return=representation',
         notes='The dated copy of every page read, with its SHA-256, for the audit trail.', alwaysOutputData=True),
    code('Link claims to their pages', [1760, 300], 'attach_page_ids.js'),
    http('Supabase: save claims', [1980, 300], 'POST', SB + 'sweep_claims',
         body="={{ JSON.stringify($json.claims.map(c => ({ sweep_id: c.sweep_id, page_id: c.page_id, page_url: c.page_url, page_title: c.page_title, claim_text: c.claim_text, claimed_mwh: c.claimed_mwh, reporting_year: c.reporting_year, site: c.site, claimant: c.claimant, risk_flags: c.risk_flags, verbatim: c.verbatim }))) }}",
         prefer='return=minimal', alwaysOutputData=True),
    http('Supabase: mark done', [2200, 300], 'PATCH', SB + "website_sweeps?id=eq.{{ $('Link claims to their pages').first().json.sweep_id }}",
         body="={{ JSON.stringify({ status: $('Link claims to their pages').first().json.error ? 'failed' : 'done', error: $('Link claims to their pages').first().json.error, pages_read: $('Link claims to their pages').first().json.pages_read, claims_found: $('Link claims to their pages').first().json.claims.length, finished_at: new Date().toISOString() }) }}",
         notes="'done' with the counts, or 'failed' with the reason (robots.txt refused, no pages, Claude unreachable)."),
    {'parameters': {'content': '## ProofPoint: website deep crawl\nThe app queues a crawl in Supabase (website_sweeps). Every 2 minutes this workflow takes the oldest one, crawls the site politely (same folder only, robots.txt obeyed, 0.4 s between pages, up to 50 pages), keeps a dated copy of each page, asks Claude for the green claims word for word, and saves them for the app\'s scorecard.\n\n**Set up:** pick your Supabase account on the five Supabase nodes and your Anthropic account on "Claude: find the claims", then switch the workflow to Active.\n\nTest site: https://ibrahimpeerzada1979-art.github.io/proofpoint/sample-site/index.html (needs GitHub Pages on).',
                    'height': 300, 'width': 520}, 'id': nid('About this workflow'), 'name': 'About this workflow', 'type': 'n8n-nodes-base.stickyNote', 'typeVersion': 1, 'position': [0, 0]},
]
order = ['Every 2 minutes', 'Supabase: next queued crawl', 'Claim it (mark crawling)', 'Crawl the site', 'Ask Claude for the claims', 'Claude: find the claims',
         "Read Claude's answer", 'Supabase: save page copies', 'Link claims to their pages', 'Supabase: save claims', 'Supabase: mark done']
connections = {a: {'main': [[{'node': b, 'type': 'main', 'index': 0}]]} for a, b in zip(order, order[1:])}
wf = {'name': 'ProofPoint: website deep crawl', 'nodes': nodes, 'connections': connections, 'active': False,
      'settings': {'executionOrder': 'v1', 'timezone': 'Asia/Dubai'}, 'pinData': {}}
out = os.path.join(ROOT, 'n8n', 'ProofPoint_website_sweep.json')
json.dump(wf, open(out, 'w'), indent=2, ensure_ascii=False)
print('wrote', out, len(nodes), 'nodes')
