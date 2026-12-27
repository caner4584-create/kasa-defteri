"use strict";
/* Tatlı Radyo — dünya haritası: döndürülen küre, radyosu olan şehirler, dokununca o şehrin radyoları.
   Harita ve şehirler harita.json'da (arac/harita.py üretir); radyolar dokununca rehberden gelir. uyg.js'ten önce yüklenir, onun işlevlerini çağrı anında kullanır. */
const RAD = Math.PI / 180, YER_KM = 45, YAKIN_EN = 1, YAKIN_COK = 16;
const birim = (la, lo) => { const c = Math.cos(la * RAD); return [c * Math.sin(lo * RAD), Math.sin(la * RAD), c * Math.cos(lo * RAD)]; };
const araKm = (a, b, c, d) => { const x = birim(a, b), y = birim(c, d); return 6371 * Math.acos(Math.max(-1, Math.min(1, x[0] * y[0] + x[1] * y[1] + x[2] * y[2]))); };

/** Her kıyı halkasının enlem-boylam köşeleri ve sınır kutusu: tam arkada kalan noktanın karada olup olmadığı buradan bulunur. */
function halkaDuz(j) {
  const d = j.k.map(k => { const v = []; let x = 0, y = 0; for (let i = 0; i < k.length; i += 2) { x += k[i]; y += k[i + 1]; v.push(x / 20, y / 20); } return v; });
  return j.h.map(h => { const v = []; let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const n of h) { const k = d[n < 0 ? ~n : n], u = k.length / 2; for (let i = 0; i < u; i++) { const q = (n < 0 ? u - 1 - i : i) * 2, x = k[q], y = k[q + 1]; v.push(x, y); a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); } } return { v, a, b, c, e }; });
}
function halkaIcinde(h, x, y) { if (x < h.a || x > h.c || y < h.b || y > h.e) return false; let ic = false; const v = h.v; for (let i = 0, j = v.length - 2; i < v.length; j = i, i += 2) if ((v[i + 1] > y) !== (v[j + 1] > y) && x < (v[j] - v[i]) * (y - v[i + 1]) / (v[j + 1] - v[i + 1]) + v[i]) ic = !ic; return ic; }
/** harita.json → çizime hazır veri: her yay birim küre üzerinde nokta dizisi. */
function haritaCoz(j) {
  const yay = j.k.map(k => { const v = new Float32Array(k.length / 2 * 3); let x = 0, y = 0; for (let i = 0, n = 0; i < k.length; i += 2) { x += k[i]; y += k[i + 1]; const b = birim(y / 20, x / 20); v[n++] = b[0]; v[n++] = b[1]; v[n++] = b[2]; } return v; });
  const yer = j.y.map(y => ({ la: y[0] / 100, lo: y[1] / 100, n: y[2], ad: y[3], u: y[4], v: birim(y[0] / 100, y[1] / 100) }));
  return { yay, halka: j.h, duz: halkaDuz(j), sinir: j.s, yer, belirsiz: new Set(j.b.map(b => b[0] + "," + b[1])) };
}

