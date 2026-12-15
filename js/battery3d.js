// Interactive 3D battery pack viewer for the Atheron site (Three.js).
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const LIME = "#b8e62a";
const fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();

/* ------------------------------------------------------------------ */
/* Sticker texture, drawn to match the real Atheron battery stickers   */
/* ------------------------------------------------------------------ */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSticker(spec, aspect = 2.2, width = 1400) {
  const W = width, H = Math.round(width / aspect);
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const u = H / 100; // vertical unit
  const disp = "'Exo 2', 'Montserrat', sans-serif";
  const sans = "'Montserrat', sans-serif";

  // Base plate
  roundRect(ctx, 0, 0, W, H, 4 * u);
  ctx.fillStyle = "#0b0c0b"; ctx.fill();
  ctx.lineWidth = 1.4 * u; ctx.strokeStyle = LIME; ctx.stroke();

  // Lime warranty panel
  const px0 = W * 0.57, px1 = W * 0.965, py0 = 5 * u, py1 = 74 * u, slant = W * 0.17;
  ctx.beginPath();
  ctx.moveTo(px0 + slant, py0); ctx.lineTo(px1, py0); ctx.lineTo(px1, py1); ctx.lineTo(px0, py1);
  ctx.closePath();
  const g = ctx.createLinearGradient(px0, py0, px1, py1);
  g.addColorStop(0, "#c7f23a"); g.addColorStop(1, "#9ccc12");
  ctx.fillStyle = g; ctx.fill();

  // "E" bars
  ctx.fillStyle = "#0b0c0b";
  for (let i = 0; i < 3; i++) {
    const bx = px1 - W * 0.075 - i * u * 0.6, by = py0 + 5 * u + i * 5 * u;
    ctx.beginPath();
    ctx.moveTo(bx + u * 1.4, by); ctx.lineTo(bx + W * 0.06, by); ctx.lineTo(bx + W * 0.06 - u * 1.4, by + 3 * u); ctx.lineTo(bx, by + 3 * u);
    ctx.closePath(); ctx.fill();
  }

  const pcx = (px0 + slant * 0.5 + px1) / 2 + W * 0.02;
  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  if (spec.warranty) {
    ctx.fillStyle = "#0b0c0b";
    ctx.font = `italic 900 ${30 * u}px ${disp}`;
    ctx.fillText(String(spec.warranty), pcx, 50 * u, W * 0.3);
    ctx.font = `800 ${7.5 * u}px ${disp}`;
    ctx.fillText("M O N T H S", pcx, 59 * u, W * 0.3);
    roundRect(ctx, pcx - W * 0.13, 61.5 * u, W * 0.26, 9 * u, 2 * u);
    ctx.fill();
    ctx.fillStyle = LIME;
    ctx.font = `italic 800 ${6.5 * u}px ${disp}`;
    ctx.fillText("W A R R A N T Y", pcx, 68.6 * u, W * 0.24);
  } else {
    ctx.fillStyle = "#0b0c0b";
    ctx.font = `italic 900 ${20 * u}px ${disp}`;
    ctx.fillText("NEW", pcx, 47 * u, W * 0.3);
    ctx.font = `800 ${6 * u}px ${disp}`;
    ctx.fillText("P O W E R   P A C K", pcx, 60 * u, W * 0.3);
  }

  // Left column
  const lx = W * 0.055, maxL = W * 0.5;
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = `600 ${12 * u}px ${sans}`;
  ctx.fillText("ATHERON", lx, 17 * u, maxL * 0.8);
  ctx.fillStyle = LIME;
  ctx.font = `700 ${5 * u}px ${sans}`;
  ctx.fillText("L  I  T  H  I  U  M", lx + u, 25.5 * u, maxL * 0.6);

  if (spec.pro) {
    const bx = lx + maxL * 0.72, by = 6 * u;
    roundRect(ctx, bx, by, W * 0.13, 11 * u, 2 * u);
    const sg = ctx.createLinearGradient(bx, by, bx, by + 11 * u);
    sg.addColorStop(0, "#f4f4f4"); sg.addColorStop(1, "#9a9a9a");
    ctx.fillStyle = sg; ctx.fill();
    ctx.fillStyle = "#0b0c0b"; ctx.font = `italic 900 ${8 * u}px ${disp}`;
    ctx.fillText("PRO", bx + W * 0.022, by + 8.5 * u, W * 0.1);
  }

  // Voltage
  const vText = String(spec.v);
  ctx.font = `italic 900 ${27 * u}px ${disp}`;
  let vw = ctx.measureText(vText).width;
  const vMax = maxL * 0.78;
  const vScale = Math.min(1, vMax / vw);
  ctx.save();
  ctx.translate(lx, 51 * u); ctx.scale(vScale, 1);
  const metal = ctx.createLinearGradient(0, -24 * u, 0, 0);
  metal.addColorStop(0, "#ffffff"); metal.addColorStop(0.5, "#b9bcbf"); metal.addColorStop(1, "#eef0f1");
  ctx.fillStyle = metal; ctx.fillText(vText, 0, 0);
  ctx.restore();
  ctx.fillStyle = LIME; ctx.font = `italic 900 ${17 * u}px ${disp}`;
  ctx.fillText("V", lx + vw * vScale + u, 51 * u);

  // Capacity
  ctx.font = `italic 900 ${17 * u}px ${disp}`;
  ctx.fillText(`${spec.ah}Ah`, lx + u, 67 * u, maxL * 0.8);

  ctx.fillStyle = "#ffffff";
  ctx.font = `600 ${3.6 * u}px ${sans}`;
  ctx.fillText("L I T H I U M   I R O N   P H O S P H A T E", lx + u, 73.5 * u, maxL * 0.9);
  ctx.fillStyle = LIME;
  ctx.font = `italic 700 ${3.6 * u}px ${disp}`;
  ctx.fillText(spec.line || "POWER PACK", lx + u, 79.5 * u, maxL * 0.9);

  // Bottom strip
  ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 0.3 * u;
  ctx.beginPath(); ctx.moveTo(1.5 * u, 84 * u); ctx.lineTo(W - 1.5 * u, 84 * u); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.font = `600 ${3.6 * u}px ${sans}`;
  ctx.fillText("MADE IN INDIA", lx, 93.5 * u, W * 0.2);
  const fx = lx + Math.min(ctx.measureText("MADE IN INDIA").width, W * 0.2) + 2 * u, fy = 88.5 * u, fw = 7 * u, fh = 5.4 * u;
  ctx.fillStyle = "#ff9933"; ctx.fillRect(fx, fy, fw, fh / 3);
  ctx.fillStyle = "#ffffff"; ctx.fillRect(fx, fy + fh / 3, fw, fh / 3);
  ctx.fillStyle = "#138808"; ctx.fillRect(fx, fy + 2 * fh / 3, fw, fh / 3);
  const sx = W * 0.5;
  ctx.beginPath();
  ctx.moveTo(sx + 4 * u, 86 * u); ctx.lineTo(W - 2.5 * u, 86 * u); ctx.lineTo(W - 2.5 * u, 97 * u); ctx.lineTo(sx, 97 * u); ctx.closePath();
  const strip = ctx.createLinearGradient(sx, 0, W, 0);
  strip.addColorStop(0, "#8d9093"); strip.addColorStop(0.5, "#e6e7e8"); strip.addColorStop(1, "#b4b6b8");
  ctx.fillStyle = strip; ctx.fill();
  ctx.fillStyle = "#111"; ctx.textAlign = "center";
  ctx.font = `italic 700 ${3.6 * u}px ${disp}`;
  ctx.fillText("P O W E R E D   B Y   A T H E R O N", (sx + W) / 2 + 2 * u, 93 * u, W * 0.42);
  return c;
}

