"use strict";
/* Nereye Gideyim? — hesaplar: uzaklık, vize, hava puanı, sıralama, neden, tatil köprüsü, bavul. Ekrana dokunmaz (sinama/hesap.js). */
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const AYDA = ["Ocakta", "Şubatta", "Martta", "Nisanda", "Mayısta", "Haziranda", "Temmuzda", "Ağustosta", "Eylülde", "Ekimde", "Kasımda", "Aralıkta"];
const AYK = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const KALKIS = { izmir: ["İzmir", 38.29, 27.16], manisa: ["Manisa", 38.61, 27.43], istanbul: ["İstanbul", 41.0, 28.98], ankara: ["Ankara", 39.93, 32.86], antalya: ["Antalya", 36.9, 30.79], adana: ["Adana", 37.0, 35.32], bursa: ["Bursa", 40.19, 29.06], trabzon: ["Trabzon", 40.99, 39.79], gaziantep: ["Gaziantep", 37.07, 37.38], diyarbakir: ["Diyarbakır", 37.91, 40.22], erzurum: ["Erzurum", 39.91, 41.28], samsun: ["Samsun", 41.28, 36.33], kayseri: ["Kayseri", 38.73, 35.48] };
const RAD = Math.PI / 180;
function km(a, b, c, d) { const x = Math.sin((c - a) * RAD / 2), y = Math.sin((d - b) * RAD / 2); return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(a * RAD) * Math.cos(c * RAD) * y * y)); }
const UZAK = { ic: ["Yurt içi", 0], yakin: ["Yakın", 2000], orta: ["Orta", 4500], hepsi: ["Her yer", 99999] };
const HAVA = { farketmez: "Fark etmez", deniz: "Deniz", serin: "Serin", kar: "Kar" };
const yerBul = i => YERLER.find(y => y.i === i) || null;

// ---- vize ---------------------------------------------------------------------------------------------------------
/** TR = umuma mahsus (bordo), TRH = hususi (yeşil). Kod: veri.py. */
const vizeKod = (pas, ulke) => { const v = VIZE[pas], i = ULKELER.indexOf(ulke); return v && i >= 0 ? v[i] : -9; };
function vizeAd(k) {
  if (k === -1) return "Kendi ülken"; if (k >= 365) return "Vizesiz, 1 yıla kadar"; if (k > 0) return "Vizesiz, " + k + " güne kadar"; if (k === 0) return "Vizesiz";
  return { "-2": "Vize kapıda alınıyor", "-3": "Önceden elektronik izin gerekiyor", "-4": "İnternetten e-vize gerekiyor", "-5": "Vize gerekiyor", "-6": "Giriş izni verilmiyor" }[k] || "Vize bilgisi yok";
}
const vizeKisa = k => k === -1 ? "Yurt içi" : k >= 0 ? "Vizesiz" : { "-2": "Kapıda vize", "-3": "E-izin", "-4": "E-vize", "-5": "Vize gerekli", "-6": "Giriş yok" }[k] || "Vize?";
/** kolay: iyi, orta: iş var, zor: başvuru. */
const vizeRenk = k => k >= -1 ? "iyi" : k >= -4 ? "orta" : "zor";
const vizePuan = k => k >= -1 ? 100 : { "-2": 85, "-3": 78, "-4": 65, "-5": 30 }[k] || 30;
const vizeUyar = (k, s) => k !== -6 && (s === "hepsi" || (s === "vizesiz" ? k >= -1 : k >= -4));

