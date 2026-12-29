"use strict";
/* Tatlı Radyo — arayüz. Sesi Android'deki Calar servisi çalar (window.Yerel); burası liste, kadran ve ayarlar. */
const ARAYUZ = 25;
const Y = window.Yerel || {};
const yerel = (ad, ...a) => { try { return typeof Y[ad] === "function" ? Y[ad](...a) : undefined; } catch (x) { return undefined; } };
const $ = s => document.querySelector(s);
const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cozJ = (m, y) => { try { const v = JSON.parse(m); return v == null ? y : v; } catch (x) { return y; } };

const IKON = {
  indir: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  takas: '<path d="M4 8h14l-3.5-3.500M20 16H6l3.5 3.500"/>',
  araba: '<path d="M4 16.500v-4l2-5.500h12l2 5.500v4zM4 12.500h16M6 16.500V19M18 16.500V19"/><path d="M7.5 14.600h1M15.500 14.600h1"/>', ses: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15 9.500a3.600 3.600 0 0 1 0 5M17.500 7a7 7 0 0 1 0 10"/>',
  kalp: '<path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.5c0 6.2-8.5 11.1-8.5 11.100Z"/>', cal: '<path d="M7.5 4.600v14.800a.8.8 0 0 0 1.2.7l12-7.400a.8.8 0 0 0 0-1.400l-12-7.400a.8.8 0 0 0-1.2.7Z"/>',
  dur: '<path d="M7 4.500h3.400v15H7zM13.6 4.500H17v15h-3.400z"/>', ileri: '<path d="M5 5.500v13l9.5-6.500zM16 5.500h2.600v13H16z"/>', geri: '<path d="M19 5.500v13L9.5 12zM5.4 5.500H8v13H5.400z"/>',
  ay: '<path d="M20 14.500A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.500Z"/>', ara: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', radyo: '<path d="M4 9.500h16v10H4zM5 9 17 4"/><circle cx="9" cy="14.5" r="2.3"/><path d="M14.5 13h3M14.5 16h3"/>',
  dunya: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>', daha: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  saat: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.6 2M4 6.5 7 4M20 6.5 17 4"/>', ev: '<path d="M4 11.5 12 5l8 6.500M6.5 10v9h11v-9"/>', uyari: '<path d="M12 4 3 19.500h18zM12 10v4.500M12 17v.1"/>', sil: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7"/>',
  kayit: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3.500" fill="currentColor"/>', mikrofon: '<path d="M12 3.500a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM6 11.500a6 6 0 0 0 12 0M12 17.500v3"/>', sure: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
  kapat: '<path d="m6 6 12 12M18 6 6 18"/>', eksi: '<path d="M5 12h14"/>', yukari: '<path d="m6 15 6-6 6 6"/>', asagi: '<path d="m6 9 6 6 6-6"/>', arti: '<path d="M12 5v14M5 12h14"/>', nota: '<path d="M9 18V5.500l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  ayar: '<path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.300l1.4 1.400M16.3 16.300l1.4 1.400M6.3 17.700l1.4-1.400M16.3 7.700l1.4-1.4"/><circle cx="12" cy="12" r="4"/>', paylas: '<path d="M12 15V4M8 7.5 12 3.500l4 4M5 12v8h14v-8"/>',
  goz: '<path d="M3 3l18 18M10 5.700A9.6 9.6 0 0 1 12 5.500c6 0 9 6.5 9 6.500a15 15 0 0 1-2.6 3.500M6.3 7.300A15 15 0 0 0 3 12s3 6.5 9 6.500a9 9 0 0 0 4-.9"/>', kopya: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>', yenile: '<path d="M20 11a8 8 0 1 0-1.5 5.500M20 5v6h-6"/>'
};
const ik = (ad, dolu) => `<svg viewBox="0 0 24 24" aria-hidden="true"${dolu ? ' class="dolu"' : ""}>${IKON[ad]}</svg>`;

