"use strict";
const ARAYUZ = 1;
const MANZARA = [["dag", "Dağlar"], ["deniz", "Deniz"], ["sehir", "Şehir"], ["kir", "Kır evi"]];
const HAVA = [["oto", "Şehrimin havası"], ["acik", "Hep açık"], ["parcali", "Hep parçalı bulutlu"], ["kapali", "Hep kapalı"], ["yagmur", "Hep yağmurlu"], ["saganak", "Hep sağanak"], ["kar", "Hep karlı"], ["sis", "Hep sisli"], ["firtina", "Hep fırtınalı"]];
const KAPAK = [["plak", "Dönen plak"], ["isik", "Renk ışıkları"], ["yakin", "Yavaş yaklaşma"]];
const FONT = [[0, "Düz"], [1, "İnce"], [2, "Dar"], [6, "Kalın"], [3, "Kitap"], [4, "Daktilo"], [5, "El yazısı"]];
const TUR = { saat: "Saat", foto: "Fotoğraf", geri: "Geri sayım", pil: "Pil" };
const OLCU = { genis: ["Geniş", 640, 300], kare: ["Kare", 380, 380], ince: ["İnce", 640, 150], uzun: ["Uzun", 320, 600] };
const PALET = ["#FFFFFF", "#F3EFE4", "#F2B035", "#F08A5D", "#E5533D", "#C2436B", "#E8A0B4", "#7A4E7E", "#5B4B8A", "#243B55", "#1F6FB2", "#2BB3A3", "#1B7A43", "#8BC48A", "#8A969E", "#5A4632", "#1F2A37", "#000000"];
const gelecek = () => { const s = new Date(); return (s.getFullYear() + 1) + "-01-01"; };
/** Yeni kutu için hazır başlangıçlar. */
const HAZIR = {
  saat: [{ zemin: "yok", golge: true, font: 1, o: "genis" }, { duzen: "dikey", zemin: "gecis", z1: "#243B55", z2: "#7A4E7E", vurgu: "#F2B035", font: 6, kose: 40, o: "kare" }, { font: 3, yazi: "#1F2A37", vurgu: "#8A5A3C", z1: "#F3EFE4", kose: 30, o: "genis" }, { hiza: "sol", font: 2, saydam: 45, z1: "#000000", vurgu: "#8BC48A", kose: 50, o: "genis" }],
  foto: [{ cerceve: "polaroid", font: 5, yazi: "#1F2A37", vurgu: "#FFFFFF", zemin: "yok", o: "kare" }, { cerceve: "daire", zemin: "yok", o: "kare" }, { cerceve: "ince", vurgu: "#F2B035", kose: 35, o: "genis" }, { cerceve: "yok", kose: 30, o: "genis" }],
  geri: [{ baslik: "Yılbaşı", heryil: true, zemin: "gecis", z1: "#0E6E8C", z2: "#2BB3A3", vurgu: "#FFFFFF", font: 6, o: "kare" }, { baslik: "Yılbaşı", heryil: true, stil: "halka", z1: "#2A2140", vurgu: "#E8A0B4", o: "kare" }, { baslik: "Yılbaşı", heryil: true, stil: "yaprak", z1: "#FFFFFF", yazi: "#1F2A37", vurgu: "#E5533D", font: 6, o: "kare" }],
  pil: [{ stil: "halka", o: "kare" }, { stil: "cubuk", z1: "#1D3B2A", vurgu: "#8BC48A", o: "genis" }, { stil: "sade", zemin: "yok", golge: true, font: 1, o: "kare" }]
};
const TASARIM = { t: "saat", ad: "", o: "genis", yazi: "#FFFFFF", vurgu: "#F2B035", zemin: "duz", z1: "#1F2A37", z2: "#5B4B8A", saydam: 0, kose: 30, font: 0, boy: 1, hiza: "orta", golge: false, duzen: "yatay", tarih: true, baslik: "", cerceve: "yok", foto: [], degis: "yok", gun: "", heryil: false, stil: "", tam: 365 };
const SEC = { zemin: ["yok", "duz", "gecis"], hiza: ["sol", "orta", "sag"], duzen: ["yatay", "dikey"], cerceve: ["yok", "ince", "polaroid", "daire"], degis: ["yok", "saat", "gun"], o: Object.keys(OLCU) };
const STIL = { geri: ["sade", "halka", "yaprak"], pil: ["halka", "cubuk", "sade"] };
const kimlik = () => "k" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
const tarihOlur = s => { if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; const d = new Date(s + "T00:00:00Z"); return !isNaN(d) && d.toISOString().slice(0, 10) === s && s >= "1900" && s < "2201"; };
/** Dosyadan ya da yedekten gelen tasarımı kullanılır hâle getirir. */
function duzTasarim(x) {
  const y = Object.assign({}, TASARIM), sa = (a, e, u) => { if (typeof x[a] === "number" && isFinite(x[a])) y[a] = Math.max(e, Math.min(u, x[a])); }; y.t = TUR[x.t] ? x.t : "saat"; y.i = /^[a-z0-9]{1,20}$/.test(x.i) ? x.i : kimlik();
  for (const a of ["yazi", "vurgu", "z1", "z2"]) if (/^#[0-9a-f]{6}$/i.test(x[a])) y[a] = x[a].toUpperCase(); for (const a in SEC) if (SEC[a].includes(x[a])) y[a] = x[a]; for (const a of ["golge", "tarih", "heryil"]) if (typeof x[a] === "boolean") y[a] = x[a];
  sa("saydam", 0, 100); sa("kose", 0, 100); sa("boy", .7, 1.4); sa("tam", 1, 3650); if (FONT.some(f => f[0] === x.font)) y.font = x.font; for (const a of ["ad", "baslik"]) if (typeof x[a] === "string") y[a] = x[a].slice(0, 60);
  y.gun = tarihOlur(String(x.gun)) ? x.gun : y.t === "geri" ? gelecek() : ""; y.stil = (STIL[y.t] || []).includes(x.stil) ? x.stil : (STIL[y.t] || [""])[0]; y.foto = Array.isArray(x.foto) ? x.foto.filter(f => typeof f === "string" && /^[a-z0-9]{1,30}$/.test(f)).slice(0, 24) : []; return y;
}
function duzelt() {
  const g = {}; K.kutu = K.kutu.filter(duzNesne).map(duzTasarim).filter(k => !g[k.i] && (g[k.i] = 1)).slice(0, 40);
  const d = K.duvar = Object.assign({}, U.varsayilan.duvar, K.duvar), v = U.varsayilan.duvar, sec = (l, x, y) => l.some(a => a[0] === x) ? x : y; d.sahne = Object.assign({}, v.sahne, duzNesne(d.sahne) ? d.sahne : null); d.kapak = Object.assign({}, v.kapak, duzNesne(d.kapak) ? d.kapak : null);
  if (d.tur !== "kapak") d.tur = "sahne"; if (![0, 1, 2].includes(d.akici)) d.akici = 1; if (![0, 10, 20, 30, 50].includes(d.azpil)) d.azpil = 20; d.sahne.manzara = sec(MANZARA, d.sahne.manzara, "dag"); d.sahne.hava = sec(HAVA, d.sahne.hava, "oto"); const il = ILLER.find(x => x[0] === d.sahne.sehir); ilKoy(il);
  d.kapak.tur = sec(KAPAK, d.kapak.tur, "plak"); d.kapak.yazi = d.kapak.yazi !== false; d.kapak.karart = typeof d.kapak.karart === "number" ? Math.max(0, Math.min(70, d.kapak.karart)) : 0; for (const a of ["ad", "alt"]) d.kapak[a] = String(d.kapak[a] == null ? "" : d.kapak[a]).slice(0, 80);
}
function ilKoy(il) { const s = K.duvar.sahne; s.sehir = il ? il[0] : ""; s.enlem = il ? il[1] : 39.9; s.boylam = il ? il[2] : 32.9; }

// ---- Android'e yazma ------------------------------------------------------------------------------------------
let duvarZ = 0, kutuZ = 0;
const duvarMetni = () => JSON.stringify(K.duvar), kutuMetni = () => JSON.stringify({ l: K.kutu });
function duvarYolla() { clearTimeout(duvarZ); duvarZ = 0; if (yerel("okuAd", "duvar") !== duvarMetni()) yerel("duvarYaz", duvarMetni()); }
function kutuYolla() { clearTimeout(kutuZ); kutuZ = 0; if (yerel("okuAd", "kutular") !== kutuMetni()) { yerel("kutuYaz", kutuMetni()); yerel("fotoTemizle", JSON.stringify([].concat(...K.kutu.map(k => k.foto)))); } }
function duvarDeg() { kaydet(); clearTimeout(duvarZ); duvarZ = setTimeout(duvarYolla, 350); }
function kutuDeg() { kaydet(); clearTimeout(kutuZ); kutuZ = setTimeout(kutuYolla, 350); }
const hemen = () => { if (duvarZ) duvarYolla(); if (kutuZ) kutuYolla(); };
window.arkaGitti = () => { hemen(); yazSimdi(); };

// ---- önizleme ----------------------------------------------------------------------------------------------------
/** Resim yüklenirken eskisi durur; art arda değişimde yalnız sonuncusu istenir. */
function resimKoy(el, u) { if (!el || !yerelVar("duvarYaz")) return; el.dataset.son = u; if (el.dataset.yuk) return; const git = () => { const h = el.dataset.son, r = new Image(); el.dataset.yuk = "1"; r.onload = r.onerror = v => { delete el.dataset.yuk; if (v.type === "load") { el.src = r.src; el.hidden = false; } if (el.dataset.son !== h && el.isConnected) git(); }; r.src = h; }; git(); }
const duvarU = () => `veri/duvar?g=360&y=720&dk=${S.dk == null ? -1 : S.dk}&s=${S.sur || 0}&d=${encodeURIComponent(JSON.stringify(Object.assign({}, K.duvar, { tur: S.dt })))}`;
const kutuU = (k, o, bol) => { const b = OLCU[o || k.o]; return `veri/kutu?g=${Math.round(b[1] / (bol || 1))}&y=${Math.round(b[2] / (bol || 1))}&d=${encodeURIComponent(JSON.stringify(k))}`; };
function onizle() { const e = $("#oniz"); if (e) resimKoy(e, e.dataset.k ? kutuU(kutu(e.dataset.k)) : S.dt === "video" ? `veri/kare?z=0&s=${S.sur || 0}` : duvarU()); for (const x of $$("img[data-u]")) if (x.dataset.son !== x.dataset.u) resimKoy(x, x.dataset.u); }

// ---- duvar kâğıdı ----------------------------------------------------------------------------------------------------
const durum = () => cozJ(yerel("duvarDurum"), {});
const kaydirma = (id, ad, v, e, u, yaz, ek, sin) => `<label class="kay2"><span>${kac(ad)}<output id="${id}_o">${kac(yaz(v))}</output></span><input type="range" id="${id}" class="${sin || ""}" min="${e}" max="${u}" value="${v}" ${ek || ""}></label>`;
const dkYaz = d => (d / 60 < 10 ? "0" : "") + Math.floor(d / 60) + "." + (d % 60 < 10 ? "0" : "") + d % 60;
const simdiDk = () => { const s = new Date(); return s.getHours() * 60 + s.getMinutes(); };
const yuzde = v => "%" + v;
function duvarS() {
  const d = durum(), k = K.duvar, sec = S.dt, kurulu = d.secili === (sec === "video" ? "video" : "cizim") && (sec === "video" || k.tur === sec), var_ = sec === "sahne" || (sec === "kapak" ? d.kapak : d.video);
  let y = ust("Duvar kâğıdı") + guncelKart() + bolme("dtur", [["sahne", "Manzara"], ["kapak", "Şarkı kapağı"], ["video", "Video"]], sec) + `<div class="tel"><img id="oniz" alt="Duvar kâğıdının önizlemesi" hidden>${var_ ? "" : `<div class="bosr">${sec === "kapak" ? "Bir şarkı dosyası ya da resim seç" : "Telefonundan bir video seç"}</div>`}</div>`;
  y += `<p class="drm">${kurulu ? "<b>Şu an duvar kâğıdın bu</b>" : ""}</p>`;
  if (var_ && !kurulu) y += `<button class="ana genis" data-a="dkur">${sec !== "video" && d.secili === "cizim" ? "Bunu kullan" : "Duvar kâğıdı yap"}</button>`;
  if (kurulu && d.hareket === false) y += `<p class="not">Pil tasarrufu için hareket şu an durdu.</p>`;
  if (sec === "sahne") y += `<h2 class="bs">Manzara</h2>${cipler("manzara", MANZARA, k.sahne.manzara)}<h2 class="bs">Hava</h2><div class="grp">${secim("d_hava", "Hava", "", HAVA, k.sahne.hava)}${secim("d_il", "Şehir", k.sahne.hava === "oto" ? havaAlt(d) : "Gün doğumu ve batımı için", [["", "Seç"]].concat(ILLER.map(x => [x[0], x[0]])), k.sahne.sehir)}</div>
    <h2 class="bs">Başka saatte nasıl görünür?</h2><div class="kart">${kaydirma("d_dk", "Saat", S.dk == null ? simdiDk() : S.dk, 0, 1439, dkYaz, 'step="10"')}<p class="not">Yalnız bu önizlemeyi değiştirir. Duvar kâğıdın hep gerçek saati izler.</p></div>`;
  else if (sec === "kapak") y += `<h2 class="bs">Resim</h2><div class="grp">${satir("sec", "nota", "Şarkı dosyasından al", "Kapağı, adı ve sanatçıyı dosyanın içinden okur", 'data-v="ses"')}${satir("sec", "resim", "Resim seç", "Kapak resmin ya da herhangi bir fotoğraf", 'data-v="kapak"')}</div>${d.kapak ? `<h2 class="bs">Hareket</h2>${cipler("ktur", KAPAK, k.kapak.tur)}<div class="kart">${kaydirma("d_karart", "Karartma", k.kapak.karart, 0, 70, yuzde)}${k.kapak.tur === "yakin" ? "" : `<div class="grp" style="padding:0">${anahtar("d_yazi", "Şarkı adını göster", "", k.kapak.yazi)}</div>${k.kapak.yazi ? alan("d_ad", "Şarkı", k.kapak.ad, 'maxlength="80"') + alan("d_alt", "Sanatçı", k.kapak.alt, 'maxlength="80"') : ""}`}</div>` : ""}`;
  else y += `<h2 class="bs">Video</h2><div class="grp">${satir("sec", "video", d.video ? "Başka video seç" : "Video seç", "En güzel yerini kesip sessiz ve döngülü oynatır", 'data-v="video"')}</div>${d.video ? videoNot() : ""}`;
  return y + `<div class="grp" style="margin-top:22px">${satir("sayfa", "pil", "Pil ve hareket", pilAlt(), 'data-v="pil"')}</div>`;
}
const pilAlt = () => ["Az pil harcar", "Dengeli", "Akıcı"][K.duvar.akici] + (K.duvar.azpil ? " · pil %" + K.duvar.azpil + " altında durur" : "");
const havaAlt = d => !K.duvar.sahne.sehir ? "Seçince havası gösterilir" : d.bakiyor || S.havaB ? "Havaya bakılıyor…" : d.hava ? d.hava + (d.derece != null ? ", " + d.derece + "°" : "") + " · " + saatYaz(d.havaZ) : "Hava alınamadı, açık gösteriliyor";
const sureYaz = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + s % 60; };
function videoNot() { if (S.vb === undefined || S.vbs !== S.sur) { S.vb = cozJ(yerel("videoBilgi"), null); S.vbs = S.sur; } const v = S.vb; return v ? `<p class="not">${sureYaz(v.sure)} uzunluğunda, ${v.g}×${v.y}.${Math.min(v.g, v.y) > 1100 ? " Çözünürlüğü yüksek: pili daha çok harcar. Mümkünse 1080p bir video seç." : ""}</p>` : ""; }
/** Seçilen videonun başlangıcı ve uzunluğu. */
function videoS() {
  const v = S.vs; if (!v) return ust("Videoyu kes") + bos("video", "Video seçilmedi", "Geri dönüp yeniden seç.");
  if (S.vi != null) return ust("Hazırlanıyor") + `<div class="kart"><p>Video hazırlanıyor. Bu ekran açık kalsın.</p><div class="ilerle"><div id="vil" style="width:${S.vi}%"></div></div><button class="iki genis" data-a="vdur">Vazgeç</button></div>`;
  const l = [10, 15, 30, 60].filter(s => s * 1000 < v.sure).map(s => [s, s + " saniye"]).concat(v.sure <= 120000 ? [[0, "Tamamı"]] : []); if (!l.some(x => x[0] === v.u)) v.u = l.length > 1 ? l[Math.min(1, l.length - 1)][0] : l[0][0]; const son = v.u ? Math.max(0, v.sure - v.u * 1000) : 0; v.b = Math.min(v.b, son);
  return ust("Videoyu kes") + `<img class="kare" id="vkare" data-u="veri/kare?yeni=1&z=${v.b}&n=${v.n}" alt="Başlangıç karesi"><h2 class="bs">Uzunluk</h2>${cipler("vuz", l, v.u)}${son > 0 ? `<div class="kart">${kaydirma("v_bas", "Başlangıç", Math.round(v.b / 100), 0, Math.round(son / 100), x => sureYaz(x * 100))}</div>` : ""}<p class="not">Ses alınmaz. Kısa video daha az yer tutar. Başlangıç birkaç saniye kayabilir. Asıl videon değişmez.</p><button class="ana genis" data-a="vkes">Bu parçayı kullan</button>`;
}
const pilS = () => ust("Pil ve hareket") + `<h2 class="bs">Hareketin akıcılığı</h2><div class="grp">${secim("d_akici", "Akıcılık", "Manzara ve kapak için", [[0, "Az pil harcar"], [1, "Dengeli"], [2, "Akıcı"]], K.duvar.akici)}</div><h2 class="bs">Pil azalınca</h2><div class="grp">${secim("d_azpil", "Hareketi durdur", "Şarjdayken durmaz", [[0, "Durdurma"], [10, "%10 altında"], [20, "%20 altında"], [30, "%30 altında"], [50, "%50 altında"]], K.duvar.azpil)}</div>
  <div class="kart"><ul class="mad"><li>Ekran kapalıyken ya da başka uygulama açıkken hiçbir şey çizilmez.</li><li>Telefonun pil tasarrufu açılınca hareket durur, sade bir kare kalır.</li><li>En az pili manzara harcar. Video, çözünürlüğü yükseldikçe daha çok harcar.</li></ul></div>`;

