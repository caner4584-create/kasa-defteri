"use strict";
/** Arayüz sürümü — assets/surum.json'daki "surum" ile aynı olmalı (yayinla.sh denetler). */
const ARAYUZ = 35;
/* Tatlı Tarayıcı — arayüz. Görsel işleme islem.js'te. Belgeler yalnızca telefonda durur. */

const $ = s => document.querySelector(s);
const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

// Android'de window.Yerel köprüdür (Kopru.java). Tarayıcıda (sınama) bellekte ve localStorage'da taklit edilir.
const _bellek = new Map();
const Y = window.Yerel || {
  yukle: () => { try { return localStorage.getItem("tt") || ""; } catch (x) { return ""; } },
  kaydet: s => { try { localStorage.setItem("tt", s); } catch (x) {} },
  resimOku: y => _bellek.get(y) || "", resimYaz: (y, d) => { _bellek.set(y, d); return true; }, resimSil: y => { _bellek.delete(y); },
  belgeSil: id => { for (const k of [..._bellek.keys()]) if (k.startsWith("belge/" + id + "/")) _bellek.delete(k); },
  gelenTemizle: () => {}, kamera: () => webSec(), galeri: () => webSec(), pdf: ad => ad + ".pdf", surum: () => "web",
  jpg: (ad, l) => JSON.parse(l).length, kopyala: () => true, metinPaylas: () => {}, dosyaYaz: ad => ad + ".csv",
};
const yerel = (ad, ...a) => { try { return typeof Y[ad] === "function" ? Y[ad](...a) : undefined; } catch (x) { return undefined; } };
/** Tarayıcıda dosya seçici (yalnızca sınama ve masaüstü için). */
function webSec() {
  const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.multiple = true;
  i.onchange = async () => { const adlar = []; for (const [j, f] of [...i.files].entries()) { const d = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(f); }); const y = "gelen/w" + Date.now().toString(36) + "_" + j + ".jpg"; _bellek.set(y, d); adlar.push(y); } window.resimGeldi(JSON.stringify(adlar), ""); };
  i.click();
}

const VARSAYILAN_AYAR = {tema: "koyu", a4: true, filtre: "oto", kalite: "yuksek", otoMetin: true, sira: "yeni", toplu: false};
const KALITE = {yuksek: ["Yüksek", 2200, 90], orta: ["Orta", 1600, 80], kucuk: ["Küçük dosya", 1100, 65]};
let D = {belgeler: [], klasorler: [], ayar: Object.assign({}, VARSAYILAN_AYAR), imza: ""};
const S = {ekran: "liste", belge: null, ara: "", klasor: "", secim: null, suz: ""};
const T = {kuyruk: [], acik: false, pk: {p: 0, k: 0}, parca: []};   // tarama akışı
const EYLEM_EK = {};
const _onizleme = new Map();                    // küçük resim önbelleği

