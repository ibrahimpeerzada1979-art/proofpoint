// n8n Code node "Crawl the site" (Run Once for All Items).
// Reads one queued sweep and crawls the website politely:
// - stays inside the start page's folder on the same host
// - obeys robots.txt (the site's own, and any in the folders above the start page)
// - identifies itself, waits between requests, and reads at most max_pages pages
// Output: one item per page read, with its text kept as the dated audit copy.
const sweep = $input.first().json;
const helpers = this.helpers;
const MAX = Math.min(Math.max(Number(sweep.max_pages) || 50, 1), 200);
const UA = 'ProofPoint-sweep/1.0 (+https://github.com/ibrahimpeerzada1979-art/proofpoint)';
const PAUSE_MS = 400, MAX_CHARS = 40000;
const SKIP_EXT = /\.(pdf|jpe?g|png|gif|svg|webp|ico|css|js|json|zip|gz|mp4|mp3|docx?|xlsx?|pptx?|woff2?|ttf|xml|txt)$/i;
const PRIORITY = /sustainab|esg|energy|environment|climate|green|renewable|carbon|net-?zero|solar|report|impact|news|press|about/i;

let start;
try { start = new URL(sweep.start_url); if (!/^https?:$/.test(start.protocol)) throw new Error('not http'); }
catch (e) { return [{ json: { sweep_id: sweep.id, error: 'The start address is not a valid web address.' } }]; }
const scope = start.origin + start.pathname.replace(/[^/]*$/, '');

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url) {
  try {
    const r = await helpers.httpRequest({ url, method: 'GET', returnFullResponse: true, ignoreHttpStatusErrors: true, json: false, timeout: 15000,
      headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8' } });
    const body = typeof r.body === 'string' ? r.body : (r.body == null ? '' : Buffer.isBuffer(r.body) ? r.body.toString('utf8') : JSON.stringify(r.body));
    return { status: r.statusCode || 0, body, type: String((r.headers || {})['content-type'] || '') };
  } catch (e) { return { status: 0, body: '', type: '', error: String(e.message || e) }; }
}

// robots.txt: groups for "proofpoint" win over "*"; the longest matching rule decides; a tie goes to Allow.
function parseRobots(txt) {
  const groups = []; let g = null, lastUA = false; const sitemaps = [];
  for (const raw of String(txt).split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim(); const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/); if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === 'sitemap') { sitemaps.push(v); continue; }
    if (k === 'user-agent') { if (!g || !lastUA) { g = { agents: [], rules: [] }; groups.push(g); } g.agents.push(v.toLowerCase()); lastUA = true; }
    else { lastUA = false; if (g && (k === 'disallow' || k === 'allow')) g.rules.push({ allow: k === 'allow', path: v }); }
  }
  const mine = groups.filter(x => x.agents.some(a => a.includes('proofpoint')));
  const use = mine.length ? mine : groups.filter(x => x.agents.includes('*'));
  return { rules: use.flatMap(x => x.rules).filter(r => r.path), sitemaps };
}
const ruleRx = p => { const end = p.endsWith('$'); const body = (end ? p.slice(0, -1) : p).split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*'); return new RegExp('^' + body + (end ? '$' : '')); };
function allowed(url, rules) {
  const u = new URL(url), path = u.pathname + u.search; let best = null;
  for (const r of rules) if (ruleRx(r.path).test(path) && (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow))) best = r;
  return !best || best.allow;
}

