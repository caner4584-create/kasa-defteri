"use strict";
/* Tatlı Araç — internetsiz hız sınırı, sabit radar, ortalama hız koridoru ve yol üstü yerler.
   YOLV: saf hesap (sinama/radar.js). RAD: ekrana giden özet; değişince window.radGeldi() çağrılır. Veri: veri/yolveri?k=<enlem*2>_<boylam*2> (veri-araci/uret.py). */
const YOLV = (function () {
  const M = 1.1132, RD = Math.PI / 180, HUC = 400, ANA = 40;   // koordinatlar 1e-5 derece; M: bir birim enlem kaç metre
  const fark = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180), kos = la => Math.cos(la * RD / 1e5);
  function coz(buf, a0, b0) {
    const u = new Uint8Array(buf); let j = 3; if (u[0] !== 84 || u[1] !== 89 || u[2] !== 49) throw new Error("bicim");
    const vs = () => { let n = 0, k = 1, x; do { if (j >= u.length) throw new Error("yarim"); x = u[j++]; n += (x & 127) * k; k *= 128; } while (x > 127); return n; }, zz = () => { const n = vs(); return n % 2 ? -(n + 1) / 2 : n / 2; }, nk = () => [a0 * 50000 + zz(), b0 * 50000 + zz()];
    const ad = [], td = new TextDecoder(); for (let n = vs(); n > 0; n--) { const l = vs(); ad.push(td.decode(u.subarray(j, j + l))); j += l; }
    const o = { y: [], r: [], k: [], g: [], p: [] };
    for (let n = vs(); n > 0; n--) { const b = vs(), y = { s: b & 15, tek: b >> 4 & 3, kent: !!(b & 64), i: vs(), g: vs(), ad: ad[vs()] || "" }, m = vs(), p = new Int32Array(m * 2), k = nk(); p[0] = k[0]; p[1] = k[1]; for (let q = 1; q < m; q++) { p[q * 2] = p[q * 2 - 2] + zz(); p[q * 2 + 1] = p[q * 2 - 1] + zz(); } y.p = p; o.y.push(y); }
    for (let n = vs(); n > 0; n--) { const k = nk(); o.r.push({ la: k[0], lo: k[1], hiz: vs(), yon: vs() - 1 }); }
    for (let n = vs(); n > 0; n--) { const h = vs(); o.k.push({ hiz: h, a: nk(), z: nk() }); }
    for (let n = vs(); n > 0; n--) { const k = nk(); o.g.push({ la: k[0], lo: k[1] }); }
    for (let n = vs(); n > 0; n--) { const t = vs(), k = nk(); o.p.push({ t, la: k[0], lo: k[1], ad: ad[vs()] || "" }); }
    return dizinle(o);
  }
  function dizinle(o) {
    const d = new Map();
    o.y.forEach((y, n) => { const p = y.p; for (let q = 0; q + 3 < p.length; q += 2) { const a1 = Math.floor(Math.min(p[q], p[q + 2]) / HUC), a2 = Math.floor(Math.max(p[q], p[q + 2]) / HUC), b1 = Math.floor(Math.min(p[q + 1], p[q + 3]) / HUC), b2 = Math.floor(Math.max(p[q + 1], p[q + 3]) / HUC); for (let a = a1; a <= a2; a++) for (let b = b1; b <= b2; b++) { const k = a * 1e6 + b; let l = d.get(k); if (!l) d.set(k, l = []); l.push(n, q); } } });
    o.d = d; return o;
  }
  const uzak = (a, b, c, d) => Math.hypot((c - a) * M, (d - b) * M * kos(a)), yonu = (a, b, c, d) => (Math.atan2((d - b) * kos(a), c - a) / RD + 360) % 360;
  /** Üzerinde gidilen yol. Kesişen ve ters yönlü yol geriye atılır; az önceki yolun adı küçük bir üstünlük alır (yan yol, üst geçit). */
  function yolBul(l, la, lo, yon, once) {
    const k = kos(la); let en = null, ep = 1e9;
    for (const o of l) for (let a = Math.floor(la / HUC) - 1; a <= Math.floor(la / HUC) + 1; a++) for (let b = Math.floor(lo / HUC) - 1; b <= Math.floor(lo / HUC) + 1; b++) {
      const h = o.d.get(a * 1e6 + b); if (!h) continue;
      for (let n = 0; n < h.length; n += 2) {
        const y = o.y[h[n]], q = h[n + 1], p = y.p, x1 = (p[q] - la) * M, y1 = (p[q + 1] - lo) * M * k, dx = (p[q + 2] - p[q]) * M, dy = (p[q + 3] - p[q + 1]) * M * k, uu = dx * dx + dy * dy, t = uu ? Math.max(0, Math.min(1, -(x1 * dx + y1 * dy) / uu)) : 0, d = Math.hypot(x1 + t * dx, y1 + t * dy);
        if (d > ANA) continue; let c = d, ters = false;
        if (yon != null) { const f = fark((Math.atan2(dy, dx) / RD + 360) % 360, yon); ters = f > 90; if (Math.min(f, 180 - f) > 35) c += 45; else if (y.tek && ters === (y.tek === 1)) c += 25; }
        if (once && once.ad && once.ad === y.ad) c -= 6; if (once && once.s === y.s) c -= 2;
        if (c < ep) { ep = c; en = { y, ters, d, kes: c > 45 }; }
      }
    }
    return en && !(yon != null && en.kes) ? en : null;
  }
  /** Tabeladan yazılmışsa o; yazılmamışsa yalnız açık olan durumda sınıfından tahmin. Emin olunmayan yerde boş. */
  function sinir(b) {
    if (!b) return null; const y = b.y, h = b.ters ? y.g || (y.tek ? y.i : 0) : y.i; if (h) return { hiz: h, kay: "tabela" };
    const t = y.s === 0 ? 120 : y.kent ? (y.s === 3 || y.s === 4 ? 50 : 0) : y.s === 1 ? (y.tek ? 110 : 90) : y.s <= 4 ? 90 : 0; return t ? { hiz: t, kay: "tahmin" } : null;
  }
  /** r.yon: radarın ölçtüğü aracın gidiş yönü; bilinmiyorsa -1 ve her yönde uyarılır. Payı geniş: virajdan önce de susmasın. */
  const ters = (r, yon) => r.yon >= 0 && yon != null && fark(r.yon, yon) > 110;
  /** Önümüzdeki noktalar: {m} metre. Yol tarifinde radarın yönü, yolun radarın önündeki yönüyle karşılaştırılır (dönüşten sonraki radar da baştan görülsün); yol radarın yanından iki kez geçiyorsa (U dönüşü) yönü uyan ilk geçiş alınır. Yol tarifi varsa çizgisine (cz: [[lat,lon]...], bas: bulunulan parça) 35 m'den yakın olanlar, yol boyunca ölçülerek. */
  function onde(l, la, lo, yon, enM, cz, bas) {
    const y = [];
    if (cz && cz.length > 1) {
      const N = l.map(r => ({ r, en: 36, m: -1 })); let top = 0, pa = la, po = lo;
      for (let q = Math.max(1, (bas || 0) + 1); q < cz.length && top <= enM; q++) { const a = cz[q][0] * 1e5, b = cz[q][1] * 1e5, k = kos(pa), dx = (a - pa) * M, dy = (b - po) * M * k, uu = dx * dx + dy * dy, u = Math.sqrt(uu); for (const n of N) { const x1 = (n.r.la - pa) * M, y1 = (n.r.lo - po) * M * k; if (Math.abs(x1) > u + 40 || Math.abs(y1) > u + 40) continue; const t = uu ? Math.max(0, Math.min(1, (x1 * dx + y1 * dy) / uu)) : 0, d = Math.hypot(x1 - t * dx, y1 - t * dy); if (d < n.en && (n.m < 0 || top + t * u - n.m < 100) && !ters(n.r, uu > 1 ? yonu(pa, po, a, b) : yon)) { n.en = d; n.m = top + t * u; } } top += u; pa = a; po = b; }
      for (const n of N) if (n.m >= 0 && n.m <= enM) y.push({ r: n.r, m: n.m });
    } else if (yon != null) for (const r of l) {
      const m = uzak(la, lo, r.la, r.lo); if (m > enM) continue; const f = fark(yonu(la, lo, r.la, r.lo), yon); if (m > 25 && f > 45 || m * Math.sin(f * RD) > 40 + m * .22) continue;
      if (ters(r, yon)) continue; y.push({ r, m });
    }
    return y.sort((a, b) => a.m - b.m);
  }
  // ---- canlı liste: Overpass yanıtı → {r, k}. Eldeki listeyle birleşir: aynı radarın ölçülmüş gidiş yönü korunur, yenisi eklenir, haritadan silinmiş olan düşer.
  const sayiHiz = s => { const m = /^\s*(\d{2,3})/.exec(s || ""); return m && +m[1] <= 150 ? +m[1] : 0; }, YON = { N: 0, NNE: 22, NE: 45, ENE: 67, E: 90, ESE: 112, SE: 135, SSE: 157, S: 180, SSW: 202, SW: 225, WSW: 247, W: 270, WNW: 292, NW: 315, NNW: 337 };
  const yonOku = s => { s = String(s == null ? "" : s).trim().toUpperCase(); return YON[s] != null ? YON[s] : /^\d{1,3}(\.\d+)?$/.test(s) && +s <= 360 ? Math.round(+s) % 360 : -1; };
  const canli = (j, eski) => {
    if (!j || !Array.isArray(j.elements) || j.remark) return null; const n = {}, c = [], k = []; for (const e of j.elements) if (e.type === "node" && e.lat != null) { const p = [Math.round(e.lat * 1e5), Math.round(e.lon * 1e5)]; n[e.id] = p; const t = e.tags; if (t && t.highway === "speed_camera") { const y = yonOku(t.direction || t["camera:direction"]); c.push({ la: p[0], lo: p[1], hiz: sayiHiz(t.maxspeed), yon: y < 0 ? -1 : (y + 180) % 360 }); } }
    for (const e of j.elements) if (e.type === "relation" && e.tags && e.tags.enforcement === "average_speed") { const m = {}; for (const q of e.members || []) if (q.type === "node") m[q.role] = n[q.ref]; if (m.from && m.to) k.push({ hiz: sayiHiz(e.tags.maxspeed), a: m.from, z: m.to }); }
    const r = [], er = eski && eski.r || []; let yeni = 0; for (const x of c) { const a = er.filter(q => uzak(q.la, q.lo, x.la, x.lo) < 30).sort((p, q) => uzak(p.la, p.lo, x.la, x.lo) - uzak(q.la, q.lo, x.la, x.lo))[0]; if (a) { x.yon = a.yon; x.hiz = x.hiz || a.hiz; } else yeni++; if (!r.some(q => uzak(q.la, q.lo, x.la, x.lo) < 25 && (q.yon < 0 || x.yon < 0 || fark(q.yon, x.yon) < 40))) r.push(x); }
    return { r, k, yeni, giden: er.filter(q => !c.some(x => uzak(q.la, q.lo, x.la, x.lo) < 30)).length };
  };
  return { canli, coz, dizinle, yolBul, sinir, onde, uzak, yonu, fark, karo: (la, lo) => [Math.floor(la * 2), Math.floor(lo * 2)] };
})();
if (typeof module !== "undefined") module.exports = YOLV;