// ---- kayıt ---------------------------------------------------------------------------------
const SON_KAC = 40, SON_GOSTER = 6, BEGENI_KAC = 500, ACILMAZ_MS = 2 * 864e5;
const ACILIS_KAC = 80, ACILIS_ARA = 10 * 60000;                        // aynı radyo 10 dakika içinde yeniden açılırsa (kopma, durdur-çal) sayılmaz
const GRUP_KAC = 12;
const ARA_OMUR = 12 * 36e5, DUY_KAC = 800, DUY_TEKRAR = 15 * 60000;
const VARSAYILAN = { fav: [], ozel: [], gizli: [], son: [], begeni: [], acilmaz: {}, acilis: {}, adlar: {}, grup: [], kuyruk: [], sira: 0, ses: null, kalite: {}, not: {}, logo: {}, dur: null, nobet: null, karne: null, gonder: null, ayar: { tema: "oto", yazi: 1, araDk: 3, dusuk: true, ekran: false, otoYedek: true, geceUyku: 0, acCal: false, il: "", sevTur: [], kurulum: false, yeniGor: 0, favBak: 0, veriSinir: 0, ulkeSon: [] } };
const SES_KAC = 200, dB = x => Math.max(-12, Math.min(12, Math.round(+x) || 0));
const istasyonMu = s => s && typeof s === "object" && typeof s.id === "string" && typeof s.ad === "string" && Array.isArray(s.url) && s.url.length && s.url.every(u => /^https?:\/\//i.test(u));
/** Yabancı ya da bozuk kayıttan gelen istasyonun alan türleri: yanlış tür ekranı açılmaz hale getirmesin. */
const tipDuzelt = s => ({ ...s, ad: s.ad.slice(0, 120), url: s.url.slice(0, 8), bit: Array.isArray(s.bit) ? s.bit.map(n => +n || 0) : [], tur: Array.isArray(s.tur) ? s.tur.filter(t => typeof t === "string") : [], logo: typeof s.logo === "string" ? s.logo : "", ev: typeof s.ev === "string" ? s.ev : "" });
function kayitTemizle(k) {
  const v = { ...VARSAYILAN, ...(k && typeof k === "object" ? k : {}) };
  for (const a of ["fav", "ozel", "kuyruk", "son"]) v[a] = (Array.isArray(v[a]) ? v[a] : []).filter(istasyonMu).map(tipDuzelt);
  v.gizli = (Array.isArray(v.gizli) ? v.gizli : []).filter(x => typeof x === "string");
  v.son = v.son.slice(0, SON_KAC).map(s => ({ ...s, z: +s.z || 0 }));                    // son dinlenenler, ne zaman açıldığıyla
  { const a = v.acilmaz && typeof v.acilmaz === "object" ? v.acilmaz : {}, y = {}; for (const id of Object.keys(a)) if (+a[id] > Date.now() - ACILMAZ_MS) y[id] = +a[id]; v.acilmaz = y; }
  { // hangi radyo kaç kez açıldı: {id: {n: kaç kez, z: son, s: istasyon}}; en çok ACILIS_KAC radyo tutulur
    const a = v.acilis && typeof v.acilis === "object" ? v.acilis : {}, l = Object.keys(a).filter(id => a[id] && +a[id].n > 0 && istasyonMu(a[id].s) && a[id].s.id === id).sort((x, y) => (+a[y].z || 0) - (+a[x].z || 0)).slice(0, ACILIS_KAC);
    v.acilis = {}; for (const id of l) v.acilis[id] = { n: Math.floor(+a[id].n), z: +a[id].z || 0, s: tipDuzelt(a[id].s), ...(Array.isArray(a[id].d) && a[id].d.length === 4 ? { d: a[id].d.map(x => Math.max(0, Math.floor(+x) || 0)) } : {}) }; }
  { const a = v.adlar && typeof v.adlar === "object" ? v.adlar : {}, y = {}; for (const id of Object.keys(a)) if (a[id] && typeof a[id].ad === "string" && a[id].ad && typeof a[id].asil === "string") y[id] = { ad: a[id].ad.slice(0, 60), asil: a[id].asil.slice(0, 200) }; v.adlar = y; }      // senin verdiğin adlar: {id: {ad, asil}}
  v.begeni = (Array.isArray(v.begeni) ? v.begeni : []).filter(x => x && typeof x.s === "string" && x.s).slice(0, BEGENI_KAC).map(x => ({ s: x.s.slice(0, 200), i: String(x.i || "").slice(0, 80), z: +x.z || 0 }));
  v.grup = (Array.isArray(v.grup) ? v.grup : []).filter(g => g && typeof g.id === "string" && typeof g.ad === "string" && g.ad.trim() && Array.isArray(g.l)).slice(0, GRUP_KAC).map(g => ({ id: g.id, ad: g.ad.slice(0, 24), l: g.l.filter(x => typeof x === "string") }));      // favori grupları
  { const a = v.ses && typeof v.ses === "object" ? v.ses : {}, g = a.g && typeof a.g === "object" ? a.g : {}, y = {}; for (const id of Object.keys(g).slice(-SES_KAC)) if (dB(g[id])) y[id] = dB(g[id]); v.ses = { bas: dB(a.bas), tiz: dB(a.tiz), g: y }; }      // ses ayarı (dB): bas, tiz ve radyoya özel düzey
  { const a = v.kalite && typeof v.kalite === "object" ? v.kalite : {}, y = {}; for (const id of Object.keys(a).slice(-SES_KAC)) if (typeof a[id] === "string") y[id] = a[id]; v.kalite = y; }      // elle seçilen yayın adresi: {id: adres}
  { // çalan şarkıların sayımı: {z: son sayılan an, l: {sade ad: {s: ad, n: kaç kez, z: son}}}
    const a = v.duy && typeof v.duy === "object" ? v.duy : {}, l = a.l && typeof a.l === "object" ? a.l : {}, y = {}; for (const k of Object.keys(l)) if (l[k] && typeof l[k].s === "string" && +l[k].n > 0) y[k] = { s: l[k].s.slice(0, 200), n: Math.floor(+l[k].n), z: +l[k].z || 0 }; v.duy = { z: +a.z || 0, l: y }; }
  { const a = v.ara; v.ara = a && typeof a === "object" && istasyonMu(a.ist) && +a.bitis > Date.now() - ARA_OMUR && +a.bitis < Date.now() + 36e5 ? { ist: tipDuzelt(a.ist), bitis: +a.bitis } : null; }      // reklam arası: dönülecek radyo ve an
  { const a = v.not && typeof v.not === "object" ? v.not : {}, y = {}; for (const id of Object.keys(a).slice(-SES_KAC)) if (typeof a[id] === "string" && a[id].trim()) y[id] = a[id].slice(0, 300); v.not = y; }      // radyoya yazılan notlar: {id: not}
  { const a = v.logo && typeof v.logo === "object" ? v.logo : {}, y = {}, web = u => typeof u === "string" && u.length < 600 && /^https?:\/\/[^\s"'<>]+$/i.test(u); for (const id of Object.keys(a).slice(-SES_KAC)) if (a[id] && web(a[id].u)) y[id] = { u: a[id].u, asil: web(a[id].asil) ? a[id].asil : "" }; v.logo = y; }      // seçilen logolar: {id: {u, asil}}
  { const a = v.dur, g = a && Math.floor(+a.gunler); v.dur = a && typeof a === "object" && a.saat >= 0 && a.saat < 24 && a.dk >= 0 && a.dk < 60 ? { acik: a.acik === true, saat: Math.floor(+a.saat), dk: Math.floor(+a.dk), gunler: g > 0 && g < 128 ? g : 127 } : { acik: false, saat: 23, dk: 0, gunler: 127 }; }      // her gün aynı saatte sus
  sgTemizle(v);      // şarkı günlüğü ve günlük akış (ek3.js)
  sarkiTemizle(v);      // şarkı nöbeti, karne, radyolara yazılanlar (sarki.js)
  v.ayar = { ...VARSAYILAN.ayar, ...(v.ayar && typeof v.ayar === "object" ? v.ayar : {}) };
  v.ayar.il = ILLER.includes(v.ayar.il) ? v.ayar.il : ""; v.ayar.sevTur = (Array.isArray(v.ayar.sevTur) ? v.ayar.sevTur : []).filter(t => TURLER.some(x => x[0] === t)); v.ayar.yeniGor = Math.max(0, Math.floor(+v.ayar.yeniGor) || 0); v.ayar.favBak = +v.ayar.favBak || 0; v.ayar.veriSinir = VERI_SINIR.some(x => x[0] === v.ayar.veriSinir) ? v.ayar.veriSinir : 0; if (!Array.isArray(v.ayar.ulkeSon)) v.ayar.ulkeSon = [];
  { const a = v.gizAd && typeof v.gizAd === "object" ? v.gizAd : {}, y = {}; for (const id of v.gizli) if (typeof a[id] === "string") y[id] = a[id].slice(0, 80); v.gizAd = y; }      // gizlenen radyonun adı: rehberden kalkınca da bilinsin
  v.sira = Math.max(0, Math.min(+v.sira || 0, v.kuyruk.length - 1));
  return v;
}
const yerelDepo = { al: a => { try { return localStorage.getItem(a); } catch (x) { return null; } }, koy: (a, d) => { try { localStorage.setItem(a, d); } catch (x) {} } };
const K = kayitTemizle(cozJ(yerel("oku") || yerelDepo.al("kayit"), null));
if (!K.ayar.yeniGor) K.ayar.yeniGor = K.fav.length || K.son.length ? ARAYUZ - 1 : ARAYUZ;      // eski kullanıcıya yenilikler gösterilir, yeni kurana gösterilmez
/** Yayın adresleri çalınacak sırayla: elle seçilen kalite önce, sonra diğerleri (yedek). */
const adresler = (x, dusuk) => { const l = urlSirala(x, dusuk).map(u => u.u), s = K.kalite[x.id]; return s && l.includes(s) ? [s, ...l.filter(u => u !== s)] : l; };
let favSon = "";
/** Favoriler değişince ana ekran düğmesine ve simge kısayollarına yollar. */
function favYolla() { if (typeof Y.favoriler !== "function") return; const j = JSON.stringify(K.fav.slice(0, 40).map(x => ({ id: x.id, ad: x.ad, logo: x.logo, url: adresler(x, false), ...(K.ayar.dusuk ? { dus: adresler(x, true) } : {}) }))); if (j !== favSon) { favSon = j; yerel("favoriler", j); } }
const kaydet = () => { favYolla(); nobetErtele(); const j = JSON.stringify(K); if (yerel("yaz", j) !== true) yerelDepo.koy("kayit", j); };

const ulkeSon0 = () => { const u = K.ayar.ulkeSon[0]; return typeof u === "string" && /^[A-Z]{2}$/.test(u) ? u : "DE"; };
let TR = [];                                                     // Türkiye rehberi
let D = cozJ(yerel("durum"), {}) || {};
const S = { sekme: K.fav.length ? "fav" : "tr", tur: "", il: "", ara: "", duzen: false, dunya: { ara: "", ulke: ulkeSon0(), tur: "", l: null, hata: "" } };
const sade = s => ({ id: s.id, ad: s.ad, url: s.url, bit: s.bit || [], logo: s.logo || "", tur: s.tur || [], ev: s.ev || "" });
const favMi = id => K.fav.some(x => x.id === id);
const simdi = () => K.kuyruk[K.sira];
const caliyorMu = () => D.durum === "caliyor" || D.durum === "baglaniyor";
/** Kullanıcının verdiği adları rehberden gelen listeye uygular (rehber yenilenince de korunur). */
function adUygula(l, tr) {
  const m = new Map(Object.keys(K.adlar).map(id => [id, K.adlar[id].ad])), var_ = new Set(l.map(s => s.id));
  // rehber aynı radyonun başka kopyasını öne alınca kimliği değişir: listede kimliği kalmayan ad, asıl adı aynı olan tek radyoya verilir
  if (tr) for (const id of Object.keys(K.adlar)) if (!var_.has(id)) { const a = anahtar(K.adlar[id].asil), y = l.filter(s => anahtar(s.ad) === a); if (y.length === 1 && !m.has(y[0].id)) m.set(y[0].id, K.adlar[id].ad); }
  return logoUygula(l.map(s => m.has(s.id) && s.ad !== m.get(s.id) ? { ...s, ad: m.get(s.id) } : s));
}
/** Radyonun adını her yerde değiştirir; yeni ad boşsa rehberdeki ada döner. Yayın kesilmez. */
function adDegistir(id, yeni) {
  const s = [...K.kuyruk, ...K.fav, ...K.ozel, ...TR].find(x => x.id === id); if (!s) return;
  const asil = (K.adlar[id] || { asil: s.ad }).asil, ad = yeni || asil;
  if (ad === asil) delete K.adlar[id]; else K.adlar[id] = { ad, asil };
  for (const l of [K.fav, K.ozel, K.son, K.kuyruk, TR, (S.dunya.l || []), Object.values(K.acilis).map(x => x.s)]) for (const x of l) if (x.id === id) x.ad = ad;
  if (D.id === id) D = { ...D, ad };
  kaydet(); yerel("kuyruk", paket());
  if (alarmVar()) { const l = alarmOku().liste; let n = 0; for (const a of l) if (a.ist && a.ist.id === id && a.ist.ad !== ad) { a.ist.ad = ad; n++; } if (n) yerel("alarmKaydet", JSON.stringify(l)); }
  bantCiz(); yuzGuncelle(); ciz();
}
/** Günün dilimi: 0 sabah (5-11), 1 öğleden sonra (11-17), 2 akşam (17-23), 3 gece. */
const dilim = z => { const s = new Date(z || Date.now()).getHours(); return s >= 5 && s < 11 ? 0 : s >= 11 && s < 17 ? 1 : s >= 17 && s < 23 ? 2 : 3; };
const DILIM = ["Sabahları", "Öğleden sonraları", "Akşamları", "Geceleri"];
/** Bu saatlerde en çok açtığın radyo (en az 3 kez açılmışsa). */
function saatOnerisi() {
  const g = dilim(), l = Object.values(K.acilis).filter(x => x.d && x.d[g] >= 3 && !K.gizli.includes(x.s.id) && !acilmazMi(x.s.id)).sort((a, b) => b.d[g] - a.d[g] || b.z - a.z);
  return l.length ? { s: l[0].s, g } : null;
}
/** Son iki gün içinde denenip açılmayan radyo; bir kez çalınca işaret kalkar. */
const acilmazMi = id => +K.acilmaz[id] > Date.now() - ACILMAZ_MS;
/** Aynı türden, açılabilen radyolar: ortak türü çok, başka türü az olan önce; eşitlikte rehber sırası (çok dinlenen önce). */
function benzerler(s, kac) {
  const t = s && s.tur || [], il = s && s.il || ""; if (!t.length && !il) return [];
  // türü bilinmeyen radyoya şehrindekiler önerilir; puan eşitse aynı şehirdeki öne geçer
  return gorunen(TR).map((x, i) => { const o = (x.tur || []).filter(y => t.includes(y)).length; return { x, i, k: il && x.il === il ? 1 : 0, p: t.length ? o / (t.length + (x.tur || []).length - o || 1) : 0 }; })
    .filter(y => (t.length ? y.p > 0 : y.k) && y.x.id !== s.id && duz(y.x.ad) !== duz(s.ad) && !acilmazMi(y.x.id)).sort((a, b) => b.p - a.p || b.k - a.k || a.i - b.i).slice(0, kac).map(y => y.x);
}
const turAd = s => (s.tur || []).slice(0, 3).map(t => (TURLER.find(x => x[0] === t) || [])[1]).filter(Boolean).join(" · ");

// ---- rehber (radio-browser.info) --------------------------------------------------------------
const SUNUCULAR = ["de1", "fi1", "de2", "at1", "nl1"];
let sunucu = 0;
async function api(yol) {
  let son;
  for (let i = 0; i < SUNUCULAR.length; i++) {
    const n = (sunucu + i) % SUNUCULAR.length, k = new AbortController(), z = setTimeout(() => k.abort(), 12000);
    try {
      const r = await fetch(`https://${SUNUCULAR[n]}.api.radio-browser.info/json/${yol}`, { signal: k.signal });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const j = await r.json(); sunucu = n; return j;
    } catch (x) { son = x; if (navigator.onLine === false) break; } finally { clearTimeout(z); }
  }
  throw son || new Error("yok");
}
async function rehberYukle(zorla) {
  if (!TR.length) {
    const o = cozJ(yerelDepo.al("tr"), null);
    if (o && Array.isArray(o.l) && o.l.length > 100) { TR = adUygula(o.l.filter(istasyonMu), true); S.trZaman = o.z; }
    else try { TR = (await (await fetch("tohum.json")).json()).filter(istasyonMu); TR = adUygula(TR, true); } catch (x) {}
    if (S.sekme === "tr") ciz();
  }
  if (!zorla && Date.now() - (S.trZaman || 0) < 864e5 && TR.some(s => s.il)) return true;     // şehir bilgisi olmayan eski liste hemen yenilenir
  try {
    const l = derle(await api("stations/bycountrycodeexact/TR?hidebroken=true"));
    if (l.length < 100) return false;                              // eksik cevap eldeki listeyi bozmasın
    TR = adUygula(l, true); S.trZaman = Date.now(); yerelDepo.koy("tr", JSON.stringify({ z: S.trZaman, l }));
    favTazele(); if (S.sekme === "tr" && !S.ara) { ilSecenek(); listeCiz(); }
    favDenetle(zorla === true);
    return true;
  } catch (x) { return false; }
}
/** Favorideki istasyonun adresi rehberde değiştiyse yenisini al. */
function favTazele() {
  const m = new Map(TR.map(s => [s.id, s])); let d = false;
  K.fav = K.fav.map(f => { const y = m.get(f.id); if (!y || JSON.stringify(y.url) === JSON.stringify(f.url)) return f; d = true; return { ...sade(y), ad: f.ad }; });
  if (d) kaydet();
}

// ---- çalma ------------------------------------------------------------------------------------
const paket = () => { const d = K.ayar.dusuk && yerel("sayacli") === true; return JSON.stringify({ sira: K.sira, liste: K.kuyruk.map(x => ({ id: x.id, ad: x.ad, logo: x.logo, url: adresler(x, d) })) }); };
const grupSimdi = () => K.grup.find(g => g.id === K.ayar.grup);
/** Seçili grubun favorileri (favori sırasıyla); grup seçili değilse bütün favoriler. */
const favListe = () => { const g = grupSimdi(); if (!g) return K.fav; const s = new Set(g.l); return K.fav.filter(x => s.has(x.id)); };
/** Radyo favoriyse kadrana dizilecek liste: seçili gruptaysa grup, değilse bütün favoriler. Favori değilse null. */
const favDizi = id => { for (const l of [favListe(), K.fav]) { const i = l.findIndex(x => x.id === id); if (i >= 0) return { l, i }; } return null; };
/** Çalan radyo favoriyse kadranda (ve önceki/sonraki düğmelerinde) favoriler durur; yayın kesilmez. */
function kuyrukTazele() {
  const s = simdi(), f = s && favDizi(s.id); if (!f) return;
  K.kuyruk = f.l.map(sade); K.sira = f.i; kaydet(); yerel("kuyruk", paket()); bantCiz();
}
/** ara: çağrı reklam arasının kendisinden geliyorsa (gidiş, dönüş, önceki/sonraki) doğru; başka her çalma arayı bitirir. */
function cal(liste, sira, ara) {
  if (!liste[sira]) return;
  if (K.ara && (!ara || liste[sira].id === K.ara.ist.id)) K.ara = null;
  if (!caliyorMu()) S.elle = Date.now();                    // radyoyu kullanıcı açıyor (kopma, çağrı ya da ana ekran düğmesi değil)
  const f = favDizi(liste[sira].id); if (f && !(liste === K.kuyruk && f.l === K.fav && grupSimdi())) { liste = f.l; sira = f.i; }
  const b = Math.max(0, Math.min(sira - 30, liste.length - 80)), l = liste.slice(b, b + 80);
  const ayni = l.length === K.kuyruk.length && l.every((s, i) => s.id === K.kuyruk[i].id);
  K.kuyruk = l.map(sade); K.sira = sira - b; kaydet();
  const s = simdi(); if (!s) return;
  if (!K.ara && (!K.son.length || K.son[0].id !== s.id)) { K.son = [{ ...sade(s), z: Date.now() }, ...K.son.filter(x => x.id !== s.id)].slice(0, SON_KAC); kaydet(); }
  yerel("cal", paket());
  D = { ...D, durum: "baglaniyor", hata: "", parca: "", id: s.id, ad: s.ad };
  if (!ayni) bantCiz();
  yuzGuncelle(true); secGuncelle();
  if (/^[0-9a-f-]{36}$/.test(s.id)) fetch(`https://${SUNUCULAR[sunucu]}.api.radio-browser.info/json/url/${s.id}`).catch(() => {});   // rehberin dinlenme sayacı
}
function calDugme() {
  if (caliyorMu()) { yerel("komut", "duraklat"); D = { ...D, durum: "durdu", parca: "" }; yuzGuncelle(); return; }
  if (K.ara) return araDon();                               // arada durdurulduysa asıl radyo açılır
  if (simdi()) cal(K.kuyruk, K.sira);
  else if (K.fav.length) cal(favListe().length ? favListe() : K.fav, 0);
  else if (TR.length) cal(gorunen(TR), 0);
}
const gec = y => { if (K.kuyruk.length) cal(K.kuyruk, (K.sira + y + K.kuyruk.length) % K.kuyruk.length, 1); };

// ---- reklam arası: kısa süre başka radyo, sonra kendiliğinden asıl radyoya dönüş ------------------------------
/** Arada çalacak radyo: favorilerde (yoksa kadranda, yoksa benzerlerde) sıradaki açılabilen. */
function araAday(s) {
  for (const l of [favListe(), K.fav, K.kuyruk]) { const i = l.findIndex(x => x.id === s.id); for (let n = 1; n <= l.length; n++) { const x = l[(i + n + l.length) % l.length]; if (x && x.id !== s.id && duz(x.ad) !== duz(s.ad) && !acilmazMi(x.id)) return { l, i: l.indexOf(x) }; } }
  const b = benzerler(s, 1)[0]; return b ? { l: [b, s], i: 0 } : null;
}
function araVer() {
  const s = simdi(); if (!s || !caliyorMu()) return; if (K.ara) return araDon();
  if (D.kayit && !D.kayit.planli) return serit("Kayıt sürerken başka radyoya geçilemez");
  const a = araAday(s); if (!a) return serit("Geçilecek başka radyo yok; önce favorilere birkaç radyo ekle");
  const dk = K.ayar.araDk || 3; S.araL = K.kuyruk.slice(); S.araS = K.sira; S.araZ = Date.now(); K.ara = { ist: sade(s), bitis: Date.now() + dk * 60000 };
  cal(a.l, a.i, 1); if (!S.tam) serit(`${dk} dakika sonra ${s.ad} geri gelecek`, "Şimdi dön", araDon); araYaz();
}
function araDon() {
  const a = K.ara; if (!a) return; K.ara = null;
  let l = S.araL && S.araL[S.araS] && S.araL[S.araS].id === a.ist.id ? S.araL : K.kuyruk, i = l === S.araL ? S.araS : l.findIndex(x => x.id === a.ist.id);
  if (i < 0) { l = [a.ist, ...K.kuyruk]; i = 0; } S.araL = null; sonCalma[a.ist.id] = Date.now(); cal(l, i, 1); araYaz();
}
function araBitir() { if (!K.ara) return; K.ara = null; S.araL = null; kaydet(); araYaz(); }
/** Saniyede bir ve her durum değişikliğinde: süre dolduysa döner. Radyo durmuşken dönmez; yeniden çalınca döner. */
function araBak() { if (K.ara && Date.now() >= K.ara.bitis && caliyorMu()) araDon(); else araYaz(); }
const araKalan = () => { const n = Math.max(0, Math.ceil((K.ara.bitis - Date.now()) / 1000)); return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0"); };
function araYaz() {
  const v = !!K.ara; if (v && !S.araT) S.araT = setInterval(araBak, 1000); if (!v && S.araT) { clearInterval(S.araT); S.araT = 0; }
  for (const x of document.querySelectorAll(".aratus")) { x.hidden = !v && !(caliyorMu() && !D.alarm); x.classList.toggle("acik", v); x.lastElementChild.textContent = v ? araKalan() : "Reklam"; x.setAttribute("aria-label", v ? K.ara.ist.ad + " radyosuna şimdi dön" : "Reklam var, kısa süre başka radyoya geç"); }
}
const araTus = () => `<button class="aratus" data-a="araver" hidden>${ik("takas")}<span>Reklam</span></button>`;

window.durumGeldi = d => {
  if (!d || typeof d !== "object") return;
  const once = D; D = d; ozelSonuc(d);
  if (K.ara && (d.alarm || (d.kayit && !d.kayit.planli) || (d.id === K.ara.ist.id && once.id && once.id !== d.id && Date.now() - (S.araZ || 0) > 4000))) araBitir();      // alarm, kayıt ya da kulaklıktan asıl radyoya dönüş arayı bitirir
  if (K.ara && d.id && d.id !== K.ara.ist.id && d.durum === "hata" && /yanıt vermiyor/.test(d.hata || "")) { serit("Bu radyo açılmadı, " + K.ara.ist.ad + " geri geldi"); K.acilmaz[d.id] = Date.now(); araDon(); return acilmazIsaret(); }
  if (d.id && d.durum === "caliyor" && !d.alarm && K.acilmaz[d.id]) { delete K.acilmaz[d.id]; kaydet(); acilmazIsaret(); }
  if (d.id && d.durum === "hata" && /yanıt vermiyor/.test(d.hata || "") && !(once.durum === "hata" && once.id === d.id)) {
    K.acilmaz[d.id] = Date.now(); kaydet(); acilmazIsaret();
    const s = K.kuyruk.find(x => x.id === d.id), b = benzerler(s, 1)[0]; if (b && once.durum === "baglaniyor") serit(`${s.ad} şu an açılmıyor`, b.ad + " çal", () => cal([b, s], 0));
  }
  if (once.durum === "caliyor" && once.id) sonCalma[once.id] = Date.now();                  // kopma ve yeniden bağlanma yeni açılış sayılmasın
  if (d.id && d.durum === "caliyor" && !d.alarm && !K.ara && !(once.durum === "caliyor" && once.id === d.id)) acilisSay(d.id);
  if (once.alarm && !d.alarm && (d.durum === "caliyor" || d.durum === "baglaniyor")) geceKapa();                          // alarmdan sonra dinlemeye devam: gece uykusu kurulmasın
  else if (d.id && d.durum === "caliyor" && !d.alarm && S.elle) { const yeni = Date.now() - S.elle < 60000; S.elle = 0; if (yeni) geceUykusu(); }
  if (S.pencere === "kayitlar" && !!once.kayit !== !!d.kayit) kayitlarAc();
  if (d.alarm) { if (S.pencere !== "calan") calanAc(); } else if (S.pencere === "calan") kapat();
  if (d.id && !K.kuyruk.some(x => x.id === d.id)) {                 // alarmın radyosu sırada yoktu: Android başa ekledi
    const f = favDizi(d.id); if (f && !d.alarm) { K.kuyruk = f.l.map(sade); K.sira = f.i; kaydet(); yerel("kuyruk", paket()); bantCiz(); yuzGuncelle(true); secGuncelle(); bilgiTaze(); return; }      // ana ekran düğmesinden favori çalındı
    const s = [...alarmOku().liste.map(a => a.ist), ...(aracVar() ? [aracOku().ist] : []).filter(Boolean), ...K.fav, ...K.ozel, ...TR].find(x => x.id === d.id);
    if (s) { K.kuyruk = [sade(s), ...K.kuyruk]; K.sira = 0; kaydet(); bantCiz(); yuzGuncelle(true); secGuncelle(); bilgiTaze(); return; }
  }
  if (d.id && (!simdi() || simdi().id !== d.id)) {                  // kulaklık ya da bildirimden değiştirildi
    const i = K.kuyruk.findIndex(x => x.id === d.id);
    if (i >= 0) { K.sira = i; kaydet(); yuzGuncelle(true); secGuncelle(); bilgiTaze(); return; }
  }
  if (akisDurum(d, once)) return; akisBak(); if (K.ara) araBak(); yuzGuncelle(); durBak(); if (once.durum !== d.durum) veriBak(); if (S.pencere === "sarkilar") sarkilarAc();
  else bilgiTaze();
};
/** Gecenin kimliği (22.00–05.00 arası); gündüz "". Gece yarısından sonrası önceki akşama sayılır. */
const geceKimlik = t => { const d = new Date(t || Date.now()), s = d.getHours(); if (s >= 5 && s < 22) return ""; if (s < 5) d.setDate(d.getDate() - 1); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
const geceKapa = () => { const g = geceKimlik(); if (g && K.ayar.geceUyku && K.ayar.geceKapali !== g) { K.ayar.geceKapali = g; kaydet(); } };
/** Ayar açıksa gece radyo açılınca uyku zamanlayıcı kendiliğinden kurulur; o gece bir kez kapatılırsa bir daha kurulmaz. */
function geceUykusu() {
  const g = geceKimlik(), dk = K.ayar.geceUyku; if (!g || !dk || K.ayar.geceKapali === g || D.uyku > Date.now()) return;
  uykuYap(dk, true); serit(`Gece: radyo ${saatYaz(D.uyku)} gibi susacak`, "Kapat", () => { geceKapa(); uykuYap(0); if (S.pencere === "uyku") uykuAc(); });
}
const uykuBos = () => { kapat(); serit("Radyo çalmıyor; önce bir radyo çal"); };
/** Uyku zamanlayıcıyı dakika olarak kurar (0: kapatır). */
function uykuYap(dk, oto) { S.geceOto = !!oto; yerel("uyku", dk); D = { ...D, uyku: dk ? Date.now() + dk * 60000 : 0 }; uykuYaz(); }
const sonCalma = {};                                              // radyo en son ne zaman çalıyordu (bu oturumda)
function acilisSay(id) {
  const s = K.kuyruk.find(x => x.id === id), o = K.acilis[id], z = Date.now(), son = Math.max(o ? o.z : 0, sonCalma[id] || 0); if (!s || (o && z - son < ACILIS_ARA && z >= son)) return;
  const d = o && o.d ? o.d.slice() : [0, 0, 0, 0]; d[dilim(z)]++;
  K.acilis[id] = { n: (o ? o.n : 0) + 1, z, s: sade(s), d };
  const l = Object.keys(K.acilis); if (l.length > ACILIS_KAC) delete K.acilis[l.sort((a, b) => K.acilis[a].z - K.acilis[b].z)[0]];
  kaydet();
}
const acilisSay_ = id => (K.acilis[id] || { n: 0 }).n;
/** En çok açılan radyolar, çoktan aza; gizlenenler çıkmaz. */
const enCokAcilan = () => gorunen(Object.values(K.acilis).sort((a, b) => b.n - a.n || b.z - a.z).map(x => x.s));
function enCokAc() {
  const l = enCokAcilan().slice(0, 15);
  pencere("encok", `<h2>En çok açtıkların</h2>${l.length ? `<p>Bir radyoyu kaç kez açtığını sayar; dinlediğin süreyi değil. Bu bilgi telefonunda kalır.</p>
    ${l.map((s, i) => `<button class="satir" data-a="encokcal" data-id="${e(s.id)}"><i class="sira">${i + 1}</i><span class="ad"><b>${e(s.ad)}</b><span>${acilisSay_(s.id)} kez${favMi(s.id) ? " · favori" : ""}</span></span></button>`).join("")}
    <div class="ikili"><button class="dugme hafif" data-a="encoksil">Sayacı sıfırla</button></div>` : `<p>Henüz sayılan radyo yok. Radyo açtıkça burada sıralanır.</p>`}`);
}
/** Bilgi penceresi hep çalan radyoyu göstermeli: düğmeleri (sil, gizle, paylaş) o radyoya uygulanır. */
function bilgiTaze() { const im = simdi() && simdi().id + "|" + (D.parca || ""); if (S.pencere !== "bilgi" || S.bilgiIm === im) return; const t = $(".pencere").scrollTop; bilgiAc(); $(".pencere").scrollTop = t; }
/** Listedeki "açılmadı" yazılarını yeniden çizmeden günceller. */
function acilmazIsaret() { for (const x of document.querySelectorAll(".ist")) x.classList.toggle("acilmaz", acilmazMi(x.dataset.id)); }

// ---- radyonun yüzü -------------------------------------------------------------------------------
function yuzKur() {
  $("#yuz").innerHTML = `<div class="ust"><button class="kim" data-a="bilgi"><b id="y_ad"></b><span id="y_alt"></span></button>
    <button class="kayitta" id="y_kayit" data-a="kayitlar" hidden><i></i><span></span></button>
    <button class="yuvar" id="y_uyku" data-a="uyku" aria-label="Uyku zamanlayıcı">${ik("ay")}<small></small></button>
    <button class="yuvar kalp" id="y_kalp" data-a="favsimdi"></button></div>
    <div id="kadran"><div id="bant" aria-label="İstasyon kadranı"></div><div id="ibre"></div></div>
    <div class="tuslar"><button class="tus" data-a="onceki" aria-label="Önceki istasyon">${ik("geri", 1)}</button>
    <button class="tus ana" id="y_cal" data-a="cal"></button>
    <button class="tus" data-a="sonraki" aria-label="Sonraki istasyon">${ik("ileri", 1)}</button>${araTus()}</div>`;
  const b = $("#bant"); let parmak = false, elle = false, z = 0;
  const bak = () => { clearTimeout(z); z = setTimeout(() => {
    if (parmak || !elle) return; elle = false;
    const g = b.firstElementChild ? b.firstElementChild.offsetWidth : 112, i = Math.round(b.scrollLeft / g);
    if (i !== K.sira && K.kuyruk[i]) cal(K.kuyruk, i);
  }, 260); };
  b.addEventListener("touchstart", () => { parmak = true; elle = true; }, { passive: true });
  for (const o of ["touchend", "touchcancel"]) b.addEventListener(o, () => { parmak = false; bak(); }, { passive: true });
  b.addEventListener("wheel", ev => { elle = true; if (ev.deltaY && !ev.deltaX) b.scrollLeft += ev.deltaY; bak(); }, { passive: true });
  b.addEventListener("scroll", bak, { passive: true });
}
function bantCiz() {
  if (!K.kuyruk.length) { const l = favListe().length ? favListe() : K.fav.length ? K.fav : TR.slice(0, 40); if (l.length) { K.kuyruk = l.map(sade); K.sira = 0; } }
  $("#bant").innerHTML = K.kuyruk.map((s, i) => `<button data-a="bant" data-i="${i}"><i>${e(s.ad)}</i></button>`).join("");
  ortala(false);
}
function ortala(yumusak) {
  const b = $("#bant"), x = b.children[K.sira]; if (!x) return;
  for (const c of b.children) c.classList.toggle("sec", c === x);
  const h = x.offsetWidth * K.sira;
  if (Math.abs(b.scrollLeft - h) > 2) b.scrollTo({ left: h, behavior: yumusak && !matchMedia("(prefers-reduced-motion:reduce)").matches ? "smooth" : "instant" });
}
function yuzGuncelle(kaydir) {
  const s = simdi(), d = D.durum || "bos", y = $("#yuz");
  y.classList.toggle("caliyor", d === "caliyor"); y.classList.toggle("baglaniyor", d === "baglaniyor");
  $("#y_ad").textContent = s ? s.ad : "Tatlı Radyo";
  const alt = $("#y_alt"), hata = D.hata || "";
  alt.className = hata ? "hata" : D.parca ? "parca" : ""; araYaz();
  alt.textContent = hata || D.parca || (d === "caliyor" ? "Canlı yayın" : d === "baglaniyor" ? "Bağlanıyor…" : s ? (turAd(s) || "Çalmak için dokun") : "Listeden bir radyo seç");
  $("#y_cal").innerHTML = ik(caliyorMu() ? "dur" : "cal", 1); $("#y_cal").setAttribute("aria-label", caliyorMu() ? "Durdur" : "Çal");
  const f = s && favMi(s.id), k = $("#y_kalp");
  k.classList.toggle("acik", !!f); k.innerHTML = ik("kalp", f); k.setAttribute("aria-label", f ? "Favorilerden çıkar" : "Favorilere ekle");
  { const o = document.querySelector("[data-a=onerical]"); if (o) o.hidden = caliyorMu(); }
  uykuYaz(); kayitYaz(); tamYaz(); if (kaydir) ortala(true);
}
function uykuYaz() {
  const kalan = D.uyku > Date.now() ? Math.ceil((D.uyku - Date.now()) / 60000) : 0, u = $("#y_uyku");
  u.classList.toggle("acik", kalan > 0); u.querySelector("small").textContent = kalan ? kalan + " dk" : "";
}
setInterval(() => { uykuYaz(); durBak(); akisBak(); if (S.tam === "saat") tamYaz(); }, 15000);

// ---- liste ------------------------------------------------------------------------------------------
const gorunen = l => l.filter(s => !K.gizli.includes(s.id));
function satir(s, i, kaynak) {
  const f = favMi(s.id), sec = simdi() && simdi().id === s.id && D.durum && D.durum !== "bos";
  const kbps = Math.max(0, ...(s.bit || [0])), alt = [S.kapali && S.kapali.has(s.id) ? "Rehberde kapalı görünüyor" : "", turAd(s), s.ulke, kbps ? kbps + " kbps" : ""].filter(Boolean).join(" · ") || "Canlı yayın", nt = kaynak === "fav" && K.not[s.id];
  const sag = S.duzen && kaynak === "fav"
    ? `<button class="simge" data-a="yukari" data-i="${i}" aria-label="${e(s.ad)} yukarı">${ik("yukari")}</button><button class="simge" data-a="asagi" data-i="${i}" aria-label="${e(s.ad)} aşağı">${ik("asagi")}</button>`
    : `<button class="simge${f ? " acik" : ""}" data-a="fav" data-k="${kaynak}" data-i="${i}" aria-pressed="${f}" aria-label="${e(s.ad)} favori">${ik("kalp", f)}</button>`;
  return `<div class="ist${sec ? " sec" : ""}${acilmazMi(s.id) ? " acilmaz" : ""}" data-id="${e(s.id)}"><button class="cal" data-a="calsatir" data-k="${kaynak}" data-i="${i}"><span class="logo">${e(bas(s.ad))}${s.logo ? `<img src="${e(s.logo)}" loading="lazy" alt="" referrerpolicy="no-referrer">` : ""}</span>
    <span class="ad"><b>${e(s.ad)}</b><span><em>Son denemede açılmadı · </em>${nt ? `<q>${e(nt)}</q> · ` : ""}${e(alt)}</span></span></button>${sag}</div>`;
}
const ALARM_EYLEM = {};
const LISTE = {};                                                 // ekrandaki listeler: satır düğmeleri buradan bulur
const satirlar = (l, k) => { LISTE[k] = l; return l.map((s, i) => satir(s, i, k)).join(""); };

function trListe() {
  const a = duz(S.ara.trim());
  let l = gorunen([...K.ozel, ...TR]);
  if (S.il) l = l.filter(s => s.il === S.il);
  if (S.tur) l = l.filter(s => (s.tur || []).includes(S.tur));
  S.benzer = false; if (!a) return l;
  const t = l.filter(s => duz(s.ad + " " + turAd(s) + (K.adlar[s.id] ? " " + K.adlar[s.id].asil : "")).includes(a)); if (t.length) return t;
  const y = yakinlar(l, a); S.benzer = y.length > 0; return y;
}
/** Yazım farkı: bir adı öbürüne çevirmek için kaç harf değişmeli (en çok `sinir`, fazlası sinir+1). */
function harfFarki(a, b, sinir) {
  if (Math.abs(a.length - b.length) > sinir) return sinir + 1;
  let o = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const y = [i]; for (let j = 1; j <= b.length; j++) y[j] = Math.min(o[j] + 1, y[j - 1] + 1, o[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); o = y; }
  return Math.min(o[b.length], sinir + 1);
}
/** Yanlış yazılmış ada en yakın radyolar ("metrö fm", "kiral"), yakından uzağa. */
function yakinlar(l, ara) {
  const a = anahtar(ara), n = a.length > 5 ? 2 : 1; if (a.length < 3) return [];
  return l.map((s, i) => { const b = anahtar(s.ad); return { s, i, f: Math.min(harfFarki(a, b, n), b.length > a.length ? harfFarki(a, b.slice(0, a.length), n) + .5 : n + 1) }; }).filter(x => x.f <= n).sort((x, y) => x.f - y.f || x.i - y.i).slice(0, 12).map(x => x.s);
}
/** Sesle söylenen ada en uygun radyo; yoksa null. */
function enUygun(soz) {
  const q = duz(soz).replace(/\b(tatli|radyoda|radyoyu|radyosunu|radyosu|cal|calsana|ac|acar|misin|dinle|lutfen)\b|'\S*/g, " ").trim(), a = anahtar(q || soz); if (!a) return null;
  const l = gorunen([...K.fav, ...K.ozel, ...TR]), k = l.map(s => [s, anahtar(s.ad)]);
  return (k.find(x => x[1] === a) || k.find(x => x[1].startsWith(a)) || (a.length > 2 && (k.find(x => x[1].includes(a)) || k.find(x => x[1].length > 2 && a.startsWith(x[1])))) || [yakinlar(l, q)[0]])[0] || null;
}
/** Şehir seçimi: listede radyosu olan iller, kaç radyo olduğuyla. */
function ilSecenek() {
  const k = $("#f_il"); if (!k) return; const m = new Map(); for (const s of gorunen(TR)) if (s.il) m.set(s.il, (m.get(s.il) || 0) + 1);
  if (S.il && !m.has(S.il)) S.il = "";
  k.innerHTML = `<option value="">Bütün şehirler</option>` + [...m].sort((a, b) => a[0].localeCompare(b[0], "tr")).map(([i, n]) => `<option value="${e(i)}"${i === S.il ? " selected" : ""}>${e(i)} (${n})</option>`).join("");
  k.parentNode.hidden = !m.size; k.parentNode.classList.toggle("secili", !!S.il); cipYaz();
}
function listeCiz() {
  const k = $("#liste"); if (!k) return;
  if (S.sekme === "tr") {
    const l = trListe();
    k.innerHTML = l.length ? (S.benzer ? `<div class="baslik"><h2>Bunu mu aradın?</h2><button class="bag" data-a="dunyadaara">Dünyada ara</button></div>` : l.length > 2 && !S.ara.trim() ? `<div class="baslik"><h2>${S.il ? e(S.il) + ": " : ""}${l.length} radyo</h2><button class="bag" data-a="rastgele">Rastgele çal</button></div>` : "") + satirlar(l, "tr") : TR.length ? `<div class="bos"><b>Bulunamadı</b>${S.ara && (S.il || S.tur) ? `“${e(S.ara)}”, seçtiğin ${S.il ? "şehirde" + (S.tur ? " ve türde" : "") : "türde"} yok.<br><button class="dugme" data-a="suzgecsiz">Bütün Türkiye'de ara</button>` : S.ara ? `“${e(S.ara)}” adıyla Türkiye listesinde radyo yok.<br><button class="dugme" data-a="dunyadaara">Bütün dünyada ara</button>` : S.il ? `${e(S.il)} için bu türde radyo yok. Üstten türü “Hepsi” yap ya da şehri değiştir.` : "Bu türde radyo yok."}</div>` : `<div class="bos">Liste yükleniyor…</div>`;
  } else if (S.sekme === "dunya") {
    const d = S.dunya;
    k.innerHTML = d.hata ? `<div class="bos"><b>Rehbere ulaşılamadı</b>${e(d.hata)}<br><button class="dugme" data-a="dunyayenile">Yeniden dene</button></div>`
      : !d.l ? `<div class="bos">Aranıyor…</div>` : d.l.length ? satirlar(gorunen(d.l), "dunya") + (d.dahasi ? `<div class="oto" style="padding-top:14px"><button class="dugme hafif" data-a="dunyadaha">Daha çok göster</button></div>` : "") : `<div class="bos"><b>Bulunamadı</b>Adı daha kısa yazmayı, türü “Hepsi” ya da ülkeyi “Bütün dünya” yapmayı dene.</div>`;
  }
}
const ULKE = "DE AZ US GB FR NL AT BE CH IT ES PT GR BG RO RU UA GE IR IQ SY SA AE EG MA TN IN PK JP KR BR AR MX CA AU SE NO DK FI PL CZ HU RS BA AL MK CY KZ UZ TM IE".split(" ");
const ulkeAd = k => { try { return new Intl.DisplayNames("tr", { type: "region" }).of(k); } catch (x) { return k; } };
let dunyaNo = 0;
const DUNYA_TUR = [["", "Hepsi"], ["pop", "Pop"], ["rock", "Rock"], ["jazz", "Caz"], ["classical", "Klasik"], ["dance", "Dans"], ["hip hop", "Rap"], ["oldies", "Nostalji"], ["news", "Haber"], ["talk", "Sohbet"], ["sports", "Spor"], ["chillout", "Sakin"], ["folk", "Halk müziği"], ["latin", "Latin"], ["country", "Country"], ["reggae", "Reggae"], ["children", "Çocuk"]];
const DUNYA_SAYFA = 150;
async function dunyaAra(devam) {
  const d = S.dunya, n = ++dunyaNo, bas = devam === true ? d.bas + DUNYA_SAYFA : 0, once = devam === true ? d.l : null; if (!once) d.l = null; d.hata = ""; if (!once) listeCiz();
  const p = new URLSearchParams({ hidebroken: "true", order: "clickcount", reverse: "true", limit: String(DUNYA_SAYFA) });
  if (bas) p.set("offset", String(bas)); if (d.tur) p.set("tag", d.tur);
  if (d.ara.trim()) p.set("name", d.ara.trim()); if (d.ulke) p.set("countrycode", d.ulke);
  try {
    const ham = await api("stations/search?" + p); if (n !== dunyaNo) return;
    const u = new Map(ham.map(x => [x.stationuuid, x.countrycode]));
    d.l = adUygula(derle(ham)).map(s => ({ ...s, ulke: !d.ulke && u.get(s.id) ? ulkeAd(u.get(s.id)) : "" }));
    d.bas = bas; d.dahasi = ham.length >= DUNYA_SAYFA; if (once) { const v = new Set(once.map(s => s.id)); d.l = once.concat(d.l.filter(s => !v.has(s.id))); }
  } catch (x) { if (n !== dunyaNo) return; if (once) { serit("Devamı alınamadı; internet bağlantısını kontrol et"); return; } d.hata = "İnternet bağlantısını kontrol et."; }
  listeCiz();
}

function ciz() {
  const E = $("#ekran"); let h = ust();
  if (S.sekme === "fav") {
    const g = grupSimdi(), fl = favListe(), on = S.duzen || g ? null : saatOnerisi();
    if (on) h += `<button class="oneri" data-a="onerical" data-id="${e(on.s.id)}"${caliyorMu() ? " hidden" : ""}>${ik("cal", 1)}<span class="ad"><b>${e(on.s.ad)}</b><span>${DILIM[on.g]} en çok bunu açıyorsun</span></span></button>`;
    if (K.fav.length > 2 || K.grup.length) h += `<div class="turler gruplar"><button data-a="grupsec" data-id="" aria-pressed="${!g}">Hepsi</button>${K.grup.map(x => `<button data-a="grupsec" data-id="${e(x.id)}" aria-pressed="${g === x}">${e(x.ad)}</button>`).join("")}${K.grup.length < GRUP_KAC && K.fav.length ? `<button data-a="grupyeni">+ Grup</button>` : ""}</div>`;
    h += g && !fl.length ? `<div class="baslik"><h2>${e(g.ad)}</h2><button class="bag" data-a="grupduzen">Düzenle</button></div><div class="bos">Bu gruptaki radyolar artık favorilerinde değil.</div>`
      : K.fav.length ? `<div class="baslik"><h2>${g ? e(g.ad) : "Favoriler"}</h2>${g && !S.duzen ? `<button class="bag" data-a="grupcal">Çal</button><button class="bag" data-a="grupduzen">Düzenle</button>` : ""}${fl.length > 1 ? `<button class="bag" data-a="duzen">${S.duzen ? "Bitti" : "Sırala"}</button>` : ""}</div>${S.duzen ? `${dizDugme()}` : favAraKutu()}<div id="favl">${favSatirlar(fl)}</div>`
      : `${kurulumKart()}<div class="bos"><b>Favori radyon yok</b>Bir radyonun yanındaki kalbe dokun. Favoriler yukarıdaki kadrana dizilir; kaydırarak radyo değiştirirsin.<br><button class="dugme" data-a="sekme" data-s="tr">Türkiye radyoları</button><br><button class="bag" data-a="aktar">Başka uygulamadan liste al${yedekVar() ? " ya da yedekten dön" : ""}</button></div>`;
    const son = S.duzen || g ? [] : gorunen(K.son).filter(x => !favMi(x.id)).slice(0, SON_GOSTER);
    if (son.length) h += `<div class="baslik"><h2>Son dinlenenler</h2><button class="bag" data-a="gecmis">Tümü</button><button class="bag" data-a="sonsil">Temizle</button></div>${satirlar(son, "son")}`;
  } else if (S.sekme === "tr") {
    h += `${kurulumKart()}<div class="arac"><label class="kutu">${ik("ara")}<input id="f_ara" type="search" enterkeyhint="search" placeholder="Radyo ara" value="${e(S.ara)}" autocomplete="off">${sesAraVar() ? `<button class="mik" data-a="sesara" aria-label="Sesle ara">${ik("mikrofon")}</button>` : ""}</label>
      <div class="turler tr">${turCip()}</div>
      <label class="kutu il" hidden>${ik("ev")}<select id="f_il" aria-label="Şehir"></select></label></div><div id="liste"></div>`;
  } else if (S.sekme === "dunya") {
    h += `<button class="oneri" data-a="harita">${ik("dunya")}<span class="ad"><b>Haritadan seç</b><span>Dünyayı döndür, bir şehre dokun, radyosunu dinle</span></span></button>`;
    const l = ULKE.map(k => [k, ulkeAd(k)]).sort((a, b) => a[1].localeCompare(b[1], "tr"));
    h += `<div class="arac"><label class="kutu">${ik("ara")}<input id="f_dunya" type="search" enterkeyhint="search" placeholder="Radyo adı" value="${e(S.dunya.ara)}" autocomplete="off"></label>
      <label class="kutu" style="margin-top:8px">${ik("dunya")}<select id="f_ulke" aria-label="Ülke" style="flex:1;border:0;background:none;height:100%;outline:0;min-width:0"><option value="">Bütün dünya</option>${l.map(x => `<option value="${x[0]}"${x[0] === S.dunya.ulke ? " selected" : ""}>${e(x[1])}</option>`).join("")}</select></label>
      ${ulkeCip()}<div class="turler">${DUNYA_TUR.map(t => `<button data-a="dunyatur" data-t="${t[0]}" aria-pressed="${S.dunya.tur === t[0]}">${t[1]}</button>`).join("")}</div></div><div id="liste"></div>`;
  } else h += dahaEkrani();
  E.innerHTML = h; E.scrollTop = 0; ilSecenek();
  $("#alt").innerHTML = [["fav", "Favoriler", "kalp"], ["tr", "Türkiye", "radyo"], ["dunya", "Dünya", "dunya"], ["daha", "Daha", "daha"]]
    .map(x => `<button data-a="sekme" data-s="${x[0]}"${S.sekme === x[0] ? ' aria-current="page"' : ""}>${ik(x[2])}${x[1]}</button>`).join("");
  if (S.sekme === "dunya" && !S.dunya.l) dunyaAra(); else listeCiz();
}
function ust() {
  const a = yerel("apkBekleyen");
  if (a) return `<button class="uyari" data-a="apkkur">${ik("yenile")}Yeni sürüm hazır (${e(a)}) · kurmak için dokun</button>`;
  if (S.yeniArayuz) return `<button class="uyari" data-a="yukle">${ik("yenile")}Güncelleme indi · açmak için dokun</button>`;
  const vs = veriSerit(); if (vs) return vs;
  return yenilikVar() ? `<button class="uyari" data-a="yenilik">${ik("arti")}Uygulama yenilendi · neler geldi, dokun gör</button>` : "";
}
const secenek = (ad, alt, a, acik) => `<button class="satir" role="switch" aria-checked="${!!acik}" data-a="ayar" data-k="${a}"><span class="ad"><b>${ad}</b><span>${alt}</span></span><span class="anahtar"></span></button>`;
function dahaEkrani() {
  const t = K.ayar.tema;
  return `<div class="baslik"><h2>Saat ve uyku</h2></div>
    ${alarmVar() ? `<button class="satir" data-a="alarmlar">${ik("saat")}<span class="ad"><b>Radyoyla uyan</b><span>${e(alarmOzet())}</span></span></button>` : ""}
    <button class="satir" data-a="program">${ik("saat")}<span class="ad"><b>Program</b><span>${e(K.dur.acik ? durOzet() : "Sabah kendiliğinden açılsın, akşam kendiliğinden sussun")}</span></span></button>
    ${akisSatir()}
    <button class="satir" data-a="gecesaat">${ik("ay")}<span class="ad"><b>Gece saati</b><span>Başucunda karanlık ekranda saat ve radyo</span></span></button>
    <div class="baslik"><h2>Dinlediklerin</h2></div>
    <button class="satir" data-a="sarkilar">${ik("nota")}<span class="ad"><b>Şarkılar</b><span>${K.begeni.length ? K.begeni.length + " beğendiğin şarkı · gün gün dinlediklerin" : "Gün gün dinlediklerin ve beğendiklerin"}</span></span></button>
    <button class="satir" data-a="gecmis">${ik("saat")}<span class="ad"><b>Geçmiş</b><span>${K.son.length ? e(K.son.slice(0, 3).map(s => s.ad).join(", ")) : "Son dinlediğin radyolar ve şarkılar"}</span></span></button>
    <button class="satir" data-a="encok">${ik("kalp")}<span class="ad"><b>En çok açtıkların</b><span>${(l => l.length ? e(l.slice(0, 3).map(s => s.ad).join(", ")) : "Radyo açtıkça sıralanır")(enCokAcilan())}</span></span></button>
    ${yeniVar() ? `<button class="satir" data-a="kayitlar">${ik("kayit")}<span class="ad"><b>Yayını kaydet, kayıtlar</b><span>${D.kayit ? "Şu an kaydediliyor: " + e(D.kayit.ad) : planVar() ? "Çalan radyoyu kaydet ya da ileri bir saate kur" : "Çalan radyoyu telefona kaydet, sonra dinle"}</span></span></button>
    <button class="satir" data-a="dinleme">${ik("sure")}<span class="ad"><b>İstatistik: dinleme süresi ve internet</b><span>Haftalık dinleme, en çok dinlediklerin, kaç MB gitti</span></span></button>` : ""}
    ${sarkiSatirlari()}
    <div class="baslik"><h2>Araba, ana ekran, ses</h2></div>
    <button class="satir" data-a="surus">${ik("araba")}<span class="ad"><b>Sürüş ekranı</b><span>Favorilerin kocaman düğmelerle, ekran açık kalır</span></span></button>
    ${aracVar() ? `<button class="satir" data-a="aracac">${ik("araba")}<span class="ad"><b>Arabada kendiliğinden çal</b><span>${e(aracOzet())}</span></span></button>` : ""}
    ${alarmVar() ? `<button class="satir" data-a="dugmesec">${ik("ev")}<span class="ad"><b>Ana ekrana düğme ekle</b><span>Uygulamayı açmadan çal ve durdur</span></span></button>` : ""}
    ${sesVar() ? `<button class="satir" data-a="sesac">${ik("ses")}<span class="ad"><b>Ses ayarı</b><span>${e(sesOzet())}</span></span></button>` : ""}
    <div class="baslik"><h2>Radyo listen</h2></div>
    ${TR.length ? `<button class="satir" data-a="kurulum">${ik("kalp")}<span class="ad"><b>Sana göre radyolar</b><span>${K.ayar.il || K.ayar.sevTur.length ? e([K.ayar.il, ...K.ayar.sevTur.map(t => (TURLER.find(x => x[0] === t) || [])[1])].filter(Boolean).join(", ")) : "Şehrini ve sevdiğin türleri seç, radyo önereyim"}</span></span></button>` : ""}
    <button class="satir" data-a="ekle">${ik("arti")}<span class="ad"><b>Kendi yayınını ekle</b><span>Listede olmayan radyonun yayın adresi</span></span></button>
    ${K.gizli.length ? `<button class="satir" data-a="gizliac">${ik("goz")}<span class="ad"><b>Gizlenen radyolar</b><span>${K.gizli.length} radyo gizli; istediğini geri getir</span></span></button>` : ""}
    <button class="satir" data-a="tasiac">${ik("paylas")}<span class="ad"><b>Favorileri başka telefona taşı</b><span>Grupların ve beğendiğin şarkılar da gider</span></span></button>
    <button class="satir" data-a="aktar">${ik("indir")}<span class="ad"><b>Dışa ve içe aktar</b><span>M3U, OPML, JSON: başka radyo uygulamalarıyla liste alışverişi</span></span></button>
    ${yedekSatirlari()}
    <div class="baslik"><h2>Ayarlar</h2></div>
    <label class="satir"><span class="ad"><b>Görünüm</b></span><select id="f_tema"><option value="oto"${t === "oto" ? " selected" : ""}>Telefona göre</option><option value="acik"${t === "acik" ? " selected" : ""}>Açık</option><option value="koyu"${t === "koyu" ? " selected" : ""}>Koyu</option></select></label>
    <label class="satir"><span class="ad"><b>Yazı boyu</b></span><select id="f_yazi">${[[1, "Normal"], [1.15, "Büyük"], [1.3, "Çok büyük"]].map(x => `<option value="${x[0]}"${K.ayar.yazi === x[0] ? " selected" : ""}>${x[1]}</option>`).join("")}</select></label>
    <label class="satir"><span class="ad"><b>Şehrim</b><span>Türkiye listesinde tek dokunuşla şehrinin radyoları</span></span><select id="f_sehir"><option value="">Seçilmedi</option>${ILLER.map(i => `<option value="${e(i)}"${K.ayar.il === i ? " selected" : ""}>${e(i)}</option>`).join("")}</select></label>
    ${secenek("Mobil veride tasarruf", "Radyonun düşük kaliteli yayını varsa onu seçer", "dusuk", K.ayar.dusuk)}
    ${geceSecim()}
    <label class="satir"><span class="ad"><b>Reklam arası</b><span>“Reklam” düğmesi başka radyoya geçer, süre dolunca geri döner</span></span><select id="f_aradk">${[2, 3, 4, 5, 7].map(x => `<option value="${x}"${(K.ayar.araDk || 3) === x ? " selected" : ""}>${x} dk</option>`).join("")}</select></label>
    ${veriSecim()}
    ${secenek("Uygulamayı açınca çalsın", "Kapalıyken açarsan son radyo dokunmadan başlar", "acCal", K.ayar.acCal)}
    ${secenek("Ekran açık kalsın", "Araç ekranında ya da masada kullanırken", "ekran", K.ayar.ekran)}
    <button class="satir" data-a="rehber">${ik("yenile")}<span class="ad"><b>Radyo listesini yenile</b><span>${S.trZaman ? "Son yenileme: " + new Date(S.trZaman).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "Uygulamayla gelen liste"}</span></span></button>
    ${YENILIK[ARAYUZ] ? `<button class="satir" data-a="yenilik">${ik("arti")}<span class="ad"><b>Bu sürümde neler yeni</b><span>Arayüz ${ARAYUZ} ile gelenler</span></span></button>` : ""}
    ${yerel("kurmaIzni") === 0 ? `<button class="satir" data-a="kurizin">${ik("indir")}<span class="ad"><b>Sormadan güncellensin</b><span>Dokun, açılan ekranda Tatlı Radyo'ya izin ver. Yalnız bir kez gerekir</span></span></button>` : ""}
    <div class="dip">Radyo listesi: radio-browser.info, herkese açık ücretsiz rehber. Yayınlar radyoların kendi sunucularından gelir; favorilerin telefonunda kalır.<br><br>${yerel("kurmaIzni") === 1 ? "Yeni sürümler sen uygulamayı kullanmazken, radyo çalmıyorken kendiliğinden kurulur.<br><br>" : ""}Sürüm ${e(yerel("surum") || "tarayıcı")} · arayüz ${ARAYUZ}${yerel("guncellemeDurumu") ? "<br>" + e(yerel("guncellemeDurumu")) : ""}<br><button class="bag" data-a="bak">Güncellemeye bak</button></div>`;
}
/** Çalan değişince listenin tamamını yeniden çizmeden işareti taşı. */
function secGuncelle() { const s = simdi(); for (const x of document.querySelectorAll(".ist")) x.classList.toggle("sec", !!s && x.dataset.id === s.id); }

// ---- araba (Bluetooth) ve ses ayarı: yeni APK (1.3) ister, eskisinde satırlar görünmez ---------------------
const aracVar = () => typeof Y.aracKaydet === "function", sesVar = () => typeof Y.sesAyar === "function";
const aracOku = () => { const a = cozJ(yerel("arac"), {}) || {}; return { ...a, sec: Array.isArray(a.sec) ? a.sec : [], cihaz: Array.isArray(a.cihaz) ? a.cihaz : [], ist: istasyonMu(a.ist) ? a.ist : null }; };
function aracOzet() { const a = aracOku(); return !a.sec.length ? "Bluetooth'a bağlanınca radyo başlasın" : a.izin === false ? "Bluetooth izni kapalı" : a.sec.map(x => x.ad).join(", ") + " bağlanınca"; }
function aracAc() {
  const a = aracOku(), kay = S.pencere === "arac" && $(".pencere") ? $(".pencere").scrollTop : 0;
  const satirlar = [...a.cihaz, ...a.sec.filter(x => !a.cihaz.some(c => c.a === x.a))], r = alarmSecenek(a.ist); S.aracR = r; S.aracC = satirlar;
  pencere("arac", `<h2>Arabada kendiliğinden çal</h2><p>Seçtiğin cihaza bağlanınca radyo, ses arabaya geçer geçmez başlar. O sırada başka bir uygulama çalıyorsa karışmaz.</p>
    ${a.var === false ? "<p>Bu cihazda Bluetooth yok.</p>" : a.izin === false ? `<button class="satir dikkat" data-a="aracizin">${ik("uyari")}<span class="ad"><b>Bluetooth izni gerekli</b><span>Dokun ve izin ver; tanıtılmış cihazların adı görünsün</span></span></button>`
      : !a.acik ? `<button class="satir dikkat" data-a="ayarac" data-n="bluetooth">${ik("uyari")}<span class="ad"><b>Bluetooth kapalı</b><span>Cihazları görmek için dokun ve aç</span></span></button>`
      : !a.cihaz.length ? `<button class="satir dikkat" data-a="ayarac" data-n="bluetooth">${ik("uyari")}<span class="ad"><b>Tanıtılmış ses cihazı yok</b><span>Önce arabanı Bluetooth ayarlarından telefona tanıt</span></span></button>` : ""}
    ${satirlar.map((x, i) => `<button class="satir" role="switch" aria-checked="${a.sec.some(c => c.a === x.a)}" data-a="aracsec" data-i="${i}">${ik("araba")}<span class="ad"><b>${e(x.ad)}</b></span><span class="anahtar"></span></button>`).join("")}
    ${a.sec.length ? `<label class="alan" style="margin-top:14px">Hangi radyo çalsın<select id="f_arac"><option value="-1">En son dinlediğim</option>${r.map((s, n) => `<option value="${n}"${a.ist && a.ist.id === s.id ? " selected" : ""}>${e(s.ad)}</option>`).join("")}</select></label>
    <p class="kucuk">Çalmazsa: Xiaomi telefonda <button class="bag" data-a="ayarac" data-n="uygulama">uygulama ayarlarından</button> “Otomatik başlatma”yı aç. Uygulamayı “Durmaya zorla” ile kapattıysan bir kez açman gerekir.</p>` : ""}`);
  $(".pencere").scrollTop = kay;
}
const karoAnlat = () => pencere("karo", `<h2>Hızlı ayarlar düğmesi</h2><p>Bu telefonda elle ekleniyor:</p><p>1. Ekranın üstünden iki kez aşağı çek.<br>2. Kalem simgesine ya da “Düzenle”ye bas.<br>3. “Tatlı Radyo”yu bulup yukarıdaki düğmelerin arasına sürükle.</p><div class="ikili"><button class="dugme" data-a="kapat">Tamam</button></div>`);
window.karoSonuc = n => n === 2 ? serit("Hızlı ayarlara eklendi") : n === 1 ? serit("Düğme zaten ekli; bildirim perdesine bak") : serit("Düğme eklenmedi", "Elle ekle", karoAnlat);
const aracYaz = (sec, ist) => { if (yerel("aracKaydet", JSON.stringify(ist ? { sec, ist: sade(ist) } : { sec })) !== true) serit("Kaydedilemedi"); };
window.aracIzni = (ver, ayardan) => { if (S.pencere === "arac") aracAc(); if (!ver) serit("Bluetooth izni verilmedi", ayardan ? "Ayarı aç" : "", ayardan ? () => yerel("ayarAc", "uygulama") : null); };
const dbYaz = x => x ? (x > 0 ? "+" : "−") + Math.abs(x) + " dB" : "normal";
function sesOzet() { const l = [K.ses.bas ? "bas " + dbYaz(K.ses.bas) : "", K.ses.tiz ? "tiz " + dbYaz(K.ses.tiz) : "", Object.keys(K.ses.g).length ? Object.keys(K.ses.g).length + " radyoya özel düzey" : ""].filter(Boolean).join(", "); return l ? l[0].toUpperCase() + l.slice(1) : "Bas, tiz, kısık radyoyu yükseltme"; }
const surgu = (id, ad, alt, v) => `<div class="surgu"><label for="${id}"><b>${ad}</b><span id="${id}_y">${dbYaz(v)}</span></label><input id="${id}" type="range" min="-12" max="12" step="1" value="${v}">${alt ? `<p>${alt}</p>` : ""}</div>`;
function sesAc() {
  const s = simdi(); S.sesId = s ? s.id : "";
  pencere("ses", `<h2>Ses ayarı</h2>${s ? surgu("s_ist", e(s.ad), "Yalnızca bu radyo. Diğerlerinden kısık çalıyorsa yükselt.", K.ses.g[s.id] || 0) : ""}<div class="baslik"><h2>Hazır ayarlar</h2></div>${sesKaliplar()}${surgu("s_bas", "Bas", "", K.ses.bas)}${surgu("s_tiz", "Tiz", "Konuşma boğuk geliyorsa yükselt.", K.ses.tiz)}
    <p class="kucuk">Bas ve tiz bütün radyolarda geçerli. Çok yükseltirsen ses bozulabilir.</p><div class="ikili" style="margin-top:14px"><button class="dugme hafif" data-a="sessifir">Normale al</button><button class="dugme" data-a="kapat">Tamam</button></div>`);
}
const sesYolla = () => yerel("sesAyar", JSON.stringify(K.ses));
let sesZ = 0;
/** Sürgü oynarken ses hemen değişir; kayıt bırakınca yazılır. */
function sesDegis(h, bitti) {
  const v = dB(h.value), g = K.ses.g;
  if (h.id === "s_ist") { delete g[S.sesId]; if (v) g[S.sesId] = v; } else K.ses[h.id === "s_bas" ? "bas" : "tiz"] = v;
  $("#" + h.id + "_y").textContent = dbYaz(v); clearTimeout(sesZ);
  if (bitti) { sesYolla(); kaydet(); } else sesZ = setTimeout(sesYolla, 90);
}

// ---- pencere, şerit --------------------------------------------------------------------------------------
function pencere(ad, h) { S.pencere = ad; const p = $("#perde"); p.hidden = false; p.innerHTML = `<div class="pencere" role="dialog" aria-modal="true">${h}</div>`; }
function kapat() { S.pencere = ""; $("#perde").hidden = true; $("#perde").innerHTML = ""; }
/** Favori grubu kurma/düzenleme: ad ve içindeki radyolar. */
function grupAc(id) {
  const g = K.grup.find(x => x.id === id), s = new Set(g ? g.l : []); S.grupId = g ? g.id : "";
  pencere("grup", `<h2>${g ? "Grubu düzenle" : "Yeni grup"}</h2><p>Grup seçiliyken kadranda ve önceki/sonraki düğmelerinde yalnızca o radyolar olur.</p><label class="alan">Grubun adı<input id="o_grup" maxlength="24" autocomplete="off" placeholder="örn. Araba, Sabah, Türkü" value="${e(g ? g.ad : "")}"></label>
    ${K.fav.map(x => `<button class="satir tik" data-a="gruptik" data-id="${e(x.id)}" aria-pressed="${s.has(x.id)}"><i></i><span class="ad"><b>${e(x.ad)}</b></span></button>`).join("")}
    <div class="ikili">${g ? `<button class="dugme hafif" data-a="grupsil">Grubu sil</button>` : `<button class="dugme hafif" data-a="kapat">Vazgeç</button>`}<button class="dugme" data-a="grupkaydet">Kaydet</button></div>`);
}
let seritZ = 0;
function serit(m, dugme, is) {
  const s = $("#serit"); s.hidden = false; s.innerHTML = `<span>${e(m)}</span>${dugme ? `<button data-a="serit">${e(dugme)}</button>` : ""}`; S.seritIs = is;
  clearTimeout(seritZ); seritZ = setTimeout(() => { s.hidden = true; }, dugme ? 6000 : 3000);
}
const saatDeger = t => { const d = new Date(t); return iki(d.getHours()) + ":" + iki(d.getMinutes()); };
const geceSecim = () => `<label class="satir"><span class="ad"><b>Geceleri kendiliğinden kur</b><span>22.00–05.00 arası radyoyu açınca</span></span><select class="f_gece">${[[0, "Kapalı"], [30, "30 dk"], [60, "1 saat"], [90, "1,5 saat"], [120, "2 saat"]].map(x => `<option value="${x[0]}"${K.ayar.geceUyku === x[0] ? " selected" : ""}>${x[1]}</option>`).join("")}</select></label>`;
function uykuAc() {
  const acik = D.uyku > Date.now();
  pencere("uyku", `<h2>Uyku zamanlayıcı</h2><p>${acik ? `Radyo ${new Date(D.uyku).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })} gibi susacak.` : "Süre dolunca ses yavaşça kısılır ve radyo susar."}</p>
    <div class="dakikalar">${[15, 30, 45, 60, 90, 120].map(d => `<button data-a="uykukur" data-d="${d}">${d < 60 ? d + " dk" : d === 90 ? "1,5 saat" : d / 60 + " saat"}</button>`).join("")}</div>
    ${acik ? `<div class="ikili"><button class="dugme" data-a="uykuuzat">15 dk uzat</button><button class="dugme hafif" data-a="uykukur" data-d="0">Kapat</button></div>` : ""}
    <div class="uykusaat"><label class="alan">Şu saatte sussun<input id="u_saat" type="time" value="${acik ? saatDeger(D.uyku) : "23:30"}"></label><button class="dugme hafif" data-a="uykusaat">Kur</button></div>
    ${geceSecim()}
    <button class="satir" data-a="program">${ik("saat")}<span class="ad"><b>Her gün aynı saatte sussun</b><span>${e(durOzet())}</span></span></button>
    ${alarmVar() ? `<button class="satir" data-a="alarmlar">${ik("saat")}<span class="ad"><b>Radyoyla uyan</b><span>${e(alarmOzet())}</span></span></button>` : ""}`);
}
function bilgiAc() {
  const s = simdi(); if (!s) return;
  const sb = K.kalite[s.id] ? (s.bit || [])[s.url.indexOf(K.kalite[s.id])] : 0, b = K.kalite[s.id] ? sb : (s.bit || []).find(x => x > 0), sarki = D.parca, benzer = benzerler(s, 4); S.bilgiIm = s.id + "|" + (sarki || "");
  pencere("bilgi", `<h2>${e(s.ad)}</h2><p>${e([turAd(s), b ? `${b} kbps, saatte yaklaşık ${Math.round(b * 0.45)} MB` : ""].filter(Boolean).join(" · ") || "Canlı yayın")}</p>
    ${sarki ? `<div class="satir sarki">${ik("nota")}<span class="ad"><b>${e(sarki)}</b><span>Şu an çalıyor</span></span>${begenDugme(sarki, s.ad)}</div>${sarkiDugme(sarki)}${nobetVar() ? `<button class="satir" data-a="izleekle" data-m="${e(sarki)}">${ik("radyo")}<span class="ad"><b>Bu şarkıyı izle</b><span>Başka radyoda çalınca haber ver, günlüğe yaz</span></span></button>` : ""}` : ""}
    ${hoparlorSatir()}
    ${s.ev && /^https?:/i.test(s.ev) ? `<button class="satir" data-a="site">${ik("dunya")}<span class="ad"><b>Radyonun sitesini aç</b></span></button>` : ""}
    ${benzer.length ? `<div class="baslik"><h2>Benzer radyolar</h2></div>${benzer.map(x => `<button class="satir" data-a="benzercal" data-id="${e(x.id)}">${ik("cal")}<span class="ad"><b>${e(x.ad)}</b><span>${e(turAd(x))}</span></span></button>`).join("")}<div class="baslik"><h2>Bu radyo</h2></div>` : ""}
    ${yeniVar() ? `<button class="satir" data-a="kayitlar">${ik("kayit")}<span class="ad"><b>${D.kayit ? "Kaydediliyor" : "Yayını kaydet"}</b><span>${D.kayit ? "Bitirmek için dokun" : "Çalan yayın telefonuna müzik dosyası olarak iner"}</span></span></button>
    <button class="satir" data-a="kisayol">${ik("ev")}<span class="ad"><b>Ana ekrana koy</b><span>Tek dokunuşla bu radyo açılır</span></span></button>` : ""}
    ${s.url.length > 1 ? `<label class="satir">${ik("radyo")}<span class="ad"><b>Yayın kalitesi</b><span>Takılıyorsa başkasını seç</span></span><select id="f_kalite"><option value="">Otomatik</option>${kaliteler(s).map(x => `<option value="${e(x.u)}"${K.kalite[s.id] === x.u ? " selected" : ""}>${x.ad}</option>`).join("")}</select></label>` : ""}
    <button class="satir" data-a="notac">${ik("kopya")}<span class="ad"><b>${K.not[s.id] ? "Notun" : "Not ekle"}</b><span>${K.not[s.id] ? e(K.not[s.id]) : "Kendine hatırlatma: hangi program, hangi saatte"}</span></span></button>
    ${K.ozel.some(x => x.id === s.id) ? `<button class="satir" data-a="ozelduzen">${ik("ayar")}<span class="ad"><b>Adını ve adresini değiştir</b><span>${e(s.url[0])}</span></span></button>`
      : `<button class="satir" data-a="adac">${ik("ayar")}<span class="ad"><b>Adını değiştir</b><span>${K.adlar[s.id] ? "Rehberdeki adı: " + e(K.adlar[s.id].asil) : "Listede ve kadranda senin yazdığın ad görünür"}</span></span></button>`}
    <button class="satir" data-a="logoac">${ik("radyo")}<span class="ad"><b>Logosunu değiştir</b><span>${K.logo[s.id] ? "Kendi seçtiğin logo" : "Logosu yoksa ya da yanlışsa"}</span></span></button>
    <button class="satir" data-a="paylasist">${ik("paylas")}<span class="ad"><b>Radyoyu paylaş</b><span>Adı ve yayın adresi</span></span></button>
    ${sesVar() ? `<button class="satir" data-a="sesac">${ik("ses")}<span class="ad"><b>Ses ayarı</b><span>${K.ses.g[s.id] ? "Bu radyo " + dbYaz(K.ses.g[s.id]) : "Bu radyonun sesi kısıksa yükselt"}</span></span></button>` : ""}
    ${K.ozel.some(x => x.id === s.id) ? `<button class="satir" data-a="ozelsil">${ik("kapat")}<span class="ad"><b>Eklediğim yayını sil</b></span></button>` : `<button class="satir" data-a="gizle">${ik("goz")}<span class="ad"><b>Bu radyoyu listede gösterme</b><span>Daha bölümünden geri getirebilirsin</span></span></button>`}`);
}
const sarkiDugme = s => `<div class="ikili uclu" style="margin:10px 0 12px"><button class="dugme" data-a="yt" data-m="${e(s)}">YouTube'da ara</button><button class="dugme hafif" data-a="sozler" data-m="${e(s)}">Sözlerini bul</button><button class="dugme hafif" data-a="kopya" data-m="${e(s)}">Kopyala</button></div>`;
const sarkiSade = m => duz(m).replace(/\s+/g, " ").trim(), begendiMi = m => K.begeni.some(x => sarkiSade(x.s) === sarkiSade(m));
const begenDugme = (m, ist) => { const f = begendiMi(m); return `<button class="simge${f ? " acik" : ""}" data-a="begen" data-m="${e(m)}" data-r="${e(ist)}" aria-pressed="${f}" aria-label="${e(m)} beğen">${ik("kalp", f)}</button>`; };
const sarkiSekmeler = () => `<div class="sekmeler">${[["son", "Son çalanlar"], ["gun", "Gün gün"], ["cok", "En çok"], ["begeni", "Beğeniler" + (K.begeni.length ? " (" + K.begeni.length + ")" : "")]].map(x => `<button data-a="sarkisekme" data-s="${x[0]}" aria-pressed="${(S.sarkiSekme || "son") === x[0]}">${x[1]}</button>`).join("")}</div>`;
function duyAc() {
  const d = duyListesi(), kay = S.pencere === "sarkilar" && $(".pencere") ? $(".pencere").scrollTop : 0;
  pencere("sarkilar", `<h2>Şarkılar</h2>${sarkiSekmeler()}${d.sarki.length ? `<div id="sarkiliste">${d.sarki.map((x, i) => `<div class="satir sarki"><i class="sira">${i + 1}</i><button class="ad" data-a="yt" data-m="${e(x.s)}"><b>${e(x.s)}</b><span>${x.n} kez çaldı</span></button>${begenDugme(x.s, "")}</div>`).join("")}</div>` : ""}
    ${d.sanatci.length ? `<div class="baslik"><h2>En çok duyduğun sanatçılar</h2></div>${d.sanatci.map((x, i) => `<div class="satir"><i class="sira">${i + 1}</i><span class="ad"><b>${e(x.ad)}</b><span>${x.kac === 1 ? "1 şarkı" : x.kac + " ayrı şarkı"}</span></span><span class="sagda">${x.n} kez</span></div>`).join("")}` : ""}
    ${d.sarki.length || d.sanatci.length ? `<p class="kucuk">Sen dinlerken çalanlar sayılır; şarkı adını göndermeyen radyolar sayılamaz.</p><div class="ikili" style="margin-top:12px"><button class="dugme hafif" data-a="duysil">Sayımı sıfırla</button></div>` : "<p>Henüz iki kez duyduğun şarkı yok. Şarkı adını gönderen radyoları dinledikçe burada birikir.</p>"}`);
  $(".pencere").scrollTop = kay;
}
function sarkilarAc() {
  const odak = document.activeElement && document.activeElement.id === "f_sarki";
  duyTopla(); sgTopla(); if (S.sarkiSekme === "cok") return duyAc(); if (S.sarkiSekme === "gun") return sgAc();
  const beg = S.sarkiSekme === "begeni", hepsi = beg ? K.begeni : (cozJ(yerel("sarkilar"), []) || []), q = duz((S.sarkiAra || "").trim()), l = q ? hepsi.filter(x => duz(x.s + " " + x.i).includes(q)) : hepsi, kay = S.pencere === "sarkilar" && $(".pencere") ? $(".pencere").scrollTop : 0;
  const bosYazi = beg ? "Beğendiğin şarkı yok. Çalan şarkının yanındaki kalbe dokun; burada kalır." : "Henüz şarkı yok. Şarkı adını gönderen radyolarda, ekran açıkken çalanlar buraya yazılır.";
  pencere("sarkilar", `<h2>Şarkılar</h2>${sarkiSekmeler()}${hepsi.length > 8 ? `<label class="kutu sarkiara">${ik("ara")}<input id="f_sarki" type="search" enterkeyhint="search" placeholder="Şarkı ya da radyo ara" value="${e(S.sarkiAra || "")}" autocomplete="off"></label>` : ""}
    <div id="sarkiliste">${l.length ? l.map(x => `<div class="satir sarki"><button class="ad" data-a="yt" data-m="${e(x.s)}"><b>${e(x.s)}</b><span>${e(x.i)} · ${new Date(x.z).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span></button>${begenDugme(x.s, x.i)}</div>`).join("") + `<p class="kucuk">Şarkıya dokununca YouTube'da aranır.</p><div class="ikili" style="margin-top:12px">${beg ? `<button class="dugme" data-a="begenipaylas">Listeyi paylaş</button>` : `<button class="dugme hafif" data-a="sarkisilsor">Listeyi temizle</button>`}</div>`
    : `<p>${q && hepsi.length ? "Bu aramaya uyan şarkı yok." : bosYazi}</p>`}</div>`);
  if (odak) { const k = $("#f_sarki"); if (k) { k.focus(); k.setSelectionRange(k.value.length, k.value.length); } }
  $(".pencere").scrollTop = kay;
}
// ---- favorileri taşıma: "TATLIRADYO1:" + base64(UTF-8 JSON). Gelen kod yabancı veridir: yalnız geçerli istasyon alanları alınır. ----
const KOD_BASI = "TATLIRADYO1:", TASI_BEGENI = 150;
function tasimaKodu() {
  // son öğe gruplar ve beğenilen şarkılar: adresi olmadığı için eski arayüzler onu istasyon saymayıp atlar
  const ek = { x: 1, g: K.grup.map(g => ({ a: g.ad, l: g.l.filter(favMi) })).filter(g => g.l.length), b: K.begeni.slice(0, TASI_BEGENI).map(x => [x.s, x.i, x.z]) };
  const j = JSON.stringify(K.fav.map(s => ({ i: s.id, a: s.ad, u: s.url, b: s.bit, l: s.logo, t: s.tur, e: s.ev })).concat(ek.g.length || ek.b.length ? [ek] : [])), b = new TextEncoder().encode(j);
  let r = ""; for (let i = 0; i < b.length; i += 4096) r += String.fromCharCode.apply(null, b.subarray(i, i + 4096));
  return KOD_BASI + btoa(r) + ".";          // nokta: ardından yazı gelirse koda karışmasın
}
/** Koddaki istasyonlar; kod bozuksa null. */
const tasimaCoz = m => { const r = tasimaOku(m); return r && r.l; };
/** Koddakiler: {l: istasyonlar, grup: [{ad, l: [kimlik]}], begeni: [{s, i, z}]}; kod bozuksa null. */
function tasimaOku(m) {
  const x = String(m || "").replace(/\s+/g, "").match(/TATLIRADYO1:([A-Za-z0-9+/]+=*)/); if (!x || x[1].length > 400000) return null;
  try {
    const h = atob(x[1]), b = new Uint8Array(h.length); for (let i = 0; i < h.length; i++) b[i] = h.charCodeAt(i);
    const l = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(b)); if (!Array.isArray(l)) return null;
    const web = u => typeof u === "string" && u.length < 600 && /^https?:\/\/[^\s"'<>]+$/i.test(u);
    const ek = l.find(s => s && typeof s === "object" && s.x === 1) || {}, dz = a => Array.isArray(a) ? a : [];
    const grup = dz(ek.g).filter(g => g && typeof g.a === "string" && g.a.trim()).slice(0, GRUP_KAC).map(g => ({ ad: g.a.replace(/\s+/g, " ").trim().slice(0, 24), l: dz(g.l).filter(x => typeof x === "string").slice(0, 300) }));
    const begeni = dz(ek.b).filter(x => Array.isArray(x) && typeof x[0] === "string" && x[0].trim()).slice(0, TASI_BEGENI).map(x => ({ s: x[0].slice(0, 200), i: String(x[1] || "").slice(0, 80), z: +x[2] || 0 }));
    return { grup, begeni, l: l.filter(s => s !== ek).slice(0, 300).map(s => s && typeof s === "object" ? { id: String(s.i || "").slice(0, 60), ad: adTemizle(String(s.a || "")).slice(0, 80), url: (Array.isArray(s.u) ? s.u : []).filter(web).slice(0, 6), bit: (Array.isArray(s.b) ? s.b : []).map(n => +n || 0).slice(0, 6),
      logo: web(s.l) ? s.l : "", tur: (Array.isArray(s.t) ? s.t : []).filter(t => TURLER.some(y => y[0] === t)), ev: web(s.e) ? s.e : "" } : null).filter(s => s && s.ad && /^[a-z0-9-]+$/i.test(s.id) && istasyonMu(s)) };
  } catch (y) { return null; }
}
const adetli = (f, g, b) => [f ? f + " radyo" : "", g ? g + " grup" : "", b ? b + " şarkı" : ""].filter(Boolean).join(", ");
const tasinacak = () => adetli(K.fav.length, K.grup.filter(g => g.l.some(favMi)).length, Math.min(K.begeni.length, TASI_BEGENI));
function tasiAc() {
  pencere("tasi", `<h2>Favorileri taşı</h2><p>${tasinacak() ? `Bu telefondakileri (${tasinacak()}) bir kod olarak gönder. ${K.begeni.length > TASI_BEGENI ? `${K.begeni.length} beğendiğin şarkının en yeni ${TASI_BEGENI} tanesi gider. ` : ""}Öbür telefonda mesajın tamamını kopyala, Tatlı Radyo'da bu sayfayı açıp aşağıya yapıştır. İki telefonda da uygulama güncel olsun.` : "Öbür telefondan gelen mesajın tamamını kopyalayıp aşağıya yapıştır."}</p>
    ${tasinacak() ? `<div class="ikili"><button class="dugme" data-a="tasigonder">Gönder</button><button class="dugme hafif" data-a="tasikopya">Kopyala</button></div>` : ""}
    <label class="alan" style="margin-top:16px">Gelen kod<textarea id="t_kod" rows="3" placeholder="Mesajı buraya yapıştır" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea></label>
    <div class="ikili"><button class="dugme" data-a="tasial">Bu telefona ekle</button></div>`);
}
/** Dışarıdan gelen {l: istasyonlar, grup, begeni} bu telefondakilere eklenir; hiçbir şey silinmez. once: geri almak için eski kayıt. */
function birlestir(r) {
  const l = r.l;
  const yeni = l.filter((s, i) => !favMi(s.id) && l.findIndex(y => y.id === s.id) === i);
  const once = JSON.stringify(K); let gn = 0, bn = 0, ga = 0, ba = 0; K.fav = K.fav.concat(yeni); for (const s of yeni) if (/^ozel-/.test(s.id) && !K.ozel.some(x => x.id === s.id)) K.ozel.push(s); K.gizli = K.gizli.filter(x => !yeni.some(s => s.id === x));
  for (const g of r.grup) {                       // aynı adlı grup varsa içindekiler birleşir
    const ids = g.l.filter((id, i) => favMi(id) && g.l.indexOf(id) === i), v = K.grup.find(x => duz(x.ad) === duz(g.ad)); if (!ids.length) continue;
    if (v) { const ek = ids.filter(id => !v.l.includes(id)); if (ek.length) { v.l.push(...ek); gn++; } } else if (K.grup.length >= GRUP_KAC) ga++; else { K.grup.push({ id: "g" + Date.now().toString(36) + "x" + gn, ad: g.ad, l: ids }); gn++; }
  }
  for (const x of r.begeni) if (!begendiMi(x.s)) { if (K.begeni.length < BEGENI_KAC) { K.begeni.push(x); bn++; } else ba++; }
  if (bn) K.begeni.sort((a, b) => b.z - a.z);
  const sigmayan = ga || ba ? `${adetli(0, ga, ba)} sığmadı (en çok ${[ga ? GRUP_KAC + " grup" : "", ba ? BEGENI_KAC + " şarkı" : ""].filter(Boolean).join(", ")})` : "";
  return { yeni, gn, bn, sigmayan, once };
}
/** K'yi eski haline döndürür (aynı nesne kalır; şu an çalan sıra değişmez). */
function kayitDon(m) { const o = kayitTemizle(cozJ(m, null)); for (const a of ["kuyruk", "sira", "ara", "acilmaz"]) delete o[a]; Object.assign(K, o); }
// ---- yedek (köprü 6): bütün kayıt tek dosyada; haftada bir kendiliğinden İndirilenler'e yazılır ------------------------------------------
const YEDEK_ARA = 7 * 864e5, yedekVar = () => typeof Y.yedekYaz === "function", yedekZaman = () => +yerel("yedekZaman") || 0;
function yedekMetni() {
  const k = { ...K }; for (const a of ["kuyruk", "sira", "ara", "acilmaz"]) delete k[a];
  return JSON.stringify({ tatliRadyo: 1, z: Date.now(), k, alarm: alarmVar() ? alarmOku().liste : [] });
}
function otoYedek() {
  if (!yedekVar() || !K.ayar.otoYedek || !(K.fav.length || K.ozel.length || K.begeni.length)) return;
  const g = Date.now() - yedekZaman(); if (g >= 0 && g < YEDEK_ARA) return;      // saat geri alındıysa da yeniden yazılır
  if (yerel("yedekYaz", yedekMetni(), true) === true && S.sekme === "daha" && !S.pencere) { const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; }
}
/** Yedek dosyası; değilse null. Yabancı veri sayılır: alanlar açılıştaki temizlikten geçer. */
function yedekOku(m) { const y = cozJ(String(m || "").replace(/^\uFEFF/, ""), null); return y && y.tatliRadyo === 1 && y.k && typeof y.k === "object" ? { z: +y.z || 0, k: kayitTemizle(y.k), alarm: (Array.isArray(y.alarm) ? y.alarm : []).filter(x => x && typeof x === "object" && istasyonMu(x.ist) && x.saat >= 0 && x.saat < 24 && x.dk >= 0 && x.dk < 60) } : null; }
window.dosyaGeldi = () => {
  const m = yerel("dosyaAl"); if (!m) return;
  const y = yedekOku(m), liste = y ? [] : listeCoz(m);
  if (liste.length) return aktarSor(liste);
  if (!y) return pencere("yedek", `<h2>Bu dosya yüklenemedi</h2><p>Tatlı Radyo yedeği değil ya da bozuk; içinde yayın adresi de bulunamadı. Yedek dosyalarının adı “TatliRadyo” ile başlar.</p>
    <div class="ikili"><button class="dugme hafif" data-a="kapat">Vazgeç</button><button class="dugme" data-a="dosyasec">Başka dosya seç</button></div>`);
  S.yedek = y; const n = [adetli(y.k.fav.length, y.k.grup.length, y.k.begeni.length), y.alarm.length ? y.alarm.length + " alarm" : ""].filter(Boolean).join(", ");
  pencere("yedek", `<h2>Yedek geri yüklensin mi?</h2><p>${y.z ? new Date(y.z).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) + " yedeği" : "Yedek"}${n ? ": " + e(n) : ""}. Bu telefondakiler silinmez, eksikler eklenir. Ayarlar yedekteki gibi olur, alarmlar kapalı gelir.</p>
    <div class="ikili"><button class="dugme hafif" data-a="kapat">Vazgeç</button><button class="dugme" data-a="yedekyukle">Geri yükle</button></div>`);
};
function yedekYukle(y) {
  const { yeni, gn, bn, once } = birlestir({ l: y.k.fav, grup: y.k.grup.map(g => ({ ad: g.ad, l: g.l })), begeni: y.k.begeni }), v = y.k; let an = 0;
  const alarmOnce = alarmVar() ? alarmOku().liste : [];
  for (const s of v.ozel) if (!K.ozel.some(x => x.id === s.id)) K.ozel.push(s);
  for (const id of v.gizli) if (!K.gizli.includes(id) && !favMi(id)) { K.gizli.push(id); if (v.gizAd && v.gizAd[id]) (K.gizAd = K.gizAd || {})[id] = v.gizAd[id]; }
  for (const s of v.son) if (K.son.length < SON_KAC && !K.son.some(x => x.id === s.id)) K.son.push(s);
  for (const a of ["adlar", "kalite"]) for (const id of Object.keys(v[a])) if (!K[a][id] && (a !== "adlar" || !favMi(id) || yeni.some(s => s.id === id))) K[a][id] = v[a][id];
  for (const a of ["not", "logo"]) for (const id of Object.keys(v[a])) if (!K[a][id]) K[a][id] = v[a][id];
  if (!K.dur.acik && v.dur.acik) K.dur = { ...v.dur };
  if (!K.nobet.liste.length) K.nobet = { ...v.nobet, surekli: false }; else for (const x of v.nobet.liste) if (K.nobet.liste.length < IZLE_KAC && !K.nobet.liste.some(o => o.i === x.i || esSade(o.s) === esSade(x.s) && esSade(o.k) === esSade(x.k))) K.nobet.liste.push(x);
  if (!K.karne.z) K.karne = v.karne; for (const i of Object.keys(v.gonder.kisi)) if (!K.gonder.kisi[i]) K.gonder.kisi[i] = v.gonder.kisi[i];
  for (const a of ["ad", "sarki", "sanatci", "link"]) if (!K.gonder[a]) K.gonder[a] = v.gonder[a]; if (K.gonder.konu === KONU && K.gonder.metin === METIN) { K.gonder.konu = v.gonder.konu; K.gonder.metin = v.gonder.metin; }
  for (const id of Object.keys(v.ses.g)) if (!K.ses.g[id]) K.ses.g[id] = v.ses.g[id];
  if (!K.ses.bas && !K.ses.tiz) { K.ses.bas = v.ses.bas; K.ses.tiz = v.ses.tiz; }
  for (const id of Object.keys(v.acilis)) if (!K.acilis[id] || K.acilis[id].n < v.acilis[id].n) K.acilis[id] = v.acilis[id];
  for (const a of Object.keys(v.duy.l)) if (!K.duy.l[a] || K.duy.l[a].n < v.duy.l[a].n) K.duy.l[a] = v.duy.l[a];
  { const g = new Set(K.sg.l.map(x => x[0] + "|" + x[1])), l = v.sg.l.filter(x => !g.has(x[0] + "|" + x[1])); if (l.length) K.sg.l = K.sg.l.concat(l).sort((a, b) => a[0] - b[0]).slice(-SG_KAC); if (!K.akis.l.length) K.akis = { acik: false, l: v.akis.l }; }
  for (const a of Object.keys(VARSAYILAN.ayar)) if (typeof v.ayar[a] === typeof VARSAYILAN.ayar[a]) K.ayar[a] = v.ayar[a];
  K.ayar.grup = ""; K.ayar.yeniGor = ARAYUZ; if (K.fav.length) K.ayar.kurulum = true;
  if (alarmVar() && y.alarm.length) {
    const l = alarmOnce.slice(); for (const x of y.alarm) if (l.length < 20 && !l.some(o => o.saat === x.saat && o.dk === x.dk && o.gunler === x.gunler)) { l.push({ ...x, id: "y" + Date.now().toString(36) + an, acik: false }); an++; }
    if (an && yerel("alarmKaydet", JSON.stringify(l)) !== true) an = 0;
  }
  const uygula = () => { for (const l of [K.fav, K.ozel, K.son]) for (const x of l) if (K.logo[x.id]) x.logo = K.logo[x.id].u; kaydet(); sesYolla(); durYolla(); tema(); yaziBoyu(); yerel("ekranAcik", !!K.ayar.ekran); kuyrukTazele(); ciz(); yuzGuncelle(); };
  kapat(); S.sekme = K.fav.length ? "fav" : S.sekme; uygula(); rehberYukle().then(() => { ciz(); yuzGuncelle(); });
  serit("Yedek geri yüklendi" + (yeni.length || gn || bn ? ": " + adetli(yeni.length, gn, bn) + " eklendi" : ""), "Geri al", () => { kayitDon(once); if (an) yerel("alarmKaydet", JSON.stringify(alarmOnce)); uygula(); });
}
function yedekSatirlari() {
  if (!yedekVar()) return ""; const z = yedekZaman();
  return `<div class="baslik"><h2>Yedek</h2></div>
    ${secenek("Haftada bir kendiliğinden yedekle", z ? "Son yedek: " + new Date(z).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + ". İndirilenler klasöründe" : "İndirilenler klasörüne yazılır, telefondan çıkmaz", "otoYedek", K.ayar.otoYedek)}
    <button class="satir" data-a="yedekal">${ik("indir")}<span class="ad"><b>Şimdi yedekle</b><span>Favoriler, gruplar, şarkılar, alarmlar ve ayarlar</span></span></button>
    <button class="satir" data-a="dosyasec">${ik("yenile")}<span class="ad"><b>Yedekten geri yükle</b><span>Telefon değişince ya da uygulama silinince</span></span></button>`;
}
function ekleAc() {
  pencere("ekle", `<h2>Kendi yayınını ekle</h2><p>Listede olmayan radyonun yayın adresini yaz. Hemen denenir; açılmazsa düzeltmen için sorarım.</p><label class="alan">Radyonun adı (boş bırakabilirsin)<input id="o_ad" maxlength="60" autocomplete="off"></label>
    <label class="alan">Yayın adresi<input id="o_url" type="url" inputmode="url" placeholder="https://…" autocomplete="off" autocapitalize="off"></label>
    <p class="kucuk" style="margin:0 16px 12px">Elinde bir liste dosyası (M3U, PLS) varsa <button class="bag" data-a="aktar">buradan al</button>.</p>
    <div class="ikili"><button class="dugme hafif" data-a="kapat">Vazgeç</button><button class="dugme" data-a="ozelkaydet">Ekle ve çal</button></div>`);
}

// ---- alarm ------------------------------------------------------------------------------------------------
const GUN = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const alarmVar = () => typeof Y.alarmKaydet === "function";
const alarmOku = () => { const a = cozJ(yerel("alarmlar"), {}) || {}; return { ...a, liste: Array.isArray(a.liste) ? a.liste : [] }; };
const iki = n => String(n).padStart(2, "0"), saatYaz = t => new Date(t).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
const gunYaz = g => !g ? "Bir kez" : g === 127 ? "Her gün" : g === 31 ? "Hafta içi" : g === 96 ? "Hafta sonu" : GUN.filter((x, i) => g >> i & 1).join(", ");
function kalanYaz(t) {
  const d = Math.max(1, Math.round((t - Date.now()) / 60000)), g = Math.floor(d / 1440), s = Math.floor(d % 1440 / 60), m = d % 60;
  return [g && g + " gün", s && s + " saat", !g && m && m + " dakika"].filter(Boolean).join(" ");
}
function alarmOzet() {
  const a = alarmOku(), n = a.erteleme || a.siradaki; if (!n) return "Sabah alarmı yerine sevdiğin radyo";
  const g = new Date(n.an), b = new Date(), y = new Date(b.getFullYear(), b.getMonth(), b.getDate() + 1);
  return (g.toDateString() === b.toDateString() ? "Bugün " : g.toDateString() === y.toDateString() ? "Yarın " : g.toLocaleDateString("tr-TR", { weekday: "long" }) + " ") + saatYaz(n.an) + " · " + kalanYaz(n.an) + " sonra";
}
function alarmlarAc() {
  const a = alarmOku(), uyari = (m, ne) => `<button class="satir dikkat" data-a="ayarac" data-n="${ne}">${ik("uyari")}<span class="ad"><b>${m[0]}</b><span>${m[1]}</span></span></button>`;
  const acik = a.liste.some(x => x.acik);
  pencere("alarmlar", `<h2>Radyoyla uyan</h2>
    ${acik && a.kesin === false ? uyari(["Alarm izni kapalı", "Dokun ve izin ver; yoksa alarm gecikebilir"], "kesin") : ""}
    ${acik && a.bildirim === false ? uyari(["Bildirim izni kapalı", "Dokun ve aç; yoksa Ertele ve Kapat düğmeleri görünmez"], "bildirim") : ""}
    ${acik && a.tamEkran === false ? uyari(["Kilit ekranında açılamıyor", "Dokun ve tam ekran bildirimine izin ver"], "tamEkran") : ""}
    ${acik && a.ses < 30 ? uyari([a.ses ? "Alarm sesi çok kısık" : "Alarm sesi kapalı", "Dokun ve telefonun alarm sesini yükselt"], "ses") : ""}
    ${a.erteleme ? `<div class="satir">${ik("saat")}<span class="ad"><b>${saatYaz(a.erteleme.an)} için ertelendi</b></span><button class="bag" data-a="ertiptal">İptal et</button></div>` : ""}
    ${a.liste.map((x, i) => `<div class="satir alarm${x.acik ? "" : " kapali"}"><button class="ad" data-a="alarmduzenle" data-i="${i}"><b class="buyuk">${iki(x.saat)}:${iki(x.dk)}</b><span>${e(gunYaz(x.gunler))} · ${e(x.ist.ad)}${x.atla > Date.now() ? " · sıradaki atlanacak" : ""}</span></button>
      <button role="switch" aria-checked="${!!x.acik}" aria-label="${iki(x.saat)}:${iki(x.dk)} alarmı" class="anahtarli" data-a="alarmac" data-i="${i}"><span class="anahtar"></span></button></div>`).join("") || "<p>Seçtiğin saatte radyo kendiliğinden açılır ve sesi yavaş yavaş yükselir. İnternet yoksa ya da radyo açılmazsa telefonun alarm sesi çalar.</p>"}
    <div class="ikili" style="margin-top:14px"><button class="dugme" data-a="alarmyeni">${ik("arti")}Alarm ekle</button></div>
    ${a.liste.length ? `<p class="kucuk">Telefon kapalıysa ya da yeniden açılıp kilidi hiç açılmadıysa alarm çalmaz. Xiaomi telefonda <button class="bag" data-a="ayarac" data-n="uygulama">uygulama ayarlarından</button> “Otomatik başlatma”yı ve “Kilit ekranında göster”i aç.</p>` : ""}`);
}
function alarmSecenek(ist) {
  const m = new Map(); for (const s of [ist, simdi(), ...K.fav, ...K.ozel]) if (s && !m.has(s.id)) m.set(s.id, s);
  if (!m.size) for (const x of gorunen(TR).slice(0, 12)) m.set(x.id, x);      // favorisi olmayan da alarm ve kayıt kurabilsin
  return [...m.values()];
}
function alarmForm(i, ilk) {
  const l = alarmOku().liste, a = l[i];
  if (!a && l.length >= 12) return serit("En çok 12 alarm kurulabilir");
  const r = alarmSecenek(a ? a.ist : ilk); if (!r.length) { kapat(); return serit("Önce bir radyoyu favorilere ekle"); }
  S.alarm = { i: a ? i : -1, id: a ? a.id : "a" + Date.now().toString(36), gunler: a ? a.gunler : 31, r };
  pencere("alarmform", `<h2>${a ? "Alarmı düzenle" : "Yeni alarm"}</h2>
    <label class="alan">Saat<input id="a_saat" type="time" class="saatkutu" value="${a ? iki(a.saat) + ":" + iki(a.dk) : "07:00"}"></label>
    <div class="alan">Günler<div class="gunler">${GUN.map((g, n) => `<button data-a="gun" data-g="${n}" aria-pressed="${!!(S.alarm.gunler >> n & 1)}">${g}</button>`).join("")}</div><span id="a_gun">${gunYaz(S.alarm.gunler)}</span></div>
    <label class="alan">Radyo<select id="a_ist">${r.map((s, n) => `<option value="${n}"${a && s.id === a.ist.id ? " selected" : ""}>${e(s.ad)}</option>`).join("")}</select></label>
    ${yeniVar() ? `<div class="ikili alanlar"><label class="alan">Erteleme<select id="a_ertele">${[5, 10, 15, 20, 30].map(x => `<option value="${x}"${(a && a.ertele || 10) === x ? " selected" : ""}>${x} dakika</option>`).join("")}</select></label>
      <label class="alan">Ses yükselsin<select id="a_yuksel">${[[10, "hemen"], [30, "yarım dakikada"], [120, "2 dakikada"], [300, "5 dakikada"], [600, "10 dakikada"]].map(x => `<option value="${x[0]}"${(a && a.yuksel || 30) === x[0] ? " selected" : ""}>${x[1]}</option>`).join("")}</select></label></div>` : ""}
    <div class="ikili"><button class="dugme hafif" data-a="alarmlar">Vazgeç</button><button class="dugme" data-a="alarmkaydet">Kaydet</button></div>
    ${a && a.gunler && a.acik && yeniVar() ? `<button class="satir" data-a="alarmatla" style="margin-top:12px">${ik("ileri", 1)}<span class="ad"><b>${a.atla > Date.now() ? "Atlamaktan vazgeç" : "Sıradakini atla"}</b><span>${a.atla > Date.now() ? new Date(a.atla).toLocaleDateString("tr-TR", { weekday: "long" }) + " çalmayacak" : new Date(alarmAn(a)).toLocaleDateString("tr-TR", { weekday: "long" }) + " çalmaz, sonra eskisi gibi sürer"}</span></span></button>` : ""}
    ${a ? `<button class="satir" data-a="alarmdene" style="margin-top:12px">${ik("cal", 1)}<span class="ad"><b>Şimdi dene</b><span>10 saniye sonra çalar; bu arada ekranı kapat</span></span></button>
    <button class="satir" data-a="alarmsil">${ik("sil")}<span class="ad"><b>Alarmı sil</b></span></button>` : ""}`);
}
function alarmYaz(l, bitince) {
  if (yerel("alarmKaydet", JSON.stringify(l)) !== true) return serit("Alarm kaydedilemedi");
  alarmlarAc(); if (S.sekme === "daha") ciz();
  const a = bitince && alarmOku().liste.find(x => x.id === bitince), n = a && a.acik && alarmAn(a);
  if (n) serit(kalanYaz(n) + " sonra çalacak");
}
/** Bir alarmın sonraki çalacağı an (yalnız yazı için; asıl hesabı Android yapar). */
function alarmAn(a) {
  const b = new Date();
  for (let i = 0; i < 16; i++) { const t = new Date(b.getFullYear(), b.getMonth(), b.getDate() + i, a.saat, a.dk); if (t > b && !(a.gunler && a.atla >= +t) && (!a.gunler || a.gunler >> (t.getDay() + 6) % 7 & 1)) return +t; }
  return 0;
}
function calanAc() {
  const s = simdi();
  pencere("calan", `<h2>Alarm çalıyor</h2><p>${e(D.ad || (s && s.ad) || "")}</p><div class="dikey"><button class="dugme" data-a="alarmdevam">Dinlemeye devam et</button>
    <button class="dugme hafif" data-a="alarmertele">${D.ertele || 10} dakika ertele</button><button class="dugme kirmizi" data-a="alarmkapat">Kapat</button></div>`);
}
Object.assign(ALARM_EYLEM, {
  alarmlar: alarmlarAc, alarmyeni: () => alarmForm(-1), alarmduzenle: d => alarmForm(+d.i), ayarac: d => { if (yerel("ayarAc", d.n) === false) serit("Bu ayar telefonda bulunamadı"); },
  gun: d => { S.alarm.gunler ^= 1 << d.g; document.querySelector(`[data-a=gun][data-g="${d.g}"]`).setAttribute("aria-pressed", !!(S.alarm.gunler >> d.g & 1)); $("#a_gun").textContent = gunYaz(S.alarm.gunler); },
  alarmac: d => { const l = alarmOku().liste, a = l[+d.i]; if (!a) return; a.acik = !a.acik; delete a.atla; alarmYaz(l, a.id); },
  alarmkaydet: () => {
    const m = /^(\d\d):(\d\d)/.exec($("#a_saat").value); if (!m) return serit("Saati seç");
    const s = S.alarm.r[+$("#a_ist").value], l = alarmOku().liste, ist = { ...sade(s), url: adresler(s, false) };
    const y = { id: S.alarm.id, saat: +m[1], dk: +m[2], gunler: S.alarm.gunler, acik: true, ist, ...($("#a_ertele") ? { ertele: +$("#a_ertele").value, yuksel: +$("#a_yuksel").value } : {}) };
    if (S.alarm.i >= 0 && l[S.alarm.i]) l[S.alarm.i] = y; else l.push(y);
    l.sort((a, b) => a.saat * 60 + a.dk - b.saat * 60 - b.dk); alarmYaz(l, y.id);
  },
  alarmatla: () => { const l = alarmOku().liste, a = l[S.alarm.i]; if (!a) return; if (a.atla > Date.now()) delete a.atla; else a.atla = alarmAn(a); alarmYaz(l, a.id); },
  alarmsil: () => { const l = alarmOku().liste, [x] = l.splice(S.alarm.i, 1); alarmYaz(l); serit("Alarm silindi", "Geri al", () => { if (x) { const y = alarmOku().liste; y.push(x); alarmYaz(y); } }); },
  alarmdene: () => { yerel("alarmErtele", S.alarm.id, 10); kapat(); serit("Ekranı kapat, 10 saniye sonra çalacak"); },
  ertiptal: () => { yerel("alarmErtele", "", 0); alarmlarAc(); },
  alarmdevam: () => { kapat(); yerel("komut", "alarmDevam"); }, alarmertele: () => { kapat(); yerel("komut", "alarmErtele"); serit((D.ertele || 10) + " dakika sonra yeniden çalacak"); }, alarmkapat: () => { kapat(); yerel("komut", "alarmKapat"); },
  dugmesec: () => pencere("dugme", `<h2>Ana ekrana düğme ekle</h2><button class="satir" data-a="dugmeekle" data-k="0">${ik("radyo")}<span class="ad"><b>Geniş</b><span>Radyo adı, önceki, çal/durdur, sonraki</span></span></button>
    <button class="satir" data-a="dugmeekle" data-k="1">${ik("cal", 1)}<span class="ad"><b>Küçük</b><span>Tek dokunuşla son radyoyu çal, bir daha dokununca durdur</span></span></button>
    ${yeniVar() ? `<button class="satir" data-a="dugmefav">${ik("kalp")}<span class="ad"><b>Favoriler</b><span>Altı favori radyon ve çal/durdur</span></span></button>` : ""}
    ${typeof Y.karoEkle === "function" ? `<button class="satir" data-a="karoekle">${ik("ayar")}<span class="ad"><b>Hızlı ayarlar düğmesi</b><span>Wi-Fi ve fener düğmelerinin yanında dursun</span></span></button>` : ""}`),
  karoekle: () => { if (yerel("karoEkle") === true) return kapat(); karoAnlat(); },
  dugmefav: () => { kapat(); favYolla(); if (yerel("dugmeFavEkle") !== true) serit("Ana ekranda boş yere uzun bas → Widget'lar → Tatlı Radyo"); },
  dugmeekle: d => { kapat(); if (yerel("dugmeEkle", d.k === "1") !== true) serit("Ana ekranda boş yere uzun bas → Widget'lar → Tatlı Radyo"); }
});

// ---- 1.4: kayıt, dinleme sayacı, kısayol, sesle arama, sürüş ekranı, gece saati ----------------------------
const yeniVar = () => typeof Y.kayitBasla === "function", sesAraVar = () => typeof Y.sesAra === "function";
const sureYaz = sn => { sn = Math.max(0, Math.floor(sn)); const s = Math.floor(sn / 3600), d = Math.floor(sn % 3600 / 60); return (s ? s + ":" + iki(d) : d) + ":" + iki(sn % 60); };
const uzunSure = sn => { const d = Math.round(sn / 60), s = Math.floor(d / 60); return s ? s + " saat" + (d % 60 ? " " + d % 60 + " dk" : "") : d + " dk"; };
const boyYaz = b => b >= 1e9 ? (b / 1e9).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " GB" : Math.round(b / 1e6) + " MB";
const kaliteler = s => { const say = {}; return s.url.map((u, i) => { const b = (s.bit || [])[i] || 0, a = b ? b + " kbps" : "Adres " + (i + 1); say[a] = (say[a] || 0) + 1; return { u, ad: say[a] > 1 ? a + " (" + say[a] + ")" : a }; }); };
let kayitZ = 0;
function kayitYaz() {
  const k = $("#y_kayit"), v = D.kayit; k.hidden = !v; clearTimeout(kayitZ); if (!v) return;
  const m = sureYaz((Date.now() - v.bas) / 1000); k.querySelector("span").textContent = m; k.setAttribute("aria-label", "Kaydediliyor, " + m); if ($("#k_sure")) $("#k_sure").textContent = m;
  kayitZ = setTimeout(kayitYaz, 1000);
}
const kayitSatir = l => { const y = kayitSuz(l); return y.length ? y.map(([x, i]) => `<div class="satir sarki"><button class="ad" data-a="kayitac" data-i="${i}"><b>${e(x.ad)}</b><span>${new Date(x.z).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${sureYaz(x.sn)} · ${boyYaz(x.b)}</span></button>
      <button class="simge" data-a="kayitpaylas" data-i="${i}" aria-label="Kaydı paylaş">${ik("paylas")}</button><button class="simge" data-a="kayitsil" data-i="${i}" aria-label="Kaydı sil">${ik("sil")}</button></div>`).join("") : "<p>Bu aramaya uyan kayıt yok.</p>"; };
function kayitlarAc() {
  const v = D.kayit, pl = planVar() ? planOku() : { liste: [] }, l = cozJ(yerel("kayitlar"), []) || [], s = simdi(), calan = s && D.durum === "caliyor" && !D.alarm, kay = S.pencere === "kayitlar" && $(".pencere") ? $(".pencere").scrollTop : 0; S.kayitL = l;
  pencere("kayitlar", `<h2>${v ? "Kaydediliyor" : "Yayını kaydet"}</h2>${v ? `<div class="kaysure"><i></i><b id="k_sure"></b></div><p class="orta">${e(v.ad)} · ${v.planli ? saatYaz(v.bitis) + " olunca biter. Kurulmuş kayıt: bu arada başka radyo dinleyebilir ya da uygulamayı kapatabilirsin." : "en geç " + saatYaz(v.bitis) + " biter. Radyoyu durdurursan ya da değiştirirsen kayıt da biter ve saklanır."}</p><div class="ikili"><button class="dugme kirmizi" data-a="kayitbitir">Bitir ve sakla</button></div>`
    : calan ? `<p>${e(s.ad)} ne kadar kaydedilsin? İstediğin an bitirebilirsin.</p><div class="dakikalar">${[[15, "15 dk"], [30, "30 dk"], [60, "1 saat"], [120, "2 saat"], [180, "3 saat"], [240, "4 saat"]].map(x => `<button data-a="kayitbas" data-d="${x[0]}">${x[1]}</button>`).join("")}</div><p>${yerel("sayacli") === true ? "Mobil verideysin: kayıt için ayrıca indirildiğinden internet iki kat gider. " : ""}Kayıt, dinlediğin kadar daha internet harcar. Kayıtlar kendi dinlemen içindir.</p>` : `<p>Kaydetmek için önce bir radyo çal, sonra bu sayfayı aç.</p>`}
    ${planVar() ? `<div class="baslik"><h2>İleri saate kayıt</h2></div>${pl.kesin === false && pl.liste.some(x => x.acik) ? `<button class="satir dikkat" data-a="ayarac" data-n="kesin">${ik("uyari")}<span class="ad"><b>Alarm izni kapalı</b><span>Dokun ve izin ver; yoksa kayıt başlamaz</span></span></button>` : ""}
      ${pl.liste.map((x, i) => `<div class="satir alarm${x.acik ? "" : " kapali"}"><button class="ad" data-a="planduzenle" data-i="${i}"><b>${e(x.ist.ad)}</b><span>${iki(x.saat)}:${iki(x.dk)}–${planBit(x)} · ${e(gunYaz(x.gunler))}</span></button>
      <button role="switch" aria-checked="${!!x.acik}" aria-label="${e(x.ist.ad)} kaydı" class="anahtarli" data-a="planac" data-i="${i}"><span class="anahtar"></span></button></div>`).join("") || `<p>Seçtiğin saatte yayını kendiliğinden kaydeder. Radyo çalmaz, uygulamanın açık olması gerekmez.</p>`}
      <div class="ikili" style="margin-top:12px"><button class="dugme hafif" data-a="planyeni">${ik("arti")}Kayıt kur</button></div>` : ""}
    ${l.length ? `<div class="baslik"><h2>Kayıtlarım</h2></div>${kayitUst(l)}<div id="kayitl">${kayitSatir(l)}</div><p class="kucuk">Kayda dokununca telefonun müzik uygulamasında açılır. Dosyalar Müzik › Tatlı Radyo klasöründe.</p>` : ""}`);
  $(".pencere").scrollTop = kay; kayitYaz();
}
// ---- ileri saate kayıt: yeni APK (1.5) ister -----------------------------------------------------------------
const planVar = () => typeof Y.kayitPlan === "function";
const planOku = () => { const o = cozJ(yerel("kayitPlan"), {}) || {}; return { ...o, liste: Array.isArray(o.liste) ? o.liste : [] }; };
const planBit = x => { const d = (x.saat * 60 + x.dk + x.sure) % 1440; return iki(Math.floor(d / 60)) + ":" + iki(d % 60); };
const planSureYaz = d => d < 60 ? d + " dakika" : d % 60 ? Math.floor(d / 60) + " saat " + d % 60 + " dakika" : d / 60 + " saat";
function planForm(i) {
  const l = planOku().liste, a = l[i];
  if (!a && l.length >= 12) return serit("En çok 12 kayıt kurulabilir");
  const r = alarmSecenek(a && a.ist); if (!r.length) { kapat(); return serit("Önce bir radyoyu favorilere ekle"); }
  S.alarm = { i: a ? i : -1, id: a ? a.id : "k" + Date.now().toString(36), gunler: a ? a.gunler : 0, r };
  pencere("planform", `<h2>${a ? "Kaydı düzenle" : "Kayıt kur"}</h2>
    <label class="alan">Radyo<select id="p_ist">${r.map((s, n) => `<option value="${n}"${a && s.id === a.ist.id ? " selected" : ""}>${e(s.ad)}</option>`).join("")}</select></label>
    <label class="alan">Başlama saati<input id="p_saat" type="time" class="saatkutu" value="${a ? iki(a.saat) + ":" + iki(a.dk) : iki((new Date().getHours() + 1) % 24) + ":00"}"></label>
    <label class="alan">Ne kadar<select id="p_sure">${[...new Set([15, 30, 45, 60, 90, 120, 180, 240, a ? a.sure : 60])].sort((x, y) => x - y).map(x => `<option value="${x}"${(a ? a.sure : 60) === x ? " selected" : ""}>${planSureYaz(x)}</option>`).join("")}</select></label>
    <div class="alan">Günler<div class="gunler">${GUN.map((g, n) => `<button data-a="gun" data-g="${n}" aria-pressed="${!!(S.alarm.gunler >> n & 1)}">${g}</button>`).join("")}</div><span id="a_gun">${gunYaz(S.alarm.gunler)}</span></div>
    <p class="kucuk">O saatte telefon açık ve internete bağlı olmalı. Bir saatlik kayıt genellikle 30–60 MB tutar. Xiaomi telefonda <button class="bag" data-a="ayarac" data-n="uygulama">uygulama ayarlarından</button> “Otomatik başlatma”yı aç.</p>
    <div class="ikili"><button class="dugme hafif" data-a="kayitlar">Vazgeç</button><button class="dugme" data-a="plankaydet">Kaydet</button></div>
    ${a ? `<button class="satir" data-a="plansil" style="margin-top:12px">${ik("sil")}<span class="ad"><b>Kurulmuş kaydı sil</b></span></button>` : ""}`);
}
function planYaz(l, id) {
  if (yerel("kayitPlanKaydet", JSON.stringify(l)) !== true) return serit("Kaydedilemedi");
  kayitlarAc(); const a = id && planOku().liste.find(x => x.id === id), n = a && a.acik && alarmAn(a); if (n) serit(kalanYaz(n) + " sonra kaydedilecek");
}
Object.assign(ALARM_EYLEM, {
  planyeni: () => planForm(-1), planduzenle: d => planForm(+d.i), planac: d => { const l = planOku().liste, a = l[+d.i]; if (!a) return; const c = !a.acik && l.find(x => x !== a && x.acik && planCakisir(x, a)); if (c) return serit("O saatte " + c.ist.ad + " kaydı kurulu; önce onu kapat"); a.acik = !a.acik; planYaz(l, a.id); },
  plankaydet: () => {
    const m = /^(\d\d):(\d\d)/.exec($("#p_saat").value); if (!m) return serit("Saati seç");
    const s = S.alarm.r[+$("#p_ist").value], l = planOku().liste, y = { id: S.alarm.id, saat: +m[1], dk: +m[2], gunler: S.alarm.gunler, sure: +$("#p_sure").value, acik: true, ist: { ...sade(s), url: adresler(s, false) } };
    const cak = l.find((x, i) => i !== S.alarm.i && x.acik && planCakisir(x, y)); if (cak) return serit("O saatte " + cak.ist.ad + " kaydı kurulu; aynı anda tek kayıt yapılabilir");
    if (S.alarm.i >= 0 && l[S.alarm.i]) l[S.alarm.i] = y; else l.push(y);
    l.sort((a, b) => a.saat * 60 + a.dk - b.saat * 60 - b.dk); planYaz(l, y.id);
  },
  plansil: () => { const l = planOku().liste, [x] = l.splice(S.alarm.i, 1); planYaz(l); serit("Silindi", "Geri al", () => { if (x) { const y = planOku().liste; if (y.some(q => q.acik && planCakisir(q, x))) x.acik = false; y.push(x); planYaz(y); } }); },
});
/** İki kurulmuş kaydın önümüzdeki iki haftada üst üste bindiği bir an var mı. */
function planCakisir(a, b) {
  const an = x => { const l = [], g = new Date(); for (let i = -1; i < 15; i++) { const t = new Date(g.getFullYear(), g.getMonth(), g.getDate() + i, x.saat, x.dk); if (x.gunler ? x.gunler >> (t.getDay() + 6) % 7 & 1 : t > g && !l.length) l.push(+t); } return l; };
  const y = an(b); return an(a).some(t => y.some(u => t < u + b.sure * 6e4 && u < t + a.sure * 6e4));
}
window.kayitSonuc = m => { if (m) return serit(m); serit("Kayıt başladı"); if (S.pencere === "kayitlar") kayitlarAc(); };
window.kayitBitti = m => { D = { ...D, kayit: null }; kayitYaz(); serit(m); if (S.pencere === "kayitlar") kayitlarAc(); else if (S.pencere === "bilgi") { S.bilgiIm = ""; bilgiTaze(); } };

function dinlemeAc() {
  const o = cozJ(yerel("dinleme"), {}) || {}, b = new Date(), gun = n => { const d = new Date(b.getFullYear(), b.getMonth(), b.getDate() - n); return d.getFullYear() + "-" + iki(d.getMonth() + 1) + "-" + iki(d.getDate()); };
  const top = l => { const t = { s: 0, m: 0, w: 0, i: {} }; for (const g of l) { const x = o[g]; if (!x) continue; t.s += +x.s || 0; t.m += +x.m || 0; t.w += +x.w || 0; for (const id of Object.keys(x.i || {})) { const y = t.i[id] || (t.i[id] = { ad: "", s: 0 }); y.ad = String(x.i[id][0]); y.s += +x.i[id][1] || 0; } } return t; };
  const ay = gun(0).slice(0, 8), bugun = top([gun(0)]), hafta = top([0, 1, 2, 3, 4, 5, 6].map(gun)), buay = top(Object.keys(o).filter(g => g.startsWith(ay))), l = Object.keys(buay.i).map(id => ({ id, ...buay.i[id] })).filter(x => x.s >= 60).sort((x, y) => y.s - x.s).slice(0, 10);
  pencere("dinleme", `<h2>İstatistik</h2>${Object.keys(o).length ? `<div class="kutular">${[["Bugün", bugun], ["Son 7 gün", hafta], ["Bu ay", buay]].map(x => `<div><span>${x[0]}</span><b>${uzunSure(x[1].s)}</b></div>`).join("")}</div>
    <div class="satir">${ik("dunya")}<span class="ad"><b>Bu ay yaklaşık ${boyYaz(buay.m)} mobil veri</b><span>Wi-Fi ile ${boyYaz(buay.w)}</span></span></div>${veriCubuk()}
    ${istatistikEk(o, gun)}
    ${l.length ? `<div class="baslik"><h2>Bu ay en çok dinlediklerin</h2></div>${l.map((x, i) => `<div class="satir"><i class="sira">${i + 1}</i><span class="ad"><b>${e(((K.adlar[x.id] || {}).ad) || x.ad)}</b></span><span class="sagda">${uzunSure(x.s)}</span></div>`).join("")}` : ""}
    ${istatistikBag()}
    <p class="kucuk">Yalnızca bu telefonda tutulur, son iki ay saklanır.</p><div class="ikili" style="margin-top:12px"><button class="dugme hafif" data-a="dinlemesil">Sıfırla</button><button class="dugme" data-a="ozetpaylas">Özeti paylaş</button></div>` : "<p>Henüz bir şey yok. Radyo çaldıkça burada birikir.</p>"}`);
}

/** Çalan şarkılar listesindeki yenileri sayar: liste 200'de kesilir, sayım kalır. Aynı şarkı 15 dakika içinde yeniden yazıldıysa (kopma, başka radyoya gidip dönme) bir kez sayılır. */
function duyTopla() {
  const l = cozJ(yerel("sarkilar"), []); if (!Array.isArray(l)) return; const d = K.duy; let en = d.z, n = 0;
  for (const x of l.slice().reverse()) { if (!x || typeof x.s !== "string" || !(+x.z > d.z)) continue; en = Math.max(en, +x.z); const p = sarkiBol(x.s); if (!p || duz(p[0]) === duz(x.i || "")) continue;
    const k = sarkiSade(p[0]) + " - " + sarkiSade(p[1]), o = d.l[k]; if (o && +x.z - o.z < DUY_TEKRAR) { o.z = +x.z; n++; continue; } d.l[k] = { s: x.s.slice(0, 200), n: (o ? o.n : 0) + 1, z: +x.z }; n++; }
  if (en === d.z) return; d.z = en; const a = Object.keys(d.l); if (a.length > DUY_KAC) for (const k of a.sort((x, y) => d.l[x].n - d.l[y].n || d.l[x].z - d.l[y].z).slice(0, a.length - DUY_KAC)) delete d.l[k];
  kaydet();
}
/** "Sanatçı - Şarkı" → [sanatçı, şarkı]; böyle yazılmamışsa (anons, program adı) null. */
const sarkiBol = m => { const x = /^\s*(.{2,}?)\s+[-–—]\s+(.{2,}?)\s*$/.exec(m); return x ? [x[1], x[2]] : null; };
/** {sarki: [{s, n}], sanatci: [{ad, n, kac}]} — en az iki kez duyulanlar, çoktan aza. */
function duyListesi() {
  const l = Object.values(K.duy.l), m = new Map(); for (const x of l) { const p = sarkiBol(x.s); if (!p) continue; const k = duz(p[0]), o = m.get(k) || { ad: p[0], n: 0, kac: 0 }; o.n += x.n; o.kac++; m.set(k, o); }
  return { sarki: l.filter(x => x.n > 1).sort((a, b) => b.n - a.n || b.z - a.z).slice(0, 30), sanatci: [...m.values()].filter(x => x.n > 1).sort((a, b) => b.n - a.n || a.ad.localeCompare(b.ad, "tr")).slice(0, 10) };
}
/** Bildirimdeki kalple beğenilen şarkıları listeye alır. */
function begeniTopla() {
  const l = cozJ(yerel("begeniAl"), []) || []; let n = 0;
  for (const x of Array.isArray(l) ? l : []) if (x && typeof x.s === "string" && x.s && !begendiMi(x.s)) { K.begeni.unshift({ s: x.s.slice(0, 200), i: String(x.i || "").slice(0, 80), z: +x.z || Date.now() }); n++; }
  if (n) { K.begeni = K.begeni.slice(0, BEGENI_KAC); kaydet(); if (S.pencere === "sarkilar") sarkilarAc(); else if (S.pencere === "bilgi") { S.bilgiIm = ""; bilgiTaze(); } else if (!S.pencere && S.sekme === "daha") ciz(); tamYaz(); }
}
window.begeniGeldi = begeniTopla;

/** Sesle söylenen radyoyu çalar; bulamazsa aramaya yazar. */
function soyle(l) {
  const a = (Array.isArray(l) ? l : [l]).filter(x => typeof x === "string" && x.trim()); if (!a.length) { if (simdi() && !caliyorMu()) calDugme(); return; }
  if (a.some(sesKomut)) return; a.forEach((x, i) => { a[i] = sozTemiz(x) || x; });
  for (const x of a) { const t = turdenListe(x); if (t) { const c = simdi(), i = caliyorMu() && c && t.l[0].id === c.id && t.l.length > 1 ? 1 : 0; cal(t.l, i); serit(t.ad + ": " + t.l[i].ad); return; } }
  for (const x of a) { const s = enUygun(x); if (s) { const i = TR.findIndex(y => y.id === s.id); if (i >= 0 && !favMi(s.id)) cal(TR, i); else cal([s], 0); serit(s.ad); return; } }
  if (S.tam) return serit(`“${a[0]}” bulunamadı`);
  kapat(); S.sekme = "tr"; S.il = S.tur = ""; S.ara = a[0]; ciz(); serit(`“${a[0]}” bulunamadı`);
}
window.sesGeldi = l => { if (l) soyle(l); else serit("Bu telefonda sesle arama yok"); S.mikC = 0; };
/** Ana ekrandaki radyo simgesi ya da "Tatlı Radyo'da … çal" komutu. İstek varsa true. */
function niyetIsle() {
  const o = cozJ(yerel("niyetAl"), null); if (!o || D.alarm) return false;
  if (o.ist) { const s = cozJ(o.ist, null); if (!istasyonMu(s) || !s.id || s.url.some(u => u.length > 1000)) return false; const v = [...K.fav, ...K.ozel, ...TR].find(x => x.id === s.id); if (caliyorMu() && D.id === s.id) return true; cal([v || sade(tipDuzelt(s))], 0); return true; }
  if (typeof o.ara !== "string") return false;
  let n = 0; const dene = () => { if (TR.length || ++n > 40) soyle(o.ara === "null" ? "" : o.ara); else setTimeout(dene, 150); }; dene(); return true;
}
window.niyetGeldi = () => { niyetIsle(); };

/** Tam ekran görünümler: "surus" (araba), "saat" (başucu) ve "harita" (dünya haritası, harita.js). */
function tamAc(ne) {
  kapat(); S.tam = ne; const t = $("#tam"); t.className = ne; t.hidden = false; if (ne === "harita") { haritaKur(t); return tamYaz(); } yerel("ekranAcik", true);
  if (ne === "saat") { yerel("renk", 0, false); yerel("parlaklik", 4); }
  t.innerHTML = ne === "saat" ? `<div class="kaydir"><b id="t_saat"></b><span id="t_gun"></span><span id="t_ad"></span><span id="t_alt"></span></div><div class="ikili"><button class="dugme" id="t_cal" data-a="cal"></button><button class="dugme" data-a="uyku">Uyku</button><button class="dugme" data-a="tamkapat">Çık</button></div>`
    : `<div class="ust"><span class="kim"><b id="t_ad"></b><span id="t_alt"></span></span>${sesAraVar() ? `<button class="yuvar" data-a="sesara" aria-label="Radyoyu sesle söyle">${ik("mikrofon")}</button>` : ""}<button class="yuvar" data-a="tamkapat" aria-label="Sürüş ekranını kapat">${ik("kapat")}</button></div>
      <div class="kareler"></div><div class="tuslar"><button class="tus" data-a="onceki" aria-label="Önceki radyo">${ik("geri", 1)}</button><button class="tus ana" id="t_cal" data-a="cal"></button><button class="tus" data-a="sonraki" aria-label="Sonraki radyo">${ik("ileri", 1)}</button>${araTus()}</div>`;
  S.tamIm = ""; tamYaz();
}
function tamKapat() { const s = S.tam; if (s === "harita") haritaKapat(); S.tam = ""; $("#tam").hidden = true; $("#tam").innerHTML = ""; yerel("ekranAcik", !!K.ayar.ekran); if (s === "saat") yerel("parlaklik", 0); tema(); }
function tamYaz() {
  if (!S.tam) return; const s = simdi(), calan = caliyorMu();
  $("#t_ad").textContent = s ? s.ad : "Bir radyo seç"; $("#t_alt").textContent = D.hata || D.parca || (D.durum === "caliyor" ? "Canlı yayın" : D.durum === "baglaniyor" ? "Bağlanıyor…" : "Durdu");
  if (S.tam === "harita") { $("#t_cal").innerHTML = ik(calan ? "dur" : "cal", 1); $("#t_cal").setAttribute("aria-label", calan ? "Durdur" : "Çal"); if (!D.durum || D.durum === "bos") $("#t_alt").textContent = "Dünya haritası"; return; }
  if (S.tam === "saat") {
    const b = new Date(), a = alarmVar() ? alarmOku() : {}, n = a.erteleme || a.siradaki;
    $("#t_saat").textContent = iki(b.getHours()) + ":" + iki(b.getMinutes());
    $("#t_gun").textContent = b.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" }) + (n && n.an > Date.now() && n.an - Date.now() < 864e5 ? " · alarm " + saatYaz(n.an) : "") + (D.uyku > Date.now() ? " · " + saatYaz(D.uyku) + " susacak" : "");
    if (!calan) $("#t_alt").textContent = D.hata || ""; $("#t_cal").textContent = calan ? "Durdur" : "Çal";
    $(".kaydir").style.transform = `translate(${b.getMinutes() % 5 * 4 - 8}px,${b.getMinutes() % 7 * 5 - 15}px)`; return;      // aynı noktalar sürekli yanmasın
  }
  const hep = (favListe().length ? favListe() : K.fav.length ? K.fav : gorunen(TR).slice(0, 8)), sy = surusSayfa(hep), l = sy.l, im = l.map(x => x.id).join() + "|" + S.surusS + "|" + (s && s.id) + "|" + calan;
  if (im !== S.tamIm) { S.tamIm = im; S.tamL = l; $(".kareler").innerHTML = l.map((x, i) => `<button data-a="tamcal" data-i="${i}" aria-pressed="${!!s && x.id === s.id && calan}">${e(x.ad)}</button>`).join("") + (sy.daha ? `<button class="tdaha" data-a="tamdaha" aria-label="Diğer favoriler, sayfa ${S.surusS + 1} / ${sy.daha}">Diğerleri<small>${S.surusS + 1} / ${sy.daha}</small></button>` : ""); $("#t_cal").innerHTML = ik(calan ? "dur" : "cal", 1); $("#t_cal").setAttribute("aria-label", calan ? "Durdur" : "Çal"); }
  araYaz();
}
Object.assign(ALARM_EYLEM, {
  kayitlar: () => kayitlarAc(), kayitbas: d => yerel("kayitBasla", +d.d), kayitbitir: () => { yerel("kayitBitir"); serit("Kayıt saklanıyor…"); },
  kayitac: d => { const x = S.kayitL[+d.i]; if (x && yerel("kayitAc", x.u) !== true) serit("Kaydı açacak müzik uygulaması bulunamadı"); }, kayitpaylas: d => { const x = S.kayitL[+d.i]; if (x && yerel("kayitPaylas", x.u) !== true) serit("Kayıt paylaşılamadı"); },
  kayitsil: d => { const x = S.kayitL[+d.i]; if (!x || !confirm(`${x.ad} kaydı telefondan silinsin mi? Geri alınamaz.`)) return; serit(yerel("kayitSil", x.u) === true ? "Kayıt silindi" : "Silinemedi; Müzik klasöründen silebilirsin"); kayitlarAc(); },
  dinleme: () => dinlemeAc(), dinlemesil: () => { if (!confirm("Dinleme süreleri sıfırlansın mı?")) return; yerel("dinlemeSil"); dinlemeAc(); },
  kisayol: () => { const s = simdi(); if (s && yerel("kisayolEkle", JSON.stringify({ ...sade(s), url: adresler(s, false) })) !== true) serit("Ana ekranın buna izin vermiyor"); },
  sesara: () => { S.mikC = caliyorMu() ? Date.now() : 0; yerel("sesAra"); }, surus: () => tamAc("surus"), harita: () => tamAc("harita"), kureyakin: d => { if (kure) { kure.dur(); kure.uc(kure.la, kure.lo, Math.max(YAKIN_EN, Math.min(YAKIN_COK, kure.z * d.k))); } }, kureev: () => { if (kure) kure.uc(39, 35, Math.max(5, Math.min(7, kure.z))); }, kurerastgele: () => rastgeleYer(), yeryenile: () => { if (S.harita.yer) yerSec(S.harita.yer); }, gecesaat: () => tamAc("saat"), tamkapat: () => tamKapat(),
  tamcal: d => { const s = S.tamL[+d.i]; if (!s) return; if (caliyorMu() && simdi() && simdi().id === s.id) return calDugme(); cal(S.tamL, +d.i); }
});
/** Yazı boyu: liste ve pencereler büyür, radyonun yüzü aynı kalır. */
function yaziBoyu() { const z = [1, 1.15, 1.3].includes(K.ayar.yazi) ? K.ayar.yazi : 1; document.documentElement.style.setProperty("--yazi-boyu", z); }

// ---- tema ------------------------------------------------------------------------------------------------
const gece = matchMedia("(prefers-color-scheme:dark)");
function tema() {
  const koyu = K.ayar.tema === "koyu" || K.ayar.tema === "oto" && gece.matches;
  document.documentElement.dataset.tema = koyu ? "koyu" : "acik";
  yerel("renk", 0x12323A, false);
}
gece.addEventListener("change", tema);

// ---- eylemler ------------------------------------------------------------------------------------------------
function favDegis(s) {
  const i = K.fav.findIndex(x => x.id === s.id);
  if (i >= 0) { const [x] = K.fav.splice(i, 1); serit(x.ad + " favorilerden çıktı", "Geri al", () => { if (!favMi(x.id)) K.fav.splice(i, 0, x); kaydet(); kuyrukTazele(); yuzGuncelle(); ciz(); }); }
  else { K.fav.push(sade(s)); serit(s.ad + " favorilere eklendi"); }
  kaydet(); kuyrukTazele(); yuzGuncelle();
  if (S.sekme === "fav") { if (favListe().length < 2) S.duzen = false; ciz(); }
  else for (const x of document.querySelectorAll(".ist")) if (x.dataset.id === s.id) { const f = favMi(s.id), b = x.querySelector(".simge"); b.classList.toggle("acik", f); b.setAttribute("aria-pressed", f); b.innerHTML = ik("kalp", f); }
}
function tasi(i, y) { const l = favListe(), a = l[i], b = l[i + y]; if (!a || !b) return; const ai = K.fav.indexOf(a), bi = K.fav.indexOf(b); K.fav[ai] = b; K.fav[bi] = a; kaydet(); kuyrukTazele(); const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; }
const A = {
  ...ALARM_EYLEM, ...EK_EYLEM, ...EK2_EYLEM, ...EK3_EYLEM, ...SARKI_EYLEM,
  sekme: d => { S.sekme = d.s; S.duzen = false; ciz(); },
  tur: d => { S.tur = S.tur === d.t ? "" : d.t; cipYaz(); listeCiz(); $("#ekran").scrollTop = 0; },
  calsatir: d => { const l = LISTE[d.k], s = l && l[+d.i]; if (!s) return; if (simdi() && simdi().id === s.id && D.durum === "caliyor") return bilgiAc(); cal(l, +d.i); },
  bant: d => { if (+d.i === K.sira && caliyorMu()) return; cal(K.kuyruk, +d.i); },
  fav: d => { const s = LISTE[d.k][+d.i]; if (s) favDegis(s); }, favsimdi: () => { if (simdi()) favDegis(simdi()); },
  grupsec: d => {
    const once = K.ayar.grup, s = simdi(); K.ayar.grup = d.id; S.duzen = false; kaydet(); const l = favListe();
    // çalan (ya da son çalan) radyo listede değilse yayın kesilmez: başta o durur, önceki/sonraki seçilen listeyi dolaşır
    if (s && l.length && (d.id || once) && !l.some(x => x.id === s.id)) { K.kuyruk = [sade(s), ...l.slice(0, 79).map(sade)]; K.sira = 0; kaydet(); yerel("kuyruk", paket()); bantCiz(); } else kuyrukTazele();
    const x = $(".gruplar") ? $(".gruplar").scrollLeft : 0; ciz(); if ($(".gruplar")) $(".gruplar").scrollLeft = x; },
  grupcal: () => { const l = favListe(); if (l.length) cal(l, 0); }, grupyeni: () => grupAc(""), grupduzen: () => grupAc(K.ayar.grup),
  gruptik: (d, el) => el.setAttribute("aria-pressed", el.getAttribute("aria-pressed") !== "true"),
  grupkaydet: () => {
    const ad = $("#o_grup").value.replace(/\s+/g, " ").trim().slice(0, 24), sec = [...document.querySelectorAll("[data-a=gruptik][aria-pressed=true]")].map(x => x.dataset.id), g = K.grup.find(x => x.id === S.grupId);
    if (!ad) return serit("Gruba bir ad yaz"); if (!sec.length) return serit("En az bir radyo seç"); if (K.grup.some(x => x !== g && duz(x.ad) === duz(ad))) return serit("Bu adda bir grup zaten var");
    if (g) { g.ad = ad; g.l = [...sec, ...g.l.filter(id => !favMi(id))]; } else { const y = { id: "g" + Date.now().toString(36), ad, l: sec }; K.grup.push(y); K.ayar.grup = y.id; }
    kaydet(); kapat(); kuyrukTazele(); ciz(); serit(g ? "Grup kaydedildi" : ad + " grubu eklendi"); },
  grupsil: () => { const i = K.grup.findIndex(x => x.id === S.grupId); if (i < 0) return; const [g] = K.grup.splice(i, 1); K.ayar.grup = ""; kaydet(); kapat(); kuyrukTazele(); ciz();
    serit(g.ad + " grubu silindi", "Geri al", () => { K.grup.splice(i, 0, g); K.ayar.grup = g.id; kaydet(); kuyrukTazele(); ciz(); }); },
  yukari: d => tasi(+d.i, -1), asagi: d => tasi(+d.i, 1), duzen: () => { S.duzen = !S.duzen; ciz(); },
  araver: araVer, cal: calDugme, onceki: () => gec(-1), sonraki: () => gec(1), bilgi: bilgiAc, uyku: () => { if (!caliyorMu()) return alarmVar() ? alarmlarAc() : serit("Önce bir radyo çal"); uykuAc(); },
  uykuuzat: () => { if (!caliyorMu()) return uykuBos(); const dk = Math.min(720, Math.max(0, Math.ceil((D.uyku - Date.now()) / 60000)) + 15); uykuYap(dk); uykuAc(); serit(`Radyo ${saatYaz(D.uyku)} gibi susacak`); },
  uykusaat: () => { if (!caliyorMu()) return uykuBos(); const m = /^(\d{1,2}):(\d{2})/.exec($("#u_saat").value); if (!m) return serit("Saati seç"); const h = new Date(); h.setHours(+m[1], +m[2], 0, 0); if (h <= Date.now()) h.setDate(h.getDate() + 1);
    const dk = Math.ceil((h - Date.now()) / 60000); if (dk > 720) return serit("En çok 12 saat sonrası seçilebilir"); uykuYap(dk); kapat(); serit(`Radyo ${m[1]}:${m[2]} gibi susacak`); },
  uykukur: d => { if (+d.d && !caliyorMu()) return uykuBos(); if (!+d.d) { geceKapa(); if (S.durKurulu) S.durAtla = S.durKurulu; } S.durKurulu = 0; uykuYap(+d.d); kapat(); serit(+d.d ? "Radyo " + (d.d < 60 ? d.d + " dakika" : d.d / 60 + " saat").replace(".", ",") + " sonra susacak" : "Zamanlayıcı kapandı"); },
  kapat, serit: () => { $("#serit").hidden = true; if (S.seritIs) S.seritIs(); },
  encok: enCokAc, encokcal: d => { const l = enCokAcilan().slice(0, 16), i = l.findIndex(s => s.id === d.id); if (i < 0) return; kapat(); cal(l, i); if (S.sekme === "daha") ciz(); },
  encoksil: () => { const o = K.acilis; K.acilis = {}; kaydet(); kapat(); if (S.sekme === "daha") ciz(); serit("Sayaç sıfırlandı", "Geri al", () => { K.acilis = o; kaydet(); if (S.sekme === "daha") ciz(); }); },
  cokabas: () => { const o = K.fav.slice();
    favSiraKoy(o.map((s, i) => [s, i]).sort((a, b) => acilisSay_(b[0].id) - acilisSay_(a[0].id) || a[1] - b[1]).map(x => x[0]), o); },
  rastgele: () => { const l = trListe(), s = simdi(), u = l.map((x, i) => i).filter(i => !acilmazMi(l[i].id) && !(s && s.id === l[i].id)); if (!u.length) return serit("Başka radyo yok");
    const i = u[Math.floor(Math.random() * u.length)]; cal(l, i); serit(l[i].ad); },
  suzgecsiz: () => { S.il = S.tur = ""; ciz(); },
  dunyadaara: () => { S.dunya = { ara: S.ara, ulke: "", tur: "", l: null, hata: "" }; S.sekme = "dunya"; ciz(); }, dunyayenile: () => dunyaAra(), dunyadaha: () => dunyaAra(true),
  dunyatur: d => { S.dunya.tur = S.dunya.tur === d.t ? "" : d.t; for (const b of document.querySelectorAll("[data-a=dunyatur]")) b.setAttribute("aria-pressed", b.dataset.t === S.dunya.tur); $("#ekran").scrollTop = 0; dunyaAra(); },
  sarkilar: () => { S.sarkiSekme = "son"; S.sarkiAra = ""; sarkilarAc(); }, sarkisekme: d => { S.sarkiSekme = d.s; $(".pencere").scrollTop = 0; sarkilarAc(); },
  begen: d => {
    const m = d.m, i = K.begeni.findIndex(x => sarkiSade(x.s) === sarkiSade(m)), ciz2 = () => { if (S.pencere === "sarkilar") sarkilarAc(); else if (S.pencere === "sgsarki") sgSarkiAc(S.sgZ, S.sgM); else if (S.pencere === "bilgi") bilgiAc(); else if (S.sekme === "daha") ciz(); };
    if (i >= 0) { const [x] = K.begeni.splice(i, 1); serit("Beğenilerden çıktı", "Geri al", () => { if (!begendiMi(x.s)) K.begeni.splice(i, 0, x); kaydet(); ciz2(); }); }
    else { K.begeni.unshift({ s: m.slice(0, 200), i: (d.r || "").slice(0, 80), z: Date.now() }); K.begeni = K.begeni.slice(0, BEGENI_KAC); serit("Beğendiklerine eklendi"); }
    tamYaz(); kaydet(); ciz2();
  },
  begenipaylas: () => yerel("paylas", "Radyoda beğendiğim şarkılar:\n" + K.begeni.map(x => "• " + x.s).join("\n")),
  sonsil: () => { const o = K.son, yaz = () => { kaydet(); if (S.pencere === "gecmis") gecmisAc(); listeKoru(); }; K.son = []; yaz(); serit("Son dinlenenler temizlendi", "Geri al", () => { K.son = o; yaz(); }); },
  yedekal: () => serit(yerel("yedekYaz", yedekMetni(), false) === true ? "Yedek İndirilenler klasörüne kaydedildi" : "Yedek yazılamadı, telefonda yer kalmamış olabilir"), dosyasec: () => { kapat(); yerel("dosyaSec"); },
  yedekyukle: () => { const y = S.yedek; S.yedek = null; if (y) yedekYukle(y); else kapat(); },
  tasiac: tasiAc, tasigonder: () => yerel("paylas", "Tatlı Radyo favorilerim. Tatlı Radyo › Daha › Favorileri başka telefona taşı sayfasına bu mesajı yapıştır:\n" + tasimaKodu()), tasikopya: () => { yerel("kopyala", tasimaKodu()); serit("Kod kopyalandı"); },
  tasial: () => {
    const r = tasimaOku($("#t_kod").value), l = r && r.l; if (!r || !(l.length || r.begeni.length)) return serit("Kod okunamadı. Mesajın tamamını kopyaladığından emin ol.");
    const { yeni, gn, bn, sigmayan, once } = birlestir(r);
    if (!yeni.length && !gn && !bn) { kapat(); return serit(sigmayan || "Koddakilerin hepsi bu telefonda zaten var"); }
    if (yeni.length || gn) K.ayar.grup = ""; kaydet(); if (yeni.length || gn) kuyrukTazele(); kapat(); S.sekme = yeni.length || gn ? "fav" : S.sekme; ciz(); yuzGuncelle(); serit(adetli(yeni.length, gn, bn) + " eklendi" + (sigmayan ? "; " + sigmayan : ""), "Geri al", () => { kayitDon(once); kaydet(); kuyrukTazele(); ciz(); yuzGuncelle(); });
  }, duysil: () => { if (!confirm("Şarkı sayımı sıfırlansın mı? Son çalanlar ve beğenilerin durur.")) return; K.duy.l = {}; kaydet(); sarkilarAc(); }, sarkisil: () => { yerel("sarkilariSil"); S.sarkiSekme = "son"; S.sarkiAra = ""; sarkilarAc(); serit("Son çalanlar silindi"); }, ekle: ekleAc,
  yt: d => { if (yerel("ac", "https://www.youtube.com/results?search_query=" + encodeURIComponent(d.m)) === false) serit("YouTube açılamadı"); },
  sozler: d => { if (yerel("ac", "https://www.google.com/search?q=" + encodeURIComponent(d.m + " şarkı sözleri")) === false) serit("Tarayıcı açılamadı"); },
  benzercal: d => { const s = simdi(), b = benzerler(s, 4), i = b.findIndex(x => x.id === d.id); if (i < 0) return; kapat(); cal([s, ...b], i + 1); },
  kopya: d => { yerel("kopyala", d.m); serit("Kopyalandı"); }, site: () => yerel("ac", simdi().ev),
  paylasist: () => yerel("paylas", paylasMetni(simdi())),
  gizle: () => { const s = simdi(); if (s) gizleYap(s); },
  adac: () => { const s = simdi(); if (!s) return; S.adId = s.id;
    pencere("ad", `<h2>Adını değiştir</h2><label class="alan">Radyonun adı<input id="o_yad" maxlength="60" autocomplete="off" value="${e(s.ad)}"></label>${K.adlar[s.id] ? `<button class="satir" data-a="adgeri">${ik("yenile")}<span class="ad"><b>Eski adına döndür</b><span>${e(K.adlar[s.id].asil)}</span></span></button>` : ""}
      <div class="ikili"><button class="dugme hafif" data-a="kapat">Vazgeç</button><button class="dugme" data-a="adkaydet">Kaydet</button></div>`); },
  adkaydet: () => { const ad = $("#o_yad").value.replace(/\s+/g, " ").trim().slice(0, 60); if (!ad) return serit("Bir ad yaz"); kapat(); adDegistir(S.adId, ad); serit("Adı değişti"); },
  adgeri: () => { kapat(); adDegistir(S.adId, ""); serit("Eski adına döndü"); },
  onerical: d => { const l = enCokAcilan().slice(0, 40), i = l.findIndex(s => s.id === d.id); if (i >= 0) cal(l, i); else if (K.acilis[d.id]) cal([K.acilis[d.id].s], 0); },
  ozelkaydet: ozelKaydet,
  ozelsil: () => ozelSil(simdi().id),
  ayar: d => { K.ayar[d.k] = !K.ayar[d.k]; kaydet(); if (d.k === "ekran") yerel("ekranAcik", K.ayar.ekran); document.querySelector(`[data-a=ayar][data-k=${d.k}]`).setAttribute("aria-checked", K.ayar[d.k]); },
  aracac: aracAc, aracizin: () => yerel("aracIzin"),
  aracsec: d => { const a = aracOku(), x = S.aracC[+d.i]; if (!x) return; const v = a.sec.some(c => c.a === x.a);
    aracYaz(v ? a.sec.filter(c => c.a !== x.a) : [...a.sec, { a: x.a, ad: x.ad }], a.ist); aracAc(); if (!v) serit(x.ad + " bağlanınca radyo başlayacak"); },
  sesac: sesAc, sessifir: () => { const o = K.ses; K.ses = { bas: 0, tiz: 0, g: {} }; sesYolla(); kaydet(); sesAc(); serit("Ses normale döndü", "Geri al", () => { K.ses = o; sesYolla(); kaydet(); if (S.pencere === "ses") sesAc(); }); },
  rehber: async () => { serit("Liste yenileniyor…"); const t = await rehberYukle(true); serit(t ? TR.length + " radyo hazır" : "Rehbere ulaşılamadı, eldeki liste duruyor"); if (S.sekme === "daha") ciz(); },
  kurizin: () => { if (yerel("kurmaIzniIste") !== true) serit("Ayar ekranı açılamadı"); },
  bak: () => { yerel("guncellemeBak"); serit("Bakılıyor…"); setTimeout(() => { if (S.sekme === "daha" && !S.pencere) ciz(); }, 4000); },
  yukle: () => yerel("yenidenYukle"), apkkur: () => { if (yerel("apkKur") === false) serit("Kurulum açılamadı"); }
};
document.addEventListener("click", ev => {
  if (ev.target.id === "perde") return S.pencere === "calan" ? undefined : kapat();
  const b = ev.target.closest("[data-a]"); if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset, b);
});
let araZ = 0;
document.addEventListener("input", ev => {
  if (ev.target.type === "range") return sesDegis(ev.target);
  if (ev.target.id === "f_ara") { S.ara = ev.target.value; clearTimeout(araZ); araZ = setTimeout(listeCiz, 120); }
  if (ev.target.id === "f_sarki") { S.sarkiAra = ev.target.value; clearTimeout(araZ); araZ = setTimeout(() => { if (S.pencere === "sarkilar") sarkilarAc(); }, 200); }
  if (ev.target.id === "f_dunya") { S.dunya.ara = ev.target.value; clearTimeout(araZ); araZ = setTimeout(dunyaAra, 600); }
});
document.addEventListener("change", ev => {
  if (ev.target.type === "range") return sesDegis(ev.target, true);
  if (ev.target.id === "f_arac") { const a = aracOku(); aracYaz(a.sec, S.aracR[+ev.target.value] || null); }
  if (ev.target.id === "f_kalite") { const s = simdi(); if (!s) return; if (ev.target.value) K.kalite[s.id] = ev.target.value; else delete K.kalite[s.id]; kaydet(); if (caliyorMu()) { yerel("cal", paket()); serit("Yayın değişiyor…"); } else yerel("kuyruk", paket()); }
  if (ev.target.id === "f_il") { S.il = ev.target.value; ilSecenek(); listeCiz(); $("#ekran").scrollTop = 0; }
  if (ev.target.id === "f_ulke") { ulkeSec(ev.target.value); ciz(); dunyaAra(); }
  if (ev.target.id === "f_aradk") { K.ayar.araDk = +ev.target.value || 3; kaydet(); }
  if (ev.target.id === "f_yazi") { K.ayar.yazi = +ev.target.value || 1; kaydet(); yaziBoyu(); }
  if (ev.target.classList.contains("f_gece")) { K.ayar.geceUyku = +ev.target.value || 0; delete K.ayar.geceKapali; kaydet();
    if (S.geceOto && D.uyku > Date.now()) { uykuYap(K.ayar.geceUyku, K.ayar.geceUyku > 0); serit(K.ayar.geceUyku ? `Radyo ${saatYaz(D.uyku)} gibi susacak` : "Zamanlayıcı kapandı"); }      // kendiliğinden kurulan, ayarla birlikte değişir
    else if (caliyorMu() && !D.alarm) geceUykusu();
    if (S.pencere === "uyku") uykuAc(); if (S.sekme === "daha") { const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; } }
  if (ev.target.id === "f_tema") { K.ayar.tema = ev.target.value; kaydet(); tema(); }
  if (ev.target.id === "f_sehir") { K.ayar.il = ILLER.includes(ev.target.value) ? ev.target.value : ""; kaydet(); }
  if (ev.target.id === "d_saat" || ev.target.id === "d_gun") { durDegis(); programAc(); if (S.sekme === "daha") { const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; } }
});
document.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target.tagName === "INPUT") { ev.target.blur(); if (ev.target.id === "o_url") (S.pencere === "ozelduzen" ? A.ozelduzenkaydet : A.ozelkaydet)(); } if (ev.key === "Escape") { if (S.pencere) kapat(); else if (S.tam) tamKapat(); } });
document.addEventListener("error", ev => { if (ev.target.tagName === "IMG") ev.target.remove(); }, true);     // açılmayan logo yerine baş harfler
addEventListener("resize", () => ortala(false));

window.geri = () => { if (S.pencere) { kapat(); return true; } if (S.tam) { tamKapat(); return true; } if (S.duzen) { S.duzen = false; ciz(); return true; } const ilk = K.fav.length ? "fav" : "tr"; if (S.sekme !== ilk) { S.sekme = ilk; ciz(); return true; } return false; };
window.ondeGeldi = () => { begeniTopla(); duyTopla(); sgTopla(); otoYedek(); const d = cozJ(yerel("durum"), null); if (d) window.durumGeldi(d); if (S.pencere === "alarmlar") alarmlarAc(); else if (S.pencere === "arac") aracAc(); else if (S.pencere === "kayitlar") kayitlarAc(); else if (["nobet", "gunluk"].includes(S.pencere)) S.pencere === "nobet" ? nobetAc() : gunlukAc(); else if (S.sekme === "daha" && !S.pencere) { const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; } rehberYukle(); sarkiOne(); };
/** İnen arayüze, uygulama görünmüyorken ve yarım iş yokken geçilir; radyo Android tarafında çaldığı için kesilmez. */
const sessizGec = () => { if (S.yeniArayuz && document.hidden && !S.pencere && !S.tam) yerel("yenidenYukle"); };
document.addEventListener("visibilitychange", sessizGec);
window.guncellemeHazir = () => { S.yeniArayuz = true; if (document.hidden) return sessizGec(); if (!S.pencere && document.activeElement.tagName !== "INPUT") { const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; } };
window.apkHazir = () => { if (!S.pencere && !S.tam && document.activeElement.tagName !== "INPUT") { const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; } };

// ---- açılış ---------------------------------------------------------------------------------------------------
{ // flex aralığı desteği yoksa kenar boşluğu kullan
  const d = document.createElement("div"); d.style.cssText = "display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden"; d.innerHTML = "<i></i><i></i>";
  document.body.appendChild(d); if (d.scrollHeight !== 1) document.documentElement.classList.add("araliksiz"); d.remove();
}
tema(); yaziBoyu(); yuzKur(); yerel("ekranAcik", !!K.ayar.ekran); yerel("parlaklik", 0);      // sayfa gece saatindeyken yeniden kurulduysa ekran kısık kalmasın
ciz(); bantCiz(); window.durumGeldi(D); favYolla(); begeniTopla(); duyTopla(); araYaz(); durYolla();
rehberYukle().then(() => { if (!K.kuyruk.length) bantCiz(); yuzGuncelle(); sarkiOne(); });
{ // yeni APK ekranın baştan açıldığını söyler; eskisinde "bos" (hiç çalınmadı) durumu yeter. Güncelleme için yeniden yüklenince başlamaz.
  const yeni = typeof Y.yeniAcilis === "function" ? yerel("yeniAcilis") === true : D.durum === "bos";
  window.dosyaGeldi(); setTimeout(otoYedek, 5000);
  if (!niyetIsle() && yeni && K.ayar.acCal && K.kuyruk.length && !D.alarm && !caliyorMu()) K.ara ? araDon() : cal(K.kuyruk, K.sira);
}
