"use strict";
/* Tatlı Asistan — arayüz 20: adlı listeler (K.listeler), "en son ne zaman" defteri (K.defter), yarının özeti, listede ve hatırlatma adında sesle düzeltme.
   İlk yarı saf (ek20Coz: komut.js ek18Coz'dan önce çağırır, sinama/ek20.js sınar), ikinci yarı işi yapar.
   listeler: [{id, ad, l: [{m, ok}]}]   defter: [{id, ad: "Klima filtresini değiştirdim", z: [zaman…, yeni önce], ara (kaç günde bir; 0 yok)}] */
/** Bu adlar alışveriş listesidir ya da liste sözü başka işe aittir. */
const E20ANA = /^(?:alisveris|market|pazar|alacaklar|alinacaklar)$/, E20DIS = / (?:muhasebe|alarm\S*|radyo|kanal|calma|oynatma|izleme|fiyat|kisi|yapilacak\S*|hatirlat\S*|not|notlar\S*|podcast|sarki|muzik|mac|istek|engelli|arama|rehber|musteri|satis|stok|siparis|ilac\S*|hap\S*) /;
const E20LS = "(?:si(?:ne|nden|nde|ni|nin|ndeki)?)", E20EK = "(?:ekle(?:r misin|sene)?|yaz(?:ar misin|sana)?|koy(?:ar misin)?)", E20SIL = "(?:sil(?:er misin)?|cikar(?:ir misin)?|aldim|alindi|kaldir)";
const E20GUN = { pazartesi: 1, sali: 2, carsamba: 3, persembe: 4, cuma: 5, cumartesi: 6, pazar: 0 };
/** Sade sözün yazıldığı gibi hali. */
function e20Asil(metin, soz) { const s = new Soz(metin), i = s.q.indexOf(" " + soz + " "); return i < 0 ? soz : s.o.slice(i + 1, i + 1 + soz.length).replace(/\s+/g, " ").trim(); }
const e20Liste = ad => { const w = zSade(ad), l = typeof K !== "undefined" && K && K.listeler || []; return l.find(x => zSade(x.ad) === w) || null; };
const e20Adsiz = w => w.replace(/^(?:(?:bana|benim|yeni|bir|1|su|bu) )+/, "");
/** Geçmiş zaman, birinci kişi: iş sözü. Para, arama ve sağlık sözleri deftere girmez. */
const E20FIIL = /(?:(?:[aeiu]|[a-z]*[aeiu][a-z]*)(?:dim|dum|tim|tum))$/, E20YOK = / (?:harca\S*|ode\S*|para\S*|lira|tl|aradim|konustum|aldim|sattim|verdim|yedim|ictim|uyudum|uyandim|kalktim|gordum|duydum|dedim|sordum|ilac\S*|hap\S*|asi|doktor\S*|tansiyon\S*|seker\S*|sigara\S*|adet|regl|kilo|mac\S*|sevdim|unuttum|anladim|geldim|gittim|yatirdim|cektim|mesaj\S*|not|notu|notlar\S*|liste\S*|sohbet\S*|gecmisi) /;
/** Sorulmadan da kaydedilecek kadar belirgin ev, araba ve bakım işleri. */
const E20IS = / (?:degistirdim|yikadim|temizledim|supurdum|suladim|yagladim|boyadim|budadim|havalandirdim|bakimini yaptim|bakimini yaptirdim|bakima verdim|yikattim|kestirdim|taktirdim|temizlettim|degistirttim|bileledim|gubreledim) $/;
/** Sözdeki geçmiş gün: {n: kaç gün önce, q: günü çıkmış söz}. */
function e20Gun(q, simdi) {
  let n = 0; const al = r => { const m = r.exec(q); if (m) q = q.replace(m[0], " "); return m; }; let m;
  if (al(/ (?:evvelsi|onceki|evvelki) gun(?= )/)) n = 2; else if (al(/ (?:dun aksam|dun sabah|dun gece|dun)(?= )/)) n = 1; else if (al(/ (?:bu sabah|bu aksam|bu ogle|bugun|az once|demin|simdi|yeni)(?= )/)) n = 0;
  else if ((m = al(/ (\d{1,3}|bir) (gun|hafta|ay) once(?= )/))) n = (m[1] === "bir" ? 1 : Number(m[1])) * (m[2] === "gun" ? 1 : m[2] === "hafta" ? 7 : 30);
  else if ((m = al(/ gecen (hafta|ay)(?= )/))) n = m[1] === "hafta" ? 7 : 30;
  else if ((m = al(/ (?:gecen )?(pazartesi|sali|carsamba|persembe|cuma|cumartesi|pazar)(?: gunu)?(?= )/))) n = (new Date(simdi).getDay() - E20GUN[m[1]] + 7) % 7 || 7;
  return { n, q: q.replace(/ +/g, " ") };
}
function ek20Coz(q, metin, simdi) {
  const V = r => r.test(q); let m;
  // ---- yarının ve günün özeti
  if (V(/^ (?:yarinin ozeti|yarin ozet\S*|yarinim(?: nasil)?|yarin (?:nasil gececek|nasil geciyor|gunum nasil|gunum nasil gececek|beni (?:ne|neler) bekliyor|neler bekliyor)|yarin icin ozet|yarina bakalim|yarina hazirla)(?: (?:ver|soyle|cikar|oku|anlat|beni))* $/)) return { is: "yarinOzet" };
  if (V(/^ (?:gunum|bugun beni (?:ne|neler) bekliyor|beni bugun (?:ne|neler) bekliyor|gunumu (?:anlat|ozetle|soyle)|gunun nasil gececegini soyle|bugunun ozeti|bugunu ozetle)(?: (?:ver|soyle|anlat))* $/)) return { is: "ozet" };
  if (V(/^ aksam ozeti(?: \S+)? $/)) return new Date(simdi).getHours() >= 15 ? { is: "yarinOzet" } : { is: "ozet" };
  // ---- hatırlatmanın adı
  if (/ hatirlat(?:ma|ici)/.test(q)) {
    if ((m = /^ (?:(.+?) )?hatirlat(?:ma|ici)(?:si|yi|mi|sini|ini|m)? (?:iptal|sil) (?:olsun|yap)(?: \S+)? $/.exec(q))) return { is: "hatirSil", f: m[1] || "" };
    if (/ (?:sessiz|sesli|tekrarli|acik|kapali|aktif|pasif) (?:olsun|yap)(?: \S+)? $/.test(q)) return null;
    if ((m = /^ (?:(.+?) )?hatirlat(?:ma|ici)(?:si|yi|mi|sini|ini|m|nin|sinin|min)?(?: (?:yi|i|nin|in))? (?:adini|ismini|sozunu|yazisini) (?:(.+?) )?(?:degistir|yap|olsun|olarak degistir|duzelt)(?: \S+ misin)? $/.exec(q))) return { is: "hatirAd", f: m[1] || "", y: m[2] ? ilkB20(e20Asil(metin, m[2].replace(/ olarak$/, ""))) : "" };
    if ((m = /^ (.+?) hatirlat(?:ma|ici)(?:sini|ini) (.+?) (?:yap|olsun|olarak degistir|diye degistir|olarak duzelt)(?: \S+ misin)? $/.exec(q)) && !/^(?:yeni|bir|1)$/.test(m[1])) { const z = zamanAl(new Soz(m[2]), simdi); return z || /^\d/.test(m[2]) ? (/^(?:her|\d+ \S+ da) /.test(m[2]) ? null : { is: "hatirTasi", f: e20Asil(metin, m[1]), s: m[2] }) : { is: "hatirAd", f: m[1], y: ilkB20(e20Asil(metin, m[2])) }; }
    return null;
  }
  // ---- adlı listeler
  if (V(/ liste/) && !E20DIS.test(q)) {
    const A = ad => ({ ad: ilkB20(e20Asil(metin, ad)) }), gec = w => w && !E20ANA.test(w) && w.split(" ").length <= 3 && !/^(?:ne|hangi|kac|bu|su|o|son|bos)$/.test(w) && !/ (?:ekle|yaz|sil|ve|al|icin) /.test(" " + w + " ");
    if (V(/^ (?:butun |tum )?listelerim(?:i|de)?(?: (?:goster|neler|ne|ac|oku|soyle|listele|var|hangileri))* $|^ (?:kac|hangi|ne) liste(?:m|lerim) var $/)) return { is: "listeler" };
    if ((m = /^ (?:(?:bana|bir|1|yeni) )*(\S+(?: \S+){0,2}?) liste(?:si)? (?:olustur|yap|kur|baslat|hazirla|ac)(?:ar misin|ur misun|sana)? $/.exec(q)) && gec(e20Adsiz(m[1])) && !(/ ac(?:ar misin)? $/.test(q) && e20Liste(e20Adsiz(m[1])))) return Object.assign({ is: "listeYeni" }, A(e20Adsiz(m[1])));
    if ((m = /^ (?:bana )?yeni (?:bir )?liste (?:olustur|yap|kur|ac|baslat)(?: adi)? (\S+(?: \S+){0,2}) $/.exec(q)) && gec(m[1])) return Object.assign({ is: "listeYeni" }, A(m[1].replace(/ olsun$/, "")));
    // düzeltme: "listede süt yerine yoğurt yaz", "listedeki ekmeği 2 yap", "nalbur listesindeki çiviyi vida yap"
    if ((m = new RegExp("^ (?:(.+?) )?liste(?:de|deki|mde|mdeki|sinde|sindeki|den) (.+?) yerine (.+?) (?:yaz|yap|olsun|koy|ekle)(?:ar misin|sana)? $").exec(q))) { const ad = m[1] ? e20Adsiz(m[1]) : ""; if (!ad || E20ANA.test(ad) || e20Liste(ad)) return { is: "listeDuz", ad: ad && !E20ANA.test(ad) ? ad : "", eski: m[2], yeni: ilkB20(e20Asil(metin, m[3])) }; }
    if ((m = new RegExp("^ (?:(.+?) )?liste(?:de|deki|mde|mdeki|sinde|sindeki) (\\S+ .+?) (?:yap|olsun|olarak degistir|diye degistir)(?:ar misin|sana)? $").exec(q))) { const ad = m[1] ? e20Adsiz(m[1]) : ""; if (!ad || E20ANA.test(ad) || e20Liste(ad)) return { is: "listeDuz", ad: ad && !E20ANA.test(ad) ? ad : "", soz: e20Asil(metin, m[2]) }; }
    if ((m = /^ (?:liste(?:ye|me) (?:geri|tekrar|yeniden) (?:koy|ekle|yaz|al) (.+?)|(.+?) liste(?:ye|me) (?:geri|tekrar|yeniden) (?:koy|ekle|yaz|al)|liste(?:ye|me) (.+?) (?:geri|tekrar|yeniden) (?:koy|ekle|yaz|al)) $/.exec(q)) && !/ liste/.test(" " + (m[1] || m[2] || m[3]))) return { is: "listeGeri", l: liste(e20Asil(metin, m[1] || m[2] || m[3])) };
    // ekle ve çıkar
    if (/[,;](?!\d)/.test(metin) && V(/ listesi(?:ne|nden) /)) return komutCoz(String(metin).replace(/\s*[,;](?!\d)\s*(?:ve\s+)?/g, " ve "), simdi);
    for (const [ek, is, fiil] of [["ne", "adliEkle", E20EK], ["nden", "adliSil", E20SIL]]) {
      if ((m = new RegExp("^ (.+?) listesi" + ek + " (.+?) " + fiil + " $").exec(q)) && gec(e20Adsiz(m[1]))) return Object.assign({ is, l: liste(e20Asil(metin, m[2])) }, A(e20Adsiz(m[1])));
      if ((m = new RegExp("^ (.+?) listesi" + ek + " " + fiil + " $").exec(q))) { const w = m[1].split(" "); for (let i = Math.max(1, w.length - 3); i < w.length; i++) { const ad = w.slice(i).join(" "); if (e20Liste(ad) || i === w.length - 1 && gec(ad) && is === "adliEkle") return Object.assign({ is, l: liste(e20Asil(metin, w.slice(0, i).join(" "))) }, A(ad)); } }
    }
    if ((m = /^ (.+?) liste(?:si|sini|sinde|m|mi|mde)(?: (.+?))? $/.exec(q))) { const ad = e20Adsiz(m[1]), x = e20Liste(ad), f = m[2] || ""; if (x) {
      if (/^(?:tamamen |komple )?(?:sil|kaldir)(?:er misin)?$/.test(f)) return { is: "adliKaldir", ad: x.ad }; if (/^(?:temizle|bosalt|sifirla)$/.test(f)) return { is: "adliBosalt", ad: x.ad }; if (/^(?:gonder|paylas|yolla)$/.test(f)) return { is: "adliPay", ad: x.ad };
      if (!f || /^(?:ne var|neler var|ne|oku|goster|ac|soyle|bak|kac sey var)$/.test(f)) return { is: "adliGoster", ad: x.ad }; } else if (gec(ad) && /^(?:ne var|neler var|oku|goster)$/.test(f)) return { is: "adliGoster", ad: ilkB20(e20Asil(metin, ad)) }; }
    return null;
  }
  // ---- en son ne zaman
  if (V(/^ (?:defterim|defteri ac|defterimi (?:ac|goster)|yaptigim isler|yaptigim isleri goster|en son ne zaman yaptim defteri|defterde ne var) $/)) return { is: "defterAc" };
  if (E20YOK.test(q)) return null;
  if ((m = /^ (?:(.+?) )?en son ne zaman (.+?) $/.exec(q)) || (m = /^ (?:(.+?) )?(?:son|en son) ne zaman (.+?) $/.exec(q))) { const t = (m[1] ? m[1] + " " : "") + m[2]; return E20FIIL.test(m[2].split(" ").pop()) && t.split(" ").length > 1 ? { is: "defterSor", m: t } : null; }
  if ((m = /^ (.+? \S+m[ae]y[ae]li) (?:kac gun|ne kadar|kac hafta|kac ay)(?: (?:oldu|olmus|gecti))? $/.exec(q))) return { is: "defterSor", m: m[1] };
  const kay = /^(.*?) (?:deftere (?:yaz|kaydet|ekle|not et)|diye kaydet|kaydet) $/.exec(q), g = e20Gun(kay ? kay[1] + " " : q, simdi), son = g.q.trim().split(" ").pop() || "";
  if (g.n < 3700 && g.q.trim().split(" ").length > 1 && g.q.trim().split(" ").length < 8 && !/\d| (?:mi|mu|niye|neden|nasil|kim|ne|keske|galiba|sonra|gibi|ama|cunku|ve) /.test(g.q) && (/ deftere /.test(q) ? E20FIIL.test(son) : E20IS.test(g.q) || !!kay && / (?:goturdum|yaptim|yaptirdim|doldurdum|taktim|onardim|kurdum) $/.test(g.q))) {
    const w = g.q.trim().split(" "), s = new Soz(metin), sz = s.o.trim().split(/\s+/), sq = s.q.trim().split(/\s+/); let i = 0; const l = []; for (let j = 0; j < sq.length && i < w.length; j++) if (sq[j] === w[i]) { l.push(sz[j]); i++; }
    return { is: "defterYaz", m: ilkB20(i === w.length ? l.join(" ") : g.q.trim()), n: g.n };
  }
  return null;
}
const ilkB20 = s => { s = String(s || "").trim(); return s.charAt(0).toLocaleUpperCase("tr") + s.slice(1); };
const E20DUR = /^(?:en|son|bir|1|bugun|ben|benim|evin|evdeki|yaptim|yapmayali|yaptirdim)$/, e20Kelime = s => zSade(s).split(/[^a-z0-9]+/).filter(x => x.length > 1 && !E20DUR.test(x));
/** Aynı kökten mi: "filtresini" ~ "filtre", "yıkadım" ~ "yıkamayalı", "çiçeği" ~ "çiçek". */
function e20Kok(a, b) { let n = 0; const k = Math.min(a.length, b.length); while (n < k && a[n] === b[n]) n++; return n >= Math.max(2, k - 1) || n >= 4 && n >= k - 3; }
/** Sözün deftardeki karşılıkları: bütün sözcükleri geçenler, en yeni önce. */
function defterBul(l, soz) { const w = e20Kelime(soz); return !w.length ? [] : l.filter(d => { const y = e20Kelime(d.ad); return w.every(x => y.some(v => e20Kok(x, v))); }).sort((a, b) => b.z[0] - a.z[0]); }
/** Aynı iş mi (iki yönde de bütün sözcükler tutar). */
const defterAyni = (l, ad) => defterBul(l, ad).find(d => { const y = e20Kelime(ad); return e20Kelime(d.ad).every(v => y.some(x => e20Kok(x, v))); }) || null;
/** "sütü yoğurt": listede olan parçayı bulur. {i, yeni} ya da null. Yalnız sayı gelirse adı korunur ("ekmeği 2" → "2 ekmek"). */
function listeDuzBul(l, eski, yeni) {
  const kel = s => zSade(s).split(/[^a-z0-9]+/).filter(Boolean), uy = (w, m) => { const y = kel(m).filter(x => !/^\d/.test(x)); return w.length && w.every(x => y.some(v => e20Kok(x, v))); }, bul = w => { const c = l.map((x, i) => ({ x, i })).filter(o => !o.x.ok && uy(w, o.x.m)); return c.sort((a, b) => kel(a.x.m).length - kel(b.x.m).length)[0] || null; };
  const son = (o, y) => { y = y.trim(); const s = /^(\d+(?:[.,]\d+)?)(?:\s+(tane|adet|paket|kilo|kg|litre|lt|kutu|şişe|koli|gram))?$/i.exec(y); return { i: o.i, yeni: s ? y + " " + o.x.m.replace(/^\d+(?:[.,]\d+)?\s*(?:(?:tane|adet|paket|kilo|kg|litre|lt|kutu|şişe|koli|gram)\s+)?/i, "").replace(/^./, c => c.toLocaleLowerCase("tr")) : ilkB20(y) }; };
  if (yeni) { const o = bul(kel(eski)); return o ? son(o, yeni) : null; }
  const w = String(eski).trim().split(/\s+/); for (let n = w.length - 1; n > 0; n--) { const o = bul(kel(w.slice(0, n).join(" "))); if (o) return son(o, w.slice(n).join(" ")); } return null;
}
if (typeof module !== "undefined") module.exports = { ek20Coz, defterBul, defterAyni, listeDuzBul };

