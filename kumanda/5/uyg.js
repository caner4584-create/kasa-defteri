"use strict";
const ARAYUZ = 5;
/* Bluetooth Kumanda. Telefon karşı cihaza Bluetooth klavye, fare, kumanda ve oyun kolu olarak görünür (src/Hid.java).
   Yazılanlar ve okutulan barkodlar kaydedilmez; yalnız kullanıcının kendi hazırladığı düğmeler saklanır. */
const CTRL = 1, SHIFT = 2, ALT = 4, WIN = 8;
const MODLAR = [[CTRL, "Ctrl"], [SHIFT, "Shift"], [ALT, "Alt"], [WIN, "Win"]];
const TUS_AD = { enter: "Enter", esc: "Esc", geri: "Sil ⌫", tab: "Tab", bosluk: "Boşluk", caps: "Caps", prtsc: "PrtSc", ins: "Insert", del: "Delete", home: "Home", end: "End", pgup: "PgUp", pgdn: "PgDn", yukari: "↑", asagi: "↓", sol: "←", sag: "→", menu: "Menü", ctrl: "Ctrl", shift: "Shift", alt: "Alt", win: "Win" };
for (let i = 1; i <= 12; i++) TUS_AD["f" + i] = "F" + i;
const HARFLER = "abcçdefgğhıijklmnoöpqrsştuüvwxyz0123456789".split("");
const tusSecenek = () => Object.keys(TUS_AD).map(a => [a, { yukari: "Yukarı ok", asagi: "Aşağı ok", sol: "Sol ok", sag: "Sağ ok", geri: "Sil (Backspace)" }[a] || TUS_AD[a]]).concat(HARFLER.map(h => [h, h === "i" ? "İ" : h.toLocaleUpperCase("tr")]));
const MEDYA = { 233: "Sesi aç", 234: "Sesi kıs", 226: "Sessiz", 205: "Oynat ve duraklat", 181: "Sonraki", 182: "Önceki", 183: "Durdur", 547: "Ana ekran", 548: "Geri", 402: "Hesap makinesi", 404: "Dosyalar", 545: "Ara", 64: "Menü", 156: "Sonraki kanal", 157: "Önceki kanal", 111: "Ekranı aydınlat", 112: "Ekranı karart" };
const DUZEN = [["trq", "Türkçe Q"], ["trf", "Türkçe F"], ["us", "İngilizce (ABD)"]];
const HAZIR = [["Kopyala", CTRL, "c"], ["Yapıştır", CTRL, "v"], ["Geri al", CTRL, "z"], ["Kaydet", CTRL, "s"], ["Pencere değiştir", ALT, "tab"], ["Masaüstü", WIN, "d"], ["Ekran görüntüsü", WIN | SHIFT, "s"], ["Tümünü seç", CTRL, "a"], ["Kilitle", WIN, "l"]].map(x => ({ ad: x[0], t: "k", mod: x[1], k: x[2] }));
const KOL_TUS = [["yukari", "Yukarı", "w"], ["asagi", "Aşağı", "s"], ["sol", "Sol", "a"], ["sag", "Sağ", "d"], ["a", "A düğmesi", "bosluk"], ["b", "B düğmesi", "shift"], ["x", "X düğmesi", "e"], ["y", "Y düğmesi", "r"], ["l1", "L1", "q"], ["r1", "R1", "f"], ["l2", "L2", "ctrl"], ["r2", "R2", "enter"], ["sec", "Seç", "tab"], ["bas", "Başlat", "esc"]];
/** Oyun kolu düğme sırası (HID düğme numarası − 1), Android ve Linux'un bildiği sıra. */
const KOL_NO = { a: 0, b: 1, x: 3, y: 4, l1: 6, r1: 7, l2: 8, r2: 9, sec: 10, bas: 11, sc: 13, gc: 14 };

let D = {}, TUT = new Map(), Z = {}, uyarZ = 0;
const oku = () => { D = cozJ(yerel("hid"), {}); if (!D.evre) D.evre = ""; return D; };
const bagli = () => D.bag === 2;
const titret = n => { if (K.titre) yerel("titre", n || 12); };
function bagYok() { if (Date.now() - uyarZ < 3000) return; uyarZ = Date.now(); serit("Bir cihaza bağlı değilsin", "Bağlan", () => sekmeAc("bag")); }
/** Yazıyı karşıya vurdurur; yazılamayan harfleri söyler. true: yollandı. */
function yolla(m, sessiz) {
  if (!m) return true; if (!bagli()) { bagYok(); return false; }
  const r = cozJ(yerel("yazi", m, K.duzen, K.olu, K.ms), {}); if (!r.tamam) { serit("Yazılamadı. Bağlantıyı denetle."); return false; }
  if (r.yok) serit("Klavyede olmadığı için yazılamadı: " + r.yok); else if (r.degisen && !sessiz && !Z.degis) { Z.degis = true; serit("İngilizce düzende olmayan harfler benzeriyle yazılır: " + r.degisen); } return true;
}
function vur(mod, k) { if (!bagli()) { bagYok(); return false; } if (yerel("vur", mod, k, K.duzen, K.ms) === false) { serit("Bu tuş seçili klavye düzeninde yok"); return false; } return true; }

// ---- bağlantı ------------------------------------------------------------------------------------------------------------
const drmMetin = () => bagli() ? chzAd(D.cihaz) + (D.kalan > 40 ? " · yazılıyor" : "") : D.bag === 1 ? (chzAd(D.cihaz) || "Cihaz") + (D.yeniden ? " aranıyor…" : " bağlanıyor…") : D.yeniden ? "Yeniden bağlanılıyor…" : "Bağlı değil";
const drm = () => `<button class="drm ${bagli() ? "var" : D.bag === 1 || D.yeniden ? "bek" : ""}" id="t_drm" data-a="cihazsec"><i></i><span>${kac(drmMetin())}</span><b>${bagli() ? cihazlar().length > 1 ? "Değiştir" : "" : D.yeniden ? "" : "Bağlan"}</b></button>`;
window.hidDurum = () => {
  const o = bagli(); oku(); yerel("ekranAcik", bagli() && K.ekran); if (o && !bagli()) { TUT.clear(); $$(".basili").forEach(x => x.classList.remove("basili")); }
  if (!o && bagli()) { titret(40); if (!K.oldu) { K.oldu = Date.now(); kaydet(); } }
  const ca = bagli() ? D.cihaz.adres : ""; if (ca !== Z.chzA) { Z.chzA = ca; if (ca) chzGeldi(); }
  if (S.sekme === "bag" && !S.pencere && !S.yol.some(y => /ayar$/.test(y.ad)) || ustSayfa() && ustSayfa().ad === "chz") ciz(); else { const x = $("#t_drm"); if (x) x.outerHTML = drm(); }
  const yz = $("#t_yzm"); if (yz && o !== bagli()) yz.innerHTML = yuzM();
  if (S.pencere === "cihaz" && o !== bagli()) cihazSec(); const u = $("#t_uz"); if (u) { if (!D.kalan) Z.uzN = 0; u.innerHTML = uzunD(); } if (Z.dizi && !D.kalan) { Z.dizi = false; $("#serit").hidden = true; }
};
window.yaziKesildi = () => serit("Bağlantı yavaşladı, yazı yarıda kaldı");
window.btIzni = (v, kalici) => { if (v) yerel("hidBaslat", true); else if (kalici) serit("İzin kapalı", "Ayarı aç", () => yerel("ayarAc", "uygulama")); oku(); ciz(); };
window.acilamadi = () => serit("Bu ekran açılamadı. Telefonun Bluetooth ayarından dene.", "Ayarı aç", () => yerel("ayarAc", "bluetooth"));
window.gorunurOldu = n => { Z.gor = n > 0 ? Date.now() + n * 1000 : 0; gorSay(); if (!n) serit("Telefon görünür olmadı"); if (S.sekme === "bag" && !S.pencere) ciz(); };
window.ondeGeldi = () => { yerel("hidBaslat", false); oku(); if (S.sekme === "bag" && !S.pencere) ciz(); if (S.acik && S.acik.onde) S.acik.onde(); };
window.arkaGitti = () => { TUT.clear(); $$(".basili").forEach(x => x.classList.remove("basili")); if (S.acik && S.acik.arka) S.acik.arka(); };
/** Denetimin adımları: [durum, ad]. durum: iyi | kotu | bek | "" (daha sıra gelmedi) */
function adimlar() {
  const e = D.evre, sira = { yok: 0, kapali: 1, izin: 1, "": 2, bekliyor: 2, desteksiz: 2, kaydoluyor: 3, mesgul: 3, hata: 3, hazir: 4 }[e], n = sira === undefined ? 2 : sira, kotu = /^(yok|kapali|izin|desteksiz|mesgul|hata)$/.test(e);
  const l = ["Telefonda Bluetooth var", e === "izin" ? "Bluetooth izni" : "Bluetooth açık ve izinli", "Telefon kumanda olmayı destekliyor", "Kumanda olarak tanıtıldı", K.oldu || bagli() ? "Bir cihaza bağlanabildi" : "Bir cihaza bağlanma"];
  return l.map((ad, i) => [i < n ? "iyi" : i === 4 ? n === 4 && (bagli() || K.oldu) ? "iyi" : "" : i === n ? kotu ? "kotu" : "bek" : "", ad]);
}
const SONUC = {
  yok: ["kotu", "Bu telefonda çalışmaz", "Telefonda Bluetooth yok."],
  desteksiz: ["kotu", "Bu telefonda çalışmaz", "Telefonun üreticisi, telefonun klavye ve fare gibi görünmesini kapatmış. Bunu açan bir ayar yok. Uygulamayı başka bir telefonda ya da tablette dene."],
  kapali: ["sor", "Bluetooth kapalı", "Denetlemek için Bluetooth'u aç.", "btac", "Bluetooth'u aç"],
  izin: ["sor", "İzin gerekiyor", "Android bunu “yakındaki cihazlar” diye sorar. Yalnız bağlanmak için kullanılır.", "btizin", "İzin ver"],
  mesgul: ["kotu", "Telefon şimdilik izin vermedi", "Başka bir uzaktan kumanda uygulaması açıksa kapat, sonra yeniden dene. Sürüyorsa Bluetooth'u kapatıp aç.", "yeniden", "Yeniden dene"],
  hata: ["kotu", "Telefon yanıt vermedi", "Bluetooth'u kapatıp aç, sonra yeniden dene. Hep böyleyse telefonun bu özelliği tam desteklemiyor olabilir.", "yeniden", "Yeniden dene"],
  hazir: ["iyi", "Telefonun hazır", "Bu telefon kumanda olabiliyor. Şimdi bilgisayarına ya da televizyonuna bağla."]
};
const TUR_IK = { pc: "pc", tv: "tv", tel: "telefon", diger: "bt" };
function denetimKart() {
  const s = SONUC[D.evre] || ["", "Denetleniyor…", "Birkaç saniye sürer."];
  return `<div class="kart sonuc ${s[0]}"><h2>Bu telefonda çalışıyor mu?</h2><p><b>${s[1]}</b></p><p class="not">${s[2]}</p>${adimlar().map(a => `<div class="adim ${a[0]}">${a[0] === "bek" ? '<i class="don"></i>' : ik(a[0] === "iyi" ? "tamam" : a[0] === "kotu" ? "kapat" : "nokta")}<span>${a[1]}</span></div>`).join("")}${s[3] ? `<button class="ana genis" data-a="${s[3]}">${s[4]}</button>` : ""}<button class="bag tek" data-a="sonucpaylas">Sonucu paylaş</button></div>`;
}
const KOPMA = { koptu: "Bağlantı koptu. Cihaz uzaklaşmış ya da uykuya geçmiş olabilir.", kaldirildi: "Karşı cihaz bu telefonun eşleşmesini sildi. Yeniden eşleştir.", hazirdegil: "Telefon henüz hazır değil, birazdan yeniden dene.", olmadi: "" };
function kopmaKart() {
  if (!D.kopma || D.bag) return ""; if (D.kopma !== "olmadi") return `<p class="not uyari">${KOPMA[D.kopma] || ""}</p>`;
  return `<div class="kart sonuc sor"><h2>Bağlanamadı</h2><p class="not">Sırayla bak:</p><ol><li>Cihaz açık, uyanık ve yakında mı?</li><li>Telefonu daha önce başka bir iş için eşleştirdiysen cihaz kumandayı tanımaz. Eşleşmeyi <b>iki taraftan da sil</b>, sonra aşağıdan yeniden eşleştir.</li><li>Bazı televizyonlar Bluetooth klavye ve fare kabul etmez.</li></ol><button class="iki genis" data-a="sayfa" data-v="neden">Adım adım yardım</button></div>`;
}
function bagS() {
  const h = D.evre === "hazir", l = cihazlar();
  return ikiS(ust("Bluetooth Kumanda", yuv("sayfa", "ayar", "Ayarlar", 'data-v="ayar"')) + guncelKart(),
    (bagli() ? `<div class="kart sonuc iyi"><h2>${kac(chzAd(D.cihaz))}</h2><p class="not">Bağlı. Aşağıdan Fare, Klavye ya da Kumanda'yı aç.</p><div class="cift"><button class="iki" data-a="kopar">Bağlantıyı kes</button><button class="ana" data-a="sekme" data-v="fare">Fareyi aç</button></div></div>` : D.yeniden ? `<div class="kart sonuc sor"><h2>${kac(chzAd(l.filter(x => x.adres === D.son)[0]) || "Son cihaz")}</h2><p class="not">Bağlantı yok, aranıyor. Cihaz açılınca kendiliğinden bağlanır.</p><button class="iki genis" data-a="kopar">Aramayı bırak</button></div>` : D.bag === 1 ? `<div class="kart sonuc sor"><h2>${kac(chzAd(D.cihaz))}</h2><p class="not">Bağlanıyor…</p><button class="iki genis" data-a="kopar">Vazgeç</button></div>` : "")
    + deneKart() + kopmaKart() + (!h || !K.oldu ? denetimKart() : ""),
    (h && l.length ? `<h2 class="bs ilk2">Eşleşmiş cihazlar</h2><div class="grp">${l.map(x => { const b = bagli() && D.cihaz.adres === x.adres; return satir(b ? "kopar" : "baglan", TUR_IK[x.tur] || "bt", chzAd(x), b ? "Bağlı · kesmek için dokun" : bagli() ? "Buna geçmek için dokun" : x.adres === D.son ? "Son kullanılan" : "Bağlanmak için dokun", `data-v="${kac(x.adres)}"`).replace('class="sat"', `class="sat ${b ? "bagli" : ""}"`); }).join("")}</div>` : "")
    + (h ? `<h2 class="bs">${l.length ? "Yeni cihaz eşleştir" : "Cihaz eşleştir"}</h2>${eslKart()}` : "")
    + (h ? `<div class="grp">${satir("sayfa", "bilgi", "Neden bağlanmıyor?", "Windows, Android TV ve Mac için adımlar", 'data-v="neden"')}${bagli() ? satir("sayfa", "ayar", "Cihaz ayarı", "Ad ver, bağlanınca ne açılacağını seç", 'data-v="chz"') : ""}${K.oldu ? satir("sayfa", "tamam", "Bu telefonda çalışıyor mu?", "Denetimin sonucu", 'data-v="denetim"') : ""}</div>` : ""));
}

