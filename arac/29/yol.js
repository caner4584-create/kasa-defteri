"use strict";
/* Uygulamanın içinde yol tarifi (arayüz 16, APK 1.6): yer arama, yolun önizlemesi, haritada çizgi, sıradaki dönüş, sesli tarif.
   Hesaplar rota.js'te. Yol OSRM'den, arama OpenStreetMap Nominatim'den gelir; ikisi de Rota.java üzerinden (veri/rota), anahtarsız ve ücretsiz.
   Eski APK'da (1.5) veri/rota yoktur: hedefler eskisi gibi navigasyon uygulamasında açılır. */
const ROTAVAR = yerelVar("rota") && HARVAR;
const RH = { st: null, h: null, H: null, bas: 0, on: null, ara: null, araNo: 0, onNo: 0, hesap: false, yok: false, kuzey: false, gost: 0, nabiz: 0, yonG: false, banH: "", serH: "", demo: null, durSec: false, ust: null };
/** Yol tarifi uygulamanın içinde mi verilecek (ayar), yoksa navigasyon uygulamasında mı. */
const icMi = () => ROTAVAR && K.yolTarz !== "nav";
/** Araç yürüme hızının üstünde gidiyor mu: giderken yazı yazdırılmaz. */
const gidiyorMu = () => !(TAB && S.yolcu) && Date.now() - YERZ < 6000 && HIZ > (RH.yonG ? 5 : 8);
const YAKIN_EN = { "benzin istasyonu": "fuel", "otopark": "parking", "elektrikli araç şarj istasyonu": "charging station", "dinlenme tesisi": "rest area", "lastikçi": "tyres", "oto yıkama": "car wash", "oto tamirci": "car repair", "market": "supermarket", "ATM": "atm", "lokanta": "restaurant", "cami": "mosque", "tuvalet": "toilets", "otel": "hotel" };
const OKP = { duz: "M12 21V4M6 10l6-6 6 6", don: "M7 21v-8a3 3 0 0 1 3-3h9M14.5 5.5 19 10l-4.5 4.5", hafif: "M9 21v-5c0-2 .7-3.3 2-4.6L17 5.500M11 5h6.500v6.500", keskin: "M7 21V6l10 10.5M17 10v6.5h-6.5", u: "M17 21V9a5 5 0 0 0-10 0v8M3.5 13.5 7 17l3.5-3.5", kavsak: "M12 21.500v-4M12 17.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 9.500V2.500M8.500 6 12 2.500 15.500 6" };
const okH = o => o.ad === "bayrak" ? ik("bayrak") : `<svg class="yok${o.ayna ? " ay" : ""}" viewBox="0 0 24 24" aria-hidden="true"><path d="${OKP[o.ad] || OKP.duz}"/></svg>`;
const ustAd = () => S.yol.length ? ustSayfa().ad : "";
const rotaSayfa = ad => { if (ustAd() === ad) ciz(); else sayfaAc(ad); };

/** veri/rota isteği: yanıt (JSON) ya da ulaşılamadıysa null. */
async function rotaAl(yol) { try { const r = await fetch("veri/rota?" + yol); if (!r.ok) return null; return await r.json(); } catch (x) { return null; } }
const rnk = (la, lo) => lo.toFixed(5) + "," + la.toFixed(5);

// ---- hedef seçimi --------------------------------------------------------------------------------------------------------------
/** Eski yol: hedef navigasyon uygulamasında açılır. */
function navAc(h) {
  if (h.lat != null) { if (h.son) sonEkle(h.ad, h.lat, h.lon); yolAc(h.lat + "," + h.lon); }
  else if (h.yakin) { if (yerel("ac", "geo:" + (YER ? YER.lat + "," + YER.lon : "0,0") + "?q=" + encodeURIComponent(h.q)) !== true) serit("Harita uygulaması bulunamadı"); }
  else { if (!h.kayitli) sonEkle(h.q); yolAc(h.q); }
}
/**
 * Bir hedef seçildi (karttan, listeden, sesle). h: {ad, lat, lon} ya da {q: aranacak söz, yakin: yakındaki bir tür}. o.ses: sesle istendi.
 * Ayara ve kurulu sürüme göre ya uygulamanın içinde önizleme açılır ya da navigasyon uygulaması.
 */
function hedefSec(h, o) {
  if (!icMi()) {
    navAc(h);
    if (!ROTAVAR && HARVAR && Date.now() - (K.rotaIpucu || 0) > GUN) { K.rotaIpucu = Date.now(); kay(); serit("Navigasyon uygulaman açıldı. Uygulamanın içinde yol tarifi yeni sürümle (1.6) geliyor."); }
    return;
  }
  if (RH.demo) rotaKapat(); if (h.lat != null) onizle(h, o); else araBasla(h.q, !!h.yakin, Object.assign({}, o, { yer: h.kayitli ? h.q : "" }));
}

