"use strict";
/* Tatlı Cüzdan — veri katmanı: durum, kayıt, hesaplamalar. Arayüz bu dosyada yok (uyg.js). */

// Android'de window.Yerel yerel köprüdür (Kopru.java). Tarayıcıda (sınama) localStorage'a düşer.
const Y = window.Yerel || {
  yukle: () => localStorage.getItem("tc") || "",
  kaydet: s => localStorage.setItem("tc", s),
  widget() {}, smsModu: () => false, smsIzinVar: () => false, smsTara: () => "[]", metinCoz: () => "[]",
  izinIste() {}, dosyaKaydet: () => false, dosyaSec() {}, panoOku: () => "", surum: () => "web",
};
// Eski bir APK'da olmayan köprü yöntemleri (arayüz güncellemesi APK'dan yeni olabilir): yoksa sessizce geç.
const yerel = (ad, ...a) => { try { return typeof Y[ad] === "function" ? Y[ad](...a) : undefined; } catch (e) { return undefined; } };
const ARAYUZ_SURUM = 59;

const AYLAR = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const GUNLER = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
const RENKLER = ["#3DD68C","#6CA8FF","#F5B14C","#FF6B6B","#B58CFF","#4FD1C5","#F78FB3","#C9A27E","#8BD450","#5BC0EB","#FF9F68","#A0A8B6"];

const VARSAYILAN_KATEGORILER = [
  {id:"market",ad:"Market",tur:"gider",ikon:"i:sepet",renk:"#34C77B",alt:["Gıda","Temizlik","Kişisel bakım","Manav / kasap"]},
  {id:"yeme",ad:"Yeme-içme",tur:"gider",ikon:"i:catal",renk:"#FF8A4C",alt:["Restoran","Kafe","Paket servis"]},
  {id:"arac",ad:"Araç",tur:"gider",ikon:"i:araba",renk:"#5B8DEF",alt:["Akaryakıt","Bakım / onarım","Sigorta / kasko","MTV / muayene","Otopark / HGS"]},
  {id:"ulasim",ad:"Ulaşım",tur:"gider",ikon:"i:otobus",renk:"#22B8C4",alt:["Toplu taşıma","Taksi","Uçak / otobüs"]},
  {id:"konut",ad:"Konut",tur:"gider",ikon:"i:ev",renk:"#A07CF5",alt:["Kira","Aidat","Tadilat","Mobilya / eşya"]},
  {id:"fatura",ad:"Faturalar",tur:"gider",ikon:"i:ampul",renk:"#F5A623",alt:["Elektrik","Su","Doğalgaz","İnternet","Telefon"]},
  {id:"kredi",ad:"Kredi & borç",tur:"gider",ikon:"i:banka",renk:"#EF5B6B",alt:["Konut kredisi","Taşıt kredisi","İhtiyaç kredisi","Kredi kartı borcu","Borç ödeme"]},
  {id:"dijital",ad:"Dijital & abonelik",tur:"gider",ikon:"i:telefon",renk:"#7C6CF2",alt:["Uygulama / oyun","Yayın (dizi, müzik)","Yazılım / bulut"]},
  {id:"alisveris",ad:"Alışveriş",tur:"gider",ikon:"i:canta",renk:"#EC5C9A",alt:["Elektronik","Ev eşyası","İnternet alışverişi"]},
  {id:"giyim",ad:"Giyim",tur:"gider",ikon:"i:tisort",renk:"#C76BE0",alt:["Kıyafet","Ayakkabı","Aksesuar"]},
  {id:"saglik",ad:"Sağlık",tur:"gider",ikon:"i:saglik",renk:"#2FBFA5",alt:["Doktor / hastane","İlaç / eczane","Sigorta"]},
  {id:"egitim",ad:"Eğitim",tur:"gider",ikon:"i:mezun",renk:"#3CA4E8",alt:["Okul","Kurs","Kitap / kırtasiye"]},
  {id:"cocuk",ad:"Çocuk",tur:"gider",ikon:"i:cocuk",renk:"#F2743E",alt:["Harçlık","Oyuncak","Okul gideri"]},
  {id:"eglence",ad:"Eğlence",tur:"gider",ikon:"i:film",renk:"#E0B341",alt:["Sinema / etkinlik","Tatil","Hobi","Maç"]},
  {id:"hediye",ad:"Hediye & bağış",tur:"gider",ikon:"i:hediye",renk:"#B08968",alt:["Hediye","Bağış","Düğün / özel gün"]},
  {id:"vergi",ad:"Vergi & resmî",tur:"gider",ikon:"i:fis",renk:"#8D99AE",alt:["Vergi","Harç","Ceza"]},
  {id:"is",ad:"İş giderleri",tur:"gider",ikon:"i:evrak",renk:"#6C8EAD",alt:["Mal alımı","Personel","Dükkân gideri"]},
  {id:"diger",ad:"Diğer",tur:"gider",ikon:"i:nokta",renk:"#9AA3B2",alt:[]},
  {id:"maas",ad:"Maaş",tur:"gelir",ikon:"i:nakit",renk:"#34C77B",alt:[]},
  {id:"isgelir",ad:"İşletme geliri",tur:"gelir",ikon:"i:dukkan",renk:"#2FBFA5",alt:[]},
  {id:"kiragelir",ad:"Kira geliri",tur:"gelir",ikon:"i:anahtar",renk:"#F5A623",alt:[]},
  {id:"yatirim",ad:"Yatırım",tur:"gelir",ikon:"i:artis",renk:"#5B8DEF",alt:["Faiz","Temettü","Alım satım"]},
  {id:"iade",ad:"İade",tur:"gelir",ikon:"i:iade",renk:"#A07CF5",alt:[]},
  {id:"digergelir",ad:"Diğer gelir",tur:"gelir",ikon:"i:nokta",renk:"#9AA3B2",alt:[]},
];

// SMS ayrıştırıcının (Java) kategori adları -> buradaki kategori + alt kategori
const SMS_KATEGORI = {
  "Market":["market",""],"Akaryakıt":["arac","Akaryakıt"],"Yeme-içme":["yeme",""],"Alışveriş":["alisveris",""],
  "Dijital & abonelik":["dijital",""],"Faturalar":["fatura",""],"Ulaşım":["ulasim",""],"Giyim":["giyim",""],
  "Ev & yapı":["konut","Mobilya / eşya"],"Nakit":["diger",""],"Diğer":["diger",""],
};

let D = null;                     // bütün durum
let _kayitZamanlayici = null;

function yeniDurum() {
  return {
    v: 1,
    hesaplar: [
      {id:"nakit",ad:"Nakit",tur:"nakit",bas:0},
      {id:"banka",ad:"Banka hesabı",tur:"banka",bas:0},
      {id:"kart",ad:"Kredi kartı",tur:"kart",bas:0},
    ],
    kategoriler: JSON.parse(JSON.stringify(VARSAYILAN_KATEGORILER)),
    islemler: [], planlar: [], butceler: {}, kurallar: {}, gorulen: {}, sonSms: 0,
    borclar: [], hedefler: [], harclik: [], ortak: [], garanti: [], istek: [], gunNot: [], silinen: [], ayar: {},
  };
}

/**
 * Kayıt/yedek doğrulama: yapı bozuksa null; değilse temizlenmiş kopya (geçersiz işlemler atılır, sayı gibi
 * yazılmış tutarlar sayıya çevrilir). Bozuk bir yedek uygulamayı kalıcı olarak açılmaz hâle getirmesin diye.
 */
function durumDogrula(y) {
  if (!y || typeof y !== "object" || Array.isArray(y) || !Array.isArray(y.islemler) || !Array.isArray(y.hesaplar)) return null;
  const nesne = v => v && typeof v === "object" && !Array.isArray(v), sayi_ = v => typeof v === "string" && v.trim() !== "" ? +v : v;
  const r = Object.assign({}, y), atilan = {islem: 0};
  r.hesaplar = y.hesaplar.filter(h => nesne(h) && typeof h.id === "string" && h.id).map(h => Object.assign({}, h, {ad: String(h.ad || "Hesap"), bas: Number.isFinite(+sayi_(h.bas)) ? +sayi_(h.bas) : 0}));
  if (!r.hesaplar.length) return null;
  const islemMi = i => nesne(i) && typeof i.id === "string" && ["gider", "gelir", "transfer"].includes(i.t) && Number.isFinite(+i.tutar) && +i.tutar >= 0 && Number.isFinite(+i.zaman) && typeof i.hesap === "string";
  r.silinen = Array.isArray(y.silinen) ? y.silinen.filter(x => nesne(x) && Number.isFinite(+x.z) && islemMi(x.i)) : undefined;
  r.islemler = y.islemler.filter(i => {
    const ok = nesne(i) && typeof i.id === "string" && ["gider", "gelir", "transfer"].includes(i.t) && Number.isFinite(+sayi_(i.tutar)) && +sayi_(i.tutar) >= 0 && Number.isFinite(+sayi_(i.zaman)) && typeof i.hesap === "string";
    if (!ok) atilan.islem++; return ok;
  }).map(i => Object.assign({}, i, {tutar: +sayi_(i.tutar), zaman: +sayi_(i.zaman)}));
  for (const k of ["kategoriler", "planlar", "borclar", "hedefler", "harclik", "ortak", "garanti", "istek", "gunNot"]) r[k] = Array.isArray(y[k]) ? y[k].filter(nesne) : undefined;
  for (const k of ["ayar", "gorulen", "kurallar", "butceler", "ciftDegil"]) r[k] = nesne(y[k]) ? y[k] : undefined;
  if (r.butceler) for (const k of Object.keys(r.butceler)) if (!Number.isFinite(+r.butceler[k])) delete r.butceler[k]; else r.butceler[k] = +r.butceler[k];
  durumOnar(r);
  delete r._bozuk;
  r._atilan = atilan.islem + (r._atilanG || 0); delete r._atilanG;
  return r;
}
/**
 * Alan alan onarım (arayüz 49): elle düzenlenmiş, yarım kalmış ya da çok eski bir yedekte eksik/yanlış türde alan olabilir
 * (alt kategorisi olmayan kategori, ayı olmayan sabit ödeme, yazı yerine sayı yazılmış yer adı…). Bunlar ekranı çökertmesin diye
 * yerinde düzeltilir; düzeltilemeyen kayıt (kimliği ya da ayı olmayan) atılır. Sağlam kayıtta hiçbir şeyi değiştirmez.
 */
function durumOnar(r) {
  const nesne = v => v && typeof v === "object" && !Array.isArray(v), sayiMi = v => typeof v === "number" && Number.isFinite(v), ayMi = v => typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
  const yazi = (o, a, yoksa) => { if (o[a] != null && typeof o[a] !== "string") o[a] = String(o[a]); else if (o[a] == null && yoksa !== undefined) o[a] = yoksa; };
  const sayiYap = (o, a, yoksa) => { if (!sayiMi(o[a])) { const v = typeof o[a] === "string" && o[a].trim() !== "" ? +o[a] : NaN; o[a] = Number.isFinite(v) ? v : yoksa; } };
  const kimlikli = (l, gor) => l.filter(o => typeof o.id === "string" && o.id && !gor.has(o.id) && gor.add(o.id));
  for (const h of r.hesaplar) { if (typeof h.tur !== "string" || !h.tur) h.tur = "banka"; for (const a of ["limit", "kesim", "sonOdeme"]) if (h[a] != null && !sayiMi(h[a])) h[a] = Number.isFinite(+h[a]) ? +h[a] : 0; if (h.smsAdlar && !Array.isArray(h.smsAdlar)) delete h.smsAdlar; }
  const islemOnar = i => { for (const a of ["kat", "alt", "not", "isyeri", "govde", "hedef", "kaynak", "pb", "grup", "planId", "planAy", "fis", "ek"]) yazi(i, a);
    if (i.etiket != null) { if (Array.isArray(i.etiket)) { if (i.etiket.some(x => typeof x !== "string")) i.etiket = i.etiket.filter(x => typeof x === "string"); } else delete i.etiket; }
    if (i.taksit != null && !(nesne(i.taksit) && sayiMi(i.taksit.sira) && sayiMi(i.taksit.toplam))) delete i.taksit;
    if (i.doviz != null && !(nesne(i.doviz) && sayiMi(i.doviz.tutar))) delete i.doviz; };
  r.islemler.forEach(islemOnar); if (r.silinen) r.silinen.forEach(x => islemOnar(x.i));
  if (r.kategoriler) { r.kategoriler = kimlikli(r.kategoriler, new Set()); for (const k of r.kategoriler) { yazi(k, "ad", "Kategori"); if (k.tur !== "gelir" && k.tur !== "gider") k.tur = "gider"; yazi(k, "ikon", "i:etiket"); yazi(k, "renk");
      if (!Array.isArray(k.alt)) k.alt = []; else if (k.alt.some(x => typeof x !== "string")) k.alt = k.alt.filter(x => typeof x === "string"); }
    if (!r.kategoriler.length) r.kategoriler = undefined; }
  if (r.planlar) { r.planlar = kimlikli(r.planlar, new Set()).filter(p => ayMi(p.bas)); for (const p of r.planlar) { yazi(p, "ad", "Sabit ödeme"); if (p.t !== "gelir" && p.t !== "gider") p.t = "gider"; sayiYap(p, "tutar", 0); if (p.tutar < 0) p.tutar = 0;
      sayiYap(p, "gun", 1); p.gun = Math.min(31, Math.max(1, Math.round(p.gun))); if (p.bitis != null && p.bitis !== "" && !ayMi(p.bitis)) p.bitis = ""; yazi(p, "kat", "diger"); yazi(p, "alt"); yazi(p, "hesap", r.hesaplar[0].id);
      if (p.atla != null && !nesne(p.atla)) delete p.atla; if (p.fiyatlar != null) { if (Array.isArray(p.fiyatlar)) { if (p.fiyatlar.some(f => !(nesne(f) && sayiMi(f.z) && sayiMi(f.eski) && sayiMi(f.yeni)))) p.fiyatlar = p.fiyatlar.filter(f => nesne(f) && sayiMi(f.z) && sayiMi(f.eski) && sayiMi(f.yeni)); } else delete p.fiyatlar; }
      if (p.her != null && !HER_AD[p.her]) delete p.her; if (p.sonraki != null && !(nesne(p.sonraki) && ayMi(p.sonraki.ay) && sayiMi(p.sonraki.tutar) && p.sonraki.tutar > 0)) delete p.sonraki;
      if (p.yeniTutar != null && !sayiMi(p.yeniTutar)) delete p.yeniTutar; if (p.degisken != null && typeof p.degisken !== "boolean") delete p.degisken; } }
  const hareketOnar = (o, a) => { if (!Array.isArray(o[a])) o[a] = []; else if (o[a].some(x => !(nesne(x) && sayiMi(x.tutar)))) o[a] = o[a].filter(x => nesne(x) && sayiMi(x.tutar)); };
  if (r.borclar) { r.borclar = kimlikli(r.borclar, new Set()); for (const b of r.borclar) { yazi(b, "kisi", ""); if (b.yon !== "aldim" && b.yon !== "verdim") b.yon = "verdim"; sayiYap(b, "tutar", 0); sayiYap(b, "tarih", 0); if (b.vade != null && !sayiMi(b.vade)) b.vade = 0; yazi(b, "not"); hareketOnar(b, "odemeler"); } }
  if (r.hedefler) { r.hedefler = kimlikli(r.hedefler, new Set()); for (const h of r.hedefler) { yazi(h, "ad", "Hedef"); yazi(h, "ikon"); sayiYap(h, "hedef", 0); sayiYap(h, "biriken", 0); if (h.tarih != null && !sayiMi(h.tarih)) h.tarih = 0; if (h.hareket != null) hareketOnar(h, "hareket"); } }
  if (r.harclik) { r.harclik = kimlikli(r.harclik, new Set()); for (const c of r.harclik) { yazi(c, "ad", "Çocuk"); sayiYap(c, "tutar", 0); if (c.sure !== "hafta" && c.sure !== "ay") c.sure = "hafta"; hareketOnar(c, "hareket"); } }
  if (r.ortak) r.ortak = ortakOnar(r.ortak);
  garantiIstekOnar(r);
  gunNotOnar(r);
  if (r.kurallar) for (const a of Object.keys(r.kurallar)) if (!(nesne(r.kurallar[a]) && typeof r.kurallar[a].kat === "string")) delete r.kurallar[a];
  if (r.ayar) { if (r.ayar.pin != null && typeof r.ayar.pin !== "string") delete r.ayar.pin; for (const a of ["kur", "kaynaklar", "gizli", "gorulenKaynak", "tekrarGizle", "zamGor"]) if (r.ayar[a] != null && !nesne(r.ayar[a])) delete r.ayar[a]; if (r.ayar.aramalar != null && !Array.isArray(r.ayar.aramalar)) delete r.ayar.aramalar; }
  if (r.sonSms != null && !sayiMi(r.sonSms)) r.sonSms = 0;
  return r;
}
let _bozuk = false;     // kayıt okunamadıysa: bu oturumda üstüne boş kayıt yazılmaz (eski dosya korunur)
function yukle() {
  let ham = "", d = null;
  try { ham = Y.yukle() || ""; } catch (e) {}
  try { d = ham ? durumDogrula(JSON.parse(ham)) : yeniDurum(); } catch (e) { d = null; }
  if (!d && typeof Y.yukleOnceki === "function") { try { d = durumDogrula(JSON.parse(Y.yukleOnceki() || "null")); } catch (e) { d = null; } }
  if (!d) { d = yeniDurum(); _bozuk = !!ham; }
  D = d; delete D._atilan; delete D._bozuk;
  for (const [k, v] of Object.entries(yeniDurum())) if (D[k] === undefined) D[k] = v;
  silinenTemizle();
  kayitGocu();
}
/** Açılışta ve yedekten dönünce: ayı gelmiş yeni tutarlar geçerli olur, eski sürümün simgeleri yenilenir. */
function kayitGocu() {
  tutarlariYenile();
  tasarimGocu();
  // Arayüz 24: Vodafone Pay de varsayılan olarak okunur (kullanıcı isteği); liste önceden değiştirildiyse bir kez eklenir.
  if (!D.ayar.vfAcildi) { if (D.ayar.kaynaklar) D.ayar.kaynaklar["Vodafone Pay"] = true; D.ayar.vfAcildi = 1; }
}
/** Verilen gün bugünden önce mi (günün saati önemsiz): vade günü akşamı henüz geçmiş sayılmaz. */
const gunGecti = (z, simdi) => new Date(z).setHours(0, 0, 0, 0) < new Date(simdi || Date.now()).setHours(0, 0, 0, 0);

// Arayüz 3: emoji yerine çizgi simgeler ve kategori renkleri. Kullanıcının kendi seçtiği emojiye dokunulmaz.
const ESKI_IKONLAR = {"market": "🛒", "yeme": "🍽️", "arac": "🚗", "ulasim": "🚌", "konut": "🏠", "fatura": "💡", "kredi": "🏦", "dijital": "📱", "alisveris": "🛍️", "giyim": "👕", "saglik": "🩺", "egitim": "🎓", "cocuk": "🧒", "eglence": "🎬", "hediye": "🎁", "vergi": "🧾", "is": "💼", "diger": "•", "maas": "💰", "isgelir": "🏪", "kiragelir": "🔑", "yatirim": "📈", "iade": "↩️", "digergelir": "•"};
function tasarimGocu() {
  if ((D.ayar.tasarim || 0) >= 3) return;
  D.kategoriler.forEach((k, j) => {
    const v = VARSAYILAN_KATEGORILER.find(x => x.id === k.id);
    if (v && k.ikon === ESKI_IKONLAR[k.id]) k.ikon = v.ikon;
    if (!k.renk) k.renk = v ? v.renk : KAT_RENKLERI[j % KAT_RENKLERI.length];
  });
  D.ayar.tasarim = 3;
}

function kaydet() {
  ayOnSil();
  clearTimeout(_kayitZamanlayici);
  _kayitZamanlayici = setTimeout(simdiKaydet, 150);
}
function simdiKaydet() {
  ayOnSil();
  clearTimeout(_kayitZamanlayici);
  if (_bozuk) return;     // okunamayan kaydın üstüne boş durum yazılmasın; geri yükleme ya da "sıfırdan başla" ile kalkar
  try { Y.kaydet(JSON.stringify(D)); } catch (e) {}
  try { Y.widget(JSON.stringify(widgetOzeti())); } catch (e) {}
  yerel("hatirlat", JSON.stringify(D.ayar.hatirlat ? hatirlatmaListesi() : []));
  yerel("haftalik", D.ayar.haftalik ? JSON.stringify(haftalikPaket()) : "");
  if (typeof Y.harcamaOzeti === "function") yerel("harcamaOzeti", harcamaOzeti());
  if (typeof Y.zamHaber === "function") try { yerel("zamHaber", zamPaketi()); } catch (e) {}
  if (typeof Y.gunHaber === "function") try { yerel("gunHaber", gunHaberPaketi()); } catch (e) {}
  if (typeof Y.asistan === "function") try { yerel("asistan", asistanOzeti()); } catch (e) {}
}
/** Tatlı Asistan'ın sorabileceği özet; kilit açıksa kullanıcı izin vermedikçe, kapatıldıysa hep boş. Telefondan çıkmaz. */
const asistanAcik = () => D.ayar.asistan === undefined ? !D.ayar.pin : !!D.ayar.asistan;
function asistanOzeti() {
  if (!asistanAcik()) return "";
  const s = Date.now(), k = ayAnahtar(s), kr = n => Math.round(n * 100) / 100, l = D.islemler.filter(i => tlMi(i) && i.t !== "transfer" && i.zaman > s - 400 * 864e5 && i.zaman < s + 40 * 864e5).sort((a, b) => b.zaman - a.zaman).slice(0, 3000);
  return JSON.stringify({z: s, kaynaklar: kaynakYazi(), islem: l.map(i => [i.zaman, i.t === "gelir" ? 1 : 0, kr(i.tutar), kat(i.kat).ad, i.isyeri || i.not || "", i.alt || ""]),
    butce: butceDurumu(k).map(b => ({ad: b.id === "_toplam" ? "" : kat(b.id).ad, sinir: kr(b.limit), harcanan: kr(b.harcanan), kalan: kr(b.limit - b.harcanan)})),
    odeme: [k, ayKaydir(k, 1)].flatMap(a => ayPlanlari(a, s)).filter(x => x.durum !== "odendi").map(x => ({ad: x.p.ad, tutar: kr(x.tutar), vade: x.vade, gelir: x.p.t === "gelir"})),
    hesap: D.hesaplar.map(h => { const d = h.tur === "kart" ? kartDurumu(h, s) : null; return d ? {ad: h.ad, kart: true, borc: kr(d.borc), ekstre: kr(d.ekstre || 0), sonOdeme: d.sonOdeme, limitKalan: d.limitKalan} : {ad: h.ad, bakiye: kr(hesapBakiye(h.id, s))}; }),
    borc: D.borclar.filter(b => borcKalan(b) > 0.5).map(b => ({kisi: b.kisi, verdim: b.yon === "verdim", kalan: kr(borcKalan(b)), vade: b.vade || null})),
    // arayüz 49 ile eklenenler (eski alanlar aynen durur): harcanabilir para, önümüzdeki 30 gün, birikim hedefleri, harçlık
    harcanabilir: (hb => hb ? {kalan: kr(hb.kalan), gunluk: kr(hb.gunluk), kalanGun: hb.kalanGun, kaynak: hb.kaynak} : null)(harcanabilir(k, s)),
    yaklasan: (l => ({cikis: kr(l.filter(x => x.yon === "cikis" && x.toplamaGirer).reduce((t, x) => t + x.tutar, 0)), giris: kr(l.filter(x => x.yon === "giris").reduce((t, x) => t + x.tutar, 0)), adet: l.filter(x => x.yon === "cikis" && x.toplamaGirer).length, eksiTarih: nakitAkisi(s).eksiTarih}))(yaklasanlar(s)),
    hedef: D.hedefler.map(h => ({ad: h.ad, hedef: kr(h.hedef), biriken: kr(h.biriken), kalan: kr(Math.max(0, h.hedef - h.biriken)), tarih: h.tarih || null})),
    harclik: (D.harclik || []).map(c => { const d = harclikDurumu(c, s); return {ad: c.ad, tutar: kr(c.tutar), sure: c.sure, kalan: d.kalan, sonraki: d.sonraki || null}; })});
}
const kaynakYazi = () => "|" + Object.entries(D.ayar.kaynaklar || VARSAYILAN_KAYNAK).filter(x => x[1]).map(x => x[0]).join("|") + "|";
/** Uygulama kapalıyken gelen harcamada bütçe uyarısı için Android'e bırakılan özet; bildirim kapalıysa boş. */
function harcamaOzeti() {
  const mod = D.ayar.harcamaBildir || "butce"; if (mod === "kapali") return "";
  const ay = ayAnahtar(Date.now()), b = butceDurumu(ay).find(x => x.id === "_toplam"); if (!b && mod === "butce") return "";
  return JSON.stringify({mod, ay, limit: b ? b.limit : 0, harcanan: b ? b.harcanan : 0, gizli: !!D.ayar.pin, kaynaklar: kaynakYazi()});
}

