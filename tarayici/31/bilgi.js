"use strict";
/* Tatlı Tarayıcı — fatura/fiş bilgileri. Okunan yazıdan firma, tarih, belge no, vergi no, toplam ve KDV çıkarılır;
   muhasebe listesi (Excel'de açılan CSV) yapılır. Hepsi telefonda; kişi kimlik numarası (TCKN) alınmaz. */

/** "1.234,56" / "1234,56" / "1,234.56" / "1234.56" → sayı; olmazsa NaN. */
function tutarSayi(s) {
  s = String(s).replace(/[^\d.,]/g, "");
  if (!s) return NaN;
  const v = s.lastIndexOf(","), n = s.lastIndexOf(".");
  if (v > n) s = s.replace(/\./g, "").replace(",", ".");            // Türk biçimi
  else if (n > v && v >= 0) s = s.replace(/,/g, "");                  // 1,234.56
  else if (n >= 0 && v < 0 && s.length - n - 1 === 3) s = s.replace(/\./g, ""); // 1.234 / 12.000 (binlik); "12.5" ondalık kalır
  else if (n >= 0 && v < 0 && s.indexOf(".") !== n) s = s.slice(0, n).replace(/\./g, "") + s.slice(n);   // "1.234.56": yazı okuma virgülü nokta görmüş
  return parseFloat(s);
}
// Tutar: 1.234,56 · 1 234,56 · 1,234.56 · 1234,56. Başka bir sayının kuyruğu tutar sayılmaz.
const TUTAR_KALIP = /(?<![\d.,])(?:\d{1,3}(?:[.\s]\d{3})+|\d{1,3}(?:,\d{3})+(?=\.)|\d+)[.,]\d{2}(?!\d)/g;
const TUTAR_SIKI = /(?<![\d.,])(?:\d{1,3}(?:\.\d{3})+|\d{1,3}(?:,\d{3})+(?=\.)|\d+)[.,]\d{2}(?!\d)/g;      // boşluk binlik ayracı sayılmaz
const paraYaz = v => Number.isFinite(v) ? v.toLocaleString("tr-TR", {minimumFractionDigits: 2, maximumFractionDigits: 2}) + " ₺" : "";
/** Yüzde oranları ("%20", "% 10", "20%") tutar değildir: "KDV %20 150,00" satırında 20 ile 150,00 birleşip 20.150 olmasın. */
const yuzdesiz = s => s.replace(/(?<![\d.,])\d{1,2}(?:[.,]\d{1,2})?\s?%/g, " ").replace(/%\s?\d{1,2}(?:[.,]\d{1,2})?(?!\d)/g, " ");

/**
 * Satırdaki son tutar (fişlerde tutar satırın sonundadır; "*" ve "TL" işaretleri atlanır).
 * bosluklu: "1 250,00" gibi boşlukla ayrılmış binlik de tek tutar sayılır (toplam satırlarında); kalem satırlarında
 * "2 150,00" iki ayrı şeydir (2 adet, 150,00), o yüzden toplam aranırken kapalıdır.
 */
function satirTutari(satir, bosluklu) {
  let s = yuzdesiz(String(satir));
  if (bosluklu !== false) s = s.replace(/(?<![\d.,])(\d{1,3})\s+(?=\d{3}[.,]\d{2}(?!\d))/g, "$1");
  const l = (s.match(bosluklu === false ? TUTAR_SIKI : TUTAR_KALIP) || []).map(tutarSayi).filter(v => Number.isFinite(v) && v > 0);
  return l.length ? l[l.length - 1] : NaN;
}

