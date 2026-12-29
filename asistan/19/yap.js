"use strict";
/* Komutları yerine getirir ve yanıt verir. Çözümleme komut.js'te; para bilgisi Tatlı Cüzdan'dan sorulur, bu telefondan çıkmaz. */
async function agM(u) { const r = await fetch("veri/ag?u=" + encodeURIComponent(u)); if (!r.ok) throw new Error("ağ"); const m = await r.text(); if (!m) throw new Error("boş"); return m; }
const ag = async u => JSON.parse(await agM(u));
const SOR = {}; let sorNo = 0;
window.kapiGeldi = (no, m) => { const f = SOR[no]; delete SOR[no]; if (f) f(cozJ(m, null)); };
/** Öbür Tatlı uygulamasına soru; uygulama yok ya da eskiyse null. */
const kapi = (uyg, is, soz) => new Promise(c => { const no = ++sorNo; SOR[no] = c; if (!yerelVar("kapi")) { delete SOR[no]; c(null); return; } setTimeout(() => { if (SOR[no]) { delete SOR[no]; c(null); } }, 8000); yerel("kapi", no, uyg, is, soz || ""); });
const EKSIK = { cuzdan: "Tatlı Cüzdan", tarayici: "Tatlı Tarayıcı", radyo: "Tatlı Radyo", podcast: "Tatlı Podcast", arac: "Tatlı Araç", kalkan: "Tatlı Kalkan", dunya: "Canlı Dünya", alet: "Alet Çantası", esnaf: "Esnaf Hesap Makinesi", zil: "Tatlı Zil", hoparlor: "Tatlı Hoparlör", gezi: "Nereye Gideyim?", haberci: "Haber Nöbetçisi", tuzak: "Tuzak Avcısı", ekran: "Tatlı Ekran", kumanda: "Bluetooth Kumanda", okul: "Okul Arkadaşım" };
const yokMu = u => !yerel("kurulu", "com.tatlicilar." + u);
const yokYanit = u => yokMu(u) ? de(EKSIK[u] + " bu telefonda kurulu değil.") : de(EKSIK[u] + " güncellenmeli. Uygulamayı aç, “Yeni sürüm hazır” yazısına dokun.", { d: [["uygac", "Uygulamayı aç", "com.tatlicilar." + u]] });
const tl = n => Math.round(n).toLocaleString("tr-TR") + " ₺", gunAdi = z => { const b = new Date(); b.setHours(0, 0, 0, 0); const n = Math.round((new Date(z).setHours(0, 0, 0, 0) - b.getTime()) / GUN); return n === 0 ? "bugün" : n === 1 ? "yarın" : n === -1 ? "dün" : n > 1 && n < 7 ? new Date(z).toLocaleDateString("tr-TR", { weekday: "long" }) : tarihYaz(z, new Date(z).getFullYear() !== b.getFullYear()); };
const kalanGun = z => Math.round((new Date(z).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / GUN), ilkB = s => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
const zYaz = z => ilkB(gunAdi(z)) + " " + saatYaz(z), TEK = { gun: "her gün", haftaici: "hafta içi her gün", haftasonu: "hafta sonu", hafta: "her hafta", ay: "her ay", aralik: "" };
const tekYaz = h => { const d = new Date(h.z), s = saatYaz(h.z); return h.t === "aralik" ? h.g + " günde bir " + s + ", ilki " + gunAdi(h.z) : h.t === "hafta" ? "Her " + d.toLocaleDateString("tr-TR", { weekday: "long" }) + " " + s : h.t === "ay" ? "Her ayın " + (h.g || d.getDate()) + ". günü " + s : h.t ? ilkB(TEK[h.t]) + " " + s : zYaz(h.z); };

/** "MIGROS TICARET" → "Migros Ticaret"; Türkçe harfsiz yazılmış büyük harflerde I, i olur. */
const adYaz = s => { s = String(s || "").replace(/\s+/g, " ").trim(); if (!/[A-ZÇĞİÖŞÜ]{2}/.test(s) || /[a-zçğıöşü]/.test(s)) return s; const en = !/[ÇĞİÖŞÜ]/.test(s); return (en ? s.toLowerCase() : s.toLocaleLowerCase("tr")).replace(/(^|[\s(./-])(\S)/g, (t, a, b) => a + b.toLocaleUpperCase("tr")); };

// ---- cüzdan ----------------------------------------------------------------------------------------------------------------
async function cuzdan() {
  const y = await kapi("cuzdan", "ozet"); if (!y) { yokYanit("cuzdan"); return null; }
  if (!y.tamam) { de(y.kapali ? "Cüzdan'a bakma iznim yok. Tatlı Cüzdan'da Daha → Uygulama kilidi → “Tatlı Asistan bakabilsin”i aç." : "Cüzdan yanıt vermedi.", { d: [["uygac", "Cüzdan aç", "com.tatlicilar.cuzdan"]] }); return null; }
  return cuzdanCoz(y);
}
/** Tarayıcı'daki fatura Cüzdan'da da bekliyor mu: aynı tutar ve yakın vade; bir Cüzdan ödemesi yalnız bir faturayla eşleşir. */
function cakisan(l, x, n) { if (!(n > 0)) return false; const y = l.find(y => y.c && !y.kul && Math.abs(y.t - n) < 1 && Math.abs(y.z - x.vade) < (ekliMi(sade(y.ad).split(" ")[0], sade(x.ad).split(" ")[0]) ? 10 : 3) * GUN); if (y) y.kul = true; return !!y; }
function cuzdanCoz(y) { const o = y.ozet; o.islem = (o.islem || []).map(i => ({ z: i[0], gelir: !!i[1], t: i[2], k: i[3], y: i[4], a: i[5] })); for (const b of y.bekleyen || []) if ((b.tur || "harcama") === "harcama" && (b.pb || "TL") === "TL" && b.tutar > 0) o.islem.push({ z: b.zaman, gelir: false, t: b.tutar, bek: true, k: "", y: b.isyeri || "", a: "" });
  // Bütçe, Cüzdan'ın son açıldığı andaki değerdir: sonradan gelenler eklenir, ay değiştiyse baştan sayılır.
  const s = new Date(), ab = new Date(s.getFullYear(), s.getMonth(), 1).getTime(), eski = o.z < ab, bu = o.islem.filter(i => !i.gelir && i.z >= ab && i.z <= Date.now()); for (const b of o.butce || []) { if (eski) b.harcanan = topla(bu.filter(i => !b.ad || i.k === b.ad)); else if (!b.ad) b.harcanan += topla(bu.filter(i => i.bek)); } return o; }
const ES = [["akaryakıt", /^(?:benzin|mazot|motorin|yakit|lpg)/], ["yeme-içme", /^(?:yemek|yemeg|lokanta|disarida ye)/], ["faturalar", /^fatura/], ["dijital & abonelik", /^abonelik/]];
/** "markete" → o ada uyan işlemleri seçen süzgeç: kategori, alt kategori, yer sırasıyla denenir. */
function suzgec(f, l) {
  if (!f) return { ad: "", s: () => true }; const e = ES.find(x => x[1].test(sade(f))); if (e) f = e[0];
  const en = (adlar) => { const b = adBul(f, [...new Set(adlar)].filter(Boolean).map(ad => ({ ad }))); return b && b.puan >= 25 ? b.o.ad : null; };
  const k = en(l.map(i => i.k)); if (k) return { ad: k, s: i => i.k === k }; const a = en(l.map(i => i.a)); if (a) return { ad: a, s: i => i.a === a };
  const w = sade(f).split(/[^a-z0-9]+/).filter(x => x.length > 1); const u = i => { const y = sade(i.y).split(/[^a-z0-9]+/).filter(Boolean); return y.length && w.some(x => y.some((v, n) => v.length > 2 && ekliMi(x, v) >= (n ? 2 : 1))); };
  const y = l.find(u); return y ? { ad: adYaz(y.y), s: u } : null;
}
const topla = l => l.reduce((t, i) => t + i.t, 0), grupla = (l, f) => { const m = {}; for (const i of l) { const a = f(i) || "Diğer"; m[a] = (m[a] || 0) + i.t; } return Object.entries(m).sort((a, b) => b[1] - a[1]); };
const cubuk = l => { const en = l.length ? l[0][1] : 1; return `<div class="cbk">${l.map(x => `<div><span>${kac(x[0])}</span><b class="sayi">${tl(x[1])}</b><i style="width:${Math.max(3, Math.round(x[1] / en * 100))}%"></i></div>`).join("")}</div>`; };
const satH = l => `<div class="sth">${l.map(x => `<div><span>${kac(x[0])}${x[2] ? `<small>${kac(x[2])}</small>` : ""}</span><b class="sayi">${kac(x[1])}</b></div>`).join("")}</div>`;
async function harcama(k) {
  const o = await cuzdan(); if (!o) return; const d = k.d, simdi = Date.now(), g = !!k.gelir, h = o.islem.filter(i => i.gelir === g && i.z >= d.b && i.z < Math.min(d.s, simdi + 6e4)), ad = ilkB(d.ad), n = g ? "gelir" : "harcama";
  const uy = d.b < simdi - 400 * GUN ? " Yalnız son 13 ayı görebiliyorum." : "";
  if (k.kip === "dagilim") { const l = grupla(h, i => i.k).slice(0, 6); return l.length ? de(`${ad} en çok ${l[0][0]} için harcadın: ${tl(l[0][1])}. Toplam ${tl(topla(h))}.` + uy, { k: cubuk(l) }) : de(`${ad} kayıtlı harcaman yok.`); }
  if (k.kip === "buyuk") { const l = h.slice().sort((a, b) => b.t - a.t).slice(0, 5); return l.length ? de(`${ad} en büyük harcaman ${tl(l[0].t)}, ${adYaz(l[0].y || l[0].k || "adı yok")}, ${gunAdi(l[0].z)}.`, { k: satH(l.map(i => [adYaz(i.y || i.k || "Harcama"), tl(i.t), tarihYaz(i.z)])) }) : de(`${ad} kayıtlı harcaman yok.`); }
  if (k.kip === "son") { const l = o.islem.filter(i => !i.gelir && i.z <= simdi + 6e4).sort((a, b) => b.z - a.z).slice(0, 6); return l.length ? de(`Son harcaman ${tl(l[0].t)}, ${adYaz(l[0].y || l[0].k || "adı yok")}, ${gunAdi(l[0].z)}.`, { k: satH(l.map(i => [adYaz(i.y || i.k || "Harcama"), tl(i.t), ilkB(gunAdi(i.z))])) }) : de("Kayıtlı harcaman yok."); }
  const s = suzgec(k.f, o.islem.filter(i => i.gelir === g)); if (!s) return de(`“${k.f}” diye bir ${n} bulamadım. ${ad} toplam ${tl(topla(h))}.` + uy);
  const l = h.filter(s.s), t = topla(l); let ek = ""; if (d.ay) { const b = new Date(simdi), gb = new Date(b.getFullYear(), b.getMonth() - 1, 1).getTime(), gs = new Date(b.getFullYear(), b.getMonth() - 1, Math.min(b.getDate(), new Date(b.getFullYear(), b.getMonth(), 0).getDate()) + 1).getTime(), e = topla(o.islem.filter(i => i.gelir === g && s.s(i) && i.z >= gb && i.z < gs)); if (e > 0 && t > 0) ek = ` Geçen ayın aynı gününde ${tl(e)} idi.`; }
  if (!l.length) return de(`${ad}${s.ad ? ", " + s.ad + " için" : ""} kayıtlı ${n} yok.` + uy);
  de(`${ad}${s.ad ? ", " + s.ad + " için" : ""} ${tl(t)} ${g ? "gelirin var" : "harcadın"}${s.ad ? `, ${l.length} işlem` : ""}.${ek}${uy}`, { k: s.ad ? (l.length > 1 ? satH(l.sort((a, b) => b.z - a.z).slice(0, 5).map(i => [adYaz(i.y || i.k), tl(i.t), tarihYaz(i.z)])) : "") : cubuk(grupla(l, i => i.k).slice(0, 5)) });
}
async function odeme(k) {
  const son = k === true || !!(k && k.son), dn = k && typeof k === "object" && k.b != null ? k : null;
  const [c, t] = await Promise.all([kapi("cuzdan", "ozet"), kapi("tarayici", "odenecek")]), l = [], sonlar = [];
  if (!c && !t) { yokYanit(yokMu("cuzdan") ? "tarayici" : "cuzdan"); return; }
  if (c && c.tamam && !son) { for (const x of c.ozet.odeme || []) if (!x.gelir) l.push({ c: true, ad: x.ad, t: x.tutar, z: x.vade }); for (const h of c.ozet.hesap || []) if (h.kart && h.ekstre > 0.5 && h.sonOdeme) l.push({ c: true, ad: h.ad + " ekstresi", t: h.ekstre, z: h.sonOdeme }); }
  if (t && t.tamam) for (const x of t.l) { if (x.tur === "son") sonlar.push({ ad: x.ad, z: x.vade }); else if (!son) { /* Yeni Tarayıcı kalan tutarı sayı olarak verir (bir kısmı ödenmiş olabilir); eskisinde yazıdan okunur. */ const n = typeof x.kalan === "number" ? x.kalan : sayiOku(x.tutar) || 0; if (typeof x.kalan === "number" && x.kalan <= 0) continue; if (!cakisan(l, x, n)) l.push({ ad: x.ad, t: n, z: x.vade, no: x.no ? String(x.no).slice(0, 24) : "" }); } }
  const kap = [c && c.kapali && !son ? "Cüzdan" : "", t && t.kapali ? "Tarayıcı" : ""].filter(Boolean), uy = kap.length ? ` ${kap.join(" ve ")} kilitli olduğu için oraya bakamadım; uygulama ayarından açabilirsin.` : "";
  if (son) { sonlar.sort((a, b) => a.z - b.z); return de(sonlar.length ? `En yakını ${sonlar[0].ad}: ${kalanGun(sonlar[0].z) < 0 ? "süresi doldu" : kalanGun(sonlar[0].z) === 0 ? "bugün doluyor" : kalanGun(sonlar[0].z) + " gün kaldı"}.` + uy : "Son tarihi yaklaşan belge yok." + uy, { k: sonlar.length ? satH(sonlar.slice(0, 8).map(x => [x.ad, tarihYaz(x.z)])) : "" }); }
  l.sort((a, b) => a.z - b.z); const sat = x => [x.ad, x.t ? tl(x.t) : "", (kalanGun(x.z) < 0 ? "gecikti · " + tarihYaz(x.z) : ilkB(gunAdi(x.z))) + (x.no ? " · No " + x.no : "")];
  if (dn) {
    // Süreli soru ("bu hafta hangi ödemeler var"): gecikmişler de sayılır, çünkü onlar da bu hafta ödenmeli.
    const w = l.filter(x => kalanGun(x.z) >= dn.a && kalanGun(x.z) <= dn.b), gc = w.filter(x => kalanGun(x.z) < 0), sr = l.find(x => kalanGun(x.z) > dn.b), Ad = ilkB(dn.ad);
    if (!w.length) return de(`${Ad} bekleyen ödemen yok.` + (sr ? ` Sıradaki ${sr.ad}${sr.t ? ", " + tl(sr.t) : ""}, ${gunAdi(sr.z)}.` : "") + uy);
    return de(`${Ad} ${w.length} ödeme var, toplam ${tl(topla(w))}: ${w.slice(0, 3).map(x => x.ad + (x.t ? " " + tl(x.t) : "") + (kalanGun(x.z) < 0 ? " (gecikmiş)" : ", " + gunAdi(x.z))).join("; ")}${w.length > 3 ? " ve " + (w.length - 3) + " ödeme daha" : ""}.` + (gc.length && dn.a < 0 && w.length > 3 ? ` ${gc.length} tanesi gecikmiş.` : "") + uy, { k: satH(w.slice(0, 10).map(sat)) });
  }
  const g = l.filter(x => kalanGun(x.z) < 0), y = l.filter(x => kalanGun(x.z) <= 31); if (!y.length) return de("Önümüzdeki 30 günde bekleyen ödemen yok." + uy);
  de(`${y.length} ödeme var, toplam ${tl(topla(y))}. ${g.length ? `${g.length} tanesi gecikmiş: ${g.map(x => x.ad).slice(0, 3).join(", ")}.` : `İlki ${y[0].ad}, ${tl(y[0].t)}, ${gunAdi(y[0].z)}.`}` + uy, { k: satH(y.slice(0, 10).map(sat)) });
}
async function butce(k) {
  const o = await cuzdan(); if (!o) return; const b = o.butce || [], t = b.find(x => !x.ad), a = b.filter(x => x.ad && x.harcanan > x.sinir); if (!b.length) return de("Cüzdan'da bütçe tanımlı değil. Daha → Bütçeler'den ekleyebilirsin.");
  // Yeni Cüzdan kalanı kendisi verir (kalan); eskisinde sınır ile harcanandan çıkarılır.
  const kal = x => typeof x.kalan === "number" ? x.kalan : x.sinir - x.harcanan, tablo = satH(b.map(x => [x.ad || "Toplam", tl(x.harcanan) + " / " + tl(x.sinir), kal(x) < 0 ? "aşıldı" : "%" + Math.round(x.harcanan / x.sinir * 100)])), x = typeof k2Bul === "function" ? k2Bul(b, k && k.soz) : null, hb = o.harcanabilir;
  if (!x && k && k.devam) return de(`“${k.soz}” adında bir bütçe kalemi bulamadım. Bütçelerin şunlar:`, { k: tablo });
  if (x) return de(kal(x) < 0 ? `${x.ad} bütçeni ${tl(-kal(x))} aştın.` : `${x.ad} bütçenden ${tl(kal(x))} kaldı; ${tl(x.sinir)} sınırın ${tl(x.harcanan)} kadarı harcandı.`, { k: tablo });
  de((t ? kal(t) < 0 ? `Aylık bütçeni ${tl(-kal(t))} aştın.` : `Aylık bütçenden ${tl(kal(t))} kaldı.` : `${b.length} kalemde bütçen var.`) + (t && kal(t) > 0 && hb && hb.kaynak === "butce" && hb.gunluk > 0 ? ` Ay sonuna ${hb.kalanGun} gün var; günde yaklaşık ${tl(hb.gunluk)} harcayabilirsin.` : "") + (a.length ? " Aşılan: " + a.map(x => x.ad).join(", ") + "." : ""), { k: tablo });
}
async function kart(limit) { const o = await cuzdan(); if (!o) return; const l = (o.hesap || []).filter(h => h.kart); if (!l.length) return de("Cüzdan'da kredi kartı yok."); const h = l[0], m = x => limit && x.limitKalan != null ? `${x.ad}: kullanılabilir limit ${tl(x.limitKalan)}` : `${x.ad}: toplam borç ${tl(x.borc)}${x.ekstre > 0.5 ? `, ekstre ${tl(x.ekstre)}${x.sonOdeme ? ", son ödeme " + gunAdi(x.sonOdeme) : ""}` : ""}`; de(l.map(m).join(". ") + (limit && h.limitKalan == null ? ". Limit Cüzdan'da yazılı değil." : ".")); }
async function bakiye() { const o = await cuzdan(); if (!o) return; const l = (o.hesap || []).filter(h => !h.kart); de(l.length ? `Nakit ve banka hesaplarında toplam ${tl(l.reduce((t, h) => t + h.bakiye, 0))} görünüyor.` : "Cüzdan'da hesap yok.", { k: l.length > 1 ? satH(l.map(h => [h.ad, tl(h.bakiye)])) : "" }); }
async function borc() { const o = await cuzdan(); if (!o) return; const a = (o.borc || []).filter(b => b.verdim), v = (o.borc || []).filter(b => !b.verdim), t = l => l.reduce((s, b) => s + b.kalan, 0); de((a.length ? `Alacağın ${tl(t(a))}: ${a.slice(0, 4).map(b => b.kisi).join(", ")}. ` : "Alacağın yok. ") + (v.length ? `Borcun ${tl(t(v))}: ${v.slice(0, 4).map(b => b.kisi).join(", ")}.` : "Borcun yok."), { k: a.length + v.length ? satH(a.map(b => [b.kisi, tl(b.kalan), "sana borçlu"]).concat(v.map(b => [b.kisi, tl(b.kalan), "sen borçlusun"]))) : "" }); }
function harcamaEkle(k) { const d = new Date(k.z), t = String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + d.getFullYear(); if (!(k.tutar > 0)) return de("Tutarı anlayamadım. Örnek: “Markete 350 lira harcadım”."); const ok = yerel("cuzdana", `${k.yer || "Harcama"} ${k.tutar} TL\n#tatli-tarayici-fis ` + JSON.stringify({ firma: k.yer || "", tarih: t, toplam: k.tutar, odendi: true, asistan: true })); if (ok) de(`${para(k.tutar)}${k.yer ? ", " + k.yer : ""}. Cüzdan'da formu açtım; bakıp “Ekle”ye bas.`, { sessiz: true }); else yokYanit("cuzdan"); }

// ---- hava, kur, deprem, haber -------------------------------------------------------------------------------------------------
const HK = c => c === 0 ? ["gunes", "açık"] : c <= 2 ? ["bulutlu", "parçalı bulutlu"] : c === 3 ? ["bulut", "kapalı"] : c <= 48 ? ["bulut", "sisli"] : c <= 57 ? ["yagmur", "çiseleyen yağmur"] : c <= 67 ? ["yagmur", "yağmurlu"] : c <= 77 ? ["kar", "karlı"] : c <= 82 ? ["yagmur", "sağanak yağışlı"] : c <= 86 ? ["kar", "kar sağanaklı"] : ["yagmur", "gök gürültülü"];
let yerIs = []; window.yerGeldi = y => { const l = yerIs; yerIs = []; l.forEach(f => f(y)); }; window.yerYok = () => window.yerGeldi(null);
const konumum = () => new Promise(c => izin("konum", v => { if (!v) { c(null); return; } let b = false; const f = y => { if (!b) { b = true; c(y); } }; yerIs.push(f); yerel("yerIste"); setTimeout(() => f(null), 9000); }));
async function yerBul(ad) { const s = ad.replace(/\s(?:da|de|ta|te|nın|nin|ın|in)$/i, ""), b = async x => { const j = await ag("https://geocoding-api.open-meteo.com/v1/search?count=5&language=tr&format=json&name=" + encodeURIComponent(x)); return (j.results || []).sort((a, c) => (c.country_code === "TR") - (a.country_code === "TR") || (c.population || 0) - (a.population || 0))[0]; }; let r = await b(s); if (!r && s.length > 5) r = await b(s.replace(/(?:da|de|ta|te)$/, "")); return r ? { ad: r.name, lat: r.latitude, lon: r.longitude } : null; }
async function havaAl(yer) { let y = yer ? await yerBul(yer) : K.sehir; if (yer && !y) return { yok: yer }; if (!y) { const k = await konumum(); if (!k) return { yersiz: true }; y = { ad: "", lat: Math.round(k.lat * 10) / 10, lon: Math.round(k.lon * 10) / 10 }; } const j = await ag(`https://api.open-meteo.com/v1/forecast?latitude=${y.lat}&longitude=${y.lon}&current=temperature_2m,weather_code,apparent_temperature&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_gusts_10m_max&timezone=auto&forecast_days=7`), d = j.daily; return { ad: y.ad, s: Math.round(j.current.temperature_2m), k: j.current.weather_code, g: d.time.map((t, i) => ({ z: new Date(t + "T12:00").getTime(), k: d.weather_code[i], u: Math.round(d.temperature_2m_max[i]), a: Math.round(d.temperature_2m_min[i]), y: d.precipitation_probability_max[i] || 0, r: d.wind_gusts_10m_max[i] || 0 })) }; }
const gunHava = g => `${HK(g.k)[1]}, en düşük ${g.a}, en yüksek ${g.u} derece${g.y >= 30 ? `, yağış ihtimali yüzde ${g.y}` : ""}${g.r >= 60 ? ", rüzgâr kuvvetli" : ""}`;
async function hava(k) {
  let h; try { h = await havaAl(k.yer); } catch (x) { return de("Hava durumunu alamadım. İnternetini kontrol et."); }
  if (h.yok) return de(`“${h.yok}” adında bir yer bulamadım.`); if (h.yersiz) return de("Nerede olduğunu bilmiyorum. Şehrini yaz ya da “Ankara'da hava nasıl” diye sor.", { d: [["sehir", "Şehrimi yaz", ""]] });
  const ek = h.ad ? h.ad + ": " : "", kr = `<div class="hvg">${h.g.slice(0, 6).map(g => `<div><small>${kac(ilkB(new Date(g.z).toLocaleDateString("tr-TR", { weekday: "short" })))}</small>${ik(HK(g.k)[0])}<b>${g.u}°</b><small>${g.a}°</small></div>`).join("")}</div>`;
  if (k.sonu) { const l = h.g.filter(g => [0, 6].includes(new Date(g.z).getDay())).slice(0, 2); return de(ek + l.map(g => new Date(g.z).toLocaleDateString("tr-TR", { weekday: "long" }) + " " + gunHava(g)).join(". ") + ".", { k: kr }); }
  if (k.gunlu && kalanGun(k.z) > 0) { const g = h.g.find(x => kalanGun(x.z) === kalanGun(k.z)); return g ? de(`${ek}${ilkB(gunAdi(g.z))} ${gunHava(g)}.`, { k: kr }) : de("Yalnız önümüzdeki 7 günü görebiliyorum.", { k: kr }); }
  de(`${ek}Şu an ${h.s} derece, ${HK(h.k)[1]}. Bugün ${gunHava(h.g[0])}.`, { k: kr });
}
let KUR = null;
async function kurAl() { if (KUR && Date.now() - KUR.z < 3e5) return KUR; const r = (await ag("https://api.coingecko.com/api/v3/exchange_rates")).rates, t = r.try.value, v = id => t / r[id].value; KUR = { z: Date.now(), usd: v("usd"), eur: v("eur"), gbp: v("gbp"), xau: v("xau"), altin: v("xau") / 31.1034768, gumus: v("xag") / 31.1034768, btc: t, eth: v("eth") }; return KUR; }
async function kur(k) {
  let o; try { o = await kurAl(); } catch (x) { return de("Kurları alamadım. Biraz sonra yeniden dene."); } const f = n => n >= 1000 ? tl(n) : para(n), not = "Uluslararası fiyattan hesaplanır; bankada ve kuyumcuda biraz farklıdır.";
  if (!k.id) return de(`Dolar ${f(o.usd)}, euro ${f(o.eur)}, gram altın ${f(o.altin)}.`, { k: satH([["Dolar", f(o.usd)], ["Euro", f(o.eur)], ["Sterlin", f(o.gbp)], ["Gram altın", f(o.altin)], ["Bitcoin", f(o.btc)]]), n: not });
  const d = o[k.id]; if (!k.n) return de(`${k.ad} ${f(d)}.`, { n: not }); de(k.ters ? `${sayi(k.n)} lira, ${sayi(k.n / d, k.n / d < 1 ? 5 : 2)} ${kucuk(k.ad)} ediyor.` : `${sayi(k.n)} ${kucuk(k.ad)}, ${f(k.n * d)} ediyor.`, { n: not });
}
async function deprem() { let l; try { l = ((await ag("https://api.orhanaydogdu.com.tr/deprem/kandilli/live?limit=60")).result || []).map(e => ({ b: Number(e.mag), y: adYaz(e.title), z: Date.parse(String(e.date_time || e.date).replace(" ", "T") + "+03:00") })).filter(e => e.b && e.z); } catch (x) { return de("Deprem bilgisini alamadım. Biraz sonra yeniden dene."); } const g = l.filter(e => Date.now() - e.z < GUN), b = g.slice().sort((a, c) => c.b - a.b)[0]; if (!b) return de("Son 24 saatte listede deprem yok."); const s = l.filter(e => e.b >= 2.5).slice(0, 6); de(`Son 24 saatin en büyüğü ${sayi(b.b, 1)}: ${b.y}, ${gunAdi(b.z)} ${saatYaz(b.z)}.`, { k: satH((s.length ? s : l.slice(0, 5)).map(e => [e.y, sayi(e.b, 1), ilkB(gunAdi(e.z)) + " " + saatYaz(e.z)])), n: "Kaynak: Kandilli. Birkaç dakika gecikebilir." }); }
async function haber() { let l; try { const x = new DOMParser().parseFromString(await agM("https://www.trthaber.com/manset_articles.rss"), "text/xml"); l = Array.from(x.querySelectorAll("item")).map(i => ({ a: ((i.querySelector("title") || {}).textContent || "").trim(), u: ((i.querySelector("link") || {}).textContent || "").trim() })).filter(h => h.a).slice(0, 7); } catch (x) { l = []; } if (!l.length) return de("Haberleri alamadım. Biraz sonra yeniden dene."); S.haber = l; de(`Öne çıkanlar: ${l.slice(0, 5).map(h => h.a.replace(/[.!]$/, "")).join(". ")}.`, { yazi: "TRT Haber'de öne çıkanlar:", k: `<div class="hbr">${l.map((h, i) => `<button data-a="haberac" data-v="${i}">${kac(h.a)}</button>`).join("")}</div>` }); }

// ---- kişiler ------------------------------------------------------------------------------------------------------------------
let REH = null; const rehber = () => new Promise(c => izin("rehber", v => { if (!v) { c(null); return; } if (!REH || Date.now() - REH.z > 6e5) REH = { z: Date.now(), l: cozJ(yerel("kisiler"), []) }; c(REH.l); }));
const waNo = t => { const n = t.replace(/[^\d+]/g, "").replace(/^(\+|00)900(?=\d{10}$)/, "+90"); return n.startsWith("+") ? n.slice(1) : n.startsWith("00") ? n.slice(2) : n.startsWith("0") ? "90" + n.slice(1) : n.length === 10 ? "90" + n : n; };
async function kisiIs(is, ham, ek) {
  if (is === "ara" && /^\+?[\d\s]{3,15}$/.test(ham)) return kisiYap("ara", { ad: ham, tel: ham.replace(/\s/g, "") }, ek);
  const l = await rehber(); if (!l) return de("Rehber iznini vermediğin için kişiyi bulamıyorum."); const r = kisiAyir(ham, l, is); if (!r) return de(`Rehberde “${is === "mesaj" ? ham.split(" ")[0] : ham}” bulamadım.`, { d: is === "ara" ? [["haritada", "Haritada ara", ham]] : [] });
  const e = Object.assign({}, ek, { m: is === "mesaj" ? ilkB(r.kalan) : "" }); if (r.l.length === 1 && !r.kesin) { S.bek = { tur: "kisi", is, l: r.l, ek: e, tek: true }; return de(`Rehberde tam uyan yok. ${r.l[0].ad} mi demek istedin?`, { d: [["kisisec", r.l[0].ad, 0], ["hayir", "Vazgeç"]], dinle: true }); } if (r.l.length > 1) { S.bek = { tur: "kisi", is, l: r.l.slice(0, 6), ek: e }; return de("Hangisi?", { d: r.l.slice(0, 6).map((k, i) => ["kisisec", k.ad + " · " + k.tel.slice(-4), i]), dinle: true }); } kisiYap(is, r.l[0], e);
}
function kisiYap(is, k, ek) {
  if (is === "ara") {
    if ((K.araSor !== false || S.hz) && !(ek && ek.onay)) { S.bek = { tur: "araOnay", k }; return de(`${k.ad} aransın mı?`, { d: [["evet", "Ara"], ["hayir", "Vazgeç"]], dinle: true }); }
    const g = () => { de(k.ad + " aranıyor.", { sessiz: true }); if (yerel("ara", k.tel) !== true) de("Arama açılamadı."); }; izin("arama", g); return; }
  if (!ek.m) { S.bek = { tur: "mesajMetin", k, ek }; return de(k.ad + " için ne yazayım?", { dinle: true }); }
  if (S.duz) S.duz.mesaj = ek.m; S.bek = { tur: "mesajOnay", k, ek }; de(`${k.ad}: “${ek.m}”. ${ek.sms ? "SMS" : "WhatsApp"} açılsın mı?`, { d: [["evet", "Aç"], ["hayir", "Vazgeç"]], dinle: true });
}
const mesajAc = (k, ek) => { const m = encodeURIComponent(ek.m), ok = ek.sms ? yerel("ac", "sms:" + k.tel + "?body=" + m) : yerel("ac", `https://wa.me/${waNo(k.tel)}?text=${m}`); de(ok ? "Mesaj hazır, göndermek için gönder tuşuna bas." : "Açılamadı.", { sessiz: !!ok }); };

// ---- hatırlatma, alarm ------------------------------------------------------------------------------------------------------------
const hatirlar = () => cozJ(yerel("hatirListe"), []).filter(h => h.tur !== "ozet" && h.tur !== "is" && !h.say && !/^og/.test(h.id)).sort((a, b) => !!a.bitti - !!b.bitti || a.z - b.z);
function hatirlat(m, z) {
  if (z && z.olmaz) return de("Bunu kuramıyorum. Her gün, her hafta, her ay ya da “15 günde bir” gibi günle söyle."); if (!m) { S.bek = { tur: "hatirMetin", z }; return de("Neyi hatırlatayım?", { dinle: true }); } if (!z) { S.bek = { tur: "hatirZaman", m }; return de(`“${m}”, ne zaman hatırlatayım?`, { d: [["zaman", "1 saat sonra"], ["zaman", "Bu akşam"], ["zaman", "Yarın sabah"]], dinle: true }); }
  if (z.z <= Date.now()) { S.bek = { tur: "hatirZaman", m }; return de("O saat geçti. Ne zaman hatırlatayım?", { dinle: true }); } const h = { id: "h" + Date.now().toString(36), m, z: z.z, t: z.tekrar || "" }; if (z.cal) h.tur = "alarm"; if (h.t === "ay" || h.t === "aralik") h.g = z.g || new Date(z.z).getDate();
  // "her salı ve perşembe": her gün için ayrı kayıt
  const l = z.gunler ? z.gunler.map((n, i) => { const d = new Date(z.z); d.setDate(d.getDate() + (n - d.getDay() + 7) % 7); return Object.assign({}, h, { id: h.id + (i || ""), z: d.getTime() }); }) : [h];
  const g = () => { if (l.some(x => yerel("hatirEkle", JSON.stringify(x)) !== true)) return de("Hatırlatma kaydedilemedi."); de(z.cal ? `Alarm kuruldu: ${tekYaz(h)}. Saat uygulamasında değil, İşlerim'de durur; sen kapatana kadar çalar.` : `Tamam. ${l.map(tekYaz).join(" ve ")}: ${m}.` + (yerel("bildirimVar") === false ? " Bildirimler kapalı, ayarlardan açman gerekiyor." : ""), { d: [["hatirgeri", "Geri al", l.map(x => x.id).join()]] }); }; izin("bildirim", g);
}
function alarm(z) {
  if (z && z.olmaz) return hatirlat("Alarm", z);
  if (!z || !z.saat) { S.bek = { tur: "alarmZaman" }; return de("Alarmı kaça kurayım?", { dinle: true }); } const d = new Date(z.z), g = z.tekrar === "gun" ? [1, 2, 3, 4, 5, 6, 7] : z.tekrar === "haftaici" ? [2, 3, 4, 5, 6] : z.tekrar === "haftasonu" ? [1, 7] : z.tekrar === "hafta" ? (z.gunler || [d.getDay()]).map(x => x + 1) : [];
  if (!g.length && (z.tekrar || z.z - Date.now() > GUN)) return hatirlat("Alarm", Object.assign({}, z, { cal: true })); de(yerel("alarmKur", d.getHours(), d.getMinutes(), JSON.stringify(g), "Tatlı Asistan") ? `Alarm kuruldu: ${z.gunler ? z.gunler.map(x => ZGA[x]).join(" ve ") + " " + saatYaz(z.z) : g.length ? tekYaz({ t: z.tekrar, z: z.z }) : zYaz(z.z)}.` : "Telefonun saat uygulaması açılamadı.");
}
const ZGA = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
function hatirSil(f) {
  const l = hatirlar().filter(h => !h.bitti), w = f && !/^(?:tum|butun|hepsi|her)/.test(sade(f)) ? sade(f).split(/[^a-z0-9]+/).filter(x => x.length > 2) : [], p = h => { const y = sade(h.m).split(/[^a-z0-9]+/); return w.filter(x => y.some(v => v.length > 2 && (v.startsWith(x) || x.startsWith(v)))).length; }, u = l.filter(h => p(h) > 0).sort((a, c) => p(c) - p(a)), b = u.length && (u.length === 1 || p(u[0]) > p(u[1])) ? u[0] : null; if (!l.length) return de("Bekleyen hatırlatman yok.");
  if (!b) return de(f ? "Hangisini sileceğimi bulamadım. Listeden silebilirsin." : "Hangisini sileyim? Listeden silebilirsin.", { d: [["isac", "Listeyi aç", "hatir"]] }); S.silH = b; yerel("hatirSil", b.id); de(`${b.m} hatırlatmasını sildim.`, { d: [["hatirkoy", "Geri al", ""]] });
}
// ---- radyo --------------------------------------------------------------------------------------------------------------------------
async function radyo(ad) { const y = await kapi("radyo", "cal", ad || ""); if (!y) return yokYanit("radyo"); if (!y.tamam) return de("Tatlı Radyo'da favorin yok. Uygulamadan bir radyo ekle.", { d: [["uygac", "Radyo'yu aç", "com.tatlicilar.radyo"]] }); de(y.ekran ? `Tatlı Radyo'da “${ad}” arıyorum.` : y.ad + " açılıyor.", { sessiz: true }); }
async function podcast() { const y = await kapi("podcast", "cal", ""); if (!y) return yokYanit("podcast"); de(y.ad ? y.ad + " devam ediyor." : "Tatlı Podcast açılıyor.", { sessiz: true }); }
async function ac(ad) {
  if (!ad) return de("Neyi açayım?"); const l = cozJ(yerel("uygulamalar"), []), b = adBul(ad, l); if (b && b.tam && b.i === 0) { de(b.o.ad + " açılıyor.", { sessiz: true }); return void yerel("uygAc", b.o.p); }
  const f = await kapi("radyo", "favoriler"); if (f && f.tamam) { const r = adBul(ad, f.l.map(x => ({ ad: x.replace(/\s+(?:fm|radyo(?:su)?)$/i, ""), x }))); if (r && r.puan >= 24) return radyo(r.o.x); } if (b && b.puan >= 25) { de(b.o.ad + " açılıyor.", { sessiz: true }); return void yerel("uygAc", b.o.p); } de(`“${ad}” bulunamadı.`, { d: oneriBul(ad + " aç", oneriAday(), 1).map(x => ["soyle", x, x]).concat([["radyoda", "Radyo olarak ara", ad], ["webde", "İnternette ara", ad]]) });
}

// ---- günün özeti ----------------------------------------------------------------------------------------------------------------------
async function ozetTopla() {
  const [h, c, t] = await Promise.all([K.sehir || yerel("izinVar", "konum") ? Promise.race([havaAl("").catch(() => null), new Promise(c => setTimeout(() => c(null), 5000))]) : null, kapi("cuzdan", "ozet"), kapi("tarayici", "odenecek")]), o = { hava: h && h.g ? h : null, od: [], son: [] };
  if (c && c.tamam) { const z = cuzdanCoz(c), d = donemAl(new Soz("bu ay"), Date.now()), n = new Date(); n.setHours(0, 0, 0, 0); o.ay = topla(z.islem.filter(i => !i.gelir && i.z >= d.b && i.z <= Date.now())); o.dun = topla(z.islem.filter(i => !i.gelir && i.z >= n.getTime() - GUN && i.z < n.getTime())); o.butce = (z.butce || []).find(b => !b.ad); o.hb = z.harcanabilir || null; for (const x of z.odeme || []) if (!x.gelir) o.od.push({ c: true, ad: x.ad, t: x.tutar, z: x.vade }); for (const k of z.hesap || []) if (k.kart && k.ekstre > 0.5 && k.sonOdeme) o.od.push({ c: true, ad: k.ad + " ekstresi", t: k.ekstre, z: k.sonOdeme }); }
  if (t && t.tamam) for (const x of t.l) { if (x.tur === "son") o.son.push({ ad: x.ad, z: x.vade }); else { const n = typeof x.kalan === "number" ? x.kalan : sayiOku(x.tutar) || 0; if (typeof x.kalan === "number" && x.kalan <= 0) continue; if (!cakisan(o.od, x, n)) o.od.push({ ad: x.ad, t: n, z: x.vade }); } }
  o.od = o.od.filter(x => kalanGun(x.z) <= 7).sort((a, b) => a.z - b.z); o.son = o.son.filter(x => kalanGun(x.z) <= 30).sort((a, b) => a.z - b.z); o.hat = hatirlar().filter(x => !x.bitti && kalanGun(x.z) === 0); o.ozel = ozelGunler().filter(x => kalanGun(x.z) <= 7); return o;
}
const selam = () => { const s = new Date().getHours(); return s < 5 ? "İyi geceler" : s < 12 ? "Günaydın" : s < 18 ? "İyi günler" : "İyi akşamlar"; };
function ozetSoz(o) { const l = [selam() + ". " + ilkB(new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })) + "."]; if (o.hava) l.push(`Hava ${o.hava.s} derece, bugün ${gunHava(o.hava.g[0])}.`); l.push(o.hat.length ? `Bugün ${o.hat.length} hatırlatman var: ${o.hat.slice(0, 3).map(h => saatYaz(h.z) + " " + h.m).join(", ")}.` : "Bugün hatırlatman yok."); if (o.ozel && o.ozel.length) l.push(o.ozel.slice(0, 2).map(x => `${ilkB(gunAdi(x.z))} ${x.o.ad}`).join(", ") + "."); if (o.od.length) { const g = o.od.filter(x => kalanGun(x.z) <= 0); l.push(g.length ? `Ödeme günü gelen: ${g.slice(0, 3).map(x => x.ad + (x.t ? " " + tl(x.t) : "")).join(", ")}.` : `Bu hafta ${o.od.length} ödemen var, ilki ${o.od[0].ad}, ${gunAdi(o.od[0].z)}.`); } if (o.ay != null) l.push(`Bu ay ${tl(o.ay)} harcadın${o.butce ? o.butce.harcanan > o.butce.sinir ? ", bütçeni aştın" : `, bütçenden ${tl(o.butce.sinir - o.butce.harcanan)} kaldı` : ""}.${o.hb && o.hb.gunluk > 0 && o.hb.kalan > 0 ? ` Bugün yaklaşık ${tl(o.hb.gunluk)} harcayabilirsin.` : ""}`); if (o.son.length) l.push(`${o.son[0].ad} süresi ${kalanGun(o.son[0].z) < 0 ? "doldu" : kalanGun(o.son[0].z) === 0 ? "bugün doluyor" : kalanGun(o.son[0].z) + " gün sonra doluyor"}.`); return l.join(" "); }