// ---- yardımcılar ----
const kimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ayAnahtar = d => { d = new Date(d); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
const ayAdi = k => AYLAR[+k.slice(5) - 1] + " " + k.slice(0, 4);
const ayKaydir = (k, n) => { const d = new Date(+k.slice(0, 4), +k.slice(5) - 1 + n, 1); return ayAnahtar(d); };
const aydakiGun = k => new Date(+k.slice(0, 4), +k.slice(5), 0).getDate();
const gunAnahtar = t => { const d = new Date(t); return ayAnahtar(d) + "-" + String(d.getDate()).padStart(2, "0"); };
const _pf = new Intl.NumberFormat("tr-TR", {minimumFractionDigits: 2, maximumFractionDigits: 2});
const _kf = new Intl.NumberFormat("tr-TR", {maximumFractionDigits: 0});
const para = n => _pf.format(Math.abs(n) < 0.005 ? 0 : n) + " ₺";
const kisa = n => _kf.format(Math.round(n)) + " ₺";
function sayi(s) {                // "1.234,56" · "1234.56" · "1.500" -> sayı
  s = String(s == null ? "" : s).trim().replace(/[\s₺]/g, "");
  if (!s) return NaN;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if ((s.match(/\./g) || []).length > 1 || /^\d{1,3}\.\d{3}$/.test(s)) s = s.replace(/\./g, "");
  return /^\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
}
const kat = id => D.kategoriler.find(k => k.id === id) || {id, ad: "Silinmiş kategori", ikon: "•", tur: "gider", alt: []};
const hesap = id => D.hesaplar.find(h => h.id === id) || {id, ad: "Silinmiş hesap", tur: "nakit", bas: 0};
const katRenk = id => kat(id).renk || RENKLER[Math.max(0, D.kategoriler.filter(k => k.tur === kat(id).tur).findIndex(k => k.id === id)) % RENKLER.length];
const HESAP_IKON = {nakit: "nakit", banka: "banka", kart: "kart", dijital: "telefon"};
const HESAP_RENK = {nakit: "#34C77B", banka: "#5B8DEF", kart: "#EF5B6B", dijital: "#A07CF5"};
const HESAP_TUR_AD = {nakit: "Nakit", banka: "Banka hesabı (havale / EFT)", kart: "Kredi kartı", dijital: "Dijital cüzdan / mobil ödeme"};

// ---- işlemler ----
function islemEkle(i) {
  i.id = i.id || kimlik();
  D.islemler.push(i);
  kaydet();
  return i;
}
function islemSil(id) {
  D.islemler = D.islemler.filter(i => i.id !== id);
  kaydet();
}
/** Taksitli alışverişin toplamı; taksitsizde işlemin tutarı. */
const alisverisTutari = i => i.grupTutar || (i.grup && i.taksit ? D.islemler.reduce((t, x) => t + (x.grup === i.grup ? x.tutar : 0), 0) : i.tutar);
/**
 * Çift kayıt adayları: aynı tutar, en çok bir takvim günü arayla iki gider (son 90 gün). İki kural:
 *  - biri bankadan kendiliğinden gelmiş, öteki elle/fişten girilmiş (nakit hesabından değil): yer adı farklı olabilir;
 *  - ikisi de elle girilmiş ve yer adı aynı, aynı gün.
 * Bankadan gelen iki mesaj burada sorulmaz (iki ayrı alışverişi banka bilir). "İkisi de doğru" denenler D.ciftDegil'de durur.
 */
function ciftKayitlar(simdi) {
  const n = simdi || Date.now(), gun = z => Math.round(new Date(z).setHours(12, 0, 0, 0) / 864e5), nakit = i => hesap(i.hesap).tur === "nakit", r = [], kul = new Set(), yok = D.ciftDegil || {};
  const l = D.islemler.filter(i => i.t === "gider" && i.tutar > 0 && i.zaman > n - 90 * 864e5 && i.zaman <= n + 864e5 && (!i.taksit || i.taksit.sira === 1)).map(i => ({i, t: Math.round(alisverisTutari(i) * 100), g: gun(i.zaman), oto: i.kaynak === "sms" && !i.paylasildi, ad: isyeriAnahtar(i.isyeri || i.not)}));
  const m = new Map(); for (const x of l) { const k = x.t + (x.i.pb || "TL"); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }
  for (const g of m.values()) for (let a = 0; a < g.length; a++) for (let c = a + 1; c < g.length; c++) {
    const x = g[a], y = g[c]; if (kul.has(x.i.id) || kul.has(y.i.id) || Math.abs(x.g - y.g) > 1 || (x.i.grup && x.i.grup === y.i.grup) || (x.i.bolundu || x.i.id) === (y.i.bolundu || y.i.id) || yok[ciftAnahtari(x.i, y.i)]) continue;
    const elle = x.oto ? y : x;
    if (x.oto !== y.oto ? nakit(elle.i) && !(x.ad && x.ad === y.ad) : x.oto || x.g !== y.g || !x.ad || x.ad !== y.ad) continue;
    kul.add(x.i.id); kul.add(y.i.id); r.push(x.oto ? [x.i, y.i] : [y.i, x.i]);
  }
  return r.sort((a, b) => b[0].zaman - a[0].zaman);
}
const ciftAnahtari = (a, b) => [a.id, b.id].sort().join("|");
/**
 * Çift kaydın biri silinirken kalan kayda, onda olmayan bilgiler geçer: sabit ödeme bağlantısı ("ödendi" kalsın), fiş, etiket, kategori, bölüşme borcu.
 * Dönen: hepsini geri alan işlev (hiçbir şey geçmediyse null).
 */
function ciftBilgiAktar(silinen, kalan) {
  const eski = {}, yaz = (a, v) => { eski[a] = kalan[a]; kalan[a] = v; };
  if (silinen.planId && !kalan.planId) { yaz("planId", silinen.planId); yaz("planAy", silinen.planAy); }
  if (silinen.fis && !kalan.fis) yaz("fis", silinen.fis);
  const et = [...new Set([...(kalan.etiket || []), ...(silinen.etiket || [])])].slice(0, 6); if (et.length > (kalan.etiket || []).length) yaz("etiket", et);
  if (kalan.kat === "diger" && silinen.kat && silinen.kat !== "diger") { yaz("kat", silinen.kat); yaz("alt", silinen.alt || ""); }
  const b = D.borclar.filter(x => x.islem === silinen.id); for (const x of b) x.islem = kalan.id;
  if (!b.length && !Object.keys(eski).length) return null;
  return () => { for (const a in eski) if (eski[a] === undefined) delete kalan[a]; else kalan[a] = eski[a]; for (const x of b) x.islem = silinen.id; };
}
// ---- son silinenler: silinen işlem 30 gün saklanır, geri alınabilir. Fiş fotoğrafı da o zamana kadar durur. ----
const SILINEN_GUN = 30;
/** Kendiliğinden okunan (paylaşılmayan) son harcama; "otomatik okuma çalışıyor mu" sorusunun cevabı. */
function sonOtomatik() {
  let s = null; for (const i of D.islemler.concat((D.silinen || []).map(x => x.i))) if (i.kaynak === "sms" && !i.paylasildi && (!i.taksit || i.taksit.sira === 1) && (!s || i.zaman > s.zaman)) s = i;
  return s;
}
/** Harcamadan açılan garantinin belgesi harcamanınkidir: harcama silinirken belge garantiye geçer, yoksa 30 gün sonra dosyası da silinirdi. */
function belgeDevret(l) { for (const g of D.garanti || []) if (g.islem && !g.fis) { const i = l.find(x => x.id === g.islem && x.fis); if (i) g.fis = i.fis; } }
/** Verilen işlemleri siler ve son silinenlere koyar; silinenleri döndürür. */
function islemleriSil(l) {
  const s = new Set(l.map(i => i.id)), z = Date.now(); belgeDevret(l); D.islemler = D.islemler.filter(i => !s.has(i.id));
  D.silinen = l.map(i => ({z, i})).concat(D.silinen || []); silinenTemizle(); kaydet(); return l;
}
/** Silinenleri geri koyar; dönen: kaç işlem geri geldi. Hesabı yoksa ilk hesaba, kategorisi yoksa Diğer'e bağlanır; hesabı kalmamış transfer geri gelmez. */
function silinenGeriAl(idler) {
  const s = new Set(idler), var_ = new Set(D.islemler.map(i => i.id)), g = (D.silinen || []).filter(x => s.has(x.i.id)); let n = 0;
  for (const {i} of g) { if (var_.has(i.id)) continue; const h = k => D.hesaplar.some(y => y.id === k);
    if (i.t === "transfer" && (!h(i.hesap) || !h(i.hedef))) continue; if (!h(i.hesap)) i.hesap = D.hesaplar[0].id;
    if (i.t !== "transfer" && i.kat && !D.kategoriler.some(y => y.id === i.kat)) { i.kat = i.t === "gelir" ? "digergelir" : "diger"; i.alt = ""; } D.islemler.push(i); var_.add(i.id); n++; }
  D.silinen = (D.silinen || []).filter(x => !var_.has(x.i.id)); kaydet(); return n;
}
/** Fotoğrafı başka işlem (bölünmüş harcama) ya da silinmiş kayıt kullanmıyorsa siler. */
function fisSilGuvenli(ad) { if (ad && !D.islemler.some(i => i.fis === ad) && !(D.silinen || []).some(x => x.i.fis === ad) && !(D.garanti || []).some(g => g.fis === ad)) yerel("fisSil", ad); }
function silinenTemizle(hepsi) {
  const sinir = Date.now() - SILINEN_GUN * 864e5, l = D.silinen || [], kalan = hepsi ? [] : l.filter(x => x.z > sinir);
  if (kalan.length === l.length) return; const atilan = l.filter(x => !kalan.includes(x)); D.silinen = kalan; belgeDevret(atilan.map(x => x.i)); for (const x of atilan) fisSilGuvenli(x.i.fis);
}
/** Süren taksitli alışverişler: [{ad, tutar (aylık), kalanAdet, kalan, toplam, odenen, son (son taksit tarihi), i}] — bitişi yakın olan önce. */
function taksitliler(simdi) {
  simdi = simdi || Date.now(); const m = new Map();
  for (const i of D.islemler) { if (!i.taksit || !i.grup || i.t !== "gider" || !tlMi(i)) continue; if (!m.has(i.grup)) m.set(i.grup, []); m.get(i.grup).push(i); }
  const r = [];
  for (const l of m.values()) { l.sort((a, b) => a.zaman - b.zaman); const g = l.filter(i => i.zaman > simdi); if (!g.length) continue; const i = g[0];
    r.push({ad: i.isyeri || i.not || kat(i.kat).ad, hesap: i.hesap, tutar: i.tutar, sira: i.taksit.sira, toplam: i.taksit.toplam, kalanAdet: g.length, kalan: Math.round(g.reduce((t, x) => t + x.tutar, 0) * 100) / 100, son: g[g.length - 1].zaman, i}); }
  return r.sort((a, b) => a.son - b.son || b.kalan - a.kalan);
}
/** Bundan sonra düşecek taksitler, aylara göre (bütün hesaplar; bu ayın kalanı dahil): [{ay, tutar, adet}] */
function taksitAylari(simdi) {
  simdi = simdi || Date.now(); const m = {};
  for (const i of D.islemler) { if (i.t !== "gider" || !i.taksit || !i.grup || !tlMi(i) || i.zaman <= simdi) continue; const a = ayAnahtar(i.zaman); const o = m[a] || (m[a] = {ay: a, tutar: 0, adet: 0}); o.tutar += i.tutar; o.adet++; }
  return Object.values(m).sort((a, b) => a.ay < b.ay ? -1 : 1);
}
/**
 * Süren krediler: ay sayısı belli sabit giderler. Bu aydan başlayıp son aya kadar ödenmemiş (ve atlanmamış) taksitler sayılır.
 * [{p, sira, toplam, kalanAdet, kalan, son (yyyy-aa), aylar: [yyyy-aa…]}] — bitişi yakın olan önce. Kalan, taksitlerin toplamıdır (erken kapatma tutarı değil).
 */
function krediler(simdi) {
  const bu = ayAnahtar(simdi || Date.now()), r = [];
  for (const p of D.planlar) { if (p.t !== "gider" || p.tek || !p.bitis || p.aktif === false || p.bitis < bu) continue;
    const aylar = []; for (let k = p.bas > bu ? p.bas : bu, j = 0; k <= p.bitis && j < 600; k = ayKaydir(k, 1), j++) if (planAktifMi(p, k) && !planOdemesi(p, k)) aylar.push(k);
    if (aylar.length) r.push({p, sira: planTaksit(p, aylar[0]).sira, toplam: planTaksit(p, p.bitis).toplam, kalanAdet: aylar.length, kalan: kurus(aylar.reduce((t, k) => t + planTutar(p, k), 0)), son: aylar[aylar.length - 1], aylar}); }
  return r.sort((a, b) => a.son < b.son ? -1 : a.son > b.son ? 1 : b.kalan - a.kalan);
}
/** Taksitler ve krediler birlikte, aylara göre kalan yük: [{ay, tutar, adet}] */
function borcAylari(simdi) {
  const m = {}; for (const x of taksitAylari(simdi)) m[x.ay] = {...x};
  for (const k of krediler(simdi)) for (const a of k.aylar) { const o = m[a] || (m[a] = {ay: a, tutar: 0, adet: 0}); o.tutar += planTutar(k.p, a); o.adet++; }
  return Object.values(m).sort((a, b) => a.ay < b.ay ? -1 : 1);
}
/**
 * "Almadan önce hesapla": bir alışverişin bu aya, gelecek aylara ve paraya etkisi. Hiçbir şey kaydetmez.
 * {kart, taksit, aylik, harcanabilir: {once, sonra, gunluk, kaynak}|null, limit: {once, sonra}|null, nakit: {enDusuk, tarih}|null, aylar: [{ay, simdiki, yeni}]}
 */
function almaHesabi(tutar, taksit, hesapId, simdi) {
  simdi = simdi || Date.now(); const h = hesap(hesapId), kart = h.tur === "kart", n = kart ? Math.max(1, taksit || 1) : 1, aylik = tutar / n, bu = ayAnahtar(simdi);
  const hb = harcanabilir(bu, simdi), kd = kart ? kartDurumu(h, simdi) : null, na = kart ? null : nakitAkisi(simdi), yuk = {}; for (const x of borcAylari(simdi)) yuk[x.ay] = x.tutar;
  return {kart, taksit: n, aylik, harcanabilir: hb && {once: hb.kalan, sonra: hb.kalan - aylik, gunluk: (hb.kalan - aylik) / hb.kalanGun, kaynak: hb.kaynak},
    limit: kd && kd.limitKalan != null ? {once: kd.limitKalan, sonra: kd.limitKalan - tutar} : null,
    nakit: na && h.tur !== "birikim" ? {enDusuk: na.enDusuk - tutar, once: na.enDusuk, tarih: na.enDusukTarih} : null,
    aylar: Array.from({length: n - 1}, (_, j) => { const ay = ayKaydir(bu, j + 1); return {ay, simdiki: yuk[ay] || 0, yeni: aylik}; })};
}
/**
 * Bir ayın işlemleri. Binlerce kayıtta her ekran çizimi onlarca kez sorduğu için aylara bir kez ayrılır ve aynı çizim boyunca
 * oradan okunur. Liste değişince (ekleme, silme, kaydet) ve her iş bitiminde (mikro görev) atılır; içindeki kayıtlar aynı nesnelerdir.
 */
let _ayOn = null;
function ayOnSil() { _ayOn = null; }
function ayIslemleri(k) {
  const l = D.islemler;
  if (!_ayOn || _ayOn.l !== l || _ayOn.n !== l.length) { const m = new Map(); for (const i of l) { const a = ayAnahtar(i.zaman), g = m.get(a); if (g) g.push(i); else m.set(a, [i]); } _ayOn = {l, n: l.length, m}; Promise.resolve().then(ayOnSil); }
  const g = _ayOn.m.get(k); return g ? g.slice() : [];
}
const tlMi = i => !i.pb || i.pb === "TL";

function ayOzeti(k) {
  let gelir = 0, gider = 0;
  for (const i of ayIslemleri(k)) {
    if (!tlMi(i)) continue;
    if (i.t === "gelir") gelir += i.tutar; else if (i.t === "gider") gider += i.tutar;
  }
  return {gelir, gider, net: gelir - gider};
}

/**
 * Hesap bakiyesi. İleri tarihli işlemler (taksitler) yalnızca kredi kartında sayılır: kartın
 * borcu bütün taksitleri kapsar; banka ve nakitte henüz gerçekleşmemiş işlem bakiyeyi değiştirmez.
 */
/** Kartın bugüne kadarki borcu (ileri tarihli taksitler hariç); ekstre kesim günü tanımsızken ödeme önerisi için. */
function kartBakiyeBugun(id, simdi) {
  const h = hesap(id), sinir = (simdi || Date.now()) + 60000; let b = +h.bas || 0;
  for (const i of D.islemler) { if (!tlMi(i) || i.zaman > sinir) continue;
    if (i.t === "gelir" && i.hesap === id) b += i.tutar; else if (i.t === "gider" && i.hesap === id) b -= i.tutar;
    else if (i.t === "transfer") { if (i.hesap === id) b -= i.tutar; if (i.hedef === id) b += i.tutar; } }
  return b;
}
function hesapBakiye(id, simdi) {
  const h = hesap(id), sinir = h.tur === "kart" ? Infinity : (simdi || Date.now()) + 60000;
  let b = +h.bas || 0;
  for (const i of D.islemler) {
    if (!tlMi(i) || i.zaman > sinir) continue;
    if (i.t === "gelir" && i.hesap === id) b += i.tutar;
    else if (i.t === "gider" && i.hesap === id) b -= i.tutar;
    else if (i.t === "transfer") { if (i.hesap === id) b -= i.tutar; if (i.hedef === id) b += i.tutar; }
  }
  return b;
}
/** Hesabın bütün hareketleri, yeniden eskiye; her birinde işlemden sonraki bakiye. hesapBakiye ile aynı kurallar: ilk satırın bakiyesi hesabın bakiyesidir. */
function hesapEkstresi(id, simdi) {
  const h = hesap(id), sinir = h.tur === "kart" ? Infinity : (simdi || Date.now()) + 60000, l = [];
  D.islemler.forEach((i, s) => { if (!tlMi(i) || i.zaman > sinir) return; let f = 0;
    if (i.t === "gelir" && i.hesap === id) f = i.tutar; else if (i.t === "gider" && i.hesap === id) f = -i.tutar;
    else if (i.t === "transfer" && (i.hesap === id || i.hedef === id)) f = (i.hedef === id ? i.tutar : 0) - (i.hesap === id ? i.tutar : 0); else return;
    l.push({i, f, s}); });
  l.sort((a, b) => a.i.zaman - b.i.zaman || a.s - b.s); let b = +h.bas || 0; for (const x of l) { b += x.f; x.bakiye = Math.round(b * 100) / 100 || 0; }
  return l.reverse();
}
const islemAdi = i => i.t === "transfer" ? hesap(i.hesap).ad + " → " + hesap(i.hedef).ad + (i.not ? " · " + i.not : "") : (i.isyeri || i.not || kat(i.kat).ad);
function ekstreCsv(id) {
  const n = v => v.toFixed(2).replace(".", ","), h = hesap(id), s = ["\uFEFFTarih;Açıklama;Giren;Çıkan;Bakiye"];
  s.push(["", "Açılış bakiyesi", "", "", n(+h.bas || 0)].join(";"));
  for (const x of hesapEkstresi(id).reverse()) s.push([new Date(x.i.zaman).toLocaleDateString("tr-TR"), islemAdi(x.i), x.f > 0 ? n(x.f) : "", x.f < 0 ? n(-x.f) : "", n(x.bakiye)].map(csvHucre).join(";"));
  return s.join("\n");
}
const toplamVarlik = () => D.hesaplar.reduce((t, h) => t + hesapBakiye(h.id), 0);

/** Kategori dökümü: [{id, tutar, alt:{ad:tutar}}], büyükten küçüğe. */
function kategoriDokumu(islemler, tur) {
  const m = {};
  for (const i of islemler) {
    if (i.t !== tur || !tlMi(i)) continue;
    const o = m[i.kat] || (m[i.kat] = {id: i.kat, tutar: 0, alt: {}});
    o.tutar += i.tutar;
    const a = i.alt || "Genel";
    o.alt[a] = (o.alt[a] || 0) + i.tutar;
  }
  return Object.values(m).filter(o => o.tutar > 0.004).sort((a, b) => b.tutar - a.tutar);
}

// ---- planlı ödemeler (sabit giderler / gelirler) ----
const ayFark = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5) - +a.slice(5));
/** Kaç ayda bir ödendiği (yoksa her ay): 2 = iki ayda bir, 12 = yılda bir. İlk ay (p.bas) sıranın başıdır. */
const planHer = p => !p.tek && p.her > 1 ? p.her : 1;
const HER_AD = {1: "Her ay", 2: "2 ayda bir", 3: "3 ayda bir", 4: "4 ayda bir", 6: "6 ayda bir", 12: "Yılda bir"};
const planAktifMi = (p, k) => p.aktif !== false && p.bas <= k && (!p.bitis || k <= p.bitis) && (planHer(p) === 1 || ayFark(p.bas, k) % p.her === 0) && !(p.atla && p.atla[k]);   // atla: o ay ödeme yok
/** Sabit ödemenin o aydaki tutarı: önceden yazılmış yeni tutar (p.sonraki) kendi ayından itibaren, eski tutar daha önceki aylarda geçerlidir. */
function planTutar(p, k) {
  if (p.sonraki && k >= p.sonraki.ay) return p.sonraki.tutar;
  let t = p.tutar; for (const f of (p.fiyatlar || []).slice().reverse()) { if (!f.ay) continue; if (k < f.ay) t = f.eski; else break; } return t;   // ayı yazılmamış (formdan) düzeltme, ondan önceki ayların tutarını değiştirmez
}
/** Ayı gelen yeni tutarları geçerli yapar (açılışta ve öne gelince). Dönen: kaç ödeme değişti. */
function tutarlariYenile(simdi) {
  const bu = ayAnahtar(simdi || Date.now()); let n = 0;
  for (const p of D.planlar) { const s = p.sonraki; if (!s || s.ay > bu) continue; delete p.sonraki;
    if (Math.abs(s.tutar - p.tutar) > 0.004) { (p.fiyatlar = p.fiyatlar || []).push({z: new Date(+s.ay.slice(0, 4), +s.ay.slice(5) - 1, 1).getTime(), eski: p.tutar, yeni: s.tutar, ay: s.ay}); p.tutar = s.tutar; delete p.yeniTutar; n++; } }
  return n;
}
/** p'nin k ayından sonraki (k dahil) ilk ödeme ayı; yoksa "". */
function planSonrakiAy(p, k) { for (let j = 0, a = k > p.bas ? k : p.bas; j < 24; j++, a = ayKaydir(a, 1)) if (planAktifMi(p, a)) return a; return ""; }
/**
 * Geçen aydan kalanlar: ay değişince ödenmemiş sabit ödeme kaybolmasın diye. Yalnız bir önceki ay ve yalnız daha önce "ödendi" denmiş
 * (ya da o ay başlamış) ödemeler; hiç işaretlemeyen kişiye boşuna uyarı çıkmaz. ayPlanlari ile aynı biçim + ay.
 */
