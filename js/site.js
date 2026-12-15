// Shared site chrome and interactions (no 3D here).
import { CONTACT, waLink } from "./data.js";

export const ICON = {
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.5-.5-1-1.1-1.3-1.7-.1-.2 0-.4.1-.5l.4-.5.3-.4v-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3c-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 1.8.8 2.5.8 3.4.7.6-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#00d7fe" d="M3.6 2.3 13.5 12l-9.9 9.7c-.4-.2-.6-.6-.6-1.1V3.4c0-.5.2-.9.6-1.1Z"/><path fill="#ffce00" d="m17 8.5-3.5 3.5L17 15.5l3.9-2.2c.9-.5.9-1.9 0-2.4L17 8.5Z"/><path fill="#ff3a44" d="M13.5 12 3.6 21.7c.3.2.8.2 1.2 0L17 15.5 13.5 12Z"/><path fill="#00f076" d="M3.6 2.3c.4-.2.9-.2 1.2 0L17 8.5 13.5 12 3.6 2.3Z"/></svg>',
  drag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-5.9-2.4L3.3 16.8a2 2 0 0 1 2.8-2.8L8 15.8"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 10 5-10 5L2 7l10-5Z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/></svg>',
  chip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.7 6.3 8.4a8 8 0 1 0 11.4 0L12 2.7Z"/></svg>',
};

const PAGES = [
  ["index.html", "Home", "home"],
  ["scooter.html", "E-Scooter L2", "scooter"],
  ["rickshaw.html", "E-Rickshaw", "rickshaw"],
  ["app.html", "EV OS App", "app"],
  ["contact.html", "Contact", "contact"],
];

const logo = (sub = true) =>
  `<a href="index.html" class="logo" aria-label="Atheron home"><span class="logo-word" aria-hidden="true">ATH<span class="logo-e"><i></i><i></i><i></i></span>RON</span>${sub ? '<span class="logo-sub" aria-hidden="true">LITHIUM</span>' : ""}</a>`;

function renderChrome() {
  const page = document.body.dataset.page;
  const header = document.querySelector("[data-header]");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="container nav">
        ${logo()}
        <nav aria-label="Main">
          <ul class="nav-links" id="nav-links">
            ${PAGES.map(([h, l, id]) => `<li><a href="${h}"${id === page ? ' aria-current="page"' : ""}>${l}</a></li>`).join("")}
          </ul>
        </nav>
        <div class="nav-cta">
          <a class="btn btn-lime btn-sm" href="${waLink("Hi Atheron, I'd like to know more about your lithium batteries.")}" target="_blank" rel="noopener">${ICON.wa} WhatsApp us</a>
          <button class="nav-toggle" aria-controls="nav-links" aria-expanded="false" aria-label="Open menu"><span></span></button>
        </div>
      </div>`;
    const toggle = header.querySelector(".nav-toggle");
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    header.querySelectorAll(".nav-links a").forEach((a) => a.addEventListener("click", () => header.classList.remove("nav-open")));
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const footer = document.querySelector("[data-footer]");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            ${logo()}
            <p style="margin-top:18px">Energy for the road ahead. LiFePO₄ lithium batteries for electric scooters and e-rickshaws, made in India.</p>
            <a class="store-btn" href="${CONTACT.playStore}" target="_blank" rel="noopener">${ICON.play}<span><small>GET IT ON</small><b>Google Play</b></span></a>
          </div>
          <div>
            <h4>Products</h4>
            <ul>
              <li><a href="scooter.html">E-Scooter · AT L2 Series</a></li>
              <li><a href="rickshaw.html">E-Rickshaw power packs</a></li>
              <li><a href="app.html">Atheron EV OS app</a></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><a href="contact.html">Contact</a></li>
              <li><a href="contact.html#enquiry">Dealer enquiry</a></li>
              <li><a href="privacy.html">Privacy policy</a></li>
            </ul>
          </div>
          <div>
            <h4>Reach us</h4>
            <ul>
              <li><a href="${CONTACT.phoneHref}">${CONTACT.phone}</a></li>
              <li><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></li>
              <li><a href="${waLink("Hi Atheron")}" target="_blank" rel="noopener">WhatsApp</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© <span data-year></span> Atheron Energy Private Limited. All rights reserved.</span>
          <span>Made in India <span class="flag" aria-hidden="true"><i></i><i></i><i></i></span></span>
        </div>
      </div>`;
    footer.querySelector("[data-year]").textContent = new Date().getFullYear();
  }

  if (!document.querySelector(".wa-float")) {
    const wa = document.createElement("a");
    wa.className = "wa-float";
    wa.href = waLink("Hi Atheron, I'd like to know more about your lithium batteries.");
    wa.target = "_blank"; wa.rel = "noopener";
    wa.setAttribute("aria-label", "Chat with Atheron on WhatsApp");
    wa.innerHTML = ICON.wa;
    document.body.appendChild(wa);
  }
}

function reveals() {
  const els = document.querySelectorAll(".reveal, [data-in]");
  if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  els.forEach((e) => io.observe(e));
}

export function countTo(el, target, decimals = 0, dur = 1400) {
  const start = performance.now();
  const from = parseFloat(el.dataset.from || "0");
  const step = (t) => {
    const p = Math.min(1, (t - start) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = (from + (target - from) * e).toFixed(decimals);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function counters() {
  const els = document.querySelectorAll("[data-count]");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target; io.unobserve(el);
      const v = el.dataset.count;
      countTo(el, parseFloat(v), (v.split(".")[1] || "").length);
    });
  }, { threshold: 0.5 });
  els.forEach((e) => io.observe(e));
}

function tilt() {
  if (matchMedia("(hover: none)").matches) return;
  document.querySelectorAll("[data-tilt]").forEach((el) => {
    const max = parseFloat(el.dataset.tilt || "8");
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1000px) rotateY(${x * max}deg) rotateX(${-y * max}deg)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    el.style.transition = "transform .4s cubic-bezier(.22,1,.36,1), border-color .3s, box-shadow .3s";
  });
}

export function rangeFill(input) {
  const set = () => {
    const p = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty("--p", p + "%");
  };
  input.addEventListener("input", set);
  set();
}

renderChrome();
reveals();
counters();
tilt();
document.querySelectorAll('input[type="range"]').forEach(rangeFill);
