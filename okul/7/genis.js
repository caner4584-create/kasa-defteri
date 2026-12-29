"use strict";
/* Geniş ekranlı oyunların ortağı (uzay, kart, hokey, deniz, ritim): sahneSayfa'nın üstüne ekrana uyan tahta, ses düğmesi ve mola ekler.
   Kayıt: K.bilgi.genis {ses: 0 kapalı}. */
const GN = { son: 0, mola: 0, en: 300, boy: 400 };
const sinir = (v, a, b) => v < a ? a : v > b ? b : v;
/** Tekrarlanabilir rastgele sayı (bölümler hep aynı çıksın). */
const tohum = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** Tahtayı kabın oranına uydurur: kısa kenar `kisa` birim, uzun kenar en çok `kisa * oran`. */
function gnOlc(kisa, oran) { const c = $("#shk"), k = c && c.parentNode, w = k ? Math.max(50, k.clientWidth) : 360, h = k ? Math.max(50, k.clientHeight) : 560; if (Math.min(w, h) > 560) kisa *= 1.25; /* tablette daha geniş görüş */ if (h >= w) { GN.en = kisa; GN.boy = Math.min(kisa * h / w, kisa * oran); } else { GN.boy = kisa; GN.en = Math.min(kisa * w / h, kisa * oran); } }
const gnSesli = () => nesB("genis").ses !== 0;
/** Kısa oyun sesleri; ses dosyası yoktur, muzik.js çalgılarıyla üretilir. */
function gnSes(ad) {
  if (!gnSesli() || !mzAc()) return; const t = MZ.c.currentTime, n = (l, a, c) => l.forEach((m, i) => notaCal(m, t + i * (a || .08), .12, c || "kutu"));
  if (ad === "al") n([76, 83]); else if (ad === "iyi") n([72, 76, 79, 84], .09, "can"); else if (ad === "carp") vurCal("tom2"); else if (ad === "tak") vurCal("tom1"); else if (ad === "hiz") n([67, 74, 79], .05); else if (ad === "su") hisir(t, .3, .25, "bandpass", 900); else if (ad === "bip") n([72]); else if (ad === "basla") n([84], .1, "can"); else if (ad === "bit") n([72, 72, 79], .13, "piyano"); else if (ad === "dit") n([88], .1, "can");
}
/** sahneSayfa gibi; o.kisa ve o.oran tahtanın ölçüsüdür. Oyun bir süre durduysa (ekran kapandı, kilit, pencere) dokununca sürer. */
function genisSayfa(ad, o) {
  const p = Object.assign({}, o, {
    en: () => { if (o.olc) o.olc(); else gnOlc(o.kisa, o.oran || 2.3); return GN.en; }, boy: () => GN.boy,
    acildi: x => { document.body.classList.add("macera"); GN.son = 0; GN.mola = 0; if (o.acildi) o.acildi(x); }, kap: () => { document.body.classList.remove("macera"); if (o.kap) o.kap(); },
    adim: dt => { const n = performance.now(); if (GN.son && n - GN.son > 1500 && !(o.bitti && o.bitti())) { GN.mola = 1; if (o.dur) o.dur(); } GN.son = n; if (!GN.mola) o.adim(dt); },
    ciz: g => { if (S.pencere && o.pencereSurer) GN.son = performance.now(); o.ciz(g); if (GN.mola) { g.fillStyle = "rgba(29,37,64,.55)"; g.fillRect(0, 0, GN.en, GN.boy); g.beginPath(); g.rect(GN.en / 2 - 120, GN.boy / 2 - 42, 240, 84); dolu(g, "#fff", 3); yazC(g, "Mola", GN.en / 2, GN.boy / 2 - 15, 26); yazC(g, "Dokun, kaldığın yerden sürsün", GN.en / 2, GN.boy / 2 + 18, 14); } },
    bas: (x, y, id) => { if (GN.mola) { GN.mola = 0; GN.son = 0; if (o.devam) o.devam(); return; } if (o.bas) o.bas(x, y, id); }
  });
  Object.defineProperty(p, "sag", { get: () => yuv("gnses", gnSesli() ? "ses" : "sessiz", gnSesli() ? "Sesi kapat" : "Sesi aç") });
  sahneSayfa(ad, p);
}
EYLEM.gnses = () => { nesB("genis").ses = gnSesli() ? 0 : 1; if (!gnSesli()) mzSus(); kaydet(); ciz(); };
/** Yazıyı telefonun sesine okutur; ses yoksa düğme çıkmaz. */
const okuDug = () => yerelVar("soyle") ? yuv("gnoku", "ses", "Sesli oku") : "";
EYLEM.gnoku = () => { const e = $("#gnyaz"); if (e) yerel("soyle", e.textContent, K.ayar.ses || "", K.ayar.ince || 1.1, .95); };
/** Yuvarlak köşeli kutu (eski WebView'da roundRect yok) */
const yuvKut = (g, x, y, w, h, r, renk, k) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); dolu(g, renk, k); };
/** Üstte kısa oyun sözü */
function gnSoz(g, s, y, b) { b = b || 17; g.font = "800 " + b + "px system-ui,sans-serif"; const w = Math.min(GN.en - 12, g.measureText(s).width + 22); yuvKut(g, GN.en / 2 - w / 2, y - b * .85, w, b * 1.7, 9, "rgba(255,255,255,.94)", 2); g.save(); const o = Math.min(1, (w - 14) / Math.max(1, g.measureText(s).width)); g.translate(GN.en / 2, y + 1); g.scale(o, o); yazC(g, s, 0, 0, b); g.restore(); }
