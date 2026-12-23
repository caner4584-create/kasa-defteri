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
  return parseFloat(s);
}
const TUTAR_KALIP = /(?:\d{1,3}(?:[.\s]\d{3})+|\d+)[.,]\d{2}(?!\d)/g;
const paraYaz = v => Number.isFinite(v) ? v.toLocaleString("tr-TR", {minimumFractionDigits: 2, maximumFractionDigits: 2}) + " ₺" : "";

/** Satırdaki son tutar (fişlerde tutar satırın sonundadır; "*" ve "TL" işaretleri atlanır). */
function satirTutari(satir) {
  const l = (satir.replace(/\s+(?=\d{3}[.,]\d{2}\b)/g, "").match(TUTAR_KALIP) || []).map(tutarSayi).filter(v => Number.isFinite(v) && v > 0);
  return l.length ? l[l.length - 1] : NaN;
}

/**
 * Yazıdan bilgiler. Dönen: {firma, tarih (gg.aa.yyyy), no, vkn, toplam, kdv} — bulunamayan alan boş/NaN.
 * Toplam önceliği: ödenecek > genel toplam > toplam tutar > toplam (ara toplam ve KDV toplamı hariç); yoksa en büyük tutar.
 */
function faturaBilgisi(metin) {
  const satirlar = (metin || "").split(/\n/).map(s => s.trim()).filter(Boolean), kk = s => s.toLocaleLowerCase("tr");
  const r = {firma: "", tarih: "", no: "", vkn: "", toplam: NaN, kdv: NaN, sonOdeme: ""};
  const oncelik = [/ödenecek|odenecek/, /genel\s*toplam/, /toplam\s*tutar|tutar\s*toplam/, /^\W*toplam\b|\btoplam\s*[:*₺]|\btoplam\s*$|\btoplam\s+\d/];
  let enIyi = 99;
  for (let j = 0; j < satirlar.length; j++) {
    const s = kk(satirlar[j]);
    if (/ara\s*toplam|toplam\s*kdv|topkdv|kdv\s*toplam|indirim|iskonto|matrah/.test(s)) continue;
    for (let o = 0; o < oncelik.length && o < enIyi; o++) if (oncelik[o].test(s)) {
      let v = satirTutari(satirlar[j]);
      if (!Number.isFinite(v) && satirlar[j + 1]) v = satirTutari(satirlar[j + 1]);    // tutar alt satırda olabilir
      if (Number.isFinite(v)) { r.toplam = v; enIyi = o; }
    }
  }
  if (!Number.isFinite(r.toplam)) { const l = satirlar.map(satirTutari).filter(Number.isFinite); if (l.length) r.toplam = Math.max(...l); }
  for (const s of satirlar) { const k = kk(s); if (/topkdv|toplam\s*kdv|kdv\s*toplam|hesaplanan\s*kdv|kdv\s*tutar/.test(k)) { const v = satirTutari(s); if (Number.isFinite(v)) { r.kdv = v; break; } } }
  if (!Number.isFinite(r.kdv)) for (const s of satirlar) if (/^\W*kdv\b/i.test(kk(s))) { const v = satirTutari(s); if (Number.isFinite(v) && (!Number.isFinite(r.toplam) || v < r.toplam)) { r.kdv = v; break; } }
  const TARIH = /\b(\d{1,2})[.\/-](\d{1,2})[.\/-](20\d{2})\b/, tYaz = t => t && +t[1] >= 1 && +t[1] <= 31 && +t[2] >= 1 && +t[2] <= 12 ? t[1].padStart(2, "0") + "." + t[2].padStart(2, "0") + "." + t[3] : "";
  const ODEME = /son\s*ödeme|son\s*odeme|vade\s*tarih|son\s*öd\.|ödeme\s*tarihi/;
  // son ödeme tarihi: o satırda ya da hemen altında
  for (let j = 0; j < satirlar.length && !r.sonOdeme; j++) if (ODEME.test(kk(satirlar[j]))) r.sonOdeme = tYaz(satirlar[j].match(TARIH)) || tYaz((satirlar[j + 1] || "").match(TARIH));
  // belge tarihi: son ödeme/vade satırı olmayan ilk tarih
  for (let j = 0; j < satirlar.length && !r.tarih; j++) { const k = kk(satirlar[j]); if (ODEME.test(k) || (j && ODEME.test(kk(satirlar[j - 1])) && !TARIH.test(satirlar[j - 1]))) continue; r.tarih = tYaz(satirlar[j].match(TARIH)); }
  const v = (metin || "").match(/(?:v\.?\s*k\.?\s*n|vergi\s*(?:no|numaras[ıi]|kimlik\s*no))\s*[:.]?\s*(\d{10})(?!\d)/i);
  if (v) r.vkn = v[1];
  const no = (metin || "").match(/(?:fatura\s*no|fi[şs]\s*no|belge\s*no|seri\s*(?:ve\s*)?s[ıi]ra\s*no|\bno)\s*[:.]?\s*([A-ZÇĞİÖŞÜ0-9][A-Z0-9\-\/]{2,20})/i);
  if (no && /\d/.test(no[1])) r.no = no[1];
  // firma: üstteki ilk anlamlı satır (belge türü, tarih, adres ve numara satırları atlanır). Yalnız tür kelimesi
  // içeren satır ("İSKİ SU FATURASI") tür kelimesi atılarak yedek aday olur.
  let yedek = "";
  for (const s of satirlar.slice(0, 7)) {
    if (TARIH.test(s)) continue;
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

/** Muhasebe listesi: Excel'in Türkçe ayarında doğrudan açılan CSV (noktalı virgül, UTF-8 BOM, virgüllü kuruş). */
function muhasebeCsv(belgeler) {
  // Excel formül saldırısına karşı (= + - @ ile başlayan metin formül sayılır): başına ' eklenir
  const h = v => { v = v == null ? "" : String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const sayi = v => Number.isFinite(v) ? v.toFixed(2).replace(".", ",") : "";
  const satir = [["Tarih", "Firma", "Belge No", "Vergi No", "Toplam", "KDV", "KDV hariç", "Son ödeme", "Ödendi", "Belge adı", "Sayfa", "Kalan borç"].join(";")];
  const acik = b => { const x = b.bilgi, ayni = o => o !== b && o.bilgi && ayniFatura(o.bilgi, x); return !!x.sonOdeme && !x.odendi && !D.belgeler.some(o => ayni(o) && o.bilgi.odendi) && !belgeler.slice(0, belgeler.indexOf(b)).some(ayni); };
  let top = 0, kdv = 0, borc = 0;      // kalan borç: iki kez taranmış faturada yalnız bir satıra yazılır
  for (const b of belgeler) {
    const x = b.bilgi || {}, kalan = !b.bilgi || x.toplam == null ? NaN : acik(b) ? borcu(x) : 0; borc += kalan || 0;
    if (Number.isFinite(x.toplam)) top += x.toplam; if (Number.isFinite(x.kdv)) kdv += x.kdv;
    satir.push([x.tarih, x.firma, x.no, x.vkn, sayi(x.toplam), sayi(x.kdv), Number.isFinite(x.toplam) && Number.isFinite(x.kdv) ? sayi(x.toplam - x.kdv) : "", x.sonOdeme || "", x.sonOdeme ? (x.odendi ? "Evet" : kismiNot(x) ? "Kısmen" : "Hayır") : "", b.ad, b.sayfalar.length, x.sonOdeme ? sayi(kalan) : ""].map(h).join(";"));
  }
  satir.push(["", "TOPLAM", "", "", sayi(top), sayi(kdv), sayi(top - kdv), "", "", "", "", sayi(borc)].join(";"));
  return "﻿" + satir.join("\r\n") + "\r\n";
}

/** "gg.aa.yyyy" → zaman damgası (sıralama ve ay süzgeci için); yoksa NaN. */
const tarihSayi = t => { const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(t || ""); return m ? new Date(+m[3], m[2] - 1, +m[1]).getTime() : NaN; };