// ---- işi yapan yarı (yalnız uygulamada) ------------------------------------------------------------------------------------------
function ek20Onar() {
  K.listeler = (Array.isArray(K.listeler) ? K.listeler : []).filter(x => x && x.id && x.ad).map(x => Object.assign(x, { ad: String(x.ad), l: (Array.isArray(x.l) ? x.l : []).filter(y => y && y.m) }));
  K.defter = (Array.isArray(K.defter) ? K.defter : []).filter(x => x && x.id && x.ad).map(x => Object.assign(x, { ad: String(x.ad), z: (Array.isArray(x.z) ? x.z : []).map(Number).filter(z => z > 0).sort((a, b) => b - a), ara: Number(x.ara) > 0 ? Math.round(Number(x.ara)) : 0 })).filter(x => x.z.length);
}
/** Değişmeden önceki hal; dönen işlev geri koyar. */
const e20An = ad => { const y = JSON.stringify(K[ad]); let son = null; const g = () => { K[ad] = son == null || son === JSON.stringify(K[ad]) ? JSON.parse(y) : ucBirles(JSON.parse(y), JSON.parse(son), K[ad]); kaydet(); }; g.isaret = () => { son = JSON.stringify(K[ad]); }; return g; };
/** Geri alma sohbette durur; o sırada elle ekleneni silmesin: o, işlemden önceki; s, işlemden hemen sonraki; n, şimdiki. Yalnız o işlemin yaptığı geri çevrilir. */
function ucBirles(o, s, n) {
  const ayni = (a, b) => JSON.stringify(a) === JSON.stringify(b); if (ayni(n, s)) return o; if (ayni(o, s)) return n;
  if (Array.isArray(n)) {
    const harita = l => { const m = new Map(), c = {}; (Array.isArray(l) ? l : []).forEach(x => { const a = x && typeof x === "object" ? x.id || x.m || x.ad : String(x); c[a] = (c[a] || 0) + 1; m.set(a + "#" + c[a], x); }); return m; }, O = harita(o), S_ = harita(s), N = harita(n), r = [];
    N.forEach((x, a) => { if (!S_.has(a)) r.push(x); else if (O.has(a)) r.push(ucBirles(O.get(a), S_.get(a), x)); else if (!ayni(x, S_.get(a)) && x && Array.isArray(x.l)) r.push(Object.assign({}, x, { l: ucBirles([], S_.get(a).l, x.l) })); else if (!ayni(x, S_.get(a)) && x && Array.isArray(x.z)) r.push(Object.assign({}, x, { z: ucBirles([], S_.get(a).z, x.z) })); });
    [...O.keys()].forEach((a, i) => { if (!S_.has(a) && !N.has(a)) r.splice(Math.min(i, r.length), 0, O.get(a)); }); return r;
  }
  if (n && typeof n === "object" && o && s) { const r = {}; for (const a of new Set(Object.keys(n).concat(Object.keys(o)))) { const v = a in n ? a in o || a in s ? ucBirles(o[a], s[a], n[a]) : n[a] : a in s ? undefined : o[a]; if (v !== undefined) r[a] = v; } return r; }
  return n;
}
const e20Geri = (t, o, geri) => { if (geri.isaret) geri.isaret(); S.e20G = geri; de(t, Object.assign({}, o, { d: (o && o.d || []).concat([["e20geri", "Geri al", ""]]) })); };
const e20Ac = x => ["listeac", "Listeyi aç", x.id];
function listeKur(ad) { const x = { id: ozelKimlik(), ad: ilkB(ad).slice(0, 40), l: [] }; K.listeler.push(x); return x; }
function defterYaz(ad, z) { let d = defterAyni(K.defter, ad); if (!d) { d = { id: ozelKimlik(), ad: ilkB(ad).slice(0, 80), z: [], ara: 0 }; K.defter.push(d); } if (!d.z.some(x => gunBas(x) === gunBas(z))) d.z = d.z.concat(z).sort((a, b) => b - a).slice(0, 60); return d; }
const onceYaz = z => { const n = gunFark(z, Date.now()); return n <= 0 ? "bugün" : n === 1 ? "dün" : n < 60 ? n + " gün önce" : n < 730 ? Math.round(n / 30.4) + " ay önce" : Math.floor(n / 365) + " yıl önce"; };
/** Aradan geçen süreye göre: sırası geldi mi, kaç gün kaldı. */
const defterKalan = d => d.ara ? d.ara - gunFark(d.z[0], Date.now()) : null, defterGelen = () => K.defter.filter(d => d.ara && defterKalan(d) <= 0);
async function yarinOzet() {
  const o = await ozetTopla(), g = new Date(); g.setDate(g.getDate() + 1); const y = x => kalanGun(x.z) === 1, l = [], hv = o.hava && o.hava.g.find(x => kalanGun(x.z) === 1), h = hatirlar().filter(x => !x.bitti && y(x)), oz = ozelGunler().filter(y), od = o.od.filter(y), sn = o.son.filter(y);
  l.push("Yarın " + g.toLocaleDateString("tr-TR", { weekday: "long" }) + "."); if (hv) l.push(`Hava ${gunHava(hv)}.`); l.push(h.length ? `${h.length} hatırlatman var: ${h.slice(0, 3).map(x => saatYaz(x.z) + " " + x.m).join(", ")}${h.length > 3 ? " ve " + (h.length - 3) + " tane daha" : ""}.` : "Hatırlatman yok.");
  if (oz.length) l.push("Özel gün: " + oz.map(x => x.o.ad).join(", ") + "."); if (od.length) l.push(`Ödemen var: ${od.slice(0, 3).map(x => x.ad + (x.t ? " " + tl(x.t) : "")).join(", ")}.`); if (sn.length) l.push("Son günü: " + sn.slice(0, 3).map(x => x.ad).join(", ") + ".");
  de(l.join(" "), { d: h.length ? [["isac", "Hatırlatmalar", "hatir"]] : [] });
}
async function ek20Is(k) {
  switch (k.is) {
    case "yarinOzet": await yarinOzet(); return true;
    case "listeler": { const l = K.listeler, a = K.liste.filter(x => !x.ok).length; de(l.length ? `Alışverişten başka ${l.length} listen var: ${l.map(x => x.ad).join(", ")}.` : "Yalnız alışveriş listen var. “Tatil listesi oluştur” dersen yenisini açarım.", { d: [["listeac", `Alışveriş (${a})`, ""]].concat(l.slice(0, 5).map(x => ["listeac", `${x.ad} (${x.l.filter(y => !y.ok).length})`, x.id])) }); return true; }
    case "listeYeni": { const v = e20Liste(k.ad); if (v) { de(`${v.ad} listen zaten var.`, { d: [e20Ac(v)] }); return true; } const g = e20An("listeler"), x = listeKur(k.ad); kaydet(); S.bek = { tur: "adliEk", ad: x.ad }; e20Geri(`${x.ad} listesini açtım. Ne ekleyeyim?`, { d: [e20Ac(x)], dinle: true }, g); return true; }
    case "adliEkle": { if (!k.l.length) { S.bek = { tur: "adliEk", ad: k.ad }; de(`${k.ad} listesine ne ekleyeyim?`, { dinle: true }); return true; } const g = e20An("listeler"); let x = e20Liste(k.ad); const yeni = !x; if (!x) x = listeKur(k.ad); const ek = k.l.filter(m => !x.l.some(y => !y.ok && sade(y.m) === sade(m))); ek.forEach(m => x.l.push({ m, ok: false })); kaydet(); if (!ek.length) de(`${k.l.join(", ")} zaten ${x.ad} listesinde.`, { d: [e20Ac(x)] }); else e20Geri(`${ek.join(", ")} ${yeni ? "yeni " : ""}${x.ad} listesine eklendi.`, { d: [e20Ac(x)] }, g); return true; }
    case "listeGeri": { const g = e20An("liste"), c = [], yok = []; for (const m of k.l) { const w = e20Kelime(m), y = w.length && K.liste.find(x => x.ok && w.every(v => e20Kelime(x.m).some(u => e20Kok(v, u)))); if (y) { y.ok = false; c.push(y.m); } else yok.push(m); } yok.forEach(m => { if (!K.liste.some(x => !x.ok && sade(x.m) === sade(m))) K.liste.push({ m, ok: false }); }); kaydet(); e20Geri(`${c.concat(yok).join(", ")} yine listede.`, { d: [["isac", "Listeyi aç", "liste"]] }, g); return true; }
    case "adliSil": { if (!e20Liste(k.ad)) return ek20Is({ is: "adliGoster", ad: k.ad }); const x = e20Liste(k.ad), g = e20An("listeler"), c = []; for (const m of k.l) { const b = adBul(m, x.l.filter(y => !y.ok).map(y => ({ ad: y.m, y }))); if (b) { b.o.y.ok = true; c.push(b.o.y.m); } } kaydet(); if (c.length) e20Geri(`${c.join(", ")} ${x.ad} listesinden çıktı.`, {}, g); else de(`${x.ad} listesinde bulamadım.`, { d: [e20Ac(x)] }); return true; }
    case "adliGoster": { const x = e20Liste(k.ad); if (!x) { de(`${k.ad} adında bir listen yok.`, { d: [["soyle", "Oluştur", `${k.ad} listesi oluştur`]] }); return true; } const a = x.l.filter(y => !y.ok); de(a.length ? `${x.ad} listende ${a.length} şey var: ${a.map(y => y.m).join(", ")}.` : `${x.ad} listen boş.`, { d: [e20Ac(x)].concat(a.length ? [["e20pay", "Gönder", x.id]] : []) }); return true; }
    case "adliBosalt": case "adliKaldir": { const x = e20Liste(k.ad), g = e20An("listeler"); if (k.is === "adliBosalt") x.l = []; else K.listeler = K.listeler.filter(y => y !== x); kaydet(); e20Geri(`${x.ad} listesi ${k.is === "adliBosalt" ? "boşaltıldı" : "silindi"}.`, {}, g); return true; }
    case "adliPay": { const x = e20Liste(k.ad); if (!x.l.some(y => !y.ok)) de(`${x.ad} listen boş.`); else { e20Pay(x); de(`${x.ad} listesini kime göndereceğini seç.`, { sessiz: true }); } return true; }
    case "listeDuz": { const x = k.ad ? e20Liste(k.ad) : null, l = x ? x.l : K.liste, g = e20An(x ? "listeler" : "liste"), r = listeDuzBul(l, k.eski || k.soz, k.yeni); if (!r) { de("Listede onu bulamadım.", { d: [x ? e20Ac(x) : ["isac", "Listeyi aç", "liste"]] }); return true; } const eski = l[r.i].m; l[r.i].m = r.yeni; kaydet(); e20Geri(`${eski} yerine ${r.yeni} yazdım.`, { d: [x ? e20Ac(x) : ["isac", "Listeyi aç", "liste"]] }, g); return true; }
    case "hatirAd": hatirAdla(k); return true;
    case "defterYaz": { const d0 = new Date(); if (k.n) d0.setHours(12, 0, 0, 0); d0.setDate(d0.getDate() - k.n); const g = e20An("defter"), v = defterAyni(K.defter, k.m), on = v ? v.z.find(z => gunFark(z, d0.getTime()) > 0) : 0, d = defterYaz(k.m, d0.getTime()); kaydet(); e20Geri(`Deftere yazdım: ${d.ad}, ${onceYaz(d0.getTime())}.${on ? ` Bir öncekinden bu yana ${gunFark(on, d0.getTime())} gün geçmiş.` : ""}`, { d: [["defterac", "Defteri aç", ""]] }, g); return true; }
    case "defterSor": { const l = defterBul(K.defter, k.m); if (!l.length) { de("Bunu deftere yazmamışsın. Yaptığında “arabayı bugün yıkadım” gibi söyle, sonra sorunca kaç gün olduğunu söylerim.", { d: [["defterac", "Defteri aç", ""]] }); return true; } const d = l[0], n = defterKalan(d); de(`${d.ad}: ${onceYaz(d.z[0])}, ${tarihYaz(d.z[0], true)}.${n == null ? "" : n <= 0 ? " Sırası geldi." : ` Sırasına ${n} gün var.`}`, { k: l.length > 1 ? satH(l.slice(1, 5).map(x => [x.ad, onceYaz(x.z[0])])) : "", d: [["defterac", "Defteri aç", ""]] }); return true; }
    case "defterAc": S.yol = []; S.sekme = "isler"; sayfaAc("defter"); return true;
  }
  return false;
}
function hatirAdla(k) {
  const l = hatirlar().filter(h => !h.bitti); if (!l.length) return de("Bekleyen hatırlatman yok."); const h = k.f ? hatirEsle(k.f, l) : l.length === 1 ? l[0] : null;
  if (!h) return de(k.f ? `“${k.f}” diye bir hatırlatma bulamadım.` : "Birden çok hatırlatman var. “Toptancı hatırlatmasını kargocu yap” gibi söyle.", { k: satH(l.slice(0, 5).map(x => [x.m, "", tekYaz(x)])), d: [["isac", "Listeyi aç", "hatir"]] });
  if (!k.y) { S.bek = { tur: "hatirAd", h }; return de(`“${h.m}” yerine ne yazayım?`, { dinle: true }); } hatirYaz(h, Object.assign({}, h, { m: k.y })); de(`Hatırlatma artık “${k.y}”, ${tekYaz(h)}.`, { d: [["hatireski", "Geri al", ""]] });
}
async function ek20Bek(b, k, m) {
  if (b.tur !== "adliEk" && b.tur !== "hatirAd") return undefined; if (k.is === "hayir") { de("Tamam."); return true; }
  if (b.tur === "hatirAd") { if (k.is !== "bilinmiyor" && k.is !== "ara" && k.is !== "defterYaz") return false; hatirAdla({ f: b.h.m, y: ilkB(String(m).replace(/[.?!]+$/, "").trim()) }); return true; }
  if (k.is !== "bilinmiyor" && k.is !== "listeEkle") return false; await ek20Is({ is: "adliEkle", ad: b.ad, l: k.is === "listeEkle" ? k.l : liste(m.replace(/,/g, " ve ")) }); return true;
}
const e20Pay = x => yerel("paylas", x.ad + " listesi\n" + x.l.filter(y => !y.ok).map(y => "• " + y.m).join("\n"));