function gecikenler(simdi) {
  simdi = simdi || Date.now(); const bu = ayAnahtar(simdi), on = ayKaydir(bu, -1), bugun = new Date(simdi).setHours(0, 0, 0, 0); let odenmis = null, ay = false;
  return D.planlar.filter(p => { if (p.tek || !planAktifMi(p, on)) return false;
    if (!odenmis) { odenmis = new Set(); for (const i of D.islemler) if (i.planId) { if (i.planAy < on) odenmis.add(i.planId); odenmis.add(i.planId + "|" + i.planAy); if (i.planAy === on) ay = true; } }
    return !odenmis.has(p.id + "|" + on) && (odenmis.has(p.id) || (p.bas === on && ay)); })
    .map(p => { const vade = planVade(p, on); return {p, ay: on, vade, odeme: undefined, tutar: planTutar(p, on), kalanGun: Math.round((new Date(vade).setHours(0, 0, 0, 0) - bugun) / 864e5), durum: "gecikti"}; }).sort((a, b) => a.vade - b.vade);
}
/** Bir ayda bekleyen sabit giderlerin toplamı; içinde bulunulan ayda geçen aydan kalanlar da girer. */
const bekleyenGider = (k, simdi) => ayPlanlari(k, simdi).filter(x => x.durum !== "odendi" && x.p.t === "gider").concat(k === ayAnahtar(simdi || Date.now()) ? gecikenler(simdi).filter(x => x.p.t === "gider") : []).reduce((t, x) => t + x.tutar, 0);
const planOdemesi = (p, k) => D.islemler.find(i => i.planId === p.id && i.planAy === k);
function planVade(p, k) { return new Date(+k.slice(0, 4), +k.slice(5) - 1, Math.min(p.gun, aydakiGun(k)), 12).getTime(); }
/** Taksitli planda kaçıncı taksit: {sira, toplam} ya da null. */
function planTaksit(p, k) {
  if (!p.bitis) return null;
  const h = planHer(p);
  return {sira: Math.floor(ayFark(p.bas, k) / h) + 1, toplam: Math.floor(ayFark(p.bas, p.bitis) / h) + 1};
}
/** Bir ayın plan durumu: [{p, vade, odeme, durum:'odendi'|'gecikti'|'bekliyor', kalanGun}] vade sırasıyla. */
/** Planın o aydaki ödeme anahtarı: tek seferlikte hep kendi ayı (sonraki aya taşınsa da). */
const planAyi = (p, k) => p.tek ? p.bas : k;
/** Ödenmemiş tek seferlik ödeme, kendi ayından sonra bugünün ayına kadar gecikmiş olarak görünmeye devam eder. */
const tekTasinir = (p, k, simdi) => p.tek && p.aktif !== false && p.bas < k && k <= ayAnahtar(simdi) && !(p.atla && p.atla[p.bas]) && !planOdemesi(p, p.bas);
function ayPlanlari(k, simdi) {
  simdi = simdi || Date.now();
  const bugun = new Date(simdi); bugun.setHours(0, 0, 0, 0);
  return D.planlar.filter(p => planAktifMi(p, k) || tekTasinir(p, k, simdi)).map(p => {
    const ay = planAyi(p, k), vade = planVade(p, ay), odeme = planOdemesi(p, ay);
    const kalanGun = Math.round((new Date(vade).setHours(0, 0, 0, 0) - bugun.getTime()) / 86400000);
    return {p, vade, odeme, kalanGun, tutar: planTutar(p, ay), durum: odeme ? "odendi" : kalanGun < 0 ? "gecikti" : "bekliyor"};
  }).sort((a, b) => a.vade - b.vade);
}
function planOde(p, k, tutar, zaman) {
  return islemEkle({t: p.t, tutar, kat: p.kat, alt: p.alt || "", hesap: p.hesap, zaman: zaman || Date.now(),
                    not: p.ad, isyeri: p.ad, kaynak: "plan", planId: p.id, planAy: k});
}

/**
 * Sabit ödemenin geçmişi: ay ay ödenenler (bölünmüş ödeme toplanır), son tutar ve bir yıl önceki aynı ayla farkı.
 * Bir yıl önce kayıtlı ödeme yoksa o günkü tutar, elle yapılan tutar değişikliklerinden (p.fiyatlar) bulunur; o da yoksa fark hesaplanmaz.
 */
function planGecmisi(p, simdi) {
  const bu = ayAnahtar(simdi || Date.now()), m = new Map(), id = new Map(); let sonZ = 0;
  for (const i of D.islemler) { if (i.planId !== p.id || !i.planAy || !tlMi(i)) continue; m.set(i.planAy, (m.get(i.planAy) || 0) + i.tutar); if (!id.has(i.planAy)) id.set(i.planAy, i.id); sonZ = Math.max(sonZ, i.zaman); }
  const l = [...m].sort((a, b) => b[0].localeCompare(a[0])).map(([ay, tutar]) => ({ay, tutar, id: id.get(ay)})), fy = (p.fiyatlar || []).slice().sort((a, b) => a.z - b.z);
  for (let j = 0; j < l.length; j++) { const o = l[j + 1]; l[j].fark = o && o.tutar > 0 ? Math.round((l[j].tutar / o.tutar - 1) * 100) : null; }
  const sf = fy.length ? fy[fy.length - 1].z : 0, guncel = !l.length || sf > sonZ || (sf && ayAnahtar(sf) > l[0].ay), son = guncel ? p.tutar : l[0].tutar, sonAy = guncel ? bu : l[0].ay, hedef = ayKaydir(sonAy, -12);
  let once = m.has(hedef) ? m.get(hedef) : null;        // sıra önemli: aynı ay, sonra bilinen tutar değişikliği, en son komşu ay
  if (once == null && p.bas <= hedef) { const bit = new Date(+hedef.slice(0, 4), +hedef.slice(5), 1).getTime(), x = fy.find(f => f.z >= bit); if (x) once = x.eski; }
  for (const d of [-1, 1]) if (once == null && m.has(ayKaydir(hedef, d))) once = m.get(ayKaydir(hedef, d));
  const aylar = Array.from({length: 12}, (_, j) => { const ay = ayKaydir(bu, j - 11); return {ay, tutar: m.get(ay) || 0}; });
  return {l, fiyatlar: fy, son, sonAy, once, fark: once > 0 ? Math.round((son / once - 1) * 100) : null, aylar, yil: aylar.reduce((t, x) => t + x.tutar, 0), adet: aylar.filter(x => x.tutar > 0).length};
}
/** Süren sabit giderlerin bir yıl önceye göre değişimi, en çok artandan başlayarak. Bir yıl öncesi bilinmeyenler "yok"ta. */
function zamOzeti(simdi) {
  const bu = ayAnahtar(simdi || Date.now()), l = [], yok = [];
  for (const p of D.planlar) { if (p.t !== "gider" || p.tek || p.aktif === false || p.bas > bu || (p.bitis && p.bitis < bu)) continue;
    const g = planGecmisi(p, simdi); if (g.once > 0) l.push({p, once: g.once, son: g.son, artis: g.son - g.once, fark: g.fark}); else yok.push(p); }
  const once = l.reduce((t, x) => t + x.once, 0), son = l.reduce((t, x) => t + x.son, 0);
  return {l: l.sort((a, b) => b.artis - a.artis), yok, once, son, fark: once > 0 ? Math.round((son / once - 1) * 100) : null};
}

// ---- bütçe ----
/** [{id, limit, harcanan, oran}] — id "_toplam" bütün giderlerin bütçesidir. */
function butceDurumu(k) {
  const dokum = kategoriDokumu(ayIslemleri(k), "gider");
  const toplam = dokum.reduce((t, o) => t + o.tutar, 0);
  const onceki = D.ayar.butceDevret ? butceHarcanan(ayKaydir(k, -1)) : null;
  return Object.entries(D.butceler).filter(([, l]) => l > 0).map(([id, temel]) => {
    const harcanan = id === "_toplam" ? toplam : (dokum.find(o => o.id === id) || {tutar: 0}).tutar;
    // devir: geçen ay harcanmayan kısım bu aya eklenir (yalnız bir ay; zincirleme birikmez, aşım düşülmez)
    const devir = onceki ? Math.max(0, temel - (onceki[id] || 0)) : 0, limit = temel + devir;
    return {id, limit, temel, devir, harcanan, oran: harcanan / limit};
  }).sort((a, b) => (a.id === "_toplam" ? -1 : b.id === "_toplam" ? 1 : b.oran - a.oran));
}

/** Bir ayın bütçe kalemlerine göre harcaması: {_toplam, katId…}. O ayda hiç işlem yoksa null (kurulumdan önceki ay devretmesin). */
function butceHarcanan(k) {
  const il = ayIslemleri(k); if (!il.length) return null;
  const dokum = kategoriDokumu(il, "gider"), r = {_toplam: dokum.reduce((t, o) => t + o.tutar, 0)};
  for (const o of dokum) r[o.id] = o.tutar;
  return r;
}
/**
 * Haftalık bakış (yalnız bu ay): toplam bütçenin (devir dahil) bu ayın günlerine düşen haftalık payı ile bu hafta
 * (pazartesiden bugüne, ay içinde) yapılan gider. Toplam bütçe yoksa null.
 */
function haftalikButce(simdi) {
  simdi = simdi || Date.now();
  const k = ayAnahtar(simdi), tb = butceDurumu(k).find(b => b.id === "_toplam"); if (!tb) return null;
  const d = new Date(simdi), pzt = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)).getTime();
  const ayBasi = new Date(d.getFullYear(), d.getMonth(), 1).getTime(), bas = Math.max(pzt, ayBasi);
  const gunSay = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - bas) / 864e5) + 1;
  let harcanan = 0; for (const i of ayIslemleri(k)) if (i.t === "gider" && tlMi(i) && i.zaman >= bas && i.zaman <= simdi) harcanan += i.tutar;
  const ayGun = aydakiGun(k), haftaGun = Math.min(7, Math.round((Math.min(pzt + 7 * 864e5, new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime()) - bas) / 864e5));
  const pay = tb.limit / ayGun * haftaGun;
  return {pay, harcanan, kalan: pay - harcanan, gunSay, haftaGun, oran: pay > 0 ? harcanan / pay : 0};
}

// ---- analiz ----
/** Son n ayın gelir/gider dizisi (eskiden yeniye). */
function aylikSeri(k, n) {
  const r = [];
  for (let j = n - 1; j >= 0; j--) { const a = ayKaydir(k, -j); r.push({ay: a, ...ayOzeti(a)}); }
  return r;
}
/** Ay içi birikimli günlük gider: uzunluk = aydaki gün; gelecekteki günler null. */
function birikimli(k, simdi) {
  const n = aydakiGun(k), gunluk = new Array(n).fill(0);
  for (const i of ayIslemleri(k)) if (i.t === "gider" && tlMi(i)) gunluk[new Date(i.zaman).getDate() - 1] += i.tutar;
  const buAy = ayAnahtar(simdi || Date.now()), bugun = new Date(simdi || Date.now()).getDate();
  let t = 0;
  return gunluk.map((g, j) => (k > buAy || (k === buAy && j + 1 > bugun)) ? null : (t += g));
}
/** Ay sonu tahmini: bugüne kadarki değişken harcamanın günlük hızı + ödenmemiş planlı giderler. */
function aySonuTahmini(k, simdi) {
  simdi = simdi || Date.now();
  if (ayAnahtar(simdi) !== k) return null;
  const gun = new Date(simdi).getDate(), n = aydakiGun(k);
  let degisken = 0, sabit = 0;
  // taksitler ve sabit ödemeler hıza katılmaz (bilinen tutar); bugünden sonraya tarihli kayıt da değişken sayılmaz
  for (const i of ayIslemleri(k)) if (i.t === "gider" && tlMi(i)) { if (i.planId || i.taksit || i.grup) sabit += i.tutar; else if (i.zaman <= simdi) degisken += i.tutar; }
  const bekleyen = bekleyenGider(k, simdi);
  return {tahmin: sabit + bekleyen + degisken / gun * n, degisken, sabit, bekleyen, gunluk: degisken / gun};
}
/**
 * Bugün harcanabilir tutar (yalnızca içinde bulunulan ay). Toplam bütçe varsa ona, yoksa bu ayın gelirine göre:
 * kalan = sınır − şimdiye kadarki gider − ödenmemiş sabit giderler; günlük = kalan / kalan gün (bugün dahil).
 */
function harcanabilir(k, simdi) {
  simdi = simdi || Date.now();
  if (ayAnahtar(simdi) !== k) return null;
  const tb = butceDurumu(k).find(b => b.id === "_toplam");
  const o = ayOzeti(k), butce = tb ? tb.limit : 0, sinir = butce || o.gelir;
  if (!(sinir > 0)) return null;
  const bekleyen = bekleyenGider(k, simdi);
  const kalanGun = aydakiGun(k) - new Date(simdi).getDate() + 1, kalan = sinir - o.gider - bekleyen;
  return {kalan, kalanGun, gunluk: kalan / kalanGun, bekleyen, kaynak: butce ? "butce" : "gelir"};
}

/** Kredi kartının gelecek aylara düşen taksitleri: [{ay, tutar, adet}] */
function gelecekTaksitler(hesapId, simdi) {
  const buAy = ayAnahtar(simdi || Date.now()), m = {};
  for (const i of D.islemler) { if (i.hesap !== hesapId || i.t !== "gider" || !i.taksit || !tlMi(i)) continue; const a = ayAnahtar(i.zaman); if (a <= buAy) continue; const o = m[a] || (m[a] = {ay: a, tutar: 0, adet: 0}); o.tutar += i.tutar; o.adet++; }
  return Object.values(m).sort((a, b) => a.ay < b.ay ? -1 : 1);
}

/** Geçmişten her ay tekrarlayan ödemeleri bulur (abonelik, fatura): son 4 ayın en az 3'ünde, benzer tutarda. */
function tekrarlayanlar(simdi, tur) {
  simdi = simdi || Date.now(); tur = tur || "gider";
  const buAy = ayAnahtar(simdi), aylar = [0, 1, 2, 3].map(j => ayKaydir(buAy, -j)), m = {};
  for (const i of D.islemler) {
    if (i.t !== tur || !tlMi(i) || i.planId || i.grup || i.zaman > simdi) continue;
    const a = ayAnahtar(i.zaman); if (!aylar.includes(a)) continue;
    const ad = (i.isyeri || i.not || "").trim(), an = sade(ad); if (an.length < 3) continue;
    const o = m[an] || (m[an] = {anahtar: an, ad, aylar: {}, l: []});
    o.aylar[a] = (o.aylar[a] || 0) + 1; o.l.push(i);
  }
  const planAdlari = D.planlar.filter(p => !p.tek && p.t === tur).map(p => sade(p.ad)), gizli = D.ayar.tekrarGizle || {};
  return Object.values(m).filter(o => {
    const n = Object.keys(o.aylar).length, t = o.l.map(i => i.tutar);
    return n >= 3 && o.l.length <= n + 1 && Math.max(...t) / Math.min(...t) <= 1.4 && !gizli[o.anahtar] && !planAdlari.some(p => p.includes(o.anahtar) || o.anahtar.includes(p));
  }).map(o => { const son = o.l.sort((a, b) => b.zaman - a.zaman)[0], gunler = o.l.map(i => new Date(i.zaman).getDate()).sort((a, b) => a - b);
    return {anahtar: o.anahtar, ad: o.ad, t: tur, tutar: son.tutar, gun: gunler[Math.floor(gunler.length / 2)], kat: son.kat, alt: son.alt || "", hesap: son.hesap, ay: Object.keys(o.aylar).length};
  }).sort((a, b) => b.tutar - a.tutar);
}

/** Son n ayın ay sonu toplam varlığı (bugünkü bakiyeden geriye doğru). */
function varlikSerisi(n, simdi) {
  simdi = simdi || Date.now();
  const buAy = ayAnahtar(simdi), bugun = toplamVarlik(), r = [];
  const sayilan = D.islemler.filter(i => tlMi(i) && i.t !== "transfer" && (i.zaman <= simdi + 60000 || hesap(i.hesap).tur === "kart"));
  // Kartla taksitli alışverişin borcu alışveriş günü doğar: sonraki taksitler de ilk taksitin gününde sayılır (yoksa geçmiş aylar olduğundan zengin görünür).
  const ilk = new Map(); for (const i of sayilan) if (i.grup && i.taksit && hesap(i.hesap).tur === "kart") ilk.set(i.grup, Math.min(i.zaman, ilk.has(i.grup) ? ilk.get(i.grup) : Infinity));
  const gun = i => i.grup && ilk.has(i.grup) ? ilk.get(i.grup) : i.zaman;
  for (let j = n - 1; j >= 0; j--) {
    const a = ayKaydir(buAy, -j), son = j === 0 ? Infinity : new Date(+a.slice(0, 4), +a.slice(5), 1).getTime() - 1;
    let v = bugun; for (const i of sayilan) if (gun(i) > son) v -= i.t === "gelir" ? i.tutar : -i.tutar;
    r.push({ay: a, deger: v});
  }
  return r;
}

/** Özet ekranındaki tespitler: [{ikon, renk, metin, eylem, veri}] */
function icgoruler(k, simdi) {
  simdi = simdi || Date.now();
  const r = [], buAy = ayAnahtar(simdi), guncel = k === buAy, gun = guncel ? new Date(simdi).getDate() : 31;
  const il = ayIslemleri(k), onceki = ayIslemleri(ayKaydir(k, -1)), o = ayOzeti(k);
  const top = l => { const m = {}; for (const i of l) if (i.t === "gider" && tlMi(i) && new Date(i.zaman).getDate() <= gun) m[i.kat] = (m[i.kat] || 0) + i.tutar; return m; };
  const b = top(il), g = top(onceki);
  for (const x of butceDurumu(k)) if (x.oran >= .8) r.push({ikon: "hedef", renk: x.oran >= 1 ? "#EF5B6B" : "#F5A623", eylem: "butceler",
    metin: `<b>${x.id === "_toplam" ? "Toplam" : e(kat(x.id).ad)}</b> bütçesi${x.oran >= 1 ? " " + kisa(x.harcanan - x.limit) + " aşıldı" : "nin %" + Math.round(x.oran * 100) + "'i doldu"}.`});
  if (guncel) for (const h of D.hesaplar) { if (h.tur !== "kart") continue; const d = kartDurumu(h, simdi);
    if (d.sonOdeme && d.ekstre > 0.5 && d.kalanGun >= 0 && d.kalanGun <= 3) r.push({ikon: "kart", renk: "#EF5B6B", eylem: "kartode", veri: h.id,
      metin: `<b>${e(h.ad)}</b> son ödemesi (${kisa(d.ekstre)}) ${d.kalanGun === 0 ? "bugün" : d.kalanGun + " gün sonra"}. Borcu ödeyince dokun, kart borcu kapansın.`}); }
  for (const p of D.planlar) if (p.yeniTutar > 0 && p.aktif !== false) r.push({ikon: p.yeniTutar > p.tutar ? "artis" : "asagi", renk: p.yeniTutar > p.tutar ? "#EF5B6B" : "#34C77B", eylem: "planfiyat", veri: p.id,
    metin: `<b>${e(p.ad)}</b> ${para(p.tutar)} iken ${para(p.yeniTutar)} olmuş (${p.yeniTutar > p.tutar ? "+" : "−"}%${Math.round(Math.abs(p.yeniTutar / p.tutar - 1) * 100)}). Sabit ödemeyi güncellemek için dokun.`});
  if (guncel) r.push(...zamTespitleri(simdi));
  if (guncel) for (const x of ayPlanlari(k, simdi)) if (x.durum !== "odendi" && x.p.t === "gider" && x.kalanGun <= 3) r.push({ikon: "takvim", renk: x.kalanGun < 0 ? "#EF5B6B" : "#5B8DEF", eylem: "sekme", veri: "planli",
    metin: `<b>${e(x.p.ad)}</b> (${kisa(x.tutar)}) ${x.kalanGun < 0 ? -x.kalanGun + " gün gecikti" : x.kalanGun === 0 ? "bugün ödenecek" : x.kalanGun + " gün sonra"}.`});
  const artis = Object.keys(b).map(id => ({id, bu: b[id], on: g[id] || 0})).filter(x => x.on > 0 && x.bu - x.on >= 300 && x.bu / x.on >= 1.25).sort((x, y) => (y.bu - y.on) - (x.bu - x.on))[0];
  if (artis) r.push({ikon: "artis", renk: "#EF5B6B", eylem: "katdetay", veri: artis.id, metin: `<b>${e(kat(artis.id).ad)}</b> harcaman geçen ayın aynı dönemine göre %${Math.round((artis.bu / artis.on - 1) * 100)} arttı (${kisa(artis.on)} → ${kisa(artis.bu)}).`});
  const azalis = Object.keys(g).map(id => ({id, bu: b[id] || 0, on: g[id]})).filter(x => x.on - x.bu >= 300 && x.bu / x.on <= .75 && x.bu > 0).sort((x, y) => (y.on - y.bu) - (x.on - x.bu))[0];
  if (azalis) r.push({ikon: "asagi", renk: "#34C77B", eylem: "katdetay", veri: azalis.id, metin: `<b>${e(kat(azalis.id).ad)}</b> harcaman geçen ayın aynı dönemine göre %${Math.round((1 - azalis.bu / azalis.on) * 100)} azaldı.`});
  if (guncel) for (const c of D.harclik || []) { const d = harclikDurumu(c, simdi); if (d.zamani) r.push({ikon: "cocuk", renk: "#F2743E", eylem: "harclikac", veri: c.id, metin: `<b>${e(c.ad)}</b> için ${c.sure === "ay" ? "aylık" : "haftalık"} harçlık (${kisa(c.tutar)}) ${d.son ? (d.kalanGun === 0 ? "bugün" : -d.kalanGun + " gündür bekliyor") : "henüz verilmedi"}.`}); }
  const od = olaganDisi(k, simdi)[0];
  if (od) r.push({ikon: "artis", renk: "#F5A623", eylem: "olagan", veri: od.i.id, metin: `<b>${e(od.i.isyeri || od.i.not || kat(od.i.kat).ad)}</b> ${kisa(od.i.tutar)}: ${od.tip === "yer" ? "buradaki her zamanki harcamanın" : e(kat(od.i.kat).ad) + " harcamalarının çoğunun"} (≈${kisa(od.orta)}) ${String(Math.round(od.kac * 10) / 10).replace(".", ",")} katı. Doğruysa dokunup kapat.`});
  const th = guncel ? aySonuTahmini(k) : null, gecen = ayOzeti(ayKaydir(k, -1)).gider;
  if (th && gecen > 0 && th.degisken > 0 && new Date(simdi).getDate() >= 5 && Math.abs(th.tahmin / gecen - 1) >= .1) r.push({ikon: "grafik", renk: th.tahmin > gecen ? "#F5A623" : "#34C77B", eylem: "sekme", veri: "analiz",
    metin: `Bu hızla ay sonu giderin <b>${kisa(th.tahmin)}</b> olur; geçen aydan %${Math.round(Math.abs(th.tahmin / gecen - 1) * 100)} ${th.tahmin > gecen ? "fazla" : "az"}.`});
  if (o.gelir > 0 && !guncel) r.push({ikon: "para", renk: o.net >= 0 ? "#34C77B" : "#EF5B6B", eylem: "sekme", veri: "analiz", metin: o.net >= 0 ? `Gelirinin <b>%${Math.round(o.net / o.gelir * 100)}</b>'ini biriktirdin (${kisa(o.net)}).` : `Gelirinden <b>${kisa(-o.net)}</b> fazla harcadın.`});
  if (guncel && r.length < 5) { const t = tekrarlayanlar(simdi)[0]; if (t) r.push({ikon: "yenile", renk: "#A07CF5", eylem: "sekme", veri: "planli", metin: `<b>${e(t.ad)}</b> her ay tekrarlıyor (≈${kisa(t.tutar)}). Sabit ödemelere ekleyebilirsin.`}); }
  return r.slice(0, 6);
}

