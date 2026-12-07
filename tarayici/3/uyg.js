"use strict";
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
  jpg: (ad, l) => JSON.parse(l).length, kopyala: () => true, metinPaylas: () => {},
};
const yerel = (ad, ...a) => { try { return typeof Y[ad] === "function" ? Y[ad](...a) : undefined; } catch (x) { return undefined; } };
/** Tarayıcıda dosya seçici (yalnızca sınama ve masaüstü için). */
function webSec() {
  const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.multiple = true;
  i.onchange = async () => { const adlar = []; for (const [j, f] of [...i.files].entries()) { const d = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(f); }); const y = "gelen/w" + Date.now().toString(36) + "_" + j + ".jpg"; _bellek.set(y, d); adlar.push(y); } window.resimGeldi(JSON.stringify(adlar), ""); };
  i.click();
}

const VARSAYILAN_AYAR = {a4: true, filtre: "belge", kalite: "yuksek", otoMetin: true, sira: "yeni", toplu: false};
const KALITE = {yuksek: ["Yüksek", 2200, 90], orta: ["Orta", 1600, 80], kucuk: ["Küçük dosya", 1100, 65]};
let D = {belgeler: [], ayar: Object.assign({}, VARSAYILAN_AYAR), imza: ""};
const S = {ekran: "liste", belge: null, ara: ""};
const T = {kuyruk: [], acik: false, pk: {p: 0, k: 0}, parca: []};   // tarama akışı
const EYLEM_EK = {};
const _onizleme = new Map();                    // küçük resim önbelleği

function yukle() {
  try { const h = Y.yukle(); if (h) D = JSON.parse(h); } catch (x) {}
  D.belgeler = D.belgeler || []; D.ayar = Object.assign({}, VARSAYILAN_AYAR, D.ayar || {}); D.imza = D.imza || "";
}
let _kz = 0;
function kaydet() { clearTimeout(_kz); _kz = setTimeout(simdiKaydet, 100); }
function simdiKaydet() { clearTimeout(_kz); try { Y.kaydet(JSON.stringify(D)); } catch (x) {} }

const kimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const belge = id => D.belgeler.find(b => b.id === id);
const tarihYaz = z => { const d = new Date(z); return d.getDate() + " " + AYLAR[d.getMonth()] + " " + d.getFullYear(); };
const varsayilanAd = () => { const d = new Date(); return "Belge " + d.getDate() + " " + AYLAR[d.getMonth()].slice(0, 3) + " " + String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0"); };
const yeniBelge = () => { const b = {id: "b" + kimlik().replace(/[^a-z0-9]/g, ""), ad: varsayilanAd(), adOto: true, olusma: Date.now(), guncel: Date.now(), sayfalar: []}; D.belgeler.push(b); return b; };
/** Belgede aranan sözcük: adında ya da okunan yazısında. Dönen: null (yok) / "" (adında) / yazıdan kısa parça. */
function belgedeAra(b, ara) {
  if (!ara) return "";
  if (b.ad.toLocaleLowerCase("tr").includes(ara)) return "";
  for (const s of b.sayfalar) { const m = (s.metin || "").toLocaleLowerCase("tr"), i = m.indexOf(ara);
    if (i >= 0) { const p = (s.metin || "").slice(Math.max(0, i - 18), i + ara.length + 26).replace(/\s+/g, " "); return (i > 18 ? "…" : "") + p + "…"; } }
  return null;
}
function onizleme(y) { if (!_onizleme.has(y)) _onizleme.set(y, yerel("resimOku", y) || ""); return _onizleme.get(y); }
function resimYaz(y, d) { _onizleme.delete(y); return yerel("resimYaz", y, d); }

function tost(m) { const t = $("#tost"); t.textContent = m; t.hidden = false; clearTimeout(tost._z); tost._z = setTimeout(() => { t.hidden = true; }, Math.max(2600, m.length * 55)); }
const bekle = (acik, m) => { $("#bekle").hidden = !acik; if (m) $("#bekle span").textContent = m; };
/** Ağır işi ekran "İşleniyor" gösterdikten sonra çalıştırır. */
const sonra = (m, is) => { bekle(true, m || "İşleniyor…"); setTimeout(async () => { try { await is(); } catch (x) { tost("Bir hata oldu: " + (x && x.message || x)); } finally { bekle(false); } }, 40); };

// ------------------------------------------------------------------ ana ekranlar
function ciz() {
  $("#uyg").innerHTML = S.ekran === "belge" && belge(S.belge) ? belgeEkrani() : listeEkrani();
}

function listeEkrani() {
  const ara = S.ara.trim().toLocaleLowerCase("tr"), bul = new Map();
  for (const b of D.belgeler) { const r = belgedeAra(b, ara); if (r !== null) bul.set(b, r); }
  const l = [...bul.keys()].sort(D.ayar.sira === "ad" ? (a, b) => a.ad.localeCompare(b.ad, "tr") : (a, b) => b.guncel - a.guncel);
  const apk = yerel("apkBekleyen");
  return `<div class="ust"><div><small class="solgun">Belgelerin telefonda kalır</small><h1>Tatlı Tarayıcı</h1></div></div>
    ${apk ? `<div class="bilgi" data-a="apkkur" style="margin:0 0 14px"><b>Yeni sürüm hazır</b> · kurmak için dokun</div>` : ""}
    ${D.belgeler.length > 1 ? `<div class="ara-satir"><input class="ara" id="ara" placeholder="Ad ya da yazı içinde ara…" value="${e(S.ara)}"><button class="simge" data-a="sira" title="Sırala">${svg(D.ayar.sira === "ad" ? "harf" : "saat")}</button></div>` : ""}
    ${l.length ? `<div class="izgara">${l.map(b => `<div class="bk" data-a="ac" data-id="${b.id}"><div class="on" style="background-image:url('${b.sayfalar[0] ? onizleme(b.sayfalar[0].k) : ""}')"><em>${b.sayfalar.length} sayfa</em></div>
        <div class="ad"><b>${e(b.ad)}</b><small>${bul.get(b) ? `<mark>${e(bul.get(b))}</mark>` : tarihYaz(b.guncel)}</small></div></div>`).join("")}</div>`
      : D.belgeler.length ? `<div class="bos">Aramaya uyan belge yok.</div>`
      : `<div class="bos"><div class="ki">${svg("tara")}</div><b style="color:var(--yazi);font-size:18px">İlk belgeni tara</b><br>Faturayı, sözleşmeyi, irsaliyeyi düz bir yere koy ve fotoğrafını çek. Kenarları bulur, eğikliği düzeltir, gölgeyi temizler ve PDF yapar.</div>`}
    <div class="not" style="text-align:center;margin-top:26px">Tatlı Tarayıcı ${e(yerel("surum") || "")} · ${e(yerel("guncellemeDurumu") || "")}</div>
    <div class="alt-dugmeler"><button class="dugme" data-a="diger">${svg("arti")}Diğer</button><button class="dugme ana genis" data-a="kamera">${svg("kamera")}Belge tara</button></div>`;
}

/** Tarama yolları: canlı kamera, galeri, kimlik kartı, telefonun kendi kamerası. */
function taramaSecenek(hedef) {
  T.hedefSecim = hedef || null;
  sayfaAc(`<h3>${hedef ? "Sayfa ekle" : "Yeni tarama"}</h3>${secim("tkamera", "kamera", "Belge tara", "Kenarı canlı gösterir, sabit durunca kendisi çeker")}
    ${secim("tgaleri", "resim", "Galeriden seç", "Birden çok fotoğraf seçebilirsin")}
    ${hedef ? "" : secim("tkimlik", "kimlik", "Kimlik kartı", "Ön ve arka yüz tek A4 sayfada, gerçek boyutunda")}
    ${secim("tsistem", "tara", "Telefonun kamerasıyla", "En yüksek çözünürlük; kenarı sonra ayarlarsın")}`);
}

function metinDurum(b) {
  const n = b.sayfalar.length, ok = b.sayfalar.filter(s => s.okundu === 1).length, sirada = b.sayfalar.some(s => OCR.kuyruk.some(q => q.s === s));
  return sirada ? `Okunuyor ${ok}/${n}` : ok ? "Yazı" : "Yazıyı oku";
}

function belgeEkrani() {
  const b = belge(S.belge);
  return `<div class="baslik"><button class="simge" data-a="liste">${svg("sol")}</button><h1 data-a="adver">${e(b.ad)}</h1><button class="simge" data-a="belgemenu">${svg("nokta")}</button></div>
    <div class="solgun" style="margin:4px 2px 12px;font-size:14px">${b.sayfalar.length} sayfa · ${tarihYaz(b.guncel)} · ${D.ayar.a4 ? "A4" : "Fotoğraf boyutu"} · ${KALITE[D.ayar.kalite][0]}</div>
    <div class="arac-satir"><button class="cip" data-a="metin">${svg("yazi")}${metinDurum(b)}</button><button class="cip" data-a="jpgpaylas">${svg("resim")}JPG</button><button class="cip" data-a="belgemenu">${svg("ayar")}Ayarlar</button></div>
    <div class="sayfalar">${b.sayfalar.map((s, j) => `<div class="sy" data-a="sayfa" data-j="${j}" style="background-image:url('${onizleme(s.k)}')"><em>${j + 1}</em>${s.imzalar && s.imzalar.length ? `<i class="rozet">${svg("imza")}</i>` : ""}</div>`).join("")}
      <div class="sy ekle" data-a="sayfaekle">${svg("arti")}Sayfa ekle</div></div>
    <div class="alt-dugmeler"><button class="dugme" data-a="paylas">${svg("paylas")}Paylaş</button><button class="dugme ana genis" data-a="pdf">${svg("indir")}PDF olarak kaydet</button></div>`;
}

// ------------------------------------------------------------------ alt sayfa
function sayfaAc(h) { $("#sayfa").innerHTML = h; $("#sayfa").hidden = false; $("#perde").hidden = false; }
function sayfaKapat() { $("#sayfa").hidden = true; $("#perde").hidden = true; }
const secim = (a, ikon, ad, alt, ek) => `<button class="secim ${ek || ""}" data-a="${a}">${svg(ikon)}<span>${ad}${alt ? `<small>${alt}</small>` : ""}</span></button>`;

// ------------------------------------------------------------------ tarama akışı
/** Yeni tarama: hedef belge yoksa yeni belge açılır. */
function taramaBasla(kaynak, hedef, mod) {
  T.hedef = hedef || null; T.duzen = null; T.mod = mod || null; T.parca = []; T.toplam = 0; T.sonBelge = null; T.filtre = mod === "kimlik" ? "canli" : D.ayar.filtre;
  if (kaynak === "canli") canliKamera(mod === "kimlik" ? "Kimlik · ön yüz" : "", mod === "kimlik");
  else yerel(kaynak === "kamera" ? "kamera" : "galeri");
}

// Java (ya da tarayıcıdaki dosya seçici) hazırlanmış görsellerin yollarını verir.
window.resimGeldi = async (json, hata, pdfJson) => {
  let l = [], p = []; try { l = JSON.parse(json) || []; } catch (x) {} try { p = JSON.parse(pdfJson || "[]") || []; } catch (x) {}
  if (hata) tost(hata);
  if (p.length) await pdfAl(p);
  if (!l.length) return;
  T.kuyruk.push(...l); T.toplam = (T.acik ? T.toplam : 0) + l.length;
  if (!T.acik) siradaki();
};

function siradaki() {
  if (!T.kuyruk.length) { taramaBitti(); return; }
  const y = T.kuyruk.shift(); T.acik = true; T.gelen = y;
  sonra("Kenarlar aranıyor…", async () => {
    const d = yerel("resimOku", y); if (!d) throw new Error("görsel okunamadı");
    T.c = tuvaleCiz(await resimYukle(d), 2400); T.kose = kenarBul(T.c); T.otomatik = true;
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
        await sayfaYaz(b, null, null, tuvaleCiz(await resimYukle(d), 2400), "orijinal", {p: 0, k: 0}, null);
        yerel("resimSil", y);
      }
      if (!b.sayfalar.length) { D.belgeler = D.belgeler.filter(x => x !== b); continue; }
      T.sonBelge = b.id;
      tost(pd.kesik ? "PDF'in ilk 60 sayfası alındı." : pd.sayfalar.length + " sayfalık PDF alındı.");
    }
    simdiKaydet();
    if (T.sonBelge && !T.acik) { S.ekran = "belge"; S.belge = T.sonBelge; ciz(); }
  } catch (x) { tost("PDF alınamadı: " + (x && x.message || x)); }
  finally { bekle(false); }
}

