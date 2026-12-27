// ProofPoint test suite. Run from the repository root:  node tests/run_tests.js
// No dependencies. Checks the scoring logic in both the app and the n8n workflow,
// the word-for-word quote check, citation renumbering, and the report-email builder.
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
let failed = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) failed++; };

const app = read('app/app.js');
const slice = (start, end) => { const i = app.indexOf(start); return app.slice(i, app.indexOf(end, i)); };
const live = JSON.parse(read('tests/fixture_live_odoo_supabase.json'));
const claim = { claim_text: '1,200 MWh of renewable electricity at HQ in 2026', claimed_mwh: 1200, reporting_year: 2026, site: 'HQ site, Abu Dhabi', claimant: 'ProofPoint', country: 'United Arab Emirates' };

// 1. App scoring (the same code the claude.ai app runs)
const ctx = { fmt: (n, d = 0) => Number(n).toLocaleString('en-US', { maximumFractionDigits: d }), D: live, claim, out: null };
vm.createContext(ctx);
vm.runInContext(slice('const TESTS', '];\n') + '];\n' + slice('// Wording checks: keyword', '\nasync function') + '\nout = runTests(claim, D.orders, D.lines, D.certs, D.meterQ, D.inv);', ctx);
const r = ctx.out;
ok(r.verdict === 'Partly supported', 'app: verdict is Partly supported');
ok(Number(r.score_pct) === 95.8, 'app: score is 95.8%');
ok(Number(r.verified_mwh) === 1150, 'app: 1,150 MWh verified');
ok(r.line_results.some(l => l.odoo_po === 'P00006' && !l.verified), 'app: P00006 (green tariff, no certificate) fails');

// 1b. The four scoring fixes: score cap, wording checks, demo mode recalculates (the guide's test table)
{
  const c3 = { fmt: ctx.fmt, LANG: 'en', out: null };
  vm.createContext(c3);
  vm.runInContext('const DEMO_CLAIM = ' + JSON.stringify({ claim_text: '1,200 MWh of renewable electricity at HQ in 2026', claimed_mwh: '1200', reporting_year: '2026', site: 'HQ site, Abu Dhabi', claimant: 'ProofPoint', country: 'United Arab Emirates' }) + ';\nconst DEMO_SUMMARY_EN = "s"; const DEMO_SOURCES = [];\n'
    + slice('const TESTS', '];\n') + '];\n' + slice('// Wording checks: keyword', '\nasync function') + '\n' + slice('// Sample records shaped like', '\n// ----------') + '\nout = (x) => demoResult({ ...DEMO_CLAIM, ...x });', c3);
  const demo = c3.out;
  const cases = [
    [{}, 95.8, 'Partly supported', 'nothing changed'],
    [{ claimed_mwh: '100' }, 100, 'Partly supported', 'MWh = 100 (capped, mismatch)'],
    [{ claimed_mwh: '5000' }, 23, 'Not supported', 'MWh = 5000'],
    [{ claim_text: 'Our Abu Dhabi office ran on 100% renewable electricity in 2026.' }, 95.8, 'Not supported', '100% renewable wording'],
    [{ claim_text: '100% green' }, 95.8, 'Not supported', '"100% green"'],
    [{ reporting_year: '2025' }, 0, 'Not supported', 'year 2025']
  ];
  for (const [x, score, verdict, label] of cases) { const d = demo(x); ok(Number(d.score_pct) === score && d.verdict === verdict, `demo: ${label} gives ${score}%, ${verdict} (got ${d.score_pct}%, ${d.verdict})`); }
  ok(demo({ claimed_mwh: '100' }).governance_flags.some(f => f.code === 'mismatch'), 'demo: MWh = 100 raises the mismatch warning');
  ok(demo({}).ai_summary === 's' && demo({ claimed_mwh: '900' }).ai_summary === null, 'demo: the written AI summary only shows for the untouched sample');
}

