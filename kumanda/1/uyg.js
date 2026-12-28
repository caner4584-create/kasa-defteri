"use strict";
const ARAYUZ = 1;
/* Bluetooth Kumanda. Telefon karşı cihaza Bluetooth klavye, fare, kumanda ve oyun kolu olarak görünür (src/Hid.java).
   Yazılanlar ve okutulan barkodlar kaydedilmez; yalnız kullanıcının kendi hazırladığı düğmeler saklanır. */
const CTRL = 1, SHIFT = 2, ALT = 4, WIN = 8;
const MODLAR = [[CTRL, "Ctrl"], [SHIFT, "Shift"], [ALT, "Alt"], [WIN, "Win"]];
const TUS_AD = { enter: "Enter", esc: "Esc", geri: "Sil ⌫", tab: "Tab", bosluk: "Boşluk", caps: "Caps", prtsc: "PrtSc", ins: "Insert", del: "Delete", home: "Home", end: "End", pgup: "PgUp", pgdn: "PgDn", yukari: "↑", asagi: "↓", sol: "←", sag: "→", menu: "Menü", ctrl: "Ctrl", shift: "Shift", alt: "Alt", win: "Win" };
for (let i = 1; i <= 12; i++) TUS_AD["f" + i] = "F" + i;
const HARFLER = "abcçdefgğhıijklmnoöpqrsştuüvwxyz0123456789".split("");
const tusSecenek = () => Object.keys(TUS_AD).map(a => [a, { yukari: "Yukarı ok", asagi: "Aşağı ok", sol: "Sol ok", sag: "Sağ ok", geri: "Sil (Backspace)" }[a] || TUS_AD[a]]).concat(HARFLER.map(h => [h, h === "i" ? "İ" : h.toLocaleUpperCase("tr")]));
const MEDYA = { 233: "Sesi aç", 234: "Sesi kıs", 226: "Sessiz", 205: "Oynat ve duraklat", 181: "Sonraki", 182: "Önceki", 183: "Durdur", 547: "Ana ekran", 548: "Geri", 402: "Hesap makinesi", 404: "Dosyalar", 545: "Ara", 111: "Ekranı aydınlat", 112: "Ekranı karart" };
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
const drmMetin = () => bagli() ? (D.cihaz || {}).ad + (D.kalan > 40 ? " · yazılıyor" : "") : D.bag === 1 ? ((D.cihaz || {}).ad || "Cihaz") + " aranıyor…" : "Bağlı değil";
const drm = () => `<button class="drm ${bagli() ? "var" : D.bag === 1 ? "bek" : ""}" id="t_drm" data-a="sekme" data-v="bag"><i></i><span>${kac(drmMetin())}</span>${bagli() ? "" : "<b>Bağlan</b>"}</button>`;
window.hidDurum = () => {
  const o = bagli(); oku(); yerel("ekranAcik", bagli() && K.ekran); if (o && !bagli()) { TUT.clear(); $$(".basili").forEach(x => x.classList.remove("basili")); }
  if (!o && bagli()) { titret(40); if (!K.oldu) { K.oldu = Date.now(); kaydet(); } }
  if (S.sekme === "bag" && !S.pencere) ciz(); else { const x = $("#t_drm"); if (x) x.outerHTML = drm(); }
};
window.yaziKesildi = () => serit("Bağlantı yavaşladı, yazı yarıda kaldı");
window.btIzni = (v, kalici) => { if (v) yerel("hidBaslat", true); else if (kalici) serit("İzin kapalı", "Ayarı aç", () => yerel("ayarAc", "uygulama")); oku(); ciz(); };
window.acilamadi = () => serit("Bu ekran açılamadı. Telefonun Bluetooth ayarından dene.", "Ayarı aç", () => yerel("ayarAc", "bluetooth"));
window.gorunurOldu = n => { Z.gor = n > 0 ? Date.now() + n * 1000 : 0; if (!n) serit("Telefon görünür olmadı"); if (S.sekme === "bag" && !S.pencere) ciz(); };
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
  return `<div class="kart sonuc sor"><h2>Bağlanamadı</h2><p class="not">Sırayla bak:</p><ol><li>Cihaz açık, uyanık ve yakında mı?</li><li>Telefonu daha önce başka bir iş için eşleştirdiysen cihaz kumandayı tanımaz. Eşleşmeyi <b>iki taraftan da sil</b>, sonra aşağıdan yeniden eşleştir.</li><li>Bazı televizyonlar Bluetooth klavye ve fare kabul etmez.</li></ol></div>`;
}
function bagS() {
  const h = D.evre === "hazir", l = (D.eslesen || []).filter(x => x.tur !== "ses" && x.tur !== "aksesuar").sort((a, b) => (b.adres === D.son) - (a.adres === D.son) || "pc tv diger tel".indexOf(a.tur) - "pc tv diger tel".indexOf(b.tur)), gor = Z.gor > Date.now();
  return ust("Bluetooth Kumanda", yuv("sayfa", "ayar", "Ayarlar", 'data-v="ayar"')) + guncelKart()
    + (bagli() ? `<div class="kart sonuc iyi"><h2>${kac(D.cihaz.ad)}</h2><p class="not">Bağlı. Aşağıdan Fare, Klavye ya da Kumanda'yı aç.</p><div class="cift"><button class="iki" data-a="kopar">Bağlantıyı kes</button><button class="ana" data-a="sekme" data-v="fare">Fareyi aç</button></div></div>` : D.bag === 1 ? `<div class="kart sonuc sor"><h2>${kac((D.cihaz || {}).ad)}</h2><p class="not">Bağlanıyor…</p><button class="iki genis" data-a="kopar">Vazgeç</button></div>` : "")
    + kopmaKart() + (!h || !K.oldu ? denetimKart() : "")
    + (h && l.length ? `<h2 class="bs">Eşleşmiş cihazlar</h2><div class="grp">${l.map(x => { const b = bagli() && D.cihaz.adres === x.adres; return satir(b ? "kopar" : "baglan", TUR_IK[x.tur] || "bt", x.ad, b ? "Bağlı · kesmek için dokun" : x.adres === D.son ? "Son kullanılan" : "Bağlanmak için dokun", `data-v="${kac(x.adres)}"`).replace('class="sat"', `class="sat ${b ? "bagli" : ""}"`); }).join("")}</div>` : "")
    + (h ? `<h2 class="bs">${l.length ? "Yeni cihaz eşleştir" : "Cihaz eşleştir"}</h2><div class="kart"><ol><li><b>Telefonu görünür yap</b>'a dokun ve izin ver.</li><li>Bilgisayarda <b>Ayarlar → Bluetooth → Cihaz ekle</b>'yi aç. Televizyonda uzaktan kumanda ya da aksesuar ekleme bölümüne gir.</li><li>Listeden <b>${kac(D.telefon || "bu telefonun adını")}</b> seç. Sorulan sayı iki ekranda aynıysa onayla.</li></ol><button class="${bagli() ? "iki" : "ana"} genis" data-a="gorunur">${gor ? "Görünür · süreyi yenile" : "Telefonu görünür yap"}</button><p class="not">${gor ? "Telefon 3 dakika görünür. Eşleştirirken bu ekran açık kalsın." : "Telefonu bu cihazla daha önce eşleştirdiysen önce bilgisayardan kaldır, yoksa kumanda olarak tanımaz."}</p></div>` : "")
    + (h && K.oldu ? `<div class="grp">${satir("sayfa", "tamam", "Bu telefonda çalışıyor mu?", "Denetimin sonucu", 'data-v="denetim"')}</div>` : "");
}

