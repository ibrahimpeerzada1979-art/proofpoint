# Sample website for the deep crawl

A fictional company website (Qasr Al Sahel Holdings) for testing ProofPoint's website sweep. Fictional sample website, made for testing ProofPoint. Not a real company.

**To test:** in ProofPoint, enter this address and press **Deep crawl**:

`https://ibrahimpeerzada1979-art.github.io/proofpoint/sample-site/index.html`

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
