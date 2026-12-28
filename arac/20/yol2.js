"use strict";
/* Yol tarifinin ekleri (arayüz 17, APK 1.6 ile çalışır): ara duraklar, yol üstünde arama (benzinlik), hedefte otopark, dönüş listesi,
   varış saatini paylaşma, yakıt gideri tahmini, şerit önerisi, evde denemek için deneme sürüşü. yol.js'ten sonra, uyg.js'ten önce yüklenir.
   Yol sunucusu (OSRM'nin herkese açık sunucusu) hız sınırı vermez, ücretli yoldan ya da otoyoldan kaçınmayı da desteklemez: bunlar bu yüzden yok. */

// ---- yol isteği -------------------------------------------------------------------------------------------------------------------
/** Ara durak listesini süzer: en çok 3 durak, her biri {ad, lat, lon}. */
function durakTemiz(l) { return (Array.isArray(l) ? l : []).filter(x => x && typeof x === "object" && typeof x.lat === "number" && typeof x.lon === "number" && isFinite(x.lat) && isFinite(x.lon) && Math.abs(x.lat) <= 85 && Math.abs(x.lon) <= 180).slice(0, 3).map(x => ({ ad: typeof x.ad === "string" && x.ad ? x.ad.slice(0, 80) : "Durak", lat: x.lat, lon: x.lon })); }
/**
 * Noktalar arasında yol ister: nok [{lat, lon}, …] (ilk bulunulan yer, son hedef, aradakiler durak). o: {alt: seçenekli (yalnız duraksız yolda),
 * yon: aracın gidiş yönü, adlar: durak adları}. Durak varsa her parça ayrı istenir (kurulu sürümün yol isteği iki noktalıdır) ve birleştirilir.
 * Döner: {durum: "tamam", l: [yol, …]} ya da {durum: "hata" (ulaşılamadı) | "bekle2" (sunucu yoğun) | "yok" (yol yok)}.
 */
async function yolCek(nok, o) {
  o = o || {}; const tek = nok.length === 2, L = [];
  for (let i = 0; i + 1 < nok.length; i++) {
    const a = nok[i], d = nok[i + 1]; if (rnk(a.lat, a.lon) === rnk(d.lat, d.lon)) continue;
    const taban = `t=yol&a=${rnk(a.lat, a.lon)}&b=${rnk(d.lat, d.lon)}`, yonlu = !i && o.yon != null;
    let j = await rotaAl(taban + (tek && o.alt ? "&alt=1" : "") + (yonlu ? "&yon=" + o.yon : ""));
    // Gidiş yönüne uyan yol parçası bulunamadıysa (dar sokak, otopark) yön verilmeden bir kez daha istenir.
    if (yonlu && j && j.code !== "Ok" && j.code !== "bekle") j = await rotaAl(taban);
    if (!j) return { durum: "hata" }; if (j.code === "bekle") return { durum: "bekle2" }; if (j.code !== "Ok" || !Array.isArray(j.routes)) return { durum: "yok" };
    const hs = j.routes.slice(0, tek ? 2 : 1).map(r => ROTA.osrmden(r)).filter(Boolean); if (!hs.length) return { durum: "yok" }; L.push(hs);
  }
  if (!L.length) return { durum: "yok" }; if (L.length === 1) return { durum: "tamam", l: L[0] };
  const H = ROTA.birlestir(L.map(x => x[0]), o.adlar || []); return H ? { durum: "tamam", l: [H] } : { durum: "yok" };
}
/** Süren tarifte henüz geçilmemiş ara duraklar. */
function kalanDurak() { const st = RH.st, h = RH.h, l = durakTemiz(h && h.dur); if (!st || !l.length) return []; const k = st.R.a.filter(x => x.tur === "durak" && x.m > st.m + 15).length; return k ? l.slice(-k) : []; }

