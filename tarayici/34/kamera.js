"use strict";
/* Tatlı Tarayıcı — uygulama içi canlı kamera. Kâğıdın kenarı görüntü üzerinde canlı çizilir; kâğıt bir an
   sabit durunca kendiliğinden çeker. Toplu modda arka arkaya çekilir, sonunda hepsi kendiliğinden düzeltilir.
   Kamera açılamazsa telefonun kendi kamera uygulamasına geçilir. */

const K = {akis: null, video: null, zaman: 0, son: null, sabit: 0, bekle: 0, cekilen: [], oto: true, toplu: false, flas: false, baslik: ""};

const kameraVar = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

/** baslik: üstte yazacak (ör. "Kimlik · ön yüz"); tek: toplu mod kapalı. */
async function canliKamera(baslik, tek, qr) {
  if (!kameraVar()) { if (qr) return tost("Bu telefonda kamera açılamadı."); return disariCik("kamera"); }
  K.args = [baslik, tek, qr];
  K.qr = !!qr; K.sonQr = ""; K.say = 0; if (qr) qrYukle().catch(() => {});
  K.baslik = baslik || ""; K.tek = !!tek || !!qr; if (K.tek) K.toplu = false; else K.toplu = !!D.ayar.toplu;
  K.cekilen = []; K.son = null; K.sabit = 0; K.flas = false; K.kes = [];
  if (!await akisAc()) {
    if (qr) return tost("Kamera açılamadı.");
    tost("Kamera açılamadı; telefonun kamerası açılıyor."); return disariCik("kamera");
  }
  kameraCiz(); akisBagla();
}

/** Kamera akışını açar (ekrana dokunmaz). Uygulama arka plana gidince kapatılır, dönünce akisYenile ile yeniden açılır. */
async function akisAc() {
  try { K.akis = await navigator.mediaDevices.getUserMedia({audio: false, video: {facingMode: {ideal: "environment"}, width: {ideal: 3840}, height: {ideal: 2160}}}); }
  catch (x) { return false; }
  const iz = K.akis.getVideoTracks()[0];
  try { const y = iz.getCapabilities ? iz.getCapabilities() : {}; K.flasVar = !!y.torch; if ((y.focusMode || []).includes("continuous")) await iz.applyConstraints({advanced: [{focusMode: "continuous"}]}); } catch (x) {}
  return true;
}
async function akisBagla() {
  const v = $("#vid"); if (!v || !K.akis) return; v.srcObject = K.akis; K.video = v;
  try { await v.play(); } catch (x) {}
  clearTimeout(K.zaman); K.zaman = setTimeout(izDongu, 300);
}
/** Arka plana gidince yalnız akış durur; çekilen sayfalar ve kimlik ön yüzü korunur. */
function akisDurdur() { clearTimeout(K.zaman); K.zaman = 0; if (K.akis) for (const t of K.akis.getTracks()) try { t.stop(); } catch (x) {} K.akis = null; K.video = null; }
async function akisYenile() { if (!$("#vid") || K.akis) return; if (await akisAc()) akisBagla(); else tost("Kamera yeniden açılamadı."); }

function kameraCiz() {
  $("#tam").hidden = false;
  $("#tam").innerHTML = `<div class="tust"><button class="simge" data-a="kamkapat">${svg("arti").replace("<svg", '<svg style="transform:rotate(45deg)"')}</button>
      <b>${e(K.baslik || (K.toplu ? "Toplu tarama" : "Belge tara"))}</b>
      <button class="simge ${K.flas ? "acik" : ""}" data-a="flas" ${K.flasVar ? "" : "hidden"}>${svg("simsek")}</button></div>
    <div class="sahne kam"><video id="vid" playsinline muted autoplay></video><svg id="kkat"></svg>${K.qr ? `<div class="qrcerceve"></div>` : ""}<div class="flash" hidden></div>
      <div class="qrbant" hidden></div><div class="kipucu">${K.qr ? "QR kodu çerçeveye getir" : "Kâğıdı koyu bir zemine koy, tamamı görünsün"}</div></div>
    ${K.qr ? `<div class="kalt"><span></span><span></span><span></span></div>` : `<div class="kalt">
      <button class="kucuk-on" data-a="kambitti" ${K.cekilen.length ? "" : "hidden"}><span></span><em>${K.cekilen.length}</em></button>
      <button class="deklansor" data-a="cek" aria-label="Çek"><i></i></button>
      <div class="kmod">${K.tek ? "" : `<button class="cip ${K.toplu ? "secili" : ""}" data-a="kamtoplu">Toplu</button>`}<button class="cip ${K.oto ? "secili" : ""}" data-a="kamoto">Oto çek</button>${K.tek ? "" : `<button class="cip" data-a="kamgeri" ${K.cekilen.length ? "" : "hidden"}>Sonuncuyu sil</button>`}</div>
    </div>`}`;
  kucukOnGuncelle();
}