function taramaBitti() {
  kameraKapat();
  T.acik = false; T.c = T.duz = null; T.mod = null; T.parca = []; $("#tam").hidden = true; $("#tam").innerHTML = "";
  if (T.sonBelge) { S.ekran = "belge"; S.belge = T.sonBelge; }
  ciz();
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
  if (!resimYaz(kayit.y, jpeg(son, 2200, .85)) || !resimYaz(kayit.k, jpeg(son, 420, .75)) || (asil && !resimYaz(kayit.o, jpeg(asil, 2400, .85)))) throw new Error("telefona yazılamadı (yer dolu olabilir)");
  if (yer != null) { const eski = b.sayfalar[yer]; for (const y of [eski.y, eski.k, eski.o]) if (y) yerel("resimSil", y); b.sayfalar[yer] = kayit; }
  else b.sayfalar.push(kayit);
  b.guncel = Date.now();
  if (D.ayar.otoMetin) metinSirasi(b.id, kayit);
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
    await sayfaYaz(b, T.c, T.kose, T.duz, T.filtre, T.pk, eski && T.yon === 0 ? eski.imzalar : null, T.duzen ? T.duzen.j : null);
    D.ayar.filtre = T.filtre;
    if (T.gelen) { yerel("resimSil", T.gelen); T.gelen = null; }
    simdiKaydet(); T.sonBelge = b.id;
    const duzen = T.duzen; T.duzen = null;
    if (eski && eski.imzalar && T.yon !== 0) tost("Sayfa döndürüldüğü için imza kaldırıldı; yeniden ekleyebilirsin.");
    if (T.kuyruk.length && !duzen) siradaki();
    else { taramaBitti(); tost(duzen ? "Sayfa güncellendi." : b.sayfalar.length === 1 ? "Belge kaydedildi." : b.sayfalar.length + ". sayfa eklendi."); }
  });
}

