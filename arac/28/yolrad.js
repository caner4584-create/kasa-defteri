"use strict";
/* Yol boyunca radar: yola çıkmadan bütün yolun taraması, il değişince o ildeki uygulama sayısı, hız koridorunda önerilen hız, geçilen eski radarı ayıklama. */
const YRAD = (function () {
  const M = 1.1132, RD = Math.PI / 180, HUC = 1000;
  /** Yolun üstündeki noktalar, baştan uzaklığıyla. p: [[enlem, boylam]…], k: her noktaya kadar metre. Yönü bilinen radar ters yöndeyse sayılmaz. */
  function tara(p, k, l, enM) {
    const h = new Map(), y = []; enM = enM || 36;
    for (let i = 1; i < p.length; i++) { const a = [p[i - 1][0] * 1e5, p[i - 1][1] * 1e5], b = [p[i][0] * 1e5, p[i][1] * 1e5], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / (HUC / 2))); let on = ""; for (let q = 0; q <= n; q++) { const t = Math.floor((a[0] + (b[0] - a[0]) * q / n) / HUC) + "_" + Math.floor((a[1] + (b[1] - a[1]) * q / n) / HUC); if (t === on) continue; on = t; let c = h.get(t); if (!c) h.set(t, c = []); if (c[c.length - 1] !== i) c.push(i); } }
    for (const r of l) { const la = Math.floor(r.la / HUC), lo = Math.floor(r.lo / HUC), kos = Math.cos(r.la * RD / 1e5); let en = enM, m = -1;
      for (let a = la - 1; a <= la + 1; a++) for (let b = lo - 1; b <= lo + 1; b++) for (const i of h.get(a + "_" + b) || []) {
        const x1 = (r.la - p[i - 1][0] * 1e5) * M, y1 = (r.lo - p[i - 1][1] * 1e5) * M * kos, dx = (p[i][0] - p[i - 1][0]) * 1e5 * M, dy = (p[i][1] - p[i - 1][1]) * 1e5 * M * kos, uu = dx * dx + dy * dy, t = uu ? Math.max(0, Math.min(1, (x1 * dx + y1 * dy) / uu)) : 0, d = Math.hypot(x1 - t * dx, y1 - t * dy);
        if (d >= en || r.yon >= 0 && uu && Math.abs((((Math.atan2(dy, dx) / RD - r.yon) % 360) + 540) % 360 - 180) > 110) continue; en = d; m = k[i - 1] + t * (k[i] - k[i - 1]); }
      if (m >= 0) y.push({ r, m }); }
    return y.sort((a, b) => a.m - b.m);
  }
  /** Koridorun iki ucu da yolun üstündeyse ve sırası doğruysa. */
  function koridor(p, k, l) { const y = []; for (const c of l) { const a = tara(p, k, [{ la: c.a[0], lo: c.a[1], yon: -1 }], 70)[0], z = tara(p, k, [{ la: c.z[0], lo: c.z[1], yon: -1 }], 70)[0]; if (a && z && z.m > a.m + 300 && !y.some(q => Math.abs(q.m - a.m) < 200 && Math.abs(q.s - z.m) < 200)) y.push({ c, m: a.m, s: z.m }); } return y.sort((a, b) => a.m - b.m); }
  /** Koridorun sonunda ortalama sınırda kalsın diye bundan sonra gidilecek hız (km/sa, beşe yuvarlak). git: gidilen, kal: kalan metre, sn: geçen saniye. Sınır zaten aşılmıyorsa 0; 30'un altı gerekiyorsa -1 (yetişmez). */
  function oneri(git, kal, sn, sinir) { if (!(sinir > 0) || !(kal > 0) || !(sn > 0) || git / sn * 3.6 <= sinir) return 0; const t = (git + kal) / (sinir / 3.6) - sn; if (t <= 0) return -1; const v = Math.floor(kal / t * 3.6 / 5) * 5; return v < 30 ? -1 : v; }
  /** Yolun geçtiği yarım derecelik karolar. */
  function karolar(p) { const s = {}, y = []; for (const n of p) { const a = Math.floor(n[0] * 2), b = Math.floor(n[1] * 2), t = a + "_" + b; if (!s[t]) { s[t] = 1; y.push([a, b]); } } return y; }
  return { tara, koridor, oneri, karolar };
})();
if (typeof module !== "undefined") module.exports = YRAD;

