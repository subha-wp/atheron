import { BatteryViewer } from "./battery3d.js";
import { SCOOTER, PROTECTIONS, waLink } from "./data.js";

const HOTSPOTS = [
  { id: "enclosure", anchor: "enclosure", outside: true, title: "Rugged enclosure", text: "Built for real-world rides and conditions." },
  { id: "sticker", anchor: "sticker", outside: true, title: "36-month warranty", text: "Maintenance-free. No water topping." },
  { id: "cells", anchor: "cells", inside: true, title: "LiFePO₄ cells", text: "Prismatic / cylindrical LFP cells (as per production)." },
  { id: "bms", anchor: "bms", inside: true, title: "Smart BMS", text: "OVP · UVP · OCP · SCP · OTP + cell balancing." },
];

const $ = (id) => document.getElementById(id);
const fromHash = SCOOTER.findIndex((m) => location.hash === "#" + m.id);
let idx = fromHash >= 0 ? fromHash : 0;

const viewer = new BatteryViewer($("l2-viewer"), { spec: SCOOTER[idx], autoRotate: true, zoom: true, hotspots: HOTSPOTS });

// Model tabs
const tabs = $("l2-tabs");
tabs.innerHTML = SCOOTER.map((m, i) => `<button class="model-tab" type="button" data-i="${i}" aria-pressed="${i === idx}"><b>${m.v}V ${m.ah}Ah</b><span>${m.kwh.toFixed(2)} kWh · ${m.range[0]}–${m.range[1]} km</span></button>`).join("");
tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) select(+b.dataset.i); });

function select(i, opts = {}) {
  const prevShape = SCOOTER[idx].shape;
  idx = i;
  const m = SCOOTER[i];
  tabs.querySelectorAll("[data-i]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i)));
  $("s-v").textContent = m.v;
  $("s-ah").textContent = m.ah;
  $("s-kwh").textContent = m.kwh.toFixed(2);
  $("s-range").textContent = `${m.range[0]}–${m.range[1]}`;
  $("s-dim").textContent = m.dimText;
  $("l2-enquire").href = waLink(`Hi Atheron, I'm interested in the ${m.name} e-scooter battery.`);
  if (!opts.initial) viewer.setSpec(m);
  history.replaceState(null, "", "#" + m.id);
  document.querySelectorAll("#spec-table [data-col]").forEach((c) => c.classList.toggle("hl", +c.dataset.col === i));
}

// Toggles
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

// Spec table
const rows = [
  ["Battery voltage (V)", (m) => m.v],
  ["Battery capacity (Ah)", (m) => m.ah],
  ["Nominal energy (kWh)", (m) => m.kwh.toFixed(2)],
  ["Approx. range (km)*", (m) => `${m.range[0]}–${m.range[1]}<span class="mini-bar"><i style="left:${m.range[0] / 1.5}%;width:${(m.range[1] - m.range[0]) / 1.5}%"></i></span>`],
  ["Chemistry", "LiFePO₄ (Lithium Iron Phosphate)"],
  ["Cell type", "LiFePO₄ prismatic / cylindrical (as per production)"],
  ["BMS type", "Smart BMS with multi-level protection"],
  ["BMS protections", "OVP · UVP · OCP · SCP · OTP"],
  ["Cell balancing", "Yes"],
  ["Battery dimension (mm)", (m) => m.dimText],
  ["Charge / discharge interface", "As per vehicle configuration"],
  ["Operating temp. (charge)", "0 °C to 45 °C"],
  ["Operating temp. (discharge)", "−10 °C to 55 °C"],
  ["Storage temp.", "−20 °C to 45 °C"],
  ["Warranty", "36 months"],
  ["Application", "Electric scooters (L2)"],
  ["Made in", "India"],
];
const table = $("spec-table");
let html = `<thead><tr><th scope="col">Model</th>${SCOOTER.map((m, i) => `<th scope="col" data-col="${i}" tabindex="0">AT L2 ${m.v}V<br>${m.ah}Ah</th>`).join("")}</tr></thead><tbody>`;
rows.forEach(([label, val]) => {
  html += `<tr><th scope="row">${label}</th>`;
  if (typeof val === "function") html += SCOOTER.map((m, i) => `<td data-col="${i}">${val(m)}</td>`).join("");
  else html += `<td class="span" colspan="${SCOOTER.length}">${val}</td>`;
  html += "</tr>";
});
table.innerHTML = html + "</tbody>";
table.querySelectorAll("thead [data-col]").forEach((th) => {
  const go = () => { select(+th.dataset.col); $("l2-viewer").scrollIntoView({ behavior: "smooth", block: "center" }); };
  th.addEventListener("click", go);
  th.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
});

// Protections
const keys = $("prot-keys");
keys.innerHTML = PROTECTIONS.map((p, i) => `<button class="prot-key" type="button" data-i="${i}" aria-pressed="${i === 0}"><b>${p.k}</b><span>${p.t}</span></button>`).join("");
const showProt = (i) => {
  const p = PROTECTIONS[i];
  keys.querySelectorAll("[data-i]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i)));
  $("prot-k").textContent = p.k; $("prot-t").textContent = p.t; $("prot-d").textContent = p.d;
};
keys.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) { showProt(+b.dataset.i); clearInterval(protTimer); } });
let pi = 0;
const protTimer = setInterval(() => { pi = (pi + 1) % PROTECTIONS.length; showProt(pi); }, 4000);
showProt(0);

// Range calculator
const vin = $("c-vin"), ahin = $("c-ahin");
const calc = () => {
  const v = +vin.value, ah = +ahin.value, wh = v * ah;
  $("c-v").textContent = v; $("c-ah").textContent = ah;
  $("c-vout").textContent = v + " V"; $("c-ahout").textContent = ah + " Ah";
  $("c-wh").textContent = wh.toLocaleString("en-IN");
  $("c-km").textContent = `${Math.round(wh / 30)}–${Math.round(wh / 25.7)}`;
};
vin.addEventListener("input", calc); ahin.addEventListener("input", calc);
calc();

select(idx, { initial: true });

// "See it in 3D" links on the photo tiles
window.addEventListener("hashchange", () => {
  const i = SCOOTER.findIndex((m) => location.hash === "#" + m.id);
  if (i >= 0) { select(i); $("l2-viewer").scrollIntoView({ behavior: "smooth", block: "center" }); }
});
