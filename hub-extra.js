
(() => {
  const domains = [
    ["dipeshtimilsina.com.np","DT DIGITAL"],["timilsinadipesh.com.np","Portfolio"],
    ["watchdog.dipeshtimilsina.com.np","Watchdog"],["control.dipeshtimilsina.com.np","Infrastructure Hub"],
    ["cv.dipeshtimilsina.com.np","CreateMyCV"],["bill.dipeshtimilsina.com.np","MyEasyBill"],
    ["buylist.dipeshtimilsina.com.np","BuyList"],["synctext.dipeshtimilsina.com.np","SyncText"]
  ];
  const $ = id => document.getElementById(id);
  const safe = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const reminderKey = "dt-hub-domain-reminders-v1";
  const readReminders = () => { try { return JSON.parse(localStorage.getItem(reminderKey)||"{}"); } catch { return {}; } };
  const saveReminders = value => { try { localStorage.setItem(reminderKey,JSON.stringify(value)); } catch {} };
  const domainGrid = $("domainGrid");
  if (domainGrid) {
    domainGrid.innerHTML = domains.map(([domain,name]) => '<div class="domain-item"><span class="mini-state">WEB</span><div class="domain-main"><b>'+safe(name)+'</b><small>'+safe(domain)+'</small><a href="https://'+safe(domain)+'/" target="_blank" rel="noreferrer">Open website ↗</a></div><span class="mini-state">PROJECT DOMAIN</span></div>').join("");
    $("domainCount").textContent = domains.length+" DOMAINS";
    $("reminderDomain").innerHTML = domains.map(([domain,name])=>'<option value="'+safe(domain)+'">'+safe(name)+'</option>').join("");
  }
  function renderReminders() {
    const list=$("reminderList"); if(!list)return;
    const entries=Object.entries(readReminders()).sort((a,b)=>a[1].localeCompare(b[1]));
    const now=new Date(); now.setHours(0,0,0,0);
    list.innerHTML=entries.length?entries.map(([domain,date])=>{
      const days=Math.ceil((new Date(date+"T00:00:00")-now)/86400000);
      const label=days<0?"Past due":days===0?"Due today":days+" days left";
      const tone=days<31?"warn":"ok";
      return '<div class="reminder-row"><span><b>'+safe(domain)+'</b><br><small>'+safe(date)+'</small></span><span class="mini-state '+tone+'">'+label+'</span><button class="remove-reminder" data-remove="'+safe(domain)+'" aria-label="Remove reminder">Remove</button></div>';
    }).join(""):'<div class="watchdog-empty">No renewal reminders set yet. Add your domain renewal dates above.</div>';
    list.querySelectorAll("[data-remove]").forEach(button=>button.addEventListener("click",()=>{const data=readReminders();delete data[button.dataset.remove];saveReminders(data);renderReminders();renderAlerts();}));
  }
  $("saveReminder")?.addEventListener("click",()=>{
    const domain=$("reminderDomain").value,date=$("reminderDate").value;
    if(!date){$("reminderDate").focus();return;}
    const data=readReminders();data[domain]=date;saveReminders(data);$("reminderDate").value="";renderReminders();renderAlerts();
  });
  function renderAlerts(incidents=[]) {
    const rows=[];
    incidents.slice(0,8).forEach(item=>{
      const title=item.website_name||item.name||item.website?.name||"Website incident";
      const detail=item.message||item.error_message||item.status||"Reported by Watchdog";
      rows.push({tone:"bad",title,detail});
    });
    Object.entries(readReminders()).forEach(([domain,date])=>{
      const days=Math.ceil((new Date(date+"T00:00:00")-new Date(new Date().toDateString()))/86400000);
      if(days<=30) rows.push({tone:days<0?"bad":"warn",title:domain,detail:days<0?"Renewal reminder is past due":days===0?"Renewal reminder is due today":"Renewal in "+days+" days"});
    });
    $("alertCount").textContent=rows.length?rows.length+" ALERTS":"NO ALERTS";
    $("alertList").innerHTML=rows.length?rows.map(r=>'<div class="integration-item"><span class="mini-state '+r.tone+'">'+(r.tone==="bad"?"ATTENTION":"SOON")+'</span><div class="integration-main"><b>'+safe(r.title)+'</b><small>'+safe(r.detail)+'</small></div></div>').join(""):'<div class="watchdog-empty">No active incidents or upcoming renewal reminders.</div>';
  }
  async function loadIntegrations(){
    $("vercelStatus").textContent="Checking optional Vercel connection…";
    $("workerStatus").textContent="Checking optional Cloudflare connection…";
    try{
      const [v,c,i]=await Promise.all([
        fetch("/api/hub/vercel",{cache:"no-store"}),fetch("/api/hub/cloudflare",{cache:"no-store"}),fetch("/api/watchdog/incidents",{cache:"no-store"})
      ]);
      const vd=await v.json(),cd=await c.json(),id=await i.json().catch(()=>[]);
      $("vercelStatus").textContent=vd.connected?"Connected · recent deployments":"Not connected · add VERCEL_TOKEN secret";
      $("vercelDeployments").innerHTML=vd.connected&&vd.deployments?.length?vd.deployments.map(d=>'<div class="integration-item"><span class="mini-state '+(d.state==="READY"?"ok":d.state==="ERROR"?"bad":"warn")+'">'+safe(d.state||"UNKNOWN")+'</span><div class="integration-main"><b>'+safe(d.name||d.projectName||"Deployment")+'</b><small>'+safe(d.target||"Preview")+' · '+safe(d.created||"")+'</small></div></div>').join(""):'<div class="watchdog-empty">'+(vd.connected?"No recent deployments returned.":"Connect Vercel to show live deployment history.")+'</div>';
      $("workerStatus").textContent=cd.connected?"Connected · Cloudflare account resources":"Not connected · add CLOUDFLARE_API_TOKEN secret";
      $("workerList").innerHTML=cd.connected?((cd.workers||[]).length?cd.workers.map(w=>'<div class="integration-item"><span class="mini-state ok">ACTIVE</span><div class="integration-main"><b>'+safe(w.id)+'</b><small>Cloudflare Worker</small></div></div>').join(""):'<div class="watchdog-empty">No Workers returned for this account.</div>'):'<div class="watchdog-empty">Connect Cloudflare to show Workers and zone details.</div>';
      const incidents=Array.isArray(id)?id:(id.incidents||id.data||[]);
      renderAlerts(incidents);
    }catch(e){
      $("vercelStatus").textContent="Integration check unavailable";
      $("workerStatus").textContent="Integration check unavailable";
      $("vercelDeployments").innerHTML='<div class="watchdog-empty">Could not load deployment information.</div>';
      $("workerList").innerHTML='<div class="watchdog-empty">Could not load Cloudflare resources.</div>';
      renderAlerts();
    }
  }
  $("refreshIntegrations")?.addEventListener("click",loadIntegrations);
  renderReminders();renderAlerts();loadIntegrations();
  document.querySelectorAll('.nav-link').forEach(link=>link.addEventListener("click",()=>{
    document.querySelectorAll('.nav-link').forEach(x=>x.classList.remove("active"));link.classList.add("active");
    const labels={overview:"Overview",projects:"My projects",infrastructure:"Infrastructure",tools:"Cloud tools",domains:"Domains",deployments:"Deployments",alerts:"Alerts & reminders"};
    $("pageName").textContent=labels[link.dataset.page]||"Overview";
  }));
})();
