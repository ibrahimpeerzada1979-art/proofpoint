// n8n Code node "Read Claude's answer" (Run Once for All Items).
// Matches each claim to its page, checks it appears word for word, and adds the same risk flags as the app.
const prep = $('Ask Claude for the claims').first().json;
const res = $input.first().json || {};
const pages = prep.pages || [];
let error = prep.error || null, raw = [];
if (!error && !Array.isArray(res.content)) error = 'Claude could not be reached' + (res.error ? ': ' + (res.error.message || JSON.stringify(res.error)) : '.');
if (!error) {
  try {
    const text = (res.content || []).filter(c => c.type === 'text').map(c => c.text).join('') || '';
    const json = JSON.parse((text.match(/\{[\s\S]*\}/) || ['{}'])[0]);
    raw = Array.isArray(json.claims) ? json.claims : [];
  } catch (e) { error = res.error ? 'Claude could not be reached: ' + (res.error.message || res.error) : 'Claude\'s answer could not be read.'; }
}
// Same rules as the ProofPoint app (app/app.js: VAGUE_RE, ABSOLUTE_RE, FUTURE_RE, riskFlags)
const VAGUE_RE = /\b(eco[-\s]?friendly|green(er|est)?|sustainable|clean|planet[-\s]friendly|climate[-\s]positive|carbon[-\s]neutral)\b/i;
const ABSOLUTE_RE = /\b100\s*%|\b(entirely|fully|completely|exclusively)\b|\ball (of )?(our )?(electricity|power|energy)\b/i;
const FUTURE_RE = /\b(by|before)\s+20[3-9]\d\b|\b(will|aims? to|targets?|committed to|commits? to|pledges?|ambition)\b/i;
function riskFlags(t, mwh) {
  const f = [];
  if (VAGUE_RE.test(t)) f.push('vague');
  if (ABSOLUTE_RE.test(t)) f.push('absolute');
  if (!(Number(mwh) > 0) && !/\d/.test(String(t).replace(/\b20\d\d\b/g, ''))) f.push('no_figures');
  if (FUTURE_RE.test(t)) f.push('future_pledge');
  return f;
}
const norm = s => String(s || '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();
const seen = new Set();
const claims = raw.map(c => {
  const n = Number(String(c.page || '').replace(/\D/g, '')) - 1, p = pages[n];
  const claim_text = String(c.claim_text || '').slice(0, 600).trim();
  if (!p || !claim_text) return null;
  const key = p.url + '|' + norm(claim_text); if (seen.has(key)) return null; seen.add(key);
  return { page_url: p.url, page_title: p.title || null, claim_text, claimed_mwh: Number(c.claimed_mwh) > 0 ? Number(c.claimed_mwh) : null,
    reporting_year: Number(c.reporting_year) || null, site: c.site || null, claimant: c.claimant || null,
    risk_flags: riskFlags(claim_text, c.claimed_mwh), verbatim: norm(p.text).includes(norm(claim_text)) };
}).filter(Boolean).slice(0, 40);
return [{ json: { sweep_id: prep.sweep_id, error,
  pages: pages.map(p => ({ sweep_id: prep.sweep_id, url: p.url, title: p.title, http_status: p.http_status, content_text: p.text, content_sha256: p.sha256, copy_kind: 'full_text' })),
  claims } }];
