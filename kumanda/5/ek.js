"use strict";
/* Arayüz 3: ilk kullanım adımları, düzen bulucu, cihaza özel ayar, sayı takımı, tablet görünümü, konuşma notu, kol eşlemeleri, yeni paketler.
   ekler.js'ten sonra, uyg.js'ten önce yüklenir. */
/** Tablet yatayda iki sütun, telefonda alt alta. */
const ikiS = (bas, sol, sag) => `<div class="genisk">${bas}<div class="ikisut"><div>${sol}</div><div>${sag}</div></div></div>`;

PAKET.push(
  ["Toplantı", "Zoom, Google Meet ve Teams, bilgisayarda", PKT([["Zoom: mikrofon", 4, "a"], ["Zoom: kamera", 4, "v"], ["Zoom: el kaldır", 4, "y"], ["Zoom: ekran paylaş", 4, "s"], ["Meet: mikrofon", 1, "d"], ["Meet: kamera", 1, "e"], ["Meet: el kaldır", 5, "h"], ["Teams: mikrofon", 3, "m"], ["Teams: kamera", 3, "o"], ["Teams: el kaldır", 3, "k"]])],
  ["Film", "VLC ve tarayıcıdaki film siteleri", PKT([["Oynat ve duraklat", 0, "bosluk"], ["Tam ekran", 0, "f"], ["Tam ekrandan çık", 0, "esc"], ["Geri sar", 0, "sol"], ["İleri sar", 0, "sag"], ["Sessiz", 0, "m"], ["VLC: altyazı", 0, "v"], ["VLC: ses dili", 0, "b"], ["VLC: 10 sn geri", 4, "sol"], ["VLC: 10 sn ileri", 4, "sag"], ["VLC: 1 dk ileri", 1, "sag"], ["Sesi aç", "m", 233], ["Sesi kıs", "m", 234]])],
  ["Mac", "Win yerine Command basar", PKT([["Kopyala", 8, "c"], ["Yapıştır", 8, "v"], ["Geri al", 8, "z"], ["Kaydet", 8, "s"], ["Uygulama değiştir", 8, "tab"], ["Ara (Spotlight)", 8, "bosluk"], ["Pencereyi kapat", 8, "w"], ["Uygulamadan çık", 8, "q"], ["Ekran görüntüsü", 10, "5"], ["Bütün pencereler", 1, "yukari"], ["Ekranı kilitle", 9, "q"]])]
);

// ---- eşleştirme anlatımı: cihaz türüne göre
const ESL = [["win", "Bilgisayar"], ["tv", "Televizyon"], ["mac", "Mac"], ["tel", "Tablet"]];
const ESLY = {
  win: "Bilgisayarda <b>Ayarlar → Bluetooth ve cihazlar → Cihaz ekle → Bluetooth</b>'u aç.",
  tv: "Televizyonda <b>Ayarlar → Kumandalar ve aksesuarlar → Aksesuar ekle</b>'yi aç. Adı markaya göre değişir.",
  mac: "Mac'te <b>Sistem Ayarları → Bluetooth</b>'u aç, altta <b>Yakındaki aygıtlar</b>'a bak.",
  tel: "Öteki tablette ya da telefonda <b>Ayarlar → Bağlı cihazlar → Yeni cihaz eşle</b>'yi aç."
};
const gorM = () => { const s = Math.max(0, Math.ceil((Z.gor - Date.now()) / 1000)); return `Telefon görünür. Kalan süre ${Math.floor(s / 60)}:${(s % 60 < 10 ? "0" : "") + s % 60}. Eşleştirirken bu ekran açık kalsın.`; };
/** Görünürlük süresini geri sayar; bitince ekran eski yazısına döner. */
function gorSay() { clearInterval(Z.gorZ); Z.gorZ = setInterval(() => { const x = $("#t_gor"); if (Z.gor > Date.now()) { if (x) x.textContent = gorM(); return; } clearInterval(Z.gorZ); Z.gor = 0; if (x && !S.pencere) ciz(); }, 1000); }
function eslKart() {
  const c = Z.eslc || "win", gor = Z.gor > Date.now();
  return `<div class="kart">${cipler("eslc", ESL, c)}<ol><li><b>Telefonu görünür yap</b>'a dokun ve izin ver.</li><li>${ESLY[c]}</li><li>Listeden <b>${kac(D.telefon || "bu telefonun adını")}</b> seç. Sorulan sayı iki ekranda aynıysa ikisinde de onayla.</li></ol><button class="${bagli() ? "iki" : "ana"} genis" data-a="gorunur">${gor ? "Görünür · süreyi yenile" : "Telefonu görünür yap"}</button><p class="not" id="${gor ? "t_gor" : ""}">${gor ? gorM() : "Telefonu bu cihazla daha önce eşleştirdiysen önce karşı taraftan kaldır, yoksa kumanda olarak tanımaz."}</p></div>`;
}