const YERT = { benzin: [0, "Benzinlik", "yakit"], sarj: [1, "Şarj istasyonu", "simsek"], dinlenme: [2, "Dinlenme tesisi", "kahve"], hastane: [3, "Hastane", "arti"], polis: [4, "Polis", "kalkan"], tamirci: [5, "Tamirci", "anahtar"], lastik: [6, "Lastikçi", "daire"], yikama: [7, "Oto yıkama", "damla"], tuvalet: [8, "Tuvalet", "kapi"], eczane: [9, "Eczane", "arti"] };
const RAD = { hazir: false, limit: null, limitKay: "", yol: "", sonraki: null, veri: "yukleniyor", koridor: null };
const RADI = { K: {}, son: null, soz: {}, asim: 0, kor: null, bak: 0, once: "" };
const radVar = () => typeof yerelVar === "function" && yerelVar("yolVeri");
function radAcik() { return radVar() && K.radar !== false; }
const radKaro = (a, b) => a + "_" + b;
async function radYukle(a, b) {
  const k = radKaro(a, b), e = RADI.K[k]; if (e && e.o) { e.z = Date.now(); return e; } if (e && (e.is || Date.now() - e.z < 60000)) return e; const x = RADI.K[k] = { z: Date.now(), is: true };
  try { const r = await fetch("veri/yolveri?k=" + k); if (r.status === 204) x.o = YOLV.dizinle({ y: [], r: [], k: [], g: [], p: [], bos: true }); else if (r.ok) x.o = YOLV.coz(await r.arrayBuffer(), a, b); } catch (h) {}
  x.is = false; const l = Object.keys(RADI.K).filter(q => RADI.K[q].o); if (l.length > 9) { l.sort((p, q) => RADI.K[p].z - RADI.K[q].z); for (const q of l.slice(0, l.length - 9)) delete RADI.K[q]; } return x;
}
/** Çevredeki karolar: bulunulan ve kenara 12 km'den yakınsa komşusu. */
/** Karonun radarları şu anki haritadan. yas: en çok kaç dakikalık yanıt yeter. Alınamazsa eldeki liste kalır. */
const canVar = () => typeof yerelVar === "function" && yerelVar("canli");
async function radCanli(k, yas) {
  const x = RADI.K[k]; if (!canVar() || !x || !x.o || x.o.bos || x.cis || Date.now() - (x.cz || 0) < Math.min(yas, 1) * 60000 || x.cv && Date.now() - x.cv < yas * 60000) return; x.cis = true; x.cz = Date.now(); if (window.canGeldi) window.canGeldi();
  try { const c = await fetch("veri/canli?k=" + k + "&yas=" + yas); if (c.status === 200) { const j = await c.json(), y = YOLV.canli(j, x.o); if (y) { x.o.r = y.r; x.o.k = y.k; x.cv = Number(c.headers.get("X-Zaman")) || Date.now(); } } } catch (h) {}
  x.cis = false; if (window.canGeldi) window.canGeldi();
}
/** Çevredeki karoların en eski canlı bakış zamanı (0: hiç bakılamadı). */
function canDurum() { const l = Object.keys(RADI.K).map(k => RADI.K[k]).filter(x => x.o && !x.o.bos && x.cev); return { is: l.some(x => x.cis), z: l.length && l.every(x => x.cv) ? Math.min.apply(null, l.map(x => x.cv)) : 0, n: l.length }; }
async function radTazele(yas) { if (!YER || !radAcik()) return; for (const q of Object.keys(RADI.K)) RADI.K[q].cev = false; const l = []; for (const c of radCevre(YER.lat, YER.lon)) { const k = radKaro(c[0], c[1]), x = await radYukle(c[0], c[1]); for (let i = 0; x.is && i < 40; i++) await new Promise(r => setTimeout(r, 100)); x.cev = true; l.push(k); } for (const k of l) await radCanli(k, yas); }
function radCevre(la, lo, pay) { const y = [], s = {}, d = pay || .11; for (const p of [[la, lo], [la - d, lo], [la + d, lo], [la, lo - d], [la, lo + d], [la - d, lo - d], [la + d, lo + d], [la - d, lo + d], [la + d, lo - d]]) { const c = YOLV.karo(p[0], p[1]), k = radKaro(c[0], c[1]); if (!s[k]) { s[k] = 1; y.push(c); } } return y; }
const radHepsi = () => Object.keys(RADI.K).map(k => RADI.K[k]).filter(x => x.o).map(x => x.o);
const radGizli = r => (K.radGiz || []).some(g => YOLV.uzak(g[0], g[1], r.la, r.lo) < 40);
/** İkinci listeden (2024) çevredeki radarlar; güncel listede 60 metre yakınında olan yinelenmez. Yönü ve sınırı bilinmez. */
const RADE = { an: "", l: [] };
function radEski(r) {
  if (K.radEski === false || !YER || YER.lat == null || typeof RADEK === "undefined") return []; const a = Math.round(YER.lat * 10), b = Math.round(YER.lon * 10), an = a + "_" + b + "_" + r.length + "_" + r.reduce((t, x) => (t + x.la * 7 + x.lo) % 1e9, 0); if (RADE.an === an) return RADE.l;
  RADE.an = an; return RADE.l = RADEK.filter(x => Math.abs(x[0] - a * 1e4) < 1e5 && Math.abs(x[1] - b * 1e4) < 1.3e5 && !r.some(q => YOLV.uzak(q.la, q.lo, x[0], x[1]) < 60)).map(x => ({ la: x[0], lo: x[1], hiz: 0, yon: -1, eski: true, isik: !!x[2] }));
}
const radListe = l => { let y = []; for (const o of l) y = y.concat(o.r); return y.concat(radEski(y)).filter(r => !radGizli(r)).concat((K.radBen || []).map(b => ({ la: b.la, lo: b.lo, hiz: b.hiz || 0, yon: -1, ben: true }))); };
const mSoz = m => m >= 950 ? sayi(Math.round(m / 100) / 10, 1).replace(/,0$/, "") + " kilometre" : Math.max(50, Math.round(m / 50) * 50) + " metre", mYaz = m => m >= 950 ? sayi(m / 1000, 1) + " km" : Math.max(10, Math.round(m / 10) * 10) + " m";
function radSoyle(s) { if (K.radSes !== false) yerel("soyle", s); }
/** Her konumda çağrılır (yerGeldi). */
function radTik(y) {
  if (!radAcik() || !y || y.lat == null || y.dog > 80) return; const la = Math.round(y.lat * 1e5), lo = Math.round(y.lon * 1e5), v = (y.hiz || 0) * 3.6, yon = y.hiz > 2 && y.yon != null ? y.yon : null;
  if (Date.now() - RADI.bak > 5000) { RADI.bak = Date.now(); for (const c of radCevre(y.lat, y.lon)) radYukle(c[0], c[1]).then(() => {}); if (canVar() && Date.now() - (RADI.can || 0) > 60000) { RADI.can = Date.now(); radTazele(60); } }
  if (S.yol.length && ustSayfa().ad === "radarlar" && window.canGeldi && Date.now() - (RADI.cyz || 0) > 5000 && (!RADI.cy || YOLV.uzak(RADI.cy[0], RADI.cy[1], la, lo) > 200)) window.canGeldi();
  const c = YOLV.karo(y.lat, y.lon), bu = RADI.K[radKaro(c[0], c[1])]; RAD.veri = !bu || bu.is ? "yukleniyor" : bu.o && !bu.o.bos ? "var" : "yok"; RAD.hazir = RAD.veri === "var";
  if (RAD.hazir) {
    const l = radHepsi(), b = v < 4 && RADI.son ? RADI.son : YOLV.yolBul(l, la, lo, yon, RADI.son && RADI.son.y), s = YOLV.sinir(b); RADI.son = b; RAD.limit = s ? s.hiz : null; RAD.limitKay = s ? s.kay : ""; RAD.yol = b ? b.y.ad : "";
    const rt = typeof RH !== "undefined" && RH.st && !RH.st.sap && RH.st.girdi && RH.st.R ? RH.st : null, en = 2000, on = YOLV.onde(radListe(l), la, lo, yon, en, rt && rt.R.p, rt && rt.i);
    let n = on.length && v > 4 ? { tur: "sabit", m: on[0].m, hiz: on[0].r.hiz || RAD.limit, r: on[0].r } : null;
    if (K.radGecit && v > 4) { let g = []; for (const o of l) g = g.concat(o.g); const q = YOLV.onde(g.map(x => ({ la: x.la, lo: x.lo, yon: -1 })), la, lo, yon, 400, rt && rt.R.p, rt && rt.i)[0]; if (q && (!n || q.m < n.m)) n = { tur: "gecit", m: q.m, hiz: null, r: q.r }; }
    radKoridor(l, la, lo, yon, v); radGecti(n); RAD.sonraki = n; if (n) radUyar(n, v); radAsim(v);
  } else { RAD.limit = null; RAD.limitKay = RAD.yol = ""; RAD.sonraki = null; RADI.son = null; }
  const o = [RAD.veri, RAD.limit, RAD.limitKay, RAD.yol, RAD.sonraki && RAD.sonraki.tur + Math.round(RAD.sonraki.m / 10), RAD.koridor && Math.round(RAD.koridor.ort)].join("|"); if (o !== RADI.once) { RADI.once = o; if (window.radGeldi) window.radGeldi(); }
}
/** Konum kesildi (tünel): "300 m ileride radar" yazısı donup kalmasın. Saniyede bir çağrılır (rotaTik). */
function radBayat() { if (RAD.sonraki && Date.now() - HAR.yz > 12000) { RAD.sonraki = null; RADI.once = ""; if (window.radGeldi) window.radGeldi(); } }
/** Bir radar için uzaktan bir kez, yakında yalnız hızlıysan bir kez daha. 1,5 km uzaklaşınca yeniden kurulur. */
function radUyar(n, v) {
  const k = n.tur + n.r.la + "_" + n.r.lo, z = Date.now(), s = RADI.soz[k] || (RADI.soz[k] = { u: 0, y: 0 }); s.z = z; for (const q of Object.keys(RADI.soz)) if (z - RADI.soz[q].z > 120000) delete RADI.soz[q];
  if (n.tur === "gecit") { if (!s.u && n.m < 300 && v > 20) { s.u = z; radSoyle("İleride tren yolu geçidi var."); } return; }
  const uz = Math.min(K.radUzak || 1000, v >= 80 ? 1500 : v >= 55 ? 800 : 500), h = n.hiz ? " Sınır " + n.hiz + "." : "";
  if (!s.u && n.m <= uz && n.m > 120) { s.u = z; radSoyle(mSoz(n.m) + " ileride " + (n.r.ben ? "işaretlediğin yer var." : n.r.isik ? "kırmızı ışık kamerası olabilir." : n.r.eski ? "radar olabilir." : "radar var.") + h); }
  else if (!s.y && n.m <= Math.max(200, v * 4) && n.hiz && v > n.hiz + 3) { s.y = z; s.u = s.u || z; radSoyle((n.r.eski ? "Burada radar olabilir, yavaşla." : "Radara yaklaşıyorsun, yavaşla.") + h); }
}
/** Sınır aşımı yalnız tabeladan yazılı sınırda sesle söylenir; 4 saniye sürerse ve en çok iki dakikada bir. */
function radAsim(v) {
  const t = K.radTol == null ? 10 : K.radTol; if (K.radAsim === false || RAD.limitKay !== "tabela" || !RAD.limit || v <= RAD.limit + t) { RADI.asB = 0; return; } const z = Date.now(); if (!RADI.asB) RADI.asB = z;
  if (z - RADI.asB > 4000 && (z - RADI.asim > 120000 || RADI.asL !== RAD.limit && z - RADI.asim > 20000)) { RADI.asim = z; RADI.asL = RAD.limit; radSoyle("Hız sınırı " + RAD.limit + "."); }
}
/** Haritadaki koridorlar ve yoldaki Bakanlık koridorları; iç içe olanda ucu yakın olan önce. */
function radKorl(l) { let y = []; for (const o of l) y = y.concat(o.k); const r = typeof RES !== "undefined" && RES.d ? RES.d.uc : []; return y.concat(r.filter(q => !y.some(x => YOLV.uzak(x.a[0], x.a[1], q.a[0], q.a[1]) < 150 && YOLV.uzak(x.z[0], x.z[1], q.z[0], q.z[1]) < 150))); }
function radKoridor(l, la, lo, yon, v) {
  const z = Date.now(), k = RADI.kor;
  if (k) {
    if (k.la != null) { const d = YOLV.uzak(k.la, k.lo, la, lo); /* tünelde konum kesilince aradaki yol da sayılır; olmayacak hızla sıçrayan konum sayılmaz */ if (d < 400 || k.tz && d / Math.max(1, (z - k.tz) / 1000) < 70) k.m += d; } k.tz = z; k.la = la; k.lo = lo; const kal = YOLV.uzak(la, lo, k.k.z[0], k.k.z[1]); k.en = Math.min(k.en, kal); const sn = (z - k.z) / 1000, ort = sn > 5 ? k.m / sn * 3.6 : v;
    if (kal < 70 || kal > k.en + (k.k.res ? 8000 : 1500) || sn > (k.k.res ? 14400 : 3600)) { if (kal < 70 && k.m > 500) radSoyle("Ortalama hız bölgesi bitti. Ortalaman " + Math.round(ort) + "."); RADI.kor = null; RAD.koridor = null; return; }
    const hz = k.k.hiz || RAD.limit, one = YRAD.oneri(k.m, Math.max(kal * 1.1, k.k.km ? k.k.km * 1000 - k.m : 0), sn, hz); RAD.koridor = { ort, hiz: hz, kal, one }; if (RAD.koridor.hiz && ort > RAD.koridor.hiz && z - (k.soz || 0) > 60000 && sn > 20) { k.soz = z; radSoyle("Ortalama hızın " + Math.round(ort) + ". Sınır " + RAD.koridor.hiz + "." + (one > 0 ? " " + one + " ile gidersen düşer." : one < 0 ? " Güvenli bir yerde mola verirsen düşer." : "")); } return;
  }
  if (yon == null || v < 20) return;
  const yk = YOLV.onde(radKorl(l).filter(x => YOLV.fark(YOLV.yonu(x.a[0], x.a[1], x.z[0], x.z[1]), yon) < 80).map(x => ({ la: x.a[0], lo: x.a[1], yon: -1, x })), la, lo, yon, 1500)[0];
  if (yk && yk.m > 300 && v > 50) { const kk = "kor" + yk.r.la + "_" + yk.r.lo, s = RADI.soz[kk]; if (!s) radSoyle(mSoz(yk.m) + " sonra ortalama hız bölgesi başlıyor." + (yk.r.x.hiz ? " Sınır " + yk.r.x.hiz + "." : "")); RADI.soz[kk] = { u: z, y: z, z }; }
  for (const x of radKorl(l)) if (YOLV.uzak(la, lo, x.a[0], x.a[1]) < 70 && YOLV.fark(YOLV.yonu(x.a[0], x.a[1], x.z[0], x.z[1]), yon) < 80) { RADI.kor = { k: x, z, m: 0, en: 1e9, la, lo }; radSoyle("Ortalama hız bölgesi başladı." + (x.hiz ? " Sınır " + x.hiz + "." : "")); return; }
}
/** Yakındaki yerler, internetsiz: [{ad, tur, lat, lon, m}] */
async function radYakin(tur, y, n) {
  const t = (YERT[tur] || YERT.benzin)[0], la = Math.round(y.lat * 1e5), lo = Math.round(y.lon * 1e5), l = []; const kk = await Promise.all(radCevre(y.lat, y.lon, .3).map(c => radYukle(c[0], c[1]).then(async x => { for (let i = 0; x.is && i < 40; i++) await new Promise(r => setTimeout(r, 100)); return x; })));
  for (const x of kk) if (x.o) for (const p of x.o.p) if (p.t === t) l.push({ ad: p.ad || (YERT[tur] || YERT.benzin)[1], tur, lat: p.la / 1e5, lon: p.lo / 1e5, m: YOLV.uzak(la, lo, p.la, p.lo) }); return l.sort((a, b) => a.m - b.m).slice(0, n || 20);
}
function radIsaretle() { if (!YER || Date.now() - YER.z > 20000) { serit("Yerin bulunamadı"); return; } K.radBen = (K.radBen || []).concat({ la: Math.round(YER.lat * 1e5), lo: Math.round(YER.lon * 1e5), hiz: RAD.limitKay === "tabela" ? RAD.limit : 0, z: Date.now() }).slice(-200); const r = K.radBen[K.radBen.length - 1]; RADI.soz["sabit" + r.la + "_" + r.lo] = { u: 1, y: 1, z: Date.now() + 600000 }; kay(); serit("Burası işaretlendi. Bir daha geçerken uyarırım."); }
function radKomut(s) {
  if (!radAcik()) return false; if (yolRadKomut(s)) return true;
  if (/hiz siniri|sinir kac|kacla gid/.test(s)) { de(RAD.limit ? "Bu yolda sınır " + RAD.limit + (RAD.limitKay === "tahmin" ? ". Bu bir tahmin, tabelaya bak." : ".") : "Bu yolun hız sınırını bilmiyorum. Tabelaya bak."); return true; }
  if (/(radar|uygulama|cevirme|kontrol)\S*/.test(s) && /\b(yolda|yolumda|yol ustunde|guzergah\S*)\b/.test(s) && /kac|var|soyle|nerede/.test(s) || /hiz koridoru/.test(s)) { resKomut(); return true; }
  if (/radar/.test(s) && /goster|listele|liste|guncelle|yenile/.test(s)) { EYLEM.radlar(); return true; }
  if (/radar/.test(s) && /isaretle|ekle|kaydet/.test(s)) { radIsaretle(); return true; }
  if (/radar/.test(s)) { de(RAD.veri !== "var" ? "Bu bölge için radar verisi yok." : RAD.sonraki && RAD.sonraki.tur === "sabit" ? mSoz(RAD.sonraki.m) + " ileride radar " + (RAD.sonraki.r && RAD.sonraki.r.eski ? "olabilir." : "var.") : "Önümüzdeki iki kilometrede kayıtlı radar yok. Kayıtlı olmayan radar olabilir."); return true; }
  return false;
}