// ---- fare ------------------------------------------------------------------------------------------------------------------
const fareDug = () => `<div class="dgr ${K.solel ? "ters" : ""}"><button class="tus" data-t="f:0">Sol</button><button class="tus" data-t="f:2" aria-label="Orta düğme">Orta</button><button class="tus" data-t="f:1">Sağ</button></div>`;
const fareS = () => `${ust("Fare", yuv("sayfa", "jiro", "Hava faresi", 'data-v="hava"') + yuv("sayfa", "ayar", "Fare ayarı", 'data-v="fareayar"'))}${drm()}<div class="fyk"><div class="fsol"><div id="t_yuz" aria-label="Dokunma yüzeyi"><span id="t_yzm">${yuzM()}</span>${K.serit ? `<span class="cub ${K.solel ? "sola" : ""}" aria-hidden="true"></span>` : ""}</div>
  ${fareDug()}</div><div class="fsag">${yazF()}<div id="t_mod">${satirT(modT())}</div>${satirT([tus("esc"), tus("tab"), tus("del"), tus("geri")])}${satirT([tus("home"), tus("yukari"), tus("end"), tus("enter")])}${satirT([tus("sol"), tus("asagi"), tus("sag"), tus("bosluk")])}${satirT([mt(226, "sessiz"), mt(234, "eksi"), mt(233, "arti"), mt(205, "cal")])}</div></div>`;
/** Dokunma yüzeyi: tek parmak imleç, iki parmak ya da sağ şerit tekerlek, dokunup basma sürükleme. */
function yuzey(el) {
  const p = new Map(); let bas = 0, enCok = 0, yol = 0, sonDok = 0, surukle = false, teker = false;
  const bit = v => {
    if (!p.has(v.pointerId)) return; p.delete(v.pointerId); if (p.size) return;
    if (surukle) { yerel("dugme", 0, false); surukle = false; if (yol < 8 && v.type === "pointerup") { tikla(0); } }
    else if (v.type === "pointerup" && yol < 10 && Date.now() - bas < 260) { if (!bagli()) bagYok(); else { tikla(enCok > 1 ? 1 : 0); sonDok = enCok > 1 ? 0 : Date.now(); } }
  };
  el.addEventListener("pointerdown", v => {
    v.preventDefault(); try { el.setPointerCapture(v.pointerId); } catch (x) {} el.classList.add("degdi"); if (!p.size) { bas = Date.now(); enCok = 0; yol = 0; const r = el.getBoundingClientRect(); teker = K.serit && el.id === "t_yuz" && (K.solel ? v.clientX < r.left + 44 : v.clientX > r.right - 44); }
    p.set(v.pointerId, [v.clientX, v.clientY, v.timeStamp]); enCok = Math.max(enCok, p.size);
    if (p.size === 1 && !teker && Date.now() - sonDok < 280 && bagli()) { surukle = true; sonDok = 0; yerel("dugme", 0, true); titret(); }
  });
  el.addEventListener("pointermove", v => {
    const o = p.get(v.pointerId); if (!o) return; const dx = v.clientX - o[0], dy = v.clientY - o[1], dt = Math.max(1, v.timeStamp - o[2]); if (!dx && !dy) return; p.set(v.pointerId, [v.clientX, v.clientY, v.timeStamp]); yol += Math.abs(dx) + Math.abs(dy);
    if (!bagli()) { if (yol > 40) bagYok(); return; }
    if (p.size > 1 || teker) { const y = K.dogal ? 1 : -1, n = teker ? 1 : p.size; yerel("teker", dy / n / 16 * y * K.thiz, teker ? 0 : -dx / n / 24 * y * K.thiz); return; }
    if (enCok > 1) return;                                                              // iki parmaktan biri kalktı: imleç sıçramasın
    const k = K.fhiz * (1 + Math.min(2.2, Math.hypot(dx, dy) / dt * .9) * K.fivme); yerel("fare", dx * k, dy * k);
  });
  el.addEventListener("pointerup", bit); el.addEventListener("pointercancel", bit);
}
function tikla(n) { yerel("dugme", n, true); setTimeout(() => yerel("dugme", n, false), 30); titret(); }

// ---- basılı tutulan düğmeler: f fare, k tuş, m medya, v tek vuruş ------------------------------------------------------------
function tutBas(t) { const [a, b, c] = t.split(":"); if (!bagli()) { bagYok(); return false; } titret(); if (a === "f") yerel("dugme", Number(b), true); else if (a === "m") yerel("medya", Number(b), true); else if (a === "k") { if (S.mod) { vur(S.mod, b); modSifirla(); return false; } if (yerel("tus", b, K.duzen, true) === false) return false; } else if (a === "y") { yolla(t.slice(2)); return false; } else if (a === "v") { if (vur(Number(b), c) && !Number(b)) { if (c === "pgdn") notGit(1); else if (c === "pgup") notGit(-1); } return false; } return true; }
function tutBirak(t) { const [a, b] = t.split(":"); if (a === "f") yerel("dugme", Number(b), false); else if (a === "m") yerel("medya", Number(b), false); else if (a === "k") yerel("tus", b, K.duzen, false); }
document.addEventListener("pointerdown", v => { if (v.target.closest && v.target.closest("[data-a=mod]")) { v.preventDefault(); return; } const b = v.target.closest && v.target.closest("[data-t]"); if (!b) return; if (b.dataset.t[0] !== "f") v.preventDefault(); b.classList.add("basili"); const t = b.dataset.t; TUT.set(v.pointerId, [tutBas(t) ? t : "", b]); });
const tutBitti = v => { const x = TUT.get(v.pointerId); if (!x) return; TUT.delete(v.pointerId); x[1].classList.remove("basili"); if (x[0]) tutBirak(x[0]); };
document.addEventListener("pointerup", tutBitti); document.addEventListener("pointercancel", tutBitti);
document.addEventListener("contextmenu", v => { if (v.target.closest && v.target.closest("[data-t],#t_yuz,.kol")) v.preventDefault(); });
const hepsiBirak = () => { TUT.clear(); yerel("birak"); };

