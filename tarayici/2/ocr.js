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
  const w = await ocrHazirla(), im = await resimYukle(dataUrl), W = im.naturalWidth || im.width, H = im.naturalHeight || im.height;
  const r = await w.recognize(dataUrl, {}, {text: true, blocks: true});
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