/** Küre: çizer, döndürür, yaklaştırır. secildi(yer) dokunulan şehri bildirir. */
class Kure {
  constructor(tuval, veri, h, secildi) {
    this.t = tuval; this.c = tuval.getContext("2d"); this.v = veri; this.la = h.la; this.lo = h.lo; this.z = h.z; this.sec = null; this.secildi = secildi;
    this.p = new Map(); this.hiz = [0, 0]; this.cizim = 0; this.agir = 0; this.bitti = false;
    this.boya = () => { this.cizim = 0; if (!this.bitti) this.ciz(); };
    tuval.addEventListener("pointerdown", ev => this.bas(ev)); tuval.addEventListener("pointermove", ev => this.oynat(ev));
    for (const n of ["pointerup", "pointercancel"]) tuval.addEventListener(n, ev => this.birak(ev));
    tuval.addEventListener("wheel", ev => { ev.preventDefault(); this.dur(); this.yakinlas(Math.exp(-ev.deltaY / 400)); }, { passive: false });
    this.olc();
  }
  olc() {
    const k = this.t.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); if (!k.width || !k.height) return;
    this.g = k.width; this.y = k.height; this.d = d; this.t.width = Math.round(k.width * d); this.t.height = Math.round(k.height * d); this.iste();
  }
  iste() { if (!this.cizim && !this.bitti) this.cizim = requestAnimationFrame(this.boya); }
  get r() { return Math.min(this.g, this.y) / 2 * .93 * this.z; }
  dur() { cancelAnimationFrame(this.ucus); this.ucus = 0; this.hiz = [0, 0]; }
  kapat() { this.bitti = true; this.dur(); cancelAnimationFrame(this.cizim); }
  yakinlas(k) { this.z = Math.max(YAKIN_EN, Math.min(YAKIN_COK, this.z * k)); this.iste(); }
  don(dx, dy) {
    const r = this.r; this.lo -= dx / r / RAD / Math.max(.25, Math.cos(this.la * RAD)); this.la = Math.max(-80, Math.min(80, this.la + dy / r / RAD));
    this.lo = (this.lo + 540) % 360 - 180; if (this.lo < -180) this.lo += 360; this.iste();
  }
  /** Yumuşakça bir yere gider. */
  uc(la, lo, z) {
    this.dur(); const a = [this.la, this.lo, this.z], f = ((lo - this.lo + 540) % 360 + 360) % 360 - 180, bas = performance.now(), sure = matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 600;
    const adim = s => {
      const q = sure ? Math.min(1, Math.max(0, s - bas) / sure) : 1, k = q * q * (3 - 2 * q);
      this.la = a[0] + (la - a[0]) * k; this.lo = ((a[1] + f * k + 540) % 360 + 360) % 360 - 180; this.z = a[2] * Math.pow(z / a[2], k); this.iste();
      this.ucus = q < 1 && !this.bitti ? requestAnimationFrame(adim) : 0;
    };
    adim(bas);
  }
  konum(ev) { const k = this.t.getBoundingClientRect(); return { x: ev.clientX - k.left, y: ev.clientY - k.top, z: ev.timeStamp }; }
  bas(ev) {
    this.dur(); try { this.t.setPointerCapture(ev.pointerId); } catch (x) {}
    const k = this.konum(ev); this.p.set(ev.pointerId, k); if (this.p.size === 1) { this.ilk = k; this.tik = true; } else this.tik = false;
  }
  oynat(ev) {
    const o = this.p.get(ev.pointerId); if (!o) return; const k = this.konum(ev);
    if (this.p.size === 1) {
      if (this.tik && Math.hypot(k.x - this.ilk.x, k.y - this.ilk.y) < 9) return;
      if (this.tik) { this.tik = false; this.p.set(ev.pointerId, k); return; }
      const dt = Math.max(1, k.z - o.z); this.hiz = [(k.x - o.x) / dt, (k.y - o.y) / dt]; this.son = k.z; this.don(k.x - o.x, k.y - o.y);
    } else if (this.p.size === 2) {
      const b = [...this.p].find(x => x[0] !== ev.pointerId)[1], e1 = Math.hypot(o.x - b.x, o.y - b.y), y1 = Math.hypot(k.x - b.x, k.y - b.y);
      if (e1 > 10 && y1 > 10) this.yakinlas(y1 / e1); this.don((k.x - o.x) / 2, (k.y - o.y) / 2);
    }
    this.p.set(ev.pointerId, k);
  }
  birak(ev) {
    if (!this.p.delete(ev.pointerId) || this.p.size) { this.hiz = [0, 0]; return; }
    if (ev.type === "pointercancel") { this.hiz = [0, 0]; this.tik = false; return; }
    if (this.tik) { this.tik = false; const y = this.bul(this.ilk.x, this.ilk.y); if (y) this.secildi(y); return; }
    if (ev.timeStamp - this.son > 60 || Math.hypot(...this.hiz) < .15) return;
    let o = performance.now(); const kay = s => { const dt = Math.min(40, Math.max(0, s - o)); o = s; this.don(this.hiz[0] * dt, this.hiz[1] * dt); const f = Math.exp(-dt / 260); this.hiz = [this.hiz[0] * f, this.hiz[1] * f]; this.ucus = Math.hypot(...this.hiz) > .02 && !this.bitti ? requestAnimationFrame(kay) : 0; };
    this.ucus = requestAnimationFrame(kay);                       // parmak bırakılınca biraz daha döner
  }
  /** Ekran dönüşümü: birim nokta → [x, y, derinlik]. */
  donusum() { const a = this.la * RAD, o = this.lo * RAD; this.m = [Math.cos(o), Math.sin(o), Math.sin(a), Math.cos(a)]; }
  ekran(v) { const [co, so, sa, ca] = this.m, x = v[0] * co - v[2] * so, q = v[0] * so + v[2] * co; return [this.g / 2 + x * this.r, this.y / 2 - (v[1] * ca - q * sa) * this.r, v[1] * sa + q * ca]; }
  /** Dokunulan yere en uygun şehir: yakın olan, eşit yakınlıkta radyosu çok olan. */
  bul(x, y) {
    this.donusum(); let en = null, ep = 1e9;
    for (const s of this.v.yer) { if (!s.n) continue; const k = this.ekran(s.v); if (k[2] < .05) continue; const u = Math.hypot(k[0] - x, k[1] - y); if (u > 44) continue; const p = u - 4 * Math.log2(s.n + 1); if (p < ep) { ep = p; en = s; } }
    return en;
  }
  ciz() {
    const bas = performance.now(), c = this.c, { g, y: yk, d } = this, r = this.r, cx = g / 2, cy = yk / 2, hareket = this.p.size > 0 || !!this.ucus, renk = Kure.renk;
    this.donusum(); const [co, so, sa, ca] = this.m; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, g, yk);
    c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = renk.deniz; c.fill();
    const yay = (n, ilk) => {                                     // ters yön: ~n. Arkada kalan nokta kürenin kenarına itilir; kara kenarda kapanır
      const k = this.v.yay[n < 0 ? ~n : n], u = k.length / 3;
      for (let i = ilk ? 0 : 1; i < u; i++) {
        const j = (n < 0 ? u - 1 - i : i) * 3, vx = k[j], vy = k[j + 1], vz = k[j + 2]; let x = vx * co - vz * so; const q = vx * so + vz * co; let e2 = vy * ca - q * sa;
        if (vy * sa + q * ca < 0) { const b = Math.hypot(x, e2) || 1; x /= b; e2 /= b; }
        if (ilk && !i) c.moveTo(cx + x * r, cy - e2 * r); else c.lineTo(cx + x * r, cy - e2 * r);
      }
    };
    const onde = n => { const k = this.v.yay[n < 0 ? ~n : n]; for (let j = 0; j < k.length; j += 3) if (k[j + 1] * sa + (k[j] * so + k[j + 2] * co) * ca > 0) return true; return false; };
    const ax = (this.lo + 360) % 360 - 180, ay = -this.la; c.beginPath(); this.v.halka.forEach((h, s) => { if (!h.some(onde)) return; h.forEach((n, i) => yay(n, !i)); c.closePath(); if (halkaIcinde(this.v.duz[s], ax, ay)) { c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, 7); c.closePath(); } });
    c.fillStyle = renk.kara; c.fill("evenodd");
    if (!(hareket && this.agir > 3)) {                            // yavaş telefonda döndürürken sınır çizgileri beklesin
      c.beginPath();
      for (const n of this.v.sinir) { const k = this.v.yay[n]; let acik = false; for (let j = 0; j < k.length; j += 3) { const q = k[j] * so + k[j + 2] * co; if (k[j + 1] * sa + q * ca <= 0) { acik = false; continue; } const x = cx + (k[j] * co - k[j + 2] * so) * r, y = cy - (k[j + 1] * ca - q * sa) * r; if (acik) c.lineTo(x, y); else c.moveTo(x, y); acik = true; } }
      c.strokeStyle = renk.sinir; c.lineWidth = 1; c.stroke();
    }
    // şehir ışıkları: büyüklük radyo sayısına göre
    const b = Math.pow(this.z, .35), ad = []; c.fillStyle = renk.isik; c.beginPath();
    for (const s of this.v.yer) {
      if (!s.n || s === this.sec) continue; const k = this.ekran(s.v); if (k[2] < .02 || k[0] < -9 || k[1] < -9 || k[0] > g + 9 || k[1] > yk + 9) continue;
      const o = Math.min(7, (.75 + Math.log2(s.n + 1) * .34) * b); c.moveTo(k[0] + o, k[1]); c.arc(k[0], k[1], o, 0, 7); if (s.ad && k[2] > .3) ad.push([k, s, o]);
    }
    c.globalAlpha = .88; c.fill(); c.globalAlpha = 1;
    if (this.sec) { const k = this.ekran(this.sec.v); if (k[2] > 0) { c.fillStyle = c.strokeStyle = renk.ibre; c.beginPath(); c.arc(k[0], k[1], 6, 0, 7); c.fill(); c.lineWidth = 2.5; c.beginPath(); c.arc(k[0], k[1], 13, 0, 7); c.stroke(); } }
    const on = s => s.u === "TR" ? s.n * 8 + 8 : s.n; ad.sort((x, y) => on(y[1]) - on(x[1])); this.adlar(ad, hareket); c.globalAlpha = 1;
    const sure = performance.now() - bas; this.agir = sure > 28 ? Math.min(9, this.agir + 1) : Math.max(0, this.agir - .5);
    if (hareket && !this.ucus && !this.p.size) this.iste();
    clearTimeout(this.dinlen); if (hareket) this.dinlen = setTimeout(() => this.iste(), 160);
  }
  /** Şehir adları: çok radyolu olan önce, üst üste binmeden; yaklaştıkça çoğalır. */
  adlar(l, hareket) {
    if (hareket && this.agir > 3) return; const c = this.c, dolu = [], kac = this.z < 1.6 ? 7 : this.z < 3 ? 14 : 26; let n = 0; c.font = "600 13px " + Kure.renk.yazi; c.textBaseline = "middle"; c.lineJoin = "round"; c.strokeStyle = Kure.renk.golge; c.lineWidth = 3.5;
    const koy = (k, ad, o, renk) => {
      const w = c.measureText(ad).width, x = k[0] + o + 5 + w > this.g ? k[0] - o - 5 - w : k[0] + o + 5, y = k[1]; if (x < 2 || y < 9 || y > this.y - 9) return false;
      if (dolu.some(q => x < q[2] && x + w > q[0] && y - 9 < q[3] && y + 9 > q[1])) return false; dolu.push([x - 6, y - 9, x + w + 6, y + 9]); c.strokeText(ad, x, y); c.fillStyle = renk; c.fillText(ad, x, y); return true;
    };
    if (this.sec && this.sec.ad) { const k = this.ekran(this.sec.v); if (k[2] > 0) koy(k, this.sec.ad, 14, "#fff"); }
    for (const [k, s, o] of l) { if (n >= kac) break; if (koy(k, s.ad, o, Kure.renk.isik)) n++; }
  }
}
Kure.renk = { deniz: "#0F2C34", kara: "#2C5A5F", sinir: "#15363E", isik: "#F7E8BE", ibre: "#E5503B", golge: "#0D262Dcc", yazi: '"Roboto Condensed","sans-serif-condensed","Arial Narrow",system-ui,sans-serif' };

