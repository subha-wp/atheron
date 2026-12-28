// Interactive 3D battery pack viewer for the Atheron site (Three.js).
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();

/* ------------------------------------------------------------------ */
/* Labels: the real label artwork, flattened from the product photos   */
/* ------------------------------------------------------------------ */
const IMG = new URL("../assets/", import.meta.url).href;
// crop = [x, y, w, h] in image pixels. ah = capacity to print over a label we have no photo of.
const LABELS = {
  "l2-60-30": { src: "labels/60v-30ah.jpg" },
  "l2-60-45": { src: "labels/60v-45ah.jpg" },
  "l2-60-52": { src: "labels/60v-45ah.jpg", ah: "52", ink: "#86ae2c", box: [0.055, 0.535, 0.232, 0.135] },
  "l2-60-60": { src: "labels/60v-45ah.jpg", ah: "60", ink: "#86ae2c", box: [0.055, 0.535, 0.232, 0.135] },
  "l2-72-30": { src: "labels/72v-30ah.jpg" },
  "l2-72-45": { src: "labels/72v-30ah.jpg", ah: "45", ink: "#a8f000", box: [0.055, 0.55, 0.232, 0.13] },
  "r-60-105": { src: "img/sticker-60v-105ah.webp", crop: [7, 12, 1851, 821] },
  "r-51-105-pro": { src: "img/sticker-51v-105ah-pro.webp", crop: [7, 12, 1851, 797] },
  "r-64-105": { src: "labels/64v-105ah.jpg" },
  "r-60-100": { src: "img/sticker-60v-105ah.webp", crop: [7, 12, 1851, 821], hundred: true },
};
const imgCache = {};
function loadImg(src) {
  return (imgCache[src] ||= new Promise((res) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => { delete imgCache[src]; res(null); };
    i.src = IMG + src;
  }));
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function labelCanvas(spec) {
  const L = LABELS[spec.id];
  const img = L && await loadImg(L.src);
  if (!img) return null;
  const [sx, sy, W, H] = L.crop || [0, 0, img.naturalWidth, img.naturalHeight];
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  roundRect(ctx, 0, 0, W, H, H * 0.085); ctx.clip();
  ctx.drawImage(img, sx, sy, W, H, 0, 0, W, H);
  if (L.ah) {
    const [bx, by, bw, bh] = [L.box[0] * W, L.box[1] * H, L.box[2] * W, L.box[3] * H];
    ctx.fillStyle = "#0c0d0d"; ctx.fillRect(bx, by, bw, bh);
    const size = bh * 1.13;
    ctx.font = `italic 900 ${size}px 'Exo 2', sans-serif`;
    ctx.fillStyle = L.ink; ctx.textBaseline = "alphabetic";
    ctx.save();
    ctx.translate(bx + bw * 0.04, by + bh * 0.93);
    ctx.scale((bw * 0.9) / ctx.measureText(L.ah).width, 1);
    ctx.fillText(L.ah, 0, 0);
    ctx.restore();
  }
  if (L.hundred) {
    // "105" -> "100": repeat the printed 0 over the 5
    const slab = (x0, x1) => { ctx.beginPath(); ctx.moveTo(x0 + 34, 418); ctx.lineTo(x1 + 34, 418); ctx.lineTo(x1, 535); ctx.lineTo(x0, 535); ctx.closePath(); };
    ctx.save(); slab(414, 588); ctx.clip();
    ctx.fillStyle = "#0b0c0c"; ctx.fillRect(400, 410, 240, 130);
    ctx.drawImage(img, sx + 212, sy + 418, 214, 117, 414, 418, 194, 117);
    ctx.restore();
    // warranty for this pack is not published, so the panel carries no number
    ctx.fillStyle = "#a9da17"; ctx.fillRect(1222, 258, 530, 328);
    ctx.fillStyle = "#0b0c0b"; ctx.textAlign = "center";
    ctx.font = "italic 900 190px 'Exo 2', sans-serif"; ctx.fillText("NEW", 1500, 450, 420);
    ctx.font = "italic 800 58px 'Exo 2', sans-serif"; ctx.fillText("POWER PACK", 1490, 530, 420);
  }
  return c;
}