/** Hedefe tarih konmuşsa: {ay, aylik} (kalan ay ve ayda biriktirilmesi gereken); süresi geçtiyse {gecti:true}. */
function hedefPlani(h, simdi) {
  const kalan = h.hedef - h.biriken;
  if (!h.tarih || kalan <= 0) return null;
  const gun = (h.tarih - (simdi || Date.now())) / 86400000;
  if (gunGecti(h.tarih, simdi)) return {gecti: true, kalan};
  const ay = Math.max(1, Math.ceil(gun / 30.44));
  // bu ay eklenen düşülmeden: ay içinde ekledikçe "ayda gereken" değişmez, "Tarihli hedefler için bu ay" kutusuyla aynı çıkar
  const buAy = Math.max(0, (h.hareket || []).reduce((t, x) => t + (x.not !== "başlangıç" && ayAnahtar(x.z) === ayAnahtar(simdi || Date.now()) ? x.tutar : 0), 0));
  return {ay, aylik: (kalan + buAy) / ay, kalan};
}

/** Tarihli hedefler için bu ay ayrılması gereken toplam ve ayrılmış olan: ay içinde ekledikçe gereken değişmez, kalan azalır. */
function hedefAylik(simdi) {
  let gerek = 0, ayrilan = 0, kalan = 0, adet = 0;
  for (const h of D.hedefler) { const d = hedefDurumu(h, simdi), pl = d.plan; if (!pl || pl.gecti) continue; const bu = Math.max(0, d.buAy), g = kurus(pl.aylik); adet++; gerek += g; ayrilan += Math.min(bu, g); kalan += Math.max(0, g - bu); }
  return {adet, gerek: kurus(gerek), ayrilan: kurus(ayrilan), kalan: kurus(kalan)};
}

/** Geçen ayın özeti (aylık rapor kartı için). Geçen ayda hiç işlem yoksa null. */
function ayRaporu(k) {
  const il = ayIslemleri(k); if (!il.length) return null;
  const o = ayOzeti(k), on = ayOzeti(ayKaydir(k, -1)), d = kategoriDokumu(il, "gider");
  const bt = butceDurumu(k), asan = bt.filter(x => x.oran > 1);
  return {ay: k, o, degisim: on.gider > 0 ? Math.round((o.gider / on.gider - 1) * 100) : null, ilk: d.slice(0, 3), butceSay: bt.length, asan};
}

/**
 * İçinde bulunulan haftanın (pazartesiden bugüne) gider özeti. Pazartesi sabahı bildirim olarak gösterilir;
 * {hafta: haftanın pazartesisi "yyyy-aa-gg", baslik, metin}.
 */
function haftaOzeti(simdi) {
  simdi = simdi || Date.now();
  const d = new Date(simdi); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7);
  const bas = d.getTime(), onceki = bas - 7 * 86400000, ymd = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const g = D.islemler.filter(i => i.t === "gider" && tlMi(i) && i.zaman >= bas && i.zaman <= simdi);
  const top = g.reduce((t, i) => t + i.tutar, 0), ot = D.islemler.filter(i => i.t === "gider" && tlMi(i) && i.zaman >= onceki && i.zaman < bas).reduce((t, i) => t + i.tutar, 0);
  const dk = kategoriDokumu(g, "gider")[0];
  return {hafta: ymd, baslik: g.length ? "Geçen hafta " + kisa(top) + " harcadın" : "Geçen hafta harcama kaydı yok",
          metin: g.length ? g.length + " gider" + (dk ? " · en çok " + kat(dk.id).ad + " " + kisa(dk.tutar) : "") + (ot > 0 ? " · önceki haftaya göre %" + Math.abs(Math.round((top / ot - 1) * 100)) + (top > ot ? " fazla" : " az") : "") : "Uygulamayı açıp harcamalarını gözden geçirebilirsin."};
}

/**
 * Pazartesi bildirimi için: bu haftanın (şimdiye kadarki) özeti + "onceki": tamamlanmış geçen hafta. Pazartesi sabahı
 * uygulama o hafta hiç açılmadıysa elde yalnız yarım hafta olur; metne ne zamana kadar kayıtlı olduğu yazılır.
 */
function haftalikPaket(simdi) {
  simdi = simdi || Date.now();
  const o = haftaOzeti(simdi), d = new Date(simdi), gun = (d.getDay() + 6) % 7;
  if (gun < 6) o.metin += " (" + ["pazartesi", "salı", "çarşamba", "perşembe", "cuma", "cumartesi"][gun] + " gününe kadar kayıtlı)";
  const pzt = new Date(d.getFullYear(), d.getMonth(), d.getDate() - gun).getTime();
  o.onceki = haftaOzeti(pzt - 1);       // geçen pazar 23:59:59 itibarıyla: geçen haftanın tamamı
  return o;
}

