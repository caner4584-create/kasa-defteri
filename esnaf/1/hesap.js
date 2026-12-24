"use strict";
/* Esnaf hesapları. Her hesap: alanlar + hesapla(v) → {ad, tutar, birim, sat:[[ad, yazı]], tablo?}. Eksik alan varsa null. */
const yv = (n, k) => { const m = Math.pow(10, k == null ? 2 : k); return Math.round((n + Math.sign(n) * 1e-9) * m) / m; };
const yz = n => "%" + sayi(n, 2);
const YUVAR = [["yok", "Yuvarlama yok"], ["0.25", "25 kuruşa"], ["0.5", "50 kuruşa"], ["1", "Tam liraya"], ["5", "5 liraya"], ["90", "…,90 ile bitsin"], ["95", "…,95 ile bitsin"]];
/** Hep yukarı yuvarlar: kâr azalmasın. */
function yuvarla(n, y) {
  if (!y || y === "yok") return yv(n); if (y === "90" || y === "95") { const s = Number(y) / 100, t = Math.floor(n); return yv(n <= t + s + 1e-9 ? t + s : t + 1 + s); }
  const k = Number(y); return yv(Math.ceil(n / k - 1e-9) * k);
}
/** "10+5+3" ya da "10 5 3" → 0,82935 çarpanı; hatalıysa null. */
function iskontoCarp(m) { m = String(m || "").trim(); if (!m) return 1; const l = m.split(/[+\s\/]+/).filter(Boolean).map(sayiOku); if (!l.length || l.some(x => x == null || x < 0 || x > 100)) return null; return l.reduce((a, x) => a * (1 - x / 100), 1); }
/** "12+1" → 12/13 maliyet çarpanı. */
function fazlaCarp(m) { m = String(m || "").trim(); if (!m) return 1; const x = m.match(/^(\d+)\s*\+\s*(\d+)$/); return x && Number(x[1]) > 0 ? Number(x[1]) / (Number(x[1]) + Number(x[2])) : null; }
const kdvK = v => 1 + Number(v.kdv || 0) / 100;
const F = (k, ad, ek) => Object.assign({ k, ad, tur: "sayi" }, ek), KDV = { k: "kdv", ad: "KDV", tur: "kdv" }, DAHIL = (k, ad) => ({ k, ad, tur: "bol", l: [["1", "KDV dahil"], ["0", "KDV hariç"]] });
const HESAP = {
  satis: { ad: "Kaça satayım", alt: "Alış, KDV ve kârdan satış fiyatı", i: "etiket",
    alan: [F("alis", "Alış fiyatı (₺)"), DAHIL("ad"), F("isk", "İskonto (10+5 gibi, istersen)", { tur: "yazi" }), KDV, F("kar", "Kâr oranı (%)"), { k: "us", ad: "Kâr neye göre", tur: "bol", l: [["m", "Alışın üstüne"], ["s", "Satışın içinden"]] }, { k: "yuv", ad: "Yuvarlama", tur: "sec", l: YUVAR }], ilk: { ad: "1", kdv: "10", us: "m", yuv: "yok", kar: "25" },
    hesapla(v) {
      const a = sayiOku(v.alis), k = sayiOku(v.kar), i = iskontoCarp(v.isk); if (!(a > 0) || k == null || i == null) return null; if (v.us === "s" && k >= 100) return { hata: "Satışın içinden kâr %100'den az olmalı" };
      const net = a * i / (v.ad === "1" ? kdvK(v) : 1), f = q => yuvarla((v.us === "s" ? net / (1 - q / 100) : net * (1 + q / 100)) * kdvK(v), v.yuv), s = f(k), sn = s / kdvK(v), kr = sn - net;
      const l = [10, 15, 20, 25, 30, 35, 40, 50, 60, 75, 100].filter(q => v.us !== "s" || q < 100); if (!l.includes(k)) l.push(k); l.sort((x, y) => x - y);
      return { ad: "Satış fiyatı, KDV dahil", tutar: s, sat: [["KDV hariç satış", para(sn)], ["Maliyetin, KDV hariç", para(net)], ["Maliyetin, KDV dahil", para(net * kdvK(v))], ["Kârın", para(kr)], ["Alışa göre kâr", yz(kr / net * 100)], ["Satışa göre kâr", yz(kr / sn * 100)]], tablo: { bas: ["Kâr", "Satış", "Kazancın"], sat: l.map(q => [yz(q), para(f(q)), para(f(q) / kdvK(v) - net)]), bu: l.indexOf(k) } };
    } },
  kar: { ad: "Ne kazanıyorum", alt: "Alış ve satıştan kâr oranı", i: "artis", alan: [F("alis", "Alış fiyatı (₺)"), DAHIL("ad"), F("satis", "Satış fiyatı, KDV dahil (₺)"), KDV, F("adet", "Adet (istersen)")], ilk: { ad: "1", kdv: "10" },
    hesapla(v) { const a = sayiOku(v.alis), s = sayiOku(v.satis), n = sayiOku(v.adet) || 1; if (!(a > 0) || !(s > 0)) return null; const net = v.ad === "1" ? a / kdvK(v) : a, sn = s / kdvK(v), k = sn - net; return { ad: k >= 0 ? n > 1 ? "Toplam kârın" : "Kârın" : "Zararın", tutar: Math.abs(k * n), kotu: k < 0, sat: [["Alışa göre", yz(k / net * 100)], ["Satışa göre", yz(k / sn * 100)]].concat(n > 1 ? [["Bir tanede", para(k)]] : [], [["Satıştaki KDV", para((s - sn) * n)], ["Başa baş satış, KDV dahil", para(net * kdvK(v))]]) }; } },
  kdv: { ad: "KDV", alt: "Dahilden harice, hariçten dahile", i: "yuzde", alan: [F("t", "Tutar (₺)"), DAHIL("ad", ""), KDV], ilk: { ad: "1", kdv: "20" },
    hesapla(v) { const t = sayiOku(v.t); if (t == null) return null; const h = v.ad === "1" ? t / kdvK(v) : t, d = h * kdvK(v); return { ad: v.ad === "1" ? "KDV hariç" : "KDV dahil", tutar: v.ad === "1" ? h : d, sat: [["KDV tutarı", para(yv(d) - yv(h))], ["KDV hariç", para(h)], ["KDV dahil", para(d)]] }; } },
  iskonto: { ad: "Üst üste iskonto", alt: "10+5+3 ve 12+1 mal fazlası", i: "makas", alan: [F("t", "Liste fiyatı (₺)"), F("isk", "İskontolar (10+5+3 gibi)", { tur: "yazi" }), F("mf", "Mal fazlası (12+1 gibi, istersen)", { tur: "yazi" }), KDV, DAHIL("ad"), F("adet", "Adet (istersen)")], ilk: { ad: "0", kdv: "10" },
    hesapla(v) { const t = sayiOku(v.t), i = iskontoCarp(v.isk), m = fazlaCarp(v.mf), n = sayiOku(v.adet) || 1; if (!(t > 0)) return null; if (i == null) return { hata: "İskontoyu 10+5+3 gibi yaz" }; if (m == null) return { hata: "Mal fazlasını 12+1 gibi yaz" }; const h = t / (v.ad === "1" ? kdvK(v) : 1) * i * m; return { ad: "Tanesi, KDV dahil", tutar: h * kdvK(v), sat: [["Tanesi, KDV hariç", para(h)], ["Gerçek indirim", yz((1 - i * m) * 100)]].concat(v.mf ? [["Yalnız iskontodan", yz((1 - i) * 100)]] : [], n > 1 ? [["Toplam, KDV hariç", para(h * n)], ["Toplam, KDV dahil", para(h * n * kdvK(v))]] : []) }; } },
  koli: { ad: "Koliden tane", alt: "Koli fiyatından tane maliyeti ve satışı", i: "koli", alan: [F("t", "Koli fiyatı (₺)"), F("ic", "Kolide kaç tane"), DAHIL("ad"), F("isk", "İskonto (istersen)", { tur: "yazi" }), KDV, F("kar", "Kâr oranı (%)"), { k: "yuv", ad: "Yuvarlama", tur: "sec", l: YUVAR }], ilk: { ad: "1", kdv: "10", kar: "25", yuv: "yok" },
    hesapla(v) { const t = sayiOku(v.t), n = sayiOku(v.ic), i = iskontoCarp(v.isk), k = sayiOku(v.kar) || 0; if (!(t > 0) || !(n > 0) || i == null) return null; const h = t * i / n / (v.ad === "1" ? kdvK(v) : 1), s = yuvarla(h * (1 + k / 100) * kdvK(v), v.yuv), kr = s / kdvK(v) - h; return { ad: "Tane maliyeti, KDV dahil", tutar: h * kdvK(v), sat: [["Tane maliyeti, KDV hariç", para(h)], ["Tane satış, KDV dahil", para(s)], ["Tanede kârın", para(kr)], ["Kolide kârın", para(kr * n)]] }; } },
  hangi: { ad: "Hangisi ucuz", alt: "Farklı gramajları karşılaştır", i: "terazi", ozel: "hangi", ilk: { u: [{}, {}] },
    hesapla(v) { const l = v.u.map((u, i) => ({ i, a: String(u.a || "").trim() || "Ürün " + (i + 1), f: sayiOku(u.f), m: sayiOku(u.m) })).filter(u => u.f > 0 && u.m > 0).map(u => Object.assign(u, { b: u.f / u.m })).sort((a, b) => a.b - b.b); if (l.length < 2) return null; const buyuk = l.every(u => u.m >= 20), k = buyuk ? 1000 : 1; return { ad: "En ucuzu", yazi: l[0].a, tutar: l[0].b * k, sat: l.map((u, n) => [u.a, para(u.b * k) + (buyuk ? " / 1000" : " / 1") + (n ? " · " + yz((u.b / l[0].b - 1) * 100) + " pahalı" : "")]) }; } },
  zam: { ad: "Zam ve indirim", alt: "Yüzde kaç değişti, yeni fiyat ne", i: "yukari", alan: [F("e", "Eski fiyat (₺)"), F("y", "Yeni fiyat (₺)"), F("o", "ya da değişim (%), indirimse −")], ilk: {},
    hesapla(v) { const a = sayiOku(v.e), y = sayiOku(v.y), o = sayiOku(v.o); if (!(a > 0)) return null; if (y != null) { const f = y - a; return { ad: f >= 0 ? "Zam" : "İndirim", yazi: yz(Math.abs(f / a * 100)), tutar: y, sat: [["Fark", para(f)], ["Eski fiyata dönmek için", (f >= 0 ? "indirim " : "zam ") + yz(Math.abs(a / y - 1) * 100)]] }; } if (o == null) return null; const n = a * (1 + o / 100); return { ad: "Yeni fiyat", tutar: n, sat: [["Fark", para(n - a)]] }; } },
  pos: { ad: "Kart komisyonu", alt: "Elime ne geçer, kaç çekeyim", i: "kart", alan: [F("t", "Tutar (₺)"), { k: "yon", ad: "Bu tutar", tur: "bol", l: [["c", "Karttan çekilen"], ["e", "Elime geçsin"]] }, F("k", "Komisyon (%)"), F("tk", "Taksit sayısı (istersen)")], ilk: { yon: "e", k: "" },
    hesapla(v) { const t = sayiOku(v.t), k = sayiOku(v.k), n = sayiOku(v.tk) || 1; if (!(t > 0) || k == null || k < 0 || k >= 100) return null; const c = v.yon === "e" ? t / (1 - k / 100) : t, e = c * (1 - k / 100); return { ad: v.yon === "e" ? "Karttan çek" : "Eline geçen", tutar: v.yon === "e" ? c : e, sat: [["Komisyon tutarı", para(c - e)], ["Karttan çekilen", para(c)], ["Eline geçen", para(e)]].concat(n > 1 ? [["Müşterinin aylık taksidi", para(c / n) + " × " + sayi(n, 0)]] : []) }; } },
  ustu: { ad: "Para üstü", alt: "Kaç lira geri vereceksin", i: "para", alan: [F("t", "Alışveriş (₺)"), F("v", "Verilen para (₺)")], ilk: {}, hizli: { k: "v", l: [50, 100, 200, 500, 1000] },
    hesapla(v) { const t = sayiOku(v.t), p = sayiOku(v.v); if (t == null || p == null) return null; const u = yv(p - t); if (u < 0) return { ad: "Eksik", tutar: -u, kotu: true, sat: [] }; const s = []; let k = Math.round(u * 100); for (const q of PARALAR) { const n = Math.floor(k / (q * 100) + 1e-9); if (n) { s.push([paraAd(q), n + " tane"]); k -= Math.round(n * q * 100); } } return { ad: "Para üstü", tutar: u, sat: s }; } },
  kasa: { ad: "Kasa say", alt: "Kâğıt ve bozuk paraları say", i: "kasa", ozel: "kasa", ilk: { n: {}, bas: "", z: "" },
    hesapla(v) { let t = 0, a = 0; for (const q of PARALAR) { const n = sayiOku(v.n[q]) || 0; t += n * q; a += n; } if (!t) return null; const b = sayiOku(v.bas) || 0, z = sayiOku(v.z), s = [["Kâğıt ve bozuk", sayi(a, 0) + " tane"]]; if (b) s.push(["Sabah kasada olan", para(b)], ["Bugün giren", para(t - b)]); if (z != null) { const f = yv(t - b - z); s.push(["Yazar kasa nakit toplamı", para(z)], [f === 0 ? "Fark" : f > 0 ? "Fazla" : "Eksik", f === 0 ? "Yok, tuttu" : para(Math.abs(f))]); } return { ad: "Kasada", tutar: yv(t), sat: s }; } }
};
const PARALAR = [200, 100, 50, 20, 10, 5, 1, .5, .25, .1];
const paraAd = q => q >= 1 ? q + " ₺" : Math.round(q * 100) + " kuruş";