// ---- yer arama -------------------------------------------------------------------------------------------------------------------
async function araBasla(q, yakinMi, o) {
  q = String(q || "").trim(); if (!q) return; const a = RH.ara = { q, yakin: yakinMi, durum: "bekle", l: [], ses: !!(o && o.ses), yer: o && o.yer || "", mer: o && o.mer || null, durak: !!(o && o.durak) }, no = ++RH.araNo; rotaSayfa("sonuc");
  const bura = a.mer ? { lat: a.mer.lat, lon: a.mer.lon } : YER ? { lat: YER.lat, lon: YER.lon } : null, kon = b => bura ? `&la=${bura.lat.toFixed(b)}&lo=${bura.lon.toFixed(b)}` : "", iste = (s, y) => rotaAl("t=ara&q=" + encodeURIComponent(s) + kon(y ? 2 : 1) + (y ? "&yakin=" + y : ""));
  let j = null, l = [];
  if (yakinMi && !bura) { a.durum = "yersiz"; }
  else if (yakinMi) {
    // Önce yaklaşık 10 km, bulunamazsa 35 km çevre; tür İngilizce adıyla aranır (OpenStreetMap böyle tanıyor), olmazsa Türkçesiyle.
    const en = YAKIN_EN[q] || q, et = q.charAt(0).toLocaleUpperCase("tr") + q.slice(1);
    for (const d of [[en, 1], [en, 2], [q, 2]]) { if (d[0] === q && en === q && d[1] === 2 && j) break; j = await iste(d[0], d[1]); if (no !== RH.araNo) return; if (!Array.isArray(j)) break; l = ROTA.yerler(j, bura, true, et); if (l.length >= 2) break; }
  } else { j = await iste(q, 0); if (no !== RH.araNo) return; l = ROTA.yerler(j, bura, false, ""); }
  if (a.durum === "bekle") a.durum = Array.isArray(j) ? "tamam" : "hata"; a.l = l; if (ustAd() === "sonuc") ciz();
  if (!a.ses) return;
  if (a.durum !== "tamam") de(a.durum === "yersiz" ? "Yerini bilmiyorum, biraz sonra yeniden dene" : "İnternete ulaşamadım"); else if (!l.length) de(q + " bulunamadı"); else if (l.length === 1) sonucSec(0, o);
  else de(`${l.length} yer buldum. İlki ${l[0].ad}${l[0].alt ? ", " + l[0].alt.split(",")[0] : ""}. Ekrandan seç ya da “birinci” de.`);
}
function sonucSec(i, o) {
  const a = RH.ara, x = a && a.l[i]; if (!x) return; if (a.durak) { durakEkle({ ad: x.ad, lat: x.lat, lon: x.lon }); return; } const y = a.yer ? K.yerler.find(k => k.ad === a.yer && k.lat == null) : null;
  // Adresi yazılmamış kayıtlı yer (“Sanayi”): seçilen sonuç o yerin konumu olur, bir daha aranmaz.
  if (y) { y.lat = x.lat; y.lon = x.lon; kay(); onizle({ ad: y.ad, lat: x.lat, lon: x.lon }, o); return; }
  sonEkle(x.ad, x.lat, x.lon); onizle({ ad: x.ad, lat: x.lat, lon: x.lon }, o);
}
/** Kayıtlı yerin hedef olarak karşılığı. */
const yerHedef = y => y.lat != null ? { ad: y.ad, lat: y.lat, lon: y.lon } : { q: y.ad, kayitli: true };
const kmYaz = k => k == null ? "" : k < 1 ? Math.max(50, Math.round(k * 20) * 50) + " m" : kmy(k);
const sonucP = { ciz: () => {
  const a = RH.ara || { q: "", durum: "tamam", l: [] };
  return `${ust(a.mer && a.mer.ad ? a.mer.ad + ": " + a.q : a.yakin ? "Yakındaki: " + a.q : "“" + a.q + "”")}${a.durak ? '<p class="not" style="padding-top:0">Seçtiğin yer yola ara durak olarak eklenir.</p>' : ""}${a.durum === "bekle" ? '<div class="bek"><i class="don" style="margin-right:12px"></i>Aranıyor</div>'
    : a.durum === "hata" ? bos("ara", "İnternete ulaşılamadı", "Bağlantın gelince yeniden dene ya da kayıtlı yerlerinden seç.", '<button class="ana" data-a="sonucyeniden">Yeniden dene</button>')
    : a.durum === "yersiz" ? bos("konum", "Yerin bilinmiyor", "Yakındakileri bulmak için konum gerekli. Açık alanda biraz bekleyip yeniden dene.", '<button class="ana" data-a="sonucyeniden">Yeniden dene</button>')
    : a.l.length ? `<div class="grp buyuk">${a.l.map((x, i) => `<button class="sat" data-a="sonucsec" data-v="${i}">${ik("konum")}<span><b>${kac(x.ad)}</b>${x.alt ? `<small>${kac(x.alt)}</small>` : ""}</span><i class="skm">${x.ileri != null ? kmYaz(x.ileri) + " ileride" : kmYaz(x.km)}</i></button>`).join("")}</div>`
    : bos("ara", "Bulunamadı", a.yakin ? "Yakınında böyle bir yer görünmüyor." : "İlçe ya da şehir adını da ekleyip yeniden dene.")}
    <button class="iki genis" data-a="sonucnav">Haritalar'da ara</button><p class="not">Arama sonuçları © OpenStreetMap katkıcıları. Eksik ya da eski olabilir.</p>`; } };