// Small silver "ATHERON LITHIUM" plate on the e-rickshaw lid
function plateCanvas() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 230;
  const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 512, 230);
  g.addColorStop(0, "#d9dbdd"); g.addColorStop(0.5, "#f3f4f5"); g.addColorStop(1, "#cfd1d3");
  roundRect(x, 0, 0, 512, 230, 20); x.fillStyle = g; x.fill();
  x.fillStyle = "#17191a"; x.textBaseline = "alphabetic";
  x.font = "600 76px 'Montserrat', sans-serif";
  x.fillText("ATH", 42, 130, 150); x.fillText("RON", 272, 130, 190);
  [0, 1, 2].forEach((i) => { x.fillRect(204, 75 + i * 22, 56, 11); });
  x.font = "600 26px 'Montserrat', sans-serif"; x.textAlign = "right"; x.fillText("LITHIUM", 462, 172);
  return c;
}

/* ------------------------------------------------------------------ */
/* Pack models, proportioned from the product photos                   */
/* ------------------------------------------------------------------ */
const MAT = {};
function mats() {
  if (MAT.body) return MAT;
  const std = (o) => new THREE.MeshStandardMaterial(o);
  // fine powder-coat grain
  const n = document.createElement("canvas"); n.width = n.height = 256;
  const nx = n.getContext("2d"), id = nx.createImageData(256, 256);
  for (let i = 0; i < id.data.length; i += 4) { const v = 110 + Math.random() * 60; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  nx.putImageData(id, 0, 0);
  const grain = new THREE.CanvasTexture(n);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(2, 2);
  MAT.body = std({ color: 0x141515, roughness: 0.58, metalness: 0.3, bumpMap: grain, bumpScale: 0.35, transparent: true });
  MAT.sheet = std({ color: 0x111213, roughness: 0.46, metalness: 0.45, transparent: true });
  MAT.chrome = std({ color: 0x85898c, roughness: 0.3, metalness: 1, envMapIntensity: 0.75 });
  MAT.rubber = std({ color: 0x0c0c0c, roughness: 0.75, metalness: 0 });
  MAT.brass = std({ color: 0xc8a055, roughness: 0.32, metalness: 1 });
  MAT.lime = std({ color: 0xb8e62a, roughness: 0.4, metalness: 0.1, emissive: 0x4a6a00, emissiveIntensity: 0.35 });
  MAT.white = std({ color: 0xe9ece9, roughness: 0.5, metalness: 0.1 });
  MAT.glue = std({ color: 0xe4e6df, roughness: 0.35, metalness: 0, transparent: true, opacity: 0.82 });
  MAT.cell = std({ color: 0x1f4fb8, roughness: 0.35, metalness: 0.55 });
  MAT.cellTop = std({ color: 0xd9dcde, roughness: 0.25, metalness: 0.9 });
  MAT.copper = std({ color: 0xd38a4a, roughness: 0.25, metalness: 1 });
  MAT.pcb = std({ color: 0x0f5c2e, roughness: 0.5, metalness: 0.2 });
  MAT.chip = std({ color: 0x111111, roughness: 0.4, metalness: 0.3 });
  MAT.hole = std({ color: 0x000000, roughness: 1 });
  return MAT;
}

const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); return o; };

