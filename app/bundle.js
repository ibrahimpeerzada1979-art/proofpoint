/* ProofPoint UI kit: icons, illustrations and behaviours (vanilla JS, no framework). */
(function () {
var ICONS = {"mark":{"d":"Logo mark: a neon tick in a rounded box","b":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><path class=\"pp-a\" d=\"M7.5 12.5l3 3 6-7\" stroke-width=\"2.25\"/>"},"leaf":{"d":"Greenwashing, sustainability claims","b":"<path d=\"M5 19c0-8 5-14 15-15-1 10-7 15-15 15z\"/><path class=\"pp-a\" d=\"M5 19c3-4 6-7 10-10\"/>"},"sparkle":{"d":"Witty microcopy, easter eggs, delight","b":"<path class=\"pp-a\" d=\"M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18\"/>"},"receipt":{"d":"Procurement records, purchase orders (Odoo PO)","b":"<path d=\"M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21z\"/><path d=\"M9 8h6M9 11h6M9 14h2\"/><path class=\"pp-a\" d=\"M12.5 15l1.4 1.4 2.6-3\"/>"},"certificate":{"d":"Certificates, EACs, I-RECs","b":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M7 8h6M7 11h4\"/><circle class=\"pp-a\" cx=\"16.5\" cy=\"12.5\" r=\"2.5\"/><path class=\"pp-a\" d=\"M15 14.7L14.5 20l2-1 2 1-.5-5.3\"/>"},"meter":{"d":"Metered data","b":"<path d=\"M4 17a8 8 0 1 1 16 0z\"/><path d=\"M7 12.5l.8.6M12 9v1M17 12.5l-.8.6\"/><path class=\"pp-a\" d=\"M12 17l4-5\"/><circle class=\"pp-af\" cx=\"12\" cy=\"17\" r=\"1.4\"/>"},"factory":{"d":"Emissions inventory, Scope 1 and 2","b":"<path d=\"M3 20V11l5 3v-3l5 3V8h4v12z\"/><path d=\"M2 20h20M7 17h2M12 17h2\"/><path class=\"pp-a\" d=\"M15 5.5a2 2 0 0 1 3.4-1.4 1.7 1.7 0 1 1 1.4 2.9\"/>"},"auditor":{"d":"Third-party records, auditors, limited assurance","b":"<circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"M15.5 15.5L21 21\"/><path class=\"pp-a\" d=\"M6.8 10.5s1.4-2.3 3.7-2.3 3.7 2.3 3.7 2.3-1.4 2.3-3.7 2.3-3.7-2.3-3.7-2.3z\"/><circle class=\"pp-af\" cx=\"10.5\" cy=\"10.5\" r=\"1\"/>"},"provenance":{"d":"Provenance test: where the evidence came from","b":"<path d=\"M10 10V7a2 2 0 1 1 4 0v3\"/><path d=\"M5 14a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2H5z\"/><path d=\"M6.5 16v2h11v-2\"/><path class=\"pp-a\" d=\"M7 21h10\"/>"},"match":{"d":"Match test: certificates line up with the PO","b":"<path d=\"M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1\"/><path class=\"pp-a\" d=\"M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1\"/>"},"coverage":{"d":"Coverage test: site, period and volume covered","b":"<path class=\"pp-a\" d=\"M3 12a9 9 0 0 1 18 0z\"/><path d=\"M12 12v6a2 2 0 0 1-4 0M12 3v1\"/><path d=\"M5 16v1.5M19 15v1.5M16 19v1.5\"/>"},"only-once":{"d":"No double counting: every MWh counted once","b":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path class=\"pp-a\" d=\"M13 6l-4.5 6.5h3.5l-1 5.5 4.5-6.5H12z\"/>"},"rule-fit":{"d":"Rule fit: technology, country and rules","b":"<path d=\"M4 20V4l16 16z\"/><path d=\"M8 16v-4l4 4z\"/><path class=\"pp-a\" d=\"M4 8h2.5M4 12h2.5M8 20v-2.5M12 20v-2.5\"/>"},"supported":{"d":"Verdict Supported, test passed","b":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8 12.5l2.7 2.7L16 9.5\" stroke-width=\"2.25\"/>"},"partly":{"d":"Verdict Partly supported (half true, half paperwork)","b":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path class=\"pp-f\" d=\"M12 3a9 9 0 0 1 0 18z\"/>"},"not-supported":{"d":"Verdict Not supported, test failed","b":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9l6 6M15 9l-6 6\" stroke-width=\"2.25\"/>"},"warning":{"d":"Governance flags, validation hints, failed rows","b":"<path d=\"M12 3.5L2.5 20h19z\"/><path d=\"M12 10v4.5\"/><circle class=\"pp-f\" cx=\"12\" cy=\"17.3\" r=\"1.1\"/>"},"solar":{"d":"Solar generation, Sunfield-style PPAs","b":"<circle class=\"pp-a\" cx=\"18\" cy=\"5\" r=\"2.2\"/><path class=\"pp-a\" d=\"M18 1.2v.4M22 5h-.4M20.8 2.2l-.3.3\"/><path d=\"M3 18L6 9h11l-3 9z\"/><path d=\"M8.5 9L7 18M13.5 9L12 18M4.5 13.5h11M8 18v3M6 21h4\"/>"},"wind":{"d":"Wind generation","b":"<path d=\"M12 11v10M9 21h6\"/><path d=\"M12 9.5V3c1.6.6 1.9 3.2 0 6.5zM13.3 10.8l5.6 3.2c-1.3 1.1-3.7.1-5.6-3.2zM10.7 10.8l-5.6 3.2c-.3-1.7 1.8-3.3 5.6-3.2z\"/><circle class=\"pp-af\" cx=\"12\" cy=\"10\" r=\"1.4\"/>"},"bolt":{"d":"MWh, electricity volume","b":"<path class=\"pp-a\" d=\"M13 2L4.5 13.5H11L10 22l8.5-11.5H12z\"/>"},"robot":{"d":"AI explanation (the monocle means it is pending review)","b":"<rect x=\"4\" y=\"8\" width=\"16\" height=\"11\" rx=\"3\"/><path d=\"M12 8V5.5M10 16h4\"/><circle class=\"pp-af\" cx=\"12\" cy=\"4.2\" r=\"1.3\"/><circle class=\"pp-f\" cx=\"9\" cy=\"12.5\" r=\"1.3\"/><circle class=\"pp-a\" cx=\"15\" cy=\"12.5\" r=\"2\"/><path class=\"pp-a\" d=\"M16.6 13.8l1.2 3\"/>"},"reviewer":{"d":"Human review, approvals, human-in-the-loop","b":"<circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M3 20a6 6 0 0 1 12 0\"/><circle class=\"pp-a\" cx=\"18\" cy=\"15\" r=\"3.5\"/><path class=\"pp-a\" d=\"M16.5 15l1 1 2-2\"/>"},"parcel":{"d":"Our evidence courier (errors, retries)","b":"<path d=\"M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z\"/><path d=\"M3.5 7.5L12 12l8.5-4.5M12 12v9\"/><path class=\"pp-a\" d=\"M7.8 5.3l8.5 4.5\"/>"},"quote":{"d":"Claim text field","b":"<path d=\"M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-4 3.5V17H6a2 2 0 0 1-2-2z\"/><path class=\"pp-a\" d=\"M8.5 9h7M8.5 12h4\"/>"},"calendar":{"d":"Reporting year field","b":"<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15\" rx=\"2.5\"/><path d=\"M3.5 10h17M8 3v4M16 3v4\"/><circle class=\"pp-af\" cx=\"15.5\" cy=\"15\" r=\"1.4\"/>"},"pin":{"d":"Site field","b":"<path d=\"M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z\"/><circle class=\"pp-a\" cx=\"12\" cy=\"10\" r=\"2.3\"/>"},"building":{"d":"Claimant (organisation) field","b":"<path d=\"M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 10h4a1 1 0 0 1 1 1v10M3 21h18\"/><path class=\"pp-a\" d=\"M8 8h3M8 12h3M8 16h3\"/>"},"globe":{"d":"Country field","b":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18\"/><path class=\"pp-a\" d=\"M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z\"/>"},"arrow-right":{"d":"Primary button trailing icon","b":"<path d=\"M4 12h15M13 6l6 6-6 6\"/>"},"retry":{"d":"Retry","b":"<path d=\"M20 11a8 8 0 1 0-2.3 5.7\"/><path class=\"pp-a\" d=\"M20 4v7h-7\"/>"},"copy":{"d":"Copy safe wording","b":"<rect x=\"8\" y=\"8\" width=\"12\" height=\"12\" rx=\"2.5\"/><path d=\"M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2\"/><path class=\"pp-a\" d=\"M11.5 14l1.8 1.8 3.2-3.6\"/>"},"download":{"d":"Download summary (PDF)","b":"<path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"/><path d=\"M14 3v5h5\"/><path class=\"pp-a\" d=\"M12 11v6M9.5 14.5L12 17l2.5-2.5\"/>"},"share":{"d":"Share link","b":"<circle cx=\"6\" cy=\"12\" r=\"2.5\"/><circle cx=\"18\" cy=\"6\" r=\"2.5\"/><circle class=\"pp-a\" cx=\"18\" cy=\"18\" r=\"2.5\"/><path d=\"M8.3 10.8l7.4-3.6M8.3 13.2l7.4 3.6\"/>"},"info":{"d":"Info, AI label, Term hint","b":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v5.5\"/><circle class=\"pp-af\" cx=\"12\" cy=\"7.8\" r=\"1.2\"/>"},"search":{"d":"Glossary search","b":"<circle cx=\"11\" cy=\"11\" r=\"6.5\"/><path class=\"pp-a\" d=\"M16 16l4.5 4.5\"/>"},"book":{"d":"Glossary","b":"<path d=\"M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z\"/><path d=\"M5 19.5A1.5 1.5 0 0 0 6.5 21H19\"/><path class=\"pp-a\" d=\"M9.5 13l2.5-6 2.5 6M10.4 11h3.2\"/>"},"lock":{"d":"Login, review queue","b":"<rect x=\"5\" y=\"10.5\" width=\"14\" height=\"10\" rx=\"2.5\"/><path d=\"M8 10.5v-3a4 4 0 0 1 8 0v3\"/><circle class=\"pp-af\" cx=\"12\" cy=\"15.5\" r=\"1.5\"/>"},"chevron":{"d":"Expand row, disclosure","b":"<path d=\"M6 9l6 6 6-6\"/>"},"close":{"d":"Dismiss toast, close tooltip","b":"<path d=\"M6 6l12 12M18 6L6 18\"/>"}};
var ILLUSTRATIONS = {"hero-receipts":{"d":"Home hero: a receipt under the magnifier, the sun in shades","b":"<ellipse class=\"pp-p\" cx=\"112\" cy=\"148\" rx=\"84\" ry=\"7\"/><path class=\"pp-p pp-l\" d=\"M56 20h80v112l-10-6-10 6-10-6-10 6-10-6-10 6-10-6-10 6z\"/><path class=\"pp-m\" d=\"M70 40h52M70 52h40M70 64h52M70 76h30\"/><path class=\"pp-l\" d=\"M70 100h22\"/><path class=\"pp-a\" d=\"M106 100h16\"/><circle class=\"pp-k pp-l\" cx=\"150\" cy=\"84\" r=\"30\" stroke-width=\"3\"/><circle class=\"pp-g\" cx=\"150\" cy=\"84\" r=\"30\"/><path class=\"pp-a\" d=\"M137 85l9 9 18-20\" stroke-width=\"5\"/><path class=\"pp-l\" d=\"M172 106l24 24\" stroke-width=\"9\"/><circle class=\"pp-af\" cx=\"198\" cy=\"34\" r=\"15\"/><path class=\"pp-a\" d=\"M198 9v6M198 53v6M173 34h6M217 34h6M180 16l4 4M212 48l4 4M216 16l-4 4M184 48l-4 4\" stroke-width=\"2.5\"/><path class=\"pp-k\" d=\"M187 30h9l-1 6h-7zM200 30h9l-1 6h-7z\"/><path class=\"pp-ks\" d=\"M196 31h4\" stroke-width=\"1.5\"/><path class=\"pp-ks\" d=\"M193 41c2.5 2.5 7.5 2.5 10 0\" stroke-width=\"2\"/>"},"checking-interrogation":{"d":"Checking state: a solar panel under the interrogation lamp","b":"<path class=\"pp-g\" d=\"M104 36L52 146h136L136 36z\"/><ellipse class=\"pp-g\" cx=\"120\" cy=\"146\" rx=\"68\" ry=\"7\"/><path class=\"pp-m\" d=\"M120 0v22\"/><path class=\"pp-p pp-l\" d=\"M98 38a22 16 0 0 1 44 0z\"/><circle class=\"pp-af\" cx=\"120\" cy=\"40\" r=\"4\"/><path class=\"pp-p pp-l\" d=\"M84 74h72l-10 40H74z\"/><path class=\"pp-m\" d=\"M108 74l-6 40M132 74l-6 40M79 94h72\"/><circle class=\"pp-t\" cx=\"101\" cy=\"86\" r=\"5.5\"/><circle class=\"pp-t\" cx=\"125\" cy=\"86\" r=\"5.5\"/><circle class=\"pp-k\" cx=\"103.5\" cy=\"86.5\" r=\"2.4\"/><circle class=\"pp-k\" cx=\"127.5\" cy=\"86.5\" r=\"2.4\"/><path class=\"pp-l\" d=\"M101 103l4-3 4 3 4-3 4 3 4-3\"/><path class=\"pp-af\" d=\"M156 60c-3 5-4 7-4 9a4 4 0 0 0 8 0c0-2-1-4-4-9z\"/><path class=\"pp-l\" d=\"M112 114v20M98 134h28\" stroke-width=\"3\"/><path class=\"pp-m\" d=\"M40 54h10M190 54h10M36 76h8M196 76h8\" stroke-dasharray=\"2 5\"/>"},"error-lost-courier":{"d":"Error state: our evidence courier wandered off the route","b":"<path class=\"pp-m\" stroke-dasharray=\"2 8\" d=\"M20 140c30-20 60 10 90-10s40-40 70-30\"/><path class=\"pp-a\" d=\"M30 30l12 12M42 30l-12 12\" stroke-width=\"3.5\"/><path class=\"pp-p pp-l\" d=\"M96 68l28-14 28 14v32l-28 14-28-14z\"/><path class=\"pp-l\" d=\"M96 68l28 14 28-14M124 82v32\"/><path class=\"pp-a\" d=\"M110 61l28 14\" stroke-width=\"3\"/><path class=\"pp-l\" d=\"M110 107l-6 18h-7M138 107l6 18h7\" stroke-width=\"2.5\"/><circle class=\"pp-t\" cx=\"106\" cy=\"86\" r=\"4.5\"/><circle class=\"pp-t\" cx=\"117\" cy=\"91\" r=\"4.5\"/><circle class=\"pp-k\" cx=\"104.5\" cy=\"85\" r=\"2\"/><circle class=\"pp-k\" cx=\"115.5\" cy=\"90\" r=\"2\"/><circle class=\"pp-p pp-l\" cx=\"186\" cy=\"40\" r=\"20\"/><circle class=\"pp-p pp-l\" cx=\"162\" cy=\"62\" r=\"4\"/><circle class=\"pp-p pp-l\" cx=\"153\" cy=\"71\" r=\"2.5\"/><path class=\"pp-w\" d=\"M180 34a6 6 0 1 1 8 6c-2 1-2 2-2 5\" stroke-width=\"3\"/><circle class=\"pp-wf\" cx=\"186\" cy=\"51\" r=\"2.2\"/>"},"empty-clean":{"d":"Empty review queue: suspiciously clean","b":"<ellipse class=\"pp-p\" cx=\"118\" cy=\"146\" rx=\"84\" ry=\"7\"/><rect class=\"pp-p pp-l\" x=\"66\" y=\"30\" width=\"72\" height=\"104\" rx=\"10\"/><rect class=\"pp-k pp-l\" x=\"88\" y=\"22\" width=\"28\" height=\"14\" rx=\"5\"/><path class=\"pp-a\" d=\"M88 82l12 12 22-26\" stroke-width=\"5\"/><path class=\"pp-l\" d=\"M200 14l-36 102\" stroke-width=\"4\"/><path class=\"pp-wf\" d=\"M154 110l26 9-6 22-34-12z\"/><path class=\"pp-ks\" d=\"M152 124l22 8M148 134l20 7\" stroke-width=\"2\"/><path class=\"pp-a\" d=\"M44 40v18M35 49h18\" stroke-width=\"2.5\"/><path class=\"pp-a\" d=\"M196 64v12M190 70h12\" stroke-width=\"2.5\"/><path class=\"pp-a\" d=\"M46 106v10M41 111h10\" stroke-width=\"2.5\"/>"},"not-found-greenwashed":{"d":"404: this page has been greenwashed out of existence","b":"<ellipse class=\"pp-g\" cx=\"112\" cy=\"148\" rx=\"52\" ry=\"6\"/><rect class=\"pp-p pp-l\" x=\"64\" y=\"24\" width=\"92\" height=\"116\" rx=\"10\"/><path class=\"pp-m\" d=\"M80 98h60M80 110h44M80 122h54\"/><path class=\"pp-af\" d=\"M64 34a10 10 0 0 1 10-10h72a10 10 0 0 1 10 10v30c0 6-8 6-8 0v-8c0-5-7-5-7 0v22c0 7-9 7-9 0V60c0-5-7-5-7 0v10c0 5-7 5-7 0v-6c0-5-8-5-8 0v16c0 8-10 8-10 0V62c0-5-7-5-7 0v4c0 5-7 5-7 0v-4c0-5-7-5-7 0v12c0 7-9 7-9 0H64z\"/><path class=\"pp-af\" d=\"M141 90c-3 5-4 7-4 9a4 4 0 0 0 8 0c0-2-1-4-4-9z\"/><path class=\"pp-af\" d=\"M110 136c-2 4-3 5-3 7a3 3 0 0 0 6 0c0-2-1-3-3-7z\"/><rect class=\"pp-af\" x=\"150\" y=\"8\" width=\"58\" height=\"18\" rx=\"9\"/><path class=\"pp-l\" d=\"M208 17h8v20h-38v12\" stroke-width=\"3\"/><rect class=\"pp-k pp-l\" x=\"172\" y=\"49\" width=\"12\" height=\"36\" rx=\"5\"/>"},"no-access":{"d":"Logged in, but not on the reviewer list yet","b":"<ellipse class=\"pp-p\" cx=\"112\" cy=\"148\" rx=\"84\" ry=\"7\"/><rect class=\"pp-p pp-l\" x=\"58\" y=\"28\" width=\"80\" height=\"108\" rx=\"10\"/><rect class=\"pp-k pp-l\" x=\"82\" y=\"20\" width=\"32\" height=\"14\" rx=\"5\"/><path class=\"pp-m\" d=\"M74 56h48M74 70h40M74 84h48M74 98h30\"/><path class=\"pp-a\" d=\"M142 80V66a15 15 0 0 1 30 0v14\" stroke-width=\"3\"/><rect class=\"pp-p pp-a\" x=\"128\" y=\"80\" width=\"58\" height=\"46\" rx=\"10\" stroke-width=\"3\"/><circle class=\"pp-af\" cx=\"157\" cy=\"98\" r=\"5\"/><path class=\"pp-a\" d=\"M157 102v10\" stroke-width=\"3\"/><g transform=\"rotate(-8 48 113)\"><rect class=\"pp-p pp-w\" x=\"18\" y=\"96\" width=\"60\" height=\"34\" rx=\"6\"/><path class=\"pp-w\" d=\"M28 107h22\"/><path class=\"pp-m\" d=\"M28 119h40\" stroke-dasharray=\"3 4\"/></g>"}};
var GLOSSARY = {
  'Greenwashing': 'Making a product, service or company sound more environmentally friendly than the evidence supports.',
  'Renewable energy claim': 'A public statement that some or all of the electricity used came from renewable sources such as solar or wind.',
  'Energy attribute certificate (EAC)': 'A tradable record proving that 1 MWh of electricity was generated from a specific source, at a specific place and time.',
  'I-REC': 'A widely used international standard for energy attribute certificates, common in markets such as the UAE.',
  'Certificate redemption': 'Permanently cancelling a certificate on behalf of a named user so nobody else can claim the same megawatt-hour.',
  'Double counting': 'Two parties (or two reports) claiming the same renewable megawatt-hour or emissions reduction.',
  'Power purchase agreement (PPA)': 'A long-term contract to buy electricity directly from a specific generator, often a solar or wind farm.',
  'Green tariff': 'An electricity product sold as renewable by a supplier; only credible when backed by certificates.',
  'MWh (megawatt-hour)': 'A unit of energy equal to 1,000 kWh, roughly what 30 UAE homes might use in a few days.',
  'tCO2e': 'Tonnes of carbon dioxide equivalent, a common unit that expresses all greenhouse gases as the amount of CO2 with the same warming effect.',
  'Emission factor': 'The amount of greenhouse gas released per unit of activity, for example kg CO2e per kWh of grid electricity.',
  'Scope 1 emissions': 'Direct emissions from sources an organisation owns or controls, such as diesel burned in its generators.',
  'Scope 2 emissions': 'Indirect emissions from the electricity, heat or cooling an organisation buys.',
  'Location-based method': 'Calculates Scope 2 emissions using the average emission factor of the local grid.',
  'Market-based method': 'Calculates Scope 2 emissions using the contracts and certificates an organisation actually holds.',
  'Residual mix': 'The grid emission factor left after certified renewable electricity has been removed, so it is not counted twice.',
  'Provenance': 'Proof of where a piece of evidence came from and that it is genuine.',
  'Match test': 'Checks that the certificates line up with the purchase order, vendor reference and volume.',
  'Coverage test': 'Checks that the evidence covers the claimed site, period and volume, and that meters back it up.',
  'Rule fit': 'Checks that the evidence meets the rules for the claim, such as technology type and country.',
  'Evidence score': 'The share of the claimed volume that passes all five tests.',
  'Limited assurance': 'An independent review that checks evidence enough to say nothing appears wrong; lighter than a full audit.',
  'ISO 14001': 'The international standard for environmental management systems.',
  'Human-in-the-loop': 'A person reviews and approves an AI-supported result before it is used or published.',
  'GHG Protocol': 'The most widely used global standard for measuring and reporting greenhouse gas emissions.'
};
// Words that should trigger a term inside free text (ai_summary), longest first.
var ALIASES = {
  'energy attribute certificates': 'Energy attribute certificate (EAC)', 'energy attribute certificate': 'Energy attribute certificate (EAC)', 'EACs': 'Energy attribute certificate (EAC)', 'EAC': 'Energy attribute certificate (EAC)',
  'power purchase agreement': 'Power purchase agreement (PPA)', 'PPA': 'Power purchase agreement (PPA)',
  'megawatt-hours': 'MWh (megawatt-hour)', 'MWh': 'MWh (megawatt-hour)', 'I-RECs': 'I-REC', 'redeemed': 'Certificate redemption', 'redemption': 'Certificate redemption',
  'double counting': 'Double counting', 'double-counted': 'Double counting', 'greenwashing': 'Greenwashing', 'renewable energy claim': 'Renewable energy claim',
  'green tariff': 'Green tariff', 'emission factor': 'Emission factor', 'Scope 1': 'Scope 1 emissions', 'Scope 2': 'Scope 2 emissions',
  'location-based': 'Location-based method', 'market-based': 'Market-based method', 'residual mix': 'Residual mix', 'provenance': 'Provenance',
  'match test': 'Match test', 'coverage test': 'Coverage test', 'rule fit': 'Rule fit', 'evidence score': 'Evidence score', 'limited assurance': 'Limited assurance',
  'human-in-the-loop': 'Human-in-the-loop', 'human review': 'Human-in-the-loop', 'GHG Protocol': 'GHG Protocol', 'ISO 14001': 'ISO 14001', 'tCO2e': 'tCO2e'
};
Object.keys(GLOSSARY).forEach(function (k) { if (!ALIASES[k]) ALIASES[k] = k; });

function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function reduced() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }

function icon(name, opts) {
  opts = opts || {}; var i = ICONS[name]; if (!i) return '';
  var s = opts.size || 20, lab = opts.label;
  return '<svg class="pp-icon' + (opts.className ? ' ' + opts.className : '') + '" viewBox="0 0 24 24" width="' + s + '" height="' + s + '"' +
    (lab ? ' role="img" aria-label="' + esc(lab) + '"' : ' aria-hidden="true"') + ' focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + i.b + '</g></svg>';
}
function illustration(name, opts) {
  opts = opts || {}; var i = ILLUSTRATIONS[name]; if (!i) return '';
  return '<svg class="pp-ill" viewBox="0 0 240 160" role="img" aria-label="' + esc(opts.label || i.d) + '"><g fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + i.b + '</g></svg>';
}

// ---- Term tooltips ------------------------------------------------------
var tipSeq = 0, openTip = null;
function closeTip() { if (openTip) { openTip.tip.hidden = true; openTip.el.setAttribute('aria-expanded', 'false'); openTip = null; } }
function showTip(el, tip) {
  if (openTip && openTip.el !== el) closeTip();
  tip.hidden = false; el.setAttribute('aria-expanded', 'true'); openTip = { el: el, tip: tip };
  var r = el.getBoundingClientRect(), w = Math.min(320, window.innerWidth - 16);
  var left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
  tip.style.left = left + 'px'; tip.style.maxWidth = w + 'px';
  var below = r.bottom + 8, h = tip.offsetHeight;
  tip.style.top = (below + h > window.innerHeight - 8 && r.top - h - 8 > 8 ? r.top - h - 8 : below) + 'px';
}
function initTerm(el, glossaryHref) {
  if (el.__pp) return; el.__pp = 1;
  var key = el.getAttribute('data-pp-term'), def = GLOSSARY[key]; if (!def) return;
  var id = 'pp-tip-' + (++tipSeq), tip = document.createElement('div');
  tip.className = 'pp-tooltip'; tip.id = id; tip.setAttribute('role', 'tooltip'); tip.hidden = true;
  var ar = document.documentElement.getAttribute('lang') === 'ar' && window.PP_AR && window.PP_AR.gloss[key];
  tip.innerHTML = '<strong>' + esc(ar ? ar[0] : key) + '</strong><p>' + esc(ar ? ar[1] : def) + '</p><a href="' + esc((glossaryHref || '#glossary') + '-' + key.toLowerCase().replace(/[^a-z0-9]+/g, '-')) + '">' + icon('book', { size: 14 }) + (ar ? 'انظر المسرد' : 'See glossary') + '</a>';
  document.body.appendChild(tip);
  if (!el.hasAttribute('tabindex') && el.tagName !== 'BUTTON') el.tabIndex = 0;
  el.setAttribute('aria-describedby', id); el.setAttribute('aria-expanded', 'false');
  var hideT;
  function show() { clearTimeout(hideT); showTip(el, tip); }
  function hide() { hideT = setTimeout(function () { if (openTip && openTip.el === el) closeTip(); }, 120); }
  el.addEventListener('mouseenter', show); el.addEventListener('mouseleave', hide);
  tip.addEventListener('mouseenter', function () { clearTimeout(hideT); }); tip.addEventListener('mouseleave', hide);
  el.addEventListener('focus', show); el.addEventListener('blur', function (e) { if (!tip.contains(e.relatedTarget)) hide(); });
  el.addEventListener('click', function (e) { e.preventDefault(); (openTip && openTip.el === el) ? closeTip() : show(); });
}
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeTip(); });
document.addEventListener('click', function (e) { if (openTip && !openTip.el.contains(e.target) && !openTip.tip.contains(e.target)) closeTip(); });

