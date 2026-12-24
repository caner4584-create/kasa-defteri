"use strict";
/* Esnaf hesapları. Her hesap: alanlar + hesapla(v) → {ad, tutar, birim, sat:[[ad, yazı]], tablo?}. Eksik alan varsa null. */
const yv = (n, k) => { const m = Math.pow(10, k == null ? 2 : k); return Math.round((n + Math.sign(n) * 1e-9) * m) / m; };
/** Kuruşa yuvarlayıp yazar. Ortak para() 5,025 gibi tam yarım kuruşları aşağı attığı için hep bunu kullan. */
const pr = n => para(yv(n));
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
      return { ad: "Satış fiyatı, KDV dahil", tutar: s, fiyat: s, sat: [["KDV hariç satış", pr(sn)], ["Maliyetin, KDV hariç", pr(net)], ["Maliyetin, KDV dahil", pr(net * kdvK(v))], ["Kârın", pr(kr)], ["Alışa göre kâr", yz(kr / net * 100)], ["Satışa göre kâr", yz(kr / sn * 100)]], tablo: { bas: ["Kâr", "Satış", "Kazancın"], sat: l.map(q => [yz(q), pr(f(q)), pr(f(q) / kdvK(v) - net)]), bu: l.indexOf(k) } };
    } },
  kar: { ad: "Ne kazanıyorum", alt: "Alış ve satıştan kâr oranı", i: "artis", alan: [F("alis", "Alış fiyatı (₺)"), DAHIL("ad"), F("satis", "Satış fiyatı, KDV dahil (₺)"), KDV, F("adet", "Adet (istersen)")], ilk: { ad: "1", kdv: "10" },
    hesapla(v) { const a = sayiOku(v.alis), s = sayiOku(v.satis), n = sayiOku(v.adet) || 1; if (!(a > 0) || !(s > 0)) return null; const net = v.ad === "1" ? a / kdvK(v) : a, sn = s / kdvK(v), k = sn - net; return { ad: k >= 0 ? n > 1 ? "Toplam kârın" : "Kârın" : "Zararın", tutar: Math.abs(k * n), kotu: k < 0, sat: [["Alışa göre", yz(k / net * 100)], ["Satışa göre", yz(k / sn * 100)]].concat(n > 1 ? [["Bir tanede", pr(k)]] : [], [["Satıştaki KDV", pr((s - sn) * n)], ["Başa baş satış, KDV dahil", pr(net * kdvK(v))]]) }; } },
  kdv: { ad: "KDV", alt: "Dahilden harice, hariçten dahile", i: "yuzde", alan: [F("t", "Tutar (₺)"), DAHIL("ad", ""), KDV], ilk: { ad: "1", kdv: "20" },
    hesapla(v) { const t = sayiOku(v.t); if (t == null) return null; const h = v.ad === "1" ? t / kdvK(v) : t, d = h * kdvK(v); return { ad: v.ad === "1" ? "KDV hariç" : "KDV dahil", tutar: v.ad === "1" ? h : d, sat: [["KDV tutarı", pr(yv(d) - yv(h))], ["KDV hariç", pr(h)], ["KDV dahil", pr(d)]] }; } },
  iskonto: { ad: "Üst üste iskonto", alt: "10+5+3 ve 12+1 mal fazlası", i: "makas", alan: [F("t", "Liste fiyatı (₺)"), F("isk", "İskontolar (10+5+3 gibi)", { tur: "yazi" }), F("mf", "Mal fazlası (12+1 gibi, istersen)", { tur: "yazi" }), KDV, DAHIL("ad"), F("adet", "Adet (istersen)")], ilk: { ad: "0", kdv: "10" },
    hesapla(v) { const t = sayiOku(v.t), i = iskontoCarp(v.isk), m = fazlaCarp(v.mf), n = sayiOku(v.adet) || 1; if (!(t > 0)) return null; if (i == null) return { hata: "İskontoyu 10+5+3 gibi yaz" }; if (m == null) return { hata: "Mal fazlasını 12+1 gibi yaz" }; const h = t / (v.ad === "1" ? kdvK(v) : 1) * i * m; return { ad: "Tanesi, KDV dahil", tutar: h * kdvK(v), sat: [["Tanesi, KDV hariç", pr(h)], ["Gerçek indirim", yz((1 - i * m) * 100)]].concat(v.mf ? [["Yalnız iskontodan", yz((1 - i) * 100)]] : [], n > 1 ? [["Toplam, KDV hariç", pr(h * n)], ["Toplam, KDV dahil", pr(h * n * kdvK(v))]] : []) }; } },
  koli: { ad: "Koliden tane", alt: "Koli fiyatından tane maliyeti ve satışı", i: "koli", alan: [F("t", "Koli fiyatı (₺)"), F("ic", "Kolide kaç tane"), DAHIL("ad"), F("isk", "İskonto (istersen)", { tur: "yazi" }), KDV, F("kar", "Kâr oranı (%)"), { k: "yuv", ad: "Yuvarlama", tur: "sec", l: YUVAR }], ilk: { ad: "1", kdv: "10", kar: "25", yuv: "yok" },
    hesapla(v) { const t = sayiOku(v.t), n = sayiOku(v.ic), i = iskontoCarp(v.isk), k = sayiOku(v.kar) || 0; if (!(t > 0) || !(n > 0) || i == null) return null; const h = t * i / n / (v.ad === "1" ? kdvK(v) : 1), s = yuvarla(h * (1 + k / 100) * kdvK(v), v.yuv), kr = s / kdvK(v) - h; return { ad: "Tane maliyeti, KDV dahil", tutar: h * kdvK(v), fiyat: s, sat: [["Tane maliyeti, KDV hariç", pr(h)], ["Tane satış, KDV dahil", pr(s)], ["Tanede kârın", pr(kr)], ["Kolide kârın", pr(kr * n)]] }; } },
  hangi: { ad: "Hangisi ucuz", alt: "Farklı gramajları karşılaştır", i: "terazi", ozel: "hangi", ilk: { u: [{}, {}] },
    hesapla(v) { const l = v.u.map((u, i) => ({ i, a: String(u.a || "").trim() || "Ürün " + (i + 1), f: sayiOku(u.f), m: sayiOku(u.m), br: BRM[u.b] && u.b ? u.b : "" })).filter(u => u.f > 0 && u.m > 0).map(u => Object.assign(u, { b: u.f / u.m })); if (l.length < 2) return null;
      if (l.some(u => u.br)) { if (l.some(u => !u.br)) return { hata: "Her ürünün birimini seç" }; const t = BRM[l[0].br][2]; if (l.some(u => BRM[u.br][2] !== t)) return { hata: "Kilo, litre ve adet birbiriyle karşılaştırılamaz. Hepsi aynı türden olsun." }; for (const u of l) u.b = u.f / u.m * BRM[u.br][1]; l.sort((a, b) => a.b - b.b); return { ad: "En ucuzu", yazi: l[0].a, tutar: l[0].b, sat: l.map((u, n) => [u.a, pr(u.b) + " / " + t + (n ? " · " + yz((u.b / l[0].b - 1) * 100) + " pahalı" : "")]) }; }
      l.sort((a, b) => a.b - b.b); const buyuk = l.every(u => u.m >= 20), k = buyuk ? 1000 : 1; return { ad: "En ucuzu", yazi: l[0].a, tutar: l[0].b * k, sat: l.map((u, n) => [u.a, pr(u.b * k) + (buyuk ? " / 1000" : " / 1") + (n ? " · " + yz((u.b / l[0].b - 1) * 100) + " pahalı" : "")]) }; } },
  zam: { ad: "Zam ve indirim", alt: "Yüzde kaç değişti, yeni fiyat ne", i: "yukari", alan: [F("e", "Eski fiyat (₺)"), F("y", "Yeni fiyat (₺)"), F("o", "ya da değişim (%), indirimse −")], ilk: {},
    hesapla(v) { const a = sayiOku(v.e), y = sayiOku(v.y), o = sayiOku(v.o); if (!(a > 0)) return null; if (y != null && y >= 0) { const f = y - a; return { ad: f >= 0 ? "Zam" : "İndirim", yazi: yz(Math.abs(f / a * 100)), tutar: y, sat: [["Fark", pr(f)]].concat(y > 0 ? [["Eski fiyata dönmek için", (f >= 0 ? "indirim " : "zam ") + yz(Math.abs(a / y - 1) * 100)]] : []) }; } if (o == null) return null; const n = a * (1 + o / 100); return { ad: "Yeni fiyat", tutar: n, sat: [["Fark", pr(n - a)]] }; } },
  pos: { ad: "Kart komisyonu", alt: "Elime ne geçer, kaç çekeyim", i: "kart", alan: [F("t", "Tutar (₺)"), { k: "yon", ad: "Bu tutar", tur: "bol", l: [["c", "Karttan çekilen"], ["e", "Elime geçsin"]] }, F("k", "Komisyon (%)"), F("tk", "Taksit sayısı (istersen)")], ilk: { yon: "e", k: "" },
    hesapla(v) { const t = sayiOku(v.t), k = sayiOku(v.k), n = sayiOku(v.tk) || 1; if (!(t > 0) || k == null || k < 0 || k >= 100) return null; const c = v.yon === "e" ? t / (1 - k / 100) : t, e = c * (1 - k / 100); return { ad: v.yon === "e" ? "Karttan çek" : "Eline geçen", tutar: v.yon === "e" ? c : e, sat: [["Komisyon tutarı", pr(c - e)], ["Karttan çekilen", pr(c)], ["Eline geçen", pr(e)]].concat(n > 1 ? [["Müşterinin aylık taksidi", pr(c / n) + " × " + sayi(n, 0)]] : []) }; } },
  ustu: { ad: "Para üstü", alt: "Kaç lira geri vereceksin", i: "para", alan: [F("t", "Alışveriş (₺)"), F("v", "Verilen para (₺)")], ilk: {}, hizli: { k: "v", l: [50, 100, 200, 500, 1000] },
    hesapla(v) { const t = sayiOku(v.t), p = sayiOku(v.v); if (t == null || p == null) return null; const u = yv(p - t); if (u < 0) return { ad: "Eksik", tutar: -u, kotu: true, sat: [] }; const s = []; let k = Math.round(u * 100); for (const q of PARALAR) { const n = Math.floor(k / (q * 100) + 1e-9); if (n) { s.push([paraAd(q), n + " tane"]); k -= Math.round(n * q * 100); } } if (k > 0) s.push(["Bozuğu olmayan", k + " kuruş"]); return { ad: "Para üstü", tutar: u, sat: s }; } },
  kasa: { ad: "Kasa say", alt: "Kâğıt ve bozuk paraları say", i: "kasa", ozel: "kasa", ilk: { n: {}, bas: "", z: "" },
    hesapla(v) { let t = 0, a = 0; for (const q of PARALAR) { const n = paraAdet(v.n[q]); t += n * q; a += n; } if (!t) return null; const b = sayiOku(v.bas) || 0, z = sayiOku(v.z), s = [["Kâğıt ve bozuk", sayi(a, 0) + " tane"]]; if (b) s.push(["Sabah kasada olan", pr(b)], ["Bugün giren", pr(t - b)]); if (z != null) { const f = yv(t - b - z); s.push(["Yazar kasa nakit toplamı", pr(z)], [f === 0 ? "Fark" : f > 0 ? "Fazla" : "Eksik", f === 0 ? "Yok, tuttu" : pr(Math.abs(f))]); } return { ad: "Kasada", tutar: yv(t), sat: s }; } }
};
const PARALAR = [200, 100, 50, 20, 10, 5, 1, .5, .25, .1, .05];
/** Sayılan adet: eksi ya da buçuklu olmaz. */
const paraAdet = m => Math.max(0, Math.floor((sayiOku(m) || 0) + 1e-9));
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

