"use strict";
/* Tatlı Kalkan — arayüz 4: engel listeleri, yıldızlı kurallar, "neden engellendi", kalkanın sınırları. uyg.js'ten önce yüklenir. */

// ---- listeler: sıra Android'deki Listeler.TUR ile aynı ("l2" = üçüncü liste) ----------------------------------------------------
const TURLER = [
  ["temel", "Reklamlar", "Uygulama, oyun ve site reklamları. Hep açık"],
  ["guclu", "Takip ve gizli reklamlar", "Daha çok adres kesilir. Arada bir uygulama ya da site bozulabilir"],
  ["kotu", "Dolandırıcı ve virüslü siteler", "Sahte banka, kargo, alışveriş ve virüs siteleri"],
  ["yetiskin", "Yetişkin siteleri", "Çocuğun telefonu için"],
  ["kumar", "Kumar ve bahis", "Bahis, casino ve şans oyunu siteleri"],
  ["sosyal", "Sosyal medya", "Instagram, Facebook, TikTok, X gibi. WhatsApp ve YouTube etkilenmez"],
  ["sahte", "Sahte siteler", "Siber Güvenlik Başkanlığı'nın zararlı adres listesi: Türkiye'deki sahte banka, kargo ve mağaza siteleri"]
];
const turAcik = (k, t) => t === "temel" ? true : t === "guclu" ? k.seviye === 2 : !!k[t];
/** 1.6'dan önceki uygulamada resmî liste yoktur: satırı gösterilmez. */
const turVar = (d, t) => t !== "sahte" || !!(d.liste && d.liste.tur && d.liste.tur.sahte);
/** Neden kodu → okunur yazı. "" geçti. */
function nedenYaz(n) { if (!n) return ""; if (n[0] === "c") return "Arkasına gizlenen takipçi, " + nedenYaz(n.slice(1)); if (n === "s") return "Senin kuralın"; if (n === "p") return "Saatli engel"; if (n === "k") return "İnterneti kesilen uygulama"; const t = /^l(\d)$/.exec(n), x = t && TURLER[t[1]]; return x ? "“" + x[1] + "” listesi" : "Engel listesi"; }
function turDurum(d, t) { const b = d.liste.tur && d.liste.tur[t]; if (!b) return ""; if (!b.var) return d.liste.iniyor ? "İniyor…" : "Henüz inmedi"; return kisaSayi(b.sayi) + " adres" + (b.z ? " · " + tarihYaz(b.z) : t === "temel" ? " · uygulamayla geldi" : ""); }
const listelerS = { ciz: () => {
  const d = durum(), k = K.k, sat = x => { const dr = turAcik(k, x[0]) ? turDurum(d, x[0]) : "", alt = x[2] + (dr ? ". " + dr : ""); return x[0] === "temel" ? `<div class="sat sbt"><span><b>${kac(x[1])}</b><small>${kac(alt)}</small></span>${ik("tamam")}</div>` : anahtar("l_" + x[0], x[1], alt, turAcik(k, x[0])); };
  return `${ust("Engel listeleri")}<p class="not">Açtığın liste internetten iner ve kendiliğinden yenilenir. Liste telefonda durur; hangi siteye girdiğin hiçbir yere bildirilmez.</p>${d.liste.hata ? `<div class="ikz"><b>${kac(d.liste.hata)}</b><p>Eski liste çalışıyor.</p><button class="bag" data-a="listein">Yeniden dene</button></div>` : ""}
  <div class="grp">${TURLER.filter(x => turVar(d, x[0])).map(sat).join("")}</div><div class="grp">${satir("listein", "yenile", d.liste.iniyor ? "Listeler iniyor…" : "Listeleri şimdi yenile", "Wi-Fi'da üç günde bir, mobil internette iki haftada bir kendiliğinden yenilenir" + (turVar(d, "sahte") ? ". Sahte siteler her gün" : ""))}</div>
  <p class="not">Yanlışlıkla engellenen bir adres olursa İstekler'de üstüne dokunup izin verebilirsin.</p><p class="dip">Listeler: StevenBlack/hosts, turk-adlist, HaGeZi${turVar(d, "sahte") ? ", Siber Güvenlik Başkanlığı" : ""}</p>`; } };
const listeOzet = (d, k) => { const n = TURLER.filter(x => turVar(d, x[0]) && turAcik(k, x[0])).length; return n + " liste açık · " + kisaSayi(d.liste.sayi) + " adres"; };