function kucukOnGuncelle() {
  const b = $(".kucuk-on"); if (!b) return;
  b.hidden = !K.cekilen.length; b.querySelector("em").textContent = K.cekilen.length;
  const s = K.cekilen[K.cekilen.length - 1]; if (s) b.querySelector("span").style.backgroundImage = `url('${s.kucuk}')`;
  const g = document.querySelector('[data-a="kamgeri"]'); if (g) g.hidden = !K.cekilen.length;
}

/** Karenin küçük izi (12×12 gri, ortalaması çıkarılmış): aynı kâğıt hâlâ duruyor mu diye karşılaştırmak için. */
function kareIzi(c) {
  const t = kareIzi.t || (kareIzi.t = document.createElement("canvas")); t.width = t.height = 12;
  const x = t.getContext("2d"); x.drawImage(c, 0, 0, 12, 12); const d = x.getImageData(0, 0, 12, 12).data, g = new Float32Array(144); let o = 0;
  for (let i = 0; i < 144; i++) { g[i] = d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114; o += g[i]; }
  for (let i = 0; i < 144; i++) g[i] -= o / 144; return g;
}
/** Son çekilen kâğıt yerinde mi: köşeler aynı yerde ve görüntü neredeyse aynı. Toplu taramada aynı sayfa iki kez çekilmesin diye. */
function ayniKare(iz, kose, im) {
  if (!iz || !iz.kose || !kose) return false;
  if (Math.max(...kose.map((p, j) => Math.hypot(p[0] - iz.kose[j][0], p[1] - iz.kose[j][1]))) > .035) return false;
  let f = 0; for (let i = 0; i < 144; i++) f += Math.abs(im[i] - iz.im[i]); return f / 144 < 9;
}

/** Görüntü üzerinde videonun ekrandaki yeri (object-fit: contain). */
function videoYeri() {
  const v = K.video, s = v.parentElement, w = s.clientWidth, h = s.clientHeight, vw = v.videoWidth || 1, vh = v.videoHeight || 1, k = Math.min(w / vw, h / vh);
  return {k, x: (w - vw * k) / 2, y: (h - vh * k) / 2};
}

/** Kenar izleme döngüsü: yavaş telefonda kendini yavaşlatır (bir ölçüm bitmeden yenisi başlamaz). */
function izDongu() {
  if (!K.akis) return;
  const t0 = performance.now(); try { kenarIzle(); } catch (x) {}
  const ms = performance.now() - t0; K.olcum = Math.max(120, ms * 1.5); K.zaman = setTimeout(izDongu, Math.max(120, ms * 1.5));
}