// 1c. Website sweep: the app and the n8n crawler flag claims the same way, and claims are matched to their pages
{
  const appFlags = (() => { const c = {}; vm.createContext(c); vm.runInContext(slice('// Wording checks: keyword', 'const FLAG_AR') + slice('const FUTURE_RE', 'const FLAG_NAME') + '\nthis.f = riskFlags;', c); return c.f; })();
  const code = read('n8n/sweep/read_claims.js');
  const pages = [{ url: 'https://x.example/a', title: 'A', text: 'Our operations are 100% green. In 2026 the HQ site used 1,200 MWh of renewable electricity.' }];
  const claude = { content: [{ type: 'text', text: JSON.stringify({ claims: [
    { page: 'P1', claim_text: 'Our operations are 100% green.' }, { page: 'P1', claim_text: 'In 2026 the HQ site used 1,200 MWh of renewable electricity.', claimed_mwh: 1200 },
    { page: 'P1', claim_text: 'We are now a carbon-neutral business.' }, { page: 'P7', claim_text: 'No such page' }, { page: 'P1', claim_text: 'Our operations are 100% green.' }] }) }] };
  const out = new Function('$input', '$', code)({ first: () => ({ json: claude }) }, () => ({ first: () => ({ json: { sweep_id: 1, pages } }) }))[0].json;
  ok(out.claims.length === 3, 'sweep: duplicate and unknown-page claims dropped (3 kept)');
  ok(out.claims[0].verbatim && out.claims[1].verbatim && !out.claims[2].verbatim, 'sweep: word-for-word check marks the invented claim');
  const samples = ['Our operations are 100% green.', 'By 2030 all our sites will run on 100% renewable electricity.', 'We are now a carbon-neutral business.', 'In 2026 the HQ site used 1,200 MWh of renewable electricity.'];
  ok(samples.every(s => JSON.stringify(appFlags(s, null)) === JSON.stringify(out.claims.length && new Function('$input', '$', code.replace(/return \[\{ json: \{ sweep_id[\s\S]*$/, 'return riskFlags;'))({ first: () => ({ json: claude }) }, () => ({ first: () => ({ json: { sweep_id: 1, pages } }) }))(s, null))),
    'sweep: app and n8n give the same risk flags');
  const bad = new Function('$input', '$', code)({ first: () => ({ json: { error: { message: 'timeout' } } }) }, () => ({ first: () => ({ json: { sweep_id: 1, pages } }) }))[0].json;
  ok(/could not be reached/.test(bad.error || '') && !bad.claims.length, 'sweep: a failed Claude call is reported, not saved as "no claims"');
}

// 1d. Test companies: each scores as designed, gets a plain-words reason, and n8n agrees with the app
{
  const c4 = { fmt: ctx.fmt, LANG: 'en', out: null, recs: null };
  vm.createContext(c4);
  vm.runInContext('const DEMO_CLAIM = ' + JSON.stringify({ claim_text: '1,200 MWh of renewable electricity at HQ in 2026', claimed_mwh: '1200', reporting_year: '2026', site: 'HQ site, Abu Dhabi', claimant: 'ProofPoint', country: 'United Arab Emirates' }) + ';\nconst DEMO_SUMMARY_EN = "s"; const DEMO_SOURCES = [];\n'
    + slice('const TESTS', '];\n') + '];\n' + slice('// Wording checks: keyword', '\nasync function') + '\n' + slice('// Sample records shaped like', '\n// ----------') + '\nout = (x) => demoResult({ ...DEMO_CLAIM, ...x }); recs = demoRecords();', c4);
  const D = JSON.parse(read('data/sample_companies.json'));
  const expect = { '21': [100, 'Supported', null], '22': [90, 'Partly supported', 'no_cert'], '23': [75, 'Not supported', 'no_cert'], '24': [50, 'Not supported', 'rule_fit'],
    '25': [40, 'Not supported', 'not_redeemed'], '26': [33.3, 'Not supported', 'match'], '18': [0, 'Not supported', 'beneficiary'] };
  const wf2 = JSON.parse(read('n8n/ProofPoint_claim_check.json')), rft = wf2.nodes.find(n => n.name === 'Run five tests').parameters.jsCode, R = c4.recs;
  for (const co of D.companies) {
    const x = { claim_text: co.claim, claimant: co.name, site: co.site, claimed_mwh: String(co.claimed_mwh) }, r2 = c4.out(x), [score, verdict, why] = expect[co.key];
    ok(Number(r2.score_pct) === score && r2.verdict === verdict && (why ? r2.diagnosis.some(d => d.code === why) : !r2.diagnosis.length), `company ${co.key} ${co.name}: ${score}%, ${verdict}${why ? ', reason ' + why : ''}`);
    const m = { 'Claim in (webhook)': [{ body: { ...x, reporting_year: 2026, country: 'United Arab Emirates' } }], 'Odoo: purchase orders': R.orders, 'Odoo: order lines': R.lines, 'Supabase: certificates': R.certs, 'Supabase: meter totals': R.meter, 'Supabase: emissions inventory': [] };
    const n2 = new Function('$', rft)(nm => ({ all: () => m[nm].map(j => ({ json: j })), first: () => ({ json: m[nm][0] }) }))[0].json;
    ok(Number(n2.score_pct) === score && JSON.stringify(n2.diagnosis.map(d => d.text)) === JSON.stringify(r2.diagnosis.map(d => d.text)), `n8n agrees for ${co.name}`);
  }
  const pp = c4.out({ site: 'HQ, Abu Dhabi' });
  ok(Number(pp.score_pct) === 95.8, 'site wording "HQ, Abu Dhabi" matches "HQ site, Abu Dhabi"');
  ok(Number(c4.out({ claimant: 'Marawah Pearl Trading' }).score_pct) === 0, 'the ProofPoint claim made by another company scores 0%');
}

// 2. n8n scoring (the "Run five tests" Code node)
const wf = JSON.parse(read('n8n/ProofPoint_claim_check.json'));
const node = name => wf.nodes.find(n => n.name === name);
const fx = JSON.parse(read('tests/fixture_supabase.json'));
const map = { 'Claim in (webhook)': [{ body: {} }], 'Odoo: purchase orders': live.orders, 'Odoo: order lines': fx.lines,
  'Supabase: certificates': fx.certs, 'Supabase: meter totals': fx.meter, 'Supabase: emissions inventory': fx.inv };
const $ = n => ({ all: () => map[n].map(j => ({ json: j })), first: () => ({ json: map[n][0] }) });
const n8n = new Function('$', node('Run five tests').parameters.jsCode)($)[0].json;
ok(n8n.verdict === r.verdict && Number(n8n.score_pct) === Number(r.score_pct), 'n8n: same verdict and score as the app (' + n8n.score_pct + '%)');

// 3. Quote check and citation renumbering (app explain step)
const ctx2 = { LANG: 'en', console, sample: { json: async () => ({ summary: 'Gap on P00006 [S3]. Certificates redeemed [S1]. Invented [S2].', recommended_wording: 'w',
  sources: [{ id: 'S1', quote: 'cannot be transferred or claimed again' }, { id: 'S2', quote: 'all electricity is green' }, { id: 'S3', quote: 'is not supported by redeemed energy attribute certificates' }] }) } };
vm.createContext(ctx2);
vm.runInContext(slice('const norm =', 'async function save') + `
const P = [{ id: 'S1', doc_id: 'CERT', title: 't', section: 's', source_file: 'f', content: 'Redeemed certificates are cancelled in the registry and cannot be transferred or claimed again.' },
           { id: 'S2', doc_id: 'X', title: 't', section: 's', source_file: 'f', content: 'Unrelated passage.' },
           { id: 'S3', doc_id: 'LA', title: 't', section: 's', source_file: 'f', content: 'Purchase order P00006 is not supported by redeemed energy attribute certificates.' }];
result = explain({}, P);`, ctx2);
ctx2.result.then(x => {
  ok(x.sources.length === 2, 'quote check: invented quote dropped, real ones kept');
  ok(x.summary === 'Gap on P00006 [S1]. Certificates redeemed [S2]. Invented.', 'citations renumbered in reading order, unverified marker removed: "' + x.summary + '"');
  ok(x.sources[0].doc_id === 'LA' && x.sources[1].doc_id === 'CERT', 'sources follow the new numbering');

  // 4. Report email builder (n8n "Build email + report" node)
  const ewf = JSON.parse(read('n8n/ProofPoint_email_reports.json'));
  const code = ewf.nodes.find(n => n.name === 'Build email + report').parameters.jsCode;
  const row = { ...r, id: 4, review_status: 'approved', reviewer: 'A Reviewer', reviewed_at: '2026-12-21T16:18:21Z', ai_sources: [], claim_attachments: [],
    email_to: ['ESG@example.com', 'esg@example.com', 'comms@example.ae'], reviewer_email: 'reviewer@example.com', email_sent_to: ['comms@example.ae'] };
  const e = new Function('$json', 'Buffer', code)(row, Buffer).json;
  ok(e.to === 'esg@example.com, reviewer@example.com', 'email: duplicates merged, already-sent address skipped, reviewer copied');
  const e2 = new Function('$json', 'Buffer', code)({ ...row, email_sent_to: ['esg@example.com', 'comms@example.ae', 'reviewer@example.com'] }, Buffer).json;
  ok(e2.skip === true, 'email: nothing is resent when everyone already has it');

  console.log(failed ? `\n${failed} test(s) failed` : '\nAll tests passed');
  process.exit(failed ? 1 : 0);
});
