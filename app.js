const today = document.getElementById("today");
if (today) today.textContent = new Intl.DateTimeFormat("en", { weekday:"short", month:"short", day:"numeric", year:"numeric" }).format(new Date());

const themeToggle = document.getElementById("themeToggle");
themeToggle?.addEventListener("click", () => {
  document.body.classList.toggle("light");
  const light = document.body.classList.contains("light");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? "#f4f6fb" : "#0b1020");
  try { localStorage.setItem("dt-hub-theme", light ? "light" : "dark"); } catch {}
});
try {
  if (localStorage.getItem("dt-hub-theme") === "light") document.body.classList.add("light");
} catch {}

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
menuToggle?.addEventListener("click", () => sidebar?.classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
    const page = link.dataset.page;
    const labels = {overview:"Overview",projects:"My projects",infrastructure:"Infrastructure",tools:"Cloud tools"};
    document.getElementById("pageName").textContent = labels[page] || "Overview";
    sidebar?.classList.remove("open");
  });
});

const watchdogElements = {
  total: document.getElementById("watchdogTotal"),
  online: document.getElementById("watchdogOnline"),
  degraded: document.getElementById("watchdogDegraded"),
  offline: document.getElementById("watchdogOffline"),
  list: document.getElementById("watchdogSiteList"),
  message: document.getElementById("watchdogMessage"),
  connection: document.getElementById("watchdogConnection"),
  updated: document.getElementById("watchdogUpdated")
};
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const formatTime = value => {
  if (!value) return "No check recorded yet";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Last check unavailable" : "Checked " + new Intl.DateTimeFormat(undefined,{hour:"2-digit",minute:"2-digit",day:"numeric",month:"short"}).format(date);
};
async function loadWatchdog() {
  try {
    const [summaryResponse, sitesResponse] = await Promise.all([
      fetch("/api/watchdog/summary", {cache:"no-store"}),
      fetch("/api/watchdog/websites", {cache:"no-store"})
    ]);
    if (!summaryResponse.ok || !sitesResponse.ok) throw new Error("Watchdog API returned an error.");
    const summary = await summaryResponse.json();
    const sites = await sitesResponse.json();
    watchdogElements.total.textContent = summary.total ?? 0;
    watchdogElements.online.textContent = summary.online ?? 0;
    watchdogElements.degraded.textContent = summary.degraded ?? 0;
    watchdogElements.offline.textContent = summary.offline ?? 0;
    watchdogElements.connection.textContent = "CONNECTED";
    watchdogElements.message.textContent = "Live monitoring data is connected. Your websites are checked by Watchdog every 2 minutes.";
    watchdogElements.updated.textContent = "Last refreshed " + new Intl.DateTimeFormat(undefined,{hour:"2-digit",minute:"2-digit",second:"2-digit"}).format(new Date());
    if (!Array.isArray(sites) || !sites.length) {
      watchdogElements.list.innerHTML = '<div class="watchdog-empty">No monitored websites are currently enabled.</div>';
      return;
    }
    watchdogElements.list.innerHTML = sites.map(site => {
      const status = String(site.status || "PENDING").toUpperCase();
      const tone = status === "UP" ? "up" : status === "DEGRADED" ? "degraded" : status === "DOWN" ? "down" : "pending";
      const label = status === "UP" ? "Online" : status === "DEGRADED" ? "Degraded" : status === "DOWN" ? "Offline" : "Pending";
      const response = site.response_time_ms == null ? "—" : Number(site.response_time_ms).toLocaleString() + " ms";
      return '<div class="watchdog-site"><span class="watchdog-indicator '+tone+'"></span><div class="watchdog-site-main"><b>'+escapeHtml(site.name)+'</b><a href="'+escapeHtml(site.url)+'" target="_blank" rel="noreferrer">'+escapeHtml(site.url)+'</a><small>'+escapeHtml(formatTime(site.checked_at))+(site.error_message ? ' · '+escapeHtml(site.error_message) : '')+'</small></div><div class="watchdog-site-meta"><span class="watchdog-status '+tone+'">'+label+'</span><small>'+response+'</small></div></div>';
    }).join("");
  } catch (error) {
    watchdogElements.connection.textContent = "UNAVAILABLE";
    watchdogElements.message.textContent = "Could not retrieve live monitoring data. Watchdog may be temporarily unavailable.";
    watchdogElements.updated.textContent = "Last connection attempt failed";
    watchdogElements.list.innerHTML = '<div class="watchdog-empty">Monitoring data is temporarily unavailable. <button type="button" id="watchdogRetry">Retry</button></div>';
    document.getElementById("watchdogRetry")?.addEventListener("click", loadWatchdog);
  }
}
loadWatchdog();
setInterval(loadWatchdog, 120000);