// ---- klavye --------------------------------------------------------------------------------------------------------------------
const tus = (k, ad) => `<button class="tus" data-t="k:${k}" aria-label="${kac({ yukari: "Yukarı", asagi: "Aşağı", sol: "Sol", sag: "Sağ", geri: "Sil" }[k] || TUS_AD[k])}">${ad || TUS_AD[k]}</button>`;
const satirT = l => `<div class="trow">${l.join("")}</div>`;
const modT = () => MODLAR.map(m => `<button class="tus ${S.mod & m[0] ? "kilit" : ""}" data-a="mod" data-v="${m[0]}" aria-pressed="${!!(S.mod & m[0])}">${m[1]}</button>`);
const yazF = () => `<form id="g_yaz" class="yaz"><input id="f_yaz" type="${Z.gizli ? "password" : "text"}" placeholder="Buraya yaz, karşıda çıksın" aria-label="Yazı" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="send">${yuv("konus", "mik", "Konuşarak yaz", 'type="button"')}</form>`;
const klavyeS = () => `${ust("Klavye", yuv("gizli", Z.gizli ? "gozyok" : "goz", Z.gizli ? "Yazdığımı göster" : "Yazdığımı gizle", `aria-pressed="${!!Z.gizli}"`) + yuv("sayfa", "ayar", "Klavye ayarı", 'data-v="klavyeayar"'))}${drm()}
  ${yazF()}
  <p class="not">${Z.gizli ? "Yazdığın ekranda nokta görünür. " : ""}Yazdıkların saklanmaz. Klavyenin gönder tuşu Enter basar.</p>
  <div class="cift kcift"><button class="iki" data-a="sayfa" data-v="uzun">${ik("kopya")}Uzun yazı</button><button class="iki sytac" data-a="sayfa" data-v="sayi">Sayı takımı</button></div>
  <div class="gk kk"><div><div id="t_mod">${satirT(modT())}</div>${satirT([tus("esc"), tus("tab"), tus("geri"), tus("del"), tus("enter")])}${satirT([tus("home"), tus("yukari"), tus("end"), tus("pgup")])}${satirT([tus("sol"), tus("asagi"), tus("sag"), tus("pgdn")])}</div><div>
  ${satirT([1, 2, 3, 4, 5, 6].map(i => tus("f" + i)))}${satirT([7, 8, 9, 10, 11, 12].map(i => tus("f" + i)))}${satirT([tus("prtsc"), tus("caps", D.caps ? "Caps ●" : "Caps"), tus("menu"), tus("ins")])}</div><div class="syk">${sayiT()}</div></div>
  <p class="not">Kısayol için önce Ctrl, Alt ya da Win'e, sonra tuşa dokun ya da harfi yaz. ${DUZEN.find(x => x[0] === K.duzen)[1]} düzenine göre yazılıyor; karşıda başka harf çıkarsa Klavye ayarından değiştir.</p>`;
function modCiz() { const x = $("#t_mod"); if (x) x.innerHTML = satirT(modT()); }
function modSifirla() { if (S.mod) { S.mod = 0; modCiz(); } }
/** Kutudaki değişiklik karşıya aktarılır: silinen kadar geri tuşu, eklenen kadar harf. Telefon klavyesinin düzeltmeleri de böyle geçer. */
function fark(e, y) { const a = Array.from(e), b = Array.from(y); let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return "\b".repeat(a.length - i) + b.slice(i).join(""); }
function yazildi(x) {
  const y = x.value, f = fark(S.yz || "", y);
  if (S.mod && f && f[0] !== "\b") { const h = Array.from(f)[0]; x.value = S.yz || ""; vur(S.mod, h.trim() ? h : "bosluk"); modSifirla(); return; }
  if (!f) return; if (yolla(f)) S.yz = y; else { x.value = S.yz || ""; }
}
window.sesGeldi = l => { if (l === null) { serit("Bu telefonda sesle yazma yok"); return; } if (!l || !l.length) return; Z.ses = l[0]; sesYolla(0); };
/** Ses penceresi açıkken bağlantı kopmuş olabilir: birkaç saniye beklenir, olmazsa söz kutuda bekler. */
function sesYolla(n) { if (!Z.ses) return; oku(); if (bagli()) { const m = Z.ses; Z.ses = ""; yolla(m + " "); return; } if (n < 12) { setTimeout(() => sesYolla(n + 1), 500); return; } const m = Z.ses; Z.ses = ""; pencere("soz", `<h2>Bağlantı koptuğu için yazılamadı</h2><p class="not secilir">${kac(m)}</p><button class="ana genis" data-a="kapat">Tamam</button>`); }

// ---- kumanda ---------------------------------------------------------------------------------------------------------------------
const mt = (k, i, ad) => `<button class="tus" data-t="m:${k}" aria-label="${kac(ad || MEDYA[k])}">${i ? ik(i) : kac(ad)}</button>`;
const tvS = () => `${ust("Kumanda")}${drm()}<div class="gk tvk"><div><div class="trow buy"><button class="tus" data-a="guc" aria-label="Aç ya da kapat">${ik("guc")}</button>${mt(547, "ev")}${mt(548, "geri")}${mt(226, "sessiz")}</div>
  <div class="yon"><button class="tus yu1" data-t="k:yukari" aria-label="Yukarı">${ik("yukari")}</button><button class="tus so" data-t="k:sol" aria-label="Sol">${ik("solok")}</button><button class="tus ta" data-t="k:enter">Tamam</button><button class="tus sg" data-t="k:sag" aria-label="Sağ">${ik("ok")}</button><button class="tus as" data-t="k:asagi" aria-label="Aşağı">${ik("asagi")}</button></div></div><div>
  <div class="trow buy">${mt(234, "eksi")}<button class="tus" disabled style="opacity:1;box-shadow:none;background:none">Ses</button>${mt(233, "arti")}</div><div class="trow buy">${mt(182, "onceki")}${mt(180, "gerisar", "Geri sar")}${mt(205, "cal")}${mt(179, "ilerisar", "İleri sar")}${mt(181, "sonraki")}</div><div class="trow">${mt(157, "", "Kanal −")}${mt(156, "", "Kanal +")}${mt(64, "", "Menü")}${mt(545, "", "Ara")}</div></div></div>
  <p class="not">Düğmeyi basılı tutmak televizyonda uzun basma sayılır: Tamam seçenekleri açar, oklar kaymayı sürdürür. Android ve Google TV'de, bilgisayarda çalışır. Bazı televizyonlar Bluetooth kumandayı kabul etmez ya da bir iki düğmeyi tanımaz.</p>`;

// ---- sunum -------------------------------------------------------------------------------------------------------------------------
const sureM = () => { const s = Math.floor((Z.sunB ? Date.now() - Z.sunB : 0) / 1000), i = n => (n < 10 ? "0" : "") + n; return (s >= 3600 ? Math.floor(s / 3600) + ":" : "") + i(Math.floor(s / 60) % 60) + ":" + i(s % 60); };
const SUNB = { f5: ["PowerPoint, LibreOffice", 0, "f5"], sf5: ["PowerPoint, bu sayfadan", SHIFT, "f5"], cf5: ["Google Slaytlar", CTRL, "f5"], f11: ["PDF, tarayıcıda", 0, "f11"], mac: ["Keynote, Mac", WIN | ALT, "p"] }, HEDEF = [0, 5, 10, 15, 20, 30, 45, 60, 90];
/** Kalan süre uyarıları: [saniye, titreşim sayısı]. Kısa sunumda "5 dakika kaldı" denmez. */
const uyarilar = dk => [[300, 1], [60, 2], [0, 3]].filter(x => x[0] <= dk * 30 || !x[0]);
const kalanS = () => K.sunhedef && Z.sunB ? K.sunhedef * 60 - Math.floor((Date.now() - Z.sunB) / 1000) : null;
const kalanM = () => { const k = kalanS(); return k === null ? K.sunhedef ? "Hedef " + K.sunhedef + " dakika" : "" : k > 0 ? Math.ceil(k / 60) + " dakika kaldı" : "Süre " + (k > -60 ? "doldu" : Math.floor(-k / 60) + " dakika aşıldı"); };
function sunumT() {
  const x = $("#t_sure"); if (!x) return; $("b", x).textContent = sureM(); $("small", x).textContent = kalanM(); const k = kalanS(); x.classList.toggle("az1", k !== null && k <= 60 && k > 0); x.classList.toggle("bitti", k !== null && k <= 0); if (k === null) return;
  for (const [s, n] of uyarilar(K.sunhedef)) if (k <= s && !Z.sunU[s]) { Z.sunU[s] = true; if (k > s - 5) for (let i = 0; i < n; i++) setTimeout(() => yerel("titre", 350), i * 600); }
}
const sunumS = () => `${ust("Sunum", yuv("sayfa", "ayar", "Sunum ayarı", 'data-v="sunumayar"'))}${drm()}<button class="sure sayi" data-a="sunsure" id="t_sure" aria-label="Süreyi başlat ya da sıfırla"><b>${sureM()}</b><small>${kalanM()}</small></button>${notlar().length ? `<div class="snot" id="t_not">${notM()}</div>` : ""}
  <div class="sun">${Z.imlec ? `<div class="imk">${yerel("jiroVar") ? havaP() : '<div id="t_imyuz">Parmağını gezdir, imleç perdede oynasın</div>'}</div><div class="trow ${K.solel ? "ters" : ""}"><button class="tus az" data-t="v:0:pgup">Önceki</button><button class="tus az" data-t="v:0:pgdn">Sonraki</button></div>` : `<button class="tus" data-t="v:0:pgdn">Sonraki</button><button class="tus az" data-t="v:0:pgup">Önceki</button>`}<div class="trow son4"><button class="tus az" data-a="sunbas">Başlat</button><button class="tus az" data-t="v:0:b">Karart</button><button class="tus az ${Z.imlec ? "kilit" : ""}" data-a="imlec" aria-pressed="${!!Z.imlec}">İmleç</button><button class="tus az" data-t="v:0:esc">Bitir</button></div></div>`;
const sunumA = () => `${ust("Sunum ayarı")}<div class="grp">${secim("a_sunhedef", "Konuşma süresi", "Kalan 5 ve 1 dakikada, bir de dolunca titrer", HEDEF.map(n => [n, n ? n + " dakika" : "Yok"]), K.sunhedef)}${secim("a_sunbas", "Başlat düğmesi", "", Object.keys(SUNB).map(k => [k, SUNB[k][0]]), K.sunbas)}${anahtar("a_sunses", "Ses tuşlarıyla sayfa geçir", "Kısma tuşu sonraki, açma tuşu önceki sayfa. Ekrana bakmadan kullanırsın", K.sunses)}${anahtar("a_solel", "Sol el düzeni", "", K.solel)}</div><div class="grp" style="margin-top:14px">${satir("sayfa", "kalem", "Konuşma notları", notlar().length ? notSay() : "Telefonda gör, sayfayla birlikte ilerlesin", 'data-v="sunnot"')}</div><p class="not"><b>İmleç</b> perdede fare imlecini oynatır; lazerin görünmediği televizyon ve projeksiyonda işe yarar. PowerPoint'te imleci lazere çevirmek için bilgisayarda Ctrl+L'ye bas. Karart, Google Slaytlar ve PowerPoint'te ekranı karartır; yeniden basınca açar.</p>`;
window.sesTusu = y => { if ($("#t_sure")) { if (vur(0, y > 0 ? "pgdn" : "pgup")) { titret(); notGit(y); } } };
function sunumBagla() { const x = $("#t_imyuz"); if (x) yuzey(x); if ($("#t_hava")) { jiroAc(); havaBagla($("#t_hava")); if (K.hsur) yerel("jiroTut", true); } else yerel("jiroKapat"); }