// ---- abonelikler ve etiketler ----
/** Sabit ödeme abonelik mi: kullanıcı işaretlediyse o, değilse "Dijital & abonelik" kategorisindekiler. */
const aboneMi = p => p.t === "gider" && (p.abone != null ? !!p.abone : p.kat === "dijital");
/** Aboneliğin bir sonraki çekim tarihi (ms); bitmiş ya da durdurulmuşsa 0. */
function sonrakiCekim(p, simdi) {
  simdi = simdi || Date.now();
  let k = ayAnahtar(simdi);
  for (let j = 0; j < 14; j++, k = ayKaydir(k, 1)) {
    if (!planAktifMi(p, k)) continue;
    const v = planVade(p, k);
    if (!planOdemesi(p, k) && v >= simdi - 86400000) return v;
  }
  return 0;
}
function abonelikOzeti() {
  const l = D.planlar.filter(p => aboneMi(p) && p.aktif !== false && !(p.bitis && p.bitis < ayAnahtar(Date.now())));
  return {l, aylik: l.reduce((t, p) => t + p.tutar / planHer(p), 0)};
}
const etiketCoz = s => [...new Set(String(s || "").split(/[,#]/).map(x => x.trim().toLocaleLowerCase("tr")).filter(Boolean))].slice(0, 6);
/** Kullanılan etiketler: [{ad, adet, gider}] — en çok kullanılandan aza. */
function tumEtiketler() {
  const m = {};
  for (const i of D.islemler) for (const t of i.etiket || []) { const o = m[t] || (m[t] = {ad: t, adet: 0, gider: 0}); o.adet++; if (i.t === "gider" && tlMi(i)) o.gider += i.tutar; }
  return Object.values(m).sort((a, b) => b.adet - a.adet);
}

/** Bütçe önerisi: son üç tam ayın kategori ortalaması, yukarı doğru 100'e yuvarlanmış. {_toplam, katId: tutar} */
function butceOnerisi(simdi) {
  const buAy = ayAnahtar(simdi || Date.now()), top = {}, r = {}; let aySay = 0, genel = 0;
  for (let j = 1; j <= 3; j++) { const d = kategoriDokumu(ayIslemleri(ayKaydir(buAy, -j)), "gider"); if (!d.length) continue; aySay++; for (const x of d) { top[x.id] = (top[x.id] || 0) + x.tutar; genel += x.tutar; } }
  if (!aySay) return r;
  const yuvarla = v => Math.ceil(v / 100) * 100;
  for (const [id, t] of Object.entries(top)) if (t / aySay >= 100) r[id] = yuvarla(t / aySay);
  r._toplam = yuvarla(genel / aySay);
  return r;
}

function isyeriDokumu(islemler, adet) {
  const m = {};
  for (const i of islemler) {
    if (i.t !== "gider" || !tlMi(i)) continue;
    const ad = (i.isyeri || i.not || "").trim();
    if (!ad) continue;
    const o = m[sade(ad)] || (m[sade(ad)] = {ad, tutar: 0, adet: 0});
    o.tutar += i.tutar; o.adet++;
  }
  return Object.values(m).sort((a, b) => b.tutar - a.tutar).slice(0, adet || 8);
}

/** Aynı yer mi: adın ilk iki sözcüğü (sayılar atılır); hiç sözcük yoksa adın kendisi. "MIGROS TIC 0123" ile "Migros Tic. A.Ş." aynıdır. */
const yerAnahtar = s => isyeriAnahtar(s) || sade(s).trim();
/** Bir yere yapılan harcamaların geçmişi: son 12 ay, toplam, alışveriş sayısı ve ortalaması. Taksitli alışveriş bir kez sayılır, ileri tarihli taksit girmez. */
function yerGecmisi(ad, simdi) {
  simdi = simdi || Date.now(); const a = yerAnahtar(ad); if (!a) return null;
  const il = D.islemler.filter(i => i.t === "gider" && tlMi(i) && i.zaman <= simdi && yerAnahtar(i.isyeri || i.not || "") === a).sort((x, y) => y.zaman - x.zaman); if (!il.length) return null;
  const bu = ayAnahtar(simdi), aylar = Array.from({length: 12}, (_, j) => ({ay: ayKaydir(bu, j - 11), tutar: 0})), m = new Map(aylar.map(x => [x.ay, x])), adlar = new Map();
  let yil = 0; for (const i of il) { const x = m.get(ayAnahtar(i.zaman)); if (x) { x.tutar += i.tutar; yil += i.tutar; } const n = (i.isyeri || i.not).trim(); adlar.set(n, (adlar.get(n) || 0) + 1); }
  const alis = new Map(); for (const i of il) if (m.has(ayAnahtar(i.zaman))) { if (i.grup && i.taksit) alis.set(i.grup, alisverisTutari(i)); else { const g = i.bolundu || i.id; alis.set(g, (alis.get(g) || 0) + i.tutar); } }      // bölünmüş harcama tek alışveriştir
  const dolu = aylar.findIndex(x => x.tutar > 0), top = (b, s) => aylar.slice(b, s).reduce((t, x) => t + x.tutar, 0);
  return {ad: [...adlar].sort((x, y) => y[1] - x[1])[0][0], adlar: [...adlar.keys()], il, aylar, yil, adet: alis.size, ort: alis.size ? [...alis.values()].reduce((t, v) => t + v, 0) / alis.size : 0,
    aylik: dolu < 0 ? 0 : yil / (12 - dolu), son3: top(8, 11), onceki3: dolu >= 0 && dolu <= 5 ? top(5, 8) : 0};
}

// ---- SMS içe aktarma ----
// Türkçe harfleri sadeleştirir: "Migros" ile "MİGROS" / "MIGROS" aynı anahtara düşer.
const sade = s => (s || "").replace(/[İIı]/g, "i").replace(/[Şş]/g, "s").replace(/[Ğğ]/g, "g").replace(/[Üü]/g, "u").replace(/[Öö]/g, "o").replace(/[Çç]/g, "c").toLowerCase();
/** Arama metni: büyük/küçük harf ve Türkçe harf farkı gözetmez ("migros" → "MIGROS", "sok" → "ŞOK"). */
const aramaSade = s => sade(String(s == null ? "" : s).replace(/[âÂ]/g, "a").replace(/[îÎ]/g, "i").replace(/[ûÛ]/g, "u")).replace(/\s+/g, " ").trim();
/** Yazılan arama → kelimeler ("₺" ve "tl" aranmaz). */
const aramaKelime = s => aramaSade(String(s || "").replace(/₺/g, " ")).split(" ").filter((k, _, l) => k && (k !== "tl" || l.length === 1));
const islemAramaMetni = i => aramaSade([i.isyeri, i.not, i.ek, i.alt, i.t === "transfer" ? "transfer" : kat(i.kat).ad, hesap(i.hesap).ad, String(i.tutar), ...(i.etiket || [])].join(" "));
/** Kelimelerin hepsi işlemde geçiyor mu? Noktalı/virgüllü sayı tutarın "1250,50" ve "1.250,50" yazımlarında da aranır; düz sayı kuruşa bakmaz ("50" → 12,50 değil). */
function islemUyar(i, kelime) {
  const m = islemAramaMetni(i);
  return kelime.every(k => m.includes(k) || (/^\d[\d.]*[.,]\d*$/.test(k) && (_pf.format(i.tutar).includes(k) || i.tutar.toFixed(2).replace(".", ",").includes(k))));
}
/** Bulunan giderlerin aylara dağılımı: en son giderin ayında (en geç bu ay) biten 12 ay. {aylar, top, dolu}; iki aydan azında harcama varsa null. */
function aramaAylari(il, simdi) {
  const bu = ayAnahtar(simdi || Date.now()), g = il.filter(i => i.t === "gider" && tlMi(i) && ayAnahtar(i.zaman) <= bu); if (g.length < 2) return null;
  const son = g.reduce((m, i) => { const a = ayAnahtar(i.zaman); return a > m ? a : m; }, ""), aylar = Array.from({length: 12}, (_, j) => ({ay: ayKaydir(son, j - 11), tutar: 0})), m = new Map(aylar.map(x => [x.ay, x]));
  for (const i of g) { const x = m.get(ayAnahtar(i.zaman)); if (x) x.tutar += i.tutar; }
  const dolu = aylar.filter(x => x.tutar > 0).length; return dolu < 2 ? null : {aylar, top: aylar.reduce((t, x) => t + x.tutar, 0), dolu};
}
const isyeriAnahtar = s => sade(s).replace(/[^a-z0-9 ]/g, " ").trim().split(/\s+/).filter(w => w && !/^\d+$/.test(w)).slice(0, 2).join(" ");

/** SMS kaynağına göre hesap bulur, yoksa açar ("Garanti BBVA ·4183"). */
function smsHesabi(s) {
  const ad = s.kaynak + (s.kart ? " ·" + s.kart : "");
  let h = D.hesaplar.find(x => x.smsAd === ad || (x.smsAdlar || []).includes(ad));
  if (!h) {
    const tur = /vodafone|paycell|papara|tosla|ininal/i.test(s.kaynak) ? "dijital" : "kart";
    h = {id: kimlik(), ad, tur, bas: 0, smsAd: ad};
    D.hesaplar.push(h);
  }
  return h.id;
}

/** Java ayrıştırıcının verdiği kayıtları işlemlere çevirir. Döner: eklenen sayısı. */
/**
 * Dövizli harcamayı (USD/EUR/GBP abonelik vb.) Daha → Döviz kurları'ndaki kurla TL'ye çevirir ki toplamlara girsin.
 * Asıl tutar i.doviz içinde saklanır. Kur tanımlı değilse işlem dövizli kalır (toplamlara girmez).
 */
function dovizCevir(i) {
  const kur = i && i.pb && i.pb !== "TL" ? +((D.ayar.kur || {})[i.pb]) : 0;
  if (!(kur > 0)) return false;
  i.doviz = {tutar: i.tutar, pb: i.pb, kur};
  i.tutar = Math.round(i.tutar * kur * 100) / 100; i.pb = "TL";
  return true;
}
const dovizBekleyen = () => D.islemler.filter(i => !tlMi(i));

/** EFT, havale, FAST gibi hesaplar arası para hareketi mi? Bunlar bilerek deftere yazılmaz: yalnızca kart harcaması ve nakit çekim okunur. */
const transferMetni = g => /(^|[^a-z])(eft|havale|virman|iban)([^a-z]|$)|(^|[^a-z])fast (ile|islem|transfer|odeme)|para transfer|para gonder/.test(sade(g || ""));

/**
 * Otomatik okunan gider o ayın ödenmemiş bir sabit ödemesine denk geliyorsa (ad benzer, tutar %25 içinde)
 * onun ödemesi sayılır: sabit ödeme "ödendi" olur, çift kayıt çıkmaz.
 */
function planEsle(i) {
  const k = ayAnahtar(i.zaman), is = sade(i.isyeri || "");
  if (is.length < 3 || /^bilinmeyen/.test(is)) return null;
  let en = null;
  // Ay sınırı: 30 Aralık vadeli kira 2 Ocak'ta ödenirse Ocak'ın değil Aralık'ın ödemesidir; ayın 1'indeki ödeme 31'inde yapılırsa da sonraki ayın.
  const uzak = x => Math.abs(i.zaman - x.vade), gec = gecikenler(i.zaman).filter(x => i.zaman - x.vade < 15 * 864e5), erken = ayPlanlari(ayKaydir(k, 1), i.zaman).filter(x => !x.p.tek && x.vade - i.zaman < 5 * 864e5);
  const aday = ayPlanlari(k, i.zaman).map(x => Object.assign({ay: planAyi(x.p, k)}, x)).filter(x => !gec.some(g => g.p === x.p && uzak(g) < uzak(x)));
  for (const x of erken) if (!aday.some(y => y.p === x.p && !y.odeme)) aday.push(Object.assign({ay: ayKaydir(k, 1)}, x));
  for (const x of aday.concat(gec)) {
    const ad = sade(x.p.ad), tutar = x.tutar;
    if (x.odeme || x.p.t !== "gider" || ad.length < 3 || !(is.includes(ad) || ad.includes(is))) continue;
    // Zam %25'i sık aşar, fatura da kullanıma göre oynar: adı işyeriyle başlayan abonelik ve faturada aralık geniştir; ötekilerde dar.
    const genis = (aboneMi(x.p) || x.p.kat === "fatura") && ad.length >= 4 && (is.startsWith(ad) || isyeriAnahtar(is) === isyeriAnahtar(ad)), oran = tutar > 0 ? i.tutar / tutar : 0;
    if (genis ? (degiskenMi(x.p) ? oran < .2 || oran > 5 : oran < .6 || oran > 2.2) : Math.abs(i.tutar - tutar) > tutar * .25) continue;
    const fark = Math.abs(i.tutar - tutar) / tutar; if (!en || fark < en.fark) en = {p: x.p, fark, ay: x.ay, tutar};        // aynı yerden iki plan varsa tutarı yakın olan
  }
  if (!en) return null; const p = en.p;
  i.planId = p.id; i.planAy = en.ay; i.kat = p.kat; i.alt = p.alt || "";
  // Fiyat değişmiş (zam): kullanıcıya sorulmak üzere not edilir. Kullanıma göre değişen faturada sorulmaz.
  if (en.ay >= k && !degiskenMi(p) && Math.abs(i.tutar - en.tutar) > Math.max(1, en.tutar * .01)) p.yeniTutar = i.tutar; else delete p.yeniTutar;
  return p;
}

/** Banka mesajında taksit sayısı ("3 taksit", "6 taksitli"); taksit teklifi ve peşin/tek çekim değilse. */
function smsTaksit(govde) {
  const t = sade(govde || "");
  if (/taksitlendir|ertele|tek cekim|pesin/.test(t)) return 0;
  const m = t.match(/(\d{1,2})\s*taksit/);
  const n = m ? +m[1] : 0;
  return n >= 2 && n <= 36 ? n : 0;
}

/** İki hesabı birleştirir: kaynağın işlemleri, sabit ödemeleri, açılış bakiyesi ve SMS eşleşmesi hedefe geçer. */
function hesapBirlestir(kaynakId, hedefId) {
  const k = hesap(kaynakId), h = D.hesaplar.find(x => x.id === hedefId);
  if (!h || kaynakId === hedefId) return 0;
  let n = 0;
  for (const i of D.islemler) { if (i.hesap === kaynakId) { i.hesap = hedefId; n++; } if (i.hedef === kaynakId) { i.hedef = hedefId; n++; } }
  D.islemler = D.islemler.filter(i => !(i.t === "transfer" && i.hesap === i.hedef));
  for (const {i} of D.silinen || []) { if (i.hesap === kaynakId) i.hesap = hedefId; if (i.hedef === kaynakId) i.hedef = hedefId; }     // geri alınırsa doğru hesaba dönsün
  D.silinen = (D.silinen || []).filter(({i}) => !(i.t === "transfer" && i.hesap === i.hedef));
  for (const p of D.planlar) if (p.hesap === kaynakId) p.hesap = hedefId;
  h.bas = Math.round(((+h.bas || 0) + (+k.bas || 0)) * 100) / 100;
  h.smsAdlar = [...new Set([...(h.smsAdlar || []), ...(k.smsAdlar || []), ...(k.smsAd ? [k.smsAd] : [])])];
  if (!h.limit && k.limit) { h.limit = k.limit; h.kesim = h.kesim || k.kesim; h.sonOdeme = h.sonOdeme || k.sonOdeme; }
  D.hesaplar = D.hesaplar.filter(x => x.id !== kaynakId);
  if (D.ayar.sonHesap === kaynakId) D.ayar.sonHesap = hedefId;
  kaydet();
  return n;
}

/**
 * Otomatik okumada hangi bankaların alınacağı. Varsayılan yalnızca Garanti BBVA (BonusFlaş dahil);
 * öteki bankalar (örn. dükkânın Fibabanka kartı) kullanıcı açmadıkça deftere yazılmaz.
 */
const VARSAYILAN_KAYNAK = {"Garanti BBVA": true, "Vodafone Pay": true};
const kaynakAdi = s => /fiba/.test(sade((s.kaynak || "") + " " + (s.govde || ""))) ? "Fibabanka" : (s.kaynak || "Bilinmeyen");
const kaynakIzinli = ad => !!(D.ayar.kaynaklar || VARSAYILAN_KAYNAK)[ad];
/** Bir kaynaktan otomatik okunmuş işlemler (o kaynağın açtığı hesaplardaki SMS/bildirim kayıtları). */
function kaynakIslemleri(ad) {
  const hs = new Set(D.hesaplar.filter(h => [h.smsAd, ...(h.smsAdlar || [])].some(x => x && (x === ad || x.startsWith(ad + " ·")))).map(h => h.id));
  return D.islemler.filter(i => i.kaynak === "sms" && !i.paylasildi && (ad === "Fibabanka" ? /fiba/.test(sade(i.govde || "")) || hs.has(i.hesap) : hs.has(i.hesap)));
}

/** Nakit çekimin gideceği hesap: "nakit" yoksa (silinmiş/birleştirilmiş) ilk nakit hesap; o da yoksa yenisi açılır. */
function nakitHesabi() {
  if (D.hesaplar.some(h => h.id === "nakit")) return "nakit";
  const n = D.hesaplar.find(h => h.tur === "nakit"); if (n) return n.id;
  D.hesaplar.push({id: "nakit", ad: "Nakit", tur: "nakit", bas: 0}); return "nakit";
}
/** Yer tutucu işyeri adları (bilinmeyen işyeri, Vodafone Pay'in "mobil ödeme"si): bunlara kural konmaz. */
/** Mesajın kalıbı: sayılar atılmış, küçük harf. Aynı bankanın aynı tür mesajları aynı kalıptadır. */
const mesajKalibi = g => String(g || "").toLocaleLowerCase("tr").replace(/[0-9]+([.,][0-9]+)*/g, "#").replace(/\s+/g, " ").trim();
const yerTutucu = ia => !ia || /^bilinmeyen/.test(ia) || ia === "mobil odeme";

function smsAktar(liste, elle) {
  let n = 0;
  for (const s of liste) {
    if (!s || !s.anahtar || D.gorulen[s.anahtar]) continue;
    D.gorulen[s.anahtar] = 1;
    // Elle paylaşılan metin her zaman alınır; otomatik okunanlar yalnızca izinli bankalardan.
    if (!elle) { const ka = kaynakAdi(s); (D.ayar.gorulenKaynak = D.ayar.gorulenKaynak || {})[ka] = (D.ayar.gorulenKaynak[ka] || 0) + 1; if (!kaynakIzinli(ka)) continue; }
    if (transferMetni(s.govde)) continue;
    const h = smsHesabi(s), ia = isyeriAnahtar(s.isyeri);
    // Aynı harcama iki kanaldan gelebilir (SMS + banka uygulamasının bildirimi): aynı hesap, aynı tutar, 5 dakika içinde.
    // Çift yazılmaz; eldeki kayıtta yer adı yoksa yenisinden tamamlanır.
    const bilinmiyor = x => !x || /^Bilinmeyen/.test(x);
    // Eşleşme yalnız AYNI türde (harcama ↔ iptal/iade birbirini silmesin) ve FARKLI kalıpta mesajlar arasında olur:
    // bankanın SMS'i ile BonusFlaş slibi aynı alışverişin iki haberidir; aynı kalıpta iki mesaj (iki ayrı kahve) iki harcamadır.
    const tur = s.tur === "nakit" ? "transfer" : s.tutar < 0 ? "gelir" : "gider", kalip = mesajKalibi(s.govde);
    const ayniMi = i => i.kaynak === "sms" && i.t === tur && mesajKalibi(i.govde) !== kalip && i.hesap === h && (i.pb || "TL") === (s.pb || "TL") && (!i.taksit || i.taksit.sira === 1) && Math.abs((i.grupTutar || i.tutar) - Math.abs(s.tutar)) < 0.005 && Math.abs(i.zaman - s.zaman) < 300000, es = D.islemler.find(ayniMi);
    if (!es && (D.silinen || []).some(x => ayniMi(x.i))) continue;      // kullanıcı bu harcamayı silmiş: öteki kanaldan geri gelmesin
    if (es) {
      if (bilinmiyor(es.isyeri) && !bilinmiyor(s.isyeri)) { es.isyeri = s.isyeri; es.govde = s.govde;
        if (es.yeni && es.t === "gider") { const kr = yerTutucu(ia) ? null : D.kurallar[ia], e2 = SMS_KATEGORI[s.kategori] || ["diger", ""]; es.kat = kr ? kr.kat : e2[0]; es.alt = kr ? kr.alt : e2[1]; } kaydet(); }
      continue;
    }
    const temel = {zaman: s.zaman, isyeri: s.isyeri, not: "", kaynak: "sms", anahtar: s.anahtar, govde: s.govde, pb: s.pb || "TL", yeni: 1, ...(elle ? {paylasildi: 1} : {})};
    if (s.tur === "nakit") {
      D.islemler.push({...temel, id: kimlik(), t: "transfer", tutar: Math.abs(s.tutar), hesap: h, hedef: nakitHesabi(), kat: "", alt: ""});
    } else if (s.tutar < 0) {
      D.islemler.push({...temel, id: kimlik(), t: "gelir", tutar: -s.tutar, hesap: h, kat: "iade", alt: ""});
    } else {
      const kural = yerTutucu(ia) ? null : D.kurallar[ia], es = SMS_KATEGORI[s.kategori] || ["diger", ""];
      const tk = smsTaksit(s.govde);
      if (tk && hesap(h).tur === "kart" && (s.pb || "TL") === "TL") {
        // Bankanın "3 taksit" dediği alışveriş: tutar aylara bölünür, kart borcuna tamamı yazılır.
        const grup = taksitliEkle({...temel, t: "gider", tutar: s.tutar, hesap: h, kat: kural ? kural.kat : es[0], alt: kural ? kural.alt : es[1]}, tk);
        for (const i of D.islemler) if (i.grup === grup) i.grupTutar = s.tutar;
        n++; continue;
      }
      D.islemler.push({...temel, id: kimlik(), t: "gider", tutar: s.tutar, hesap: h,
                       kat: kural ? kural.kat : es[0], alt: kural ? kural.alt : es[1]});
    }
    dovizCevir(D.islemler[D.islemler.length - 1]);
    if (s.tur !== "nakit" && !(s.tutar < 0)) planEsle(D.islemler[D.islemler.length - 1]);
    n++;
  }
  if (n) kaydet();
  return n;
}

/** Bir işlemin kategorisi değişince: aynı işyerinin SMS'ten gelen bütün işlemleri de değişir ve kural kalır. */
function isyeriKurali(i, katId, alt) {
  const ia = isyeriAnahtar(i.isyeri);
  if (yerTutucu(ia) || i.kaynak !== "sms") return 0;
  D.kurallar[ia] = {kat: katId, alt: alt || ""};
  let n = 0;
  for (const x of D.islemler) if (x.kaynak === "sms" && x.t === "gider" && x.id !== i.id && isyeriAnahtar(x.isyeri) === ia) { x.kat = katId; x.alt = alt || ""; n++; }
  return n;
}

// ---- widget ve dışa aktarma ----
function widgetOzeti() {
  const k = ayAnahtar(Date.now()), o = ayOzeti(k);
  const sira = gecikenler().find(x => x.p.t === "gider") || ayPlanlari(k).find(x => x.durum !== "odendi");
  const b = butceDurumu(k).find(x => x.id === "_toplam");
  return {ay: AYLAR[new Date().getMonth()], gider: D.ayar.pin ? "•••• ₺" : para(o.gider), gelir: D.ayar.pin ? "••••" : para(o.gelir), net: para(o.net),
          varlik: para(toplamVarlik()),
          plan: sira ? sira.p.ad + " · " + kisa(sira.tutar) + " · " + (sira.durum === "gecikti" ? "gecikti" : sira.kalanGun === 0 ? "bugün" : sira.kalanGun + " gün") : "",
          butce: (() => { const hb = harcanabilir(k); if (hb && !D.ayar.pin) return hb.kalan >= 0 ? "Bugün " + kisa(Math.floor(hb.gunluk)) : "Sınır aşıldı"; return b ? "Bütçe %" + Math.round(b.oran * 100) : ""; })()};
}

function csv(islemler) {
  const s = ["﻿Tarih;Tür;Tutar;Para birimi;Kategori;Alt kategori;Hesap;Hedef hesap;İşyeri;Not;Kaynak"];
  for (const i of [...islemler].sort((a, b) => a.zaman - b.zaman)) {
    const d = new Date(i.zaman), t = d.toLocaleDateString("tr-TR") + " " + d.toLocaleTimeString("tr-TR", {hour: "2-digit", minute: "2-digit"});
    s.push([t, i.t, String(i.tutar.toFixed(2)).replace(".", ","), i.pb || "TL", i.t === "transfer" ? "" : kat(i.kat).ad, i.alt || "",
            hesap(i.hesap).ad, i.hedef ? hesap(i.hedef).ad : "", i.isyeri || "", i.ek ? (i.not && i.not !== i.isyeri ? i.not + " — " : "") + i.ek : i.not || "", i.kaynak || "elle"]
           .map(csvHucre).join(";"));
  }
  return s.join("\n");
}
/** CSV hücresi: ayraç ve satır sonu temizlenir; = + - @ ile başlayan yazı Excel'de formül gibi çalışmasın diye başına ' konur (sayılar hariç). */
const csvHucre = x => { const s = String(x == null ? "" : x).replace(/[;\n\r]/g, " "); return /^[=+\-@]/.test(s) && !/^[+-]?[\d.,]+$/.test(s) ? "'" + s : s; };
const csvYaz = (baslik, satirlar) => "\uFEFF" + [baslik].concat(satirlar).map(r => r.map(csvHucre).join(";")).join("\n");
const csvSayi = v => (Math.round(v * 100) / 100).toFixed(2).replace(".", ",");

// ---- kredi kartı ----
/** Kartın dönemi: {borc, limitKalan, donem, kesim(ms), sonOdeme(ms), kalanGun} — kesim günü tanımlı değilse dönem alanları null. */
function kartDurumu(h, simdi) {
  simdi = simdi || Date.now();
  const borc = Math.max(0, -hesapBakiye(h.id, simdi));
  const r = {borc, limitKalan: h.limit > 0 ? h.limit - borc : null, donem: null, kesim: null, sonOdeme: null, kalanGun: null};
  if (!(h.kesim >= 1)) return r;
  const d = new Date(simdi), gunle = (y, m, g) => new Date(y, m, Math.min(g, new Date(y, m + 1, 0).getDate()), 23, 59, 59).getTime();
  let sonraki = gunle(d.getFullYear(), d.getMonth(), h.kesim);
  if (sonraki < simdi) sonraki = gunle(d.getFullYear(), d.getMonth() + 1, h.kesim);
  const sd = new Date(sonraki), onceki = gunle(sd.getFullYear(), sd.getMonth() - 1, h.kesim);
  r.kesim = sonraki;
  // Ekstre borcu: son kesilen ekstreye kadar (gelecek taksitler hariç) birikmiş borçtan, ondan sonra yapılan ödemeler düşülür.
  let b0 = +h.bas || 0, odenen = 0;
  for (const i of D.islemler) { if (!tlMi(i)) continue;
    const etki = i.t === "gelir" && i.hesap === h.id ? i.tutar : i.t === "gider" && i.hesap === h.id ? -i.tutar : i.t === "transfer" ? (i.hedef === h.id ? i.tutar : 0) - (i.hesap === h.id ? i.tutar : 0) : 0;
    if (!etki) continue;
    if (i.zaman <= onceki) b0 += etki; else if (etki > 0 && i.zaman <= simdi) odenen += etki; }
  r.ekstre = Math.max(0, -b0 - odenen);
  r.donem = D.islemler.filter(i => i.hesap === h.id && i.t === "gider" && tlMi(i) && i.zaman > onceki && i.zaman <= sonraki).reduce((t, i) => t + i.tutar, 0);
  if (h.sonOdeme >= 1) {
    // Son ödeme, en son kesilen ekstrenin kesim tarihinden sonraki ilk "sonOdeme" günüdür.
    const od = new Date(onceki); let so = gunle(od.getFullYear(), od.getMonth(), h.sonOdeme);
    if (so <= onceki) so = gunle(od.getFullYear(), od.getMonth() + 1, h.sonOdeme);
    if (so < simdi - 86400000) { const k = new Date(sonraki); so = gunle(k.getFullYear(), k.getMonth(), h.sonOdeme); if (so <= sonraki) so = gunle(k.getFullYear(), k.getMonth() + 1, h.sonOdeme); }
    r.sonOdeme = so; r.kalanGun = Math.round((new Date(so).setHours(0, 0, 0, 0) - new Date(simdi).setHours(0, 0, 0, 0)) / 86400000);
    // Sıradaki ekstre (arayüz 49): gelecek kesimde ekstreye girecek borç, bugün bilindiği kadarıyla (o güne kadarki taksitler dahil) ve onun son ödeme günü.
    const k2 = new Date(sonraki); let so2 = gunle(k2.getFullYear(), k2.getMonth(), h.sonOdeme); if (so2 <= sonraki) so2 = gunle(k2.getFullYear(), k2.getMonth() + 1, h.sonOdeme);
    let b1 = +h.bas || 0; for (const i of D.islemler) { if (!tlMi(i) || i.zaman > sonraki) continue;
      const etki = i.t === "gelir" && i.hesap === h.id ? i.tutar : i.t === "gider" && i.hesap === h.id ? -i.tutar : i.t === "transfer" ? (i.hedef === h.id ? i.tutar : 0) - (i.hesap === h.id ? i.tutar : 0) : 0;
      if (etki < 0 || i.zaman <= simdi) b1 += etki; }
    r.devretti = so === so2;      // son ödeme günü geçmiş: gösterilen tarih artık sıradaki ekstrenin
    r.sonrakiSonOdeme = so2; r.acik = Math.round(Math.max(0, -b1) * 100) / 100;
  }
  return r;
}

/** Taksitli alışveriş: n aya bölünmüş n gider. Kuruş farkı son taksite eklenir. */
function taksitliEkle(temel, n) {
  const grup = kimlik(), pay = Math.floor(Math.round(temel.tutar * 100) / n) / 100, d0 = new Date(temel.zaman);      // kuruş üzerinden: 0,58 / 2 = 0,29 (kayan noktayla 0,28 çıkardı)
  for (let j = 0; j < n; j++) {
    const son = new Date(d0.getFullYear(), d0.getMonth() + j + 1, 0).getDate();
    const z = new Date(d0.getFullYear(), d0.getMonth() + j, Math.min(d0.getDate(), son), d0.getHours(), d0.getMinutes()).getTime();
    D.islemler.push({...temel, id: kimlik(), zaman: z, grup, taksit: {sira: j + 1, toplam: n},
                     tutar: j === n - 1 ? Math.round((temel.tutar - pay * (n - 1)) * 100) / 100 : pay});
  }
  kaydet();
  return grup;
}

// ---- borç / alacak ----
const borcKalan = b => Math.max(0, b.tutar - (b.odemeler || []).reduce((t, o) => t + o.tutar, 0));
function borcOzeti() {
  let alacak = 0, borc = 0;
  for (const b of D.borclar) { const k = borcKalan(b); if (b.yon === "verdim") alacak += k; else borc += k; }
  return {alacak, borc};
}

// Aynı kişinin kayıtları bir hesapta toplanır (büyük/küçük harf ve fazla boşluk fark etmez).
const kisiAnahtar = ad => String(ad || "").trim().toLocaleLowerCase("tr").replace(/\s+/g, " ");
const kurus = x => Math.round(x * 100) / 100;
/** [{k, ad, alacak, borc, net (+ alacağım var), acik, gecmis (vadesi geçen kayıt), son, l}] — açık hesaplar önce, büyükten küçüğe. */
function kisiHesaplari() {
  const m = new Map();
  for (const b of D.borclar) {
    const k = kisiAnahtar(b.kisi), o = m.get(k) || {k, ad: String(b.kisi || "").trim() || "(adsız)", alacak: 0, borc: 0, acik: 0, gecmis: 0, son: 0, l: []}, kl = borcKalan(b);
    if (b.yon === "verdim") o.alacak += kl; else o.borc += kl;
    if (kl >= 0.005) { o.acik++; if (b.vade && gunGecti(b.vade)) o.gecmis++; }
    o.son = Math.max(o.son, +b.tarih || 0); o.l.push(b); m.set(k, o);
  }
  for (const o of m.values()) { o.alacak = kurus(o.alacak); o.borc = kurus(o.borc); o.net = kurus(o.alacak - o.borc); o.l.sort((a, b) => (+b.tarih || 0) - (+a.tarih || 0)); }
  return [...m.values()].sort((a, b) => (b.acik > 0) - (a.acik > 0) || Math.abs(b.net) - Math.abs(a.net) || b.son - a.son);
}
const kisiHesabi = k => kisiHesaplari().find(o => o.k === k) || null;
/** Toplu ödeme: tutar o yöndeki açık kayıtlara en eskisinden başlayarak dağıtılır. Kalandan fazlaysa hiçbir şey yapmaz, false döner. */
function kisiOde(k, yon, tutar, zaman) {
  const l = D.borclar.filter(b => kisiAnahtar(b.kisi) === k && b.yon === yon && borcKalan(b) >= 0.005).sort((a, b) => (+a.tarih || 0) - (+b.tarih || 0));
  let kalan = kurus(tutar); if (!(kalan > 0) || kalan > kurus(l.reduce((t, b) => t + borcKalan(b), 0)) + 0.004) return false;
  for (const b of l) { if (kalan < 0.005) break; const p = Math.min(kalan, kurus(borcKalan(b))); (b.odemeler = b.odemeler || []).push({tutar: p, zaman: zaman || Date.now()}); kalan = kurus(kalan - p); }
  return true;
}
const gunYazi = z => new Date(z).toLocaleDateString("tr-TR");
/** Kişiye gönderilecek düz yazı: yalnız o kişinin açık kayıtları. */
function kisiMetni(o) {
  const acik = o.l.filter(b => borcKalan(b) >= 0.005).slice().reverse();
  const sat = b => `• ${gunYazi(b.tarih)}${b.not ? " " + b.not : ""}: ${para(b.tutar)}` + (b.yon === "aldim" ? " (benim borcum)" : "") + (borcKalan(b) < b.tutar - 0.004 ? `, ödenen ${para(b.tutar - borcKalan(b))}, kalan ${para(borcKalan(b))}` : "") + (b.vade ? `, vade ${gunYazi(b.vade)}` : "");
  return `Merhaba ${o.ad}, ${gunYazi(Date.now())} itibarıyla hesabımız:\n${acik.map(sat).join("\n")}\n` +
    (Math.abs(o.net) < 0.005 ? "Hesabımız eşit, kalan yok." : o.net > 0 ? `Bana kalan borcun: ${para(o.net)}` : `Sana kalan borcum: ${para(-o.net)}`);
}
/** Aynı özetin resmi (WhatsApp'a göndermek için). Başka kişi, hesap ya da harcama görünmez. */
function kisiResmi(o) {
  const acik = o.l.filter(b => borcKalan(b) >= 0.005).slice().reverse(), ilk = acik.slice(-14), W = 1080, H = 560 + ilk.length * 104 + (acik.length > ilk.length ? 60 : 0);
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  const yazi = (t, px, py, boy, renk, kalin, sag, en) => { x.font = (kalin ? "700 " : "500 ") + boy + "px Roboto, system-ui, sans-serif"; x.fillStyle = renk; x.textAlign = sag ? "right" : "left";
    if (en && x.measureText(t).width > en) { while (t.length > 1 && x.measureText(t + "…").width > en) t = t.slice(0, -1); t = t.trim() + "…"; } x.fillText(t, px, py); };
  x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, W, H); x.fillStyle = "#14231C"; x.fillRect(0, 0, W, 250);
  yazi("Hesap özeti", 64, 92, 38, "#8EE3B5", true); yazi(gunYazi(Date.now()), W - 64, 92, 32, "#C9D3CD", false, true);
  yazi(o.ad, 64, 180, 64, "#FFFFFF", true, false, W - 128);
  let y = 330;
  if (acik.length > ilk.length) { yazi(`Daha eski ${acik.length - ilk.length} kayıt toplamın içinde`, 64, y, 28, "#69737F"); y += 60; }
  for (const b of ilk) { const kl = borcKalan(b), eksi = b.yon === "aldim";
    yazi((b.not || (eksi ? "Aldığım borç" : "Verdiğim borç")), 64, y, 36, "#1A2027", true, false, 610);
    yazi((eksi ? "−" : "") + para(kl), W - 64, y, 38, eksi ? "#C2384A" : "#1A2027", true, true);
    yazi(gunYazi(b.tarih) + (kl < b.tutar - 0.004 ? ` · ${para(b.tutar)} idi, ${para(b.tutar - kl)} ödendi` : "") + (b.vade ? " · vade " + gunYazi(b.vade) : ""), 64, y + 38, 26, "#69737F", false, false, W - 128);
    x.fillStyle = "#E3E7EB"; x.fillRect(64, y + 58, W - 128, 2); y += 104; }
  y += 40; yazi(Math.abs(o.net) < 0.005 ? "Hesap eşit" : o.net > 0 ? o.ad + " borcu" : "Benim borcum", 64, y, 38, "#1A2027", true, false, 560);
  yazi(para(Math.abs(o.net)), W - 64, y, 54, "#14231C", true, true);
  yazi("Tatlı Cüzdan ile hazırlandı", 64, H - 44, 24, "#96A0AA");
  return c.toDataURL("image/png");
}

// ---- yıl ----
const yilIslemleri = y => D.islemler.filter(i => new Date(i.zaman).getFullYear() === +y);
/** İçinde bulunulan yılda gelecek aylara yazılmış taksitler yılın toplamına ve ortalamasına girmez: bu ayın sonuna kadarki işlemler. Başka yılda hepsi. */
const yilGerceklesen = (y, simdi) => { const b = new Date(simdi || Date.now()); return b.getFullYear() === +y ? yilIslemleri(y).filter(i => i.zaman < new Date(b.getFullYear(), b.getMonth() + 1, 1).getTime()) : yilIslemleri(y); };
/** Yılın bu aya kadarki ayları (yilGerceklesen ile aynı sınır). */
const yilAylari = (y, simdi) => { const bu = ayAnahtar(simdi || Date.now()); return yilSerisi(y).filter(s => +bu.slice(0, 4) !== +y || s.ay <= bu); };
/** Aylık ortalama için aylar: kaydı olanlar; yarım ay ortalamayı bozmasın diye tamamlanmış ay varken içinde bulunulan ay sayılmaz. */
const ortalamaAylari = (y, simdi) => { const bu = ayAnahtar(simdi || Date.now()), d = yilAylari(y, simdi).filter(s => s.gider > 0 || s.gelir > 0), t = d.filter(s => s.ay !== bu); return t.length ? t : d; };
/**
 * Yılın gider kategorilerini geçen yılın AYNI DÖNEMİYLE karşılaştırır (bu yılsa 1 Ocak'tan bugünün aynı gününe kadar).
 * {id: {bu, onceki, degisim (yüzde ya da null)}}; geçen yıl o kategoride harcama yoksa degisim null.
 */
function yillikKarsilastir(y, simdi) {
  simdi = simdi || Date.now(); y = +y;
  const d = new Date(simdi), buYil = d.getFullYear() === y;
  const sinir = yil => buYil ? new Date(yil, d.getMonth(), Math.min(d.getDate(), new Date(yil, d.getMonth() + 1, 0).getDate()), 23, 59, 59).getTime() : new Date(yil, 11, 31, 23, 59, 59).getTime();
  const al = yil => kategoriDokumu(D.islemler.filter(i => new Date(i.zaman).getFullYear() === yil && i.zaman <= sinir(yil)), "gider");
  const r = {}, on = al(y - 1);
  for (const x of al(y)) { const o = on.find(z => z.id === x.id); r[x.id] = {bu: x.tutar, onceki: o ? o.tutar : 0, degisim: o && o.tutar > 0 ? Math.round((x.tutar / o.tutar - 1) * 100) : null}; }
  for (const o of on) if (!r[o.id]) r[o.id] = {bu: 0, onceki: o.tutar, degisim: -100};
  return {kat: r, toplamBu: Object.values(r).reduce((t, x) => t + x.bu, 0), toplamOnceki: on.reduce((t, x) => t + x.tutar, 0), donem: buYil ? "aynı dönemine" : "tamamına", varOnceki: on.length > 0};
}
function yilSerisi(y) { const r = []; for (let m = 1; m <= 12; m++) { const a = y + "-" + String(m).padStart(2, "0"); r.push({ay: a, ...ayOzeti(a)}); } return r; }

/** En sık kullanılan giriş kalıpları (son 120 gün, elle girilenler). */
function sikKullanilanlar(tur, adet) {
  const m = {}, sinir = Date.now() - 120 * 86400000;
  for (const i of D.islemler) {
    if (i.t !== tur || i.kaynak !== "elle" || i.zaman < sinir || i.grup) continue;
    const a = [i.kat, i.alt || "", sade(i.not || ""), i.hesap].join("|");
    const o = m[a] || (m[a] = {kat: i.kat, alt: i.alt || "", not: i.not || "", hesap: i.hesap, tutar: i.tutar, n: 0, son: 0});
    o.n++; if (i.zaman > o.son) { o.son = i.zaman; o.tutar = i.tutar; }
  }
  return Object.values(m).filter(o => o.n >= 2).sort((a, b) => b.n - a.n || b.son - a.son).slice(0, adet || 5);
}

/**
 * Önümüzdeki n gün (varsayılan 30) içinde beklenen ödemeler ve tahsilatlar, tarihe göre.
 * [{ad, tutar, vade, tur:'plan'|'kart'|'taksit'|'borc', yon:'cikis'|'giris', gecikti, toplamaGirer}]
 * Kart taksitleri karta yansıyacak harcamadır (kart ekstresiyle ödenir); toplama girmez ki iki kez sayılmasın.
 */
function yaklasanlar(simdi, n) {
  simdi = simdi || Date.now(); n = n || 30;
  const son = new Date(simdi); son.setHours(23, 59, 59, 999); const sinir = son.getTime() + n * 86400000, l = [], k = ayAnahtar(simdi);
  const gec = v => new Date(v).setHours(0, 0, 0, 0) < new Date(simdi).setHours(0, 0, 0, 0);
  for (const x of gecikenler(simdi)) l.push({ad: x.p.ad + " (" + AYLAR[+x.ay.slice(5) - 1] + ")", tutar: x.tutar, vade: x.vade, tur: "plan", yon: x.p.t === "gelir" ? "giris" : "cikis", gecikti: true, toplamaGirer: true, nakit: hesap(x.p.hesap).tur !== "kart"});
  for (const a of [k, ayKaydir(k, 1), ayKaydir(k, 2)]) for (const x of ayPlanlari(a, simdi))
    if (x.durum !== "odendi" && x.vade <= sinir && (a === k || !gec(x.vade))) l.push({ad: x.p.ad, tutar: x.tutar, vade: x.vade, tur: "plan", yon: x.p.t === "gelir" ? "giris" : "cikis", gecikti: x.durum === "gecikti", toplamaGirer: true, nakit: hesap(x.p.hesap).tur !== "kart"});
  for (const h of D.hesaplar) if (h.tur === "kart") { const d = kartDurumu(h, simdi);
    if (!d.sonOdeme) continue;
    // Kesilmiş ekstrenin kalanı kendi son ödeme gününde; sıradaki ekstre (şimdiye kadar birikenle) onun son ödeme gününde. İkisi ayrı satırdır, aynı borç iki kez sayılmaz.
    if (!d.devretti && d.ekstre > 0.5 && d.sonOdeme <= sinir) l.push({ad: h.ad + " ekstresi", tutar: d.ekstre, vade: d.sonOdeme, tur: "kart", yon: "cikis", gecikti: d.kalanGun < 0, toplamaGirer: true, nakit: true});
    const sir = Math.round((d.devretti ? d.acik : d.acik - d.ekstre) * 100) / 100;
    if (sir > 0.5 && d.sonrakiSonOdeme <= sinir) l.push({ad: h.ad + (d.devretti ? " ekstresi" : " sıradaki ekstresi"), tutar: sir, vade: d.sonrakiSonOdeme, tur: "kart", yon: "cikis", gecikti: false, toplamaGirer: true, nakit: true, tahmini: true}); }
  const kartlar = new Set(D.hesaplar.filter(h => h.tur === "kart").map(h => h.id));
  for (const i of D.islemler) if (i.taksit && i.t === "gider" && i.zaman > simdi && i.zaman <= sinir && tlMi(i))
    l.push({ad: (i.isyeri || i.not || kat(i.kat).ad) + ` (${i.taksit.sira}/${i.taksit.toplam}. taksit)`, tutar: i.tutar, vade: i.zaman, tur: "taksit", yon: "cikis", gecikti: false, toplamaGirer: !kartlar.has(i.hesap), nakit: !kartlar.has(i.hesap)});
  for (const b of D.borclar) if (b.vade && borcKalan(b) > 0.5 && b.vade <= sinir)
    l.push({ad: (b.yon === "verdim" ? "Alacak: " : "Borç: ") + b.kisi, tutar: borcKalan(b), vade: b.vade, tur: "borc", yon: b.yon === "verdim" ? "giris" : "cikis", gecikti: gec(b.vade), toplamaGirer: true, nakit: true});
  return l.sort((a, b) => a.vade - b.vade);
}

/**
 * Nakit akışı: nakit/banka/mobil hesaplardaki para (kart hariç) ile başlayıp önümüzdeki ödemeler ve tahsilatlar
 * tarih sırasıyla işlenir. {simdi, son, enDusuk, enDusukTarih, eksiTarih} — eksiTarih: paranın ilk yetmeyeceği gün (yoksa null).
 * Gecikmiş ödemeler bugüne sayılır; gecikmiş gelirler sayılmaz. Günlük değişken harcamalar tahmine katılmaz (bilinmez); not olarak söylenir.
 */
function nakitAkisi(simdi, n) {
  simdi = simdi || Date.now();
  const bas = D.hesaplar.filter(h => h.tur !== "kart" && h.tur !== "birikim").reduce((t, h) => t + hesapBakiye(h.id, simdi), 0);
  let b = bas, enDusuk = bas, enDusukTarih = simdi, eksiTarih = null;
  // gecikmiş gelir (gelmesi gereken maaş gelmemiş) kesin değil: tahmine katılmaz, gecikmiş ödeme ise bugüne sayılır
  for (const x of yaklasanlar(simdi, n).filter(x => x.nakit && !(x.yon === "giris" && x.gecikti))) {
    b += x.yon === "giris" ? x.tutar : -x.tutar; const v = Math.max(x.vade, simdi);
    if (b < enDusuk) { enDusuk = b; enDusukTarih = v; }
    if (b < 0 && eksiTarih == null) eksiTarih = v;
  }
  return {simdi: bas, son: b, enDusuk, enDusukTarih, eksiTarih};
}

/** Önümüzdeki 40 günün ödenmemiş sabit giderleri ve kart son ödemeleri (telefon bildirimi için). */
function hatirlatmaListesi(simdi) {
  simdi = simdi || Date.now();
  const l = [], k = ayAnahtar(simdi);
  for (const x of gecikenler(simdi)) if (x.p.t === "gider") l.push({ad: x.p.ad + " (" + AYLAR[+x.ay.slice(5) - 1] + ")", tutar: kisa(x.tutar), vade: x.vade});
  for (const a of [k, ayKaydir(k, 1)]) for (const x of ayPlanlari(a, simdi)) {
    if (x.durum !== "odendi" && x.p.t === "gider" && x.vade < simdi + 40 * 86400000) l.push({ad: x.p.ad, tutar: kisa(x.tutar), vade: x.vade});
  }
  for (const h of D.hesaplar) if (h.tur === "kart") { const d = kartDurumu(h, simdi); if (d.sonOdeme && d.ekstre > 0.5) l.push({ad: h.ad + " son ödeme", tutar: kisa(d.ekstre), vade: d.sonOdeme}); }
  for (const b of D.borclar) if (b.vade && borcKalan(b) > 0.5) l.push({ad: (b.yon === "verdim" ? "Alacak: " : "Borç: ") + b.kisi, tutar: kisa(borcKalan(b)), vade: b.vade});
  return l.sort((a, b) => a.vade - b.vade);
}

// Uygulama kilidi: 4 haneli PIN'in tuzlu özeti. Meraklı gözlere karşı bir perde; şifreleme değildir.
function pinOzet(pin) { let h = 5381; const s = "tatli|" + pin + "|cuzdan"; for (let j = 0; j < 4000; j++) for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i) + j) | 0; return String(h); }

/**
 * Tatlı Tarayıcı'dan paylaşılan fiş: metnin içinde "#tatli-tarayici-fis {json}" satırı olur.
 * Dönen: {firma, tarih (yyyy-aa-gg), toplam, kdv, no} ya da null. Tutar uydurulmaz: geçersizse null.
 */
function tarayiciFisi(metin) {
  const m = /#tatli-tarayici-fis\s+(\{[^\n]*\})/.exec(metin || ""); if (!m) return null;
  let o; try { o = JSON.parse(m[1]); } catch (x) { return null; }
  const toplam = Number(o.toplam); if (!Number.isFinite(toplam) || toplam <= 0 || toplam > 1e7) return null;
  const kalan = Number(o.kalan), kismi = !o.odendi && o.kalan != null && Number.isFinite(kalan) && kalan > 0.005 && kalan < toplam;      // Tarayıcı arayüz 27+: bir kısmı ödenmiş fatura
  const t = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(o.tarih || ""));
  const so = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(o.sonOdeme || ""));
  return {firma: String(o.firma || "").slice(0, 60), tarih: t ? t[3] + "-" + t[2] + "-" + t[1] : "", toplam: Math.round(toplam * 100) / 100,
    kdv: Number.isFinite(Number(o.kdv)) ? Number(o.kdv) : null, no: String(o.no || "").slice(0, 30), ...(kismi ? {kalan: Math.round(kalan * 100) / 100} : {}),
    sonOdeme: so && +so[2] >= 1 && +so[2] <= 12 && +so[1] >= 1 && +so[1] <= 31 ? so[3] + "-" + so[2] + "-" + so[1] : "", odendi: !!o.odendi, ...(o.asistan ? {asistan: true} : {})};
}
/**
 * Tek satırlık hızlı giriş: "120 migros", "1.250,50 kira dün", "45 tl simit 08.12", "500 maaş" →
 * {tutar, not, tarih (yyyy-aa-gg), t, kat, alt} ya da tutar yoksa null. Kategori: aynı yerdeki son işlemden, yoksa sözcük listesinden.
 */