function term(text, key) { return '<span class="pp-term" data-pp-term="' + esc(key || ALIASES[text] || text) + '">' + esc(text) + '</span>'; }
// Wrap glossary terms found in plain text (first occurrence of each), returning safe HTML.
function wrapTerms(text) {
  var keys = Object.keys(ALIASES).sort(function (a, b) { return b.length - a.length; });
  var re = new RegExp('\\b(' + keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')\\b', 'gi');
  var seen = {}, out = '', last = 0, m;
  while ((m = re.exec(text))) {
    var hit = keys.filter(function (k) { return k.toLowerCase() === m[0].toLowerCase(); })[0], key = ALIASES[hit];
    out += esc(text.slice(last, m.index));
    out += seen[key] ? esc(m[0]) : term(m[0], key); seen[key] = 1; last = re.lastIndex;
  }
  return out + esc(text.slice(last));
}

// ---- Score dial ---------------------------------------------------------
function dial(el, pct) {
  var R = 52, C = 2 * Math.PI * R;
  el.innerHTML = '<svg viewBox="0 0 128 128" aria-hidden="true"><circle class="pp-dial-track" cx="64" cy="64" r="' + R + '"/><circle class="pp-dial-ring" cx="64" cy="64" r="' + R + '" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '" transform="rotate(-90 64 64)"/></svg><div class="pp-dial-value"><span class="pp-dial-num">0</span><span class="pp-dial-unit">%</span></div><div class="pp-dial-label">Evidence score</div>';
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Evidence score ' + pct + ' percent');
  var ring = el.querySelector('.pp-dial-ring'), num = el.querySelector('.pp-dial-num');
  function set(p) { ring.setAttribute('stroke-dashoffset', C * (1 - p / 100)); num.textContent = (Math.round(p * 10) / 10).toFixed(1); }
  if (reduced()) { set(pct); return; }
  var t0 = null, dur = 1400;
  function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); set(pct * e); if (k < 1) requestAnimationFrame(step); }
  requestAnimationFrame(step);
}

