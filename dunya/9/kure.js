"use strict";
/* Canlı Dünya — küre: kara, gece, bulut, yağmur, kutup ışığı, uçak, deprem, doğa olayı, uzay istasyonu. Harita harita.json'da (Natural Earth). */
const YAKIN_COK = 60;
/** Her kıyı halkasının enlem-boylam köşeleri ve sınır kutusu: tam arkada kalan noktanın karada olup olmadığı buradan bulunur. */
function halkaDuz(j) {
  const d = j.k.map(k => { const v = []; let x = 0, y = 0; for (let i = 0; i < k.length; i += 2) { x += k[i]; y += k[i + 1]; v.push(x / 20, y / 20); } return v; });
  return j.h.map(h => { const v = []; let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const n of h) { const k = d[n < 0 ? ~n : n], u = k.length / 2; for (let i = 0; i < u; i++) { const q = (n < 0 ? u - 1 - i : i) * 2, x = k[q], y = k[q + 1]; v.push(x, y); a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); } } return { v, a, b, c, e }; });
}
function halkaIcinde(h, x, y) { if (x < h.a || x > h.c || y < h.b || y > h.e) return false; let ic = false; const v = h.v; for (let i = 0, j = v.length - 2; i < v.length; j = i, i += 2) if ((v[i + 1] > y) !== (v[j + 1] > y) && x < (v[j] - v[i]) * (y - v[i + 1]) / (v[j + 1] - v[i + 1]) + v[i]) ic = !ic; return ic; }
function haritaCoz(j) {
  const yay = j.k.map(k => { const v = new Float32Array(k.length / 2 * 3); let x = 0, y = 0; for (let i = 0, n = 0; i < k.length; i += 2) { x += k[i]; y += k[i + 1]; const b = birim(y / 20, x / 20); v[n++] = b[0]; v[n++] = b[1]; v[n++] = b[2]; } return v; });
  const yer = j.y.filter(y => y[3]).map(y => ({ la: y[0] / 100, lo: y[1] / 100, n: y[2] * (y[4] === "TR" ? 6 : 1) + (y[4] === "TR" ? 4 : 0), ad: y[3], u: y[4], v: birim(y[0] / 100, y[1] / 100) })).sort((a, b) => b.n - a.n);
  return { yay, halka: j.h, duz: halkaDuz(j), sinir: j.s, yer };
}
const SEKIL = { ucak: new Path2D("M0-11C1-11 1.600-9 1.600-7V-2.500L11 3.500V6L1.600 3V7.500L4.200 9.600V11.200L0 10-4.200 11.200V9.600L-1.600 7.500V3L-11 6V3.500L-1.600-2.500V-7C-1.600-9-1-11 0-11Z"), heli: new Path2D("M-1.200-9H1.200V-2A3.500 3.500 0 0 1 1 5V10H3V11.500H-3V10H-1V5A3.500 3.500 0 0 1-1.200-2ZM-10-1.500H10V0H-10Z") };

