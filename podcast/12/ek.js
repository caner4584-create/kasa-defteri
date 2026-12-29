"use strict";
/* Tatlı Podcast — ek sayfalar ve işler: bölüm arama, kaydedilenler ve yer imleri, geçmiş, dinleme süresi, öneriler, toplu ekleme, yedek, yenilikler. uyg.js'ten çağrılır. */

const YENILIK = ["Arama artık bölümlerin içinde de arıyor: konuyu yaz, “Bölümler”e dokun.", "Çalarken “Yer imi”ne dokununca o an kaydolur; bölümleri de “Kaydet” ile sonraya ayırabilirsin.", "Daha sayfasında dinleme geçmişin ve haftalık dinleme süren var.", "Keşfet'te takip ettiklerine benzeyenler ve başka ülkelerin listeleri var.", "Podcast'lerini gruplara ayırabilir, bölümleri topluca sıraya ekleyebilir ya da indirebilirsin.", "Arabada kullanmak için kocaman düğmeli Sürüş ekranı eklendi.", "Uyku zamanlayıcı saat seçerek ya da geceleri kendiliğinden kurulabilir.", "Yedek dosyası artık kaldığın yerleri, ayarlarını ve yer imlerini de taşır."];
const YENILIK3 = ["Takip listen, kaldığın yerler ve yer imlerin haftada bir kendiliğinden İndirilenler klasörüne yedekleniyor. İstemezsen Daha sayfasından kapat."];
const YENILIK2 = ["Yeni sürümler artık sen uygulamayı kullanmazken kendiliğinden kurulabilir. Daha sayfasında “Sormadan güncellensin” çıkıyorsa bir kez dokunup izin ver.", "Uyku zamanlayıcı ses kısılırken telefonu sallarsan 10 dakika uzar.", "Keşfet'te mikrofona dokunup sesle arayabilirsin.", "Bildirim perdesine çal-durdur düğmesi ekleyebilirsin (Daha sayfasında).", "Bir podcast'in yeni bölümleri kendiliğinden sıraya girebilir, kısık olanın sesi tek başına yükseltilebilir."];

// ---- bölüm arama ------------------------------------------------------------------------------------------------
const bolumAraAdres = s => "https://itunes.apple.com/search?media=podcast&entity=podcastEpisode&country=TR&limit=50&term=" + encodeURIComponent(s);
/** Rehberin bulduğu bölümler. Kimlik, beslemeden okunanla aynı hesaplanır: kaldığın yer ve "dinlendi" ortak olur. */
function bolumAraCoz(m) {
  const v = new Set();
  return (JSON.parse(m).results || []).filter(x => x.collectionId && x.feedUrl && /^https?:\/\//.test(x.episodeUrl || "") && x.episodeContentType !== "video").map(x => {
    const t = K.takip.find(y => y.feed === x.feedUrl), pod = t ? t.id : "i" + x.collectionId, k = String(yerel("kimlik", pod + "|" + String(x.episodeGuid || x.episodeUrl).trim()) || "").slice(1);
    return { id: k, ad: x.trackName || "Adsız bölüm", url: x.episodeUrl, t: Date.parse(x.releaseDate) || 0, s: Math.round((x.trackTimeMillis || 0) / 1000), pod, podAd: t ? t.ad : x.collectionName || "", kapak: t && t.kapak ? kapakBoy(t.kapak, 600) : x.artworkUrl600 || x.artworkUrl160 || "", feed: x.feedUrl, o: x.description || x.shortDescription || "" };
  }).filter(b => /^[0-9a-f]{4,40}$/.test(b.id) && !v.has(b.id) && v.add(b.id));
}
async function bolumAra() {
  const m = S.ara, no = S.araNo; S.bSonuc = null; S.bHata = false; if (S.sekme === "kesfet" && !S.yol.length) ciz();
  try { const l = bolumAraCoz(await getir(bolumAraAdres(m))); if (no !== S.araNo) return; S.bSonuc = l; } catch (x) { if (no !== S.araNo) return; S.bHata = true; }
  if (S.sekme === "kesfet" && !S.yol.length) ciz();
}
/** Aramadan çalınan bölümün podcast'i henüz inmemiştir: listeyi alıp "sonraki bölüm"leri tamamlar. */
async function ardTamamla(b) {
  const t = takip(b.pod), feed = b.feed || t && t.feed; if (!feed || podVeri(b.pod)) return;
  if (await besle(b.pod, feed)) return; const q = simdiB(); if (!q || q.id !== b.id || Q.ard.length) return;
  const l = ardi(b).map(sirali); if (l.length) { Q.ard = l; siraYaz(); }
}