/* ------------------------------------------------------------------ */
/* Pack model                                                          */
/* ------------------------------------------------------------------ */
const MAT = {};
function mats() {
  if (MAT.body) return MAT;
  MAT.body = new THREE.MeshStandardMaterial({ color: 0x121313, roughness: 0.62, metalness: 0.35, transparent: true });
  MAT.lid = new THREE.MeshStandardMaterial({ color: 0x0d0e0e, roughness: 0.5, metalness: 0.4, transparent: true });
  MAT.chrome = new THREE.MeshStandardMaterial({ color: 0xe8eaec, roughness: 0.12, metalness: 1 });
  MAT.rubber = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.85, metalness: 0 });
  MAT.brass = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.3, metalness: 1 });
  MAT.lime = new THREE.MeshStandardMaterial({ color: 0xb8e62a, roughness: 0.4, metalness: 0.1, emissive: 0x4a6a00, emissiveIntensity: 0.35 });
  MAT.silver = new THREE.MeshStandardMaterial({ color: 0xcfd2d4, roughness: 0.25, metalness: 0.9 });
  MAT.cell = new THREE.MeshStandardMaterial({ color: 0x1f4fb8, roughness: 0.35, metalness: 0.55 });
  MAT.cellTop = new THREE.MeshStandardMaterial({ color: 0xd9dcde, roughness: 0.25, metalness: 0.9 });
  MAT.copper = new THREE.MeshStandardMaterial({ color: 0xd38a4a, roughness: 0.25, metalness: 1 });
  MAT.pcb = new THREE.MeshStandardMaterial({ color: 0x0f5c2e, roughness: 0.5, metalness: 0.2 });
  MAT.chip = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4, metalness: 0.3 });
  MAT.hole = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 1 });
  return MAT;
}