// ---- hava ---------------------------------------------------------------------------------------------------------
const arasi = (x, a, b, c, d) => x <= a || x >= d ? 0 : x < b ? (x - a) / (b - a) * 100 : x > c ? (d - x) / (d - c) * 100 : 100;
/** 0-100; istenen havaya hiç uymuyorsa null. */
function havaPuan(y, ay, h) {
  const e = y.e[ay], kuru = Math.max(0, 100 - y.g[ay] * 4.5), s = y.s ? y.s[ay] : null;
  if (h === "deniz") { if (s == null || s < 21 || e < 22) return null; return .4 * arasi(s, 18, 25, 30, 38) + .3 * arasi(e, 18, 26, 33, 43) + .3 * kuru; }
  if (h === "serin") { if (e < 9 || e > 26) return null; return .65 * arasi(e, 5, 15, 23, 29) + .35 * kuru; }
  if (h === "kar") { if (!y.t.includes("k") || e > 4 || y.d[ay] > -2) return null; return .75 * arasi(e, -22, -6, 0, 7) + .25 * Math.min(100, y.y[ay] * 1.4); }
  return .6 * arasi(e, 3, 20, 28, 40) + .4 * kuru;
}
/** Süzgeçler: tur bir harf dizisi (d deniz, k kış, s şehir, t kültür, y doğa, c çocuk); hepsi birden aranır. */
const turUyar = (y, tur) => !tur || tur.split("").every(h => h === "c" ? !!COCUK[y.i] : y.t.includes(h));
/** Sürpriz: listenin başındakilerden, puanı yüksek olanın çıkma payı daha büyük. r: 0-1 arası. son: az önce çıkan yer. */
function surpriz(l, r, son) { const a = l.slice(0, 24).filter(x => x.y.i !== son), b = a.length ? a : l.slice(0, 1); if (!b.length) return null; const w = b.map(x => Math.pow(Math.max(1, x.p), 2)); let t = r * w.reduce((x, z) => x + z, 0); for (let i = 0; i < b.length; i++) { t -= w[i]; if (t < 0) return b[i]; } return b[b.length - 1]; }
const uzakPuan = d => Math.max(15, 100 - d / 130);
/** a: {pas, ay, hava, uzak, vize, tur, cikis} → sıralı [{y, p, km, vk}] */
function oner(a) {
  const c = KALKIS[a.cikis] || KALKIS.izmir, l = [];
  for (const y of YERLER) {
    const yurt = y.u === "TR", d = km(c[1], c[2], y.n, y.b), vk = vizeKod(a.pas, y.u);
    if (a.uzak === "ic" ? !yurt : d > UZAK[a.uzak][1]) continue;
    if (d < 25 || !vizeUyar(vk, a.vize) || !turUyar(y, a.tur)) continue;
    const h = havaPuan(y, a.ay, a.hava); if (h == null || h < 25) continue;
    l.push({ y, km: d, vk, h, p: Math.round(.64 * h + .22 * vizePuan(vk) + .14 * uzakPuan(d)) });
  }
  l.sort((x, z) => z.p - x.p || x.km - z.km);
  if (a.uzak === "ic") return l;
  // Aynı ülke listeyi kaplamasın: her ülkeden önce en iyi ikisi, kalanlar arkada.
  const say = {}, on = [], ar = []; for (const x of l) { say[x.y.u] = (say[x.y.u] || 0) + 1; (say[x.y.u] <= 2 ? on : ar).push(x); } return on.concat(ar);
}
const yagmurSoz = g => g <= 1 ? "yağmur neredeyse yok" : g <= 5 ? "az yağmur" : "ayda " + g + " gün yağış";
/** "Temmuzda gündüz 33°, deniz 27°, yağmur neredeyse yok." */
function neden(y, ay, h) {
  const l = ["gündüz " + y.e[ay] + "°"]; if (h === "kar" || y.d[ay] < 5) l.push("gece " + y.d[ay] + "°"); if (y.s && h !== "kar" && (h === "deniz" || y.s[ay] >= 21)) l.push("deniz " + y.s[ay] + "°");
  l.push(h === "kar" ? "ayda " + y.g[ay] + " gün yağış" : yagmurSoz(y.g[ay])); return AYDA[ay] + " " + l.join(", ") + ".";
}
/** Ayrıntı sayfasındaki maddeler: [iyi mi, söz] */
function nedenler(y, ay, h, k, d) {
  const l = [], e = y.e[ay], g = y.g[ay], s = y.s ? y.s[ay] : null;
  if (h === "deniz" && s != null) l.push(s >= 24 ? [1, "Deniz suyu " + s + "°, rahat girilir"] : s >= 21 ? [1, "Deniz suyu " + s + "°, biraz serin"] : [0, "Deniz suyu " + s + "°, soğuk"]);
  else if (s != null && s >= 23) l.push([1, "Denize de girilir, su " + s + "°"]);
  if (h === "kar") l.push(e <= 1 ? [1, "Gündüz " + e + "°, kar tutacak kadar soğuk"] : [0, "Gündüz " + e + "°, kar eriyebilir"]);
  else l.push(e > 36 ? [0, "Gündüz " + e + "°, çok sıcak"] : e >= 29 ? [1, "Gündüz " + e + "°, sıcak"] : e >= 18 ? [1, "Gündüz " + e + "°, rahat gezilir"] : e >= 10 ? [1, "Gündüz " + e + "°, serin, mont ister"] : [0, "Gündüz " + e + "°, soğuk"]);
  if (h !== "kar") l.push(g <= 5 ? [1, "Ayda " + g + " gün yağış, kuru dönem"] : g <= 11 ? [1, "Ayda " + g + " gün yağış"] : [0, "Ayda " + g + " gün yağış, yağmurluk gerekir"]);
  if (k !== -1) l.push([k >= -4 ? 1 : 0, vizeAd(k)]);
  l.push([d < 4500 ? 1 : 0, uzakSoz(d, y.u === "TR")]); return l;
}
const saatSoz = d => { const t = Math.round((d / 800 + .5) * 2) / 2; return (t % 1 ? Math.floor(t) + ",5" : t) + " saat"; };
const uzakSoz = (d, yurt) => (Math.round(d / 10) * 10).toLocaleString("tr-TR") + " km kuş uçuşu" + (yurt && d < 700 ? "" : ", uçakla yaklaşık " + saatSoz(d) + (yurt ? "" : " (aktarmasız)"));
/** Bir yer için en iyi aylar (hava puanı en yüksek üç ay, takvim sırasıyla). */
const iyiAylar = (y, h) => y.e.map((_, a) => [havaPuan(y, a, h), a]).filter(x => x[0] != null && x[0] >= 50).sort((a, b) => b[0] - a[0]).filter((x, i, l) => i < 3 && x[0] >= l[0][0] - 12).map(x => x[1]).sort((a, b) => a - b);