// ---- tarih --------------------------------------------------------------------------------------------------------------------------------
/** Dinî bayramların ilk günü (Diyanet takvimi, 2027; sonraki yıllar açıklandıkça arayüz güncellemesiyle eklenir). Liste bitince yalnız resmî sabit günler söylenir. */
const BAYRAM = [["oruc", "Ramazan başlangıcı", "2027-02-08"], ["ramazan", "Ramazan Bayramı", "2027-03-09"], ["kurban", "Kurban Bayramı", "2027-05-16"]], SABIT = [["Yılbaşı", 0, 1], ["23 Nisan", 3, 23], ["1 Mayıs", 4, 1], ["19 Mayıs", 4, 19], ["15 Temmuz", 6, 15], ["30 Ağustos", 7, 30], ["29 Ekim", 9, 29]];
function kalan(k) { const y = z => { const n = kalanGun(z); return n === 0 ? "bugün" : n + " gün var"; }; if (k.z) return de(`${tarihYaz(k.z, true)}: ${y(k.z)}.`); const b = new Date(); b.setHours(0, 0, 0, 0); const s = SABIT.map(x => { let d = new Date(b.getFullYear(), x[1], x[2]); if (d < b) d = new Date(b.getFullYear() + 1, x[1], x[2]); return [x[0], d.getTime()]; }), hep = BAYRAM.map(x => [x[1], new Date(x[2] + "T00:00").getTime(), x[0]]).filter(x => x[1] >= b.getTime()), d = hep.filter(x => x[2] !== "oruc"), l = k.ne === "yilbasi" ? s.filter(x => x[0] === "Yılbaşı") : k.ne === "tatil" ? s.concat(d).sort((a, c) => a[1] - c[1]) : hep.filter(x => x[2] === k.ne); if (!l.length) return de("O tarihi bilmiyorum."); de(`${l[0][0]}: ${y(l[0][1])}, ${tarihYaz(l[0][1], true)}.` + (k.ne === "tatil" && d.length && d[0] !== l[0] ? ` ${d[0][0]} için ${kalanGun(d[0][1])} gün var.` : "")); }