/** Haritadaki işaretler: radarlar, işaretlenen yerler, ortalama hız bölgesinin iki ucu. Uzakta (zoom 8-10) küçük nokta olur, daha uzakta çizilmez. */
if (typeof window !== "undefined" && window.harKat) window.harKat.push({ ciz(e, P, z, o) {
  let h = ""; if (radAcik() && z >= 8) { const l = radHepsi(), dur = `transform:translate(-50%,-50%) rotate(${(-o.aci).toFixed(1)}deg)`, koy = (la, lo, c, t) => { const p = P(la / 1e5, lo / 1e5); return o.ic(p) ? `<i class="rad ${c}${z < 11 ? " kucuk" : ""}" style="left:${p[0].toFixed(0)}px;top:${p[1].toFixed(0)}px;${dur}">${t}</i>` : ""; }; let n = 0;
    for (const r of radListe(l)) { const x = koy(r.la, r.lo, r.ben ? "ben" : r.eski ? "eski" : r.yon >= 0 && YER && YER.hiz > 3 && YER.yon != null && YOLV.fark(r.yon, YER.yon) > 110 ? "ters" : "", r.hiz || "R"); if (x) { h += x; if (++n > 200) break; } } for (const k of radKorl(l)) h += koy(k.a[0], k.a[1], "ort", "Ø") + koy(k.z[0], k.z[1], "ort", "Ø"); }
  if (e.innerHTML !== h) e.innerHTML = h; } });