const HIZLI_KELIME = [
  [/maa[şs]|ikramiye|prim\b/, "gelir", "maas"], [/kira geliri|kiraci/, "gelir", "kiragelir"],
  [/migros|bim\b|a101|[şs]ok\b|carrefour|market|bakkal|manav|kasap|f[ıi]r[ıi]n|ekmek/, "gider", "market"],
  [/kafe|cafe|kahve|restoran|lokanta|yemek|d[öo]ner|pide|pizza|burger|simit|[çc]ay\b|tatl[ıi]/, "gider", "yeme"],
  [/benzin|mazot|motorin|akaryak[ıi]t|shell|opet|petrol\b|\bbp\b|otopark|oto y[ıi]kama|lastik|servis/, "gider", "arac"],
  [/taksi|otob[üu]s|metro|marmaray|dolmu[şs]|istanbulkart|u[çc]ak|bilet/, "gider", "ulasim"],
  [/elektrik|do[ğg]algaz|\bsu fatura|\bsu\b|internet|telefon fatura|fatura/, "gider", "fatura"],
  [/\bkira\b|aidat/, "gider", "konut"], [/eczane|ila[çc]|doktor|hastane|muayene/, "gider", "saglik"],
  [/netflix|spotify|youtube|icloud|disney|abonelik/, "gider", "dijital"], [/okul|kurs|kitap|k[ıi]rtasiye/, "gider", "egitim"],
  [/kıyafet|giyim|ayakkab[ıi]|mont|pantolon|g[öo]mlek/, "gider", "giyim"], [/hediye|ba[ğg][ıi][şs]|sadaka/, "gider", "hediye"],
];
function hizliCoz(metin, simdi) {
  simdi = simdi || Date.now();
  let m = " " + String(metin || "").toLocaleLowerCase("tr").replace(/\s+/g, " ") + " ";
  // aday sayılar: "tl/₺" ekli olan kesin tutardır; birden çok sayıda gg.aa biçimli olan tarihtir, kalanların en büyüğü tutar
  const re = /\s(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)(\s*(?:tl|₺|lira))?(?=\s)/g, ad = [];
  for (let x; (x = re.exec(m));) { ad.push(x); re.lastIndex = x.index + x[0].length; }
  if (!ad.length) return null;
  const tarihGibi = x => /^\d{1,2}[./]\d{2}$/.test(x[1]) && +x[1].split(/[./]/)[0] >= 1 && +x[1].split(/[./]/)[0] <= 31 && +x[1].split(/[./]/)[1] >= 1 && +x[1].split(/[./]/)[1] <= 12;
  const tm = ad.find(x => x[2]) || (ad.length > 1 && ad.filter(x => !tarihGibi(x)).sort((a, b) => sayi(b[1]) - sayi(a[1]))[0]) || ad[0];
  const tutar = Math.round(sayi(tm[1]) * 100) / 100; if (!(tutar > 0) || tutar > 1e7) return null;
  m = m.slice(0, tm.index) + " " + m.slice(tm.index + tm[0].length);
  const d = new Date(simdi); let gun = null;
  const gk = [[/\bevvelsi g[üu]n\b|\b[öo]nceki g[üu]n\b/, -2], [/\bd[üu]n\b/, -1], [/\bbug[üu]n\b/, 0]];
  for (const [r, f] of gk) if (r.test(m)) { gun = new Date(d.getFullYear(), d.getMonth(), d.getDate() + f); m = m.replace(r, " "); break; }
  const tt = /\s(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?(?=\s)/.exec(m);
  if (!gun && tt && +tt[1] >= 1 && +tt[1] <= 31 && +tt[2] >= 1 && +tt[2] <= 12) {
    const y = tt[3] ? (tt[3].length === 2 ? 2000 + +tt[3] : +tt[3]) : d.getFullYear(), gunu = yil => { const x = new Date(yil, +tt[2] - 1, +tt[1]); return x.getMonth() === +tt[2] - 1 && (tt[3] || x.getTime() <= simdi + 864e5) ? x : null; };
    gun = gunu(y) || (tt[3] ? null : gunu(y - 1));   // yılsız gelecek tarih → geçen yıl; takvimde olmayan gün (31.06) tarih sayılmaz, notta kalır
    if (gun) m = m.slice(0, tt.index) + " " + m.slice(tt.index + tt[0].length);
  }
  const not = m.replace(/\s+/g, " ").trim(), notAsil = (() => { const ham = String(metin || "").replace(/\s+/g, " ").trim();
    // kullanıcının yazdığı büyük/küçük harfi koru: tutar ve tarih sözcüklerini çıkar
    return ham.split(" ").filter(w => not.split(" ").includes(w.toLocaleLowerCase("tr"))).join(" "); })();
  let t = "gider", kat0 = "", alt0 = "";
  const k = sade(not), once = k && D.islemler.filter(i => i.t !== "transfer" && i.kat && sade(i.isyeri || i.not || "") === k).sort((a, b) => b.zaman - a.zaman)[0];
  if (once) { t = once.t; kat0 = once.kat; alt0 = once.alt || ""; }
  else for (const [r, tur, id] of HIZLI_KELIME) if (r.test(" " + not + " ")) { t = tur; kat0 = D.kategoriler.some(x => x.id === id) ? id : ""; break; }
  const g = gun || d;
  return {tutar, not: notAsil || not, t, kat: kat0, alt: alt0, tarih: g.getFullYear() + "-" + String(g.getMonth() + 1).padStart(2, "0") + "-" + String(g.getDate()).padStart(2, "0")};
}

/** Taranan ödenmemiş faturadan tek seferlik bekleyen ödeme (yalnız son ödeme ayında görünür). Aynısı varsa onu döndürür. */
function tekOdemeEkle(f, kat0, alt0) {
  const k = f.sonOdeme.slice(0, 7), gun = +f.sonOdeme.slice(8);
  const var0 = D.planlar.find(p => p.tek && p.bas === k && Math.abs((p.faturaToplam || p.tutar) - f.toplam) < 0.005 && sade(p.ad) === sade(f.firma || "Fatura"));
  if (var0) { const tutar = f.kalan || f.toplam, degisti = !planOdemesi(var0, k) && Math.abs(var0.tutar - tutar) >= 0.005;      // arada bir kısmı ödenmiş: bekleyen tutar yenilenir
    if (degisti) { var0.tutar = tutar; if (f.kalan) var0.faturaToplam = f.toplam; else delete var0.faturaToplam; kaydet(); } return {p: var0, yeni: false, degisti}; }
  const hs = D.hesaplar.find(h => h.tur === "banka") || D.hesaplar.find(h => h.tur !== "kart") || D.hesaplar[0];
  const p = {id: kimlik(), ad: (f.firma || "Fatura").slice(0, 60), t: "gider", tutar: f.kalan || f.toplam, ...(f.kalan ? {faturaToplam: f.toplam} : {}), kat: kat0 || "fatura", alt: alt0 || "", hesap: hs.id, gun, bas: k, bitis: k, aktif: true, tek: true, abone: false};
  D.planlar.push(p); kaydet(); return {p, yeni: true};
}

// ---- şifreli yedek ----
// AES-GCM 256, anahtar şifreden PBKDF2 (SHA-256, 250.000 tur, rastgele tuz). Şifre hiçbir yerde saklanmaz.
const SIFRELI_ISARET = "tatliCuzdanSifreliYedek";
const b64 = u => { let s = ""; const a = new Uint8Array(u); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
const b64Coz = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function sifreAnahtari(sifre, tuz) {
  const ham = await crypto.subtle.importKey("raw", new TextEncoder().encode(sifre), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({name: "PBKDF2", salt: tuz, iterations: 250000, hash: "SHA-256"}, ham, {name: "AES-GCM", length: 256}, false, ["encrypt", "decrypt"]);
}
async function yedekSifrele(metin, sifre) {
  const tuz = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const s = await crypto.subtle.encrypt({name: "AES-GCM", iv}, await sifreAnahtari(sifre, tuz), new TextEncoder().encode(metin));
  return JSON.stringify({[SIFRELI_ISARET]: 1, s: 1, tuz: b64(tuz), iv: b64(iv), veri: b64(s)});
}
/** Şifre yanlışsa ya da dosya bozuksa hata fırlatır. */
async function yedekCoz(zarf, sifre) {
  const s = await crypto.subtle.decrypt({name: "AES-GCM", iv: b64Coz(zarf.iv)}, await sifreAnahtari(sifre, b64Coz(zarf.tuz)), b64Coz(zarf.veri));
  return new TextDecoder().decode(s);
}
const sifreliYedekMi = y => !!(y && y[SIFRELI_ISARET] === 1 && y.tuz && y.iv && y.veri);
const sifreVar = () => !!(window.crypto && crypto.subtle);

// ---- rapor resmi (paylaşmak için) ----
/** Ayın (k = "2026-12") ya da yılın (k = "2026") raporunu 1080×1350 PNG olarak çizer (WhatsApp'ta okunaklı).
 *  Hesap bakiyeleri ve işlem ayrıntısı girmez. */
function raporResmi(k) {
  const yil = /^\d{4}$/.test(k), topla = y => yilAylari(y).reduce((t, s) => ({gelir: t.gelir + s.gelir, gider: t.gider + s.gider, net: t.net + s.net}), {gelir: 0, gider: 0, net: 0});
  const o = yil ? topla(k) : ayOzeti(k), d = kategoriDokumu(yil ? yilGerceklesen(k) : ayIslemleri(k), "gider"), bt = yil ? [] : butceDurumu(k), on = yil ? topla(String(+k - 1)) : ayOzeti(ayKaydir(k, -1));
  const oa = yil ? ortalamaAylari(k) : [], dolu = oa.length;
  const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d"), yazi = (t, px, py, boy, renk, kalin, hiza) => { x.font = (kalin ? "700 " : "500 ") + boy + "px Roboto, system-ui, sans-serif"; x.fillStyle = renk; x.textAlign = hiza || "left"; x.fillText(t, px, py); };
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#14231C"); g.addColorStop(1, "#0D1015"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const kutu = (px, py, w, h, r, renk) => { x.fillStyle = renk; x.beginPath(); x.roundRect ? x.roundRect(px, py, w, h, r) : x.rect(px, py, w, h); x.fill(); };
  yazi("Tatlı Cüzdan", 72, 110, 40, "#8EE3B5", true);
  yazi(yil ? k + " yılı raporu" : AYLAR[+k.slice(5) - 1] + " " + k.slice(0, 4) + " raporu", 72, 185, 64, "#FFFFFF", true);
  const ust = [["Gelir", o.gelir, "#34C77B"], ["Gider", o.gider, "#EF5B6B"], ["Net", o.net, o.net < 0 ? "#EF5B6B" : "#34C77B"]];
  ust.forEach(([ad, v, renk], j) => { const px = 72 + j * 318; kutu(px, 235, 296, 170, 28, "rgba(255,255,255,0.07)");
    yazi(ad, px + 30, 290, 32, "#AEB6C2", false); yazi((v < 0 ? "−" : "") + kisa(Math.abs(v)), px + 30, 365, 50, renk, true); });
  let y = 470;
  if (yil && dolu) { yazi(`Aylık ortalama gider ${kisa(oa.reduce((t, s) => t + s.gider, 0) / dolu)}${o.gelir > 0 ? " · tasarruf %" + Math.round(o.net / o.gelir * 100) : ""}`, 72, y, 34, "#AEB6C2", false); y += 60; }
  const kk = yil ? yillikKarsilastir(k) : null, gBu = yil ? kk.toplamBu : o.gider, gOn = yil ? kk.toplamOnceki : on.gider;
  if (gOn > 0 && gBu > 0) { const deg = Math.round((gBu / gOn - 1) * 100); yazi(`Gider ${yil ? "geçen yılın " + (kk.donem === "aynı dönemine" ? "aynı dönemine" : "tamamına") : "bir önceki aya"} göre %${Math.abs(deg)} ${deg > 0 ? "fazla" : "az"}`, 72, y, 34, deg > 0 ? "#F7A1A9" : "#9BE7BE", false); y += 70; }
  yazi("Nereye gitti?", 72, y, 40, "#FFFFFF", true); y += 40;
  const ilk = d.slice(0, 6), enCok = Math.max(1, ...ilk.map(z => z.tutar));
  if (!ilk.length) { yazi(yil ? "Bu yılda gider yok." : "Bu ayda gider yok.", 72, y + 60, 34, "#AEB6C2", false); y += 100; }
  for (const z of ilk) { y += 95; const k2 = kat(z.id);
    yazi(k2.ad, 72, y - 22, 34, "#E6E9EE", false); yazi(kisa(z.tutar) + "  %" + Math.round(z.tutar / Math.max(1, o.gider) * 100), W - 72, y - 22, 34, "#FFFFFF", true, "right");
    kutu(72, y, W - 144, 20, 10, "rgba(255,255,255,0.08)"); kutu(72, y, Math.max(20, (W - 144) * z.tutar / enCok), 20, 10, katRenk(z.id)); }
  const tb = bt.find(b2 => b2.id === "_toplam"), asan = bt.filter(b2 => b2.oran > 1 && b2.id !== "_toplam");
  y += 110;
  if (tb) { yazi(`Bütçe: ${kisa(tb.harcanan)} / ${kisa(tb.limit)}${tb.oran > 1 ? "  — aşıldı" : ""}`, 72, y, 36, tb.oran > 1 ? "#F7A1A9" : "#9BE7BE", true); y += 56; }
  if (asan.length) yazi("Aşılan: " + asan.map(b2 => kat(b2.id).ad).join(", "), 72, y, 30, "#F7A1A9", false);
  yazi("Hazırlanma: " + new Date().toLocaleDateString("tr-TR"), 72, H - 60, 26, "#6B7685", false);
  return c.toDataURL("image/png");
}

// ---- veri sağlığı (sistem denetimi) ----
/** Kayıtlarda bozukluk arar; sayıları döndürür (kişisel ayrıntı yok). */
function veriSagligi() {
  const hs = new Set(D.hesaplar.map(h => h.id)), ks = new Set(D.kategoriler.map(k => k.id)), ids = new Map();
  const r = {islem: D.islemler.length, tutarBozuk: 0, tarihBozuk: 0, hesapYok: 0, katYok: 0, ayniKimlik: 0, gelecek: 0};
  for (const i of D.islemler) {
    if (!Number.isFinite(+i.tutar) || +i.tutar < 0) r.tutarBozuk++;
    if (!Number.isFinite(+i.zaman) || +i.zaman <= 0) r.tarihBozuk++;
    if (!hs.has(i.hesap) || (i.t === "transfer" && !hs.has(i.hedef))) r.hesapYok++;
    if (i.t !== "transfer" && i.kat && !ks.has(i.kat)) r.katYok++;
    if (+i.zaman > Date.now() + 400 * 864e5) r.gelecek++;
    ids.set(i.id, (ids.get(i.id) || 0) + 1);
  }
  for (const n of ids.values()) if (n > 1) r.ayniKimlik += n - 1;
  r.sorun = r.tutarBozuk + r.tarihBozuk + r.hesapYok + r.ayniKimlik;
  return r;
}

// ================================================================ arayüz 49
/** Verilen bölümlerin (D.planlar, D.borclar…) o anki halini saklar; dönen işlev geri koyar. Silme ve birleştirmede "Geri al" için. */
function durumAni(a) { const s = a.map(k => [k, JSON.stringify(D[k] === undefined ? null : D[k])]); return () => { for (const [k, v] of s) D[k] = JSON.parse(v); kaydet(); }; }

// ---- para nereye gitti ----
/**
 * Ayın giderleri kategori kategori, önceki üç ayın ortalamasıyla. İçinde bulunulan ayda karşılaştırma adil olsun diye
 * bütün aylar ayın aynı gününe kadar sayılır (ayın 10'unda, önceki ayların da ilk 10 günü). Hiç gideri olmayan ay ortalamaya girmez.
 * {guncel, gun, aySay, l: [{id, bu, ort, fark, yuzde}], toplam: {bu, ort, fark, yuzde}, artan, azalan} — önceki ay yoksa ort/fark/yuzde null.
 */
function nereyeGitti(k, simdi) {
  simdi = simdi || Date.now(); const guncel = k === ayAnahtar(simdi), gun = guncel ? new Date(simdi).getDate() : 31;
  const top = a => { const m = {}; let var_ = false; for (const i of ayIslemleri(a)) { if (i.t !== "gider" || !tlMi(i)) continue; var_ = true; if (new Date(i.zaman).getDate() <= gun) m[i.kat] = (m[i.kat] || 0) + i.tutar; } return var_ ? m : null; };
  const bu = top(k) || {}, onceki = [1, 2, 3].map(j => top(ayKaydir(k, -j))).filter(Boolean), n = onceki.length, idler = new Set(Object.keys(bu)); for (const m of onceki) for (const id of Object.keys(m)) idler.add(id);
  const l = [...idler].map(id => { const b = bu[id] || 0, ort = n ? onceki.reduce((t, m) => t + (m[id] || 0), 0) / n : null;
    return {id, bu: kurus(b), ort: ort == null ? null : kurus(ort), fark: ort == null ? null : kurus(b - ort), yuzde: ort > 0 ? Math.round((b / ort - 1) * 100) : null}; }).filter(x => x.bu > 0.004 || x.ort > 0.004).sort((a, b) => b.bu - a.bu || b.ort - a.ort);
  const tb = l.reduce((t, x) => t + x.bu, 0), to = n ? l.reduce((t, x) => t + x.ort, 0) : null;
  return {guncel, gun, aySay: n, l, toplam: {bu: kurus(tb), ort: to == null ? null : kurus(to), fark: to == null ? null : kurus(tb - to), yuzde: to > 0 ? Math.round((tb / to - 1) * 100) : null},
    artan: l.filter(x => x.fark >= 100 && (x.ort === 0 || x.bu / x.ort >= 1.15)).sort((a, b) => b.fark - a.fark).slice(0, 3), azalan: l.filter(x => x.fark <= -100 && x.bu / x.ort <= .85).sort((a, b) => a.fark - b.fark).slice(0, 3)};
}
function nereyeCsv(k, simdi) { const g = nereyeGitti(k, simdi); return csvYaz(["Kategori", ayAdi(k), "Önceki 3 ayın ortalaması", "Fark"], g.l.map(x => [kat(x.id).ad, csvSayi(x.bu), x.ort == null ? "" : csvSayi(x.ort), x.fark == null ? "" : csvSayi(x.fark)]).concat([["Toplam", csvSayi(g.toplam.bu), g.toplam.ort == null ? "" : csvSayi(g.toplam.ort), g.toplam.fark == null ? "" : csvSayi(g.toplam.fark)]])); }

/**
 * Olağan dışı harcamalar (ayın bugüne kadarki tek tek giderleri; sabit ödeme ve taksit değil):
 *  - aynı yerde son 180 günde en az 3 alışveriş varsa: ortancasının 2,5 katı ve en az 200 ₺ fazlası;
 *  - yer bilinmiyorsa kategoride son 90 günde en az 8 harcama varsa: ortancasının 4 katı ve en az 750 ₺ fazlası.
 * [{i, tip: 'yer'|'kat', orta, kac}] — en çok sapan önce. "Doğru" denenler (D.ayar.olaganGor) bir daha çıkmaz.
 */
function olaganDisi(k, simdi) {
  simdi = simdi || Date.now(); const gor = D.ayar.olaganGor || {}, r = [], orta = l => { const s = l.slice().sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  const aday = ayIslemleri(k).filter(i => i.t === "gider" && tlMi(i) && i.zaman <= simdi && !i.planId && !i.grup && !i.bolundu && !gor[i.id] && i.tutar >= 200); if (!aday.length) return r;
  const bas = new Date(+k.slice(0, 4), +k.slice(5) - 1, 1).getTime(), yer = new Map(), kt = new Map();
  for (const i of D.islemler) { if (i.t !== "gider" || !tlMi(i) || i.planId || i.grup || i.zaman >= bas || i.zaman < bas - 180 * 864e5) continue;
    const a = yerAnahtar(i.isyeri || i.not || ""); if (a) { if (!yer.has(a)) yer.set(a, []); yer.get(a).push(i.tutar); }
    if (i.zaman >= bas - 90 * 864e5) { if (!kt.has(i.kat)) kt.set(i.kat, []); kt.get(i.kat).push(i.tutar); } }
  for (const i of aday) { const a = yerAnahtar(i.isyeri || i.not || ""), y = a && yer.get(a), c = kt.get(i.kat);
    if (y && y.length >= 3) { const o = orta(y); if (i.tutar >= o * 2.5 && i.tutar - o >= 200) r.push({i, tip: "yer", orta: o, kac: i.tutar / o}); }
    else if (c && c.length >= 8) { const o = orta(c); if (i.tutar >= o * 4 && i.tutar - o >= 750) r.push({i, tip: "kat", orta: o, kac: i.tutar / o}); } }
  return r.sort((x, y) => (y.i.tutar - y.orta) - (x.i.tutar - x.orta));
}

// ---- kumbara (birikim hedefleri) ----
/** Hedefe para ekler (tutar eksi ise çıkarır; sıfırın altına inmez) ve hareketini yazar. Dönen: yazılan hareket ya da değişiklik yoksa null. */
function hedefHareket(h, tutar, not, z) {
  const yeni = kurus(Math.max(0, (+h.biriken || 0) + tutar)), fark = kurus(yeni - (+h.biriken || 0)); if (!fark) return null;
  h.biriken = yeni; const k = Object.assign({z: z || Date.now(), tutar: fark}, not ? {not: String(not).slice(0, 60)} : {}); (h.hareket = h.hareket || []).push(k); return k;
}
/**
 * Hedefin durumu: {oran, kalan, buAy (bu ay eklenen net), hiz (aylık ortalama), tahminAy ("yyyy-aa" ya da null), plan}.
 * Hız: ilk hareketin ayından bu aya kadarki (en çok son 3) takvim ayında eklenenlerin aylık ortalaması; eksi ya da sıfırsa tahmin yok.
 */
function hedefDurumu(h, simdi) {
  // hedef açılırken yazılan eldeki para ("başlangıç") "bu ay eklenen" ve hız sayılmaz
  simdi = simdi || Date.now(); const bu = ayAnahtar(simdi), hr = (h.hareket || []).filter(x => x.z <= simdi + 60000 && x.not !== "başlangıç"), kalan = Math.max(0, kurus(h.hedef - h.biriken));
  const ayTop = a => hr.reduce((t, x) => t + (ayAnahtar(x.z) === a ? x.tutar : 0), 0), ilk = hr.length ? ayAnahtar(Math.min.apply(null, hr.map(x => x.z))) : bu;
  let aySay = 1; while (aySay < 3 && ayKaydir(bu, -aySay) >= ilk) aySay++;
  let top = 0; for (let j = 0; j < aySay; j++) top += ayTop(ayKaydir(bu, -j));
  const hiz = top > 0 ? top / aySay : 0, ay = kalan > 0 && hiz > 0 ? Math.ceil(kalan / hiz - 1e-9) : null;
  return {oran: h.hedef > 0 ? Math.min(1, h.biriken / h.hedef) : 0, kalan, buAy: kurus(ayTop(bu)), hiz: kurus(hiz), tahminAy: ay == null || ay > 600 ? null : ayKaydir(bu, ay), plan: hedefPlani(h, simdi)};
}
/** Bütün hedefler: {biriken, hedef, kalan, para (kart dışı hesaplardaki para)} */
function hedefOzeti(simdi) {
  const b = kurus(D.hedefler.reduce((t, h) => t + (+h.biriken || 0), 0)), hd = kurus(D.hedefler.reduce((t, h) => t + (+h.hedef || 0), 0));
  return {biriken: b, hedef: hd, kalan: kurus(D.hedefler.reduce((t, h) => t + Math.max(0, h.hedef - h.biriken), 0)), para: kurus(D.hesaplar.filter(h => h.tur !== "kart").reduce((t, h) => t + hesapBakiye(h.id, simdi), 0))};
}

// ---- harçlık (çocuğun zarfı) ----
/** Son verilişten sonraki harçlık günü (öğlen): haftalıkta 7 gün sonra, aylıkta gelecek ayın aynı günü (kısa ayda son gün). */
function harclikSonraki(c, son) { const d = new Date(son), sonT = ((c.hareket || []).find(x => x.tur !== "harca" && x.z === son) || {}).tutar, kisa_ = d.getDate() === new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), once = kisa_ ? (c.hareket || []).filter(x => x.tur !== "harca" && x.z < son && x.z > son - 40 * 864e5 && x.tutar === sonT).map(x => new Date(x.z).getDate()) : [], gun = Math.max(d.getDate(), ...once);   // 31 Ocak → 28 Şubat → 31 Mart: kısa ay günü kaydırmaz
  return c.sure === "ay" ? new Date(d.getFullYear(), d.getMonth() + 1, Math.min(gun, new Date(d.getFullYear(), d.getMonth() + 2, 0).getDate()), 12).getTime() : new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7, 12).getTime(); }
/** {verilen, harcanan, kalan (çocukta duran), buAy (bu ay verilen), son, sonraki, kalanGun, zamani (verme günü geldi/geçti ya da hiç verilmedi)} */
function harclikDurumu(c, simdi) {
  simdi = simdi || Date.now(); const bu = ayAnahtar(simdi); let verilen = 0, harcanan = 0, buAy = 0, son = 0;
  for (const x of c.hareket || []) { if (x.tur === "harca") harcanan += x.tutar; else { verilen += x.tutar; if (ayAnahtar(x.z) === bu) buAy += x.tutar; if (x.z > son) son = x.z; } }
  const sonraki = son ? harclikSonraki(c, son) : 0, kg = sonraki ? Math.round((new Date(sonraki).setHours(0, 0, 0, 0) - new Date(simdi).setHours(0, 0, 0, 0)) / 864e5) : 0;
  return {verilen: kurus(verilen), harcanan: kurus(harcanan), kalan: kurus(verilen - harcanan), buAy: kurus(buAy), son, sonraki, kalanGun: kg, zamani: c.tutar > 0 && kg <= 0};
}
/** Harçlık verildi: zarfa yazılır; hesap verilirse o hesaptan "Çocuk › Harçlık" gideri de açılır (ikisi birbirine bağlıdır). */
function harclikVer(c, tutar, hesapId, z) {
  z = z || Date.now(); const h = {id: kimlik(), z, tutar: kurus(tutar), tur: "ver"};
  if (hesapId) { const k = D.kategoriler.find(x => x.id === "cocuk" && x.tur === "gider"), yedek = D.kategoriler.find(x => x.id === "diger") || D.kategoriler.find(x => x.tur === "gider");
    h.islem = islemEkle({t: "gider", tutar: h.tutar, kat: k ? k.id : yedek ? yedek.id : "diger", alt: k && k.alt.includes("Harçlık") ? "Harçlık" : "", hesap: hesapId, hedef: "", zaman: z, not: c.ad + " harçlık", isyeri: c.ad + " harçlık", kaynak: "elle", etiket: []}).id; }
  (c.hareket = c.hareket || []).push(h); kaydet(); return h;
}
function harclikHarca(c, tutar, not, z) { const h = Object.assign({id: kimlik(), z: z || Date.now(), tutar: kurus(tutar), tur: "harca"}, not ? {not: String(not).slice(0, 60)} : {}); (c.hareket = c.hareket || []).push(h); kaydet(); return h; }
/** Zarftaki bir hareketi siler; ona bağlı açılmış gider varsa o da "Son silinenler"e gider. */
function harclikSil(c, hid) { const h = (c.hareket || []).find(x => x.id === hid); if (!h) return false; c.hareket = c.hareket.filter(x => x !== h); const i = h.islem && D.islemler.find(x => x.id === h.islem); if (i) islemleriSil([i]); kaydet(); return true; }

// ---- borçların tamamı ----
/**
 * Bütün borçlar tek yerde: {kredi (ay sayısı belli sabit giderlerin kalan taksitleri), taksit (kartın ileri tarihli taksitleri),
 * kart (kartların bugünkü borcu; ileri taksitler hariç), kisi (kişilere borç), planli, plansiz, toplam, son (takvimli borçların bittiği ay), aylar}.
 */
function borcTablosu(simdi) {
  simdi = simdi || Date.now(); const kr = krediler(simdi), tk = taksitliler(simdi);
  const kredi = kurus(kr.reduce((t, x) => t + x.kalan, 0)), taksit = kurus(tk.reduce((t, x) => t + x.kalan, 0));
  const kart = kurus(D.hesaplar.filter(h => h.tur === "kart").reduce((t, h) => t + Math.max(0, -kartBakiyeBugun(h.id, simdi)), 0)), kisi = kurus(borcOzeti().borc);
  return {kredi, taksit, kart, kisi, planli: kurus(kredi + taksit), plansiz: kurus(kart + kisi), toplam: kurus(kredi + taksit + kart + kisi), son: [...tk.map(x => ayAnahtar(x.son)), ...kr.map(x => x.son)].sort().pop() || "", aylar: borcAylari(simdi)};
}
/** Takvimi olmayan borç ayda `aylik` ödenirse (bu aydan başlayarak) kaç ayda ve hangi ay biter: {ay, bitis}; aylık tutar yoksa null. Faiz hesaba katılmaz. */
function borcBitis(tutar, aylik, simdi) {
  const bu = ayAnahtar(simdi || Date.now()); if (!(tutar > 0.004)) return {ay: 0, bitis: bu}; if (!(aylik > 0)) return null;
  const ay = Math.ceil(kurus(tutar) / aylik - 1e-9); return ay > 1200 ? null : {ay, bitis: ayKaydir(bu, ay - 1)};
}
function borcCsv() {
  return csvYaz(["Kişi", "Yön", "Tarih", "Tutar", "Ödenen", "Kalan", "Vade", "Not"], D.borclar.slice().sort((a, b) => (+a.tarih || 0) - (+b.tarih || 0)).map(b => [b.kisi, b.yon === "verdim" ? "Alacağım" : "Borcum", gunYazi(b.tarih), csvSayi(b.tutar), csvSayi(b.tutar - borcKalan(b)), csvSayi(borcKalan(b)), b.vade ? gunYazi(b.vade) : "", b.not || ""]));
}
function planCsv(k, simdi) {
  return csvYaz(["Ad", "Tür", "Tutar", "Gün", "Kategori", "Hesap", "İlk ay", "Son ay", ayAdi(k) + " durumu", "Ödenen"], D.planlar.map(p => { const x = ayPlanlari(k, simdi).find(y => y.p === p);
    return [p.ad, p.tek ? "Tek seferlik" : (p.t === "gelir" ? "Sabit gelir" : "Sabit gider") + (planHer(p) > 1 ? " (" + HER_AD[planHer(p)].toLocaleLowerCase("tr") + ")" : ""), csvSayi(p.tutar), p.gun, kat(p.kat).ad, hesap(p.hesap).ad, p.bas, p.bitis || "", x ? (x.durum === "odendi" ? (p.t === "gelir" ? "geldi" : "ödendi") : x.durum === "gecikti" ? "gecikti" : "bekliyor") : p.aktif === false ? "durduruldu" : "bu ay yok", x && x.odeme ? csvSayi(x.odeme.tutar) : ""]; }));
}

// ---- kategori birleştirme ----
/** Kaynağın işlemleri, sabit ödemeleri, kuralları ve bütçesi hedefe geçer; kaynak silinir. {n, geri} ya da (tür farklıysa/yoksa) null. */
function katBirlestir(kaynakId, hedefId) {
  const k = D.kategoriler.find(x => x.id === kaynakId), h = D.kategoriler.find(x => x.id === hedefId); if (!k || !h || k === h || k.tur !== h.tur) return null;
  const ani = durumAni(["kategoriler", "butceler", "kurallar", "planlar"]), degisen = []; let n = 0;
  const tasi = i => { if (i.kat !== kaynakId) return 0; degisen.push(i); i.kat = hedefId; if (i.alt && !h.alt.includes(i.alt)) h.alt.push(i.alt); return 1; };
  for (const i of D.islemler) n += tasi(i); for (const x of D.silinen || []) tasi(x.i);
  for (const p of D.planlar) if (p.kat === kaynakId) { p.kat = hedefId; if (p.alt && !h.alt.includes(p.alt)) h.alt.push(p.alt); }
  for (const a of Object.keys(D.kurallar)) if (D.kurallar[a] && D.kurallar[a].kat === kaynakId) D.kurallar[a].kat = hedefId;
  if (D.butceler[kaynakId] > 0) D.butceler[hedefId] = kurus((D.butceler[hedefId] || 0) + D.butceler[kaynakId]); delete D.butceler[kaynakId];
  D.kategoriler = D.kategoriler.filter(x => x.id !== kaynakId); kaydet();
  return {n, geri: () => { ani(); for (const i of degisen) i.kat = kaynakId; kaydet(); }};
}

// ---- Excel / CSV'den içe aktarma ----
/** Metni tabloya çevirir: ayraç (; , sekme) kendiliğinden bulunur, tırnaklı hücreler ve "" kaçışı okunur. {ayrac, tablo} */
function csvCoz(metin) {
  const m = String(metin || "").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n"), bas = m.split("\n").slice(0, 8).join("\n").replace(/"[^"]*"/g, "");
  const say = c => bas.split(c).length - 1, ayrac = [";", "\t", ","].sort((a, b) => say(b) - say(a))[0], tablo = []; let r = [], h = "", t = false;
  for (let j = 0; j < m.length; j++) { const c = m[j];
    if (t) { if (c === '"') { if (m[j + 1] === '"') { h += '"'; j++; } else t = false; } else h += c; }
    else if (c === '"' && h === "") t = true; else if (c === ayrac) { r.push(h); h = ""; } else if (c === "\n") { r.push(h); h = ""; if (r.some(x => x.trim() !== "")) tablo.push(r); r = []; } else h += c; }
  r.push(h); if (r.some(x => x.trim() !== "")) tablo.push(r);
  return {ayrac, tablo};
}
/** "31.12.2026", "31/12/26 14:05", "2026-12-31" → ms (saat yoksa öğlen); okunamazsa NaN. Gün her zaman aydan önce okunur. */
function csvTarih(s) {
  s = String(s == null ? "" : s).trim(); let y, a, g, sa = 12, dk = 0, m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})(?:[ T,]+(\d{1,2}):(\d{2}))?/.exec(s);
  if (m) { g = +m[1]; a = +m[2]; y = +m[3]; if (y < 100) y += 2000; }
  else if ((m = /^(\d{4})[./-](\d{1,2})[./-](\d{1,2})(?:[ T,]+(\d{1,2}):(\d{2}))?/.exec(s))) { y = +m[1]; a = +m[2]; g = +m[3]; } else return NaN;
  if (m[4] != null) { sa = +m[4]; dk = +m[5]; }
  if (a < 1 || a > 12 || g < 1 || g > 31 || y < 1990 || y > 2100 || sa > 23 || dk > 59) return NaN;
  const d = new Date(y, a - 1, g, sa, dk); return d.getMonth() === a - 1 ? d.getTime() : NaN;
}
/** "1.234,56", "-45,90", "45,90-", "(45,90)", "1,234.56", "1250 TL" → işaretli sayı (kuruşa yuvarlı); okunamazsa NaN. */
function csvTutar(s) {
  s = String(s == null ? "" : s).replace(/[\s₺]|tl|try/gi, ""); if (!s) return NaN; let eksi = false;
  if (/^\(.+\)$/.test(s)) { eksi = true; s = s.slice(1, -1); }
  if (/^[-−]|[-−]$/.test(s)) { eksi = true; s = s.replace(/^[-−]|[-−]$/g, ""); } else s = s.replace(/^\+/, "");
  if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return NaN;
  const n = s.lastIndexOf("."), v = s.lastIndexOf(","), tek = c => s.split(c).length === 2 && !/^\d{1,3}[.,]\d{3}$/.test(s); let t;
  if (n >= 0 && v >= 0) t = n > v ? s.replace(/,/g, "") : s.replace(/\./g, "").replace(",", ".");
  else if (v >= 0) t = tek(",") ? s.replace(",", ".") : s.replace(/,/g, "");
  else t = n >= 0 && !tek(".") ? s.replace(/\./g, "") : s;
  const d = parseFloat(t); return Number.isFinite(d) ? (eksi ? -1 : 1) * Math.round(d * 100) / 100 : NaN;
}
const CSV_ALAN = {tarih: "Tarih", tutar: "Tutar", giren: "Giren (gelir)", cikan: "Çıkan (gider)", aciklama: "Açıklama / yer", not: "Not", tur: "Tür", kat: "Kategori", alt: "Alt kategori", hesap: "Hesap", hedef: "Hedef hesap"};
/** Sütunların ne olduğunu tahmin eder: başlık adlarından, başlık yoksa içerikten. {baslikVar, es: {tarih, tutar, …: sütun sırası ya da -1}} */
function csvEsle(tablo) {
  const es = {}; for (const a of Object.keys(CSV_ALAN)) es[a] = -1; if (!tablo.length) return {baslikVar: false, es};
  const ilk = tablo[0].map(aramaSade), baslikVar = !tablo[0].some(x => !isNaN(csvTarih(x))), bul = (re, haric) => ilk.findIndex((x, j) => re.test(x) && !(haric && haric.test(x)) && !Object.keys(es).some(a => es[a] === j));
  if (baslikVar) { es.hedef = bul(/hedef hesap|karsi hesap/); es.alt = bul(/alt kategori/); es.kat = bul(/^kategori/); es.tarih = bul(/tarih|date|zaman/); es.giren = bul(/giren|yatan|gelen|alacak/); es.cikan = bul(/cikan|cekilen|giden|borc/);
    es.tutar = bul(/tutar|miktar|amount/, /bakiye/); es.tur = bul(/^tur$|islem turu|islem tipi|^tip$/); es.aciklama = bul(/isyeri|aciklama|islem adi|detay|description/); es.not = bul(/^not$|^notlar$/); es.hesap = bul(/^hesap$|hesap adi/);
    if (es.aciklama < 0 && es.not >= 0) { es.aciklama = es.not; es.not = -1; } }
  else { const g = tablo.slice(0, 30), n = tablo[0].length, oran = (j, f) => g.filter(r => f(r[j])).length / g.length;
    for (let j = 0; j < n; j++) if (es.tarih < 0 && oran(j, x => !isNaN(csvTarih(x))) >= .8) es.tarih = j;
    for (let j = n - 1; j >= 0; j--) if (es.tutar < 0 && j !== es.tarih && oran(j, x => !isNaN(csvTutar(x)) && isNaN(csvTarih(x))) >= .8) es.tutar = j;
    let en = -1, boy = 0; for (let j = 0; j < n; j++) { if (j === es.tarih || j === es.tutar) continue; const b = g.reduce((t, r) => t + (isNaN(csvTutar(r[j])) ? String(r[j] || "").trim().length : 0), 0); if (b > boy) { boy = b; en = j; } } es.aciklama = en; }
  return {baslikVar, es};
}
/** Yer adından kategori: aynı adla yazılmış son işlem, yoksa sözcük listesi. Harita bir kez kurulur (binlerce satırda hız için). */
function sonKatHaritasi() { const m = new Map(); for (const i of D.islemler) { if (i.t === "transfer" || !i.kat) continue; const a = sade(i.isyeri || i.not || "").trim(); if (!a) continue; const o = m.get(a + "|" + i.t); if (!o || i.zaman > o.zaman) m.set(a + "|" + i.t, i); } return m; }
function katTahmin(ad, t, harita) {
  const o = harita && harita.get(sade(ad || "").trim() + "|" + t); if (o && D.kategoriler.some(k => k.id === o.kat && k.tur === t)) return {kat: o.kat, alt: o.alt || ""};
  const m = " " + String(ad || "").toLocaleLowerCase("tr") + " "; for (const [r, tur, id] of HIZLI_KELIME) if (tur === t && r.test(m) && D.kategoriler.some(k => k.id === id && k.tur === t)) return {kat: id, alt: ""};
  const y = t === "gelir" ? "digergelir" : "diger"; return {kat: (D.kategoriler.find(k => k.id === y) || D.kategoriler.find(k => k.tur === t) || {id: y}).id, alt: ""};
}
/**
 * Tablo satırlarını işleme çevirir (kaydetmez). ay: {baslikVar, es, hesap (adı eşleşmeyen satırların yazılacağı hesap), arti ("gider"|"gelir": hiç eksi tutar yoksa artılar ne sayılsın)}.
 * Her satır: {sira, hata} ya da {sira, zaman, t, tutar, not, kat, alt, hesap, hedef, cift (aynı gün, aynı tutar, aynı açıklama zaten kayıtlı)}.
 */
