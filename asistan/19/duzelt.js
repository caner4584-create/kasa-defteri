"use strict";
/* Tatlı Asistan — arayüz 14: yapılan işi sonradan düzeltme. "Yarın 10'da hatırlat" → "11 olsun" / "onu iptal et"; "listeye süt ekle" → "bir de ekmek".
   duzeltCoz saf kısımdır (node: asistan/sinama/duzelt.js); duzeltIs uygular. Üç dakikadan eski işe bağlanmaz. */
const DUZ_OMUR = 18e4, DUZ_IPTAL = /^ (?:(?:yok|hayir|pardon|dur|aslinda|tamam) )*(?:(?:onu|bunu|sunu|son yaptigini|son ekledigini|hatirlatmayi|sayaci|notu|alarmi) )?(?:iptal(?: et| etsene| eder misin)?|sil(?:er misin|sene)?|geri al(?:ir misin|sana)?|vazgec|vazgectim|cikar(?:ir misin)?|kaldir|bosver|kapat)(?: onu| bunu| sunu)? $|^ (?:onu|bunu|ona|buna|artik) (?:istemiyorum|gerek yok|gerek kalmadi|olmasin) $|^ gerek kalmadi $/;
const DUZ_BAS = /^ (?:(?:yok yok|yok|hayir|pardon|yanlis|yanlis oldu|aslinda|daha dogrusu|dur|onu|bunu|sunu|saatini|gununu|hatirlatmayi|sayaci|alarmi|notu) )+/, DUZ_SON = / (?:olsun|olacak|olacakti|yap(?:ar misin|sana)?|al(?:ir misin|sana)?|cek(?:er misin)?|ayarla|degistir|kur|olarak degistir|demek istedim|diyecektim|demistim) $/;
/** Sohbet sözü: işe bağlanmaz ("bir de şunu sorayım", "peki neden"). */
const DUZ_SOHBET = / (?:sor\w*|diyeceg\w*|diyecek\w*|soyle\w*|biliyor\w*|dusun\w*|neden|niye|nicin|ne|nasil|kim|kimsin|sen|ben|bana|sana|sey|isey|bisey|oyle|boyle|iste|zaman|gibi) (?!baska )/;
const DUZ_BIRIM = { dakika: 6e4, dk: 6e4, saat: 36e5, gun: 864e5, hafta: 6048e5 };
const duzBirim = q => { const m = /(?:^| )(?:(\d+)|(yarim)|(ceyrek)|bir)? ?(bucuk )?(dakika|dk|saat|gun|hafta)(?:lik|ligina)?(?= |$)/.exec(q); if (!m || !m[1] && !m[2] && !m[3]) return 0; const n = m[2] ? .5 : m[3] ? .25 : Number(m[1] || 1) + (m[4] ? .5 : 0); return n * DUZ_BIRIM[m[5]]; };
/** Yeni zaman: yalnız saat söylendiyse gün, yalnız gün söylendiyse saat korunur. "9 olsun" akşamki işte 21.00 demektir. */
function duzZaman(q, eski, simdi) {
  const g = q.trim(), B = new Date(eski), yal = /^(?:saat )?(\d{1,2})(?:[ .:](\d{2}))?( bucuk)?(?: (?:e|a|ye|ya|de|da|te|ta))?$/.exec(g);
  if (yal) { let s = Number(yal[1]); const dk = yal[3] ? 30 : Number(yal[2] || 0); if (s > 23 || dk > 59) return null; if (s < 12 && s > 0 && B.getHours() >= 12) s += 12; B.setHours(s, dk, 0, 0); if (B.getTime() <= simdi) B.setDate(B.getDate() + 1); return { z: B.getTime(), gun: false }; }
  const k = komutCoz(g.replace(/ (?:e|a|ye|ya)$/, "").replace(/^(\D*[a-z]) (\d{1,2}(?: \d{2})?)$/, (h, a, n) => / saat$/.test(a) ? h : a + " saat " + n.replace(" ", ".")) + " deneme hatırlat", simdi), z = k.is === "hatirlat" && k.z; if (!z || z.olmaz || z.tekrar || z.gunler || !z.gun && !z.saat || sadeDuz(k.m) !== "deneme") return null;
  if (z.gun && z.saat) return { z: z.z, gun: true }; const Z = new Date(z.z); if (z.gun) { Z.setHours(B.getHours(), B.getMinutes(), 0, 0); return { z: Z.getTime(), gun: true }; }
  B.setHours(Z.getHours(), Z.getMinutes(), 0, 0); if (B.getTime() <= simdi) B.setDate(B.getDate() + 1); return { z: B.getTime(), gun: false };
}
/** "peki" başta kalsın: sozDuzelt onu atar. */
const duzHam = m => String(m || "").replace(/[?!.]+\s*$/, "").replace(/^(?:bir de|bi de|ayrıca)[\s,]+/i, "").replace(/\s+/g, " ").trim();
const sadeDuz = m => new Soz(String(m || "")).q.trim();
/** "on bire al" → "on bir al": yönelme ekli sayı sözleri. */
const duzSayi = t => t.replace(/(^|\s)(on |yirmi )?(bire|ikiye|üçe|dörde|beşe|altıya|yediye|sekize|dokuza|ona|yirmiye)(?=\s+(?:al|çek|ertele|kur|ayarla|değiştir))/gi, (h, a, o, x) => a + (o || "") + { bire: "bir", ikiye: "iki", "üçe": "üç", "dörde": "dört", "beşe": "beş", "altıya": "altı", yediye: "yedi", sekize: "sekiz", dokuza: "dokuz", ona: "on", yirmiye: "yirmi" }[x.toLocaleLowerCase("tr")]);
/** e: {hatir: [h], sayac: [h], liste: [ad], not: metin, k: komut}. Düzeltme değilse null. */
function duzeltCoz(metin, e, simdi) {
  if (!e) return null; const EKB = /^(?:bir de|birde|bi de|ayrıca|artı)[\s,]+(?=\S)/i, t0 = sozDuzelt(String(metin)).replace(/[?!.]+\s*$/, "").trim(), ekb = EKB.test(t0), t = duzSayi(ekb ? t0.replace(EKB, "") : t0), s = new Soz(t), q = s.q, var_ = x => !!(x && x.length), kis = e.k ? e.k.is : ""; if (!q.trim()) return null;
  const isVar = var_(e.hatir) || var_(e.sayac) || var_(e.liste) || !!e.not;
  const tk = komutCoz(t, simdi), tek = tk.is === "hatirTasi" && !tk.f && var_(e.hatir) ? "bilinmiyor" : tk.is; // "hatırlatmayı yarına al" az önce kurulana aittir
  if (DUZ_IPTAL.test(q) && ["bilinmiyor", "vazgec", "kalsin", "hayir"].includes(tek)) return isVar ? { ne: "iptal" } : ["alarm", "harcamaEkle"].includes(kis) ? { ne: "elle", is: kis } : null;
  if (kis === "ara" || !["bilinmiyor", "kalsin", "hesap"].includes(tek) && !(kis === "radyo" && ["ac", "medya"].includes(tek) && / (?:baska|farkli) /.test(q)) && !(kis === "mesaj" && tek === "mesaj") && !(kis === "cevir" && ["cevir", "geceler", "selam", "nasilsin", "tesekkur", "veda", "kimsin"].includes(tek))) return null;
  if (kis !== "radyo" && DUZ_SOHBET.test(q)) return null; const on = DUZ_BAS.test(q), son = DUZ_SON.test(q); let g = q.replace(DUZ_BAS, " ").replace(DUZ_SON, " ");
  if (var_(e.hatir) || var_(e.sayac) || kis === "alarm") {
    const b = duzBirim(g), sy = !var_(e.hatir) && var_(e.sayac), ileri = / (?:sonraya|ertele\S*|ileri|gec|uzat\S*|ekle|daha|otele)( al| ver| olsun)? $/.test(q), geri = / (?:erken|geri|once(?:ye|sine)?|kisalt|azalt|dus)( al| cek)? $/.test(q);
    if (b && (ileri || geri) && !(kis === "alarm")) return { ne: "kay", ms: geri ? -b : b }; if (sy) { const ms = b || (/^ \d+ $/.test(g) ? Number(g) * 6e4 : 0); return ms && ms <= 864e5 && (on || son || b) ? { ne: "sure", sn: Math.round(ms / 1000) } : null; }
    if (on || son) { const ilk = var_(e.hatir) ? e.hatir[0].z : e.k.z.z, z = /^ ertesi gun(?:e)? $/.test(g) ? { z: ilk + 864e5, gun: true } : duzZaman(g, ilk, simdi); if (z) return z.gun && var_(e.hatir) && e.hatir.length > 1 ? null : kis === "alarm" && !var_(e.hatir) ? { ne: "alarm", z: z.z } : { ne: "zaman", z: z.z, gun: z.gun }; }
    if (kis === "alarm") return null;
  }
  const ham = r => { s.al(r); return s.metin.replace(/\s+/g, " ").trim(); };
  if (var_(e.liste)) {
    let m; if (m = /^ (?:onu |bunu |ondan )?(\d+ (?:tane|paket|kilo|kg|litre|lt|adet|kutu|sise|koli|gram|ekmek))(?: olsun| yap| al| yaz)? $/.exec(q)) return { ne: "miktar", m: t.replace(/^(?:onu|bunu|ondan)\s+/i, "").replace(/\s+(?:olsun|yap|al|yaz)$/i, "") };
    if (q.trim().split(" ").length <= 7 && !/ (?:saat|yarin|bugun|dun|orada|burada|nerede|neden|nasil|kim|ne|tamam|iyi|hadi|gerek|ben|sen|bana|sana|mi|var|yok mu) /.test(q)) {
      if (ekb) { const l = liste(t.replace(/\s+(?:ekle|yaz|koy|al|olsun)$/i, "")); return l.length ? { ne: "ekle", l } : null; }
      if (m = / (?:da|de)(?: ekle| yaz| koy| olsun| al| lazim)? $/.exec(q)) { const l = liste(t.replace(/\s+(?:da|de)(?:\s+(?:ekle|yaz|koy|olsun|al|lazım))?$/i, "")); return l.length && q.trim().split(" ").length <= 6 ? { ne: "ekle", l } : null; }
      if ((on || son) && !/\d/.test(g) && g.trim()) { const l = liste(t.replace(/^(?:(?:yok|hayır|pardon|yanlış|aslında|dur|onu|bunu)[\s,]+)+/i, "").replace(/\s+(?:olsun|olacak|olacaktı|yap|demek istedim|diyecektim)$/i, "")); return l.length ? { ne: "yerine", l } : null; }
    }
  }
  if (e.not && (ekb || /^ (?:sunu da ekle|sonuna) \S/.test(q))) return { ne: "notEk", m: ham(/^ (?:sunu da ekle|sonuna) /).replace(/\s+(?:ekle|yaz)$/i, "") };
  if (kis === "cevir" && e.k.m) { const m = /^ (?:peki |bir de |ya |onun |bunun )*(\S+[cs][ae])(?:si|sini|ya|ye|si ne|si nedir)?(?: ne| nedir| nasil| cevir)? $/.exec(q), k = m && komutCoz(e.k.m + " " + m[1] + " ne demek", simdi); if (k && k.is === "cevir" && k.dil !== e.k.dil) return { ne: "komut", k: Object.assign(k, { m: e.k.m }) }; const ph = duzHam(metin), p = /^(?:peki|ya)\s+\S/i.test(ph) && ph.split(" ").length <= 9 ? ph.replace(/^(?:peki|ya)[\s,]+/i, "").replace(/\s+(?:ne demek|nasıl denir|nasıl söylenir)$/i, "") : ""; return p ? { ne: "komut", k: Object.assign({}, e.k, { m: p }) } : null; }
  if (kis === "harita" && (ekb ? /^ \S+(?: \S+)? $/ : /^ (?:peki|ya) \S+(?: \S+)? $/).test(" " + duzHam(metin) + " ")) return { ne: "komut", k: { is: "harita", yer: duzHam(metin).replace(/^(?:peki|ya)\s+/i, "") } };
  if (kis === "mesaj" && e.mesaj) { const m = ekb && /^ ()?(.+?) (?:e|a|ye|ya)(?: da| de)?(?: yaz| gonder| at| yolla)? $/.exec(q) || /^ (?:ayni\S* (?:mesaji )?)(.+?) (?:e|a|ye|ya)(?: da| de)?(?: yaz| gonder| at| yolla)? $/.exec(q) || /^ (.+?) (?:e|a|ye|ya) (?:da|de)(?: ayni\S*)?(?: yaz| gonder| at| yolla)? $/.exec(q); const ad = m && (m[2] || m[1]); if (ad && ad.split(" ").length < 4) return { ne: "mesaj", ad }; }
  if (kis === "radyo" && /^ (?:baska|farkli|degistir|sonraki|bunu sevmedim|bunu begenmedim|baska bir sey|bunu degistir)(?: bir| radyo\S*| kanal\S*| sey| bisey)*(?: ac| cal| gec| olsun)? $/.test(q)) return { ne: "radyo" };
  if (kis === "mac" && /^ (?:kiminle|kimle|rakip kim|nerede|saat kacta|kacta)(?: oynuyor\S*| oynayacak\S*)? $/.test(q)) return { ne: "komut", k: e.k };
  return null;
}
if (typeof module !== "undefined") module.exports = { duzeltCoz };
// ---- sayfa tarafı -----------------------------------------------------------------------------------------------------------------
const hamHatir = () => cozJ(yerel("hatirListe"), []).filter(h => h && h.tur !== "ozet" && h.tur !== "is" && !/^og/.test(h.id));
/** Her yeni işten önceki durum: sonradan neyin eklendiği buradan bulunur. */
function duzOnce(k) { S.duz = { h: hamHatir().map(x => x.id), l: K.liste.filter(x => !x.ok).map(x => x.m), n: K.notlar.length, k, z: Date.now(), mesaj: "" }; }
function duzEtki() { const d = S.duz; if (!d || Date.now() - d.z > DUZ_OMUR) return null; const y = hamHatir().filter(x => !x.bitti && !d.h.includes(x.id)); return { hatir: y.filter(x => !x.say), sayac: y.filter(x => x.say), liste: K.liste.filter(x => !x.ok && !d.l.includes(x.m)).map(x => x.m), not: K.notlar.length === d.n + 1 ? K.notlar[0].m : "", k: d.k, mesaj: d.mesaj }; }
async function duzeltIs(m) {
  const e = S.duz ? duzEtki() : null, o = e && duzeltCoz(m, e, Date.now()); if (!o) return false; S.duz.z = Date.now(); const ist = [["isac", "Listeyi aç", "liste"]];
  const koy = l => { l.forEach(h => { yerel("hatirSil", h.id); yerel("hatirEkle", JSON.stringify(h)); }); };
  if (o.ne === "iptal") {
    if (e.hatir.length || e.sayac.length) { const l = e.hatir.concat(e.sayac); l.forEach(h => yerel("hatirSil", h.id)); S.silL = l; de(e.hatir.length ? `${e.hatir[0].m} hatırlatmasını sildim.` : "Sayaç iptal edildi.", { d: [["hatirkoyl", "Geri al", ""]] }); sayacTik(); }
    else if (e.liste.length) { S.eskiListe = K.liste.slice(); K.liste = K.liste.filter(x => x.ok || !e.liste.includes(x.m)); kaydet(); de(`${e.liste.join(", ")} listeden çıktı.`, { d: [["listegeri", "Geri al", ""]] }); }
    else { K.notlar.shift(); kaydet(); de("Son notu sildim."); } S.duz = null; return true;
  }
  if (o.ne === "elle") { de(o.is === "alarm" ? "Alarm telefonun saat uygulamasında duruyor. Oradan kapatman gerekiyor." : "Cüzdan'da “Ekle”ye basmadıysan kaydedilmedi. Bastıysan Cüzdan'dan silebilirsin.", { d: o.is === "alarm" ? [["soyle", "Alarmları aç", "Alarmları göster"]] : [["uygac", "Cüzdan aç", "com.tatlicilar.cuzdan"]] }); return true; }
  if (o.ne === "zaman" || o.ne === "kay") {
    const l = e.hatir.length ? e.hatir : e.sayac, y = l.map(h => { let z = h.z + (o.ms || 0); if (o.ne === "zaman") { if (l.length > 1) { const d = new Date(h.z), n = new Date(o.z); d.setHours(n.getHours(), n.getMinutes(), 0, 0); if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 7); z = d.getTime(); } else z = o.z; } const x = Object.assign({}, h, { z }); if (x.g && (o.gun || o.ms)) x.g = new Date(z).getDate(); return x; });
    if (y.some(h => h.z <= Date.now())) { de("O saat geçmiş oluyor, değiştirmedim. Başka bir saat söyle."); return true; }
    koy(y); if (!e.hatir.length) { de(`Tamam, ${saatYaz(y[0].z)} olunca çalar.`, { k: `<div class="gsk">${ik("saat")}<b class="gs sayi" data-z="${y[0].z}">${kalanYaz(y[0].z - Date.now())}</b></div>`, d: [["sayaciptal", "İptal", y[0].id]] }); sayacTik(); } else de(`Değiştirdim. ${y.map(tekYaz).join(" ve ")}: ${y[0].m}.`, { d: [["hatirgeri", "Sil", y.map(h => h.id).join()]] }); return true;
  }
  if (o.ne === "sure") { const h = e.sayac[0]; let z = h.z - (h.sn || 0) * 1000 + o.sn * 1000; if (z <= Date.now()) z = Date.now() + o.sn * 1000; const x = Object.assign({}, h, { sn: o.sn, z, m: (h.ad ? ilkB(h.ad) + ": süre doldu" : "Süre doldu") + " · " + sureYaz(o.sn) }); koy([x]); de(`Tamam, ${sureYaz(o.sn)} oldu. ${saatYaz(z)} olunca çalar.`, { d: [["sayaciptal", "İptal", x.id]] }); sayacTik(); return true; }
  if (o.ne === "alarm") { alarm({ z: o.z, saat: true, tekrar: "", tah: true }); de("Eski alarm saat uygulamasında duruyor, istemiyorsan oradan kapat.", { d: [["soyle", "Alarmları aç", "Alarmları göster"]] }); S.duz.k = { is: "alarm", z: { z: o.z } }; return true; }
  if (o.ne === "ekle") { const y = o.l.filter(x => !K.liste.some(a => sade(a.m) === sade(x) && !a.ok)); y.forEach(x => K.liste.push({ m: x, ok: false })); kaydet(); de(y.length ? `${y.join(", ")} da listede.` : "Zaten listede.", { d: ist }); return true; }
  if (o.ne === "yerine" || o.ne === "miktar") { const son = e.liste[e.liste.length - 1], i = K.liste.findIndex(x => x.m === son && !x.ok), yeni = o.ne === "miktar" ? [o.m + " " + kucuk(son.replace(/^\d+\s+(?:tane|paket|kilo|kg|litre|lt|adet|kutu|şişe|koli|gram)\s+/i, ""))] : o.l; S.eskiListe = K.liste.slice(); K.liste.splice(i, 1, ...yeni.map(x => ({ m: x, ok: false }))); kaydet(); de(`${son} yerine ${yeni.join(", ")} yazdım.`, { d: [["listegeri", "Geri al", ""]].concat(ist) }); return true; }
  if (o.ne === "notEk") { K.notlar[0].m += ". " + ilkB(o.m); kaydet(); de("Nota ekledim: " + K.notlar[0].m); return true; }
  if (o.ne === "mesaj") { await kisiIs("mesaj", o.ad + " e " + e.mesaj, { sms: e.k.sms }); return true; }
  if (o.ne === "radyo") { const f = await kapi("radyo", "favoriler"), l = f && f.tamam && f.l || []; if (l.length < 2) { de("Geçecek başka favorin yok. Bir radyo adı söyle."); return true; } const b = adBul(e.k.ad || "", l.map((x, i) => ({ ad: x, i }))), y = l[((b ? b.o.i : 0) + 1) % l.length]; S.duz.k = { is: "radyo", ad: y }; await radyo(y); return true; }
  await isle(o.k); if (S.duz) S.duz.k = o.k; return true;
}