// ---- ikinci sürüm hesapları ------------------------------------------------------------------------------------------------------
/** Aylık yüzde f ile n eşit taksidin biri. */
const taksit = (t, f, n) => f ? t * f / (1 - Math.pow(1 + f, -n)) : t / n;
HESAP.vade = { ad: "Vade ve taksit", alt: "Vade farkı, aylık taksit", i: "takvim", alan: [F("t", "Peşin fiyat (₺)"), F("f", "Aylık vade farkı (%)", { hat: true }), { k: "sek", ad: "Nasıl ödenecek", tur: "bol", l: [["g", "Tek seferde"], ["t", "Taksitle"]] }, F("n", "Kaç gün sonra / kaç taksit"), F("pe", "Peşinat (₺, istersen)")], ilk: { sek: "g" },
  hesapla(v) {
    const t0 = sayiOku(v.t), f = sayiOku(v.f), n = sayiOku(v.n), pe = sayiOku(v.pe) || 0; if (!(t0 > 0) || f == null || f < 0 || !(n > 0)) return null; const t = t0 - pe; if (t <= 0) return { hata: "Peşinat fiyattan az olmalı" }; const o = f / 100;
    if (v.sek === "g") { const b = q => t * (1 + o * q / 30), l = [15, 30, 45, 60, 90, 120]; if (!l.includes(n)) l.push(n); l.sort((a, c) => a - c); return { ad: sayi(n, 0) + " gün sonra", tutar: yv(b(n)), sat: [["Vade farkı", pr(yv(b(n) - t))]].concat(pe ? [["Peşinat", pr(pe)], ["Hepsi", pr(yv(b(n) + pe))]] : []), tablo: { ad: "Güne göre", bas: ["Gün", "Ödenecek", "Fark"], sat: l.map(q => [sayi(q, 0), pr(yv(b(q))), pr(yv(b(q) - t))]), bu: l.indexOf(n) } }; }
    if (n % 1 || n > 60) return { hata: "Taksit sayısı 1 ile 60 arası olsun" }; const b = q => yv(taksit(t, o, q)), l = [2, 3, 4, 6, 9, 12]; if (!l.includes(n)) l.push(n); l.sort((a, c) => a - c);
    return { ad: "Aylık taksit", tutar: b(n), sat: [["Taksitlerin toplamı", pr(yv(b(n) * n))], ["Vade farkı", pr(yv(b(n) * n - t))]].concat(pe ? [["Peşinat", pr(pe)], ["Hepsi", pr(yv(b(n) * n + pe))]] : []), tablo: { ad: "Taksit sayısına göre", bas: ["Taksit", "Aylık", "Toplam"], sat: l.map(q => [sayi(q, 0), pr(b(q)), pr(yv(b(q) * q))]), bu: l.indexOf(n) }, tablo2: { ad: "Ödeme planı", bas: ["Taksit", "Günü", "Kalan borç"], sat: odemePlani(t, o, n, b(n), v.bugun || Date.now()).map(x => [x.no + ". · " + pr(b(n)), tarihYaz(x.z, true), pr(x.kalan)]) } };
  } };
