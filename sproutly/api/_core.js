/* Ядро API Sproutly: одна логика для Vercel (api/handler.js) и локального сервера (server/server.js).
 * Данные лежат в Redis (Upstash). Комната — хеш room:<CODE>, ученики — хеш room:<CODE>:p.
 * Общий счёт растёт атомарно (HINCRBY), поэтому одновременные очки от 30 телефонов не теряются.
 */
const BOARD_MULT = Number(process.env.BOARD_MULT || 8); // очки в режиме доски весят больше
const ROOM_TTL_S = 60 * 60 * 24 * 180; // комната (и лес) живёт полгода с последней активности
const MAX_PLAYERS = 200;
const GAMES = new Set(["sort", "saveforest", "ecosystem", "food", "ocean", "tree", "detective", "city", "tracks", "bees", "truth"]);
const CODE_ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const rand = n => Array.from({ length: n }, () => CODE_ALPHA[Math.random() * CODE_ALPHA.length | 0]).join("");

/* Клиент Upstash REST без зависимостей: redis(["HGET","k","f"]) и pipe([[...],[...]]). */
function upstash(url, token) {
  async function call(path, body) {
    const r = await fetch(url.replace(/\/$/, "") + path, { method: "POST", headers: { Authorization: "Bearer " + token }, body: JSON.stringify(body) });
    const j = await r.json();
    if (!r.ok || j.error) throw new Error("redis: " + (j.error || r.status));
    return j;
  }
  return {
    redis: async cmd => (await call("", cmd)).result,
    pipe: async cmds => (await call("/pipeline", cmds)).map(x => { if (x.error) throw new Error("redis: " + x.error); return x.result; })
  };
}

function flat(arr) { const o = {}; for (let i = 0; i < (arr || []).length; i += 2) o[arr[i]] = arr[i + 1]; return o; }
const pub = (h, players) => ({ code: h.code, group: Number(h.group), mode: h.mode, total: Number(h.total || 0), players: Number(players || 0) });

/* Общие счётчики за всё время (без имён). Первый вызов досчитывает то, что было до счётчиков. */
async function stats({ redis, pipe }) {
  let s = flat(await redis(["HGETALL", "stats"]));
  if (!s.init) {
    const c = { rooms: 0, players: 0, games: 0, points: 0 };
    let cur = "0";
    do {
      const [next, keys] = await redis(["SCAN", cur, "MATCH", "room:*", "COUNT", 500]); cur = String(next);
      for (const k of keys) {
        if (k.endsWith(":p")) {
          for (const v of Object.values(flat(await redis(["HGETALL", k])))) { try { c.games += Object.keys(JSON.parse(v).scores || {}).length; } catch (e) {} }
        } else {
          const h = flat(await redis(["HGETALL", k])); c.rooms++; c.players += Number(h.nplayers) || 0; c.points += Number(h.total) || 0;
        }
      }
    } while (cur !== "0");
    await pipe([["HSET", "stats", "rooms", c.rooms, "players", c.players, "games", c.games, "points", c.points, "init", 1]]);
    s = c;
  }
  return { rooms: Number(s.rooms) || 0, players: Number(s.players) || 0, games: Number(s.games) || 0, points: Number(s.points) || 0 };
}

/* handle({method, path, body, ip}, db) -> {status, json} */
async function handle({ method, path, body, ip }, db) {
  const { redis, pipe } = db;
  const parts = path.split("/").filter(Boolean); // ["rooms", code, action]
  if (parts[0] === "stats" && method === "GET") return { status: 200, json: await stats(db) };
  if (parts[0] !== "rooms") return { status: 404, json: { error: "not_found" } };
  body = body || {};

  if (parts.length === 1 && method === "POST") {
    const [n] = await pipe([["INCR", "rl:" + ip], ["EXPIRE", "rl:" + ip, 60, "NX"]]);
    if (n > 20) return { status: 429, json: { error: "too_many" } };
    const group = Number(body.group);
    if (![0, 1, 2].includes(group)) return { status: 400, json: { error: "bad_group" } };
    const mode = body.mode === "board" ? "board" : "phones";
    for (let i = 0; i < 10; i++) {
      const code = rand(5), key = "room:" + code;
      if (await redis(["HSETNX", key, "code", code]) !== 1) continue; // код занят — берём другой
      await pipe([["HSET", key, "group", group, "mode", mode, "total", 0, "created", Date.now(), "nplayers", 0], ["EXPIRE", key, ROOM_TTL_S], ["HINCRBY", "stats", "rooms", 1]]);
      return { status: 200, json: pub({ code, group, mode, total: 0 }, 0) };
    }
    return { status: 500, json: { error: "server" } };
  }

  const code = String(parts[1] || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  const key = "room:" + code, pkey = key + ":p";
  const h = flat(await redis(["HGETALL", key]));
  if (!h.code) return { status: 404, json: { error: "room_not_found" } };
  const touch = [["EXPIRE", key, ROOM_TTL_S], ["EXPIRE", pkey, ROOM_TTL_S]];

  if (parts.length === 2 && method === "GET") return { status: 200, json: pub(h, h.nplayers) };

  if (parts[2] === "join" && method === "POST") {
    const name = String(body.name || "").trim().slice(0, 24);
    if (!name) return { status: 400, json: { error: "bad_name" } };
    const n = await redis(["HINCRBY", key, "nplayers", 1]);
    if (n > MAX_PLAYERS) { await redis(["HINCRBY", key, "nplayers", -1]); return { status: 400, json: { error: "room_full" } }; }
    const id = "p" + rand(8);
    await pipe([["HSET", pkey, id, JSON.stringify({ name, scores: {} })], ...touch, ["HINCRBY", "stats", "players", 1]]);
    return { status: 200, json: { playerId: id, group: Number(h.group), mode: h.mode } };
  }

  if (parts[2] === "score" && method === "POST") {
    const score = Number(body.score);
    if (!GAMES.has(body.game) || !isFinite(score) || score < 0 || score > 1e5) return { status: 400, json: { error: "bad_request" } };
    const raw = body.playerId ? await redis(["HGET", pkey, String(body.playerId)]) : null;
    if (!raw && h.mode !== "board") return { status: 400, json: { error: "bad_player" } }; // на телефонах нужен ученик
    const gained = Math.round(score * (h.mode === "board" ? BOARD_MULT : 1));
    const cmds = [["HINCRBY", key, "total", gained], ...touch, ["HINCRBY", "stats", "games", 1], ["HINCRBY", "stats", "points", gained]];
    if (raw) {
      const p = JSON.parse(raw); p.scores[body.game] = Math.max(p.scores[body.game] || 0, Math.round(score));
      cmds.push(["HSET", pkey, String(body.playerId), JSON.stringify(p)]);
    }
    const [total] = await pipe(cmds);
    return { status: 200, json: { ok: true, gained, total: Number(total) } };
  }

  return { status: 404, json: { error: "not_found" } };
}

module.exports = { handle, upstash };