// ---- ara durak -----------------------------------------------------------------------------------------------------------------------
const DURAK_TUR = [["benzin istasyonu", "pompa", "Benzinlik"], ["otopark", "park", "Otopark"], ["market", "konum", "Market"], ["lokanta", "konum", "Lokanta"], ["dinlenme tesisi", "bayrak", "Dinlenme yeri"], ["ATM", "konum", "ATM"]];
/** Durak seçme penceresi: kayıtlı yerler, son gidilenler, yol üstündeki türler, yazarak arama. */
function durakSec() {
  const l = durakAday(), yaz = !gidiyorMu() || !!RH.demo;
  pencere("durak", `<h2>Ara durak ekle</h2><p class="not">Önce durağa, sonra hedefe gidilir. En çok 3 durak eklenir.</p>${yaz ? `<form data-g="durakara"><label class="ara">${ik("ara")}<input id="f_drk" type="search" enterkeyhint="search" placeholder="Yer ya da adres yaz"><button aria-label="Ara">${ik("ok")}</button></label></form>` : ""}<div class="grp buyuk" style="margin-top:10px">${l.map((y, i) => satir("durakyer", y.ik, y.ad, "", `data-v="${i}"`)).join("")}${DURAK_TUR.map(t => satir("duraktur", t[1], (RH.st ? "Yol üstünde: " : "Yakında: ") + t[2], "", `data-v="${kac(t[0])}"`)).join("")}</div>`);
}
const durakAday = () => K.yerler.filter(y => y.lat != null).map(y => ({ ad: y.ad, lat: y.lat, lon: y.lon, ik: YT[y.tur] || "konum" })).concat((K.son || []).filter(x => x.lat != null).slice(0, 4).map(x => ({ ad: x.q, lat: x.lat, lon: x.lon, ik: "saatik" }))).filter(y => { const h = RH.on ? RH.on.h : RH.h; return !h || ROTA.metre(h.lat, h.lon, y.lat, y.lon) > 100; }).slice(0, 7);
/** Seçilen yer ara durak olur: önizlemede yol yeniden hesaplanır; tarif sürerken sıradaki durak olarak eklenir. */
async function durakEkle(x) {
  if (S.pencere) pencereKapat(); const on = RH.on, st = RH.st;
  if (on && S.yol.some(q => q.ad === "rota")) {
    if (on.dur.length >= 3) { serit("En çok 3 ara durak eklenir"); return; } const dur = on.dur.concat([{ ad: x.ad, lat: x.lat, lon: x.lon }]);
    while (S.yol.length && ustAd() !== "rota") S.yol.pop(); onizle(on.h, { dur }); return;
  }
  if (!st || !YER || RH.demo) { serit("Önce bir yol tarifi başlat"); return; }
  const h = RH.h, dur = [{ ad: x.ad, lat: x.lat, lon: x.lon }].concat(kalanDurak()).slice(0, 3); S.yol = []; S.sekme = "surus"; RH.hesap = true; ciz();
  const c = await yolCek([{ lat: YER.lat, lon: YER.lon }].concat(dur, [h]), { adlar: dur.map(q => q.ad) }); if (RH.st !== st) return; RH.hesap = false; st.istekZ = Date.now();
  if (c.durum !== "tamam" || !rehberKur(c.l[0], Object.assign({}, h, { dur }), RH.bas, true)) { serit(c.durum === "hata" ? "İnternet yok: durak eklenemedi" : "Durak eklenemedi, biraz sonra yeniden dene"); rotaYazi(); return; }
  de("Ara durak eklendi: " + x.ad); ciz();
}
function durakSil(i) {
  const on = RH.on; if (on && ustAd() === "rota") { const dur = on.dur.filter((x, n) => n !== i); onizle(on.h, { dur }); return; }
  const st = RH.st, h = RH.h; if (!st || !h) return; const k = kalanDurak(), dur = k.filter((x, n) => n !== i); if (S.pencere) pencereKapat();
  (async () => { RH.hesap = true; rotaYazi(); const c = YER ? await yolCek([{ lat: YER.lat, lon: YER.lon }].concat(dur, [h]), { adlar: dur.map(q => q.ad) }) : { durum: "hata" }; if (RH.st !== st) return; RH.hesap = false; const h2 = Object.assign({}, h); if (dur.length) h2.dur = dur; else delete h2.dur; if (c.durum !== "tamam" || !rehberKur(c.l[0], h2, RH.bas, true)) serit("Durak çıkarılamadı: yol hesaplanamadı"); else { serit("Durak çıkarıldı"); ciz(); } rotaYazi(); haritaCiz(); })();
}