/** Bugünden başlayıp her ay aynı gün; ayın 31'i gibi olmayan günlerde ayın son günü. Kalan borç vade farkıyla işler, son taksitte sıfırlanır. */
function odemePlani(t, o, n, tk, bugun) { const d = new Date(bugun), l = []; let k = t; for (let i = 1; i <= n; i++) { const s = new Date(d.getFullYear(), d.getMonth() + i + 1, 0).getDate(), z = new Date(d.getFullYear(), d.getMonth() + i, Math.min(d.getDate(), s)).getTime(); k = i === n ? 0 : Math.max(0, yv(k * (1 + o) - tk)); l.push({ no: i, z, kalan: k }); } return l; }
HESAP.fire = { ad: "Kilo ve fire", alt: "Manav: kasadan kilo satışına", i: "elma", alan: [F("t", "Kasanın fiyatı (₺)"), F("kg", "Brüt kilo"), F("dara", "Dara, boş kasa (kg)"), F("fi", "Çürük ve fire (%)", { hat: true }), DAHIL("ad"), KDV, F("kar", "Kâr oranı (%)"), { k: "yuv", ad: "Yuvarlama", tur: "sec", l: YUVAR }], ilk: { ad: "1", kdv: "1", kar: "30", yuv: "yok", fi: "10" },
  hesapla(v) { const t = sayiOku(v.t), kg = sayiOku(v.kg), d = sayiOku(v.dara) || 0, fi = sayiOku(v.fi) || 0, k = sayiOku(v.kar) || 0; if (!(t > 0) || !(kg > 0)) return null; const n = kg - d; if (n <= 0) return { hata: "Dara brüt kilodan az olmalı" }; if (fi < 0 || fi >= 100) return { hata: "Fire %100'den az olmalı" }; const net = t / (v.ad === "1" ? kdvK(v) : 1), sat = n * (1 - fi / 100), m = net / sat, s = yuvarla(m * (1 + k / 100) * kdvK(v), v.yuv), kr = s / kdvK(v) - m; return { ad: "Kilo satış, KDV dahil", tutar: s, fiyat: s, sat: [["Satılabilir", sayi(sat, 2) + " kg"], ["Kilo maliyeti, fireyle", pr(m * kdvK(v))], ["Fire olmasa", pr(net / n * kdvK(v))], ["Kiloda kârın", pr(kr)], ["Kasada kârın", pr(kr * sat)]] }; } };