// ---- barkod ------------------------------------------------------------------------------------------------------------------------
const BK_SON = [["\n", "Enter"], ["\t", "Tab"], ["", "Hiçbir şey"]];
const barkodS = () => `${ust("Barkod okuyucu", yuv("isik", "fener", "Işık", 'id="t_isik" hidden') + yuv("bkliste", "liste", "Son okunanlar") + yuv("sayfa", "ayar", "Barkod ayarı", 'data-v="barkodayar"'))}${drm()}<div class="sahne"><video id="t_vid" playsinline muted></video><i class="cer"></i><p id="t_bkm">Barkodu ya da karekodu çerçeveye getir</p></div>
  <div class="okd" id="t_okd">${okunanM()}</div>`;
const okunanM = () => Z.kod ? `<b>${kac(Z.kod.slice(0, 80))}</b><small>${Z.ayni ? "Aynı barkod, yeniden yazılmadı" : Z.kodY ? `Yazıldı${K.bkson === "\n" ? ", Enter basıldı" : ""} · ${Z.say} okutma` : "Yazılmadı"}</small>${Z.ayni ? `<button class="iki genis" data-a="bkyolla">Yine de yaz</button>` : K.bkoto && Z.kodY ? "" : `<button class="ana genis" data-a="bkyolla">Bilgisayara yaz</button>`}` : `<p class="not">Numara, bilgisayarda imlecin durduğu yere klavyeyle yazılmış gibi çıkar. Önce doğru kutuya tıkla. İlk denemeyi Not Defteri'nde yap.</p>`;
function bkYaz() { const x = $("#t_okd"); if (x) x.innerHTML = okunanM(); }
function okundu(m) {
  const z = Date.now(); if (m === Z.kod && z - Z.kodZ < 1500) { Z.kodZ = z; return; }                 // aynı kod çerçevede durdukça bir kez yazılır
  const ayni = K.bktek && m === Z.kod && Z.kodY; Z.kod = m; Z.kodZ = z; Z.ayni = ayni; if (ayni) { yerel("titre", 30); bkYaz(); return; }
  Z.kodY = false; Z.okl = [{ m, z: new Date() }].concat(Z.okl || []).slice(0, 100); yerel("titre", 70); const s = $(".sahne"); if (s) { s.classList.add("ok"); setTimeout(() => s.classList.remove("ok"), 500); } if (K.bkoto) kodYolla(); else bkYaz();
}
const kodMetni = m => K.bkon + m.replace(/[\u0000-\u0008\u000b-\u001f]/g, "") + K.bkek + K.bkson;
/** Son okunanlar yalnız bellektedir; uygulama kapanınca gider. */
function bkListe() { const l = Z.okl || []; pencere("bkl", `<h2>Son okunanlar</h2>${l.length ? `<p class="not">Yeniden yazmak için dokun. Liste kaydedilmez, uygulama kapanınca silinir.</p><div class="grp">${l.map((x, i) => `<button class="sat" data-a="bkyine" data-i="${i}"><span><b class="sayi">${kac(x.m.slice(0, 60))}</b><small>${saatYaz(x.z)}</small></span></button>`).join("")}</div><div class="cift"><button class="iki" data-a="bkkopya">Kopyala</button><button class="iki" data-a="bkpaylas">Paylaş</button><button class="iki uyari" data-a="bksil">Temizle</button></div>` : '<p class="not">Bu açılışta barkod okutmadın.</p>'}<button class="bag tek" data-a="kapat">Kapat</button>`); }
function kodYolla() { Z.ayni = false; if (yolla(kodMetni(Z.kod))) { Z.kodY = true; Z.say = (Z.say || 0) + 1; } bkYaz(); }
async function kameraAc() {
  const v = $("#t_vid"); if (!v || Z.akis || Z.acil) return; Z.acil = true;
  try {
    const a = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } } }); Z.acil = false;
    if (!v.isConnected || document.hidden) { a.getTracks().forEach(t => t.stop()); return; }
    Z.akis = a; const iz = a.getVideoTracks()[0]; let y = {}; try { y = iz.getCapabilities ? iz.getCapabilities() : {}; if ((y.focusMode || []).includes("continuous")) await iz.applyConstraints({ advanced: [{ focusMode: "continuous" }] }); } catch (x) {} v.srcObject = a; await v.play().catch(() => {}); if (y.torch && $("#t_isik")) $("#t_isik").hidden = false; Z.tur = 0; bak();
  } catch (x) { Z.acil = false; const m = $("#t_bkm"); if (m) m.innerHTML = 'Kamera açılamadı. <button class="ana" data-a="izinayar">İzni denetle</button>'; }
}
function kameraKapat() { clearTimeout(Z.bz); if (Z.akis) Z.akis.getTracks().forEach(t => t.stop()); Z.akis = null; Z.isik = false; Z.aday = ""; }
function bak() {
  const v = $("#t_vid"); if (!v || !Z.akis) return; const w = v.videoWidth, h = v.videoHeight; let m = "";
  if (w) {
    const c = Z.c || (Z.c = document.createElement("canvas")), x = c.getContext("2d", { willReadFrequently: true }); Z.tur++;
    if (Z.tur % 3) {                                                                    // iki karede çizgili barkod, birinde karekod
      const ky = Math.round(h * .5), o = Math.min(1, 1200 / w), W = c.width = Math.round(w * o), H = c.height = Math.round(ky * o); x.drawImage(v, 0, (h - ky) / 2, w, ky, 0, 0, W, H);
      const p = x.getImageData(0, 0, W, H).data, g = Z.g && Z.g.length === W * H ? Z.g : (Z.g = new Uint8Array(W * H)); for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = p[j] * 77 + p[j + 1] * 150 + p[j + 2] * 29 >> 8;
      const r = BK.oku(g, W, H); if (r) { if (Z.aday === r.m) m = r.m; Z.aday = r.m; }                  // iki karede aynı çıkmayan kod yazılmaz
    } else { const o = Math.min(1, 720 / Math.max(w, h)); c.width = Math.round(w * o); c.height = Math.round(h * o); x.drawImage(v, 0, 0, c.width, c.height); const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (r && r.data) m = r.data; }
  }
  if (m) okundu(m); Z.bz = setTimeout(bak, 60);
}

// ---- düğme paneli ----------------------------------------------------------------------------------------------------------------------
const kisaAd = d => d.t === "y" ? "Yazı" : d.t === "m" ? "Medya" : d.t === "d" ? d.s.length + " adım" + (d.kez > 1 ? " × " + d.kez : "") : MODLAR.filter(m => d.mod & m[0]).map(m => m[1]).concat(d.k ? [d.k.length === 1 ? (d.k === "i" ? "İ" : d.k.toLocaleUpperCase("tr")) : TUS_AD[d.k] || d.k] : []).join(" + ");
const panelS = () => `${ust("Düğme paneli", yuv("panduz", Z.duz ? "tamam" : "kalem", Z.duz ? "Bitti" : "Düzenle"))}${drm()}${panelG()}${K.panel.length ? `<div class="pan">${K.panel.map((d, i) => grupA(d) !== K.pang ? "" : `<button class="tus" data-a="pan" data-i="${i}"><b>${kac(d.ad)}</b><small>${Z.duz ? "Düzenle" : kac(kisaAd(d))}</small></button>`).join("")}</div>` : bos("panel", "Panel boş", "Sık kullandığın kısayolu ya da hazır yazıyı düğme yap.")}
  <div class="cift"><button class="iki" data-a="panyeni">${ik("arti")}Yeni düğme</button><button class="iki" data-a="sayfa" data-v="paketler">Hazır paketler</button></div>${Z.duz ? `<div class="grp" style="margin-top:14px">${gruplar().length > 1 ? satir("grupsil", "cop", "“" + K.pang + "” grubunu sil", "") : ""}${satir("panver", "paylas", "Paneli dosya olarak paylaş", "Başka telefona aktarmak için")}${satir("panal", "yukari", "Dosyadan panel al", "")}${satir("pansifir", "yenile", "Hazır düğmelere dön", "")}</div>` : ""}<p class="not">Kısayollar Windows'a göredir. Hazır yazılar telefonunda ve yedeğinde açık durur; şifre yazma.</p>`;