// ---- önizlemenin ekleri: duraklar, yakıt gideri, deneme sürüşü --------------------------------------------------------------------
function ronEk(o, x) {
  const tl = yakit(x.R.uz / 1000), dur = o.dur || [];
  return `${tl >= 1 ? `<p class="rvar">Yakıt yaklaşık <b>${para(Math.round(tl))}</b> · yakıt kayıtlarına göre</p>` : ""}${dur.length ? `<div class="rdur">${dur.map((d, i) => `<button data-a="duraksil" data-v="${i}" aria-label="${kac(d.ad)} durağını çıkar">${ik("konum")}<span>${kac(d.ad)}</span>${ik("kapat")}</button>`).join("")}</div>` : ""}<div class="rek">${dur.length < 3 ? `<button data-a="duraksec">${ik("arti")}Durak ekle</button>` : ""}<button data-a="demobasla">${ik("cal")}Evde dene</button><button data-a="rotaotopark">${ik("park")}Otopark</button></div>`;
}
/** Şerit kutucukları: bu dönüş için uygun şeritler dolu. Ekran okuyucu için yazısı da var. */
const seritH = ser => `<em class="rsr" role="img" aria-label="${kac(ROTA.seritSoz({ ser }))}">${ser.split("").map(c => `<u class="${c === "1" ? "v" : ""}"></u>`).join("")}</em>`;

// ---- deneme sürüşü --------------------------------------------------------------------------------------------------------------------
/** Önizlemedeki yolu evde, araç gitmeden sürer: konumlar yol boyunca uydurulur. Sürüş kaydı açılmaz, hiçbir şey saklanmaz. */
function demoBasla() {
  const o = RH.on; if (!o || o.durum !== "tamam" || !o.l[o.sec]) return; if (D.acik) { serit("Sürüş açıkken deneme yapılmaz"); return; } if (RH.st) rotaKapat();
  RH.demo = { m: 0, kat: 1, yer: YER, hiz: HIZ }; document.documentElement.classList.add("demo");
  if (!rehberKur(o.l[o.sec].H, Object.assign({}, o.h, o.dur.length ? { dur: o.dur } : {}), Date.now(), false)) { RH.demo = null; document.documentElement.classList.remove("demo"); serit("Deneme başlatılamadı"); return; }
  RH.on = null; HAR.sig = null; HAR.serb = null; RH.kuzey = false; S.yol = []; S.sekme = "surus"; if (!TAB && K.gorunum === "gosterge") K.gorunum = "harita"; ciz();
  serit("Deneme sürüşü: araç gitmeden tarifi izle", "Hızlandır", demoHiz);
}
function demoHiz() { const d = RH.demo; if (!d) return; d.kat = d.kat === 1 ? 4 : d.kat === 4 ? 10 : 1; serit("Deneme hızı: " + d.kat + " kat", "Değiştir", demoHiz); }
function demoTik(z) {
  const d = RH.demo, st = RH.st; if (!d || !st) return; const R = st.R, v = ROTA.hizda(R, d.m); d.m = Math.min(R.uz, d.m + v * d.kat); const q = ROTA.noktada(R, d.m);
  window.yerGeldi({ lat: q.lat, lon: q.lon, z, dog: 5, hiz: v, yon: q.yon, demo: true });
  if (!RH.demo) { HIZ = 0; YERZ = 0; hizYaz(); }   // deneme bu konumla bitti: uydurma hız ekranda kalmasın
}
/** Deneme biter: gerçek yer geri konur. sessiz: yeni bir tarif hemen arkasından başlayacak. */
function demoBitir(sessiz) {
  const d = RH.demo; if (!d) return; RH.demo = null; document.documentElement.classList.remove("demo"); if (RH.st) { RH.st = null; RH.H = null; RH.h = null; }
  YER = d.yer || null; HIZ = 0; YERZ = 0; HAR.serb = null; if (!sessiz && yerel("izinVar", "konum")) yerel("yerIste", false); if (!sessiz) { hizYaz(); haritaCiz(); }
}

