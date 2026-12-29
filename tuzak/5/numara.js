"use strict";
/* Telefon numarası denetimi ve mesajdaki işaretli yerler. Sayfaya dokunmaz, istek atmaz; bilgisayarda sınanır (sinama/arac.js). */
/** Sabit hat alan kodları (Türkiye numaralandırma planı). */
const ALAN_KOD = { 322: "Adana", 416: "Adıyaman", 272: "Afyonkarahisar", 472: "Ağrı", 382: "Aksaray", 358: "Amasya", 312: "Ankara", 242: "Antalya", 478: "Ardahan", 466: "Artvin", 256: "Aydın", 266: "Balıkesir", 378: "Bartın", 488: "Batman", 458: "Bayburt", 228: "Bilecik", 426: "Bingöl", 434: "Bitlis", 374: "Bolu", 248: "Burdur", 224: "Bursa", 286: "Çanakkale", 376: "Çankırı", 364: "Çorum", 258: "Denizli", 412: "Diyarbakır", 380: "Düzce", 284: "Edirne", 424: "Elazığ", 446: "Erzincan", 442: "Erzurum", 222: "Eskişehir", 342: "Gaziantep", 454: "Giresun", 456: "Gümüşhane", 438: "Hakkâri", 326: "Hatay", 476: "Iğdır", 246: "Isparta", 212: "İstanbul (Avrupa)", 216: "İstanbul (Anadolu)", 232: "İzmir", 344: "Kahramanmaraş", 370: "Karabük", 338: "Karaman", 474: "Kars", 366: "Kastamonu", 352: "Kayseri", 318: "Kırıkkale", 288: "Kırklareli", 386: "Kırşehir", 348: "Kilis", 262: "Kocaeli", 332: "Konya", 274: "Kütahya", 422: "Malatya", 236: "Manisa", 482: "Mardin", 324: "Mersin", 252: "Muğla", 436: "Muş", 384: "Nevşehir", 388: "Niğde", 452: "Ordu", 328: "Osmaniye", 464: "Rize", 264: "Sakarya", 362: "Samsun", 484: "Siirt", 368: "Sinop", 346: "Sivas", 414: "Şanlıurfa", 486: "Şırnak", 282: "Tekirdağ", 356: "Tokat", 462: "Trabzon", 428: "Tunceli", 276: "Uşak", 432: "Van", 226: "Yalova", 354: "Yozgat", 372: "Zonguldak", 392: "Kuzey Kıbrıs" };
/** Ülke kodları (ITU). Listede olmayana ad uydurulmaz. */
const ULKE_KOD = { 1: "ABD, Kanada ya da Karayipler", 7: "Rusya ya da Kazakistan", 20: "Mısır", 27: "Güney Afrika", 30: "Yunanistan", 31: "Hollanda", 32: "Belçika", 33: "Fransa", 34: "İspanya", 36: "Macaristan", 39: "İtalya", 40: "Romanya", 41: "İsviçre", 43: "Avusturya", 44: "İngiltere", 45: "Danimarka", 46: "İsveç", 47: "Norveç", 48: "Polonya", 49: "Almanya", 52: "Meksika", 53: "Küba", 55: "Brezilya", 60: "Malezya", 61: "Avustralya", 62: "Endonezya", 63: "Filipinler", 66: "Tayland", 81: "Japonya", 82: "Güney Kore", 84: "Vietnam", 86: "Çin", 91: "Hindistan", 92: "Pakistan", 93: "Afganistan", 94: "Sri Lanka", 95: "Myanmar", 98: "İran", 212: "Fas", 213: "Cezayir", 216: "Tunus", 218: "Libya", 222: "Moritanya", 224: "Gine", 225: "Fildişi Sahili", 232: "Sierra Leone", 234: "Nijerya", 235: "Çad", 237: "Kamerun", 243: "Kongo DC", 251: "Etiyopya", 252: "Somali", 254: "Kenya", 257: "Burundi", 261: "Madagaskar", 265: "Malavi", 269: "Komorlar", 351: "Portekiz", 352: "Lüksemburg", 353: "İrlanda", 355: "Arnavutluk", 357: "Kıbrıs", 358: "Finlandiya", 359: "Bulgaristan", 370: "Litvanya", 371: "Letonya", 372: "Estonya", 373: "Moldova", 375: "Belarus", 380: "Ukrayna", 381: "Sırbistan", 383: "Kosova", 385: "Hırvatistan", 387: "Bosna Hersek", 389: "Kuzey Makedonya", 420: "Çekya", 421: "Slovakya", 675: "Papua Yeni Gine", 855: "Kamboçya", 856: "Laos", 880: "Bangladeş", 881: "uydu telefonu", 882: "uydu ve uluslararası ağ", 883: "uydu ve uluslararası ağ", 960: "Maldivler", 961: "Lübnan", 962: "Ürdün", 963: "Suriye", 964: "Irak", 965: "Kuveyt", 966: "Suudi Arabistan", 967: "Yemen", 968: "Umman", 970: "Filistin", 971: "Birleşik Arap Emirlikleri", 972: "İsrail", 973: "Bahreyn", 974: "Katar", 992: "Tacikistan", 993: "Türkmenistan", 994: "Azerbaycan", 995: "Gürcistan", 996: "Kırgızistan", 998: "Özbekistan" };
const TAKLIT = "Ekranda görünen numara taklit edilebilir; arayanın gerçekten o numara olduğunu göstermez.";
/** Yazılan numara → {d: "bos" | "kirmizi" | "sari" | "gri", tur, bas, alt, yaz}. Hiçbir sonuç "güvenli" demez. */
function numaraBak(s) {
  const ham = String(s || "").trim(), y = (d, tur, bas, alt, yaz) => ({ d, tur, bas, alt, yaz: yaz || ham }); if (!/\d/.test(ham)) return { d: "bos" };
  if (/[*#]/.test(ham)) return y("kirmizi", "ayar", "Telefon ayarını değiştiren kod", "* ve # içeren kodlar aramalarını başkasına yönlendirebilir. Biri “bunu çevir” dediyse çevirme.");
  let n = ham.replace(/[^\d+]/g, ""), dis = ""; if (n[0] === "+") dis = n.slice(1).replace(/\D/g, ""); else if (n.startsWith("00")) dis = n.slice(2); n = n.replace(/\D/g, "");
  if (!dis && /^90\d{10}$/.test(n)) dis = n;
  if (dis && !dis.startsWith("90")) {
    if (dis.length < 7 || dis.length > 15) return y("sari", "bozuk", "Eksik ya da yanlış numara", "Uluslararası numara 7 ile 15 rakam arasında olur.");
    const k = [3, 2, 1].map(i => dis.slice(0, i)).find(x => ULKE_KOD[x]); return y("sari", "yabanci", "Yurt dışı numarası" + (k ? ": " + ULKE_KOD[k] : ""), "Tanımadığın yurt dışı numarasını geri arama: tek çaldırıp kapatanlar pahalı aramadan kazanır. WhatsApp'tan yabancı numarayla yazan “iş” ve “yatırım” teklifleri de çoğu zaman tuzaktır.", "+" + dis);
  }
  if (dis) n = "0" + dis.slice(2); if (/^[2-5]\d{9}$/.test(n) || /^[89](00|50|88|98)\d{7}$/.test(n)) n = "0" + n;
  const yaz = /^0\d{10}$/.test(n) ? n.replace(/^(\d{4})(\d{3})(\d\d)(\d\d)$/, "$1 $2 $3 $4") : /^444\d{4}$/.test(n) ? n.replace(/^(444)(\d)(\d{3})$/, "$1 $2 $3") : n;
  if (n === "112") return y("gri", "acil", "Acil çağrı numarası", "Polis, jandarma, ambulans, itfaiye ve sahil güvenlik için tek numara. 112 seni arayıp para, altın ya da bilgi istemez.", yaz);
  if (/^(155|156|110|158|177)$/.test(n)) return y("gri", "acil", "Eski acil numarası", "Acil çağrılar 112'de birleşti. Bu numaradan seni arayan biri para ya da bilgi istiyorsa dolandırıcıdır, kapat.", yaz);
  if (/^\d{3,5}$/.test(n)) return y("sari", "kisa", "Kısa numara", "SMS ve danışma hatları kullanır. Bu numaraya mesaj atmak ücretli abonelik başlatabilir; gelen mesajın gerçekten o kurumdan olduğunu da göstermez.", yaz);
  if (/^444\d{4}$/.test(n)) return y("gri", "kurum", "444'lü şirket hattı", "Şirketlerin çağrı merkezi numarası. " + TAKLIT + " Kapat, numarayı kurumun kendi sitesinden bulup sen ara.", yaz);
  if (!/^0\d{10}$/.test(n)) return y("sari", "bozuk", "Eksik ya da yanlış numara", "Türkiye'de numara, başındaki 0 ile birlikte 11 rakamdır. Burada " + n.length + " rakam var.", yaz);
  const a = n.slice(1, 4);
  if (/^(900|888|898)$/.test(a)) return y("kirmizi", "pahali", "Pahalı ücretli hat", "Bu tür numaraların dakikası çok pahalı olabilir. Geri arama.", yaz);
  if (a === "850") return y("sari", "850", "0850'li internet hattı", "Şirketler de kullanır, dolandırıcılar da: kısa sürede alınabilir, bir şehre bağlı değildir. " + TAKLIT + " İşlem istiyorsa kapat, kurumu kendin ara.", yaz);
  if (a === "800") return y("gri", "800", "Ücretsiz danışma hattı", "Aramak ücretsizdir. " + TAKLIT, yaz);
  if (a[0] === "5") return y("sari", "cep", "Cep telefonu", "Bir kişinin hattı. Kurye, usta gibi kişiler böyle arar; banka, savcı, polis ya da e-Devlet adına cepten arayıp para, kod ya da şifre isteyen dolandırıcıdır.", yaz);
  if (ALAN_KOD[a]) return y("gri", "sabit", ALAN_KOD[a] + " sabit hattı", TAKLIT + " Kurum olduğunu söylüyorsa kapat, kurumun kendi sitesindeki numarayı ara.", yaz);
  return y("sari", "bilinmeyen", "Tanımadığım numara türü", "“0" + a + "” bildiğim bir alan kodu değil. Geri aramadan önce bir yakınına sor.", yaz);
}
/** Mesajın içindeki telefon numaraları (en çok 5). IBAN ve uzun sayıların içinden parça almaz. */
function numaralar(m) {
  const l = [], s = String(m || "").replace(/\bTR ?\d{2}(?: ?\d){10,24}/gi, " "), r = /(^|[^\d.,\/])((?:\+|00)\d{1,3}[ ()\-]{0,2}(?:\d[ ()\-]{0,2}){6,12}\d|\(?0 ?\(?[2-9]\d{2}\)?[ \-.]?\d{3}[ \-.]?\d{2}[ \-.]?\d{2}|444[ \-]?\d[ \-]?\d{3}|5\d{2}[ \-]?\d{3}[ \-]?\d{2}[ \-]?\d{2})(?![\d])/g; let x;
  while ((x = r.exec(s)) && l.length < 5) { const y = numaraBak(x[2]); if (y.d !== "bos" && y.tur !== "bozuk" && !l.some(z => z.yaz === y.yaz)) l.push(y); } return l;
}
/** Mesajın içindeki IBAN'lar. */
const ibanlar = m => Array.from(new Set((String(m || "").match(/\bTR ?\d{2}(?: ?\d){22}(?! ?\d)/gi) || []).map(x => x.replace(/\s/g, "").toUpperCase()))).slice(0, 5).map(ibanBak);

/** Mesajı parçalara böler: [[yazı, işaretin adı ya da "", ağırlık]]. İşaretler denetle.js'in kalıplarının tuttuğu yerlerdir. */
function isaretle(metin, m) {
  metin = String(metin || ""); let s = "", yer = []; const ekle = (c, i) => { if (/[ \t]/.test(c) && /[ \t]$/.test(s)) return; s += c; yer.push(i); };
  const bag = []; let x; const b = new RegExp(BAG.source, "gi"); while ((x = b.exec(metin))) { bag.push([x.index, x.index + x[0].length]); if (!x[0]) b.lastIndex++; }
  for (let i = 0, k = 0; i < metin.length; i++) { while (k < bag.length && bag[k][1] <= i) k++; if (k < bag.length && i >= bag[k][0]) { if (i === bag[k][0]) ekle(" ", i); continue; } if (/[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff\u00ad]/.test(metin[i])) continue; for (const c of duzHarf(metin[i])) ekle(c, i); }
  const d = new Array(metin.length).fill(0), ad = {};
  for (const k of m) { const t = ISARET.find(z => z[0] === k.kod); if (!t) continue; const y = t[4].exec(s); if (!y || !y[0]) continue; let p = yer[y.index]; const q = yer[Math.min(yer.length, y.index + y[0].length) - 1]; while (p > 0 && /[\d.,]/.test(metin[p - 1]) && /\d/.test(metin[p])) p--; for (let i = p; i <= q; i++) if (d[i] < k.g) { d[i] = k.g; ad[i] = k.ad; } }
  const l = []; for (let i = 0; i < metin.length; i++) { const a = d[i] ? ad[i] : "", son = l[l.length - 1]; if (son && son[1] === a) son[0] += metin[i]; else l.push([metin[i], a, d[i]]); } return l;
}
/** Adresin okunuşu: [önce gelen, asıl site, sonrası]. Asıl site, adı satın alınan parçadır. */
function adresBol(x) { const t = x.konak, k = okunur(x.kok), i = t.lastIndexOf(k); return i < 0 ? ["", t, ""] : [t.slice(0, i), k, t.slice(i + k.length)]; }
if (typeof module !== "undefined") module.exports = { numaraBak, numaralar, ibanlar, isaretle, adresBol };
