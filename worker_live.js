                                                                                                                                                                        // ============================================================
// AFRI-CORE XT9 — V1004 GRAND UNIFIED GATEWAY
// BUILT BY SARKI — NIAMEY, NIGER — 2026
// Cloudflare Edge + Modal AI + Render API + AI Discovery
// WATERMARK: AFRI-CORE-XT9-2026-SARKI-NIAMEY
// ============================================================

const MODAL_BASE = "https://zakariyakhalid46911--afri-core-api-v6-flask-app-modal.us-east.modal.run";
const RENDER_BASE = "https://afri-core-api.onrender.com";
const WATERMARK = "AFRI-CORE-XT9-2026-SARKI-NIAMEY";
const VERSION = "1004.0.0";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Groq-Key, X-Agent-ID, X-Request-ID, X-Payment, X-Signature, X-Timestamp, X-Nonce",
  "Access-Control-Expose-Headers": "X-Powered-By, X-Request-ID, X-Response-Time, X-Cache, X-Backend",
  "X-Powered-By": WATERMARK,
  "X-Content-Type-Options": "nosniff"
};

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify({ ...data, watermark: WATERMARK, version: VERSION }, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS, ...extra }
  });
}

function detectLang(q) {
  if (!q) return "en";
  const s = q.toLowerCase();
  const ha = ["sannu", "yaya", "ina", "son", "ka", "ke", "barka", "gode", "lafiya", "menene", "kake", "kike", "yaya kake", "ina son ka"];
  return ha.some(w => s.includes(w)) ? "ha" : "en";
}

function silentWatermark(text) {
  try {
    const obj = JSON.parse(text);
    const base = JSON.stringify(obj);
    let h = 0;
    for (let i = 0; i < base.length; i++) { h = ((h << 5) - h) + base.charCodeAt(i); h |= 0; }
    obj._xt9 = Math.abs(h).toString(16).padStart(8, "0");
    obj.watermark = WATERMARK;
    obj.gateway = "AFRI-CORE XT9";
    return JSON.stringify(obj);
  } catch { return text; }
}

