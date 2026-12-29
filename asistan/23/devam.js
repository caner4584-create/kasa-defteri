"use strict";
/* Devam soruları: "Hava nasıl?" → "peki yarın?" → "ya İzmir'de?". devamCoz önceki komutla yeni sözü birleştirir; anlamazsa null.
   Puan durumu: puanCoz (saf) ve puan (iş). */
const DVM = ["hava", "harcama", "kur", "ezan", "mac", "puan", "odeme", "radyoUyku", "butce", "hedef", "harclik", "dsaat", "hesap"];
const DVB = /^ (?:peki ya|peki|ya|o zaman|e peki|bir de|de ki) /, DVZ = / (?:bugun|yarin|dun|obur gun|hafta|haftaya|ay|yil|sene|pazartesi|sali|carsamba|persembe|cuma|cumartesi|pazar|ocak|subat|mart|nisan|mayis|haziran|temmuz|agustos|eylul|ekim|kasim|aralik)[a-z]*(?= )/, YERE = /^ (?:[a-z]+ ){0,2}?(?:[a-z]{3,}(?:da|de|ta|te)|[a-z]{3,} (?:da|de|ta|te)) $/;
/** son: {k, z}. Üç dakikadan eski soruya bağlanmaz. "peki" yoksa yalnız kısa ve açık sözler ("yarın", "İzmir'de", "euro"). */
function devamCoz(metin, son, simdi) {
  if (!son || !DVM.includes(son.k.is) || simdi - son.z > 18e4) return null; const t = String(metin).replace(/[?!.]+\s*$/, "").trim(), s = new Soz(t), pk = DVB.test(s.q); if (pk) s.al(DVB); if (s.bos) return null;
  if (son.k.is === "hesap") { // "120 bölü 4" → "bunu 3 ile çarp", "peki 5'e böl", "sonuca 10 ekle"
    let a; const n = son.k.n, N = "(\\d[\\d.,]*)", B = "(?:(?:bunu|onu|sonucu|cikani) )", x = String(n).replace(".", ","); if (!isFinite(n) || n < 0 || son.k.yuzde || String(n).includes("e")) return null; const h = y => { const k = komutCoz(y, simdi); return k.is === "hesap" ? k : null; };
    if ((a = new RegExp("^ " + B + "?" + N + " ?(?:e|a|ye|ya) bol\\S*(?: kac(?: eder)?)? $").exec(s.q))) return h(`${x} bölü ${a[1]}`); if ((a = new RegExp("^ " + B + "?" + N + " (?:ile|le|la) carp\\S*(?: kac(?: eder)?)? $").exec(s.q))) return h(`${x} çarpı ${a[1]}`);
    if ((a = new RegExp("^ (?:buna|ona|sonuca|ustune) " + N + " (?:daha )?ekle $").exec(s.q))) return h(`${x} artı ${a[1]}`); if ((a = new RegExp("^ (?:bundan|ondan|sonuctan) " + N + " cikar $").exec(s.q))) return h(`${x} eksi ${a[1]}`); if ((a = new RegExp("^ (?:bunun|onun|sonucun) yuzde " + N + "(?: ?(?:i|u|si|su))?(?: kac| ne kadar)?(?: eder)? $").exec(s.q))) return h(`${x} çarpı ${a[1]} bölü 100`); return null;
  }
  const w = s.q.trim().split(" "), govde = s.metin.replace(/\s+(?:nasıl|ne kadar|kaç|kaçta|ne zaman|ne olacak|olur mu|olacak|var mı)$/i, "").replace(/\s+(?:olsa|olursa|için)$/i, "").trim(), e = son.k, zam = DVZ.test(s.q), yer = YERE.test(s.q); if (!govde || w.length > (pk ? 6 : 3)) return null;
  { const b = komutCoz(s.metin, simdi).is; if (b !== "bilinmiyor" && !(b === e.is && (pk || b === "kur")) && !(b === "fener" && pk && ["mac", "puan"].includes(e.is) && !/ (?:ac|yak|kapat|kapa|sondur)[a-z]* /.test(s.q))) return null; }
  const c = x => komutCoz(x, simdi);
  if (e.is === "hava") { if (!pk && !zam && !yer) return null; const k = c(govde + " hava nasıl"); if (k.is !== "hava") return null; if (!zam) { k.z = e.z; k.gunlu = e.gunlu; k.sonu = e.sonu; } if (!k.yer) k.yer = e.yer; else if (!yer && !pk) return null; return k; }
  if (e.is === "harcama") { const yon = / \S+(?:a|e|ya|ye|da|de|ta|te|dan|den|tan|ten) $/.test(s.q); if (!pk && !zam && !yon) return null; const k = c(govde + (e.gelir ? " ne kadar kazandım" : e.kip === "dagilim" ? " en çok nereye harcadım" : e.kip === "buyuk" ? " en büyük harcamam" : " ne kadar harcadım")); if (k.is !== "harcama") return null; if (!zam && !/ son \d/.test(s.q)) k.d = e.d; if (k.kip === "toplam" && !k.f) k.f = e.f || ""; return k; }
  if (e.is === "kur") { const k = c(govde + " kaç lira"); return k.is === "kur" && k.id ? Object.assign(k, k.n ? {} : { n: e.n && !e.ters ? e.n : 0 }) : null; }
  if (e.is === "ezan") { const k = c((/ (?:ezan|namaz|iftar|sahur|imsak)/.test(s.q) ? govde : govde + " ezanı") + " kaçta"); if (k.is !== "ezan" || !(k.v || k.yer || zam)) return null; if (!k.v) k.v = e.v; if (!k.yer) k.yer = e.yer; if (!zam) k.gun = e.gun; return k; }
  // arayüz 6: "bu hafta hangi ödemeler var" → "peki gelecek hafta?"; "radyoyu 20 dakika sonra kapat" → "30 dakika olsun"; "bütçem" → "peki market?"
  if (e.is === "dsaat") { const k = c(govde.replace(/['’].*$/, "") + " saat kaç"); return k.is === "dsaat" ? k : null; }
  if (e.is === "odeme") { if (e.son || !zam && !/ \d+ gun/.test(s.q)) return null; const k = c(govde + " hangi ödemeler var"); return k.is === "odeme" && k.b != null ? k : null; }
  if (e.is === "radyoUyku") { const k = c("radyoyu " + govde.replace(/\s+(?:olsun|yap|olsa|sonra)$/i, "") + " sonra kapat"); return k.is === "radyoUyku" && k.dk > 0 ? k : null; }
  if (e.is === "butce" || e.is === "hedef" || e.is === "harclik") { if (!pk || w.length > 4 || zam) return null; return { is: e.is, soz: s.q.trim(), devam: true }; }
  if (!["mac", "puan"].includes(e.is)) return null;
  if (!takimBul(govde)) return null; return Object.assign({}, e, { ad: govde, baska: "" });
}
const LIGLER = [["tur.1", "Süper Lig", / super lig/], ["uefa.champions", "Şampiyonlar Ligi", / sampiyonlar ligi/], ["uefa.europa", "Avrupa Ligi", / avrupa ligi/], ["uefa.europa.conf", "Konferans Ligi", / konferans ligi/], ["eng.1", "İngiltere Premier Lig", / premier | ingiltere/], ["esp.1", "İspanya La Liga", / la liga| laliga| ispanya/], ["ger.1", "Almanya Bundesliga", / bundesliga| almanya/], ["ita.1", "İtalya Serie A", / serie a| seri a | italya/], ["fra.1", "Fransa Ligue 1", / ligue 1| fransa/]];
/** "Puan durumu", "Süper Lig'de kim lider", "Beşiktaş kaçıncı sırada", "Beşiktaş kaç puan". */
function puanCoz(s, q) {
  const V = r => r.test(q), lig = LIGLER.find(x => x[2].test(q)); if (V(/ (?:surus|kredi|bonus|para|kart|okul|sinav)\S* /)) return null;
  if (!(V(/ puan (?:durumu|tablosu|cetveli)/) || V(/ kacinci(?: sirada| oldu)? /) && takimBul(s.metin) || V(/ (?:kac puan|puani kac)/) && (lig || takimBul(s.metin)) || lig && V(/ (?:lider\w*|kim onde|ilk sirada|siralama\w*|kacinci) /) || V(/ (?:ligde|ligin) .*lider/))) return null;
  return { is: "puan", lig: lig ? lig[0] : "tur.1", ad: s.metin };
}
if (typeof module !== "undefined") module.exports = { devamCoz, puanCoz };

const SIRA = n => { const e = { 1: "inci", 2: "nci", 3: "üncü", 4: "üncü", 5: "inci", 6: "ncı", 7: "nci", 8: "inci", 9: "uncu", 0: n % 100 === 10 || n % 100 === 30 ? "uncu" : "nci" }; return n + "'" + e[n % 10]; };
async function puan(k) {
  const L = LIGLER.find(x => x[0] === k.lig) || LIGLER[0], t = takimBul(k.ad) || (/(?:benim|bizim|takımım)/i.test(k.ad) && K.takim ? TAKIM.find(x => x[1] === K.takim) : null); let l;
  try { const j = await ag(`https://site.api.espn.com/apis/v2/sports/soccer/${L[0]}/standings`), g = j.children && j.children.length ? j.children[0] : j, st = (x, a) => { const y = (x.stats || []).find(z => z.name === a); return y ? Number(y.value != null ? y.value : String(y.displayValue).replace("+", "")) : 0; };
    l = g.standings.entries.map(x => ({ id: String(x.team.id), ad: takAd(x.team), o: st(x, "gamesPlayed"), p: st(x, "points"), av: st(x, "pointDifferential"), s: st(x, "rank") })).sort((a, b) => a.s - b.s || b.p - a.p); if (!l.length) throw 0; } catch (x) { return de("Puan durumunu alamadım. Biraz sonra yeniden dene."); }
  const i = t ? l.findIndex(x => x.id === String(t[1])) : -1, bas = i > 7 ? l.slice(0, 5).concat(l.slice(Math.max(5, i - 1), i + 2)) : l.slice(0, 8), tb = satH(bas.map(x => [(l.indexOf(x) + 1) + ". " + x.ad, x.p + " puan", x.o + " maç, averaj " + (x.av > 0 ? "+" : "") + x.av])), n = "Kaynak: ESPN";
  if (!l[0].o) return de(L[1] + " daha başlamadı.", { n }); if (t && i < 0) return de(`${t[0]} ${L[1]} tablosunda yok.`, { k: tb, n });
  if (t) { const x = l[i], f = i ? l[0].p - x.p : x.p - l[1].p; return de(`${x.ad} ${x.p} puanla ${SIRA(i + 1)} sırada. ${i ? f ? `Lider ${l[0].ad} ile arasında ${f} puan var.` : `Lider ${l[0].ad} ile puanı eşit.` : f ? `En yakın takip eden ${l[1].ad}, ${f} puan geride.` : `${l[1].ad} ile puanı eşit.`}`, { k: tb, n }); }
  de(`${L[1]} lideri ${l[0].p} puanla ${l[0].ad}. İkinci ${l[1].ad}, ${l[1].p} puan.`, { k: tb, n });
}