function handle(m, len) {
  const g = new THREE.Group();
  const plateW = len * 1.25;
  const plate = new THREE.Mesh(new RoundedBoxGeometry(plateW, 0.012, len * 0.55, 2, 0.004), m.chrome);
  g.add(plate);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(len * 0.42, 0.012, 10, 32, Math.PI), m.chrome);
  arc.rotation.x = -Math.PI / 2 + 0.55; arc.position.y = 0.01;
  g.add(arc);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, len * 0.55, 20), m.rubber);
  grip.rotation.z = Math.PI / 2;
  grip.position.set(0, Math.sin(0.55) * len * 0.42 + 0.01, -Math.cos(0.55) * len * 0.42 * 0.2);
  g.add(grip);
  return g;
}

function buildPack(spec) {
  const m = mats();
  const [wmm, hmm, dmm] = spec.dims;
  const k = 2.2 / Math.max(wmm, hmm, dmm);
  const w = wmm * k, h = hmm * k, d = dmm * k;
  const root = new THREE.Group();
  const shell = new THREE.Group();
  root.add(shell);

  const lidH = spec.shape === "tall" ? h * 0.12 : h * 0.07;
  const bodyH = h - lidH;
  const bodyMat = m.body.clone();
  const lidMat = m.lid.clone();
  const body = new THREE.Mesh(new RoundedBoxGeometry(w, bodyH, d, 4, Math.min(w, d) * 0.02), bodyMat);
  body.position.y = -h / 2 + bodyH / 2;
  body.castShadow = true;
  shell.add(body);

  const lid = new THREE.Group();
  const lidMesh = new THREE.Mesh(new RoundedBoxGeometry(w * 1.012, lidH, d * 1.012, 4, Math.min(w, d) * 0.02), lidMat);
  lid.add(lidMesh);
  lid.position.y = h / 2 - lidH / 2;
  root.add(lid);

  // Sticker
  const stickerAspect = spec.shape === "tall" ? 1.5 : spec.shape === "flat" ? 1.62 : 2.2;
  const sw = spec.shape === "tall" ? w * 0.86 : spec.shape === "flat" ? w * 0.42 : w * 0.78;
  const sh = sw / stickerAspect;
  const stickerCanvas = drawSticker({
    v: spec.v, ah: spec.ah, warranty: spec.warranty, pro: spec.pro,
    line: spec.shape === "rickshaw" ? "E - R I C K S H A W   P O W E R   P A C K" : "E S C O O T Y   P O W E R   P A C K",
  }, stickerAspect);
  const tex = new THREE.CanvasTexture(stickerCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const stickerMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32, metalness: 0.15, transparent: true });
  const sticker = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), stickerMat);
  const stickerY = spec.shape === "tall" ? bodyH * 0.12 : spec.shape === "flat" ? -h * 0.06 : -h * 0.03;
  sticker.position.set(spec.shape === "flat" ? -w * 0.08 : 0, stickerY, d / 2 + 0.003);
  shell.add(sticker);

  // Details by shape
  if (spec.shape === "tall") {
    const lineGeo = new THREE.BoxGeometry(w * 1.004, 0.008, d * 1.004);
    const l1 = new THREE.Mesh(lineGeo, m.silver); l1.position.y = stickerY + sh / 2 + 0.05; shell.add(l1);
    const l2 = new THREE.Mesh(lineGeo, m.silver); l2.position.y = stickerY - sh / 2 - 0.05; shell.add(l2);
    const screwGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.012, 16);
    [[-0.38, 0.5], [0.38, 0.5], [0.5, 0.3], [-0.5, 0.3]].forEach(([sx, sz], i) => {
      const s = new THREE.Mesh(screwGeo, m.brass);
      s.rotation.x = Math.PI / 2;
      if (i < 2) s.position.set(sx * w, 0, d / 2 + 0.012);
      else { s.rotation.set(0, 0, Math.PI / 2); s.position.set(Math.sign(sx) * (w / 2 + 0.012), 0, sz * d * 0.5); }
      lid.add(s);
    });
    // cable
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-w * 0.25, lidH / 2, -d * 0.1),
      new THREE.Vector3(-w * 0.25, lidH / 2 + 0.35, -d * 0.1),
      new THREE.Vector3(-w * 0.1, lidH / 2 + 0.7, -d * 0.35),
    ]);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.05, 14), m.rubber);
    lid.add(cable);
    const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.06, 20), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.6, roughness: 0.2, thickness: 0.05 }));
    gland.position.set(-w * 0.25, lidH / 2 + 0.03, -d * 0.1);
    lid.add(gland);
  } else {
    const hl = Math.min(w, d) * 0.42;
    [-1, 1].forEach((sgn) => {
      const hnd = handle(m, hl);
      hnd.position.set(sgn * w * 0.3, lidH / 2 + 0.006, 0);
      hnd.rotation.y = sgn > 0 ? 0 : Math.PI;
      lid.add(hnd);
    });
    const holeGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.004, 14);
    for (let i = 0; i < 3; i++) {
      const hole = new THREE.Mesh(holeGeo, m.hole);
      hole.position.set(w * 0.44 - i * 0.075, lidH / 2 + 0.002, -d * 0.36);
      lid.add(hole);
    }
    if (spec.pro) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(w * 1.004, 0.012, d * 1.004), m.lime);
      band.position.y = -h / 2 + bodyH * 0.08;
      shell.add(band);
    }
  }

  // Interior: cells, busbars, BMS
  const inner = new THREE.Group();
  const iw = w * 0.86, id = d * 0.78, ih = bodyH * 0.78;
  const nx = Math.max(2, Math.round(iw / 0.22)), nz = Math.max(2, Math.round(id / 0.22));
  const cw = iw / nx * 0.86, cd = id / nz * 0.86, ch = ih * 0.82;
  const cellGeo = new RoundedBoxGeometry(cw, ch, cd, 2, Math.min(cw, cd) * 0.08);
  const cells = new THREE.InstancedMesh(cellGeo, m.cell, nx * nz);
  const tops = new THREE.InstancedMesh(new THREE.BoxGeometry(cw * 0.9, 0.012, cd * 0.9), m.cellTop, nx * nz);
  const tmp = new THREE.Object3D();
  const basePos = [];
  let n = 0;
  for (let ix = 0; ix < nx; ix++) for (let iz = 0; iz < nz; iz++) {
    const x = -iw / 2 + (ix + 0.5) * (iw / nx), z = -id / 2 + (iz + 0.5) * (id / nz);
    basePos.push([x, z]);
    tmp.position.set(x, -h / 2 + bodyH * 0.12 + ch / 2, z); tmp.updateMatrix(); cells.setMatrixAt(n, tmp.matrix);
    tmp.position.y += ch / 2 + 0.006; tmp.updateMatrix(); tops.setMatrixAt(n, tmp.matrix);
    n++;
  }
  inner.add(cells, tops);
  const bars = new THREE.Group();
  for (let iz = 0; iz < nz; iz++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(iw * 0.96, 0.01, cd * 0.35), m.copper);
    bar.position.set(0, -h / 2 + bodyH * 0.12 + ch + 0.02, -id / 2 + (iz + 0.5) * (id / nz));
    bars.add(bar);
  }
  inner.add(bars);
  const bms = new THREE.Group();
  const pcbW = Math.min(iw * 0.5, 0.9), pcbD = Math.min(id * 0.5, 0.5);
  bms.add(new THREE.Mesh(new THREE.BoxGeometry(pcbW, 0.02, pcbD), m.pcb));
  const chipGeo = new THREE.BoxGeometry(pcbW * 0.14, 0.03, pcbD * 0.2);
  for (let i = 0; i < 6; i++) {
    const chip = new THREE.Mesh(chipGeo, m.chip);
    chip.position.set(-pcbW * 0.35 + (i % 3) * pcbW * 0.35, 0.025, (i < 3 ? -1 : 1) * pcbD * 0.22);
    bms.add(chip);
  }
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), m.lime);
  led.position.set(pcbW * 0.42, 0.03, pcbD * 0.38);
  bms.add(led);
  const bmsBaseY = -h / 2 + bodyH * 0.12 + ch + 0.06;
  bms.position.y = bmsBaseY;
  inner.add(bms);
  root.add(inner);
  inner.visible = false;

  // Hotspot anchors (local positions)
  const anchors = {
    sticker: new THREE.Vector3(sticker.position.x + sw * 0.5, stickerY + sh * 0.5, d / 2 + 0.02),
    enclosure: new THREE.Vector3(w / 2, -h * 0.25, d / 2),
    cells: new THREE.Vector3(-iw * 0.25, -h / 2 + bodyH * 0.12 + ch * 0.5, d * 0.35),
    bms: new THREE.Vector3(0, bmsBaseY, 0),
  };

  return {
    root, lid, inner, bms, bms0: bmsBaseY, lidY: lid.position.y, h, w, d,
    shellMats: [bodyMat, lidMat, stickerMat], anchors,
    cells, tops, bars, basePos, cellY: -h / 2 + bodyH * 0.12 + ch / 2, ch,
    dispose() {
      root.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      tex.dispose(); bodyMat.dispose(); lidMat.dispose(); stickerMat.dispose();
    },
  };
}

