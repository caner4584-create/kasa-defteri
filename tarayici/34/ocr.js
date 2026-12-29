"use strict";
/* Tatlı Tarayıcı — yazı tanıma (OCR). Tesseract (Türkçe + İngilizce) uygulamanın içinde, telefonda çalışır;
   hiçbir şey internete gönderilmez. Dosyalar ocr/ klasöründe (APK içinde). İlk kullanımda ~1 sn hazırlanır. */

const OCR = {w: null, hazirlik: null, kuyruk: [], calisiyor: false, dinleyen: null};

/*
 * Yükleme düzeni: motorun bütün dosyalarını ANA SAYFA indirir (Android'de sayfanın istekleri kesinlikle uygulamanın
 * kendi sunucusundan, Sunucu.java'dan gelir). Motor (Web Worker) ve çekirdeği blob adresinden açılır; dil verisi
 * IndexedDB'ye bir kez yazılır ve motor onu oradan okur. Böylece motorun kendi ağ isteğine hiç gerek kalmaz.
 */
const OCR_SURUM = "tess7-tur-eng-1", IDB = {ad: "keyval-store", depo: "keyval"};   // tesseract.js'in kullandığı idb-keyval düzeni
function idbAc() {
  return new Promise((ok, hata) => { const r = indexedDB.open(IDB.ad); r.onupgradeneeded = () => r.result.createObjectStore(IDB.depo);
    r.onsuccess = () => ok(r.result); r.onerror = () => hata(r.error || new Error("IndexedDB açılamadı")); });
}
async function idbIs(kip, is) {
  const db = await idbAc();
  try { return await new Promise((ok, hata) => { const t = db.transaction(IDB.depo, kip), q = is(t.objectStore(IDB.depo)); t.oncomplete = () => ok(q && q.result); t.onerror = () => hata(t.error); }); }
  finally { db.close(); }
}
const idbOku = k => idbIs("readonly", d => d.get(k)), idbYaz = (k, v) => idbIs("readwrite", d => d.put(v, k));
async function blobAdres(y, tur) { const r = await fetch(y + "?ana=1"); if (!r.ok) throw new Error(y + " yüklenemedi (" + r.status + ")"); return URL.createObjectURL(new Blob([await r.arrayBuffer()], {type: tur})); }

/** Dil verisi IndexedDB'de yoksa (ya da eski sürümse) ana sayfa indirip yazar. Dönen: önbellek kullanılabilir mi. */
async function dilVerisiHazirla(ilerleme) {
  try {
    if (await idbOku("tt-ocr-surum") === OCR_SURUM) return true;
    for (const d of ["tur", "eng"]) {
      ilerleme && ilerleme("Yazı okuma hazırlanıyor (" + d + ")…");
      const r = await fetch("ocr/" + d + ".traineddata.gz?ana=1"); if (!r.ok) throw new Error("dil verisi yüklenemedi");
      await idbYaz("./" + d + ".traineddata", new Uint8Array(await r.arrayBuffer()));
    }
    await idbYaz("tt-ocr-surum", OCR_SURUM);
    return true;
  } catch (x) { OCR.idbHata = String(x && x.message || x); return false; }
}

/** Motor WebAssembly SIMD ister (Chrome 91+). Boş dönerse bu cihazda çalışır, yoksa kullanıcıya gösterilecek açıklama döner. */
function ocrEngeli() {
  if (OCR.engel === undefined) {
    let v = false; try { v = WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11])); } catch (x) {}
    OCR.engel = v ? "" : "Yazı okuma için telefonundaki “Android System WebView” uygulaması eski. Play Store'dan güncelle, sonra yeniden dene.";
  }
  return OCR.engel;
}

function ocrHazirla() {
  if (ocrEngeli()) return Promise.reject(new Error(ocrEngeli()));
  if (OCR.hazirlik) return OCR.hazirlik;
  const adres = y => new URL(y, location.href).href;
  OCR.hazirlik = (async () => {
    if (!window.Tesseract) await new Promise((ok, hata) => { const s = document.createElement("script"); s.src = "ocr/tesseract.min.js";
      s.onload = ok; s.onerror = () => hata(new Error("yazı tanıma yüklenemedi")); document.head.appendChild(s); });
    const [isci, cekirdek, onbellek] = await Promise.all([blobAdres("ocr/worker.min.js", "application/javascript"),
      blobAdres("ocr/tesseract-core-simd-lstm.wasm.js", "application/javascript"), dilVerisiHazirla()]);
    OCR.yol = onbellek ? "önbellek" : "doğrudan";
    // "#cekirdek.js": tesseract yol ".js" ile bitmezse klasör sanıp dosya adı ekler; blob adresinde # sonrası yok sayılır.
    return Tesseract.createWorker(["tur", "eng"], 1, {workerPath: isci, corePath: cekirdek + "#cekirdek.js", langPath: adres("ocr"),
      cacheMethod: onbellek ? "readOnly" : "none", gzip: true, workerBlobURL: false});
  })().then(w => { OCR.w = w; return w; }).catch(x => { OCR.hazirlik = null; OCR.sonHata = String(x && x.message || x); throw new Error("yazı tanıma yüklenemedi: " + OCR.sonHata); });
  return OCR.hazirlik;
}

