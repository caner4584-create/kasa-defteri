"use strict";
/* Arayüz 4: art arda komut ("… ve …"), geçmiş ve yineleme, uygulamanın kendi sayaçları, telefon ayar sayfaları, yakın öneriler, sesle komut tanımı.
   İlk yarı saf (yeniCoz, zincirCoz, oneriBul: sinama/yeni.js sınar), ikinci yarı işi yapar. */
// [ad, görünen ad, kalıp, fiil şart mı, açılıp kapanan bir düğme mi]
const AYARL = [
  ["wifi", "Wi-Fi", "(?:wi[ -]?fi(?:yi|ye)?|vayfay(?:i|a)?|kablosuz(?: ag| internet)?)", 0, 1], ["bluetooth", "Bluetooth", "(?:blu ?e?too?th|blutut|bulutut)(?:u|a)?", 0, 1], ["ucak", "Uçak modu", "ucak mod(?:u|unu|una)?", 0, 1],
  ["paylasim", "İnternet paylaşımı", "(?:hotspot|internet paylasim\\w*|baglanti paylasim\\w*|erisim noktasi\\w*)", 0, 1], ["veri", "Mobil veri", "(?:mobil veri\\w*|hucresel veri\\w*|mobil internet\\w*)", 0, 1], ["veri", "Mobil veri", "internet(?:i|imi)?", 1, 1],
  ["konum", "Konum", "(?:konum(?:u|umu)?(?: servis\\w*)?|gps)", 1, 1], ["nfc", "NFC", "nfc", 0, 1], ["rahatsiz", "Rahatsız etme", "rahatsiz etme\\w*(?: mod\\w*)?", 0, 1], ["pil", "Pil tasarrufu", "(?:pil|sarj|guc|batarya) tasarruf\\w*(?: mod\\w*)?", 0, 1],
  ["ekran", "Ekran", "(?:(?:ekran )?parlakli\\w*|ekran ayar\\w*|karanlik mod\\w*|gece mod\\w*|koyu (?:tema|mod)\\w*)", 0, 0], ["ses", "Ses", "(?:ses|zil sesi|melodi) ayar\\w*", 0, 0], ["depolama", "Depolama", "(?:depolama\\w*|telefon(?:un)? hafiza\\w*)", 0, 0], ["depolama", "Depolama", "hafiza\\w*", 1, 0],
  ["tarih", "Tarih ve saat", "(?:tarih ve saat|saat ve tarih|saat ayar\\w*|tarih ayar\\w*)", 0, 0], ["uygulamalar", "Uygulamalar", "uygulama(?:lar)? (?:ayar\\w*|yonet\\w*)", 0, 0], ["dil", "Dil", "dil ayar\\w*", 0, 0], ["klavye", "Klavye", "klavye\\w*", 1, 0],
  ["guncelleme", "Sistem güncellemesi", "(?:sistem|telefon|yazilim) guncelleme\\w*", 0, 0], ["hakkinda", "Telefon hakkında", "telefon hakkinda", 0, 0], ["guvenlik", "Güvenlik", "(?:ekran kilidi\\w*|guvenlik ayar\\w*|parmak izi\\w*)", 0, 0], ["bildirim", "Bildirimler", "bildirim(?:ler)? ?ayar\\w*", 0, 0]
];
const AFIIL = "(?:ac|acar misin|acsana|acik mi|kapat|kapatir misin|kapa|goster|degistir|ayarla|kis|artir|azalt|yukselt|dusur|bagla|baglan|ac kapa)", AEK = "(?: (?:yi|yu|i|u|ni|nu|ini|unu|a|e|ya|ye))?(?: (?:ayar\\w*|sayfa\\w*))?";
/** "Wi-Fi'yi aç", "uçak modu", "parlaklığı kıs" → {is:"ayar", s, ad, kapat}. */
function ayarCoz(q) {
  if (/^ (?:telefon(?:un)? )?ayarlar(?:i|ini|a|ina)? (?:ac|goster|git|gir|acar misin) $/.test(q)) return { is: "ayar", s: "genel", ad: "Ayarlar", kapat: false, dugme: false };
  for (const a of AYARL) { const m = new RegExp("^ (?:telefon(?:un|u)? )?" + a[2] + AEK + "(?: (" + AFIIL + "))" + (a[3] ? "" : "?") + " $").exec(q); if (m) return { is: "ayar", s: a[0], ad: a[1], kapat: /^kapa/.test(m[1] || ""), dugme: !!a[4] }; }
  return null;
}
/** "süt, ekmek ve yumurta" değil; "feneri aç ve radyoyu aç" gibi cümleyi parçalar. */
/* "5 dakika sonra", "öğleden sonra", "yemekten sonra" bir zaman sözüdür; oradaki "sonra" cümleyi bölmez. */
const SONRA_ON = "(?<!(?:\\d|dakika|dk|saniye|sn|saat|gün|gun|hafta|ay|yıl|yil|sene|biraz|az|daha|bundan|ondan|\\S{2,}(?:den|dan|ten|tan))\\s+)";
const parcala = t => String(t).replace(/^\s*önce\s+/i, "").split(new RegExp("\\s*[,;]\\s+(?:(?:ve|sonra da|sonra|ardından)\\s+)?|\\s+(?:ve sonra|ve de|ve|" + SONRA_ON + "sonra da|" + SONRA_ON + "sonra|ardından)\\s+", "i")).map(x => x.trim().replace(/[.!?]+$/, "").trim()).filter(Boolean);
// İçindeki "ve" söze ait olan komutlar parçalanmaz; şunlar da tek başına bir iş sayılmaz.
const ZYOK = ["listeEkle", "listeSil", "mesaj", "not", "kura", "hatirlat", "harcamaEkle", "uygAra", "web", "hesap", "rutin", "rutinSil", "satis", "kdv", "birim"], ZBOS = ["bilinmiyor", "bos", "evet", "hayir", "vazgec", "sus", "tekrar", "yinele", "rutin", "zincir"];
/** "Hava nasıl ve dolar kaç?" → ["Hava nasıl", "dolar kaç"]. Her parça tanınan bir komut değilse null: cümle bütün olarak çözülür. */
/* Kendi komutuna ad olamayan sözler: yanıt ve durdurma sözleri başka anlama çekilirse soru-yanıt bozulur. */
const ROZEL = ["evet", "hayir", "vazgec", "sus", "tekrar", "yinele", "yardim", "kalsin", "bos", "rutinListe", "gecmisSil"];
function zincirCoz(metin, simdi) {
  const t = String(metin || "").trim(); if (!/\s(?:ve|sonra|ardından)\s|[,;]\s/i.test(t)) return null; const tum = komutCoz(t, simdi).is, p = parcala(t); if (p.length < 2 || p.length > 8) return null; const tur = p.map(x => komutCoz(x, simdi).is);
  if (tur.some(x => ZBOS.includes(x))) return null; if (!ZYOK.includes(tum)) return p;
  // İçindeki "ve" söze ait olabilen komut: yalnız kendi başına tamam olan bir parçası varsa bölünür ("yarın 10'da toptancıyı hatırlat ve listeye süt ekle", "radyoyu aç ve listeye süt ekle").
  if (["listeEkle", "listeSil", "hatirlat", "harcamaEkle", "mesaj"].includes(tum) && tur[0] === tum && !(tum === "hatirlat" && / ara$/i.test(p[0]))) return p; const son = p.length - 1;
  return ["listeEkle", "listeSil", "harcamaEkle"].includes(tum) && tur[son] === tum && p.slice(0, son).every((x, i) => x.split(/\s+/).length > 1 && !["listeGoster", "kur", "hesap", "not", "web", "uygAra", "kura", "birim", "satis", "kdv", "rutin", "rutinSil"].includes(tur[i])) ? p : null;
}
function yeniCoz(s, q, metin, simdi) {
  const V = r => r.test(q); let m;
  if (/^ (?:tekrar et|tekrarla|tekrar|(?:bir|1) daha(?: yap)?|yine(?: yap)?|aynisini(?: yap)?|yeniden(?: yap)?|(?:son komutu|bunu|sunu) (?:tekrarla|tekrar et|yeniden yap|bir daha yap)) $/.test(q)) return { is: "tekrar" };
  if (/^ (?:tekrar|(?:bir|1) daha|yeniden) (?:soyler misin|soylesene|soyle bakayim|okur musun|eder misin) $/.test(q) || /^ (?:ne dedin|ne demistin|tekrar soyle|(?:bir|1) daha soyle|yeniden soyle|tekrar oku|(?:bir|1) daha oku|anlamadim|duyamadim|duymadim|az once ne dedin|efendim) $/.test(q)) return { is: "yinele" };
  if (/^ (?:komut )?gecmis\w*(?: \w+)? (?:sil|temizle)\w* $/.test(q)) return { is: "gecmisSil" };
  if (/^ (?:komut )?gecmis\w*(?: (?:goster|ac|oku|neler|ne))? $/.test(q) || V(/ son (?:komutlar|sorduklar)\w* | (?:ne|neler) (?:sordum|sormustum|soylemistim) /)) return { is: "gecmis" };
  // ---- sesle komut tanımı: "eve geldim deyince radyoyu aç ve feneri aç"
  if ((m = /^\s*["“”'‘’]?(.+?)["“”'‘’]?\s+(?:deyince|diyince|dediğimde|dediğim zaman|dersem)\s+(.+)$/iu.exec(String(metin).replace(/[.!?]+\s*$/, ""))) && m[1].split(/\s+/).length <= 6 && m[1].length <= 60) {
    const tek = ZYOK.includes(komutCoz(m[2], simdi).is), l = (tek ? [m[2].trim()] : parcala(m[2])).slice(0, 10), yok = l.find(x => ZBOS.includes(komutCoz(x, simdi).is)); return { is: "rutin", ad: m[1].replace(/["“”‘’]/g, "").trim(), l, yok: yok || "", dolu: ROZEL.includes(komutCoz(m[1], simdi).is) };
  }
  if (/^ (?:kendi )?(?:komutlarim\w*|rutinler\w*|kisayollar\w*)(?: (?:goster|ac|neler|ne))? $/.test(q)) return { is: "rutinListe" };
  if ((m = /^\s*["“”'‘’]?(.+?)["“”'‘’]?\s+(?:komutunu|rutinini|kısayolunu)\s+(?:sil|kaldır|iptal et)\s*$/iu.exec(String(metin).replace(/[.!?]+\s*$/, "")))) return { is: "rutinSil", ad: m[1].replace(/["“”‘’]/g, "").trim() };
  // ---- sayaç ve alarmı kapatma, sorma
  const deme = V(/ (?:kapatma|kapama|silme|iptal etme|durdurma|kaldirma|susturma) $/);
  if (deme && V(/ (?:sayac|zamanlayici|geri sayim|alarm)\w* /)) return { is: "kalsin" };
  if (V(/ (?:sayac|zamanlayici|geri sayim)\w* /) && !deme) {
    if (V(/ (?:iptal|durdur|sil|kapat|kapa|vazgec|sustur|kaldir|bitir)\w* /) && !/\d/.test(q)) return { is: "sayacSil", hepsi: V(/ (?:sayac|zamanlayici)lar| hepsi| tum | butun /), f: s.metin.split(" ").filter(w => !/^(?:sayac\w*|zamanlayici\w*|geri|sayim\w*|iptal|et|durdur\w*|sil\w*|kapat\w*|kapa|vazgec\w*|sustur\w*|kaldir\w*|bitir\w*|i|u|yi|yu|ni|nu|hepsi\w*|tum|butun|lutfen)$/.test(zSade(w))).join(" ") };
    if (!/\d/.test(q) && (V(/ (?:ne kadar|kac dakika|kac saniye|kaldi|kalmis|ne durumda|goster|listele|var mi|neler|kacta|ne zaman) /) || /^ (?:sayac|zamanlayici)lar\w* $/.test(q))) return { is: "sayacListe" };
  }
  if (/^ (?:ne kadar|kac dakika|kac saniye|sure ne kadar) (?:kaldi|kalmis|var) $/.test(q)) return { is: "sayacListe" };
  if (V(/ alarm\w* /) && V(/ (?:iptal|sil|kapat|kapa|kaldir|vazgec|sustur|durdur)\w* /) && !/\d/.test(q) && !V(/ (?:kur|ayarla) /) && !deme) return { is: "alarmSil", hepsi: V(/ alarmlar| hepsi| tum | butun /) };
  return ayarCoz(q);
}
/** İki söz arasındaki harf farkı (ekleme, silme, değiştirme). */
function harfFarki(a, b) { const d = []; for (let i = 0; i <= a.length; i++) { d[i] = [i]; for (let j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; } return d[a.length][b.length]; }
const OHAFIF = /^(?:ac|kapat|ne|kac|nasil|kadar|var|mi|mu|bir|bu|ve|zaman|kur|yap|ara|bana|et|ver|al|icin|de|da|lira|goster|soyle|oku|ekle|aldim|sil|yaz)$/;
/** Anlaşılmayan söze en yakın bilinen cümleler: yazım yanlışı ve eksik söz için. */
function oneriBul(m, adaylar, n, puanli) {
  const ay = t => zSade(t).split(/[^a-z0-9]+/).filter(x => x.length > 1), ag = x => OHAFIF.test(x) ? .3 : 1, w = ay(m); if (!w.length) return [];
  const l = []; for (const a of adaylar) { const v = ay(a); if (!v.length || zSade(a) === zSade(m)) continue; let t = 0; for (const x of w) { let e = 0; for (const y of v) { const k = Math.min(x.length, y.length), p = x === y ? 1 : k >= 4 && (ekliMi(x, y) >= 2 || ekliMi(y, x) >= 2) ? .8 : k >= 3 && (k > 3 || x[0] === y[0]) && Math.max(x.length, y.length) >= 4 && harfFarki(x, y) <= (k >= 7 ? 2 : 1) ? .7 : 0; if (p > e) e = p; } t += e * ag(x); }
    const puan = 2 * t / (w.reduce((s, x) => s + ag(x), 0) + v.reduce((s, x) => s + ag(x), 0)); if (puan >= .34 && !l.some(x => zSade(x[0]) === zSade(a))) l.push([a, puan]); }
  return l.sort((a, b) => b[1] - a[1]).slice(0, n || 3).map(x => puanli ? x : x[0]);
}
if (typeof module !== "undefined") module.exports = { ROZEL, yeniCoz, zincirCoz, oneriBul, ayarCoz, parcala, harfFarki };

// ---- işler ------------------------------------------------------------------------------------------------------------------------
// ---- sayaç: saat uygulamasına değil, Asistan'ın kendi listesine kurulur; adı olur, sorulur, sesle kapatılır
const kalanYaz = ms => { const n = Math.max(0, Math.ceil(ms / 1000)), s = Math.floor(n / 3600), d = Math.floor(n % 3600 / 60), k = n % 60, p = x => String(x).padStart(2, "0"); return ms <= 0 ? "Süre doldu" : (s ? s + ":" + p(d) : d) + ":" + p(k); };
const kalanSoz = ms => { const n = Math.max(1, Math.round(ms / 1000)); return sureYaz(n >= 120 ? Math.round(n / 60) * 60 : n); };
/** Süren sayaçlar ve son yarım saatte bitip kapatılmamış olanlar. Daha eski bitenler listeden atılır. */
function sayaclar() { const l = []; for (const h of cozJ(yerel("hatirListe"), [])) { if (!h.say) continue; if (h.bitti && Date.now() - h.z > 18e5) yerel("hatirSil", h.id); else l.push(h); } return l.sort((a, b) => a.z - b.z); }
const sayacAd = h => h.ad ? ilkB(h.ad) : "Sayaç";
function sayacKur(k) {
  const sn = k.sn, bas = () => {
    const z = Date.now() + sn * 1000, h = { id: "s" + Date.now().toString(36), tur: "alarm", say: 1, ad: k.ad || "", sn, m: (k.ad ? ilkB(k.ad) + ": süre doldu" : "Süre doldu") + " · " + sureYaz(sn), z, t: "" };
    if (yerel("hatirEkle", JSON.stringify(h)) !== true) return de(yerel("sayacKur", sn, "Tatlı Asistan") ? sureYaz(sn) + " saymaya başladı." : "Sayaç kurulamadı.");
    de(`${k.ad ? ilkB(k.ad) + " için " : ""}${sureYaz(sn)} saymaya başladı. ${saatYaz(z)} olunca çalar.`, { k: `<div class="gsk">${ik("saat")}<b class="gs sayi" data-z="${z}">${kalanYaz(sn * 1000)}</b></div>`, d: [["sayaciptal", "İptal", h.id]] }); sayacTik();
  };
  // Bildirim kapalıysa kendi sayacımız çalamaz: telefonun saat uygulamasına bırakılır.
  izin("bildirim", v => { if (v && yerel("bildirimVar") !== false && yerelVar("hatirEkle")) return bas(); de(yerel("sayacKur", sn, "Tatlı Asistan") ? sureYaz(sn) + " saymaya başladı. Bildirim iznim olmadığı için telefonun saat uygulamasına kurdum." : "Sayaç kurulamadı. Bildirim iznini açarsan ben sayarım.", { d: [["bildirimayar", "İzni aç", ""]] }); });
}
function sayacListe() { const l = sayaclar().filter(h => !h.bitti); if (!l.length) return de("Çalışan sayaç yok.", { d: [["soyle", "10 dakika kur", "10 dakikalık sayaç kur"]] }); de(l.length === 1 ? `${sayacAd(l[0])}: ${kalanSoz(l[0].z - Date.now())} kaldı.` : `${l.length} sayaç çalışıyor. İlki ${kalanSoz(l[0].z - Date.now())} sonra bitiyor.`, { k: sayacH(l), d: [["soyle", l.length > 1 ? "Hepsini iptal et" : "İptal et", l.length > 1 ? "Bütün sayaçları iptal et" : "Sayacı iptal et"]] }); sayacTik(); }
const sayacH = l => `<div class="sth">${l.map(h => `<div><span>${kac(sayacAd(h))}<small>${kac(sureYaz(h.sn || 0))}</small></span><b class="gs sayi" data-z="${h.z}">${kalanYaz(h.z - Date.now())}</b></div>`).join("")}</div>`;
function sayacSil(k) {
  const l = sayaclar(); if (!l.length) return de("Çalışan sayaç yok."); let s = l;
  if (!k.hepsi && l.length > 1) { const b = k.f && adBul(k.f, l.filter(h => h.ad).map(h => ({ ad: h.ad, h }))), cal = l.filter(h => h.bitti); s = b ? [b.o.h] : cal.length ? cal : null; }
  if (!s) { S.bek = { tur: "sayacSec", l }; return de("Hangi sayacı kapatayım?", { d: l.slice(0, 5).map(h => ["sayaciptal", sayacAd(h) + " · " + kalanYaz(h.z - Date.now()), h.id]).concat([["sayaciptal", "Hepsi", "hepsi"]]), dinle: true }); }
  s.forEach(h => yerel("hatirSil", h.id)); S.silL = s.filter(h => !h.bitti); de(s.length > 1 ? `${s.length} sayaç kapatıldı.` : s[0].bitti ? "Sayaç susturuldu." : `${sayacAd(s[0])} iptal edildi, ${kalanSoz(s[0].z - Date.now())} kalmıştı.`, { d: S.silL.length ? [["hatirkoyl", "Geri al", ""]] : [] });
}
let sayacZ = 0;
/** Ekrandaki geri sayımları saniyede bir yeniler; sayaç kalmayınca durur. */
function sayacTik() { if (sayacZ) return; sayacZ = setInterval(() => { const l = $$(".gs"); if (!l.length) { clearInterval(sayacZ); sayacZ = 0; return; } if (document.hidden) return; for (const e of l) e.textContent = kalanYaz(Number(e.dataset.z) - Date.now()); }, 1000); }
/** Uygulama açıkken biten sayaç sohbette de söylenir. */
function sayacBitti() { S.sayBil = S.sayBil || {}; for (const h of sayaclar()) if (h.bitti && !S.sayBil[h.id] && Date.now() - h.z < 6e4) { S.sayBil[h.id] = 1; if (S.sekme === "sohbet" && !S.yol.length && !S.dinliyor) de(`${sayacAd(h)}: süre doldu.`, { d: [["sayaciptal", "Kapat", h.id]] }); } }
function alarmSil(k) {
  const l = cozJ(yerel("hatirListe"), []).filter(h => h.tur === "alarm" && !h.say && (!h.bitti || Date.now() - h.z < 18e5));
  if (l.length === 1 || l.length && k.hepsi) { l.forEach(h => yerel("hatirSil", h.id)); S.silL = l.filter(h => !h.bitti); return de(l.length === 1 ? (l[0].bitti ? "Alarm susturuldu." : `${tekYaz(l[0])} alarmını sildim.`) : `${l.length} alarmı sildim.`, { d: S.silL.length ? [["hatirkoyl", "Geri al", ""]] : [] }); }
  if (l.length > 1) return de("Birden çok alarm var. Hangisini sileceğini listeden seç ya da “bütün alarmları sil” de.", { k: satH(l.map(h => [h.m, "", tekYaz(h)])), d: [["isac", "Listeyi aç", "hatir"]] });
  de(yerel("alarmAc") ? "Bende kayıtlı alarm yok. Telefonun saat uygulamasındaki alarmları açtım, oradan kapatabilirsin." : "Bende kayıtlı alarm yok; telefonun saat uygulaması da açılamadı.");
}
// ---- telefon ayarları: Android, Wi-Fi gibi düğmeleri uygulamaların çevirmesine izin vermez; sayfası açılır
function ayarIs(k) {
  let ok = false, eski = false; if (yerelVar("ayarSayfa")) ok = yerel("ayarSayfa", k.s) === true; else if (["wifi", "bluetooth", "konum", "bildirim"].includes(k.s)) ok = yerel("ayarAc", k.s) === true; else { eski = true; const b = adBul("Ayarlar", cozJ(yerel("uygulamalar"), [])); ok = !!(b && b.tam) && yerel("uygAc", b.o.p) === true; }
  if (!ok) return de(eski ? "Bu ayar sayfası için uygulamanın yeni sürümünü kurman gerekiyor." : "Ayar sayfası açılamadı.");
  de(eski ? `Telefonun ayarlarını açtım; ${k.ad} sayfasına oradan gir. Doğrudan açabilmem için uygulamanın yeni sürümünü kur.` : k.s === "genel" ? "Ayarlar açılıyor." : `${k.ad} ayarını açtım.` + (k.dugme ? ` ${k.kapat ? "Kapatmak" : "Açmak"} için düğmesine dokun; telefon bunu benim yapmama izin vermiyor.` : ""));
}
/** Dinlerken telefon müziği keser, müzik geri gelene kadar "çalan yok" görünür: kısa aralarla yeniden dener. */
async function medyaDene(is) { for (let i = 0; i < 5; i++) { if (yerel("medya", is) === true) return true; if (!S.sesli || is === "devam") return false; await new Promise(c => setTimeout(c, 600)); } return false; }
// ---- tarih soruları
function tarihIs(k) {
  const b = new Date(), yb = new Date(b.getFullYear(), 0, 1), gn = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - yb) / GUN) + 1, top = Math.round((new Date(b.getFullYear() + 1, 0, 1) - yb) / GUN);
  if (k.ne === "yil") return de(`${b.getFullYear()} yılındayız.`); if (k.ne === "ay") return de(`${ilkB(b.toLocaleDateString("tr-TR", { month: "long" }))} ayındayız, yılın ${b.getMonth() + 1}. ayı.`);
  if (k.ne === "gun") return de(`Bugün yılın ${gn}. günü. Yıl sonuna ${top - gn} gün var.`);
  if (k.ne === "hafta") { const d = new Date(Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())), g = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - g); return de(`Yılın ${Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / GUN + 1) / 7)}. haftasındayız.`); }
  const z = k.z || Date.now(), n = kalanGun(z), t = tarihYaz(z, true), g = ilkB(new Date(z).toLocaleDateString("tr-TR", { weekday: "long" }));
  de(n === 0 ? `Bugün ${t}, ${g}.` : n === 1 ? `Yarın ${t}, ${g}.` : n === -1 ? `Dün ${t}, ${g} idi.` : n === -2 ? `Evvelsi gün ${t}, ${g} idi.` : n > 0 ? `${t}, ${g} gününe geliyor. ${n} gün var.` : `${t}, ${g} günüydü.`);
}
// ---- geçmiş ----------------------------------------------------------------------------------------------------------------------------
const GYOK = ["bos", "evet", "hayir", "vazgec", "sus", "tekrar", "yinele", "gecmis", "gecmisSil", "selam", "tesekkur", "veda", "dilek", "nasilsin", "kimsin", "yardim", "geceler", "rutin", "rutinSil", "rutinListe"];
/** Sorulanı geçmişe yazar; anlaşılmayan söz yazılmaz. Yalnız bu telefonda durur, 40 satırı geçmez. */
function gecmisEkle(m, is) { if (GYOK.includes(is) || is === "bilinmiyor" && !sohbetAcik()) return; S.sonKomut = m; if (K.gecmisTut === false) return; const s = sade(m); K.gecmis = (K.gecmis || []).filter(x => x && sade(x.m) !== s); K.gecmis.unshift({ m, z: Date.now() }); if (K.gecmis.length > 40) K.gecmis.length = 40; kaydet(); }
const gecmisP = { ciz: () => `${ust("Geçmiş", (K.gecmis || []).length ? yuv("gecmissil", "cop", "Geçmişi sil") : "")}<p class="not" style="padding-top:0">Dokununca yeniden yapılır. Yalnız bu telefonda durur.</p>${(K.gecmis || []).length ? `<div class="grp">${K.gecmis.map(g => `<button class="sat" data-a="soyle" data-v="${kac(g.m)}">${ik("gecmis")}<span><b>${kac(g.m)}</b><small>${kac(zYaz(g.z))}</small></span></button>`).join("")}</div>` : bos("gecmis", "Geçmiş boş", K.gecmisTut === false ? "Geçmiş tutma Ayarlar'da kapalı." : "Sorduğun şeyler burada birikir.")}` };
const yardimP = { ciz: () => `${ust("Neler sorabilirim")}<p class="not" style="padding-top:0">Bir örneğe dokun ya da kendi sözünle söyle. İki işi “ve” ile birleştirebilirsin.</p><label class="ara">${ik("ara")}<input id="yd_ara" type="search" enterkeyhint="search" autocomplete="off" aria-label="Örneklerde ara" placeholder="Örneklerde ara: müzik, para, hava" value="${kac(S.yardS || "")}"></label><div id="yd_g">${yardimGovde()}</div>` };
/** Anlaşılmayan söz için öneri adayları: örnekler, kendi komutları, geçmiş. */
const oneriAday = () => ORNEK.reduce((l, o) => l.concat(o[2]), []).concat(K.ozel.reduce((l, o) => l.concat(hazirAdlar(o)), []), HAZIR.map(h => h[1]), (K.gecmis || []).map(g => g.m));
// ---- sesle komut tanımı
function rutinIs(k) {
  if (k.dolu) return de(`“${k.ad}” zaten bildiğim bir söz. Başka bir ad seç; örneğin “eve geldim deyince …”.`); if (!k.l.length) return de("Ne yapayım? “Eve geldim deyince radyoyu aç ve feneri aç” gibi söyle.");
  if (k.yok) return de(`“${k.yok}” kısmını anlayamadım, komutu kaydetmedim.`, { d: [["ozeller", "Elle yaz", ""]] });
  const i = K.ozel.findIndex(o => sade(o.ad) === sade(k.ad)), eski = i >= 0 ? K.ozel[i] : null, y = Object.assign({}, eski, { ad: ilkB(k.ad), l: k.l.map(ilkB) }); if (eski) K.ozel[i] = y; else K.ozel.push(y); kaydet(); S.rutGeri = { y, eski };
  const golge = !["bilinmiyor", "ac", "ara", "radyo", "harita", "web", "hazirOner"].includes(komutCoz(y.ad, Date.now()).is);
  de(`Tamam. “${y.ad}” deyince ${y.l.length === 1 ? "şunu yapacağım" : "sırayla şunları yapacağım"}: ${y.l.join(", ")}.` + (golge ? " Bu söz benim bildiğim bir komuttu; artık senin yazdığın çalışır." : ""), { d: [["soyle", "Dene", y.ad], ["rutingeri", "Geri al", ""], ["ozeller", "Düzenle", ""]] });
}
/** yeniCoz'un komutları; true: yapıldı. */
async function yeniIs(k) {
  switch (k.is) {
    case "sayacListe": sayacListe(); return true; case "sayacSil": sayacSil(k); return true; case "alarmSil": alarmSil(k); return true; case "ayar": ayarIs(k); return true; case "medya": await medyaIs(k); return true; case "rutin": rutinIs(k); return true;
    case "rutinListe": de(K.ozel.length ? `${K.ozel.length} hazır işin var: ${K.ozel.map(o => o.ad).join(", ")}.` : "Hazır işin yok. “Eve geldim deyince radyoyu aç ve feneri aç” diyerek ekleyebilirsin.", { k: K.ozel.length ? `<div class="orn">${K.ozel.map(o => `<button data-a="soyle" data-v="${kac(o.ad)}">${kac(o.ad)}</button>`).join("")}</div>` : "", d: [["ozeller", "Düzenle", ""]] }); return true;
    case "rutinSil": { const i = K.ozel.indexOf(hazirBul(k.ad)); if (i < 0) { de(`“${k.ad}” adında bir komutun yok.`, { d: [["ozeller", "Komutlarım", ""]] }); return true; } const e = K.ozel.splice(i, 1)[0]; hazirEsitle(e, true); kaydet(); S.rutGeri = { sil: e, i }; de(`“${e.ad}” komutunu sildim.`, { d: [["rutingeri", "Geri al", ""]] }); return true; }
    case "tekrar": { const x = S.sonKomut || ((K.gecmis || [])[0] || {}).m; if (!x) { de("Tekrarlayacak bir komut yok."); return true; } S.m.push({ b: 1, t: x }); await tekIs(x); return true; }
    case "yinele": { const l = S.m.filter(x => !x.b), x = l[l.length - 1]; if (!x) { de("Daha bir şey söylemedim."); return true; } de(x.t, { k: x.k, n: x.n }); return true; }
    case "gecmis": { const l = (K.gecmis || []).slice(0, 6); de(l.length ? `Son sorduğun: ${l[0].m}.` : K.gecmisTut === false ? "Geçmiş tutma kapalı. Ayarlar'dan açabilirsin." : "Geçmiş boş.", { yazi: l.length ? "Son sordukların:" : "", k: l.length ? `<div class="orn">${l.map(g => `<button data-a="soyle" data-v="${kac(g.m)}">${kac(g.m)}</button>`).join("")}</div>` : "", d: l.length ? [["gecmisac", "Hepsi", ""]] : [] }); return true; }
    case "gecmisSil": { const e = K.gecmis || []; S.eskiAn = K.anlamadi; K.gecmis = []; K.anlamadi = []; S.sonKomut = ""; kaydet(); S.eskiGec = e; de(e.length ? "Geçmişi sildim." : "Geçmiş zaten boş.", { d: e.length ? [["gecmisgeri", "Geri al", ""]] : [] }); return true; }
    default: return false;
  }
}
