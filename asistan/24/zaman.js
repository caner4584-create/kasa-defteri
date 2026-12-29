"use strict";
/* Türkçe söylenen zamanı bulur: "yarın 10'da", "2 saat sonra", "her pazartesi sabah 9", "ayın 15'inde". Saf; sınaması sinama/komut.js. */
const zSade = s => String(s || "").toLocaleLowerCase("tr").replace(/i̇/g, "i").replace(/[ığüşöçâîû]/g, c => ({ ı: "i", ğ: "g", ü: "u", ş: "s", ö: "o", ç: "c", â: "a", î: "i", û: "u" }[c]));
const SAYI1 = { sifir: 0, bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9 }, SAYI10 = { on: 10, yirmi: 20, otuz: 30, kirk: 40, elli: 50, altmis: 60, yetmis: 70, seksen: 80, doksan: 90 };
/** Sözcükle söylenen sayıları rakama çevirir: "yirmi beş dakika" → "25 dakika", "iki yüz elli" → "250". Tek başına "bir" ve "on" yalnız sayı yerindeyse çevrilir. */
function rakamla(s) {
  const SZ = Object.keys(SAYI1).concat(Object.keys(SAYI10)).join("|"), re = new RegExp("^(" + SZ + ")(da|de|ta|te|a|e|ya|ye|i|u|yi|yu)$");
  const l = s.split(" ").flatMap(w => { const m = re.exec(zSade(w)); return m && !/^(ona|onu|onda|bire|biri|birde|alti|yedi|yediye|altiya)$/.test(zSade(w)) || m && /^(alti|yedi)(da|de|ya|ye)$/.test(zSade(w)) ? [w.slice(0, m[1].length), w.slice(m[1].length)] : [w]; }), c = []; let i = 0;
  while (i < l.length) {
    let j = i, top = 0, ara = 0, n = 0;
    for (; j < l.length; j++) { const w = zSade(l[j]), r = /^\d{1,3}$/.test(w) && (n === 0 && /^(yuz|bin|milyon)$/.test(zSade(l[j + 1])) || n > 0 && !ara && /^(bin|milyon)$/.test(zSade(l[j - 1]))) ? Number(w) : null;
      if (r != null) ara = r; else if (w in SAYI1) { if (n && ara % 10) break; ara += SAYI1[w]; } else if (w in SAYI10) { if (n && ara % 100) break; ara += SAYI10[w]; } else if (w === "yuz") ara = (ara || 1) * 100; else if (w === "bin") { top += (ara || 1) * 1000; ara = 0; } else if (w === "milyon" && (ara || top)) { top = (top + ara) * 1e6; ara = 0; } else break; n++; }
    const son = zSade(l[j] || ""), tek = n === 1 && /^(bir|on|yuz|bin|kirk|alti)$/.test(zSade(l[i]));
    const yer = /^(dakika|dk|saat|saniye|sn|gun|hafta|ay|yil|bucu[kg]|lira|tl|dolar|euro|kilo|litre|adet|tane|da|de|ta|te|a|e|ya|ye|i|u|yi|yu|gram|kere|carpi|arti|eksi|bolu|kusur|virgul)/.test(son), once = /^(saat|sabah|aksam|gece|ogleden|sonra|yuzde|arti|eksi|carpi|bolu|kere|ayin)$/.test(zSade(l[i - 1] || ""));
    if (n && (!tek || yer || once)) { c.push(String(top + ara)); i = j; } else if (n) { c.push(...l.slice(i, j)); i = j; } else c.push(l[i++]);
  }
  return c.join(" ");
}
/** Noktalama ve ekler ayrılmış metin; o: yazıldığı gibi, q: sade. İkisi hep aynı uzunlukta. */
class Soz {
  constructor(m) {
    let s = String(m || "").normalize("NFC").replace(/[’‘´`]/g, "'").replace(/(\d)\s*'\s*/g, "$1 ").replace(/'/g, " ").replace(/[?!;"“”()…]/g, " ").replace(/([.,:])(?!\d)/g, " ").replace(/%\s*(\d)/g, "yüzde $1").replace(/(\d)(?=[^\d\s.,:/])/g, "$1 ").replace(/([x×*+÷-])(?=\d)/g, "$1 ").replace(/₺/g, " lira ").replace(/\s+/g, " ").trim();
    s = rakamla(s); this.koy(s);
  }
  koy(s) { this.o = " " + s.replace(/\s+/g, " ").trim() + " "; this.q = zSade(this.o); if (this.q.length !== this.o.length) this.o = this.q; }
  /** Eşleşeni iki metinden de çıkarır. Kalıplar boşlukla başlar; sondaki boşluk (?= ) ile bırakılır. */
  al(r) { const m = r.exec(this.q); if (!m) return null; this.koy(this.o.slice(0, m.index) + " " + this.o.slice(m.index + m[0].length)); return m; }
  var(r) { return r.test(this.q); }
  get metin() { return this.o.trim(); }
  get bos() { return !this.o.trim(); }
}
const ZGUN = { pazar: 0, pazartesi: 1, sali: 2, carsamba: 3, persembe: 4, cuma: 5, cumartesi: 6 }, ZAY = ["ocak", "subat", "mart", "nisan", "mayis", "haziran", "temmuz", "agustos", "eylul", "ekim", "kasim", "aralik"];
const GUNR = "(pazartesi|pazar|sali|carsamba|persembe|cumartesi|cuma)", AYR = "(" + ZAY.join("|") + ")", BIRIM = { saniye: 1e3, sn: 1e3, dakika: 6e4, dk: 6e4, saat: 36e5, gun: 864e5, hafta: 6048e5 };
/**
 * Sözden zamanı alır (sözü değiştirir). {z, gun: gün söylendi, saat: saat söylendi, tekrar: ""|gun|haftaici|haftasonu|hafta|ay, sure: "… sonra"daki ms} ya da null.
 */
function zamanAl(s, simdi) {
  const d0 = new Date(simdi), G = (n, sa, dk) => new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + n, sa || 0, dk || 0).getTime(); let m, tekrar = "";
  // --- süre: "1 saat 30 dakika sonra", "yarım saate", "bir buçuk saat sonra"
  const SB = "(saniye|sn|dakika|dk|saat|gun|hafta|ay)", SON = "(?: sonra(?:ya|sina)?| icinde| sonrasina)(?= )";
  if ((m = s.al(/ yarim saat(?: sonra(?:ya)?| icinde)(?= )/) || s.al(/ yarim saate(?= )/))) return { z: simdi + 18e5, gun: true, saat: true, tekrar, sure: 18e5 };
  if ((m = s.al(/ (?:bir )?ceyrek saat(?: sonra| icinde)(?= )/))) return { z: simdi + 9e5, gun: true, saat: true, tekrar, sure: 9e5 };
  if ((m = s.al(new RegExp(" (\\d+(?:[.,]\\d+)?)( bucuk)? " + SB + "(?: (\\d+) (dakika|dk|saniye|sn))?" + SON)))) {
    const n = Number(m[1].replace(",", ".")) + (m[2] ? 0.5 : 0); let z; if (m[3] === "ay") { z = ayIleri(simdi, Math.floor(n)); } else z = simdi + n * BIRIM[m[3]] + (m[4] ? Number(m[4]) * BIRIM[m[5]] : 0);
    const kisa = /saniye|sn|dakika|dk|saat/.test(m[3]); if (kisa) return { z, gun: true, saat: true, tekrar, sure: z - simdi };
    const t = saatAl(s, true), g = new Date(z); return { z: t ? new Date(g.getFullYear(), g.getMonth(), g.getDate(), t.sa, t.dk).getTime() : z, gun: true, saat: true, tekrar, sure: z - simdi };
  }
  // "15 dakikaya", "2 saate": ek sayıya değil birime gelir
  if ((m = s.al(/ (\d+(?:[.,]\d+)?)( bucuk)? (saniye|dakika|saat)(?:ye|ya|e)(?: kadar)?(?= )/))) { const n = (Number(m[1].replace(",", ".")) + (m[2] ? 0.5 : 0)) * BIRIM[m[3]]; return { z: simdi + n, gun: true, saat: true, tekrar, sure: n }; }
  // --- tekrar
  let haftaGun = null, ayGun = null, dilim = "", gunler = null, ara = 0;
  if ((m = s.al(/ (?:her )?(\d{1,3}) (gun|hafta|ay|saat|dakika|yil)(?:de|da|te|ta)? (?:bir|1)(?= )/))) { ara = Number(m[1]) * (m[2] === "hafta" ? 7 : 1); if (!/gun|hafta/.test(m[2]) || !(ara > 0)) return { olmaz: true }; } else if (s.al(/ gun ?asiri(?= )/)) ara = 2;
  if (ara) tekrar = ara === 1 ? "gun" : ara === 7 ? "hafta" : "aralik";
  if (ara) { /* aralık söylendi */ } else if (s.al(/ (?:her )?hafta ?ici(?: her gun)?(?= )/)) tekrar = "haftaici"; else if (s.al(/ (?:her )?hafta ?son(?:u|lari)(?: her gun)?(?= )/)) tekrar = "haftasonu";
  else if ((m = s.al(new RegExp(" her (?:hafta )?(" + GUNR + "(?:(?: ve| ile)? " + GUNR + ")*)(?: gunleri| gunu)?(?= )")))) { tekrar = "hafta"; gunler = m[1].split(" ").filter(x => x in ZGUN).map(x => ZGUN[x]); haftaGun = gunler[0]; }
  else if ((m = s.al(/ (?:her ayin|ayin her) (\d{1,2})(?: (?:i|u|si|su|inde|unda|sinda|unde|sinde|inci|uncu|nci|ncu) ?(?:gunu)?)?(?= )/))) { tekrar = "ay"; ayGun = Number(m[1]); }
  else if (s.al(/ (?:her ay|ayda bir)(?= )/)) tekrar = "ay"; else if (s.al(/ (?:her hafta|haftada bir)(?= )/)) tekrar = "hafta";
  else if ((m = s.al(/ her (sabah|aksam|gece|ogle(?:n)?)(?= )/))) { tekrar = "gun"; dilim = m[1]; } else if (s.al(/ (?:her gun|gunde bir|hergun)(?= )/)) tekrar = "gun";
  // --- gün
  let gun = null, soylendi = false;
  if (haftaGun != null) { gun = (haftaGun - d0.getDay() + 7) % 7; soylendi = true; }
  else if (ayGun == null) {
    if (s.al(/ (?:obur gun|yarindan sonra(?:ki gun)?|ertesi gun|yarin degil obur gun)(?= )/)) { gun = 2; soylendi = true; }
    else if ((m = s.al(/ yarin(?: (sabah|aksam|gece|ogle|oglen|ogleden sonra))?(?:ki)?(?:a|i)?(?= )/))) { gun = 1; soylendi = true; dilim = dilim || (m[1] || ""); }
    else if ((m = s.al(/ bugun(?: (sabah|aksam|gece|ogle|oglen|ogleden sonra))?(?:ku)?(?:e|u)?(?= )/))) { gun = 0; soylendi = true; dilim = dilim || (m[1] || ""); }
    else if (s.al(/ bu aksam(?= )/)) { gun = 0; soylendi = true; dilim = "aksam"; } else if (s.al(/ bu gece(?= )/)) { gun = 0; soylendi = true; dilim = "gece"; } else if (s.al(/ bu sabah(?= )/)) { gun = 0; soylendi = true; dilim = "sabah"; }
    else if ((m = s.al(new RegExp(" (haftaya |gelecek |onumuzdeki |bu )?(?:hafta )?" + GUNR + "(?: gunu(?:ne)?)?(?:ya|a|e|ye)?(?= )")))) { gun = (ZGUN[m[2]] - d0.getDay() + 7) % 7; soylendi = true; if (/haftaya|gelecek/.test(m[1] || "")) { const pzt = (8 - (d0.getDay() || 7)) % 7 || 7; gun = pzt + (ZGUN[m[2]] + 6) % 7; } else if (gun === 0) gun = -7; }
    else if (s.al(/ (?:haftaya(?: bugun)?|gelecek hafta|onumuzdeki hafta)(?= )/)) { gun = 7; soylendi = true; }
    else if ((m = s.al(new RegExp(" (\\d{1,2}) " + AYR + "(?:in|un)?(?:a|e|da|de|ta|te)?(?: (?:a|e|da|de|ta|te))?(?: (20\\d\\d))?(?= )"))) || (m = tarihNokta(s))) {
      const ay = typeof m[2] === "number" ? m[2] : ZAY.indexOf(m[2]); let y = m[3] ? Number(m[3]) : d0.getFullYear(); let d = new Date(y, ay, Number(m[1])); if (!m[3] && d.getTime() < G(0)) d = new Date(y + 1, ay, Number(m[1])); if (!m[3] && ay === 1 && Number(m[1]) === 29) for (y = d0.getFullYear(); d.getDate() !== 29 || d.getTime() < G(0); y++) d = new Date(y, 1, 29); if (d.getDate() === Number(m[1])) { gun = Math.round((d.getTime() - G(0)) / 864e5); soylendi = true; }
    } else if ((m = s.al(/ (?:gelecek|onumuzdeki|oburku|sonraki) ay(?:in)? (\d{1,2})(?: (?:i|u|si|su)?(?:nde|nda|ne|na|inde|unda|unde|ine|una|une|sinde|sinda|sina|sine)?)?(?= )/))) { const g = ayGunu(d0, Number(m[1]), 1, 0); if (g) { gun = Math.round((g - G(0)) / 864e5); soylendi = true; } }
    else if ((m = s.al(/ (?:bu )?ayin (\d{1,2})(?: (?:i|u|si|su)?(?:nde|nda|ne|na|inde|unda|unde|ine|una|une|sinde|sinda|sina|sine)?)?(?= )/))) { const g = ayGunu(d0, Number(m[1]), 0, G(0)); if (g) { gun = Math.round((g - G(0)) / 864e5); soylendi = true; } }
    else if (s.al(/ (?:gelecek ay basi|ay basi|aybasi)(?:nda|na)?(?= )/)) { gun = Math.round((new Date(d0.getFullYear(), d0.getMonth() + 1, 1).getTime() - G(0)) / 864e5); soylendi = true; } else if (s.al(/ (?:(?:ay sonu|aysonu)(?:nda|na)?|(?:bu )?ayin son gunu(?:nde|ne)?)(?= )/)) { gun = Math.round((new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getTime() - G(0)) / 864e5); soylendi = true; }
    else if ((m = s.al(/ (?:yilbasi|yeni yil) (gecesi|aksami|arifesi|gunu)(?:nde|nda|ne|na)?(?= )/)) || (m = s.al(/ (?:yilbasinda|yilbasina|yeni yilda)(?= )/))) { const gece = /gece|aksam|arife/.test(m[1] || ""), ilk = d0.getMonth() === 0 && d0.getDate() === 1 && !gece; gun = Math.round((new Date(d0.getFullYear() + (gece || ilk ? 0 : 1), gece ? 11 : 0, gece ? 31 : 1).getTime() - G(0)) / 864e5); soylendi = true; if (gece) dilim = dilim || "aksam"; }
  }
  if ((soylendi || tekrar) && (m = s.al(/ (sabahi|aksami|gecesi)(?= )/))) dilim = dilim || { sabahi: "sabah", aksami: "aksam", gecesi: "gece" }[m[1]];
  // --- saat
  const t = saatAl(s, soylendi || !!tekrar, dilim, d0, gun);
  if (!t && !soylendi && !tekrar && !dilim) return null;
  const V = { sabah: 9, ogle: 12, oglen: 12, "ogleden sonra": 15, aksam: 19, gece: 22 }, sa = t ? t.sa : V[dilim] != null ? V[dilim] : 9, dk = t ? t.dk : 0, saat = !!t || !!dilim; let z;
  if (ayGun != null) { z = aydaBir(d0, ayGun, sa, dk); if (z <= simdi) z = aydaBir(new Date(d0.getFullYear(), d0.getMonth() + 1, 1), ayGun, sa, dk); }
  else if (gun === -7) { z = G(0, sa, dk); if (!saat || z <= simdi) z = G(7, sa, dk); } else z = G(gun || 0, sa, dk);
  // Gece 12 ve sonrası söylenen günün ertesine düşer; şimdi zaten geceyse önce bu geceye bakılır.
  if (t && t.ertesi && ayGun == null) z = !soylendi && G(0, 0, dk) > simdi ? G(0, 0, dk) : G((gun === -7 ? 7 : gun || 0) + 1, 0, dk); else if (z <= simdi && gun === 0 && t && t.gece && sa < 6) z = G(1, sa, dk);
  if (!saat && gun === 0 && z <= simdi) z = G(0, 19) > simdi ? G(0, 19) : Math.min(simdi + 36e5, G(0, 23, 59)); // gece 11'den sonra "bugün" yarına taşmaz
  if (z <= simdi && (!soylendi || tekrar)) z = tekrar === "hafta" ? G((gun || 0) + 7, sa, dk) : G(1, sa, dk);
  if (tekrar === "haftaici" || tekrar === "haftasonu") for (let i = 0; i < 7; i++) { const h = new Date(z).getDay(), son = h === 0 || h === 6; if (son === (tekrar === "haftasonu")) break; const d = new Date(z); d.setDate(d.getDate() + 1); z = d.getTime(); }
  const r = { z, gun: soylendi || !!tekrar, saat, tekrar, tah: !!(t && t.tah) }; if (tekrar === "ay" && ayGun != null) r.g = ayGun; if (tekrar === "aralik") r.g = ara; if (gunler && gunler.length > 1) r.gunler = [...new Set(gunler)]; return r;
}
/** Ayın n'inci günü: bugünden önce kaldıysa ya da o ayda öyle bir gün yoksa (30 Şubat) sonraki uygun ay. */
const ayGunu = (d0, n, kay, en) => { if (n < 1 || n > 31) return 0; for (let i = kay; i < kay + 4; i++) { const d = new Date(d0.getFullYear(), d0.getMonth() + i, n); if (d.getDate() === n && d.getTime() >= en) return d.getTime(); } return 0; };
const aydaBir = (d, g, sa, dk) => new Date(d.getFullYear(), d.getMonth(), Math.min(g, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()), sa, dk).getTime();
function tarihNokta(s) { const m = / (\d{1,2})[./](\d{1,2})(?:[./](20\d\d))?(?: (?:de|da|te|ta))?(?= )/.exec(s.q); if (!m || Number(m[2]) < 1 || Number(m[2]) > 12 || Number(m[1]) < 1 || Number(m[1]) > 31 || (!m[3] && !/^0\d$|^1[0-2]$/.test(m[2]))) return null; if (/ saat $/.test(s.q.slice(0, m.index + 1))) return null; s.al(/ (\d{1,2})[./](\d{1,2})(?:[./](20\d\d))?(?: (?:de|da|te|ta))?(?= )/); return [m[0], m[1], Number(m[2]) - 1, m[3]]; }
/** "sabah 8 buçukta", "akşam 7'ye çeyrek kala", "14.30'da", "saat 10". kesin: gün de söylendiyse yalın "10" değil, ekli ya da "saat"li olan yine aranır. */
/** n ay sonrası; o ayda o gün yoksa ayın son günü (31 Ocak + 1 ay = 28 Şubat). */
function ayIleri(z, n) { const d = new Date(z), g = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(g, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d.getTime(); }
function saatAl(s, gunlu, dilim, d0, gun) {
  let m, sa, dk = 0; const D = "(?:(sabah|aksam|gece|oglen|ogleden sonra|ogleden once|ikindi) )?(?:saat(?:i|ini|ler)? )?", EK = "(?: (?:de|da|te|ta|e|a|ye|ya|i|u|yi|yu|icin|gibi|sularinda|civari))?";
  if ((m = s.al(/ gece yarisi(?:nda|na)?(?= )/))) return { sa: 23, dk: 59 };
  if ((m = s.al(new RegExp(" " + D + "(\\d{1,2}) (?:e|a|ye|ya) (\\d{1,2}|ceyrek)(?: dakika)? (?:kala|var)(?:ken)?(?= )")))) { const k = m[3] === "ceyrek" ? 15 : Number(m[3]); sa = Number(m[2]); dk = 60 - k; sa = sa - 1; if (sa < 0) sa = 23; }
  else if ((m = s.al(new RegExp(" " + D + "(\\d{1,2}) (?:i|u|yi|yu) (\\d{1,2}|ceyrek)(?: dakika)? gece(?= )")))) { sa = Number(m[2]); dk = m[3] === "ceyrek" ? 15 : Number(m[3]); }
  else if ((m = s.al(new RegExp(" " + D + "(\\d{1,2}) bucu(?:k(?:ta|a|ga)?|ga|gu)" + EK + "(?= )")))) { sa = Number(m[2]); dk = 30; }
  else if ((m = s.al(new RegExp(" " + D + "(\\d{1,2})[.:](\\d{2})" + EK + "(?= )")))) { sa = Number(m[2]); dk = Number(m[3]); }
  else if ((m = s.al(/ (?:(sabah|aksam|gece|oglen|ogleden sonra|ikindi) )?saat (\d{1,2}) ([0-5]\d)(?: (?:de|da|te|ta|e|a|ye|ya|i|u))?(?= )/))) { sa = Number(m[2]); dk = Number(m[3]); }
  else if ((m = s.al(/ (?:(sabah|aksam|gece|oglen|ogleden sonra|ikindi) )?(\d{1,2}) ([0-5]\d) (?:de|da|te|ta)(?= )/))) { sa = Number(m[2]); dk = Number(m[3]); }
  else if ((m = s.al(/ (?:(sabah|aksam|gece|oglen|ogleden sonra|ogleden once|ikindi) )?saat (\d{1,2})(?: (?:de|da|te|ta|e|a|ye|ya|i|u|yi|yu|icin|gibi))?(?= )/))) sa = Number(m[2]);
  else if ((m = s.al(/ (sabah|aksam|gece|oglen|ogleden sonra|ogleden once|ikindi) (\d{1,2})(?: (?:de|da|te|ta|e|a|ye|ya|i|u|icin|gibi))?(?= )/))) sa = Number(m[2]);
  else if ((m = s.al(/ (\d{1,2}) (?:de|da|te|ta)(?= )/))) sa = Number(m[1]), m = [m[0], ""];
  else if (gunlu && (m = s.al(/ (\d{1,2}) (?:icin|gibi|e|a|ye|ya)(?= )/))) sa = Number(m[1]), m = [m[0], ""];
  else if ((m = s.al(/ (sabahleyin|sabahtan|sabaha|sabah|aksamleyin|aksamustu|aksama|aksam|ogleden sonra|ogleden once|oglene|oglen|ogle vakti|ogleyin|ikindi|geceleyin|gece)(?= )/))) { const x = m[1]; return /^sabah/.test(x) ? { sa: 9, dk: 0 } : x === "aksamustu" ? { sa: 17, dk: 0 } : /^aksam/.test(x) ? { sa: 19, dk: 0 } : x === "ogleden sonra" ? { sa: 15, dk: 0 } : x === "ogleden once" ? { sa: 11, dk: 0 } : /^ogle/.test(x) ? { sa: 12, dk: 0 } : x === "ikindi" ? { sa: 16, dk: 0 } : { sa: 22, dk: 0 }; }
  else return null;
  if (!(sa >= 0 && sa <= 24) || dk > 59) return null; const b = m[1] || dilim || ""; if (sa === 24 || sa === 12 && /^(gece|aksam)$/.test(b)) return { sa: 0, dk, ertesi: true }; if (b === "gece" && sa < 6) return { sa, dk, gece: true };
  if (/^(aksam|ogleden sonra|ikindi|oglen|ogle)$/.test(b) && sa < 12 && !(/^ogle/.test(b) && sa >= 10)) sa += 12; else if (b === "gece" && sa >= 7 && sa < 12) sa += 12;
  else if (!b && sa >= 1 && sa < 12) { if (d0 && !gunlu) { const f = h => new Date(d0.getFullYear(), d0.getMonth(), d0.getDate(), h, dk).getTime() > d0.getTime(); if (f(sa) && sa >= 6) { /* bugün sabah */ } else if (f(sa + 12)) sa += 12; else if (sa < 6) sa += 12; } else if (gun === 0 && d0 && new Date(d0.getFullYear(), d0.getMonth(), d0.getDate(), sa, dk).getTime() <= d0.getTime()) sa += 12; else if (sa < 6) sa += 12; }
  return { sa, dk, tah: !b };
}
if (typeof module !== "undefined") module.exports = { Soz, ayIleri, zamanAl, rakamla, zSade, ZAY, ZGUN };