// ---- yol üstünde ve hedefin yanında arama ----------------------------------------------------------------------------------------
/** Hedefin çevresindeki otoparklar (hedefe uzaklığa göre sıralı). */
function otoparkAra(h) { if (!h || h.lat == null) { serit("Önce bir hedef seç"); return; } if (S.pencere) pencereKapat(); araBasla("otopark", true, { mer: { lat: h.lat, lon: h.lon, ad: (h.ad || "Hedef") + " yanında" } }); }
/**
 * Yolun ilerisindeki yerler (benzinlik, dinlenme yeri…): yol üstünde en çok üç yerin çevresi aranır, yola 800 m'den yakın olanlar
 * yoldaki sırasıyla gösterilir. Gönderilen koordinatlar iki basamaklıdır (yaklaşık 1 km), tam konum gitmez.
 */
async function yolUstuAra(q, o) {
  const st = RH.st, on = !st && RH.on && RH.on.l[RH.on.sec]; const R = st ? st.R : on ? on.R : null, m0 = st ? st.m : 0; if (!R) { hedefSec({ q, yakin: true }, o); return; }
  if (S.pencere) pencereKapat(); const a = RH.ara = { q, yakin: true, ustu: true, durum: "bekle", l: [], ses: !!(o && o.ses), yer: "", mer: { ad: "Yol üstünde" }, durak: !!st || !!(o && o.durak) }, no = ++RH.araNo; rotaSayfa("sonuc");
  const en = YAKIN_EN[q] || q, et = q.charAt(0).toLocaleUpperCase("tr") + q.slice(1), gor = {}, ham = []; let yanit = false;
  for (const ek of [6000, 26000, 48000]) {
    const m = m0 + ek; if (ek > 6000 && m > R.uz + 8000) break; const p = ROTA.noktada(R, Math.min(m, R.uz)), an = p.lat.toFixed(2) + "," + p.lon.toFixed(2); if (gor[an]) continue; gor[an] = 1;
    const j = await rotaAl("t=ara&q=" + encodeURIComponent(en) + `&la=${p.lat.toFixed(2)}&lo=${p.lon.toFixed(2)}&yakin=1`); if (no !== RH.araNo) return; if (!Array.isArray(j)) break; yanit = true; for (const x of j) ham.push(x);
  }
  const l = []; let aday = []; for (let i = 0; i < ham.length && i < 60; i += 6) aday = aday.concat(ROTA.yerler(ham.slice(i, i + 6), null, false, et));
  for (const x of aday) { const u = ROTA.yolUstu(R, x.lat, x.lon, m0); if (!u || u.d > 800 || u.m < m0 + 300 || l.some(y => ROTA.metre(y.lat, y.lon, x.lat, x.lon) < 150)) continue; l.push(Object.assign({}, x, { ileri: (u.m - m0) / 1000, km: null })); }
  l.sort((x, y) => x.ileri - y.ileri); a.l = l.slice(0, 6); a.durum = yanit ? "tamam" : "hata"; if (ustAd() === "sonuc") ciz();
  if (a.ses) { if (!yanit) de("İnternete ulaşamadım"); else if (!a.l.length) de("Yol üstünde " + q + " görünmüyor"); else de(`Yol üstünde ${a.l.length} yer buldum. İlki ${ROTA.mesafeSoz(a.l[0].ileri * 1000)} ileride: ${a.l[0].ad}. Ekrandan seç ya da “birinci” de.`); }
}