// ---- tatil --------------------------------------------------------------------------------------------------------
const G = 86400000, gunu = (y, a, g) => Date.UTC(y, a - 1, g), iso = t => new Date(t).toISOString().slice(0, 10), isoOku = s => /^\d{4}-\d{2}-\d{2}$/.test(s || "") ? Date.parse(s + "T00:00:00Z") : NaN;
const bugunG = z => { const d = new Date(z == null ? Date.now() : z); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
/** Dinî bayramların ilk günü. 2026-2027 Diyanet takvimi; 2028 hesapla bulundu, bir gün oynayabilir. */
const DINI = { 2026: ["2026-03-20", "2026-05-27"], 2027: ["2027-03-09", "2027-05-16"], 2028: ["2028-02-26", "2028-05-05", 1] };
function resmiTatiller(yil) {
  const l = [[gunu(yil, 1, 1), "Yılbaşı"], [gunu(yil, 4, 23), "Ulusal Egemenlik ve Çocuk Bayramı"], [gunu(yil, 5, 1), "Emek ve Dayanışma Günü"], [gunu(yil, 5, 19), "Gençlik ve Spor Bayramı"], [gunu(yil, 7, 15), "Demokrasi ve Millî Birlik Günü"], [gunu(yil, 8, 30), "Zafer Bayramı"], [gunu(yil, 10, 29), "Cumhuriyet Bayramı"]].map(x => ({ t: x[0], ad: x[1] }));
  const d = DINI[yil]; if (d) { const r = isoOku(d[0]), k = isoOku(d[1]), th = !!d[2]; for (let i = 0; i < 3; i++) l.push({ t: r + i * G, ad: "Ramazan Bayramı " + (i + 1) + ". gün", th }); for (let i = 0; i < 4; i++) l.push({ t: k + i * G, ad: "Kurban Bayramı " + (i + 1) + ". gün", th }); l.push({ t: r - G, ad: "Ramazan Bayramı arifesi", yarim: 1, th }, { t: k - G, ad: "Kurban Bayramı arifesi", yarim: 1, th }); }
  l.push({ t: gunu(yil, 10, 28), ad: "Cumhuriyet Bayramı arifesi", yarim: 1 }); return l.sort((a, b) => a.t - b.t);
}
const OKUL = [["Yarıyıl tatili", "2027-01-25", "2027-02-05"], ["Ara tatil", "2027-03-08", "2027-03-12"], ["Yaz tatili başlangıcı", "2027-06-26", "2027-06-27"]];
const TATIL_SON = gunu(2028, 12, 31);
/** izin gününe karşı en uzun boşluklar. Yarım günler (arife öğleden sonra) çalışma günü sayılır. cts: cumartesi çalışılıyor. */
function kopruler(bas, izin, cts, kac) {
  const son = Math.min(bas + 365 * G, TATIL_SON), tat = {}; for (let y = new Date(bas).getUTCFullYear(); y <= new Date(son).getUTCFullYear() + 1; y++) for (const t of resmiTatiller(y)) if (!t.yarim) tat[t.t] = tat[t.t] ? tat[t.t] : t;
  const bosMu = t => { const g = new Date(t).getUTCDay(); return g === 0 || g === 6 && !cts || !!tat[t]; }, l = [];
  for (let b = bas; b <= son; b += G) {
    if (bosMu(b - G) && b > bas) continue; let n = 0, t = b, ta = new Set(); while (n <= izin) { if (!bosMu(t)) { if (n === izin) break; n++; } else if (tat[t]) ta.add(tat[t].ad.replace(/ \d\. gün$/, "")); t += G; }
    const g = (t - b) / G; if (ta.size && n) l.push({ b, s: t - G, g, izin: n, ta: Array.from(ta), kaz: g - n, th: Array.from({ length: g }, (_, i) => tat[b + i * G]).some(x => x && x.th) });
  }
  // aynı bayram için yalnız en iyi öneri
  l.sort((x, z) => z.g - x.g || x.b - z.b); const sec = []; for (const x of l) if (!sec.some(z => x.b <= z.s && z.b <= x.s)) sec.push(x);
  return sec.slice(0, kac || 6);
}

// ---- bavul --------------------------------------------------------------------------------------------------------
/** Her kişinin ayrı götürdüğü gruplar; ötekiler ortak listede durur. */
const KISISEL = ["Giyim", "Deniz", "Kar"];
/** Tek kişilik ve ortak eşyalar. {b: grup, a: ad, n: adet (1 ise yazılmaz), v: hazır mı}. Adet, gün sayısı ve havadan gelir. */
function bavulKur(y, ay, gun, k, cocuk) {
  const e = y.e[ay], d = y.d[ay], g = y.g[ay], yikama = gun > 8, n = Math.min(gun + 1, 9), l = [];
  const ek = (b, ...x) => x.forEach(a => l.push(Array.isArray(a) ? { b, a: a[0], n: a[1], v: 0 } : { b, a, v: 0 }));
  ek("Belgeler", y.u === "TR" ? "Kimlik kartı" : ["KK", "GE", "AZ"].includes(y.u) ? "Pasaport ya da yeni kimlik kartı" : "Pasaport", "Bilet ve otel kaydı", "Banka kartı ve biraz nakit");
  if (y.u !== "TR") { if (k <= -2 && k !== -9) ek("Belgeler", { "-2": "Kapıda vize için belge ve ücret", "-3": "Elektronik izin çıktısı", "-4": "E-vize çıktısı", "-5": "Pasaportta vize" }[k] || "Vize belgesi"); ek("Belgeler", "Seyahat sigortası belgesi", "Pasaport fotokopisi"); if (cocuk) ek("Belgeler", "Çocuğun pasaportu", "Tek ebeveynle gidiliyorsa izin yazısı (konsolosluğa sor)"); }
  else if (cocuk) ek("Belgeler", "Çocuğun kimliği");
  const ust = e >= 30 ? n + 1 : Math.max(2, Math.ceil(n * .8)), ince = e >= 24, soguk = e < 14;
  ek("Giyim", ["İç çamaşırı", n], ["Çorap", ince ? Math.max(2, Math.ceil(n * .6)) : n], [ince ? "Tişört" : "Üst", ust], [ince ? "Uzun pantolon" : "Pantolon", ince ? 1 : Math.max(1, Math.ceil(n / 3))], "Pijama", "Rahat yürüyüş ayakkabısı");
  if (ince) ek("Giyim", ["Şort ya da ince elbise", Math.max(1, Math.ceil(n / 3))], "Şapka ve güneş gözlüğü"); if (d < 14) ek("Giyim", ["Kazak ya da hırka", soguk ? Math.max(1, Math.ceil(n / 4)) : 1]); if (soguk) ek("Giyim", "Mont"); if (e < 6) ek("Giyim", "Bere, eldiven, atkı", ["Termal içlik", Math.max(1, Math.ceil(n / 4))], "Su geçirmeyen bot"); if (g >= 7 && e > 3) ek("Giyim", "Yağmurluk ya da şemsiye");
  if (y.s && y.s[ay] >= 21) ek("Deniz", ["Mayo", gun >= 3 ? 2 : 1], "Plaj havlusu", "Terlik", "Güneş kremi"); if (y.t.includes("k") && e <= 4) ek("Kar", "Kayak kıyafeti", "Kar gözlüğü");
  ek("Yanında", "Telefon şarjı", "Taşınabilir pil", "Diş fırçası ve macunu", "Kulaklık"); if (yikama) ek("Yanında", "Çamaşır yıkamak için sabun ya da para"); const f = FIS[y.u]; if (f) ek("Yanında", "Priz çevirici (" + f + ")"); if (cocuk) ek("Çocuk", "Yolda oyalanacak oyun ya da kitap", "Yedek kıyafet", "Atıştırmalık");
  l.forEach(x => { if (!(x.n > 1)) delete x.n; }); return l;
}
/** Kişi başına liste: kişisel gruplar herkes için ayrı satır olur (k: kişinin sırası), ötekiler ortak kalır. o: listeyi uygulama yazdı. */
function bavulHerkes(y, ay, gun, vk, cocuk, kisi) { const l = []; for (const x of bavulKur(y, ay, gun, vk, cocuk)) { x.o = 1; if (kisi < 2 || !KISISEL.includes(x.b)) l.push(x); else for (let k = 0; k < kisi; k++) l.push(Object.assign({}, x, { k })); } return l; }
/** Tarih ya da kişi değişince: işaretler ve elle eklenenler durur, adetler yenilenir, artık gerekmeyen işaretsiz satır çıkar. */
function bavulEsle(eski, yeni) {
  const an = x => x.b + "|" + x.a + "|" + (x.k == null ? "" : x.k), e = {}; for (const x of eski) e[an(x)] = x;
  const l = yeni.map(x => { const z = e[an(x)] || x.k === 0 && e[x.b + "|" + x.a + "|"]; if (!z) return x; z.gor = 1; const r = Object.assign({}, x, { v: z.v }); if (z.d) r.d = 1; if (z.e) { r.e = 1; if (z.n) r.n = z.n; else delete r.n; } return r; });
  for (const x of eski) { if (!x.gor && (x.v || !x.o && !/^\d+ (takım|üst|pantolon)/.test(x.a))) l.push(x); delete x.gor; } return l;
}
/** Türkiye'nin fişi (C/F) takılmayan ülkeler. */
const FIS = { KK: "İngiliz tipi", GB: "İngiliz tipi", IE: "İngiliz tipi", MT: "İngiliz tipi", AE: "İngiliz tipi", QA: "İngiliz tipi", OM: "İngiliz tipi", SG: "İngiliz tipi", MY: "İngiliz tipi", HK: "İngiliz tipi", KE: "İngiliz tipi", TZ: "İngiliz tipi", SC: "İngiliz tipi", MU: "İngiliz tipi", LK: "İngiliz tipi", MV: "İngiliz tipi", JP: "Amerikan tipi", US: "Amerikan tipi", MX: "Amerikan tipi", CU: "Amerikan tipi", DO: "Amerikan tipi", CO: "Amerikan tipi", PA: "Amerikan tipi", PH: "Amerikan tipi", AU: "Avustralya tipi", NZ: "Avustralya tipi", AR: "Avustralya tipi", CN: "Çin tipi", ZA: "Güney Afrika tipi", CH: "İsviçre tipi", BR: "Brezilya tipi" };

// ---- harcama ve hesaplaşma ---------------------------------------------------------------------------------------------
/** Harcama: {m: tutar, kur: 1 birim kaç ₺, od: ödeyenin sırası, ort: [paylaşanların sırası]}. Hesap kuruş üstünden, artan kuruş ilk paylaşanlara dağıtılır. */
const harKurus = h => Math.round(h.m * h.kur * 100 + 1e-6);
/** Kişilerin durumu, kuruş: artı alacaklı, eksi borçlu. Toplam hep sıfırdır. */
function bakiye(har, n) { const b = Array(n).fill(0); for (const h of har) { const t = harKurus(h), o = h.ort.filter(i => i >= 0 && i < n); if (!(h.od >= 0 && h.od < n) || !o.length) continue; b[h.od] += t; const p = Math.floor(t / o.length); let ar = t - p * o.length; for (const i of o) { b[i] -= p + (ar > 0 ? 1 : 0); ar--; } } return b; }
/** En az transfer: toplamı sıfır olan en çok sayıda kümeye bölünür (12 kişiye kadar kesin), her kümede kişi sayısı - 1 ödeme yeter. → [[kimden, kime, kuruş]] */
function hesaplas(b) {
  const k = []; b.forEach((x, i) => { if (x) k.push(i); }); const n = k.length, say = []; if (!n) return say;
  let kume = [k];
  if (n <= 12) {
    const T = 1 << n, top = new Array(T).fill(0), en = new Int8Array(T), son = new Int32Array(T); for (let m = 1; m < T; m++) { const i = 31 - Math.clz32(m & -m); top[m] = top[m & (m - 1)] + b[k[i]]; }
    for (let m = 1; m < T; m++) { for (let i = 0; i < n; i++) if (m >> i & 1) { const a = m ^ 1 << i; if (en[a] >= en[m]) { en[m] = en[a]; son[m] = a; } } if (!top[m]) en[m]++; }
    // sıfır toplamlı noktalar arasında kalanlar bir kümedir
    kume = []; let m = T - 1, su = []; while (m) { const a = son[m]; if (!top[m] && su.length) { kume.push(su); su = []; } su.push(k[31 - Math.clz32(m ^ a)]); m = a; } if (su.length) kume.push(su);
  }
  for (const s of kume) {
    const v = s.filter(i => b[i] < 0).map(i => [i, -b[i]]), a = s.filter(i => b[i] > 0).map(i => [i, b[i]]);
    while (v.length && a.length) { v.sort((x, z) => z[1] - x[1]); a.sort((x, z) => z[1] - x[1]); const t = Math.min(v[0][1], a[0][1]); say.push([v[0][0], a[0][0], t]); v[0][1] -= t; a[0][1] -= t; if (!v[0][1]) v.shift(); if (!a[0][1]) a.shift(); }
  }
  return say;
}
if (typeof module !== "undefined") module.exports = { km, oner, kopruler, resmiTatiller, bavulKur, vizeAd, vizeKod, havaPuan, neden, iyiAylar, iso, isoOku, gunu, yerBul, uzakSoz, AYLAR, bakiye, hesaplas, surpriz, bavulHerkes, bavulEsle };