// ---- Toasts ---------------------------------------------------------------
function toast(msg, opts) {
  opts = opts || {}; var host = document.querySelector('.pp-toasts');
  if (!host) { host = document.createElement('div'); host.className = 'pp-toasts'; host.setAttribute('role', 'status'); host.setAttribute('aria-live', 'polite'); document.body.appendChild(host); }
  var tone = opts.tone || 'success', ic = opts.icon || { success: 'supported', error: 'not-supported', fun: 'sparkle', info: 'info' }[tone];
  var t = document.createElement('div'); t.className = 'pp-toast pp-toast--' + tone;
  t.innerHTML = '<span class="pp-toast-icon">' + icon(ic, { size: 20 }) + '</span><span>' + esc(msg) + '</span><button class="pp-iconbtn" aria-label="Dismiss">' + icon('close', { size: 16 }) + '</button>';
  t.querySelector('button').onclick = function () { t.remove(); };
  host.appendChild(t); if (opts.sticky !== true) setTimeout(function () { t.remove(); }, opts.ms || 4000);
  return t;
}

function hydrate(rootEl) {
  rootEl = rootEl || document;
  Array.prototype.forEach.call(rootEl.querySelectorAll('[data-pp-icon]'), function (el) { el.innerHTML = icon(el.getAttribute('data-pp-icon'), { size: +el.getAttribute('data-size') || 20, label: el.getAttribute('data-label') }); });
  Array.prototype.forEach.call(rootEl.querySelectorAll('[data-pp-ill]'), function (el) { el.innerHTML = illustration(el.getAttribute('data-pp-ill'), { label: el.getAttribute('data-label') }); });
  Array.prototype.forEach.call(rootEl.querySelectorAll('[data-pp-term]'), function (el) { initTerm(el); });
  Array.prototype.forEach.call(rootEl.querySelectorAll('[data-pp-dial]'), function (el) { dial(el, +el.getAttribute('data-pp-dial')); });
}

window.ProofPoint = { icons: ICONS, illustrations: ILLUSTRATIONS, glossary: GLOSSARY, icon: icon, illustration: illustration, term: term, wrapTerms: wrapTerms, dial: dial, toast: toast, hydrate: hydrate, reducedMotion: reduced };

})();