function csvSatirlar(tablo, ay) {
  const es = ay.es, v = (r, a) => es[a] >= 0 && r[es[a]] != null ? String(r[es[a]]).trim() : "", govde = tablo.slice(ay.baslikVar ? 1 : 0), cik = [], var_ = new Map(), harita = sonKatHaritasi();
  for (const i of D.islemler) { const a = gunAnahtar(i.zaman) + "|" + i.t + "|" + Math.round(i.tutar * 100); if (!var_.has(a)) var_.set(a, []); var_.get(a).push(aramaSade(i.isyeri || i.not || "")); }
  const hesapBul = ad => { const a = aramaSade(ad); return a ? (D.hesaplar.find(h => aramaSade(h.ad) === a) || {}).id || "" : ""; };
  const eksiVar = es.tutar >= 0 && govde.some(r => csvTutar(v(r, "tutar")) < 0);
  govde.forEach((r, j) => { const o = {sira: j + (ay.baslikVar ? 2 : 1)}; cik.push(o);
    const z = csvTarih(v(r, "tarih")); if (isNaN(z)) { o.hata = "tarih okunamadı"; return; }
    let tutar = es.tutar >= 0 ? csvTutar(v(r, "tutar")) : NaN, isaret = 0;
    if (isNaN(tutar) || tutar === 0) { const g = Math.abs(csvTutar(v(r, "giren"))), c = Math.abs(csvTutar(v(r, "cikan"))); if (g > 0 && !(c > 0)) { tutar = g; isaret = 1; } else if (c > 0 && !(g > 0)) { tutar = c; isaret = -1; } }
    else if (tutar < 0) { tutar = -tutar; isaret = -1; } else if (eksiVar) isaret = 1;
    if (!(tutar > 0) || tutar > 1e8) { o.hata = "tutar okunamadı"; return; }
    const tm = aramaSade(v(r, "tur")), t = /transfer|virman/.test(tm) ? "transfer" : /gelir|giris|alacak/.test(tm) ? "gelir" : /gider|cikis|harcama|borc/.test(tm) ? "gider" : isaret < 0 ? "gider" : isaret > 0 ? "gelir" : ay.arti === "gelir" ? "gelir" : "gider";
    const not = (v(r, "aciklama") || v(r, "not")).replace(/\s+/g, " ").slice(0, 80), hs = hesapBul(v(r, "hesap")) || ay.hesap; let hedef = "", k = {kat: "", alt: ""};
    if (t === "transfer") { hedef = hesapBul(v(r, "hedef")); if (!hedef || hedef === hs) { o.hata = "transferin hedef hesabı bulunamadı"; return; } }
    else { const kn = aramaSade(v(r, "kat")), kk = kn && D.kategoriler.find(x => x.tur === t && aramaSade(x.ad) === kn); if (kk) { const al = v(r, "alt"); k = {kat: kk.id, alt: kk.alt.includes(al) ? al : ""}; } else k = katTahmin(not, t, harita); }
    const es2 = var_.get(gunAnahtar(z) + "|" + t + "|" + Math.round(tutar * 100)), an = aramaSade(not);
    Object.assign(o, {zaman: z, t, tutar, not, kat: k.kat, alt: k.alt, hesap: hs, hedef, cift: !!es2 && (!an || es2.some(x => !x || x === an))});
  });
  return cik;
}
/** Okunan satırları deftere yazar; dönen {n, ic}: ic bu aktarımın kimliği (geri almak için: csvGeriAl). Çift görünenler ciftDahil değilse atlanır. */
function csvIceAktar(satirlar, ciftDahil) {
  const ic = kimlik(); let n = 0;
  for (const o of satirlar) { if (o.hata || (o.cift && !ciftDahil)) continue; D.islemler.push({id: kimlik(), t: o.t, tutar: o.tutar, kat: o.kat, alt: o.alt, hesap: o.hesap, hedef: o.hedef, zaman: o.zaman, not: o.not, isyeri: o.not, kaynak: "csv", ic, etiket: []}); n++; }
  if (n) kaydet(); return {n, ic};
}
function csvGeriAl(ic) { const n = D.islemler.length; D.islemler = D.islemler.filter(i => i.ic !== ic); kaydet(); return n - D.islemler.length; }