// ---- tarif sürerken: seçenekler, dönüş listesi, varış saatini paylaşma -----------------------------------------------------------
function rotaMenu() {
  const st = RH.st; if (!st) return; const dur = kalanDurak(), dm = !!RH.demo;
  pencere("rotamenu", `<h2>${kac(RH.h.ad || "Yol")}</h2><div class="grp buyuk">${satir("rotagoster", "harita", "Bütün yolu göster")}${satir("donusler", "okyon", "Dönüş listesi")}${dm ? satir("demohiz", "cal", "Denemeyi hızlandır", "Şimdi " + RH.demo.kat + " kat") : satir("etapaylas", "saatik", "Varış saatimi paylaş", "Kime göndereceğini sen seçersin")}${dm ? "" : satir("ustuara", "pompa", "Yol üstünde benzinlik", "", 'data-v="benzin istasyonu"') + satir("ustuara", "bayrak", "Yol üstünde dinlenme yeri", "", 'data-v="dinlenme tesisi"')}${satir("rotaotopark", "park", "Hedefin yanında otopark")}${dm || dur.length >= 3 ? "" : satir("duraksec", "arti", "Ara durak ekle")}${dur.map((d, i) => satir("duraksil", "kapat", "Durağı çıkar: " + d.ad, "", `data-v="${i}"`)).join("")}${satir("rotanav", "ok", "Navigasyon uygulamasında aç")}</div>`);
}
/** Kalan dönüşlerin listesi. */
const donusP = { ciz: () => {
  const st = RH.st; if (!st) return `${ust("Dönüş listesi")}${bos("okyon", "Açık bir yol tarifi yok", "")}`; const a = st.R.a.slice(st.adim), l = a.slice(0, 60);
  return `${ust("Dönüş listesi")}<p class="not" style="padding-top:0">${kac(RH.h.ad || "")} · ${ROTA.mesafeYaz(Math.max(0, st.R.uz - st.m))} kaldı</p><div class="grp rdl">${l.map(x => `<div class="sat"><i class="rdo">${okH(ROTA.ok(x))}</i><span><b>${kac(ROTA.kisa(x))}</b>${x.tur === "var" ? `<small>${kac(RH.h.ad || "")}</small>` : x.tur === "durak" ? `<small>${kac(x.ad)}</small>` : ROTA.yolAd(x) ? `<small>${kac(ROTA.yolAd(x))}</small>` : ""}</span><i class="skm">${ROTA.mesafeYaz(Math.max(0, x.m - st.m))}</i></div>`).join("")}</div>${a.length > l.length ? `<p class="not">ve ${a.length - l.length} dönüş daha</p>` : ""}`; } };