// ---- yıldızlı kurallar: Android'deki Kural.desenUyar ile aynı ------------------------------------------------------------------
function glob(d, s, si) { let di = 0, yd = -1, ys = 0; const dn = d.length, sn = s.length; while (si < sn) { if (di < dn && d[di] === "*") { yd = di++; ys = si; } else if (di < dn && d[di] === s[si]) { di++; si++; } else if (yd >= 0) { di = yd + 1; si = ++ys; } else return false; } while (di < dn && d[di] === "*") di++; return di === dn; }
function desenUyar(d, ad) { for (let i = 0; ;) { if (glob(d, ad, i)) return true; const n = ad.indexOf(".", i); if (n < 0) return false; i = n + 1; } }
const desenOlur = d => /^[a-z0-9_.*-]{1,100}$/.test(d) && d.replace(/[^a-z0-9]/g, "").length >= 3;
/** Yazılan kuralı düzeltir: düz adres ya da yıldızlı desen; olmuyorsa "". */
function kuralAdi(m) { const s = sade(m).replace(/^[a-z]+:\/\//, "").replace(/[/?#:\s].*$/, "").replace(/\.$/, ""); if (!s.includes("*")) return alanAdi(s); const duz = s.replace(/^\*\./, ""); if (!duz.includes("*")) return alanAdi(duz); return desenOlur(s) && !/\.\./.test(s) ? s : ""; }
const kuralUyar = (x, a) => x.includes("*") ? desenUyar(x, a) : a === x || a.endsWith("." + x);

// ---- kalkanın sınırları -------------------------------------------------------------------------------------------------------
const SINIR = [
  ["YouTube, Instagram, Facebook ve TikTok'un kendi reklamları", "Bu uygulamalar reklamı videoyla aynı yerden gönderir. Reklamı kesmek videoyu da keser, o yüzden dokunulmaz."],
  ["Başka bir VPN ile aynı anda çalışmaz", "Android aynı anda tek VPN'e izin verir. Öbürünü açınca kalkan kapanır, kalkanı açınca öbürü kapanır."],
  ["Telefonun “Özel DNS” ayarı açıkken göremez", "Ayarlar › Bağlantılar › Özel DNS “Otomatik” ya da “Kapalı” olmalı. Açıksa ana ekranda uyarı çıkar."],
  ["Kendi şifreli adres ayarını kullanan tarayıcı", "Chrome'da “Güvenli DNS kullan” bir sağlayıcıya ayarlıysa o tarayıcının soruları kalkana uğramaz. Ayarı “şu anki sağlayıcı” yap ya da kapat."],
  ["Sayfadaki boş reklam kutuları", "Reklam yüklenmez ama yeri bazen boş kalır. Kalkan sayfanın içine dokunmaz, yalnız adresi keser."],
  ["İnternet paylaşımıyla bağlanan öbür cihazlar", "Kalkan yalnız bu telefondaki uygulamaları korur."]
];
const sinirS = { ciz: () => `${ust("Kalkan neyi engelleyemez?")}<p class="not">Kalkan, uygulamaların bağlanmak istediği adreslere bakar; reklam ve takip adresiyse “yok” der. Sayfaların ve yazışmaların içini görmez, görmesi de gerekmez. Bu yöntemin yetmediği yerler:</p><div class="grp">${SINIR.map(x => `<div class="snr"><b>${kac(x[0])}</b><small>${kac(x[1])}</small></div>`).join("")}</div><div class="grp">${satir("sayfa", "tamam", "Kalkan çalışıyor mu?", "Tek dokunuşla denetle", 'data-v="denetim"')}${satir("sayfak", "uyg", "Bir uygulama çalışmıyorsa", "Engellenen adresine izin ver", 'data-v="yardim"')}</div>` };

const LISTE_DEGIS = {
  l_guclu: x => { K.k.seviye = x.checked ? 2 : 1; uygula(false, true); ciz(); }, l_kotu: x => { K.k.kotu = x.checked; uygula(false, true); ciz(); }, l_yetiskin: x => { K.k.yetiskin = x.checked; uygula(false, true); ciz(); },
  l_kumar: x => { K.k.kumar = x.checked; uygula(false, true); ciz(); }, l_sosyal: x => { K.k.sosyal = x.checked; uygula(false, true); ciz(); if (x.checked) serit("Sosyal medya uygulamaları açılmayacak"); },
  l_sahte: x => { K.k.sahte = x.checked; uygula(false, true); ciz(); },
  a_sifreli: x => { K.k.sifreli = x.checked; uygula(true); ciz(); }
};