/** Bozuk ya da elle değiştirilmiş kayıtlar uygulamayı çökertmesin: kimlik ve yollar kalıba uymayan sayfa/belge atılır. */
const YOL_KALIP = /^belge\/[a-z0-9_]{1,40}\/[a-z0-9_]{1,40}\.jpg$/, KIMLIK_KALIP = /^[a-z0-9_]{1,40}$/;
const etiketDuzelt = l => [...new Set((Array.isArray(l) ? l : []).map(t => String(t == null ? "" : t).replace(/[#,\s]+/g, " ").trim().slice(0, 24)).filter(Boolean))].slice(0, 8);
/** Fatura bilgisinin alanları beklenen türde değilse (bozuk kayıt, elle değiştirilmiş yedek) düzeltilir; bilgi nesne değilse null. */
function bilgiDuzelt(x) {
  if (!x || typeof x !== "object" || Array.isArray(x)) return null;
  for (const a of ["firma", "no", "vkn"]) x[a] = x[a] == null ? "" : String(x[a]).slice(0, a === "firma" ? 80 : 30);
  for (const a of ["tarih", "sonOdeme"]) x[a] = /^\d{2}\.\d{2}\.\d{4}$/.test(String(x[a] || "")) ? String(x[a]) : "";
  for (const a of ["toplam", "kdv", "onceki"]) { const v = typeof x[a] === "string" ? tutarSayi(x[a]) : x[a]; if (typeof v === "number" && Number.isFinite(v) && v >= 0) x[a] = v; else if (a === "onceki") delete x[a]; else x[a] = null; }
  x.odendi = x.odendi ? 1 : 0; if (+x.odemeZ > 0) x.odemeZ = +x.odemeZ; else delete x.odemeZ; if (x.cuzdan != null && !(+x.cuzdan > 0)) delete x.cuzdan;
  x.oto = x.oto ? 1 : 0; return x;
}
const qfDuzelt = q => q && typeof q === "object" && typeof q.toplam === "number" && Number.isFinite(q.toplam) ? {tarih: /^\d{2}\.\d{2}\.\d{4}$/.test(String(q.tarih || "")) ? q.tarih : "", no: String(q.no || "").slice(0, 30), vkn: /^\d{10}$/.test(String(q.vkn || "")) ? String(q.vkn) : "", toplam: q.toplam, kdv: typeof q.kdv === "number" && Number.isFinite(q.kdv) ? q.kdv : null} : null;
function sayfaDuzelt(s) {
  if (s.metin != null && typeof s.metin !== "string") s.metin = String(s.metin);
  if (s.m != null && !(Array.isArray(s.m) && s.m.every(k => Array.isArray(k) && k.length >= 5 && typeof k[0] === "string" && k.slice(1, 5).every(Number.isFinite)))) s.m = null;
  if (s.kose != null && !(Array.isArray(s.kose) && s.kose.length === 4 && s.kose.every(k => Array.isArray(k) && Number.isFinite(k[0]) && Number.isFinite(k[1])))) s.kose = null;
  if (s.imzalar != null) { const l = (Array.isArray(s.imzalar) ? s.imzalar : []).filter(z => z && [z.x, z.y, z.g].every(Number.isFinite) && (z.u == null || (typeof z.u === "string" && z.u.startsWith("data:image/")))); if (l.length) s.imzalar = l; else delete s.imzalar; }
  if (s.pk != null && !(typeof s.pk === "object" && Number.isFinite(s.pk.p) && Number.isFinite(s.pk.k))) delete s.pk;
  if (s.filtre != null && typeof s.filtre !== "string") delete s.filtre;
  if (s.qr != null) { if (typeof s.qr === "string" && s.qr) s.qr = s.qr.slice(0, 500); else delete s.qr; }
  if (s.qf != null) { const q = qfDuzelt(s.qf); if (q) s.qf = q; else delete s.qf; }
  return s;
}
/** Belge süresi kaç gün önceden haber verilsin; seçilmemişse türüne göre (pasaportta çoğu ülke altı ay geçerlilik ister). */
const ERKEN = [30, 60, 90, 180], ERKEN_TUR = {Pasaport: 180, Vize: 60, Ehliyet: 60, Kimlik: 60, "Sözleşme": 60, Kira: 60}, erkenGun = st => st.on || ERKEN_TUR[st.tur] || 30;
function belgeTemizle(l) {
  const gorulen = new Set();
  return (Array.isArray(l) ? l : []).filter(b => b && typeof b === "object" && KIMLIK_KALIP.test(String(b.id)) && !gorulen.has(String(b.id)) && gorulen.add(String(b.id))).map(b => {
    b.id = String(b.id); b.ad = String(b.ad || "Belge").slice(0, 80); b.olusma = +b.olusma || Date.now(); b.guncel = +b.guncel || b.olusma;
    b.sayfalar = (Array.isArray(b.sayfalar) ? b.sayfalar : []).filter(s => s && typeof s === "object" && YOL_KALIP.test(s.y) && YOL_KALIP.test(s.k) && (!s.o || YOL_KALIP.test(s.o))).map(sayfaDuzelt);
    if (b.bilgi != null) b.bilgi = bilgiDuzelt(b.bilgi);
    if (b.etiket != null) { const e2 = etiketDuzelt(b.etiket); if (e2.length) b.etiket = e2; else delete b.etiket; }
    if (b.klasor && !KIMLIK_KALIP.test(String(b.klasor))) delete b.klasor;
    if (b.arsiv != null) { if (b.arsiv) b.arsiv = 1; else delete b.arsiv; } if (b.verilen != null) { const v = verilenDuzelt(b.verilen); if (v.length) b.verilen = v; else delete b.verilen; }
    if (b.verildi != null && !(+b.verildi > 0)) delete b.verildi;
    if (b.bilgi && b.bilgi.kismi != null) kismiKoy(b.bilgi, b.bilgi.kismi); if (b.kismiydi != null && !Array.isArray(b.kismiydi)) delete b.kismiydi;
    if (b.not != null) b.not = String(b.not).slice(0, 4000);
    if (b.sonTarih && !(typeof b.sonTarih === "object" && /^\d{2}\.\d{2}\.\d{4}$/.test(b.sonTarih.tarih))) delete b.sonTarih;
    else if (b.sonTarih) b.sonTarih = {tur: String(b.sonTarih.tur || "Son tarih").slice(0, 30), tarih: b.sonTarih.tarih, tamam: !!b.sonTarih.tamam, ...(ERKEN.includes(+b.sonTarih.on) ? {on: +b.sonTarih.on} : {})};
    if (b.stYok != null && !/^\d{2}\.\d{2}\.\d{4}$/.test(b.stYok)) delete b.stYok;
    return b;
  }).filter(b => b.sayfalar.length);
}
function yukle() {
  try { const h = Y.yukle(); if (h) D = JSON.parse(h); } catch (x) {}
  if (!D || typeof D !== "object" || Array.isArray(D)) D = {};
  D.belgeler = belgeTemizle(D.belgeler); { const var_ = new Set(D.belgeler.map(b => b.id)); D.cop = belgeTemizle(D.cop).filter(b => !var_.has(b.id)); }
  D.klasorler = (Array.isArray(D.klasorler) ? D.klasorler : []).filter(k => k && KIMLIK_KALIP.test(String(k.id))).map(k => ({id: k.id, ad: String(k.ad || "Klasör").slice(0, 30)}));
  // ayarlar: tür ya da değer beklenen gibi değilse varsayılan (bozuk kayıt ekranı çökertmesin)
  D.ayar = Object.assign({}, VARSAYILAN_AYAR, D.ayar && typeof D.ayar === "object" && !Array.isArray(D.ayar) ? D.ayar : {});
  if (!KALITE[D.ayar.kalite]) D.ayar.kalite = "yuksek"; if (!FILTRELER.some(f => f[0] === D.ayar.filtre)) D.ayar.filtre = "oto"; if (!["koyu", "acik", "sistem"].includes(D.ayar.tema)) D.ayar.tema = "koyu";
  D.imza = typeof D.imza === "string" && D.imza.startsWith("data:image/") ? D.imza : "";
  if (!SIRALAR.some(x => x[0] === D.ayar.sira)) D.ayar.sira = "yeni"; if (D.paketler != null) { D.paketler = paketDuzelt(D.paketler); if (!D.paketler.length) delete D.paketler; }
  if (D.qrGecmis != null) D.qrGecmis = (Array.isArray(D.qrGecmis) ? D.qrGecmis : []).filter(q => q && typeof q.m === "string").slice(0, 30);
  if (D.firmalar != null && (typeof D.firmalar !== "object" || Array.isArray(D.firmalar))) delete D.firmalar;
  { const f = fiyatDuzelt(D.fiyat); if (f) D.fiyat = f; else delete D.fiyat; }
  copuTemizle();
}
let _kz = 0;
function kaydet() { clearTimeout(_kz); _kz = setTimeout(simdiKaydet, 100); }
function simdiKaydet() { clearTimeout(_kz); try { Y.kaydet(JSON.stringify(D)); } catch (x) {} hatirlatmaGonder(); }
/** Ödenmemiş faturaların son ödeme listesi telefona bırakılır; her sabah 10'da bildirim (APK 2.5+; eskisinde sessizce geçer). */
const asistanAcik = () => D.ayar.asistan === undefined ? !D.ayar.kilit : !!D.ayar.asistan;
function hatirlatmaGonder() {
  // Asistan'a bildirim ayarından bağımsız, gecikmişleri de içeren kendi listesi gider; kapalıysa boş.
  if (typeof Y.asistan === "function") yerel("asistan", !asistanAcik() ? "" : JSON.stringify(acikFaturalar().map(b => ({ad: b.bilgi.firma || b.ad, tutar: b.bilgi.toplam != null ? paraYaz(borcu(b.bilgi)) : "", vade: tarihSayi(b.bilgi.sonOdeme), kalan: b.bilgi.toplam != null ? borcu(b.bilgi) : null, no: b.bilgi.no || ""})).concat(D.belgeler.filter(b => b.sonTarih && !b.sonTarih.tamam).map(b => ({tur: "son", ad: b.sonTarih.tur + " · " + b.ad, vade: tarihSayi(b.sonTarih.tarih)}))).filter(o => Number.isFinite(o.vade)).sort((a, b) => a.vade - b.vade).slice(0, 200)));
  const l = D.ayar.hatirlat === false ? [] : acikFaturalar()
    .map(b => ({ad: b.bilgi.firma || b.ad, tutar: b.bilgi.toplam != null ? paraYaz(borcu(b.bilgi)) : "", vade: tarihSayi(b.bilgi.sonOdeme)}))
    .filter(o => Number.isFinite(o.vade) && o.vade > Date.now() - 5 * 864e5).sort((a, b) => a.vade - b.vade).slice(0, 50);
  // belge son tarihleri (garanti, kasko…): yalnız APK 2.7+ (köprü 9) doğru başlıkla bildirir; eskisine gönderilmez
  if (D.ayar.hatirlat !== false && +yerel("kopruSurum") >= 9) l.push(...D.belgeler.filter(b => b.sonTarih && !b.sonTarih.tamam)
    .map(b => ({tur: "son", ad: b.sonTarih.tur + " · " + b.ad, vade: tarihSayi(b.sonTarih.tarih), erken: erkenGun(b.sonTarih)}))
    .filter(o => Number.isFinite(o.vade) && o.vade > Date.now() - 3 * 864e5 && o.vade < Date.now() + 400 * 864e5).sort((a, b) => a.vade - b.vade).slice(0, 30));
  yerel("hatirlat", JSON.stringify(l));
}

const kimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const belge = id => D.belgeler.find(b => b.id === id);
const tarihYaz = z => { const d = new Date(z); return d.getDate() + " " + AYLAR[d.getMonth()] + " " + d.getFullYear(); };
const varsayilanAd = () => { const d = new Date(); return "Belge " + d.getDate() + " " + AYLAR[d.getMonth()].slice(0, 3) + " " + String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0"); };
const yeniBelge = () => { if (!D.ayar.yenilikGor && !D.belgeler.length && !D.cop.length) D.ayar.yenilikGor = ARAYUZ;   /* ilk belge: yeni kurulumda "güncellendi" kartı çıkmasın */
  const b = {id: "b" + kimlik().replace(/[^a-z0-9]/g, ""), ad: varsayilanAd(), adOto: true, olusma: Date.now(), guncel: Date.now(), sayfalar: []}; D.belgeler.push(b); return b; };
/** Belgede aranan sözcük: adında ya da okunan yazısında. Dönen: null (yok) / "" (adında) / yazıdan kısa parça. */
/** Arama için sadeleştirme: büyük/küçük ve Türkçe harf farkı gözetmez ("istanbul" → "ISTANBUL", "sok" → "ŞOK"). Uzunluk değişmez: bulunan yer asıl yazıda da aynı yerdir. */
const SADE_HARF = {"İ": "i", "I": "i", "ı": "i", "î": "i", "Î": "i", "Ş": "s", "ş": "s", "Ğ": "g", "ğ": "g", "Ü": "u", "ü": "u", "û": "u", "Û": "u", "Ö": "o", "ö": "o", "Ç": "c", "ç": "c", "â": "a", "Â": "a"};
const aramaSade = s => String(s || "").replace(/[İIıîÎŞşĞğÜüûÛÖöÇçâÂ]/g, c => SADE_HARF[c]).toLowerCase();
const _sade = new WeakMap();      // sayfa yazısı her tuşta yeniden sadeleştirilmesin
const sayfaSade = s => { const k = _sade.get(s); if (k && k.m === s.metin) return k.s; const y = aramaSade(s.metin); _sade.set(s, {m: s.metin, s: y}); return y; };
/** Aramanın kelimeleri; "₺" ve "tl" aranmaz. */
const araKelime = a => aramaSade(String(a || "").replace(/₺/g, " ")).split(/\s+/).filter((k, _, l) => k && (k !== "tl" || l.length === 1));
/** Belge aramaya uyuyor mu? null: uymuyor; "": ad uyuyor ya da arama boş; başka: nerede bulunduğu. Kelimelerin hepsi geçmeli, sırası önemsiz. */
function belgedeAra(b, ara) {
  const kel = araKelime(ara); if (!kel.length) return "";
  const x = b.bilgi || {}, hepsi = t => kel.every(k => t.includes(k)), ad = aramaSade(b.ad), firma = aramaSade(x.firma), no = aramaSade(x.no), not = aramaSade(b.not), etiket = aramaSade((b.etiket || []).join(" "));
  const tutarda = k => typeof x.toplam === "number" && k.length > 2 && /^\d[\d.,]*$/.test(k) && (/[.,]/.test(k) ? [paraYaz(x.toplam), x.toplam.toFixed(2).replace(".", ","), String(x.toplam)] : [String(x.toplam)]).some(t => t.includes(k));
  if (hepsi(ad)) return "";
  if (hepsi(firma)) return "Firma: " + x.firma;
  if (hepsi(no)) return "Belge no: " + x.no;
  if (kel.every(tutarda)) return "Toplam: " + paraYaz(x.toplam);
  if (hepsi(not)) return "Not: " + b.not.slice(0, 50).replace(/\s+/g, " ") + (b.not.length > 50 ? "…" : "");
  if (etiket && kel.every(k => etiket.includes(k.replace(/^#/, "")))) return "Etiket: " + b.etiket.filter(t => kel.some(k => aramaSade(t).includes(k.replace(/^#/, "")))).join(", ");
  const oz = aramaSade(ara).trim(), parca = s => { const m = sayfaSade(s), j = m.indexOf(oz), i = j >= 0 ? j : m.indexOf(kel.find(k => m.includes(k))), n = j >= 0 ? oz.length : kel[0].length;
    return (i > 18 ? "…" : "") + s.metin.slice(Math.max(0, i - 18), i + n + 26).replace(/\s+/g, " ") + "…"; };
  let s = b.sayfalar.find(s => s.metin && hepsi(sayfaSade(s))); if (s) return parca(s);
  // kelimeler ayrı yerlerde: biri firmada, biri tutarda, biri yazıda olabilir
  if (!kel.every(k => ad.includes(k) || firma.includes(k) || no.includes(k) || not.includes(k) || (etiket && etiket.includes(k)) || tutarda(k) || b.sayfalar.some(s => s.metin && sayfaSade(s).includes(k)))) return null;
  s = b.sayfalar.find(s => s.metin && kel.some(k => sayfaSade(s).includes(k))); return s ? parca(s) : x.firma ? "Firma: " + x.firma : "";
}
/** Küçük resim adresi. Telefonda https://tt.yerel/dosya/… (hızlı, önbellekli; v değişince yenilenir); tarayıcıda data URL. */
function onizleme(y, v) {
  if (window.Yerel) return "/dosya/" + y + "?v=" + (v || 0);
  if (!_onizleme.has(y)) _onizleme.set(y, yerel("resimOku", y) || ""); return _onizleme.get(y);
}
function resimYaz(y, d) { _onizleme.delete(y); return yerel("resimYaz", y, d); }

/** Kısa bildirim. geri verilirse "Geri al" düğmesi çıkar (7 saniye durur). */
function tost(m, geri) {
  const t = $("#tost"); t.textContent = m; T.tostGeri = typeof geri === "function" ? geri : null; t.classList.toggle("dugmeli", !!T.tostGeri);
  if (T.tostGeri) t.insertAdjacentHTML("beforeend", `<button data-a="tostgeri">Geri al</button>`);
  t.hidden = false; clearTimeout(tost._z); tost._z = setTimeout(() => { t.hidden = true; T.tostGeri = null; }, T.tostGeri ? 7000 : Math.max(2600, m.length * 55));
}
const bekle = (acik, m) => { $("#bekle").hidden = !acik; if (m) $("#bekle span").textContent = m; if (!acik) setTimeout(() => typeof guncellemeDene === "function" && guncellemeDene(), 50); };
/** Ağır işi ekran "İşleniyor" gösterdikten sonra çalıştırır. */
/** Tarayıcının İngilizce hata sözü yerine sade söz; bizim yazdığımız Türkçe ileti olduğu gibi kalır. */
const hataYaz = x => { const m = String(x && x.message || x || ""); return /memory|allocation|too large|quota/i.test(m) ? "telefonun belleği yetmedi" : /fetch|network|load|decode|source image/i.test(m) ? "dosya açılamadı" : x && /^(TypeError|RangeError|ReferenceError|DOMException|InvalidStateError|EncodingError)$/.test(x.name || "") ? "beklenmeyen bir sorun, yeniden dene" : m; };
const sonra = (m, is) => { bekle(true, m || "İşleniyor…"); setTimeout(async () => { try { await is(); } catch (x) { tost("Bir hata oldu: " + hataYaz(x)); } finally { bekle(false); } }, 40); };

// ------------------------------------------------------------------ ana ekranlar
function ciz() {
  $("#uyg").innerHTML = S.ekran === "belge" && belge(S.belge) ? belgeEkrani() : listeEkrani();
}

/** Hazır süzgeçler ve etiketler ("#etiket"). acik: acikFaturalar() (her belge için yeniden hesaplanmasın). */
const SUZGEC = [["buay", "Bu ay"], ["fatura", "Faturalar"], ["odenmemis", "Ödenmemiş"], ["yaklasan", "Süresi yaklaşan"], ["notlu", "Notlu"], ["yeniden", "Tutarı yeniden okunan"], ["arsiv", "Arşiv"]];
function suzgecUyar(b, s, acik) {
  if (s === "arsiv") return !!b.arsiv; if (b.arsiv && s !== "odenmemis" && s !== "yaklasan") return false;      // arşivdeki yalnız arşivde (ve ödenecek/süresi dolacak listesinde) görünür
  if (s[0] === "#") return (b.etiket || []).includes(s.slice(1));
  if (s === "buay") { const n = new Date(), z = new Date(b.olusma); return z.getFullYear() === n.getFullYear() && z.getMonth() === n.getMonth(); }
  if (s === "fatura") return !!b.bilgi;
  if (s === "odenmemis") return acik.includes(b);
  if (s === "yaklasan") return (b.sonTarih && !b.sonTarih.tamam && kalanGun(b.sonTarih.tarih) <= erkenGun(b.sonTarih)) || (acik.includes(b) && kalanGun(b.bilgi.sonOdeme) <= 10);
  if (s === "notlu") return !!b.not;
  if (s === "yeniden") return !!b.bilgi && b.bilgi.onceki != null && b.bilgi.onceki !== b.bilgi.toplam;
  return true;
}
const tumEtiketler = () => { const m = new Map(); for (const b of D.belgeler) for (const t of b.etiket || []) m.set(t, (m.get(t) || 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr")); };
function suzgecSatiri(acik) {
  const et = tumEtiketler(); if (D.belgeler.length < 4 && !et.length && !S.suz && !D.belgeler.some(b => b.arsiv)) return "";
  const kl = D.belgeler.filter(b => !S.klasor || b.klasor === S.klasor), say = s => kl.filter(b => suzgecUyar(b, s, acik)).length;
  const l = SUZGEC.map(([k, ad]) => [k, ad, say(k)]).concat(et.map(([t]) => ["#" + t, "#" + t, say("#" + t)])).filter(x => x[2] || x[0] === S.suz);
  if (S.suz && !l.some(x => x[0] === S.suz)) S.suz = "";
  return l.length ? `<div class="arac-satir suzgec">${l.map(([k, ad, n]) => `<button class="cip ${S.suz === k ? "secili" : ""}" data-a="suz" data-s="${e(k)}">${e(ad)} <small>${n}</small></button>`).join("")}</div>` : "";
}
const YENILIK = {35: [
  ["Bitiş tarihini kendisi bulur", "Garanti, sigorta, sözleşme ya da kimlik tarayınca yazıda geçen bitiş günü sorulur. “Evet” dersen yaklaşınca haber verir. Garanti süresi (24 ay, 3 yıl) yazıyorsa hesaplar."],
  ["Bulunan tarihler tek sayfada", "Eski belgelerinde de tarih varsa ana ekranda çıkar: hepsine bir kez bak, doğru olanları kaydet."],
  ["Sayfaya ok, daire, kutu, tik", "Sayfaya dokun, “Kalemle yaz, işaretle”yi aç, “İşaret”i seç. Yanlış olursa geri al."]
], 34: [
  ["Menüler başlıklara ayrıldı", "Ayarlar ve belge menüsü konularına göre dizildi; hiçbir şey kaldırılmadı. Her pencere artık en üstten açılır."],
  ["İlk açılış daha anlaşılır", "Adımlar düzgün okunur, “Nasıl kullanılır?” düğmesi öne çıktı. Yeni kurulumda “güncellendi” kartı çıkmaz."],
  ["Büyük yazıda rahat okunur", "Belge adı iki satıra iner, bildirimler dar sütuna sıkışmaz; hatalar Türkçe ve kısa yazılır."]
], 33: [
  ["Belgedeki numaralar", "Okunan yazıdaki IBAN, telefon, abone no ve adresleri tek dokunuşla kopyala. IBAN'ın sağlaması denetlenir."],
  ["Belge paketleri", "Araç, ev ya da başvuru için gereken belgeleri listele; eksiği gör, hepsini tek PDF gönder. Ayarlar'da."],
  ["Arşiv", "Geçen yılın belgelerini listeden kaldır. Silinmez, aramada yine çıkar."],
  ["Kopyası kime verildi?", "Kimliğinin, ruhsatının kopyasını kime verdiğini yaz. Filigranlı PDF paylaşınca kendiliğinden yazılır."],
  ["Sayfayı yeniden çek", "Bulanık çıkan sayfaya dokun › Yeniden çek. Yenisi aynı sıraya girer, eskisi 30 gün çöp kutusunda durur."],
  ["Sıralama ve görünüm", "Belgenin tarihine, taranma gününe ya da kapladığı yere göre sırala; sıkışık liste; ay başlıkları."],
  ["Küçük düzeltmeler", "Belgeden dönünce liste kaldığı yerde durur. Geri tuşu aramayı kapatır. Silinen not, son tarih, klasör geri alınır."]
], 32: [
  ["Fiyat Hafızası", "Market fişini tara, aynı ürünü daha önce kaça aldığını gör. Yanlış okunan satırı düzeltebilirsin."],
  ["Süreli belgeler", "Pasaport için 6 ay, ehliyet için 60 gün önceden haber. Erken haber 3.3 sürümüyle gelir."],
  ["Birleştirme", "Belgeleri istediğin sırayla birleştir, vazgeçersen geri al."],
  ["Kimlik fotokopisi", "Seçtiğin iki sayfadan tek sayfa hazırlar."]
], 31: [
  ["Fatura tutarları daha doğru", "“KDV %20 150,00” gibi satırlar artık yanlış okunmuyor; ara toplam (KDV hariç) toplam sanılmıyor; adresteki “No: 12/A” belge numarası sayılmıyor. Eski faturaların bilgisi bir kez yeniden çıkarıldı; ödenmiş ve muhasebeciye verilmişlerin tutarına dokunulmadı."],
  ["Faturanın karekodu", "e-Fatura ve e-Arşiv faturanın üstündeki karekod kendiliğinden okunur; tarih, belge no, toplam ve KDV oradan alınır (yazı okumadan çok daha güvenilir)."],
  ["Etiketler ve hazır süzgeçler", "Belgeye etiket koy (Garanti, Vergi, Araç…). Listenin üstünde: Bu ay, Faturalar, Ödenmemiş, Süresi yaklaşan."],
  ["Silineni geri al", "Belge ya da sayfa silince alttaki “Geri al”a dokun. Çöp kutusu yine 30 gün saklar."],
  ["Firmalar, yıl özeti, istatistik", "Muhasebe listesinde: firma rehberi (toplam ve borç, adını düzelt), ay ay yıl özeti (Excel), geçen yıl. Ayarlar'da istatistik."],
  ["Buruşuk fiş görünümü, eğik çekim", "Yeni “Buruşuk fiş” görünümü kat izini ve gölgeyi siler. Eğik çekilen sayfa artık basık çıkmaz. Kitap ikiye bölünürken cilt yeri bulunur."],
  ["Toplu tarama", "Kâğıt değişmeden aynı sayfayı ikinci kez çekmez; “Sonuncuyu sil” ile hatalı çekimi atarsın. Çekimler telefona yazılır, bellek dolmaz."],
]};
/** Arayüz güncellendiyse ana ekranda küçük bir "Yenilikler" kartı çıkar (ilk kurulumda çıkmaz). */
function yenilikKarti() {
  const g = D.ayar.yenilikGor || 0; if (g >= ARAYUZ || !YENILIK[ARAYUZ]) return "";
  if (!g && !D.belgeler.length && !D.cop.length) return "";            // yeni kurulum: anlatılacak "eski" yok
  return `<div class="odeme yenilik"><span><b>Uygulama güncellendi</b><small>${(n => n ? `${n} faturanın toplamı yeniden okundu ve değişti; “Tutarı yeniden okunan” süzgecinden kontrol et. ` : "")(D.belgeler.filter(b => suzgecUyar(b, "yeniden", [])).length)}${YENILIK[ARAYUZ].slice(0, 3).map(x => e(x[0])).join(" · ")}…</small></span><button data-a="yenilik">Neler değişti?</button><button class="ikinci" data-a="yenilikkapat">Kapat</button></div>`;
}
function yenilikSayfasi() {
  const l = Object.keys(YENILIK).map(Number).sort((a, b) => b - a).flatMap(n => YENILIK[n]);
  sayfaAc(`<h3>Yenilikler</h3>${l.map(x => `<div class="not yeni-madde"><b>${e(x[0])}</b><br>${e(x[1])}</div>`).join("")}<div class="dugmeler"><button class="dugme ana genis" data-a="yenilikkapat">Tamam</button></div>`);
}
function rehberSayfasi() {
  const m = [["kamera", "Tara", "“Belge tara”ya dokun, kâğıdı düz ve koyu bir zemine koy. Kenarı bulunca kendisi çeker. Çok sayfa için “Toplu”yu aç."],
    ["kirp", "Düzelt", "Köşeler yanlışsa sürükle. Görünümü seç: Belge, Buruşuk fiş, Siyah-beyaz…"],
    ["yazi", "Yazı okunur", "Sayfadaki yazı telefonda okunur; belgeleri içindeki kelimeyle ararsın. Faturanın firması, tarihi, tutarı kendiliğinden çıkar — yine de kontrol et."],
    ["paylas", "Gönder", "PDF (istersen şifreli ya da filigranlı), JPG ya da tek uzun resim olarak paylaş."],
    ["fis", "Fatura takibi", "Faturaya son ödeme tarihi yaz: yaklaşınca bildirir. “Ödendi” de, kısmi ödeme yaz. Muhasebe listesini Excel olarak muhasebecine gönder."],
    ["indir", "Yedekle", "Belgeler yalnızca bu telefonda durur. Ayarlar › Bütün belgeleri yedekle; dosyayı başka bir yere de koy."]];
  sayfaAc(`<h3>Nasıl kullanılır?</h3>${m.map(x => `<div class="secim duz">${svg(x[0])}<span>${x[1]}<small>${x[2]}</small></span></div>`).join("")}<div class="dugmeler"><button class="dugme ana genis" data-a="kapat">Anladım</button></div>`);
}
function listeEkrani() {
  const ara = aramaSade(S.ara.trim()), bul = new Map(), acik = acikFaturalar();
  if (S.klasor && !D.klasorler.some(k => k.id === S.klasor)) S.klasor = "";
  const suzgec = S.secim ? "" : suzgecSatiri(acik);
  for (const b of D.belgeler) { if (S.klasor && b.klasor !== S.klasor) continue; if (S.suz ? !suzgecUyar(b, S.suz, acik) : b.arsiv && !ara) continue; const r = belgedeAra(b, ara); if (r !== null) bul.set(b, r); }
  const l = belgeSirala([...bul.keys()]); S.sysec = null;
  const apk = yerel("apkBekleyen"), sec = S.secim;
  const ust = sec ? `<div class="ust secust"><button class="simge" data-a="secimbitir" title="Seçimi bitir">${svg("sol")}</button><h1 style="flex:1">${sec.size} seçili</h1><button class="simge" data-a="tumunusec" title="Tümünü seç">${svg("tamam")}</button></div>
      <div class="arac-satir secarac"><button class="cip" data-a="secpdf">${svg("paylas")}Tek PDF</button><button class="cip" data-a="secetiket">${svg("kalem")}Etiketle</button><button class="cip" data-a="secarsiv">${svg("kutu")}${[...sec].every(id => (belge(id) || {}).arsiv) ? "Arşivden çıkar" : "Arşivle"}</button><button class="cip" data-a="secsabit">${svg("yildiz")}Sabitle</button></div>`
    : `<div class="ust"><div><small class="solgun">Belgelerin telefonda kalır</small><h1>Tatlı Tarayıcı</h1></div><button class="simge" data-a="genelayar" title="Ayarlar">${svg("ayar")}</button></div>`;
  const klasorler = D.belgeler.length || D.klasorler.length ? `<div class="arac-satir klasorler"><button class="cip ${S.klasor ? "" : "secili"}" data-a="klasor" data-k="">Tümü</button>${D.klasorler.map(k => `<button class="cip ${S.klasor === k.id ? "secili" : ""}" data-a="klasor" data-k="${k.id}">${svg("klasor")}${e(k.ad)} <small>${D.belgeler.filter(b => b.klasor === k.id && !b.arsiv).length}</small></button>`).join("")}<button class="cip" data-a="klasorekle">${svg("arti")}Klasör</button></div>` : "";
  return `${ust}
    ${apk && !sec ? `<div class="bilgi" data-a="apkkur" style="margin:0 0 14px"><b>Yeni sürüm hazır</b> · kurmak için dokun</div>` : ""}
    ${D.belgeler.length > 1 && !sec ? `<div class="ara-satir"><input class="ara" id="ara" placeholder="Ad ya da yazı içinde ara…" value="${e(S.ara)}"><button class="simge" data-a="sira" title="Sırala ve görünüm">${svg((SIRALAR.find(x => x[0] === D.ayar.sira) || SIRALAR[0])[2])}</button></div>` : ""}
    ${klasorler}${suzgec}
    ${sec || S.ara || S.suz ? "" : yenilikKarti()}
    ${sec || S.ara ? "" : ocrUyari() + odemeKarti() + sonTarihKarti() + tarihKartiListe()}
    ${sec || S.ara ? "" : muhasebeHatirlat() + yedekHatirlat() + arsivKarti()}
    ${sec ? "" : muhasebeOzet(l)}
    ${l.length ? `<div class="izgara${D.ayar.gorunum === "liste" ? " sikisik" : ""}">${l.map((b, i) => `${ayBasligi(l, i)}<div class="bk ${sec && sec.has(b.id) ? "secili" : ""}" data-a="ac" data-id="${b.id}"><div class="on" style="background-image:url('${b.sayfalar[0] ? onizleme(b.sayfalar[0].k, b.guncel) : ""}')"><em>${b.sayfalar.length} sayfa</em>${sec ? `<i class="isaret">${sec.has(b.id) ? svg("tamam") : ""}</i>` : b.sabit ? `<i class="sabit" title="Başa sabitlendi">${svg("yildiz")}</i>` : ""}</div>
        <div class="ad"><b>${e(b.ad)}</b><small>${b.arsiv && S.suz !== "arsiv" ? "arşivde · " : ""}${bul.get(b) ? `<mark>${e(bul.get(b))}</mark>` : tarihYaz(siraZaman(b))}${D.ayar.sira === "boyut" && !bul.get(b) ? " · " + baytYaz(belgeBayt(b)) : ""}${(b.etiket || []).length && !bul.get(b) ? ` · <i class="etk">${e(b.etiket.map(t => "#" + t).join(" "))}</i>` : ""}</small></div></div>`).join("")}</div>`
      : D.belgeler.length ? `<div class="bos">${S.suz ? `Bu süzgece uyan belge yok${ara ? " (aramayla birlikte)" : ""}.<br><button class="dugme kucuk" data-a="suz" data-s="" style="margin:12px auto 0">Süzgeci kaldır</button>` : !ara && D.belgeler.some(b => b.arsiv && (!S.klasor || b.klasor === S.klasor)) ? `Buradaki belgelerin hepsi arşivde.<br><button class="dugme kucuk" data-a="arsivac" style="margin:12px auto 0">Arşivi aç</button>` : S.klasor && !ara ? "Bu klasör boş. Bir belgeyi basılı tutup seç, sonra <b>Taşı</b>." : `Aramaya uyan belge yok. Kelimeyi kısaltmayı dene; yazısı henüz okunmamış sayfalarda arama yapılamaz.${D.cop.length ? `<br><button class="dugme kucuk" data-a="cop" style="margin:12px auto 0">Çöp kutusuna bak (${D.cop.length})</button>` : ""}`}</div>`
      : `<div class="bos"><div class="ki">${svg("tara")}</div><b style="color:var(--yazi);font-size:18px">İlk belgeni tara</b><br>Faturayı, sözleşmeyi, irsaliyeyi düz bir yere koy ve fotoğrafını çek. Kenarları bulur, eğikliği düzeltir, gölgeyi temizler ve PDF yapar.
          <div class="adimlar"><div><i>1</i><span>Aşağıdaki <b>Belge tara</b> düğmesine dokun</span></div><div><i>2</i><span>Kâğıdı koyu bir zemine koy; kenarı bulunca kendisi çeker</span></div><div><i>3</i><span>Görünümü seç, kaydet, PDF olarak gönder</span></div></div>
          <button class="dugme kucuk" data-a="rehber" style="margin:14px auto 0">Nasıl kullanılır?</button>${D.cop.length ? `<button class="dugme kucuk" data-a="cop" style="margin:10px auto 0">Çöp kutusu (${D.cop.length})</button>` : ""}</div>`}
    ${sec ? "" : `<div class="not" style="text-align:center;margin-top:26px">Tatlı Tarayıcı ${e(yerel("surum") || "")} · arayüz ${ARAYUZ}${(d => d ? " · " + e(d) : "")(yerel("guncellemeDurumu"))}${D.belgeler.length > 1 ? "<br>Birden çok belge seçmek için birini basılı tut." : ""}</div>`}
    ${sec ? `<div class="alt-dugmeler"><button class="dugme" data-a="secsil">${svg("sil")}Sil</button><button class="dugme" data-a="secbirlestir">${svg("belge")}Birleştir</button><button class="dugme ana genis" data-a="sectasi">${svg("klasor")}Taşı</button></div>`
      : `<div class="alt-dugmeler"><button class="dugme" data-a="diger">${svg("arti")}Diğer</button><button class="dugme ana genis" data-a="kamera">${svg("kamera")}Belge tara</button></div>`}`;
}

/** Tarama yolları: canlı kamera, galeri, kimlik kartı, telefonun kendi kamerası. */
function taramaSecenek(hedef) {
  T.hedefSecim = hedef || null;
  sayfaAc(`<h3>${hedef ? "Sayfa ekle" : "Yeni tarama"}</h3>${secim("tkamera", "kamera", "Belge tara", "Kenarı canlı gösterir, sabit durunca kendisi çeker")}
    ${secim("tgaleri", "resim", "Galeriden seç", "Birden çok fotoğraf seçebilirsin")}
    ${hedef ? "" : secim("tkimlik", "kimlik", "Kimlik kartı", "Ön ve arka yüz tek A4 sayfada, gerçek boyutunda")}
    ${hedef ? "" : secim("fiyat", "fis", "Fiyat Hafızası", "Ürünü daha önce kaça almıştın?")}
    ${secim("tsistem", "tara", "Telefonun kamerasıyla", "En yüksek çözünürlük; kenarı sonra ayarlarsın")}
    ${hedef ? "" : secim("tqr", "ara", "QR kod oku", "Bağlantı, Wi-Fi şifresi, yazı")}${!hedef && (D.qrGecmis || []).length ? secim("qrgecmis", "saat", "Okunan QR kodlar", D.qrGecmis.length + " kayıt") : ""}`);
}

function metinDurum(b) {
  const n = b.sayfalar.length, ok = b.sayfalar.filter(s => s.okundu === 1).length, sirada = b.sayfalar.some(s => OCR.kuyruk.some(q => q.s === s));
  return sirada ? `Okunuyor ${ok}/${n}` : ok ? "Yazı" : "Yazıyı oku";
}

/** Sayfanın okunan yazısında aranan sözcük kaç kez geçiyor (Türkçe büyük/küçük harf duyarsız). */
function eslesmeSay(s, ara) {
  const a = aramaSade(String(ara || "").trim()); if (!a || !s.metin) return 0;
  const m = sayfaSade(s); let n = 0, i = -1; while ((i = m.indexOf(a, i + 1)) >= 0) n++;
  const kel = n ? [] : araKelime(a); if (n || !kel.length) return n;       // yan yana geçmiyorsa: bütün kelimeler bu sayfada mı
  return Math.min(...kel.map(k => m.split(k).length - 1));
}
/** Sayfa resmi; arama varsa eşleşen kelimelerin üstü sarı işaretli (kelime konumları yazı okumadan gelir). */
function isaretliSayfa(s) {
  const a = aramaSade(String(S.belgeAra || "").trim()), parcalar = araKelime(a);
  const kutular = a && s.m ? s.m.filter(k => { const t = aramaSade(k[0]); return parcalar.some(p => t.includes(p) || (p.length > 3 && p.includes(t) && t.length > 2)); }) : [];
  return `<div class="isaretli"><div class="isaretli-ic"><img src="${yerel("resimOku", s.y)}">${kutular.map(k => `<i style="left:${k[1] / 10}%;top:${k[2] / 10}%;width:${k[3] / 10}%;height:${k[4] / 10}%"></i>`).join("")}</div></div>
    ${a && !kutular.length && eslesmeSay(s, a) ? `<div class="not">Yazıda geçiyor ama yeri işaretlenemedi (yazı elle düzeltilmiş olabilir).</div>` : ""}`;
}

function belgeEkrani() {
  const b = belge(S.belge);
  if (S.belgeAraId !== S.belge) { S.belgeAra = ""; S.belgeAraId = S.belge; }   // başka belgeye geçilince eski arama taşınmaz
  if (S.belgeAra && !S.belgeAra.trim()) S.belgeAra = "";
  if (S.sysec && S.sysBelge !== b.id) S.sysec = null;            // seçim başka belgede başladıysa (paylaşımla yeni belge geldi) biter
  if (S.sysec) for (const s of [...S.sysec]) if (!b.sayfalar.includes(s)) S.sysec.delete(s);      // başka belgeden kalan seçim
  if (S.sysec) return `<div class="baslik"><button class="simge" data-a="sysecbitir" title="Seçimi bitir">${svg("sol")}</button><h1>${S.sysec.size ? S.sysec.size + " sayfa seçili" : "Sayfa seç"}</h1><button class="simge" data-a="systumu" title="Tümünü seç">${svg("tamam")}</button></div>
    <div class="solgun" style="margin:4px 2px 12px;font-size:14px">${e(b.ad)}</div>
    <div class="sayfalar">${b.sayfalar.map((s, j) => `<div class="sy ${S.sysec.has(s) ? "secili" : ""}" data-a="sysec" data-n="${j}" style="background-image:url('${onizleme(s.k, b.guncel)}')"><em>${j + 1}</em><i class="isaret">${S.sysec.has(s) ? svg("tamam") : ""}</i></div>`).join("")}</div>
    ${S.sysec.size === 2 ? `<button class="dugme kucuk" data-a="sysiki" style="margin:12px auto 0">${svg("kimlik")}Ön ve arka yüzü tek sayfaya koy</button>` : ""}
    <div class="alt-dugmeler dortlu"><button class="dugme" data-a="syssil">${svg("sil")}Sil</button><button class="dugme" data-a="sysdondur">${svg("dondur")}Döndür</button><button class="dugme" data-a="systasi">${svg("belge")}Taşı</button><button class="dugme ana" data-a="syspdf">${svg("paylas")}PDF</button></div>`;
  return `<div class="baslik"><button class="simge" data-a="liste" title="Listeye dön">${svg("sol")}</button><h1 data-a="adver">${e(b.ad)}</h1><button class="simge" data-a="belgemenu" title="Belge menüsü">${svg("nokta")}</button></div>
    <div class="solgun" style="margin:4px 2px 12px;font-size:14px">${b.sayfalar.length} sayfa · ${tarihYaz(b.guncel)} · ${D.ayar.a4 ? "A4" : "Fotoğraf boyutu"} · ${(KALITE[D.ayar.kalite] || KALITE.yuksek)[0]} · PDF yaklaşık ${baytYaz(boyutTahmini(b, D.ayar.kalite))}</div>
    ${(b.etiket || []).length ? `<div class="arac-satir etiketler" data-a="etiket">${b.etiket.map(t => `<span class="cip">#${e(t)}</span>`).join("")}</div>` : ""}
    ${b.bilgi ? bilgiKarti(b) : ""}${fiyatKarti(b)}
    ${b.sonTarih ? (g => `<div class="odeme ${b.sonTarih.tamam ? "" : g < 0 ? "gecik" : g <= erkenGun(b.sonTarih) ? "yakin" : ""}" data-a="sontarih" style="margin-bottom:10px"><span><b>${e(b.sonTarih.tur)}: ${e(b.sonTarih.tarih)}</b><small>${b.sonTarih.tamam ? "Tamamlandı olarak işaretli" : g < 0 ? -g + " gün önce bitti" : g === 0 ? "bugün bitiyor" : g + " gün kaldı"}</small></span>${svg("kalem")}</div>`)(kalanGun(b.sonTarih.tarih)) : tarihKartiBelge(b)}
    ${b.arsiv ? `<div class="cuzdan"><span>Bu belge arşivde</span><button data-a="barsiv">Listeye geri al</button></div>` : ""}${(b.verilen || []).length ? `<div class="cuzdan" data-a="verilen"><span>Kopyası verildi: ${e(b.verilen[0].kime)} · ${tarihYaz(b.verilen[0].z)}${b.verilen.length > 1 ? ` (+${b.verilen.length - 1})` : ""}</span><button>Tümü</button></div>` : ""}
    ${b.not ? `<div class="kart belge-not" data-a="notver">${svg("kalem")}<span>${e(b.not)}</span></div>` : ""}
    <div class="arac-satir"><button class="cip" data-a="metin">${svg("yazi")}${metinDurum(b)}</button>${(n => n ? `<button class="cip" data-a="numaralar">${svg("kopya")}Numaralar <small>${n}</small></button>` : "")(belgeNo(b).length)}<button class="cip" data-a="jpgpaylas">${svg("resim")}Resim</button>${b.sayfalar.length > 1 ? `<button class="cip" data-a="sysecbasla">${svg("tamam")}Seç</button>` : ""}<button class="cip" data-a="belgemenu">${svg("ayar")}Ayarlar</button></div>
    ${b.sayfalar.some(s => s.okundu === 1) ? `<div class="ara-satir"><input class="ara" id="bara" placeholder="Bu belgenin yazısında ara…" value="${e(S.belgeAra || "")}"></div>` : ""}
    ${S.belgeAra ? `<div class="not" style="margin:-6px 2px 10px">${(n => n ? `"${e(S.belgeAra)}" ${n} yerde geçiyor; sayfaya dokununca işaretli görünür.` : `"${e(S.belgeAra)}" bu belgede yok.`)(b.sayfalar.reduce((t, s) => t + eslesmeSay(s, S.belgeAra), 0))}</div>` : ""}
    <div class="sayfalar">${b.sayfalar.map((s, j) => `<div class="sy ${S.belgeAra && !eslesmeSay(s, S.belgeAra) ? "soluk" : ""}" data-a="sayfa" data-j="${j}" style="background-image:url('${onizleme(s.k, b.guncel)}')"><em>${j + 1}</em>${S.belgeAra && eslesmeSay(s, S.belgeAra) ? `<i class="bulundu">${eslesmeSay(s, S.belgeAra)}</i>` : ""}${s.imzalar && s.imzalar.length ? `<i class="rozet">${svg("imza")}</i>` : ""}</div>`).join("")}
      <div class="sy ekle" data-a="sayfaekle">${svg("arti")}Sayfa ekle</div></div>
    <div class="alt-dugmeler"><button class="dugme" data-a="paylas">${svg("paylas")}Paylaş</button><button class="dugme ana genis" data-a="pdf">${svg("indir")}PDF olarak kaydet</button></div>`;
}

/** Belgeden listeye dönüş: liste kaldığı yerde durur. */
function listeyeDon() { S.ekran = "liste"; ciz(); window.scrollTo(0, S.listeY || 0); }

// ------------------------------------------------------------------ alt sayfa
function sayfaAc(h) {   // aynı sayfa tazelenirse (ayar değişti) yeri korunur; yeni sayfa hep üstten başlar
  const s = $("#sayfa"), ad = () => ($("h3", s) || {}).textContent, once = s.hidden ? null : ad(), y = s.scrollTop;
  s.innerHTML = h; s.hidden = false; $("#perde").hidden = false; s.scrollTop = once && once === ad() ? y : 0;
}
function sayfaKapat() { T.osec = null; $("#sayfa").hidden = true; $("#perde").hidden = true; T.tasinacak = null; setTimeout(guncellemeDene, 50); }
const secim = (a, ikon, ad, alt, ek) => `<button class="secim ${ek || ""}" data-a="${a}">${svg(ikon)}<span>${ad}${alt ? `<small>${alt}</small>` : ""}</span></button>`;

// ------------------------------------------------------------------ tarama akışı
/** Yeni tarama: hedef belge yoksa yeni belge açılır. */
function taramaBasla(kaynak, hedef, mod) {
  T.degis = null; T.hedef = hedef || null; T.duzen = null; T.mod = mod || null; T.parca = []; T.toplam = 0; T.sonBelge = null; T.filtre = mod === "kimlik" ? "canli" : D.ayar.filtre;
  if (kaynak === "canli") canliKamera(mod === "kimlik" ? "Kimlik · ön yüz" : "", mod === "kimlik");
  else disariCik(kaynak === "kamera" ? "kamera" : "galeri");
}

// Java (ya da tarayıcıdaki dosya seçici) hazırlanmış görsellerin yollarını verir.
window.resimGeldi = async (json, hata, pdfJson) => {
  if (T.osec) sayfaKapat();        // seçim açıkken başka uygulamadan görsel geldi: geri tuşu gizli seçimde takılmasın
  // Bizim açtığımız kamera/galeri seçimi değilse (başka uygulamadan paylaşım) eski hedef belge kullanılmaz: yeni belge olur.
  if (!T.bekliyor && !T.acik) T.hedef = T.degis = null;
  T.bekliyor = false;
  let l = [], p = []; try { l = JSON.parse(json) || []; } catch (x) {} try { p = JSON.parse(pdfJson || "[]") || []; } catch (x) {}
  if (hata) tost(hata);
  if (p.length) await pdfAl(p);
  if (!l.length) return;
  T.kuyruk.push(...l); T.toplam = (T.acik ? T.toplam : 0) + l.length;
  if (!T.acik) siradaki();
};

/** Galeriden / telefonun kamerasından gelen fotoğrafın çalışma boyutu (en uzun kenar). Eskiden 2400'dü: fotoğrafın ortasındaki dar, uzun fiş ~550 piksele düşüp okunmuyordu. */
const KAYNAK_UZUN = 3400;
function siradaki() {
  if (!T.kuyruk.length) { taramaBitti(); return; }
  const y = T.kuyruk.shift(); T.acik = true; T.gelen = y;
  sonra("Kenarlar aranıyor…", async () => {
    const d = yerel("resimOku", y); if (!d) throw new Error("görsel okunamadı");
    T.c = tuvaleCiz(await resimYukle(d), KAYNAK_UZUN); T.kose = kenarBul(T.c); T.otomatik = true;
    kirpmaCiz();
  });
}

/** İçe alınan PDF'ler: sayfalar kırpılmadan, olduğu gibi kaydedilir (yazıları da okunur). */
async function pdfAl(l) {
  bekle(true, "PDF alınıyor…");
  try {
    for (const pd of l) {
      let b = T.hedef ? belge(T.hedef) : null;
      if (!b) { b = yeniBelge(); if (pd.ad) { b.ad = String(pd.ad).slice(0, 60); b.adOto = false; } }
      for (const [j, y] of (pd.sayfalar || []).entries()) {
        bekle(true, "PDF alınıyor… " + (j + 1) + " / " + pd.sayfalar.length);
        const d = yerel("resimOku", y); if (!d) continue;
        await sayfaYaz(b, null, null, sayfaTuvali(await resimYukle(d)), "orijinal", {p: 0, k: 0}, null);
        yerel("resimSil", y);
      }
      if (!b.sayfalar.length) { D.belgeler = D.belgeler.filter(x => x !== b); continue; }
      T.sonBelge = b.id;
      tost(pd.kesik ? "PDF'in ilk 60 sayfası alındı." : pd.sayfalar.length + " sayfalık PDF alındı.");
    }
    simdiKaydet(); if (!T.acik) T.hedef = null;
    if (T.sonBelge && !T.acik) { S.ekran = "belge"; S.belge = T.sonBelge; ciz(); }
  } catch (x) { tost("PDF alınamadı: " + hataYaz(x)); }
  finally { bekle(false); }
}

function taramaBitti() {
  kameraKapat();
  T.acik = false; T.c = T.duz = null; T.mod = null; T.parca = []; T.hedef = null;   // paylaşımla sonra gelen fotoğraf eski belgeye eklenmesin
  $("#tam").hidden = true; $("#tam").innerHTML = "";
  if (T.sonBelge) { S.ekran = "belge"; S.belge = T.sonBelge; }
  const degisti = sayfaDegistir(); ciz(); setTimeout(guncellemeDene, 50); return degisti;
}

/** Ekran koordinatıyla görsel koordinatı arasında ölçek. */
function sahneOlcek() {
  const s = $(".sahne"), w = s.clientWidth, h = s.clientHeight, p = 24, k = Math.min((w - 2 * p) / T.c.width, (h - 2 * p) / T.c.height);
  return {k, x: (w - T.c.width * k) / 2, y: (h - T.c.height * k) / 2};
}

function kirpmaCiz() {
  const sira = T.toplam > 1 ? ` · ${T.toplam - T.kuyruk.length} / ${T.toplam}` : "";
  $("#tam").hidden = false;
  $("#tam").innerHTML = `<div class="tust"><button class="simge" data-a="taramaiptal">${svg("arti").replace("<svg", '<svg style="transform:rotate(45deg)"')}</button><b>Kenarları ayarla${sira}</b><button class="simge" data-a="kosedegis" title="Otomatik / tümü">${svg(T.otomatik ? "kirp" : "tara")}</button></div>
    <div class="sahne"></div>
    <div class="talt"><div class="ipucu">Köşeleri sürükleyerek belgenin kenarına oturt.</div>
      <div class="satir2"><button class="dugme" data-a="kdondur">${svg("dondur")}Döndür</button><button class="dugme ana" data-a="ileri">Devam ${svg("ileri")}</button></div></div>`;
  const s = $(".sahne"); s.appendChild(T.c);
  const o = sahneOlcek(); Object.assign(T.c.style, {width: T.c.width * o.k + "px", height: T.c.height * o.k + "px", left: o.x + "px", top: o.y + "px", transform: "none"});
  s.insertAdjacentHTML("beforeend", `<svg id="kat"></svg><div class="buyutec" hidden><canvas width="110" height="110"></canvas></div>`);
  koseCiz();
  s.onpointerdown = tutBasla;
}

function koseCiz() {
  const o = sahneOlcek(), p = T.kose.map(([x, y]) => [x * o.k + o.x, y * o.k + o.y]);
  $("#kat").innerHTML = `<polygon points="${p.map(q => q.join(",")).join(" ")}"/>` + p.map((q, j) => `<circle class="tut" cx="${q[0]}" cy="${q[1]}" r="11" data-j="${j}"/>`).join("");
}

let _tut = -1;
function tutBasla(ev) {
  const o = sahneOlcek(), r = $(".sahne").getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top;
  // en yakın köşe (parmak için geniş alan: 48 px)
  let en = -1, ed = 48;
  T.kose.forEach(([x, y], j) => { const d = Math.hypot(x * o.k + o.x - mx, y * o.k + o.y - my); if (d < ed) { ed = d; en = j; } });
  if (en < 0) return;
  _tut = en; $(".sahne").setPointerCapture(ev.pointerId);
  $(".sahne").onpointermove = tutTasi; $(".sahne").onpointerup = $(".sahne").onpointercancel = tutBirak;
  tutTasi(ev);
}
function tutTasi(ev) {
  if (_tut < 0) return;
  const o = sahneOlcek(), r = $(".sahne").getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top;
  T.kose[_tut] = [Math.min(T.c.width, Math.max(0, (mx - o.x) / o.k)), Math.min(T.c.height, Math.max(0, (my - o.y) / o.k))];
  T.otomatik = false; koseCiz();
  // büyüteç: parmağın altını görmek için, köşenin üstünde 2,5 kat yakın görüntü
  const b = $(".buyutec"), [kx, ky] = T.kose[_tut], z = 2.5 / o.k * o.k, bx = b.querySelector("canvas").getContext("2d");
  b.hidden = false; b.style.left = Math.min(r.width - 120, Math.max(10, mx - 55)) + "px"; b.style.top = Math.max(10, my - 150) + "px";
  const yar = 55 / (o.k * 2.5);
  bx.fillStyle = "#000"; bx.fillRect(0, 0, 110, 110); bx.drawImage(T.c, kx - yar, ky - yar, yar * 2, yar * 2, 0, 0, 110, 110);
  bx.strokeStyle = "#4C8DF6"; bx.lineWidth = 2; bx.beginPath(); bx.moveTo(55, 40); bx.lineTo(55, 70); bx.moveTo(40, 55); bx.lineTo(70, 55); bx.stroke();
  void z;
}
function tutBirak() { _tut = -1; const b = $(".buyutec"); if (b) b.hidden = true; }

function filtreCiz() {
  $("#tam").innerHTML = `<div class="tust"><button class="simge" data-a="geriKirp">${svg("sol")}</button><b>Görünümü seç</b><button class="simge" data-a="fdondur">${svg("dondur")}</button></div>
    <div class="sahne" id="fsahne"></div>
    ${T.bulanik ? `<div class="uyari">Fotoğraf bulanık görünüyor; yazılar okunmayabilir. <button data-a="yenidencek">Yeniden çek</button></div>` : ""}
    <div class="talt"><div class="cipler">${FILTRELER.map(([k, ad]) => `<button class="cip ${T.filtre === k ? "secili" : ""}" data-a="filtre" data-f="${k}">${ad}</button>`).join("")}</div>
      <div class="kaydir"><label>Parlaklık<input type="range" id="r_p" min="-50" max="50" value="${T.pk.p}"></label><label>Kontrast<input type="range" id="r_k" min="-50" max="50" value="${T.pk.k}"></label></div>
      <div class="satir2"><button class="dugme ana" data-a="sayfakaydet">${svg("tamam")}${T.mod === "kimlik" ? (T.parca.length ? "Kaydet" : "Devam: arka yüz") : T.duzen ? "Kaydet" : T.kuyruk.length ? "Kaydet, sıradakine geç" : "Kaydet"}</button></div></div>`;
  onizlemeGoster();
}

/** Filtre önizlemesi küçük kopya üzerinde (hızlı); kaydederken tam boyutta yeniden işlenir. */
function onizlemeGoster() {
  const s = $("#fsahne"); if (!s) return;
  if (!T._onk || T._onk.kaynak !== T.duz || T._onk.f !== T.filtre) T._onk = {kaynak: T.duz, f: T.filtre, c: filtrele(tuvaleCiz(T.duz, 1100), T.filtre)};
  let f = ayarla(T._onk.c, T.pk.p, T.pk.k);
  if (f === T._onk.c) { f = tuval(f.width, f.height); f.getContext("2d").drawImage(T._onk.c, 0, 0); }   // önbellekteki tuval sahneye taşınmasın
  const w = s.clientWidth - 32, h = s.clientHeight - 32, k = Math.min(w / f.width, h / f.height);
  Object.assign(f.style, {width: f.width * k + "px", height: f.height * k + "px", left: (s.clientWidth - f.width * k) / 2 + "px", top: (s.clientHeight - f.height * k) / 2 + "px", boxShadow: "0 10px 30px rgba(0,0,0,.6)"});
  s.innerHTML = ""; s.appendChild(f);
}

/**
 * Sayfayı belgeye yazar: düz (filtreli) görüntü, küçük resim ve yeniden düzenleme için asıl fotoğraf.
 * yer: değiştirilecek sayfanın sırası (yoksa sona eklenir). imzalar: yeniden basılacak imzalar.
 */
async function sayfaYaz(b, asil, kose, duz, filtre, pk, imzalar, yer) {
  let son = ayarla(filtrele(duz, filtre), pk.p, pk.k);
  if (imzalar && imzalar.length) son = await imzaBas(son, imzalar, D.imza);
  const n = "s" + kimlik().replace(/[^a-z0-9]/g, "");
  const kayit = {y: `belge/${b.id}/${n}.jpg`, k: `belge/${b.id}/${n}k.jpg`, o: asil ? `belge/${b.id}/${n}o.jpg` : null,
    kose: asil && kose ? kose.map(([x, y]) => [x / asil.width, y / asil.height]) : null, filtre, pk: {p: pk.p, k: pk.k}, imzalar: imzalar && imzalar.length ? imzalar : undefined};
  kayit.w = son.width; kayit.h = son.height;
  const veri = sayfaJpeg(son); kayit.b = Math.round(veri.length * .75);          // dosya boyutu (PDF boyutu tahmini için)
  if (!resimYaz(kayit.y, veri) || !resimYaz(kayit.k, jpeg(son, 420, .75)) || (asil && !resimYaz(kayit.o, jpeg(asil, 3200, .85)))) throw new Error("telefona yazılamadı (yer dolu olabilir)");
  if (yer != null) { const eski = b.sayfalar[yer]; b.sayfalar[yer] = kayit; dosyaSilGuvenli([eski.y, eski.k, eski.o], null); }
  else b.sayfalar.push(kayit);
  b.guncel = Date.now();
  if (D.ayar.otoMetin) metinSirasi(b.id, kayit);
  qrSirasi(kayit);
  return kayit;
}

function sayfaKaydet() {
  sonra("Kaydediliyor…", async () => {
    if (T.mod === "kimlik") {
      T.parca.push(ayarla(filtrele(T.duz, T.filtre), T.pk.p, T.pk.k));
      if (T.gelen) { yerel("resimSil", T.gelen); T.gelen = null; }
      if (T.parca.length < 2) { tost("Şimdi kartı çevir, arka yüzü çek."); T.c = T.duz = null; canliKamera("Kimlik · arka yüz", true); return; }
      let b = T.hedef ? belge(T.hedef) : null; if (!b) { b = yeniBelge(); b.ad = "Kimlik " + varsayilanAd().slice(6); b.adOto = false; }
      const c = kimlikBirlestir(T.parca[0], T.parca[1]);
      await sayfaYaz(b, null, null, c, "orijinal", {p: 0, k: 0}, null);
      simdiKaydet(); T.sonBelge = b.id; taramaBitti(); tost("Kimlik kartı kaydedildi. PDF'i A4 olarak yazdırınca gerçek boyutunda çıkar."); return;
    }
    let b = T.duzen ? belge(T.duzen.id) : T.hedef ? belge(T.hedef) : null;
    if (!b) { b = yeniBelge(); T.hedef = b.id; }
    const eski = T.duzen ? b.sayfalar[T.duzen.j] : null;
    const dondu = T.yon !== 0 || T.kdondu; T.kdondu = false;
    await sayfaYaz(b, T.c, T.kose, T.duz, T.filtre, T.pk, eski && !dondu ? eski.imzalar : null, T.duzen ? T.duzen.j : null);
    D.ayar.filtre = T.filtre;
    if (T.gelen) { yerel("resimSil", T.gelen); T.gelen = null; }
    simdiKaydet(); T.sonBelge = b.id;
    const duzen = T.duzen; T.duzen = null;
    if (eski && eski.imzalar && dondu) tost("Sayfa döndürüldüğü için imza kaldırıldı; yeniden ekleyebilirsin.");
    if (T.kuyruk.length) siradaki();          // düzenleme sırasında paylaşımla gelen fotoğraflar da işlenir
    else if (!taramaBitti()) { tost(duzen ? "Sayfa güncellendi." : b.sayfalar.length === 1 ? "Belge kaydedildi." : b.sayfalar.length + ". sayfa eklendi."); }
  });
}

/** Kaydedilmiş bir sayfayı yeniden kırp ve filtrele (asıl fotoğraftan). */
function sayfaDuzenle(id, j) {
  const s = belge(id).sayfalar[j]; sayfaKapat();
  sonra("Açılıyor…", async () => {
    const d = yerel("resimOku", s.o || s.y); if (!d) throw new Error("asıl fotoğraf bulunamadı");
    T.c = tuvaleCiz(await resimYukle(d), KAYNAK_UZUN);
    T.kose = s.o && s.kose ? s.kose.map(([x, y]) => [x * T.c.width, y * T.c.height]) : [[0, 0], [T.c.width, 0], [T.c.width, T.c.height], [0, T.c.height]];
    T.filtre = s.filtre || D.ayar.filtre; T.pk = Object.assign({p: 0, k: 0}, s.pk); T.yon = 0; T.kdondu = false; T.duzen = {id, j}; T.mod = null; T.acik = true; T.toplam = 1; T.kuyruk = []; T.gelen = null; T.otomatik = false;
    kirpmaCiz();
  });
}

// ------------------------------------------------------------------ PDF ve paylaşım
const pdfSinir = (l, q) => Math.min(3000, Math.max(q[1], ...l.map(s => s.w && s.h ? Math.round(q[1] / 1.414 * Math.max(s.w, s.h) / Math.min(s.w, s.h)) : 0)));
/** Geçici sayfalardan PDF: uret(ekle) tuvalleri sırayla ekle(tuval, okunanYazi) ile verir; geçici dosyalar her durumda silinir. Belge değişmez. */
async function geciciPdf(b, ad, uret, paylas, a4, enCok) {
  const q = KALITE[D.ayar.kalite] || KALITE.yuksek, l = [];
  try {
    await uret((c, m) => { const y = `belge/${b.id}/f${kimlik().replace(/[^a-z0-9]/g, "")}${l.length}.jpg`; l.push(m && m.length ? {y, m} : {y}); if (!resimYaz(y, sayfaJpeg(c))) throw new Error("telefona yazılamadı (yer dolu olabilir)"); });
    if (paylas) disariIsaretle();
    const r = yerel("pdf", ad, JSON.stringify(l), !!paylas, a4, enCok, q[2], ""); if (!r) throw new Error("PDF yapılamadı");
    if (!paylas) tost("İndirilenler › Tatlı Tarayıcı klasörüne kaydedildi: " + r);
  } finally { for (const x of l) yerel("resimSil", x.y); }
}
/** Filigranlı PDF. Arama katmanı (okunan yazı) konmaz: filigranlı kopyadan bilgi kolayca kopyalanmasın. */
function filigranliPdf(metin, paylas) {
  const b = belge(S.belge); if (!b || !b.sayfalar.length) return tost("Belgede sayfa yok.");
  sonra("Filigran basılıyor…", () => geciciPdf(b, b.ad + " (filigranlı)", async ekle => {
    for (const s of b.sayfalar) ekle(filigranBas(sayfaTuvali(await resimYukle(yerel("resimOku", s.y))), metin));
  }, paylas, !!D.ayar.a4, pdfSinir(b.sayfalar, KALITE[D.ayar.kalite] || KALITE.yuksek)));
}
/** Yazdırma düzeni: seçilen sayfalar, kâğıt başına 1/2/4 sayfa, istenirse sayfa numarası. */
function duzenliPdf(sec, adet, numara, paylas) {
  const b = belge(S.belge), l = b.sayfalar.filter((_, i) => sec.includes(i)), q = KALITE[D.ayar.kalite] || KALITE.yuksek; if (!l.length) return tost("En az bir sayfa seç.");
  const ad = b.ad + (l.length < b.sayfalar.length ? ` (${l.length} sayfa)` : "") + (adet > 1 ? ` (${adet} sayfa bir kâğıtta)` : "");
  sonra(paylas ? "PDF hazırlanıyor…" : "PDF kaydediliyor…", async () => {
    if (adet === 1 && !numara) {                                 // sayfalar olduğu gibi: geçici kopyaya gerek yok
      if (paylas) disariIsaretle();
      const r = yerel("pdf", ad, JSON.stringify(l.map(s => s.m && s.m.length ? {y: s.y, m: s.m} : {y: s.y})), !!paylas, !!D.ayar.a4, pdfSinir(l, q), q[2], ""); if (!r) throw new Error("PDF yapılamadı");
      if (!paylas) tost("İndirilenler › Tatlı Tarayıcı klasörüne kaydedildi: " + r); return;
    }
    await geciciPdf(b, ad, async ekle => {
      const kagit = Math.ceil(l.length / adet);
      for (let k = 0; k < kagit; k++) {
        const g = l.slice(k * adet, k * adet + adet), im = []; for (const s of g) im.push(await resimYukle(yerel("resimOku", s.y)));
        const c = adet === 1 ? sayfaTuvali(im[0]) : kagidaDiz(im, adet, numara); if (numara) sayfaNoBas(c, (k + 1) + " / " + kagit, adet > 1);
        ekle(c, adet === 1 ? g[0].m : null);
      }
    }, paylas, adet > 1 || !!D.ayar.a4, adet > 1 ? Math.max(2000, q[1]) : pdfSinir(l, q));
  });
}
function duzenAc() {
  const b = belge(S.belge), y = S.yz, n = y.sec.length, kagit = Math.ceil(n / y.adet), kay = $("#yz_sayfalar") ? $("#yz_sayfalar").scrollTop : 0;
  const cip = (a, v, ad) => `<button class="cip${v ? " secili" : ""}" data-a="${a[0]}" data-n="${a[1]}" aria-pressed="${v}">${ad}</button>`;
  sayfaAc(`<h3>Sayfa seç ve yazdırma düzeni</h3>
    ${b.sayfalar.length > 1 ? `<label>Hangi sayfalar? <a data-a="yztumu" class="yz-tumu">${n === b.sayfalar.length ? "Hiçbiri" : "Tümü"}</a></label><div id="yz_sayfalar">${b.sayfalar.map((s, i) => { const v = y.sec.includes(i); return `<button data-a="yzsec" data-j="${i}" class="${v ? "secili" : ""}" aria-pressed="${v}" aria-label="${i + 1}. sayfa"><img src="${yerel("resimOku", s.k || s.y)}" alt=""><i>${i + 1}</i></button>`; }).join("")}</div>` : ""}
    <label>Bir kâğıda kaç sayfa sığsın?</label><div class="cipler yz-cip">${[1, 2, 4].map(x => cip(["yzadet", x], y.adet === x, x + " sayfa")).join("")}</div>
    <label class="satir-kutu"><input type="checkbox" id="f_yzno"${y.no ? " checked" : ""}> Altına sayfa numarası yaz (1 / ${Math.max(1, kagit)})</label>
    <div class="not">${n ? `${n} sayfa, ${kagit} kâğıt.` : "En az bir sayfa seç."}${y.adet > 1 ? " Yazılar küçülür; A4'e göre dizilir." : ""} Belgenin kendisi değişmez.</div>
    <div class="dugmeler"><button class="dugme" data-a="yzkaydet">Kaydet</button><button class="dugme ana" data-a="yzpaylas" style="flex:1">${svg("paylas")}PDF paylaş</button></div>`);
  if ($("#yz_sayfalar")) $("#yz_sayfalar").scrollTop = kay;
}
const yzOku = () => { const x = $("#f_yzno"); if (x) S.yz.no = x.checked; }, yzBitir = paylas => { yzOku(); const y = S.yz; if (!y.sec.length) return tost("En az bir sayfa seç."); sayfaKapat(); duzenliPdf(y.sec, y.adet, y.no, paylas); };
function pdfYap(paylas, sifre) {
  const b = belge(S.belge); if (!b || !b.sayfalar.length) return tost("Belgede sayfa yok.");
  sonra(sifre ? "Şifreli PDF hazırlanıyor…" : paylas ? "PDF hazırlanıyor…" : "PDF kaydediliyor…", () => {
    const q = KALITE[D.ayar.kalite] || KALITE.yuksek;
    // Tek sınır bütün sayfalara uygulanır (Java tarafı en uzun kenara bakar): uzun fiş varsa sınır büyütülür ki fişin yazısı küçülmesin.
    const enCok = pdfSinir(b.sayfalar, q);
    if (paylas) disariIsaretle();
    const r = yerel("pdf", b.ad, JSON.stringify(b.sayfalar.map(s => s.m && s.m.length ? {y: s.y, m: s.m} : {y: s.y})), !!paylas, !!D.ayar.a4, enCok, q[2], sifre || "");
    if (!r) throw new Error("PDF yapılamadı");
    if (!paylas) tost((sifre ? "Şifreli PDF " : "") + "İndirilenler › Tatlı Tarayıcı klasörüne kaydedildi: " + r);
  });
}

// ------------------------------------------------------------------ klasörler, seçim
/** Başka bir sayfa (çöptekiler dahil) kullanmıyorsa dosyaları siler. haric: silinen/değişen sayfanın kendisi. */
function dosyaSilGuvenli(yollar, haric) {
  const k = new Set();
  for (const b of D.belgeler.concat(D.cop || [])) for (const s of b.sayfalar) if (s !== haric) for (const y of [s.y, s.k, s.o]) if (y) k.add(y);
  for (const y of yollar) if (y && !k.has(y)) yerel("resimSil", y);
}
/** Sayfa görseli değişince (döndürme, leke, imza, yazı) YENİ dosya adına yazılır, eskisi kullanılmıyorsa silinir:
 *  böylece paylaşılan dosya bozulmaz, önbellekteki eski küçük resim de görünmez. Yazının yeniden okunması için og artar. */
function sayfaGorseliYaz(b, s, c) {
  const n = "s" + kimlik().replace(/[^a-z0-9]/g, ""), y = `belge/${b.id}/${n}.jpg`, k = `belge/${b.id}/${n}k.jpg`;
  const veri = sayfaJpeg(c);
  if (!resimYaz(y, veri) || !resimYaz(k, jpeg(c, 420, .75))) { yerel("resimSil", y); throw new Error("telefona yazılamadı (yer dolu olabilir)"); }
  const eski = [s.y, s.k]; s.y = y; s.k = k; s.w = c.width; s.h = c.height; s.b = Math.round(veri.length * .75); s.og = (s.og || 0) + 1; b.guncel = Date.now();
  dosyaSilGuvenli(eski, null);
}

/** Belgeyi çöp kutusuna atar (30 gün içinde geri alınabilir; dosyalar o zamana kadar durur). */
function belgeyiSil(b) {
  // aynı faturanın öbür taraması kalıyorsa "ödendi" ona geçer: silince yeniden borç görünmesin
  if (b.bilgi && b.bilgi.odendi) for (const o of D.belgeler) if (o !== b && o.bilgi && !o.bilgi.odendi && ayniFatura(o.bilgi, b.bilgi)) odendiYap(o.bilgi, true, b.bilgi.odemeZ || 0);
  if (b.bilgi && b.bilgi.kismi) for (const o of D.belgeler) if (o !== b && o.bilgi && ayniFatura(o.bilgi, b.bilgi) && kismiTop(o.bilgi.kismi) < kismiTop(b.bilgi.kismi)) kismiKoy(o.bilgi, b.bilgi.kismi);
  D.belgeler = D.belgeler.filter(x => x !== b);
  b.silinme = Date.now(); D.cop = [b].concat(D.cop || []);
}
/** Kalıcı silme: sayfa dosyaları tek tek silinir; klasör ancak başka belge oradaki bir dosyayı kullanmıyorsa silinir
 *  (sayfa taşıma/birleştirme sonrası dosyalar başka belgenin klasöründe kalabilir). */
function kaliciSil(b) {
  D.cop = (D.cop || []).filter(x => x !== b);
  const kullanilan = new Set();
  for (const x of D.belgeler.concat(D.cop)) for (const s of x.sayfalar) for (const y of [s.y, s.k, s.o]) if (y) kullanilan.add(y);
  for (const s of b.sayfalar) for (const y of [s.y, s.k, s.o]) if (y && !kullanilan.has(y)) yerel("resimSil", y);
  const on = "belge/" + b.id + "/";
  if (![...kullanilan].some(y => y.startsWith(on))) yerel("belgeSil", b.id);
}
const COP_GUN = 30;
function copuTemizle() {
  const sinir = Date.now() - COP_GUN * 864e5;
  for (const b of (D.cop || []).filter(x => x.silinme < sinir)) kaliciSil(b);
}
function copSayfasi() {
  const l = D.cop || [];
  sayfaAc(`<h3>Çöp kutusu</h3><div class="not" style="margin:0 0 8px">Silinen belgeler ${COP_GUN} gün burada durur, sonra kendiliğinden silinir.</div>
    ${l.length ? l.map((b, j) => { const kalan = Math.max(1, COP_GUN - Math.floor((Date.now() - b.silinme) / 864e5));
      return `<button class="secim" data-a="copsec" data-j="${j}">${svg("belge")}<span>${e(b.ad)}<small>${b.sayfalar.length} sayfa · ${kalan} gün sonra silinecek</small></span></button>`; }).join("")
      + secim("copbosalt", "sil", "Çöp kutusunu boşalt", "Geri alınamaz", "tehlike") : `<div class="bos" style="padding:30px 0">Çöp kutusu boş.</div>`}`);
}
function klasorSec(idler) {
  T.tasinacak = idler;
  sayfaAc(`<h3>${idler.length > 1 ? idler.length + " belge" : "Belge"} hangi klasöre?</h3>
    ${D.klasorler.map(k => `<button class="secim" data-a="klasortasi" data-k="${k.id}">${svg("klasor")}<span>${e(k.ad)}<small>${D.belgeler.filter(b => b.klasor === k.id).length} belge</small></span></button>`).join("")}
    ${secim("klasorekle", "arti", "Yeni klasör")}${idler.some(id => (belge(id) || {}).klasor) ? `<button class="secim" data-a="klasortasi" data-k="">${svg("sol")}<span>Klasörden çıkar</span></button>` : ""}`);
}
function klasorMenu(id) {
  const k = D.klasorler.find(x => x.id === id);
  sayfaAc(`<h3>${e(k.ad)}</h3>${secim("klasoradver", "kalem", "Adını değiştir")}${secim("klasorsil", "sil", "Klasörü kaldır", "Belgeler silinmez", "tehlike")}`);
}
// Basılı tutma: listede seçim başlatır, belge ekranında sayfayı sürükleyip sıralar.
const _basili = {z: 0, oldu: false};
document.addEventListener("pointerdown", ev => {
  const bk = ev.target.closest(".bk[data-id]"), sy = ev.target.closest(".sy[data-j]");
  if (!bk && !sy) return;
  clearTimeout(_basili.z); const x0 = ev.clientX, y0 = ev.clientY;
  const iptal = () => { clearTimeout(_basili.z); document.removeEventListener("pointermove", hareket); document.removeEventListener("pointerup", iptal); };
  const hareket = e2 => { if (Math.hypot(e2.clientX - x0, e2.clientY - y0) > 12) iptal(); };
  document.addEventListener("pointermove", hareket); document.addEventListener("pointerup", iptal);
  _basili.z = setTimeout(() => { iptal(); _basili.oldu = true; try { navigator.vibrate && navigator.vibrate(25); } catch (x) {}
    if (bk) { S.secim = S.secim || new Set(); S.secim.add(bk.dataset.id); ciz(); }
    else surukleBasla(sy, ev.pointerId, x0, y0);
    if (bk) setTimeout(() => { _basili.oldu = false; }, 700); }, 420);
});
function surukleBasla(sy, pid, x0, y0) {
  const j0 = +sy.dataset.j, r = sy.getBoundingClientRect(), hayalet = sy.cloneNode(true);
  hayalet.classList.add("hayalet"); Object.assign(hayalet.style, {width: r.width + "px", height: r.height + "px", left: r.left + "px", top: r.top + "px"});
  document.body.appendChild(hayalet); sy.classList.add("bosluk");
  let hedef = j0;
  const tasi = ev => { ev.preventDefault();
    hayalet.style.transform = `translate(${ev.clientX - x0}px,${ev.clientY - y0}px) scale(1.05)`;
    hayalet.style.display = "none"; const alt = document.elementFromPoint(ev.clientX, ev.clientY); hayalet.style.display = "";
    const h = alt && alt.closest(".sy[data-j]"); document.querySelectorAll(".sy.hedef").forEach(x => x.classList.remove("hedef"));
    if (h) { hedef = +h.dataset.j; if (hedef !== j0) h.classList.add("hedef"); }
    if (ev.clientY > innerHeight - 60) scrollBy(0, 12); else if (ev.clientY < 60) scrollBy(0, -12); };
  const birak = () => { document.removeEventListener("pointermove", tasi); document.removeEventListener("pointerup", birak); document.removeEventListener("pointercancel", birak);
    hayalet.remove(); const b = belge(S.belge);
    if (b && hedef !== j0) { const [s] = b.sayfalar.splice(j0, 1); b.sayfalar.splice(hedef, 0, s); b.guncel = Date.now(); simdiKaydet(); tost((j0 + 1) + ". sayfa " + (hedef + 1) + ". sıraya taşındı."); }
    ciz(); setTimeout(() => { _basili.oldu = false; }, 50); };
  document.addEventListener("pointermove", tasi, {passive: false}); document.addEventListener("pointerup", birak); document.addEventListener("pointercancel", birak);
}

// ------------------------------------------------------------------ sayfayı başka belgeye taşı / kopyala
function sayfaTasiSec(kopya, sayfalar) {
  const b = belge(S.belge); T.sayfaKopya = kopya; T.tasiL = sayfalar || [b.sayfalar[T.secili]];
  const l = D.belgeler.filter(x => x.id !== S.belge).sort((a, b) => b.guncel - a.guncel);
  sayfaAc(`<h3>${T.tasiL.length > 1 ? T.tasiL.length + " sayfa" : (b.sayfalar.indexOf(T.tasiL[0]) + 1) + ". sayfa"} nereye ${kopya ? "kopyalansın" : "taşınsın"}?</h3>${secim("stasihedef", "arti", "Yeni belge")}
    ${l.map(x => `<button class="secim" data-a="stasihedef" data-id="${x.id}">${svg("belge")}<span>${e(x.ad)}<small>${x.sayfalar.length} sayfa · ${tarihYaz(x.guncel)}</small></span></button>`).join("")}`);
}
/** Bir belge başka belgenin içine girip kalkarken not, son tarih, fatura bilgisi, yıldız ve klasör kaybolmasın. Yer doluysa nota yazılır; nota yazıldıysa true. */
function belgeBilgisiAktar(b, h) {
  const ek = []; if ((b.verilen || []).length) h.verilen = verilenDuzelt((h.verilen || []).concat(b.verilen)); if (h.arsiv && !b.arsiv) delete h.arsiv; if (b.sabit) h.sabit = b.sabit; if (b.klasor && !h.klasor) h.klasor = b.klasor;
  if (b.sonTarih) { if (!h.sonTarih) h.sonTarih = b.sonTarih; else if (b.sonTarih.tarih !== h.sonTarih.tarih) ek.push(`${b.sonTarih.tur} (${b.ad}): ${b.sonTarih.tarih}`); }
  if (b.bilgi) { const x = b.bilgi;
    if (!h.bilgi) { h.bilgi = x; delete h.bilgiYok; if (b.verildi) h.verildi = b.verildi; }
    else if (x.toplam === h.bilgi.toplam && ((x.tarih === h.bilgi.tarih && x.no === h.bilgi.no) || ayniFatura(x, h.bilgi))) {      // aynı faturanın iki taraması: işaretler birleşir
      const y = h.bilgi; for (const a of ["no", "vkn", "firma", "tarih", "kdv"]) if ((y[a] == null || y[a] === "") && x[a]) y[a] = x[a]; if (!y.sonOdeme && x.sonOdeme) y.sonOdeme = x.sonOdeme; if (x.odendi) { if (!y.odendi || !y.odemeZ) odendiYap(y, true, x.odemeZ || 0); } if (kismiTop(x.kismi) > kismiTop(y.kismi)) kismiKoy(y, x.kismi); if (x.cuzdan && !y.cuzdan) y.cuzdan = x.cuzdan; if (b.verildi && !h.verildi) h.verildi = b.verildi; }
    else (h.bilgi.oto = 0, ek).push("Fatura: " + [x.firma || b.ad, x.tarih, x.no ? "No " + x.no : "", x.toplam != null ? paraYaz(x.toplam) : "", x.sonOdeme ? "son ödeme " + x.sonOdeme : "", x.odendi ? "ödendi" + odemeGunu(x) : kismiTop(x.kismi) ? paraYaz(kismiTop(x.kismi)) + " ödendi" : ""].filter(Boolean).join(" · ")); }
  if (!h.bilgi) for (const k of ["odendiydi", "cuzdandaydi", "kismiydi"]) if (b[k] && !h[k]) h[k] = b[k];      // yazısı henüz yeniden okunmamış (karartılmış) faturanın işaretleri
  const n = [h.not, b.not, ...ek].filter(Boolean).join("\n"); if (n) h.not = n.slice(0, 4000);
  return ek.length > 0;
}
/**
 * b'den l sayfaları çıkıp h'ye girince: b'nin fatura bilgisi ÇIKAN sayfalardan geliyorsa onlarla gider (iki kez sayılmaz, "ödendi" kaybolmaz).
 * Çıkan sayfada o tutar yoksa bilgi yerinde kalır. h'de başka fatura varsa bilgi h'nin notuna yazılır; o zaman true döner.
 */
function bilgiTasi(b, h, l) {
  const x = b.bilgi, dolu = s => s.some(p => (p.metin || "").trim() || p.qf), t = s => dolu(s) ? yazidanBilgi(s).toplam : NaN; let nota = false;
  // elle düzeltilmiş bilgide tutar yazıdakiyle uymayabilir: belge no, vergi no, tutar, tarih ve firma birlikte tartılır
  const puan = s => { if (!dolu(s)) return 0; const f = yazidanBilgi(s), es = a => x[a] && f[a] === x[a]; return (es("no") ? 4 : 0) + (es("vkn") ? 2 : 0) + (es("toplam") ? 2 : 0) + (es("tarih") ? 1 : 0) + (x.firma && f.firma && (kk2(f.firma).includes(kk2(x.firma)) || kk2(x.firma).includes(kk2(f.firma))) ? 1 : 0); };
  if (b.bilgiYok && !h.bilgi && h.sayfalar.length === l.length) h.bilgiYok = 1;        // "fatura değil" denmiş belgenin sayfası yeni belgede de fatura sayılmaz
  if (x) { const giden = t(l), kalan = t(b.sayfalar);
    if ((giden === x.toplam && kalan !== x.toplam) || (!x.oto && Number.isFinite(giden) && (!Number.isFinite(kalan) || puan(l) > puan(b.sayfalar)))) {
      const y = {ad: b.ad, bilgi: x, verildi: b.verildi}; b.bilgi = null; delete b.verildi; nota = belgeBilgisiAktar(y, h); bilgiGuncelle(b); } }
  if (!h.bilgi) bilgiGuncelle(h);
  return nota;
}
/** l[0]'ın içine ötekilerin sayfaları sırayla girer; ötekiler listeden kalkar. "Geri al" hepsini eski hâline döndürür. */
function belgeleriBirlestir(l) {
  const h = l[0], sira = D.belgeler.slice(), once = l.map(b => ({b, k: JSON.parse(JSON.stringify(Object.assign({}, b, {sayfalar: null}))), s: b.sayfalar.slice()}));
  let nt = false; for (const b of l.slice(1)) { h.sayfalar.push(...b.sayfalar); if (belgeBilgisiAktar(b, h)) nt = true; }
  h.guncel = Date.now(); D.belgeler = D.belgeler.filter(b => b === h || !l.includes(b)); const son = h.sayfalar.slice(); simdiKaydet(); ciz();
  tost(`${l.length} belge "${h.ad}" içinde birleşti.${nt ? " Öteki belgelerin bilgileri nota yazıldı." : ""}`, () => {
    if (!belge(h.id) || h.sayfalar.length !== son.length || h.sayfalar.some((s, i) => s !== son[i])) return tost("Belge değiştiği için geri alınamadı; sayfaları Seç › Taşı ile ayırabilirsin.");
    for (const o of once) { for (const k of Object.keys(o.b)) delete o.b[k]; Object.assign(o.b, o.k, {sayfalar: o.s}); }
    D.belgeler = sira.filter(b => l.includes(b) || D.belgeler.includes(b)).concat(D.belgeler.filter(b => !sira.includes(b))); simdiKaydet(); ciz(); tost("Belgeler yine ayrı."); });
}
function birlesSayfasi() {
  const l = T.birles.map(belge);
  sayfaAc(`<h3>${l.length} belgeyi birleştir</h3><div class="not" style="margin:0 0 8px">Sayfalar bu sırayla dizilir. İlk belgenin adı ve klasörü kalır.</div>${l.map((b, j) => `<div class="secim birles"><i>${j + 1}</i><span>${e(b.ad)}<small>${b.sayfalar.length} sayfa</small></span>${j ? `<button class="dugme kucuk" data-a="birlesust" data-j="${j}">Öne al</button>` : ""}</div>`).join("")}
    <div class="dugmeler"><button class="dugme ana genis" data-a="birlestamam">Birleştir</button></div>`);
}
function sayfaTasi(hedefId) {
  const b = belge(S.belge), l = b.sayfalar.filter(s => T.tasiL.includes(s)), kopya = T.sayfaKopya; if (!l.length) return sayfaKapat();
  if (!kopya && !hedefId && l.length === b.sayfalar.length) { S.sysec = null; sayfaKapat(); ciz(); return tost("Bütün sayfalar zaten bu belgede; yeni belge açmaya gerek yok."); }
  let notlu = false; const kac = l.length > 1 ? l.length + " sayfa" : "Sayfa", no = b.sayfalar.indexOf(l[0]) + 1;
  sonra(kopya ? "Kopyalanıyor…" : "Taşınıyor…", () => {
    let h = hedefId ? belge(hedefId) : null; const yeniMi = !h; if (!h) { h = yeniBelge(); h.ad = b.ad + (kopya ? " (kopya)" : l.length > 1 ? ` – ${l.length} sayfa` : ` – ${no}. sayfa`); h.adOto = false; if (b.klasor) h.klasor = b.klasor; }
    if (kopya) {        // dosyalar da kopyalanır: biri silinince öteki etkilenmesin
      const yeniler = [], yazilan = [];
      try {
        for (const s of l) { const n = "s" + kimlik().replace(/[^a-z0-9]/g, ""), yeni = JSON.parse(JSON.stringify(s));
          for (const [a, ek] of [["y", ""], ["k", "k"], ["o", "o"]]) if (s[a]) { const y = `belge/${h.id}/${n}${ek}.jpg`; if (!resimYaz(y, yerel("resimOku", s[a]))) throw new Error("kopyalanamadı (yer dolu olabilir)"); yazilan.push(y); yeni[a] = y; }
          yeniler.push(yeni); }
      } catch (x) { for (const y of yazilan) yerel("resimSil", y); if (yeniMi) D.belgeler = D.belgeler.filter(x => x !== h); throw x; }     // yarım kopya kalmasın
      h.sayfalar.push(...yeniler);
    } else {
      b.sayfalar = b.sayfalar.filter(s => !l.includes(s)); h.sayfalar.push(...l);
      if (!b.sayfalar.length) { D.belgeler = D.belgeler.filter(x => x !== b); notlu = belgeBilgisiAktar(b, h); } else notlu = bilgiTasi(b, h, l);
    }
    S.sysec = null; h.guncel = b.guncel = Date.now(); simdiKaydet(); sayfaKapat();
    if (!kopya && !belge(b.id)) { S.belge = h.id; }
    ciz(); tost(kopya ? `${kac} "${h.ad}" belgesine kopyalandı.` : `${kac} "${h.ad}" belgesine taşındı.` + (belge(b.id) ? "" : " Boş kalan belge kaldırıldı.") + (notlu ? " Orada başka bilgi olduğu için bunun bilgisi nota yazıldı." : ""));
  });
}
/** Sayfaları siler: 30 gün çöp kutusunda ayrı bir belge olarak dururlar. Bütün sayfalar silinirse belgenin kendisi çöpe gider. */
function sayfalariSil(b, l) {
  if (l.length >= b.sayfalar.length) { belgeyiSil(b); S.ekran = "liste"; return tost("Belgenin bütün sayfaları silindi; belge çöp kutusunda.", belgeleriGeriAl([b])); }
  // geri almak için: sayfa sırası ve belgenin (silmeyle değişebilen) bilgileri saklanır
  const once = {sayfalar: b.sayfalar.slice(), bilgi: b.bilgi ? JSON.parse(JSON.stringify(b.bilgi)) : b.bilgi, verildi: b.verildi, bilgiYok: b.bilgiYok, guncel: b.guncel};
  b.sayfalar = b.sayfalar.filter(s => !l.includes(s)); b.guncel = Date.now();
  const c = {id: "b" + kimlik().replace(/[^a-z0-9]/g, ""), ad: (b.ad + " – silinen " + (l.length > 1 ? l.length + " sayfa" : "sayfa")).slice(0, 80), adOto: false, olusma: Date.now(), guncel: Date.now(), silinme: Date.now(), sayfalar: l, ...(b.klasor ? {klasor: b.klasor} : {})};
  D.cop = [c].concat(D.cop || []); bilgiTasi(b, c, l);
  const kalan = b.sayfalar.slice();
  tost((l.length > 1 ? l.length + " sayfa" : "Sayfa") + " çöp kutusuna atıldı.", () => {
    // yalnız hiçbir şey değişmediyse: belge duruyor, silinenler hâlâ çöpte, kalan sayfalar aynı
    if (!belge(b.id) || !D.cop.includes(c) || b.sayfalar.length !== kalan.length || b.sayfalar.some((s, i) => s !== kalan[i])) return tost("Geri alınamadı; sayfalar Ayarlar › Çöp kutusu'nda duruyor.");
    D.cop = D.cop.filter(x => x !== c); b.sayfalar = once.sayfalar; b.bilgi = once.bilgi; b.guncel = Date.now();
    if (once.verildi) b.verildi = once.verildi; else delete b.verildi; if (once.bilgiYok) b.bilgiYok = once.bilgiYok; else delete b.bilgiYok;
    simdiKaydet(); ciz(); tost("Silinen sayfa geri alındı.");
  });
}
/** Çöpteki belgeyi listeye geri koyar (klasörü kalmadıysa klasörsüz; öbür taramadaki ödemeler eşitlenir). */
function coptenAl(b) {
  D.cop = D.cop.filter(x => x !== b); if (belge(b.id)) return false;
  delete b.silinme; if (b.klasor && !D.klasorler.some(k => k.id === b.klasor)) delete b.klasor;
  { const o = b.bilgi && D.belgeler.find(o => o.bilgi && ayniFatura(o.bilgi, b.bilgi)); if (o) kismiKoy(b.bilgi, o.bilgi.kismi); }      // çöpteyken öbür taramada ödeme eklenmiş ya da silinmiş olabilir
  D.belgeler.push(b); return true;
}
/** Az önce silinen belgeler için "Geri al" işi. */
const belgeleriGeriAl = l => () => { let n = 0; for (const b of l) if (D.cop.includes(b) && coptenAl(b)) n++; simdiKaydet(); ciz(); tost(n ? (n > 1 ? n + " belge" : "Belge") + " geri alındı." : "Geri alınacak belge kalmadı."); };
function sayfalariDondur(b, l) {
  sonra("Döndürülüyor…", async () => { let n = 0; try { for (const s of l) { const c = dondur(sayfaTuvali(await resimYukle(yerel("resimOku", s.y)))); sayfaGorseliYaz(b, s, c);
    const o = s.o; s.o = null; s.kose = null; s.imzalar = undefined; s.okundu = 0; s.m = null; dosyaSilGuvenli([o], null); if (D.ayar.otoMetin) metinSirasi(b.id, s); simdiKaydet(); n++; }
    } catch (x) {        // yarıda kaldıysa dönenler seçimden çıkar: yeniden basınca yalnız kalanlar döner
      if (n && S.sysec) for (const s of l.slice(0, n)) S.sysec.delete(s);
      throw n ? new Error(`${n} sayfa döndü, kalan ${l.length - n} sayfa dönmedi: ${x && x.message || x}`) : x;
    } finally { ciz(); } });
}
const secilenSayfalar = () => { const b = belge(S.belge); return b && S.sysec ? b.sayfalar.filter(s => S.sysec.has(s)) : []; };
/** Yazı okuma motoru bu telefonda açılamadıysa ana ekranda söylenir; bir sayfa okununca kendiliğinden kalkar. */
function ocrUyari() {
  const h = D.ayar.ocrHata; if (!h || !D.ayar.otoMetin) return "";
  return `<div class="odeme gecik yedekh"><span><b>Sayfalardaki yazı okunamıyor</b><small>${e(ocrEngeli() || "Yazı okuma bu telefonda açılamadı. Denetle, çıkan raporu gönder.")}</small></span><button data-a="denetim">Denetle</button><button class="ikinci" data-a="ocrgizle">Gizle</button></div>`;
}

// ------------------------------------------------------------------ genel ayarlar: kilit, yedek
const otoYedekVar = () => typeof Y.otoYedekAyar === "function";
const otoYedekDurum = () => { try { return JSON.parse(yerel("otoYedekDurum")) || {}; } catch (x) { return {}; } };
/** Elle ya da kendiliğinden alınmış son yedeğin anı. */
const sonYedek = () => Math.max(D.ayar.sonYedek || 0, otoYedekVar() ? otoYedekDurum().z || 0 : 0);
function otoYedekAlt() {
  if (!D.ayar.otoYedek) return "Haftada bir, sen kullanmazken. Dosya şifresizdir; telefonu açabilen görebilir";
  const d = otoYedekDurum(); return (d.z ? "Son: " + tarihYaz(d.z) + ". " : "İlki birkaç saat içinde alınır. ") + (d.hata ? d.hata + ", yeniden denenecek" : "Yalnız en yenisi durur, telefondan çıkmaz");
}
function genelAyar() {
  sayfaAc(`<h3>Ayarlar</h3>
    <h4>Görünüm ve güvenlik</h4>
    ${secim("tema", "gunes", "Görünüm: " + {koyu: "Koyu", acik: "Açık", sistem: "Telefona göre"}[D.ayar.tema || "koyu"], "Kamera ve düzenleme ekranları hep koyu kalır")}
    ${secim("kilitdegis", "kilit", "Uygulama kilidi: " + (D.ayar.kilit ? "Açık" : "Kapalı"), "Açılışta parmak izi, yüz ya da telefon şifresi sorar; ekran görüntüsü alınmaz")}
    <h4>Tarama ve hatırlatma</h4>
    ${secim("otometin", "yazi", "Yazıyı kendiliğinden oku: " + (D.ayar.otoMetin ? "Açık" : "Kapalı"))}
    ${secim("faturaklasor", "klasor", "Faturaları klasöre koy: " + (D.ayar.faturaKlasoru ? "Açık" : "Kapalı"), "Fatura ya da fiş olduğu anlaşılan belge kendiliğinden \"Faturalar\" klasörüne girer")}
    ${secim("hatirlatdegis", "zil", "Hatırlatma bildirimi: " + (D.ayar.hatirlat === false ? "Kapalı" : "Açık"), D.ayar.hatirlat === false ? "Fatura son ödeme günü ve belge süresi bildirilmez"
      : typeof Y.hatirlat !== "function" ? "Bunun için uygulamanın 2.5 sürümü gerekir" : yerel("bildirimIzni") === false ? "Bildirim izni kapalı: telefonun Ayarlar › Uygulamalar › Tatlı Tarayıcı › Bildirimler" : "Faturada 3 ve 1 gün kala, son gün; belge süresinde seçtiğin süre girince. Saat 10'da")}
    <h4>Belgelerini takip et</h4>
    ${secim("sureliler", "saat", "Süreli belgeler" + (n => n ? " (" + n + ")" : "")(D.belgeler.filter(b => b.sonTarih && !b.sonTarih.tamam).length), "Pasaport, ehliyet, garanti, sözleşme: hangisi ne zaman bitiyor")}
    ${secim("paketler", "evrak", "Belge paketleri" + ((D.paketler || []).length ? " (" + D.paketler.length + ")" : ""), "Araç, ev, başvuru: gereken belgeler, eksikler, tek PDF")}
    ${secim("verilenler", "kisiler", "Verilen kopyalar", "Hangi belgenin kopyasını kime, ne zaman verdin")}
    ${secim("arsiv", "kutu", "Arşiv" + (n => n ? " (" + n + ")" : "")(D.belgeler.filter(b => b.arsiv).length), "Eski belgeleri listeden kaldır; silinmez, aramada çıkar")}
    ${secim("fiyat", "fis", "Fiyat Hafızası", "Ürünü daha önce kaça almıştın? Fişlerinden")}
    ${secim("istatistik", "fis", "İstatistik", "Kaç belge, kaç sayfa, bu yılın fatura toplamı, en çok fatura gelen firmalar")}
    <h4>Yedek ve silinenler</h4>
    ${secim("yedekle", "indir", "Bütün belgeleri yedekle", (sonYedek() ? "Son yedek: " + tarihYaz(sonYedek()) + ". " : "") + "Tek dosya: İndirilenler › Tatlı Tarayıcı. Telefon değişince geri yüklersin")}
    ${otoYedekVar() ? secim("otoyedek", "saat", "Kendiliğinden yedekle: " + (D.ayar.otoYedek ? "Açık" : "Kapalı"), otoYedekAlt()) : ""}
    ${secim("yedekyukle", "yenile", "Yedekten geri yükle", "Yedekteki belgeler eklenir, var olanlara dokunulmaz")}
    ${secim("cop", "sil", "Çöp kutusu" + (D.cop.length ? " (" + D.cop.length + ")" : ""), "Silinen belgeler 30 gün burada durur")}
    <h4>Yardım ve telefon</h4>
    ${secim("rehber", "tara", "Nasıl kullanılır?", "Tarama, yazı okuma, fatura takibi, yedek — altı adımda")}
    ${secim("yenilik", "yildiz", "Yenilikler", "Son güncellemeyle gelenler")}
    ${secim("denetim", "tamam", "Sistem denetimi", "Kamera, yazı okuma, depolama, bildirim telefonda çalışıyor mu — tek dokunuşla sınar")}
    ${typeof Y.asistan === "function" ? secim("asistandegis", "yazi", "Tatlı Asistan faturalara bakabilsin: " + (asistanAcik() ? "Açık" : "Kapalı"), "“Ödenmemiş faturalarım ne?” diye sorabilirsin") : ""}
    ${typeof Y.karoEkle === "function" ? secim("karo", "arti", "Perdeye “Belge tara” düğmesi ekle", "Wi-Fi ve fener düğmelerinin yanında; dokununca kamera açılır") : ""}
    ${yerel("kurmaIzni") === 0 ? secim("kurizin", "indir", "Sormadan güncellensin", "Dokun, açılan ekranda Tatlı Tarayıcı'ya izin ver. Yalnız bir kez gerekir") : ""}
    <div class="not">Belgeler yalnızca bu telefonda durur. Yedek dosyasını kendin bir yere (Drive, bilgisayar) koymazsan telefon kaybolunca belgeler de gider. Yedek dosyası şifresizdir; içinde imzan da vardır.</div>`);
}
function kilitGoster() {
  if ($("#kilit")) return;
  document.body.insertAdjacentHTML("beforeend", `<div id="kilit"><div class="ki">${svg("kilit")}</div><b>Tatlı Tarayıcı kilitli</b><button class="dugme ana" data-a="kilitac">Kilidi aç</button></div>`);
  disariIsaretle(); yerel("kilitSor");
}
window.kilitSonuc = (ok, m) => {
  S.disariZaman = 0;
  if (!ok && $("#kilit") && /ekran kilidi yok/.test(m || "")) {      // telefonun kilidi kaldırılmış: uygulama kilidi açılamaz, kapatma yolu sun
    const k = $("#kilit"); if (!k.querySelector(".kilitkapat")) k.insertAdjacentHTML("beforeend", `<div class="not" style="max-width:300px;text-align:center">Telefonda ekran kilidi kalmamış; uygulama kilidi bu yüzden açılamıyor. Telefona yeniden ekran kilidi koyabilir ya da uygulama kilidini kapatabilirsin.</div><button class="dugme kilitkapat" data-a="kilitkapat">Uygulama kilidini kapat</button>`);
    return;
  }
  if (S.kilitAcilacak) { S.kilitAcilacak = false; if (ok) { D.ayar.kilit = true; simdiKaydet(); yerel("guvenli", true); tost("Uygulama kilidi açıldı."); if (!$("#sayfa").hidden) genelAyar(); } else if (m) tost(m); return; }
  if (ok) { const k = $("#kilit"); if (k) k.remove(); S.kilitli = false; } else if (m) tost(m);
};
window.arkayaGitti = () => { S.arkada = Date.now(); };
window.ondeGeldi = () => {
  // Kamera, galeri, paylaşım gibi dış uygulamaya gidip 10 dakika içinde dönüş kilitlemez; daha uzunu kilitler.
  const disari = S.disariZaman && Date.now() - S.disariZaman < 10 * 60000; S.disariZaman = 0;
  if (D.ayar.kilit && !disari && S.arkada && Date.now() - S.arkada > 30000 && !$("#kilit")) kilitGoster();
  if (!document.hidden) akisYenile();
};
const disariIsaretle = () => { S.disariZaman = Date.now(); };
window.yedekGeldi = (liste, hata) => {
  S.disariZaman = 0;
  if (hata) { yerel("yedekIptal"); return tost(hata); }
  let y; try { y = JSON.parse(liste); } catch (x) { y = null; }
  if (!y || typeof y !== "object" || Array.isArray(y)) { yerel("yedekIptal"); return tost("Yedek okunamadı."); }
  // Yalnız burada ve çöpte olmayan belgeler eklenir. Yeni APK'da (2.6+) dosyalar geçici klasörden YENİ yollara taşınır:
  // var olan hiçbir dosyanın üstüne yazılmaz, eklenen belgeler başka belgeyle dosya paylaşmaz.
  const varOlan = new Set(D.belgeler.concat(D.cop).map(b => b.id)), yeni = belgeTemizle(y.belgeler).filter(b => !varOlan.has(b.id)), esleme = [], gorulen = new Map();
  if (typeof Y.yedekUygula === "function") {
    for (const b of yeni) for (const s of b.sayfalar) for (const [a, ek] of [["y", ""], ["k", "k"], ["o", "o"]]) if (s[a]) {
      if (!gorulen.has(s[a])) { const h = `belge/${b.id}/g${kimlik().replace(/[^a-z0-9]/g, "")}${ek}.jpg`; gorulen.set(s[a], h); esleme.push({k: s[a], h}); }
      s[a] = gorulen.get(s[a]);
    }
    yerel("yedekUygula", JSON.stringify(esleme));
  }
  for (const b of yeni) { delete b.silinme; D.belgeler.push(b); }
  for (const k of Array.isArray(y.klasorler) ? y.klasorler : []) if (k && KIMLIK_KALIP.test(String(k.id)) && !D.klasorler.some(x => x.id === k.id)) D.klasorler.push({id: k.id, ad: String(k.ad || "Klasör").slice(0, 30)});
  for (const b of yeni) if (b.klasor && !D.klasorler.some(k => k.id === b.klasor)) delete b.klasor;
  if (!D.imza && typeof y.imza === "string" && y.imza.startsWith("data:image/png")) D.imza = y.imza;
  if (y.firmalar && typeof y.firmalar === "object") for (const [k, v] of Object.entries(y.firmalar)) if (/^\d{10}$/.test(k) && !(D.firmalar || {})[k]) (D.firmalar = D.firmalar || {})[k] = String(v).slice(0, 60);
  const copte = belgeTemizle(JSON.parse(JSON.stringify(Array.isArray(y.belgeler) ? y.belgeler : []))).filter(b => D.cop.some(c => c.id === b.id)).length;
  fiyatBirlestir(y.fiyat); { const p = paketDuzelt(y.paketler).filter(x => !paket(x.id)); if (p.length) D.paketler = (D.paketler || []).concat(p); }
  simdiKaydet(); S.ekran = "liste"; ciz(); tost((yeni.length ? yeni.length + " belge geri yüklendi." : "Yedekteki belgelerin hepsi zaten var.") + (copte ? ` ${copte} belge çöp kutusunda duruyor; oradan geri alabilirsin.` : ""));
};
const disariCik = (ad, ...a) => { disariIsaretle(); if (ad === "kamera" || ad === "galeri") T.bekliyor = true; return yerel(ad, ...a); };
// Kamera/galeri iptal edildi (APK 2.6+): hedef belge unutulur, sonra paylaşımla gelen fotoğraf ona eklenmez.
window.secimIptal = () => { T.bekliyor = false; T.hedef = T.degis = null; S.disariZaman = 0; };

// ------------------------------------------------------------------ fatura bilgisi ve muhasebe listesi
const FATURA_TURU = /fatura|fi[şs]|makbuz|dekont|irsaliye|toplam|ödenecek|odenecek/i;
function bilgiTemizle(x) { for (const k of ["toplam", "kdv"]) if (!Number.isFinite(x[k])) x[k] = null; return x; }
/** Okunan yazıdan bilgiyi bulur; elle düzeltilmiş ya da kaldırılmış bilgiye dokunmaz. */
/** Sayfaların yazısından fatura bilgisi; sayfalardan birinde fatura karekodu okunduysa tarih, no, vergi no, toplam ve KDV oradan gelir (kesin bilgi). */
function yazidanBilgi(sayfalar) {
  const x = faturaBilgisi(sayfalar.map(s => s.metin || "").join("\n")), q = (sayfalar.find(s => s.qf) || {}).qf;
  if (q) { for (const a of ["tarih", "no", "vkn"]) if (q[a]) x[a] = q[a]; x.toplam = q.toplam; x.kdv = Number.isFinite(q.kdv) ? q.kdv : x.kdv < q.toplam ? x.kdv : NaN; x.qr = 1; }
  return x;
}
function bilgiGuncelle(b, zorla) {
  if (b.bilgiYok && !zorla) return; if (b.bilgi && !b.bilgi.oto) return;
  const m = b.sayfalar.map(s => s.metin || "").join("\n"), kare = b.sayfalar.some(s => s.qf); if (!m.trim() && !kare) return;
  const x = yazidanBilgi(b.sayfalar);
  if (!Number.isFinite(x.toplam) || (!kare && !FATURA_TURU.test(m) && !zorla)) return;
  if (x.vkn && (D.firmalar || {})[x.vkn]) x.firma = D.firmalar[x.vkn];     // daha önce düzeltilen firma adı
  const od = (b.bilgi && b.bilgi.odendi && (b.bilgi.odemeZ || 1)) || b.odendiydi, cz = (b.bilgi && b.bilgi.cuzdan) || b.cuzdandaydi, ks = (b.bilgi && b.bilgi.kismi) || b.kismiydi; delete b.kismiydi; delete b.odendiydi; delete b.cuzdandaydi;       // yazı yeniden okununca "ödendi" ve "Cüzdan'a gönderildi" kaybolmasın
  b.bilgi = bilgiTemizle(Object.assign(x, {oto: 1})); if (od) odendiYap(b.bilgi, true, od > 1 ? od : 0); if (cz) b.bilgi.cuzdan = cz; if (ks) kismiKoy(b.bilgi, ks);
  if (D.ayar.faturaKlasoru && !b.klasor) {          // ayar açıksa: klasörsüz fatura/fiş "Faturalar" klasörüne
    let k = D.klasorler.find(x2 => x2.ad.toLocaleLowerCase("tr") === "faturalar");
    if (!k) { k = {id: "k" + kimlik().replace(/[^a-z0-9]/g, ""), ad: "Faturalar"}; D.klasorler.push(k); }
    b.klasor = k.id;
  }
  kaydet();
}
/** Aynı fiş/fatura daha önce taranmış mı: aynı vergi no + belge no, ya da aynı tarih + toplam + (firma ya da vergi no). */
function benzerBelge(b) {
  const x = b.bilgi; if (!x) return null;
  for (const o of D.belgeler) {
    if (o === b || !o.bilgi) continue; const y = o.bilgi;
    if (x.vkn && x.no && x.vkn === y.vkn && x.no === y.no) return o;
    if (x.tarih && x.tarih === y.tarih && x.toplam != null && x.toplam === y.toplam && ((x.vkn && x.vkn === y.vkn) || (!!firmaNorm(x.firma) && firmaNorm(x.firma) === firmaNorm(y.firma)))) return o;
  }
  return null;
}
/** Aynı faturanın iki taraması mı (toplamdan düşmek için; benzerBelge'den sıkıdır): numaralar ya da vergi numaraları biliniyor ve farklıysa ayrı faturadır. */
function ayniFatura(x, y) {
  const n = s => String(s || "").toLocaleUpperCase("tr").replace(/\s+/g, ""); if ((x.vkn && y.vkn && x.vkn !== y.vkn) || (n(x.no) && n(y.no) && n(x.no) !== n(y.no))) return false;
  // aynı firma + aynı no, ama hem tarih hem tutar farklı: numara yanlış okunmuştur (iki ayrı fatura tek sayılıp toplamdan düşmesin)
  if (x.vkn && x.vkn === y.vkn && n(x.no) && n(x.no) === n(y.no)) return !(x.tarih && y.tarih && x.tarih !== y.tarih && x.toplam != null && y.toplam != null && x.toplam !== y.toplam);
  return !!x.tarih && x.tarih === y.tarih && x.toplam != null && x.toplam === y.toplam && ((!!x.vkn && x.vkn === y.vkn) || (!!firmaNorm(x.firma) && firmaNorm(x.firma) === firmaNorm(y.firma)));
}
const onceTaranan = (o, b) => o.olusma < b.olusma || (o.olusma === b.olusma && o.id < b.id);
/** "Ödendi" işareti ve ödeme günü (z: an; verilmezse şimdi, 0: gün bilinmiyor). */
function odendiYap(x, v, z) { if (v) { x.odendi = 1; const a = z === undefined ? Date.now() : z; if (a) x.odemeZ = a; else delete x.odemeZ; } else { x.odendi = 0; delete x.odemeZ; } }
const odemeGunu = x => +x.odemeZ > 0 ? " · " + new Date(+x.odemeZ).toLocaleDateString("tr-TR", {day: "2-digit", month: "2-digit", year: "numeric"}) : "";
// kısmi ödemeler: bilgi.kismi = [{z: gün, t: tutar}], eskiden yeniye. Kalanı kapatan son ödeme buraya yazılmaz, fatura "ödendi" olur.
const kurus = v => Math.round(v * 100) / 100, kismiTop = l => kurus((l || []).reduce((a, k) => a + k.t, 0));
function kismiKoy(x, l) { l = (Array.isArray(l) ? l : []).filter(k => k && +k.t > 0 && Number.isFinite(+k.t)).map(k => ({z: +k.z > 0 ? +k.z : 0, t: kurus(+k.t)})).sort((a, b) => a.z - b.z).slice(0, 200); if (l.length) x.kismi = l; else delete x.kismi; }
/** Faturaya yapılan kısmi ödemeler; aynı faturanın öbür taramasına yazılmışsa oradan. */
function kismiler(x) { let l = x.kismi || []; for (const o of D.belgeler) if (o.bilgi && o.bilgi !== x && o.bilgi.kismi && kismiTop(o.bilgi.kismi) > kismiTop(l) && ayniFatura(o.bilgi, x)) l = o.bilgi.kismi; return l; }
/** Faturanın kalan borcu (tutar yazılı değilse 0). */
const borcu = x => x.toplam == null ? 0 : Math.max(0, kurus(x.toplam - kismiTop(kismiler(x))));
/** Kısmi ödeme listesini faturanın bütün taramalarına yazar: hangisi açılırsa açılsın aynı kalan görünür. */
function kismiYaz(b, l) { for (const o of D.belgeler) if (o === b || (o.bilgi && b.bilgi && ayniFatura(o.bilgi, b.bilgi))) kismiKoy(o.bilgi, l); }
/** Ödeme işler: kalanı kapatıyorsa "ödendi", değilse kısmi ödeme olur. İşlenen tutarı döndürür. */
function odemeIsle(b, t, z) { const k = borcu(b.bilgi); t = Math.min(t, k); if (t >= k - 0.004) odendiYap(b.bilgi, true, z); else kismiYaz(b, kismiler(b.bilgi).concat([{z, t}])); return t; }
const kismiNot = x => { const t = x.toplam == null ? 0 : kismiTop(kismiler(x)); return t && !x.odendi ? `${paraYaz(x.toplam)} faturadan kalan` : ""; };
/** Vadesi yazılı, ödenmemiş faturalar. Aynı faturanın iki taraması bir kez çıkar; biri "ödendi" ise hiç çıkmaz. */
function acikFaturalar() {
  const l = D.belgeler.filter(b => b.bilgi && b.bilgi.sonOdeme && Number.isFinite(tarihSayi(b.bilgi.sonOdeme)) && !b.bilgi.odendi), od = D.belgeler.filter(b => b.bilgi && b.bilgi.odendi);
  return l.filter(b => !od.some(o => ayniFatura(o.bilgi, b.bilgi)) && !l.some(o => o !== b && ayniFatura(o.bilgi, b.bilgi) && onceTaranan(o, b)));
}
const kk2 = s => String(s || "").toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
/** Son ödemeye kaç gün kaldı (geçtiyse eksi); tarih yoksa NaN. */
function kalanGun(t) { const z = tarihSayi(t); if (!Number.isFinite(z)) return NaN; const bugun = new Date(); bugun.setHours(0, 0, 0, 0); return Math.round((z - bugun.getTime()) / 864e5); }
const kalanYaz = g => g < 0 ? -g + " gün gecikti" : g === 0 ? "bugün son gün" : g === 1 ? "yarın son gün" : g + " gün kaldı";
function bilgiKarti(b) {
  const x = b.bilgi;
  const benzer = benzerBelge(b), g = x.sonOdeme ? kalanGun(x.sonOdeme) : NaN;
  return `<div class="fbilgi" data-a="bilgiduzen"><div><small>${x.oto ? x.qr ? "Karekoddan okundu" : "Yazıdan bulundu · kontrol et" : "Fatura bilgisi"}</small><b>${e(x.firma || "Firma yok")}</b>
    <span>${[x.tarih, x.no && "No " + x.no].filter(Boolean).map(e).join(" · ")}</span></div>
    <div class="ftut"><b>${x.toplam != null ? paraYaz(x.toplam) : "—"}</b>${x.kdv != null ? `<small>KDV ${paraYaz(x.kdv)}</small>` : ""}</div></div>
    ${x.onceki != null && x.onceki !== x.toplam ? `<div class="cuzdan"><span>Toplam yeniden okundu: önce <b>${paraYaz(x.onceki)}</b> yazıyordu. Faturaya bakıp doğrusunu seç.</span><button data-a="oncekitamam">Tamam</button></div>` : ""}
    ${x.sonOdeme ? `<div class="odeme ${x.odendi ? "odendi" : g < 0 ? "gecik" : g <= 3 ? "yakin" : ""}"><span>Son ödeme <b>${e(x.sonOdeme)}</b>${x.odendi ? " · ödendi" + odemeGunu(x) : Number.isFinite(g) ? " · " + kalanYaz(g) : ""}</span>
      <button data-a="odendi">${x.odendi ? "Ödenmedi yap" : svg("tamam") + "Ödendi"}</button></div>
      ${x.odendi || x.toplam == null ? "" : `<div class="cuzdan"><span>${kismiler(x).length ? `Kalan <b>${paraYaz(borcu(x))}</b> · ${paraYaz(kismiTop(kismiler(x)))} ödendi` : "Bir kısmını mı ödedin?"}</span><button data-a="kismi">${kismiler(x).length ? "Ödemeler" : "Kısmi ödeme"}</button></div>`}` : ""}
    ${x.toplam != null ? `<div class="cuzdan"><span>${x.cuzdan ? "Tatlı Cüzdan'a gönderildi · " + tarihYaz(x.cuzdan) : "Harcamayı Tatlı Cüzdan'a ekle"}</span><button data-a="cuzdanaekle">${svg("paylas")}${x.cuzdan ? "Yeniden gönder" : "Cüzdan'a ekle"}</button></div>` : ""}
    ${x.firma || x.vkn ? (h => h && h.say.length > 1 ? `<div class="cuzdan" data-a="firma" data-k="${e(h.k)}"><span>Bu firmadan ${h.say.length} belge${h.acik ? " · ödenecek " + paraYaz(h.acik) : ""}</span><button>Firma hesabı</button></div>` : "")(firmaHesabi(firmaAnahtari(x))) : ""}
    ${b.verildi ? `<div class="cuzdan"><span>Muhasebeciye verildi · ${tarihYaz(b.verildi)}</span><button data-a="verilmedi">İşareti kaldır</button></div>` : ""}
    ${benzer ? `<div class="uyari kart" data-a="ac" data-id="${benzer.id}">Bu belge daha önce taranmış olabilir: <b>${e(benzer.ad)}</b> <button>Aç</button></div>` : ""}`;
}
/** Kısmi ödemeler: kalan borç, yapılan ödemeler, yeni ödeme. */
function kismiSayfasi() {
  const b = belge(S.belge), x = b && b.bilgi; if (!x || x.toplam == null) return sayfaKapat(); const l = kismiler(x);
  sayfaAc(`<h3>Kısmi ödeme</h3><div class="oozet"><div><small>Fatura</small><b>${paraYaz(x.toplam)}</b></div><div><small>Ödenen</small><b>${paraYaz(x.odendi ? x.toplam : kismiTop(l))}</b></div><div><small>Kalan</small><b>${paraYaz(x.odendi ? 0 : borcu(x))}</b></div></div>
    ${l.map((k, j) => `<div class="odeme"><span><b>${paraYaz(k.t)}</b><small>${k.z ? new Date(k.z).toLocaleDateString("tr-TR") : "gün yazılmamış"}</small></span><button class="ikinci" data-a="kismisil" data-j="${j}">Sil</button></div>`).join("")}
    ${x.odendi ? `<div class="not">Bu fatura "ödendi" olarak işaretli${odemeGunu(x)}.</div>` : `${borcu(x) ? "" : `<div class="bilgi">Yazdığın ödemeler faturanın tamamını karşılıyor. Fatura tutarı doğruysa belgede "Ödendi"ye dokun.</div>`}<div class="iki"${borcu(x) ? "" : " hidden"}><div><label>Ödediğin tutar (₺)</label><input type="text" id="f_kt" inputmode="decimal" placeholder="Kalan ${paraYaz(borcu(x))}"></div><div><label>Ödeme günü</label><input type="date" id="f_kz" value="${gunDeger(new Date())}" max="${gunDeger(new Date())}"></div></div>
    ${borcu(x) ? `<div class="dugmeler"><button class="dugme ana genis" data-a="kismiekle">Ödemeyi ekle</button></div>` : ""}<div class="not">Kalanın tamamını yazarsan fatura ödendi olur. Firmanın birkaç faturasına tek ödeme yaptıysan firma hesabındaki "Ödeme yaptım" daha kolay.</div>`}`);
}
/** Gün kutusundaki tarih → an (öğlen); boş, bozuk ya da ileri tarihse NaN. */
function odemeGunuOku(id) { const g = /^(\d{4})-(\d{2})-(\d{2})$/.exec($(id).value), z = g ? new Date(+g[1], g[2] - 1, +g[3], 12).getTime() : NaN, bugun = new Date(); bugun.setHours(23, 59, 59, 0); return z <= bugun.getTime() ? z : NaN; }
const bilgiFormuAc = b => b.bilgi ? bilgiFormu(b) : tost("Karekod okundu ama bu belge \"fatura değil\" diye işaretli; belge menüsünden Fatura bilgisi ekle.");
/** muhasebeden: listeden açıldıysa belgenin görüntüsü de formda durur ve kaydedince listeye dönülür. */
function bilgiFormu(b, muhasebeden) {
  T.formBelge = b.id; T.formDon = !!muhasebeden;
  const x = b.bilgi || {}, sy = v => v != null && Number.isFinite(v) ? v.toLocaleString("tr-TR", {minimumFractionDigits: 2, maximumFractionDigits: 2}) : "";
  sayfaAc(`<h3>Fatura bilgisi</h3>
    ${muhasebeden ? `<div class="fgoruntu">${b.sayfalar.slice(0, 3).map(s => `<img src="${yerel("resimOku", s.y)}" alt="">`).join("")}</div><div class="not" style="margin-top:6px"><b>${faturaSorunlari(b).join(", ")}</b>. Belgeye yukarıdan bakabilirsin; kaydırınca devamı görünür.</div>` : ""}
    <label>Firma</label><input type="text" id="f_bf" maxlength="60" value="${e(x.firma || "")}">
    <div class="iki"><div><label>Tarih</label><input type="text" id="f_bt" maxlength="10" inputmode="numeric" placeholder="gg.aa.yyyy" value="${e(x.tarih || "")}"></div>
      <div><label>Belge no</label><input type="text" id="f_bn" maxlength="30" value="${e(x.no || "")}"></div></div>
    <div class="iki"><div><label>Toplam (₺)</label><input type="text" id="f_bp" inputmode="decimal" value="${sy(x.toplam)}"></div>
      <div><label>KDV (₺)</label><input type="text" id="f_bk" inputmode="decimal" value="${sy(x.kdv)}"></div></div>
    <div class="iki"><div><label>Firmanın vergi no</label><input type="text" id="f_bv" maxlength="10" inputmode="numeric" value="${e(x.vkn || "")}"></div>
      <div><label>Son ödeme</label><input type="text" id="f_bs" maxlength="10" inputmode="numeric" placeholder="gg.aa.yyyy" value="${e(x.sonOdeme || "")}"></div></div>
    <div class="arac-satir vade"><span>Vade:</span>${[7, 15, 30, 45, 60, 90].map(g => `<button class="cip" data-a="vade" data-g="${g}">${g} gün</button>`).join("")}</div>
    <div class="not">${x.oto ? "Bu bilgiler okunan yazıdan otomatik bulundu; yanlış varsa düzelt. " : ""}Muhasebe listesinde (Excel) bu bilgiler kullanılır.</div>
    <div class="dugmeler"><button class="dugme" data-a="bilgibul">${svg("yenile")}Yazıdan bul</button><button class="dugme ana" data-a="bilgikaydet">Kaydet</button></div>
    ${b.bilgi ? secim("bilgisil", "sil", "Bu belge fatura değil (bilgiyi kaldır)", "", "tehlike") : ""}`);
}
const DONEMLER = [["buay", "Bu ay"], ["gecenay", "Geçen ay"], ["buyil", "Bu yıl"], ["gecenyil", "Geçen yıl"], ["tumu", "Tümü"]];
function donemde(b, d) {
  if (d === "tumu") return true;
  const z = Number.isFinite(tarihSayi(b.bilgi.tarih)) ? new Date(tarihSayi(b.bilgi.tarih)) : new Date(b.olusma), n = new Date();
  if (d === "buyil") return z.getFullYear() === n.getFullYear();
  if (d === "gecenyil") return z.getFullYear() === n.getFullYear() - 1;
  const g = d === "gecenay" ? new Date(n.getFullYear(), n.getMonth() - 1, 1) : n;
  return z.getFullYear() === g.getFullYear() && z.getMonth() === g.getMonth();
}
/** Muhasebeciye gitmeden önce bakılması gereken yerler: boş alanlar ve olamayacak değerler. */
function faturaSorunlari(b) {
  const x = b.bilgi || {}, l = [], z = tarihSayi(x.tarih), n = new Date(); n.setHours(23, 59, 59, 999);
  if (!(x.firma || "").trim()) l.push("firma yok");
  if (!x.tarih || !Number.isFinite(z)) l.push("tarih yok"); else if (z > n.getTime()) l.push("tarihi ileride"); else if (n - z > 400 * 864e5) l.push("tarihi çok eski");
  if (x.toplam == null) l.push("toplam yok"); else if (!(x.toplam > 0)) l.push("toplam sıfır");
  if (x.kdv == null) l.push("KDV yok"); else if (x.toplam > 0 && x.kdv > x.toplam / 6 + 0.05) l.push("KDV yüksek görünüyor");      // en yüksek oran %20: toplamın altıda biri
  return l;
}
const mListe = () => muhasebeListe().filter(b => !T.mfirma || firmaAnahtari(b.bilgi) === T.mfirma);
/** Liste gönderildikten sonra sorulur: onaylanırsa belgeler "verildi" olur, bir sonraki gönderimde ayıklanabilir. */
function verildiSor(l) {
  const y = l.filter(b => !b.verildi); if (!y.length) return; T.verL = y.map(b => b.id);
  sayfaAc(`<h3>Muhasebeciye gitti mi?</h3><div class="not" style="margin:0 0 8px">"Evet" dersen bu <b>${y.length} belge</b> "verildi" diye işaretlenir. Sonraki sefer yalnızca verilmeyenleri gönderebilirsin.</div>
    <div class="dugmeler"><button class="dugme" data-a="muhasebeac">Hayır</button><button class="dugme ana" data-a="verildi" style="flex:1">${svg("tamam")}Evet, verildi</button></div>`);
}
function muhasebeListe() {
  const d = T.donem || "buay";
  return D.belgeler.filter(b => b.bilgi && !(T.mver && b.verildi) && (!S.klasor || b.klasor === S.klasor) && donemde(b, d))
    .sort((a, b) => (tarihSayi(a.bilgi.tarih) || a.olusma) - (tarihSayi(b.bilgi.tarih) || b.olusma));
}
/** Son 6 ayın fatura/fiş toplamı (klasör ve firma süzgecine uyar); hiç yoksa "". */
function aylikFaturaGrafik() {
  const n = new Date(), aylar = Array.from({length: 6}, (_, j) => { const d = new Date(n.getFullYear(), n.getMonth() - 5 + j, 1); return {y: d.getFullYear(), m: d.getMonth(), top: 0, n: 0}; });
  for (const b of D.belgeler) { if (!b.bilgi || b.bilgi.toplam == null || (S.klasor && b.klasor !== S.klasor) || (T.mfirma && firmaAnahtari(b.bilgi) !== T.mfirma)) continue;
    const z = tarihSayi(b.bilgi.tarih); if (!Number.isFinite(z)) continue; const d = new Date(z), a = aylar.find(x => x.y === d.getFullYear() && x.m === d.getMonth());
    if (a && !kopyaMi(b)) { a.top += b.bilgi.toplam; a.n++; } }
  const enCok = Math.max(1, ...aylar.map(a => a.top)); if (!aylar.some(a => a.n)) return "";
  const kisaTL = v => v >= 1000 ? (Math.round(v / 100) / 10).toLocaleString("tr-TR") + "B" : String(Math.round(v));
  return `<div class="mgrafik">${aylar.map(a => `<div title="${a.n} belge"><small>${a.top ? kisaTL(a.top) : ""}</small><i style="height:${Math.max(a.top ? 4 : 0, a.top / enCok * 64)}px"></i><em>${AYLAR[a.m].slice(0, 3)}</em></div>`).join("")}</div>
    <div class="not" style="margin-top:2px">Son 6 ayın toplamı (iki kez taranmış görünenlerin kopyası sayılmaz).</div>`;
}
const ayKimlik = n => { const d = new Date(n.getFullYear(), n.getMonth() - 1, 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
/** Geçen aydan muhasebeciye verilmemiş fatura kaldıysa ana ekranda hatırlatır. "Gerek yok" o ayı susturur; az belgesi olana, daha önce hiç "verildi" dememişse çıkmaz. */
function muhasebeHatirlat() {
  const ay = ayKimlik(new Date()); if (S.klasor || D.ayar.muhGec === ay) return "";
  const l = D.belgeler.filter(b => b.bilgi && !b.verildi && donemde(b, "gecenay")).filter(b => !kopyaMi(b) && !D.belgeler.some(o => o !== b && o.verildi && o.bilgi && ayniFatura(o.bilgi, b.bilgi))); if (!l.length || (l.length < 3 && !D.belgeler.some(b => b.verildi))) return "";
  return `<div class="odeme yakin yedekh muhh"><span><b>${AYLAR[+ay.slice(5) - 1]} faturaları: ${l.length} belge verilmedi</b>
    <small>Toplam ${paraYaz(l.reduce((t, b) => t + (b.bilgi.toplam || 0), 0))}. Muhasebecine göndermeyi unutma.</small></span><button data-a="muhgecen">${svg("fis")}Listeyi aç</button><button class="ikinci" data-a="muhsus">Gerek yok</button></div>`;
}
/** 10'dan çok sayfa varsa ve 30 gündür yedek alınmadıysa hatırlatır ("Sonra" denirse 7 gün sormaz). */
function yedekHatirlat() {
  const sayfa = D.belgeler.reduce((n, b) => n + b.sayfalar.length, 0), sy = sonYedek(), son = Math.max(sy, D.ayar.yedekErtele || 0);
  if (sayfa < 10 || Date.now() - son < 30 * 864e5 || Date.now() - (D.ayar.yedekErtele || 0) < 7 * 864e5) return "";
  return `<div class="odeme yakin yedekh"><span><b>${sy ? "Son yedek " + Math.floor((Date.now() - sy) / 864e5) + " gün önce" : "Belgelerin hiç yedeklenmedi"}</b>
    <small>Belgeler yalnızca bu telefonda; telefon kaybolursa gider.</small></span><button data-a="yedekle">${svg("indir")}Yedekle</button><button class="ikinci" data-a="yedekertele">Sonra</button>${otoYedekVar() && !D.ayar.otoYedek ? `<button class="ikinci" data-a="otoyedek">Haftada bir kendiliğinden</button>` : ""}</div>`;
}
/** Tatlı Cüzdan'a gönderilen metin: okunur satırlar + Cüzdan'ın tanıdığı tek satırlık veri (Cüzdan arayüz 27+). */
function cuzdanMetni(x) {
  const veri = {firma: x.firma || "", tarih: x.tarih || "", toplam: x.toplam, kdv: x.kdv, no: x.no || ""};
  if (x.sonOdeme) { veri.sonOdeme = x.sonOdeme; veri.odendi = !!x.odendi || (x.toplam > 0 && borcu(x) === 0); if (!x.odendi && borcu(x) > 0 && borcu(x) < x.toplam) veri.kalan = borcu(x); }   // Cüzdan arayüz 34+: ödenmemişse "bekleyen ödeme" olarak eklenebilir; 46+: kalan borç
  return [x.firma || "Fiş", [x.tarih, x.toplam != null ? paraYaz(x.toplam) : ""].filter(Boolean).join(" · "), "#tatli-tarayici-fis " + JSON.stringify(veri)].join("\n");
}
/** Ana ekran: ödenmemiş, son ödemesi geçmiş ya da 10 gün içinde olan faturalar. */
const sonTarihOner = b => { const o = sonTarihBul(b); return o && {tur: o.tur, tarih: o.tarih}; };
/** Belgenin yazısından son tarih önerisi: "geçerlilik / bitiş / garanti bitiş" yanındaki tarih; yoksa null. */
function sonTarihBul(b) {
  const ham = b.sayfalar.map(s => s.metin || "").join("\n").split("\n").map(x => x.trim()).filter(Boolean), kucuk = x => x.toLocaleLowerCase("tr").replace(/garant[iı]\s*(bbva|bank[a-zçğıöşü]*|leasing|filo)/g, "banka"), m = ham.map(kucuk).join("\n"); if (!m) return null;   // "Garanti Bankası" garanti belgesi değildir
  const kal = [[/garant[iı]/, "Garanti"], [/kasko/, "Kasko"], [/sigorta|poli[çc]e/, "Sigorta"], [/muayene/, "Muayene"], [/ehliyet|s[üu]r[üu]c[üu] belgesi|driving licence/, "Ehliyet"], [/pasaport|passport/, "Pasaport"], [/(^|[^a-z])v[iı]ze?([^a-z]|$)|(^|[^a-z])v[iı]sa schengen/, "Vize"], [/kira s[öo]zle|kira kontrat|k[iı]rac[iı]/, "Kira"], [/s[öo]zle[şs]me/, "Sözleşme"], [/k[iı]ml[iı]k|[iı]dent[iı]ty/, "Kimlik"], [/taahh[üu]t/, "Abonelik"]];
  const tur = (kal.find(([r]) => r.test(m)) || [0, "Son tarih"])[1], l = ham.map(kucuk), kanit = j => ham[j].replace(/\s+/g, " ").slice(0, 70);
  const BITIS = /ge[çc]erl[iı]l[iı]k|b[iı]t[iı][şs]|vade sonu|sona er|son kullan|val[iı]d unt[iı]l|exp[iı]r|date of exp/, DEGIL = /d[öo]nem|okuma|kampanya|[iı]lk son/;      // faturanın okuma dönemi son tarih değildir
  // tarihler satırdan toplanır; iki haneli yıl yalnız bitiş sözü geçen satırda kabul edilir
  const tarihler = (x, kisa) => { const r = []; let q; const k = /(^|[^\d])(\d{1,2})\s?[.\/-]\s?(\d{1,2})\s?[.\/-]\s?(\d{4}|\d{2})(?!\d)/g; while ((q = k.exec(x))) if (q[4].length === 4 || kisa) { const t = tarihDuzelt(q[2] + "." + q[3] + "." + (q[4].length === 4 ? q[4] : "20" + q[4])); if (t && gercekGun(+q[2], +q[3], +t.slice(6))) r.push(t); }
    const y = satirTarihi(x); if (y && !r.includes(y)) r.push(y); return r; };
  const gec = a => a.slice().sort((x, y) => tarihSayi(x) - tarihSayi(y)).pop();            // "01.01.2026 – 01.01.2027": bitiş sonrakidir
  for (let j = 0; j < l.length; j++) if (BITIS.test(l[j]) && !DEGIL.test(l[j])) { const t = tarihler(l[j], true); const alt = !t.length && l[j + 1] ? 1 : 0; if (alt) t.push(...tarihler(l[j + 1], true)); if (t.length) return {tur, tarih: gec(t), satir: kanit(j) + (alt ? " " + kanit(j + 1) : "")}; }
  // garanti belgesinde bitiş yazmıyorsa: satış tarihi + 2 yıl (Türkiye'de en az garanti süresi)
  if (tur === "Garanti") { const t = l.map(x => tarihler(x)[0]).find(t => t && +t.slice(6) > 2000), sr = l.map(x => /garant[iı]/.test(x) && x.match(/(?:^|[^\d.,])(\d{1,2})\s*(?:\([^)]*\)\s*)?(y[ıi]l|ay)(?![a-zçğıöşü]{4})/)).find(Boolean);   // "garanti süresi 36 ay" yazıyorsa o, yoksa 2 yıl
    if (t) { const ay = sr && +sr[1] ? Math.min(180, +sr[1] * (sr[2] === "ay" ? 1 : 12)) : 24, [g, a, y] = t.split(".").map(Number), top = a - 1 + ay, yy = y + Math.floor(top / 12), aa = top % 12; return {tur, tarih: [Math.min(g, new Date(yy, aa + 1, 0).getDate()), aa + 1].map(x => String(x).padStart(2, "0")).join(".") + "." + yy, tahmin: 1}; } }
  return null;
}
/** Süreli belgeler: son tarihi yazılmış bütün belgeler, yakından uzağa; tamamlananlar altta. */
function sureliSayfasi() {
  const l = D.belgeler.filter(b => b.sonTarih).map(b => ({b, g: kalanGun(b.sonTarih.tarih)})).sort((x, y) => (x.b.sonTarih.tamam ? 1 : 0) - (y.b.sonTarih.tamam ? 1 : 0) || x.g - y.g);
  const bul = tarihAday().length;
  sayfaAc(`<h3>Süreli belgeler</h3>${bul ? secim("tarihler", "saat", bul + " belgede yeni tarih buldum", "Bak, doğruysa kaydet") : ""}${l.map(({b, g}) => { const st = b.sonTarih; return `<div class="odeme ${st.tamam ? "odendi" : g < 0 ? "gecik" : g <= erkenGun(st) ? "yakin" : ""}" data-a="ac" data-id="${b.id}"><span><b>${e(st.tur)} · ${e(b.ad)}</b><small>${e(st.tarih)} · ${st.tamam ? "yenilendi" : g < 0 ? -g + " gün önce bitti" : g === 0 ? "bugün bitiyor" : g > 60 ? "yaklaşık " + Math.round(g / 30.4) + " ay var" : g + " gün kaldı"}</small></span>${svg("ileri")}</div>`; }).join("") || `<div class="bilgi" style="margin-top:0">Pasaport, ehliyet, garanti belgesi ya da sözleşmeyi tara; belgede sağ üst menü › <b>Son tarih ekle</b>. Süresi yaklaşınca haber verilir.</div>`}
    ${l.length ? `<div class="not">${D.ayar.hatirlat === false ? "Bildirimler kapalı (Ayarlar › Hatırlatma bildirimi)." : "Seçtiğin süre girince, sonra 30, 7 ve 1 gün kala ve bittiği gün saat 10'da haber verilir."}</div>` : ""}`);
}
/** Ana ekranda: uyarı süresine giren (30–180 gün, türüne göre) ya da son 7 günde bitmiş son tarihler. */
function sonTarihKarti() {
  const l = D.belgeler.filter(b => b.sonTarih && !b.sonTarih.tamam).map(b => ({b, g: kalanGun(b.sonTarih.tarih)}))
    .filter(o => Number.isFinite(o.g) && o.g <= erkenGun(o.b.sonTarih) && o.g >= -7).sort((a, b) => a.g - b.g);
  if (!l.length) return "";
  return `<div class="odemeler"><h2 class="bagli">Yaklaşan son tarihler<a data-a="sureliler">Tümü</a></h2>${l.slice(0, 4).map(({b, g}) => `<div class="odeme ${g < 0 ? "gecik" : g <= 7 ? "yakin" : ""}" data-a="ac" data-id="${b.id}">
    <span><b>${e(b.sonTarih.tur)} · ${e(b.ad)}</b><small>${e(b.sonTarih.tarih)} · ${g < 0 ? -g + " gün önce bitti" : g === 0 ? "bugün bitiyor" : g + " gün kaldı"}</small></span>${svg("ileri")}</div>`).join("")}
    ${l.length > 4 ? `<div class="not">ve ${l.length - 4} belge daha</div>` : ""}</div>`;
}
function odemeKarti() {
  const l = acikFaturalar().map(b => ({b, g: kalanGun(b.bilgi.sonOdeme)}))
    .filter(o => Number.isFinite(o.g) && o.g <= 10 && o.g >= -60).sort((a, b) => a.g - b.g);
  if (!l.length) return "";
  return `<div class="odemeler"><h2 class="bagli">Yaklaşan ödemeler<a data-a="odenecek">Tümü</a></h2>${l.slice(0, 4).map(({b, g}) => `<div class="odeme ${g < 0 ? "gecik" : g <= 3 ? "yakin" : ""}" data-a="ac" data-id="${b.id}">
    <span><b>${e(b.bilgi.firma || b.ad)}</b> · ${b.bilgi.toplam != null ? paraYaz(borcu(b.bilgi)) : ""}<small>${e(b.bilgi.sonOdeme)} · ${kalanYaz(g)}</small></span>${svg("ileri")}</div>`).join("")}
    ${l.length > 4 ? `<div class="not">ve ${l.length - 4} fatura daha</div>` : ""}</div>`;
}
/** Ödenmemiş (son ödeme/vade tarihi olan) faturalar, firmaya göre; en erken vadesi olan firma başta. Klasör süzgecine bakmaz: borç borçtur. */
function odenecekler() {
  const l = acikFaturalar().sort((a, b) => tarihSayi(a.bilgi.sonOdeme) - tarihSayi(b.bilgi.sonOdeme)), m = new Map();
  for (const b of l) { const k = firmaAnahtari(b.bilgi), o = m.get(k) || {k, l: [], top: 0}; o.l.push(b); o.top += borcu(b.bilgi); m.set(k, o); }
  for (const o of m.values()) o.ad = (firmaToplamlari(o.l)[0] || {}).ad || "";
  return [...m.values()];
}
/** Taranan ilk nüsha sayılır; aynı faturanın sonraki taraması toplamlara girmez. */
const kopyaMi = b => D.belgeler.some(o => o !== b && o.bilgi && ayniFatura(o.bilgi, b.bilgi) && onceTaranan(o, b));
const FIRMASIZ = "a(firma yok)";
/** Firmanın bütün belgeleri, yeniden eskiye. Vergi numarası okunamamış belge, adı yalnız bu firmanınkiyle aynıysa ona eklenir (adan: kaç tane). */
function firmaBelgeleri(k) {
  const fl = D.belgeler.filter(b => b.bilgi), adlar = new Map();
  for (const b of fl) if (b.bilgi.vkn) for (const a of [b.bilgi.firma, (D.firmalar || {})[b.bilgi.vkn]]) if (a && firmaNorm(a)) { const s = adlar.get(firmaNorm(a)) || new Set(); s.add("v" + b.bilgi.vkn); adlar.set(firmaNorm(a), s); }
  const asil = b => { const x = b.bilgi, s = !x.vkn && x.firma ? adlar.get(firmaNorm(x.firma)) : null; return s && s.size === 1 ? [...s][0] : firmaAnahtari(x); };
  if (k[0] === "a") { const s = adlar.get(k.slice(1)); if (s && s.size === 1) k = [...s][0]; }
  const z = b => { const t = tarihSayi(b.bilgi.tarih); return Number.isFinite(t) ? t : b.olusma; }, l = fl.filter(b => asil(b) === k).sort((a, b) => z(b) - z(a));
  return {k, l, adan: l.filter(b => firmaAnahtari(b.bilgi) !== k).length};
}
/** Firma hesabı: {ad, vkn, l, adan, say (kopyasız belgeler), aylar[12], yil, acik, gecik, acikL, ort}. Yoksa null. */
function firmaHesabi(k) {
  if (k === FIRMASIZ) return null; const {l, adan, k: kk} = firmaBelgeleri(k); if (!l.length) return null;
  const n = new Date(), aylar = Array.from({length: 12}, (_, j) => { const d = new Date(n.getFullYear(), n.getMonth() - 11 + j, 1); return {y: d.getFullYear(), m: d.getMonth(), top: 0}; }), say = l.filter(b => !kopyaMi(b)), t = s => s.reduce((a, b) => a + (b.bilgi.toplam || 0), 0);
  for (const b of say) { const z = tarihSayi(b.bilgi.tarih); if (!Number.isFinite(z) || b.bilgi.toplam == null) continue; const d = new Date(z), a = aylar.find(x => x.y === d.getFullYear() && x.m === d.getMonth()); if (a) a.top += b.bilgi.toplam; }
  const acikL = acikFaturalar().filter(b => l.includes(b)).sort((a, b) => tarihSayi(a.bilgi.sonOdeme) - tarihSayi(b.bilgi.sonOdeme)), tut = say.filter(b => b.bilgi.toplam != null);
  return {k: kk, ad: (firmaToplamlari(l.filter(b => firmaAnahtari(b.bilgi) === kk))[0] || firmaToplamlari(l)[0]).ad, vkn: kk[0] === "v" ? kk.slice(1) : "", l, adan, say, aylar, yil: aylar.reduce((a, x) => a + x.top, 0), acik: acikL.reduce((a, b) => a + borcu(b.bilgi), 0), gecik: acikL.filter(b => kalanGun(b.bilgi.sonOdeme) < 0).reduce((a, b) => a + borcu(b.bilgi), 0), acikL, odendi: b => l.some(o => o.bilgi.odendi && (o === b || ayniFatura(o.bilgi, b.bilgi))), ort: tut.length ? t(tut) / tut.length : 0, tutarsiz: say.length - tut.length};
}
function firmaSayfasi(k) {
  const h = firmaHesabi(k); if (!h) return tost("Bu firmanın belgesi kalmadı."); T.firma = h.k;
  const enCok = Math.max(1, ...h.aylar.map(a => a.top)), kisaTL = v => v >= 1000 ? (Math.round(v / 100) / 10).toLocaleString("tr-TR") + "B" : String(Math.round(v)), KAC = 60;
  const durum = b => { const x = b.bilgi, g = x.sonOdeme ? kalanGun(x.sonOdeme) : NaN; return h.odendi(b) ? "ödendi" + odemeGunu(x.odendi && x.odemeZ ? x : (h.l.find(o => o.bilgi.odendi && o.bilgi.odemeZ && ayniFatura(o.bilgi, x)) || {bilgi: {}}).bilgi) : Number.isFinite(g) ? "vade " + x.sonOdeme + " · " + kalanYaz(g) + (kismiNot(x) ? " · kalan " + paraYaz(borcu(x)) : "") : "vade yazılmamış"; };
  sayfaAc(`<h3>${e(h.ad)}</h3><div class="not" style="margin:0 0 10px">${h.vkn ? "Vergi no " + e(h.vkn) + " · " : ""}${h.say.length} belge${h.ort ? " · ortalama " + paraYaz(h.ort) : ""}</div>
    <div class="oozet"><div><small>Son 12 ay</small><b>${paraYaz(h.yil)}</b></div><div><small>Ödenecek</small><b>${paraYaz(h.acik)}</b></div><div><small>Gecikmiş</small><b class="${h.gecik ? "kotu" : ""}">${paraYaz(h.gecik)}</b></div></div>
    ${h.yil ? `<div class="mgrafik oniki">${h.aylar.map(a => `<div><small>${a.top ? kisaTL(a.top) : ""}</small><i style="height:${Math.max(a.top ? 4 : 0, a.top / enCok * 64)}px"></i><em>${AYLAR[a.m].slice(0, 3)}</em></div>`).join("")}</div>` : ""}
    <div class="mtablo uzun">${h.l.slice(0, KAC).map(b => `<div data-a="mac" data-id="${b.id}"><span>${e(b.bilgi.tarih || "tarih yok")}${b.bilgi.no ? " · No " + e(b.bilgi.no) : ""}${kopyaMi(b) ? ' <i class="mukerrer">mükerrer?</i>' : ""}<small class="${!h.odendi(b) && kalanGun(b.bilgi.sonOdeme) < 0 ? "kotu" : ""}">${e(durum(b))}</small></span><b>${b.bilgi.toplam != null ? paraYaz(b.bilgi.toplam) : "—"}</b></div>`).join("")}</div>
    ${h.l.length > KAC ? `<div class="not">En yeni ${KAC} belge gösteriliyor.</div>` : ""}
    <div class="not">${[h.adan ? `Vergi numarası okunmamış ${h.adan} belge, adı aynı olduğu için bu firmaya eklendi.` : "", h.l.length > h.say.length ? "\"Mükerrer?\" yazan belgeler toplamlara girmedi." : "", h.tutarsiz ? `${h.tutarsiz} belgede tutar yok.` : "", "Yalnızca taradığın faturalar sayılır; vadesi yazılmamış fatura \"Ödenecek\"e girmez."].filter(Boolean).join(" ")}</div>
    <div class="dugmeler" style="margin-bottom:6px"><button class="dugme kucuk" data-a="firmaad">${svg("kalem")}Adını düzelt</button></div>
    <div class="dugmeler"><button class="dugme" data-a="firmakopya" style="flex:1">${svg("kopya")}Hesabı kopyala</button>${h.acikL.length ? `<button class="dugme" data-a="firmaode" style="flex:1">${svg("tamam")}Ödeme yaptım</button>` : ""}${typeof Y.metinPaylas === "function" ? `<button class="dugme ana" data-a="firmagonder" style="flex:1">${svg("paylas")}Firmaya gönder</button>` : ""}</div>`); $("#sayfa").scrollTop = 0;
}
/** Firmaya gönderilecek yazı: bu yılın faturaları ve ödenmemişler; "sizde de böyle mi" diye sorar. */
function firmaMetni(k) {
  const h = firmaHesabi(k); if (!h) return ""; const yilin = y => h.say.filter(b => (b.bilgi.tarih || "").endsWith(y)).reverse(), buY = new Date().getFullYear(), yil = String(yilin(String(buY)).length ? buY : buY - 1), l = yilin(yil), t = l.reduce((a, b) => a + (b.bilgi.toplam || 0), 0);
  const sat = (b, ek) => `- ${b.bilgi.tarih || "tarih yok"}${b.bilgi.no ? " No " + b.bilgi.no : ""}: ${b.bilgi.toplam != null ? paraYaz(b.bilgi.toplam) : "tutar yok"}${ek || ""}`;
  return `${h.ad} hesap özeti (${new Date().toLocaleDateString("tr-TR")})\n` + (l.length ? `\n${yil} faturaları (${l.length} adet):\n${l.map(b => sat(b, h.odendi(b) ? " (ödendi)" : kismiNot(b.bilgi) ? ` (${paraYaz(kismiTop(kismiler(b.bilgi)))} ödendi)` : "")).join("\n")}\nToplam: ${paraYaz(t)}\n` : "") + (h.acikL.length ? `\nÖdenmemiş görünenler:\n${h.acikL.map(b => sat(b, (kismiNot(b.bilgi) ? ", kalan " + paraYaz(borcu(b.bilgi)) : "") + ", vade " + b.bilgi.sonOdeme)).join("\n")}\nToplam: ${paraYaz(h.acik)}\n` : "") + "\nSizdeki kayıtlar da böyle mi?";
}
const gunDeger = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const geriD = n => n ? `<div class="dugmeler"><button class="dugme" data-a="oodendigeri" style="flex:1">${svg("dondur")}${T.sonOnce ? "Son ödemeyi" : 'Son "Ödendi"yi'} geri al${n > 1 ? ` (${n} fatura)` : ""}</button></div>` : "";
/** Seçim değişince liste baştan çizilmez (uzun listede yavaş): yalnız işaretler ve toplam. */
function osecTazele() {
  for (const x of document.querySelectorAll('#sayfa [data-a="osec"]')) { const v = T.osec.has(x.dataset.id); if (x.classList.contains("secili") !== v) { x.classList.toggle("secili", v); x.querySelector(".oisaret").innerHTML = v ? svg("tamam") : ""; } }
  $("#sayfa .oaltu b").textContent = osecOzet(); $('#sayfa [data-a="osecode"]').disabled = !T.osec.size;
}
const osecOzet = () => `${T.osec.size} fatura · ${paraYaz([...T.osec].map(belge).reduce((a, b) => a + (b && b.bilgi ? borcu(b.bilgi) : 0), 0))}`;
const odenecekYerinde = () => { const y = $("#sayfa").scrollTop; odenecekSayfasi(); $("#sayfa").scrollTop = y; };
function odenecekSayfasi() {
  const f = odenecekler(), l = f.flatMap(x => x.l), sec = T.osec && l.length ? T.osec = new Set(l.filter(b => T.osec.has(b.id)).map(b => b.id)) : T.osec = null, ger = (T.sonOdenen || []).filter(id => belge(id)).length, t = s => l.filter(b => s(kalanGun(b.bilgi.sonOdeme))).reduce((a, b) => a + borcu(b.bilgi), 0), tutarsiz = l.filter(b => b.bilgi.toplam == null).length;
  sayfaAc(`<h3>Ödenecek faturalar</h3>${!l.length ? `<div class="not">Ödenmemiş fatura yok. Bir faturanın burada görünmesi için bilgi kartına dokunup <b>Son ödeme</b> tarihini (vadesini) yaz.</div>` : `
    <div class="oozet"><div><small>Gecikmiş</small><b class="${t(g => g < 0) ? "kotu" : ""}">${paraYaz(t(g => g < 0))}</b></div><div><small>7 gün içinde</small><b>${paraYaz(t(g => g >= 0 && g <= 7))}</b></div><div><small>Toplam</small><b>${paraYaz(t(() => true))}</b></div></div>
    ${sec ? `<div class="not" style="margin:0 0 10px">Ödediğin faturalara dokun. Firmanın adına dokununca hepsi seçilir.</div>` : l.length > 1 ? `<div class="dugmeler" style="margin:0 0 14px"><button class="dugme kucuk" data-a="osecbasla">${svg("tamam")}Birden çok faturayı öde</button></div>` : ""}
    ${f.map(x => `<div class="ofirma"><div class="obas"${sec ? ` data-a="osecfirma" data-k="${e(x.k)}"` : x.k === FIRMASIZ ? "" : ` data-a="firma" data-k="${e(x.k)}"`}><b>${e(x.ad)}${sec || x.k === FIRMASIZ ? "" : " ›"}</b><span>${x.top ? paraYaz(x.top) : ""}</span></div>
      ${x.l.map(b => { const g = kalanGun(b.bilgi.sonOdeme); return `<div class="odeme ${g < 0 ? "gecik" : g <= 3 ? "yakin" : ""}${sec && sec.has(b.id) ? " secili" : ""}"${sec ? ` data-a="osec" data-id="${b.id}"` : ""}><span${sec ? "" : ` data-a="mac" data-id="${b.id}"`}><b>${b.bilgi.toplam != null ? paraYaz(borcu(b.bilgi)) : "tutar yok"}${benzerBelge(b) ? ' <i class="mukerrer">mükerrer?</i>' : ""}</b><small>${e(b.bilgi.sonOdeme)} · ${kalanYaz(g)}${b.bilgi.no ? " · No " + e(b.bilgi.no) : ""}${kismiNot(b.bilgi) ? " · " + kismiNot(b.bilgi) : ""}</small></span>${sec ? `<i class="oisaret">${sec.has(b.id) ? svg("tamam") : ""}</i>` : `<button data-a="oodendi" data-id="${b.id}">${svg("tamam")}Ödendi</button>`}</div>`; }).join("")}</div>`).join("")}
    ${tutarsiz ? `<div class="not">${tutarsiz} faturada tutar yok; toplamlara girmedi.</div>` : ""}
    ${sec ? `<div class="oalt"><div class="oaltu"><b>${osecOzet()}</b><label>Ödeme günü <input type="date" id="o_gun" value="${e(T.osecGun)}" max="${gunDeger(new Date())}"></label><label class="otut">Daha az ödediysen tutarı <input type="text" id="o_tut" inputmode="decimal" placeholder="tamamı"></label></div>
      <div class="dugmeler"><button class="dugme" data-a="osecbitir">Vazgeç</button><button class="dugme ana" data-a="osecode" style="flex:1"${sec.size ? "" : " disabled"}>${svg("tamam")}Ödendi yap</button></div></div>` : `${geriD(ger)}
    <div class="dugmeler"><button class="dugme" data-a="okopya" style="flex:1">${svg("kopya")}Listeyi kopyala</button></div>`}`}
    ${l.length ? "" : geriD(ger)}`);
}
/** Ödenecekler listesi, mesajla gönderilecek yazı olarak. */
function odenecekMetni() {
  const f = odenecekler();
  return "Ödenecek faturalar (" + new Date().toLocaleDateString("tr-TR") + ")\n" + f.map(x => `\n${x.ad}: ${paraYaz(x.top)}\n` + x.l.map(b => `- ${b.bilgi.sonOdeme}: ${b.bilgi.toplam != null ? paraYaz(borcu(b.bilgi)) : "tutar yok"}${b.bilgi.no ? " (No " + b.bilgi.no + ")" : ""}${kismiNot(b.bilgi) ? " (" + kismiNot(b.bilgi) + ")" : ""}`).join("\n")).join("\n") + `\n\nToplam: ${paraYaz(f.reduce((t, x) => t + x.top, 0))}`;
}
/** Vade: fatura tarihine (yoksa bugüne) gün ekler → gg.aa.yyyy */
function vadeTarihi(tarih, gun) {
  const z = tarihSayi(tarihDuzelt(tarih) || ""), d = Number.isFinite(z) ? new Date(z) : new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + gun);
  return String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + d.getFullYear();
}
/** "5.12.26", "05/12/2026" gibi yazımları gg.aa.yyyy yapar; boş → ""; geçersiz → null. */
function tarihDuzelt(t) {
  if (!t) return "";
  const m = /^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2}|\d{4})$/.exec(t.trim()); if (!m || +m[1] < 1 || +m[1] > 31 || +m[2] < 1 || +m[2] > 12) return null;
  return m[1].padStart(2, "0") + "." + m[2].padStart(2, "0") + "." + (m[3].length === 2 ? "20" + m[3] : m[3]);
}
function muhasebeOzet(gorunen) {
  const l = gorunen.filter(b => b.bilgi); if (!l.length) return "";
  const top = l.reduce((s, b) => s + (b.bilgi.toplam || 0), 0);
  return `<div class="mozet" data-a="muhasebe">${svg("fis")}<span><b>${l.length} fatura/fiş · ${paraYaz(top)}</b><small>Muhasebe listesi (Excel) ›</small></span></div>` + ((f, n) => n ? `<div class="mozet" data-a="odenecek">${svg("saat")}<span><b>Ödenecek ${paraYaz(f.reduce((t, x) => t + x.top, 0))}</b><small>${n} ödenmemiş fatura · ${f.length} firma ›</small></span></div>` : "")(...(f => [f, f.reduce((t, x) => t + x.l.length, 0)])(odenecekler()));
}
function muhasebeSayfasi() {
  T.donem = T.donem || "buay";
  if (T.mver && !D.belgeler.some(b => b.verildi)) T.mver = false;
  const l = mListe(), top = l.reduce((s, b) => s + (b.bilgi.toplam || 0), 0), kdv = l.reduce((s, b) => s + (b.bilgi.kdv || 0), 0), k = D.klasorler.find(x => x.id === S.klasor);
  if (T.mfirma && !l.length) { T.mfirma = null; return muhasebeSayfasi(); }
  const fad = T.mfirma ? (firmaToplamlari(l)[0] || {}).ad : "";
  const sorunlu = l.filter(b => faturaSorunlari(b).length), verilen = l.filter(b => b.verildi).length; if (T.mgor === "sorun" && !sorunlu.length) T.mgor = "";
  sayfaAc(`<h3>Muhasebe listesi${k ? " · " + e(k.ad) : ""}</h3>
    <div class="arac-satir">${D.belgeler.some(b => b.verildi) ? `<button class="cip ${T.mver ? "secili" : ""}" data-a="mver">Verilmeyenler</button>` : ""}${DONEMLER.map(([a, ad]) => `<button class="cip ${T.donem === a ? "secili" : ""}" data-a="mdonem" data-d="${a}">${ad}</button>`).join("")}</div>
    ${T.mfirma ? `<div class="mfirma"><button class="dugme kucuk" data-a="mfirmageri">${svg("sol")}Bütün firmalar</button><b>${e(fad)}</b>${T.mfirma === FIRMASIZ ? "" : `<button class="dugme kucuk" data-a="firma" data-k="${e(T.mfirma)}">Hesabı</button>`}</div>`
      : l.length ? `<div class="sekme2"><button class="${T.mgor === "firma" || T.mgor === "sorun" ? "" : "secili"}" data-a="mgorunum" data-g="belge">Belgeler</button><button class="${T.mgor === "firma" ? "secili" : ""}" data-a="mgorunum" data-g="firma">Firmalara göre</button>${sorunlu.length ? `<button class="${T.mgor === "sorun" ? "secili" : ""}" data-a="mgorunum" data-g="sorun">Eksik (${sorunlu.length})</button>` : ""}</div>` : ""}
    ${T.mfirma ? "" : `<div class="dugmeler mkisa"><button class="dugme kucuk" data-a="firmalar">${svg("klasor")}Firmalar</button><button class="dugme kucuk" data-a="yilozet">${svg("fis")}Yıl özeti</button></div>`}
    ${aylikFaturaGrafik()}
    <div class="mtablo">${!l.length ? `<div class="solgun">${T.mver ? "Bu dönemde muhasebeciye verilmeyen belge yok." : "Bu dönemde fatura bilgisi olan belge yok."}</div>`
      : T.mgor === "sorun" && !T.mfirma ? sorunlu.map(b => `<div data-a="mduzelt" data-id="${b.id}"><span>${e(b.bilgi.firma || b.ad)}<small class="kotu">${faturaSorunlari(b).join(", ")}</small></span><b>Düzelt ›</b></div>`).join("")
      : T.mgor === "firma" && !T.mfirma ? firmaToplamlari(l).map(f => `<div data-a="mfirma" data-k="${e(f.k)}"><span>${e(f.ad)}<small>${f.n} belge ›</small></span><b>${paraYaz(f.top)}</b></div>`).join("")
      : l.map(b => `<div data-a="mac" data-id="${b.id}"><span>${e(b.bilgi.tarih || "tarih yok")}${benzerBelge(b) ? ' <i class="mukerrer">mükerrer?</i>' : ""}<small>${e(b.bilgi.firma || b.ad)}${b.verildi ? " · ✓ verildi" : ""}</small></span><b>${b.bilgi.toplam != null ? paraYaz(b.bilgi.toplam) : "—"}</b></div>`).join("")}</div>
    ${l.length ? `<div class="mtoplam"><span>${l.length} belge · KDV ${paraYaz(kdv)}</span><b>${paraYaz(top)}</b></div>` : ""}
    ${l.some(b => benzerBelge(b)) ? `<div class="not" style="color:var(--kirmizi)">"Mükerrer?" yazanlar aynı fişin iki kez taranmış hâli olabilir; toplamı iki kez saymamak için birini sil.</div>` : ""}
    ${sorunlu.length && T.mgor !== "sorun" ? `<div class="not" ${T.mfirma ? "" : 'data-a="mgorunum" data-g="sorun"'}><b>${sorunlu.length} belgede</b> eksik ya da şüpheli bilgi var${T.mfirma ? "." : "; bakmak için dokun."}</div>` : ""}
    <div class="not">Liste Excel'de açılır (Tarih, Firma, Belge No, Vergi No, Toplam, KDV). Muhasebeciye göndermeden önce tutarları kontrol et: yazı okuma hata yapabilir.</div>
    ${l.length ? `<div class="dugmeler"><button class="dugme" data-a="mkaydet">${svg("indir")}Kaydet</button><button class="dugme ana" data-a="mgonder">${svg("paylas")}Gönder</button></div>
      <div class="dugmeler" style="margin-top:6px"><button class="dugme" data-a="mpdf" style="flex:1">${svg("belge")}Faturaların kendisini tek PDF gönder (${l.reduce((t, b) => t + b.sayfalar.length, 0)} sayfa)</button></div>
      ${verilen < l.length ? `<div class="dugmeler" style="margin-top:6px"><button class="dugme" data-a="mverildi" style="flex:1">${svg("tamam")}Muhasebeciye verildi işaretle (${l.length - verilen})</button></div>` : ""}` : ""}`);
}
/** Belgeleri sırasıyla tek PDF olarak paylaşır (yazı katmanıyla). */
function tekPdf(l, ad, bitti) {
  const sayfalar = l.flatMap(b => b.sayfalar);
  if (sayfalar.length > 300) return tost("Tek PDF'te en çok 300 sayfa olsun; daha az belge seç.");
  const q = KALITE[D.ayar.kalite] || KALITE.yuksek;
  const enCok = pdfSinir(sayfalar, q);
  sonra("Tek PDF hazırlanıyor (" + sayfalar.length + " sayfa)…", () => { disariIsaretle();
    const r = yerel("pdf", ad, JSON.stringify(sayfalar.map(s => s.m && s.m.length ? {y: s.y, m: s.m} : {y: s.y})), true, !!D.ayar.a4, enCok, q[2], "");
    if (!r) throw new Error("PDF yapılamadı"); if (bitti) bitti(); });
}
/** Firma anahtarı: vergi no varsa o; yoksa adın sadeleştirilmiş hâli ("ŞOK MARKETLER TİC. A.Ş." = "Şok Marketler Ticaret AŞ"). */
const firmaAnahtari = x => x.vkn ? "v" + x.vkn : "a" + (firmaNorm(x.firma) || "(firma yok)");
function firmaToplamlari(l) {
  const m = new Map();
  // aynı vergi no = aynı firma (yazılış farklı olsa da); vergi no yoksa ada göre. Ad: elle düzeltilmiş olan tercih edilir.
  for (const b of l) { const x = b.bilgi, k = firmaAnahtari(x), o = m.get(k) || {k, ad: "", n: 0, top: 0, elle: false};
    if (!o.ad || (!x.oto && !o.elle)) { o.ad = (x.vkn && (D.firmalar || {})[x.vkn]) || x.firma || "(firma yok)"; o.elle = !x.oto; }
    o.n++; o.top += x.toplam || 0; m.set(k, o); }
  return [...m.values()].sort((a, b) => b.top - a.top);
}
function muhasebeYaz(paylas) {
  const l = mListe(), k = D.klasorler.find(x => x.id === S.klasor);
  const n = new Date(), ay = T.donem === "gecenay" ? new Date(n.getFullYear(), n.getMonth() - 1, 1) : n;
  const ad = "Faturalar" + (k ? " " + k.ad : "") + " " + (T.donem === "buay" || T.donem === "gecenay" ? AYLAR[ay.getMonth()] + " " + ay.getFullYear() : T.donem === "buyil" ? n.getFullYear() : T.donem === "gecenyil" ? n.getFullYear() - 1 : "tümü");
  if (paylas) disariIsaretle();
  const r = yerel("dosyaYaz", ad, muhasebeCsv(l), !!paylas);
  if (!r) return tost("Liste yazılamadı.");
  sayfaKapat(); if (paylas) return verildiSor(l);
  if (!paylas) tost("İndirilenler › Tatlı Tarayıcı klasörüne kaydedildi: " + r);
}

// ------------------------------------------------------------------ sayfadaki karekod (e-Fatura / e-Arşiv)
const QR_SIRA = []; let _qrIs = false;
/** Sayfa, karekod aranacaklar sırasına girer (arka planda, sayfa başına bir kez; s.qb: bakıldı). */
function qrSirasi(s) { if (s.qb || QR_SIRA.includes(s)) return; QR_SIRA.push(s); if (!_qrIs) setTimeout(qrIsle, 700); }
async function qrIsle() {
  if (_qrIs) return; _qrIs = true;
  try { while (QR_SIRA.length) { const s = QR_SIRA.shift(), y = s.y; try { const m = await sayfaQr(s); if (s.y !== y) { qrSirasi(s); continue; } s.qb = 1; if (m) qrYaz(s, m); kaydet(); } catch (x) {} } }
  finally { _qrIs = false; }
}
/** Sayfa görselinde karekod arar; içeriğini ya da "" döndürür. */
async function sayfaQr(s) {
  await qrYukle(); const d = yerel("resimOku", s.y); if (!d) return "";
  const c = tuvaleCiz(await resimYukle(d), 1600), r = jsQR(c.getContext("2d").getImageData(0, 0, c.width, c.height).data, c.width, c.height, {inversionAttempts: "dontInvert"});
  return r && r.data ? String(r.data) : "";
}
/** Okunan karekodu sayfaya yazar. Fatura karekoduysa yalnız gereken alanlar saklanır (ham içerik ve kimlik numaraları saklanmaz) ve belgenin bilgisi yenilenir. */
function qrYaz(s, m) {
  const f = qrFatura(m), b = D.belgeler.concat(D.cop || []).find(x => x.sayfalar.includes(s));
  if (!f) { s.qr = m.slice(0, 500); return false; }
  s.qf = qfDuzelt(f); delete s.qr; if (!b || !belge(b.id)) return true;
  const once = b.bilgi && b.bilgi.toplam; bilgiGuncelle(b);
  if (b.bilgi && b.bilgi.oto && b.bilgi.qr) { if ($("#tam").hidden) tost("Faturanın karekodu okundu: tarih, belge no ve tutar karekoddan alındı."); if (S.ekran === "belge" && S.belge === b.id && $("#tam").hidden && $("#sayfa").hidden) ciz(); }
  else if (b.bilgi && !b.bilgi.oto && once != null && once !== f.toplam && $("#tam").hidden) tost(`Dikkat: faturanın karekodunda toplam ${paraYaz(f.toplam)} yazıyor, kartta ${paraYaz(once)}.`);
  return true;
}
/**
 * Arayüz 31'e geçişte bir kez: yazıdan kendiliğinden çıkarılmış fatura bilgileri düzeltilmiş okuyucuyla yeniden çıkarılır.
 * Ödenmiş, kısmi ödenmiş ya da muhasebeciye verilmiş belgede tutarlara dokunulmaz (yalnız belge no ve vergi no düzelir);
 * ötekilerde toplam değişirse eskisi "onceki" olarak saklanır ve kartta gösterilir.
 */
function bilgiGocu() {
  if ((D.ayar.bilgiSurum || 0) >= 31) return 0; D.ayar.bilgiSurum = 31; let n = 0;
  for (const b of D.belgeler) { const x = b.bilgi; if (!x || !x.oto || !b.sayfalar.some(s => (s.metin || "").trim())) continue;
    const y = yazidanBilgi(b.sayfalar); if (!Number.isFinite(y.toplam)) continue;
    const once = JSON.stringify(x);
    if (y.no && y.no !== x.no) x.no = y.no; if (y.vkn && !x.vkn) { x.vkn = y.vkn; if ((D.firmalar || {})[y.vkn]) x.firma = D.firmalar[y.vkn]; }
    if (!x.tarih && y.tarih) x.tarih = y.tarih;
    if (!(x.odendi || x.kismi || b.verildi)) {
      if (y.toplam !== x.toplam) { if (x.toplam != null) x.onceki = x.toplam; x.toplam = y.toplam; }
      x.kdv = Number.isFinite(y.kdv) && y.kdv < x.toplam ? y.kdv : x.kdv != null && x.kdv < x.toplam ? x.kdv : null;
    }
    if (JSON.stringify(x) !== once) n++; }
  if (n) kaydet(); return n;        // değişiklik yoksa yazılmaz (işaret sonraki kayıtla gider; yazılmamışsa göç zararsızca yeniden bakar)
}

// ------------------------------------------------------------------ PDF boyutu tahmini
const baytYaz = n => n >= 1048576 ? (n / 1048576).toLocaleString("tr-TR", {maximumFractionDigits: 1}) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
/** PDF'in yaklaşık boyutu: sayfa dosyalarının boyutu, seçilen kalitedeki küçültme ve sıkıştırmaya göre ölçeklenir (telefondaki PDF yazıcının kuralıyla). */
function boyutTahmini(b, kalite) {
  const q = KALITE[kalite] || KALITE.yuksek, sinir = pdfSinir(b.sayfalar, q); let t = 0;
  for (const s of b.sayfalar) { const w = s.w || 1700, h = s.h || 2400, bayt = s.b || w * h * .16, uzun = Math.max(w, h);
    t += uzun <= sinir && q[2] >= 85 ? bayt : bayt * Math.pow(Math.min(1, sinir / uzun), 2) * (q[2] >= 88 ? 1.2 : q[2] >= 78 ? .85 : .55); }
  return t + 2000 * b.sayfalar.length + b.sayfalar.reduce((n, s) => n + (s.m ? s.m.length * 40 : 0), 0);
}

// ------------------------------------------------------------------ etiketler
const HAZIR_ETIKET = ["Önemli", "Garanti", "Vergi", "Kira", "Araç", "Ev", "Banka", "Sigorta"];
/** idler: etiketlenecek belgeler (tek belge ya da seçim). Çiplere dokununca hemen uygulanır. */
function etiketSayfasi(idler) {
  T.etiketL = idler; const l = idler.map(belge).filter(Boolean); if (!l.length) return sayfaKapat();
  const hepsi = [...new Set(tumEtiketler().map(x => x[0]).concat(HAZIR_ETIKET.slice(0, 6)))].slice(0, 24), var_ = t => l.every(b => (b.etiket || []).includes(t));
  sayfaAc(`<h3>Etiketler${l.length > 1 ? " · " + l.length + " belge" : ""}</h3><div class="cipler sarili">${hepsi.map(t => `<button class="cip ${var_(t) ? "secili" : ""}" data-a="etikettik" data-t="${e(t)}">#${e(t)}</button>`).join("")}</div>
    <label>Yeni etiket</label><div class="ara-satir"><input type="text" id="f_etk" maxlength="24" placeholder="Ör. Dükkân, 2026 vergi"><button class="dugme kucuk" data-a="etiketekle">Ekle</button></div>
    <div class="not">Etiket, klasörden farklı olarak bir belgede birden çok olabilir. Listenin üstündeki etikete dokununca yalnız o belgeler görünür; aramada da bulunur.</div>
    <div class="dugmeler"><button class="dugme ana genis" data-a="etiketbitti">Tamam</button></div>`);
}
function etiketDegistir(t, zorlaEkle) {
  const l = (T.etiketL || []).map(belge).filter(Boolean); t = etiketDuzelt([t])[0]; if (!t || !l.length) return false;
  const cikar = !zorlaEkle && l.every(b => (b.etiket || []).includes(t));
  for (const b of l) { const y = cikar ? (b.etiket || []).filter(x => x !== t) : etiketDuzelt((b.etiket || []).concat([t])); if (y.length) b.etiket = y; else delete b.etiket; }
  simdiKaydet(); return true;
}
/** Belge adı önerileri: yazıdan tür + no, firma + tarih, son tarih türü. Şimdiki ad çıkmaz. */
function adOnerileri(b) {
  const x = b.bilgi || {}, m = b.sayfalar.map(s => s.metin || "").join("\n"), l = [belgeAdiOner((b.sayfalar[0] || {}).metin || ""), belgeAdiOner(m)], tur = (BELGE_TURLERI.find(([r]) => r.test(m.slice(0, 1500).toLocaleLowerCase("tr"))) || [0, ""])[1];
  const kisa = (x.firma || "").replace(/\s+(a\.?\s?ş\.?|ltd\.?.*|san\.?.*|tic\.?.*)$/i, "").trim().slice(0, 30);
  if (kisa) { l.push([kisa, tur && !/fi[şs]/i.test(tur) ? tur : x.sonOdeme || x.toplam != null ? "Fatura" : "", x.tarih].filter(Boolean).join(" ")); if (x.no) l.push(kisa + " " + x.no); if (x.toplam != null) l.push(kisa + " " + paraYaz(x.toplam).replace(" ₺", " TL")); }
  if (b.sonTarih) l.push(b.sonTarih.tur + " " + (kisa || b.sonTarih.tarih));
  return [...new Set(l.map(t => String(t || "").replace(/[\\/:*?"<>|]+/g, "-").trim().slice(0, 60)).filter(t => t && t !== b.ad))].slice(0, 5);
}

// ------------------------------------------------------------------ firmalar, yıl özeti, istatistik
/** Bütün firmalar (hesaplarıyla), son 12 ayda en çok fatura gelen başta. */
function firmaListesi() {
  const gor = new Set(), l = [];
  for (const b of D.belgeler) { if (!b.bilgi) continue; const k = firmaBelgeleri(firmaAnahtari(b.bilgi)).k; if (gor.has(k) || k === FIRMASIZ) continue; gor.add(k); const h = firmaHesabi(k); if (h) l.push(h); }
  return l.sort((a, b) => b.yil - a.yil || b.say.length - a.say.length);
}
function firmalarSayfasi() {
  const l = firmaListesi(), ara = aramaSade(T.firmaAra || ""), g = l.filter(h => !ara || aramaSade(h.ad).includes(ara) || h.vkn.includes(ara));
  sayfaAc(`<h3>Firmalar</h3>${l.length > 8 ? `<div class="ara-satir"><input class="ara" id="firmaara" placeholder="Firma adı ya da vergi no…" value="${e(T.firmaAra || "")}"></div>` : ""}
    ${l.length ? `<div class="oozet"><div><small>Firma</small><b>${l.length}</b></div><div><small>Son 12 ay</small><b>${paraYaz(l.reduce((t, h) => t + h.yil, 0))}</b></div><div><small>Ödenecek</small><b>${paraYaz(l.reduce((t, h) => t + h.acik, 0))}</b></div></div>` : ""}
    <div class="mtablo uzun">${g.length ? g.map(h => `<div data-a="firma" data-k="${e(h.k)}"><span>${e(h.ad)}<small class="${h.gecik ? "kotu" : ""}">${h.say.length} belge${h.acik ? " · ödenecek " + paraYaz(h.acik) : ""}${h.gecik ? " · gecikmiş " + paraYaz(h.gecik) : ""} ›</small></span><b>${paraYaz(h.yil)}</b></div>`).join("") : `<div class="solgun">${l.length ? "Aramaya uyan firma yok." : "Henüz fatura bilgisi olan belge yok. Fatura ya da fiş tarayınca firmalar burada birikir."}</div>`}</div>
    <div class="not">Aynı vergi numarası aynı firmadır; vergi numarası okunmamışsa ada bakılır ("A.Ş.", "Ltd. Şti." ve nokta farkı gözetilmez). Adı yanlışsa firmaya dokun › Adını düzelt.</div>`);
}
/** Firmanın adını bütün belgelerinde düzeltir; vergi numarası varsa sonraki fişlerde de bu ad kullanılır. */
function firmaAdiDegistir(k, ad) {
  const h = firmaHesabi(k); ad = String(ad || "").trim().replace(/\s+/g, " ").slice(0, 60); if (!h || !ad) return null;
  for (const b of h.l) b.bilgi.firma = ad; if (h.vkn) (D.firmalar = D.firmalar || {})[h.vkn] = ad;
  simdiKaydet(); return firmaBelgeleri(firmaAnahtari(h.l[0].bilgi)).k;
}
/** Yılın ay ay fatura/fiş özeti (fatura tarihine göre; tarihi olmayan tarandığı aya yazılır; kopya taramalar sayılmaz). */
function yilOzeti(yil) {
  const aylar = Array.from({length: 12}, () => ({n: 0, top: 0, kdv: 0, kdvsiz: 0}));
  for (const b of D.belgeler) { if (!b.bilgi || kopyaMi(b)) continue; const z = tarihSayi(b.bilgi.tarih), d = new Date(Number.isFinite(z) ? z : b.olusma); if (d.getFullYear() !== yil) continue;
    const a = aylar[d.getMonth()]; a.n++; a.top += b.bilgi.toplam || 0; a.kdv += b.bilgi.kdv || 0; if (b.bilgi.kdv == null) a.kdvsiz++; }
  return aylar.map(a => ({n: a.n, top: kurus(a.top), kdv: kurus(a.kdv), kdvsiz: a.kdvsiz}));
}
const faturaYillari = () => [...new Set(D.belgeler.filter(b => b.bilgi).map(b => { const z = tarihSayi(b.bilgi.tarih); return new Date(Number.isFinite(z) ? z : b.olusma).getFullYear(); }).concat([new Date().getFullYear()]))].sort((a, b) => b - a).slice(0, 6);
function yilOzetiCsv(yil) {
  const l = yilOzeti(yil), sayi = v => v.toFixed(2).replace(".", ","), t = a => l.reduce((x, y) => x + y[a], 0);
  return "\ufeff" + [["Ay", "Belge", "Toplam", "KDV", "KDV hariç"].join(";")].concat(l.map((a, i) => [AYLAR[i] + " " + yil, a.n, sayi(a.top), sayi(a.kdv), sayi(a.top - a.kdv)].join(";")), [["TOPLAM", t("n"), sayi(t("top")), sayi(t("kdv")), sayi(t("top") - t("kdv"))].join(";")]).join("\r\n") + "\r\n";
}
function yilOzetiSayfasi() {
  const yillar = faturaYillari(), yil = T.ozetYil = yillar.includes(T.ozetYil) ? T.ozetYil : yillar[0], l = yilOzeti(yil), t = a => l.reduce((x, y) => x + y[a], 0), enCok = Math.max(1, ...l.map(a => a.top));
  sayfaAc(`<h3>Yıl özeti</h3><div class="arac-satir">${yillar.map(y => `<button class="cip ${y === yil ? "secili" : ""}" data-a="ozetyil" data-y="${y}">${y}</button>`).join("")}</div>
    <div class="oozet"><div><small>Belge</small><b>${t("n")}</b></div><div><small>Toplam</small><b>${paraYaz(t("top"))}</b></div><div><small>KDV</small><b>${paraYaz(t("kdv"))}</b></div></div>
    <div class="mtablo uzun yil">${l.map((a, i) => `<div><span>${AYLAR[i]}<small>${a.n ? a.n + " belge · KDV " + paraYaz(a.kdv) + (a.kdvsiz ? ` (${a.kdvsiz} belgede KDV yok)` : "") : "belge yok"}</small><i class="cubuk" style="width:${Math.round(a.top / enCok * 100)}%"></i></span><b>${a.n ? paraYaz(a.top) : "—"}</b></div>`).join("")}</div>
    <div class="not">Fatura tarihine göre; tarihi okunmamış belge tarandığı aya yazılır. İki kez taranmış görünen faturanın kopyası sayılmaz. Tutarlar yazıdan okunduysa muhasebeciye vermeden kontrol et.</div>
    ${t("n") ? `<div class="dugmeler"><button class="dugme" data-a="ozetkaydet">${svg("indir")}Excel olarak kaydet</button><button class="dugme ana" data-a="ozetgonder">${svg("paylas")}Gönder</button></div>` : ""}`);
}
function istatistikSayfasi() {
  const n = new Date(), ayBasi = new Date(n.getFullYear(), n.getMonth(), 1).getTime(), sy = D.belgeler.flatMap(b => b.sayfalar), okunan = sy.filter(s => s.okundu === 1).length, fat = D.belgeler.filter(b => b.bilgi && !kopyaMi(b));
  const acik = acikFaturalar(), bayt = sy.reduce((t, s) => t + (s.b || (s.w || 1700) * (s.h || 2400) * .16) * (s.o ? 2.4 : 1.1), 0), yil = yilOzeti(n.getFullYear()), firmalar = firmaListesi().slice(0, 5);
  const odenen = fat.filter(b => b.bilgi.odendi && new Date(+b.bilgi.odemeZ || 0).getFullYear() === n.getFullYear()).reduce((t, b) => t + (b.bilgi.toplam || 0), 0), sat = (a, d) => `<div><span>${a}</span><b>${d}</b></div>`;
  sayfaAc(`<h3>İstatistik</h3><div class="oozet"><div><small>Belge</small><b>${D.belgeler.length}</b></div><div><small>Sayfa</small><b>${sy.length}</b></div><div><small>Bu ay taranan</small><b>${D.belgeler.filter(b => b.olusma >= ayBasi).length}</b></div></div>
    <div class="mtablo uzun">${sat("Yazısı okunan sayfa", sy.length ? `${okunan} / ${sy.length}` : "—")}${sat("Fatura ve fiş", fat.length)}${sat(n.getFullYear() + " fatura toplamı", paraYaz(yil.reduce((t, a) => t + a.top, 0)))}${sat(n.getFullYear() + " KDV toplamı", paraYaz(yil.reduce((t, a) => t + a.kdv, 0)))}
      ${sat("Ödenecek (" + acik.length + " fatura)", paraYaz(acik.reduce((t, b) => t + borcu(b.bilgi), 0)))}${sat("Bu yıl ödendi işaretlenen", paraYaz(odenen))}${sat("Muhasebeciye verilen", D.belgeler.filter(b => b.verildi).length + " belge")}
      ${sat("Klasör · etiket", D.klasorler.length + " · " + tumEtiketler().length)}${sat("Çöp kutusunda", D.cop.length + " belge")}${sat("Telefonda kapladığı yer (yaklaşık)", sy.length ? baytYaz(bayt) : "—")}${sat("Son yedek", sonYedek() ? tarihYaz(sonYedek()) : "hiç alınmadı")}</div>
    ${firmalar.length ? `<h2 style="margin:14px 2px 8px">En çok fatura gelen firmalar (son 12 ay)</h2><div class="mtablo uzun">${firmalar.map(h => `<div data-a="firma" data-k="${e(h.k)}"><span>${e(h.ad)}<small>${h.say.length} belge ›</small></span><b>${paraYaz(h.yil)}</b></div>`).join("")}</div>` : ""}
    <div class="not">Hepsi bu telefondaki belgelerden hesaplanır; hiçbir yere gönderilmez.</div>`);
}

// ------------------------------------------------------------------ sistem denetimi
/** Telefonda her parçayı gerçekten çalıştırıp sonucu gösterir; rapor kişisel bilgi içermez (belge, yazı, ad yok). */
async function denetimYap() {
  const l = [], ekle = (ad, ok, not) => { l.push({ad, ok, not: not || ""}); ciz2(); };
  const ciz2 = () => { const k = $("#denetim"); if (k) k.innerHTML = l.map(x => `<div class="dsatir ${x.ok === true ? "iyi" : x.ok === false ? "kotu" : "bilgi2"}"><i>${x.ok === true ? "✓" : x.ok === false ? "✗" : "•"}</i><span>${e(x.ad)}<small>${e(x.not)}</small></span></div>`).join(""); };
  T.denetim = l;
  sayfaAc(`<h3>Sistem denetimi</h3><div id="denetim"></div><div class="not" id="dbitti">Sınanıyor…</div>
    <div class="dugmeler"><button class="dugme" data-a="denetimkopya">${svg("kopya")}Raporu kopyala</button><button class="dugme ana" data-a="denetim">${svg("yenile")}Yeniden</button></div>`);
  const sure = async (ad, is) => { const t = performance.now(); try { const r = await is(); ekle(ad, r.ok !== false, (r.not || "") + " · " + Math.round(performance.now() - t) + " ms"); } catch (x) { ekle(ad, false, String(x && x.message || x)); } };
  ekle("Sürüm", null, `uygulama ${yerel("surum") || "?"} · köprü ${yerel("kopruSurum") || "?"} · arayüz ${ARAYUZ} · ${yerel("guncellemeDurumu") || ""}`);
  ekle("Telefon köprüsü", window.Yerel ? true : null, window.Yerel ? "var" : "yok (tarayıcıda deneme)");
  await sure("Depolama (yaz, oku, sil)", async () => {
    const c = tuval(64, 64); c.getContext("2d").fillRect(0, 0, 32, 32); const d = jpeg(c, 64, .9), y = "gelen/denetim.jpg";
    if (!yerel("resimYaz", y, d)) return {ok: false, not: "yazılamadı"}; const o = yerel("resimOku", y); yerel("resimSil", y);
    return {ok: !!o && o.length > 100, not: o ? "tamam" : "okunamadı"};
  });
  await sure("Yazı okuma (OCR)", async () => {
    const c = tuval(700, 160), x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 700, 160); x.fillStyle = "#000"; x.font = "bold 64px sans-serif"; x.fillText("FATURA 4821", 30, 105);
    const r = await yaziOku(c.toDataURL("image/png")); const ok = /4821/.test(r.metin); if (ok && D.ayar.ocrHata) { delete D.ayar.ocrHata; kaydet(); ciz(); }
    return {ok, not: (ok ? "okundu" : "yanlış okundu: " + r.metin.slice(0, 30)) + " · yol: " + (OCR.yol || "?") + (OCR.idbHata ? " · önbellek hatası: " + OCR.idbHata : "")};
  });
  await sure("QR okuyucu", async () => { await qrYukle(); return {ok: typeof jsQR === "function", not: "yüklendi"}; });
  await sure("Kamera", async () => {
    if (!kameraVar()) return {ok: false, not: "bu WebView kamera desteklemiyor; telefonun kamerası kullanılır"};
    const a = await navigator.mediaDevices.getUserMedia({audio: false, video: {facingMode: {ideal: "environment"}, width: {ideal: 3840}, height: {ideal: 2160}}});
    const st = a.getVideoTracks()[0].getSettings(), cap = a.getVideoTracks()[0].getCapabilities ? a.getVideoTracks()[0].getCapabilities() : {};
    a.getTracks().forEach(t => t.stop());
    return {not: `${st.width}×${st.height}${cap.torch ? " · flaş var" : ""}${(cap.focusMode || []).includes("continuous") ? " · sürekli odak" : ""}`};
  });
  ekle("Bildirim izni", typeof Y.bildirimIzni !== "function" ? null : yerel("bildirimIzni") === true, typeof Y.bildirimIzni !== "function" ? "uygulama 2.5 gerekir" : yerel("bildirimIzni") ? "verilmiş" : "kapalı (Ayarlar › Uygulamalar › Tatlı Tarayıcı › Bildirimler)");
  ekle("Ekran kilidi (uygulama kilidi için)", typeof Y.kilitVar !== "function" ? null : !!yerel("kilitVar"), yerel("kilitVar") ? "telefonda kilit var" : "telefonda ekran kilidi yok");
  ekle("Belgeler", null, `${D.belgeler.length} belge · ${D.belgeler.reduce((n, b) => n + b.sayfalar.length, 0)} sayfa · çöpte ${D.cop.length} · okunmamış sayfa ${D.belgeler.reduce((n, b) => n + b.sayfalar.filter(s => s.okundu !== 1).length, 0)}`);
  ekle("Ekran", null, `${innerWidth}×${innerHeight} · ${navigator.userAgent.match(/Chrome\/[\d.]+/) || ""} · ${navigator.hardwareConcurrency || "?"} çekirdek`);
  const k = $("#dbitti"); if (k) k.textContent = l.some(x => x.ok === false) ? "Bazı parçalar çalışmıyor. \"Raporu kopyala\" ile bana gönderebilirsin (belge ya da kişisel bilgi içermez)." : "Her şey çalışıyor.";
}

// ------------------------------------------------------------------ tema
function temaUygula() { document.documentElement.dataset.tema = D.ayar.tema || "koyu"; }

// ------------------------------------------------------------------ leke temizleme fırçası
/** kara: karartma kipi — parmakla çizilen kutunun içi siyah olur (leke temizlemede fırça kâğıt rengini alır). */
function rotusAc(j, kara) {
  const b = belge(S.belge), s = b.sayfalar[j]; T.rotusSayfa = j; T.rgeri = []; T.rsay = 0; T.kara = !!kara; T.kl = null;     // rsay: ekranda duran değişiklik sayısı (rgeri en çok 4 adım tutar, "değişti mi" için kullanılmaz)
  sonra("Açılıyor…", async () => {
    T.rc = sayfaTuvali(await resimYukle(yerel("resimOku", s.y)));
    $("#tam").hidden = false;
    $("#tam").innerHTML = `<div class="tust"><button class="simge" data-a="rkapat">${svg("sol")}</button><b>${kara ? "Bilgi karart" : "Leke temizle"}</b><button class="simge" data-a="rgeri" title="Geri al">${svg("dondur").replace("<svg", '<svg style="transform:scaleX(-1)"')}</button></div>
      <div class="sahne" id="rsahne"><div class="firca" hidden></div><div class="karakutu" hidden></div></div>
      <div class="talt"><div class="ipucu">${kara ? "Gizlenecek yerin bir köşesinden çapraz köşesine parmağını sürükle: kimlik no, adres, hesap no…" : "Silmek istediğin lekenin üstünden parmağınla geç. Fırça kâğıdın rengini alır."}</div>
        ${kara ? "" : '<div class="kaydir"><label>Fırça<input type="range" id="r_firca" min="6" max="60" value="22"></label></div>'}
        <div class="satir2"><button class="dugme ana" data-a="rkaydet">${svg("tamam")}Kaydet</button></div></div>`;
    const sa = $("#rsahne"), c = T.rc; c.id = "rtuval"; sa.appendChild(c);
    const yerlestir = () => { const k = Math.min((sa.clientWidth - 24) / c.width, (sa.clientHeight - 24) / c.height); T.rk = k;
      Object.assign(c.style, {width: c.width * k + "px", height: c.height * k + "px", left: (sa.clientWidth - c.width * k) / 2 + "px", top: (sa.clientHeight - c.height * k) / 2 + "px"}); };
    yerlestir();
    const x = c.getContext("2d"), fr = sa.querySelector(".firca");
    let son = null, renk = "#fff";
    const nokta = ev => { const r = c.getBoundingClientRect(); return [(ev.clientX - r.left) / T.rk, (ev.clientY - r.top) / T.rk]; };
    const yaricap = () => +$("#r_firca").value / T.rk / 2;
    const imlec = ev => { const r = sa.getBoundingClientRect(), d = +$("#r_firca").value; Object.assign(fr.style, {left: ev.clientX - r.left + "px", top: ev.clientY - r.top + "px", width: d + "px", height: d + "px"}); fr.hidden = false; };
    c.onpointerdown = ev => { c.setPointerCapture(ev.pointerId); if (T.rgeri.length >= 4) T.rgeri.shift(); T.rgeri.push(x.getImageData(0, 0, c.width, c.height)); T.rsay++;
      son = nokta(ev); renk = kagitRengi(x, son[0], son[1], c); x.fillStyle = renk; x.beginPath(); x.arc(son[0], son[1], yaricap(), 0, 7); x.fill(); imlec(ev); };
    c.onpointermove = ev => { imlec(ev); if (!son) return; const p = nokta(ev), r = yaricap(), n = Math.max(1, Math.ceil(Math.hypot(p[0] - son[0], p[1] - son[1]) / (r / 2)));
      for (let i = 1; i <= n; i++) { x.beginPath(); x.arc(son[0] + (p[0] - son[0]) * i / n, son[1] + (p[1] - son[1]) * i / n, r, 0, 7); x.fill(); } son = p; };
    c.onpointerup = c.onpointercancel = () => { son = null; fr.hidden = true; };
    if (kara) {
      const kt = sa.querySelector(".karakutu"); let a = null, z = null;
      const kir = p => [Math.max(0, Math.min(c.width, p[0])), Math.max(0, Math.min(c.height, p[1]))];
      const goster = () => { const l = c.offsetLeft, u = c.offsetTop; Object.assign(kt.style, {left: l + Math.min(a[0], z[0]) * T.rk + "px", top: u + Math.min(a[1], z[1]) * T.rk + "px", width: Math.abs(a[0] - z[0]) * T.rk + "px", height: Math.abs(a[1] - z[1]) * T.rk + "px"}); kt.hidden = false; };
      c.onpointerdown = ev => { c.setPointerCapture(ev.pointerId); a = z = kir(nokta(ev)); };
      c.onpointermove = ev => { if (!a) return; z = kir(nokta(ev)); goster(); };
      c.onpointercancel = () => { a = null; kt.hidden = true; };
      c.onpointerup = () => { if (!a) return; kt.hidden = true; const w = Math.abs(a[0] - z[0]), h = Math.abs(a[1] - z[1]);
        if (Math.max(w, h) * T.rk >= 8) {                     // yanlışlıkla dokunma sayılmaz; ince çizgi en az 4 px kalın olur
          if (T.rgeri.length >= 4) T.rgeri.shift(); T.rgeri.push(x.getImageData(0, 0, c.width, c.height)); T.rsay++; x.fillStyle = "#000";
          x.fillRect(Math.floor(Math.min(a[0], z[0])), Math.floor(Math.min(a[1], z[1])), Math.ceil(Math.max(w, 4 / T.rk)), Math.ceil(Math.max(h, 4 / T.rk))); }
        a = null; };
    }
  });
}
// ------------------------------------------------------------------ kalem ve fosforlu kalem
const KALEM_RENK = {kalem: [["#1B2F8F", "Lacivert"], ["#D21F1F", "Kırmızı"], ["#111111", "Siyah"], ["#0B7A3B", "Yeşil"]], fosfor: [["#FFEE33", "Sarı"], ["#9DF58A", "Yeşil"], ["#FFB3DA", "Pembe"], ["#A5DDFF", "Mavi"]], get isaret() { return this.kalem; }};
/** Sayfaya parmakla yazma ve fosforlama. Çizgiler kaydedene kadar ayrı tutulur (hepsi geri alınabilir); iki parmakla yakınlaştırılır. Yazı (OCR) bilgisi değişmez. */
function kalemAc(j) {
  const b = belge(S.belge), s = b.sayfalar[j]; T.rotusSayfa = j; T.rgeri = []; T.rsay = 0; T.kara = false;
  const once = T.klSon || {tur: "kalem", kalem: {renk: "#1B2F8F", kal: 4}, fosfor: {renk: "#FFEE33", kal: 20}, isaret: {renk: "#D21F1F", kal: 5, s: "ok"}};
  sonra("Açılıyor…", async () => {
    const c = T.rc = sayfaTuvali(await resimYukle(yerel("resimOku", s.y))), taban = document.createElement("canvas"); taban.width = c.width; taban.height = c.height; taban.getContext("2d").drawImage(c, 0, 0);
    T.kl = T.klSon = {tur: once.tur, kalem: once.kalem, fosfor: once.fosfor, isaret: once.isaret, l: [], taban};
    $("#tost").hidden = true; T.tostGeri = null;             // önceki işin "Geri al"ı kalem araçlarını örtmesin
    $("#tam").hidden = false;
    $("#tam").innerHTML = `<div class="tust"><button class="simge" data-a="rkapat">${svg("sol")}</button><b>Kalem</b><button class="simge" data-a="rgeri" title="Geri al">${svg("dondur").replace("<svg", '<svg style="transform:scaleX(-1)"')}</button></div>
      <div class="sahne" id="rsahne"></div><div class="talt"><div class="ipucu">Bir parmakla çiz, iki parmakla yakınlaştır ve kaydır.</div><div id="kl_arac"></div>
        <div class="satir2"><button class="dugme ana" data-a="rkaydet">${svg("tamam")}Kaydet</button></div></div>`;
    kalemArac();
    const sa = $("#rsahne"), ust = document.createElement("canvas"), ux = ust.getContext("2d"); c.id = "rtuval"; ust.id = "rust"; sa.appendChild(c); sa.appendChild(ust);
    const dpr = Math.min(2, window.devicePixelRatio || 1); ust.width = sa.clientWidth * dpr; ust.height = sa.clientHeight * dpr; Object.assign(ust.style, {width: sa.clientWidth + "px", height: sa.clientHeight + "px"});
    const k0 = Math.min((sa.clientWidth - 24) / c.width, (sa.clientHeight - 24) / c.height); let X = 0, Y0 = 0;
    const yerlestir = () => { const w = c.width * T.rk, h = c.height * T.rk, sinir = (v, b, k) => b <= k ? (k - b) / 2 : Math.max(k - b - 12, Math.min(12, v)); X = sinir(X, w, sa.clientWidth); Y0 = sinir(Y0, h, sa.clientHeight); Object.assign(c.style, {width: w + "px", height: h + "px", left: X + "px", top: Y0 + "px"}); };
    T.rk = k0; yerlestir();
    const yer = ev => { const r = sa.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }, P = new Map(); let cz = null, tut = null;
    const temizle = () => ux.clearRect(0, 0, ust.width, ust.height);
    const iki = () => { const [a, b] = [...P.values()]; return {d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]}; };
    sa.onpointerdown = ev => { try { sa.setPointerCapture(ev.pointerId); } catch (x) {} const p = yer(ev); P.set(ev.pointerId, p);
      if (P.size === 1) { const t = T.kl.tur, a = T.kl[t]; cz = {id: ev.pointerId, tur: t, renk: a.renk, w: a.kal / T.rk, n: [[(p[0] - X) / T.rk, (p[1] - Y0) / T.rk]], ...(t === "isaret" ? {s: a.s} : {})}; canli(); }
      else { cz = null; temizle(); if (P.size === 2) { const i = iki(); tut = {d: i.d, k: T.rk, p: [(i.m[0] - X) / T.rk, (i.m[1] - Y0) / T.rk]}; } } };
    const canli = () => { temizle(); ust.className = cz.tur === "fosfor" ? "carp" : ""; ux.save(); ux.scale(dpr, dpr); ux.translate(X, Y0); ux.scale(T.rk, T.rk); ux.beginPath(); ux.rect(0, 0, c.width, c.height); ux.clip(); kalemYolu(ux, cz); ux.restore(); };
    sa.onpointermove = ev => { if (!P.has(ev.pointerId)) return; P.set(ev.pointerId, yer(ev));
      if (tut && P.size >= 2) { const i = iki(); T.rk = Math.max(k0, Math.min(k0 * 6, tut.k * i.d / tut.d)); X = i.m[0] - tut.p[0] * T.rk; Y0 = i.m[1] - tut.p[1] * T.rk; return yerlestir(); }
      if (!cz || cz.id !== ev.pointerId) return;
      for (const o of ev.getCoalescedEvents ? (ev.getCoalescedEvents().length ? ev.getCoalescedEvents() : [ev]) : [ev]) { const p = yer(o), q = cz.n[cz.n.length - 1], y = [(p[0] - X) / T.rk, (p[1] - Y0) / T.rk]; if (cz.s) cz.n[1] = y; else if (Math.hypot(y[0] - q[0], y[1] - q[1]) * T.rk > 1.5) cz.n.push(y); }
      canli(); };
    const birak = iptal => ev => { if (!P.delete(ev.pointerId)) return; if (P.size < 2) tut = null;
      if (!cz || cz.id !== ev.pointerId) return; const o = cz; cz = null; temizle(); if (iptal || !T.kl || (o.s && !isaretGecer(o, T.rk))) return;
      if (o.tur === "fosfor" && o.n.length > 1) {        // satır fosforlarken el titremesi düzelir: yatay giden çizgi dümdüz olur
        const ys = o.n.map(n => n[1]), a = o.n[0], z = o.n[o.n.length - 1]; if (Math.max(...ys) - Math.min(...ys) < o.w * 1.2 && Math.abs(z[0] - a[0]) > o.w * 1.5) { const y = ys.reduce((t, v) => t + v, 0) / ys.length; o.n = [[a[0], y], [z[0], y]]; } }
      T.kl.l.push(o); T.rsay = T.kl.l.length; kalemYolu(c.getContext("2d"), o); };
    sa.onpointerup = birak(false); sa.onpointercancel = birak(true);
  });
}
/** Tek çizgi: kalem opak, fosforlu kalem çarparak (altındaki yazı okunur kalır). */
function kalemYolu(x, o) {
  x.save(); if (o.tur === "fosfor") x.globalCompositeOperation = "multiply"; x.strokeStyle = x.fillStyle = o.renk; x.lineWidth = o.w; x.lineJoin = "round"; x.lineCap = o.tur === "fosfor" && o.n.length > 1 ? "butt" : "round"; x.beginPath();
  if (o.s) isaretYolu(x, o);
  else if (o.n.length === 1) { x.arc(o.n[0][0], o.n[0][1], o.w / 2, 0, 7); x.fill(); }
  else { x.moveTo(o.n[0][0], o.n[0][1]); for (let i = 1; i < o.n.length - 1; i++) x.quadraticCurveTo(o.n[i][0], o.n[i][1], (o.n[i][0] + o.n[i + 1][0]) / 2, (o.n[i][1] + o.n[i + 1][1]) / 2); const z = o.n[o.n.length - 1]; x.lineTo(z[0], z[1]); x.stroke(); }
  x.restore();
}
function kalemCiz() { const x = T.rc.getContext("2d"); x.drawImage(T.kl.taban, 0, 0); for (const o of T.kl.l) kalemYolu(x, o); }
function kalemArac() {
  const k = T.kl, a = k[k.tur];
  $("#kl_arac").innerHTML = `<div class="cipler"><button class="cip ${k.tur === "kalem" ? "secili" : ""}" data-a="kltur" data-t="kalem">Kalem</button><button class="cip ${k.tur === "fosfor" ? "secili" : ""}" data-a="kltur" data-t="fosfor">Fosforlu</button><button class="cip ${k.tur === "isaret" ? "secili" : ""}" data-a="kltur" data-t="isaret">İşaret</button>
    ${KALEM_RENK[k.tur].map(r => `<button class="klrenk ${a.renk === r[0] ? "secili" : ""}" data-a="klrenk" data-r="${r[0]}" style="background:${r[0]}" aria-label="${r[1]}"></button>`).join("")}</div>${k.tur === "isaret" ? `<div class="cipler klis">${ISARET.map(x => `<button class="cip ${a.s === x[0] ? "secili" : ""}" data-a="klisaret" data-s="${x[0]}">${x[1]}</button>`).join("")}</div>` : ""}
    <div class="kaydir" style="margin-bottom:0"><label>Kalınlık<input type="range" id="kl_kal" min="${k.tur === "fosfor" ? 8 : 2}" max="${k.tur === "fosfor" ? 44 : 14}" value="${a.kal}"></label></div>`;
  $("#kl_kal").oninput = ev => { T.kl[T.kl.tur].kal = +ev.target.value; };
}
/** Fırçanın başladığı yerin çevresindeki kâğıt rengi: 41×41 alanda en açık %15'in ortalaması. */
function kagitRengi(x, px, py, c) {
  const r = 20, x0 = Math.max(0, Math.round(px - r)), y0 = Math.max(0, Math.round(py - r)), w = Math.min(c.width - x0, 2 * r + 1), h = Math.min(c.height - y0, 2 * r + 1);
  const d = x.getImageData(x0, y0, w, h).data, l = [];
  for (let i = 0; i < d.length; i += 4) l.push([d[i] + d[i + 1] + d[i + 2], d[i], d[i + 1], d[i + 2]]);
  l.sort((a, b) => b[0] - a[0]); const n = Math.max(1, Math.round(l.length * .15)); let R = 0, G = 0, B = 0;
  for (let i = 0; i < n; i++) { R += l[i][1]; G += l[i][2]; B += l[i][3]; }
  return `rgb(${Math.round(R / n)},${Math.round(G / n)},${Math.round(B / n)})`;
}
function rotusKaydet() {
  const b = belge(S.belge), s = b.sayfalar[T.rotusSayfa];
  if (!T.rsay) { EYLEM.rkapat(); return; }
  const kara = T.kara;
  if (kara && !confirm("Karartılan yerler bu sayfada kalıcı olarak silinecek; çekilen asıl fotoğraf da silinir, geri alınamaz. Açık hali de gerekiyorsa önce sayfayı başka belgeye kopyala. Kaydedilsin mi?")) return;
  if (T.kl) return sonra("Kaydediliyor…", () => {        // kalem: basılı yazı değişmez, okunmuş yazı ve fatura bilgisi durur; henüz okunmadıysa yeni görselden okunur
    sayfaGorseliYaz(b, s, T.rc); s.rotus = 1; if (D.ayar.otoMetin && !s.okundu) metinSirasi(b.id, s); simdiKaydet(); T.rc = null; T.kl = null; T.rgeri = []; T.rsay = 0; $("#tam").hidden = true; $("#tam").innerHTML = ""; ciz(); tost("Çizdiklerin sayfaya kaydedildi.");
  });
  sonra("Kaydediliyor…", () => {
    sayfaGorseliYaz(b, s, T.rc);
    s.rotus = 1;
    const eskiMetin = s.metin || ""; let elle = false;
    s.metin = ""; s.m = null; s.okundu = 0;                    // silinen/karartılan yazı PDF'in arama katmanında ve aramada kalmasın
    if (kara) { const o = s.o; s.o = null; s.kose = null; s.imzalar = undefined; dosyaSilGuvenli([o], null);
      delete s.qr; delete s.qf; s.qb = 0;                      // sayfadaki karekodun içeriği de (fatura no, vergi no, tutar) gizlenen bilgi olabilir; kalan görselden yeniden aranır
      // yazıdan çıkarılmış fatura bilgisi ve belge adı da gizlenen bilgiyi taşıyabilir: silinir, kalan yazıdan yeniden çıkar
      if (b.bilgi && b.bilgi.oto) { if (b.bilgi.odendi) b.odendiydi = b.bilgi.odemeZ || 1; if (b.bilgi.cuzdan) b.cuzdandaydi = b.bilgi.cuzdan; if (b.bilgi.kismi) b.kismiydi = b.bilgi.kismi; b.bilgi = null; bilgiGuncelle(b); } else elle = !!b.bilgi;
      if ((eskiMetin && belgeAdiOner(eskiMetin) === b.ad) || (b.adYazidan && b.sayfalar[0] === s)) { b.ad = varsayilanAd(); b.adOto = true; delete b.adYazidan; }
      simdiKaydet(); }                                         // iki kez kaydedilir: bir önceki kaydın kopyasında da eski yazı kalmasın
    if (D.ayar.otoMetin) metinSirasi(b.id, s); if (kara) qrSirasi(s); simdiKaydet(); T.rc = null; T.rgeri = []; T.rsay = 0;
    $("#tam").hidden = true; $("#tam").innerHTML = ""; ciz(); tost(kara ? "Bilgiler karartıldı." + (elle ? " Fatura kartındaki bilgiyi elle yazmıştın, o duruyor; gerekiyorsa karttan sil." : "") + (sonYedek() ? " Daha önce aldığın yedek dosyasında sayfanın açık hâli duruyor: yeni yedek al, eskisini sil." : "") : "Sayfa temizlendi.");
  });
}

// ------------------------------------------------------------------ yazı (OCR)
function metinSayfasi(j) {
  const b = belge(S.belge), l = j == null ? b.sayfalar : [b.sayfalar[j]], okunan = l.filter(s => s.okundu === 1);
  T.metinSayfa = j;
  if (!okunan.length) {
    const sirada = l.some(s => OCR.kuyruk.some(q => q.s === s));
    return sayfaAc(`<h3>Yazı</h3><div class="bilgi" style="margin-top:0">${sirada ? "<b>Yazı okunuyor…</b> Sayfa başına birkaç saniye sürer; bitince burada görünür." : "Bu " + (j == null ? "belgedeki" : "sayfadaki") + " yazı henüz okunmadı. " + (e(ocrEngeli()) || "Okuma telefonda yapılır, internete bir şey gönderilmez.")}</div>
      ${sirada || ocrEngeli() ? "" : `<div class="dugmeler"><button class="dugme ana genis" data-a="${j == null ? "metinoku" : "smetinoku"}">${svg("yazi")}Yazıyı oku</button></div>`}`);
  }
  const m = l.map((s, i) => (l.length > 1 ? `— ${b.sayfalar.indexOf(s) + 1}. sayfa —\n` : "") + (s.metin || "")).join("\n\n");
  sayfaAc(`<h3>Yazı${j == null ? "" : " · " + (j + 1) + ". sayfa"}</h3><textarea id="f_metin" ${j == null && l.length > 1 ? "readonly" : ""}>${e(m)}</textarea>
    <div class="not">${j == null && l.length > 1 ? "Düzeltmek için sayfaya dokun › Bu sayfanın yazısı." : "Yanlış okunan yeri düzeltebilirsin; arama ve PDF bu yazıyı kullanır."}${okunan.length < l.length ? " " + (l.length - okunan.length) + " sayfa henüz okunmadı." : ""}</div>
    <div class="dugmeler"><button class="dugme" data-a="metinkopyala">${svg("kopya")}Kopyala</button><button class="dugme" data-a="metinpaylas">${svg("paylas")}Paylaş</button>${j == null && l.length > 1 ? "" : `<button class="dugme ana" data-a="metinkaydet">Kaydet</button>`}</div>`);
}
function metinKaydet() {
  const b = belge(S.belge), s = b.sayfalar[T.metinSayfa != null ? T.metinSayfa : 0], v = $("#f_metin").value;
  if (s.metin !== v) { s.metin = v; s.m = null; s.okundu = 1; b.guncel = Date.now(); simdiKaydet(); }   // elle düzeltilince kelime konumları geçersiz
}
EYLEM_EK.smetinoku = () => { const b = belge(S.belge), s = b.sayfalar[T.metinSayfa]; s.okundu = 0; metinSirasi(b.id, s); sayfaKapat(); tost("Yazı okunuyor…"); };
OCR.acilamadi = ileti => {   // oturumda bir kez söyle; "Okunuyor" yazısı ekranda kalmasın
  D.ayar.ocrHata = {m: String(ileti).slice(0, 200), z: Date.now()}; kaydet();
  if (!OCR.soylendi) { OCR.soylendi = true; if ($("#tam").hidden) tost(ocrEngeli() || "Yazı okuma açılamadı. Sayfan kayıtlı; ana ekrandan Denetle'ye dokun."); }
  if (S.ekran === "belge" && $("#tam").hidden && $("#sayfa").hidden) ciz();
};
OCR.dinleyen = q => {
  const b = D.belgeler.concat(D.cop || []).find(x => x.sayfalar.includes(q.s));        // sayfa bu arada başka belgeye taşınmış ya da silinmiş olabilir
  if (q.s.okundu === 1 && D.ayar.ocrHata) { delete D.ayar.ocrHata; kaydet(); if (S.ekran === "liste" && $("#tam").hidden && $("#sayfa").hidden) ciz(); }
  if (b) bilgiGuncelle(b);
  if (b && b.sayfalar[0] === q.s && (b.adOto || (b.adOto === undefined && /^Belge \d/.test(b.ad)))) {
    const ad = belgeAdiOner(q.s.metin); b.adOto = false; if (ad) b.adYazidan = 1;
    if (ad) { b.ad = ad; simdiKaydet(); if ($("#tam").hidden) tost("Belgenin adı: " + ad); }
  } if (S.ekran === "belge" && b && S.belge === b.id && $("#tam").hidden && $("#sayfa").hidden) ciz(); else if (S.ekran === "liste" && S.ara && $("#tam").hidden && $("#sayfa").hidden) ciz(); };

function jpgYap(paylas) {
  const b = belge(S.belge); sayfaKapat();
  sonra("Kaydediliyor…", () => { if (paylas) disariIsaretle(); const n = yerel("jpg", b.ad, JSON.stringify(b.sayfalar.map(s => s.y)), !!paylas);
    if (!n) throw new Error("resimler kaydedilemedi"); if (!paylas) tost(n + " resim Resimler › Tatlı Tarayıcı klasörüne kaydedildi."); });
}

/** Bütün sayfalar alt alta, tek JPG: WhatsApp'ta tek resim olarak gider. Çok uzarsa birkaç resme bölünür (Android tuvali 16384 pikselle sınırlı). */
const UZUN_EN = 1240, UZUN_BOY = 16000, UZUN_ARA = 16;
function uzunBol(boylar) { const g = []; let t = 0; boylar.forEach((h, i) => { if (!g.length || t + UZUN_ARA + h > UZUN_BOY) { g.push([i]); t = h; } else { g[g.length - 1].push(i); t += UZUN_ARA + h; } }); return g; }
function uzunResim() {
  const b = belge(S.belge); sayfaKapat();
  sonra("Resim hazırlanıyor…", async () => {
    const boy = [], yol = [];
    try {
      for (const s of b.sayfalar) { const i = await resimYukle(yerel("resimOku", s.y)); boy.push(Math.min(UZUN_BOY, Math.round(i.height * UZUN_EN / i.width))); }
      for (const g of uzunBol(boy)) {
        const c = document.createElement("canvas"); c.width = UZUN_EN; c.height = g.reduce((t, i) => t + boy[i], 0) + UZUN_ARA * (g.length - 1);
        const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); let y = 0;
        for (const i of g) {
          const r = await resimYukle(yerel("resimOku", b.sayfalar[i].y)), en = Math.min(UZUN_EN, Math.round(r.width * boy[i] / r.height)); x.drawImage(r, (UZUN_EN - en) / 2, y, en, boy[i]); y += boy[i];
          if (i !== g[g.length - 1]) { x.fillStyle = "#c9ced6"; x.fillRect(0, y, UZUN_EN, UZUN_ARA); y += UZUN_ARA; }
        }
        const ad = `belge/uzunresim/u${yol.length}.jpg`; yol.push(ad); const v = c.toDataURL("image/jpeg", .82); c.width = c.height = 1;
        if (!resimYaz(ad, v)) throw new Error("telefona yazılamadı (yer dolu olabilir)");
      }
      disariIsaretle(); if (!yerel("jpg", b.ad, JSON.stringify(yol), true)) throw new Error("resim kaydedilemedi");
    } finally { yol.forEach(y => yerel("resimSil", y)); }
  });
}

function filigranGonder(paylas) {
  const t = $("#f_fil").value.trim().replace(/\s+/g, " "); if (!t) return tost("Ne yazılacağını gir ya da hazır birini seç.");
  const tarih = $("#f_filtarih").checked; if (paylas && $("#f_filver") && $("#f_filver").checked) { verilenEkle(belge(S.belge), t); ciz(); } D.ayar.filigran = t; simdiKaydet(); sayfaKapat();
  filigranliPdf(t + (tarih ? " · " + new Date().toLocaleDateString("tr-TR") : ""), paylas);
}
function sifreliYap(paylas) {
  const a = $("#f_s1").value, b = $("#f_s2").value;
  if (a.length < 4) return tost("Şifre en az 4 karakter olsun.");
  if (a !== b) return tost("İki şifre aynı değil.");
  if (!/^[\x20-\x7e]+$/.test(a)) return tost("Şifrede Türkçe harf ya da özel işaret kullanma (ç ğ ı ö ş ü).");
  sayfaKapat(); pdfYap(paylas, a);
}

// ------------------------------------------------------------------ imza
function imzaCiz() {
  $("#tam").hidden = false;
  $("#tam").innerHTML = `<div class="tust"><button class="simge" data-a="imzaiptal">${svg("sol")}</button><b>İmzanı çiz</b><button class="simge" data-a="imzatemizle">${svg("sil")}</button></div>
    <div class="sahne imzaalan"><canvas id="imzac"></canvas><div class="imzacizgi">Çizginin üstüne imzala</div></div>
    <div class="talt"><div class="ipucu">İmzan yalnızca bu telefonda saklanır.</div><div class="satir2"><button class="dugme ana" data-a="imzakaydet">${svg("tamam")}Kaydet</button></div></div>`;
  const c = $("#imzac"), a = c.parentElement, oran = window.devicePixelRatio || 1;
  c.width = a.clientWidth * oran; c.height = a.clientHeight * oran; c.style.width = a.clientWidth + "px"; c.style.height = a.clientHeight + "px";
  const x = c.getContext("2d"); x.lineCap = x.lineJoin = "round"; x.strokeStyle = "#14286e"; x.lineWidth = 3.2 * oran;
  let son = null;
  c.onpointerdown = ev => { c.setPointerCapture(ev.pointerId); const r = c.getBoundingClientRect(); son = [(ev.clientX - r.left) * oran, (ev.clientY - r.top) * oran]; x.beginPath(); x.arc(son[0], son[1], x.lineWidth / 2, 0, 7); x.fillStyle = x.strokeStyle; x.fill(); };
  c.onpointermove = ev => { if (!son) return; const r = c.getBoundingClientRect(), p = [(ev.clientX - r.left) * oran, (ev.clientY - r.top) * oran];
    x.beginPath(); x.moveTo(son[0], son[1]); x.lineTo(p[0], p[1]); x.stroke(); son = p; };
  c.onpointerup = c.onpointercancel = () => { son = null; };
}

function imzaYerlestir() {
  const b = belge(S.belge), s = b.sayfalar[T.imzaSayfa];
  T.imzaYer = T.ekUrl ? {x: .5, y: .08, g: .35} : {x: .55, y: .8, g: .3};
  $("#tam").hidden = false;
  $("#tam").innerHTML = `<div class="tust"><button class="simge" data-a="imzaiptal">${svg("sol")}</button><b>${T.ekUrl ? "Yazıyı yerleştir" : "İmzayı yerleştir"}</b>${T.ekUrl ? `<span style="width:46px"></span>` : `<button class="simge" data-a="imzaciz2" title="Yeniden çiz">${svg("kalem")}</button>`}</div>
    <div class="sahne" id="isahne"><img id="isayfa" src="${yerel("resimOku", s.y)}"><img id="iimza" src="${T.ekUrl || D.imza}"></div>
    <div class="talt"><div class="ipucu">${T.ekUrl ? "Yazıyı" : "İmzayı"} parmağınla sürükle.</div><div class="kaydir"><label>Boyut<input type="range" id="r_imza" min="10" max="70" value="30"></label></div>
      <div class="satir2"><button class="dugme ana" data-a="imzabas">${svg("tamam")}Sayfaya bas</button></div></div>`;
  const sy = $("#isayfa"), iz = $("#iimza"), sa = $("#isahne");
  const yerlestir = () => {
    const w = sa.clientWidth - 32, h = sa.clientHeight - 32, k = Math.min(w / sy.naturalWidth, h / sy.naturalHeight), gw = sy.naturalWidth * k, gh = sy.naturalHeight * k, gx = (sa.clientWidth - gw) / 2, gy = (sa.clientHeight - gh) / 2;
    Object.assign(sy.style, {left: gx + "px", top: gy + "px", width: gw + "px", height: gh + "px"});
    Object.assign(iz.style, {left: gx + T.imzaYer.x * gw + "px", top: gy + T.imzaYer.y * gh + "px", width: T.imzaYer.g * gw + "px"});
    T.imzaAlan = {gx, gy, gw, gh};
  };
  sy.onload = yerlestir; if (sy.complete) yerlestir();
  let tut = null;
  iz.onpointerdown = ev => { ev.preventDefault(); iz.setPointerCapture(ev.pointerId); tut = [ev.clientX, ev.clientY, T.imzaYer.x, T.imzaYer.y]; };
  iz.onpointermove = ev => { if (!tut) return; const a = T.imzaAlan;
    T.imzaYer.x = Math.min(1 - T.imzaYer.g * .3, Math.max(-T.imzaYer.g * .7, tut[2] + (ev.clientX - tut[0]) / a.gw));
    T.imzaYer.y = Math.min(.97, Math.max(-.05, tut[3] + (ev.clientY - tut[1]) / a.gh)); yerlestir(); };
  iz.onpointerup = iz.onpointercancel = () => { tut = null; };
  $("#r_imza").oninput = ev => { T.imzaYer.g = ev.target.value / 100; yerlestir(); };
}

function imzaUygula() {
  const b = belge(S.belge), s = b.sayfalar[T.imzaSayfa], z = Object.assign({}, T.imzaYer);
  if (T.ekUrl) z.u = T.ekUrl;
  sonra(z.u ? "Yazı basılıyor…" : "İmza basılıyor…", async () => {
    const c = await imzaBas(sayfaTuvali(await resimYukle(yerel("resimOku", s.y))), [z], D.imza);
    sayfaGorseliYaz(b, s, c);
    s.imzalar = (s.imzalar || []).concat([z]); simdiKaydet();
    $("#tam").hidden = true; $("#tam").innerHTML = ""; ciz(); tost(z.u ? "Yazı eklendi." : "İmza eklendi."); T.ekUrl = null;
  });
}

// ------------------------------------------------------------------ eylemler
const EYLEM = {
  kamera: () => taramaBasla("canli"), galeri: () => taramaBasla("galeri"), diger: () => taramaSecenek(null),
  tkamera: () => { sayfaKapat(); taramaBasla("canli", T.hedefSecim); }, tgaleri: () => { sayfaKapat(); taramaBasla("galeri", T.hedefSecim); },
  tsistem: () => { sayfaKapat(); taramaBasla("kamera", T.hedefSecim); }, tkimlik: () => { sayfaKapat(); taramaBasla("canli", null, "kimlik"); },
  kamkapat: () => { if (K.cekilen.length && !confirm("Çekilen " + K.cekilen.length + " sayfa atılsın mı?")) return; for (const q of K.cekilen) if (q.y) yerel("resimSil", q.y); K.cekilen = []; taramaBitti(); },
  kamgeri: () => { const q = K.cekilen.pop(); if (!q) return; if (q.y) yerel("resimSil", q.y); K.cekIz = null; kucukOnGuncelle(); tost(K.cekilen.length ? "Son çekim silindi; " + K.cekilen.length + " sayfa kaldı." : "Son çekim silindi."); },
  tostgeri: () => { const g = T.tostGeri; T.tostGeri = null; clearTimeout(tost._z); $("#tost").hidden = true; if (g) g(); },
  kapat: () => sayfaKapat(), rehber: () => rehberSayfasi(), istatistik: () => istatistikSayfasi(),
  yenilik: () => { D.ayar.yenilikGor = ARAYUZ; simdiKaydet(); ciz(); yenilikSayfasi(); }, yenilikkapat: () => { D.ayar.yenilikGor = ARAYUZ; simdiKaydet(); sayfaKapat(); ciz(); },
  suz: d => { S.suz = S.suz === d.s ? "" : d.s; ciz(); },
  etiket: () => etiketSayfasi([S.belge]), secetiket: () => { if (S.secim && S.secim.size) etiketSayfasi([...S.secim]); },
  etikettik: d => { if (etiketDegistir(d.t)) { etiketSayfasi(T.etiketL); ciz(); } },
  etiketekle: () => { const v = $("#f_etk").value; if (!etiketDuzelt([v]).length) return tost("Bir etiket yaz."); etiketDegistir(v, true); etiketSayfasi(T.etiketL); ciz(); },
  etiketbitti: () => { const v = $("#f_etk") ? $("#f_etk").value : ""; if (etiketDuzelt([v]).length) etiketDegistir(v, true); const n = (T.etiketL || []).length; T.etiketL = null; sayfaKapat(); if (S.secim && n > 1) { S.secim = null; tost(n + " belge etiketlendi."); } ciz(); },
  adoner: d => { $("#f_ad").value = d.t; },
  oncekitamam: () => { const b = belge(S.belge); if (b && b.bilgi) { delete b.bilgi.onceki; simdiKaydet(); ciz(); } },
  firmalar: () => { T.firmaAra = ""; firmalarSayfasi(); }, yilozet: () => yilOzetiSayfasi(), ozetyil: d => { T.ozetYil = +d.y; yilOzetiSayfasi(); },
  ozetkaydet: () => { const r = yerel("dosyaYaz", "Yıl özeti " + T.ozetYil, yilOzetiCsv(T.ozetYil), false); tost(r ? "İndirilenler › Tatlı Tarayıcı klasörüne kaydedildi: " + r : "Liste yazılamadı."); },
  ozetgonder: () => { disariIsaretle(); if (!yerel("dosyaYaz", "Yıl özeti " + T.ozetYil, yilOzetiCsv(T.ozetYil), true)) tost("Liste yazılamadı."); },
  firmaad: () => { const h = firmaHesabi(T.firma); if (!h) return; sayfaAc(`<h3>Firmanın adı</h3><input type="text" id="f_fad" maxlength="60" value="${e(h.ad)}"><div class="not">Bu firmanın ${h.l.length} belgesinin hepsinde ad böyle olur${h.vkn ? "; aynı vergi numaralı sonraki fişlerde de kendiliğinden gelir" : ""}.</div><div class="dugmeler"><button class="dugme" data-a="firma" data-k="${e(h.k)}">Vazgeç</button><button class="dugme ana" data-a="firmaadkaydet" style="flex:1">Kaydet</button></div>`); setTimeout(() => { const i = $("#f_fad"); if (i) { i.focus(); i.select(); } }, 50); },
  firmaadkaydet: () => { const k = firmaAdiDegistir(T.firma, $("#f_fad").value); if (!k) return tost("Bir ad yaz."); ciz(); firmaSayfasi(k); tost("Firmanın adı düzeltildi."); },
  sqr: () => { const b = belge(S.belge), s = b.sayfalar[T.secili]; sayfaKapat();
    const goster = () => { if (s.qf) return bilgiFormuAc(b); const c = qrCoz(s.qr); T.qrSecili = s.qr; K.qrSon = s.qr; K.qrSifre = c.sifre || "";
      sayfaAc(`<h3>Sayfadaki karekod · ${c.tur}</h3><div class="bilgi" style="margin-top:0;user-select:text;word-break:break-all;color:var(--yazi)">${c.tur === "Wi-Fi" ? `Ağ: <b>${e(c.ag)}</b><br>Şifre: <b>${e(c.sifre || "(yok)")}</b>` : e(s.qr)}</div>
        <div class="dugmeler">${c.ac ? `<button class="dugme ana" data-a="qrac" data-u="${e(c.ac)}">Aç</button>` : ""}${c.sifre ? `<button class="dugme ana" data-a="qrsifre">Şifreyi kopyala</button>` : ""}<button class="dugme" data-a="qrkopyala">${svg("kopya")}Kopyala</button></div>`); };
    if (s.qf || s.qr) return goster();
    sonra("Karekod aranıyor…", async () => { const y = s.y, m = await sayfaQr(s); if (s.y !== y) return; s.qb = 1; if (!m) { kaydet(); return tost("Bu sayfada okunabilen karekod yok. Karekod küçük ya da bulanıksa yakından yeniden çek."); } qrYaz(s, m); simdiKaydet(); ciz(); goster(); }); },
  cek: () => cek(false), kambitti: () => topluKaydet(),
  tqr: () => { sayfaKapat(); canliKamera("QR kod oku", true, true); },
  qrac: d => { if (!/^(https?|tel|mailto):/i.test(d.u)) return; if (window.Yerel) { if (!disariCik("baglantiAc", d.u)) { S.disariZaman = 0; tost("Açılamadı."); } } else window.open(d.u, "_blank"); },
  qrkopyala: () => { yerel("kopyala", K.qrSon || T.qrSecili || ""); tost("Kopyalandı."); },
  qrsifre: () => { yerel("kopyala", K.qrSifre); tost("Wi-Fi şifresi kopyalandı. Ayarlar › Wi-Fi'de ağı seçip yapıştır."); },
  qrkapat: () => { const b = $(".qrbant"); if (b) b.hidden = true; },
  qrgecmis: () => sayfaAc(`<h3>Okunan QR kodlar</h3>${(D.qrGecmis || []).map((q, j) => { const c = qrCoz(q.m);
      return `<button class="secim" data-a="qrgecmissec" data-j="${j}">${svg(c.tur === "Bağlantı" ? "paylas" : c.tur === "Wi-Fi" ? "simsek" : "yazi")}<span>${e(c.tur === "Wi-Fi" ? "Wi-Fi: " + c.ag : q.m.slice(0, 80))}<small>${c.tur} · ${tarihYaz(q.z)}</small></span></button>`; }).join("")}
    ${secim("qrgecmissil", "sil", "Geçmişi temizle", "", "tehlike")}`),
  qrgecmissec: d => { const q = D.qrGecmis[+d.j], c = qrCoz(q.m); T.qrSecili = q.m; K.qrSon = q.m; K.qrSifre = c.sifre || "";
    sayfaAc(`<h3>${c.tur}</h3><div class="bilgi" style="margin-top:0;user-select:text;word-break:break-all;color:var(--yazi)">${c.tur === "Wi-Fi" ? `Ağ: <b>${e(c.ag)}</b><br>Şifre: <b>${e(c.sifre || "(yok)")}</b>` : e(q.m)}</div>
      <div class="dugmeler">${c.ac ? `<button class="dugme ana" data-a="qrac" data-u="${e(c.ac)}">Aç</button>` : ""}${c.sifre ? `<button class="dugme ana" data-a="qrsifre">Şifreyi kopyala</button>` : ""}<button class="dugme" data-a="qrkopyala">${svg("kopya")}Kopyala</button></div>`); },
  qrgecmissil: () => { if (!confirm("QR geçmişi silinsin mi?")) return; D.qrGecmis = []; simdiKaydet(); sayfaKapat(); },
  tema: () => { const l = ["koyu", "acik", "sistem"]; D.ayar.tema = l[(l.indexOf(D.ayar.tema) + 1) % 3]; temaUygula(); simdiKaydet(); genelAyar(); },
  srotus: () => { sayfaKapat(); rotusAc(T.secili); }, skalem: () => { sayfaKapat(); kalemAc(T.secili); },
  kltur: d => { T.kl.tur = d.t; kalemArac(); }, klrenk: d => { T.kl[T.kl.tur].renk = d.r; kalemArac(); }, skarart: () => { sayfaKapat(); rotusAc(T.secili, true); },
  rgeri: () => { if (T.kl) { if (!T.kl.l.length) return tost("Geri alınacak bir şey yok."); T.kl.l.pop(); T.rsay = T.kl.l.length; return kalemCiz(); } const g = T.rgeri.pop(); if (!g) return tost("Geri alınacak bir şey yok."); T.rsay--; T.rc.getContext("2d").putImageData(g, 0, 0); },
  rkaydet: () => rotusKaydet(), rkapat: () => { if (T.rsay && !confirm(T.kl ? "Çizdiklerin kaydedilmesin mi?" : T.kara ? "Karartma kaydedilmesin mi?" : "Yaptığın temizlik kaydedilmesin mi?")) return; $("#tam").hidden = true; $("#tam").innerHTML = ""; T.rc = null; T.rgeri = []; T.rsay = 0; T.kl = null; },
  kamtoplu: () => { K.toplu = !K.toplu; D.ayar.toplu = K.toplu; kaydet(); document.querySelector('[data-a="kamtoplu"]').classList.toggle("secili", K.toplu); $(".tust b").textContent = K.toplu ? "Toplu tarama" : "Belge tara"; tost(K.toplu ? "Toplu: arka arkaya çek, bitince sağ alttaki sayıya dokun." : "Tek sayfa: çekince kenarı ayarlarsın."); },
  kamoto: () => { K.oto = !K.oto; document.querySelector('[data-a="kamoto"]').classList.toggle("secili", K.oto); },
  flas: async () => { K.flas = !K.flas; try { await K.akis.getVideoTracks()[0].applyConstraints({advanced: [{torch: K.flas}]}); } catch (x) { K.flas = false; } document.querySelector('[data-a="flas"]').classList.toggle("acik", K.flas); },
  metin: () => metinSayfasi(), metinoku: () => { const b = belge(S.belge); belgeyiOku(b, true); sayfaKapat(); ciz(); tost("Yazı okunuyor; bitince burada görünür."); },
  metinkopyala: () => { const m = $("#f_metin").value; if (yerel("kopyala", m) || (navigator.clipboard && navigator.clipboard.writeText(m))) tost("Yazı kopyalandı."); },
  metinpaylas: () => disariCik("metinPaylas", $("#f_metin").value),
  metinkaydet: () => { metinKaydet(); sayfaKapat(); tost("Yazı kaydedildi."); },
  jpgpaylas: () => sayfaAc(`<h3>Resim olarak</h3>${secim("jpgkaydet", "indir", "Galeriye kaydet", "Resimler › Tatlı Tarayıcı klasörüne, her sayfa bir JPG")}${secim("jpgpay", "paylas", "Resim olarak paylaş", "WhatsApp'ta PDF yerine fotoğraf göndermek için")}${belge(S.belge).sayfalar.length > 1 ? secim("uzunpay", "resim", "Tek uzun resim olarak paylaş", "Bütün sayfalar alt alta, tek JPG" + (belge(S.belge).sayfalar.length > 8 ? "; uzun belgede birkaç resim olur" : "")) : ""}`),
  uzunpay: () => uzunResim(), karo: () => { if (yerel("karoEkle") !== true) tost("Bildirim perdesini aç, düzenleme (kalem) düğmesine dokun ve “Belge tara”yı sürükle."); }, kurizin: () => { disariIsaretle(); if (yerel("kurmaIzniIste") !== true) tost("Ayar ekranı açılamadı."); },
  jpgkaydet: () => jpgYap(false), jpgpay: () => jpgYap(true),
  kalite: () => { const l = Object.keys(KALITE); D.ayar.kalite = l[(l.indexOf(D.ayar.kalite) + 1) % l.length]; simdiKaydet(); EYLEM.belgemenu(); ciz(); },
  otometin: () => { D.ayar.otoMetin = !D.ayar.otoMetin; simdiKaydet(); if (S.ekran === "belge" && belge(S.belge)) EYLEM.belgemenu(); else genelAyar(); },
  birlestir: () => { const l = D.belgeler.filter(x => x.id !== S.belge); if (!l.length) return tost("Birleştirecek başka belge yok.");
    sayfaAc(`<h3>Hangi belgenin sayfaları eklensin?</h3><div class="not" style="margin:0 0 8px">Seçtiğin belgenin sayfaları bu belgenin sonuna eklenir, o belge listeden kalkar.</div>${l.sort((a, b) => b.guncel - a.guncel).map(x => `<button class="secim" data-a="birlestirsec" data-id="${x.id}">${svg("belge")}<span>${e(x.ad)}<small>${x.sayfalar.length} sayfa · ${tarihYaz(x.guncel)}</small></span></button>`).join("")}`); },
  birlestirsec: d => { sayfaKapat(); belgeleriBirlestir([belge(S.belge), belge(d.id)]); },
  sirater: () => { const b = belge(S.belge), once = b.sayfalar.slice(); b.sayfalar.reverse(); b.guncel = Date.now(); const son = b.sayfalar.slice(); simdiKaydet(); sayfaKapat(); ciz();
    tost("Sayfalar ters sıraya kondu.", () => { if (b.sayfalar.length !== son.length || b.sayfalar.some((s, i) => s !== son[i])) return tost("Sayfalar değiştiği için geri alınamadı."); b.sayfalar = once; simdiKaydet(); ciz(); }); },
  sysiki: () => { const b = belge(S.belge), l = secilenSayfalar(); if (l.length !== 2) return tost("Ön ve arka yüz için iki sayfa seç.");
    sonra("Tek sayfa yapılıyor…", async () => { const c = []; for (const s of l) c.push(sayfaTuvali(await resimYukle(yerel("resimOku", s.y))));
      const s = await sayfaYaz(b, null, null, kimlikBirlestir(c[0], c[1]), "orijinal", {p: 0, k: 0}, null); S.sysec = null; simdiKaydet(); ciz();
      tost("İki yüz tek A4 sayfada, sona eklendi. Eski iki sayfa duruyor.", () => { const i = b.sayfalar.indexOf(s); if (i < 0 || b.sayfalar.length < 2) return; b.sayfalar.splice(i, 1); dosyaSilGuvenli([s.y, s.k, s.o], null); simdiKaydet(); ciz(); }); }); },
  sbol: () => { const b = belge(S.belge), j = T.secili, s = b.sayfalar[j]; sayfaKapat();
    sonra("Bölünüyor…", async () => { const [sol, sag] = ikiyeBol(sayfaTuvali(await resimYukle(yerel("resimOku", s.y))));
      await sayfaYaz(b, null, null, sol, "orijinal", {p: 0, k: 0}, null, j);
      const k = await sayfaYaz(b, null, null, sag, "orijinal", {p: 0, k: 0}, null); b.sayfalar.splice(b.sayfalar.indexOf(k), 1); b.sayfalar.splice(j + 1, 0, k);
      simdiKaydet(); ciz(); tost("Sayfa ikiye bölündü."); }); },
  simza: () => { sayfaKapat(); T.imzaSayfa = T.secili; T.ekUrl = null; if (D.imza) imzaYerlestir(); else imzaCiz(); },
  syazi: () => { const bugun = new Date().toLocaleDateString("tr-TR");
    sayfaAc(`<h3>Yazı ya da tarih ekle</h3><input type="text" id="f_ek" maxlength="60" placeholder="Ne yazılsın?">
      <div class="arac-satir" style="margin-top:10px;flex-wrap:wrap">${[bugun, "Aslı gibidir", "Ödendi", "Teslim alındı", "Onaylandı", "Görüldü"].map(t => `<button class="cip" data-a="ekhazir" data-t="${e(t)}">${e(t)}</button>`).join("")}</div>
      <label>Renk</label><div class="arac-satir">${[["#14286e", "Lacivert"], ["#c62828", "Kırmızı"], ["#111111", "Siyah"]].map(([r, ad], j) => `<button class="cip renk ${j ? "" : "secili"}" data-a="ekrenk" data-r="${r}"><i style="background:${r}"></i>${ad}</button>`).join("")}</div>
      <label><input type="checkbox" id="f_cerceve"> Kaşe gibi çerçeveli</label>
      <div class="dugmeler"><button class="dugme ana genis" data-a="ekyerlestir">Yerleştir</button></div>`); T.ekRenk = "#14286e"; setTimeout(() => { const g = $("#f_ek"); if (g && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) g.focus(); }, 50); },
  ekhazir: d => { $("#f_ek").value = d.t; if (d.t === "Aslı gibidir" || d.t === "Ödendi") $("#f_cerceve").checked = true; },
  ekrenk: d => { T.ekRenk = d.r; document.querySelectorAll(".cip.renk").forEach(c => c.classList.toggle("secili", c.dataset.r === d.r)); },
  ekyerlestir: () => { const t = $("#f_ek").value.trim(); if (!t) return tost("Bir şey yaz ya da hazır birini seç.");
    T.ekUrl = yaziResmi(t, T.ekRenk, $("#f_cerceve").checked); sayfaKapat(); T.imzaSayfa = T.secili; imzaYerlestir(); },
  imzayeni: () => { sayfaKapat(); T.imzaSayfa = null; imzaCiz(); },
  imzaciz2: () => imzaCiz(),
  imzatemizle: () => { const c = $("#imzac"); c.getContext("2d").clearRect(0, 0, c.width, c.height); },
  imzakaydet: () => { const d = imzaKirp($("#imzac")); if (!d) return tost("Önce imzanı çiz."); D.imza = d; simdiKaydet(); if (T.imzaSayfa != null) imzaYerlestir(); else { $("#tam").hidden = true; tost("İmza kaydedildi."); } },
  imzabas: () => imzaUygula(), imzaiptal: () => { $("#tam").hidden = true; $("#tam").innerHTML = ""; T.ekUrl = null; },
  ac: d => { if (_basili.oldu) { _basili.oldu = false; return; }
    if (S.secim) { S.secim.has(d.id) ? S.secim.delete(d.id) : S.secim.add(d.id); if (!S.secim.size) S.secim = null; return ciz(); }
    if (!$("#sayfa").hidden) sayfaKapat();
    // listede yazıya göre arama yapıldıysa belge açılınca o sözcük işaretli gelir
    S.belgeAra = S.ara && belge(d.id) && belge(d.id).sayfalar.some(s => eslesmeSay(s, S.ara)) ? S.ara.trim() : ""; S.belgeAraId = d.id;
    if (S.ekran === "liste") S.listeY = window.scrollY; S.ekran = "belge"; S.belge = d.id; ciz(); window.scrollTo(0, 0); },
  secimbitir: () => { S.secim = null; ciz(); setTimeout(guncellemeDene, 50); },
  secpdf: () => { const sira = [...document.querySelectorAll(".bk[data-id]")].map(x => x.dataset.id), gorunen = sira.filter(id => S.secim.has(id));
    // başka klasörde seçilip ekranda görünmeyenler de girer (görünenlerden sonra)
    const l = gorunen.concat(D.belgeler.map(b => b.id).filter(id => S.secim.has(id) && !gorunen.includes(id))).map(belge).filter(Boolean);
    if (!l.length) return; tekPdf(l, l.length === 1 ? l[0].ad : l[0].ad + " ve " + (l.length - 1) + " belge daha", () => { S.secim = null; ciz(); }); },
  mpdf: () => { const l = mListe(); if (!l.length) return;
    const ad = "Faturalar " + (DONEMLER.find(d => d[0] === T.donem) || [0, ""])[1] + (T.mfirma ? " " + (firmaToplamlari(l)[0] || {}).ad : "");
    tekPdf(l, ad.trim(), () => verildiSor(l)); },
  odenecek: () => { T.sonOdenen = null; odenecekSayfasi(); },
  oodendi: d => { const b = belge(d.id); if (!b || !b.bilgi) return; odendiYap(b.bilgi, true); T.sonOdenen = [b.id]; T.sonOnce = null; simdiKaydet(); ciz(); odenecekYerinde(); tost(`${b.bilgi.firma || b.ad} ödendi olarak işaretlendi.`); },
  oodendigeri: () => { const l = (T.sonOdenen || []).map(belge).filter(b => b && b.bilgi); T.sonOdenen = null; for (const b of l) { odendiYap(b.bilgi, false); if (T.sonOnce) kismiYaz(b, T.sonOnce[b.id]); } T.sonOnce = null; if (l.length) { simdiKaydet(); ciz(); } odenecekSayfasi(); },
  osecbasla: () => { T.osec = new Set(); T.osecGun = gunDeger(new Date()); odenecekYerinde(); },
  osecbitir: () => { T.osec = null; odenecekYerinde(); },
  osec: d => { if (!T.osec.delete(d.id)) T.osec.add(d.id); osecTazele(); },
  osecfirma: d => { const f = odenecekler().find(x => x.k === d.k); if (!f) return; const hepsi = f.l.every(b => T.osec.has(b.id)); for (const b of f.l) hepsi ? T.osec.delete(b.id) : T.osec.add(b.id); osecTazele(); },
  osecode: () => { const z = odemeGunuOku("#o_gun"); if (!z) return tost("Ödeme günü bugün ya da daha eski olmalı.");
    const l = [...T.osec].map(belge).filter(b => b && b.bilgi); if (!l.length) return tost("Önce ödediğin faturaları seç."); const top = kurus(l.reduce((a, b) => a + borcu(b.bilgi), 0)), yazi = $("#o_tut").value.trim(), tut = yazi ? tutarSayi(yazi) : 0;
    if (yazi) {        // toplu ama eksik ödeme: vadesi en eski olandan başlayarak dağıtılır
      if (!(tut > 0)) return tost("Ödediğin tutarı rakamla yaz ya da boş bırak."); if (tut > top) return tost(`Seçtiklerinin borcu ${paraYaz(top)}; daha fazlası yazılamaz.`);
      if (new Set(l.map(b => firmaBelgeleri(firmaAnahtari(b.bilgi)).k)).size > 1) return tost("Tutar yazacaksan tek firmanın faturalarını seç.");
      const once = {}, is = []; let kalan = tut; for (const b of l.filter(b => borcu(b.bilgi) > 0).sort((a, b) => tarihSayi(a.bilgi.sonOdeme) - tarihSayi(b.bilgi.sonOdeme))) { if (kalan < 0.005) break; once[b.id] = kismiler(b.bilgi).slice(); is.push(b.id); kalan = kurus(kalan - odemeIsle(b, kalan, z)); }
      T.sonOdenen = is; T.sonOnce = once; T.osec = null; simdiKaydet(); ciz(); odenecekSayfasi(); $("#sayfa").scrollTop = 0; return tost(`${paraYaz(tut)} ödeme işlendi; kalan ${paraYaz(kurus(top - tut))}.`); }
    for (const b of l) odendiYap(b.bilgi, true, z);
    T.sonOdenen = l.map(b => b.id); T.sonOnce = null; T.osec = null; simdiKaydet(); ciz(); odenecekSayfasi(); $("#sayfa").scrollTop = 0; tost(`${l.length} fatura ödendi: ${paraYaz(top)}`); },
  kismi: () => kismiSayfasi(),
  kismiekle: () => { const b = belge(S.belge), x = b.bilgi, t = tutarSayi($("#f_kt").value.trim()), z = odemeGunuOku("#f_kz"); if (!(t > 0)) return tost("Ödediğin tutarı yaz."); if (!z) return tost("Ödeme günü bugün ya da daha eski olmalı."); if (t > borcu(x)) return tost(`Kalan borç ${paraYaz(borcu(x))}; daha fazlası yazılamaz.`);
    odemeIsle(b, t, z); simdiKaydet(); ciz(); if (x.odendi) { sayfaKapat(); tost("Borç kapandı, fatura ödendi."); } else { kismiSayfasi(); tost(`Eklendi; kalan ${paraYaz(borcu(x))}.`); } },
  kismisil: d => { const b = belge(S.belge), l = kismiler(b.bilgi).slice(), k = l[+d.j]; if (!k || !confirm(`${paraYaz(k.t)} ödeme silinsin mi?`)) return; l.splice(+d.j, 1); kismiYaz(b, l); simdiKaydet(); ciz(); kismiSayfasi(); },
  firmaode: () => { const h = firmaHesabi(T.firma); if (!h || !h.acikL.length) return; T.sonOdenen = null; T.osec = new Set(h.acikL.map(b => b.id)); T.osecGun = gunDeger(new Date()); odenecekSayfasi(); const x = document.querySelector("#sayfa .odeme.secili"); if (x) x.scrollIntoView({block: "center"}); },
  okopya: () => { const m = odenecekMetni(); if (yerel("kopyala", m) || (navigator.clipboard && navigator.clipboard.writeText(m))) tost("Liste kopyalandı; mesaja yapıştırabilirsin."); },
  vade: d => { const v = $("#f_bt").value.trim(); if (v && !tarihDuzelt(v)) return tost("Önce fatura tarihini gg.aa.yyyy biçiminde düzelt."); $("#f_bs").value = vadeTarihi($("#f_bt").value.trim(), +d.g); },
  mfirma: d => { T.mfirma = d.k; muhasebeSayfasi(); },
  firma: d => firmaSayfasi(d.k),
  firmakopya: () => { const m = firmaMetni(T.firma); if (m && (yerel("kopyala", m) || (navigator.clipboard && navigator.clipboard.writeText(m)))) tost("Hesap kopyalandı; mesaja yapıştırabilirsin."); },
  firmagonder: () => { const m = firmaMetni(T.firma); if (m) disariCik("metinPaylas", m); },
  mfirmageri: () => { T.mfirma = null; muhasebeSayfasi(); },
  mac: d => { if (S.ekran === "liste") S.listeY = window.scrollY; sayfaKapat(); T.mfirma = null; S.belgeAra = ""; S.belgeAraId = d.id; S.ekran = "belge"; S.belge = d.id; ciz(); window.scrollTo(0, 0); },
  tumunusec: () => { for (const el of document.querySelectorAll(".bk[data-id]")) S.secim.add(el.dataset.id); ciz(); },
  secsabit: () => { const l = D.belgeler.filter(b => S.secim.has(b.id)); if (!l.length) return; const ac = l.some(b => !b.sabit); for (const b of l) if (ac) b.sabit = 1; else delete b.sabit;
    S.secim = null; simdiKaydet(); ciz(); tost(ac ? (l.length > 1 ? l.length + " belge" : `"${l[0].ad}"`) + " başa sabitlendi." : "Sabitleme kaldırıldı."); },
  sabitle: () => { const b = belge(S.belge); if (b.sabit) delete b.sabit; else b.sabit = 1; simdiKaydet(); sayfaKapat(); ciz(); tost(b.sabit ? "Listede hep başta duracak." : "Sabitleme kaldırıldı."); },
  ocrgizle: () => { delete D.ayar.ocrHata; simdiKaydet(); ciz(); },
  sysecbasla: () => { S.sysec = new Set(); S.sysBelge = S.belge; ciz(); }, sysecbitir: () => { S.sysec = null; ciz(); setTimeout(guncellemeDene, 50); },
  sysec: d => { const s = belge(S.belge).sayfalar[+d.n]; S.sysec.has(s) ? S.sysec.delete(s) : S.sysec.add(s); ciz(); },
  systumu: () => { const l = belge(S.belge).sayfalar; S.sysec = new Set(S.sysec.size === l.length ? [] : l); ciz(); },
  syssil: () => { const b = belge(S.belge), l = secilenSayfalar(); if (!l.length) return tost("Önce sayfa seç."); if (!confirm(l.length + " sayfa silinsin mi? 30 gün çöp kutusunda durur.")) return;
    S.sysec = null; sayfalariSil(b, l); simdiKaydet(); ciz(); },
  sysdondur: () => { const l = secilenSayfalar(); if (!l.length) return tost("Önce sayfa seç."); if (l.some(s => s.rotus || (s.imzalar || []).length) && !confirm("Döndürülen sayfada imza, yazı, kalem çizimi ya da leke temizliği artık ayrı düzenlenemez. Devam edilsin mi?")) return; sayfalariDondur(belge(S.belge), l); },
  systasi: () => { const l = secilenSayfalar(); if (!l.length) return tost("Önce sayfa seç."); sayfaTasiSec(false, l); },
  syspdf: () => { const b = belge(S.belge), l = secilenSayfalar(); if (!l.length) return tost("Önce sayfa seç."); duzenliPdf(l.map(s => b.sayfalar.indexOf(s)), 1, false, true); },
  secsil: () => { const l = D.belgeler.filter(b => S.secim.has(b.id)); if (!confirm(l.length + " belge çöp kutusuna atılsın mı? 30 gün içinde geri alabilirsin.")) return;
    for (const b of l) belgeyiSil(b); S.secim = null; simdiKaydet(); ciz(); tost(l.length + " belge çöp kutusuna atıldı.", belgeleriGeriAl(l)); },
  cop: () => copSayfasi(),
  copsec: d => { const b = D.cop[+d.j]; T.copB = b;
    sayfaAc(`<h3>${e(b.ad)}</h3><div class="sayfalar" style="grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">${b.sayfalar.slice(0, 6).map(s => `<div class="sy" style="background-image:url('${onizleme(s.k, b.guncel)}')"></div>`).join("")}</div>
      ${secim("copgeri", "yenile", "Geri al")}${secim("copkalici", "sil", "Kalıcı olarak sil", "Geri alınamaz", "tehlike")}`); },
  copgeri: () => { const b = T.copB; if (!coptenAl(b)) { simdiKaydet(); sayfaKapat(); return tost("Bu belge zaten listede."); }
    simdiKaydet(); sayfaKapat(); S.ekran = "liste"; ciz(); tost(`"${b.ad}" geri alındı.`); },
  copkalici: () => { const b = T.copB; if (!confirm(`"${b.ad}" kalıcı olarak silinsin mi? Geri alınamaz.`)) return; kaliciSil(b); simdiKaydet(); copSayfasi(); },
  copbosalt: () => { if (!confirm(D.cop.length + " belge kalıcı olarak silinsin mi? Geri alınamaz.")) return; for (const b of D.cop.slice()) kaliciSil(b); simdiKaydet(); copSayfasi(); tost("Çöp kutusu boşaltıldı."); },
  stasi: () => sayfaTasiSec(false), skopya: () => sayfaTasiSec(true),
  stasihedef: d => sayfaTasi(d.id || null),
  secbirlestir: () => { const l = D.belgeler.filter(b => S.secim.has(b.id)).sort((a, b) => a.olusma - b.olusma); if (l.length < 2) return tost("Birleştirmek için en az iki belge seç.");
    T.birles = l.map(b => b.id); birlesSayfasi(); },
  birlesust: d => { const l = T.birles, j = +d.j; [l[j - 1], l[j]] = [l[j], l[j - 1]]; birlesSayfasi(); },
  birlestamam: () => { const l = T.birles.map(belge).filter(Boolean); if (l.length < 2) return sayfaKapat(); S.secim = null; sayfaKapat(); belgeleriBirlestir(l); },
  sectasi: () => klasorSec([...S.secim]),
  klasor: d => { if (S.klasor === d.k && d.k) return klasorMenu(d.k); S.klasor = d.k; ciz(); },
  klasorekle: () => { sayfaAc(`<h3>Yeni klasör</h3><input type="text" id="f_kl" maxlength="30" placeholder="Ör. Faturalar, Market, Ev"><div class="dugmeler"><button class="dugme ana genis" data-a="klasorkaydet">Oluştur</button></div>`); setTimeout(() => { const g = $("#f_kl"); if (g && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) g.focus(); }, 50); },
  klasorkaydet: () => { const v = $("#f_kl").value.trim(); if (!v) return tost("Bir ad yaz."); if (D.klasorler.some(x => aramaSade(x.ad) === aramaSade(v))) return tost("Bu adda bir klasör zaten var."); const k = {id: "k" + kimlik().replace(/[^a-z0-9]/g, ""), ad: v};
    D.klasorler.push(k); if (T.tasinacak) { for (const id of T.tasinacak) { const x = belge(id); if (x) x.klasor = k.id; } S.secim = null; T.tasinacak = null; }
    S.klasor = k.id; simdiKaydet(); sayfaKapat(); S.ekran = "liste"; ciz(); },
  klasortasi: d => { for (const id of T.tasinacak || []) { const b = belge(id); if (b) b.klasor = d.k || undefined; }
    const n = (T.tasinacak || []).length; T.tasinacak = null; S.secim = null; simdiKaydet(); sayfaKapat(); ciz(); tost(n + " belge " + (d.k ? "\"" + D.klasorler.find(k => k.id === d.k).ad + "\" klasörüne" : "klasörden çıkarıldı") + (d.k ? " taşındı." : ".")); },
  klasoradver: () => { const k = D.klasorler.find(x => x.id === S.klasor); sayfaAc(`<h3>Klasörün adı</h3><input type="text" id="f_kl2" maxlength="30" value="${e(k.ad)}"><div class="dugmeler"><button class="dugme ana genis" data-a="klasoradkaydet">Kaydet</button></div>`); },
  klasoradkaydet: () => { const v = $("#f_kl2").value.trim(); if (!v) return; D.klasorler.find(x => x.id === S.klasor).ad = v; simdiKaydet(); sayfaKapat(); ciz(); },
  klasorsil: () => { const k = D.klasorler.find(x => x.id === S.klasor); if (!confirm(`"${k.ad}" klasörü kaldırılsın mı? İçindeki belgeler silinmez, "Tümü"de kalır.`)) return;
    const l = D.belgeler.filter(b => b.klasor === k.id), i = D.klasorler.indexOf(k); for (const b of l) delete b.klasor; D.klasorler = D.klasorler.filter(x => x !== k); S.klasor = ""; simdiKaydet(); sayfaKapat(); ciz();
    tost(`"${k.ad}" klasörü kaldırıldı.`, () => { D.klasorler.splice(i, 0, k); for (const b of l) if (!b.klasor) b.klasor = k.id; simdiKaydet(); ciz(); }); },
  btasi: () => { sayfaKapat(); klasorSec([S.belge]); },
  liste: () => listeyeDon(),
  sayfaekle: () => taramaSecenek(S.belge),
  taramaiptal: () => { if (T.duzen) { T.duzen = null; T.c = T.duz = null; if (T.kuyruk.length) siradaki(); else taramaBitti(); return; }
    if (confirm(T.kuyruk.length ? "Tarama iptal edilsin mi? Sıradaki " + T.kuyruk.length + " fotoğraf da atlanır." : "Bu fotoğraf atılsın mı?")) {
    if (T.gelen) yerel("resimSil", T.gelen); for (const y of T.kuyruk) yerel("resimSil", y); T.kuyruk = []; T.gelen = null; T.duzen = null; T.sonBelge = null; taramaBitti(); } },
  kosedegis: () => { T.otomatik = !T.otomatik; T.kose = T.otomatik ? kenarBul(T.c) : [[0, 0], [T.c.width, 0], [T.c.width, T.c.height], [0, T.c.height]]; kirpmaCiz(); },
  kdondur: () => { T.kdondu = true; T.c = dondur(T.c); T.kose = T.otomatik ? kenarBul(T.c) : [[0, 0], [T.c.width, 0], [T.c.width, T.c.height], [0, T.c.height]]; kirpmaCiz(); },
  ileri: () => sonra("Düzeltiliyor…", () => { T.duz = duzelt(T.c, T.kose); T.yon = 0; T.bulanik = !T.duzen && keskinlik(T.duz) < 50; T.filtre = T.filtre || (T.mod === "kimlik" ? "canli" : D.ayar.filtre); T.pk = T.duzen ? T.pk : {p: 0, k: 0}; filtreCiz(); }),
  geriKirp: () => kirpmaCiz(),
  yenidencek: () => { if (T.gelen) { yerel("resimSil", T.gelen); T.gelen = null; } T.c = T.duz = null; T.bulanik = false;
    if (kameraVar()) canliKamera(T.mod === "kimlik" ? (T.parca.length ? "Kimlik · arka yüz" : "Kimlik · ön yüz") : "", T.mod === "kimlik"); else { T.acik = false; disariCik("kamera"); } },
  filtre: d => { T.filtre = d.f; document.querySelectorAll(".cip").forEach(c => c.classList.toggle("secili", c.dataset.f === d.f)); onizlemeGoster(); },
  fdondur: () => { T.duz = dondur(T.duz); T.yon = (T.yon + 1) % 4; onizlemeGoster(); },
  sayfakaydet: () => sayfaKaydet(),
  pdf: () => pdfYap(false), paylas: () => pdfYap(true),
  sayfa: d => { if (_basili.oldu) { _basili.oldu = false; return; } const b = belge(S.belge), j = +d.j, s = b.sayfalar[j];
    sayfaAc(`<h3>${j + 1}. sayfa</h3>${isaretliSayfa(s)}${(l => S.belgeAra && l.length > 1 ? `<div class="satir2 gezin"><button class="dugme kucuk" data-a="sayfa" data-j="${l[(l.indexOf(j) - 1 + l.length) % l.length]}">${svg("sol")}Önceki sonuç</button><button class="dugme kucuk" data-a="sayfa" data-j="${l[(l.indexOf(j) + 1) % l.length]}">Sonraki sonuç${svg("ileri")}</button></div>` : "")(S.belgeAra ? b.sayfalar.map((x, i) => eslesmeSay(x, S.belgeAra) ? i : -1).filter(i => i >= 0) : [])}
      ${s.o ? secim("sduzen", "kirp", "Kenarları ve görünümü düzenle") : ""}${secim("simza", "imza", "İmza ekle", D.imza ? "Kayıtlı imzanı sayfaya yerleştir" : "Parmağınla bir kez çiz, hep kullan")}
      ${secim("syazi", "kalem", "Yazı ya da tarih ekle", "Aslı gibidir, Ödendi, bugünün tarihi…")}${secim("skalem", "imza", "Kalemle yaz, işaretle", "Not al, fosforla; ok, daire, kutu, tik koy")}${secim("srotus", "damla", "Leke temizle", "Parmak izi, zımba deliği, kalem lekesi")}${secim("skarart", "goz", "Bilgi karart", "Kimlik no, adres, hesap no gibi yerleri siyahla kapat")}${secim("smetin", "yazi", "Bu sayfanın yazısı")}${s.qf ? secim("sqr", "ara", "Fatura karekodu okundu", [s.qf.tarih, s.qf.no && "No " + e(s.qf.no), paraYaz(s.qf.toplam)].filter(Boolean).join(" · ")) : s.qr ? secim("sqr", "ara", "Sayfadaki karekod", e(s.qr.slice(0, 60))) : secim("sqr", "ara", "Sayfada karekod ara", "Fatura karekodu, bağlantı, Wi-Fi")}${secim("syeniden", "kamera", "Yeniden çek", "Bulanık ya da eksik çıktıysa; yenisi aynı sıraya girer")}${secim("sdondur", "dondur", "Döndür")}${secim("sbol", "kitap", "İkiye böl", "Kitap gibi iki sayfalık çekimi ayırır")}${secim("stasi", "klasor", "Başka belgeye taşı")}${secim("skopya", "kopya", "Başka belgeye kopyala")}
      ${j > 0 ? secim("ssol", "sol", "Öne al") : ""}${j < b.sayfalar.length - 1 ? secim("ssag", "ileri", "Arkaya al") : ""}${secim("ssil", "sil", "Sayfayı sil", "", "tehlike")}`); T.secili = j; },
  sduzen: () => { const s = belge(S.belge).sayfalar[T.secili]; if (s.rotus && !confirm("Kenarı yeniden düzenlersen leke temizliği ve kalem çizimleri kaybolur (yazı ve imzalar kalır). Devam edilsin mi?")) return; sayfaDuzenle(S.belge, T.secili); },
  smetin: () => { sayfaKapat(); metinSayfasi(T.secili); },
  sdondur: () => { const b = belge(S.belge), s = b.sayfalar[T.secili]; sayfaKapat(); sayfalariDondur(b, [s]); },
  ssol: () => { const l = belge(S.belge).sayfalar, j = T.secili; [l[j - 1], l[j]] = [l[j], l[j - 1]]; sayfaKapat(); simdiKaydet(); ciz(); },
  ssag: () => { const l = belge(S.belge).sayfalar, j = T.secili; [l[j + 1], l[j]] = [l[j], l[j + 1]]; sayfaKapat(); simdiKaydet(); ciz(); },
  ssil: () => { const b = belge(S.belge); if (!confirm((T.secili + 1) + ". sayfa silinsin mi? 30 gün çöp kutusunda durur.")) return;
    sayfalariSil(b, [b.sayfalar[T.secili]]); simdiKaydet(); sayfaKapat(); ciz(); },
  belgemenu: () => sayfaAc(`<h3>${e(belge(S.belge).ad)}</h3>
    <h4>Belge</h4>
    ${secim("adver", "kalem", "Adını değiştir")}
    ${secim("btasi", "klasor", "Klasöre taşı", belge(S.belge).klasor ? "Şimdi: " + e((D.klasorler.find(k => k.id === belge(S.belge).klasor) || {}).ad || "") : "")}
    ${secim("etiket", "kalem", "Etiketler" + ((belge(S.belge).etiket || []).length ? ": " + e(belge(S.belge).etiket.map(t => "#" + t).join(" ")) : ""), "Garanti, Vergi, Araç… Listede etikete göre süzersin")}
    ${secim("notver", "kalem", belge(S.belge).not ? "Notu düzenle" : "Not ekle", "Kime verildi, nerede duruyor… Notlar aramada da bulunur")}
    ${secim("sabitle", "yildiz", belge(S.belge).sabit ? "Sabitlemeyi kaldır" : "Başa sabitle", "Listede hep en üstte durur")}
    ${secim("barsiv", "kutu", belge(S.belge).arsiv ? "Arşivden çıkar" : "Arşive kaldır", belge(S.belge).arsiv ? "" : "Listeden çıkar, silinmez; aramada bulunur")}
    <h4>Göndermeden önce</h4>
    ${secim("a4", "belge", "PDF sayfa boyutu: " + (D.ayar.a4 ? "A4" : "Fotoğraf boyutu"), D.ayar.a4 ? "Her sayfa A4'e ortalanır; yazdırmaya uygun" : "Sayfa, taranan kâğıdın oranında olur")}
    ${secim("kalite", "indir", "PDF kalitesi: " + KALITE[D.ayar.kalite][0], (D.ayar.kalite === "yuksek" ? "En net; dosya biraz büyük" : D.ayar.kalite === "orta" ? "E-posta ve WhatsApp için dengeli" : "En küçük dosya; yazılar yine okunur") + ". Bu belge yaklaşık: " + Object.keys(KALITE).map(k => KALITE[k][0] + " " + baytYaz(boyutTahmini(belge(S.belge), k))).join(" · "))}
    ${secim("yazduzen", "belge", "Sayfa seç, yazdırma düzeni", "Bazı sayfaları gönder, 2 ya da 4 sayfayı bir kâğıda sığdır, numara koy")}
    ${secim("filigran", "damla", "Filigranlı PDF", "Kimlik ve belge fotokopisinin üstüne “yalnızca şu iş için” yazar")}
    ${secim("sifreli", "kilit", "Şifreli PDF", "Açmak için şifre sorar")}
    ${secim("imzayeni", "imza", D.imza ? "İmzamı yeniden çiz" : "İmzamı çiz")}
    <h4>Takip</h4>
    ${secim("sontarih", "saat", belge(S.belge).sonTarih ? "Son tarihi düzenle" : "Son tarih ekle", "Garanti, sigorta, poliçe, kimlik/ehliyet geçerliliği — yaklaşınca ana ekranda uyarır")}
    ${belge(S.belge).bilgi ? "" : secim("bilgiekle", "fis", "Fatura bilgisi ekle", "Firma, tarih, toplam, KDV — muhasebe listesi için")}
    ${secim("fiyatac", "fis", "Ürün fiyatları", "Fişteki ürünleri Fiyat Hafızası'na al")}
    ${secim("verilen", "kisiler", "Kopyası kime verildi?", (belge(S.belge).verilen || []).length ? belge(S.belge).verilen.length + " kayıt" : "Banka, noter, başvuru… sonradan hatırlarsın")}
    <h4>Sayfalar ve yazı</h4>
    ${secim("birlestir", "arti", "Başka belgeyle birleştir")}
    ${belge(S.belge).sayfalar.length > 1 ? secim("sirater", "yenile", "Sayfaları ters sırala", "Desteyi sondan başa taradıysan") : ""}
    ${secim("otometin", "yazi", "Yazıyı kendiliğinden oku: " + (D.ayar.otoMetin ? "Açık" : "Kapalı"), "Taranan sayfadaki yazı okunur; belgeleri yazıya göre arayabilir, PDF'te arama yapabilirsin")}
    ${secim("belgesil", "sil", "Belgeyi sil", "", "tehlike")}`),
  adver: () => { const b = belge(S.belge); sayfaAc(`<h3>Belgenin adı</h3><input type="text" id="f_ad" value="${e(b.ad)}" maxlength="60">${(l => l.length ? `<label>Öneriler (belgenin içinden)</label><div class="cipler sarili">${l.map(t => `<button class="cip" data-a="adoner" data-t="${e(t)}">${e(t)}</button>`).join("")}</div>` : "")(adOnerileri(b))}<div class="not">PDF dosyasının adı da bu olur.</div><div class="dugmeler"><button class="dugme ana genis" data-a="adkaydet">Kaydet</button></div>`); setTimeout(() => { const i = $("#f_ad"); i.focus(); i.select(); }, 50); },
  notver: () => { const b = belge(S.belge); sayfaAc(`<h3>Belge notu</h3><textarea id="f_not" rows="5" maxlength="4000" placeholder="Örn. Aslı dosyada, mavi klasörde. Fotokopisi muhasebeciye verildi.">${e(b.not || "")}</textarea>
    <div class="dugmeler">${b.not ? '<button class="dugme" data-a="notsil">Sil</button>' : ""}<button class="dugme ana" data-a="notkaydet" style="flex:1">Kaydet</button></div>`); },
  notkaydet: () => { const b = belge(S.belge), v = $("#f_not").value.trim().slice(0, 4000); if (v) b.not = v; else delete b.not; simdiKaydet(); sayfaKapat(); ciz(); },
  notsil: () => { const b = belge(S.belge), n = b.not; delete b.not; simdiKaydet(); sayfaKapat(); ciz(); tost("Not silindi.", () => { if (!b.not) b.not = n; simdiKaydet(); ciz(); }); },
  sontarih: () => { const b = belge(S.belge), st = b.sonTarih || {}, oneri = st.tarih ? null : sonTarihOner(b);
    const turler = ["Garanti", "Sigorta", "Kasko", "Poliçe", "Kimlik", "Ehliyet", "Pasaport", "Vize", "Ruhsat", "Muayene", "Sözleşme", "Kira", "Abonelik", "Son tarih"];
    sayfaAc(`<h3>Son tarih</h3><label>Ne bitiyor?</label><div class="cipler" id="f_tur">${turler.map(t => `<button class="cip ${(st.tur || (oneri && oneri.tur) || "Garanti") === t ? "secili" : ""}" data-a="sttur" data-t="${t}">${t}</button>`).join("")}</div>
      <label>Bitiş tarihi (gg.aa.yyyy)</label><input type="text" id="f_st" inputmode="numeric" placeholder="31.12.2028" value="${e(st.tarih || (oneri && oneri.tarih) || "")}">
      <div class="arac-satir vade"><span>${st.tarih ? "Yenilendiyse:" : "Bugünden:"}</span>${[1, 2, 5, 10].map(n => `<button class="cip" data-a="styil" data-n="${n}">+${n} yıl</button>`).join("")}</div>
      ${oneri ? `<div class="not">Tarih belgenin yazısından bulundu; doğru mu bak.</div>` : ""}
      <label>İlk haber ne zaman?</label><select id="f_on"><option value="">Türüne göre (${erkenGun({tur: st.tur || (oneri && oneri.tur) || "Garanti"})} gün önce)</option>${ERKEN.map(n => `<option value="${n}" ${st.on === n ? "selected" : ""}>${n === 180 ? "6 ay" : n + " gün"} önce</option>`).join("")}</select>
      ${st.tarih ? `<label class="satir-kutu"><input type="checkbox" id="f_tamam" ${st.tamam ? "checked" : ""}> Yenilendi / artık gerekmiyor (uyarma)</label>` : ""}
      <div class="dugmeler">${st.tarih ? '<button class="dugme" data-a="stsil">Kaldır</button>' : ""}<button class="dugme ana" data-a="stkaydet" style="flex:1">Kaydet</button></div>`); },
  sttur: d => { document.querySelectorAll("#f_tur .cip").forEach(x => x.classList.toggle("secili", x.dataset.t === d.t)); $("#f_on").options[0].textContent = `Türüne göre (${erkenGun({tur: d.t})} gün önce)`; },
  sureliler: () => sureliSayfasi(),
  stkaydet: () => { const t = tarihDuzelt($("#f_st").value); if (!t || !gercekGun(...t.split(".").map(Number))) return tost("Tarihi gg.aa.yyyy olarak yaz, örn. 31.12.2028.");
    const tur = ($("#f_tur .cip.secili") || {dataset: {t: "Son tarih"}}).dataset.t, b = belge(S.belge);
    b.sonTarih = {tur, tarih: t, tamam: !!($("#f_tamam") && $("#f_tamam").checked), ...(+$("#f_on").value ? {on: +$("#f_on").value} : {})}; simdiKaydet(); sayfaKapat(); ciz(); },
  stsil: () => { const b = belge(S.belge), t = b.sonTarih; delete b.sonTarih; simdiKaydet(); sayfaKapat(); ciz(); tost("Son tarih kaldırıldı.", () => { if (!b.sonTarih) b.sonTarih = t; simdiKaydet(); ciz(); }); },
  adkaydet: () => { const v = $("#f_ad").value.trim(); if (!v) return tost("Bir ad yaz."); const b = belge(S.belge); b.ad = v; b.adOto = false; delete b.adYazidan; simdiKaydet(); sayfaKapat(); ciz(); },
  filigran: () => { const bugun = new Date().toLocaleDateString("tr-TR");
    sayfaAc(`<h3>Filigranlı PDF</h3><div class="not" style="margin-top:0">Birine kimliğinin ya da belgenin fotokopisini verirken kime, ne için verdiğini yaz. Yazı bütün sayfaya çapraz basılır; başka işte kullanılması zorlaşır. Belgenin kendisi değişmez.</div>
      <label>Sayfanın üstüne yazılacak</label><input type="text" id="f_fil" maxlength="70" value="${e(D.ayar.filigran || "")}" placeholder="Yalnızca … işlemi için verilmiştir">
      <div class="arac-satir" style="margin-top:10px;flex-wrap:wrap">${["Yalnızca telefon hattı işlemi için", "Yalnızca kira sözleşmesi için", "Yalnızca banka işlemi için", "Yalnızca iş başvurusu için", "KOPYADIR"].map(t => `<button class="cip" data-a="filhazir" data-t="${e(t)}">${e(t)}</button>`).join("")}</div>
      <label class="satir-kutu"><input type="checkbox" id="f_filtarih" checked> Bugünün tarihini de yaz (${bugun})</label>
      <label class="satir-kutu"><input type="checkbox" id="f_filver" checked> Paylaşınca “Kopyası kime verildi” kaydına yaz</label>
      <div class="dugmeler"><button class="dugme" data-a="filkaydet">Kaydet</button><button class="dugme ana" data-a="filpaylas" style="flex:1">${svg("paylas")}Paylaş</button></div>`); },
  yazduzen: () => { const b = belge(S.belge); if (!b.sayfalar.length) return tost("Belgede sayfa yok."); S.yz = {sec: b.sayfalar.map((_, i) => i), adet: 1, no: false}; duzenAc(); },
  yzsec: d => { yzOku(); const i = +d.j, s = S.yz.sec; S.yz.sec = s.includes(i) ? s.filter(x => x !== i) : s.concat(i); duzenAc(); }, yzadet: d => { yzOku(); S.yz.adet = +d.n; duzenAc(); },
  yztumu: () => { yzOku(); const n = belge(S.belge).sayfalar.length; S.yz.sec = S.yz.sec.length === n ? [] : [...Array(n).keys()]; duzenAc(); }, yzkaydet: () => yzBitir(false), yzpaylas: () => yzBitir(true),
  filhazir: d => { $("#f_fil").value = d.t; },
  filkaydet: () => filigranGonder(false), filpaylas: () => filigranGonder(true),
  sifreli: () => sayfaAc(`<h3>Şifreli PDF</h3><label>Şifre</label><input type="password" id="f_s1" maxlength="32" autocomplete="off"><label>Şifre (tekrar)</label><input type="password" id="f_s2" maxlength="32" autocomplete="off">
    <div class="not">PDF'i açan herkes bu şifreyi girmeli. Şifre hiçbir yerde saklanmaz; unutursan dosya açılmaz (belge burada durur, yeniden yaparsın). Türkçe harf (ç, ğ, ı, ö, ş, ü) kullanma; bazı okuyucular açamıyor.</div>
    <div class="dugmeler"><button class="dugme" data-a="sifrekaydet">${svg("indir")}Kaydet</button><button class="dugme ana" data-a="sifrepaylas">${svg("paylas")}Paylaş</button></div>`),
  sifrekaydet: () => sifreliYap(false), sifrepaylas: () => sifreliYap(true),
  a4: () => { D.ayar.a4 = !D.ayar.a4; simdiKaydet(); sayfaKapat(); ciz(); tost(D.ayar.a4 ? "PDF sayfaları A4 olacak." : "PDF sayfaları fotoğraf boyutunda olacak."); },
  belgesil: () => { const b = belge(S.belge); if (!confirm(`"${b.ad}" çöp kutusuna atılsın mı? 30 gün içinde Ayarlar › Çöp kutusu'ndan geri alabilirsin.`)) return;
    belgeyiSil(b); simdiKaydet(); sayfaKapat(); S.ekran = "liste"; ciz(); tost("Belge çöp kutusuna atıldı.", belgeleriGeriAl([b])); },
  ...EYLEM_EK, ...FIYAT_EYLEM, ...DUZEN_EYLEM, ...ISARET_EYLEM,
  genelayar: () => genelAyar(),
  otoyedek: () => { const ayarda = !$("#sayfa").hidden; D.ayar.otoYedek = !D.ayar.otoYedek; yerel("otoYedekAyar", D.ayar.otoYedek); if (!ayarda) D.ayar.yedekErtele = Date.now(); simdiKaydet(); if (ayarda) genelAyar(); else ciz();
    tost(D.ayar.otoYedek ? "Haftada bir kendiliğinden yedeklenecek. Ayarlar'dan kapatabilirsin." : "Kendiliğinden yedekleme kapandı."); },
  yedekertele: () => { D.ayar.yedekErtele = Date.now(); simdiKaydet(); ciz(); },
  denetim: () => denetimYap(),
  denetimkopya: () => { const m = "Tatlı Tarayıcı sistem denetimi\n" + (T.denetim || []).map(x => (x.ok === true ? "✓ " : x.ok === false ? "✗ " : "• ") + x.ad + ": " + x.not).join("\n");
    if (yerel("kopyala", m) || (navigator.clipboard && navigator.clipboard.writeText(m))) tost("Rapor kopyalandı."); },
  faturaklasor: () => { D.ayar.faturaKlasoru = !D.ayar.faturaKlasoru; simdiKaydet(); genelAyar(); tost(D.ayar.faturaKlasoru ? "Bundan sonra okunan faturalar \"Faturalar\" klasörüne girecek." : "Kapatıldı."); },
  hatirlatdegis: () => { D.ayar.hatirlat = D.ayar.hatirlat === false; simdiKaydet(); genelAyar(); },
  bilgiduzen: () => bilgiFormu(belge(S.belge)),
  bilgiekle: () => { const b = belge(S.belge); sayfaKapat(); b.bilgi = b.bilgi || Object.assign(yazidanBilgi(b.sayfalar), {oto: 0}); bilgiTemizle(b.bilgi); bilgiFormu(b); },
  bilgikaydet: () => { const don = T.formDon, b = belge(don ? T.formBelge : S.belge), v = id => $(id).value.trim();
    const t = tarihDuzelt(v("#f_bt")), so = tarihDuzelt(v("#f_bs"));
    if (t === null || so === null) return tost("Tarihi gg.aa.yyyy biçiminde yaz (ör. 05.12.2026).");
    const eski = b.bilgi || {};
    b.bilgi = {firma: v("#f_bf"), tarih: t, no: v("#f_bn"), vkn: v("#f_bv"), toplam: v("#f_bp") ? tutarSayi(v("#f_bp")) : null, kdv: v("#f_bk") ? tutarSayi(v("#f_bk")) : null, sonOdeme: so, odendi: so ? eski.odendi || 0 : 0, oto: 0, ...(so && eski.odendi && eski.odemeZ ? {odemeZ: eski.odemeZ} : {}), ...(eski.cuzdan ? {cuzdan: eski.cuzdan} : {}), ...(eski.kismi ? {kismi: eski.kismi.slice()} : {})};
    // firma adını vergi numarasına göre hatırla: aynı firmanın sonraki fişlerinde kendiliğinden gelir
    if (b.bilgi.vkn && /^\d{10}$/.test(b.bilgi.vkn) && b.bilgi.firma) {
      (D.firmalar = D.firmalar || {})[b.bilgi.vkn] = b.bilgi.firma;
      for (const o of D.belgeler) if (o.bilgi && o.bilgi.oto && o.bilgi.vkn === b.bilgi.vkn) o.bilgi.firma = b.bilgi.firma;   // kendiliğinden bulunanlar da düzelir
    }
    bilgiTemizle(b.bilgi); b.guncel = Date.now(); simdiKaydet(); sayfaKapat(); ciz(); if (don) { T.formDon = false; muhasebeSayfasi(); } tost("Fatura bilgisi kaydedildi."); },
  cuzdanaekle: () => { const b = belge(S.belge), x = b.bilgi; if (!x || x.toplam == null) return;
    if (x.cuzdan && !confirm("Bu fiş Tatlı Cüzdan'a daha önce gönderildi. Yeniden gönderilsin mi? (Cüzdan'da iki kez eklememeye dikkat et.)")) return;
    if (typeof Y.metinPaylas !== "function") return tost("Bu telefonda paylaşım açılamadı.");
    disariIsaretle(); yerel("metinPaylas", cuzdanMetni(x)); x.cuzdan = Date.now(); simdiKaydet(); ciz();
    tost("Paylaş menüsünden Tatlı Cüzdan'ı seç; harcama formu dolu açılır."); },
  odendi: () => { const b = belge(S.belge); odendiYap(b.bilgi, !b.bilgi.odendi); simdiKaydet(); ciz(); tost(b.bilgi.odendi ? "Ödendi olarak işaretlendi." : "Ödenmedi olarak işaretlendi."); },
  mver: () => { T.mver = !T.mver; muhasebeSayfasi(); }, muhasebeac: () => muhasebeSayfasi(),
  mverildi: () => verildiSor(mListe()),
  muhgecen: () => { T.donemOnce = T.donemOnce || T.donem || "buay"; T.mfirma = null; T.mgor = ""; T.donem = "gecenay"; T.mver = true; muhasebeSayfasi(); },
  muhsus: () => { D.ayar.muhGec = ayKimlik(new Date()); simdiKaydet(); ciz(); tost(AYLAR[+D.ayar.muhGec.slice(5) - 1] + " faturaları için artık hatırlatılmayacak."); },
  verildi: () => { const l = D.belgeler.filter(b => (T.verL || []).includes(b.id)); for (const b of l) b.verildi = Date.now(); T.verL = null; simdiKaydet(); ciz(); muhasebeSayfasi(); tost(l.length + " belge verildi olarak işaretlendi."); },
  verilmedi: () => { delete belge(S.belge).verildi; simdiKaydet(); ciz(); tost("İşaret kaldırıldı."); },
  mduzelt: d => { const b = belge(d.id); if (!b) return; bilgiFormu(b, true); $("#sayfa").scrollTop = 0; },
  mgorunum: d => { T.mgor = d.g; muhasebeSayfasi(); },
  bilgisil: () => { const don = T.formDon, b = belge(don ? T.formBelge : S.belge); if (don) setTimeout(muhasebeSayfasi, 0); const bi = b.bilgi, ve = b.verildi; b.bilgi = null; b.bilgiYok = 1; delete b.verildi; simdiKaydet(); sayfaKapat(); ciz();
    tost("Fatura bilgisi kaldırıldı.", () => { if (b.bilgi) return; b.bilgi = bi; delete b.bilgiYok; if (ve) b.verildi = ve; simdiKaydet(); ciz(); if (don && !$("#sayfa").hidden) muhasebeSayfasi(); }); },
  bilgibul: () => { const don = T.formDon, b = belge(don ? T.formBelge : S.belge); if (don) setTimeout(muhasebeSayfasi, 0); const eski = b.bilgi, yok = b.bilgiYok; b.bilgiYok = 0; b.bilgi = null; bilgiGuncelle(b, true); const buldu = !!b.bilgi;
    if (!buldu) { b.bilgi = eski || null; b.bilgiYok = yok; }        // bulunamadıysa elle yazılan bilgi durur
    else if (eski) { if (!b.bilgi.sonOdeme && eski.sonOdeme) b.bilgi.sonOdeme = eski.sonOdeme; if (eski.odendi && b.bilgi.sonOdeme) odendiYap(b.bilgi, true, eski.odemeZ || 0); if (eski.cuzdan) b.bilgi.cuzdan = eski.cuzdan; if (eski.kismi) kismiKoy(b.bilgi, eski.kismi); }
    simdiKaydet(); sayfaKapat(); ciz(); tost(buldu ? "Yazıdan yeniden bulundu." : "Yazıda tutar bulunamadı." + (eski ? " Yazılı bilgi değişmedi." : "")); },
  muhasebe: () => { if (T.donemOnce) { T.donem = T.donemOnce; T.donemOnce = ""; } T.mfirma = null; T.mver = false; muhasebeSayfasi(); }, mdonem: d => { T.donem = d.d; T.donemOnce = ""; muhasebeSayfasi(); },
  mkaydet: () => muhasebeYaz(false), mgonder: () => muhasebeYaz(true),
  asistandegis: () => { D.ayar.asistan = !asistanAcik(); simdiKaydet(); genelAyar(); },
  kilitdegis: () => { if (D.ayar.kilit) { D.ayar.kilit = false; simdiKaydet(); yerel("guvenli", false); genelAyar(); return tost("Uygulama kilidi kapandı."); }
    if (window.Yerel && !yerel("kilitVar")) return tost("Önce telefonun ayarlarından ekran kilidi (parmak izi ya da şifre) koymalısın.");
    S.kilitAcilacak = true; disariIsaretle(); if (window.Yerel) yerel("kilitSor"); else window.kilitSonuc(true, ""); },
  kilitac: () => { disariIsaretle(); yerel("kilitSor"); },
  kilitkapat: () => { if (yerel("kilitVar")) { disariIsaretle(); return yerel("kilitSor"); } D.ayar.kilit = false; simdiKaydet(); yerel("guvenli", false); const k = $("#kilit"); if (k) k.remove(); tost("Uygulama kilidi kapatıldı."); },
  yedekle: () => { sayfaKapat(); simdiKaydet(); sonra("Yedekleniyor…", () => { const r = yerel("yedekle"); if (!r) throw new Error("yedek yazılamadı (yer dolu olabilir)"); D.ayar.sonYedek = Date.now(); simdiKaydet(); ciz(); tost("Yedek İndirilenler › Tatlı Tarayıcı klasörüne kaydedildi: " + r); }); },
  yedekyukle: () => { sayfaKapat(); disariCik("yedekSec"); },
  apkkur: () => { simdiKaydet(); if (!yerel("apkKur")) tost("Kurulum açılamadı. İndirilenler'deki TatliTarayici-guncelleme dosyasına dokun."); },
};

document.addEventListener("click", ev => {
  if (ev.target.id === "perde") return sayfaKapat();
  const el = ev.target.closest("[data-a]");
  if (el && EYLEM[el.dataset.a]) { ev.preventDefault(); EYLEM[el.dataset.a](el.dataset); }
});
document.addEventListener("input", ev => {
  if (ev.target.id === "r_p" || ev.target.id === "r_k") { T.pk[ev.target.id === "r_p" ? "p" : "k"] = +ev.target.value; cancelAnimationFrame(T._raf); T._raf = requestAnimationFrame(onizlemeGoster); return; }
  if (ev.target.id === "bara") { S.belgeAra = ev.target.value; const p = ev.target.selectionStart; ciz(); const i = $("#bara"); if (i) { i.focus(); i.setSelectionRange(p, p); } return; }
  if (ev.target.id === "firmaara") { T.firmaAra = ev.target.value; const p = ev.target.selectionStart; firmalarSayfasi(); const i = $("#firmaara"); if (i) { i.focus(); i.setSelectionRange(p, p); } return; }
  if (ev.target.id === "ara") { S.ara = ev.target.value; const p = ev.target.selectionStart; ciz(); const i = $("#ara"); if (i) { i.focus(); i.setSelectionRange(p, p); } } });
window.addEventListener("resize", () => { if (!$("#tam").hidden && T.c) { if ($("#kat")) kirpmaCiz(); else if ($("#fsahne")) onizlemeGoster(); } });
document.addEventListener("visibilitychange", () => { if (document.hidden) akisDurdur(); else akisYenile(); });

// Android geri tuşu: true = burada ele alındı.
window.geri = () => {
  if (!$("#sayfa").hidden) { if ($("#paketl") || $("#f_pa")) { paketSayfasi(T.paket); return true; } if (T.osec) { EYLEM.osecbitir(); return true; } sayfaKapat(); return true; }
  if (!$("#tam").hidden) {
    if ($("#vid")) EYLEM.kamkapat(); else if ($("#rsahne")) EYLEM.rkapat(); else if ($("#imzac") || $("#isahne")) EYLEM.imzaiptal(); else if ($("#fsahne")) kirpmaCiz(); else EYLEM.taramaiptal();
    return true;
  }
  if (S.ekran === "belge" && S.sysec) { S.sysec = null; ciz(); return true; }
  if (S.ekran === "belge") { listeyeDon(); return true; }
  if (S.secim) { S.secim = null; ciz(); return true; }
  if (S.ara) { S.ara = ""; ciz(); return true; }
  if (S.suz) { S.suz = ""; ciz(); return true; }
  if (S.klasor) { S.klasor = ""; ciz(); return true; }
  return false;
};
document.addEventListener("change", ev => { if (ev.target.id === "o_gun") T.osecGun = ev.target.value; });
/** Yeni arayüz indi: hiçbir iş sürmüyorken (tarama, kayıt, PDF, açık pencere yok) sayfa yenilenir; yoksa sonra denenir. */
window.guncellemeHazir = () => { S.guncellemeBekliyor = true; guncellemeDene(); };
function guncellemeDene() {
  if (!S.guncellemeBekliyor || !$("#tam").hidden || !$("#sayfa").hidden || !$("#bekle").hidden || T.acik || S.secim || S.sysec || $("#kilit")) return;
  S.guncellemeBekliyor = false; simdiKaydet(); yerel("yenidenYukle");
}
window.hizliTara = () => { if ($("#tam").hidden) { sayfaKapat(); S.ekran = "liste"; ciz(); taramaBasla("canli"); } };
window.apkHazir = () => { if ($("#tam").hidden) ciz(); };

yukle();
bilgiGocu();
temaUygula();
yerel("gelenTemizle");
ciz();
if (D.ayar.kilit) { yerel("guvenli", true); if (window.Yerel) kilitGoster(); }
// Uygulama yazı okunurken kapandıysa okunmamış sayfalar kaldığı yerden sıraya girer (açılışı yavaşlatmasın diye biraz sonra).
setTimeout(() => { if (D.ayar.otoMetin) for (const b of D.belgeler) for (const s of b.sayfalar) if (!s.okundu) metinSirasi(b.id, s); }, 4000);