// ---- kutular -----------------------------------------------------------------------------------------------------------
const kutu = i => K.kutu.find(k => k.i === i);
const kutuAd = k => k.ad || (k.t === "geri" || k.t === "foto") && k.baslik || TUR[k.t];
/** Kalan gün; Java'daki Geri.kalan ile aynı kural. */
function kalan(g, yil, s) { if (!tarihOlur(g)) return null; s = s || new Date(); const n = (y, a, d) => Math.floor(Date.UTC(y, a - 1, d) / GUN), [y, a, d] = g.split("-").map(Number), b = n(s.getFullYear(), s.getMonth() + 1, s.getDate()); if (!yil) return n(y, a, d) - b; const k = n(s.getFullYear(), a, d) - b; return k < 0 ? n(s.getFullYear() + 1, a, d) - b : k; }
const kartR = (a, k, ad, alt, ek) => `<button class="kk" data-a="${a}" ${ek}><div class="res"><img data-u="${kac(kutuU(k, null, 2))}" alt="" hidden></div><span><b>${kac(ad)}</b><small>${kac(alt)}</small></span></button>`;
function kutuS() {
  const l = cozJ(yerel("kutuDurum"), []), say = i => l.filter(x => x.d === i).length;
  return ust("Kutular", yuv("yenik", "arti", "Yeni kutu")) + guncelKart() + (K.kutu.length ? `<div class="kliste">${K.kutu.map(k => kartR("kac", k, kutuAd(k), say(k.i) ? "Ana ekranda" + (say(k.i) > 1 ? " " + say(k.i) + " tane" : "") : "Ana ekranda değil", `data-v="${k.i}"`)).join("")}</div><button class="iki genis" data-a="yenik">Yeni kutu</button>` : bos("kutu", "Ana ekranını kendin tasarla", "Saat, fotoğraf, geri sayım ya da pil kutusu yap. Rengini, yazısını ve boyunu sen seç.", '<button class="ana" data-a="yenik">Kutu yap</button>'));
}
const yeniS = () => ust("Yeni kutu") + Object.keys(TUR).map(t => `<h2 class="bs">${TUR[t]}</h2><div class="kliste">${HAZIR[t].map((h, n) => { const k = duzTasarim(Object.assign({ i: "x" }, h, { t })); return kartR("hazir", k, OLCU[k.o][0], { yok: "Zeminsiz", duz: "Düz zemin", gecis: "Geçişli zemin" }[k.zemin], `data-v="${t}" data-n="${n}"`); }).join("")}</div>`).join("");
const renkS = (k, a, ad) => `<button class="sat" data-a="renk" data-v="${k.i}" data-n="${a}"><span><b>${kac(ad)}</b></span><i class="rnk" style="background:${k[a]}"></i></button>`;
function kutuTek(p) {
  const k = kutu(p.i); if (!k) return ust("Kutu") + bos("kutu", "Bu kutu silinmiş", ""); const d = (h, a) => h.replace("id=", `data-d="k_deg" data-n="${k.i}" data-ad="${a}" id=`), g = (h, a) => h.replace("<input", `<input data-g="k_gir" data-n="${k.i}" data-ad="${a}"`), c = (a, l) => bolme("kdeg", l, k[a]).replace(/data-v/g, `data-n="${k.i}" data-ad="${a}" data-v`), yaprak = k.t === "geri" && k.stil === "yaprak", yazili = k.t !== "foto" || k.baslik;
  return ust(kutuAd(k)) + `<div class="vitrin"><img id="oniz" data-k="${k.i}" alt="Kutunun önizlemesi" hidden></div>` + cipler("kolcu", Object.keys(OLCU).map(o => [o, OLCU[o][0]]), k.o, true).replace(/data-v/g, `data-n="${k.i}" data-v`)
    + `<button class="ana genis" data-a="kekle" data-v="${k.i}">Ana ekrana ekle</button>`
    + (k.t === "foto" ? `<h2 class="bs">Fotoğraflar</h2><div class="fotos">${k.foto.map((f, n) => `<button data-a="fsil" data-v="${k.i}" data-n="${n}" aria-label="${n + 1}. fotoğrafı çıkar"><img src="veri/foto?i=${f}" alt=""><i>${ik("kapat")}</i></button>`).join("")}${k.foto.length < 24 ? `<button data-a="fekle" data-v="${k.i}" aria-label="Fotoğraf ekle">${ik("arti")}</button>` : ""}</div>${k.foto.length > 1 ? `<div class="grp">${d(secim("k_degis", "Değişsin", "Kutuya dokununca da sıradaki gelir", [["yok", "Yalnız dokununca"], ["saat", "Saatte bir"], ["gun", "Günde bir"]], k.degis), "degis")}</div>` : ""}<h2 class="bs">Çerçeve</h2>${c("cerceve", [["yok", "Yok"], ["ince", "İnce"], ["polaroid", "Anı"], ["daire", "Yuvarlak"]])}${g(alan("k_baslik", "Üstündeki yazı (istersen)", k.baslik, 'maxlength="60"'), "baslik")}` : "")
    + (k.t === "geri" ? `<h2 class="bs">Hangi gün?</h2>${g(alan("k_baslik", "Adı", k.baslik, 'maxlength="60" placeholder="Örnek: Doğum günü"'), "baslik")}${g(alan("k_gun", "Tarih", k.gun, 'type="date" min="1900-01-01" max="2200-12-31"'), "gun")}<div class="grp">${d(anahtar("k_heryil", "Her yıl tekrarla", "Doğum günü ve yıldönümü için", k.heryil), "heryil")}</div><p class="not" id="k_kalan">${kalanYaz(k)}</p><h2 class="bs">Görünüş</h2>${c("stil", [["sade", "Sade"], ["halka", "Halka"], ["yaprak", "Takvim"]])}` : "")
    + (k.t === "pil" ? `<h2 class="bs">Görünüş</h2>${c("stil", [["halka", "Halka"], ["cubuk", "Çubuk"], ["sade", "Yalnız yazı"]])}<p class="not">Yaklaşık 15 dakikada bir ve kutuya dokununca yenilenir.</p>` : "")
    + (k.t === "saat" ? `<h2 class="bs">Saat</h2>${c("duzen", [["yatay", "Yan yana"], ["dikey", "Alt alta"]])}<div class="grp">${d(anahtar("k_tarih", "Tarihi göster", "", k.tarih), "tarih")}</div>` : "")
    + (yazili ? `<h2 class="bs">Yazı</h2>${cipler("kfont", FONT, k.font).replace(/data-v/g, `data-n="${k.i}" data-v`)}<div class="kart">${kaydirma("k_boy", "Yazı boyu", Math.round(k.boy * 100), 70, 140, yuzde, `data-g="k_kay" data-n="${k.i}" data-ad="boy" step="5"`)}</div>${k.t === "saat" || k.t !== "foto" && k.stil === "sade" ? c("hiza", [["sol", "Sola"], ["orta", "Ortaya"], ["sag", "Sağa"]]) : ""}` : "")
    + `<h2 class="bs">Renk</h2><div class="grp">${yazili ? renkS(k, "yazi", "Yazı") : ""}${k.t === "foto" ? k.cerceve === "ince" || k.cerceve === "polaroid" ? renkS(k, "vurgu", "Çerçeve") : "" : renkS(k, "vurgu", k.t === "saat" ? k.duzen === "dikey" ? "Dakika ve tarih" : "Tarih" : yaprak ? "Üst şerit" : "Vurgu")}${k.t === "foto" ? "" : (yaprak ? "" : d(secim("k_zemin", "Zemin", "", [["yok", "Yok"], ["duz", "Düz renk"], ["gecis", "İki renk geçişli"]], k.zemin), "zemin")) + (yaprak || k.zemin !== "yok" ? renkS(k, "z1", "Zemin rengi") : "") + (!yaprak && k.zemin === "gecis" ? renkS(k, "z2", "İkinci renk") : "")}${k.t === "foto" || yaprak ? "" : d(anahtar("k_golge", "Yazıya gölge", "Duvar kâğıdının üstünde okunsun", k.golge), "golge")}</div>`
    + (k.t === "foto" && (k.cerceve === "daire") ? "" : `<div class="kart">${kaydirma("k_kose", "Köşe yuvarlaklığı", k.kose, 0, 100, yuzde, `data-g="k_kay" data-n="${k.i}" data-ad="kose"`)}${k.t !== "foto" && !yaprak && k.zemin !== "yok" ? kaydirma("k_saydam", "Zeminin saydamlığı", k.saydam, 0, 100, yuzde, `data-g="k_kay" data-n="${k.i}" data-ad="saydam"`) : ""}</div>`)
    + g(alan("k_ad", "Kutunun adı (listede görünür)", k.ad, 'maxlength="60"'), "ad") + `<div class="cift"><button class="iki" data-a="kkopya" data-v="${k.i}">Kopyala</button><button class="iki uyari" data-a="ksil" data-v="${k.i}">Sil</button></div><p class="dip">Değişiklikler ana ekrandaki kutuya hemen işlenir. Boyunu ana ekranda, kutuya basılı tutup değiştirirsin.</p>`;
}
const kalanYaz = k => { const n = kalan(k.gun, k.heryil); return n == null ? "Geçerli bir tarih seç" : n === 0 ? "Bugün!" : n > 0 ? n + " gün kaldı" : -n + " gün geçti"; };
function kutuEkle(h, t) { const k = duzTasarim(Object.assign({}, h, { t, i: kimlik() })); K.kutu.push(k); kutuDeg(); return k; }