/** Süren tarifin varış saati, kalan yolu ve bulunulan yer; mesajı gönderen kullanıcıdır (paylaşma penceresi). */
function etaPaylas() {
  const r = rotaBilgi(); if (!r || RH.demo) { serit("Açık bir yol tarifi yok"); return false; } if (S.pencere) pencereKapat();
  yerel("paylas", `Yoldayım, ${RH.h.ad || "hedefe"} gidiyorum. Tahminen ${r.varis} gibi oradayım (${r.km}, yaklaşık ${r.sure}).${YER ? ` Şu an buradayım: https://maps.google.com/?q=${YER.lat.toFixed(5)},${YER.lon.toFixed(5)}` : ""}`); return true;
}

// ---- sesli komutlar ---------------------------------------------------------------------------------------------------------------
function yol2Komut(s, st, sf) {
  let m;
  if (/^(varis saat\S*|ne zaman varacagimi|kacta varacagimi|varisimi|geldigimi) ?(paylas|gonder|yolla|haber ver|bildir)$|^(yoldayim|geliyorum) (de|yaz|gonder|mesaji gonder)$/.test(s) && st && !RH.demo) { etaPaylas(); return true; }
  if (/^(yol (ustunde|uzerinde)|yolda|ileride|guzergah\S*) (en yakin )?(benzin\S*|akaryakit\S*|petrol\S*|istasyon\S*)( var mi| bul| ara| goster| nerede)?$/.test(s) && (st || sf === "rota")) { yolUstuAra("benzin istasyonu", { ses: true }); return true; }
  if (/^(yol (ustunde|uzerinde)|yolda|ileride) (dinlenme\S*|mola\S*)( yeri| tesisi)?( var mi| bul| ara| goster| nerede)?$/.test(s) && (st || sf === "rota")) { yolUstuAra("dinlenme tesisi", { ses: true }); return true; }
  if (/^(hedefte|hedefin yaninda|hedefin yakininda|varinca|oraya varinca|orada) (otopark\S*|park yeri|park edecek yer)( var mi| bul| ara| goster)?$/.test(s) && (st || sf === "rota")) { otoparkAra(st ? RH.h : RH.on && RH.on.h); return true; }
  if (/^(donus listesi\S*|donusleri (goster|say|oku)|butun donusler|adim adim( tarif)?|yol tarifini (goster|listele))$/.test(s)) { if (!st) { de("Açık bir yol tarifi yok"); return true; } S.yol = []; sayfaAc("donus"); return true; }
  if (/^(ara )?durak ekle$|^(yola )?(bir )?ugrayacagim yer (var|ekle)$/.test(s)) { if (!st && sf !== "rota") { de("Önce bir hedef seç, sonra durak ekle"); return true; } durakSec(); return true; }
  if ((m = /^(ara )?dura[gk]\S* (iptal( et)?|sil|kaldir|cikar|atla|gec)$/.exec(s))) { if (st && kalanDurak().length) durakSil(0); else if (sf === "rota" && RH.on && RH.on.dur.length) durakSil(0); else de("Ekli bir ara durak yok"); return true; }
  if (/^(deneme surusu\S*|denemeyi|evde dene\S*|ornek surus\S*) ?(baslat|ac|yap|goster)?$/.test(s) && sf === "rota") { demoBasla(); return true; }
  if (/^(yol|yakit|benzin|bu yol) (kaca|ne kadar|kac lira|kac para) (gider|tutar|yakar|patlar)$|^(yakit|benzin) (gideri|masrafi)( ne kadar| kac)?$/.test(s) && (st || sf === "rota")) {
    const R = st ? st.R : RH.on && RH.on.l[RH.on.sec] && RH.on.l[RH.on.sec].R; if (!R) return false; const km = (st ? Math.max(0, R.uz - st.m) : R.uz) / 1000, tl = yakit(km);
    de(tl >= 1 ? `${st ? "Kalan yol" : "Bu yol"} yaklaşık ${Math.round(tl)} lira yakıt yakar.` : "Yakıt giderini söyleyebilmem için Yollar bölümüne birkaç yakıt alımı yaz."); return true;
  }
  if (/^hiz sinir\S* (kac|ne|nedir)$|^(bu yol\S*|burada) hiz sinir\S* (kac|ne|nedir)$/.test(s) && st) { de("Bu yolun hız sınırını bilmiyorum: ücretsiz yol hizmeti sınırları vermiyor. Levhalara bak. Kendi sınırını “hız sınırı 90” diyerek kurabilirsin."); return true; }
  if (/^(otoyol\S*|ucretli yol\S*|paral\S* yol\S*|gise\S*|kopru\S*) (kullanma|girme|istemiyorum|olmasin|kacin|olmadan( git)?)$|^(otoyolsuz|ucretsiz) (yol|git|rota)$/.test(s)) { de("Ücretsiz yol hizmeti otoyolsuz ya da ücretsiz yol seçmeye izin vermiyor. Önizlemedeki “başka yol”u dene ya da navigasyon uygulamanda aç."); return true; }
  return false;
}

const YOL2_EYLEM = {
  rotamenu: rotaMenu, donusler: () => { pencereKapat(); sayfaAc("donus"); }, etapaylas: () => etaPaylas(), demobasla: demoBasla, demohiz: () => { pencereKapat(); demoHiz(); },
  duraksec: () => durakSec(), duraksil: d => durakSil(Number(d.v)), durakyer: d => { const y = durakAday()[d.v]; if (y) durakEkle(y); },
  duraktur: d => { pencereKapat(); if (RH.st) yolUstuAra(d.v, { durak: true }); else araBasla(d.v, true, { durak: true }); },
  ustuara: d => yolUstuAra(d.v), rotaotopark: () => otoparkAra(RH.st ? RH.h : RH.on && RH.on.h),
  rotagoster: () => { if (S.pencere) pencereKapat(); rotaGoster(); },
  sonucyeniden: () => { const a = RH.ara; if (!a) return; if (a.ustu) yolUstuAra(a.q, { durak: a.durak }); else araBasla(a.q, a.yakin, { yer: a.yer, mer: a.mer, durak: a.durak }); }
};
const YOL2_GONDER = { durakara: () => { const q = deger("f_drk").trim(); if (!q) return; pencereKapat(); araBasla(q, false, { durak: true }); } };