// ---- yol önizlemesi -----------------------------------------------------------------------------------------------------------------
function onizle(h, o) {
  izin("konum", v => {
    if (!v) { serit("Yol tarifi için konum izni gerekli", "Ayarı aç", () => yerel("ayarAc", "uygulama")); return; }
    if (YER && Date.now() - Math.max(YER.z || 0, HAR.yz || 0) < 120000 && !(YER.dog > 300)) onizle2(h, o); else tazeYer(() => onizle2(h, o));
  });
}
async function onizle2(h, o) {
  const dur = durakTemiz(o && o.dur), on = RH.on = { h: { ad: h.ad || "Hedef", lat: h.lat, lon: h.lon }, dur, l: [], sec: 0, durum: "bekle", ses: !!(o && o.ses) }, no = ++RH.onNo; HAR.sig = null; rotaSayfa("rota");
  // Zaten hedefin yanındaysa yol sunucusuna gidilmez (aynı iki nokta için yol olmaz).
  if (!dur.length && ROTA.metre(YER.lat, YER.lon, h.lat, h.lon) < 40) { on.durum = "yakin"; if (ustAd() === "rota") ciz(); if (on.ses) de("Zaten " + on.h.ad + " yanındasın."); return; }
  const c = await yolCek([{ lat: YER.lat, lon: YER.lon }].concat(dur, [on.h]), { alt: true, adlar: dur.map(x => x.ad) }); if (no !== RH.onNo) return;
  if (c.durum === "tamam") on.l = c.l.map(H => ({ H, R: ROTA.kur(H) })).filter(x => x.R);
  on.durum = on.l.length ? "tamam" : c.durum === "tamam" ? "yok" : c.durum;
  if (ustAd() === "rota") ciz();
  onRadar(on); onHava(on);
  if (!on.ses) return;
  if (on.durum !== "tamam") { de(on.durum === "hata" ? "İnternete ulaşamadım. Yolu hesaplayamadım." : on.durum === "bekle2" ? "Yol sunucusu şu an yoğun. Biraz sonra yeniden dene." : "Buraya bir yol bulamadım."); return; }
  // Sesle istenen kayıtlı hedefte, uyarı daha önce okunduysa tarif hemen başlar: sürerken ekrana dokunmak gerekmesin.
  if (K.rotaNot && o.hemen) rotaBasla(); else { const R = on.l[0].R; de(`${on.h.ad}: ${ROTA.mesafeSoz(R.uz)}, yaklaşık ${ROTA.sureSoz(R.sn)}. Başlamak için Başla'ya dokun ya da “başla” de.`); }
}
function rotaSigdir() { const o = RH.on, e = $("#t_har"); if (!o || !e || ustAd() !== "rota" || !o.l.length) return; const x = o.l[o.sec] || o.l[0], k = ROTA.kutu(x.R, 0); if (YER) { k[0] = Math.min(k[0], YER.lat); k[1] = Math.min(k[1], YER.lon); k[2] = Math.max(k[2], YER.lat); k[3] = Math.max(k[3], YER.lon); } HAR.sig = Object.assign(ROTA.sigdir(k, e.clientWidth, e.clientHeight, 34), { kal: true }); }
const ronH = o => {
  const x = o.l[o.sec];
  return (o.durum === "bekle" ? '<div class="bek" style="padding:18px 0"><i class="don" style="margin-right:12px"></i>Yol hesaplanıyor</div>'
    : o.durum !== "tamam" ? `<p class="rhata"><b>${o.durum === "hata" ? "İnternete ulaşılamadı" : o.durum === "bekle2" ? "Yol sunucusu şu an yoğun" : o.durum === "yakin" ? "Zaten buradasın" : "Buraya araçla gidilen bir yol bulunamadı"}</b><br>${o.durum === "yakin" ? "Hedef bulunduğun yerin hemen yanında." : o.durum === "yok" ? "Başka bir yer seç ya da navigasyon uygulamanda dene." : o.durum === "hata" ? "Yol hesabı internet ister. Bağlantın gelince yeniden dene. Başladıktan sonra internet kesilse de eldeki yolla tarif sürer." : "Biraz sonra yeniden dene ya da navigasyon uygulamanda aç."}</p>${o.durum === "yok" || o.durum === "yakin" ? "" : '<button class="iki genis" data-a="rotayeniden" style="margin-top:0">Yeniden dene</button>'}`
    : `<div class="rsec">${o.l.map((y, i) => `<button data-a="rotasec" data-v="${i}" class="${i === o.sec ? "sec" : ""}" aria-pressed="${i === o.sec}"><b>${sure(y.R.sn)}</b><span>${ROTA.mesafeYaz(y.R.uz)}${o.l.length > 1 ? i ? " · başka yol" : " · en hızlı" : ""}</span></button>`).join("")}</div><p class="rvar">Varış yaklaşık <b>${saatYaz(Date.now() + x.R.sn * 1000)}</b> · trafik hesaba katılmaz</p>${onRadH(o, x)}${yhH(x.hv)}${ronEk(o, x)}`)
    + `<div class="cift"><button class="iki" data-a="rotanav">Haritalar'da aç</button><button class="ana" data-a="rotabasla" ${o.durum === "tamam" ? "" : "disabled"}>${ik("okyon")}Başla</button></div>`;
};
const rotaP = { tam: true,
  ciz: () => { const o = RH.on || { h: { ad: "Yol" }, l: [], sec: 0, durum: "hata" }; return `<div class="ron">${ust(o.h.ad)}<div class="hrt ronh${harGece() ? "" : " gndz"}" id="t_gost"><div id="t_har"></div><div id="t_hkat"></div><div id="t_hek" aria-hidden="true"></div><div id="t_hok" hidden>${ik("okyon")}</div><small class="hatf">© OpenStreetMap</small></div><div class="okart ronp">${ronH(o)}${TAB ? tabAdimH(o) : ""}</div></div>`; },
  acildi() { rotaSigdir(); haritaCiz(); }, yenilendi() { rotaSigdir(); haritaCiz(); }, kapandi() { HAR.sig = null; RH.onNo++; } };
