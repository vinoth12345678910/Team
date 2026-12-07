// team-app: "Team Board", the project for the small-team tests (owner + developers, branches, forks, approvals, scoped secrets).
// /config shows which settings this deployment has (names and a safe flag, never values), so you can prove that production
// secrets never reach previews or forks.
const http = require('http');
const PORT = Number(process.env.PORT) || 3000;
const VERSION = require('./package.json').version;
const FEATURES = require('./features.json');
const tasks = [{ id: 1, title: 'Ship v' + VERSION, owner: 'team' }];

const PROD_ONLY = ['PROD_DATABASE_URL', 'PROD_PAYMENT_KEY'];     // must exist ONLY in production
const PREVIEW_OK = ['PREVIEW_BANNER', 'FEATURE_FLAGS'];           // may exist in previews
const present = (n) => Object.prototype.hasOwnProperty.call(process.env, n);

http.createServer((req, res) => {
  const json = (c, b) => { res.writeHead(c, { 'content-type': 'application/json' }); res.end(JSON.stringify(b)); };
  if (req.url === '/health') return json(200, { status: 'ok', version: VERSION });
  if (req.url === '/config') {
    return json(200, {
      version: VERSION,
      features: FEATURES,
      banner: process.env.PREVIEW_BANNER || null,
      production_only_present: PROD_ONLY.filter(present),   // in a preview or fork this MUST be []
      preview_ok_present: PREVIEW_OK.filter(present),
    });
  }
  if (req.url === '/api/tasks') return json(200, tasks);
  if (req.url === '/') {
    res.writeHead(200, { 'content-type': 'text/html' });
    return res.end(`<!doctype html><meta charset="utf-8"><title>Team Board</title><body style="font:16px system-ui;max-width:560px;margin:40px auto">
<div style="background:#fff3cd;padding:6px">${process.env.PREVIEW_BANNER ? process.env.PREVIEW_BANNER : 'production'}</div>
<h1>Team Board v${VERSION}</h1><p>Features: ${FEATURES.join(', ')}</p><ul>${tasks.map((t) => `<li>${t.title}</li>`).join('')}</ul></body>`);
  }
  return json(404, { error: 'not found' });
}).listen(PORT, '0.0.0.0', () => console.log(`Team Board v${VERSION} on ${PORT} features=${FEATURES.join(',')}`));
process.on('SIGTERM', () => process.exit(0));