// ---- kaydedilenler ve yer imleri --------------------------------------------------------------------------------------
const kayitliMi = id => K.kayitli.some(b => b.id === id);
function kaydetDegis(b) { const i = K.kayitli.findIndex(x => x.id === b.id), eski = K.kayitli[i]; if (i >= 0) K.kayitli.splice(i, 1); else K.kayitli = [sirali(b)].concat(K.kayitli).slice(0, 300); kaydet(); ciz(); if (i >= 0) serit("Kaydedilenlerden çıktı", "Geri al", () => { if (!kayitliMi(b.id)) K.kayitli.splice(i, 0, eski); kaydet(); ciz(); }); else serit("Kaydedildi. Dinle sayfasındaki yer imi simgesinde."); }
function imEkle() {
  const b = simdiB(); if (!b) return; const t = Math.floor(simdiki() / 1000), v = K.im.find(x => x.b.id === b.id && Math.abs(x.t - t) < 5);
  const im = v || { b: sirali(b), t, n: "", z: Date.now() }; if (!v) { K.im = [im].concat(K.im).slice(0, 500); kaydet(); S.tamId = ""; if (S.tam) { tamCiz(); tikla(); } if (gorunen() && gorunen().tur === "kayitli") ciz(); }
  if (S.surus) serit(saat(im.t) + (v ? " zaten kayıtlı" : " yer imi kaydedildi")); else serit(saat(im.t) + (v ? " zaten kayıtlı" : " kaydedildi"), "Not yaz", () => imAc(im));      // sürüşte yazı yazdırma
}
function imAc(im) {
  S.im = im; pencere("im", `<h2>${saat(im.t)} · ${e(im.b.ad)}</h2><p>${e(im.b.podAd)}</p><textarea id="f_not" rows="3" maxlength="500" placeholder="Not (istersen)" aria-label="Not">${e(im.n)}</textarea><button class="ana" data-a="imkaydet">Kaydet</button>
    <div class="dort"><button data-a="imcal">${ik("cal")}<span>Buradan çal</span></button><button data-a="impaylas">${ik("yukari")}<span>Paylaş</span></button><button data-a="imsil">${ik("carpi")}<span>Yer imini sil</span></button></div>`);
}
const imSatir = im => `<button class="im" data-a="imac" data-i="${K.im.indexOf(im)}"><b>${saat(im.t)}</b><span>${im.n ? `<em>${e(im.n)}</em>` : ""}<small>${e(im.b.ad)}</small><small>${e(im.b.podAd)}</small></span></button>`;
const sayfaBas = (ad, sag) => `<header class="ust"><button class="yu" data-a="geri" aria-label="Geri">${ik("geri")}</button><h1 class="kucuk">${ad}</h1>${sag || ""}</header>`;
function kayitliCiz(g) {
  let h = sayfaBas("Kaydettiklerin", K.im.length > 1 ? `<button class="yu" data-a="tumnotlar" aria-label="Bütün notlarımı paylaş">${ik("yukari")}</button>` : ""); if (!K.kayitli.length && !K.im.length) return h + bos("Kaydettiğin bir şey yok", "Bir bölüme dokunup “Kaydet”i seç. Bölümün içinden bir anı kaydetmek için çalarken “Yer imi”ne dokun.");
  const q = K.kayitli.length + K.im.length > 8 ? g.ara : "", kl = K.kayitli.filter(b => uyarMi(q, b.ad, b.podAd)), il = K.im.filter(m => uyarMi(q, m.n, m.b.ad, m.b.podAd)); if (K.kayitli.length + K.im.length > 8) h += araKutu("f_sayfa", "Bölüm, podcast ya da notunda ara", g.ara);
  if (kl.length) h += baslik("Bölümler") + kl.map(b => satir(b, true)).join(""); if (il.length) h += baslik("Yer imleri") + il.map(imSatir).join(""); return kl.length || il.length ? h : h + '<p class="not">Bu aramaya uyan bir şey yok.</p>';
}