window.addEventListener("resize", () => { if (ustAd() === "rota") rotaSigdir(); });

// ---- tarif ------------------------------------------------------------------------------------------------------------------------------
const ROTA_NOT = "Yol tarifi ücretsiz OpenStreetMap hizmetlerinden gelir. Yanlış ya da eski olabilir; trafiği, kazayı ve kapalı yolu bilmez. Her zaman yol işaretlerine ve trafik kurallarına uy; tarif onlarla çelişirse işaretlere uy.";
function rotaBasla() {
  const o = RH.on; if (!o || o.durum !== "tamam" || !o.l[o.sec]) return;
  if (!K.rotaNot) { pencere("rotanot", `<h2>Başlamadan önce</h2><p class="not" style="font-size:1rem;color:var(--yazi)">${ROTA_NOT}</p><button class="ana genis" data-a="rotanottamam">Anladım, başla</button>`); return; }
  demoBitir(true); if (!rehberKur(o.l[o.sec].H, Object.assign({}, o.h, o.dur.length ? { dur: o.dur } : {}), Date.now(), false)) { serit("Yol tarifi başlatılamadı"); return; }
  RH.on = null; HAR.sig = null; HAR.serb = null; RH.kuzey = false; S.yol = []; S.sekme = "surus"; if (!TAB && K.gorunum === "gosterge") { K.gorunum = "harita"; kay(); }
  // Sürüş açık değilse yol kaydı da başlar.
  if (!D.acik) baslat(); else ciz(); resRota();
}
/** Tarifi kurar (ilk kez, yeniden hesaplanınca, uygulama yeniden açılınca). sessiz: başlangıç cümlesi söylenmez. */
function rehberKur(H, h, bas, sessiz) {
  const R = ROTA.kur(H); if (!R) return false; const z = Date.now(), eski = RH.st;
  RH.H = H; RH.h = h; RH.bas = bas; RH.hesap = false; RH.yok = false; RH.st = ROTA.yeni(R, z, { ad: h.ad, istekZ: eski ? eski.istekZ : 0 });
  // Deneme sürüşü kaydedilmez, konum servisini de çalıştırmaz. Tarif sürerken ekran kapanmaz (sürüş başlatılamamış olsa da).
  if (!RH.demo) { yerel("yazAd", "rota", JSON.stringify({ v: 1, h, H, bas, z })); yerel("rehber", true); if (!D.acik) yerel("yerIste", false); } RH.nabiz = z; yerel("ekranAcik", true);
  if (!RH.demo && radAcik()) setTimeout(() => { if (RH.st && RH.st.R === R) yolRadar(R).then(d => { R.rad = d; }, () => {}); }, 1500);
  if (!RH.demo) setTimeout(() => { if (RH.st && RH.st.R === R) rotaHava(R, sessiz); }, 2500);
  if (!sessiz) rotaSoyle(ROTA.baslaSoz(RH.st, z)); if (YER && z - HAR.yz < 5000) rotaYer(YER); return true;
}
function rotaSoyle(s) { if (K.rotaSes !== false) yerel("soyle", s); }
/** Tarif biter: kayıt silinir, ekran eski hâline döner. */
function rotaKapat() {
  if (!RH.st) return; const dm = RH.demo; RH.st = null; RH.H = null; RH.h = null; RH.hesap = false; RH.yok = false; if (HAR.sig && !HAR.sig.kal) HAR.sig = null;
  if (dm) demoBitir(); else { yerel("yazAd", "rota", ""); yerel("rehber", false); if (!D.acik) yerel("yerDur"); } yerel("ekranAcik", !!D.acik); if (S.sekme === "surus" && !S.yol.length && !S.pencere) ciz(); pipYaz();
}
/** Konum geldi (uyg.js, yerGeldi). */
function rotaYer(y) { const st = RH.st; if (!st) return; rotaOlay(ROTA.konum(st, { lat: y.lat, lon: y.lon, hiz: y.hiz || 0, yon: y.yon, dog: y.dog }, Date.now())); if (RH.st && !document.hidden) rotaYazi(); }
function rotaOlay(l) {
  for (const e of l) {
    if (e.t === "soyle") rotaSoyle(e.s); else if (e.t === "sapti") { if (!RH.demo) yenidenHesapla(e.ilk); }
    else if (e.t === "durak") serit("Ara durağa vardın" + (e.ad ? ": " + e.ad : ""));
    else if (e.t === "vardi") { const h = RH.h, ad = h && h.ad, dm = !!RH.demo; rotaSoyle(e.s); rotaKapat(); if (dm) serit("Deneme sürüşü bitti. Gerçek yolda da böyle çalışır."); else if (D.acik) serit("Hedefe vardın" + (ad ? ": " + ad : ""), "Sürüşü bitir", () => yerel("surus", false)); else serit("Hedefe vardın" + (ad ? ": " + ad : ""), "Otopark bul", () => otoparkAra(h)); }
  }
}
/** Yoldan çıkıldı: bulunulan yerden hedefe yeni yol. Sıklığı rota.js sınırlar (20 saniyede en çok bir; olmadıkça seyrekleşir). */
async function yenidenHesapla(ilk) {
  const st = RH.st, h = RH.h; if (!st || RH.hesap || !YER) return; RH.hesap = true; if (ilk) rotaSoyle("Yol yeniden hesaplanıyor"); rotaYazi();
  // Geçilmemiş ara duraklar yeni yolda da kalır.
  const dur = kalanDurak(), c = await yolCek([{ lat: YER.lat, lon: YER.lon }].concat(dur, [h]), { yon: YER.hiz > 3 && YER.yon != null ? Math.round(((YER.yon % 360) + 360) % 360) : null, adlar: dur.map(x => x.ad) });
  if (RH.st !== st) return; RH.hesap = false; const H = c.durum === "tamam" ? c.l[0] : null, h2 = Object.assign({}, h); if (dur.length) h2.dur = dur; else delete h2.dur;
  // Olmadıysa (internet yok, sunucu yoğun) eldeki yolla sürülür: çizgi ve dönüşler ekranda kalır.
  if (!H || !rehberKur(H, h2, RH.bas, true)) { ROTA.olmadi(st); if (!RH.yok) serit(c.durum === "hata" ? "İnternet yok: eski yol gösteriliyor" : "Yeni yol hesaplanamadı: eski yol gösteriliyor"); RH.yok = c.durum === "hata" ? "ag" : "sunucu"; }
  rotaYazi(); haritaCiz();
}
/** Saniyede bir (uyg.js): tünelde tahmin, ekrandaki yazılar, servise "tarif sürüyor" haberi, unutulan tarifin kapanması. */
function rotaTik() {
  radBayat(); yolAraTik();
  const g = gidiyorMu(); if (ustAd() === "yon" && !S.pencere && g !== RH.yonG) { const o = document.activeElement; if (o && yaziyor()) o.blur(); ciz(); }
  const st = RH.st; if (!st) return; const z = Date.now(); if (RH.demo) { demoTik(z); if (!RH.st) return; } rotaOlay(ROTA.tik(st, z)); if (!RH.st) return;
  if (z - RH.nabiz > 60000) { RH.nabiz = z; if (!RH.demo) yerel("rehber", true); yerel("ekranAcik", true); }
  // Uzun mola (yemek, feribot) tarifi kapatmaz; iki saat hiç ilerlenmediyse unutulmuş sayılır, tek dokunuşla geri gelir.
  if (z - st.ilerZ > 120 * 60000) { const h = RH.h; rotaKapat(); serit("Yol tarifi kapandı: 2 saattir ilerlemedin", "Sürdür", () => hedefSec(h, { dur: h.dur })); return; }
  if (HAR.sig && !HAR.sig.kal && z > RH.gost) { HAR.sig = null; haritaCiz(); }
  if (document.hidden) return; rotaYazi(); if (st.tahmin) haritaCiz();
}
/** Bütün yolu kısa süre gösterir, sonra araca döner. */
function rotaGoster() { const st = RH.st, e = $("#t_har"); if (!st) return; if (S.sekme !== "surus" || S.yol.length) { S.yol = []; S.sekme = "surus"; ciz(); } const e2 = e || $("#t_har"); if (!e2) return; const k = ROTA.kutu(st.R, st.i); if (YER) { k[0] = Math.min(k[0], YER.lat); k[1] = Math.min(k[1], YER.lon); k[2] = Math.max(k[2], YER.lat); k[3] = Math.max(k[3], YER.lon); } HAR.serb = null; HAR.sig = ROTA.sigdir(k, e2.clientWidth, e2.clientHeight, 44); RH.gost = Date.now() + 12000; haritaCiz(); }