// ---- renk penceresi ------------------------------------------------------------------------------------------------------
function hsl(c) { const r = parseInt(c.slice(1, 3), 16) / 255, g = parseInt(c.slice(3, 5), 16) / 255, b = parseInt(c.slice(5, 7), 16) / 255, u = Math.max(r, g, b), a = Math.min(r, g, b), f = u - a, l = (u + a) / 2; let h = 0; if (f) h = u === r ? ((g - b) / f + 6) % 6 : u === g ? (b - r) / f + 2 : (r - g) / f + 4; return [Math.round(h * 60), f ? Math.round(100 * f / (1 - Math.abs(2 * l - 1))) : 0, Math.round(l * 100)]; }
function hex(h, s, l) { s /= 100; l /= 100; const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); }; return ("#" + f(0) + f(8) + f(4)).toUpperCase(); }
function renkP(i, a) { const k = kutu(i), [h, s, l] = hsl(k[a]); S.rk = { i, a }; pencere("renk", `<h2>Renk seç</h2><div class="palet">${PALET.map(c => `<button data-a="rsec" data-v="${c}" class="${k[a] === c ? "sec" : ""}" style="background:${c}" aria-label="${c}"></button>`).join("")}</div>${kaydirma("r_h", "Ton", h, 0, 359, v => v + "°", 'data-g="r_kay"', "ton")}${kaydirma("r_s", "Canlılık", s, 0, 100, yuzde, 'data-g="r_kay"')}${kaydirma("r_l", "Açıklık", l, 0, 100, yuzde, 'data-g="r_kay"')}<button class="ana genis" data-a="kapat">Tamam</button>`, () => ciz()); }
function renkKoy(c) { const k = kutu(S.rk.i); if (!k) return; k[S.rk.a] = c; kutuDeg(); onizle(); for (const b of $$(".palet button")) b.classList.toggle("sec", b.dataset.v === c); }

