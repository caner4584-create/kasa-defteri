"use strict";
/* Tatlı Radyo — istasyon rehberi: radio-browser.info kayıtlarını sadeleştirir, aynı radyonun kopyalarını birleştirir,
   türlere ayırır. Tarayıcı nesnesi kullanmaz; tohum listesini üreten arac/tohum.js de bunu kullanır. */
const TURLER = [
  ["pop", "Pop", /\bpop|hits?\b|top ?40|power ?(fm|t[uü]rk|pop)|virgin|fenomen|^kral|s[uü]per ?fm|metro ?fm|number ?(1|one)|best ?fm|alem ?fm|show radyo|\bpal (fm|station)|mydonose|trt ?fm/],
  ["turku", "Türkü", /t[uü]rk[uü](?!az|v)(?!a?z)(ler|l|\b| )|halk m[uü]zi|t[uü]rkish folk|\bfolk\b|havalar|seymen|karadeniz|y[oö]re|bozlak|halay|ba[gğ]lama|ozan/],
  ["arabesk", "Arabesk", /arabes|damar|fantaz|fantez|baba ?radyo|g[oö]zya[sş]/],
  ["slow", "Slow", /slow|romanti|ballad|\ba[sş]k|joy ?t[uü]rk|\blove|duygusal/],
  ["nostalji", "Nostalji", /nostal|45'?lik|\b[789]0'?(s|lar|ler|\b)|retro|oldies|alt[iı]n [sş]ark/],
  ["haber", "Haber", /haber|\bnews\b|\bntv\b|cnn|sputnik|bloomberg|trt ?radyo ?1|\btalk\b|g[uü]ndem|voice of america|\bbbc\b/],
  ["spor", "Spor", /\bspor|radyospor|\bsports?\b|\blig ?radyo/],
  ["dini", "Dini", /islam|\bdini\b|kur.?.?an\b|[iı]lahi|diyanet|\bakra\b|semerkand|moral ?fm|erkam|relig|mevlana|tasavvuf|lalegul|lâlegül|lalegül/],
  ["rock", "Rock", /\brock|metal\b|\bindie|alternat/],
  ["rap", "Rap", /\brap\b|hip.?hop|r&b/],
  ["dans", "Dans", /house|techno|electro|elektro|\bdans\b|\bdance|\bedm\b|trance|\bdj\b|remix/],
  ["sakin", "Sakin", /lounge|chill|relax|ambient|cafe|caffe|easy listening|voyage|dinlen/],
  ["caz", "Caz & Klasik", /\bjazz|\bcaz\b|blues|klasik m[uü]zi|classical music|trt ?radyo ?3|senfon|opera/],
  ["sanat", "Sanat Müziği", /sanat m[uü]z|\btsm\b|na[gğ]me|\bfas[iı]l/],
  ["kurtce", "Kürtçe", /k[uü]rd|k[uü]rt/]
];

const kucuk = s => String(s || "").toLocaleLowerCase("tr").replace(/i̇/g, "i");
const duz = s => kucuk(s).replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** İstasyonun sitesinin ayırt edici adı ("radyo.trt.net.tr" → "trt"); yayın sunucusu ya da rehber sitesi yazılmışsa boş. */
function konak(u) {
  const m = /^https?:\/\/([^/:?#]+)/i.exec(u || ""); if (!m) return "";
  const h = m[1].toLowerCase();
  if (/^[\d.]+$/.test(h) || /streamtheworld|radyotvonline|radyositesihazir|zeno\.fm|medya\.trt|^listen\.|karnaval|canliradyo|radyohome|streamserver|yayin|facebook|instagram|google/.test(h)) return "";
  const p = h.split(".").filter(x => !/^(www\d?|com|net|org|gen|web|info|biz|tv|fm|media|live|[a-z]{2})$/.test(x));
  return p[p.length - 1] || h;
}

function adTemizle(ad) {
  let s = String(ad || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim();
  s = s.replace(/\s*[\[(](mp3|aac\+?|hls|hd|\d+ ?k(bps)?|[^)\]]*kbps[^)\]]*)[\])]/gi, "").replace(/\s+(mp3 )?\d{2,3} ?k(bps)?$/i, "").replace(/^\(\d{2,3}[.,]\d\)\s*/, "").replace(/\s+turkey$/i, "").replace(/^[-_.\s|]+|[-_.\s|]+$/g, "");
  if (s && s === s.toLocaleLowerCase("tr")) s = s.replace(/(^|\s)(\p{L})/gu, (_, b, h) => b + h.toLocaleUpperCase("tr"));
  return s.slice(0, 60);
}

/** Aynı radyonun farklı yazılmış adlarını eşleyen anahtar: "Süper FM", "SUPER FM TURKEY" → "super" */
function anahtar(ad) {
  const d = duz(ad).replace(/virgin radyo/, "virgin").replace(/\b(fm|radyo|radyosu|radio|turkiye|turkey|canli|yayin|mp3|aac|hd|online)\b/g, " ").replace(/[^\p{L}\d]+/gu, "");
  return d.length > 1 ? d : duz(ad).replace(/[^\p{L}\d]+/gu, "");
}