// ---- ekrandaki parçalar ---------------------------------------------------------------------------------------------------------------
/** Sıradaki dönüş ve kalan yol, ekrana yazılacak biçimde; tarif yoksa null. */
function rotaBilgi() {
  const st = RH.st; if (!st) return null; const d = ROTA.durum(st), x = d.adim;
  return { ok: okH(ROTA.ok(x)), uz: d.d < 15 && x.tur !== "var" ? "Şimdi" : ROTA.mesafeYaz(d.d), kisa: ROTA.kisa(x), ad: x.tur === "var" ? RH.h.ad || "" : ROTA.yolAd(x), sonra: d.sonra ? { ok: okH(ROTA.ok(d.sonra)), kisa: ROTA.kisa(d.sonra) } : null, ser: x.ser && d.d <= 600 ? x.ser : "", km: ROTA.mesafeYaz(d.kalanM), sure: sure(d.kalanSn), varis: saatYaz(Date.now() + d.kalanSn * 1000), durum: RH.hesap ? "hesap" : d.sapti ? RH.yok ? "yok" : "sapti" : "", d };
}
const banIc = r => r.durum === "hesap" ? `<i><span class="don"></span></i><span><b class="kck">Yol yeniden hesaplanıyor</b><small>${kac(RH.h.ad || "")}</small></span>`
  : `<i>${r.ok}</i><span><b>${r.uz}${r.ser && !r.durum ? seritH(r.ser) : ""}</b><small>${kac(r.durum === "yok" ? (RH.yok === "sunucu" ? "Yeni yol hesaplanamadı" : "İnternet yok") + " · eski yol gösteriliyor" : r.durum === "sapti" ? "Yoldan çıktın · " + r.kisa : r.kisa + (r.ad ? " · " + r.ad : ""))}</small></span>`;
