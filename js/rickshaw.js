import { BatteryViewer } from "./battery3d.js";
import { RICKSHAW, waLink } from "./data.js";
import { mountPhone } from "./app-demo.js";

const HOTSPOTS = [
  { id: "enclosure", anchor: "enclosure", outside: true, title: "Heavy-duty enclosure", text: "Built for daily e-rickshaw duty." },
  { id: "sticker", anchor: "sticker", outside: true, title: "Clear rating label", text: "Voltage, capacity, chemistry and warranty at a glance." },
  { id: "cells", anchor: "cells", inside: true, title: "LiFePO₄ cells", text: "Thermally stable, cobalt-free lithium iron phosphate." },
  { id: "bms", anchor: "bms", inside: true, title: "Smart BMS", text: "Protection and cell balancing. Bluetooth-ready for EV OS." },
];

const $ = (id) => document.getElementById(id);
const fromHash = RICKSHAW.findIndex((m) => location.hash === "#" + m.id);
let idx = fromHash >= 0 ? fromHash : 0;
const viewer = new BatteryViewer($("r-viewer"), { spec: RICKSHAW[idx], autoRotate: true, zoom: true, hotspots: HOTSPOTS });

const tabs = $("r-tabs");
tabs.innerHTML = RICKSHAW.map((m, i) => `<button class="model-tab" type="button" data-i="${i}" aria-pressed="${i === idx}">${m.tag !== "Standard" ? `<span class="tag">${m.tag.toUpperCase()}</span>` : ""}<b>${m.v}V ${m.ah}Ah</b><span>${m.kwh.toFixed(2)} kWh${m.warranty ? ` · ${m.warranty} mo` : ""}</span></button>`).join("");
tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) select(+b.dataset.i); });

const cmp = $("r-compare");
cmp.innerHTML = RICKSHAW.map((m, i) => `
  <article class="cmp reveal${m.pro ? " featured" : ""}" data-i="${i}" tabindex="0" role="button" aria-label="View ${m.name} in 3D">
    <span class="cmp-tag">${m.tag.toUpperCase()}</span>
    <div class="cmp-v">${m.v}<small>V</small></div>
    <div class="cmp-ah">${m.ah}Ah · ${m.kwh.toFixed(2)} kWh</div>
    <ul>${["LiFePO₄ chemistry", ...m.features].filter((f, j, a) => a.indexOf(f) === j).map((f) => `<li>${f}</li>`).join("")}</ul>
    <div class="cmp-w"><span class="muted small">Warranty</span><b>${m.warranty ? m.warranty + " months" : "Ask us"}</b></div>
  </article>`).join("");
cmp.querySelectorAll(".cmp").forEach((c) => {
  c.classList.add("in");
  const go = () => { select(+c.dataset.i); $("r-viewer").scrollIntoView({ behavior: "smooth", block: "center" }); };
  c.addEventListener("click", go);
  c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
});

function select(i, opts = {}) {
  idx = i;
  const m = RICKSHAW[i];
  tabs.querySelectorAll("[data-i]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i)));
  $("r-v").textContent = m.v;
  $("r-ah").textContent = m.ah;
  $("r-kwh").textContent = m.kwh.toFixed(m.kwh % 1 && String(m.kwh).split(".")[1].length > 2 ? 3 : 2);
  $("r-w").innerHTML = m.warranty ? `${m.warranty}<small> months</small>` : `Ask us`;
  $("r-feat").textContent = m.features.join(" · ");
  $("r-enquire").href = waLink(`Hi Atheron, please share the price for the ${m.name} e-rickshaw battery.`);
  if (!opts.initial) viewer.setSpec(m);
  history.replaceState(null, "", "#" + m.id);
}

$("t-inside").addEventListener("click", (e) => {
  const on = e.currentTarget.getAttribute("aria-pressed") !== "true";
  e.currentTarget.setAttribute("aria-pressed", String(on));
  viewer.setExplode(on ? 1 : 0);
});
$("t-rotate").addEventListener("click", (e) => {
  const on = e.currentTarget.getAttribute("aria-pressed") !== "true";
  e.currentTarget.setAttribute("aria-pressed", String(on));
  viewer.opts.autoRotate = on;
  if (viewer.controls) viewer.controls.autoRotate = on;
});

select(idx, { initial: true });

// "See it in 3D" links on the photo tiles
window.addEventListener("hashchange", () => {
  const i = RICKSHAW.findIndex((m) => location.hash === "#" + m.id);
  if (i >= 0) { select(i); $("r-viewer").scrollIntoView({ behavior: "smooth", block: "center" }); }
});
mountPhone(document.querySelector("[data-phone]"));