/** Kaydedilmiş bir sayfayı yeniden kırp ve filtrele (asıl fotoğraftan). */
function sayfaDuzenle(id, j) {
  const s = belge(id).sayfalar[j]; sayfaKapat();
  sonra("Açılıyor…", async () => {
    const d = yerel("resimOku", s.o || s.y); if (!d) throw new Error("asıl fotoğraf bulunamadı");
    T.c = tuvaleCiz(await resimYukle(d), 2400);
    T.kose = s.o && s.kose ? s.kose.map(([x, y]) => [x * T.c.width, y * T.c.height]) : [[0, 0], [T.c.width, 0], [T.c.width, T.c.height], [0, T.c.height]];
    T.filtre = s.filtre || D.ayar.filtre; T.pk = Object.assign({p: 0, k: 0}, s.pk); T.yon = 0; T.duzen = {id, j}; T.mod = null; T.acik = true; T.toplam = 1; T.kuyruk = []; T.gelen = null; T.otomatik = false;
    kirpmaCiz();
  });
}

// ------------------------------------------------------------------ PDF ve paylaşım
function pdfYap(paylas, sifre) {
  const b = belge(S.belge); if (!b || !b.sayfalar.length) return tost("Belgede sayfa yok.");
  sonra(sifre ? "Şifreli PDF hazırlanıyor…" : paylas ? "PDF hazırlanıyor…" : "PDF kaydediliyor…", () => {
    const q = KALITE[D.ayar.kalite] || KALITE.yuksek;
    const r = yerel("pdf", b.ad, JSON.stringify(b.sayfalar.map(s => s.m && s.m.length ? {y: s.y, m: s.m} : {y: s.y})), !!paylas, !!D.ayar.a4, q[1], q[2], sifre || "");
    if (!r) throw new Error("PDF yapılamadı");
    if (!paylas) tost((sifre ? "Şifreli PDF " : "") + "İndirilenler › Tatlı Tarayıcı klasörüne kaydedildi: " + r);
  });
}