// ---- Android'den gelenler ---------------------------------------------------------------------------------------------------
window.havaGeldi = () => { S.havaB = false; if (S.sekme === "duvar" && !S.yol.length && !S.pencere && !yaziyor()) { S.sur = (S.sur || 0) + 1; ciz(); } };
window.kapakGeldi = j => { if (!j) { serit("Bu resim açılamadı"); return; } if (j.ses) { if (j.yok) { serit("Bu şarkı dosyasının içinde kapak yok. Resim olarak seçebilirsin."); return; } } if (j.ad || j.alt) { K.duvar.kapak.ad = j.ad.slice(0, 80); K.duvar.kapak.alt = j.alt.slice(0, 80); } S.sekme = "duvar"; S.dt = "kapak"; S.yol = []; S.sur = (S.sur || 0) + 1; duvarDeg(); ciz(); };
window.fotoGeldi = (l, hata) => { if (l.length) { let k = kutu(S.fk); if (!k) k = kutuEkle(HAZIR.foto[0], "foto"); const yer = 24 - k.foto.length; k.foto = k.foto.concat(l).slice(0, 24); if (l.length > yer) serit("Bir kutuya en çok 24 fotoğraf konur"); kutuDeg(); if (!ustSayfa() || ustSayfa().p.i !== k.i) { S.sekme = "kutu"; S.yol = []; sayfaAc("kutu", { i: k.i }); } else ciz(); } if (hata) serit(hata === 1 && !l.length ? "Bu fotoğraf açılamadı" : hata + " fotoğraf açılamadı"); };
window.videoGeldi = v => { if (!v) { serit("Bu video açılamadı"); return; } S.vs = { sure: v.sure, b: 0, u: 15, n: Date.now() }; S.vi = null; S.sekme = "duvar"; S.dt = "video"; S.yol = []; sayfaAc("video"); };
window.videoIs = y => { S.vi = y; const e = $("#vil"); if (e) e.style.width = y + "%"; };
window.videoBitti = h => { S.vi = null; yerel("ekranAcik", false); if (!h) { S.vs = null; S.sur = (S.sur || 0) + 1; if (ustSayfa() && ustSayfa().ad === "video") sayfaGeri(); else ciz(); serit("Video hazır"); return; } if (ustSayfa() && ustSayfa().ad === "video") ciz(); if (h !== "dur") serit(h === "buyuk" ? "Video çok büyük. Daha kısa bir parça ya da başka video seç." : h === "yazilamadi" ? "Yazılamadı. Telefonda yer kalmamış olabilir." : "Bu video hazırlanamadı. Başka bir video dene."); };
window.kutuEklendi = () => { serit("Kutu ana ekrana eklendi"); if (!S.pencere && !yaziyor()) ciz(); };
window.kurulamadi = () => serit("Bu telefon hareketli duvar kâğıdını desteklemiyor");
window.secilemedi = () => serit("Dosya açılamadı");
window.ondeGeldi = () => { if (!S.pencere && !yaziyor() && !S.yol.length) ciz(); };
/** "kutu:<id>" · "yeni:<tür>:<kutu no>" (tasarımsız kutuya dokunuldu). */
function niyetIsle(n) { const p = String(n).split(":"); if (p[0] === "yeni" && TUR[p[1]]) { const k = kutuEkle(HAZIR[p[1]][0], p[1]); kutuYolla(); yerel("kutuBagla", Number(p[2]) || 0, k.i); S.sekme = "kutu"; S.yol = []; sayfaAc("kutu", { i: k.i }); } else if (p[0] === "kutu") { S.sekme = "kutu"; S.yol = []; if (kutu(p[1])) sayfaAc("kutu", { i: p[1] }); else ciz(); } }