/** Grup çipleri; tek grup varsa görünmez. */
function panelG() { const g = gruplar(); if (!g.includes(K.pang)) K.pang = g[0] || "Panelim"; return g.length > 1 ? cipler("pangrup", g.map(x => [x, x]), K.pang, true) : ""; }
const DIZI_HATA = { bag: "Bir cihaza bağlı değilsin ya da dizi çok uzun", adim: "Dizideki bir tuş seçili klavye düzeninde yok", bos: "Dizi boş" };
function diziBas(d) { if (!bagli()) { bagYok(); return; } const r = yerel("makro", JSON.stringify(d.s), K.duzen, K.olu, K.ms, d.kez); if (r) { serit(DIZI_HATA[r] || "Dizi çalışmadı"); return; } titret(); const sn = d.s.reduce((t, a) => t + (a.t === "b" ? a.n : 60), 0) * d.kez; if (sn > 1500) { Z.dizi = true; serit(d.ad + " çalışıyor", "Durdur", () => yerel("yaziDur")); } }
function panBas(d) { if (d.t === "d") diziBas(d); else if (d.t === "y") { if (yolla(d.m + (d.e ? "\n" : ""))) titret(); } else if (d.t === "m") { if (!bagli()) { bagYok(); return; } titret(); yerel("medya", Number(d.k), true); setTimeout(() => yerel("medya", Number(d.k), false), 60); } else if (vur(d.mod, d.k)) titret(); }
function panForm(d, i, adim) {
  const t = d.t || "k", once = S.pencere === "pan" && S.pan; S.pan = { i, d, a: adim, ilk: once ? once.ilk : JSON.stringify(panIz(d)) };
  pencere("pan", `<form id="g_pan"><h2>${i < 0 ? "Yeni düğme" : "Düğmeyi düzenle"}</h2>${bolme("pantur", [["k", "Kısayol"], ["y", "Hazır yazı"], ["m", "Medya"], ["d", "Dizi"]], t)}${alan("f_pad", "Düğmenin adı", d.ad || "", 'maxlength="24" placeholder="Örnek: Yapıştır"')}
  ${t === "d" ? diziForm(d) : t === "k" ? `<div class="mods">${MODLAR.map(m => `<label class="${d.mod & m[0] ? "sec" : ""}"><input type="checkbox" data-d="panmod" data-v="${m[0]}" ${d.mod & m[0] ? "checked" : ""}>${m[1]}</label>`).join("")}</div><label class="alan"><span>Tuş</span><select id="f_pk">${[["", "Yok"]].concat(tusSecenek()).map(x => `<option value="${x[0]}" ${x[0] === (d.k || "") ? "selected" : ""}>${kac(x[1])}</option>`).join("")}</select></label>`
    : t === "y" ? `<label class="alan"><span>Yazılacak metin</span><textarea id="f_pm" maxlength="2000">${kac(d.m || "")}</textarea></label>${anahtar("f_pe", "Sonunda Enter bas", "", d.e)}` : `<label class="alan"><span>Görev</span><select id="f_pk">${Object.keys(MEDYA).map(k => `<option value="${k}" ${k === String(d.k) ? "selected" : ""}>${MEDYA[k]}</option>`).join("")}</select></label>`}
  <button class="ana genis">Kaydet</button>${i >= 0 ? `<div class="cift"><button type="button" class="iki" data-a="pankay" data-y="-1" ${komsu(i, -1) >= 0 ? "" : "disabled"}>Öne al</button><button type="button" class="iki" data-a="pankay" data-y="1" ${komsu(i, 1) >= 0 ? "" : "disabled"}>Arkaya al</button><button type="button" class="iki uyari" data-a="pansil">Sil</button></div>` : ""}</form>`, () => panKapandi());
}
/** Tuş dizisi düzenleyicisi: adımlar sırayla basılır. */
function diziForm(d) {
  const s = d.s || (d.s = []), a = S.pan.a || (S.pan.a = { t: "k", mod: 0, k: "", m: "", n: 500 });
  return `<div class="grp diz">${s.map((x, i) => `<div class="sat"><i class="no">${i + 1}</i><span><b>${kac(adimAd(x))}</b></span>${i ? `<button type="button" class="yu" data-a="adyuk" data-i="${i}" aria-label="Yukarı al">${ik("yukari")}</button>` : ""}<button type="button" class="yu" data-a="adsil" data-i="${i}" aria-label="Adımı sil">${ik("kapat")}</button></div>`).join("") || '<p class="not">Henüz adım yok. Aşağıdan ekle; düğmeye basınca adımlar sırayla çalışır.</p>'}</div>
  ${bolme("adtur", [["k", "Tuş"], ["y", "Yazı"], ["b", "Bekle"], ["m", "Medya"]], a.t)}${a.t === "k" ? `<div class="mods">${MODLAR.map(m => `<label class="${a.mod & m[0] ? "sec" : ""}"><input type="checkbox" data-d="admod" data-v="${m[0]}" ${a.mod & m[0] ? "checked" : ""}>${m[1]}</label>`).join("")}</div><label class="alan"><span>Tuş</span><select id="f_ak">${[["", "Yok"]].concat(tusSecenek()).map(x => `<option value="${x[0]}" ${x[0] === a.k ? "selected" : ""}>${kac(x[1])}</option>`).join("")}</select></label>`
    : a.t === "y" ? `<label class="alan"><span>Yazılacak metin</span><textarea id="f_am" maxlength="500">${kac(a.m)}</textarea></label>` : a.t === "b" ? `<label class="alan"><span>Bekleme</span><select id="f_an">${[100, 250, 500, 1000, 2000, 3000, 5000, 10000].map(n => `<option value="${n}" ${n === Number(a.n) ? "selected" : ""}>${(n / 1000).toLocaleString("tr")} saniye</option>`).join("")}</select></label>` : `<label class="alan"><span>Görev</span><select id="f_ak">${Object.keys(MEDYA).map(k => `<option value="${k}" ${k === String(a.k) ? "selected" : ""}>${MEDYA[k]}</option>`).join("")}</select></label>`}
  <button type="button" class="iki genis" data-a="adekle">${ik("arti")}Adımı ekle</button><label class="alan"><span>Kaç kez</span><select id="f_kez">${[1, 2, 3, 5, 10, 20, 50].map(n => `<option ${n === (d.kez || 1) ? "selected" : ""}>${n}</option>`).join("")}</select></label>`;
}
function adimOku() { const a = S.pan.a; if (!a) return; if ($("#f_ak")) a.k = deger("f_ak"); if ($("#f_am")) a.m = deger("f_am"); if ($("#f_an")) a.n = Number(deger("f_an")); if ($("#f_kez")) S.pan.d.kez = Number(deger("f_kez")); }
function diziCiz() { const a = S.pan.a, y = $(".pencere").scrollTop; S.pan.d.ad = deger("f_pad").trim(); panForm(S.pan.d, S.pan.i, a); $(".pencere").scrollTop = y; }
function panOku() { const d = S.pan.d; d.ad = deger("f_pad").trim(); if (d.t === "d") adimOku(); else if ((d.t || "k") === "y") { d.m = deger("f_pm"); d.e = deger("f_pe"); } else d.k = deger("f_pk"); return d; }

// ---- oyun kolu ------------------------------------------------------------------------------------------------------------------------------
const kolS = () => `<div class="kol" id="t_kol">${yuv("geri", "geri", "Geri")}${yuv("sayfa", "ayar", "Kol ayarı", 'data-v="kolayar" style="margin-left:24px"')}<div class="cbk" data-c="s"><i></i></div><div class="cbk" data-c="g"><i></i></div>${["l1", "l2", "r1", "r2", "sec", "bas", "y", "x", "b", "a", "yukari", "sol", "sag", "asagi"].map(k => `<button class="tus ${/^[abxy]$/.test(k) ? "yv" : ""}" data-k="${k}">${{ yukari: "▲", asagi: "▼", sol: "◀", sag: "▶", sec: "Seç", bas: "Başlat" }[k] || k.toUpperCase()}</button>`).join("")}</div>`;
function kolDiz() {
  const e = $("#t_kol"); if (!e) return; const w = e.clientWidth, h = e.clientHeight, u = Math.min(h / 9, w / 18), yer = (k, x, y, a, b) => { const q = $(k, e); q.style.left = x - a / 2 + "px"; q.style.top = y - b / 2 + "px"; q.style.width = a + "px"; q.style.height = b + "px"; }, B = k => `[data-k=${k}]`;
  yer("[data-c=s]", 3 * u, 4 * u, 4.2 * u, 4.2 * u); yer("[data-c=g]", w - 6.1 * u, h - 1.95 * u, 3.4 * u, 3.4 * u);
  const ax = w - 2.9 * u, ay = 4 * u, s = 1.75 * u; yer(B("y"), ax, ay - 1.45 * u, s, s); yer(B("a"), ax, ay + 1.45 * u, s, s); yer(B("x"), ax - 1.45 * u, ay, s, s); yer(B("b"), ax + 1.45 * u, ay, s, s);
  const dx = 6.1 * u, dy = h - 1.95 * u, t = 1.25 * u; yer(B("yukari"), dx, dy - t, t, t); yer(B("asagi"), dx, dy + t, t, t); yer(B("sol"), dx - t, dy, t, t); yer(B("sag"), dx + t, dy, t, t);
  yer(B("l2"), 1.5 * u, .75 * u, 2.2 * u, 1.1 * u); yer(B("l1"), 4 * u, .75 * u, 2.2 * u, 1.1 * u); yer(B("r2"), w - 1.5 * u, .75 * u, 2.2 * u, 1.1 * u); yer(B("r1"), w - 4 * u, .75 * u, 2.2 * u, 1.1 * u); yer(B("sec"), w / 2 - 1.3 * u, h * .5, 2.2 * u, 1.05 * u); yer(B("bas"), w / 2 + 1.3 * u, h * .5, 2.2 * u, 1.05 * u);
}
function kolBagla(el) {
  const p = new Map(), dug = {}, cb = { s: [0, 0], g: [0, 0] }, ctus = {}; Z.kolD = { dug, cb };
  const gonder = () => { let d = 0; for (const k in dug) if (dug[k] && k in KOL_NO) d |= 1 << KOL_NO[k]; const x = (dug.sag ? 1 : 0) - (dug.sol ? 1 : 0), y = (dug.asagi ? 1 : 0) - (dug.yukari ? 1 : 0), yon = x || y ? { "0,-1": 0, "1,-1": 1, "1,0": 2, "1,1": 3, "0,1": 4, "-1,1": 5, "-1,0": 6, "-1,-1": 7 }[x + "," + y] : 8; yerel("kol", d, yon, cb.s[0], cb.s[1], cb.g[0], cb.g[1]); };
  const dugme = (k, b) => { if (!!dug[k] === b) return; dug[k] = b; if (b) titret(); $(`[data-k=${k}]`, el).classList.toggle("basili", b); if (K.kolmod === "tus") { const a = K.esle[k]; if (a) yerel("tus", a, K.duzen, b); } else gonder(); };
  const cubuk = (c, x, y) => {
    const o = Math.hypot(x, y), b = o > 1 ? o : 1; x /= b; y /= b; if (o < .12) x = y = 0; cb[c] = [x, y]; const i = $(`[data-c=${c}] i`, el); i.style.transform = `translate(${x * 90}%,${y * 90}%)`;
    if (K.kolmod !== "tus") { gonder(); return; } if (c === "g") return;                  // tuş kipinde sağ çubuk fareyi sürer (aşağıda)
    for (const [k, v] of [["yukari", y < -.4], ["asagi", y > .4], ["sol", x < -.4], ["sag", x > .4]]) if (!!ctus[k] !== v) { ctus[k] = v; const a = K.esle[k]; if (a) yerel("tus", a, K.duzen, v); }
  };
  Z.kolZ = setInterval(() => { const g = cb.g; if (K.kolmod === "tus" && (g[0] || g[1])) yerel("fare", g[0] * 14 * K.fhiz, g[1] * 14 * K.fhiz); }, 16);
  const cyer = (c, v) => { const r = $(`[data-c=${c}]`, el).getBoundingClientRect(); cubuk(c, (v.clientX - r.left - r.width / 2) / (r.width * .42), (v.clientY - r.top - r.height / 2) / (r.height * .42)); };
  /** Parmak düğmeden düğmeye kayabilir (yön tuşları): altındaki düğme her harekette yeniden bulunur. */
  const bul = v => { const x = document.elementFromPoint(v.clientX, v.clientY), q = x && x.closest("[data-k]"); return q ? q.dataset.k : ""; };
  el.addEventListener("pointerdown", v => { const c = v.target.closest("[data-c]"), k = v.target.closest("[data-k]"); if (!c && !k) return; v.preventDefault(); if (!bagli()) { bagYok(); return; } try { el.setPointerCapture(v.pointerId); } catch (x) {} p.set(v.pointerId, c ? { c: c.dataset.c } : { k: k.dataset.k }); if (c) cyer(c.dataset.c, v); else dugme(k.dataset.k, true); });
  el.addEventListener("pointermove", v => { const o = p.get(v.pointerId); if (!o) return; if (o.c) { cyer(o.c, v); return; } const k = bul(v); if (k === o.k) return; if (o.k) dugme(o.k, false); o.k = k; if (k) dugme(k, true); });
  const bit = v => { const o = p.get(v.pointerId); if (!o) return; p.delete(v.pointerId); if (o.c) cubuk(o.c, 0, 0); else if (o.k) dugme(o.k, false); }; el.addEventListener("pointerup", bit); el.addEventListener("pointercancel", bit);
}