HESAP.basabas = { ad: "Günde ne satmalıyım", alt: "Masrafı çıkaran ciro", i: "hedef", alan: [F("kira", "Kira (₺ / ay)", { hat: true }), F("per", "Personel (₺ / ay)", { hat: true }), F("fat", "Elektrik, su, internet (₺ / ay)", { hat: true }), F("dig", "Öteki masraflar (₺ / ay)", { hat: true }), F("ist", "Elime kalsın istediğim (₺ / ay)", { hat: true }), F("kar", "100 ₺'lik satıştan bana kalan (₺)"), F("gun", "Ayda kaç gün açık", { hat: true })], ilk: { kar: "20", gun: "30" },
  hesapla(v) { const m = ["kira", "per", "fat", "dig"].reduce((a, k) => a + (sayiOku(v[k]) || 0), 0), i = sayiOku(v.ist) || 0, k = sayiOku(v.kar), g = sayiOku(v.gun); if (!(m + i > 0) || !(k > 0) || !(g > 0)) return null; if (k >= 100) return { hata: "Kalan 100 ₺'den az olmalı" }; const c = (m + i) / (k / 100); return { ad: "Günlük satış", tutar: yv(c / g, 0), sat: [["Aylık satış", pr(yv(c, 0))], ["Aylık masraf", pr(m)], ["Yalnız masrafı çıkarmak için, günde", pr(yv(m / (k / 100) / g, 0))], ["Bir günün masrafı", pr(yv(m / g, 0))]] }; } };