// Domed machine screw standing on +Y. cross = Phillips slot, otherwise a hex socket.
function screw(r, mat, dark, cross) {
  const g = new THREE.Group();
  const dome = mesh(new THREE.SphereGeometry(r, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat); dome.scale.y = 0.5; g.add(dome);
  if (cross) {
    g.add(mesh(new THREE.BoxGeometry(r * 1.0, r * 0.1, r * 0.2), dark, 0, r * 0.47, 0));
    g.add(mesh(new THREE.BoxGeometry(r * 0.2, r * 0.1, r * 1.0), dark, 0, r * 0.47, 0));
  } else g.add(mesh(new THREE.CylinderGeometry(r * 0.42, r * 0.42, r * 0.1, 6), dark, 0, r * 0.47, 0));
  return g;
}

// Fold-down chest handle. Plate runs along Z; the grip folds out towards +X.
function handle(m, L) {
  const g = new THREE.Group();
  const pw = L * 0.42;
  g.add(mesh(new RoundedBoxGeometry(pw, L * 0.03, L, 3, L * 0.012), m.chrome, 0, L * 0.015, 0));
  const barrel = mesh(new THREE.CylinderGeometry(L * 0.045, L * 0.045, L * 0.86, 18), m.chrome, pw * 0.18, L * 0.055, 0);
  barrel.rotation.x = Math.PI / 2; g.add(barrel);
  [-0.3, 0, 0.3].forEach((z) => { const k = mesh(new THREE.CylinderGeometry(L * 0.06, L * 0.06, L * 0.12, 18), m.chrome, pw * 0.18, L * 0.055, z * L); k.rotation.x = Math.PI / 2; g.add(k); });
  [[-0.32, -0.42], [-0.32, 0], [-0.32, 0.42], [0.36, -0.42], [0.36, 0.42]].forEach(([x, z]) => {
    const s = mesh(new THREE.SphereGeometry(L * 0.034, 14, 8), m.chrome, x * pw, L * 0.032, z * L); s.scale.y = 0.55; g.add(s);
  });
  const x0 = pw * 0.18, x1 = L * 0.56, z1 = L * 0.4, y0 = L * 0.06, y1 = L * 0.12, b = L * 0.09;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const path = new THREE.CurvePath();
  const mid = V(x1 - b, y1, -z1), mid2 = V(x1 - b, y1, z1);
  path.add(new THREE.LineCurve3(V(x0, y0, -z1), mid));
  path.add(new THREE.QuadraticBezierCurve3(mid, V(x1, y1, -z1), V(x1, y1, -z1 + b)));
  path.add(new THREE.LineCurve3(V(x1, y1, -z1 + b), V(x1, y1, z1 - b)));
  path.add(new THREE.QuadraticBezierCurve3(V(x1, y1, z1 - b), V(x1, y1, z1), mid2));
  path.add(new THREE.LineCurve3(mid2, V(x0, y0, z1)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 90, L * 0.028, 12), m.chrome));
  const grip = mesh(new THREE.CapsuleGeometry(L * 0.07, L * 0.46, 8, 20), m.rubber, x1, y1, 0);
  grip.rotation.x = Math.PI / 2; g.add(grip);
  return g;
}

// Raised lid panel with sloped edges
function raisedPanel(w, d, h, slope, mat) {
  const iw = w / 2 - slope, id = d / 2 - slope, r = slope * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-iw + r, -id); s.lineTo(iw - r, -id); s.quadraticCurveTo(iw, -id, iw, -id + r);
  s.lineTo(iw, id - r); s.quadraticCurveTo(iw, id, iw - r, id);
  s.lineTo(-iw + r, id); s.quadraticCurveTo(-iw, id, -iw, id - r);
  s.lineTo(-iw, -id + r); s.quadraticCurveTo(-iw, -id, -iw + r, -id);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.001, bevelEnabled: true, bevelThickness: h, bevelSize: slope, bevelSegments: 5, curveSegments: 8 });
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, mat); // top face at y = h
}

