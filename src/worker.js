export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/watchdog/")) {
      const endpoint = url.pathname.slice("/api/watchdog/".length);
      const allowed = new Set(["summary", "websites", "analytics", "incidents"]);
      if (request.method !== "GET" || !allowed.has(endpoint)) {
        return Response.json({ error: "Not found." }, { status: 404, headers: { "Cache-Control": "no-store" } });
      }
      try {
        const upstream = await fetch("https://watchdog.dipeshtimilsina.com.np/api/public/" + endpoint, {
          method: "GET",
          headers: { "Accept": "application/json" },
          signal: AbortSignal.timeout(10000)
        });
        return new Response(upstream.body, {
          status: upstream.status,
          headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
        });
      } catch (error) {
        return Response.json({ error: "Watchdog is temporarily unreachable." }, { status: 502, headers: { "Cache-Control": "no-store" } });
      }
    }
    if (url.pathname === "/api/health") {
      return Response.json({ ok: true, service: "DT Infrastructure Hub", timestamp: new Date().toISOString() }, {
        headers: { "Cache-Control": "no-store" }
      });
    }
    return env.ASSETS.fetch(request);
  }
};