function htmlToText(html) {
  const title = ((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').replace(/\s+/g, ' ').trim();
  let t = html.replace(/<(script|style|noscript|svg|template|iframe)[\s\S]*?<\/\1>/gi, ' ').replace(/<head[\s\S]*?<\/head>/i, ' ')
    .replace(/<(br|hr)\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h[1-6]|tr|section|article|header|footer|blockquote|dd|dt|td|th)>/gi, '\n').replace(/<[^>]+>/g, ' ');
  const ent = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©', reg: '®', trade: '™', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', sup3: '³', sup2: '²' };
  t = t.replace(/&(#x[0-9a-f]+|#\d+|[a-z0-9]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ent[e.toLowerCase()] ?? m));
  t = t.split('\n').map(l => l.replace(/[ \t\u00a0]+/g, ' ').trim()).filter(Boolean).join('\n');
  return { title: decodeTitle(title, ent), text: t.slice(0, MAX_CHARS) };
}
const decodeTitle = (s, ent) => s.replace(/&([a-z]+);/gi, (m, e) => ent[e.toLowerCase()] ?? m);
const links = (html, base) => [...html.matchAll(/<a\b[^>]*?href\s*=\s*["']([^"'#]+)["']/gi)].map(m => { try { return new URL(m[1], base).href; } catch (e) { return null; } }).filter(Boolean);
const inScope = u => { try { const x = new URL(u); return (x.protocol === 'https:' || x.protocol === 'http:') && x.origin === start.origin && x.href.startsWith(scope) && !SKIP_EXT.test(x.pathname); } catch (e) { return false; } };
const clean = u => { const x = new URL(u); x.hash = ''; return x.href; };
let sha = null; try { const c = require('crypto'); sha = s => c.createHash('sha256').update(s, 'utf8').digest('hex'); } catch (e) { sha = () => null; }

// 1. robots.txt
let rules = [], sitemapUrls = [];
// The site's own robots.txt, plus any in the folders above the start page (some sites keep one per section).
const folders = []; for (let pth = start.pathname.replace(/[^/]*$/, ''); pth.length > 1 && folders.length < 8; pth = pth.replace(/[^/]*\/$/, '')) folders.push(start.origin + pth + 'robots.txt');
for (const ru of [...new Set([start.origin + '/robots.txt', ...folders])]) {
  const r = await get(ru);
  if (r.status === 200 && !/<html/i.test(r.body.slice(0, 500))) { const p = parseRobots(r.body); rules = rules.concat(p.rules); sitemapUrls = sitemapUrls.concat(p.sitemaps); }
}
if (!allowed(start.href, rules)) return [{ json: { sweep_id: sweep.id, error: "The site's robots.txt asks crawlers not to read this address, so ProofPoint did not crawl it." } }];

// 2. sitemaps, then the start page and the links it leads to
const queue = [], seen = new Set(), blocked = [];
const push = u => { if (!u || !inScope(u)) return; const c = clean(u); if (seen.has(c)) return; seen.add(c); if (!allowed(c, rules)) { blocked.push(c); return; } queue.push(c); };
push(start.href);
for (const sm of [...new Set([...sitemapUrls, start.origin + '/sitemap.xml', scope + 'sitemap.xml'])]) {
  const r = await get(sm); if (r.status !== 200) continue;
  [...r.body.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].slice(0, 2000).forEach(m => push(m[1].replace(/&amp;/g, '&')));
}
const pages = [];
while (queue.length && pages.length < MAX) {
  queue.sort((a, b) => (PRIORITY.test(b) ? 1 : 0) - (PRIORITY.test(a) ? 1 : 0));
  const url = queue.shift();
  await sleep(PAUSE_MS);
  const r = await get(url);
  if (r.status !== 200 || !(/html|text\/plain/i.test(r.type) || /<html/i.test(r.body.slice(0, 2000)))) { pages.push({ url, http_status: r.status, title: null, text: '', error: r.error || null }); continue; }
  const { title, text } = htmlToText(r.body);
  pages.push({ url, http_status: r.status, title, text });
  links(r.body, url).forEach(push);
}
const read = pages.filter(p => p.text);
if (!read.length) return [{ json: { sweep_id: sweep.id, error: 'No readable pages were found at this address.', blocked } }];
return read.map(p => ({ json: { sweep_id: sweep.id, url: p.url, title: p.title, http_status: p.http_status, text: p.text, sha256: sha(p.text), blocked_by_robots: blocked.length } }));