const AY_ADI = ["ocak", "şubat", "mart", "nisan", "mayıs", "haziran", "temmuz", "ağustos", "eylül", "ekim", "kasım", "aralık"];
const gercekGun = (g, a, y) => { const d = new Date(y, a - 1, g); return d.getFullYear() === y && d.getMonth() === a - 1 && d.getDate() === g; };
/** Satırdaki ilk tarih → "gg.aa.yyyy"; yoksa "". 05.12.2026 · 5/12/2026 · 2026-12-05 · 5 Aralık 2026 · ("tarih" yazan satırda) 05.12.26. Olmayan gün (31.02) tarih sayılmaz. */
function satirTarihi(s) {
  const yaz = (g, a, y) => gercekGun(+g, +a, +y) ? String(+g).padStart(2, "0") + "." + String(+a).padStart(2, "0") + "." + y : "";
  let m = /(?<!\d)(\d{1,2})[.\/-](\d{1,2})[.\/-](20\d{2})(?!\d)/.exec(s); if (m) return yaz(m[1], m[2], m[3]);
  m = /(?<!\d)(20\d{2})-(\d{2})-(\d{2})(?!\d)/.exec(s); if (m) return yaz(m[3], m[2], m[1]);
  const k = s.toLocaleLowerCase("tr");
  m = new RegExp("(?<!\\d)(\\d{1,2})\\s+(" + AY_ADI.join("|") + ")\\s+(20\\d{2})(?!\\d)").exec(k); if (m) return yaz(m[1], AY_ADI.indexOf(m[2]) + 1, m[3]);
  if (/tar[iı]h/.test(k)) { m = /(?<![\d.\/-])(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2})(?![\d.\/-])/.exec(s); if (m) return yaz(m[1], m[2], "20" + m[3]); }
  return "";
}
/** Firma adının karşılaştırma hâli: büyük/küçük ve Türkçe harf farkı, noktalama, şirket türü (A.Ş., Ltd. Şti.) ve "ve" atılır; "Tic." ile "Ticaret" aynıdır. */
const FIRMA_ACIK = {tic: "ticaret", san: "sanayi", paz: "pazarlama", ith: "ithalat", ihr: "ihracat", ins: "insaat", tur: "turizm", tas: "tasimacilik", nak: "nakliyat", muh: "muhendislik", hiz: "hizmetleri", urn: "urunleri", mad: "madencilik", oto: "otomotiv"};
const FIRMA_AT = new Set(["ltd", "sti", "limited", "sirketi", "sirket", "anonim", "ve", "as"]);
function firmaNorm(s) {
  const d = String(s || "").toLocaleLowerCase("tr").replace(/[şŝ]/g, "s").replace(/ğ/g, "g").replace(/[üû]/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/[ıîİ]/g, "i").replace(/â/g, "a").replace(/i̇/g, "i");
  const l = d.replace(/(?<![a-z0-9])a\.?\s?s\.?(?![a-z0-9])/g, " ").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
  const t = l.filter((k, i) => i === 0 || !FIRMA_AT.has(k)).map((k, i) => i && FIRMA_ACIK[k] ? FIRMA_ACIK[k] : k);
  return (t.length ? t : l).join(" ");
}

/**
 * Yazıdan bilgiler. Dönen: {firma, tarih (gg.aa.yyyy), no, vkn, toplam, kdv} — bulunamayan alan boş/NaN.
 * Toplam önceliği: ödenecek > genel toplam / vergiler dahil > toplam tutar > toplam. Ara toplam, KDV toplamı, KDV hariç
 * (matrah, mal hizmet toplamı) toplam sayılmaz; hiçbiri yoksa en büyük tutar (verilen nakit ve para üstü hariç).
 */