// ---- daha, ayarlar -----------------------------------------------------------------------------------------------------------------------------
const dahaS = () => `${ust("Daha")}${drm()}<div class="grp">${satir("sayfa", "jiro", "Hava faresi", "Telefonu havada oynat, imleç gitsin", 'data-v="hava"')}${satir("sayfa", "barkod", "Barkod okuyucu", "Kamera okur, numara bilgisayarda yazılır", 'data-v="barkod"')}${satir("sayfa", "panel", "Düğme paneli", "Kısayol, hazır yazı ve tuş dizileri", 'data-v="panel"')}${satir("sayfa", "sayi", "Sayı takımı", "Tabloya sayı girmek için", 'data-v="sayi"')}${satir("sayfa", "ara", "Kısayol bul", "Ne yapacağını yaz, tuşları o bassın", 'data-v="kisa"')}${satir("sayfa", "sunum", "Sunum", "Sayfa geçir, süreyi izle", 'data-v="sunum"')}${satir("sayfa", "kol", "Oyun kolu", "Telefonu yan tut, oyna", 'data-v="kol"')}${satir("sayfa", "pc", "Bilgisayar uyumasın", "İndirme ya da kopyalama sürerken", 'data-v="uyanik"')}</div><div class="grp" style="margin-top:14px">${satir("sayfa", "bt", "Neden bağlanmıyor?", "Windows, Android TV ve Mac", 'data-v="neden"')}${satir("sayfa", "bilgi", "Nasıl kullanılır?", "Bağlanma ve sık sorulanlar", 'data-v="yardim"')}${satir("sayfa", "ayar", "Ayarlar", "", 'data-v="ayar"')}</div>`;
const duzenA = () => `<div class="grp">${secim("a_duzen", "Karşıdaki klavye düzeni", "Bilgisayarda hangi klavye seçiliyse o", DUZEN, K.duzen)}${secim("a_ms", "Yazma hızı", "Harf atlıyorsa yavaşlat", HIZ, K.ms)}${anahtar("a_olu", "Windows gibi yaz", "^ ve ~ işaretleriyle â, î, û. Mac ve Linux'ta yanlış çıkarsa kapat", K.olu)}${satir("duzbul", "ara", "Düzeni bul", "Üç harf yazar, çıkana göre seçer")}${satir("klavdene", "klavye", "Klavyeyi dene", "Bütün harfleri karşıya yazar")}</div>`;
const fareA = () => `<div class="grp">${secim("a_fhiz", "İmleç hızı", "", [[.6, "Yavaş"], [1, "Orta"], [1.5, "Hızlı"], [2.2, "Çok hızlı"]], K.fhiz)}${secim("a_fivme", "İvme", "Hızlı hareket imleci daha uzağa götürür", IVME, K.fivme)}${secim("a_thiz", "Kaydırma hızı", "Sayfanın kayma hızı", THIZ, K.thiz)}${anahtar("a_dogal", "Sayfa parmağı izlesin", "Kapalıyken fare tekerleği gibi ters kayar", K.dogal)}${anahtar("a_serit", "Sağ kenarda kaydırma şeridi", "Tek parmakla sayfa kaydırmak için", K.serit)}${anahtar("a_solel", "Sol el düzeni", "Düğmelerin ve şeridin yeri değişir", K.solel)}${yerel("jiroVar") ? anahtar("a_hsur", "Hava faresi basmadan oynasın", "Kapalıyken yalnız ekrana basarken oynar", K.hsur) : ""}</div>`;
const THIZ = [[.4, "Yavaş"], [1, "Orta"], [2, "Hızlı"], [3.5, "Çok hızlı"]], IVME = [[0, "Kapalı"], [.5, "Az"], [1, "Orta"], [1.6, "Çok"]];
const barkodA = () => `<div class="grp">${secim("a_bkson", "Numaranın sonunda bas", "", BK_SON, K.bkson)}${anahtar("a_bkoto", "Seri okutma", "Okununca hemen yazar. Kapalıyken önce sana gösterir", K.bkoto)}${anahtar("a_bktek", "Aynı barkodu art arda yazma", "Arada başka barkod okutunca yeniden yazar", K.bktek)}</div>${alan("a_bkon", "Numaranın başına eklenecek", K.bkon, 'maxlength="40" placeholder="Boş bırakabilirsin"')}${alan("a_bkek", "Numaranın sonuna eklenecek", K.bkek, 'maxlength="40" placeholder="Boş bırakabilirsin"')}<p class="not">EAN-13, EAN-8, UPC-A, Code 128, Code 39, ITF-14 ve karekod okur. Okutulan numaralar saklanmaz.</p>`;
const yardimS = () => `${ust("Nasıl kullanılır?")}${hareketK()}<div class="kart"><h2>Bağlanma</h2><p class="not">Bilgisayara program kurulmaz; telefon Bluetooth klavye ve fare gibi eşleşir. İlk eşleştirmede uygulama açık ve ekranda olmalı.</p></div><div class="kart"><h2>Bilgisayar telefonu görüyor ama kumanda çalışmıyor</h2><p class="not">Telefon daha önce başka bir iş için eşleşmiştir. Hem bilgisayardan hem telefonun Bluetooth ayarından eşleşmeyi sil, uygulamayı aç, yeniden eşleştir.</p></div><div class="kart"><h2>Yanlış harf çıkıyor</h2><p class="not">Klavye harfi değil tuşun yerini yollar. Klavye ayarında, bilgisayarda seçili olan düzeni seç.</p></div><div class="kart"><h2>Oyun kolu tanınmıyor</h2><p class="not">Birçok bilgisayar oyunu yalnız Xbox kolu tanır. Kol ayarından “Klavye tuşları”nı seç; düğmeler o zaman klavye tuşu basar.</p></div><div class="kart"><h2>Kendiliğinden kopuyor</h2><p class="not">Başka uygulamaya geçince bağlantı sürsün diye bildirim çıkar. Telefonun pil ayarında bu uygulamaya “Kısıtlama yok” ver.</p></div>`;
const ayarS = () => `${ust("Ayarlar")}<h2 class="bs">Klavye</h2>${duzenA()}<h2 class="bs">Fare</h2>${fareA()}<h2 class="bs">Barkod okuyucu</h2>${barkodA()}<h2 class="bs">Genel</h2><div class="grp">${anahtar("a_titre", "Düğmelerde titreşim", "", K.titre)}${anahtar("a_ekran", "Bağlıyken ekran kapanmasın", "", K.ekran)}</div>${temelAyarlar()}<p class="not">Yazdıkların, konuştukların ve okuttuğun barkodlar bu uygulamada saklanmaz; Bluetooth ile yalnız bağlı cihaza gider. Konuşarak yazmayı telefonunun ses hizmeti yazıya çevirir.</p>`;
const kolA = () => `${ust("Oyun kolu ayarı")}${bolme("kolmod", [["kol", "Oyun kolu"], ["tus", "Klavye tuşları"]], K.kolmod)}<p class="not">${K.kolmod === "kol" ? "Telefon gerçek bir oyun kolu gibi görünür. Oyun tanımazsa “Klavye tuşları”nı dene." : "Her düğme aşağıda seçtiğin klavye tuşuna basar. Sol çubuk da yön tuşlarını, sağ çubuk fareyi oynatır."}</p>${K.kolmod === "tus" ? `${kolHS()}<div class="kart" style="padding:0 16px">${KOL_TUS.map(x => `<label class="esl"><span>${x[1]}</span><select data-d="esle" data-k="${x[0]}">${[["", "Yok"]].concat(tusSecenek()).map(y => `<option value="${y[0]}" ${y[0] === K.esle[x[0]] ? "selected" : ""}>${kac(y[1])}</option>`).join("")}</select></label>`).join("")}</div><button class="bag tek" data-a="eslesifir">Baştaki tuşlara dön</button>` : ""}`;