// ---- arayüz 5: konum paylaşma ve şarkı --------------------------------------------------------------------------------------
/** "Neredeyim", "konumumu gönder", "Ayşe'ye konum at". Konum yalnız senin seçtiğin kişiye, senin onayınla gider. */
async function konumIs(k) {
  const y = await konumum(); if (!y) return de("Konumunu alamadım. Telefonun konumu açık mı ve konum iznini verdin mi, bir bak.", { d: [["soyle", "Konum ayarını aç", "Konumu aç"]] });
  const ll = (Math.round(y.lat * 1e5) / 1e5) + "," + (Math.round(y.lon * 1e5) / 1e5), bag = "https://maps.google.com/?q=" + ll, yazi = "Konumum: " + bag;
  if (k.goster) return de("Konumunu buldum. Haritada görebilir ya da birine gönderebilirsin.", { d: [["haritada", "Haritada göster", ll], ["konumpay", "Gönder", yazi]], sessiz: false });
  if (k.ham) return kisiIs("mesaj", k.ham + " " + yazi, { sms: !!k.sms });
  yerel("paylas", yazi); de("Konumun hazır. Açılan listeden kime göndereceğini seç.", { d: [["haritada", "Haritada göster", ll]], sessiz: true });
}
const MUZIKUYG = [["YouTube Müzik", "com.google.android.apps.youtube.music"], ["Spotify", "com.spotify.music"], ["YouTube", "com.google.android.youtube"]];
/** "Tarkan şarkısı aç": telefondaki müzik uygulamasında aratır (indirme yok). Hiçbiri yoksa YouTube'un sitesinde arar. */
function muzik(ad) {
  const u = MUZIKUYG.find(x => yerel("kurulu", x[1]) === true) || MUZIKUYG[2], d = [["radyoda", "Radyoda ara", ad.replace(/ türküleri$/, "")]];
  if (!yerelVar("uygAra")) return de(yerel("ac", "https://www.youtube.com/results?search_query=" + encodeURIComponent(ad)) ? `“${ad}” YouTube'da aranıyor.` : "Açılamadı.", { d, sessiz: true });
  const s = yerel("uygAra", u[1], (UYGL.find(x => x[2] === u[1]) || [])[3] || "", ad, u[0] !== "YouTube");
  de(s === "cal" ? `${u[0]}: “${ad}” çalınıyor.` : s === "ara" ? `${u[0]} içinde “${ad}” aranıyor, çıkanlardan birine dokun.` : s === "web" ? `Müzik uygulaması bulamadım, “${ad}” YouTube'un sitesinde aranıyor.` : s === "pano" ? `${u[0]} açılıyor. “${ad}” panoda, arama kutusuna yapıştır.` : "Müzik uygulaması açılamadı.", { d, sessiz: s !== "pano" && !!s });
}
