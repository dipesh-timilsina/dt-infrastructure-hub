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