// ---- makine: "100+50+%10" yerine "100+50+10%"; × ÷ önce, yüzde solundaki toplamın yüzdesi --------------------------------
/** İfadeyi hesaplar; geçersizse null. Sayılar noktalı ondalık, işlemler + - * / %. */
function ifade(m) {
  const t = String(m).match(/\d+\.?\d*|\.\d+|[+\-*/%]/g); if (!t || t.join("") !== String(m)) return null; let i = 0, top = 0, ilk = true;
  const say = () => { let e = 1; while (t[i] === "-") { e = -e; i++; } const x = t[i]; if (x == null || !/[\d.]/.test(x)) return null; i++; let n = Number(x) * e, y = false; if (t[i] === "%") { y = true; i++; } return { n, y }; };
  while (i < t.length) {
    let is = "+"; if (!ilk) { is = t[i]; if (is !== "+" && is !== "-") return null; i++; }
    const a = say(); if (!a) return null; let v = a.n, tek = true; const y = a.y;
    if (y && (t[i] === "*" || t[i] === "/")) v /= 100;
    while (t[i] === "*" || t[i] === "/") { const o = t[i++], b = say(); if (!b) return null; const n = b.y ? b.n / 100 : b.n; if (o === "/" && n === 0) return null; v = o === "*" ? v * n : v / n; tek = false; }
    if (tek && y) v = ilk ? v / 100 : top * v / 100; top = is === "+" ? top + v : top - v; ilk = false;
  }
  return isFinite(top) ? Number(top.toPrecision(14)) : null;
}
const ifadeYaz = m => String(m).replace(/\d+\.?\d*|\.\d+/g, x => { const [a, b] = x.split("."); return a.replace(/\B(?=(\d{3})+$)/g, ".") + (x.includes(".") ? "," + (b || "") : ""); }).replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/\+/g, " + ").replace(/-/g, " − ").trim();
