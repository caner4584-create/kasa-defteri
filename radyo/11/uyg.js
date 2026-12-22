"use strict";
/* Tatlı Radyo — arayüz. Sesi Android'deki Calar servisi çalar (window.Yerel); burası liste, kadran ve ayarlar. */
const ARAYUZ = 11;
const Y = window.Yerel || {};
const yerel = (ad, ...a) => { try { return typeof Y[ad] === "function" ? Y[ad](...a) : undefined; } catch (x) { return undefined; } };
const $ = s => document.querySelector(s);
const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cozJ = (m, y) => { try { const v = JSON.parse(m); return v == null ? y : v; } catch (x) { return y; } };

const IKON = {
  araba: '<path d="M4 16.500v-4l2-5.500h12l2 5.500v4zM4 12.500h16M6 16.500V19M18 16.500V19"/><path d="M7.5 14.600h1M15.500 14.600h1"/>', ses: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15 9.500a3.600 3.600 0 0 1 0 5M17.500 7a7 7 0 0 1 0 10"/>',
  kalp: '<path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.5c0 6.2-8.5 11.1-8.5 11.100Z"/>', cal: '<path d="M7.5 4.600v14.800a.8.8 0 0 0 1.2.7l12-7.400a.8.8 0 0 0 0-1.400l-12-7.400a.8.8 0 0 0-1.2.7Z"/>',
  dur: '<path d="M7 4.500h3.400v15H7zM13.6 4.500H17v15h-3.400z"/>', ileri: '<path d="M5 5.500v13l9.5-6.500zM16 5.500h2.600v13H16z"/>', geri: '<path d="M19 5.500v13L9.5 12zM5.4 5.500H8v13H5.400z"/>',
  ay: '<path d="M20 14.500A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.500Z"/>', ara: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', radyo: '<path d="M4 9.500h16v10H4zM5 9 17 4"/><circle cx="9" cy="14.5" r="2.3"/><path d="M14.5 13h3M14.5 16h3"/>',
  dunya: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>', daha: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  saat: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.6 2M4 6.5 7 4M20 6.5 17 4"/>', ev: '<path d="M4 11.5 12 5l8 6.500M6.5 10v9h11v-9"/>', uyari: '<path d="M12 4 3 19.500h18zM12 10v4.500M12 17v.1"/>', sil: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7"/>',
  kapat: '<path d="m6 6 12 12M18 6 6 18"/>', yukari: '<path d="m6 15 6-6 6 6"/>', asagi: '<path d="m6 9 6 6 6-6"/>', arti: '<path d="M12 5v14M5 12h14"/>', nota: '<path d="M9 18V5.500l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  ayar: '<path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.300l1.4 1.400M16.3 16.300l1.4 1.400M6.3 17.700l1.4-1.400M16.3 7.700l1.4-1.4"/><circle cx="12" cy="12" r="4"/>', paylas: '<path d="M12 15V4M8 7.5 12 3.500l4 4M5 12v8h14v-8"/>',
  goz: '<path d="M3 3l18 18M10 5.700A9.6 9.6 0 0 1 12 5.500c6 0 9 6.5 9 6.500a15 15 0 0 1-2.6 3.500M6.3 7.300A15 15 0 0 0 3 12s3 6.5 9 6.500a9 9 0 0 0 4-.9"/>', kopya: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>', yenile: '<path d="M20 11a8 8 0 1 0-1.5 5.500M20 5v6h-6"/>'
};
const ik = (ad, dolu) => `<svg viewBox="0 0 24 24" aria-hidden="true"${dolu ? ' class="dolu"' : ""}>${IKON[ad]}</svg>`;