// ---- fare ------------------------------------------------------------------------------------------------------------------
const fareS = () => `${ust("Fare", yuv("sayfa", "ayar", "Fare ayarı", 'data-v="fareayar"'))}${drm()}<div id="t_yuz" aria-label="Dokunma yüzeyi">Parmağını gezdir, imleç oynasın.<br>Dokun: tıkla · İki parmakla dokun: sağ tık<br>İki parmakla kaydır: sayfayı kaydır<br>Dokunup hemen bas, sürükle: tut ve taşı${K.serit ? '<span class="cub" aria-hidden="true"></span>' : ""}</div>
  <div class="dgr"><button class="tus" data-t="f:0">Sol</button><button class="tus" data-t="f:2" aria-label="Orta düğme">Orta</button><button class="tus" data-t="f:1">Sağ</button></div>`;
/** Dokunma yüzeyi: tek parmak imleç, iki parmak ya da sağ şerit tekerlek, dokunup basma sürükleme. */
function yuzey(el) {
  const p = new Map(); let bas = 0, enCok = 0, yol = 0, sonDok = 0, surukle = false, teker = false;
  const bit = v => {
    if (!p.has(v.pointerId)) return; p.delete(v.pointerId); if (p.size) return;
    if (surukle) { yerel("dugme", 0, false); surukle = false; if (yol < 8 && v.type === "pointerup") { tikla(0); } }
    else if (v.type === "pointerup" && yol < 10 && Date.now() - bas < 260) { if (!bagli()) bagYok(); else { tikla(enCok > 1 ? 1 : 0); sonDok = enCok > 1 ? 0 : Date.now(); } }
  };
  el.addEventListener("pointerdown", v => {
    v.preventDefault(); try { el.setPointerCapture(v.pointerId); } catch (x) {} el.classList.add("bas"); if (!p.size) { bas = Date.now(); enCok = 0; yol = 0; const r = el.getBoundingClientRect(); teker = K.serit && v.clientX > r.right - 44; }
    p.set(v.pointerId, [v.clientX, v.clientY, v.timeStamp]); enCok = Math.max(enCok, p.size);
    if (p.size === 1 && !teker && Date.now() - sonDok < 280 && bagli()) { surukle = true; sonDok = 0; yerel("dugme", 0, true); titret(); }
  });
  el.addEventListener("pointermove", v => {
    const o = p.get(v.pointerId); if (!o) return; const dx = v.clientX - o[0], dy = v.clientY - o[1], dt = Math.max(1, v.timeStamp - o[2]); if (!dx && !dy) return; p.set(v.pointerId, [v.clientX, v.clientY, v.timeStamp]); yol += Math.abs(dx) + Math.abs(dy);
    if (!bagli()) { if (yol > 40) bagYok(); return; }
    if (p.size > 1 || teker) { const y = K.dogal ? 1 : -1, n = teker ? 1 : p.size; yerel("teker", dy / n / 16 * y, teker ? 0 : -dx / n / 24 * y); return; }
    if (enCok > 1) return;                                                              // iki parmaktan biri kalktı: imleç sıçramasın
    const k = K.fhiz * (1 + Math.min(2.2, Math.hypot(dx, dy) / dt * .9)); yerel("fare", dx * k, dy * k);
  });
  el.addEventListener("pointerup", bit); el.addEventListener("pointercancel", bit);
}
function tikla(n) { yerel("dugme", n, true); setTimeout(() => yerel("dugme", n, false), 30); titret(); }

