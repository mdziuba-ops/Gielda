// Cloudflare Pages Function: /api/yahoo?url=<adres Yahoo Finance>
// Odpowiednik proxy z gielda_server.py – omija blokadę CORS.
const ALLOWED_HOSTS = new Set(["query1.finance.yahoo.com", "query2.finance.yahoo.com"]);
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const CACHE_SECONDS = 30; // krótki cache na brzegu sieci – oszczędza limit zapytań

const json = (status, obj) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

export async function onRequestGet({ request, waitUntil }) {
  const target = new URL(request.url).searchParams.get("url") || "";
  let t;
  try { t = new URL(target); } catch { return json(400, { error: "Niepoprawny adres" }); }
  if (t.protocol !== "https:" || !ALLOWED_HOSTS.has(t.hostname)) {
    return json(400, { error: "Niedozwolony adres" });
  }

  const cache = caches.default;
  const cacheKey = new Request(request.url, { method: "GET" });
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  try {
    const r = await fetch(t.toString(), { headers: { "User-Agent": UA, "Accept": "application/json" } });
    if (!r.ok) return json(502, { error: "Yahoo HTTP " + r.status });
    const resp = new Response(r.body, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=" + CACHE_SECONDS,
      },
    });
    waitUntil(cache.put(cacheKey, resp.clone()));
    return resp;
  } catch (e) {
    return json(502, { error: String(e) });
  }
}