// ---- geçmiş ve dinleme süresi ---------------------------------------------------------------------------------------------
function gecmisCiz(sy) {
  const hep = cozJ(yerel("gecmis"), []).filter(b => b && b.id).map(b => ({ b, z: KON[b.id] ? KON[b.id][3] : 0 })).sort((a, b) => b.z - a.z), l = hep.length > 8 ? hep.filter(x => uyarMi(sy.ara, x.b.ad, x.b.podAd)) : hep; let gun = "", h = sayfaBas("Dinleme geçmişi");
  if (!hep.length) return h + bos("Henüz bir şey dinlemedin", "Çaldığın bölümler burada sıralanır.");
  if (hep.length > 8) h += araKutu("f_sayfa", "Bölüm ya da podcast ara", sy.ara); if (!l.length) return h + '<p class="not">Bu aramaya uyan bölüm yok.</p>';
  for (const x of l) { const g = x.z ? tarihYaz(x.z) : "Daha önce"; if (g !== gun) { gun = g; h += baslik(g); } h += satir(x.b, true); }
  return h + '<button class="bag tek" data-a="gecmistemiz">Geçmişi temizle</button>';
}
const gunAd = t => t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
const gunOnce = n => { const t = new Date(); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() - n); return t; };
function sureCiz(g) {
  const s = cozJ(yerel("gunler"), {}), k = g.hafta || 0, bg = (new Date().getDay() + 6) % 7, l = [];                       // haftalar pazartesi başlar
  for (let i = 0; i < 7; i++) { const n = bg - i + 7 * k, t = gunOnce(n); l.push({ t, sn: n < 0 ? 0 : s[gunAd(t)] || 0, ileri: n < 0 }); }
  const top = l.reduce((a, x) => a + x.sn, 0), en = Math.max.apply(null, l.map(x => x.sn)), sec = g.sec == null ? (k ? l.findIndex(x => x.sn === en) : bg) : g.sec, x = l[sec], ONC = Array.from({ length: 7 }, (_, i) => s[gunAd(gunOnce(bg - i + 7 * k + 7))] || 0).reduce((a, y) => a + y, 0);
  let h = sayfaBas("Dinleme süren") + `<div class="hf"><button class="yu" data-a="hafta" data-n="1" aria-label="Önceki hafta"${k > 51 ? " disabled" : ""}>${ik("geri")}</button><div><b>${sureYaz(top) || "0 dk"}</b><small>${k ? tarihYaz(+l[0].t) + " – " + tarihYaz(+l[6].t) : "Bu hafta"}</small></div><button class="yu ters" data-a="hafta" data-n="-1" aria-label="Sonraki hafta"${k ? "" : " disabled"}>${ik("geri")}</button></div>
    <p class="gs" aria-live="polite">${GUNLER[x.t.getDay()]}: <b>${sureYaz(x.sn) || "0 dk"}</b></p>
    <div class="gr" role="group" aria-label="Günlere göre dinleme süresi">${l.map((y, i) => `<button data-a="gunsec" data-i="${i}" class="${i === sec ? "sec" : ""}" aria-label="${GUNLER[y.t.getDay()]}: ${sureYaz(y.sn) || "0 dk"}"><span><i style="height:${en ? Math.max(y.sn ? 3 : 0, Math.round(100 * y.sn / en)) : 0}%"></i></span><small>${["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"][y.t.getDay()]}</small></button>`).join("")}</div>`;
  if (!k) h += hedefCiz(s) + ozetCiz(s) + ayCiz(s);
  if (ONC && !k) h += `<p class="not">Geçen hafta toplam ${sureYaz(ONC)} dinlemiştin.</p>`; else if (ONC) h += `<p class="not">Bir önceki hafta: ${sureYaz(ONC)}.</p>`;
  const p = new Map(); for (const b of cozJ(yerel("gecmis"), [])) { const c = b && KON[b.id]; if (!c) continue; const y = p.get(b.pod) || { b, sn: 0, n: 0 }; y.sn += c[0] / 1000; y.n++; p.set(b.pod, y); }
  const pl = Array.from(p.values()).filter(y => y.sn >= 60).sort((a, b) => b.sn - a.sn).slice(0, 8);
  if (pl.length) h += baslik("En çok dinlediğin podcast'ler") + pl.map((y, i) => `<button class="ps" data-a="podb" data-id="${y.b.id}"><i class="no">${i + 1}</i>${kp(y.b.kapak, y.b.podAd, 120)}<span><b>${e(y.b.podAd)}</b><small>${y.n} bölüm · ${sureYaz(y.sn)}</small></span></button>`).join("") + '<p class="not">Son çaldığın 100 bölüme göre.</p>';
  for (const y of pl) BM.set(y.b.id, y.b); return h;
}