// ---- ilk bağlantıdan sonra: üç deneme
function deneKart() {
  if (!bagli() || K.den === 7) return ""; const tv = (D.cihaz || {}).tur === "tv", l = tv ? [[1, "tv", "Okları dene", "Kumanda'da oklara ve Tamam'a dokun"], [2, "ses", "Sesi dene", "Sesi bir kademe kısar"], [4, "fare", "Fareyi dene", "Bazı televizyonlar fareyi göstermez"]] : [[1, "fare", "Fareyi dene", "Parmağını gezdir, imleç oynasın"], [2, "duzen", "Klavyeyi dene", "Üç harf yazar, doğru düzeni bulur"], [4, "ses", "Sesi dene", "Sesi bir kademe kısar"]];
  return `<div class="kart"><h2>Çalıştığını gör</h2><div class="grp dene">${l.map(x => `<button class="sat" data-a="dene" data-v="${x[1]}" data-n="${x[0]}">${ik(K.den & x[0] ? "tamam" : "nokta")}<span><b>${x[2]}</b><small>${x[3]}</small></span></button>`).join("")}</div><button class="bag tek" data-a="denekapat">Bunları gösterme</button></div>`;
}
function denendi(n) { K.den = (K.den || 0) | n; kaydet(); }

// ---- düzen bulucu: hep Türkçe Q'nun ğ ş i tuşlarına basılır, çıkan yazı karşıdaki düzeni ele verir
function duzenBul() {
  if (!bagli()) { bagYok(); return; }
  pencere("dbul", `<h2>Klavye düzenini bul</h2><p class="not">Bilgisayarda Not Defteri'ni aç, içine tıkla. Sonra aşağıya dokun.</p><button class="ana genis" data-a="dbyaz">Üç harf yaz</button><p class="not"><b>Karşıda ne çıktı?</b></p><div class="cift dbc">${[["trq", "ğşi"], ["us", "[;'"], ["trf", "qyş"]].map(x => `<button class="iki" data-a="dbsec" data-v="${x[0]}">${kac(x[1])}</button>`).join("")}</div><button class="iki genis" data-a="dbyok">Hiçbir şey ya da başka bir şey</button><button class="bag tek" data-a="kapat">Kapat</button>`);
}

// ---- cihaza özel ayar: düzen, hız, işaretler ve takma ad cihazın adresiyle saklanır
const chzK = a => K.chz[a] || null, chzAd = x => x ? (chzK(x.adres) || {}).ad || x.ad : "";
/** Cihaz bağlanınca çağrılır: kayıtlıysa ayarı gelir, değilse şimdiki ayar onun olur. */
function chzGeldi() {
  const a = (D.cihaz || {}).adres; if (!a) return; const c = chzK(a);
  if (c && K.chzBek) { c.duzen = K.duzen; c.ms = K.ms; c.olu = K.olu; } else if (c) { K.duzen = c.duzen; K.ms = c.ms; K.olu = c.olu; } else { const l = Object.keys(K.chz); if (l.length >= 20) delete K.chz[l[0]]; K.chz[a] = { ad: "", duzen: K.duzen, ms: K.ms, olu: K.olu, ac: "" }; } delete K.chzBek; kaydet();
  if (c && c.ac && S.sekme === "bag" && !S.yol.length && !S.pencere) { if (c.ac === "panel") { S.sekme = "daha"; sayfaAc("panel"); } else sekmeAc(c.ac); }
}
/** Klavye ayarı değişince bağlı cihazın kaydına da yazılır; bağlı değilken yapılan değişiklik (chzBek) ilk bağlanan cihaza geçer. */
function chzYaz() { const c = bagli() && chzK(D.cihaz.adres); if (c) { c.duzen = K.duzen; c.ms = K.ms; c.olu = K.olu; } else if (!bagli()) K.chzBek = 1; kaydet(); }
function chzDuz(sec) { const o = {}; if (duzNesne(K.chz)) for (const a of Object.keys(K.chz).slice(0, 20)) { const c = K.chz[a]; if (duzNesne(c)) o[a] = { ad: typeof c.ad === "string" ? c.ad.slice(0, 30) : "", duzen: sec(DUZEN.map(x => x[0]), c.duzen, "trq"), ms: sec(HIZ.map(x => x[0]), c.ms, 8), olu: c.olu !== false, ac: sec(ACL.map(x => x[0]), c.ac, "") }; } K.chz = o; }
const ACL = [["", "Bağlantı ekranında kal"], ["fare", "Fare"], ["klavye", "Klavye"], ["tv", "Kumanda"], ["panel", "Düğme paneli"]];
function chzS() {
  if (!bagli()) return ust("Cihaz ayarı") + bos("bt", "Bağlı değil", "Bir cihaza bağlanınca ona özel ad ve ayar verebilirsin.", '<button class="ana" data-a="sekme" data-v="bag">Bağlan</button>');
  const c = chzK(D.cihaz.adres) || {}; return `${ust("Cihaz ayarı")}${alan("a_cad", "Bu cihaza ad ver", c.ad || "", `maxlength="30" placeholder="${kac(D.cihaz.ad)}"`)}<div class="grp">${secim("a_cac", "Bağlanınca aç", "", ACL, c.ac || "")}</div><h2 class="bs">Bu cihazın klavyesi</h2>${duzenA()}<p class="not">Klavye düzeni ve yazma hızı her cihaz için ayrı hatırlanır.</p>`;
}