/* ------------------------------------------------------------------ */
/* Viewer                                                              */
/* ------------------------------------------------------------------ */
function shadowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(0.6, "rgba(0,0,0,.18)"); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export class BatteryViewer {
  constructor(container, opts = {}) {
    this.el = container;
    this.opts = Object.assign({ autoRotate: true, controls: true, zoom: false, hotspots: null, tilt: 0.35, spin: 0 }, opts);
    this.explode = 0; this.explodeTarget = 0;
    this.scrollSpin = 0;
    this.visible = true;
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (e) {
      container.classList.add("no-webgl");
      return;
    }
    const r = this.renderer;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.domElement.className = "viewer-canvas";
    container.appendChild(r.domElement);

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(r);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    this.camera = new THREE.PerspectiveCamera(32, 1, 0.05, 100);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x223300, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 4); this.scene.add(key);
    const rim = new THREE.PointLight(0xb8e62a, 14, 12); rim.position.set(-3, 1.5, -2.5); this.scene.add(rim);
    const fill = new THREE.PointLight(0x9fd0ff, 4, 10); fill.position.set(3, -1, 3); this.scene.add(fill);

    this.stage = new THREE.Group();
    this.scene.add(this.stage);
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2;
    this.scene.add(this.shadow);

    if (this.opts.controls) {
      const c = new OrbitControls(this.camera, r.domElement);
      c.enableDamping = true; c.dampingFactor = 0.08;
      c.enablePan = false; c.enableZoom = !!this.opts.zoom;
      c.minPolarAngle = 0.35; c.maxPolarAngle = 1.75;
      c.autoRotate = this.opts.autoRotate; c.autoRotateSpeed = 1.4;
      c.addEventListener("start", () => { c.autoRotate = false; this.el.classList.add("is-dragging"); clearTimeout(this._resume); });
      c.addEventListener("end", () => {
        this.el.classList.remove("is-dragging");
        if (this.opts.autoRotate) this._resume = setTimeout(() => (c.autoRotate = true), 3500);
      });
      this.controls = c;
    } else {
      this.pointer = { x: 0, y: 0 };
      window.addEventListener("pointermove", (e) => {
        this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      }, { passive: true });
    }

    this.hotspotEls = [];
    if (this.opts.hotspots) this._buildHotspots(this.opts.hotspots);

    this.ro = new ResizeObserver(() => this._resize());
    this.ro.observe(container);
    this.io = new IntersectionObserver((es) => { this.visible = es[0].isIntersecting; }, { rootMargin: "100px" });
    this.io.observe(container);
    this.clock = new THREE.Clock();
    this._resize();
    r.setAnimationLoop(() => this._frame());
    if (opts.spec) this.setSpec(opts.spec, true);
  }

  async setSpec(spec, instant = false) {
    if (!this.renderer) return;
    await fontsReady;
    const token = (this._token = (this._token || 0) + 1);
    const old = this.pack;
    if (old && !instant) {
      this._anim = { from: old.root.scale.x, to: 0.001, t: 0, obj: old.root };
      await new Promise((res) => setTimeout(res, 260));
      if (token !== this._token) return;
    }
    // Remove every previous pack (also any left over from fast clicking)
    [...this.stage.children].forEach((c) => { this.stage.remove(c); });
    if (old) old.dispose();
    const p = buildPack(spec);
    this.pack = p;
    this.stage.add(p.root);
    p.root.scale.setScalar(instant ? 1 : 0.001);
    if (!instant) this._anim = { from: 0.001, to: 1, t: 0, obj: p.root };
    this.shadow.scale.set(p.w * 1.7, p.d * 2.2 + 0.6, 1);
    this.shadow.position.y = -p.h / 2 - 0.12;
    this._fit();
    this._applyExplode(this.explode, true);
  }

  setExplode(t) { this.explodeTarget = Math.max(0, Math.min(1, t)); }

  _fit() {
    if (!this.pack) return;
    const p = this.pack;
    const radius = Math.sqrt(p.w * p.w + p.h * p.h + p.d * p.d) / 2 + (this.opts.hotspots ? p.h * 0.3 : 0);
    const dist = radius / Math.sin(THREE.MathUtils.degToRad(this.camera.fov / 2)) * (this.camera.aspect < 1 ? 1 / this.camera.aspect * 0.85 : 0.9);
    const dir = new THREE.Vector3(1.0, this.opts.tilt + 0.25, 1.6).normalize();
    if (!this._camSet || !this.controls) {
      this.camera.position.copy(dir.multiplyScalar(dist));
      this._camSet = true;
    } else {
      this.camera.position.setLength(dist);
    }
    this.camera.lookAt(0, 0.05, 0);
    if (this.controls) { this.controls.target.set(0, 0.05, 0); this.controls.minDistance = dist * 0.6; this.controls.maxDistance = dist * 1.6; this.controls.update(); }
  }

  _resize() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this._fit();
  }

  _applyExplode(t, force) {
    const p = this.pack; if (!p) return;
    p.inner.visible = t > 0.01;
    p.lid.position.y = p.lidY + t * p.h * 0.9;
    const shellOpacity = 1 - t * 0.86;
    p.shellMats.forEach((m) => { m.opacity = shellOpacity; m.depthWrite = shellOpacity > 0.95; });
    p.bms.position.y = p.bms0 + t * p.h * 0.38;
    p.bars.position.y = t * p.h * 0.16;
    const spread = 1 + t * 0.12;
    const tmp = new THREE.Object3D();
    p.basePos.forEach(([x, z], i) => {
      tmp.position.set(x * spread, p.cellY, z * spread); tmp.updateMatrix(); p.cells.setMatrixAt(i, tmp.matrix);
      tmp.position.y += p.ch / 2 + 0.006; tmp.updateMatrix(); p.tops.setMatrixAt(i, tmp.matrix);
    });
    p.cells.instanceMatrix.needsUpdate = true; p.tops.instanceMatrix.needsUpdate = true;
  }

  _buildHotspots(list) {
    const layer = document.createElement("div");
    layer.className = "hotspot-layer";
    this.el.appendChild(layer);
    list.forEach((h) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "hotspot";
      b.dataset.id = h.id;
      b.setAttribute("aria-label", h.title);
      b.innerHTML = `<span class="hotspot-dot"></span><span class="hotspot-card"><strong>${h.title}</strong><span>${h.text}</span></span>`;
      b.addEventListener("click", (e) => { e.stopPropagation(); const open = !b.classList.contains("open"); this.hotspotEls.forEach((x) => x.el.classList.remove("open")); b.classList.toggle("open", open); });
      layer.appendChild(b);
      this.hotspotEls.push({ el: b, def: h });
    });
    document.addEventListener("click", () => this.hotspotEls.forEach((x) => x.el.classList.remove("open")));
  }

  openHotspot(id) {
    this.hotspotEls.forEach((x) => x.el.classList.toggle("open", x.def.id === id));
  }

  _frame() {
    if (!this.visible || document.hidden) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const time = this.clock.elapsedTime;
    if (this._anim) {
      const a = this._anim; a.t = Math.min(1, a.t + dt / 0.28);
      const e = a.to > a.from ? 1 - Math.pow(1 - a.t, 3) : a.t * a.t;
      a.obj.scale.setScalar(a.from + (a.to - a.from) * e);
      if (a.t >= 1) { this._anim = null; a.done && a.done(); }
    }
    if (Math.abs(this.explode - this.explodeTarget) > 0.001) {
      this.explode += (this.explodeTarget - this.explode) * Math.min(1, dt * 6);
      this._applyExplode(this.explode);
    }
    this.stage.position.y = Math.sin(time * 1.2) * 0.025;
    if (this.controls) {
      this.controls.update();
      this.stage.rotation.y = this.scrollSpin;
    } else {
      const ty = this.opts.spin + this.pointer.x * 0.5 + this.scrollSpin + time * 0.25;
      this.stage.rotation.y += (ty - this.stage.rotation.y) * 0.06;
      this.stage.rotation.x += (this.pointer.y * 0.12 - this.stage.rotation.x) * 0.06;
    }
    this.renderer.render(this.scene, this.camera);
    if (this.hotspotEls.length && this.pack) this._placeHotspots();
  }

  _placeHotspots() {
    const p = this.pack, w = this.el.clientWidth, h = this.el.clientHeight;
    const v = new THREE.Vector3();
    this.hotspotEls.forEach(({ el, def }) => {
      const a = p.anchors[def.anchor]; if (!a) return;
      v.copy(a);
      if (def.anchor === "bms") v.y = p.bms.position.y + 0.04;
      if (def.anchor === "cells") v.y = p.cellY;
      p.root.localToWorld(v);
      v.project(this.camera);
      const show = def.inside ? this.explode > 0.55 : (def.outside ? this.explode < 0.45 : true);
      el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px)`;
      el.classList.toggle("hidden", !show || v.z > 1);
      el.classList.toggle("flip", v.x > 0.25);
    });
  }
}