// ---- öneriler ------------------------------------------------------------------------------------------------------------------
const turluMu = g => TURLER.some(t => t[0] && t[0] === String(g));
const oneriSuz = (l, haric) => l.filter(p => !takip("i" + p.it) && !K.takip.some(t => sade(t.ad) === sade(p.ad)) && "i" + p.it !== haric && !(K.ayar.alfabe && baskaAlfabe(p.ad)));
/** Takip edilenlerin türlerinden en sık ikisinin çok dinlenenleri, sırayla karışık. */
async function oneriAl() {
  if (S.oneriB || !K.takip.length) return; S.oneriB = true;
  try {
    const eksik = K.takip.filter(t => /^i\d+$/.test(t.id) && K.turler[t.id] == null).map(t => t.id.slice(1)).slice(0, 100);
    if (eksik.length) { for (const x of JSON.parse(await getir(bulAdres(eksik.join(",")))).results || []) if (x.collectionId) K.turler["i" + x.collectionId] = (x.genreIds || []).find(turluMu) || ""; for (const i of eksik) if (K.turler["i" + i] == null) K.turler["i" + i] = ""; kaydet(); }
    const say = {}; for (const t of K.takip) { const g = K.turler[t.id]; if (g) say[g] = (say[g] || 0) + 1; }
    const tur = Object.keys(say).sort((a, b) => say[b] - say[a]).slice(0, 2), l = await Promise.all(tur.map(listeGetir)), y = [], v = new Set();
    for (let i = 0; i < 40 && y.length < 40; i++) for (const x of l) if (x[i] && !v.has(x[i].it)) { v.add(x[i].it); y.push(x[i]); }
    S.oneri = y; if (y.length && S.sekme === "kesfet" && !S.yol.length && !S.ara && !yaziyor()) ciz();
  } catch (x) { S.oneriB = false; S.oneriHata = Date.now(); }
}
function oneriCiz() {
  if (!S.oneri) { if (!(Date.now() - S.oneriHata < 60000)) oneriAl(); return ""; } const l = oneriSuz(S.oneri).slice(0, 12); if (l.length < 3) return "";
  return baslik("Takip ettiklerine benzer") + `<div class="yatay">${l.map(p => { PL.set("i" + p.it, p); return `<button class="dv on" data-a="podl" data-id="i${p.it}">${kp(p.kapak, p.ad, 300)}<b>${e(p.ad)}</b></button>`; }).join("")}</div>`;
}
async function benzerAl(g) {
  g.benzer = "bek"; ciz();
  try { const r = (JSON.parse(await getir(bulAdres(g.p.id.slice(1)))).results || [])[0] || {}, t = (r.genreIds || []).find(turluMu); g.benzer = t ? oneriSuz(await listeGetir(t), g.p.id).slice(0, 8) : []; } catch (x) { g.benzer = null; serit("Benzerleri alınamadı. İnternetini kontrol et."); }
  if (gorunen() === g) ciz();
}
const benzerCiz = g => !/^i\d+$/.test(g.p.id) ? "" : g.benzer === "bek" ? bekle("Aranıyor…") : Array.isArray(g.benzer) ? baslik("Benzer podcast'ler") + (g.benzer.length ? g.benzer.map(p => podSatir(p)).join("") : '<p class="not">Benzer podcast bulunamadı.</p>') : '<button class="bag tek" data-a="benzer">Benzer podcast\'leri göster</button>';