// ---- sayı takımı
const SAYI = [["7", "8", "9", "/"], ["4", "5", "6", "*"], ["1", "2", "3", "-"], ["0", ",", ".", "+"]];
const sayiT = () => `<div class="syt">${SAYI.map(l => satirT(l.map(k => `<button class="tus" data-t="y:${k}" aria-label="${{ "/": "Bölü", "*": "Çarpı", "-": "Eksi", "+": "Artı", ",": "Virgül", ".": "Nokta" }[k] || k}">${{ "*": "×", "-": "−", "/": "÷" }[k] || k}</button>`))).join("")}${satirT([tus("geri"), tus("tab"), tus("enter")])}</div>`;
const sayiS = () => `${ust("Sayı takımı")}${drm()}${sayiT()}${satirT([tus("sol"), tus("yukari"), tus("asagi"), tus("sag")])}<p class="not">Sayılar klavyenin üst sırasından yazılır; Num Lock'un açık olması gerekmez. Tab sağdaki, Enter alttaki kutuya geçirir.</p>`;

// ---- konuşma notu (sunum): boş satırla ayrılan her bölüm bir sayfa
const notlar = () => String(K.sunnot || "").split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
function notM() { const l = notlar(); if (!l.length) return ""; const i = Z.notI = Math.max(0, Math.min(Z.notI || 0, l.length - 1)); return `<button class="yu" data-a="notgit" data-y="-1" aria-label="Önceki not" ${i ? "" : "disabled"}>${ik("solok")}</button><div><small>Not ${i + 1} / ${l.length}</small><p>${kac(l[i])}</p></div><button class="yu" data-a="notgit" data-y="1" aria-label="Sonraki not" ${i < l.length - 1 ? "" : "disabled"}>${ik("ok")}</button>`; }
function notGit(y) { const x = $("#t_not"); if (!x) return; Z.notI = (Z.notI || 0) + y; x.innerHTML = notM(); const p = $("p", x); if (p) p.scrollTop = 0; }
const sunNotS = () => `${ust("Konuşma notları")}<label class="alan"><span>Notlar</span><textarea id="f_not" class="uzn" maxlength="20000" placeholder="Birinci sayfanın notu&#10;&#10;İkinci sayfanın notu">${kac(K.sunnot || "")}</textarea></label><p class="not" id="t_nots">${notSay()}</p><p class="not">Sayfaları boş bir satırla ayır. Sunum ekranında Sonraki'ye bastıkça not da ilerler. Slaytta canlandırma varsa sayı kayabilir; notun yanındaki oklarla yalnız notu değiştir. Notlar bu telefonda ve yedeğinde durur.</p>`;
const notSay = () => { const n = notlar().length; return n ? n + " sayfalık not" : "Not yok; sunum ekranı eskisi gibi görünür."; };

// ---- oyun kolu: hazır eşlemeler
const KOLH = [
  ["WASD", { yukari: "w", asagi: "s", sol: "a", sag: "d", a: "bosluk", b: "shift", x: "e", y: "r", l1: "q", r1: "f", l2: "ctrl", r2: "enter", sec: "tab", bas: "esc" }],
  ["Ok tuşları", { yukari: "yukari", asagi: "asagi", sol: "sol", sag: "sag", a: "bosluk", b: "esc", x: "z", y: "x", l1: "shift", r1: "ctrl", l2: "a", r2: "s", sec: "tab", bas: "enter" }],
  ["Eski oyunlar", { yukari: "yukari", asagi: "asagi", sol: "sol", sag: "sag", a: "x", b: "z", x: "s", y: "a", l1: "q", r1: "w", l2: "", r2: "", sec: "shift", bas: "enter" }]
];
const kolHS = () => cipler("kolhazir", KOLH.map((x, i) => [i, x[0]]), KOLH.findIndex(x => KOL_TUS.every(k => (x[1][k[0]] || "") === K.esle[k[0]])));