const esleVar = () => KOL_TUS.reduce((o, x) => { o[x[0]] = x[2]; return o; }, {});
/** Yedekten ya da dosyadan gelen kayıt: bozuk düğmeler ve tanınmayan seçenekler atılır. */
function duzelt() {
  const sec = (l, v, y) => l.some(x => x === v) ? v : y, tamamT = k => k === "" || k in TUS_AD || HARFLER.includes(k), kisa = v => typeof v === "string" ? v.slice(0, 40) : ""; K.duzen = sec(DUZEN.map(x => x[0]), K.duzen, "trq"); K.ms = sec(HIZ.map(x => x[0]), K.ms, 8); K.fivme = sec(IVME.map(x => x[0]), K.fivme, 1); K.sunhedef = sec(HEDEF, K.sunhedef, 0); K.sunbas = sec(Object.keys(SUNB), K.sunbas, "f5"); K.bkon = kisa(K.bkon); K.bkek = kisa(K.bkek); if (typeof K.pang !== "string") K.pang = ""; K.thiz = sec(THIZ.map(x => x[0]), K.thiz, 1); K.den = K.den & 7; if (typeof K.sunnot !== "string") K.sunnot = ""; K.sunnot = K.sunnot.slice(0, 20000); chzDuz(sec); K.fhiz = sec([.6, 1, 1.5, 2.2], K.fhiz, 1); K.bkson = sec(["\n", "\t", ""], K.bkson, "\n"); K.kolmod = sec(["kol", "tus"], K.kolmod, "kol");
  K.panel = (Array.isArray(K.panel) ? K.panel : HAZIR).map(dugmeDuz).filter(Boolean).slice(0, 120);
  const e = esleVar(); for (const k in e) if (typeof K.esle[k] === "string" && tamamT(K.esle[k])) e[k] = K.esle[k]; K.esle = e;
}
const genis = () => $("#govde").classList.add("genisle"), dar = () => $("#govde").classList.remove("genisle"), nedenP = () => S.yol[S.yol.length - 1].p, nedenG = p => { Object.assign(nedenP(), p); ciz(); }, komsu = (i, y) => { for (let j = i + y; j >= 0 && j < K.panel.length; j += y) if (i >= 0 && grupA(K.panel[j]) === grupA(K.panel[i])) return j; return -1; }, havaAcildi2 = () => { if (yerel("jiroVar")) { jiroAc(); if (K.hsur) yerel("jiroTut", true); } }, sunumBagla2 = () => { if ($("#t_hava")) havaAcildi2(); };
Tatli.baslat({
  id: "kumanda", ad: "Bluetooth Kumanda", varsayilan: { duzen: "trq", ms: 8, olu: true, fhiz: 1, fivme: 1, solel: false, hsur: false, sunhedef: 0, sunbas: "f5", sunses: false, bkon: "", bkek: "", bktek: false, pang: "", dogal: true, serit: false, bkson: "\n", bkoto: true, titre: true, ekran: true, panel: HAZIR, kolmod: "kol", esle: esleVar(), oldu: 0, thiz: 1, den: 0, sunnot: "", chz: {} },
  basla() { duzelt(); S.mod = 0; yerel("hidBaslat", false); oku(); if (bagli()) { Z.chzA = D.cihaz.adres; chzGeldi(); } yerel("ekranAcik", bagli() && K.ekran); }, yedek: () => true, yedekGeldi: () => { duzelt(); delete K.chzBek; if (bagli()) chzGeldi(); }, dosyaGeldi: panelAl, mesgul: () => bagli() || !!Z.akis,
  yenilik: { 5: [["Klavye ayarın korunur", "Bağlanmadan önce seçtiğin klavye düzeni, bağlanınca o cihaza geçer."]], 4: [["Kısayol bul", "Daha sekmesinde: ne yapmak istediğini yaz, dokun, bilgisayarda olsun. İstersen paneline ekle."], ["Yazdığın kaybolmaz", "Düğme penceresi yanlışlıkla kapanırsa geri açabilirsin."], ["Bilgisayar uyumasın", "Uzun bir iş sürerken imleci ara ara oynatır, ekran kapanmaz. Daha sekmesinde."]], 3: [["Çalıştığını gör", "Bağlanınca fareyi, klavyeyi ve sesi sırayla dener. Karşıda çıkan harflerden klavye düzenini bulur."], ["Her cihaz kendi ayarıyla", "Cihaza ad ver, bağlanınca açılacak ekranı seç. Klavye düzeni cihaza göre hatırlanır."], ["Tablette fare ve klavye yan yana", "Yatay tutunca sayı takımı da görünür."], ["Konuşma notları", "Sunumda notun telefonda durur, sayfayla ilerler."], ["Toplantı, film ve Mac paketleri", "Oyun kolu için de üç hazır eşleme var."]], 2: [["Cihazlar arasında geçiş", "Bilgisayar ve televizyon arasında tek dokunuşla geç. Bağlantı kopunca kendiliğinden yeniden dener."], ["Hava faresi", "Telefonu oynat, imleç gitsin."], ["Sunum", "Süre uyarısı, ekranı karartma ve ses tuşuyla sayfa geçirme."], ["Hazır düğme paketleri", "Kendi tuş dizini kur, panelini dosya olarak paylaş."], ["Uzun yazı ve seri barkod", "Panodaki yazıyı gönder, barkodları art arda okut."]] },
  sekmeler: [{ id: "bag", ad: "Bağlantı", ikon: "bt", ciz: bagS }, { id: "fare", ad: "Fare", ikon: "fare", tam: true, ciz: fareS, acildi() { S.yz = ""; genis(); yuzey($("#t_yuz")); }, yenilendi() { yuzey($("#t_yuz")); const x = $("#f_yaz"); if (x) S.yz = x.value; }, kapandi() { S.yz = ""; S.mod = 0; dar(); hepsiBirak(); } },
    { id: "klavye", ad: "Klavye", ikon: "klavye", ciz: klavyeS, acildi() { S.yz = ""; genis(); }, yenilendi() { const x = $("#f_yaz"); if (x) S.yz = x.value; }, kapandi() { S.yz = ""; S.mod = 0; Z.gizli = false; dar(); hepsiBirak(); } }, Object.assign({ id: "tv", ad: "Kumanda", ikon: "tv", ciz: tvS, acildi: genis }, { kapandi() { dar(); hepsiBirak(); } }), { id: "daha", ad: "Daha", ikon: "daha", ciz: dahaS }],
  sayfalar: {
    uyanik: { ciz: uyanikS, kapandi: uyanikDur },
    kisa: { ciz: kisaS, acildi: kisaYaz, yenilendi: kisaYaz, kapandi() { Z.ks = ""; } },
    chz: { ciz: chzS }, sayi: { ciz: sayiS, kapandi: hepsiBirak }, sunnot: { ciz: sunNotS, kapandi() { kaydet(); } }, denetim: { ciz: () => ust("Denetim") + denetimKart() }, ayar: { ciz: ayarS }, fareayar: { ciz: () => ust("Fare ayarı") + fareA() }, klavyeayar: { ciz: () => ust("Klavye ayarı") + duzenA() }, sunumayar: { ciz: sunumA }, neden: { ciz: nedenS }, paketler: { ciz: paketS }, uzun: { ciz: uzunS, kapandi() { Z.uz = deger("f_uz") || Z.uz; } }, hava: { tam: true, ciz: havaS, acildi: havaAcildi, onde: havaAcildi2, kapandi() { havaKapandi(); hepsiBirak(); } }, barkodayar: { ciz: () => ust("Barkod ayarı") + barkodA() }, yardim: { ciz: yardimS }, kolayar: { ciz: kolA },
    panel: { ciz: panelS, acildi: genis, kapandi() { Z.duz = false; dar(); } }, sunum: { tam: true, ciz: sunumS, acildi() { Z.sunU = Z.sunU || {}; Z.sunZ = setInterval(sunumT, 250); yerel("ekranAcik", true); yerel("sesTus", K.sunses); sunumBagla(); }, yenilendi: sunumBagla, onde: sunumBagla2, kapandi() { clearInterval(Z.sunZ); yerel("sesTus", false); yerel("jiroKapat"); yerel("ekranAcik", bagli() && K.ekran); hepsiBirak(); } },
    barkod: { tam: true, ciz: barkodS, acildi() { Z.kod = ""; Z.say = 0; yerel("ekranAcik", true); izin("kamera", () => kameraAc()); }, onde: kameraAc, arka: kameraKapat, kapandi() { kameraKapat(); Z.kod = ""; yerel("ekranAcik", bagli() && K.ekran); } },
    kol: { tam: true, ciz: kolS, acildi() { yerel("yon", 2); yerel("tamEkran", true); $("#ekran").classList.add("kolda"); kolBagla($("#t_kol")); kolDiz(); window.addEventListener("resize", kolDiz); }, kapandi() { clearInterval(Z.kolZ); window.removeEventListener("resize", kolDiz); yerel("yon", 0); yerel("tamEkran", false); hepsiBirak(); } }
  },
  eylem: Object.assign({
    btac: () => yerel("btAc"), btizin: () => yerel("btIzin"), yeniden: () => { yerel("hidBaslat", true); }, gorunur: () => yerel("gorunur"), baglan: d => { if (yerelVar("baglan")) yerel("baglan", d.v); }, kopar: () => yerel("kopar"), izinayar: () => yerel("ayarAc", "uygulama"),
    sonucpaylas: () => { const a = (navigator.userAgent.match(/\(([^)]*)\)/) || ["", ""])[1].replace(/;?\s*wv\b/, "").replace(/^Linux;\s*/, ""); yerel("paylas", ["Bluetooth Kumanda " + (yerel("surum") || "") + " denetimi", "Telefon: " + a, "Sonuç: " + (SONUC[D.evre] || ["", "Denetleniyor"])[1] + " (" + (D.evre || "başlamadı") + ")", "Bağlanma: " + (bagli() ? "bağlı" : K.oldu ? "daha önce bağlandı" : D.kopma ? "olmadı (" + D.kopma + ")" : "denenmedi")].join("\n")); },
    mod: d => { S.mod ^= Number(d.v); titret(); modCiz(); }, gizli: () => { Z.gizli = !Z.gizli; S.yz = ""; const x = $("#f_yaz"); if (x) { x.value = ""; x.blur(); } ciz(); const y = $("#f_yaz"); if (y) y.focus(); }, konus: () => { if (!bagli()) { bagYok(); return; } yerel("sesAra", "Yazılacak sözü söyle"); },
    guc: () => { const f = () => { if (!bagli()) { bagYok(); return; } yerel("medya", 48, true); setTimeout(() => yerel("medya", 48, false), 80); }; if (!bagli()) { bagYok(); return; } if ((D.cihaz || {}).tur === "pc") sor("Bilgisayar kapansın mı?", "Kapat", f, "Güç düğmesi bilgisayarı uyutabilir ya da kapatabilir. Açık işlerini kaydet."); else f(); },
    sunsure: () => { const f = () => { Z.sunB = 0; Z.sunU = {}; sunumT(); }; if (!Z.sunB) { Z.sunB = Date.now(); Z.sunU = {}; sunumT(); } else if (Date.now() - Z.sunB < 30000) f(); else sor("Süre sıfırlansın mı?", "Sıfırla", f); }, sunbas: () => { const x = SUNB[K.sunbas]; if (vur(x[1], x[2])) { Z.notI = 0; notGit(0); } if (bagli() && !Z.sunB) { Z.sunB = Date.now(); Z.sunU = {}; } }, imlec: () => { Z.imlec = !Z.imlec; yerel("jiroTut", false); ciz(); },
    cihazsec: cihazSec, cihazbag: d => { pencereKapat(); if (!(bagli() && D.cihaz.adres === d.v)) yerel("baglan", d.v); }, kopark: () => { pencereKapat(); yerel("kopar"); }, yenicihaz: () => { pencereKapat(); sekmeAc("bag"); }, btayar: () => yerel("ayarAc", "bluetooth"),
    nedenc: d => { nedenG({ c: d.v, i: 0 }); }, nedeni: d => { const p = nedenP(); nedenG({ i: (p.i || 0) + Number(d.y) }); }, nedeng: d => { nedenG({ i: Number(d.i) }); $("#ekran").scrollTop = 0; }, nedenbas: () => nedenG({ i: 0 }),
    uzpano: () => { const m = yerel("panoOku"); if (!m) { serit("Panoda yazı yok"); return; } Z.uz = String(m).slice(0, 15000); $("#f_uz").value = Z.uz; }, uzyolla: () => { const m = deger("f_uz"); if (!m.trim()) { serit("Yazılacak metni gir"); return; } if (yolla(m)) { Z.uzN = Array.from(m).length; titret(); $("#f_uz").blur(); } }, uzdur: () => yerel("yaziDur"), klavdene: () => sor("Bütün harfler yazılsın mı?", "Yaz", () => yolla(DENEME), "Bilgisayarda Not Defteri'ni aç ve içine tıkla. Çıkan yazıda harfler sırayla ve doğruysa düzen uygundur."),
    paketekle: d => paketEkle(Number(d.i)), pangrup: d => { K.pang = d.v; kaydet(); ciz(); }, panver: panelVer, panal: () => { Z.panAl = true; yerel("dosyaSec"); }, panalekle: () => panalBitir(false), panaldegis: () => panalBitir(true),
    grupsil: () => { const e = K.panel.slice(), g = K.pang; K.panel = K.panel.filter(x => grupA(x) !== g); kaydet(); ciz(); serit(g + " silindi", "Geri al", () => { K.panel = e; K.pang = g; kaydet(); ciz(); }); },
    adtur: d => { adimOku(); const a = S.pan.a; if (a.t !== d.v) a.k = d.v === "m" ? "205" : ""; a.t = d.v; diziCiz(); }, adekle: () => { adimOku(); const a = S.pan.a, s = S.pan.d.s; if (a.t === "k" && !a.k && !a.mod) { serit("Bir tuş seç"); return; } if (a.t === "y" && !a.m) { serit("Yazılacak metni gir"); return; } if (s.length >= 40) { serit("Bir dizide en çok 40 adım olur"); return; } s.push(a.t === "k" ? { t: "k", mod: a.mod, k: a.k } : a.t === "y" ? { t: "y", m: a.m } : a.t === "b" ? { t: "b", n: Number(a.n) } : { t: "m", k: String(a.k) }); if (a.t !== "b") { a.mod = 0; a.k = a.t === "m" ? a.k : ""; a.m = ""; } diziCiz(); },
    adsil: d => { adimOku(); S.pan.d.s.splice(Number(d.i), 1); diziCiz(); }, adyuk: d => { adimOku(); const s = S.pan.d.s, i = Number(d.i), x = s[i]; s[i] = s[i - 1]; s[i - 1] = x; diziCiz(); },
    bkliste: bkListe, bkyine: d => { const x = Z.okl[d.i]; pencereKapat(); Z.kod = x.m; kodYolla(); }, bkkopya: () => { yerel("kopyala", Z.okl.map(x => x.m).reverse().join("\n")); pencereKapat(); serit("Kopyalandı"); }, bksil: () => { const e = Z.okl; Z.okl = []; pencereKapat(); serit("Liste temizlendi", "Geri al", () => { Z.okl = (Z.okl || []).concat(e).slice(0, 100); }); },
    bkyolla: () => kodYolla(), isik: () => { Z.isik = !Z.isik; if (Z.akis) Z.akis.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: Z.isik }] }).catch(() => {}); },
    pan: d => { const x = K.panel[d.i]; if (!x) return; if (Z.duz) panForm(JSON.parse(JSON.stringify(x)), Number(d.i)); else panBas(x); }, panduz: () => { Z.duz = !Z.duz; ciz(); }, panyeni: () => panForm({ t: "k", mod: CTRL, k: "" }, -1),
    pantur: d => { const x = panOku(); if (x.t === d.v) return; x.t = d.v; x.k = d.v === "m" ? "205" : ""; if (d.v === "k" && !Number.isInteger(x.mod)) x.mod = 0; if (d.v === "d") x.s = x.s || []; panForm(x, S.pan.i); }, pankay: d => { const i = S.pan.i, j = komsu(i, Number(d.y)), a = K.panel[i]; if (j < 0) return; const f = panOku(); K.panel[i] = K.panel[j]; K.panel[j] = a; kaydet(); ciz(); panForm(f, j, S.pan.a); },
    pansil: () => { const e = K.panel.slice(); K.panel.splice(S.pan.i, 1); kaydet(); S.pan.tamam = true; pencereKapat(); ciz(); serit("Silindi", "Geri al", () => { K.panel = e; kaydet(); ciz(); }); }, pansifir: () => sor("Hazır düğmelere dönülsün mü?", "Dön", () => geriIs(["panel", "pang"], () => { K.panel = HAZIR.map(x => Object.assign({}, x)); K.pang = ""; }, "Hazır düğmelere dönüldü"), "Kendi eklediklerin ve gruplar silinir."),
    kolmod: d => { K.kolmod = d.v; kaydet(); ciz(); }, eslesifir: () => geriIs(["esle"], () => { K.esle = esleVar(); }, "Baştaki tuşlara dönüldü")
  }, EK_EYLEM, KISA_EYLEM),
  degis: Object.assign({
    a_duzen: x => { K.duzen = x.value; chzYaz(); }, a_ms: x => { K.ms = Number(x.value); chzYaz(); }, a_olu: x => { K.olu = x.checked; chzYaz(); }, a_fhiz: x => { K.fhiz = Number(x.value); kaydet(); }, a_dogal: x => { K.dogal = x.checked; kaydet(); }, a_serit: x => { K.serit = x.checked; kaydet(); }, a_bkson: x => { K.bkson = x.value; kaydet(); }, a_bkoto: x => { K.bkoto = x.checked; kaydet(); }, a_bktek: x => { K.bktek = x.checked; kaydet(); }, a_bkon: x => { K.bkon = x.value.slice(0, 40); kaydet(); }, a_bkek: x => { K.bkek = x.value.slice(0, 40); kaydet(); }, a_fivme: x => { K.fivme = Number(x.value); kaydet(); }, a_solel: x => { K.solel = x.checked; kaydet(); }, a_hsur: x => { K.hsur = x.checked; kaydet(); }, a_sunhedef: x => { K.sunhedef = Number(x.value); Z.sunU = {}; kaydet(); }, a_sunbas: x => { K.sunbas = x.value; kaydet(); }, a_sunses: x => { K.sunses = x.checked; kaydet(); },
    admod: x => { const m = Number(x.dataset.v), a = S.pan.a; a.mod = x.checked ? a.mod | m : a.mod & ~m; x.parentNode.classList.toggle("sec", x.checked); }, a_titre: x => { K.titre = x.checked; kaydet(); }, a_ekran: x => { K.ekran = x.checked; yerel("ekranAcik", bagli() && K.ekran); kaydet(); },
    panmod: x => { const m = Number(x.dataset.v); S.pan.d.mod = x.checked ? S.pan.d.mod | m : S.pan.d.mod & ~m; x.parentNode.classList.toggle("sec", x.checked); }, esle: x => { K.esle[x.dataset.k] = x.value; kaydet(); }
  }, EK_DEGIS),
  girdi: { a_cad: EK_GIRDI.a_cad, f_kisa: x => { Z.ks = x.value; $("#t_kisa").innerHTML = kisaL(); }, f_yaz: yazildi, f_uz: x => { Z.uz = x.value; }, f_not: x => { K.sunnot = x.value; Z.notI = 0; kaydet(); $("#t_nots").textContent = notSay(); } },
  gonder: {
    g_yaz: () => { const x = $("#f_yaz"); if (!bagli()) { bagYok(); return; } vur(S.mod, "enter"); modSifirla(); x.value = ""; S.yz = ""; },
    g_pan: () => { const d = panOku(), t = d.t || "k"; if (t === "k" && !d.k && !d.mod) { serit("Bir tuş seç"); return; } if (t === "y" && !d.m) { serit("Yazılacak metni gir"); return; } if (t === "d" && !d.s.length) { serit("Önce bir adım ekle"); return; } if (S.pan.i < 0 && K.panel.length >= 120) { serit("Panelde en çok 120 düğme olur"); return; } const y = t === "d" ? { t, s: d.s, kez: d.kez || 1 } : t === "y" ? { t, m: d.m, e: !!d.e } : t === "m" ? { t, k: d.k } : { t, mod: d.mod || 0, k: d.k }; y.ad = d.ad || (t === "m" ? MEDYA[d.k] : t === "y" ? d.m.trim().slice(0, 24) || "Yazı" : t === "d" ? "Dizi" : kisaAd(y)).slice(0, 24); if (d.g) y.g = d.g; else if (S.pan.i < 0 && K.pang && K.pang !== "Panelim") y.g = K.pang; if (S.pan.i < 0) K.panel.push(y); else K.panel[S.pan.i] = y; kaydet(); S.pan.tamam = true; pencereKapat(); ciz(); }
  },
  ikon: {
    sayi: "M4 3h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 9h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 15h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4z",
    bt: "M17.7 7.7 12 2h-1v7.600L6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l4.6-4.600V22h1l5.7-5.700L13.4 12zM13 5.800l1.9 1.900L13 9.600zm1.9 10.500L13 18.200v-3.800z", fare: "M12 2a7 7 0 0 0-7 7v6a7 7 0 0 0 14 0V9a7 7 0 0 0-7-7zm5 7h-4V4.100A5 5 0 0 1 17 9zm-6-4.900V9H7a5 5 0 0 1 4-4.900zM12 20a5 5 0 0 1-5-5v-4h10v4a5 5 0 0 1-5 5z",
    klavye: "M20 5H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-9 3h2v2h-2zm0 3h2v2h-2zM8 8h2v2H8zm0 3h2v2H8zm-1 2H5v-2h2zm0-3H5V8h2zm9 7H8v-2h8zm0-4h-2v-2h2zm0-3h-2V8h2zm3 3h-2v-2h2zm0-3h-2V8h2z", tv: "M21 3H3a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm0 14H3V5h18z", pc: "M20 18a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2H0v2h24v-2zM4 6h16v10H4z", telefon: "M17 1H7a2 2 0 0 0-2 2v18c0 1.1.9 2 2 2h10a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm0 18H7V5h10z",
    jiro: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4c0-1.100.9-2 2-2zm0 3v12h10V5zM1 8h2v8H1zm20 0h2v8h-2zM12 7l3 4h-2v2h2l-3 4-3-4h2v-2H9z", liste: "M3 5h2v2H3zm4 0h14v2H7zM3 11h2v2H3zm4 0h14v2H7zM3 17h2v2H3zm4 0h14v2H7z",
    nokta: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", goz: "M12 4.500C7 4.5 2.7 7.6 1 12c1.7 4.4 6 7.5 11 7.500s9.3-3.1 11-7.500C21.3 7.6 17 4.5 12 4.500zm0 12.500a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", gozyok: "M2 4.3 3.4 2.9 21.1 20.6 19.7 22l-3.2-3.200c-1.4.5-2.9.7-4.5.7-5 0-9.3-3.1-11-7.500a12 12 0 0 1 4.2-5.300zM12 17c.8 0 1.5-.2 2.2-.5l-1.6-1.600a3 3 0 0 1-3.5-3.500L7.5 9.800A5 5 0 0 0 12 17zm0-12.500c5 0 9.3 3.1 11 7.500a12 12 0 0 1-3.3 4.600L16.6 13.500a5 5 0 0 0-6.1-6.100L8.3 5.200c1.2-.5 2.4-.7 3.7-.7z",
    ev: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z", sessiz: "M16.5 12A4.5 4.5 0 0 0 14 8v2.200l2.5 2.400zM19 12c0 .9-.2 1.8-.5 2.600l1.5 1.500A9 9 0 0 0 14 3.200v2.100c2.9.9 5 3.5 5 6.700zM4.3 3 3 4.3 7.7 9H3v6h4l5 5v-6.700l4.2 4.200c-.7.5-1.4.9-2.2 1.200v2a9 9 0 0 0 3.7-1.800l2 2 1.3-1.200zM12 4 9.9 6.1 12 8.200z", guc: "M13 3h-2v10h2zm4.8 2.2-1.4 1.400A7 7 0 1 1 7.6 6.600L6.2 5.200a9 9 0 1 0 11.6 0z", yukari: "M7.4 15.4 12 10.800l4.6 4.600L18 14l-6-6-6 6z", asagi: "M7.4 8.6 12 13.200l4.6-4.600L18 10l-6 6-6-6z", solok: "M15.4 7.4 14 6l-6 6 6 6 1.4-1.400L10.8 12z",
    onceki: "M6 6h2v12H6zm3.5 6 8.5 6V6z", sonraki: "m6 18 8.5-6L6 6zM16 6v12h2V6z", gerisar: "M11 18V6l-8.5 6zm.5-6 8.5 6V6z", ilerisar: "m4 18 8.5-6L4 6zm9-12v12l8.5-6z", barkod: "M2 5h2v14H2zm3 0h1v14H5zm3 0h3v14H8zm4 0h1v14h-1zm3 0h2v14h-2zm3 0h1v14h-1zm2 0h2v14h-2z", panel: "M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z", sunum: "M3 3h18v2h-1v10h-7v2.300l4 3.2-1.2 1.600L13 19.800V22h-2v-2.200l-2.8 2.300L7 20.500l4-3.200V15H4V5H3zm3 2v8h12V5z", kol: "M7 6h10a6 6 0 0 1 5.9 7l-.7 4a3 3 0 0 1-5.2 1.500L14.9 16H9.100L7 18.500A3 3 0 0 1 1.8 17l-.7-4A6 6 0 0 1 7 6zm0 3v2H5v2h2v2h2v-2h2v-2H9V9zm8.5 1.500a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.600zm2.5 3a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.600z", fener: "M6 2h12v3H6zm0 4.500h12V8l-3 4v10H9V12L6 8z"
  }
});