function turBul(ad, etiket) {
  const m = kucuk(ad), h = m + " , " + kucuk(etiket).replace(/\bclassical\b/g, " ");   // "classical" etiketi rehberde gelişigüzel basılmış
  return TURLER.filter(t => t[2].test(h)).map(t => t[0]);
}

const ILLER = "Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkari,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kırıkkale,Kırklareli,Kırşehir,Kilis,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Şanlıurfa,Şırnak,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak".split(",");
const IL_DUZ = new Map(ILLER.map(i => [duz(i), i])); for (const [a, i] of [["izmit", "Kocaeli"], ["adapazari", "Sakarya"], ["urfa", "Şanlıurfa"], ["antep", "Gaziantep"], ["maras", "Kahramanmaraş"], ["afyon", "Afyonkarahisar"], ["antakya", "Hatay"], ["icel", "Mersin"]]) IL_DUZ.set(a, i);
// Yalnız başına başka anlama da gelen adlar: radyonun adında geçmesi şehir sayılmaz, rehberde il olarak yazılıysa sayılır.
const IL_BELIRSIZ = new Set(["ordu", "van", "mus", "batman", "karaman", "aydin", "kars", "bolu"]);
/** Radyonun ili: rehberdeki il alanı, yoksa radyonun adında geçen il adı; bilinmiyorsa "". */
function ilBul(alan, ad) {
  const s = duz(alan).replace(/[^\p{L}\d]+/gu, " ").trim().split(" "); for (const x of s) if (IL_DUZ.has(x)) return IL_DUZ.get(x);
  for (const x of duz(ad).replace(/[^\p{L}\d]+/gu, " ").trim().split(" ")) if (IL_DUZ.has(x) && !IL_BELIRSIZ.has(x)) return IL_DUZ.get(x);
  return "";
}

/** Ham kayıtlar → [{id, ad, url:[...], bit:[...], logo, tur, p, ev}], dinlenme sırasına göre. */
function derle(ham) {
  const grup = new Map();
  const l = ham.filter(x => x && x.stationuuid && /^https?:\/\//i.test(x.url_resolved || x.url || "") && !/H\.26/.test(x.codec || "") && x.lastcheckok !== 0)
    .sort((a, b) => (b.clickcount || 0) - (a.clickcount || 0) || (b.votes || 0) - (a.votes || 0));
  for (const x of l) {
    const ad = adTemizle(x.name); if (!ad) continue;
    const a = anahtar(ad), url = x.url_resolved || x.url, ev = konak(x.homepage);
    const aday = grup.get(a) || [];
    // Aynı adlı ama siteleri farklı kayıtlar ayrı radyolar olabilir (yerel radyolar): birleştirilmez.
    let g = aday.find(g => g.url.includes(url)) || aday.find(g => !ev || !g.evler.size || g.evler.has(ev));
    if (!g) {
      g = { id: x.stationuuid, ad, url: [], bit: [], logo: "", etiket: "", p: 0, ev: "", il: "", evler: new Set() };
      aday.push(g); grup.set(a, aday);
    }
    if (ev) { g.evler.add(ev); if (!g.ev) g.ev = x.homepage; }
    if (!g.logo && /^https?:\/\//i.test(x.favicon || "")) g.logo = x.favicon;
    if (!g.il) g.il = ilBul(x.state, "");
    g.etiket += "," + (x.tags || ""); g.p += (x.clickcount || 0);
    if (!g.url.includes(url) && g.url.length < 5) { g.url.push(url); g.bit.push(x.bitrate > 0 && x.bitrate <= 512 ? x.bitrate : 0); }
  }
  return [...grup.values()].flat().sort((a, b) => b.p - a.p)
    .map(g => ({ id: g.id, ad: g.ad, url: g.url, bit: g.bit, logo: g.logo, tur: turBul(g.ad, g.etiket), p: g.p, ev: g.ev, il: g.il || ilBul("", g.ad) }));
}

/** Oynatma sırası: düşük kalite istenirse önce 64 kbps ve altı; aksi halde rehberdeki sıra. */
function urlSirala(s, dusuk) {
  const l = s.url.map((u, i) => ({ u, b: (s.bit || [])[i] || 0, i }));
  if (dusuk) l.sort((a, b) => (a.b || 128) - (b.b || 128) || a.i - b.i);
  return l;
}

const bas = ad => { const k = String(ad).replace(/[^\p{L}\d ]/gu, "").split(" ").filter(x => x && !/^(fm|radyo|radio)$/i.test(x)); return ((k[0] || ad || "?")[0] + (k[1] ? k[1][0] : "")).toLocaleUpperCase("tr"); };
if (typeof module !== "undefined") module.exports = { TURLER, ILLER, ilBul, derle, adTemizle, anahtar, turBul, urlSirala, bas, duz };