HESAP.kampanya = { ad: "3 al 2 öde", alt: "Kampanya kâr mı, zarar mı", i: "hediye", alan: [F("al", "Müşteri kaç alıyor"), F("od", "Kaçını ödüyor"), F("s", "Satış fiyatı, KDV dahil (₺)"), F("alis", "Alış fiyatı (₺)"), DAHIL("ad"), KDV], ilk: { al: "3", od: "2", ad: "1", kdv: "10" },
  hesapla(v) { const a = sayiOku(v.al), o = sayiOku(v.od), s = sayiOku(v.s), m = sayiOku(v.alis); if (!(a > 0) || !(o > 0) || !(s > 0)) return null; if (o > a) return { hata: "Ödenen, alınandan çok olamaz" }; const t = s * o / a, l = [["Müşteri öder", pr(s * o)], ["Gerçek indirim", yz((1 - o / a) * 100)]]; if (!(m > 0)) return { ad: "Tanesi", tutar: t, sat: l }; const net = m / (v.ad === "1" ? kdvK(v) : 1), k = (s * o / kdvK(v)) - net * a, k1 = s / kdvK(v) - net; l.push(["Tanesi", pr(t)], ["Kampanyasız kâr, " + sayi(a) + " tane", pr(k1 * a)]); if (k > 0 && k1 > 0) l.push(["Aynı kâr için kaç kat satmalı", sayi(k1 * a / k, 2)]); return { ad: k >= 0 ? "Kampanyada kârın" : "Kampanyada zararın", tutar: Math.abs(k), kotu: k < 0, sat: l }; } };