// ---- basılı tutulan düğmeler: f fare, k tuş, m medya, v tek vuruş ------------------------------------------------------------
function tutBas(t) { const [a, b, c] = t.split(":"); if (!bagli()) { bagYok(); return false; } titret(); if (a === "f") yerel("dugme", Number(b), true); else if (a === "m") yerel("medya", Number(b), true); else if (a === "k") { if (S.mod) { vur(S.mod, b); modSifirla(); return false; } if (yerel("tus", b, K.duzen, true) === false) return false; } else if (a === "v") { vur(Number(b), c); return false; } return true; }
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
const klavyeS = () => `${ust("Klavye", yuv("gizli", Z.gizli ? "gozyok" : "goz", Z.gizli ? "Yazdığımı göster" : "Yazdığımı gizle", `aria-pressed="${!!Z.gizli}"`) + yuv("sayfa", "ayar", "Klavye ayarı", 'data-v="klavyeayar"'))}${drm()}
  <form id="g_yaz" class="yaz"><input id="f_yaz" type="${Z.gizli ? "password" : "text"}" placeholder="Buraya yaz, karşıda çıksın" aria-label="Yazı" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="send">${yuv("konus", "mik", "Konuşarak yaz", 'type="button"')}</form>
  <p class="not">${Z.gizli ? "Yazdığın ekranda nokta görünür. " : ""}Yazdıkların saklanmaz. Klavyenin gönder tuşu Enter basar.</p>
  <div id="t_mod">${satirT(modT())}</div>${satirT([tus("esc"), tus("tab"), tus("geri"), tus("del"), tus("enter")])}${satirT([tus("home"), tus("yukari"), tus("end"), tus("pgup")])}${satirT([tus("sol"), tus("asagi"), tus("sag"), tus("pgdn")])}
  ${satirT([1, 2, 3, 4, 5, 6].map(i => tus("f" + i)))}${satirT([7, 8, 9, 10, 11, 12].map(i => tus("f" + i)))}${satirT([tus("prtsc"), tus("caps", D.caps ? "Caps ●" : "Caps"), tus("menu"), tus("ins")])}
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
const tvS = () => `${ust("Kumanda")}${drm()}<div class="trow buy"><button class="tus" data-a="guc" aria-label="Aç ya da kapat">${ik("guc")}</button>${mt(547, "ev")}${mt(548, "geri")}${mt(226, "sessiz")}</div>
  <div class="yon"><button class="tus yu1" data-t="k:yukari" aria-label="Yukarı">${ik("yukari")}</button><button class="tus so" data-t="k:sol" aria-label="Sol">${ik("solok")}</button><button class="tus ta" data-t="k:enter">Tamam</button><button class="tus sg" data-t="k:sag" aria-label="Sağ">${ik("ok")}</button><button class="tus as" data-t="k:asagi" aria-label="Aşağı">${ik("asagi")}</button></div>
  <div class="trow buy">${mt(234, "eksi")}<button class="tus" disabled style="opacity:1;box-shadow:none;background:none">Ses</button>${mt(233, "arti")}</div><div class="trow buy">${mt(182, "onceki")}${mt(180, "gerisar", "Geri sar")}${mt(205, "cal")}${mt(179, "ilerisar", "İleri sar")}${mt(181, "sonraki")}</div>
  <p class="not">Android ve Google TV'de, bilgisayarda çalışır. Bazı televizyonlar Bluetooth kumandayı kabul etmez ya da bir iki düğmeyi tanımaz.</p>`;

// ---- sunum -------------------------------------------------------------------------------------------------------------------------
const sureM = () => { const s = Math.floor((Z.sunB ? Date.now() - Z.sunB : 0) / 1000), i = n => (n < 10 ? "0" : "") + n; return (s >= 3600 ? Math.floor(s / 3600) + ":" : "") + i(Math.floor(s / 60) % 60) + ":" + i(s % 60); };
const sunumS = () => `${ust("Sunum")}${drm()}<button class="sure sayi" data-a="sunsure" id="t_sure" aria-label="Süreyi başlat ya da sıfırla">${sureM()}</button><div class="sun"><button class="tus" data-t="v:0:pgdn">Sonraki</button><button class="tus az" data-t="v:0:pgup">Önceki</button><div class="trow"><button class="tus az" data-a="sunbas">Başlat</button><button class="tus az" data-t="v:0:b">Karart</button><button class="tus az" data-t="v:0:esc">Bitir</button></div></div>`;

// ---- barkod ------------------------------------------------------------------------------------------------------------------------
const BK_SON = [["\n", "Enter"], ["\t", "Tab"], ["", "Hiçbir şey"]];
const barkodS = () => `${ust("Barkod okuyucu", yuv("isik", "fener", "Işık", 'id="t_isik" hidden') + yuv("sayfa", "ayar", "Barkod ayarı", 'data-v="barkodayar"'))}${drm()}<div class="sahne"><video id="t_vid" playsinline muted></video><i class="cer"></i><p id="t_bkm">Barkodu ya da karekodu çerçeveye getir</p></div>
  <div class="okd" id="t_okd">${okunanM()}</div>`;