// ---- toplu işler ----------------------------------------------------------------------------------------------------------------------
function topluAc() { const s = S.top = S.top || { yon: "yeni", n: 5 }; pencere("toplu", `<h2>Topluca ekle ya da indir</h2><p>Yalnızca dinlemediğin bölümler alınır.</p><label class="sat"><span><b>Hangileri</b></span>${sec("f_topyon", [["yeni", "En yeniler"], ["eski", "Baştan başla"]], s.yon)}</label><label class="sat"><span><b>Kaç bölüm</b></span>${sec("f_topn", [3, 5, 10, 20, 50].map(x => [x, x + " bölüm"]), s.n)}</label><button class="ana" data-a="topsira">Sıraya ekle</button><button class="iki" data-a="topindir">İndir</button>`); }
function topluSec() { const v = podVeri(gorunen().p.id); if (!v) return []; const l = v.bolum.filter(b => !bitti(b) && b.id !== S.d.id); return (S.top.yon === "eski" ? l.reverse() : l).slice(0, S.top.n); }
function topluSira(l) {
  kuyrukOku();
  const v = new Set(Q.liste.map(b => b.id)), y = l.filter(b => !v.has(b.id)).slice(0, Math.max(0, 199 - Q.liste.length)); if (!y.length) { serit("Eklenecek yeni bölüm yok"); return; }
  const bostu = !Q.liste.length; Q.liste = Q.liste.concat(y.map(sirali)); siraYaz(); if (bostu) durumAl(); ciz(); serit(y.length + " bölüm sıraya eklendi");
}

// ---- yedek --------------------------------------------------------------------------------------------------------------------------------
/** Bütün kayıt, başka uygulamaların da açabildiği bir OPML dosyası olarak. */
function yedekMetni() {
  const kon = Object.keys(KON).map(i => [i].concat(KON[i])).sort((a, b) => b[4] - a[4]).slice(0, 1500), a = { ...K, ara: [], yen: 0 };
  return opmlYaz(K.takip, JSON.stringify({ s: 1, k: a, kon }));
}
const yedekYaz = () => yerel("disari", "tatli-podcast-yedek-" + gunAd(new Date()) + ".opml", yedekMetni());
const otoYedekVar = () => typeof Y.otoYedek === "function", otoYedekZaman = () => +yerel("otoYedekZaman") || 0;
/** Haftada bir, uygulama açılınca İndirilenler klasörüne kendiliğinden yedek. */
function otoYedek() {
  if (!otoYedekVar() || !K.ayar.otoYedek || !(K.takip.length || K.kayitli.length || K.im.length || K.listeler.length || K.defter.length)) return;
  const g = Date.now() - otoYedekZaman(); if (g >= 0 && g < 7 * 864e5) return;
  konumOku(); if (yerel("otoYedek", yedekMetni()) === true && S.sekme === "daha" && !S.yol.length && !S.pencere && !yaziyor()) ciz();
}
function yedekOku(m) { const d = new DOMParser().parseFromString(String(m || "").replace(/^\uFEFF/, "").trim(), "text/xml"), x = d.getElementsByTagName("tatliYedek")[0], y = x && cozJ(x.textContent, null); return y && y.k && Array.isArray(y.k.takip) && Array.isArray(y.kon) ? y : null; }
const uz = l => Array.isArray(l) ? l.length : 0;
/** Yedekteki bölüm: yalnız bilinen alanlar, doğru türde. */
const bolumAl = b => ({ id: String(b.id), ad: String(b.ad || "Adsız"), url: String(b.url), t: Number(b.t) || 0, s: Number(b.s) || 0, pod: String(b.pod), podAd: String(b.podAd || ""), kapak: String(b.kapak || "") });
const bolumMu = b => b && /^[0-9a-f]{4,40}$/.test(b.id) && /^https?:\/\//.test(b.url || "") && /^[ir][0-9a-f]{1,24}$/.test(b.pod || "");
function yedekYukle(y) {
  konumOku(); let n = 0; const sayi = (o, f) => { for (const i of Object.keys(o || {})) if (/^[ir][0-9a-f]{1,24}$/.test(i)) f(i, o[i]); };
  for (const t of y.k.takip) if (t && typeof t === "object" && podKimlik(t.id) && adresMi(t.feed) && /^https?:\/\//.test(t.feed || "") && !K.takip.some(x => x.id === t.id || x.feed === t.feed)) {
    const y = { id: t.id, feed: t.feed, ad: String(t.ad || t.feed), kapak: String(t.kapak || ""), yazar: String(t.yazar || ""), z: Number(t.z) || Date.now() }; for (const a of ["hiz", "atla", "son", "tut"]) if (Number(t[a]) > 0) y[a] = Number(t[a]); for (const a of ["indir", "sira", "guc"]) if (t[a]) y[a] = true; if (t.bildir === false) y.bildir = false; if (t.grup) y.grup = String(t.grup).slice(0, 30);
    K.takip.push(y); n++; }
  for (const a of Object.keys(VARSAYILAN.ayar)) if (y.k.ayar && typeof y.k.ayar[a] === typeof VARSAYILAN.ayar[a]) K.ayar[a] = y.k.ayar[a];
  K.ayar = ayarTemiz(K.ayar);                                                   // aralık dışı değer (dev yazı boyu gibi) ekranı bozmasın
  sayi(y.k.eski, (i, v) => { K.eski[i] = Math.max(K.eski[i] || 0, Number(v) || 0); }); sayi(y.k.gor, (i, v) => { K.gor[i] = Math.max(K.gor[i] || 0, Number(v) || 0); });
  for (const b of Array.isArray(y.k.kayitli) ? y.k.kayitli : []) if (bolumMu(b) && !kayitliMi(b.id)) K.kayitli.push(bolumAl(b));
  for (const m of Array.isArray(y.k.im) ? y.k.im : []) if (m && bolumMu(m.b) && m.t >= 0 && !K.im.some(x => x.b.id === m.b.id && x.t === m.t)) K.im.push({ b: bolumAl(m.b), t: Math.floor(m.t), n: String(m.n || "").slice(0, 500), z: Number(m.z) || 0 });
  K.im.sort((a, b) => b.z - a.z); ek5Yukle(y.k);
  for (const k of y.kon.slice(0, 1500)) { if (!Array.isArray(k) || typeof k[0] !== "string") continue; const v = KON[k[0]]; if (/^[0-9a-f]{4,40}$/.test(k[0]) && !(v && v[3] >= k[4])) yerel(KOPRU > 1 ? "konumYukle" : "konumYaz", k[0], Number(k[1]) || 0, Number(k[2]) || 0, k[3] === 1, Number(k[4]) || 0); }
  konumOku(); tema(); takipBitti(); durumAl(); serit("Yedek geri yüklendi" + (n ? ": " + n + " podcast eklendi" : "")); hepsiniYenile(true);
}