const _kucuk = document.createElement("canvas");
function kenarIzle() {
  const v = K.video; if (!v || !v.videoWidth || $("#tam").hidden || !$("#kkat")) return;
  if (K.qr) return qrIzle(v);
  const k = Math.min(1, 400 / Math.max(v.videoWidth, v.videoHeight));
  _kucuk.width = Math.round(v.videoWidth * k); _kucuk.height = Math.round(v.videoHeight * k);
  _kucuk.getContext("2d").drawImage(v, 0, 0, _kucuk.width, _kucuk.height);
  const kose = kenarBul(_kucuk, true);
  const y = videoYeri(), kat = $("#kkat");
  if (!kose) { K.son = null; K.sabit = 0; K.cekIz = null; kat.innerHTML = ""; return; }       // kâğıt kalktı: sıradaki çekilebilir
  const n = kose.map(([x, yy]) => [x / _kucuk.width, yy / _kucuk.height]);
  const oyn = K.son ? Math.max(...n.map((p, j) => Math.hypot(p[0] - K.son[j][0], p[1] - K.son[j][1]))) : 1;
  K.sabit = oyn < .018 ? K.sabit + 1 : 0; K.son = n;
  // netlik: son karelerin en netine yakın olmadan kendiliğinden çekilmez (odak oturmadan çekmesin)
  const ks = keskinlik(_kucuk); K.kes = (K.kes || []).concat(ks).slice(-8); const net = ks >= Math.max(...K.kes) * .85;
  const gerek = Math.max(3, Math.round(1100 / Math.max(120, K.olcum || 200)));   // ~1,1 sn sabit durmalı
  const ilerleme = Math.min(1, K.sabit / gerek);
  kat.innerHTML = `<polygon class="${ilerleme >= 1 ? "tamam" : ""}" style="--i:${ilerleme}" points="${n.map(([a, b]) => (a * v.videoWidth * y.k + y.x) + "," + (b * v.videoHeight * y.k + y.y)).join(" ")}"/>`;
  if (K.oto && K.sabit >= gerek && net && Date.now() > K.bekle) {
    // toplu taramada kâğıt değişmeden yeniden çekilmez (yoksa yavaş davranınca aynı sayfa 3 saniyede bir çoğalır)
    const iz = kareIzi(_kucuk), ipucu = $(".kipucu");
    if (K.toplu && ayniKare(K.cekIz, n, iz)) { if (ipucu) ipucu.textContent = "Bu sayfa çekildi. Sıradaki kâğıdı koy ya da bitirmek için soldaki sayıya dokun."; return; }
    cek(true);
  }
}

/** Kareyi tam çözünürlükte yakalar. */
function cek(oto) {
  const v = K.video; if (!v || !v.videoWidth) return;
  K.bekle = Date.now() + 2200; K.sabit = 0;
  const c = tuval(v.videoWidth, v.videoHeight); c.getContext("2d").drawImage(v, 0, 0);
  const f = $(".flash"); if (f) { f.hidden = false; setTimeout(() => { f.hidden = true; }, 160); }
  try { navigator.vibrate && navigator.vibrate(30); } catch (x) {}
  const kose = K.son ? K.son.map(([x, y]) => [x * c.width, y * c.height]) : null;
  if (!K.toplu) { kameraKapat(); kareyiAc(c, kose); return; }
  K.cekIz = K.son ? {kose: K.son.map(q => q.slice()), im: kareIzi(c)} : null;
  // Kare telefona (geçici klasöre) yazılır, bellekte yalnız yolu ve küçük resmi durur: 50 sayfalık toplu taramada bellek dolmasın.
  // Yazılamazsa bellekte JPEG olarak tutulur.
  const d = jpeg(c, 4096, .9), y = "gelen/c" + kimlik().replace(/[^a-z0-9]/g, "") + ".jpg", yazildi = !!yerel("resimYaz", y, d);
  K.cekilen.push({y: yazildi ? y : "", d: yazildi ? "" : d, kose: K.son ? K.son.map(q => q.slice()) : null, kucuk: jpeg(c, 160, .6)}); kucukOnGuncelle();
  if (oto) tost(K.cekilen.length + ". sayfa çekildi. Sıradaki kâğıdı koy.");
}

// ------------------------------------------------------------------ QR kod
let _qrYukleme = null;
function qrYukle() {
  if (window.jsQR) return Promise.resolve();
  return _qrYukleme || (_qrYukleme = new Promise((ok, hata) => { const s = document.createElement("script"); s.src = "jsqr.js"; s.onload = ok; s.onerror = () => { _qrYukleme = null; hata(new Error("QR okuyucu yüklenemedi")); }; document.head.appendChild(s); }));
}
const _qrT = document.createElement("canvas");
function qrIzle(v) {
  if (!window.jsQR) return;
  const k = Math.min(1, 800 / Math.max(v.videoWidth, v.videoHeight)); _qrT.width = Math.round(v.videoWidth * k); _qrT.height = Math.round(v.videoHeight * k);
  const x = _qrT.getContext("2d", {willReadFrequently: true}); x.drawImage(v, 0, 0, _qrT.width, _qrT.height);
  // Not: jsQR 1.4'te "onlyInvert" çöküyor ve verilen seçenek varsayılanı kalıcı değiştiriyor; seçenek hep açıkça verilir.
  const r = jsQR(x.getImageData(0, 0, _qrT.width, _qrT.height).data, _qrT.width, _qrT.height, {inversionAttempts: K.say++ % 3 ? "dontInvert" : "attemptBoth"});
  if (r && r.data && r.data !== K.sonQr) { K.sonQr = r.data; qrGoster(r.data); try { navigator.vibrate && navigator.vibrate(40); } catch (x2) {} }
}

