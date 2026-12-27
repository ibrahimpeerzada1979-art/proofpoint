// n8n Code node "Link claims to their pages" (Run Once for All Items).
// The saved page rows come back with their ids; each claim gets the id of the page it was found on.
const done = $('Read Claude\'s answer').first().json;
const ids = {};
for (const i of $input.all()) if (i.json && i.json.url && i.json.id) ids[i.json.url] = i.json.id;
const claims = (done.claims || []).map(c => ({ ...c, sweep_id: done.sweep_id, page_id: ids[c.page_url] || null }));
return [{ json: { sweep_id: done.sweep_id, error: done.error, pages_read: (done.pages || []).length, claims } }];