/** Bir yolun radarları: {sabit, eski, kor, eksik}. Karolar geçici açılır, haritanın belleğine eklenmez. */
async function yolRadar(R) {
  const kk = YRAD.karolar(R.p).slice(0, 60); let r = [], kr = [], eksik = 0;
  for (const c of kk) { const e = RADI.K[radKaro(c[0], c[1])]; let o = e && e.o; if (!o) { try { const q = await fetch("veri/yolveri?k=" + radKaro(c[0], c[1])); if (q.ok && q.status !== 204) o = YOLV.coz(await q.arrayBuffer(), c[0], c[1]); } catch (h) {} } if (!o || o.bos) { eksik++; continue; } r = r.concat(o.r); kr = kr.concat(o.k); }
  r = r.filter(x => !radGizli(x)); const sabit = YRAD.tara(R.p, R.k, r), eski = K.radEski === false || typeof RADEK === "undefined" ? [] : YRAD.tara(R.p, R.k, RADEK.map(x => ({ la: x[0], lo: x[1], yon: -1, hiz: 0, eski: true, isik: !!x[2] })).filter(x => !radGizli(x))).filter(x => !r.some(q => Math.abs(q.la - x.r.la) < 60 && Math.abs(q.lo - x.r.lo) < 80));
  const ben = YRAD.tara(R.p, R.k, (K.radBen || []).map(b => ({ la: b.la, lo: b.lo, hiz: b.hiz || 0, yon: -1, ben: true })));
  return { sabit: sabit.concat(ben).sort((a, b) => a.m - b.m), eski, kor: YRAD.koridor(R.p, R.k, kr.concat(RES.d ? RES.d.uc : [])), eksik, tum: kk.length };
}
/** Önizlemedeki yolları tarar; sonuç yolun kendisinde durur (x.rad). */
async function onRadar(o) {
  if (!radAcik() || !o || o.durum !== "tamam") return; if (resVar() && YER) { const h = ilceYakin(o.h.lat, o.h.lon); o.res = await resSor(h); if (RH.on !== o) return; }
  for (const x of o.l) { if (x.rad) continue; x.rad = await yolRadar(x.R).catch(() => null); if (RH.on !== o) return; if (ustAd() === "rota" && !S.pencere && !secAcik()) ciz(); }
}
const yolRadKisa = d => { const y = [d.sabit.length ? d.sabit.length + " sabit radar" : "", d.eski.length ? d.eski.length + " olası radar" : "", d.kor.length ? d.kor.length + " hız koridoru" : ""].filter(Boolean); return y.length ? y.join(" · ") : d.eksik === d.tum ? "Bu yolun radar verisi inmemiş" : "Kayıtlı radar yok"; };
function onRadH(o, x) {
  if (!radAcik()) return ""; if (!x.rad) return x.rad === null ? "" : '<p class="not" role="status">Yoldaki radarlara bakılıyor…</p>'; const r = o.res;
  return `<button class="iki genis" data-a="yolradar">${ik("radar")}<span>${yolRadKisa(x.rad)}</span></button>${r ? `<p class="not">${kac(resSoz({ radar: r.radar, iller: r.iller, kor: [] }))} (İçişleri Bakanlığı)</p>` : ""}`;
}
/** Açık yol tarifinin ya da önizlemenin radar listesi. */
const yolRadKay = () => { const o = RH.on; if (o && o.durum === "tamam" && o.l[o.sec]) return { ad: o.h.ad, d: o.l[o.sec].rad, git: 0 }; const st = RH.st; return st ? { ad: RH.h && RH.h.ad || "Hedef", d: st.R.rad, git: st.m || 0 } : null; };
const yolRadP = { ciz() {
  const y = yolRadKay(); if (!y) return ust("Yoldaki radarlar") + '<p class="not">Açık bir yol tarifi yok. Bir hedef seç, yolun radarları burada sıralansın.</p>'; if (!y.d) return ust("Yoldaki radarlar") + '<p class="not" role="status">Yoldaki radarlara bakılıyor…</p>';
  const l = y.d.sabit.map(x => ({ m: x.m, t: x.r.ben ? "İşaretlediğin yer" : "Sabit radar", a: x.r.hiz ? "Sınır " + x.r.hiz : "", i: "radar" })).concat(y.d.eski.map(x => ({ m: x.m, t: x.r.isik ? "Kırmızı ışık kamerası olabilir" : "Radar olabilir", a: "2024 listesi", i: "konum" })), y.d.kor.map(x => ({ m: x.m, t: "Hız koridoru, " + mYaz(x.s - x.m), a: x.c.hiz ? "Ortalama sınır " + x.c.hiz : "", i: "yol" }))).filter(x => x.m >= y.git - 50).sort((a, b) => a.m - b.m);
  return `${ust("Yoldaki radarlar")}<p class="not">${kac(y.ad)}: ${yolRadKisa(y.d)}${y.d.eksik && y.d.eksik < y.d.tum ? ". Yolun bir bölümünün radar verisi yok" : ""}</p>${l.length ? `<div class="grp">${l.slice(0, 200).map(x => `<div class="sat">${ik(x.i)}<span><b>${kac(x.t)}</b><small>${mYaz(Math.max(0, x.m - y.git))} sonra${x.a ? " · " + x.a : ""}</small></span></div>`).join("")}</div>` : '<p class="not">Önünde kayıtlı radar yok.</p>'}<p class="not">Kayıtlı olmayan ve gezici radar burada görünmez.</p>`; } };