/** QR içeriğinin türü: bağlantı, Wi-Fi, telefon, e-posta ya da düz yazı. */
function qrCoz(m) {
  if (/^https?:\/\//i.test(m)) return {tur: "Bağlantı", ac: m};
  if (/^WIFI:/i.test(m)) { const al = k => { const x = m.match(new RegExp("[:;]" + k + ":((?:\\\\.|[^;])*)")); return x ? x[1].replace(/\\(.)/g, "$1") : ""; };
    return {tur: "Wi-Fi", ag: al("S"), sifre: al("P")}; }
  if (/^tel:/i.test(m)) return {tur: "Telefon", ac: m};
  if (/^mailto:/i.test(m)) return {tur: "E-posta", ac: m};
  if (/^(smsto|sms):/i.test(m)) return {tur: "SMS"};
  return {tur: "Yazı"};
}

function qrGoster(m) {
  const q = qrCoz(m), b = $(".qrbant"); if (!b) return;
  D.qrGecmis = [{m, z: Date.now()}].concat((D.qrGecmis || []).filter(x => x.m !== m)).slice(0, 30); kaydet();
  K.qrSon = m; K.qrSifre = q.sifre || "";
  b.hidden = false;
  b.innerHTML = `<small>${q.tur.toLocaleUpperCase("tr")}</small><div class="qm">${q.tur === "Wi-Fi" ? `Ağ: <b>${e(q.ag)}</b><br>Şifre: <b>${e(q.sifre || "(yok)")}</b>` : e(m)}</div>
    <div class="qd">${q.ac ? `<button class="ana" data-a="qrac" data-u="${e(q.ac)}">${q.tur === "Bağlantı" ? "Aç" : q.tur === "Telefon" ? "Ara" : "Yaz"}</button>` : ""}
      ${q.sifre ? `<button class="ana" data-a="qrsifre">Şifreyi kopyala</button>` : ""}<button data-a="qrkopyala">Kopyala</button><button data-a="qrkapat">Kapat</button></div>`;
}

function kameraKapat() {
  clearTimeout(K.zaman); K.zaman = 0;
  if (K.akis) for (const t of K.akis.getTracks()) try { t.stop(); } catch (x) {}
  K.akis = null; K.video = null;
}

/** Tek çekim: kırpma ekranına gider (köşeler bulunduysa hazır gelir). */
function kareyiAc(c, kose) {
  const b = tuvaleCiz(c, 4096), k = b.width / c.width;   // kameranın tam çözünürlüğü (uzun fişlerin yazısı için)
  T.c = b; T.kose = kose ? kose.map(([x, y]) => [x * k, y * k]) : kenarBul(b); T.otomatik = true;
  T.acik = true; T.gelen = null; T.toplam = T.toplam || 1;
  kirpmaCiz();
}

/** Toplu tarama bitti: her kare kendiliğinden düzeltilip son kullanılan görünümle kaydedilir. */
function topluKaydet() {
  const l = K.cekilen.splice(0); kameraKapat();
  if (!l.length) return taramaBitti();
  sonra("Sayfalar düzeltiliyor… 0 / " + l.length, async () => {
    let b = T.hedef ? belge(T.hedef) : null;
    if (!b) { b = yeniBelge(); T.hedef = b.id; }
    for (const [j, q] of l.entries()) {
      bekle(true, "Sayfalar düzeltiliyor… " + (j + 1) + " / " + l.length);
      await new Promise(ok => setTimeout(ok, 20));
      const veri = q.d || yerel("resimOku", q.y); if (!veri) continue;
      const c = tuvaleCiz(await resimYukle(veri), 4096), kose = q.kose ? q.kose.map(([x, y]) => [x * c.width, y * c.height]) : kenarBul(c);
      await sayfaYaz(b, c, kose, duzelt(c, kose), D.ayar.filtre, {p: 0, k: 0}, null);
      if (q.y) yerel("resimSil", q.y);
    }
    if (!b.sayfalar.length) { D.belgeler = D.belgeler.filter(x => x !== b); T.hedef = null; throw new Error("çekilen sayfalar okunamadı"); }
    simdiKaydet(); T.sonBelge = b.id; if (taramaBitti()) return;
    tost(l.length + " sayfa kaydedildi. Bir sayfaya dokunup kenarını değiştirebilirsin.");
  });
}