function faturaBilgisi(metin) {
  const satirlar = (metin || "").split(/\n/).map(s => s.trim()).filter(Boolean), kk = s => s.toLocaleLowerCase("tr");
  const r = {firma: "", tarih: "", no: "", vkn: "", toplam: NaN, kdv: NaN, sonOdeme: ""};
  const ARA = /ara\s*toplam|toplam\s*kdv|topkdv|kdv\s*toplam|[iı]nd[iı]r[iı]m|[iı]skonto|matrah|mal\s*(?:ve\s*|\/\s*)?h[iı]zmet\s*toplam|(?:kdv|verg[iı](?:ler)?)\s*har[iı][çc]|kdv\W{0,2}s[iı]z|toplam\s*(?:adet|kalem|m[iı]ktar|[üu]r[üu]n)/;
  const oncelik = [/ödenecek|odenecek/, /genel\s*toplam|(?:verg[iı]ler|kdv)\s*dah[iı]l|kdv\W{0,2}l[iı]\s*toplam/, /toplam\s*tutar|tutar\s*toplam/, /^\W*toplam\b|\btoplam\s*[:*₺]|\btoplam\s*$|\btoplam\s+\d/];
  let enIyi = 99;
  for (let j = 0; j < satirlar.length; j++) {
    const s = kk(satirlar[j]);
    if (ARA.test(s)) continue;
    for (let o = 0; o < oncelik.length && o < enIyi; o++) if (oncelik[o].test(s)) {
      let v = satirTutari(satirlar[j]);
      if (!Number.isFinite(v) && satirlar[j + 1] && !ARA.test(kk(satirlar[j + 1]))) v = satirTutari(satirlar[j + 1]);    // tutar alt satırda olabilir
      if (Number.isFinite(v)) { r.toplam = v; enIyi = o; }
    }
  }
  if (!Number.isFinite(r.toplam)) { const l = satirlar.filter(s => !/nak[iı]t|para\s*[üu]st|ver[iı]len|al[ıi]nan|bak[iı]ye|puan|l[iı]m[iı]t/.test(kk(s))).map(s => satirTutari(s, false)).filter(Number.isFinite); if (l.length) r.toplam = Math.max(...l); }
  // KDV: "toplam KDV" satırı varsa o; yoksa oranlara göre ayrı yazılmış satırların toplamı (%1 + %10 + %20); yoksa ilk KDV satırı
  const kdvBul = kalip => { const l = []; for (const s of satirlar) { const k = kk(s); if (!kalip.test(k) || /dah[iı]l|har[iı][çc]|matrah/.test(k)) continue; const v = satirTutari(s); if (Number.isFinite(v)) l.push({v, o: (/%\s?(\d{1,2})|(\d{1,2})\s?%|\((\d{1,2})\)/.exec(k) || []).slice(1).find(Boolean) || ""}); }
    if (!l.length) return NaN; const oranli = l.filter(x => x.o), ayri = new Set(oranli.map(x => x.o));
    return oranli.length > 1 && ayri.size === oranli.length ? Math.round(oranli.reduce((t, x) => t + x.v, 0) * 100) / 100 : l[0].v; };
  for (const kalip of [/topkdv|toplam\s*kdv|kdv\s*toplam/, /hesaplanan\s*kdv|kdv\s*tutar/, /^\W*kdv\b/]) { const v = kdvBul(kalip); if (Number.isFinite(v) && (!Number.isFinite(r.toplam) || v < r.toplam)) { r.kdv = v; break; } }
  const ODEME = /son\s*ödeme|son\s*odeme|vade\s*tar[iı]h|son\s*öd\.|ödeme\s*tar[iı]h[iı]/;
  // son ödeme tarihi: o satırda ya da hemen altında
  for (let j = 0; j < satirlar.length && !r.sonOdeme; j++) if (ODEME.test(kk(satirlar[j]))) r.sonOdeme = satirTarihi(satirlar[j]) || satirTarihi(satirlar[j + 1] || "");
  // belge tarihi: son ödeme/vade satırı olmayan ilk tarih
  for (let j = 0; j < satirlar.length && !r.tarih; j++) { const k = kk(satirlar[j]); if (ODEME.test(k) || (j && ODEME.test(kk(satirlar[j - 1])) && !satirTarihi(satirlar[j - 1]))) continue; r.tarih = satirTarihi(satirlar[j]); }
  // Etiketler büyük harfle "VERGİ NO", "FİŞ NO" yazılır; JavaScript'te /i "İ" ile "i"yi eşlemez: İ→I, ı→i yapılıp aranır.
  const duz = (metin || "").replace(/İ/g, "I").replace(/ı/g, "i");
  const v = duz.match(/(?:v\.?\s*k\.?\s*n|vergi\s*(?:no|numarasi|kimlik\s*(?:no|numarasi)))\s*[:.]?\s*(\d{10})(?!\d)/i) || duz.match(/(?:\bv\.?\s?d\.?|vergi\s*dairesi)[^\n\d]{0,30}(\d{10})(?!\d)/i);
  if (v) r.vkn = v[1];
  // belge no: önce adı konmuş numara ("Fatura No", "Fiş No"…); yoksa düz "No" — ama adres ("Cad. No:12/A"), telefon, müşteri, vergi satırlarındaki değil
  const NO = "\\s*[:.]?\\s*([A-ZÇĞİÖŞÜ0-9][A-Z0-9\\-\\/]{2,20})";
  let no = duz.match(new RegExp("(?:fatura\\s*(?:no|numarasi)|fi[şs]\\s*no|belge\\s*(?:no|numarasi)|seri\\s*(?:ve\\s*)?sira\\s*no|makbuz\\s*no|irsaliye\\s*no|dekont\\s*no)" + NO, "i"));
  if (!no || !/\d/.test(no[1])) { no = null; for (const s of duz.split(/\n/)) { if (/cad|sok|sk\.|mah|bulvar|blv|\bkat\b|daire|\bd\s*:|tel|fax|faks|vergi|vkn|m[üu][şs]teri|abone|sicil|mersis|tesisat|hesap|kart|iban|kap[iı]|bina|plaka|terminal|[üu]ye|i[şs]yeri|onay|\bz\s*no|eku|sipari[şs]|masa|kasa/i.test(s)) continue; const x = s.match(new RegExp("\\bno" + NO, "i")); if (x && /\d/.test(x[1])) { no = x; break; } } }
  if (no && /\d/.test(no[1])) r.no = no[1];
  // firma: üstteki ilk anlamlı satır (belge türü, tarih, adres ve numara satırları atlanır). Yalnız tür kelimesi
  // içeren satır ("İSKİ SU FATURASI") tür kelimesi atılarak yedek aday olur.
  let yedek = "";
  for (const s of satirlar.slice(0, 7)) {
    if (satirTarihi(s)) continue;
    let k = kk(s), aday = s;
    if (/fatura|fi[şs]i?\b|makbuz|irsaliye|dekont/.test(k)) {
      aday = s.replace(/e-?ar[şs][ıi]v|faturas[ıi]|fatura|fi[şs]i|fi[şs]|makbuzu?|irsaliyesi|irsaliye|dekontu?/gi, " ").replace(/\s+/g, " ").trim(); k = kk(aday);
      if (!yedek && (k.match(/[a-zçğıöşü]/g) || []).length >= 3 && !/tarih|saat|\bno\b|vergi|toplam|tutar/.test(k)) yedek = aday;
      continue;
    }
    if (s.length < 3 || s.length > 60 || (k.match(/[a-zçğıöşü]/g) || []).length < 3) continue;
    if (/tarih|saat|no\b|v\.?d|vergi|tel|mah\.|cad\.|sok\.|sk\.|no:|www|http|toplam|tutar|kdv|ödeme|odeme|düzenle/.test(k)) continue;
    r.firma = s.replace(/[|_*]+/g, " ").replace(/\s+/g, " ").trim(); break;
  }
  if (!r.firma) r.firma = yedek;
  return r;
}