function buildPack(spec, label) {
  const m = mats();
  const [wmm, hmm, dmm] = spec.dims;
  const k = 2.2 / Math.max(wmm, hmm, dmm);
  const w = wmm * k, h = hmm * k, d = dmm * k;
  const tall = spec.shape === "tall", rick = spec.shape === "rickshaw";
  const root = new THREE.Group(), shell = new THREE.Group(), lid = new THREE.Group();
  root.add(shell, lid);
  const bodyMat = (rick ? m.sheet : m.body).clone(), lidMat = (rick ? m.sheet : m.body).clone();

  const tex = label && new THREE.CanvasTexture(label);
  if (tex) { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16; }
  const labelMat = new THREE.MeshBasicMaterial({ map: tex, color: 0xeeeeee, toneMapped: false, transparent: true, visible: !!tex }) /* unlit: keeps the printed colours exact */;
  const aspect = label ? label.width / label.height : 1.6;
  const labelMesh = (lw) => new THREE.Mesh(new THREE.PlaneGeometry(lw, lw / aspect), labelMat);

  let lidH, bodyH, bw = w, bd = d, stickerAnchor, plateTex;

  if (rick) {
    // Flanged lid screwed onto a slightly smaller box, label and handles on top
    const plate = w * 0.012, pan = w * 0.034;
    lidH = plate + pan; bodyH = h - lidH; bw = w * 0.915; bd = d * 0.91;
    lid.position.y = h / 2 - lidH;
    lid.add(mesh(new RoundedBoxGeometry(w, plate, d, 2, plate * 0.3), lidMat, 0, plate / 2, 0));
    const pz = -d * 0.012, pw = w * 0.885, pd = d * 0.85;
    const panel = raisedPanel(pw, pd, pan, w * 0.032, lidMat);
    panel.position.set(0, plate - 0.001, pz); lid.add(panel);
    const top = plate + pan;
    const st = labelMesh(w * 0.53); st.rotation.x = -Math.PI / 2; st.position.set(0, top + 0.003, pz - d * 0.035); lid.add(st);
    stickerAnchor = new THREE.Vector3(w * 0.22, h / 2, pz + d * 0.2);
    // screws round the flange
    const add = (x, z) => { const s = screw(w * 0.0085, m.chrome, m.chip); s.position.set(x, plate, z); s.rotation.y = x * 7 + z * 3; lid.add(s); };
    const ex = w / 2 - w * 0.024, ez = d / 2 - w * 0.022;
    for (let i = 0; i < 7; i++) { const x = -ex + w * 0.022 + (i / 6) * (2 * ex - w * 0.044); add(x, ez); add(x, -ez); }
    for (let i = 0; i < 5; i++) { const z = -ez + w * 0.045 + (i / 4) * (2 * ez - w * 0.09); add(ex, z); add(-ex, z); }
    // handles
    [-1, 1].forEach((sgn) => { const hd = handle(m, w * 0.185); hd.position.set(sgn * w * 0.318, top, pz - d * 0.035); if (sgn < 0) hd.rotation.y = Math.PI; lid.add(hd); });
    // silver name plates
    plateTex = new THREE.CanvasTexture(plateCanvas()); plateTex.colorSpace = THREE.SRGBColorSpace; plateTex.anisotropy = 8;
    const pm = new THREE.MeshBasicMaterial({ map: plateTex, color: 0xd4d6d8, toneMapped: false, transparent: true });
    [[-0.355, -0.33, Math.PI], [0.355, 0.33, 0]].forEach(([x, z, r]) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.098, w * 0.044), pm);
      p.rotation.set(-Math.PI / 2, 0, r); p.position.set(x * w, top + 0.003, z * d + pz); lid.add(p);
    });
    // mounting feet with bolt holes
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
      const fw = w * 0.055, fd = w * 0.075, t = w * 0.007, g = new THREE.Group();
      g.add(mesh(new RoundedBoxGeometry(fw, t, fd, 2, t * 0.4), bodyMat, sx * fw / 2, t / 2, 0));
      g.add(mesh(new RoundedBoxGeometry(t, w * 0.04, fd, 2, t * 0.4), bodyMat, sx * t / 2, w * 0.02, 0));
      g.add(mesh(new THREE.CylinderGeometry(w * 0.011, w * 0.011, 0.002, 20), m.hole, sx * fw * 0.6, t + 0.001, 0));
      g.position.set(sx * bw / 2, -h / 2, sz * (bd / 2 - fd * 0.55)); shell.add(g);
    }));
  } else {
    lidH = tall ? h * 0.049 : h * 0.07; bodyH = h - lidH;
    lid.position.y = h / 2 - lidH;
    lid.add(mesh(new RoundedBoxGeometry(w * 1.008, lidH, d * 1.01, 3, w * 0.006), lidMat, 0, lidH / 2, 0));
    if (tall) {
      const st = labelMesh(w * 0.982), sh = (w * 0.982) / aspect, sy = h * 0.021;
      st.position.set(0, sy, d / 2 + 0.004); shell.add(st);
      stickerAnchor = new THREE.Vector3(w * 0.5, sy + sh * 0.5, d / 2 + 0.02);
      // white pinstripes above and below the label, on the front only
      [sy + sh / 2 + h * 0.021, sy - sh / 2 - h * 0.013].forEach((y) => shell.add(mesh(new THREE.BoxGeometry(w * 1.001, h * 0.0035, 0.004), m.white, 0, y, d / 2 + 0.001)));
      // brass Phillips screws just under the lid
      const sr = w * 0.026, y = lidH - h * 0.07; // they hold the lid, so they lift with it
      [-1, 1].forEach((s) => {
        const f = screw(sr, m.brass, m.chip, true); f.rotation.x = Math.PI / 2; f.position.set(s * w * 0.345, y, d / 2); lid.add(f);
        [-0.3, 0.38].forEach((z) => { const q = screw(sr, m.brass, m.chip, true); q.rotation.z = -s * Math.PI / 2; q.position.set((s * w) / 2, y, z * d); lid.add(q); });
      });
      // ribbed conduit with sealant at the base
      const cx = w * 0.3, cz = -d * 0.2, r = w * 0.036, V = (x, y2, z) => new THREE.Vector3(x, y2, z);
      const curve = new THREE.CatmullRomCurve3([V(cx, lidH, cz), V(cx, lidH + h * 0.1, cz), V(cx - w * 0.03, lidH + h * 0.2, cz - d * 0.06), V(cx - w * 0.12, lidH + h * 0.27, cz - d * 0.2)]);
      lid.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, r * 0.86, 16), m.rubber));
      const rib = new THREE.TorusGeometry(r * 0.86, r * 0.17, 8, 22), N = 46;
      const ribs = new THREE.InstancedMesh(rib, m.rubber, N), o = new THREE.Object3D(), zAxis = V(0, 0, 1);
      for (let i = 0; i < N; i++) { const t = i / (N - 1); o.position.copy(curve.getPointAt(t)); o.quaternion.setFromUnitVectors(zAxis, curve.getTangentAt(t)); o.updateMatrix(); ribs.setMatrixAt(i, o.matrix); }
      lid.add(ribs);
      [[0, 0, 1.75], [0.9, 0.5, 1], [-1.0, 0.4, 1.05], [0.3, 1.1, 0.95], [-0.5, -1, 1], [1, -0.6, 0.85]].forEach(([x, z, s]) => {
        const b = mesh(new THREE.SphereGeometry(r * s, 16, 10), m.glue, cx + x * r, lidH, cz + z * r); b.scale.y = 0.5; lid.add(b);
      });
    } else {
      const lw = w * 0.4, st = labelMesh(lw);
      st.position.set(-w * 0.1, -h * 0.04, d / 2 + 0.004); shell.add(st);
      stickerAnchor = new THREE.Vector3(w * 0.1, h * 0.2, d / 2 + 0.02);
      [-1, 1].forEach((s) => { const hd = handle(m, d * 0.46); hd.position.set(s * w * 0.32, lidH, 0); if (s > 0) hd.rotation.y = Math.PI; lid.add(hd); });
      for (let i = 0; i < 3; i++) lid.add(mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.004, 18), m.hole, w * 0.46, lidH + 0.001, -d * 0.36 + i * 0.085));
    }
  }
  shell.add(mesh(new RoundedBoxGeometry(bw, bodyH, bd, 4, w * 0.008), bodyMat, 0, -h / 2 + bodyH / 2, 0));

  // Interior: cells, busbars, BMS
  const inner = new THREE.Group();
  const iw = bw * 0.88, id = bd * 0.82, ih = bodyH * 0.78;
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
    sticker: stickerAnchor,
    enclosure: new THREE.Vector3(bw / 2, -h * 0.25, bd / 2),
    cells: new THREE.Vector3(-iw * 0.25, -h / 2 + bodyH * 0.12 + ch * 0.5, d * 0.35),
    bms: new THREE.Vector3(0, bmsBaseY, 0),
  };

  return {
    root, lid, inner, bms, rick, bms0: bmsBaseY, lidY: lid.position.y, h, w, d,
    shellMats: rick ? [bodyMat] : [bodyMat, labelMat], anchors,
    cells, tops, bars, basePos, cellY: -h / 2 + bodyH * 0.12 + ch / 2, ch,
    dispose() {
      root.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      [tex, plateTex, bodyMat, lidMat, labelMat].forEach((x) => x && x.dispose());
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
    const token = (this._token = (this._token || 0) + 1);
    await fontsReady;
    const label = await labelCanvas(spec);
    if (token !== this._token) return;
    const old = this.pack;
    if (old && !instant) {
      this._anim = { from: old.root.scale.x, to: 0.001, t: 0, obj: old.root };
      await new Promise((res) => setTimeout(res, 260));
      if (token !== this._token) return;
    }
    // Remove every previous pack (also any left over from fast clicking)
    [...this.stage.children].forEach((c) => { this.stage.remove(c); });
    if (old) old.dispose();
    const p = buildPack(spec, label);
    if (old && old.rick !== p.rick) this._camSet = false; // e-rickshaw packs are seen from higher up, as the label is on top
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
    const dist = radius / Math.sin(THREE.MathUtils.degToRad(this.camera.fov / 2)) * (this.camera.aspect < 1 ? 1 / this.camera.aspect * 0.85 : 0.9) * (p.rick ? 0.88 : 1);
    const dir = (p.rick ? new THREE.Vector3(0.5, 1.55, 1.5) : new THREE.Vector3(1.0, this.opts.tilt + 0.25, 1.7)).normalize();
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
    p.lid.position.y = p.lidY + t * p.h * (p.rick ? 1.5 : 0.58);
    this.stage.scale.setScalar(1 - t * 0.24); // keeps the lifted lid in view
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
    this.stage.position.y = Math.sin(time * 1.2) * 0.025 - (this.pack ? this.explode * this.pack.h * (this.pack.rick ? 0.5 : 0.3) : 0);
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