// ---- giderken: il değişince ve yarım saatte bir ------------------------------------------------------------------------------------
const IZR = { il: "", aday: "", n: 0, z: 0, son: 0, sz: {} };
function resTik(y) {
  const z = Date.now(); if (!RH.st || RH.demo || !radAcik() || !resVar() || K.resSes === false) { IZR.il = ""; IZR.sz = {}; return; } if (z - IZR.z < 15000 || y.dog > 200) return; IZR.z = z;
  const i = ilceYakin(y.lat, y.lon); if (!i) return; if (!IZR.il) { IZR.il = i.il; IZR.son = z; IZR.sz = {}; IZR.sz[i.il] = z; return; }
  if (i.il !== IZR.il) { if (IZR.aday === i.il) IZR.n++; else { IZR.aday = i.il; IZR.n = 1; } if (IZR.n >= 3) { IZR.il = i.il; IZR.n = 0; if (!IZR.sz[i.il]) { IZR.sz[i.il] = z; IZR.son = z; resBak(30).then(d => { const c = d && z - RES.z < 3600000 && d.iller.find(x => x.ad === i.il); if (c && c.r && RH.st) rotaSoyle(`${i.il} bölgesindesin. Yolunun bu ildeki bölümünde ${c.r} radarlı uygulama bildirildi.`); }); } } } else IZR.n = 0;
  if (z - IZR.son > 1800000) { IZR.son = z; const on = RES.d ? RES.d.radar : 0; resBak(30).then(d => { if (d && RH.st && d.radar > on && z - RES.z < 3600000) rotaSoyle("Yolundaki uygulamalar yenilendi. " + resSoz(d)); }); }
}