/**
 * e-Fatura / e-Arşiv faturanın üstündeki karekodun içeriği → {tarih, no, vkn, toplam, kdv}; fatura karekodu değilse null.
 * Karekod yazı okumadan çok daha güvenilirdir. Kişi kimlik numarası (11 hane) alınmaz; alıcının numarası hiç alınmaz.
 */
function qrFatura(metin) {
  let o; try { o = JSON.parse(String(metin || "").trim()); } catch (x) { return null; }
  if (!o || typeof o !== "object" || Array.isArray(o)) return null;
  const k = {}; for (const [a, v] of Object.entries(o)) if (v != null && typeof v !== "object") k[a.toLowerCase().replace(/\s+/g, "")] = String(v).trim();
  const sayi = v => v == null || v === "" ? NaN : /^\d+(\.\d+)?$/.test(v) ? parseFloat(v) : tutarSayi(v);
  const toplam = [k.odenecek, k.vergidahil, k.vergilerdahiltoplamtutar].map(sayi).find(Number.isFinite);
  if (!(k.no || k.ettn) || !Number.isFinite(toplam)) return null;
  const r = {tarih: "", no: /\d/.test(k.no || "") ? k.no.slice(0, 30) : "", vkn: /^\d{10}$/.test(k.vkntckn || "") ? k.vkntckn : "", toplam, kdv: NaN};
  r.tarih = satirTarihi(k.tarih || "");
  const kdv = Object.keys(k).filter(a => /^hesaplanankdv/.test(a)).map(a => sayi(k[a])).filter(Number.isFinite);
  if (kdv.length) r.kdv = Math.round(kdv.reduce((t, v) => t + v, 0) * 100) / 100;
  if (!(r.kdv < r.toplam)) r.kdv = NaN;
  return r;
}