// ---- ekran ------------------------------------------------------------------------------------------------
let haritaVeri = null, kure = null, haritaNo = 0;
const yerAdi = y => [y.ad, ulkeAd(y.u)].filter((x, i, l) => x && l.indexOf(x) === i).join(", ") || "Seçtiğin yer";
async function haritaYukle() {
  if (!haritaVeri) { const r = await fetch("harita.json"); if (!r.ok) throw new Error("harita"); haritaVeri = haritaCoz(await r.json()); }
  const m = new Map(); for (const s of gorunen(TR)) if (s.il) m.set(s.il, (m.get(s.il) || 0) + 1);                                    // illerin ışığı uygulamadaki Türkiye listesinden
  for (const y of haritaVeri.yer) if (y.u === "TR") { if (y.asil == null) y.asil = y.n; y.n = Math.max(y.asil, m.get(y.ad) || 0); }
  return haritaVeri;
}
function haritaKur(t) {
  const h = S.harita = S.harita || { la: 36, lo: 30, z: 1, yer: null, l: null, hata: "" };
  t.innerHTML = `<div class="ust"><button class="yuvar" id="t_cal" data-a="cal"></button><span class="kim"><b id="t_ad"></b><span id="t_alt"></span></span><button class="yuvar" data-a="tamkapat" aria-label="Haritayı kapat">${ik("kapat")}</button></div>
    <div id="kure"><canvas aria-label="Dünya haritası. Işıklar radyosu olan şehirler; ülke listesi Dünya sayfasında da var." role="img"></canvas><div class="kuretus"><button data-a="kureyakin" data-k="1.7" aria-label="Yaklaştır">${ik("arti")}</button><button data-a="kureyakin" data-k="0.588" aria-label="Uzaklaştır">${ik("eksi")}</button></div>
      <div class="kurealt"><button data-a="kureev">Türkiye</button><button data-a="kurerastgele">Rastgele bir şehir</button></div></div>
    <div id="yerler"></div>`;
  yerCiz();
  haritaYukle().then(v => {
    if (S.tam !== "harita" || !t.contains($("#kure canvas"))) return; if (kure) kure.kapat();
    kure = new Kure($("#kure canvas"), v, h, y => yerSec(y)); kure.sec = h.yer;
  }).catch(() => { h.hata = "Harita açılamadı. Uygulamayı kapatıp yeniden aç."; yerCiz(); });
}
function haritaKapat() { if (!kure) return; Object.assign(S.harita, { la: kure.la, lo: kure.lo, z: kure.z }); kure.kapat(); kure = null; }
function yerCiz() {
  const k = $("#yerler"), h = S.harita; if (!k) return;
  k.innerHTML = !h.yer ? `<div class="bos"><b>${h.hata ? "Olmadı" : "Bir ışığa dokun"}</b>${h.hata ? e(h.hata) : "Her ışık, radyosu olan bir şehir. Parmağınla döndür, iki parmağınla yaklaştır."}</div>`
    : `<div class="baslik"><h2>${e(yerAdi(h.yer))}</h2>${h.l && h.l.length ? `<span class="kacr">${h.l.length} radyo</span>` : ""}</div>` + (h.l && h.l.length ? satirlar(h.l, "harita") + (h.hata ? `<div class="bos">${e(h.hata)}</div>` : "")
      : h.hata ? `<div class="bos">${e(h.hata)}<br><button class="dugme" data-a="yeryenile">Yeniden dene</button></div>` : !h.l ? `<div class="bos">Radyolar aranıyor…</div>` : `<div class="bos">Bu şehirde şu an açık radyo bulunamadı. Yakındaki başka bir ışığa dokun.</div>`);
}
/** Şehrin radyoları: rehberde konumu buraya düşenler; Türkiye'de uygulamanın kendi listesindeki şehir radyoları da eklenir. */
async function yerSec(y, calsin) {
  const h = S.harita, n = ++haritaNo; Object.assign(h, { yer: y, l: null, hata: "" });
  if (kure) { kure.sec = y; kure.uc(y.la, y.lo, Math.max(kure.z, 2.4)); }
  const tr = y.u === "TR" && y.ad ? gorunen(TR).filter(s => s.il === y.ad) : []; if (tr.length) h.l = tr; yerCiz(); if ($("#yerler")) $("#yerler").scrollTop = 0;
  try {
    const ham = await api("stations/search?" + new URLSearchParams({ geo_lat: y.la, geo_long: y.lo, geo_distance: (y.u === "TR" ? 110 : YER_KM) * 1000, hidebroken: "true", order: "clickcount", reverse: "true", limit: "250" })); if (n !== haritaNo) return;
    const uy = ham.filter(x => {
      if (x.geo_lat == null || x.geo_long == null) return false; const b = Math.round(x.geo_lat * 1000) + "," + Math.round(x.geo_long * 1000); if (haritaVeri.belirsiz.has(b)) return false;   // ülkenin ortasına yazılmış, yeri bilinmeyen kayıt
      if (y.u !== "TR") return true; if (x.countrycode !== "TR") return false;
      let en = null, eu = 1e9; for (const q of haritaVeri.yer) if (q.u === "TR") { const u = araKm(x.geo_lat, x.geo_long, q.la, q.lo); if (u < eu) { eu = u; en = q; } } return en === y;
    });
    const v = new Set(tr.map(s => anahtar(s.ad))); h.l = [...tr, ...gorunen(adUygula(derle(uy))).filter(s => !v.has(anahtar(s.ad)))].sort((a, b) => (b.p || 0) - (a.p || 0));
  } catch (x) { if (n !== haritaNo) return; h.hata = tr.length ? "Kalan radyolar için internet bağlantısını kontrol et." : "Rehbere ulaşılamadı. İnternet bağlantısını kontrol et."; }
  const kay = $("#yerler") ? $("#yerler").scrollTop : 0; yerCiz(); if ($("#yerler")) $("#yerler").scrollTop = kay;
  if (calsin && S.tam === "harita" && h.l && h.l.length) { const i = h.l.findIndex(s => !acilmazMi(s.id)); cal(h.l, Math.max(0, i)); }
}
/** Rastgele şehir: birkaç radyosu olan, şu an seçili olmayan bir yer; ilk radyosu çalar. */
function rastgeleYer() { const l = haritaVeri ? haritaVeri.yer.filter(y => y.n > 2 && y.ad && y !== S.harita.yer) : []; if (l.length) yerSec(l[Math.floor(Math.random() * l.length)], true); }
addEventListener("resize", () => { if (kure) kure.olc(); });
if (typeof module !== "undefined") module.exports = { haritaCoz, araKm, birim };