// ---- gruplar, ülke, gece, sürüş --------------------------------------------------------------------------------------------------------------------
const gruplar = () => Array.from(new Set(K.takip.map(t => t.grup).filter(Boolean))).sort((a, b) => a.localeCompare(b, "tr"));
const grupta = t => !S.grup || !gruplar().includes(S.grup) || t.grup === S.grup;
function grupCip() { const l = gruplar(); if (!l.length) return ""; const s = l.includes(S.grup) ? S.grup : ""; return `<div class="cip">${[""].concat(l).map(x => `<button data-a="grup" data-g="${e(x)}"${x === s ? ' class="sec" aria-pressed="true"' : ""}>${e(x || "Hepsi")}</button>`).join("")}</div>`; }
const ulke = () => ULKELER.find(x => x[0] === K.ayar.ulke) || ULKELER[0];
function ulkeAc() { pencere("ulke", `<h2>Hangi ülkenin listesi?</h2><label class="sat"><span><b>Ülke</b></span>${sec("f_ulke", ULKELER, K.ayar.ulke)}</label>`); }
/** Gece bir bölüm başlatılınca, zamanlayıcı kurulu değilse kurar. */
function geceUyku() {
  if (!S.geceKur || S.d.durum !== "caliyor") return; S.geceKur = false; const s = new Date().getHours(), n = K.ayar.gece; if (!n || s > 4 && s < 22 || S.d.uyku > Date.now() || S.d.uykuSon) return;
  yerel("uyku", n); serit(n + " dakika sonra susacak", "Kurma", () => yerel("uyku", 0));
}
function uykuSaat(m) { const p = m.split(":").map(Number), n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate(), p[0], p[1]); let d = Math.round((t - n) / 60000); if (d <= 0) d += 1440; if (d > 720) { serit("En çok 12 saat sonrası seçilebilir"); return; } A.uykusec({ d }); if (mesgul()) serit("Saat " + m + " olunca susacak"); }
/** "Son N bölümü sakla" denen podcast'lerde fazla inenleri siler; çalan ve yarım kalan bölüme dokunmaz. */
function indirBuda() {
  let n = 0; for (const t of K.takip) { if (!t.tut) continue; const l = S.indir.filter(x => x.durum === "tamam" && x.b && x.b.oto && x.b.pod === t.id).sort((a, b) => b.b.t - a.b.t); for (const x of l.slice(t.tut)) { const k = KON[x.id]; if (Q.liste.some(q => q.id === x.id) || k && k[2] !== 1 && k[0] > 30000) continue; yerel("indirSil", x.id); n++; } } if (n) indirOku();
}
function surusAc() { if (!simdiB()) return; S.surus = true; $("#tam").classList.add("surus"); yerel("ekranAcik", true); tamAc(); }
function surusCiz(b) {
  const a = K.ayar; $("#tam").innerHTML = `<button class="yu" data-a="tamkapat" aria-label="Sürüş ekranını kapat">${ik("carpi")}</button><div class="sy"><h2>${e(b.ad)}</h2><p>${e(b.podAd)}</p><p class="sz"></p></div>
    <div class="sb"><button data-a="komut" data-k="geri" aria-label="${a.geri} saniye geri">${ik("sar")}<small>${a.geri} sn</small></button><button class="scal" data-a="cal" data-id="${b.id}" aria-label="${mesgul() ? "Durdur" : "Çal"}">${oynIk(b)}</button><button data-a="komut" data-k="ileri" aria-label="${a.ileri} saniye ileri">${ik("iler")}<small>${a.ileri} sn</small></button></div>
    <div class="si"><button class="ss" data-a="komut" data-k="sonraki">${ik("sonraki")}Sonraki</button><button class="ss" data-a="imekle" aria-label="Bu anı yer imi olarak kaydet">${ik("im")}Yer imi</button></div>`; BM.set(b.id, BM.get(b.id) || b);
}
function surusTikla(k, top) { const z = $("#tam .sz"); if (z) z.textContent = S.d.hata || (S.d.durum === "baglaniyor" ? "Bağlanıyor…" : top ? (sureYaz(Math.max(0, (top - k) / 1000 / (S.d.hiz || 1))) || "0 dk") + " kaldı" : saat(k / 1000)); }