const gizS = () => ust("Hangi bilgi nereye gidiyor?") + `<div class="kart"><ul class="mad"><li><b>Hava için şehir seçersen</b> o şehrin merkezinin yaklaşık yeri open-meteo.com'a gider. En çok saatte bir, duvar kâğıdın görünürken ya da uygulama açıkken sorulur. Telefonunun gerçek yeri hiç okunmaz.</li><li>Şehir seçmezsen ya da havayı kendin seçersen hava için internete çıkılmaz.</li><li><b>Fotoğrafların, videon ve şarkıların</b> telefonundan çıkmaz. Seçtiklerinin küçültülmüş kopyası uygulamanın içinde durur.</li><li>Güncellemeye bakılırken adın ya da hesabın gönderilmez.</li></ul></div><p class="dip">Hava verisi: Open-Meteo.com (CC BY 4.0)</p>`;
const ayarS = () => ust("Ayarlar") + guncelKart() + `<h2 class="bs">Duvar kâğıdı</h2><div class="grp">${satir("sayfa", "pil", "Pil ve hareket", pilAlt(), 'data-v="pil"')}${satir("sayfa", "bilgi", "Hangi bilgi nereye gidiyor?", "", 'data-v="giz"')}</div>` + temelAyarlar().replace("İndirilenler klasörüne yazılır, hiçbir yere gönderilmez", "Fotoğraf ve videolar yedeğe girmez, tasarımların girer");

