/* Референс-бэкенд Sproutly. Без зависимостей, Node 18+.
 *   node server/server.js            -> http://localhost:3000
 * Раздаёт сайт (папка выше) и API /api/* (логика в api/_core.js). Данные: Upstash Redis или server/data.json.
 * Можно использовать как есть или переписать на свой стек — главное сохранить контракт из README.md.
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, "..");
const DB_FILE = process.env.DB_FILE || path.join(__dirname, "data.json");
const ORIGIN = process.env.CORS_ORIGIN || "*";

/* Хранилище: Upstash Redis, если заданы ключи (как на Vercel), иначе маленький Redis в памяти с записью в файл. */
const { handle, upstash } = require("../api/_core.js");
function fileRedis() {
  let d = {}; try { d = JSON.parse(fs.readFileSync(DB_FILE, "utf8")); if (d.rooms) d = {}; } catch (e) {}
  let t = null; const save = () => { clearTimeout(t); t = setTimeout(() => fs.writeFile(DB_FILE, JSON.stringify(d), () => {}), 200); };
  const H = k => (d[k] = d[k] && typeof d[k] === "object" ? d[k] : {});
  const ops = {
    INCR: k => { d[k] = Number(d[k] || 0) + 1; return d[k]; },
    EXPIRE: () => 1,
    HSETNX: (k, f, v) => { const h = H(k); if (f in h) return 0; h[f] = String(v); return 1; },
    HSET: (k, ...fv) => { const h = H(k); let n = 0; for (let i = 0; i < fv.length; i += 2) { if (!(fv[i] in h)) n++; h[fv[i]] = String(fv[i + 1]); } return n; },
    HGET: (k, f) => (d[k] && d[k][f] !== undefined ? d[k][f] : null),
    HGETALL: k => Object.entries(d[k] || {}).flat(),
    SCAN: (cur, m, pat) => ["0", Object.keys(d).filter(k => k.startsWith(String(pat).replace("*", "")))],
    HINCRBY: (k, f, n) => { const h = H(k); h[f] = String(Number(h[f] || 0) + Number(n)); return Number(h[f]); }
  };
  const run = ([c, ...a]) => { const r = ops[c](...a); save(); return r; };
  return { redis: async c => run(c), pipe: async cs => cs.map(run) };
}
const store = process.env.KV_REST_API_URL ? upstash(process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN) : fileRedis();

function send(res, code, obj) {
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": ORIGIN,
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
  });
  res.end(JSON.stringify(obj));
}
function body(req) {
  return new Promise(resolve => {
    let s = ""; req.on("data", d => { s += d; if (s.length > 10000) req.destroy(); });
    req.on("end", () => { try { resolve(JSON.parse(s || "{}")); } catch (e) { resolve({}); } });
  });
}

async function api(req, res, url) {
  if (req.method === "OPTIONS") return send(res, 204, {});
  const out = await handle({ method: req.method, path: url.pathname.replace(/^\/api\//, ""), body: req.method === "POST" ? await body(req) : null, ip: req.socket.remoteAddress }, store);
  send(res, out.status, out.json);
}

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon" };
function serveStatic(req, res, url) {
  let p = decodeURIComponent(url.pathname); if (p === "/") p = "/index.html";
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT) || file.startsWith(path.join(ROOT, "server")) || file.startsWith(path.join(ROOT, "api"))) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" }); res.end(data);
  });
}

http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname.startsWith("/api/")) api(req, res, url).catch(() => send(res, 500, { error: "server" }));
  else serveStatic(req, res, url);
}).listen(PORT, () => console.log("Sproutly: http://localhost:" + PORT));