const okunanM = () => Z.kod ? `<b>${kac(Z.kod.slice(0, 80))}</b><small>${Z.kodY ? `Yazıldı${K.bkson === "\n" ? ", Enter basıldı" : ""} · ${Z.say} okutma` : "Yazılmadı"}</small>${K.bkoto && Z.kodY ? "" : `<button class="ana genis" data-a="bkyolla">Bilgisayara yaz</button>`}` : `<p class="not">Numara, bilgisayarda imlecin durduğu yere klavyeyle yazılmış gibi çıkar. Önce doğru kutuya tıkla. İlk denemeyi Not Defteri'nde yap.</p>`;
function bkYaz() { const x = $("#t_okd"); if (x) x.innerHTML = okunanM(); }
function okundu(m) {
  const z = Date.now(); if (m === Z.kod && z - Z.kodZ < 1500) { Z.kodZ = z; return; }                 // aynı kod çerçevede durdukça bir kez yazılır
  Z.kod = m; Z.kodZ = z; Z.kodY = false; yerel("titre", 70); const s = $(".sahne"); if (s) { s.classList.add("ok"); setTimeout(() => s.classList.remove("ok"), 500); } if (K.bkoto) kodYolla(); else bkYaz();
}
function kodYolla() { if (yolla(Z.kod.replace(/[\u0000-\u0008\u000b-\u001f]/g, "") + K.bkson)) { Z.kodY = true; Z.say = (Z.say || 0) + 1; } bkYaz(); }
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
const kisaAd = d => d.t === "y" ? "Yazı" : d.t === "m" ? "Medya" : MODLAR.filter(m => d.mod & m[0]).map(m => m[1]).concat(d.k ? [d.k.length === 1 ? (d.k === "i" ? "İ" : d.k.toLocaleUpperCase("tr")) : TUS_AD[d.k] || d.k] : []).join(" + ");
const panelS = () => `${ust("Düğme paneli", yuv("panduz", Z.duz ? "tamam" : "kalem", Z.duz ? "Bitti" : "Düzenle"))}${drm()}${K.panel.length ? `<div class="pan">${K.panel.map((d, i) => `<button class="tus" data-a="pan" data-i="${i}"><b>${kac(d.ad)}</b><small>${Z.duz ? "Düzenle" : kac(kisaAd(d))}</small></button>`).join("")}</div>` : bos("panel", "Panel boş", "Sık kullandığın kısayolu ya da hazır yazıyı düğme yap.")}
  <button class="iki genis" data-a="panyeni">${ik("arti")}Yeni düğme</button>${Z.duz ? '<button class="bag tek" data-a="pansifir">Hazır düğmelere dön</button>' : ""}<p class="not">Kısayollar Windows'a göredir. Hazır yazılar telefonunda ve yedeğinde açık durur; şifre yazma.</p>`;