// ---- raf etiketi ------------------------------------------------------------------------------------------------------------------
const ETB = { kucuk: ["Küçük", "sayfada 27", 63, 30], orta: ["Orta", "sayfada 12", 95, 45], buyuk: ["Büyük", "sayfada 2", 194, 134], afis: ["Afiş", "sayfada 1", 194, 274] };
const BRM = { "": ["Yok", 0, ""], g: ["gram", 1000, "kg"], kg: ["kilo", 1, "kg"], ml: ["ml", 1000, "litre"], L: ["litre", 1, "litre"], ad: ["adet", 1, "adet"] };
/** {f, m, b} → "Kilosu 98,50 ₺" gibi birim fiyat; yoksa boş. */
function birimFiyat(e) { const f = sayiOku(e.f), m = sayiOku(e.m), b = BRM[e.b || ""]; return f > 0 && m > 0 && b[1] ? `1 ${b[2]} = ${pr(yv(f / m * b[1]))}` : ""; }
function etiketHtml(l, boy, tarih) {
  const [, , g, y] = ETB[boy], o = boy === "afis" ? 3.6 : boy === "buyuk" ? 2.9 : boy === "orta" ? 1.35 : 1, sat = l.reduce((a, e) => a.concat(Array.from({ length: Math.max(1, Math.min(99, Math.floor(sayiOku(e.n) || 1))) }, () => e)), []);
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Raf etiketi</title><style>@page{size:A4;margin:8mm}*{box-sizing:border-box;margin:0;padding:0}body{font-family:Roboto,Arial,sans-serif;color:#000;font-size:0}.e{display:inline-block;vertical-align:top;width:${g}mm;height:${y}mm;border:.3mm solid #000;padding:${1.6 * o}mm ${2.2 * o}mm;margin:0 .6mm .6mm 0;position:relative;overflow:hidden;page-break-inside:avoid;break-inside:avoid}.a{font-size:${3.6 * o}mm;line-height:1.12;font-weight:700;max-height:${8.2 * o}mm;overflow:hidden}.f{position:absolute;right:${2.2 * o}mm;bottom:${1.2 * o}mm;font-size:${11.5 * o}mm;line-height:1;font-weight:800;letter-spacing:-.03em}.f small{font-size:${5.4 * o}mm;vertical-align:top;letter-spacing:0;padding-left:.4mm}.f.u{font-size:${8.2 * o}mm}.f.v{font-size:${6.6 * o}mm}.f.y{font-size:${5.4 * o}mm}.f.v small,.f.y small{font-size:${3.4 * o}mm}.k{position:absolute;left:${2.2 * o}mm;bottom:${1.6 * o}mm;font-size:${2.3 * o}mm;line-height:1.35;width:44%}.k svg{display:block;width:${25 * o}mm;height:${4.6 * o}mm;margin-bottom:${.3 * o}mm}.k i{display:block;font-style:normal;font-size:${1.9 * o}mm;letter-spacing:.08em;margin-bottom:${.5 * o}mm}.o{position:absolute;right:${2.4 * o}mm;bottom:${13.6 * o}mm;font-size:${3.6 * o}mm;line-height:1;font-weight:600;text-decoration:line-through}.o.u{bottom:${10.2 * o}mm}.o.v{bottom:${8.6 * o}mm}.o.y{bottom:${7.4 * o}mm}</style></head><body>${sat.map(e => { const f = yv(sayiOku(e.f) || 0), [t, k] = f.toFixed(2).split("."), tl = sayi(Number(t), 0), ef = sayiOku(e.o), bk = eanCiz(e.k), sn = tl.length > 6 ? "y" : tl.length > 5 ? "v" : tl.length > 4 ? "u" : ""; return `<div class="e"><div class="a">${kac(e.a)}</div>${ef > f ? `<div class="o ${sn}">${pr(ef)}</div>` : ""}<div class="k">${bk ? `${bk}<i>${kac(eanTam(e.k))}</i>` : ""}${[birimFiyat(e), e.y ? "Üretim yeri: " + e.y : "", "KDV dahil", "Fiyat tarihi: " + tarih].filter(Boolean).map(kac).join("<br>")}</div><div class="f ${sn}">${tl}<small>,${k} ₺</small></div></div>`; }).join("")}</body></html>`;
}

// ---- barkod (EAN-13 ve EAN-8): çizgileri kendimiz çizeriz, dışarıdan bir şey gerekmez -----------------------------------------
const EAN_L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"], EAN_P = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
/** Son (denetim) rakamı: sağdan başlayarak 3,1,3,1… ağırlıklı toplamı 10'a tamamlar. */
const eanSon = m => { let t = 0; for (let i = 0; i < m.length; i++) t += Number(m[m.length - 1 - i]) * (i % 2 ? 1 : 3); return (10 - t % 10) % 10; };
/** 7 ya da 12 rakamsa son rakamı ekler; 8 ya da 13 rakamsa denetler. Geçersizse "". */
function eanTam(m) { m = String(m == null ? "" : m).replace(/[\s-]/g, ""); if (!/^\d+$/.test(m)) return ""; if (m.length === 7 || m.length === 12) return m + eanSon(m); if ((m.length === 8 || m.length === 13) && eanSon(m.slice(0, -1)) === Number(m.slice(-1))) return m; return ""; }
/** Çizgi dizisi: 1 siyah, 0 beyaz. EAN-13: 95, EAN-8: 67 birim. */
function eanBit(m) {
  m = eanTam(m); if (!m) return ""; const R = d => EAN_L[d].replace(/[01]/g, c => c === "1" ? "0" : "1"), G = d => R(d).split("").reverse().join(""); let s = "101";
  if (m.length === 8) { for (let i = 0; i < 4; i++) s += EAN_L[m[i]]; s += "01010"; for (let i = 4; i < 8; i++) s += R(m[i]); return s + "101"; }
  const p = EAN_P[m[0]]; for (let i = 1; i < 7; i++) s += p[i - 1] === "L" ? EAN_L[m[i]] : G(m[i]); s += "01010"; for (let i = 7; i < 13; i++) s += R(m[i]); return s + "101";
}
function eanCiz(m) { const b = eanBit(m); if (!b) return ""; let d = "", i = 0; while (i < b.length) { if (b[i] === "1") { let j = i; while (b[j] === "1") j++; d += `M${i} 0h${j - i}v10h-${j - i}z`; i = j; } else i++; } return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-7 0 ${b.length + 14} 10" preserveAspectRatio="none" shape-rendering="crispEdges"><path d="${d}" fill="#000"/></svg>`; }

// ---- dördüncü sürüm hesapları ---------------------------------------------------------------------------------------------------
const gramYaz = g => g >= 1000 ? sayi(g / 1000, 3) + " kg" : sayi(g, 0) + " g";
HESAP.tarti = { ad: "Tartı hesabı", alt: "Kilo fiyatından gram, gramdan tutar", i: "terazi", alan: [F("kf", "Kilo fiyatı (₺)"), F("g", "Kaç gram"), F("tl", "ya da kaç liralık (₺)"), F("dara", "Kabın darası (gram, istersen)", { hat: true })], ilk: {},
  hesapla(v) {
    const kf = sayiOku(v.kf), g = sayiOku(v.g), tl = sayiOku(v.tl), d = sayiOku(v.dara) || 0; if (!(kf > 0)) return null; const tb = { ad: "Bu fiyatla", bas: ["Gram", "Tutar"], sat: [50, 100, 250, 500, 750, 1000, 1500, 2000].map(q => [gramYaz(q), pr(kf * q / 1000)]) };
    if (g > 0) { const n = g - d; if (n <= 0) return { hata: "Dara tartılandan az olmalı" }; return { ad: gramYaz(n) + " tutarı", tutar: yv(kf * n / 1000), sat: (d ? [["Tartılan", gramYaz(g)], ["Dara", gramYaz(d)]] : []).concat([["Kilosu", pr(kf)], ["100 gramı", pr(kf / 10)]]), tablo: tb }; }
    if (tl > 0) { const n = tl / kf * 1000; return { ad: pr(tl) + " karşılığı", yazi: gramYaz(Math.round(n)), tutar: Math.round(n), sat: (d ? [["Kapla birlikte terazide", gramYaz(Math.round(n + d))]] : []).concat([["Kilosu", pr(kf)]]), tablo: tb }; }
    return { ad: "100 gramı", tutar: yv(kf / 10), sat: [["Yarım kilosu", pr(kf / 2)], ["Çeyrek kilosu", pr(kf / 4)]], tablo: tb };
  } };
HESAP.yuzde = { ad: "Yüzde hesabı", alt: "Yüzdesi, yüzde kaçı, eklenince", i: "yuzde", alan: [F("a", "Tutar (₺)"), F("o", "Yüzde (%)"), F("b", "ya da ikinci tutar (₺)")], ilk: {},
  hesapla(v) {
    const a = sayiOku(v.a), o = sayiOku(v.o), b = sayiOku(v.b); if (a == null || !a) return null;
    if (o != null) { const y = a * o / 100; return { ad: sayi(a, 2) + " tutarının " + yz(o) + " kadarı", tutar: yv(y), sat: [["Üstüne eklenince", pr(a + y)], ["Düşülünce", pr(a - y)]].concat(o > -100 ? [["İçinden ayrılınca (dahilse)", pr(a - a / (1 + o / 100))]] : []) }; }
    if (b == null) return null; return { ad: "İkinci tutar, ilkinin", yazi: yz(b / a * 100), tutar: yv(b / a * 100), sat: [["Fark", pr(b - a)], ["Değişim", (b >= a ? "artış " : "azalış ") + yz(Math.abs(b / a - 1) * 100)]] };
  } };
HESAP.toptanci = { ad: "Toptancı karşılaştır", alt: "İskonto ve mal fazlasıyla en ucuz kim", i: "koli", ozel: "toptanci", ilk: { u: [{}, {}] },
  hesapla(v) {
    const l = []; for (let i = 0; i < v.u.length; i++) { const u = v.u[i], f = sayiOku(u.f); if (!(f > 0)) continue; const a = String(u.a || "").trim() || (i + 1) + ". toptancı", is = iskontoCarp(u.isk), mf = fazlaCarp(u.mf); if (is == null) return { hata: a + ": iskontoyu 10+5 gibi yaz" }; if (mf == null) return { hata: a + ": mal fazlasını 12+1 gibi yaz" }; l.push({ a, f, n: f * is * mf }); }
    if (l.length < 2) return null; l.sort((x, y) => x.n - y.n); const n = sayiOku(v.adet);
    return { ad: "En ucuzu", yazi: l[0].a, tutar: yv(l[0].n), sat: l.map((u, i) => [u.a, pr(u.n) + (i ? " · " + yz((u.n / l[0].n - 1) * 100) + " pahalı" : " · tanesi")]).concat(n > 0 ? [[sayi(n, 2) + " tanede en pahalıya göre kazancın", pr((l[l.length - 1].n - l[0].n) * n)]] : []) };
  } };
HESAP.ortalama = { ad: "Ortalama maliyet", alt: "Eldeki mal ile yeni alışın ortalaması", i: "artis", ozel: "ortalama", ilk: { u: [{}, {}] },
  hesapla(v) { let n = 0, t = 0, k = 0; for (const u of v.u) { const a = sayiOku(u.n), f = sayiOku(u.f); if (!(a > 0) || f == null || f < 0) continue; n += a; t += a * f; k++; } if (k < 2) return null; return { ad: "Ortalama maliyet", tutar: yv(t / n), fiyat: null, sat: [["Toplam miktar", sayi(n, 3)], ["Toplam tutar", pr(t)]] }; } };
