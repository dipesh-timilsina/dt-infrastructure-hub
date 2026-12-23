export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const jsonHeaders = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
    if (url.pathname.startsWith("/api/watchdog/")) {
      const endpoint = url.pathname.slice("/api/watchdog/".length);
      const allowed = new Set(["summary", "websites", "analytics", "incidents"]);
      if (request.method !== "GET" || !allowed.has(endpoint)) return Response.json({ error: "Not found." }, { status: 404, headers: jsonHeaders });
      try {
        const upstream = await fetch("https://watchdog.dipeshtimilsina.com.np/api/public/" + endpoint, { headers: { "Accept": "application/json" }, signal: AbortSignal.timeout(10000) });
        return new Response(upstream.body, { status: upstream.status, headers: jsonHeaders });
      } catch { return Response.json({ error: "Watchdog is temporarily unreachable." }, { status: 502, headers: jsonHeaders }); }
    }
    if (url.pathname === "/api/hub/cloudflare") {
      if (request.method !== "GET") return Response.json({ error: "Not found" }, { status: 404, headers: jsonHeaders });
      if (!env.CLOUDFLARE_API_TOKEN) return Response.json({ connected: false, workers: [], zones: [] }, { headers: jsonHeaders });
      try {
        const headers = { "Authorization": "Bearer " + env.CLOUDFLARE_API_TOKEN };
        const [workersRes, zonesRes] = await Promise.all([
          fetch("https://api.cloudflare.com/client/v4/accounts/6723d9caa1a0010e659952f97cfd88a8/workers/scripts", { headers, signal: AbortSignal.timeout(10000) }),
          fetch("https://api.cloudflare.com/client/v4/zones?per_page=50", { headers, signal: AbortSignal.timeout(10000) })
        ]);
        if (!workersRes.ok || !zonesRes.ok) throw new Error("Cloudflare API authorization failed");
        const [workers, zones] = await Promise.all([workersRes.json(), zonesRes.json()]);
        return Response.json({ connected: true, workers: workers.result || [], zones: zones.result || [] }, { headers: jsonHeaders });
      } catch { return Response.json({ connected: false, error: "Cloudflare API request failed", workers: [], zones: [] }, { status: 502, headers: jsonHeaders }); }
    }
    if (url.pathname === "/api/hub/vercel") {
      if (request.method !== "GET") return Response.json({ error: "Not found" }, { status: 404, headers: jsonHeaders });
      if (!env.VERCEL_TOKEN) return Response.json({ connected: false, deployments: [] }, { headers: jsonHeaders });
      try {
        const response = await fetch("https://api.vercel.com/v6/deployments?limit=12", { headers: { "Authorization": "Bearer " + env.VERCEL_TOKEN }, signal: AbortSignal.timeout(10000) });
        if (!response.ok) throw new Error("Vercel API authorization failed");
        const data = await response.json();
        return Response.json({ connected: true, deployments: (data.deployments || []).map(d => ({ name: d.name, projectName: d.name, state: d.state, target: d.target, created: d.created ? new Date(d.created).toLocaleString("en-US") : "" })) }, { headers: jsonHeaders });
      } catch { return Response.json({ connected: false, error: "Vercel API request failed", deployments: [] }, { status: 502, headers: jsonHeaders }); }
    }
    if (url.pathname === "/api/health") return Response.json({ ok: true, service: "DT Infrastructure Hub", timestamp: new Date().toISOString() }, { headers: jsonHeaders });
    return env.ASSETS.fetch(request);
  }
};