function panBas(d) { if (d.t === "y") { if (yolla(d.m + (d.e ? "\n" : ""))) titret(); } else if (d.t === "m") { if (!bagli()) { bagYok(); return; } titret(); yerel("medya", Number(d.k), true); setTimeout(() => yerel("medya", Number(d.k), false), 60); } else if (vur(d.mod, d.k)) titret(); }
function panForm(d, i) {
  const t = d.t || "k"; S.pan = { i, d };
  pencere("pan", `<form id="g_pan"><h2>${i < 0 ? "Yeni düğme" : "Düğmeyi düzenle"}</h2>${bolme("pantur", [["k", "Kısayol"], ["y", "Hazır yazı"], ["m", "Medya"]], t)}${alan("f_pad", "Düğmenin adı", d.ad || "", 'maxlength="24" placeholder="Örnek: Yapıştır"')}
  ${t === "k" ? `<div class="mods">${MODLAR.map(m => `<label class="${d.mod & m[0] ? "sec" : ""}"><input type="checkbox" data-d="panmod" data-v="${m[0]}" ${d.mod & m[0] ? "checked" : ""}>${m[1]}</label>`).join("")}</div><label class="alan"><span>Tuş</span><select id="f_pk">${[["", "Yok"]].concat(tusSecenek()).map(x => `<option value="${x[0]}" ${x[0] === (d.k || "") ? "selected" : ""}>${kac(x[1])}</option>`).join("")}</select></label>`
    : t === "y" ? `<label class="alan"><span>Yazılacak metin</span><textarea id="f_pm" maxlength="2000">${kac(d.m || "")}</textarea></label>${anahtar("f_pe", "Sonunda Enter bas", "", d.e)}` : `<label class="alan"><span>Görev</span><select id="f_pk">${Object.keys(MEDYA).map(k => `<option value="${k}" ${k === String(d.k) ? "selected" : ""}>${MEDYA[k]}</option>`).join("")}</select></label>`}
  <button class="ana genis">Kaydet</button>${i >= 0 ? `<div class="cift"><button type="button" class="iki" data-a="pankay" data-y="-1" ${i ? "" : "disabled"}>Öne al</button><button type="button" class="iki" data-a="pankay" data-y="1" ${i < K.panel.length - 1 ? "" : "disabled"}>Geri al</button><button type="button" class="iki uyari" data-a="pansil">Sil</button></div>` : ""}</form>`);
}
function panOku() { const d = S.pan.d; d.ad = deger("f_pad").trim(); if ((d.t || "k") === "y") { d.m = deger("f_pm"); d.e = deger("f_pe"); } else d.k = deger("f_pk"); return d; }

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
const dahaS = () => `${ust("Daha")}${drm()}<div class="grp">${satir("sayfa", "barkod", "Barkod okuyucu", "Kamera okur, numara bilgisayarda yazılır", 'data-v="barkod"')}${satir("sayfa", "panel", "Düğme paneli", "Kısayollar ve hazır yazılar", 'data-v="panel"')}${satir("sayfa", "sunum", "Sunum", "Sayfa geçir, süreyi izle", 'data-v="sunum"')}${satir("sayfa", "kol", "Oyun kolu", "Telefonu yan tut, oyna", 'data-v="kol"')}</div><div class="grp" style="margin-top:14px">${satir("sayfa", "bilgi", "Nasıl kullanılır?", "Bağlanma ve sık sorulanlar", 'data-v="yardim"')}${satir("sayfa", "ayar", "Ayarlar", "", 'data-v="ayar"')}</div>`;
const duzenA = () => `<div class="grp">${secim("a_duzen", "Karşıdaki klavye düzeni", "Bilgisayarda hangi klavye seçiliyse o", DUZEN, K.duzen)}${secim("a_ms", "Yazma hızı", "Harf atlıyorsa yavaşlat", [[8, "Normal"], [20, "Yavaş"], [45, "Çok yavaş"]], K.ms)}${anahtar("a_olu", "Windows gibi yaz", "^ ve ~ işaretleriyle â, î, û. Mac ve Linux'ta yanlış çıkarsa kapat", K.olu)}</div>`;
const fareA = () => `<div class="grp">${secim("a_fhiz", "İmleç hızı", "", [[.6, "Yavaş"], [1, "Orta"], [1.5, "Hızlı"], [2.2, "Çok hızlı"]], K.fhiz)}${anahtar("a_dogal", "Sayfa parmağı izlesin", "Kapalıyken fare tekerleği gibi ters kayar", K.dogal)}${anahtar("a_serit", "Sağ kenarda kaydırma şeridi", "Tek parmakla sayfa kaydırmak için", K.serit)}</div>`;
const barkodA = () => `<div class="grp">${secim("a_bkson", "Numaranın sonunda bas", "", BK_SON, K.bkson)}${anahtar("a_bkoto", "Okununca hemen yaz", "Kapalıyken önce sana gösterir", K.bkoto)}</div><p class="not">EAN-13, EAN-8, UPC-A, Code 128, Code 39, ITF-14 ve karekod okur. Okutulan numaralar saklanmaz.</p>`;
const yardimS = () => `${ust("Nasıl kullanılır?")}<div class="kart"><h2>Bağlanma</h2><p class="not">Bilgisayara program kurulmaz; telefon Bluetooth klavye ve fare gibi eşleşir. İlk eşleştirmede uygulama açık ve ekranda olmalı.</p></div><div class="kart"><h2>Bilgisayar telefonu görüyor ama kumanda çalışmıyor</h2><p class="not">Telefon daha önce başka bir iş için eşleşmiştir. Hem bilgisayardan hem telefonun Bluetooth ayarından eşleşmeyi sil, uygulamayı aç, yeniden eşleştir.</p></div><div class="kart"><h2>Yanlış harf çıkıyor</h2><p class="not">Klavye harfi değil tuşun yerini yollar. Klavye ayarında, bilgisayarda seçili olan düzeni seç.</p></div><div class="kart"><h2>Oyun kolu tanınmıyor</h2><p class="not">Birçok bilgisayar oyunu yalnız Xbox kolu tanır. Kol ayarından “Klavye tuşları”nı seç; düğmeler o zaman klavye tuşu basar.</p></div><div class="kart"><h2>Kendiliğinden kopuyor</h2><p class="not">Başka uygulamaya geçince bağlantı sürsün diye bildirim çıkar. Telefonun pil ayarında bu uygulamaya “Kısıtlama yok” ver.</p></div>`;
const ayarS = () => `${ust("Ayarlar")}<h2 class="bs">Klavye</h2>${duzenA()}<h2 class="bs">Fare</h2>${fareA()}<h2 class="bs">Barkod okuyucu</h2>${barkodA()}<h2 class="bs">Genel</h2><div class="grp">${anahtar("a_titre", "Düğmelerde titreşim", "", K.titre)}${anahtar("a_ekran", "Bağlıyken ekran kapanmasın", "", K.ekran)}</div>${temelAyarlar()}<p class="not">Yazdıkların, konuştukların ve okuttuğun barkodlar bu uygulamada saklanmaz; Bluetooth ile yalnız bağlı cihaza gider. Konuşarak yazmayı telefonunun ses hizmeti yazıya çevirir.</p>`;
const kolA = () => `${ust("Oyun kolu ayarı")}${bolme("kolmod", [["kol", "Oyun kolu"], ["tus", "Klavye tuşları"]], K.kolmod)}<p class="not">${K.kolmod === "kol" ? "Telefon gerçek bir oyun kolu gibi görünür. Oyun tanımazsa “Klavye tuşları”nı dene." : "Her düğme aşağıda seçtiğin klavye tuşuna basar. Sol çubuk da yön tuşlarını, sağ çubuk fareyi oynatır."}</p>${K.kolmod === "tus" ? `<div class="kart" style="padding:0 16px">${KOL_TUS.map(x => `<label class="esl"><span>${x[1]}</span><select data-d="esle" data-k="${x[0]}">${[["", "Yok"]].concat(tusSecenek()).map(y => `<option value="${y[0]}" ${y[0] === K.esle[x[0]] ? "selected" : ""}>${kac(y[1])}</option>`).join("")}</select></label>`).join("")}</div><button class="bag tek" data-a="eslesifir">Baştaki tuşlara dön</button>` : ""}`;

