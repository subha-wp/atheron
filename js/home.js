import { BatteryViewer } from "./battery3d.js";
import { SCOOTER, RICKSHAW } from "./data.js";
import { mountPhone } from "./app-demo.js";

const HOTSPOTS = [
  { id: "enclosure", anchor: "enclosure", outside: true, title: "Rugged enclosure", text: "Built for real-world rides and conditions." },
  { id: "sticker", anchor: "sticker", outside: true, title: "36-month warranty", text: "Every AT L2 pack carries a 36-month warranty." },
  { id: "cells", anchor: "cells", inside: true, title: "LiFePO₄ cells", text: "Thermally stable, cobalt-free cells." },
  { id: "bms", anchor: "bms", inside: true, title: "Smart BMS", text: "OVP · UVP · OCP · SCP · OTP + cell balancing." },
];

// Hero viewer with scooter / rickshaw switch
const heroEl = document.getElementById("hero-viewer");
const hero = new BatteryViewer(heroEl, { spec: SCOOTER[2], autoRotate: true });
heroEl.querySelectorAll("[data-hero]").forEach((b) => {
  b.addEventListener("click", () => {
    heroEl.querySelectorAll("[data-hero]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    hero.setSpec(b.dataset.hero === "scooter" ? SCOOTER[2] : RICKSHAW[1]);
  });
});
window.addEventListener("scroll", () => { hero.scrollSpin = window.scrollY * 0.0025; }, { passive: true });

// Explode viewer
const exEl = document.getElementById("explode-viewer");
const ex = new BatteryViewer(exEl, { spec: SCOOTER[3], autoRotate: true, hotspots: HOTSPOTS });
const slider = document.getElementById("explode-range");
const setSlider = (v) => { slider.value = v; slider.dispatchEvent(new Event("input")); };
slider.addEventListener("input", () => ex.setExplode(slider.value / 100));
document.querySelectorAll("[data-feature]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    document.querySelectorAll("[data-feature]").forEach((b) => b.classList.toggle("active", b === btn));
    setSlider(btn.dataset.open === "1" ? 100 : 0);
    setTimeout(() => ex.openHotspot(btn.dataset.feature), 450);
  });
});

// Range estimator
const models = document.getElementById("est-models");
const daily = document.getElementById("est-daily");
let current = SCOOTER[0];
models.innerHTML = SCOOTER.map((m, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${m.v}V ${m.ah}Ah</button>`).join("");
models.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  models.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  current = SCOOTER[+b.dataset.i];
  update();
});
daily.addEventListener("input", update);
function update() {
  const [lo, hi] = current.range;
  const d = +daily.value;
  document.getElementById("est-daily-out").textContent = `${d} km`;
  document.getElementById("est-range").textContent = `${lo}–${hi}`;
  document.getElementById("est-kwh").textContent = current.kwh.toFixed(2);
  const bar = document.getElementById("est-bar");
  bar.style.left = "0";
  bar.style.width = `${(hi / 150) * 100}%`;
  const mid = (lo + hi) / 2;
  const days = lo / d;
  document.getElementById("est-days").textContent = days >= 1 ? days.toFixed(1) : "<1";
  document.getElementById("est-month").textContent = Math.ceil((d * 30) / mid);
}
update();

mountPhone(document.querySelector("[data-phone]"));
