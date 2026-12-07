"use strict";
/* Tatlı Tarayıcı — uygulama içi canlı kamera. Kâğıdın kenarı görüntü üzerinde canlı çizilir; kâğıt bir an
   sabit durunca kendiliğinden çeker. Toplu modda arka arkaya çekilir, sonunda hepsi kendiliğinden düzeltilir.
   Kamera açılamazsa telefonun kendi kamera uygulamasına geçilir. */

const K = {akis: null, video: null, zaman: 0, son: null, sabit: 0, bekle: 0, cekilen: [], oto: true, toplu: false, flas: false, baslik: ""};

const kameraVar = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

/** baslik: üstte yazacak (ör. "Kimlik · ön yüz"); tek: toplu mod kapalı. */
async function canliKamera(baslik, tek) {
  if (!kameraVar()) return yerel("kamera");
  K.baslik = baslik || ""; K.tek = !!tek; if (tek) K.toplu = false; else K.toplu = !!D.ayar.toplu;
  K.cekilen = []; K.son = null; K.sabit = 0; K.flas = false; K.kes = [];
  try {
    K.akis = await navigator.mediaDevices.getUserMedia({audio: false, video: {facingMode: {ideal: "environment"}, width: {ideal: 3840}, height: {ideal: 2160}}});
  } catch (x) {
    tost("Kamera açılamadı; telefonun kamerası açılıyor."); return yerel("kamera");
  }
  const iz = K.akis.getVideoTracks()[0];
  try { const y = iz.getCapabilities ? iz.getCapabilities() : {}; K.flasVar = !!y.torch; if ((y.focusMode || []).includes("continuous")) await iz.applyConstraints({advanced: [{focusMode: "continuous"}]}); } catch (x) {}
  kameraCiz();
  const v = $("#vid"); v.srcObject = K.akis; K.video = v;
  try { await v.play(); } catch (x) {}
  clearTimeout(K.zaman); K.zaman = setTimeout(izDongu, 300);
}

function kameraCiz() {
  $("#tam").hidden = false;
  $("#tam").innerHTML = `<div class="tust"><button class="simge" data-a="kamkapat">${svg("arti").replace("<svg", '<svg style="transform:rotate(45deg)"')}</button>
      <b>${e(K.baslik || (K.toplu ? "Toplu tarama" : "Belge tara"))}</b>
      <button class="simge ${K.flas ? "acik" : ""}" data-a="flas" ${K.flasVar ? "" : "hidden"}>${svg("simsek")}</button></div>
    <div class="sahne kam"><video id="vid" playsinline muted autoplay></video><svg id="kkat"></svg><div class="flash" hidden></div><div class="kipucu">Kâğıdı koyu bir zemine koy, tamamı görünsün</div></div>
    <div class="kalt">
      <button class="kucuk-on" data-a="kambitti" ${K.cekilen.length ? "" : "hidden"}><span></span><em>${K.cekilen.length}</em></button>
      <button class="deklansor" data-a="cek" aria-label="Çek"><i></i></button>
      <div class="kmod">${K.tek ? "" : `<button class="cip ${K.toplu ? "secili" : ""}" data-a="kamtoplu">Toplu</button>`}<button class="cip ${K.oto ? "secili" : ""}" data-a="kamoto">Oto çek</button></div>
    </div>`;
  kucukOnGuncelle();
}

function kucukOnGuncelle() {
  const b = $(".kucuk-on"); if (!b) return;
  b.hidden = !K.cekilen.length; b.querySelector("em").textContent = K.cekilen.length;
  const s = K.cekilen[K.cekilen.length - 1]; if (s) b.querySelector("span").style.backgroundImage = `url('${s.kucuk}')`;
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
  const k = Math.min(1, 400 / Math.max(v.videoWidth, v.videoHeight));
  _kucuk.width = Math.round(v.videoWidth * k); _kucuk.height = Math.round(v.videoHeight * k);
  _kucuk.getContext("2d").drawImage(v, 0, 0, _kucuk.width, _kucuk.height);
  const kose = kenarBul(_kucuk, true);
  const y = videoYeri(), kat = $("#kkat");
  if (!kose) { K.son = null; K.sabit = 0; kat.innerHTML = ""; return; }
  const n = kose.map(([x, yy]) => [x / _kucuk.width, yy / _kucuk.height]);
  const oyn = K.son ? Math.max(...n.map((p, j) => Math.hypot(p[0] - K.son[j][0], p[1] - K.son[j][1]))) : 1;
  K.sabit = oyn < .018 ? K.sabit + 1 : 0; K.son = n;
  // netlik: son karelerin en netine yakın olmadan kendiliğinden çekilmez (odak oturmadan çekmesin)
  const ks = keskinlik(_kucuk); K.kes = (K.kes || []).concat(ks).slice(-8); const net = ks >= Math.max(...K.kes) * .85;
  const gerek = Math.max(3, Math.round(1100 / Math.max(120, K.olcum || 200)));   // ~1,1 sn sabit durmalı
  const ilerleme = Math.min(1, K.sabit / gerek);
  kat.innerHTML = `<polygon class="${ilerleme >= 1 ? "tamam" : ""}" style="--i:${ilerleme}" points="${n.map(([a, b]) => (a * v.videoWidth * y.k + y.x) + "," + (b * v.videoHeight * y.k + y.y)).join(" ")}"/>`;
  if (K.oto && K.sabit >= gerek && net && Date.now() > K.bekle) cek(true);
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
  // bellekte tuval değil JPEG tutulur (uzun toplu taramada telefonun belleği dolmasın)
  K.cekilen.push({d: jpeg(c, 2400, .9), kose: K.son ? K.son.map(q => q.slice()) : null, kucuk: jpeg(c, 160, .6)}); kucukOnGuncelle();
  if (oto) tost(K.cekilen.length + ". sayfa çekildi. Sıradaki kâğıdı koy.");
}

function kameraKapat() {
  clearTimeout(K.zaman); K.zaman = 0;
  if (K.akis) for (const t of K.akis.getTracks()) try { t.stop(); } catch (x) {}
  K.akis = null; K.video = null;
}

/** Tek çekim: kırpma ekranına gider (köşeler bulunduysa hazır gelir). */
function kareyiAc(c, kose) {
  const b = tuvaleCiz(c, 2400), k = b.width / c.width;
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
      const c = tuvaleCiz(await resimYukle(q.d), 2400), kose = q.kose ? q.kose.map(([x, y]) => [x * c.width, y * c.height]) : kenarBul(c);
      await sayfaYaz(b, c, kose, duzelt(c, kose), D.ayar.filtre, {p: 0, k: 0}, null);
    }
    simdiKaydet(); T.sonBelge = b.id; taramaBitti();
    tost(l.length + " sayfa kaydedildi. Bir sayfaya dokunup kenarını değiştirebilirsin.");
  });
}
