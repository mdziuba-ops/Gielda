// Worker: /api/yahoo?url=<adres Yahoo Finance>  (odpowiednik gielda_server.py)
// Wszystko inne obsługują pliki statyczne z katalogu public/.
const ALLOWED_HOSTS = new Set(["query1.finance.yahoo.com", "query2.finance.yahoo.com"]);
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

const json = (status, obj) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

// Stooq: pełna historia indeksów GPW (CSV). Wymaga klucza API ze Stooq (sekret STOOQ_APIKEY).
const STOOQ_SYMBOLS = new Set(["wig20", "mwig40"]);

async function stooq(url, env) {
  const s = (url.searchParams.get("s") || "").toLowerCase();
  if (!STOOQ_SYMBOLS.has(s)) return json(400, { error: "Niedozwolony symbol" });
  if (!env.STOOQ_APIKEY) return json(503, { error: "Brak sekretu STOOQ_APIKEY w Workerze" });
  try {
    const r = await fetch(
      "https://stooq.pl/q/d/l/?s=" + s + "&i=d&apikey=" + encodeURIComponent(env.STOOQ_APIKEY),
      { headers: { "User-Agent": UA }, cf: { cacheTtl: 300, cacheEverything: true } });
    if (!r.ok) return json(502, { error: "Stooq HTTP " + r.status });
    const text = await r.text();
    if (!/^\s*Date,/i.test(text)) return json(502, { error: "Stooq nie zwrócił CSV (klucz API nieważny?)" });
    return new Response(text, {
      status: 200,
      headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (e) {
    return json(502, { error: String(e) });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/stooq" && request.method === "GET") return stooq(url, env);
    if (url.pathname !== "/api/yahoo") return env.ASSETS.fetch(request);
    if (request.method !== "GET") return json(405, { error: "Tylko GET" });

    let t;
    try { t = new URL(url.searchParams.get("url") || ""); }
    catch { return json(400, { error: "Niepoprawny adres" }); }
    if (t.protocol !== "https:" || !ALLOWED_HOSTS.has(t.hostname)) {
      return json(400, { error: "Niedozwolony adres" });
    }

    try {
      const r = await fetch(t.toString(), {
        headers: { "User-Agent": UA, "Accept": "application/json" },
        cf: { cacheTtl: 30, cacheEverything: true },   // krótki cache po stronie Cloudflare
      });
      if (r.status === 404) return json(404, { error: "Yahoo HTTP 404" });   // np. nieistniejący symbol
      if (!r.ok) return json(502, { error: "Yahoo HTTP " + r.status });
      return new Response(r.body, {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
      });
    } catch (e) {
      return json(502, { error: String(e) });
    }
  },
};