const sonIc = r => r.sonra && !r.durum ? `<small>Sonra</small>${r.sonra.ok}<span class="gizli">${kac(r.sonra.kisa)}</span>` : "";
/** Haritanın üstündeki yeşil şerit (harita.js, haritaH). */
function rotaBanH() { const r = rotaBilgi(); if (!r) return ""; RH.banH = banIc(r); const s = sonIc(r); return `<div class="rson" id="t_rs" ${s ? "" : "hidden"}>${s}</div><div class="rban${r.durum ? " uy" : ""}" id="t_rb" role="status">${RH.banH}</div>`; }
/** "Nereye gidiyoruz?" kartının yerine: kalan yol, süre, varış saati, ses ve bitir düğmeleri. */
function rotaSerH() { const r = rotaBilgi(); if (!r) return ""; return `<div class="okart onav rkal"><button class="rk1" data-a="rotamenu" aria-label="Yol seçenekleri"><b id="t_rkm">${r.km}</b><span id="t_rsn">${r.sure} · varış ${r.varis}</span>${RH.demo ? '<span class="rdm">Deneme sürüşü</span>' : ""}</button>${yuv("rotases", K.rotaSes === false ? "sessiz" : "ses", K.rotaSes === false ? "Sesli tarifi aç" : "Sesli tarifi kapat")}<button class="bit" data-a="rotabitir">${ik("kapat")}Bitir</button></div>`; }
function rotaYazi() {
  const r = rotaBilgi(); if (!r) return; const e = $("#t_rb"); if (!e) { pipYaz(); if (TAB) tabYaz(); return; }
  const h = banIc(r); if (h !== RH.banH || !e.firstChild) { RH.banH = h; e.innerHTML = h; } e.classList.toggle("uy", !!r.durum);
  if (TAB) tabYaz(); const s = $("#t_rs"), sh = sonIc(r); if (s) { if (s.innerHTML !== sh && sh) s.innerHTML = sh; s.hidden = !sh; }
  const k = $("#t_rkm"), n = $("#t_rsn"), m = r.sure + " · varış " + r.varis; if (k && k.textContent !== r.km) k.textContent = r.km; if (n && n.textContent !== m) n.textContent = m; pipYaz();
}
/** Harita katmanı (harita.js, haritaCiz): yol çizgisi, geçilen kısım soluk; hedef bayrağı; önizlemede öbür yol. c: {z, sol, ust, x0, y0, x1, y1, P, ig, arac}. */
function rotaKat(c) {
  const ol = 256 * Math.pow(2, c.z), w = c.x1 - c.x0, h = c.y1 - c.y0, sol = c.sol + c.x0, ust = c.ust + c.y0, on = ustAd() === "rota" ? RH.on : null; let s = "", hd = null;
  const yol = (R, i0, i1, b, sn) => ROTA.cizgi(R, ol, sol, ust, w, h, i0, i1, b, sn);
  if (on) { if (!on.l.length) return ""; on.l.forEach((x, i) => { if (i !== on.sec) s += `<path class="rd" d="${yol(x.R, 0, x.R.p.length - 1)}"/>`; }); const R = on.l[on.sec].R, d = yol(R, 0, R.p.length - 1); s += `<path class="rkb" d="${d}"/><path class="rk" d="${d}"/>`; hd = on.h; }
  else if (RH.st && !HAR.sig && harAna() || RH.st && S.sekme === "surus" && !S.yol.length) {
    const st = RH.st, R = st.R, q = ROTA.yer(st), p = c.P(q[0], q[1]), a = [p[0] - c.x0, p[1] - c.y0], g = yol(R, Math.max(0, st.i - 400), st.i, null, a), d = yol(R, st.i + 1, R.p.length - 1, a);
    s += `<path class="rg" d="${g}"/><path class="rkb" d="${d}"/><path class="rk" d="${d}"/>`; hd = RH.h;
    const x = R.a[st.adim]; if (x && x.tur !== "var") { const m = c.P(R.p[x.i][0], R.p[x.i][1]); s += `<circle class="rn" cx="${(m[0] - c.x0).toFixed(1)}" cy="${(m[1] - c.y0).toFixed(1)}" r="6"/>`; }
  } else return "";
  return `<svg class="hizc rciz" aria-hidden="true"><g transform="translate(${c.x0.toFixed(1)},${c.y0.toFixed(1)})">${s}</g></svg>` + (hd ? c.ig(c.P(hd.lat, hd.lon), "hh", ik("bayrak")) : "") + (on ? on.dur : RH.st && RH.h && RH.h.dur || []).map(x => c.ig(c.P(x.lat, x.lon), "hd", ik("konum"))).join("");
}
/** Tarif sürerken haritanın ortasındaki araç: yola oturtulmuş yer ve yolun yönü (yoldan çıkıldıysa null, uydunun verdiği kullanılır). */
function rotaArac() { const st = RH.st; if (!st || !st.girdi || st.sap || st.uzak > 45 && !st.tahmin) return null; const q = ROTA.yer(st), i = Math.min(st.i, st.R.p.length - 2), p = st.R.p; return { lat: q[0], lon: q[1], yon: ROTA.aci(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]) }; }