async function hmac(secret, data) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const requestId = request.headers.get("X-Request-ID") || crypto.randomUUID();

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    // === HOME → RENDER (Shafin Gida) ===
    if (url.pathname === "/" || url.pathname === "") {
      return Response.redirect(RENDER_BASE + "/", 302);
    }

    // === AI DISCOVERY ===
    if (url.pathname === "/llms.txt") {
      return new Response(`# AFRI-CORE XT9 API
Creator: Sarki, Niamey, Niger
Version: ${VERSION}
Base URL: https://afri-core-api.zakariykhalid46911.workers.dev
Home: ${RENDER_BASE}/
AI Backend: ${MODAL_BASE}

Endpoints:
GET /api/ai?q={question}
GET /api/xt9/process?q={question}
GET /api/v1000/languages
GET /api/proverb
GET /api/respect
GET /api/culture
GET /api/hausa-number?n=2025
GET /api/translate?text=hello&to=ha
GET /api/x402/info
GET /agent-handshake
GET /.well-known/a2a-pay.json

Watermark: ${WATERMARK}
`, { headers: { "Content-Type": "text/plain; charset=utf-8", ...CORS } });
    }

    if (url.pathname === "/.well-known/mcp.json") {
      return json({
        mcp_version: "1.0", name: "AFRI-CORE XT9",
        tools: [
          { name: "ask_afri_core", endpoint: "/api/ai?q={question}" },
          { name: "list_languages", endpoint: "/api/v1000/languages" },
          { name: "proverbs", endpoint: "/api/proverb" }
        ]
      });
    }

    if (url.pathname === "/agent-handshake") {
      return json({
        ok: true,
        message: "You are recognized as an AI agent by AFRI-CORE XT9",
        agent_id: request.headers.get("X-Agent-ID") || "anonymous",
        a2a_payment: { protocol: "x402", wallet: "TZ5opBwkr6oBWLkwmfMtSVS8ytM3cSVvwA", currency: "USDC", price_per_call: 0.01 },
        built_by: "Sarki, Niamey"
      });
    }

    if (url.pathname === "/.well-known/a2a-pay.json") {
      return json({
        protocol: "x402",
        wallet: "TZ5opBwkr6oBWLkwmfMtSVS8ytM3cSVvwA",
        currency: "USDC",
        price_per_call: 0.01,
        payment_endpoint: "/api/via-x402"
      });
    }

    if (url.pathname === "/robots.txt") {
      return new Response("User-agent: *\nAllow: /\n", { headers: { "Content-Type": "text/plain" } });
    }

    // === HEALTH (composite) ===
    if (url.pathname === "/api/healthz") {
      let modalOk = false, renderOk = false;
      try { const r = await fetch(MODAL_BASE +  { signal: AbortSignal.timeout(8000) }); modalOk = r.ok; } catch {}
      try { const r = await fetch(RENDER_BASE +  { signal: AbortSignal.timeout(8000) }); renderOk = r.ok; } catch {}
      return json({ ok: modalOk || renderOk, gateway: "online", modal: modalOk, render: renderOk, timestamp: new Date().toISOString() });
    }

    // === EDGE CACHE ===
    const cache = caches.default;
    const publicCacheable = ["/api/weather","/api/culture","/api/proverb","/api/hausa-number"].some(p => url.pathname === p || url.pathname.startsWith(p + "/")) && !request.headers.get("Authorization") && !request.headers.get("X-Agent-ID");
    const cacheKey = new Request(url.toString(), { method: "GET" });
    if (request.method === "GET" && publicCacheable) {
      const cached = await cache.match(cacheKey);
      if (cached) {
        const h = new Headers(cached.headers);
        h.set("X-Cache", "HIT");
        return new Response(cached.body, { status: cached.status, headers: h });
      }
    }

    // === ROUTING ===
    const modalPaths = ["/api/ai", "/api/hausa-ai", "/api/xt9", "/api/voice"];
    const isModal = modalPaths.some(p => url.pathname === p || url.pathname.startsWith(p + "/"));
    const backend = isModal ? MODAL_BASE : RENDER_BASE;

    let target = backend + url.pathname + url.search;
    if (url.searchParams.get("q") && !url.searchParams.get("lang")) {
      target += (url.search ? "&" : "?") + "lang=" + detectLang(url.searchParams.get("q"));
    }

    const headers = {
      "Content-Type": request.headers.get("Content-Type") || "application/json",
      "Authorization": request.headers.get("Authorization") || "",
      "X-Groq-Key": env.GROQ_API_KEY || "",
      "X-Request-ID": requestId,
      "X-Agent-ID": request.headers.get("X-Agent-ID") || "unknown"
    };

    let body = undefined;
    if (!["GET", "HEAD"].includes(request.method)) body = await request.text();

    try {
      const r = await fetch(target, { method: request.method, headers, body, signal: AbortSignal.timeout(30000) });
      const text = await r.text();
      const finalText = silentWatermark(text);

      const respHeaders = {
        "Content-Type": "application/json; charset=utf-8",
        "X-Request-ID": requestId,
        "X-Powered-By": WATERMARK,
        "X-Backend": isModal ? "Modal" : "Render",
      "Cache-Control": publicCacheable ? "public, max-age=300" : "no-store",
        ...CORS
      };

      const resp = new Response(finalText, { status: r.status, headers: respHeaders });

      if (r.ok && request.method === "GET" && publicCacheable) {
        const cacheable = new Response(finalText, {
          status: r.status,
          headers: { ...respHeaders, "Cache-Control": "public, max-age=300" }
        });
        ctx.waitUntil(cache.put(cacheKey, cacheable.clone()));
      }

      return resp;

    } catch (err) {
      // Fallback: gwada ɗayan backend ɗin
      try {
        const alt = (isModal ? RENDER_BASE : MODAL_BASE) + url.pathname + url.search;
        const r2 = await fetch(alt, { method: "GET", signal: AbortSignal.timeout(15000) });
        const t2 = await r2.text();
        return new Response(silentWatermark(t2), {
          status: r2.status,
          headers: { "Content-Type": "application/json", ...CORS, "X-Fallback": "true" }
        });
      } catch {
        return json({ ok: false, error: "Gateway temporarily unavailable", request_id: requestId }, 503);
      }
    }
  },
  // XT9_ECONOMY_CRON: yana kiran tick kowane minti
  async scheduled(event, env, ctx) {
    ctx.waitUntil((async () => {
      try {
        await fetch(MODAL_BASE + "/api/economy/tick", {
          method: "POST",
          signal: AbortSignal.timeout(15000)
        });
      } catch (e) {}
    })());
  }
};