/** Muhasebe listesi: Excel'in Türkçe ayarında doğrudan açılan CSV (noktalı virgül, UTF-8 BOM, virgüllü kuruş). */
function muhasebeCsv(belgeler) {
  // Excel formül saldırısına karşı (= + - @ ile başlayan metin formül sayılır): başına ' eklenir
  const h = v => { v = v == null ? "" : String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const sayi = v => Number.isFinite(v) ? v.toFixed(2).replace(".", ",") : "";
  const satir = [["Tarih", "Firma", "Belge No", "Vergi No", "Toplam", "KDV", "KDV hariç", "Son ödeme", "Ödendi", "Belge adı", "Sayfa", "Kalan borç"].join(";")];
  const acik = b => { const x = b.bilgi, ayni = o => o !== b && o.bilgi && ayniFatura(o.bilgi, x); return !!x.sonOdeme && !x.odendi && !D.belgeler.some(o => ayni(o) && o.bilgi.odendi) && !belgeler.slice(0, belgeler.indexOf(b)).some(ayni); };
  let top = 0, kdv = 0, borc = 0, haric = 0;      // kalan borç: iki kez taranmış faturada yalnız bir satıra yazılır
  for (const b of belgeler) {
    const x = b.bilgi || {}, kalan = !b.bilgi || x.toplam == null ? NaN : acik(b) ? borcu(x) : 0; borc += kalan || 0;
    if (Number.isFinite(x.toplam)) top += x.toplam; if (Number.isFinite(x.kdv)) kdv += x.kdv; if (Number.isFinite(x.toplam) && Number.isFinite(x.kdv)) haric += x.toplam - x.kdv;      // "KDV hariç" toplamı sütunun toplamıdır: KDV'si bilinmeyen belge girmez
    satir.push([x.tarih, x.firma, x.no, x.vkn, sayi(x.toplam), sayi(x.kdv), Number.isFinite(x.toplam) && Number.isFinite(x.kdv) ? sayi(x.toplam - x.kdv) : "", x.sonOdeme || "", x.sonOdeme ? (x.odendi ? "Evet" : kismiNot(x) ? "Kısmen" : "Hayır") : "", b.ad, b.sayfalar.length, x.sonOdeme ? sayi(kalan) : ""].map(h).join(";"));
  }
  satir.push(["", "TOPLAM", "", "", sayi(top), sayi(kdv), sayi(haric), "", "", "", "", sayi(borc)].join(";"));
  return "﻿" + satir.join("\r\n") + "\r\n";
}

/** "gg.aa.yyyy" → zaman damgası (sıralama ve ay süzgeci için); yoksa NaN. */
const tarihSayi = t => { const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(t || ""); return m ? new Date(+m[3], m[2] - 1, +m[1]).getTime() : NaN; };