const HAREKET = [["Tek parmak gezdir", "İmleç oynar"], ["Dokun", "Sol tık"], ["İki parmakla dokun", "Sağ tık"], ["İki parmakla kaydır", "Sayfa kayar"], ["Dokun, hemen basıp sürükle", "Tutup taşır, yazı seçer"], ["Orta düğme", "Bağlantıyı yeni sekmede açar"]];
const hareketK = () => `<div class="kart"><h2>Dokunma yüzeyi</h2>${HAREKET.map(x => `<div class="hrk"><b>${x[0]}</b><span>${x[1]}</span></div>`).join("")}</div>`;
/** Bağlı değilken dokunma yüzeyinde ne yapılacağı yazar. */
const yuzM = () => bagli() ? "Parmağını gezdir, imleç oynasın.<br>Dokun: tıkla · İki parmakla dokun: sağ tık<br>İki parmakla kaydır: sayfayı kaydır<br>Dokunup hemen bas, sürükle: tut ve taşı" : D.yeniden || D.bag === 1 ? "Bağlanılıyor. Olunca buradan imleci oynatırsın." : "Önce yukarıdan <b>Bağlan</b>'a dokun.<br>Bilgisayar ya da televizyon bağlanınca<br>bu alan dokunma yüzeyi olur.";

const EK_EYLEM = {
  eslc: d => { Z.eslc = d.v; ciz(); },
  dene: d => { denendi(Number(d.n)); if (d.v === "duzen") { ciz(); duzenBul(); } else if (d.v === "ses") { yerel("medya", 234, true); setTimeout(() => yerel("medya", 234, false), 60); ciz(); serit("Sesi kısma tuşuna basıldı"); } else sekmeAc(d.v); }, denekapat: () => { denendi(7); ciz(); },
  duzbul: duzenBul, dbyaz: () => { if (!bagli()) { bagYok(); return; } const r = cozJ(yerel("yazi", "ğşi ", "trq", false, Math.max(20, K.ms)), {}); if (!r.tamam) serit("Yazılamadı. Bağlantıyı denetle."); },
  dbsec: d => { K.duzen = d.v; chzYaz(); pencereKapat(); ciz(); serit("Düzen seçildi: " + DUZEN.find(x => x[0] === d.v)[1]); },
  dbyok: () => pencere("dbul2", `<h2>Şunlara bak</h2><ol class="dbl"><li>Bilgisayarda yazı yazılabilen bir kutuya tıkladın mı? Not Defteri en kolayıdır.</li><li>Harf atlıyorsa Klavye ayarından yazma hızını yavaşlat.</li><li>Hiçbir şey çıkmıyorsa fareyi dene. O da çalışmıyorsa eşleşmeyi iki taraftan silip yeniden eşleştir.</li><li>Başka harfler çıkıyorsa bilgisayarda klavye dilini Türkçe Q yap, sonra yeniden dene.</li></ol><button class="ana genis" data-a="duzbul">Yeniden dene</button><button class="iki genis" data-a="dbneden">Bağlantı yardımı</button><button class="bag tek" data-a="kapat">Kapat</button>`),
  dbneden: () => { pencereKapat(); sayfaAc("neden"); },
  notgit: d => notGit(Number(d.y)),
  kolhazir: d => { const e = K.esle; K.esle = Object.assign({}, KOLH[d.v][1]); kaydet(); ciz(); serit(KOLH[d.v][0] + " seçildi", "Geri al", () => { K.esle = e; kaydet(); ciz(); }); },
  bkpaylas: () => yerel("paylas", Z.okl.map(x => x.m).reverse().join("\n"))
};
const EK_DEGIS = {
  a_cac: x => { const c = bagli() && chzK(D.cihaz.adres); if (c) { c.ac = x.value; kaydet(); } },
  a_thiz: x => { K.thiz = Number(x.value); kaydet(); }
};
const EK_GIRDI = {
  a_cad: x => { const c = bagli() && chzK(D.cihaz.adres); if (c) { c.ad = x.value.trim().slice(0, 30); kaydet(); } }
};