// ---- İşlerim › Listeler: alışverişin üstünde liste seçimi, adlı liste gövdesi
const e20Secili = () => K.listeler.find(x => x.id === S.lst) || null;
const listeSecH = () => { const s = e20Secili(); if (s) setTimeout(() => { const e = $('.sec[data-a="listeac"]'); if (e) e.parentNode.scrollLeft = e.offsetLeft - (e.parentNode.clientWidth - e.offsetWidth) / 2; }, 0); return cipler("listeac", [["", "Alışveriş"]].concat(K.listeler.map(x => [x.id, x.ad])), s ? s.id : "", true).replace(/<\/div>$/, '<button data-a="listeyenip">+ Yeni liste</button></div>'); };
function adliH(x) {
  return `<form data-g="adliek"><label class="ara">${ik("arti")}<input id="f_adl" enterkeyhint="done" placeholder="${kac(x.ad)} listesine ekle"><button aria-label="Ekle">${ik("arti")}</button></label></form>${x.l.length ? `<div class="grp" style="margin-top:12px">${x.l.map((y, i) => `<button class="sat ${y.ok ? "ok2" : ""}" data-a="adliis" data-v="${i}" role="checkbox" aria-checked="${y.ok}"><i class="kut">${y.ok ? ik("tamam") : ""}</i><span><b>${kac(y.m)}</b></span></button>`).join("")}</div><div class="cift"><button class="iki" data-a="adlitem">${x.l.some(y => y.ok) ? "Bitenleri sil" : "Listeyi boşalt"}</button><button class="ana" data-a="e20pay" data-v="${kac(x.id)}">${ik("paylas")}Gönder</button></div>` : bos("liste", "Liste boş", `“${x.ad} listesine … ekle” de ya da yukarıya yaz.`)}<button class="bag tek" data-a="listeadp">Adını değiştir ya da sil</button>`;
}
// ---- En son ne zaman sayfası
const defterP = { ciz: () => { const l = K.defter.slice().sort((a, b) => (defterKalan(a) == null ? 1e6 : defterKalan(a)) - (defterKalan(b) == null ? 1e6 : defterKalan(b)) || b.z[0] - a.z[0]); return `${ust("En son ne zaman", yuv("defterpen", "arti", "İş ekle", 'data-v=""'))}<p class="not" style="padding-top:0">Yaptığın işin gününü yaz; “arabayı en son ne zaman yıkadım” diye sor.</p>${l.length ? `<div class="grp">${l.map(d => { const n = defterKalan(d); return `<div class="sat hzl"><button class="hza" data-a="defterpen" data-v="${kac(d.id)}"><span><b>${kac(d.ad)}</b><small class="${n != null && n <= 0 ? "e20g" : ""}">${ilkB(onceYaz(d.z[0]))}${n == null ? "" : n <= 0 ? " · sırası geldi" : ` · ${n} gün sonra yine`}</small></span></button>${yuv("defterbugun", "tamam", d.ad + ": bugün yaptım", `data-v="${kac(d.id)}"`)}</div>`; }).join("")}</div>` : bos("gecmis", "Defter boş", "“Klima filtresini bugün değiştirdim” de ya da artıya dokun.")}`; } };
function defterPen(id) {
  const d = K.defter.find(x => x.id === id) || null; S.dfr = d ? d.id : "";
  pencere("defter", `<h2>${d ? "İş" : "Yeni iş"}</h2>${alan("df_ad", "Ne yaptın", d ? d.ad : "", 'maxlength="80" placeholder="Klima filtresini değiştirdim"')}${alan("df_z", d ? "Yeni gün ekle" : "Ne zaman", d ? "" : yerelZ(Date.now()), `type="date" max="${yerelZ(Date.now())}"`)}${alan("df_ara", "Kaç günde bir (isteğe bağlı)", d && d.ara ? d.ara : "", 'inputmode="numeric" maxlength="4" placeholder="90"')}${d ? `<h2 class="bs">Yaptığın günler</h2><div class="grp e20k">${d.z.slice(0, 12).map(z => `<div class="sat"><span><b>${tarihYaz(z, true)}</b><small>${ilkB(onceYaz(z))}</small></span>${d.z.length > 1 ? yuv("deftergunsil", "cop", tarihYaz(z, true) + " sil", `data-v="${z}"`) : ""}</div>`).join("")}</div>` : ""}<div class="cift">${d ? '<button class="iki" data-a="deftersil">Sil</button>' : '<button class="iki" data-a="kapat">Vazgeç</button>'}<button class="ana" data-a="defterkay">Kaydet</button></div>`);
}
const defterSatir = () => { const n = defterGelen().length; return satir("defterac", "gecmis", "En son ne zaman", n ? n + " işin sırası geldi" : K.defter.length ? K.defter.length + " iş" : "Yaptığın işlerin günü"); };
const EK20_TIK = {
  e20geri: () => { const g = S.e20G; if (!g) { serit("Geri alınacak bir şey yok"); return; } S.e20G = null; if (S.bek && S.bek.tur === "adliEk") S.bek = null; g(); de("Geri aldım.", { sessiz: true }); }, e20pay: d => { const x = K.listeler.find(y => y.id === d.v); if (!x) return; if (!x.l.some(y => !y.ok)) serit("Listede gönderilecek bir şey yok"); else e20Pay(x); },
  listeac: d => { S.lst = d.v; S.isT = "liste"; S.yol = []; S.sekme = "isler"; ciz(); }, adliis: d => { const x = e20Secili(), y = x && x.l[d.v]; if (!y) return; y.ok = !y.ok; kaydet(); ciz(); },
  adlitem: () => { const x = e20Secili(), g = e20An("listeler"); if (!x) return; x.l = x.l.some(y => y.ok) ? x.l.filter(y => !y.ok) : []; kaydet(); ciz(); serit("Silindi", "Geri al", () => { g(); ciz(); }); },
  listeyenip: () => { S.lad = ""; pencere("listead", `<h2>Yeni liste</h2><form data-g="listead">${alan("l_ad", "Adı", "", 'maxlength="40" enterkeyhint="done" placeholder="Tatil, nalbur, okul…"')}<button class="ana genis">Oluştur</button></form>`); },
  listeadp: () => { const x = e20Secili(); if (!x) return; S.lad = x.id; pencere("listead", `<h2>Liste</h2><form data-g="listead">${alan("l_ad", "Adı", x.ad, 'maxlength="40" enterkeyhint="done"')}<div class="cift"><button type="button" class="iki" data-a="listeyok">Listeyi sil</button><button class="ana">Kaydet</button></div></form>`); },
  listeyok: () => { const x = K.listeler.find(y => y.id === S.lad), g = e20An("listeler"); if (!x) return; K.listeler = K.listeler.filter(y => y !== x); S.lst = ""; kaydet(); pencereKapat(); ciz(); serit(x.ad + " listesi silindi", "Geri al", () => { g(); S.lst = x.id; ciz(); }); },
  defterac: () => { S.sekme = "isler"; S.yol = []; sayfaAc("defter"); }, defterpen: d => defterPen(d.v),
  defterbugun: d => { const x = K.defter.find(y => y.id === d.v), g = e20An("defter"); if (!x) return; if (x.z.some(z => gunFark(z, Date.now()) === 0)) { serit("Bugün zaten yazılı"); return; } x.z.unshift(Date.now()); x.z = x.z.slice(0, 60); kaydet(); ciz(); serit("Bugün yazıldı", "Geri al", () => { g(); ciz(); }); },
  defterkay: () => { const ad = deger("df_ad").trim(), gz = deger("df_z"), as = deger("df_ara").trim(), ara = as ? Number(as) : 0, z = gz ? new Date(gz + "T12:00").getTime() : 0, d = K.defter.find(x => x.id === S.dfr), g = e20An("defter"); if (!ad) { serit("Ne yaptığını yaz"); return; } if (!d && !z) { serit("Gününü seç"); return; } if (z && gunFark(z, Date.now()) < 0) { serit("Gelecek bir gün olamaz"); return; } if (!(ara >= 0 && ara <= 3650 && ara % 1 === 0)) { serit("Gün sayısını rakamla yaz"); return; }
    if (d) { d.ad = ilkB(ad); d.ara = ara; if (z && !d.z.some(x => gunBas(x) === gunBas(z))) d.z = d.z.concat(z).sort((a, b) => b - a).slice(0, 60); } else { const y = defterYaz(ad, z); if (ara) y.ara = ara; } kaydet(); pencereKapat(); ciz(); serit("Kaydedildi", "Geri al", () => { g(); ciz(); }); },
  deftergunsil: d => { const x = K.defter.find(y => y.id === S.dfr), g = e20An("defter"); if (!x || x.z.length < 2) return; x.z = x.z.filter(z => z !== Number(d.v)); kaydet(); pencereKapat(); ciz(); serit("Gün silindi", "Geri al", () => { g(); ciz(); }); },
  deftersil: () => { const g = e20An("defter"); K.defter = K.defter.filter(x => x.id !== S.dfr); kaydet(); pencereKapat(); ciz(); serit("Silindi", "Geri al", () => { g(); ciz(); }); }
};
const EK20_GONDER = {
  adliek: () => { const x = e20Secili(), l = liste(deger("f_adl").replace(/,/g, " ve ")); if (!x || !l.length) return; const cift = l.filter(m => x.l.some(y => !y.ok && sade(y.m) === sade(m))); l.filter(m => !cift.includes(m)).forEach(m => x.l.push({ m, ok: false })); kaydet(); if (cift.length) serit(cift.join(", ") + " zaten listede"); $("#f_adl").value = ""; ciz(); },
  listead: () => { const ad = ilkB(deger("l_ad").trim()), v = e20Liste(ad); if (!ad) return; if (E20ANA.test(zSade(ad)) || v && v.id !== S.lad) { serit("Bu adda bir listen var"); return; } if (S.lad) { const x = K.listeler.find(y => y.id === S.lad); if (x) x.ad = ad; } else S.lst = listeKur(ad).id; kaydet(); pencereKapat(); ciz(); }
};