// ---- geçilen eski radar ---------------------------------------------------------------------------------------------------------------
/** Yanından geçilen 2024 listesindeki radarlar; durunca "vardı / yoktu" diye ayıklanır. */
function radGecti(n) {
  const e = RADI.yk; if (e && e.m < 120 && (!n || n.tur !== "sabit" || n.r.la !== e.r.la || n.r.lo !== e.r.lo)) { RADI.gn = (RADI.gn || 0) + 1; if (e.r.eski) { K.radGec = (K.radGec || []).filter(g => g[0] !== e.r.la || g[1] !== e.r.lo).concat([[e.r.la, e.r.lo, Date.now()]]).slice(-15); kay(); } }
  RADI.yk = n && n.tur === "sabit" ? { r: n.r, m: n.m } : null;
}
function radCevap(i, var_) { const l = K.radGec || [], g = l[i]; if (!g) return false; K.radGec = l.filter((x, q) => q !== i); if (var_) K.radBen = (K.radBen || []).concat({ la: g[0], lo: g[1], hiz: 0, z: Date.now() }).slice(-200); K.radGiz = (K.radGiz || []).concat([[g[0], g[1]]]).slice(-300); if (typeof RADE !== "undefined") RADE.an = ""; kay(); return true; }
const radGecH = () => { const l = K.radGec || []; return !l.length || YER && YER.hiz > 2.5 ? "" : `<h2 class="bs">Bunlar yerinde miydi?</h2><p class="not">Eski listedeki bu radarların yanından geçtin. Cevabın listeyi temizler.</p><div class="grp">${l.map((g, i) => ({ g, i })).reverse().map(x => { const f = YOLV.yolBul(radHepsi(), x.g[0], x.g[1], null); return `<div class="sat">${ik("konum")}<span><b>${f && f.y.ad ? kac(f.y.ad) : "Eski listedeki radar"}</b><small>${tarihYaz(x.g[2])} ${saatYaz(x.g[2])}</small></span><button class="iki" data-a="radvardi" data-v="${x.i}">Vardı</button><button class="iki" data-a="radyoktu" data-v="${x.i}">Yoktu</button></div>`; }).join("")}</div>`; };
const YRADEY = { yolradar() { if (S.pencere) pencereKapat(); sayfaAc("yolradar"); }, radvardi(o) { if (radCevap(+o.v, true)) { ciz(); serit("İşaretlendi, artık kesin uyarır"); } }, radyoktu(o) { if (radCevap(+o.v, false)) { ciz(); serit("Listeden çıktı, bir daha uyarmaz"); } } };
function yolRadKomut(s) {
  if (/radar(lar)?\s*(yoktu|yok(mus|muş)|kalkmis)/.test(s) || /radar(lar)?\s*(vardi|varmis|duruyor)/.test(s)) { const v = /vardi|varmis|duruyor/.test(s), l = K.radGec || [], g = l[l.length - 1]; if (!g || Date.now() - g[2] > 600000) { de("Son on dakikada eski listeden bir radar geçmedin."); return true; } radCevap(l.length - 1, v); de(v ? "Tamam, işaretledim." : "Tamam, bir daha uyarmam."); return true; }
  if (/(yol|guzergah)\S* .*(kac|hangi|nerede).*radar|radar\S* .*(sirala|liste)/.test(s) && RH.st && RH.st.R.rad) { const d = RH.st.R.rad, m = RH.st.m || 0, l = d.sabit.filter(x => x.m > m), e = d.eski.filter(x => x.m > m); de((l.length ? `Önünde ${l.length} sabit radar var, ilki ${mSoz(l[0].m - m)} sonra.` : "Önünde kayıtlı sabit radar yok.") + (e.length ? ` ${e.length} yerde de radar olabilir.` : "") + (RES.d && Date.now() - RES.z < 3600000 && RES.d.radar ? ` Bakanlığa göre yolda ${RES.d.radar} radarlı uygulama var.` : "")); return true; }
  return false;
}
