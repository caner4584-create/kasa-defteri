"use strict";
/* IBAN ve QR içeriği. Sayfaya dokunmaz, istek atmaz; bilgisayarda sınanır (sinama/kod.js). */

// ---- IBAN -----------------------------------------------------------------------------------------------------------------------
/** Kaynak: TCMB "FAST Sistemi Katılımcı Listesi (2026)" (tcmb.gov.tr), Aralık 2026. Yalnız o listede görülenler; listede olmayan kod için ad uydurulmaz. */
const BANKA = { 10: "Ziraat Bankası", 12: "Halkbank", 15: "VakıfBank", 32: "TEB", 46: "Akbank", 59: "Şekerbank", 60: "Türk Ticaret Bankası", 62: "Garanti BBVA", 64: "İş Bankası", 67: "Yapı Kredi", 99: "ING", 103: "Fibabanka", 109: "ICBC Turkey", 111: "QNB", 123: "HSBC", 124: "Alternatif Bank", 125: "Burgan Bank", 134: "DenizBank", 135: "Anadolubank", 143: "Aktif Yatırım Bankası", 146: "Odea Bank", 152: "Destek Yatırım Bankası", 153: "Misyon Yatırım Bankası", 154: "Tera Yatırım Bankası", 157: "Enpara Bank", 158: "Colendi Bank", 159: "Fups Bank", 160: "Ziraat Dinamik Banka", 161: "Aytemiz Yatırım Bankası", 203: "Albaraka Türk", 205: "Kuveyt Türk", 206: "Türkiye Finans", 209: "Ziraat Katılım", 210: "Vakıf Katılım", 211: "Emlak Katılım", 212: "Hayat Finans", 213: "T.O.M. Katılım", 214: "Dünya Katılım" };
/** Banka olmayan ödeme ve elektronik para kuruluşları (aynı liste). */
const EPARA = { 807: "PTT", 825: "Moka United", 827: "Türk Elektronik Para", 828: "Belbim", 829: "Papara", 838: "Sipay", 850: "BPN", 864: "iyzico", 869: "Turkcell Ödeme", 890: "Lydians", 894: "Ahlatcı Ödeme", 911: "As Ödeme", 928: "Qpay", 930: "Moneymate" };
const IBAN_BUL = /\bTR ?\d{2}(?: ?\d){22}(?! ?\d)/i;
/** {d: "bos" | "bozuk" | "yabanci" | "tamam", neden, banka, epara, yaz}. Hesabın kime ait olduğu IBAN'dan anlaşılmaz. */
function ibanBak(s) {
  const x = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^(\d{24})$/, "TR$1"); if (!x) return { d: "bos" };
  const yaz = x.replace(/(.{4})(?=.)/g, "$1 "); if (!/^[A-Z]{2}\d{2}[A-Z0-9]{8,30}$/.test(x)) return { d: "bozuk", yaz, neden: "Bu bir IBAN gibi görünmüyor. Türkiye'de IBAN, TR ile başlar ve ardından 24 rakam gelir." };
  if (x.slice(0, 2) === "TR" && (x.length !== 26 || /\D/.test(x.slice(2)))) return { d: "bozuk", yaz, neden: "Türkiye IBAN'ında TR'den sonra 24 rakam olur, burada " + (x.length - 2) + " tane var." };
  const y = x.slice(4) + x.slice(0, 4); let k = 0; for (const c of y) { const v = c >= "A" ? String(c.charCodeAt(0) - 55) : c; for (const r of v) k = (k * 10 + Number(r)) % 97; }
  if (k !== 1) return { d: "bozuk", yaz, neden: "Denetim rakamları tutmuyor. Yanlış yazılmış ya da uydurma olabilir, bu IBAN'a para gitmez." };
  if (x.slice(0, 2) !== "TR") return { d: "yabanci", yaz, neden: "Bu, Türkiye'de açılmış bir hesap değil. Yurt içi bir satıcı yabancı IBAN veriyorsa gönderme." };
  const n = Number(x.slice(4, 9)); return { d: "tamam", yaz, kod: n, banka: BANKA[n] || EPARA[n] || "", epara: !!EPARA[n] };
}

