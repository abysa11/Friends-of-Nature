/* Функция Vercel: все запросы /api/* приходят сюда (rewrite в vercel.json). */
const { handle, upstash } = require("./_core.js");

const db = upstash(process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN);

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  const path = String((req.query && req.query.p) || "");
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "0";
  let out;
  try { out = await handle({ method: req.method, path, body: typeof req.body === "object" ? req.body : null, ip }, db); }
  catch (e) { console.error(e); out = { status: 500, json: { error: "server" } }; }
  res.statusCode = out.status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(out.json));
};