// ---- kayıt ---------------------------------------------------------------------------------
const SON_KAC = 15, BEGENI_KAC = 500, ACILMAZ_MS = 2 * 864e5;
const ACILIS_KAC = 80, ACILIS_ARA = 10 * 60000;                        // aynı radyo 10 dakika içinde yeniden açılırsa (kopma, durdur-çal) sayılmaz
const GRUP_KAC = 12;
const VARSAYILAN = { fav: [], ozel: [], gizli: [], son: [], begeni: [], acilmaz: {}, acilis: {}, adlar: {}, grup: [], kuyruk: [], sira: 0, ses: null, ayar: { tema: "oto", dusuk: true, ekran: false, geceUyku: 0, acCal: false } };
const SES_KAC = 200, dB = x => Math.max(-12, Math.min(12, Math.round(+x) || 0));
const istasyonMu = s => s && typeof s === "object" && typeof s.id === "string" && typeof s.ad === "string" && Array.isArray(s.url) && s.url.length && s.url.every(u => /^https?:\/\//i.test(u));
function kayitTemizle(k) {
  const v = { ...VARSAYILAN, ...(k && typeof k === "object" ? k : {}) };
  for (const a of ["fav", "ozel", "kuyruk", "son"]) v[a] = (Array.isArray(v[a]) ? v[a] : []).filter(istasyonMu);
  v.gizli = (Array.isArray(v.gizli) ? v.gizli : []).filter(x => typeof x === "string");
  v.son = v.son.slice(0, SON_KAC);
  { const a = v.acilmaz && typeof v.acilmaz === "object" ? v.acilmaz : {}, y = {}; for (const id of Object.keys(a)) if (+a[id] > Date.now() - ACILMAZ_MS) y[id] = +a[id]; v.acilmaz = y; }
  { // hangi radyo kaç kez açıldı: {id: {n: kaç kez, z: son, s: istasyon}}; en çok ACILIS_KAC radyo tutulur
    const a = v.acilis && typeof v.acilis === "object" ? v.acilis : {}, l = Object.keys(a).filter(id => a[id] && +a[id].n > 0 && istasyonMu(a[id].s) && a[id].s.id === id).sort((x, y) => (+a[y].z || 0) - (+a[x].z || 0)).slice(0, ACILIS_KAC);
    v.acilis = {}; for (const id of l) v.acilis[id] = { n: Math.floor(+a[id].n), z: +a[id].z || 0, s: a[id].s, ...(Array.isArray(a[id].d) && a[id].d.length === 4 ? { d: a[id].d.map(x => Math.max(0, Math.floor(+x) || 0)) } : {}) }; }
  { const a = v.adlar && typeof v.adlar === "object" ? v.adlar : {}, y = {}; for (const id of Object.keys(a)) if (a[id] && typeof a[id].ad === "string" && a[id].ad && typeof a[id].asil === "string") y[id] = { ad: a[id].ad.slice(0, 60), asil: a[id].asil.slice(0, 200) }; v.adlar = y; }      // senin verdiğin adlar: {id: {ad, asil}}
  v.begeni = (Array.isArray(v.begeni) ? v.begeni : []).filter(x => x && typeof x.s === "string" && x.s).slice(0, BEGENI_KAC).map(x => ({ s: x.s.slice(0, 200), i: String(x.i || "").slice(0, 80), z: +x.z || 0 }));
  v.grup = (Array.isArray(v.grup) ? v.grup : []).filter(g => g && typeof g.id === "string" && typeof g.ad === "string" && g.ad.trim() && Array.isArray(g.l)).slice(0, GRUP_KAC).map(g => ({ id: g.id, ad: g.ad.slice(0, 24), l: g.l.filter(x => typeof x === "string") }));      // favori grupları
  { const a = v.ses && typeof v.ses === "object" ? v.ses : {}, g = a.g && typeof a.g === "object" ? a.g : {}, y = {}; for (const id of Object.keys(g).slice(-SES_KAC)) if (dB(g[id])) y[id] = dB(g[id]); v.ses = { bas: dB(a.bas), tiz: dB(a.tiz), g: y }; }      // ses ayarı (dB): bas, tiz ve radyoya özel düzey
  v.ayar = { ...VARSAYILAN.ayar, ...(v.ayar && typeof v.ayar === "object" ? v.ayar : {}) };
  v.sira = Math.max(0, Math.min(+v.sira || 0, v.kuyruk.length - 1));
  return v;
}
const yerelDepo = { al: a => { try { return localStorage.getItem(a); } catch (x) { return null; } }, koy: (a, d) => { try { localStorage.setItem(a, d); } catch (x) {} } };
const K = kayitTemizle(cozJ(yerel("oku") || yerelDepo.al("kayit"), null));
const kaydet = () => { const j = JSON.stringify(K); if (yerel("yaz", j) !== true) yerelDepo.koy("kayit", j); };

let TR = [];                                                     // Türkiye rehberi
let D = cozJ(yerel("durum"), {}) || {};
const S = { sekme: K.fav.length ? "fav" : "tr", tur: "", il: "", ara: "", duzen: false, dunya: { ara: "", ulke: "DE", l: null, hata: "" } };
const sade = s => ({ id: s.id, ad: s.ad, url: s.url, bit: s.bit || [], logo: s.logo || "", tur: s.tur || [], ev: s.ev || "" });
const favMi = id => K.fav.some(x => x.id === id);
const simdi = () => K.kuyruk[K.sira];
const caliyorMu = () => D.durum === "caliyor" || D.durum === "baglaniyor";
/** Kullanıcının verdiği adları rehberden gelen listeye uygular (rehber yenilenince de korunur). */
function adUygula(l, tr) {
  const m = new Map(Object.keys(K.adlar).map(id => [id, K.adlar[id].ad])), var_ = new Set(l.map(s => s.id));
  // rehber aynı radyonun başka kopyasını öne alınca kimliği değişir: listede kimliği kalmayan ad, asıl adı aynı olan tek radyoya verilir
  if (tr) for (const id of Object.keys(K.adlar)) if (!var_.has(id)) { const a = anahtar(K.adlar[id].asil), y = l.filter(s => anahtar(s.ad) === a); if (y.length === 1 && !m.has(y[0].id)) m.set(y[0].id, K.adlar[id].ad); }
  return l.map(s => m.has(s.id) && s.ad !== m.get(s.id) ? { ...s, ad: m.get(s.id) } : s);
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
  const t = s && s.tur || []; if (!t.length) return [];
  return gorunen(TR).map((x, i) => { const o = (x.tur || []).filter(y => t.includes(y)).length; return { x, i, p: o / (t.length + (x.tur || []).length - o || 1) }; })
    .filter(y => y.p > 0 && y.x.id !== s.id && duz(y.x.ad) !== duz(s.ad) && !acilmazMi(y.x.id)).sort((a, b) => b.p - a.p || a.i - b.i).slice(0, kac).map(y => y.x);
}
const turAd = s => (s.tur || []).slice(0, 3).map(t => (TURLER.find(x => x[0] === t) || [])[1]).filter(Boolean).join(" · ");

// ---- rehber (radio-browser.info) --------------------------------------------------------------
const SUNUCULAR = ["de1", "fi1", "de2", "nl1", "at1"];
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
const paket = () => { const d = K.ayar.dusuk && yerel("sayacli") === true; return JSON.stringify({ sira: K.sira, liste: K.kuyruk.map(x => ({ id: x.id, ad: x.ad, logo: x.logo, url: urlSirala(x, d).map(u => u.u) })) }); };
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
function cal(liste, sira) {
  if (!liste[sira]) return;
  if (!caliyorMu()) S.elle = Date.now();                    // radyoyu kullanıcı açıyor (kopma, çağrı ya da ana ekran düğmesi değil)
  const f = favDizi(liste[sira].id); if (f && !(liste === K.kuyruk && f.l === K.fav && grupSimdi())) { liste = f.l; sira = f.i; }
  const b = Math.max(0, Math.min(sira - 30, liste.length - 80)), l = liste.slice(b, b + 80);
  const ayni = l.length === K.kuyruk.length && l.every((s, i) => s.id === K.kuyruk[i].id);
  K.kuyruk = l.map(sade); K.sira = sira - b; kaydet();
  const s = simdi(); if (!s) return;
  if (!K.son.length || K.son[0].id !== s.id) { K.son = [sade(s), ...K.son.filter(x => x.id !== s.id)].slice(0, SON_KAC); kaydet(); }
  yerel("cal", paket());
  D = { ...D, durum: "baglaniyor", hata: "", parca: "", id: s.id, ad: s.ad };
  if (!ayni) bantCiz();
  yuzGuncelle(true); secGuncelle();
  if (/^[0-9a-f-]{36}$/.test(s.id)) fetch(`https://${SUNUCULAR[sunucu]}.api.radio-browser.info/json/url/${s.id}`).catch(() => {});   // rehberin dinlenme sayacı
}
function calDugme() {
  if (caliyorMu()) { yerel("komut", "duraklat"); D = { ...D, durum: "durdu", parca: "" }; yuzGuncelle(); return; }
  if (simdi()) cal(K.kuyruk, K.sira);
  else if (K.fav.length) cal(favListe().length ? favListe() : K.fav, 0);
  else if (TR.length) cal(gorunen(TR), 0);
}
const gec = y => { if (K.kuyruk.length) cal(K.kuyruk, (K.sira + y + K.kuyruk.length) % K.kuyruk.length); };

window.durumGeldi = d => {
  if (!d || typeof d !== "object") return;
  const once = D; D = d;
  if (d.id && d.durum === "caliyor" && !d.alarm && K.acilmaz[d.id]) { delete K.acilmaz[d.id]; kaydet(); acilmazIsaret(); }
  if (d.id && d.durum === "hata" && /yanıt vermiyor/.test(d.hata || "") && !(once.durum === "hata" && once.id === d.id)) {
    K.acilmaz[d.id] = Date.now(); kaydet(); acilmazIsaret();
    const s = K.kuyruk.find(x => x.id === d.id), b = benzerler(s, 1)[0]; if (b && once.durum === "baglaniyor") serit(`${s.ad} şu an açılmıyor`, b.ad + " çal", () => cal([b, s], 0));
  }
  if (once.durum === "caliyor" && once.id) sonCalma[once.id] = Date.now();                  // kopma ve yeniden bağlanma yeni açılış sayılmasın
  if (d.id && d.durum === "caliyor" && !d.alarm && !(once.durum === "caliyor" && once.id === d.id)) acilisSay(d.id);
  if (once.alarm && !d.alarm && (d.durum === "caliyor" || d.durum === "baglaniyor")) geceKapa();                          // alarmdan sonra dinlemeye devam: gece uykusu kurulmasın
  else if (d.id && d.durum === "caliyor" && !d.alarm && S.elle) { const yeni = Date.now() - S.elle < 60000; S.elle = 0; if (yeni) geceUykusu(); }
  if (d.alarm) { if (S.pencere !== "calan") calanAc(); } else if (S.pencere === "calan") kapat();
  if (d.id && !K.kuyruk.some(x => x.id === d.id)) {                 // alarmın radyosu sırada yoktu: Android başa ekledi
    const s = [...alarmOku().liste.map(a => a.ist), ...(aracVar() ? [aracOku().ist] : []).filter(Boolean), ...K.fav, ...K.ozel, ...TR].find(x => x.id === d.id);
    if (s) { K.kuyruk = [sade(s), ...K.kuyruk]; K.sira = 0; kaydet(); bantCiz(); yuzGuncelle(true); secGuncelle(); bilgiTaze(); return; }
  }
  if (d.id && (!simdi() || simdi().id !== d.id)) {                  // kulaklık ya da bildirimden değiştirildi
    const i = K.kuyruk.findIndex(x => x.id === d.id);
    if (i >= 0) { K.sira = i; kaydet(); yuzGuncelle(true); secGuncelle(); bilgiTaze(); return; }
  }
  yuzGuncelle(); if (S.pencere === "sarkilar") sarkilarAc();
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
    <button class="yuvar" id="y_uyku" data-a="uyku" aria-label="Uyku zamanlayıcı">${ik("ay")}<small></small></button>
    <button class="yuvar kalp" id="y_kalp" data-a="favsimdi"></button></div>
    <div id="kadran"><div id="bant" aria-label="İstasyon kadranı"></div><div id="ibre"></div></div>
    <div class="tuslar"><button class="tus" data-a="onceki" aria-label="Önceki istasyon">${ik("geri", 1)}</button>
    <button class="tus ana" id="y_cal" data-a="cal"></button>
    <button class="tus" data-a="sonraki" aria-label="Sonraki istasyon">${ik("ileri", 1)}</button></div>`;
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
  alt.className = hata ? "hata" : D.parca ? "parca" : "";
  alt.textContent = hata || D.parca || (d === "caliyor" ? "Canlı yayın" : d === "baglaniyor" ? "Bağlanıyor…" : s ? (turAd(s) || "Çalmak için dokun") : "Listeden bir radyo seç");
  $("#y_cal").innerHTML = ik(caliyorMu() ? "dur" : "cal", 1); $("#y_cal").setAttribute("aria-label", caliyorMu() ? "Durdur" : "Çal");
  const f = s && favMi(s.id), k = $("#y_kalp");
  k.classList.toggle("acik", !!f); k.innerHTML = ik("kalp", f); k.setAttribute("aria-label", f ? "Favorilerden çıkar" : "Favorilere ekle");
  { const o = document.querySelector(".oneri"); if (o) o.hidden = caliyorMu(); }
  uykuYaz(); if (kaydir) ortala(true);
}
function uykuYaz() {
  const kalan = D.uyku > Date.now() ? Math.ceil((D.uyku - Date.now()) / 60000) : 0, u = $("#y_uyku");
  u.classList.toggle("acik", kalan > 0); u.querySelector("small").textContent = kalan ? kalan + " dk" : "";
}
setInterval(uykuYaz, 15000);

// ---- liste ------------------------------------------------------------------------------------------
const gorunen = l => l.filter(s => !K.gizli.includes(s.id));
function satir(s, i, kaynak) {
  const f = favMi(s.id), sec = simdi() && simdi().id === s.id && D.durum && D.durum !== "bos";
  const kbps = Math.max(0, ...(s.bit || [0])), alt = [turAd(s), s.ulke, kbps ? kbps + " kbps" : ""].filter(Boolean).join(" · ") || "Canlı yayın";
  const sag = S.duzen && kaynak === "fav"
    ? `<button class="simge" data-a="yukari" data-i="${i}" aria-label="${e(s.ad)} yukarı">${ik("yukari")}</button><button class="simge" data-a="asagi" data-i="${i}" aria-label="${e(s.ad)} aşağı">${ik("asagi")}</button>`
    : `<button class="simge${f ? " acik" : ""}" data-a="fav" data-k="${kaynak}" data-i="${i}" aria-pressed="${f}" aria-label="${e(s.ad)} favori">${ik("kalp", f)}</button>`;
  return `<div class="ist${sec ? " sec" : ""}${acilmazMi(s.id) ? " acilmaz" : ""}" data-id="${e(s.id)}"><button class="cal" data-a="calsatir" data-k="${kaynak}" data-i="${i}"><span class="logo">${e(bas(s.ad))}${s.logo ? `<img src="${e(s.logo)}" loading="lazy" alt="" referrerpolicy="no-referrer">` : ""}</span>
    <span class="ad"><b>${e(s.ad)}</b><span><em>Son denemede açılmadı · </em>${e(alt)}</span></span></button>${sag}</div>`;
}
const ALARM_EYLEM = {};
const LISTE = {};                                                 // ekrandaki listeler: satır düğmeleri buradan bulur
const satirlar = (l, k) => { LISTE[k] = l; return l.map((s, i) => satir(s, i, k)).join(""); };

function trListe() {
  const a = duz(S.ara.trim());
  let l = gorunen([...K.ozel, ...TR]);
  if (S.il) l = l.filter(s => s.il === S.il);
  if (S.tur) l = l.filter(s => (s.tur || []).includes(S.tur));
  if (a) l = l.filter(s => duz(s.ad + " " + turAd(s) + (K.adlar[s.id] ? " " + K.adlar[s.id].asil : "")).includes(a));
  return l;
}
/** Şehir seçimi: listede radyosu olan iller, kaç radyo olduğuyla. */
function ilSecenek() {
  const k = $("#f_il"); if (!k) return; const m = new Map(); for (const s of gorunen(TR)) if (s.il) m.set(s.il, (m.get(s.il) || 0) + 1);
  if (S.il && !m.has(S.il)) S.il = "";
  k.innerHTML = `<option value="">Bütün şehirler</option>` + [...m].sort((a, b) => a[0].localeCompare(b[0], "tr")).map(([i, n]) => `<option value="${e(i)}"${i === S.il ? " selected" : ""}>${e(i)} (${n})</option>`).join("");
  k.parentNode.hidden = !m.size; k.parentNode.classList.toggle("secili", !!S.il);
}
function listeCiz() {
  const k = $("#liste"); if (!k) return;
  if (S.sekme === "tr") {
    const l = trListe();
    k.innerHTML = l.length ? (l.length > 2 && !S.ara.trim() ? `<div class="baslik"><h2>${S.il ? e(S.il) + ": " : ""}${l.length} radyo</h2><button class="bag" data-a="rastgele">Rastgele çal</button></div>` : "") + satirlar(l, "tr") : TR.length ? `<div class="bos"><b>Bulunamadı</b>${S.ara && (S.il || S.tur) ? `“${e(S.ara)}”, seçtiğin ${S.il ? "şehirde" + (S.tur ? " ve türde" : "") : "türde"} yok.<br><button class="dugme" data-a="suzgecsiz">Bütün Türkiye'de ara</button>` : S.ara ? `“${e(S.ara)}” adıyla Türkiye listesinde radyo yok.<br><button class="dugme" data-a="dunyadaara">Bütün dünyada ara</button>` : S.il ? `${e(S.il)} için bu türde radyo yok. Üstten türü “Hepsi” yap ya da şehri değiştir.` : "Bu türde radyo yok."}</div>` : `<div class="bos">Liste yükleniyor…</div>`;
  } else if (S.sekme === "dunya") {
    const d = S.dunya;
    k.innerHTML = d.hata ? `<div class="bos"><b>Rehbere ulaşılamadı</b>${e(d.hata)}<br><button class="dugme" data-a="dunyayenile">Yeniden dene</button></div>`
      : !d.l ? `<div class="bos">Aranıyor…</div>` : d.l.length ? satirlar(gorunen(d.l), "dunya") : `<div class="bos"><b>Bulunamadı</b>Adı daha kısa yazmayı ya da ülkeyi “Bütün dünya” yapmayı dene.</div>`;
  }
}
const ULKE = "DE AZ US GB FR NL AT BE CH IT ES PT GR BG RO RU UA GE IR IQ SY SA AE EG MA TN IN PK JP KR BR AR MX CA AU SE NO DK FI PL CZ HU RS BA AL MK CY KZ UZ TM IE".split(" ");
const ulkeAd = k => { try { return new Intl.DisplayNames("tr", { type: "region" }).of(k); } catch (x) { return k; } };
let dunyaNo = 0;
async function dunyaAra() {
  const d = S.dunya, n = ++dunyaNo; d.l = null; d.hata = ""; listeCiz();
  const p = new URLSearchParams({ hidebroken: "true", order: "clickcount", reverse: "true", limit: "150" });
  if (d.ara.trim()) p.set("name", d.ara.trim()); if (d.ulke) p.set("countrycode", d.ulke);
  try {
    const ham = await api("stations/search?" + p); if (n !== dunyaNo) return;
    const u = new Map(ham.map(x => [x.stationuuid, x.countrycode]));
    d.l = adUygula(derle(ham)).map(s => ({ ...s, ulke: !d.ulke && u.get(s.id) ? ulkeAd(u.get(s.id)) : "" }));
  } catch (x) { if (n !== dunyaNo) return; d.hata = "İnternet bağlantısını kontrol et."; }
  listeCiz();
}

function ciz() {
  const E = $("#ekran"); let h = ust();
  if (S.sekme === "fav") {
    const g = grupSimdi(), fl = favListe(), on = S.duzen || g ? null : saatOnerisi();
    if (on) h += `<button class="oneri" data-a="onerical" data-id="${e(on.s.id)}"${caliyorMu() ? " hidden" : ""}>${ik("cal", 1)}<span class="ad"><b>${e(on.s.ad)}</b><span>${DILIM[on.g]} en çok bunu açıyorsun</span></span></button>`;
    if (K.fav.length > 2 || K.grup.length) h += `<div class="turler gruplar"><button data-a="grupsec" data-id="" aria-pressed="${!g}">Hepsi</button>${K.grup.map(x => `<button data-a="grupsec" data-id="${e(x.id)}" aria-pressed="${g === x}">${e(x.ad)}</button>`).join("")}${K.grup.length < GRUP_KAC && K.fav.length ? `<button data-a="grupyeni">+ Grup</button>` : ""}</div>`;
    h += g && !fl.length ? `<div class="baslik"><h2>${e(g.ad)}</h2><button class="bag" data-a="grupduzen">Düzenle</button></div><div class="bos">Bu gruptaki radyolar artık favorilerinde değil.</div>`
      : K.fav.length ? `<div class="baslik"><h2>${g ? e(g.ad) : "Favoriler"}</h2>${g && !S.duzen ? `<button class="bag" data-a="grupcal">Çal</button><button class="bag" data-a="grupduzen">Düzenle</button>` : ""}${fl.length > 1 ? `<button class="bag" data-a="duzen">${S.duzen ? "Bitti" : "Sırala"}</button>` : ""}</div>${S.duzen ? `<div class="oto"><button class="dugme hafif" data-a="cokabas">En çok açtıklarımı başa al</button></div>` : ""}${satirlar(fl, "fav")}`
      : `<div class="bos"><b>Favori radyon yok</b>Bir radyonun yanındaki kalbe dokun. Favoriler yukarıdaki kadrana dizilir; kaydırarak radyo değiştirirsin.<br><button class="dugme" data-a="sekme" data-s="tr">Türkiye radyoları</button></div>`;
    const son = S.duzen || g ? [] : gorunen(K.son).filter(x => !favMi(x.id)).slice(0, 6);
    if (son.length) h += `<div class="baslik"><h2>Son dinlenenler</h2><button class="bag" data-a="sonsil">Temizle</button></div>${satirlar(son, "son")}`;
  } else if (S.sekme === "tr") {
    h += `<div class="arac"><label class="kutu">${ik("ara")}<input id="f_ara" type="search" enterkeyhint="search" placeholder="Radyo ara" value="${e(S.ara)}" autocomplete="off"></label>
      <div class="turler">${[["", "Hepsi"], ...TURLER].map(t => `<button data-a="tur" data-t="${t[0]}" aria-pressed="${S.tur === t[0]}">${t[1]}</button>`).join("")}</div>
      <label class="kutu il" hidden>${ik("ev")}<select id="f_il" aria-label="Şehir"></select></label></div><div id="liste"></div>`;
  } else if (S.sekme === "dunya") {
    const l = ULKE.map(k => [k, ulkeAd(k)]).sort((a, b) => a[1].localeCompare(b[1], "tr"));
    h += `<div class="arac"><label class="kutu">${ik("ara")}<input id="f_dunya" type="search" enterkeyhint="search" placeholder="Radyo adı" value="${e(S.dunya.ara)}" autocomplete="off"></label>
      <label class="kutu" style="margin-top:8px">${ik("dunya")}<select id="f_ulke" aria-label="Ülke" style="flex:1;border:0;background:none;height:100%;outline:0;min-width:0"><option value="">Bütün dünya</option>${l.map(x => `<option value="${x[0]}"${x[0] === S.dunya.ulke ? " selected" : ""}>${e(x[1])}</option>`).join("")}</select></label></div><div id="liste"></div>`;
  } else h += dahaEkrani();
  E.innerHTML = h; E.scrollTop = 0; ilSecenek();
  $("#alt").innerHTML = [["fav", "Favoriler", "kalp"], ["tr", "Türkiye", "radyo"], ["dunya", "Dünya", "dunya"], ["daha", "Daha", "daha"]]
    .map(x => `<button data-a="sekme" data-s="${x[0]}"${S.sekme === x[0] ? ' aria-current="page"' : ""}>${ik(x[2])}${x[1]}</button>`).join("");
  if (S.sekme === "dunya" && !S.dunya.l) dunyaAra(); else listeCiz();
}
function ust() {
  const a = yerel("apkBekleyen");
  if (a) return `<button class="uyari" data-a="apkkur">${ik("yenile")}Yeni sürüm hazır (${e(a)}) · kurmak için dokun</button>`;
  return S.yeniArayuz ? `<button class="uyari" data-a="yukle">${ik("yenile")}Güncelleme indi · açmak için dokun</button>` : "";
}
const secenek = (ad, alt, a, acik) => `<button class="satir" role="switch" aria-checked="${!!acik}" data-a="ayar" data-k="${a}"><span class="ad"><b>${ad}</b><span>${alt}</span></span><span class="anahtar"></span></button>`;
function dahaEkrani() {
  const t = K.ayar.tema;
  return `<div class="baslik"><h2>Daha</h2></div>
    <button class="satir" data-a="sarkilar">${ik("nota")}<span class="ad"><b>Şarkılar</b><span>${K.begeni.length ? K.begeni.length + " beğendiğin şarkı · son çalanlar" : "Son çalanlar ve beğendiklerin"}</span></span></button>
    <button class="satir" data-a="encok">${ik("kalp")}<span class="ad"><b>En çok açtıkların</b><span>${(l => l.length ? e(l.slice(0, 3).map(s => s.ad).join(", ")) : "Radyo açtıkça sıralanır")(enCokAcilan())}</span></span></button>
    ${alarmVar() ? `<button class="satir" data-a="alarmlar">${ik("saat")}<span class="ad"><b>Radyoyla uyan</b><span>${e(alarmOzet())}</span></span></button>
    <button class="satir" data-a="dugmesec">${ik("ev")}<span class="ad"><b>Ana ekrana düğme ekle</b><span>Uygulamayı açmadan çal ve durdur</span></span></button>` : ""}
    ${aracVar() ? `<button class="satir" data-a="aracac">${ik("araba")}<span class="ad"><b>Arabada kendiliğinden çal</b><span>${e(aracOzet())}</span></span></button>` : ""}
    ${sesVar() ? `<button class="satir" data-a="sesac">${ik("ses")}<span class="ad"><b>Ses ayarı</b><span>${e(sesOzet())}</span></span></button>` : ""}
    <button class="satir" data-a="ekle">${ik("arti")}<span class="ad"><b>Kendi yayınını ekle</b><span>Listede olmayan radyonun yayın adresi</span></span></button>
    <button class="satir" data-a="tasiac">${ik("paylas")}<span class="ad"><b>Favorileri başka telefona taşı</b><span>Grupların ve beğendiğin şarkılar da gider</span></span></button>
    ${K.gizli.length ? `<button class="satir" data-a="gizliac">${ik("goz")}<span class="ad"><b>Gizlenenleri geri getir</b><span>${K.gizli.length} radyo gizli</span></span></button>` : ""}
    <div class="baslik"><h2>Ayarlar</h2></div>
    <label class="satir"><span class="ad"><b>Görünüm</b></span><select id="f_tema"><option value="oto"${t === "oto" ? " selected" : ""}>Telefona göre</option><option value="acik"${t === "acik" ? " selected" : ""}>Açık</option><option value="koyu"${t === "koyu" ? " selected" : ""}>Koyu</option></select></label>
    ${secenek("Mobil veride tasarruf", "Radyonun düşük kaliteli yayını varsa onu seçer", "dusuk", K.ayar.dusuk)}
    ${geceSecim()}
    ${secenek("Uygulamayı açınca çalsın", "Kapalıyken açarsan son radyo dokunmadan başlar", "acCal", K.ayar.acCal)}
    ${secenek("Ekran açık kalsın", "Araç ekranında ya da masada kullanırken", "ekran", K.ayar.ekran)}
    <button class="satir" data-a="rehber">${ik("yenile")}<span class="ad"><b>Radyo listesini yenile</b><span>${S.trZaman ? "Son yenileme: " + new Date(S.trZaman).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "Uygulamayla gelen liste"}</span></span></button>
    <div class="dip">Radyo listesi: radio-browser.info, herkese açık ücretsiz rehber. Yayınlar radyoların kendi sunucularından gelir; favorilerin telefonunda kalır.<br><br>Sürüm ${e(yerel("surum") || "tarayıcı")} · arayüz ${ARAYUZ}${yerel("guncellemeDurumu") ? "<br>" + e(yerel("guncellemeDurumu")) : ""}<br><button class="bag" data-a="bak">Güncellemeye bak</button></div>`;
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
  pencere("ses", `<h2>Ses ayarı</h2>${s ? surgu("s_ist", e(s.ad), "Yalnızca bu radyo. Diğerlerinden kısık çalıyorsa yükselt.", K.ses.g[s.id] || 0) : ""}${surgu("s_bas", "Bas", "", K.ses.bas)}${surgu("s_tiz", "Tiz", "Konuşma boğuk geliyorsa yükselt.", K.ses.tiz)}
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
    ${alarmVar() ? `<button class="satir" data-a="alarmlar">${ik("saat")}<span class="ad"><b>Radyoyla uyan</b><span>${e(alarmOzet())}</span></span></button>` : ""}`);
}
function bilgiAc() {
  const s = simdi(); if (!s) return;
  const b = (s.bit || []).find(x => x > 0), sarki = D.parca, benzer = benzerler(s, 4); S.bilgiIm = s.id + "|" + (sarki || "");
  pencere("bilgi", `<h2>${e(s.ad)}</h2><p>${e([turAd(s), b ? `${b} kbps, saatte yaklaşık ${Math.round(b * 0.45)} MB` : ""].filter(Boolean).join(" · ") || "Canlı yayın")}</p>
    ${sarki ? `<div class="satir sarki">${ik("nota")}<span class="ad"><b>${e(sarki)}</b><span>Şu an çalıyor</span></span>${begenDugme(sarki, s.ad)}</div>${sarkiDugme(sarki)}` : ""}
    ${s.ev && /^https?:/i.test(s.ev) ? `<button class="satir" data-a="site">${ik("dunya")}<span class="ad"><b>Radyonun sitesini aç</b></span></button>` : ""}
    ${benzer.length ? `<div class="baslik"><h2>Benzer radyolar</h2></div>${benzer.map(x => `<button class="satir" data-a="benzercal" data-id="${e(x.id)}">${ik("cal")}<span class="ad"><b>${e(x.ad)}</b><span>${e(turAd(x))}</span></span></button>`).join("")}<div class="baslik"><h2>Bu radyo</h2></div>` : ""}
    <button class="satir" data-a="adac">${ik("ayar")}<span class="ad"><b>Adını değiştir</b><span>${K.adlar[s.id] ? "Rehberdeki adı: " + e(K.adlar[s.id].asil) : "Listede ve kadranda senin yazdığın ad görünür"}</span></span></button>
    <button class="satir" data-a="paylasist">${ik("paylas")}<span class="ad"><b>Radyoyu paylaş</b></span></button>
    ${sesVar() ? `<button class="satir" data-a="sesac">${ik("ses")}<span class="ad"><b>Ses ayarı</b><span>${K.ses.g[s.id] ? "Bu radyo " + dbYaz(K.ses.g[s.id]) : "Bu radyonun sesi kısıksa yükselt"}</span></span></button>` : ""}
    ${K.ozel.some(x => x.id === s.id) ? `<button class="satir" data-a="ozelsil">${ik("kapat")}<span class="ad"><b>Eklediğim yayını sil</b></span></button>` : `<button class="satir" data-a="gizle">${ik("goz")}<span class="ad"><b>Bu radyoyu listede gösterme</b><span>Daha bölümünden geri getirebilirsin</span></span></button>`}`);
}
const sarkiDugme = s => `<div class="ikili uclu" style="margin:10px 0 12px"><button class="dugme" data-a="yt" data-m="${e(s)}">YouTube'da ara</button><button class="dugme hafif" data-a="sozler" data-m="${e(s)}">Sözlerini bul</button><button class="dugme hafif" data-a="kopya" data-m="${e(s)}">Kopyala</button></div>`;
const sarkiSade = m => duz(m).replace(/\s+/g, " ").trim(), begendiMi = m => K.begeni.some(x => sarkiSade(x.s) === sarkiSade(m));
const begenDugme = (m, ist) => { const f = begendiMi(m); return `<button class="simge${f ? " acik" : ""}" data-a="begen" data-m="${e(m)}" data-r="${e(ist)}" aria-pressed="${f}" aria-label="${e(m)} beğen">${ik("kalp", f)}</button>`; };
function sarkilarAc() {
  const beg = S.sarkiSekme === "begeni", l = beg ? K.begeni : (cozJ(yerel("sarkilar"), []) || []), kay = S.pencere === "sarkilar" && $(".pencere") ? $(".pencere").scrollTop : 0;
  const bosYazi = beg ? "Beğendiğin şarkı yok. Çalan şarkının yanındaki kalbe dokun; burada kalır." : "Henüz şarkı yok. Şarkı adını gönderen radyolarda, ekran açıkken çalanlar buraya yazılır.";
  pencere("sarkilar", `<h2>Şarkılar</h2><div class="sekmeler">${[["son", "Son çalanlar"], ["begeni", "Beğendiklerim" + (K.begeni.length ? " (" + K.begeni.length + ")" : "")]].map(x => `<button data-a="sarkisekme" data-s="${x[0]}" aria-pressed="${(x[0] === "begeni") === beg}">${x[1]}</button>`).join("")}</div>
    ${l.length ? l.map(x => `<div class="satir sarki"><button class="ad" data-a="yt" data-m="${e(x.s)}"><b>${e(x.s)}</b><span>${e(x.i)} · ${new Date(x.z).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span></button>${begenDugme(x.s, x.i)}</div>`).join("") + `<p class="kucuk">Şarkıya dokununca YouTube'da aranır.</p><div class="ikili" style="margin-top:12px">${beg ? `<button class="dugme" data-a="begenipaylas">Listeyi paylaş</button>` : `<button class="dugme hafif" data-a="sarkisil">Listeyi temizle</button>`}</div>`
    : `<p>${bosYazi}</p>`}`);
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
function ekleAc() {
  pencere("ekle", `<h2>Kendi yayınını ekle</h2><label class="alan">Radyonun adı<input id="o_ad" maxlength="60" autocomplete="off"></label>
    <label class="alan">Yayın adresi<input id="o_url" type="url" inputmode="url" placeholder="https://…" autocomplete="off" autocapitalize="off"></label>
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
    ${a.liste.map((x, i) => `<div class="satir alarm${x.acik ? "" : " kapali"}"><button class="ad" data-a="alarmduzenle" data-i="${i}"><b class="buyuk">${iki(x.saat)}:${iki(x.dk)}</b><span>${e(gunYaz(x.gunler))} · ${e(x.ist.ad)}</span></button>
      <button role="switch" aria-checked="${!!x.acik}" aria-label="${iki(x.saat)}:${iki(x.dk)} alarmı" class="anahtarli" data-a="alarmac" data-i="${i}"><span class="anahtar"></span></button></div>`).join("") || "<p>Seçtiğin saatte radyo kendiliğinden açılır ve sesi yavaş yavaş yükselir. İnternet yoksa ya da radyo açılmazsa telefonun alarm sesi çalar.</p>"}
    <div class="ikili" style="margin-top:14px"><button class="dugme" data-a="alarmyeni">${ik("arti")}Alarm ekle</button></div>
    ${a.liste.length ? `<p class="kucuk">Telefon kapalıysa ya da yeniden açılıp kilidi hiç açılmadıysa alarm çalmaz. Xiaomi telefonda <button class="bag" data-a="ayarac" data-n="uygulama">uygulama ayarlarından</button> “Otomatik başlatma”yı ve “Kilit ekranında göster”i aç.</p>` : ""}`);
}
function alarmSecenek(ist) {
  const m = new Map(); for (const s of [ist, simdi(), ...K.fav, ...K.ozel]) if (s && !m.has(s.id)) m.set(s.id, s);
  return [...m.values()];
}
function alarmForm(i) {
  const l = alarmOku().liste, a = l[i];
  if (!a && l.length >= 12) return serit("En çok 12 alarm kurulabilir");
  const r = alarmSecenek(a && a.ist); if (!r.length) { kapat(); return serit("Önce bir radyoyu favorilere ekle"); }
  S.alarm = { i: a ? i : -1, id: a ? a.id : "a" + Date.now().toString(36), gunler: a ? a.gunler : 31, r };
  pencere("alarmform", `<h2>${a ? "Alarmı düzenle" : "Yeni alarm"}</h2>
    <label class="alan">Saat<input id="a_saat" type="time" class="saatkutu" value="${a ? iki(a.saat) + ":" + iki(a.dk) : "07:00"}"></label>
    <div class="alan">Günler<div class="gunler">${GUN.map((g, n) => `<button data-a="gun" data-g="${n}" aria-pressed="${!!(S.alarm.gunler >> n & 1)}">${g}</button>`).join("")}</div><span id="a_gun">${gunYaz(S.alarm.gunler)}</span></div>
    <label class="alan">Radyo<select id="a_ist">${r.map((s, n) => `<option value="${n}"${a && s.id === a.ist.id ? " selected" : ""}>${e(s.ad)}</option>`).join("")}</select></label>
    <div class="ikili"><button class="dugme hafif" data-a="alarmlar">Vazgeç</button><button class="dugme" data-a="alarmkaydet">Kaydet</button></div>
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
  for (let i = 0; i < 9; i++) { const t = new Date(b.getFullYear(), b.getMonth(), b.getDate() + i, a.saat, a.dk); if (t > b && (!a.gunler || a.gunler >> (t.getDay() + 6) % 7 & 1)) return +t; }
  return 0;
}
function calanAc() {
  const s = simdi();
  pencere("calan", `<h2>Alarm çalıyor</h2><p>${e(D.ad || (s && s.ad) || "")}</p><div class="dikey"><button class="dugme" data-a="alarmdevam">Dinlemeye devam et</button>
    <button class="dugme hafif" data-a="alarmertele">10 dakika ertele</button><button class="dugme kirmizi" data-a="alarmkapat">Kapat</button></div>`);
}
Object.assign(ALARM_EYLEM, {
  alarmlar: alarmlarAc, alarmyeni: () => alarmForm(-1), alarmduzenle: d => alarmForm(+d.i), ayarac: d => { if (yerel("ayarAc", d.n) === false) serit("Bu ayar telefonda bulunamadı"); },
  gun: d => { S.alarm.gunler ^= 1 << d.g; document.querySelector(`[data-a=gun][data-g="${d.g}"]`).setAttribute("aria-pressed", !!(S.alarm.gunler >> d.g & 1)); $("#a_gun").textContent = gunYaz(S.alarm.gunler); },
  alarmac: d => { const l = alarmOku().liste, a = l[+d.i]; if (!a) return; a.acik = !a.acik; alarmYaz(l, a.id); },
  alarmkaydet: () => {
    const m = /^(\d\d):(\d\d)/.exec($("#a_saat").value); if (!m) return serit("Saati seç");
    const s = S.alarm.r[+$("#a_ist").value], l = alarmOku().liste, ist = { ...sade(s), url: urlSirala(s, false).map(u => u.u) };
    const y = { id: S.alarm.id, saat: +m[1], dk: +m[2], gunler: S.alarm.gunler, acik: true, ist };
    if (S.alarm.i >= 0 && l[S.alarm.i]) l[S.alarm.i] = y; else l.push(y);
    l.sort((a, b) => a.saat * 60 + a.dk - b.saat * 60 - b.dk); alarmYaz(l, y.id);
  },
  alarmsil: () => { const l = alarmOku().liste, [x] = l.splice(S.alarm.i, 1); alarmYaz(l); serit("Alarm silindi", "Geri al", () => { if (x) { const y = alarmOku().liste; y.push(x); alarmYaz(y); } }); },
  alarmdene: () => { yerel("alarmErtele", S.alarm.id, 10); kapat(); serit("Ekranı kapat, 10 saniye sonra çalacak"); },
  ertiptal: () => { yerel("alarmErtele", "", 0); alarmlarAc(); },
  alarmdevam: () => { kapat(); yerel("komut", "alarmDevam"); }, alarmertele: () => { kapat(); yerel("komut", "alarmErtele"); serit("10 dakika sonra yeniden çalacak"); }, alarmkapat: () => { kapat(); yerel("komut", "alarmKapat"); },
  dugmesec: () => pencere("dugme", `<h2>Ana ekrana düğme ekle</h2><button class="satir" data-a="dugmeekle" data-k="0">${ik("radyo")}<span class="ad"><b>Geniş</b><span>Radyo adı, önceki, çal/durdur, sonraki</span></span></button>
    <button class="satir" data-a="dugmeekle" data-k="1">${ik("cal", 1)}<span class="ad"><b>Küçük</b><span>Tek dokunuşla son radyoyu çal, bir daha dokununca durdur</span></span></button>
    ${typeof Y.karoEkle === "function" ? `<button class="satir" data-a="karoekle">${ik("ayar")}<span class="ad"><b>Hızlı ayarlar düğmesi</b><span>Wi-Fi ve fener düğmelerinin yanında dursun</span></span></button>` : ""}`),
  karoekle: () => { if (yerel("karoEkle") === true) return kapat(); karoAnlat(); },
  dugmeekle: d => { kapat(); if (yerel("dugmeEkle", d.k === "1") !== true) serit("Ana ekranda boş yere uzun bas → Widget'lar → Tatlı Radyo"); }
});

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
  ...ALARM_EYLEM,
  sekme: d => { S.sekme = d.s; S.duzen = false; ciz(); },
  tur: d => { S.tur = S.tur === d.t ? "" : d.t; for (const b of document.querySelectorAll(".turler button")) b.setAttribute("aria-pressed", b.dataset.t === S.tur); listeCiz(); $("#ekran").scrollTop = 0; },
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
  cal: calDugme, onceki: () => gec(-1), sonraki: () => gec(1), bilgi: bilgiAc, uyku: () => { if (!caliyorMu()) return alarmVar() ? alarmlarAc() : serit("Önce bir radyo çal"); uykuAc(); },
  uykuuzat: () => { if (!caliyorMu()) return uykuBos(); const dk = Math.min(720, Math.max(0, Math.ceil((D.uyku - Date.now()) / 60000)) + 15); uykuYap(dk); uykuAc(); serit(`Radyo ${saatYaz(D.uyku)} gibi susacak`); },
  uykusaat: () => { if (!caliyorMu()) return uykuBos(); const m = /^(\d{1,2}):(\d{2})/.exec($("#u_saat").value); if (!m) return serit("Saati seç"); const h = new Date(); h.setHours(+m[1], +m[2], 0, 0); if (h <= Date.now()) h.setDate(h.getDate() + 1);
    const dk = Math.ceil((h - Date.now()) / 60000); if (dk > 720) return serit("En çok 12 saat sonrası seçilebilir"); uykuYap(dk); kapat(); serit(`Radyo ${m[1]}:${m[2]} gibi susacak`); },
  uykukur: d => { if (+d.d && !caliyorMu()) return uykuBos(); if (!+d.d) geceKapa(); uykuYap(+d.d); kapat(); serit(+d.d ? "Radyo " + (d.d < 60 ? d.d + " dakika" : d.d / 60 + " saat").replace(".", ",") + " sonra susacak" : "Zamanlayıcı kapandı"); },
  kapat, serit: () => { $("#serit").hidden = true; if (S.seritIs) S.seritIs(); },
  encok: enCokAc, encokcal: d => { const l = enCokAcilan().slice(0, 16), i = l.findIndex(s => s.id === d.id); if (i < 0) return; kapat(); cal(l, i); if (S.sekme === "daha") ciz(); },
  encoksil: () => { const o = K.acilis; K.acilis = {}; kaydet(); kapat(); if (S.sekme === "daha") ciz(); serit("Sayaç sıfırlandı", "Geri al", () => { K.acilis = o; kaydet(); if (S.sekme === "daha") ciz(); }); },
  cokabas: () => { const o = K.fav.slice(), son = () => { kaydet(); kuyrukTazele(); ciz(); };
    K.fav = o.map((s, i) => [s, i]).sort((a, b) => acilisSay_(b[0].id) - acilisSay_(a[0].id) || a[1] - b[1]).map(x => x[0]);
    if (K.fav.every((s, i) => s.id === o[i].id)) { K.fav = o; return serit("Favorilerin zaten bu sırada"); }
    son(); serit("Favoriler sıralandı", "Geri al", () => { const v = new Set(K.fav.map(x => x.id)), e2 = o.filter(x => v.has(x.id)); K.fav = [...e2, ...K.fav.filter(x => !e2.some(y => y.id === x.id))]; son(); }); },
  rastgele: () => { const l = trListe(), s = simdi(), u = l.map((x, i) => i).filter(i => !acilmazMi(l[i].id) && !(s && s.id === l[i].id)); if (!u.length) return serit("Başka radyo yok");
    const i = u[Math.floor(Math.random() * u.length)]; cal(l, i); serit(l[i].ad); },
  suzgecsiz: () => { S.il = S.tur = ""; ciz(); },
  dunyadaara: () => { S.dunya = { ara: S.ara, ulke: "", l: null, hata: "" }; S.sekme = "dunya"; ciz(); }, dunyayenile: dunyaAra,
  sarkilar: () => { S.sarkiSekme = "son"; sarkilarAc(); }, sarkisekme: d => { S.sarkiSekme = d.s; $(".pencere").scrollTop = 0; sarkilarAc(); },
  begen: d => {
    const m = d.m, i = K.begeni.findIndex(x => sarkiSade(x.s) === sarkiSade(m)), ciz2 = () => { if (S.pencere === "sarkilar") sarkilarAc(); else if (S.pencere === "bilgi") bilgiAc(); else if (S.sekme === "daha") ciz(); };
    if (i >= 0) { const [x] = K.begeni.splice(i, 1); serit("Beğenilerden çıktı", "Geri al", () => { if (!begendiMi(x.s)) K.begeni.splice(i, 0, x); kaydet(); ciz2(); }); }
    else { K.begeni.unshift({ s: m.slice(0, 200), i: (d.r || "").slice(0, 80), z: Date.now() }); K.begeni = K.begeni.slice(0, BEGENI_KAC); serit("Beğendiklerine eklendi"); }
    kaydet(); ciz2();
  },
  begenipaylas: () => yerel("paylas", "Radyoda beğendiğim şarkılar:\n" + K.begeni.map(x => "• " + x.s).join("\n")),
  sonsil: () => { const o = K.son; K.son = []; kaydet(); ciz(); serit("Son dinlenenler temizlendi", "Geri al", () => { K.son = o; kaydet(); ciz(); }); },
  tasiac: tasiAc, tasigonder: () => yerel("paylas", "Tatlı Radyo favorilerim. Tatlı Radyo › Daha › Favorileri başka telefona taşı sayfasına bu mesajı yapıştır:\n" + tasimaKodu()), tasikopya: () => { yerel("kopyala", tasimaKodu()); serit("Kod kopyalandı"); },
  tasial: () => {
    const r = tasimaOku($("#t_kod").value), l = r && r.l; if (!r || !(l.length || r.begeni.length)) return serit("Kod okunamadı. Mesajın tamamını kopyaladığından emin ol.");
    const yeni = l.filter((s, i) => !favMi(s.id) && l.findIndex(y => y.id === s.id) === i);
    const once = K.fav.slice(), ozelOnce = K.ozel.slice(), grupOnce = K.grup.map(g => ({ ...g, l: g.l.slice() })), begeniOnce = K.begeni.slice(), gizliOnce = K.gizli.slice(), seciliOnce = K.ayar.grup; let gn = 0, bn = 0, ga = 0, ba = 0; K.fav = K.fav.concat(yeni); for (const s of yeni) if (/^ozel-/.test(s.id) && !K.ozel.some(x => x.id === s.id)) K.ozel.push(s); K.gizli = K.gizli.filter(x => !yeni.some(s => s.id === x));
    for (const g of r.grup) {                       // aynı adlı grup varsa içindekiler birleşir
      const ids = g.l.filter((id, i) => favMi(id) && g.l.indexOf(id) === i), v = K.grup.find(x => duz(x.ad) === duz(g.ad)); if (!ids.length) continue;
      if (v) { const ek = ids.filter(id => !v.l.includes(id)); if (ek.length) { v.l.push(...ek); gn++; } } else if (K.grup.length >= GRUP_KAC) ga++; else { K.grup.push({ id: "g" + Date.now().toString(36) + "x" + gn, ad: g.ad, l: ids }); gn++; }
    }
    for (const x of r.begeni) if (!begendiMi(x.s)) { if (K.begeni.length < BEGENI_KAC) { K.begeni.push(x); bn++; } else ba++; }
    if (bn) K.begeni.sort((a, b) => b.z - a.z);
    const sigmayan = ga || ba ? `${adetli(0, ga, ba)} sığmadı (en çok ${[ga ? GRUP_KAC + " grup" : "", ba ? BEGENI_KAC + " şarkı" : ""].filter(Boolean).join(", ")})` : "";
    if (!yeni.length && !gn && !bn) { kapat(); return serit(sigmayan || "Koddakilerin hepsi bu telefonda zaten var"); }
    if (yeni.length || gn) K.ayar.grup = ""; kaydet(); if (yeni.length || gn) kuyrukTazele(); kapat(); S.sekme = yeni.length || gn ? "fav" : S.sekme; ciz(); yuzGuncelle(); serit(adetli(yeni.length, gn, bn) + " eklendi" + (sigmayan ? "; " + sigmayan : ""), "Geri al", () => { K.gizli = gizliOnce; K.ayar.grup = seciliOnce; K.fav = once; K.ozel = ozelOnce; K.grup = grupOnce; K.begeni = begeniOnce; kaydet(); kuyrukTazele(); ciz(); yuzGuncelle(); });
  }, sarkisil: () => { yerel("sarkilariSil"); sarkilarAc(); }, ekle: ekleAc,
  yt: d => { if (yerel("ac", "https://www.youtube.com/results?search_query=" + encodeURIComponent(d.m)) === false) serit("YouTube açılamadı"); },
  sozler: d => { if (yerel("ac", "https://www.google.com/search?q=" + encodeURIComponent(d.m + " şarkı sözleri")) === false) serit("Tarayıcı açılamadı"); },
  benzercal: d => { const s = simdi(), b = benzerler(s, 4), i = b.findIndex(x => x.id === d.id); if (i < 0) return; kapat(); cal([s, ...b], i + 1); },
  kopya: d => { yerel("kopyala", d.m); serit("Kopyalandı"); }, site: () => yerel("ac", simdi().ev),
  paylasist: () => yerel("paylas", `${simdi().ad}${/^https?:/i.test(simdi().ev || "") ? "\n" + simdi().ev : ""}`),
  gizle: () => { const s = simdi(), fi = K.fav.findIndex(x => x.id === s.id), f = K.fav[fi]; K.gizli.push(s.id); K.fav = K.fav.filter(x => x.id !== s.id); kaydet(); kapat(); yuzGuncelle(); ciz(); serit(s.ad + " gizlendi", "Geri al", () => { K.gizli = K.gizli.filter(x => x !== s.id); if (f && !favMi(s.id)) K.fav.splice(fi, 0, f); kaydet(); kuyrukTazele(); yuzGuncelle(); ciz(); }); },
  gizliac: () => { K.gizli = []; kaydet(); ciz(); serit("Gizlenen radyolar geri geldi"); },
  adac: () => { const s = simdi(); if (!s) return; S.adId = s.id;
    pencere("ad", `<h2>Adını değiştir</h2><label class="alan">Radyonun adı<input id="o_yad" maxlength="60" autocomplete="off" value="${e(s.ad)}"></label>${K.adlar[s.id] ? `<button class="satir" data-a="adgeri">${ik("yenile")}<span class="ad"><b>Eski adına döndür</b><span>${e(K.adlar[s.id].asil)}</span></span></button>` : ""}
      <div class="ikili"><button class="dugme hafif" data-a="kapat">Vazgeç</button><button class="dugme" data-a="adkaydet">Kaydet</button></div>`); },
  adkaydet: () => { const ad = $("#o_yad").value.replace(/\s+/g, " ").trim().slice(0, 60); if (!ad) return serit("Bir ad yaz"); kapat(); adDegistir(S.adId, ad); serit("Adı değişti"); },
  adgeri: () => { kapat(); adDegistir(S.adId, ""); serit("Eski adına döndü"); },
  onerical: d => { const l = enCokAcilan().slice(0, 40), i = l.findIndex(s => s.id === d.id); if (i >= 0) cal(l, i); else if (K.acilis[d.id]) cal([K.acilis[d.id].s], 0); },
  ozelkaydet: () => {
    const ad = adTemizle($("#o_ad").value), url = $("#o_url").value.trim();
    if (!ad) return serit("Radyonun adını yaz"); if (!/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(url)) return serit("Adres http:// ya da https:// ile başlamalı");
    const s = { id: "ozel-" + Date.now().toString(36), ad, url: [url], bit: [0], logo: "", tur: [], ev: "" };
    K.ozel.unshift(s); K.fav.push(s); K.ayar.grup = ""; kaydet(); kapat(); S.sekme = "fav"; ciz(); cal(K.fav, K.fav.length - 1); ciz();
  },
  ozelsil: () => { const s = simdi(); delete K.acilis[s.id]; delete K.ses.g[s.id]; K.ozel = K.ozel.filter(x => x.id !== s.id); K.fav = K.fav.filter(x => x.id !== s.id); kaydet(); kapat(); ciz(); yuzGuncelle(); serit(s.ad + " silindi"); },
  ayar: d => { K.ayar[d.k] = !K.ayar[d.k]; kaydet(); if (d.k === "ekran") yerel("ekranAcik", K.ayar.ekran); document.querySelector(`[data-a=ayar][data-k=${d.k}]`).setAttribute("aria-checked", K.ayar[d.k]); },
  aracac: aracAc, aracizin: () => yerel("aracIzin"),
  aracsec: d => { const a = aracOku(), x = S.aracC[+d.i]; if (!x) return; const v = a.sec.some(c => c.a === x.a);
    aracYaz(v ? a.sec.filter(c => c.a !== x.a) : [...a.sec, { a: x.a, ad: x.ad }], a.ist); aracAc(); if (!v) serit(x.ad + " bağlanınca radyo başlayacak"); },
  sesac: sesAc, sessifir: () => { const o = K.ses; K.ses = { bas: 0, tiz: 0, g: {} }; sesYolla(); kaydet(); sesAc(); serit("Ses normale döndü", "Geri al", () => { K.ses = o; sesYolla(); kaydet(); if (S.pencere === "ses") sesAc(); }); },
  rehber: async () => { serit("Liste yenileniyor…"); const t = await rehberYukle(true); serit(t ? TR.length + " radyo hazır" : "Rehbere ulaşılamadı, eldeki liste duruyor"); if (S.sekme === "daha") ciz(); },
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
  if (ev.target.id === "f_dunya") { S.dunya.ara = ev.target.value; clearTimeout(araZ); araZ = setTimeout(dunyaAra, 600); }
});
document.addEventListener("change", ev => {
  if (ev.target.type === "range") return sesDegis(ev.target, true);
  if (ev.target.id === "f_arac") { const a = aracOku(); aracYaz(a.sec, S.aracR[+ev.target.value] || null); }
  if (ev.target.id === "f_il") { S.il = ev.target.value; ilSecenek(); listeCiz(); $("#ekran").scrollTop = 0; }
  if (ev.target.id === "f_ulke") { S.dunya.ulke = ev.target.value; dunyaAra(); }
  if (ev.target.classList.contains("f_gece")) { K.ayar.geceUyku = +ev.target.value || 0; delete K.ayar.geceKapali; kaydet();
    if (S.geceOto && D.uyku > Date.now()) { uykuYap(K.ayar.geceUyku, K.ayar.geceUyku > 0); serit(K.ayar.geceUyku ? `Radyo ${saatYaz(D.uyku)} gibi susacak` : "Zamanlayıcı kapandı"); }      // kendiliğinden kurulan, ayarla birlikte değişir
    else if (caliyorMu() && !D.alarm) geceUykusu();
    if (S.pencere === "uyku") uykuAc(); if (S.sekme === "daha") { const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; } }
  if (ev.target.id === "f_tema") { K.ayar.tema = ev.target.value; kaydet(); tema(); }
});
document.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target.tagName === "INPUT") { ev.target.blur(); if (ev.target.id === "o_url") A.ozelkaydet(); } if (ev.key === "Escape" && S.pencere) kapat(); });
document.addEventListener("error", ev => { if (ev.target.tagName === "IMG") ev.target.remove(); }, true);     // açılmayan logo yerine baş harfler
addEventListener("resize", () => ortala(false));