/**
 * Görseldeki yazıyı okur. Dönen: {metin, m} — m: kelimeler [yazı, x, y, genişlik, yükseklik] (binde birim,
 * görsele göre) ve emin olunmayanlarda 6. öge güven yüzdesi; PDF'e görünmez yazı katmanı olarak eklenir, böylece PDF'te arama yapılabilir.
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
    const q = k.bbox; m.push([t, Math.round(q.x0 / W * 1000), Math.round(q.y0 / H * 1000), Math.max(1, Math.round((q.x1 - q.x0) / W * 1000)), Math.max(1, Math.round((q.y1 - q.y0) / H * 1000)), ...(k.confidence < 75 ? [Math.round(k.confidence)] : [])]);
  }
  const metin = (r.data.text || "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return {metin, m};
}

/** Sayfayı okuma sırasına ekler (arka planda, sırayla). */
function metinSirasi(belgeId, sayfa) {
  // şu an okunmakta olan (kuyruk başı) sayfa yeniden istenirse yine eklenir: değişmiş görselin yazısı yeniden okunsun
  if (!OCR.kuyruk.some((q, i) => q.s === sayfa && !(i === 0 && OCR.calisiyor))) OCR.kuyruk.push({id: belgeId, s: sayfa});
  if (!OCR.calisiyor) setTimeout(metinIsle, 300);
}

async function metinIsle() {
  if (OCR.calisiyor) return;
  OCR.calisiyor = true;
  try {
    while (OCR.kuyruk.length) {
      const q = OCR.kuyruk[0], og = q.s.og || 0, y = q.s.y;
      try {
        const d = yerel("resimOku", y);
        if (d) { const r = await yaziOku(d);
          // okurken sayfa değiştiyse (döndürme, leke, imza) eski sonuç yazılmaz; yenisi zaten sırada
          if ((q.s.og || 0) === og && q.s.y === y) { q.s.metin = r.metin; q.s.m = r.m; q.s.okundu = 1; }
          else if (!OCR.kuyruk.slice(1).some(x => x.s === q.s)) OCR.kuyruk.push({id: q.id, s: q.s}); }
        else q.s.okundu = -1;
      } catch (x) {
        const ileti = String(x && x.message || x);
        // Motor açılamadıysa sayfanın suçu yok: "okunamadı" diye işaretlenmez, sonraki açılışta yeniden denenir.
        if (ocrEngeli() || /yüklenemedi/.test(ileti)) { OCR.kuyruk.length = 0; if (OCR.acilamadi) try { OCR.acilamadi(ileti); } catch (y) {} break; }
        q.s.okundu = -1;
      }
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
  // vergi, kimlik, müşteri, telefon numarası belge numarası değildir (dosya adına da yazılmasın)
  const noM = m.replace(/(?:vergi|vkn|t\.?\s?c\.?|kimlik|mersis|sicil|telefon|tel|m[üu][şs]teri|abone|tesisat|hesap|kart)[^\n\d:]{0,18}(?:no|numaras[ıi])\s*[:.]?\s*[\d ]+/gi, " ");
  const no = noM.match(/(?:\bno|numaras[ıi]|seri\s*no)\s*[:.]?\s*([A-Z0-9ÇĞİÖŞÜ]*\d[A-Z0-9\-\/]{1,20})/i);
  const t = m.match(/\b(\d{1,2})[.\/-](\d{1,2})[.\/-](20\d{2})\b/);
  if (tur === "Fiş" && t) return "Fiş " + t[1].padStart(2, "0") + "." + t[2].padStart(2, "0") + "." + t[3];   // fiş numarası anlamsız, tarih daha iyi
  return tur + (no ? " " + no[1] : t ? " " + t[1].padStart(2, "0") + "." + t[2].padStart(2, "0") + "." + t[3] : "");
}