// ---- ay kapanışı ----
/** Bir ayın kapanış özeti; ayda hiç işlem yoksa null. Bütçe sonucu, üç ayın ortalamasına göre durum, ödenmeyen sabitler, kumbaraya eklenen. */
function ayKapanisi(k, simdi) {
  simdi = simdi || Date.now(); const il = ayIslemleri(k); if (!il.length) return null;
  const o = ayOzeti(k), g = il.filter(i => i.t === "gider" && tlMi(i)), bt = butceDurumu(k).map(b => ({id: b.id, limit: b.limit, harcanan: b.harcanan, kalan: kurus(b.limit - b.harcanan)}));
  const pl = ayPlanlari(k, simdi).filter(x => x.p.t === "gider"), guncel = k === ayAnahtar(simdi);
  const gunS = guncel ? new Date(simdi).getDate() : 31, gecenYil = kurus(ayIslemleri(ayKaydir(k, -12)).reduce((t, i) => t + (i.t === "gider" && tlMi(i) && new Date(i.zaman).getDate() <= gunS ? i.tutar : 0), 0));
  return {ay: k, guncel, o, gecenYil, zam: zamDurumlari(simdi).filter(z => z.tur !== "bekle" && z.kesin === k), tasarruf: o.gelir > 0 ? Math.round(o.net / o.gelir * 100) : null, ng: nereyeGitti(k, simdi), butce: bt, asan: bt.filter(b => b.kalan < -0.004),
    enBuyuk: g.slice().sort((a, b) => b.tutar - a.tutar)[0] || null, yer: isyeriDokumu(il, 3), odenen: pl.filter(x => x.odeme).length, odenmeyen: pl.filter(x => !x.odeme).map(x => ({ad: x.p.ad, tutar: x.tutar})),
    hedef: kurus(D.hedefler.reduce((t, h) => t + (h.hareket || []).reduce((a, x) => a + (ayAnahtar(x.z) === k && x.not !== "başlangıç" ? x.tutar : 0), 0), 0)), adet: g.length, gunluk: o.gider / (guncel ? new Date(simdi).getDate() : aydakiGun(k))};
}
/** Bir yılın özeti; o yıl işlem yoksa null. Günlük ortalama ilk kayıttan yıl sonuna (içinde bulunulan yılda bugüne) kadardır. */
function yilOzeti(y, simdi) {
  simdi = simdi || Date.now(); y = +y; const il = yilIslemleri(y).filter(i => i.zaman <= simdi && i.t !== "transfer" && tlMi(i)); if (!il.length) return null;
  const g = il.filter(i => i.t === "gider"), top = l => kurus(l.reduce((t, i) => t + i.tutar, 0)), gelir = top(il.filter(i => i.t === "gelir")), gider = top(g), guncel = new Date(simdi).getFullYear() === y;
  const ilk = Math.min(...il.map(i => i.zaman)), I = new Date(ilk), B = guncel ? new Date(simdi) : new Date(y, 11, 31), gun = Math.round((new Date(B.getFullYear(), B.getMonth(), B.getDate()) - new Date(I.getFullYear(), I.getMonth(), I.getDate())) / 864e5) + 1;
  const ay = {}, hg = [0, 0, 0, 0, 0, 0, 0]; for (const i of g) { const k = ayAnahtar(i.zaman); ay[k] = (ay[k] || 0) + i.tutar; hg[new Date(i.zaman).getDay()] += i.tutar; }
  const s = Object.keys(ay).sort((a, b) => ay[b] - ay[a]), kk = yillikKarsilastir(y, simdi), hn = hg.indexOf(Math.max(...hg));
  return {yil: y, guncel, gelir, gider, net: kurus(gelir - gider), tasarruf: gelir > 0 ? Math.round((gelir - gider) / gelir * 100) : null, adet: g.length, gunluk: gider / gun, ilkAy: ayAnahtar(ilk), eksik: I.getMonth() > 0,
    enCok: s.length > 1 ? {ay: s[0], tutar: kurus(ay[s[0]])} : null, enAz: s.length > 2 ? {ay: s[s.length - 1], tutar: kurus(ay[s[s.length - 1]])} : null, haftaGun: g.length >= 20 ? hn : null,
    enBuyuk: g.slice().sort((a, b) => b.tutar - a.tutar)[0] || null, yer: isyeriDokumu(il, 5), kat: kategoriDokumu(il, "gider").slice(0, 6).map(x => ({id: x.id, tutar: x.tutar, oran: gider ? Math.round(x.tutar / gider * 100) : 0})),
    fark: kk.varOnceki && kk.toplamOnceki > 0 ? Math.round((kk.toplamBu / kk.toplamOnceki - 1) * 100) : null};
}
/**
 * Yıl, önceki yılla yan yana: {gelir, gider, net: {bu, once}, artan, azalan: [{id, bu, once, fark}] (en çok 3), yarim (süren yıl: aynı güne kadar), onceEksik (önceki yılın kaydı sonradan başlıyorsa ilk ayı)}.
 * Önceki yılda kayıt yoksa null.
 */
function yilKarsi(y, simdi) {
  simdi = simdi || Date.now(); y = +y; const kk = yillikKarsilastir(y, simdi), d = new Date(simdi), yarim = d.getFullYear() === y;
  const sinir = yil => yarim ? new Date(yil, d.getMonth(), Math.min(d.getDate(), new Date(yil, d.getMonth() + 1, 0).getDate()), 23, 59, 59).getTime() : new Date(yil, 11, 31, 23, 59, 59).getTime();
  const gelir = yil => kurus(D.islemler.reduce((t, i) => t + (i.t === "gelir" && tlMi(i) && new Date(i.zaman).getFullYear() === yil && i.zaman <= sinir(yil) ? i.tutar : 0), 0)), g1 = gelir(y), g0 = gelir(y - 1);
  if (!kk.varOnceki && !g0) return null; const ilk = D.islemler.reduce((a, i) => i.zaman < a ? i.zaman : a, simdi), I = new Date(ilk);
  const l = Object.keys(kk.kat).map(id => ({id, bu: kurus(kk.kat[id].bu), once: kurus(kk.kat[id].onceki), fark: kurus(kk.kat[id].bu - kk.kat[id].onceki)}));
  return {gelir: {bu: g1, once: g0}, gider: {bu: kurus(kk.toplamBu), once: kurus(kk.toplamOnceki)}, net: {bu: kurus(g1 - kk.toplamBu), once: kurus(g0 - kk.toplamOnceki)}, yarim, onceEksik: I.getFullYear() === y - 1 && (I.getMonth() > 0 || I.getDate() > 7) ? ayAnahtar(ilk) : "",
    artan: l.filter(x => x.fark >= 1).sort((a, b) => b.fark - a.fark).slice(0, 3), azalan: l.filter(x => x.fark <= -1).sort((a, b) => a.fark - b.fark).slice(0, 3)};
}
/** İki yılın aynı ayları yan yana: [{ay, bu, once, fark}]. İçinde bulunulan ay, geçen yılın aynı gününe kadar karşılaştırılır; gelecek aylar yoktur. */
function yilAyAy(y, simdi) {
  simdi = simdi || Date.now(); const bu = ayAnahtar(simdi), gun = new Date(simdi).getDate(), r = [];
  const top = (k, g) => kurus(ayIslemleri(k).reduce((t, i) => t + (i.t === "gider" && tlMi(i) && new Date(i.zaman).getDate() <= g ? i.tutar : 0), 0));
  for (let m = 1; m <= 12; m++) { const ay = y + "-" + String(m).padStart(2, "0"); if (ay > bu) break; const g = ay === bu ? gun : 31, a = top(ay, g), o = top(ayKaydir(ay, -12), g); if (a || o) r.push({ay, bu: a, once: o, fark: kurus(a - o), yarim: ay === bu}); }
  return r;
}
/** Yılın tablosu (Excel): satırlar kategoriler, sütunlar aylar, sonda yıl toplamı; altta gider, gelir ve net. */
function yilCsv(y, simdi) {
  const il = yilGerceklesen(y, simdi).filter(i => tlMi(i) && i.t !== "transfer"), m = new Map(), bos = () => new Array(12).fill(0), gd = bos(), gl = bos();
  for (const i of il) { const a = i.t + "|" + i.kat, j = new Date(i.zaman).getMonth(); if (!m.has(a)) m.set(a, {t: i.t, id: i.kat, v: bos()}); m.get(a).v[j] += i.tutar; (i.t === "gider" ? gd : gl)[j] += i.tutar; }
  const top = v => v.reduce((t, x) => t + x, 0), sat = (ad, tur, v) => [ad, tur, ...v.map(csvSayi), csvSayi(top(v))], l = [...m.values()].sort((a, b) => (a.t === "gelir") - (b.t === "gelir") || top(b.v) - top(a.v));
  return csvYaz(["Kategori", "Tür", ...AYLAR, String(y)], l.map(x => sat(kat(x.id).ad, x.t === "gelir" ? "Gelir" : "Gider", x.v)).concat([sat("Toplam gider", "Gider", gd), sat("Toplam gelir", "Gelir", gl), sat("Net", "", gl.map((g, j) => g - gd[j]))]));
}
/**
 * Yılın şimdiden belli yükü: sabit giderler, kartla alınmış taksitler ve sabit gelirler ay ay (içinde bulunulan yılda yalnız kalan aylar; ödenmiş olan girmez).
 * {yil, aylar: [{ay, sabit, taksit, gelir}], sabit, taksit, gelir, biten: [{ad, ay}] (o yıl son taksiti ödenenler)}
 */
function yilYuku(y, simdi) {
  simdi = simdi || Date.now(); const bu = ayAnahtar(simdi), aylar = [], tk = {}; for (const x of taksitAylari(simdi)) tk[x.ay] = x.tutar;
  for (let m = 1; m <= 12; m++) { const ay = y + "-" + String(m).padStart(2, "0"); if (ay < bu) continue; let sabit = 0, gelir = 0;
    for (const x of ayPlanlari(ay, simdi)) if (!x.odeme && !(x.p.tek && (x.p.bas > bu ? x.p.bas : bu) !== ay)) {      // tek seferlik borç ödenene kadar her ay açık görünür: yalnız kendi ayında sayılır
      if (x.p.t === "gelir") gelir += x.tutar; else sabit += x.tutar; }
    aylar.push({ay, sabit: kurus(sabit), taksit: kurus(tk[ay] || 0), gelir: kurus(gelir)}); }
  const top = a => kurus(aylar.reduce((t, x) => t + x[a], 0)), icinde = a => a.slice(0, 4) === String(y);
  return {yil: +y, aylar, sabit: top("sabit"), taksit: top("taksit"), gelir: top("gelir"),
    biten: krediler(simdi).filter(x => icinde(x.son)).map(x => ({ad: x.p.ad, ay: x.son})).concat(taksitliler(simdi).filter(x => icinde(ayAnahtar(x.son))).map(x => ({ad: x.ad, ay: ayAnahtar(x.son)}))).sort((a, b) => a.ay < b.ay ? -1 : 1)};
}
/** Seyrek ödemeler (2 ayda bir … yılda bir) için ayda ayrılması gereken pay. */
const seyrekPay = () => { const l = D.planlar.filter(p => p.t === "gider" && p.aktif !== false && planHer(p) > 1 && !(p.bitis && p.bitis < ayAnahtar(Date.now()))); return {adet: l.length, aylik: kurus(l.reduce((t, p) => t + p.tutar / p.her, 0))}; };
/** Yıl özetinin düz yazısı. Hesap bakiyesi girmez. */
function yilMetni(y, simdi) {
  const r = yilOzeti(y, simdi); if (!r) return ""; const s = [`${y} özeti${r.eksik ? ` (${AYLAR[+r.ilkAy.slice(5) - 1]} ayından itibaren)` : ""} — Tatlı Cüzdan`, `Gelir ${para(r.gelir)} · gider ${para(r.gider)} · net ${r.net < 0 ? "−" : "+"}${para(Math.abs(r.net))}`];
  if (r.kat.length) s.push("Nereye gitti: " + r.kat.map(x => `${kat(x.id).ad} ${kisa(x.tutar)} (%${x.oran})`).join(", ") + "."); if (r.enCok) s.push(`En çok harcanan ay: ${AYLAR[+r.enCok.ay.slice(5) - 1]}, ${para(r.enCok.tutar)}.`);
  if (r.fark != null) s.push(`Gider geçen yılın ${r.guncel ? "aynı dönemine" : "tamamına"} göre %${Math.abs(r.fark)} ${r.fark >= 0 ? "fazla" : "az"}.`);
  const kr = yilKarsi(y, simdi), ad = l => l.map(x => `${kat(x.id).ad} ${kisa(Math.abs(x.fark))}`).join(", "); if (kr && kr.artan.length) s.push(`${y - 1} yılına göre en çok artan: ${ad(kr.artan)}.`); if (kr && kr.azalan.length) s.push(`En çok azalan: ${ad(kr.azalan)}.`); return s.join("\n");
}
/** Ayın hiç harcama yapılmayan günleri: {gun, sayi, enUzun, seri (bugün dahil süren)}. Sabit ödemeler ve ileri tarihli taksitler harcama sayılmaz; kayıt başlamadan önceki günler sayılmaz. */
function harcamasizGunler(k, simdi) {
  simdi = simdi || Date.now(); const bu = ayAnahtar(simdi); if (k > bu || !D.islemler.length) return null;
  const ilk = D.islemler.reduce((a, i) => i.zaman < a ? i.zaman : a, simdi), ilkAy = ayAnahtar(ilk); if (k < ilkAy) return null;
  const bas = k === ilkAy ? new Date(ilk).getDate() : 1, son = k === bu ? new Date(simdi).getDate() : aydakiGun(k), dolu = new Set(ayIslemleri(k).filter(i => i.t === "gider" && !i.planId && !(i.taksit && i.taksit.sira > 1)).map(i => new Date(i.zaman).getDate()));
  let sayi = 0, enUzun = 0, seri = 0; for (let g = bas; g <= son; g++) { if (dolu.has(g)) seri = 0; else { sayi++; seri++; enUzun = Math.max(enUzun, seri); } } return {gun: son - bas + 1, sayi, enUzun, seri};
}
/** Kapanışın düz yazısı (kopyalayıp göndermek için). Hesap bakiyesi ve tek tek işlemler girmez. */
function kapanisMetni(k, simdi) {
  const r = ayKapanisi(k, simdi); if (!r) return ""; const s = [`${ayAdi(k)} ${r.guncel ? "durumu" : "kapanışı"} — Tatlı Cüzdan`, `Gelir ${para(r.o.gelir)} · gider ${para(r.o.gider)} · net ${r.o.net < 0 ? "−" : "+"}${para(Math.abs(r.o.net))}` + (r.tasarruf != null ? ` · tasarruf %${r.tasarruf}` : "")];
  if (r.ng.toplam.ort != null) s.push(`Önceki ${r.ng.aySay} ayın ortalaması ${para(r.ng.toplam.ort)}; bu ay ${Math.abs(r.ng.toplam.fark) < 0.005 ? "aynı" : para(Math.abs(r.ng.toplam.fark)) + (r.ng.toplam.fark > 0 ? " fazla" : " az")}.`);
  if (r.ng.l.length) s.push("Nereye gitti: " + r.ng.l.slice(0, 5).map(x => `${kat(x.id).ad} ${kisa(x.bu)}`).join(", ") + ".");
  if (r.butce.length) s.push(r.asan.length ? "Aşılan bütçe: " + r.asan.map(b => `${b.id === "_toplam" ? "toplam" : kat(b.id).ad} (${kisa(-b.kalan)})`).join(", ") + "." : "Bütün bütçelerin içinde kalındı.");
  if (r.odenmeyen.length) s.push("Ödenmeyen sabitler: " + r.odenmeyen.map(x => `${x.ad} ${kisa(x.tutar)}`).join(", ") + ".");
  if (r.gecenYil) s.push(`${ayAdi(ayKaydir(k, -12))} gideri ${r.guncel ? "aynı güne kadar " : ""}${para(r.gecenYil)}; bu ay ${r.o.gider >= r.gecenYil ? "%" + yuzdeFark(r.gecenYil, r.o.gider) + " fazla" : "%" + -yuzdeFark(r.gecenYil, r.o.gider) + " az"}.`);
  if (r.zam.length) s.push("Artan sabitler: " + r.zam.map(z => `${z.s.ad} ${kisa(z.eski)} → ${kisa(z.yeni)}`).join(", ") + ".");
  if (r.hedef) s.push(`Kumbaraya ${r.hedef > 0 ? "eklenen" : "kumbaradan alınan"}: ${para(Math.abs(r.hedef))}.`);
  return s.join("\n");
}