window.geri = () => { if (S.pencere) { kapat(); return true; } if (S.duzen) { S.duzen = false; ciz(); return true; } const ilk = K.fav.length ? "fav" : "tr"; if (S.sekme !== ilk) { S.sekme = ilk; ciz(); return true; } return false; };
window.ondeGeldi = () => { const d = cozJ(yerel("durum"), null); if (d) window.durumGeldi(d); if (S.pencere === "alarmlar") alarmlarAc(); else if (S.pencere === "arac") aracAc(); else if (S.sekme === "daha" && !S.pencere) { const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; } rehberYukle(); };
window.guncellemeHazir = () => { S.yeniArayuz = true; if (!S.pencere && document.activeElement.tagName !== "INPUT") { const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; } };
window.apkHazir = window.guncellemeHazir;

// ---- açılış ---------------------------------------------------------------------------------------------------
{ // flex aralığı desteği yoksa kenar boşluğu kullan
  const d = document.createElement("div"); d.style.cssText = "display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden"; d.innerHTML = "<i></i><i></i>";
  document.body.appendChild(d); if (d.scrollHeight !== 1) document.documentElement.classList.add("araliksiz"); d.remove();
}
tema(); yuzKur(); if (K.ayar.ekran) yerel("ekranAcik", true);
ciz(); bantCiz(); window.durumGeldi(D);
rehberYukle().then(() => { if (!K.kuyruk.length) bantCiz(); yuzGuncelle(); });
{ // yeni APK ekranın baştan açıldığını söyler; eskisinde "bos" (hiç çalınmadı) durumu yeter. Güncelleme için yeniden yüklenince başlamaz.
  const yeni = typeof Y.yeniAcilis === "function" ? yerel("yeniAcilis") === true : D.durum === "bos";
  if (yeni && K.ayar.acCal && K.kuyruk.length && !D.alarm && !caliyorMu()) cal(K.kuyruk, K.sira);
}
