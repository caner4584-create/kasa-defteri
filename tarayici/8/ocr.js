"use strict";
/* Tatlı Tarayıcı — yazı tanıma (OCR). Tesseract (Türkçe + İngilizce) uygulamanın içinde, telefonda çalışır;
   hiçbir şey internete gönderilmez. Dosyalar ocr/ klasöründe (APK içinde). İlk kullanımda ~1 sn hazırlanır. */

const OCR = {w: null, hazirlik: null, kuyruk: [], calisiyor: false, dinleyen: null};

function ocrHazirla() {
  if (OCR.hazirlik) return OCR.hazirlik;
  const adres = y => new URL(y, location.href).href;
  OCR.hazirlik = new Promise((ok, hata) => {
    if (window.Tesseract) return ok();
    const s = document.createElement("script"); s.src = "ocr/tesseract.min.js";
    s.onload = ok; s.onerror = () => hata(new Error("yazı tanıma yüklenemedi")); document.head.appendChild(s);
  }).then(() => Tesseract.createWorker(["tur", "eng"], 1, {
    workerPath: adres("ocr/worker.min.js"), corePath: adres("ocr/tesseract-core-simd-lstm.wasm.js"),
    langPath: adres("ocr"), cacheMethod: "none", gzip: true, workerBlobURL: false,
  })).then(w => { OCR.w = w; return w; }).catch(x => { OCR.hazirlik = null; throw x; });
  return OCR.hazirlik;
}

/**
 * Görseldeki yazıyı okur. Dönen: {metin, m} — m: kelimeler [yazı, x, y, genişlik, yükseklik] (binde birim,
 * görsele göre); PDF'e görünmez yazı katmanı olarak eklenir, böylece PDF'te arama yapılabilir.
 */
async function yaziOku(dataUrl) {
  const w = await ocrHazirla(), im = await resimYukle(dataUrl);
  // Dar görsellerde (fiş) yazı birkaç piksel boyunda kalır; Tesseract büyütülmüş görüntüde çok daha iyi okur.
  const W0 = im.naturalWidth || im.width, H0 = im.naturalHeight || im.height, buyut = W0 < 1300 ? Math.min(2.5, 1500 / W0, 6000 / H0) : 1;
  let kaynak = dataUrl, W = W0, H = H0;
  if (buyut > 1.05) { const c = tuvaleCiz(im, Math.max(W0, H0) * buyut); kaynak = c; W = c.width; H = c.height; }
  const r = await w.recognize(kaynak, {}, {text: true, blocks: true});
  const m = [], b = r.data.blocks || [];
  for (const bl of b) for (const p of bl.paragraphs || []) for (const l of p.lines || []) for (const k of l.words || []) {
    const t = (k.text || "").trim(); if (!t || k.confidence < 25) continue;
    const q = k.bbox; m.push([t, Math.round(q.x0 / W * 1000), Math.round(q.y0 / H * 1000), Math.max(1, Math.round((q.x1 - q.x0) / W * 1000)), Math.max(1, Math.round((q.y1 - q.y0) / H * 1000))]);
  }
  const metin = (r.data.text || "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return {metin, m};
}

/** Sayfayı okuma sırasına ekler (arka planda, sırayla). */
function metinSirasi(belgeId, sayfa) {
  if (!OCR.kuyruk.some(q => q.s === sayfa)) OCR.kuyruk.push({id: belgeId, s: sayfa});
  if (!OCR.calisiyor) setTimeout(metinIsle, 300);
}

async function metinIsle() {
  if (OCR.calisiyor) return;
  OCR.calisiyor = true;
  try {
    while (OCR.kuyruk.length) {
      const q = OCR.kuyruk[0];
      try {
        const d = yerel("resimOku", q.s.y);
        if (d) { const r = await yaziOku(d); q.s.metin = r.metin; q.s.m = r.m; q.s.okundu = 1; }
        else q.s.okundu = -1;
      } catch (x) { q.s.okundu = -1; if (/yüklenemedi/.test(x && x.message)) { OCR.kuyruk.length = 0; break; } }
      OCR.kuyruk.shift();
      kaydet();
      if (OCR.dinleyen) try { OCR.dinleyen(q); } catch (x) {}
    }
  } finally { OCR.calisiyor = false; }
}

/** Belgenin okunmamış sayfalarını sıraya koyar; kaç sayfa eklendi. */
function belgeyiOku(b, zorla) {
  let n = 0;
  for (const s of b.sayfalar) if (zorla || !s.okundu) { if (zorla) s.okundu = 0; metinSirasi(b.id, s); n++; }
  return n;
}

/** Okunan yazıdan belge adı önerir: "Fatura 2026-1187", "Sözleşme 12.03.2026"… Tür bulunamazsa "". */
const BELGE_TURLERI = [[/e-?ar[sş]iv\s+fatura/, "e-Arşiv Fatura"], [/fatura/, "Fatura"], [/irsaliye/, "İrsaliye"], [/dekont/, "Dekont"],
  [/makbuz/, "Makbuz"], [/sözleşme|sozlesme/, "Sözleşme"], [/teklif/, "Teklif"], [/sipariş|siparis/, "Sipariş"], [/kira/, "Kira"],
  [/tutanak/, "Tutanak"], [/dilekçe|dilekce/, "Dilekçe"], [/bordro/, "Bordro"], [/garanti belgesi/, "Garanti Belgesi"],
  [/vekaletname/, "Vekaletname"], [/ekstre/, "Hesap Ekstresi"], [/taahhütname/, "Taahhütname"], [/(^|[^a-zçğıöşü])fi[şs](?![a-zçğıöşü])/, "Fiş"]];
function belgeAdiOner(metin) {
  const m = (metin || "").slice(0, 1500), k = m.toLocaleLowerCase("tr");
  let tur = "", yer = 1e9, uz = 0;
  for (const [r, ad] of BELGE_TURLERI) { const x = k.match(r); if (x && x.index < yer) { tur = ad; yer = x.index; uz = x[0].length; } }   // en baştaki tür
  if (!tur) return "";
  if (tur !== "Sözleşme" && /^\s*s[öo]zle[sş]me/.test(k.slice(yer + uz))) tur += " Sözleşmesi";            // "Kira Sözleşmesi"
  const no = m.match(/(?:\bno|numaras[ıi]|seri\s*no)\s*[:.]?\s*([A-Z0-9ÇĞİÖŞÜ]*\d[A-Z0-9\-\/]{1,20})/i);
  const t = m.match(/\b(\d{1,2})[.\/-](\d{1,2})[.\/-](20\d{2})\b/);
  if (tur === "Fiş" && t) return "Fiş " + t[1].padStart(2, "0") + "." + t[2].padStart(2, "0") + "." + t[3];   // fiş numarası anlamsız, tarih daha iyi
  return tur + (no ? " " + no[1] : t ? " " + t[1].padStart(2, "0") + "." + t[2].padStart(2, "0") + "." + t[3] : "");
}
