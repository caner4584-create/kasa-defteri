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
};
const yerel = (ad, ...a) => { try { return typeof Y[ad] === "function" ? Y[ad](...a) : undefined; } catch (x) { return undefined; } };
/** Tarayıcıda dosya seçici (yalnızca sınama ve masaüstü için). */
function webSec() {
  const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.multiple = true;
  i.onchange = async () => { const adlar = []; for (const [j, f] of [...i.files].entries()) { const d = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(f); }); const y = "gelen/w" + Date.now().toString(36) + "_" + j + ".jpg"; _bellek.set(y, d); adlar.push(y); } window.resimGeldi(JSON.stringify(adlar), ""); };
  i.click();
}

let D = {belgeler: [], ayar: {a4: true, filtre: "belge"}};
const S = {ekran: "liste", belge: null, ara: ""};
const T = {kuyruk: [], acik: false};             // tarama akışı
const _onizleme = new Map();                    // küçük resim önbelleği

function yukle() {
  try { const h = Y.yukle(); if (h) D = JSON.parse(h); } catch (x) {}
  D.belgeler = D.belgeler || []; D.ayar = Object.assign({a4: true, filtre: "belge"}, D.ayar || {});
}
let _kz = 0;
function kaydet() { clearTimeout(_kz); _kz = setTimeout(simdiKaydet, 100); }
function simdiKaydet() { clearTimeout(_kz); try { Y.kaydet(JSON.stringify(D)); } catch (x) {} }

const kimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const belge = id => D.belgeler.find(b => b.id === id);
const tarihYaz = z => { const d = new Date(z); return d.getDate() + " " + AYLAR[d.getMonth()] + " " + d.getFullYear(); };
const varsayilanAd = () => { const d = new Date(); return "Belge " + d.getDate() + " " + AYLAR[d.getMonth()].slice(0, 3) + " " + String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0"); };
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
  const ara = S.ara.toLocaleLowerCase("tr"), l = D.belgeler.filter(b => !ara || b.ad.toLocaleLowerCase("tr").includes(ara)).sort((a, b) => b.guncel - a.guncel);
  const apk = yerel("apkBekleyen");
  return `<div class="ust"><div><small class="solgun">Belgelerin telefonda kalır</small><h1>Tatlı Tarayıcı</h1></div></div>
    ${apk ? `<div class="bilgi" data-a="apkkur" style="margin:0 0 14px"><b>Yeni sürüm hazır</b> · kurmak için dokun</div>` : ""}
    ${D.belgeler.length > 4 ? `<input class="ara" id="ara" placeholder="Belge ara…" value="${e(S.ara)}">` : ""}
    ${l.length ? `<div class="izgara">${l.map(b => `<div class="bk" data-a="ac" data-id="${b.id}"><div class="on" style="background-image:url('${b.sayfalar[0] ? onizleme(b.sayfalar[0].k) : ""}')"><em>${b.sayfalar.length} sayfa</em></div>
        <div class="ad"><b>${e(b.ad)}</b><small>${tarihYaz(b.guncel)}</small></div></div>`).join("")}</div>`
      : D.belgeler.length ? `<div class="bos">Aramaya uyan belge yok.</div>`
      : `<div class="bos"><div class="ki">${svg("tara")}</div><b style="color:var(--yazi);font-size:18px">İlk belgeni tara</b><br>Faturayı, sözleşmeyi, irsaliyeyi düz bir yere koy ve fotoğrafını çek. Kenarları bulur, eğikliği düzeltir, gölgeyi temizler ve PDF yapar.</div>`}
    <div class="not" style="text-align:center;margin-top:26px">Tatlı Tarayıcı ${e(yerel("surum") || "")} · ${e(yerel("guncellemeDurumu") || "")}</div>
    <div class="alt-dugmeler"><button class="dugme" data-a="galeri">${svg("resim")}Galeriden</button><button class="dugme ana genis" data-a="kamera">${svg("kamera")}Belge tara</button></div>`;
}

function belgeEkrani() {
  const b = belge(S.belge);
  return `<div class="baslik"><button class="simge" data-a="liste">${svg("sol")}</button><h1 data-a="adver">${e(b.ad)}</h1><button class="simge" data-a="belgemenu">${svg("nokta")}</button></div>
    <div class="solgun" style="margin:4px 2px 16px;font-size:14px">${b.sayfalar.length} sayfa · ${tarihYaz(b.guncel)} · ${D.ayar.a4 ? "A4" : "Fotoğraf boyutu"}</div>
    <div class="sayfalar">${b.sayfalar.map((s, j) => `<div class="sy" data-a="sayfa" data-j="${j}" style="background-image:url('${onizleme(s.k)}')"><em>${j + 1}</em></div>`).join("")}
      <div class="sy ekle" data-a="sayfaekle">${svg("arti")}Sayfa ekle</div></div>
    <div class="alt-dugmeler"><button class="dugme" data-a="paylas">${svg("paylas")}Paylaş</button><button class="dugme ana genis" data-a="pdf">${svg("indir")}PDF olarak kaydet</button></div>`;
}