const esleVar = () => KOL_TUS.reduce((o, x) => { o[x[0]] = x[2]; return o; }, {});
/** Yedekten ya da dosyadan gelen kayıt: bozuk düğmeler ve tanınmayan seçenekler atılır. */
function duzelt() {
  const sec = (l, v, y) => l.some(x => x === v) ? v : y, tamamT = k => k === "" || k in TUS_AD || HARFLER.includes(k); K.duzen = sec(DUZEN.map(x => x[0]), K.duzen, "trq"); K.ms = sec([8, 20, 45], K.ms, 8); K.fhiz = sec([.6, 1, 1.5, 2.2], K.fhiz, 1); K.bkson = sec(["\n", "\t", ""], K.bkson, "\n"); K.kolmod = sec(["kol", "tus"], K.kolmod, "kol");
  K.panel = K.panel.filter(d => duzNesne(d) && typeof d.ad === "string" && d.ad.trim() && (d.t === "y" ? typeof d.m === "string" && d.m : d.t === "m" ? String(d.k) in MEDYA : d.t === "k" && Number.isInteger(d.mod) && typeof d.k === "string" && tamamT(d.k) && (d.k || d.mod))).slice(0, 60).map(d => d.t === "y" ? { ad: d.ad.slice(0, 24), t: "y", m: d.m.slice(0, 2000), e: !!d.e } : d.t === "m" ? { ad: d.ad.slice(0, 24), t: "m", k: String(d.k) } : { ad: d.ad.slice(0, 24), t: "k", mod: d.mod & 15, k: d.k });
  const e = esleVar(); for (const k in e) if (typeof K.esle[k] === "string" && tamamT(K.esle[k])) e[k] = K.esle[k]; K.esle = e;
}
const birakan = { kapandi: hepsiBirak };
Tatli.baslat({
  id: "kumanda", ad: "Bluetooth Kumanda", varsayilan: { duzen: "trq", ms: 8, olu: true, fhiz: 1, dogal: true, serit: false, bkson: "\n", bkoto: true, titre: true, ekran: true, panel: HAZIR, kolmod: "kol", esle: esleVar(), oldu: 0 },
  basla() { duzelt(); S.mod = 0; yerel("hidBaslat", false); oku(); yerel("ekranAcik", bagli() && K.ekran); }, yedek: () => true, yedekGeldi: duzelt, mesgul: () => bagli() || !!Z.akis,
  yenilik: {},
  sekmeler: [{ id: "bag", ad: "Bağlantı", ikon: "bt", ciz: bagS }, { id: "fare", ad: "Fare", ikon: "fare", tam: true, ciz: fareS, acildi: () => yuzey($("#t_yuz")), kapandi: hepsiBirak },
    { id: "klavye", ad: "Klavye", ikon: "klavye", ciz: klavyeS, acildi() { S.yz = ""; }, yenilendi() { const x = $("#f_yaz"); if (x) S.yz = x.value; }, kapandi() { S.yz = ""; S.mod = 0; Z.gizli = false; hepsiBirak(); } }, Object.assign({ id: "tv", ad: "Kumanda", ikon: "tv", ciz: tvS }, birakan), { id: "daha", ad: "Daha", ikon: "daha", ciz: dahaS }],
  sayfalar: {
    denetim: { ciz: () => ust("Denetim") + denetimKart() }, ayar: { ciz: ayarS }, fareayar: { ciz: () => ust("Fare ayarı") + fareA() }, klavyeayar: { ciz: () => ust("Klavye ayarı") + duzenA() }, barkodayar: { ciz: () => ust("Barkod ayarı") + barkodA() }, yardim: { ciz: yardimS }, kolayar: { ciz: kolA },
    panel: { ciz: panelS, kapandi() { Z.duz = false; } }, sunum: { tam: true, ciz: sunumS, acildi() { Z.sunZ = setInterval(() => { const x = $("#t_sure"); if (x) x.textContent = sureM(); }, 250); }, kapandi() { clearInterval(Z.sunZ); hepsiBirak(); } },
    barkod: { tam: true, ciz: barkodS, acildi() { Z.kod = ""; Z.say = 0; yerel("ekranAcik", true); izin("kamera", () => kameraAc()); }, onde: kameraAc, arka: kameraKapat, kapandi() { kameraKapat(); Z.kod = ""; yerel("ekranAcik", bagli() && K.ekran); } },
    kol: { tam: true, ciz: kolS, acildi() { yerel("yon", 2); yerel("tamEkran", true); $("#ekran").classList.add("kolda"); kolBagla($("#t_kol")); kolDiz(); window.addEventListener("resize", kolDiz); }, kapandi() { clearInterval(Z.kolZ); window.removeEventListener("resize", kolDiz); yerel("yon", 0); yerel("tamEkran", false); hepsiBirak(); } }
  },
  eylem: {
    btac: () => yerel("btAc"), btizin: () => yerel("btIzin"), yeniden: () => { yerel("hidBaslat", true); }, gorunur: () => yerel("gorunur"), baglan: d => { if (yerelVar("baglan")) yerel("baglan", d.v); }, kopar: () => yerel("kopar"), izinayar: () => yerel("ayarAc", "uygulama"),
    sonucpaylas: () => { const a = (navigator.userAgent.match(/\(([^)]*)\)/) || ["", ""])[1].replace(/;?\s*wv\b/, "").replace(/^Linux;\s*/, ""); yerel("paylas", ["Bluetooth Kumanda " + (yerel("surum") || "") + " denetimi", "Telefon: " + a, "Sonuç: " + (SONUC[D.evre] || ["", "Denetleniyor"])[1] + " (" + (D.evre || "başlamadı") + ")", "Bağlanma: " + (bagli() ? "bağlı" : K.oldu ? "daha önce bağlandı" : D.kopma ? "olmadı (" + D.kopma + ")" : "denenmedi")].join("\n")); },
    mod: d => { S.mod ^= Number(d.v); titret(); modCiz(); }, gizli: () => { Z.gizli = !Z.gizli; S.yz = ""; const x = $("#f_yaz"); if (x) { x.value = ""; x.blur(); } ciz(); const y = $("#f_yaz"); if (y) y.focus(); }, konus: () => { if (!bagli()) { bagYok(); return; } yerel("sesAra", "Yazılacak sözü söyle"); },
    guc: () => { const f = () => { if (!bagli()) { bagYok(); return; } yerel("medya", 48, true); setTimeout(() => yerel("medya", 48, false), 80); }; if (!bagli()) { bagYok(); return; } if ((D.cihaz || {}).tur === "pc") sor("Bilgisayar kapansın mı?", "Kapat", f, "Güç düğmesi bilgisayarı uyutabilir ya da kapatabilir. Açık işlerini kaydet."); else f(); },
    sunsure: () => { Z.sunB = Z.sunB && Date.now() - Z.sunB > 3000 ? 0 : Date.now(); $("#t_sure").textContent = sureM(); }, sunbas: () => { if (vur(0, "f5")) Z.sunB = Date.now(); },
    bkyolla: () => kodYolla(), isik: () => { Z.isik = !Z.isik; if (Z.akis) Z.akis.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: Z.isik }] }).catch(() => {}); },
    pan: d => { const x = K.panel[d.i]; if (!x) return; if (Z.duz) panForm(Object.assign({}, x), Number(d.i)); else panBas(x); }, panduz: () => { Z.duz = !Z.duz; ciz(); }, panyeni: () => panForm({ t: "k", mod: CTRL, k: "" }, -1),
    pantur: d => { const x = panOku(); if (x.t === d.v) return; x.t = d.v; x.k = d.v === "m" ? "205" : ""; if (d.v === "k" && !Number.isInteger(x.mod)) x.mod = 0; panForm(x, S.pan.i); }, pankay: d => { const i = S.pan.i, j = i + Number(d.y), a = K.panel[i]; K.panel[i] = K.panel[j]; K.panel[j] = a; kaydet(); ciz(); panForm(Object.assign({}, a), j); },
    pansil: () => { const e = K.panel.slice(); K.panel.splice(S.pan.i, 1); kaydet(); pencereKapat(); ciz(); serit("Silindi", "Geri al", () => { K.panel = e; kaydet(); ciz(); }); }, pansifir: () => sor("Hazır düğmelere dönülsün mü?", "Dön", () => { K.panel = HAZIR.map(x => Object.assign({}, x)); kaydet(); ciz(); }, "Kendi eklediklerin silinir."),
    kolmod: d => { K.kolmod = d.v; kaydet(); ciz(); }, eslesifir: () => { K.esle = esleVar(); kaydet(); ciz(); }
  },
  degis: {
    a_duzen: x => { K.duzen = x.value; kaydet(); }, a_ms: x => { K.ms = Number(x.value); kaydet(); }, a_olu: x => { K.olu = x.checked; kaydet(); }, a_fhiz: x => { K.fhiz = Number(x.value); kaydet(); }, a_dogal: x => { K.dogal = x.checked; kaydet(); }, a_serit: x => { K.serit = x.checked; kaydet(); }, a_bkson: x => { K.bkson = x.value; kaydet(); }, a_bkoto: x => { K.bkoto = x.checked; kaydet(); }, a_titre: x => { K.titre = x.checked; kaydet(); }, a_ekran: x => { K.ekran = x.checked; yerel("ekranAcik", bagli() && K.ekran); kaydet(); },
    panmod: x => { const m = Number(x.dataset.v); S.pan.d.mod = x.checked ? S.pan.d.mod | m : S.pan.d.mod & ~m; x.parentNode.classList.toggle("sec", x.checked); }, esle: x => { K.esle[x.dataset.k] = x.value; kaydet(); }
  },
  girdi: { f_yaz: yazildi },
  gonder: {
    g_yaz: () => { const x = $("#f_yaz"); if (!bagli()) { bagYok(); return; } vur(S.mod, "enter"); modSifirla(); x.value = ""; S.yz = ""; },
    g_pan: () => { const d = panOku(), t = d.t || "k"; if (t === "k" && !d.k && !d.mod) { serit("Bir tuş seç"); return; } if (t === "y" && !d.m) { serit("Yazılacak metni gir"); return; } const y = t === "y" ? { t, m: d.m, e: !!d.e } : t === "m" ? { t, k: d.k } : { t, mod: d.mod || 0, k: d.k }; y.ad = d.ad || (t === "m" ? MEDYA[d.k] : t === "y" ? d.m.trim().slice(0, 24) || "Yazı" : kisaAd(y)).slice(0, 24); if (S.pan.i < 0) K.panel.push(y); else K.panel[S.pan.i] = y; kaydet(); pencereKapat(); ciz(); }
  },
  ikon: {
    bt: "M17.7 7.7 12 2h-1v7.600L6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l4.6-4.600V22h1l5.7-5.700L13.4 12zM13 5.800l1.9 1.900L13 9.600zm1.9 10.500L13 18.200v-3.800z", fare: "M12 2a7 7 0 0 0-7 7v6a7 7 0 0 0 14 0V9a7 7 0 0 0-7-7zm5 7h-4V4.100A5 5 0 0 1 17 9zm-6-4.900V9H7a5 5 0 0 1 4-4.900zM12 20a5 5 0 0 1-5-5v-4h10v4a5 5 0 0 1-5 5z",
    klavye: "M20 5H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-9 3h2v2h-2zm0 3h2v2h-2zM8 8h2v2H8zm0 3h2v2H8zm-1 2H5v-2h2zm0-3H5V8h2zm9 7H8v-2h8zm0-4h-2v-2h2zm0-3h-2V8h2zm3 3h-2v-2h2zm0-3h-2V8h2z", tv: "M21 3H3a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm0 14H3V5h18z", pc: "M20 18a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2H0v2h24v-2zM4 6h16v10H4z", telefon: "M17 1H7a2 2 0 0 0-2 2v18c0 1.1.9 2 2 2h10a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm0 18H7V5h10z",
    nokta: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", goz: "M12 4.500C7 4.5 2.7 7.6 1 12c1.7 4.4 6 7.5 11 7.500s9.3-3.1 11-7.500C21.3 7.6 17 4.5 12 4.500zm0 12.500a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", gozyok: "M2 4.3 3.4 2.9 21.1 20.6 19.7 22l-3.2-3.200c-1.4.5-2.9.7-4.5.7-5 0-9.3-3.1-11-7.500a12 12 0 0 1 4.2-5.300zM12 17c.8 0 1.5-.2 2.2-.5l-1.6-1.600a3 3 0 0 1-3.5-3.500L7.5 9.800A5 5 0 0 0 12 17zm0-12.500c5 0 9.3 3.1 11 7.500a12 12 0 0 1-3.3 4.600L16.6 13.500a5 5 0 0 0-6.1-6.100L8.3 5.200c1.2-.5 2.4-.7 3.7-.7z",
    ev: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z", sessiz: "M16.5 12A4.5 4.5 0 0 0 14 8v2.200l2.5 2.400zM19 12c0 .9-.2 1.8-.5 2.600l1.5 1.500A9 9 0 0 0 14 3.200v2.100c2.9.9 5 3.5 5 6.700zM4.3 3 3 4.3 7.7 9H3v6h4l5 5v-6.700l4.2 4.200c-.7.5-1.4.9-2.2 1.200v2a9 9 0 0 0 3.7-1.800l2 2 1.3-1.200zM12 4 9.9 6.1 12 8.200z", guc: "M13 3h-2v10h2zm4.8 2.2-1.4 1.400A7 7 0 1 1 7.6 6.600L6.2 5.200a9 9 0 1 0 11.6 0z", yukari: "M7.4 15.4 12 10.800l4.6 4.600L18 14l-6-6-6 6z", asagi: "M7.4 8.6 12 13.200l4.6-4.600L18 10l-6 6-6-6z", solok: "M15.4 7.4 14 6l-6 6 6 6 1.4-1.400L10.8 12z",
    onceki: "M6 6h2v12H6zm3.5 6 8.5 6V6z", sonraki: "m6 18 8.5-6L6 6zM16 6v12h2V6z", gerisar: "M11 18V6l-8.5 6zm.5-6 8.5 6V6z", ilerisar: "m4 18 8.5-6L4 6zm9-12v12l8.5-6z", barkod: "M2 5h2v14H2zm3 0h1v14H5zm3 0h3v14H8zm4 0h1v14h-1zm3 0h2v14h-2zm3 0h1v14h-1zm2 0h2v14h-2z", panel: "M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z", sunum: "M3 3h18v2h-1v10h-7v2.300l4 3.2-1.2 1.600L13 19.800V22h-2v-2.200l-2.8 2.300L7 20.500l4-3.200V15H4V5H3zm3 2v8h12V5z", kol: "M7 6h10a6 6 0 0 1 5.9 7l-.7 4a3 3 0 0 1-5.2 1.500L14.9 16H9.100L7 18.500A3 3 0 0 1 1.8 17l-.7-4A6 6 0 0 1 7 6zm0 3v2H5v2h2v2h2v-2h2v-2H9V9zm8.5 1.500a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.600zm2.5 3a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.600z", fener: "M6 2h12v3H6zm0 4.500h12V8l-3 4v10H9V12L6 8z"
  }
});