// ------------------------------------------------------------------ yazı (OCR)
function metinSayfasi(j) {
  const b = belge(S.belge), l = j == null ? b.sayfalar : [b.sayfalar[j]], okunan = l.filter(s => s.okundu === 1);
  T.metinSayfa = j;
  if (!okunan.length) {
    const sirada = l.some(s => OCR.kuyruk.some(q => q.s === s));
    return sayfaAc(`<h3>Yazı</h3><div class="bilgi" style="margin-top:0">${sirada ? "<b>Yazı okunuyor…</b> Sayfa başına birkaç saniye sürer; bitince burada görünür." : "Bu " + (j == null ? "belgedeki" : "sayfadaki") + " yazı henüz okunmadı. Okuma telefonda yapılır, internete bir şey gönderilmez."}</div>
      ${sirada ? "" : `<div class="dugmeler"><button class="dugme ana genis" data-a="${j == null ? "metinoku" : "smetinoku"}">${svg("yazi")}Yazıyı oku</button></div>`}`);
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
OCR.dinleyen = q => {
  const b = belge(q.id);
  if (b && b.sayfalar[0] === q.s && (b.adOto || (b.adOto === undefined && /^Belge \d/.test(b.ad)))) {
    const ad = belgeAdiOner(q.s.metin); b.adOto = false;
    if (ad) { b.ad = ad; simdiKaydet(); if ($("#tam").hidden) tost("Belgenin adı: " + ad); }
  } if (S.ekran === "belge" && S.belge === q.id && $("#tam").hidden && $("#sayfa").hidden) ciz(); else if (S.ekran === "liste" && S.ara && $("#tam").hidden && $("#sayfa").hidden) ciz(); };

function jpgYap(paylas) {
  const b = belge(S.belge); sayfaKapat();
  sonra("Kaydediliyor…", () => { const n = yerel("jpg", b.ad, JSON.stringify(b.sayfalar.map(s => s.y)), !!paylas);
    if (!n) throw new Error("resimler kaydedilemedi"); if (!paylas) tost(n + " resim Resimler › Tatlı Tarayıcı klasörüne kaydedildi."); });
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
  T.imzaYer = {x: .55, y: .8, g: .3};
  $("#tam").hidden = false;
  $("#tam").innerHTML = `<div class="tust"><button class="simge" data-a="imzaiptal">${svg("sol")}</button><b>İmzayı yerleştir</b><button class="simge" data-a="imzaciz2" title="Yeniden çiz">${svg("kalem")}</button></div>
    <div class="sahne" id="isahne"><img id="isayfa" src="${yerel("resimOku", s.y)}"><img id="iimza" src="${D.imza}"></div>
    <div class="talt"><div class="ipucu">İmzayı parmağınla sürükle.</div><div class="kaydir"><label>Boyut<input type="range" id="r_imza" min="10" max="70" value="30"></label></div>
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
  sonra("İmza basılıyor…", async () => {
    const c = await imzaBas(tuvaleCiz(await resimYukle(yerel("resimOku", s.y)), 2400), [z], D.imza);
    if (!resimYaz(s.y, jpeg(c, 2200, .85)) || !resimYaz(s.k, jpeg(c, 420, .75))) throw new Error("kaydedilemedi");
    s.imzalar = (s.imzalar || []).concat([z]); b.guncel = Date.now(); simdiKaydet();
    $("#tam").hidden = true; $("#tam").innerHTML = ""; ciz(); tost("İmza eklendi.");
  });
}

// ------------------------------------------------------------------ eylemler
const EYLEM = {
  kamera: () => taramaBasla("canli"), galeri: () => taramaBasla("galeri"), diger: () => taramaSecenek(null),
  tkamera: () => { sayfaKapat(); taramaBasla("canli", T.hedefSecim); }, tgaleri: () => { sayfaKapat(); taramaBasla("galeri", T.hedefSecim); },
  tsistem: () => { sayfaKapat(); taramaBasla("kamera", T.hedefSecim); }, tkimlik: () => { sayfaKapat(); taramaBasla("canli", null, "kimlik"); },
  kamkapat: () => { if (K.cekilen.length && !confirm("Çekilen " + K.cekilen.length + " sayfa atılsın mı?")) return; K.cekilen = []; taramaBitti(); },
  cek: () => cek(false), kambitti: () => topluKaydet(),
  kamtoplu: () => { K.toplu = !K.toplu; D.ayar.toplu = K.toplu; kaydet(); document.querySelector('[data-a="kamtoplu"]').classList.toggle("secili", K.toplu); $(".tust b").textContent = K.toplu ? "Toplu tarama" : "Belge tara"; tost(K.toplu ? "Toplu: arka arkaya çek, bitince sağ alttaki sayıya dokun." : "Tek sayfa: çekince kenarı ayarlarsın."); },
  kamoto: () => { K.oto = !K.oto; document.querySelector('[data-a="kamoto"]').classList.toggle("secili", K.oto); },
  flas: async () => { K.flas = !K.flas; try { await K.akis.getVideoTracks()[0].applyConstraints({advanced: [{torch: K.flas}]}); } catch (x) { K.flas = false; } document.querySelector('[data-a="flas"]').classList.toggle("acik", K.flas); },
  sira: () => { D.ayar.sira = D.ayar.sira === "ad" ? "yeni" : "ad"; kaydet(); ciz(); tost(D.ayar.sira === "ad" ? "Ada göre sıralandı." : "En yeni üstte."); },
  metin: () => metinSayfasi(), metinoku: () => { const b = belge(S.belge); belgeyiOku(b, true); sayfaKapat(); ciz(); tost("Yazı okunuyor; bitince burada görünür."); },
  metinkopyala: () => { const m = $("#f_metin").value; if (yerel("kopyala", m) || (navigator.clipboard && navigator.clipboard.writeText(m))) tost("Yazı kopyalandı."); },
  metinpaylas: () => yerel("metinPaylas", $("#f_metin").value),
  metinkaydet: () => { metinKaydet(); sayfaKapat(); tost("Yazı kaydedildi."); },
  jpgpaylas: () => sayfaAc(`<h3>Resim olarak</h3>${secim("jpgkaydet", "indir", "Galeriye kaydet", "Resimler › Tatlı Tarayıcı klasörüne, her sayfa bir JPG")}${secim("jpgpay", "paylas", "Resim olarak paylaş", "WhatsApp'ta PDF yerine fotoğraf göndermek için")}`),
  jpgkaydet: () => jpgYap(false), jpgpay: () => jpgYap(true),
  kalite: () => { const l = Object.keys(KALITE); D.ayar.kalite = l[(l.indexOf(D.ayar.kalite) + 1) % l.length]; simdiKaydet(); EYLEM.belgemenu(); ciz(); },
  otometin: () => { D.ayar.otoMetin = !D.ayar.otoMetin; simdiKaydet(); EYLEM.belgemenu(); },
  birlestir: () => { const l = D.belgeler.filter(x => x.id !== S.belge); if (!l.length) return tost("Birleştirecek başka belge yok.");
    sayfaAc(`<h3>Hangi belgenin sayfaları eklensin?</h3><div class="not" style="margin:0 0 8px">Seçtiğin belgenin sayfaları bu belgenin sonuna eklenir, o belge listeden kalkar.</div>${l.sort((a, b) => b.guncel - a.guncel).map(x => `<button class="secim" data-a="birlestirsec" data-id="${x.id}">${svg("belge")}<span>${e(x.ad)}<small>${x.sayfalar.length} sayfa · ${tarihYaz(x.guncel)}</small></span></button>`).join("")}`); },
  birlestirsec: d => { const b = belge(S.belge), o = belge(d.id); b.sayfalar.push(...o.sayfalar); b.guncel = Date.now(); D.belgeler = D.belgeler.filter(x => x !== o); simdiKaydet(); sayfaKapat(); ciz(); tost(o.sayfalar.length + " sayfa eklendi."); },
  sbol: () => { const b = belge(S.belge), j = T.secili, s = b.sayfalar[j]; sayfaKapat();
    sonra("Bölünüyor…", async () => { const [sol, sag] = ikiyeBol(tuvaleCiz(await resimYukle(yerel("resimOku", s.y)), 2400));
      await sayfaYaz(b, null, null, sol, "orijinal", {p: 0, k: 0}, null, j);
      const k = await sayfaYaz(b, null, null, sag, "orijinal", {p: 0, k: 0}, null); b.sayfalar.splice(b.sayfalar.indexOf(k), 1); b.sayfalar.splice(j + 1, 0, k);
      simdiKaydet(); ciz(); tost("Sayfa ikiye bölündü."); }); },
  simza: () => { sayfaKapat(); T.imzaSayfa = T.secili; if (D.imza) imzaYerlestir(); else imzaCiz(); },
  imzayeni: () => { sayfaKapat(); T.imzaSayfa = null; imzaCiz(); },
  imzaciz2: () => imzaCiz(),
  imzatemizle: () => { const c = $("#imzac"); c.getContext("2d").clearRect(0, 0, c.width, c.height); },
  imzakaydet: () => { const d = imzaKirp($("#imzac")); if (!d) return tost("Önce imzanı çiz."); D.imza = d; simdiKaydet(); if (T.imzaSayfa != null) imzaYerlestir(); else { $("#tam").hidden = true; tost("İmza kaydedildi."); } },
  imzabas: () => imzaUygula(), imzaiptal: () => { $("#tam").hidden = true; $("#tam").innerHTML = ""; },
  ac: d => { S.ekran = "belge"; S.belge = d.id; ciz(); window.scrollTo(0, 0); },
  liste: () => { S.ekran = "liste"; ciz(); },
  sayfaekle: () => taramaSecenek(S.belge),
  taramaiptal: () => { if (T.duzen || confirm(T.kuyruk.length ? "Tarama iptal edilsin mi? Sıradaki " + T.kuyruk.length + " fotoğraf da atlanır." : "Bu fotoğraf atılsın mı?")) {
    if (T.gelen) yerel("resimSil", T.gelen); for (const y of T.kuyruk) yerel("resimSil", y); T.kuyruk = []; T.gelen = null; T.duzen = null; T.sonBelge = null; taramaBitti(); } },
  kosedegis: () => { T.otomatik = !T.otomatik; T.kose = T.otomatik ? kenarBul(T.c) : [[0, 0], [T.c.width, 0], [T.c.width, T.c.height], [0, T.c.height]]; kirpmaCiz(); },
  kdondur: () => { T.c = dondur(T.c); T.kose = T.otomatik ? kenarBul(T.c) : [[0, 0], [T.c.width, 0], [T.c.width, T.c.height], [0, T.c.height]]; kirpmaCiz(); },
  ileri: () => sonra("Düzeltiliyor…", () => { T.duz = duzelt(T.c, T.kose); T.yon = 0; T.filtre = T.filtre || (T.mod === "kimlik" ? "canli" : D.ayar.filtre); T.pk = T.duzen ? T.pk : {p: 0, k: 0}; filtreCiz(); }),
  geriKirp: () => kirpmaCiz(),
  filtre: d => { T.filtre = d.f; document.querySelectorAll(".cip").forEach(c => c.classList.toggle("secili", c.dataset.f === d.f)); onizlemeGoster(); },
  fdondur: () => { T.duz = dondur(T.duz); T.yon = (T.yon + 1) % 4; onizlemeGoster(); },
  sayfakaydet: () => sayfaKaydet(),
  pdf: () => pdfYap(false), paylas: () => pdfYap(true),
  sayfa: d => { const b = belge(S.belge), j = +d.j, s = b.sayfalar[j];
    sayfaAc(`<h3>${j + 1}. sayfa</h3><img src="${yerel("resimOku", s.y)}" style="width:100%;border-radius:14px;background:#fff;max-height:50vh;object-fit:contain">
      ${s.o ? secim("sduzen", "kirp", "Kenarları ve görünümü düzenle") : ""}${secim("simza", "imza", "İmza ekle", D.imza ? "Kayıtlı imzanı sayfaya yerleştir" : "Parmağınla bir kez çiz, hep kullan")}
      ${secim("smetin", "yazi", "Bu sayfanın yazısı")}${secim("sdondur", "dondur", "Döndür")}${secim("sbol", "kitap", "İkiye böl", "Kitap gibi iki sayfalık çekimi ayırır")}
      ${j > 0 ? secim("ssol", "sol", "Öne al") : ""}${j < b.sayfalar.length - 1 ? secim("ssag", "ileri", "Arkaya al") : ""}${secim("ssil", "sil", "Sayfayı sil", "", "tehlike")}`); T.secili = j; },
  sduzen: () => sayfaDuzenle(S.belge, T.secili),
  smetin: () => { sayfaKapat(); metinSayfasi(T.secili); },
  sdondur: () => { const b = belge(S.belge), s = b.sayfalar[T.secili]; sayfaKapat();
    sonra("Döndürülüyor…", async () => { const c = dondur(tuvaleCiz(await resimYukle(yerel("resimOku", s.y)), 2400)); resimYaz(s.y, jpeg(c, 2200, .85)); resimYaz(s.k, jpeg(c, 420, .75));
      if (s.o) yerel("resimSil", s.o); s.o = null; s.kose = null; s.imzalar = undefined; s.okundu = 0; s.m = null; b.guncel = Date.now(); if (D.ayar.otoMetin) metinSirasi(b.id, s); simdiKaydet(); ciz(); }); },
  ssol: () => { const l = belge(S.belge).sayfalar, j = T.secili; [l[j - 1], l[j]] = [l[j], l[j - 1]]; sayfaKapat(); simdiKaydet(); ciz(); },
  ssag: () => { const l = belge(S.belge).sayfalar, j = T.secili; [l[j + 1], l[j]] = [l[j], l[j + 1]]; sayfaKapat(); simdiKaydet(); ciz(); },
  ssil: () => { const b = belge(S.belge); if (!confirm((T.secili + 1) + ". sayfa silinsin mi?")) return;
    const s = b.sayfalar.splice(T.secili, 1)[0]; for (const y of [s.y, s.k, s.o]) if (y) yerel("resimSil", y); sayfaKapat();
    if (!b.sayfalar.length) { D.belgeler = D.belgeler.filter(x => x !== b); yerel("belgeSil", b.id); S.ekran = "liste"; tost("Son sayfa silindi; belge kaldırıldı."); }
    simdiKaydet(); ciz(); },
  belgemenu: () => sayfaAc(`<h3>${e(belge(S.belge).ad)}</h3>${secim("adver", "kalem", "Adını değiştir")}
    ${secim("a4", "belge", "PDF sayfa boyutu: " + (D.ayar.a4 ? "A4" : "Fotoğraf boyutu"), D.ayar.a4 ? "Her sayfa A4'e ortalanır; yazdırmaya uygun" : "Sayfa, taranan kâğıdın oranında olur")}
    ${secim("kalite", "indir", "PDF kalitesi: " + KALITE[D.ayar.kalite][0], D.ayar.kalite === "yuksek" ? "En net; dosya biraz büyük" : D.ayar.kalite === "orta" ? "E-posta ve WhatsApp için dengeli" : "En küçük dosya; yazılar yine okunur")}
    ${secim("otometin", "yazi", "Yazıyı kendiliğinden oku: " + (D.ayar.otoMetin ? "Açık" : "Kapalı"), "Taranan sayfadaki yazı okunur; belgeleri yazıya göre arayabilir, PDF'te arama yapabilirsin")}
    ${secim("sifreli", "kilit", "Şifreli PDF", "Açmak için şifre sorar (AES-128)")}${secim("birlestir", "arti", "Başka belgeyle birleştir")}${secim("imzayeni", "imza", D.imza ? "İmzamı yeniden çiz" : "İmzamı çiz")}
    ${secim("belgesil", "sil", "Belgeyi sil", "", "tehlike")}`),
  adver: () => { const b = belge(S.belge); sayfaAc(`<h3>Belgenin adı</h3><input type="text" id="f_ad" value="${e(b.ad)}" maxlength="60"><div class="not">PDF dosyasının adı da bu olur.</div><div class="dugmeler"><button class="dugme ana genis" data-a="adkaydet">Kaydet</button></div>`); setTimeout(() => { const i = $("#f_ad"); i.focus(); i.select(); }, 50); },
  adkaydet: () => { const v = $("#f_ad").value.trim(); if (!v) return tost("Bir ad yaz."); const b = belge(S.belge); b.ad = v; b.adOto = false; simdiKaydet(); sayfaKapat(); ciz(); },
  sifreli: () => sayfaAc(`<h3>Şifreli PDF</h3><label>Şifre</label><input type="password" id="f_s1" maxlength="32" autocomplete="off"><label>Şifre (tekrar)</label><input type="password" id="f_s2" maxlength="32" autocomplete="off">
    <div class="not">PDF'i açan herkes bu şifreyi girmeli. Şifre hiçbir yerde saklanmaz; unutursan dosya açılmaz (belge burada durur, yeniden yaparsın). Türkçe harf (ç, ğ, ı, ö, ş, ü) kullanma; bazı okuyucular açamıyor.</div>
    <div class="dugmeler"><button class="dugme" data-a="sifrekaydet">${svg("indir")}Kaydet</button><button class="dugme ana" data-a="sifrepaylas">${svg("paylas")}Paylaş</button></div>`),
  sifrekaydet: () => sifreliYap(false), sifrepaylas: () => sifreliYap(true),
  a4: () => { D.ayar.a4 = !D.ayar.a4; simdiKaydet(); sayfaKapat(); ciz(); tost(D.ayar.a4 ? "PDF sayfaları A4 olacak." : "PDF sayfaları fotoğraf boyutunda olacak."); },
  belgesil: () => { const b = belge(S.belge); if (!confirm(`"${b.ad}" ve ${b.sayfalar.length} sayfası silinsin mi? Geri alınamaz.\n(Daha önce kaydettiğin PDF dosyalarına dokunulmaz.)`)) return;
    for (const s of b.sayfalar) for (const y of [s.y, s.k, s.o]) if (y) yerel("resimSil", y);
    D.belgeler = D.belgeler.filter(x => x !== b); yerel("belgeSil", b.id); simdiKaydet(); sayfaKapat(); S.ekran = "liste"; ciz(); tost("Belge silindi."); },
  ...EYLEM_EK,
  apkkur: () => { simdiKaydet(); if (!yerel("apkKur")) tost("Kurulum açılamadı. İndirilenler'deki TatliTarayici-guncelleme dosyasına dokun."); },
};

document.addEventListener("click", ev => {
  if (ev.target.id === "perde") return sayfaKapat();
  const el = ev.target.closest("[data-a]");
  if (el && EYLEM[el.dataset.a]) { ev.preventDefault(); EYLEM[el.dataset.a](el.dataset); }
});
document.addEventListener("input", ev => {
  if (ev.target.id === "r_p" || ev.target.id === "r_k") { T.pk[ev.target.id === "r_p" ? "p" : "k"] = +ev.target.value; cancelAnimationFrame(T._raf); T._raf = requestAnimationFrame(onizlemeGoster); return; }
  if (ev.target.id === "ara") { S.ara = ev.target.value; const p = ev.target.selectionStart; ciz(); const i = $("#ara"); if (i) { i.focus(); i.setSelectionRange(p, p); } } });
window.addEventListener("resize", () => { if (!$("#tam").hidden && T.c) { if ($("#kat")) kirpmaCiz(); else if ($("#fsahne")) onizlemeGoster(); } });
document.addEventListener("visibilitychange", () => { if (document.hidden && K.akis && !K.cekilen.length) { taramaBitti(); } });

// Android geri tuşu: true = burada ele alındı.
window.geri = () => {
  if (!$("#sayfa").hidden) { sayfaKapat(); return true; }
  if (!$("#tam").hidden) {
    if ($("#vid")) EYLEM.kamkapat(); else if ($("#imzac") || $("#isahne")) EYLEM.imzaiptal(); else if ($("#fsahne")) kirpmaCiz(); else EYLEM.taramaiptal();
    return true;
  }
  if (S.ekran === "belge") { S.ekran = "liste"; ciz(); return true; }
  return false;
};
window.guncellemeHazir = () => { if ($("#tam").hidden && $("#sayfa").hidden) { simdiKaydet(); yerel("yenidenYukle"); } };
window.hizliTara = () => { if ($("#tam").hidden) { sayfaKapat(); S.ekran = "liste"; ciz(); taramaBasla("canli"); } };
window.apkHazir = () => { if ($("#tam").hidden) ciz(); };

yukle();
yerel("gelenTemizle");
ciz();