const kd = d => kutu(d.n);
Tatli.baslat({
  id: "ekran", ad: "Tatlı Ekran",
  varsayilan: { duvar: { tur: "sahne", akici: 1, azpil: 20, sahne: { manzara: "dag", hava: "oto", sehir: "", enlem: 39.9, boylam: 32.9 }, kapak: { tur: "plak", ad: "", alt: "", yazi: true, karart: 0 } }, kutu: [] },
  ikon: { resim: "M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14c0 1.100.9 2 2 2h14a2 2 0 0 0 2-2zM8.500 13.500l2.500 3 3.500-4.500 4.500 6H5z", kutu: "M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z", nota: "M12 3v10.500A4 4 0 1 0 14 17V7h4V3z", video: "M17 10.500V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.500l4 4v-11z", pil: "M15.700 4H14V2h-4v2H8.300A1.300 1.300 0 0 0 7 5.300v15.400A1.300 1.300 0 0 0 8.300 22h7.400a1.300 1.300 0 0 0 1.300-1.300V5.300A1.300 1.300 0 0 0 15.700 4z" },
  basla: () => { duzelt(); S.dt = K.duvar.tur; const d = durum(); if (d.secili === "video") S.dt = "video"; duvarYolla(); kutuYolla(); },
  yedek: () => K.kutu.length > 0, yedekGeldi: () => { duzelt(); duvarDeg(); kutuDeg(); }, niyet: niyetIsle, mesgul: () => S.vi != null,
  sekmeler: [{ id: "duvar", ad: "Duvar kâğıdı", ikon: "resim", ciz: duvarS, acildi: onizle, yenilendi: onizle }, { id: "kutu", ad: "Kutular", ikon: "kutu", ciz: kutuS, acildi: onizle, yenilendi: onizle }, { id: "ayar", ad: "Ayarlar", ikon: "ayar", ciz: ayarS }],
  sayfalar: { pil: { ciz: pilS }, giz: { ciz: gizS }, yeni: { ciz: yeniS, acildi: onizle, yenilendi: onizle }, kutu: { ciz: kutuTek, acildi: onizle, yenilendi: onizle }, video: { ciz: videoS, acildi: onizle, yenilendi: onizle, geri: () => { if (S.vi != null) { yerel("videoVazgec"); return true; } return false; } } },
  eylem: {
    dtur: d => { S.dt = d.v; S.dk = null; ciz(); }, manzara: d => { K.duvar.sahne.manzara = d.v; duvarDeg(); ciz(); }, ktur: d => { K.duvar.kapak.tur = d.v; duvarDeg(); ciz(); },
    dkur: () => { const v = S.dt === "video"; if (!v) { K.duvar.tur = S.dt; kaydet(); duvarYolla(); if (durum().secili === "cizim") { serit("Duvar kâğıdın değişti"); ciz(); return; } } yerel("duvarKur", v ? "video" : "cizim"); },
    sec: d => { if (!yerelVar("sec")) return; yerel("sec", d.v); }, vuz: d => { S.vs.u = Number(d.v); ciz(); }, vkes: () => { const v = S.vs; S.vi = 0; ciz(); yerel("ekranAcik", true); if (yerel("videoKes", v.b, v.u ? v.u * 1000 : v.sure) !== true) window.videoBitti("bozuk"); }, vdur: () => yerel("videoVazgec"),
    yenik: () => sayfaAc("yeni"), hazir: d => { if (K.kutu.length >= 40) { serit("En çok 40 kutu tasarlanır. Birini sil."); return; } const k = kutuEkle(HAZIR[d.v][Number(d.n)], d.v); S.yol = []; sayfaAc("kutu", { i: k.i }); }, kac: d => sayfaAc("kutu", { i: d.v }),
    kolcu: d => { kd(d).o = d.v; kutuDeg(); ciz(); }, kfont: d => { kd(d).font = Number(d.v); kutuDeg(); ciz(); }, kdeg: d => { kd(d)[d.ad] = d.v; kutuDeg(); ciz(); }, renk: d => renkP(d.v, d.n), rsec: d => { renkKoy(d.v); const [h, s, l] = hsl(d.v); [["r_h", h, v => v + "°"], ["r_s", s, yuzde], ["r_l", l, yuzde]].forEach(x => { $("#" + x[0]).value = x[1]; $("#" + x[0] + "_o").textContent = x[2](x[1]); }); },
    fekle: d => { S.fk = d.v; yerel("sec", "foto"); }, fsil: d => sor("Fotoğraf kutudan çıkarılsın mı?", "Çıkar", () => { const k = kutu(d.v); k.foto.splice(Number(d.n), 1); kutuDeg(); ciz(); }, "Galerindeki asıl fotoğraf silinmez."),
    kekle: d => { kutuYolla(); yazSimdi(); if (yerel("kutuEkle", JSON.stringify(kutu(d.v))) !== true) pencere("elle", `<h2>Elle ekle</h2><p class="not">Bu telefon doğrudan eklemeye izin vermiyor. Ana ekranda boş bir yere basılı tut, “Widget'lar”ı aç, Tatlı Ekran'dan “${TUR[kutu(d.v).t]}”i sürükle. Kutuya bu türdeki ilk tasarımın gelir.</p><button class="ana genis" data-a="kapat">Tamam</button>`); },
    kkopya: d => { if (K.kutu.length >= 40) { serit("En çok 40 kutu tasarlanır. Birini sil."); return; } const k = kutu(d.v), y = kutuEkle(Object.assign(JSON.parse(JSON.stringify(k)), { ad: (kutuAd(k) + " kopyası").slice(0, 60) }), k.t); S.yol = []; sayfaAc("kutu", { i: y.i }); serit("Kopyası açıldı"); },
    ksil: d => sor("Kutu silinsin mi?", "Sil", () => { K.kutu = K.kutu.filter(k => k.i !== d.v); kutuDeg(); S.yol = []; ciz(); }, cozJ(yerel("kutuDurum"), []).some(x => x.d === d.v) ? "Ana ekrandaki kutuyu da basılı tutup kaldırman gerekir." : "")
  },
  degis: {
    d_hava: x => { K.duvar.sahne.hava = x.value; duvarDeg(); ciz(); }, d_il: x => { ilKoy(ILLER.find(i => i[0] === x.value)); S.havaB = !!x.value && K.duvar.sahne.hava === "oto"; duvarYolla(); kaydet(); if (S.havaB) { yerel("havaBak"); clearTimeout(S.havaT); S.havaT = setTimeout(() => window.havaGeldi(false), 25000); } ciz(); },
    d_yazi: x => { K.duvar.kapak.yazi = x.checked; duvarDeg(); ciz(); }, d_akici: x => { K.duvar.akici = Number(x.value); duvarDeg(); }, d_azpil: x => { K.duvar.azpil = Number(x.value); duvarDeg(); },
    k_deg: x => { kd(x.dataset)[x.dataset.ad] = x.type === "checkbox" ? x.checked : x.value; kutuDeg(); ciz(); }
  },
  girdi: {
    d_dk: x => { S.dk = Number(x.value); $("#d_dk_o").textContent = dkYaz(S.dk); onizle(); }, d_karart: x => { K.duvar.kapak.karart = Number(x.value); $("#d_karart_o").textContent = yuzde(x.value); duvarDeg(); onizle(); }, d_ad: x => { K.duvar.kapak.ad = x.value; duvarDeg(); onizle(); }, d_alt: x => { K.duvar.kapak.alt = x.value; duvarDeg(); onizle(); },
    v_bas: x => { S.vs.b = Number(x.value) * 100; $("#v_bas_o").textContent = sureYaz(S.vs.b); resimKoy($("#vkare"), `veri/kare?yeni=1&z=${S.vs.b}&n=${S.vs.n}`); },
    k_gir: x => { const k = kd(x.dataset), a = x.dataset.ad; if (a === "gun") { if (!tarihOlur(x.value)) { $("#k_kalan").textContent = "Geçerli bir tarih seç"; return; } } k[a] = x.value; kutuDeg(); onizle(); const e = $("#k_kalan"); if (e) e.textContent = kalanYaz(k); },
    k_kay: x => { const k = kd(x.dataset), a = x.dataset.ad; k[a] = a === "boy" ? Number(x.value) / 100 : Number(x.value); $("#" + x.id + "_o").textContent = yuzde(x.value); kutuDeg(); onizle(); },
    r_kay: x => { const v = i => Number($("#" + i).value); $("#" + x.id + "_o").textContent = x.id === "r_h" ? x.value + "°" : yuzde(x.value); renkKoy(hex(v("r_h"), v("r_s"), v("r_l"))); }
  }
});