// ---- yenilikler ------------------------------------------------------------------------------------------------------------------------------
/** l verilmezse bu telefonda geçerli olan bütün yenilikler. */
const YENILIK4 = ["Yabancı podcast'leri artık Türkçe dinleyebilirsin: konuşmalar anında çevrilip doğal bir sesle okunur. Yabancı bir podcast'i açıp “Türkçe dinle”ye dokun; ilk seferde ücretsiz bir Google anahtarı istenir.", "Yabancı bölümlerin adını ve notunu da Türkçe okuyabilirsin."];
const YENILIK10 = ["Daha sayfası toparlandı: ses ayarları ile araba ve kulaklık işleri kendi başlıklarında.", "Büyük yazıda ve küçük ekranda seçimler kesilmiyor, sürüş düğmeleri üst üste binmiyor."];
const YENILIK12 = ["Defterdeki yazını düzelttikten sonra yedekten dönünce düzeltilmiş hâli gelir. Yeni grup açınca liste kendiliğinden daralmaz."];
function yenilikListe(a, k) { return (a < 12 && ARAYUZ > 11 ? YENILIK12 : []).concat(a < 11 && ARAYUZ > 10 ? YENILIK11 : []).concat(a < 10 && ARAYUZ > 9 ? YENILIK10 : []).concat(a < 9 && ARAYUZ > 8 ? YENILIK9 : []).concat(a < 8 ? YENILIK8 : []).concat(a < 7 ? YENILIK7 : []).concat(a < 6 ? YENILIK6 : []).concat(a < 5 ? YENILIK5 : []).concat(k < 4 && KOPRU > 3 ? YENILIK4 : [], k < 3 && KOPRU > 2 ? YENILIK3 : [], k < 2 && KOPRU > 1 ? YENILIK2.slice(yerel("kurmaIzni") === 2 ? 1 : 0) : [], a < 2 ? YENILIK : []); }
function yenilikAc(l) { l = l || yenilikListe(0, 0); if (l.length) pencere("yenilik", `<h2>Bu güncellemede</h2><ul class="yl">${l.map(x => `<li>${e(x)}</li>`).join("")}</ul><button class="ana" data-a="kapat">Tamam</button>`); }