// ---- yeniden açılış ------------------------------------------------------------------------------------------------------------------
/** Uygulama yeniden başladıysa (sistem kapattı, telefon döndü sayılmaz) kayıtlı tarif sürer; sürüş kapanmışsa önce sorulur. */
function rotaGeriYukle() {
  if (!ROTAVAR) return; const ham = yerel("okuAd", "rota"); if (!ham) return; const k = cozJ(ham, null), h = k && k.h, at = () => yerel("yazAd", "rota", "");
  if (!k || k.v !== 1 || !h || typeof h !== "object" || typeof h.lat !== "number" || typeof h.lon !== "number" || !isFinite(h.lat) || !isFinite(h.lon) || !(Date.now() - k.z < 12 * SAAT) || !ROTA.kur(k.H)) { at(); return; }
  const hd = { ad: typeof h.ad === "string" ? h.ad.slice(0, 80) : "Hedef", lat: h.lat, lon: h.lon }, kd = durakTemiz(h.dur), bas = k.bas > 0 ? k.bas : Date.now();
  if (kd.length) hd.dur = kd; if (D.acik) { rehberKur(k.H, hd, bas, true); return; }
  setTimeout(() => { if (RH.st || S.pencere || D.acik && rehberKur(k.H, hd, bas, true)) return; S.rotaBek = { H: k.H, h: hd, bas }; pencere("rotasur", `<h2>Yol tarifi sürsün mü?</h2><p class="not">${kac(hd.ad)} için başlattığın yol tarifi yarım kaldı.</p><div class="cift"><button class="iki" data-a="rotaunut">Bitir</button><button class="ana" data-a="rotasurdur">Sürdür</button></div>`); }, 1500);
}
/** Sürüş bitti: tarif de biter. Sürüş hiç başlayamadıysa (izin yok) tarif ekranda sürer. */
function rotaSurusBitti(bas) { if (RH.st && !RH.demo && Date.now() - (bas || 0) > 15000) rotaKapat(); }

