"use strict";
/* Hazır düğme paketleri, tuş dizileri (makro), panel dosyası, bağlanma yardımı, uzun yazı, hava faresi. uyg.js'ten önce yüklenir. */
const PKT = (l, m) => l.map(x => x[1] === "m" ? { ad: x[0], t: "m", k: String(x[2]) } : Array.isArray(x[1]) ? { ad: x[0], t: "d", s: x[1], kez: 1 } : { ad: x[0], t: "k", mod: x[1], k: x[2] });
const PAKET = [
  ["Windows", "Pencere, masaüstü, ekran görüntüsü", PKT([["Pencere değiştir", 4, "tab"], ["Masaüstü", 8, "d"], ["Dosyalar", 8, "e"], ["Pencereyi kapat", 4, "f4"], ["Sola yasla", 8, "sol"], ["Sağa yasla", 8, "sag"], ["Ekran görüntüsü", 10, "s"], ["Görev Yöneticisi", 3, "esc"], ["Pano geçmişi", 8, "v"], ["İkinci ekran", 8, "p"], ["Ayarlar", 8, "i"], ["Kilitle", 8, "l"], ["Not Defteri aç", [{ t: "k", mod: 8, k: "r" }, { t: "b", n: 500 }, { t: "y", m: "notepad\n" }]]])],
  ["Tarayıcı", "Chrome, Edge ve Firefox", PKT([["Yeni sekme", 1, "t"], ["Sekmeyi kapat", 1, "w"], ["Kapananı aç", 3, "t"], ["Sonraki sekme", 1, "tab"], ["Önceki sekme", 3, "tab"], ["Yenile", 0, "f5"], ["Geri", 4, "sol"], ["İleri", 4, "sag"], ["Adres çubuğu", 1, "l"], ["Sayfada bul", 1, "f"], ["Tam ekran", 0, "f11"], ["Gizli pencere", 3, "n"], ["Yazdır", 1, "p"]])],
  ["YouTube", "Bilgisayarda açık video", PKT([["Oynat ve duraklat", 0, "k"], ["10 sn geri", 0, "j"], ["10 sn ileri", 0, "l"], ["Tam ekran", 0, "f"], ["Sessiz", 0, "m"], ["Altyazı", 0, "c"], ["Sinema görünümü", 0, "t"], ["Sonraki video", 2, "n"], ["Başa dön", 0, "0"], ["Ortaya git", 0, "5"], ["Sesi aç", "m", 233], ["Sesi kıs", "m", 234]])],
  ["Video düzenleme", "Premiere, Resolve ve benzerleri", PKT([["Oynat ve duraklat", 0, "bosluk"], ["Geri oynat", 0, "j"], ["Durdur", 0, "k"], ["İleri oynat", 0, "l"], ["Bir kare geri", 0, "sol"], ["Bir kare ileri", 0, "sag"], ["Giriş noktası", 0, "i"], ["Çıkış noktası", 0, "o"], ["İşaret koy", 0, "m"], ["Geri al", 1, "z"], ["Yinele", 3, "z"], ["Kaydet", 1, "s"], ["Sil", 0, "del"]])],
  ["Office", "Word, Excel ve PowerPoint", PKT([["Kaydet", 1, "s"], ["Farklı kaydet", 0, "f12"], ["Geri al", 1, "z"], ["Yinele", 1, "y"], ["Kopyala", 1, "c"], ["Yapıştır", 1, "v"], ["Kes", 1, "x"], ["Tümünü seç", 1, "a"], ["Yazdır", 1, "p"], ["Hücreyi düzenle", 0, "f2"], ["Bul", 1, "f"], ["Sunumu başlat", 0, "f5"], ["Sayfa sonu", 1, "enter"]])]
];
const grupA = d => d.g || "Panelim", gruplar = () => K.panel.map(grupA).filter((x, i, l) => l.indexOf(x) === i), ayniD = (a, b) => JSON.stringify([a.t, a.mod, a.k, a.m, a.s]) === JSON.stringify([b.t, b.mod, b.k, b.m, b.s]);
/** Kayıttan, yedekten ya da dosyadan gelen düğme; bozuksa null. */
function dugmeDuz(d) {
  const tamamT = k => k === "" || k in TUS_AD || HARFLER.includes(k); if (!duzNesne(d) || typeof d.ad !== "string" || !d.ad.trim()) return null; const o = { ad: d.ad.slice(0, 24), t: d.t };
  if (d.t === "y") { if (typeof d.m !== "string" || !d.m) return null; o.m = d.m.slice(0, 2000); o.e = !!d.e; } else if (d.t === "m") { if (!(String(d.k) in MEDYA)) return null; o.k = String(d.k); }
  else if (d.t === "k") { if (!Number.isInteger(d.mod) || typeof d.k !== "string" || !tamamT(d.k) || !d.k && !(d.mod & 15)) return null; o.mod = d.mod & 15; o.k = d.k; }
  else if (d.t === "d") { o.s = (Array.isArray(d.s) ? d.s : []).map(a => !duzNesne(a) ? null : a.t === "k" ? typeof a.k === "string" && tamamT(a.k) && (a.k || a.mod & 15) ? { t: "k", mod: a.mod & 15, k: a.k } : null : a.t === "y" ? typeof a.m === "string" && a.m ? { t: "y", m: a.m.slice(0, 500) } : null : a.t === "m" ? String(a.k) in MEDYA ? { t: "m", k: String(a.k) } : null : a.t === "b" && a.n > 0 ? { t: "b", n: Math.min(10000, Math.round(a.n)) } : null).filter(Boolean).slice(0, 40); if (!o.s.length) return null; o.kez = Math.max(1, Math.min(50, Math.round(d.kez) || 1)); } else return null;
  if (typeof d.g === "string" && d.g.trim()) o.g = d.g.trim().slice(0, 20); return o;
}
const adimAd = a => a.t === "b" ? (a.n / 1000).toLocaleString("tr") + " sn bekle" : a.t === "y" ? "“" + a.m.replace(/\n/g, " ⏎ ").slice(0, 30) + "” yaz" : a.t === "m" ? MEDYA[a.k] : kisaAd(a);
function paketS() {
  const v = gruplar(); return `${ust("Hazır paketler")}<p class="not">Paket, düğme paneline ayrı bir grup olarak eklenir. İstemediklerini sonra silebilirsin.</p>${PAKET.map((p, i) => `<div class="kart"><h2>${p[0]}</h2><p class="not">${p[1]}</p><p class="pkl">${p[2].map(d => `<span>${kac(d.ad)}</span>`).join("")}</p><button class="${v.includes(p[0]) ? "iki" : "ana"} genis" data-a="paketekle" data-i="${i}">${v.includes(p[0]) ? "Eklendi · eksikleri tamamla" : "Ekle"}</button></div>`).join("")}`;
}
function paketEkle(i) {
  const p = PAKET[i], var1 = K.panel.filter(d => grupA(d) === p[0]), yeni = p[2].filter(d => !var1.some(x => ayniD(x, d))).map(d => Object.assign({}, d, { g: p[0] }));
  if (K.panel.length + yeni.length > 120) { serit("Panelde yer kalmadı. Önce kullanmadığın düğmeleri sil."); return; } if (!yeni.length) { K.pang = p[0]; kaydet(); sayfaGeri(); serit("Bu paket zaten tam"); return; } geriIs(["panel", "pang"], () => { K.panel = K.panel.concat(yeni); K.pang = p[0]; S.yol.pop(); }, p[0] + " eklendi");
}
// ---- panel dosyası
const panelMetni = () => JSON.stringify({ tur: "kumanda-panel", surum: 1, panel: K.panel }, null, 1);
function panelVer() { const o = yerel("dosyaPaylas", "Kumanda-paneli.json", panelMetni()); if (!o) serit("Dosya kaydedilemedi"); }
/** true: dosya bu iş içindi (yedek değil). */
function panelAl(m) {
  const o = cozJ(m, null); if (!duzNesne(o) || o.tur !== "kumanda-panel") { if (!Z.panAl) return false; Z.panAl = false; serit("Bu bir panel dosyası değil"); return true; }
  Z.panAl = false; const l = (Array.isArray(o.panel) ? o.panel : []).map(dugmeDuz).filter(Boolean).slice(0, 120); if (!l.length) { serit("Dosyada düğme yok"); return true; } Z.gelen = l;
  const yaz = l.filter(d => d.t === "y" || d.t === "d").length; pencere("panal", `<h2>${l.length} düğme bulundu</h2><p class="not">${kac(l.slice(0, 8).map(d => d.ad).join(", "))}${l.length > 8 ? " ve diğerleri" : ""}</p>${yaz ? `<p class="not">${yaz} tanesi yazı yazar ya da tuş dizisi çalıştırır. Dosya tanımadığın birinden geldiyse kullanmadan önce Düzenle'den bak.</p>` : ""}<button class="ana genis" data-a="panalekle">Panelime ekle</button><button class="iki genis" data-a="panaldegis">Panelimi bununla değiştir</button><button class="bag tek" data-a="kapat">Vazgeç</button>`); return true;
}
function panalBitir(degis) { const e = K.panel.slice(), l = Z.gelen; Z.gelen = null; K.panel = (degis ? [] : K.panel).concat(degis ? l : l.filter(d => !K.panel.some(x => ayniD(x, d) && grupA(x) === grupA(d)))).slice(0, 120); K.pang = grupA(l[0]); kaydet(); pencereKapat(); ciz(); serit("Panel alındı", "Geri al", () => { K.panel = e; kaydet(); ciz(); }); }

// ---- neden bağlanmıyor
const NEDEN = {
  win: ["Windows", [["Bilgisayarın Bluetooth'u açık mı?", "Ayarlar → Bluetooth ve cihazlar. Bluetooth anahtarı hiç görünmüyorsa bilgisayarda Bluetooth yoktur; USB Bluetooth alıcısı gerekir."], ["Eski eşleşmeyi bilgisayardan sil", "Aynı ekranda bu telefonun yanındaki üç noktaya dokun, <b>Cihazı kaldır</b>'ı seç. Telefon daha önce dosya ya da ses için eşleştiyse Windows onu kumanda saymaz."], ["Eski eşleşmeyi telefondan sil", "Telefonun Bluetooth ayarında bilgisayarın yanındaki çarka dokun, <b>Eşlemeyi kaldır</b>'ı seç.", "bt"], ["Telefonu görünür yap", "Bu uygulama ekranda açık dursun.", "gor"], ["Bilgisayardan ekle", "<b>Cihaz ekle → Bluetooth</b> de, listeden telefonunun adını seç. Eşleştirmeyi telefondan değil bilgisayardan başlatmak daha güvenlidir. İki ekrandaki sayı aynıysa ikisinde de onayla."], ["Birkaç saniye bekle", "Windows ilk seferde sürücü kurar. “Bağlı” yazıp kopuyorsa buradan cihazın adına dokunup bağlan."], ["Yine olmadı", "Bilgisayarda Bluetooth'u kapatıp aç ya da bilgisayarı yeniden başlat, sonra 2. adımdan yeniden dene. Kurumun verdiği bilgisayarlarda yeni klavye eklemek kapatılmış olabilir."]]],
  tv: ["Android TV, Sony", [["Televizyon Bluetooth klavye alıyor mu?", "Android TV ve Google TV'lerin çoğu alır. Samsung ve LG'lerin bir bölümü almaz; ayarlarda “kumanda ve aksesuar ekle” ya da “Bluetooth klavye” yoksa desteklemiyordur."], ["Eski eşleşmeyi sil", "Televizyonda <b>Ayarlar → Kumandalar ve aksesuarlar</b> (Sony'de <b>Bluetooth ayarları</b> da olabilir) içinden bu telefonu bul, <b>Unut</b>'u seç. Telefonun Bluetooth ayarından da televizyonu sil.", "bt"], ["Telefonu görünür yap", "Bu uygulama ekranda açık dursun, televizyona yakın dur.", "gor"], ["Televizyondan ekle", "<b>Aksesuar ekle</b>'yi aç, listede telefonunun adını seç. Televizyonun kendi kumandasıyla onayla."], ["Görünüyor ama bağlanmıyor", "Televizyonu düğmesinden değil fişten çekip 30 saniye bekle, yeniden aç. Bekleme kipindeki televizyon Bluetooth'u yarım uyutur."], ["Bağlı ama bazı düğmeler çalışmıyor", "Güç ve ana ekran düğmesini her televizyon Bluetooth'tan kabul etmez. Ok, tamam, geri ve ses çoğunda çalışır. Kapalı televizyonu açmak genellikle olmaz."]]],
  mac: ["Mac", [["Bluetooth'u aç", "<b>Sistem Ayarları → Bluetooth</b>. Telefon listede eskiden duruyorsa yanındaki <b>i</b>'ye bas, <b>Bu aygıtı unut</b>'u seç."], ["Telefondan da sil", "Telefonun Bluetooth ayarında Mac'in eşleşmesini kaldır.", "bt"], ["Telefonu görünür yap", "Bu uygulama ekranda açık dursun.", "gor"], ["Mac'ten bağlan", "Bluetooth ekranındaki <b>Yakındaki aygıtlar</b> altında telefonunun yanındaki <b>Bağlan</b>'a bas ve sayıyı onayla."], ["Klavye tanıtma penceresi", "Mac klavyeyi tanımak için bir tuşa basmanı isterse pencereyi kapat; tanıtmadan da çalışır."], ["Harfler yanlış", "Mac'in klavye düzeni ile Klavye ayarındaki düzen aynı olsun. “Windows gibi yaz”ı kapat. Kısayollarda Ctrl yerine Win düğmesi Command'dır."]]]
};
function nedenS(p) {
  const c = p.c || ((D.cihaz || (D.eslesen || []).filter(x => x.adres === D.son)[0] || {}).tur === "tv" ? "tv" : "win"), l = NEDEN[c][1], i = Math.min(p.i || 0, l.length - 1), a = l[i];
  return `${ust("Neden bağlanmıyor?")}${bolme("nedenc", Object.keys(NEDEN).map(k => [k, NEDEN[k][0]]), c)}${bagli() ? `<div class="kart sonuc iyi"><h2>Şu an bağlısın</h2><p class="not">${kac((D.cihaz || {}).ad)} ile bağlantı kurulu.</p></div>` : ""}<div class="kart nedk"><small>Adım ${i + 1} / ${l.length}</small><h2>${a[0]}</h2><p>${a[1]}</p>${a[2] === "bt" ? '<button class="iki genis" data-a="btayar">Telefonun Bluetooth ayarını aç</button>' : a[2] === "gor" ? `<button class="iki genis" data-a="gorunur">${Z.gor > Date.now() ? "Görünür · süreyi yenile" : "Telefonu görünür yap"}</button>` : ""}<div class="cift">${i ? '<button class="iki" data-a="nedeni" data-y="-1">Önceki</button>' : ""}${i < l.length - 1 ? '<button class="ana" data-a="nedeni" data-y="1">Yaptım, sonraki</button>' : '<button class="ana" data-a="nedenbas">Başa dön</button>'}</div></div>
  <h2 class="bs">Bütün adımlar</h2><div class="grp">${l.map((x, n) => `<button class="sat ${n === i ? "secili" : ""}" data-a="nedeng" data-i="${n}"><i class="no">${n + 1}</i><span><b>${x[0]}</b></span></button>`).join("")}</div>`;
}

// ---- cihaz seçici
const cihazlar = () => (D.eslesen || []).filter(x => x.tur !== "ses" && x.tur !== "aksesuar").sort((a, b) => (b.adres === D.son) - (a.adres === D.son) || "pc tv diger tel".indexOf(a.tur) - "pc tv diger tel".indexOf(b.tur));
function cihazSec() {
  oku(); const l = cihazlar(); if (D.evre !== "hazir" || !l.length) { sekmeAc("bag"); return; } const a = bagli() ? D.cihaz.adres : "";
  pencere("cihaz", `<h2>Hangi cihaz?</h2><div class="grp">${l.map(x => `<button class="sat ${x.adres === a ? "bagli" : ""}" data-a="cihazbag" data-v="${kac(x.adres)}">${ik(TUR_IK[x.tur] || "bt")}<span><b>${kac(chzAd(x))}</b><small>${x.adres === a ? "Bağlı" : a ? "Dokun, buna geç" : "Dokun, bağlan"}</small></span></button>`).join("")}</div><div class="cift"><button class="iki" data-a="${a || D.yeniden ? "kopark" : "kapat"}">${a ? "Bağlantıyı kes" : D.yeniden ? "Aramayı bırak" : "Kapat"}</button><button class="iki" data-a="yenicihaz">Yeni cihaz</button></div>`);
}

// ---- uzun yazı
const HIZ = [[8, "Normal"], [20, "Yavaş"], [45, "Çok yavaş"], [90, "En yavaş"]];
const uzunS = () => `${ust("Uzun yazı gönder")}${drm()}<label class="alan"><span>Yazılacak metin</span><textarea id="f_uz" class="uzn" placeholder="Yaz ya da panodan yapıştır">${kac(Z.uz || "")}</textarea></label><div class="cift"><button class="iki" data-a="uzpano">${ik("kopya")}Panodan al</button><button class="ana" data-a="uzyolla">Gönder</button></div><div id="t_uz">${uzunD()}</div><div class="grp" style="margin-top:14px">${secim("a_ms", "Yazma hızı", "Harf atlıyorsa yavaşlat", HIZ, K.ms)}</div><p class="not">Önce bilgisayarda yazının çıkacağı kutuya tıkla. Yazı burada saklanmaz; uygulama kapanınca silinir.</p>`;
const uzunD = () => Z.uzN && D.kalan ? `<div class="ilr"><i style="width:${Math.round(100 * Math.max(0, 1 - D.kalan / Z.uzN))}%"></i></div><button class="iki genis" data-a="uzdur">Durdur · ${D.kalan} vuruş kaldı</button>` : "";
/** Bütün Türkçe harfler ve sık kullanılan işaretler: karşıda aynısı çıkıyorsa düzen doğrudur. */
const DENEME = "abcçdefgğhıijklmnoöprsştuüvyz ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ qwx 0123456789 .,:;!?'\"()-_/+*=%&@#";

// ---- hava faresi
const havaP = () => `<button class="tus havab" id="t_hava" aria-label="Basılı tut, telefonu oynat">${ik("jiro")}<b>${K.hsur ? "Telefonu oynat" : "Basılı tut, telefonu oynat"}</b><small>Kısa dokunuş: tıkla</small></button>`;
const havaS = () => { const v = yerel("jiroVar"); return `${ust("Hava faresi", yuv("sayfa", "ayar", "Fare ayarı", 'data-v="fareayar"'))}${drm()}${v ? `<div class="hvk"><div class="hvs">${havaP()}</div><div id="t_ser" class="ser" aria-label="Sayfayı kaydır">${ik("yukari")}<span>Kaydır</span>${ik("asagi")}</div></div>${fareDug()}` : bos("jiro", "Bu telefonda hareket algılayıcı yok", "Hava faresi telefonun dönüşünü ölçer. Fare sekmesindeki dokunma yüzeyini kullan.")}`; };
const jiroAc = () => yerel("jiroAc", K.fhiz, K.fivme);
function havaBagla(el) {
  if (!el) return; let z = 0, id = null;
  el.addEventListener("pointerdown", v => { v.preventDefault(); if (id !== null) return; if (!bagli()) { bagYok(); return; } id = v.pointerId; z = Date.now(); el.classList.add("basili"); yerel("jiroTut", true); titret(); try { el.setPointerCapture(id); } catch (x) {} });
  const bit = v => { if (v.pointerId !== id) return; id = null; el.classList.remove("basili"); if (!K.hsur) yerel("jiroTut", false); if (v.type === "pointerup" && Date.now() - z < 220) tikla(0); }; el.addEventListener("pointerup", bit); el.addEventListener("pointercancel", bit);
}
function seritBagla(el) { if (!el) return; let y = null; el.addEventListener("pointerdown", v => { v.preventDefault(); y = v.clientY; try { el.setPointerCapture(v.pointerId); } catch (x) {} }); el.addEventListener("pointermove", v => { if (y === null) return; const d = v.clientY - y; y = v.clientY; if (!bagli()) { bagYok(); return; } if (d) yerel("teker", d / 16 * (K.dogal ? 1 : -1) * K.thiz, 0); }); const b = () => { y = null; }; el.addEventListener("pointerup", b); el.addEventListener("pointercancel", b); }
const havaAcildi = () => { if (!yerel("jiroVar")) return; jiroAc(); havaBagla($("#t_hava")); seritBagla($("#t_ser")); if (K.hsur) yerel("jiroTut", true); }, havaKapandi = () => { yerel("jiroKapat"); };

// ---- geri alma (arayüz 4)
/** Kaydın adı verilen alanlarını saklar, işi yapar, "Geri al" şeridi çıkarır. */
function geriIs(ad, is, soz) { const e = JSON.stringify(ad.map(a => K[a])), son = () => { kaydet(); ciz(); }; is(); son(); serit(soz, "Geri al", () => { const v = JSON.parse(e); ad.forEach((a, i) => { K[a] = v[i]; }); son(); }); }
/** Düğme penceresinde kullanıcının yazdıkları; pencere kaydetmeden kapanınca karşılaştırılır. */
const panIz = d => [d.t || "k", d.ad || "", d.mod || 0, d.k || "", d.m || "", !!d.e, d.s || [], d.kez || 1];
document.addEventListener("input", v => { if (S.pencere === "pan" && v.target.closest("#g_pan")) panOku(); });
document.addEventListener("change", v => { if (S.pencere === "pan" && v.target.closest("#g_pan")) panOku(); });
function panKapandi() { const s = S.pan; if (!s || s.tamam || JSON.stringify(panIz(s.d)) === s.ilk) return; serit(s.i < 0 ? "Düğme kaydedilmedi" : "Değişiklik kaydedilmedi", "Geri aç", () => { panForm(s.d, s.i, s.a); S.pan.ilk = s.ilk; }); }

// ---- kısayol arama: hazır düğmelerin ve paketlerin hepsi tek listede
const KISA = () => [["Sık kullanılan", HAZIR]].concat(PAKET.map(p => [p[0], p[2]])).map(g => [g[0], g[1].map((d, i) => [d, i])]);
const kisaBul = () => { const a = sade(Z.ks || "").split(/\s+/).filter(Boolean), v = []; return KISA().map((g, n) => [g[0], g[1].filter(x => { if (!a.every(s => sade(g[0] + " " + x[0].ad + " " + kisaAd(x[0])).includes(s)) || a.length && v.some(y => ayniD(y, x[0]) && y.ad === x[0].ad)) return false; v.push(x[0]); return true; }), n]).filter(g => g[1].length); };
function kisaL() {
  const l = a => a.map(g => `<h2 class="bs">${kac(g[0])}</h2><div class="grp">${g[1].map(x => { const d = x[0], w = `data-g="${g[2]}" data-v="${x[1]}"`, var_ = K.panel.some(y => ayniD(y, d)); return `<div class="hzk"><button data-a="kisabas" ${w}><b>${kac(d.ad)}</b><small>${kac(d.t === "d" ? d.s.map(adimAd).join(", ") : d.t === "m" ? "Ses ve medya tuşu" : kisaAd(d))}</small></button>${var_ ? `<i class="yu" aria-label="Panelinde">${ik("tamam")}</i>` : yuv("kisaekle", "arti", d.ad + " panele ekle", w)}</div>`; }).join("")}</div>`).join("");
  // Arama boşken ilk grup (hazır düğmeler) gösterilmez: aynıları paketlerde de var.
  const b = kisaBul(); return l((Z.ks || "").trim() ? b : b.slice(1)) || bos("ara", "Böyle bir kısayol yok", "Başka bir sözle ara: “sekme”, “ekran”, “ses” gibi.");
}
const kisaS = () => `${ust("Kısayol bul")}${drm()}${alan("f_kisa", "Ne yapmak istiyorsun?", Z.ks || "", 'maxlength="40" placeholder="Örnek: sekme kapat" autocomplete="off"')}<div id="t_kisa"></div><p class="not">Kısayollar Windows'a göredir. Dokununca bağlı bilgisayarda çalışır, artıyla düğme paneline eklenir.</p>`;
const kisaD = d => KISA()[Number(d.g)][1][Number(d.v)][0];
const KISA_EYLEM = { kisabas: d => panBas(kisaD(d)), kisaekle: d => { const x = kisaD(d), g = Number(d.g) ? KISA()[Number(d.g)][0] : ""; if (K.panel.length >= 120) { serit("Panelde en çok 120 düğme olur"); return; } geriIs(["panel", "pang"], () => { K.panel.push(Object.assign({}, x, g ? { g } : {})); K.pang = g || "Panelim"; }, x.ad + " panele eklendi"); } };
const kisaYaz = () => { $("#t_kisa").innerHTML = kisaL(); };

// ---- bilgisayar uyumasın: yarım dakikada bir imleç bir adım gider, geri gelir; yalnız bu sayfa açıkken
const UYS = [[30, "30 dakika"], [60, "1 saat"], [120, "2 saat"], [240, "4 saat"]];
const uyKalan = () => { const n = Math.max(0, Math.ceil((Z.uyBit - Date.now()) / 60000)); return n > 59 ? Math.floor(n / 60) + " saat" + (n % 60 ? " " + n % 60 + " dakika" : "") : n + " dakika"; };
const uyanikS = () => `${ust("Bilgisayar uyumasın")}${drm()}${Z.uyZ ? `<div class="kart sonuc iyi"><h2>${bagli() ? "Uyanık tutuluyor" : "Bağlantı koptu"}</h2><p class="not" id="t_uy">${bagli() ? "Kalan " + uyKalan() : "Bağlanınca kendiliğinden sürer."}</p></div><button class="ana genis" data-a="uydur">Durdur</button>` : `<div class="kart"><p>İndirme, kopyalama ya da film sürerken bilgisayar uyku kipine geçmesin diye imleç yarım dakikada bir kıpırdar.</p></div><h2 class="bs">Ne kadar sürsün?</h2>${cipler("uysure", UYS, Z.uyS || 60)}<button class="ana genis" data-a="uybas">Başlat</button>`}<p class="not">Bu sayfa açık ve telefonun ekranı yanık kalmalı; telefonu şarja tak. Başka sayfaya geçince durur.</p>`;
function uyanikDur() { if (!Z.uyZ) return; clearInterval(Z.uyZ); Z.uyZ = 0; yerel("ekranAcik", bagli() && K.ekran); }
function uyTik() { if (Date.now() >= Z.uyBit) { uyanikDur(); ciz(); serit("Süre doldu, bilgisayar artık uyuyabilir"); return; } if (bagli() !== Z.uyB) { Z.uyB = bagli(); ciz(); } if (Z.uyN++ % 30 === 0 && bagli()) { yerel("fare", 2, 0); setTimeout(() => yerel("fare", -2, 0), 120); } const e = $("#t_uy"); if (e && bagli()) e.textContent = "Kalan " + uyKalan(); }
Object.assign(KISA_EYLEM, { uysure: d => { Z.uyS = Number(d.v); ciz(); }, uydur: () => { uyanikDur(); ciz(); }, uybas: () => { if (!bagli()) { bagYok(); return; } uyanikDur(); Z.uyBit = Date.now() + (Z.uyS || 60) * 60000; Z.uyN = 0; Z.uyB = true; Z.uyZ = setInterval(uyTik, 1000); yerel("ekranAcik", true); uyTik(); ciz(); } });