// ---- telefon ---------------------------------------------------------------------------------------------------------------------
/** Yazılan numara → uluslararası rakamlar (905321112233) ya da "". */
function telDuz(s) { let x = String(s || "").replace(/[^\d+]/g, ""); if (x.startsWith("+")) x = x.slice(1); else if (x.startsWith("00")) x = x.slice(2); else if (/^0\d{10}$/.test(x)) x = "90" + x.slice(1); else if (/^5\d{9}$/.test(x)) x = "90" + x; return /^\d{8,15}$/.test(x) ? x : ""; }
const telYaz = x => /^90\d{10}$/.test(x) ? "0" + x.slice(2).replace(/^(\d{3})(\d{3})(\d\d)(\d\d)$/, "$1 $2 $3 $4") : "+" + x;

// ---- QR içeriği --------------------------------------------------------------------------------------------------------------------
/** EMV ödeme karekodu: iki haneli alan no + iki haneli uzunluk + değer. Bozuksa null. */
function emv(s) { const y = {}; for (let i = 0; i < s.length;) { const a = s.slice(i, i + 2), n = Number(s.slice(i + 2, i + 4)); if (!/^\d\d$/.test(a) || !/^\d\d$/.test(s.slice(i + 2, i + 4)) || i + 4 + n > s.length) return null; y[a] = s.slice(i + 4, i + 4 + n); i += 4 + n; } return y; }
/** WIFI:T:WPA;S:ad;P:şifre;; → {T, S, P, H} */
function parcala(s) { const y = {}; let a = "", b = "", k = false; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === "\\" && i + 1 < s.length) { b += s[++i]; continue; } if (c === ":" && !k) { a = b.toUpperCase(); b = ""; k = true; } else if (c === ";") { if (k && a && !(a in y)) y[a] = b; a = b = ""; k = false; } else b += c; } return y; }
const coz1 = s => { try { return decodeURIComponent(s.replace(/\+/g, " ")); } catch (x) { return s; } };
const ODE = "Bu bir ödeme kodu. Okutup onaylarsan para senden çıkar; para almak için kod okutman gerekmez.";
/** QR'ın içindeki yazı → {tur, d, bas, alt, satir: [[ad, değer]], adres | metin: denetlenecek yazı, ac: [adres, düğme yazısı]}. d: DURUM anahtarı; adres varsa asıl karar denetle()'nindir. */
function qrIncele(m) {
  m = String(m || "").trim(); const k = m.toLowerCase(), y = (tur, d, bas, alt, satir, ek) => Object.assign({ tur, d, bas, alt, satir: (satir || []).filter(x => x[1]) }, ek); let x;
  if (!m) return y("bos", "gri", "Kod boş", "Kodun içinde yazı yok.");
  if (/^000201/.test(m)) {
    const e = emv(m), ib = m.match(/TR\d{24}/), i = ib && ibanBak(ib[0]); if (e) return y("odeme", "sari", "Ödeme kodu", ODE + " Onaylamadan önce ekrandaki alıcı adını ve tutarı oku.", [["Alıcı", e["59"]], ["Yer", e["60"]], ["Tutar", e["54"] ? e["54"].replace(".", ",") + (e["53"] === "949" ? " TL" : "") : "Kodda yazmıyor, sen yazacaksın"], ["IBAN", i && i.yaz], ["Banka", i && i.banka]]);
  }
  if ((x = /^(bitcoin|ethereum|litecoin|dogecoin|tron|solana|monero|ripple|tether):([^?]*)/i.exec(m)) || /^(bc1[a-z0-9]{25,60}|0x[0-9a-f]{40}|T[1-9A-HJ-NP-Za-km-z]{33}|[13][1-9A-HJ-NP-Za-km-z]{25,34})$/.test(m)) return y("kripto", "kirmizi", "Kripto para gönderme kodu", "Kripto para bir kez gidince geri alınamaz, kime gittiği de görünmez. Tanımadığın birinin koduna gönderme.", [["Adres", x ? x[2] : m]]);
  if (/^(2@|wa:)|^\d@[A-Za-z0-9+\/=,]{40,}/.test(m) || /^(https:\/\/)?(wa\.me\/settings\/linked_devices|web\.whatsapp\.com)/.test(k)) return y("giris", "kirmizi", "WhatsApp hesabına bağlanma kodu", "Bu kodu okutan telefonun mesajlarını karşı taraf görür. Yalnız kendi bilgisayarındaki WhatsApp'ı bağlıyorsan okut.");
  if (/^tg:\/\/login|^(https:\/\/)?(s\.team\/q|(www\.)?discord(app)?\.com\/ra\/)|^fido:\//.test(k)) return y("giris", "kirmizi", "Hesaba giriş kodu", "Okutursan başka bir cihaz senin hesabına girer. Yalnız kendi cihazında, girişi kendin başlattıysan okut.");
  if (/^otpauth(-migration)?:/.test(k)) return y("dogrulama", "kirmizi", "Giriş koruma anahtarı", "Bu kod hesabının ikinci anahtarıdır. Kimseye gösterme, resmini gönderme.", [["Hesap", coz1((m.split("?")[0].split("/").pop() || "")).slice(0, 80)]]);
  if (/^wifi:/.test(k)) { const w = parcala(m.slice(5)), acik = !w.T || /^nopass$/i.test(w.T); return y("wifi", acik ? "sari" : "bilgi", "Wi-Fi ağı", acik ? "Bu ağ şifresiz. Bağlıyken bankaya girme, şifre yazma. Kafe ya da otelin ağıysa adını çalışana sor." : "Okutursan telefon bu ağa bağlanır. Kafe ya da otelin ağıysa adını çalışana sor: aynı adla sahte ağ açılabilir.", [["Ağ adı", w.S], ["Şifre", w.P], ["Koruma", acik ? "Yok" : /wep/i.test(w.T) ? "WEP (çok zayıf)" : w.T]]); }
  if ((x = /^tel:(.+)/i.exec(m))) { const n = coz1(x[1].replace(/\+/g, "%2B")).split(";")[0], us = /[*#]/.test(n), ozel = /^(\+?90|0)?(900|888|898)/.test(n.replace(/[^\d+]/g, "")); return y("telefon", us ? "kirmizi" : ozel ? "sari" : "bilgi", us ? "Telefon ayarını değiştiren kod" : "Telefon numarası", us ? "* ve # içeren numaralar aramalarını başkasına yönlendirebilir. Arama." : ozel ? "Bu tür numaraların dakikası çok pahalı olabilir." : "Aranırsa bu numaraya gider. Kurum numarası diyorsa kurumun kendi sitesindekiyle karşılaştır.", [["Numara", n]], us ? null : { ac: ["tel:" + n.replace(/[^\d+]/g, ""), "Arama ekranını aç"] }); }
  if ((x = /^(smsto|sms|mmsto):([^:?]*)[:?]?(.*)/i.exec(m))) { const n = x[2], t = coz1(x[3].replace(/^body=/i, "")), kisa = /^\d{3,5}$/.test(n.replace(/\D/g, "")); return y("sms", kisa ? "sari" : "bilgi", "SMS hazırlayan kod", kisa ? "Kısa numaralara giden SMS ücretli abonelik başlatabilir. Ne olduğunu bilmiyorsan gönderme." : "Telefonda bu mesaj hazır gelir. Göndermeden önce oku.", [["Kime", n], ["Mesaj", t]], { metin: t }); }
  if (/^(mailto|matmsg):/.test(k)) { const w = /^matmsg/.test(k) ? parcala(m.slice(7)) : { TO: coz1(m.slice(7).split("?")[0]) }; return y("eposta", "bilgi", "E-posta hazırlayan kod", "Bu adrese yazılacak bir e-posta açar.", [["Kime", w.TO], ["Konu", w.SUB]]); }
  if ((x = /^geo:([-\d.]+),([-\d.]+)/i.exec(m))) return y("konum", "bilgi", "Haritada bir yer", "Haritada bu noktayı açar.", [["Konum", x[1] + ", " + x[2]]], { ac: ["geo:" + x[1] + "," + x[2] + "?q=" + x[1] + "," + x[2], "Haritada göster"] });
  if (/^(begin:vcard|mecard:)/.test(k)) { const v = /^mecard/.test(k), w = v ? parcala(m.slice(7)) : {}, al = a => { if (v) return w[a[1]]; const z = new RegExp("^" + a[0] + "(?:;[^:\\n]*)?:(.*)$", "im").exec(m); return z ? z[1].replace(/\\([,;])/g, "$1").trim() : ""; }; return y("kisi", "bilgi", "Kartvizit", "Rehbere kişi ekler. Kurum adıyla gelen numarayı kurumun kendi sitesinden doğrula.", [["Ad", al(["FN", "N"])], ["Telefon", al(["TEL", "TEL"])], ["E-posta", al(["EMAIL", "EMAIL"])], ["Site", al(["URL", "URL"])]], { metin: al(["URL", "URL"]) }); }
  if (/^begin:(vevent|vcalendar)/.test(k)) return y("takvim", "bilgi", "Takvim kaydı", "Takvimine bir etkinlik ekler.", [["Ad", (/^SUMMARY[^:]*:(.*)$/im.exec(m) || [])[1]]]);
  if (/^market:|^https:\/\/play\.google\.com\/store\/apps/.test(k)) return y("uygulama", "sari", "Uygulama sayfası", "Google Play'de bir uygulama açar. Kurmadan önce geliştiricinin adına ve yorumlara bak.", [["Uygulama", (/[?&]id=([\w.]+)/.exec(m) || [])[1]]]);
  if ((x = IBAN_BUL.exec(m)) || /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(m)) { const i = ibanBak(x ? x[0] : m); return y("iban", i.d === "bozuk" ? "kirmizi" : "sari", i.d === "bozuk" ? "Geçersiz IBAN" : "Para gönderilecek hesap", i.d === "tamam" ? ODE + " IBAN'dan hesabın kime ait olduğu anlaşılmaz; bankanın ekranındaki alıcı adına bak." : i.neden, [["IBAN", i.yaz], [i.epara ? "Ödeme kuruluşu" : "Banka", i.banka || (i.d === "tamam" ? "Tanıyamadım" : "")]], { iban: i }); }
  if (/^https?:/.test(k) || /^www\./.test(k) || !/\s/.test(m) && /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(m)) return y("adres", "gri", "", "", [], { adres: m });
  if ((x = /^([a-z][a-z0-9+.-]{1,30}):/i.exec(m)) && !/\s/.test(m)) return y("sema", "sari", "Başka bir uygulama açıyor", "Kod “" + x[1] + "” ile başlıyor ve telefondaki bir uygulamayı çalıştırıyor. Ne olduğunu bilmiyorsan açma.", [["İçerik", m.slice(0, 300)]]);
  if (/^\{[^]*\}$/.test(m) && /"(vkntckn|ettn|senaryo)"/i.test(m)) return y("fatura", "bilgi", "e-Fatura ya da e-Arşiv kodu", "Faturanın üstündeki bilgi kodu. Ödeme yaptırmaz, bağlantı açmaz.", [["Tutar", (/"(?:odenecek|vergidahil)"\s*:\s*"?([\d.,]+)/i.exec(m) || [])[1]], ["Tarih", (/"tarih"\s*:\s*"([^"]+)"/i.exec(m) || [])[1]]]);
  return y("yazi", "gri", "Düz yazı", "Kodda yalnız yazı var, bağlantı açmıyor.", [["Yazı", m.slice(0, 600)]], { metin: m });
}
if (typeof module !== "undefined") module.exports = { BANKA, EPARA, ibanBak, telDuz, telYaz, emv, parcala, qrIncele };