// ---- sesli komutlar -------------------------------------------------------------------------------------------------------------------
const SIRAK = { ilk: 0, birinci: 0, bir: 0, ikinci: 1, iki: 1, ucuncu: 2, uc: 2, dorduncu: 3, dort: 3, besinci: 4, bes: 4, altinci: 5, alti: 5 };
/** Yol tarifiyle ilgili komutlar; tanırsa true. s: sadeleşmiş söz. */
function yolKomut(s) {
  const st = RH.st, sf = ustAd(); let m;
  if (/^(yol tarif\S*|tarif\S*|navigasyon\S*|rota\S*|guzergah\S*) (bitir|kapat|iptal( et)?|durdur|sonlandir|sil)$/.test(s)) { if (st) { rotaKapat(); de("Yol tarifi bitti"); } else de("Açık bir yol tarifi yok"); return true; }
  if (/^((yol tarif\S*|tarif\S*|navigasyon\S*) )?(ses\S*|sesli tarif\S*) (kapat|kis|kes|sustur)$|^sessiz( ol)?$/.test(s)) { K.rotaSes = false; kay(); yerel("sus"); serit("Yol tarifinin sesi kapalı"); if (st && S.sekme === "surus" && !S.yol.length) ciz(); return true; }
  if (/^((yol tarif\S*|tarif\S*|navigasyon\S*) )?(ses\S*|sesli tarif\S*) ac$|^sesli( ol)?$/.test(s)) { K.rotaSes = true; kay(); de("Yol tarifinin sesi açık"); if (st && S.sekme === "surus" && !S.yol.length) ciz(); return true; }
  if (/^(rota\S*|yolu|yolun tamamini|butun yolu|guzergah\S*) (goster|gor|bak|ac)\S*$/.test(s)) { if (st) rotaGoster(); else de("Açık bir yol tarifi yok"); return true; }
  if (/^(hedefe |oraya |daha )?(ne kadar|kac kilometre|kac km|kac dakika)( yol\S*| sure\S*)? (kaldi|var|surer)$|^kalan yol$/.test(s)) { if (!st) return false; const r = rotaBilgi(); de(`Hedefe ${ROTA.mesafeSoz(r.d.kalanM)} kaldı, yaklaşık ${ROTA.sureSoz(r.d.kalanSn)}.`); return true; }
  if (/^(hedefe |oraya )?(ne zaman|kacta|saat kacta) (var\S*|orada\S*)$|^varis saat\S*( kac| ne)?$/.test(s)) { if (!st) { de("Açık bir yol tarifi yok. “Eve ne zaman varırım” diye sorabilirsin."); return true; } const r = rotaBilgi(); de(`Tahminen ${r.varis} gibi varırsın. ${ROTA.sureSoz(r.d.kalanSn)} kaldı.`); return true; }
  if (/^(siradaki|sonraki) (donus|talimat)\S*$|^(simdi )?(nereden|ne tarafa) don\S*$/.test(s) && st) { const r = rotaBilgi(), x = r.d.adim; de(x.tur === "var" ? `${ROTA.mesafeSoz(r.d.d)} sonra hedefindesin.` : `${ROTA.mesafeSoz(r.d.d)} sonra ${ROTA.ses(x)}.`); return true; }
  if (yol2Komut(s, st, sf)) return true;
  if (sf === "rota" && /^(basla\S*|gidelim|git|tamam|evet|yol tarif\S* basla\S*)$/.test(s)) { rotaBasla(); return true; }
  if (sf === "rota" && /^(harita\S*|navigasyon\S*) ac$/.test(s)) { EYLEM.rotanav(); return true; }
  if (sf === "sonuc" && (m = /^(ilk|birinci|bir|ikinci|iki|ucuncu|uc|dorduncu|dort|besinci|bes|altinci|alti)(si|sini|ncisi|ncisini)?( sec| olsun| git| gidelim)?$/.exec(s))) { if (RH.ara && RH.ara.l[SIRAK[m[1]]]) sonucSec(SIRAK[m[1]], { ses: true }); else de("O sırada bir yer yok"); return true; }
  return false;
}

const YOL_EYLEM = {
  sonucsec: d => sonucSec(Number(d.v)), sonucyeniden: () => { const a = RH.ara; if (a) araBasla(a.q, a.yakin, { yer: a.yer }); }, sonucnav: () => { const a = RH.ara; if (a) navAc(a.yakin ? { q: a.q, yakin: true } : { q: a.q }); },
  rotasec: d => { const o = RH.on; if (!o || !o.l[d.v]) return; o.sec = Number(d.v); ciz(); }, rotayeniden: () => { const o = RH.on; if (o) onizle(o.h, { dur: o.dur }); },
  rotanav: () => { const o = RH.on || RH.st && { h: RH.h }; if (S.pencere) pencereKapat(); if (o) yolAc(o.h.lat + "," + o.h.lon); }, rotabasla: rotaBasla, rotanottamam: () => { K.rotaNot = 1; kay(); pencereKapat(); rotaBasla(); },
  rotagoster: rotaGoster, rotases: () => { K.rotaSes = K.rotaSes === false; kay(); if (K.rotaSes === false) yerel("sus"); ciz(); serit(K.rotaSes === false ? "Sesli tarif kapalı" : "Sesli tarif açık"); },
  rotabitir: () => pencere("rotabit", `<h2>Yol tarifi bitsin mi?</h2><p class="not">${kac(RH.h ? RH.h.ad : "")}</p><button class="ana genis" data-a="rotabitti">Tarifi bitir</button>${D.acik ? '<button class="iki genis" data-a="rotasurbit">Tarifi ve sürüşü bitir</button>' : ""}<button class="bag tek" data-a="kapat">Vazgeç</button>`),
  rotabitti: () => { pencereKapat(); rotaKapat(); }, rotasurbit: () => { pencereKapat(); rotaKapat(); yerel("surus", false); },
  rotasurdur: () => { const b = S.rotaBek; S.rotaBek = null; pencereKapat(); if (b && rehberKur(b.H, b.h, b.bas, true)) { S.yol = []; S.sekme = "surus"; if (!D.acik) baslat(); else ciz(); } }, rotaunut: () => { S.rotaBek = null; yerel("yazAd", "rota", ""); pencereKapat(); }
};
const YOL_DEGIS = { a_yoltarz: x => { K.yolTarz = x.value; kay(); }, a_rotases: x => { K.rotaSes = x.checked; kay(); } };