class Kure {
  constructor(tuval, veri, h, secildi) {
    this.t = tuval; this.c = tuval.getContext("2d"); this.v = veri; this.la = h.la; this.lo = h.lo; this.z = h.z; this.secildi = secildi; this.sec = null;
    this.kat = {}; this.ucak = new Map(); this.deprem = []; this.olay = []; this.ist = null; this.ben = null; this.karo = null; this.bulut = null; this.isik = null; this.gun = [0, 0, 1]; this.vurus = [];
    this.p = new Map(); this.hiz = [0, 0]; this.cizim = 0; this.agir = 0; this.bitti = false; this.ort = document.createElement("canvas"); this.oc = this.ort.getContext("2d");
    this.boya = () => { this.cizim = 0; if (!this.bitti) this.ciz(); };
    tuval.addEventListener("pointerdown", ev => this.bas(ev)); tuval.addEventListener("pointermove", ev => this.oynat(ev));
    for (const n of ["pointerup", "pointercancel"]) tuval.addEventListener(n, ev => this.birak(ev));
    tuval.addEventListener("wheel", ev => { ev.preventDefault(); this.dur(); this.yakinlas(Math.exp(-ev.deltaY / 400)); }, { passive: false });
    this.olc();
  }
  olc() { const k = this.t.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); if (!k.width || !k.height) return; this.g = k.width; this.y = k.height; this.d = d; this.t.width = Math.round(k.width * d); this.t.height = Math.round(k.height * d); this.iste(); }
  iste() { if (!this.cizim && !this.bitti) this.cizim = requestAnimationFrame(this.boya); }
  get r() { return Math.min(this.g, this.y) / 2 * .93 * this.z; }
  /** Görünen yarı genişlik, km. */
  get km() { return Math.min(10000, 6371 * Math.asin(Math.min(1, Math.hypot(this.g, this.y) / 2 / this.r))); }
  dur() { cancelAnimationFrame(this.ucus); this.ucus = 0; this.hiz = [0, 0]; }
  kapat() { this.bitti = true; this.dur(); cancelAnimationFrame(this.cizim); clearTimeout(this.dinlen); }
  yakinlas(k) { this.z = Math.max(1, Math.min(YAKIN_COK, this.z * k)); this.iste(); }
  don(dx, dy) { const r = this.r; this.lo = boy180(this.lo - dx / r / RAD / Math.max(.25, Math.cos(this.la * RAD))); this.la = Math.max(-85, Math.min(85, this.la + dy / r / RAD)); this.iste(); }
  uc(la, lo, z) {
    this.dur(); const a = [this.la, this.lo, this.z], f = boy180(lo - this.lo), bas = performance.now(), sure = matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 750;
    const adim = s => { const q = sure ? Math.min(1, Math.max(0, s - bas) / sure) : 1, k = q * q * (3 - 2 * q); this.la = a[0] + (la - a[0]) * k; this.lo = boy180(a[1] + f * k); this.z = a[2] * Math.pow(z / a[2], k); this.iste(); this.ucus = q < 1 && !this.bitti ? requestAnimationFrame(adim) : 0; if (q >= 1 && this.durdu) this.durdu(); }; adim(bas);
  }
  konum(ev) { const k = this.t.getBoundingClientRect(); return { x: ev.clientX - k.left, y: ev.clientY - k.top, z: ev.timeStamp }; }
  bas(ev) { this.dur(); this.takip = false; try { this.t.setPointerCapture(ev.pointerId); } catch (x) {} const k = this.konum(ev); this.p.set(ev.pointerId, k); if (this.p.size === 1) { this.ilk = k; this.tik = true; } else this.tik = false; }
  oynat(ev) {
    const o = this.p.get(ev.pointerId); if (!o) return; const k = this.konum(ev);
    if (this.p.size === 1) { if (this.tik && Math.hypot(k.x - this.ilk.x, k.y - this.ilk.y) < 9) return; if (this.tik) { this.tik = false; this.p.set(ev.pointerId, k); return; } const dt = Math.max(1, k.z - o.z); this.hiz = [(k.x - o.x) / dt, (k.y - o.y) / dt]; this.son = k.z; this.don(k.x - o.x, k.y - o.y); }
    else if (this.p.size === 2) { const b = [...this.p].find(x => x[0] !== ev.pointerId)[1], e1 = Math.hypot(o.x - b.x, o.y - b.y), y1 = Math.hypot(k.x - b.x, k.y - b.y); if (e1 > 10 && y1 > 10) this.yakinlas(y1 / e1); this.don((k.x - o.x) / 2, (k.y - o.y) / 2); }
    this.p.set(ev.pointerId, k);
  }
  birak(ev) {
    if (!this.p.delete(ev.pointerId) || this.p.size) { this.hiz = [0, 0]; return; } const bit = () => { if (this.durdu) this.durdu(); };
    if (ev.type === "pointercancel") { this.hiz = [0, 0]; this.tik = false; bit(); return; }
    if (this.tik) { this.tik = false; const y = this.bul(this.ilk.x, this.ilk.y), s = ev.timeStamp; if (!y && s - (this.sonTik || 0) < 350) { this.sonTik = 0; const n = this.nokta(this.ilk.x, this.ilk.y); if (n) this.uc(n.la, n.lo, Math.min(YAKIN_COK, this.z * 2.2)); return; } this.sonTik = s; this.secildi(y); return; }
    if (ev.timeStamp - this.son > 60 || Math.hypot(...this.hiz) < .15) { bit(); return; }
    let o = performance.now(); const kay = s => { const dt = Math.min(40, Math.max(0, s - o)); o = s; this.don(this.hiz[0] * dt, this.hiz[1] * dt); const f = Math.exp(-dt / 260); this.hiz = [this.hiz[0] * f, this.hiz[1] * f]; const s2 = Math.hypot(...this.hiz) > .02 && !this.bitti; this.ucus = s2 ? requestAnimationFrame(kay) : 0; if (!s2) bit(); }; this.ucus = requestAnimationFrame(kay);
  }
  donusum() { const a = this.la * RAD, o = this.lo * RAD; this.m = [Math.cos(o), Math.sin(o), Math.sin(a), Math.cos(a)]; }
  ekran(v) { const [co, so, sa, ca] = this.m, x = v[0] * co - v[2] * so, q = v[0] * so + v[2] * co; return [this.g / 2 + x * this.r, this.y / 2 - (v[1] * ca - q * sa) * this.r, v[1] * sa + q * ca]; }
  /** Ekran noktası → yeryüzü; kürenin dışındaysa null. */
  nokta(px, py) { this.donusum(); const [co, so, sa, ca] = this.m, x = (px - this.g / 2) / this.r, e = (this.y / 2 - py) / this.r, d = 1 - x * x - e * e; if (d < 0) return null; const w = Math.sqrt(d), q = -e * sa + w * ca; return { la: Math.asin(Math.max(-1, Math.min(1, e * ca + w * sa))) / RAD, lo: Math.atan2(x * co + q * so, -x * so + q * co) / RAD }; }
  bul(x, y) { let en = null, ep = 1e9; for (const v of this.vurus) { const u = Math.hypot(v.x - x, v.y - y); if (u > v.r) continue; const p = u + v.a; if (p < ep) { ep = p; en = v.n; } } return en; }

  /** Gece, bulut, yağmur ve kutup ışığı: ekranın küçük kopyasında her nokta için yeryüzü yeri bulunup renk toplanır. Görüntü değişmediyse eski kopya yeniden kullanılır. */
  ortu(q) {
    const g = Math.ceil(this.g / q), h = Math.ceil(this.y / q), cx = this.g / 2, cy = this.y / 2, r = this.r, G = this.gun, gc = this.kat.gece, K = this.kat.yagmur ? this.karo : null, C = this.kat.bulut ? this.bulut : null, I = this.kat.isik ? this.isik : null;
    const ad = [g, h, q, this.la.toFixed(4), this.lo.toFixed(4), this.z.toFixed(4), gc ? G.map(x => x.toFixed(3)).join() : "", K ? K.ad + "/" + K.t : "", C ? C.ad + "/" + C.t : "", I ? this.isikZ || 1 : ""].join("|");
    if (this.ortA !== ad) {
      this.ortA = ad; this.ortS = (this.ortS || 0) + 1; if (this.ort.width !== g || this.ort.height !== h) { this.ort.width = g; this.ort.height = h; }
      const im = this.oc.createImageData(g, h), D = im.data, [co, so, sa, ca] = this.m, tn = K ? 1 << K.z : 1, cn = C ? 1 << C.z : 1, P2 = 2 * Math.PI;
      for (let j = 0, n = 0; j < h; j++) { const e = (cy - (j + .5) * q) / r, e2 = e * e; if (e2 >= 1) { n += g * 4; continue; } for (let i = 0; i < g; i++, n += 4) {
        const x = ((i + .5) * q - cx) / r, d = 1 - x * x - e2; if (d <= 0) continue; const w = Math.sqrt(d), v1 = e * ca + w * sa, k = -e * sa + w * ca, v0 = x * co + k * so, v2 = -x * so + k * co; let R = 0, Y = 0, B = 0, A = 0, my = 0, mx = 0;
        if (K || C) { const s = Math.max(-.9962, Math.min(.9962, v1)); my = .5 - Math.log((1 + s) / (1 - s)) / (2 * P2); mx = Math.atan2(v0, v2) / P2 + .5; }
        if (C) { const ty = my * cn, tx = mx * cn, a0 = Math.floor(tx) % cn, b0 = Math.floor(ty), t = C.m[b0 * cn + a0]; if (t) { const p = t[((Math.floor((ty - b0) * 256) * 256) + Math.floor((tx - Math.floor(tx)) * 256)) * 4]; if (p > 132) { A = Math.min(.86, (p - 132) / 62); R = Y = B = 238; } } }
        if (gc) { const s = v0 * G[0] + v1 * G[1] + v2 * G[2]; if (s < .02) { const a = Math.min(1, (.02 - s) / .28) * .55, o = a + A * (1 - a); R = (2 * a + R * A * (1 - a)) / o; Y = (6 * a + Y * A * (1 - a)) / o; B = (22 * a + B * A * (1 - a)) / o; A = o; } }
        if (I && (v1 > .55 || v1 < -.55)) { const la = Math.asin(v1) / RAD + 90, lo = (Math.atan2(v0, v2) / RAD + 360) % 360, a0 = Math.floor(lo) % 360, b0 = Math.min(179, Math.floor(la)), fa = lo - Math.floor(lo), fb = la - b0, a1 = (a0 + 1) % 360, t = (I[a0 * 181 + b0] * (1 - fa) + I[a1 * 181 + b0] * fa) * (1 - fb) + (I[a0 * 181 + b0 + 1] * (1 - fa) + I[a1 * 181 + b0 + 1] * fa) * fb; if (t > 4) { const a = Math.min(.8, (t - 4) / 45), o = a + A * (1 - a); R = (90 * a + R * A * (1 - a)) / o; Y = (255 * a + Y * A * (1 - a)) / o; B = (150 * a + B * A * (1 - a)) / o; A = o; } }
        if (K) { const ty = my * tn, tx = mx * tn, a0 = Math.floor(tx) % tn, b0 = Math.floor(ty), t = K.m[b0 * tn + a0]; if (t) { const o = ((Math.floor((ty - b0) * 256) * 256) + Math.floor((tx - Math.floor(tx)) * 256)) * 4; if (t[o + 3]) { const a = t[o + 3] / 255 * .88, z = a + A * (1 - a); R = (t[o] * a + R * A * (1 - a)) / z; Y = (t[o + 1] * a + Y * A * (1 - a)) / z; B = (t[o + 2] * a + B * A * (1 - a)) / z; A = z; } } }
        if (A) { D[n] = R; D[n + 1] = Y; D[n + 2] = B; D[n + 3] = A * 255; }
      } }
      this.oc.putImageData(im, 0, 0);
    }
    this.c.save(); this.c.beginPath(); this.c.arc(cx, cy, r, 0, 7); this.c.clip(); this.c.imageSmoothingEnabled = true; this.c.drawImage(this.ort, 0, 0, g * q, h * q); this.c.restore();
  }
  ciz() {
    const bas = performance.now(), c = this.c, { g, y: yk, d } = this, r = this.r, cx = g / 2, cy = yk / 2, hareket = this.p.size > 0 || !!this.ucus, renk = Kure.renk, simdi = Date.now(); this.vurus = [];
    this.donusum(); const [co, so, sa, ca] = this.m; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, g, yk);
    if (r < Math.max(g, yk)) { const h = c.createRadialGradient(cx, cy, r * .97, cx, cy, r * 1.13); h.addColorStop(0, "rgba(86,160,255,.5)"); h.addColorStop(.35, "rgba(60,120,230,.17)"); h.addColorStop(1, "rgba(40,90,200,0)"); c.fillStyle = h; c.beginPath(); c.arc(cx, cy, r * 1.13, 0, 7); c.fill(); }
    c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = renk.deniz; c.fill();
    const yay = (n, ilk) => { const k = this.v.yay[n < 0 ? ~n : n], u = k.length / 3; for (let i = ilk ? 0 : 1; i < u; i++) { const j = (n < 0 ? u - 1 - i : i) * 3, vx = k[j], vy = k[j + 1], vz = k[j + 2]; let x = vx * co - vz * so; const q = vx * so + vz * co; let e2 = vy * ca - q * sa; if (vy * sa + q * ca < 0) { const b = Math.hypot(x, e2) || 1; x /= b; e2 /= b; } if (ilk && !i) c.moveTo(cx + x * r, cy - e2 * r); else c.lineTo(cx + x * r, cy - e2 * r); } };
    const onde = n => { const k = this.v.yay[n < 0 ? ~n : n]; for (let j = 0; j < k.length; j += 3) if (k[j + 1] * sa + (k[j] * so + k[j + 2] * co) * ca > 0) return true; return false; };
    const ax = boy180(this.lo + 180), ay = -this.la; c.beginPath(); this.v.halka.forEach((h, s) => { if (!h.some(onde)) return; h.forEach((n, i) => yay(n, !i)); c.closePath(); if (halkaIcinde(this.v.duz[s], ax, ay)) { c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, 7); c.closePath(); } }); c.fillStyle = renk.kara; c.fill("evenodd");
    if (!(hareket && this.agir > 3)) { c.beginPath(); for (const n of this.v.sinir) { const k = this.v.yay[n]; let acik = false; for (let j = 0; j < k.length; j += 3) { const q = k[j] * so + k[j + 2] * co; if (k[j + 1] * sa + q * ca <= 0) { acik = false; continue; } const x = cx + (k[j] * co - k[j + 2] * so) * r, y = cy - (k[j + 1] * ca - q * sa) * r; if (acik) c.lineTo(x, y); else c.moveTo(x, y); acik = true; } } c.strokeStyle = renk.sinir; c.lineWidth = 1; c.stroke(); }
    if (this.kat.gece || this.kat.yagmur && this.karo || this.kat.bulut && this.bulut || this.kat.isik && this.isik) this.ortu(hareket ? 4 : this.agir > 3 ? 3 : 2);
    this.etiket = []; this.adlar(hareket); if (this.kat.hava && this.hava) this.havaCiz(); if (this.rota) this.rotaCiz(); if (this.kat.olay) this.olaylar(); if (this.kat.deprem) this.depremler(simdi); if (this.kat.ist && this.ist) this.istasyon(simdi); if (this.kat.ucak) this.ucaklar(simdi);
    if (this.ben) { const k = this.ekran(this.ben.v); if (k[2] > 0) { c.fillStyle = "rgba(77,163,255,.28)"; c.beginPath(); c.arc(k[0], k[1], 15, 0, 7); c.fill(); c.fillStyle = "#4DA3FF"; c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.beginPath(); c.arc(k[0], k[1], 6.5, 0, 7); c.fill(); c.stroke(); } }
    if (this.sec) { const v = this.secYer(simdi), k = v && this.ekran(v); if (k && k[2] > 0) { c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(k[0], k[1], 19, 0, 7); c.stroke(); } }
    const sure = performance.now() - bas; this.agir = sure > 34 ? Math.min(9, this.agir + 1) : Math.max(0, this.agir - .5); clearTimeout(this.dinlen); if (hareket) this.dinlen = setTimeout(() => this.iste(), 160);
  }
  secYer(s) { const n = this.sec; if (n.tur === "ucak") { const u = this.ucak.get(n.id); return u ? this.ucakYer(u, s) : null; } if (n.tur === "ist") return this.ist ? this.ist.v : null; return n.v; }
  /** Son bilinen yerden hızı ve yönüyle ilerletir: veri gelmeden de akar. */
  ucakYer(u, s) { const t = Math.min(90, (s - u.z) / 1000), a = u.hiz * .514444 * t / 6371000; if (u.yon == null || a < 1e-7) return birim(u.la, u.lo); const y = u.yon * RAD, l = u.la * RAD, l2 = Math.asin(Math.sin(l) * Math.cos(a) + Math.cos(l) * Math.sin(a) * Math.cos(y)); return birim(l2 / RAD, u.lo + Math.atan2(Math.sin(y) * Math.sin(a) * Math.cos(l), Math.cos(a) - Math.sin(l) * Math.sin(l2)) / RAD); }
  ucaklar(s) {
    const c = this.c, b = Math.max(.55, Math.min(1.25, .42 + .19 * Math.log2(this.z))), yaz = this.z > 14, ad = []; c.lineWidth = 1.2;
    for (const u of this.ucak.values()) { const v = this.ucakYer(u, s), k = this.ekran(v); if (k[2] < .03 || k[0] < -20 || k[1] < -20 || k[0] > this.g + 20 || k[1] > this.y + 20) continue; let a = 0; if (u.yon != null) { const y = u.yon * RAD, la = Math.asin(Math.max(-1, Math.min(1, v[1]))), lo = Math.atan2(v[0], v[2]), w = this.ekran(birim((la + .002 * Math.cos(y)) / RAD, (lo + .002 * Math.sin(y) / Math.max(.05, Math.cos(la))) / RAD)); a = Math.atan2(w[0] - k[0], k[1] - w[1]); }
      const acil = u.acil, sec = this.sec && this.sec.tur === "ucak" && this.sec.id === u.id; c.save(); c.translate(k[0], k[1]); c.rotate(a); const o = b * (sec ? 1.35 : 1) * (u.kat === "A5" ? 1.2 : u.kat === "A1" ? .8 : 1); c.scale(o, o); c.fillStyle = acil ? "#FF5A4D" : sec ? "#fff" : "#FFD23F"; c.strokeStyle = "rgba(4,10,24,.85)"; const p = u.kat === "A7" ? SEKIL.heli : SEKIL.ucak; c.stroke(p); c.fill(p); c.restore();
      this.vurus.push({ x: k[0], y: k[1], r: 26, a: 0, n: { tur: "ucak", id: u.id } }); if ((yaz || sec) && u.ad) ad.push([k, u.ad, sec]); }
    c.font = "600 12px " + Kure.yazi; for (const [k, m, sec] of ad.slice(0, 40)) this.yaz(k[0] + 13, k[1], m, sec ? "#fff" : "#FFE9A6", sec);
  }
  depremler(s) {
    const c = this.c, f = Math.pow(this.z, .22); for (const e of this.deprem) { const k = this.ekran(e.v); if (k[2] < .02 || k[0] < -30 || k[1] < -30 || k[0] > this.g + 30 || k[1] > this.y + 30) continue; const sa = (s - e.z) / 36e5, r = Math.max(2.5, (Math.pow(e.b, 1.75) * .42 + 1.5) * f), rk = sa < 1 ? "255,84,72" : sa < 6 ? "255,138,76" : sa < 24 ? "255,186,92" : "205,176,140";
      c.fillStyle = `rgba(${rk},.38)`; c.strokeStyle = `rgb(${rk})`; c.lineWidth = 1.5; c.beginPath(); c.arc(k[0], k[1], r, 0, 7); c.fill(); c.stroke(); if (sa < 1) { const t = s % 2000 / 2000; c.strokeStyle = `rgba(${rk},${(1 - t).toFixed(2)})`; c.beginPath(); c.arc(k[0], k[1], r + 22 * t, 0, 7); c.stroke(); this.canli = true; }
      this.vurus.push({ x: k[0], y: k[1], r: Math.max(20, r), a: 6 - e.b, n: { tur: "deprem", id: e.id, v: e.v, e } }); if (e.b >= 5 || this.z > 9 && e.b >= 3) this.yaz(k[0] + r + 5, k[1], sayi(e.b, 1), "#fff"); }
  }
  /** Rüzgâr ve sıcaklık: ok rüzgârın estiği yönü gösterir (kuzeye göre ekranda döndürülür), boyu hıza göre uzar; yanında derece. */
  havaCiz() { const c = this.c; c.lineCap = "round"; c.font = "600 11px " + Kure.yazi; c.textAlign = "left"; c.textBaseline = "middle"; for (const h of this.hava) { const k = this.ekran(h.v); if (k[2] < .15 || k[0] < 10 || k[1] < 10 || k[0] > this.g - 10 || k[1] > this.y - 10) continue; const r = havaRenk(h.s);
      if (h.y != null && h.r >= 3) { const n = this.ekran(h.k), a = Math.atan2(n[1] - k[1], n[0] - k[0]) + (h.y + 180) * RAD, b = 7 + Math.min(16, h.r / 3), ux = Math.cos(a), uy = Math.sin(a), x1 = k[0] + ux * b, y1 = k[1] + uy * b; c.strokeStyle = "rgba(4,10,24,.8)"; c.lineWidth = 4; for (let g = 0; g < 2; g++) { c.beginPath(); c.moveTo(k[0] - ux * b, k[1] - uy * b); c.lineTo(x1, y1); c.moveTo(x1 - ux * 6 - uy * 4, y1 - uy * 6 + ux * 4); c.lineTo(x1, y1); c.lineTo(x1 - ux * 6 + uy * 4, y1 - uy * 6 - ux * 4); c.stroke(); c.strokeStyle = r; c.lineWidth = 1.8; } }
      else { c.fillStyle = r; c.beginPath(); c.arc(k[0], k[1], 2.5, 0, 7); c.fill(); }
      const m = Math.round(h.s) + "°"; c.strokeStyle = "rgba(4,10,24,.85)"; c.lineWidth = 3; c.strokeText(m, k[0] + 9, k[1] - 12); c.fillStyle = r; c.fillText(m, k[0] + 9, k[1] - 12); } c.textAlign = "start"; c.textBaseline = "alphabetic"; }
  /** Seçilen uçağın kalkış-varış yayı: kesik çizgi, iki ucunda nokta. */
  rotaCiz() { const c = this.c, l = this.rota; c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.beginPath(); let a = false; for (const v of l) { const w = this.ekran(v); if (w[2] < .02) { a = false; continue; } if (a) c.lineTo(w[0], w[1]); else c.moveTo(w[0], w[1]); a = true; } c.stroke(); c.setLineDash([]); c.fillStyle = "#fff"; for (const v of [l[0], l[l.length - 1]]) { const w = this.ekran(v); if (w[2] >= .02) { c.beginPath(); c.arc(w[0], w[1], 3, 0, 7); c.fill(); } } }
  olaylar() { const c = this.c; for (const e of this.olay) { const k = this.ekran(e.v); if (k[2] < .02 || k[0] < -20 || k[1] < -20 || k[0] > this.g + 20 || k[1] > this.y + 20) continue; if (e.iz && e.iz.length > 1) { c.strokeStyle = "rgba(200,190,255,.7)"; c.lineWidth = 2; c.beginPath(); let a = false; for (const v of e.iz) { const w = this.ekran(v); if (w[2] < .02) { a = false; continue; } if (a) c.lineTo(w[0], w[1]); else c.moveTo(w[0], w[1]); a = true; } c.stroke(); } c.fillStyle = "rgba(7,13,28,.82)"; c.beginPath(); c.arc(k[0], k[1], 13, 0, 7); c.fill(); c.save(); c.translate(k[0] - 9, k[1] - 9); c.scale(.75, .75); c.fillStyle = e.renk; c.fill(e.sekil); c.restore(); this.vurus.push({ x: k[0], y: k[1], r: 22, a: 4, n: { tur: "olay", id: e.id, v: e.v, e } }); } }
  istasyon(s) {
    const c = this.c, i = this.ist; c.lineWidth = 2; for (const [l, rk, kes] of [[i.arka, "rgba(126,231,255,.35)", []], [i.on, "rgba(126,231,255,.85)", [5, 6]]]) { c.strokeStyle = rk; c.setLineDash(kes); c.beginPath(); let a = false; for (const v of l) { const k = this.ekran(v); if (k[2] < 0) { a = false; continue; } if (a) c.lineTo(k[0], k[1]); else c.moveTo(k[0], k[1]); a = true; } c.stroke(); } c.setLineDash([]);
    const k = this.ekran(i.v); if (k[2] < 0) return; c.fillStyle = "#7EE7FF"; c.strokeStyle = "#04101E"; c.lineWidth = 1.5; c.save(); c.translate(k[0], k[1]); c.rotate(-.5); for (const [x, y, w, h] of [[-15, -6, 9, 12], [6, -6, 9, 12], [-6, -1.5, 12, 3], [-3, -5, 6, 10]]) { c.strokeRect(x, y, w, h); c.fillRect(x, y, w, h); } c.restore(); this.vurus.push({ x: k[0], y: k[1], r: 28, a: -4, n: { tur: "ist", id: "ist" } }); c.font = "600 12px " + Kure.yazi; this.yaz(k[0] + 18, k[1], "Uzay istasyonu", "#BFF3FF");
  }
  /** Üst üste binmeyen yazı. */
  yaz(x, y, m, renk, zorla) { const c = this.c, w = c.measureText(m).width; if (!zorla && (x < 2 || y < 9 || x + w > this.g - 2 || y > this.y - 9 || this.etiket.some(q => x < q[2] && x + w > q[0] && y - 8 < q[3] && y + 8 > q[1]))) return false; this.etiket.push([x - 4, y - 8, x + w + 4, y + 8]); c.textBaseline = "middle"; c.lineJoin = "round"; c.strokeStyle = "rgba(4,10,24,.8)"; c.lineWidth = 3.5; c.strokeText(m, x, y); c.fillStyle = renk; c.fillText(m, x, y); return true; }
  adlar(hareket) {
    if (hareket && this.agir > 3) return; const c = this.c, en = this.z < 1.6 ? 6 : this.z < 4 ? 12 : 22; let n = 0; c.font = "500 12.5px " + Kure.yazi;
    for (const s of this.v.yer) { if (n >= en) break; const k = this.ekran(s.v); if (k[2] < .25 || k[0] < 0 || k[1] < 0 || k[0] > this.g || k[1] > this.y) continue; if (!this.yaz(k[0] + 6, k[1], s.ad, "#C9D6E8")) continue; c.fillStyle = "#C9D6E8"; c.beginPath(); c.arc(k[0], k[1], 2.2, 0, 7); c.fill(); n++; this.vurus.push({ x: k[0] + 14, y: k[1], r: 24, a: 14, n: { tur: "sehir", id: s.ad + s.u, v: s.v, s } }); }
  }
}
Kure.renk = { deniz: "#123B78", kara: "#2F7F63", sinir: "rgba(8,34,46,.6)" }; Kure.yazi = "Roboto,system-ui,sans-serif";
