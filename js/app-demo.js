// Interactive "Atheron EV OS" phone demo (simulated data).
import { CONTACT, waLink } from "./data.js";

const TABS = [
  ["live", "Live", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>'],
  ["cells", "Cells", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="5" height="12" rx="1"/><rect x="10" y="7" width="5" height="12" rx="1"/><rect x="17" y="7" width="4" height="12" rx="1"/><path d="M5 5h1M12 5h1M19 5h0"/></svg>'],
  ["warranty", "Warranty", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>'],
  ["ai", "AI", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/></svg>'],
  ["support", "Support", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/></svg>'],
];

const CELLS = 16; // 51.2V LiFePO4 pack = 16 cells × 3.2V nominal

export function mountPhone(root) {
  if (!root) return null;
  root.innerHTML = `
  <div class="phone" role="group" aria-label="Atheron EV OS app demo">
    <span class="demo-tag">Live demo</span>
    <div class="phone-screen">
      <div class="phone-notch"></div>
      <div class="app-top">
        <div><strong>ATHERON EV OS</strong>51.2V 105Ah PRO</div>
        <span class="bt">Connected</span>
      </div>
      <div class="app-body">
        <section class="app-pane active" data-pane="live">
          <div class="soc">
            <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" stroke="rgba(255,255,255,.08)" stroke-width="10" fill="none"/>
              <circle data-ring cx="60" cy="60" r="52" stroke="#b8e62a" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="80"/></svg>
            <div class="soc-txt"><b data-soc>78</b><span>% charge · <span data-state>Discharging</span></span></div>
          </div>
          <div class="tiles">
            <div class="tile"><span>Voltage</span><b data-v>53.1 V</b></div>
            <div class="tile"><span>Current</span><b data-i>-22.4 A</b></div>
            <div class="tile"><span>Power</span><b data-p>1.19 kW</b></div>
            <div class="tile"><span>Temp</span><b data-t>32 °C</b></div>
          </div>
        </section>
        <section class="app-pane" data-pane="cells">
          <div class="pane-title">Cell voltages <small data-delta>Δ 18 mV · balanced</small></div>
          <div class="cells-grid" data-cells></div>
        </section>
        <section class="app-pane" data-pane="warranty">
          <div class="pane-title">My warranty</div>
          <div class="wcard"><small>ATHERON LITHIUM · PRO</small><div class="wn">60</div><small>MONTHS WARRANTY</small></div>
          <div class="wrow" style="margin-top:10px"><span>Status</span><b style="color:var(--lime)">Active</b></div>
          <div class="wrow"><span>Days left</span><b data-days>1,642</b></div>
          <div class="wrow"><span>Registered with</span><b>Bill details</b></div>
          <div class="wrow"><span>Pack</span><b>51.2V 105Ah LFP</b></div>
        </section>
        <section class="app-pane" data-pane="ai">
          <div class="pane-title">AI Engineer <small>EN · हिन्दी · বাংলা</small></div>
          <div class="chat" data-chat></div>
        </section>
        <section class="app-pane" data-pane="support">
          <div class="pane-title">Support</div>
          <a class="sup-btn" href="${waLink("Hi Atheron, I need help with my battery (sent from website).")}" target="_blank" rel="noopener"><i>⚑</i> Send problem report on WhatsApp</a>
          <a class="sup-btn" href="${CONTACT.phoneHref}"><i>☎</i> Call Atheron support</a>
          <a class="sup-btn" href="mailto:${CONTACT.email}"><i>✉</i> Email ${CONTACT.email}</a>
          <p class="small muted" style="margin-top:10px">Authorized Atheron technicians can also check and set up the BMS from the app.</p>
        </section>
      </div>
      <nav class="app-tabs" role="tablist">
        ${TABS.map(([id, l, svg], i) => `<button role="tab" data-tab="${id}" aria-selected="${i === 0}">${svg}${l}</button>`).join("")}
      </nav>
    </div>
  </div>`;

  const $ = (s) => root.querySelector(s);
  const cellsEl = $("[data-cells]");
  cellsEl.innerHTML = Array.from({ length: CELLS }, (_, i) => `<div class="cellv"><span>C${i + 1}</span><b>3.31</b></div>`).join("");
  const cellEls = [...cellsEl.children];

  let soc = 78, charging = false, t = 0, chatRun = false;
  const tabs = root.querySelectorAll("[data-tab]");
  const select = (id) => {
    tabs.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === id)));
    root.querySelectorAll("[data-pane]").forEach((p) => p.classList.toggle("active", p.dataset.pane === id));
    if (id === "ai") runChat();
  };
  tabs.forEach((b) => b.addEventListener("click", () => select(b.dataset.tab)));

  function tick() {
    t++;
    soc += charging ? 0.35 : -0.08;
    if (soc < 22) charging = true;
    if (soc > 96) charging = false;
    const cellBase = 3.18 + soc / 100 * 0.17;
    let min = 9, max = 0, sum = 0;
    cellEls.forEach((el, i) => {
      const v = cellBase + Math.sin(t * 0.7 + i * 1.7) * 0.006 + (i % 5) * 0.002;
      min = Math.min(min, v); max = Math.max(max, v); sum += v;
      el.querySelector("b").textContent = v.toFixed(3);
      el.style.setProperty("--h", Math.round(soc) + "%");
    });
    const current = charging ? 18 + Math.sin(t * 0.3) * 1.2 : -(20 + Math.sin(t * 0.9) * 6);
    $("[data-soc]").textContent = Math.round(soc);
    $("[data-ring]").setAttribute("stroke-dashoffset", (326.7 * (1 - soc / 100)).toFixed(1));
    $("[data-state]").textContent = charging ? "Charging" : "Discharging";
    $("[data-v]").textContent = sum.toFixed(1) + " V";
    $("[data-i]").textContent = (current > 0 ? "+" : "") + current.toFixed(1) + " A";
    $("[data-p]").textContent = Math.abs(sum * current / 1000).toFixed(2) + " kW";
    $("[data-t]").textContent = (31 + Math.sin(t * 0.05) * 2).toFixed(0) + " °C";
    $("[data-delta]").textContent = `Δ ${Math.round((max - min) * 1000)} mV · balanced`;
  }

  function runChat() {
    if (chatRun) return; chatRun = true;
    const chat = $("[data-chat]");
    const script = [
      ["me", "Range of my e-rickshaw dropped this week. What should I check?"],
      ["ai", "Your pack looks healthy: all 16 cells are balanced and temperature is normal."],
      ["ai", "Check tyre pressure and load, and use a charger that matches your pack voltage. If the drop continues, send a report to Atheron support."],
    ];
    let i = 0;
    const next = () => {
      if (i >= script.length) return;
      const [who, text] = script[i++];
      if (who === "ai") {
        const typing = document.createElement("div");
        typing.className = "msg"; typing.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
        chat.appendChild(typing);
        setTimeout(() => { typing.textContent = text; setTimeout(next, 700); }, 1100);
      } else {
        const m = document.createElement("div"); m.className = "msg me"; m.textContent = text; chat.appendChild(m);
        setTimeout(next, 500);
      }
    };
    next();
  }

  tick();
  let timer = null;
  const io = new IntersectionObserver((es) => {
    if (es[0].isIntersecting) { if (!timer) timer = setInterval(tick, 1000); }
    else { clearInterval(timer); timer = null; }
  });
  io.observe(root);
  return { select };
}
