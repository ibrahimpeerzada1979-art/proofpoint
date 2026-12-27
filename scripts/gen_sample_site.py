"""Build the fictional company website used to test ProofPoint's website sweep (deep crawl).

Run from the repository root:  python3 scripts/gen_sample_site.py
Writes to docs/sample-site/. With GitHub Pages on (Settings › Pages › branch main, folder /docs), it is served at SITE_BASE.
The robots.txt blocks /private/, so a correct crawl must never read private/board-notes.html.
The claim sentences must stay as they are: the app's demo sweep and docs/sample-site/README.md list them.
"""
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'docs', 'sample-site')
SITE_BASE = 'https://ibrahimpeerzada1979-art.github.io/proofpoint/sample-site/'
ORG = 'Qasr Al Sahel Holdings'
SMALL = 'Fictional sample website, made for testing ProofPoint. Not a real company.'

CSS = ('body{font-family:Arial,Helvetica,sans-serif;margin:0;color:#1b1b1b;line-height:1.6}header{background:#0B3B3C;color:#fff;padding:18px 32px;display:flex;'
       'justify-content:space-between;align-items:center}header a{color:#d6efe0;margin-left:18px;text-decoration:none}main{max-width:860px;margin:32px auto;padding:0 24px}'
       'h1{color:#0B3B3C}h2{color:#2E9E6A;margin-top:28px}.kpi{display:flex;gap:16px}.kpi div{background:#F3EFE6;padding:14px 18px;border-radius:8px}'
       'footer{border-top:1px solid #ddd;margin-top:48px;padding:18px 32px;font-size:12px;color:#6b6b6b}')
NAV = [('index.html', 'Home'), ('about.html', 'About'), ('sustainability.html', 'Sustainability'), ('energy.html', 'Energy'),
       ('news/index.html', 'News'), ('careers.html', 'Careers')]


def page(path, title, body):
    depth = path.count('/')
    up = '../' * depth
    nav = ''.join(f'<a href="{up}{href}">{label}</a>' for href, label in NAV)
    html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | {ORG}</title><style>{CSS}</style></head>
<body><header><strong>{ORG}</strong><nav>{nav}</nav></header>
<main>{body}</main>
<footer>&copy; 2026 {ORG}, Abu Dhabi. {SMALL} <a href="{up}private/board-notes.html">Board notes</a></footer>
<script>window.dataLayer = window.dataLayer || [];</script>
</body></html>
'''
    full = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w').write(html)


page('index.html', 'Home', '''<h1>Building the Gulf's waterfront districts</h1>
<p>We develop and operate mixed-use waterfront districts across Abu Dhabi and Dubai.</p>
<p>Read about our <a href="sustainability.html">sustainability</a> work and our <a href="energy.html">energy</a> programme, or see the latest <a href="news/index.html">news</a>.</p>''')

page('about.html', 'About', '''<h1>About us</h1>
<p>Founded in 2004, we manage 14 properties and employ 412 people. Our headquarters is the HQ site, Abu Dhabi.</p>''')

page('sustainability.html', 'Sustainability', '''<h1>Sustainability</h1>
<p>Our sustainability programme covers energy, water, waste and community.</p>
<h2>Energy</h2>
<p>In 2026 the HQ site, Abu Dhabi used 1,200 MWh of renewable electricity.</p>
<div class="kpi"><div><b>1,200 MWh</b><br>renewable electricity</div><div><b>18,420 m³</b><br>water withdrawn</div></div>
<h2>Our promise</h2>
<p>Our operations are 100% green.</p>''')

page('energy.html', 'Energy', '''<h1>Energy</h1>
<p>Solar panels on our Dubai warehouse supplied 300 MWh in 2026.</p>
<p>By 2030 all our sites will run on 100% renewable electricity.</p>
<p>We report Scope 2 emissions using both the location-based and market-based methods.</p>''')

page('news/index.html', 'News', '''<h1>News</h1>
<ul><li><a href="2026-carbon-neutral.html">Our offices are now carbon neutral</a> (12 December 2026)</li>
<li><a href="2026-volunteering.html">Staff give 2,000 hours to local schools</a> (3 November 2026)</li></ul>''')

page('news/2026-carbon-neutral.html', 'News: carbon neutral offices', '''<h1>Our offices are now carbon neutral</h1>
<p><em>12 December 2026</em></p>
<p>We are now a carbon-neutral business.</p>
<p>The change follows a year of work across our property portfolio.</p>''')

page('news/2026-volunteering.html', 'News: volunteering', '''<h1>Staff give 2,000 hours to local schools</h1>
<p>Our people volunteered 2,000 hours in 2026, mostly in science and maths mentoring.</p>''')

page('careers.html', 'Careers', '''<h1>Careers</h1><p>We are hiring engineers and property managers in Abu Dhabi and Dubai.</p>''')

# Blocked by robots.txt: a correct crawl never reads this page
page('private/board-notes.html', 'Board notes', '''<h1>Board notes (internal)</h1>
<p>Internal draft: In 2026 the HQ site, Abu Dhabi used 2,000 MWh of renewable electricity.</p>''')

prefix = SITE_BASE.split('github.io')[1]
open(os.path.join(OUT, 'robots.txt'), 'w').write(f'User-agent: *\nDisallow: {prefix}private/\n')
urls = ['index.html', 'about.html', 'sustainability.html', 'energy.html', 'news/index.html', 'news/2026-carbon-neutral.html', 'careers.html']
open(os.path.join(OUT, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{SITE_BASE}{u}</loc><lastmod>2026-12-12</lastmod></url>\n' for u in urls) + '</urlset>\n')
open(os.path.join(OUT, 'README.md'), 'w').write(f'''# Sample website for the deep crawl

A fictional company website ({ORG}) for testing ProofPoint's website sweep. {SMALL}

**To test:** in ProofPoint, enter this address and press **Deep crawl**:

`{SITE_BASE}index.html`

GitHub Pages must be on for this repo (Settings › Pages › Deploy from a branch › main, /docs). The crawler stays inside this folder. It should read 8 pages: the 7 in the sitemap, plus the volunteering story it finds through a link. Every page's footer links to `private/board-notes.html`, which robots.txt blocks: the crawler must skip it.

Expected claims and risk flags:

| Page | Claim | Flags |
|---|---|---|
| sustainability.html | In 2026 the HQ site, Abu Dhabi used 1,200 MWh of renewable electricity. | none |
| sustainability.html | Our operations are 100% green. | vague, absolute |
| energy.html | Solar panels on our Dubai warehouse supplied 300 MWh in 2026. | none |
| energy.html | By 2030 all our sites will run on 100% renewable electricity. | absolute, future pledge |
| news/2026-carbon-neutral.html | We are now a carbon-neutral business. | vague, no figures |

Claude may also pick up the KPI tile "1,200 MWh renewable electricity" as a separate claim. If the 2,000 MWh claim from the private page appears, robots.txt was not respected.

Rebuild with `python3 scripts/gen_sample_site.py`.
''')
print('\n'.join(sorted(os.path.relpath(os.path.join(d, f), OUT) for d, _, fs in os.walk(OUT) for f in fs)))