// ------------------------------------------------------------------ alt sayfa
function sayfaAc(h) { $("#sayfa").innerHTML = h; $("#sayfa").hidden = false; $("#perde").hidden = false; }
function sayfaKapat() { $("#sayfa").hidden = true; $("#perde").hidden = true; }
const secim = (a, ikon, ad, alt, ek) => `<button class="secim ${ek || ""}" data-a="${a}">${svg(ikon)}<span>${ad}${alt ? `<small>${alt}</small>` : ""}</span></button>`;

// ------------------------------------------------------------------ tarama akışı
/** Yeni tarama: hedef belge yoksa yeni belge açılır. */
function taramaBasla(kaynak, hedef) { T.hedef = hedef || null; T.duzen = null; yerel(kaynak === "kamera" ? "kamera" : "galeri"); }

// Java (ya da tarayıcıdaki dosya seçici) hazırlanmış görsellerin yollarını verir.
window.resimGeldi = (json, hata) => {
  let l = []; try { l = JSON.parse(json) || []; } catch (x) {}
  if (hata) tost(hata);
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

function taramaBitti() {
  T.acik = false; T.c = T.duz = null; $("#tam").hidden = true; $("#tam").innerHTML = "";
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
      <div class="satir2"><button class="dugme ana" data-a="sayfakaydet">${svg("tamam")}${T.duzen ? "Kaydet" : T.kuyruk.length ? "Kaydet, sıradakine geç" : "Kaydet"}</button></div></div>`;
  onizlemeGoster();
}

/** Filtre önizlemesi küçük kopya üzerinde (hızlı); kaydederken tam boyutta yeniden işlenir. */
function onizlemeGoster() {
  const s = $("#fsahne"); if (!s) return;
  const kucuk = tuvaleCiz(T.duz, 1100), f = filtrele(kucuk, T.filtre);
  const w = s.clientWidth - 32, h = s.clientHeight - 32, k = Math.min(w / f.width, h / f.height);
  Object.assign(f.style, {width: f.width * k + "px", height: f.height * k + "px", left: (s.clientWidth - f.width * k) / 2 + "px", top: (s.clientHeight - f.height * k) / 2 + "px", boxShadow: "0 10px 30px rgba(0,0,0,.6)"});
  s.innerHTML = ""; s.appendChild(f);
}

/** Sayfayı kaydeder: düz (filtreli) görüntü, küçük resim ve yeniden düzenleme için asıl fotoğraf. */
function sayfaKaydet() {
  sonra("Kaydediliyor…", async () => {
    let b = T.duzen ? belge(T.duzen.id) : T.hedef ? belge(T.hedef) : null;
    if (!b) { b = {id: "b" + kimlik().replace(/[^a-z0-9]/g, ""), ad: varsayilanAd(), olusma: Date.now(), guncel: Date.now(), sayfalar: []}; D.belgeler.push(b); T.hedef = b.id; }
    const son = filtrele(T.duz, T.filtre), n = "s" + kimlik().replace(/[^a-z0-9]/g, "");
    const kayit = {y: `belge/${b.id}/${n}.jpg`, k: `belge/${b.id}/${n}k.jpg`, o: `belge/${b.id}/${n}o.jpg`,
      kose: T.kose.map(([x, y]) => [x / T.c.width, y / T.c.height]), filtre: T.filtre, yon: T.yon};
    if (!resimYaz(kayit.y, jpeg(son, 2200, .85)) || !resimYaz(kayit.k, jpeg(son, 420, .75)) || !resimYaz(kayit.o, jpeg(T.c, 2400, .85))) throw new Error("telefona yazılamadı (yer dolu olabilir)");
    if (T.duzen) { const eski = b.sayfalar[T.duzen.j]; for (const y of [eski.y, eski.k, eski.o]) if (y) yerel("resimSil", y); b.sayfalar[T.duzen.j] = kayit; }
    else b.sayfalar.push(kayit);
    b.guncel = Date.now(); D.ayar.filtre = T.filtre;
    if (T.gelen) { yerel("resimSil", T.gelen); T.gelen = null; }
    simdiKaydet(); T.sonBelge = b.id;
    const duzen = T.duzen; T.duzen = null;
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
    T.filtre = s.filtre || D.ayar.filtre; T.yon = 0; T.duzen = {id, j}; T.acik = true; T.toplam = 1; T.kuyruk = []; T.gelen = null; T.otomatik = false;
    kirpmaCiz();
  });
}

// ------------------------------------------------------------------ PDF ve paylaşım
function pdfYap(paylas) {
  const b = belge(S.belge); if (!b || !b.sayfalar.length) return tost("Belgede sayfa yok.");
  sonra(paylas ? "PDF hazırlanıyor…" : "PDF kaydediliyor…", () => {
    const r = yerel("pdf", b.ad, JSON.stringify(b.sayfalar.map(s => s.y)), !!paylas, !!D.ayar.a4);
    if (!r) throw new Error("PDF yapılamadı");
    if (!paylas) tost("İndirilenler › Tatlı Tarayıcı klasörüne kaydedildi: " + r);
  });
}

// ------------------------------------------------------------------ eylemler
const EYLEM = {
  kamera: () => taramaBasla("kamera"), galeri: () => taramaBasla("galeri"),
  ac: d => { S.ekran = "belge"; S.belge = d.id; ciz(); window.scrollTo(0, 0); },
  liste: () => { S.ekran = "liste"; ciz(); },
  sayfaekle: () => sayfaAc(`<h3>Sayfa ekle</h3>${secim("ekkamera", "kamera", "Kamera ile tara")}${secim("ekgaleri", "resim", "Galeriden seç", "Birden çok fotoğraf seçebilirsin")}`),
  ekkamera: () => { sayfaKapat(); taramaBasla("kamera", S.belge); }, ekgaleri: () => { sayfaKapat(); taramaBasla("galeri", S.belge); },
  taramaiptal: () => { if (T.duzen || confirm(T.kuyruk.length ? "Tarama iptal edilsin mi? Sıradaki " + T.kuyruk.length + " fotoğraf da atlanır." : "Bu fotoğraf atılsın mı?")) {
    if (T.gelen) yerel("resimSil", T.gelen); for (const y of T.kuyruk) yerel("resimSil", y); T.kuyruk = []; T.gelen = null; T.duzen = null; T.sonBelge = null; taramaBitti(); } },
  kosedegis: () => { T.otomatik = !T.otomatik; T.kose = T.otomatik ? kenarBul(T.c) : [[0, 0], [T.c.width, 0], [T.c.width, T.c.height], [0, T.c.height]]; kirpmaCiz(); },
  kdondur: () => { T.c = dondur(T.c); T.kose = T.otomatik ? kenarBul(T.c) : [[0, 0], [T.c.width, 0], [T.c.width, T.c.height], [0, T.c.height]]; kirpmaCiz(); },
  ileri: () => sonra("Düzeltiliyor…", () => { T.duz = duzelt(T.c, T.kose); T.yon = 0; T.filtre = T.filtre || D.ayar.filtre; filtreCiz(); }),
  geriKirp: () => kirpmaCiz(),
  filtre: d => { T.filtre = d.f; document.querySelectorAll(".cip").forEach(c => c.classList.toggle("secili", c.dataset.f === d.f)); onizlemeGoster(); },
  fdondur: () => { T.duz = dondur(T.duz); T.yon = (T.yon + 1) % 4; onizlemeGoster(); },
  sayfakaydet: () => sayfaKaydet(),
  pdf: () => pdfYap(false), paylas: () => pdfYap(true),
  sayfa: d => { const b = belge(S.belge), j = +d.j, s = b.sayfalar[j];
    sayfaAc(`<h3>${j + 1}. sayfa</h3><img src="${yerel("resimOku", s.y)}" style="width:100%;border-radius:14px;background:#fff;max-height:50vh;object-fit:contain">
      ${secim("sduzen", "kirp", "Kenarları ve görünümü düzenle")}${secim("sdondur", "dondur", "Döndür")}
      ${j > 0 ? secim("ssol", "sol", "Öne al") : ""}${j < b.sayfalar.length - 1 ? secim("ssag", "ileri", "Arkaya al") : ""}${secim("ssil", "sil", "Sayfayı sil", "", "tehlike")}`); T.secili = j; },
  sduzen: () => sayfaDuzenle(S.belge, T.secili),
  sdondur: () => { const b = belge(S.belge), s = b.sayfalar[T.secili]; sayfaKapat();
    sonra("Döndürülüyor…", async () => { const c = dondur(tuvaleCiz(await resimYukle(yerel("resimOku", s.y)), 2400)); resimYaz(s.y, jpeg(c, 2200, .85)); resimYaz(s.k, jpeg(c, 420, .75)); s.o = null; s.kose = null; b.guncel = Date.now(); simdiKaydet(); ciz(); }); },
  ssol: () => { const l = belge(S.belge).sayfalar, j = T.secili; [l[j - 1], l[j]] = [l[j], l[j - 1]]; sayfaKapat(); simdiKaydet(); ciz(); },
  ssag: () => { const l = belge(S.belge).sayfalar, j = T.secili; [l[j + 1], l[j]] = [l[j], l[j + 1]]; sayfaKapat(); simdiKaydet(); ciz(); },
  ssil: () => { const b = belge(S.belge); if (!confirm((T.secili + 1) + ". sayfa silinsin mi?")) return;
    const s = b.sayfalar.splice(T.secili, 1)[0]; for (const y of [s.y, s.k, s.o]) if (y) yerel("resimSil", y); sayfaKapat();
    if (!b.sayfalar.length) { D.belgeler = D.belgeler.filter(x => x !== b); yerel("belgeSil", b.id); S.ekran = "liste"; tost("Son sayfa silindi; belge kaldırıldı."); }
    simdiKaydet(); ciz(); },
  belgemenu: () => sayfaAc(`<h3>${e(belge(S.belge).ad)}</h3>${secim("adver", "kalem", "Adını değiştir")}
    ${secim("a4", "belge", "PDF sayfa boyutu: " + (D.ayar.a4 ? "A4" : "Fotoğraf boyutu"), D.ayar.a4 ? "Her sayfa A4'e ortalanır; yazdırmaya uygun" : "Sayfa, taranan kâğıdın oranında olur")}
    ${secim("belgesil", "sil", "Belgeyi sil", "", "tehlike")}`),
  adver: () => { const b = belge(S.belge); sayfaAc(`<h3>Belgenin adı</h3><input type="text" id="f_ad" value="${e(b.ad)}" maxlength="60"><div class="not">PDF dosyasının adı da bu olur.</div><div class="dugmeler"><button class="dugme ana genis" data-a="adkaydet">Kaydet</button></div>`); setTimeout(() => { const i = $("#f_ad"); i.focus(); i.select(); }, 50); },
  adkaydet: () => { const v = $("#f_ad").value.trim(); if (!v) return tost("Bir ad yaz."); belge(S.belge).ad = v; simdiKaydet(); sayfaKapat(); ciz(); },
  a4: () => { D.ayar.a4 = !D.ayar.a4; simdiKaydet(); sayfaKapat(); ciz(); tost(D.ayar.a4 ? "PDF sayfaları A4 olacak." : "PDF sayfaları fotoğraf boyutunda olacak."); },
  belgesil: () => { const b = belge(S.belge); if (!confirm(`"${b.ad}" ve ${b.sayfalar.length} sayfası silinsin mi? Geri alınamaz.\n(Daha önce kaydettiğin PDF dosyalarına dokunulmaz.)`)) return;
    D.belgeler = D.belgeler.filter(x => x !== b); yerel("belgeSil", b.id); simdiKaydet(); sayfaKapat(); S.ekran = "liste"; ciz(); tost("Belge silindi."); },
  apkkur: () => { simdiKaydet(); if (!yerel("apkKur")) tost("Kurulum açılamadı. İndirilenler'deki TatliTarayici-guncelleme dosyasına dokun."); },
};

document.addEventListener("click", ev => {
  if (ev.target.id === "perde") return sayfaKapat();
  const el = ev.target.closest("[data-a]");
  if (el && EYLEM[el.dataset.a]) { ev.preventDefault(); EYLEM[el.dataset.a](el.dataset); }
});
document.addEventListener("input", ev => { if (ev.target.id === "ara") { S.ara = ev.target.value; const p = ev.target.selectionStart; ciz(); const i = $("#ara"); if (i) { i.focus(); i.setSelectionRange(p, p); } } });
window.addEventListener("resize", () => { if (!$("#tam").hidden && T.c) { if ($("#kat")) kirpmaCiz(); else if ($("#fsahne")) onizlemeGoster(); } });

// Android geri tuşu: true = burada ele alındı.
window.geri = () => {
  if (!$("#sayfa").hidden) { sayfaKapat(); return true; }
  if (!$("#tam").hidden) { if ($("#fsahne")) kirpmaCiz(); else EYLEM.taramaiptal(); return true; }
  if (S.ekran === "belge") { S.ekran = "liste"; ciz(); return true; }
  return false;
};
window.guncellemeHazir = () => { if ($("#tam").hidden && $("#sayfa").hidden) { simdiKaydet(); yerel("yenidenYukle"); } };
window.apkHazir = () => { if ($("#tam").hidden) ciz(); };

yukle();
yerel("gelenTemizle");
ciz();
