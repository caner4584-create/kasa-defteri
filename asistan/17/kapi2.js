"use strict";
/* Arayüz 6: öbür Tatlı uygulamaların yeni kapı bilgileri (Cüzdan: kalan bütçe, harcanabilir, yaklaşan, hedef/kumbara, harçlık;
   Radyo: sonraki, önceki, uyku, beğen, durum; Tarayıcı: kalan tutar ve fatura numarası). İlk yarı saf (kapi2Coz: komut.js çağırır,
   sinama/zor.js sınar), ikinci yarı işi yapar. Öbür uygulamanın eski sürümü kuruluysa bilgi gelmez: "güncellenmeli" denir, uydurulmaz. */

const K2_SAYI = { yarim: 30, "bir bucuk": 90, "on bes": 15, "kirk bes": 45, bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, kirk: 40, elli: 50, altmis: 60, doksan: 90 };
/** Sözdeki süre, dakika: "20 dakika", "yarım saat", "1 buçuk saat", "bir saat"; yoksa null. */
function k2Sure(q) {
  let m = / (\d+(?:[.,]\d+)?) ?(bucuk )?(dakika|dk|saat|sa)\S* /.exec(q);
  if (m) { const n = Number(m[1].replace(",", ".")) + (m[2] ? .5 : 0); return Math.round(/^s/.test(m[3]) ? n * 60 : n); }
  if ((m = / (yarim|bir bucuk|on bes|kirk bes|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yirmi|otuz|kirk|elli|altmis|doksan) (bucuk )?(dakika|dk|saat)\S* /.exec(q))) { const s = /^s/.test(m[3]); let n = K2_SAYI[m[1]]; if (m[1] === "yarim") return s ? 30 : 1; if (m[1] === "bir bucuk") return s ? 90 : 2; if (m[2]) n += .5; return Math.round(s ? n * 60 : n); }
  return null;
}
/** Ödeme sorusundaki süre: {a, b: bugünden gün uzaklığı, ad}; söylenmediyse null. */
function k2Donem(q, simdi) {
  const d = new Date(simdi), hg = (d.getDay() + 6) % 7, ays = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate(); let m;
  if (/ bugun/.test(q)) return { a: -400, b: 0, ad: "bugün" }; if (/ yarin/.test(q)) return { a: 1, b: 1, ad: "yarın" };
  if (/ (?:bu hafta|hafta sonuna kadar|haftanin sonuna kadar)/.test(q)) return { a: -400, b: 6 - hg, ad: "bu hafta" };
  if (/ (?:gelecek hafta|haftaya|onumuzdeki hafta|bir dahaki hafta)/.test(q)) return { a: 7 - hg, b: 13 - hg, ad: "gelecek hafta" };
  if ((m = / (?:onumuzdeki |gelecek |su )?(\d{1,2}) gun(?: icinde| icerisinde|de|luk)? /.exec(q)) && Number(m[1]) > 0) return { a: -400, b: Number(m[1]), ad: "önümüzdeki " + Number(m[1]) + " gün" };
  if (/ (?:bu ay|ay sonuna kadar|ayin sonuna kadar|ay bitmeden)/.test(q)) return { a: -400, b: ays, ad: "bu ay" };
  if (/ (?:gelecek ay|onumuzdeki ay|bir dahaki ay)/.test(q)) return { a: ays + 1, b: ays + new Date(d.getFullYear(), d.getMonth() + 2, 0).getDate(), ad: "gelecek ay" };
  return null;
}
/** Yeni kapı komutları; tanımazsa null. q: sadeleşmiş söz (başında ve sonunda boşluk). */
function kapi2Coz(s, q, metin, simdi) {
  const V = r => r.test(q); if (V(/ (?:hatirlat|animsat|unutturma|haber ver|not al|listeye|listeme) /)) return null;
  const CAL = "(?:radyo|muzi[kg]|sarki|yayin|kanal|istasyon|parca|turku|calan)", dk = k2Sure(q);
  // ---- radyo: uyku zamanlayıcısı ("radyoyu 20 dakika sonra kapat" hemen kapatmamalı)
  if (V(/ uyku (?:zamanlayici|modu?|sayaci|ayari|kipi)\S* /) || V(/ uyu(?:yunca|rken|yacagim|mak uzereyim) /) && V(new RegExp(" " + CAL))) {
    if (V(/ (?:ne kadar|kac dakika|kac dk) (?:kaldi|var|sonra)| ne zaman kapan/)) return { is: "radyoDurum", uyku: true };
    if (dk == null && V(/ (?:iptal|kapat|kaldir|vazgec|sil|durdur|istemiyorum|gerek yok)/)) return { is: "radyoUyku", dk: 0 }; return { is: "radyoUyku", dk };
  }
  if (V(new RegExp(" " + CAL + "\\S* (?:.* )?(?:sonra|icinde|gecince) (?:\\S+ )?(?:kapat|kapansin|kapanir|kapa|dursun|durdur|sussun|sustur|kes|kessin|bitsin)")) || V(new RegExp(" (?:sonra|icinde|gecince) (?:\\S+ )?" + CAL + "\\S* (?:\\S+ )?(?:kapat|kapansin|kapanir|kapa|dursun|durdur|sussun|sustur|kes|kessin|bitsin)")) || dk != null && V(new RegExp(" " + CAL + "\\S* (?:.* )?(?:daha )?(?:calsin|acik kalsin|devam etsin)(?: sonra)?(?: kapansin| kapat| dursun)? $"))) return { is: "radyoUyku", dk };
  if (V(new RegExp(" " + CAL + "\\S* (?:kendiliginden |kendi kendine |otomatik )?kapanmasin | (?:otomatik|kendiliginden) kapanma\\S* (?:iptal|kapat|kaldir)"))) return { is: "radyoUyku", dk: 0 };
  if (V(new RegExp(" " + CAL + "\\S* ne zaman kapan| kapanmasina (?:ne kadar|kac dakika)"))) return { is: "radyoDurum", uyku: true };
  // ---- radyo: sonraki, önceki
  if (!V(/ (?:youtube|televizyon|tv|podcast)/)) {
    if (V(/ (?:sonraki|siradaki|bir sonraki|baska(?: bir)?|diger|obur|degisik|farkli(?: bir)?) (?:radyo|kanal|istasyon|yayin)\S* /) || V(/ (?:radyo|kanal|istasyon)\S* (?:degistir|degis|gec|atla|ilerlet|cevir)\S* $/) || V(/ sonraki (?:radyoya|kanala|istasyona) /)) return { is: "radyoIs", k: "sonraki" };
    if (V(/ (?:onceki|bir onceki|evvelki|demin ?ki|az onceki) (?:radyo|kanal|istasyon|yayin)\S* /) || V(/ (?:radyo|kanal|istasyon)\S* geri (?:al|don|gel|getir)\S* $/)) return { is: "radyoIs", k: "onceki" };
  }
  // ---- radyo: çalan şarkıyı beğen, ne çalıyor
  if (!V(/ begenme| sevme| (?:spotify|youtube)/)) {
    if (V(/ (?:sarki|parca|turku|muzi[kg]|calan|bunu)\S* (?:cok )?(?:begen|begendim|begeniyorum|sevdim|kaydet|isaretle|sakla|unutma|favori\S* (?:ekle|al|kaydet)|begen\S* (?:ekle|al|kaydet)) $/) || /^ (?:bunu |bu |cok )?(?:begen|begendim|kalp at|kalple) $/.test(q) || V(/ (?:begen|favorile)\S* (?:bu |calan )?(?:sarki|parca|turku)\S* $/)) return { is: "radyoBegen" };
  }
  if (V(/ ne cali(?:yor|niyor)| (?:calan|bu|su|su anki|simdiki) (?:sarki|parca|turku)\S*(?: adi| ismi)? (?:ne|nedir|neydi|kimin|kim soyluyor|hangisi|kime ait)| (?:sarki|parca|turku)\S* (?:adi|ismi) (?:ne|nedir|neydi) | kim (?:soyluyor|okuyor) | hangi (?:radyo|kanal|istasyon|sarki|parca)\S* (?:acik|caliyor|bu|caliyo)| (?:radyo|kanal)\S* (?:acik mi|caliyor mu|ne durumda|hangisi) /) && !V(/ (?:ac|cal|bul|ara) $/)) return { is: "radyoDurum" };
  // ---- cüzdan: harcanabilir, yaklaşan, hedef (kumbara), harçlık, süreli ödeme sorusu
  if (V(/ harcli[kg]/)) return { is: "harclik", soz: q.trim() };
  if (V(/ kumbara| birikim(?:im|lerim|de|imde|ler|i)? | biriktir(?:dim|digim|mis|dik)| birikti | birikmis | hedef(?:im|ime|imde|imi|lerim|lerime|lerimde|lerimi)\S* | \S+ hedefi(?:m|ne|nde|mde|me)? (?:ne kadar|icin|ne durumda|kac|nasil|durumu)| icin (?:ne kadar|kac lira|kac para) (?:para )?birik/) && !V(/ (?:yol|navigasyon|git|gidelim|tarif)/)) return { is: "hedef", soz: q.trim(), ekle: V(/ (?:ekle|at|koy|yatir|aktar|cek|al) $/) && V(/ \d/) };
  if (V(/ (?:ne kadar|kac lira|kac para|kac tl) (?:daha )?(?:para )?harca(?:ya)?bilirim| harcayabilecegim| harcanabilir| gunluk (?:harcama )?(?:limit|hakk|pay)\S*| gunde (?:ne kadar|kac lira) harca(?:ya)?bilirim| (?:bugun|bugunluk) (?:ne kadar|kac lira) harcama hakk/)) return { is: "harcanabilir" };
  if (V(/ (?:hesaptan|hesabimdan|cuzdandan|kartimdan|cebimden) (?:ne kadar|kac lira|kac para|ne|neler) (?:para )?(?:cikacak|cikar|gidecek|cekilecek|eksilecek)| ay sonuna kadar (?:ne kadar|kac lira|neler|ne) (?:para )?(?:cikacak|gidecek|odeyecegim|odenecek)| eksiye (?:duser|girer|iner|gecer)\S* | param yet(?:er|ecek|iyor) mi | (?:ne kadar|kac lira) (?:para )?(?:gelecek|girecek|yatacak) | beklenen (?:gelir|gider)| ay sonunu (?:cikarir|getirir|bulur)/)) return { is: "yaklasan" };
  if (V(/ butce/) && !V(/ (?:ekle|tanimla|olustur|degistir|sil|kur|ayarla|yap) $/)) return { is: "butce", soz: q.trim() };
  if (V(/ (?:odeme|fatura|taksit|ekstre|borc)\S* | ode(?:yecegim|yecegiz|necek|mem gerek)\S* /) && !V(/ (?:ekle|odedim|yaptim|yatirdim|kaydet|yaz|verdim|aldim|sil) $| borc(?:um|u|lu)? (?:var|verdim|aldim)/)) {
    const d = k2Donem(q, simdi), soru = V(/ (?:var|varmi|ne|neler|hangi|hangileri|kac|goster|listele|say|oku|soyle|odeyecegim|odenecek|cikacak|bekliyor|geliyor|yaklasan|nedir) /);
    if (d && soru) return { is: "odeme", a: d.a, b: d.b, ad: d.ad };
    if (V(/ (?:hangi|ne|neler|kac) (?:odeme|fatura)\S* (?:var|bekliyor|geliyor|kaldi)| (?:odeme|fatura)(?:ler|lar|lerim|larim|m)?\S* (?:var mi|neler|hangileri|ne var|listele|goster|say|oku) /)) return { is: "odeme" };
  }
  return null;
}
if (typeof module !== "undefined") module.exports = { kapi2Coz, k2Sure, k2Donem };

// ---- işi yapan yarı (yalnız uygulamada) ------------------------------------------------------------------------------------------
const eskiYanit = (u, ne) => de(`${ne} söyleyebilmem için ${EKSIK[u]} güncellenmeli. Uygulamayı aç, “Yeni sürüm hazır” yazısına dokun.`, { d: [["uygac", "Uygulamayı aç", "com.tatlicilar." + u]] });
/** Sözde adı geçen kayıt (bütçe kalemi, hedef, harçlık): adının bütün sözcükleri sözde geçiyorsa. */
function k2Bul(l, soz) { const w = " " + sade(soz || "") + " "; return (l || []).filter(x => x && x.ad).find(x => sade(x.ad).split(" ").filter(Boolean).every(k => k.length > 1 && new RegExp(" " + k.replace(/[^a-z0-9]/g, "") + "\\S{0,6} ").test(w))) || null; }
/** Radyo kapısı yeni mi (1.8 ve sonrası "surum" sorusuna yanıt verir). Kurulu değilse ya da eskiyse yanıtı kendi verir, false döner. */
async function radyoYeni(ne) {
  if (yokMu("radyo")) { yokYanit("radyo"); return false; } const y = await kapi("radyo", "surum"); if (!y) { yokYanit("radyo"); return false; }
  if (!y.tamam || !(y.kapi >= 2)) { eskiYanit("radyo", ne); return false; } return true;
}
const RADYO_AC = [["soyle", "Radyo aç", "Radyo aç"]];
async function radyoIs(k) {
  if (!await radyoYeni(k.k === "sonraki" ? "Sonraki radyoya geçmeyi" : "Önceki radyoya dönmeyi")) return; const y = await kapi("radyo", k.k);
  if (!y || !y.tamam) return de("Radyo çalmıyor ya da sırada başka radyo yok.", { d: RADYO_AC });
  await new Promise(c => setTimeout(c, 700)); const d = await kapi("radyo", "durum"); de(d && d.tamam && d.ad ? d.ad + " açılıyor." : k.k === "sonraki" ? "Sonraki radyoya geçtim." : "Önceki radyoya döndüm.", { sessiz: true });
}
async function radyoUyku(k) {
  if (k.dk == null) return de("Kaç dakika sonra kapatayım? “Radyoyu 20 dakika sonra kapat” diyebilirsin.");
  if (!await radyoYeni("Radyoyu süreyle kapatmayı")) return; const dk = Math.max(0, Math.min(720, Math.round(k.dk))), y = await kapi("radyo", "uyku", String(dk));
  if (!y || !y.tamam) return de(dk ? "Radyo şu an çalmıyor. Önce bir radyo aç, sonra süreyi söyle." : "Radyo çalmıyor, kurulu bir kapanma süresi de yok.", { d: dk ? RADYO_AC : [] });
  de(dk ? `Radyo ${sureYazi(dk)} sonra kendiliğinden kapanacak.` : "Radyonun kapanma süresini kaldırdım.", { d: dk ? [["soyle", "Vazgeç", "Uyku zamanlayıcısını iptal et"]] : [] });
}
const sureYazi = dk => dk < 60 ? dk + " dakika" : Math.floor(dk / 60) + " saat" + (dk % 60 ? " " + dk % 60 + " dakika" : "");
async function radyoBegen() {
  if (!await radyoYeni("Çalan şarkıyı beğenmeyi")) return; const y = await kapi("radyo", "begen");
  if (!y || !y.tamam) { const d = await kapi("radyo", "durum"); return de(d && d.tamam && d.caliyor ? "Bu radyo çalan şarkının adını vermiyor; beğenilere ekleyemedim." : "Radyo şu an çalmıyor.", { d: d && d.caliyor ? [] : RADYO_AC }); }
  de(`“${y.parca}” beğendiklerine eklendi.`, { d: [["uygac", "Radyo'yu aç", "com.tatlicilar.radyo"]] });
}
async function radyoDurum(k) {
  if (!await radyoYeni("Ne çaldığını")) return; const y = await kapi("radyo", "durum"); if (!y || !y.tamam) return de("Tatlı Radyo yanıt vermedi.");
  const kalan = y.uyku > 1e11 ? Math.max(1, Math.ceil((y.uyku - Date.now()) / 60000)) : y.uyku > 0 ? Math.round(y.uyku) : 0, us = kalan ? ` ${sureYazi(kalan)} sonra kapanacak.` : "";
  if (k.uyku) return de(!y.caliyor ? "Radyo şu an çalmıyor." : kalan ? `Radyo ${sureYazi(kalan)} sonra kapanacak.` : "Kurulu bir kapanma süresi yok. “Radyoyu 20 dakika sonra kapat” diyebilirsin.");
  if (!y.caliyor) return de(y.hata ? "Radyo şu an çalmıyor: " + y.hata : "Radyo şu an çalmıyor.", { d: RADYO_AC });
  de((y.ad || "Radyo") + " açık" + (y.parca ? `, çalan: ${y.parca}.` : ". Bu radyo şarkı adını vermiyor.") + us, { d: y.parca ? [["soyle", "Beğen", "Bu şarkıyı beğen"], ["webde", "Şarkıyı ara", y.parca]] : [] });
}

// ---- cüzdan ----
async function harcanabilir() {
  const o = await cuzdan(); if (!o) return; if (!("harcanabilir" in o)) return eskiYanit("cuzdan", "Ne kadar harcayabileceğini");
  const h = o.harcanabilir; if (!h) return de("Bunu söyleyebilmem için Cüzdan'da aylık bir bütçe ya da gelir kaydı olmalı. Daha → Bütçeler'den ekleyebilirsin.", { d: [["uygac", "Cüzdan aç", "com.tatlicilar.cuzdan"]] });
  if (h.kalan <= 0) return de(`Bu ay harcayabileceğin para kalmadı; ${tl(-h.kalan)} aşmış durumdasın. Ay sonuna ${h.kalanGun} gün var.`);
  de(`Ay sonuna kadar ${tl(h.kalan)} harcayabilirsin; günde yaklaşık ${tl(h.gunluk)}. ${h.kalanGun} gün kaldı.` + (h.kaynak === "butce" ? "" : " Bütçen olmadığı için gelirine göre söyledim."), { k: satH([["Kalan", tl(h.kalan)], ["Günlük", tl(h.gunluk)], ["Kalan gün", String(h.kalanGun)]]) });
}
async function yaklasan() {
  const o = await cuzdan(); if (!o) return; if (!o.yaklasan) return eskiYanit("cuzdan", "Yaklaşan giriş ve çıkışları");
  const y = o.yaklasan; if (!y.adet) return de("Önümüzdeki günlerde Cüzdan'da bekleyen bir ödeme ya da gelir görünmüyor.");
  de(`Önümüzdeki 30 günde ${y.adet} kayıt var: ${tl(y.cikis || 0)} çıkacak${y.giris > 0 ? ", " + tl(y.giris) + " girecek" : ""}.` + (y.eksiTarih ? ` Dikkat: ${gunAdi(y.eksiTarih)} hesap eksiye düşebilir.` : " Hesap eksiye düşmüyor."), { k: satH([["Çıkacak", tl(y.cikis || 0)], ["Girecek", tl(y.giris || 0)]].concat(y.eksiTarih ? [["Eksiye düşme", tarihYaz(y.eksiTarih)]] : [])), d: [["soyle", "Ödemeleri göster", "Ödenmemiş faturalarım ne"]] });
}
async function hedefIs(k) {
  if (k.ekle) return de("Kumbaraya para eklemeyi buradan yapamıyorum. Tatlı Cüzdan'da Hedefler'den ekleyebilirsin.", { d: [["uygac", "Cüzdan aç", "com.tatlicilar.cuzdan"]] });
  const o = await cuzdan(); if (!o) return; if (!Array.isArray(o.hedef)) return eskiYanit("cuzdan", "Birikimini");
  const l = o.hedef; if (!l.length) return de("Cüzdan'da bir birikim hedefin yok. Daha → Hedefler'den ekleyebilirsin.", { d: [["uygac", "Cüzdan aç", "com.tatlicilar.cuzdan"]] });
  const x = k2Bul(l, k.soz) || (l.length === 1 ? l[0] : null), yuz = h => h.hedef > 0 ? "%" + Math.min(100, Math.round(h.biriken / h.hedef * 100)) : "", tablo = satH(l.slice(0, 8).map(h => [h.ad, tl(h.biriken) + (h.hedef > 0 ? " / " + tl(h.hedef) : ""), yuz(h)]));
  if (!x && k.devam) return de(`“${k.soz}” adında bir hedef bulamadım. Hedeflerin şunlar:`, { k: tablo });
  if (x) return de(`${x.ad} için ${tl(x.biriken)} birikti` + (x.hedef > 0 ? x.kalan > 0 ? `, hedefe ${tl(x.kalan)} kaldı.` : ". Hedefe ulaştın!" : ".") + (x.tarih && x.kalan > 0 ? ` Hedef tarihi ${tarihYaz(x.tarih)}.` : ""), { k: l.length > 1 ? tablo : "" });
  de(`${l.length} hedefin var, toplam ${tl(topla(l.map(h => ({ t: h.biriken }))))} birikti.`, { k: tablo });
}
async function harclikIs(k) {
  const o = await cuzdan(); if (!o) return; if (!Array.isArray(o.harclik)) return eskiYanit("cuzdan", "Harçlıkları");
  const l = o.harclik; if (!l.length) return de("Cüzdan'da tanımlı bir harçlık yok. Daha → Harçlıklar'dan ekleyebilirsin.", { d: [["uygac", "Cüzdan aç", "com.tatlicilar.cuzdan"]] });
  const x = k2Bul(l, k.soz) || (l.length === 1 ? l[0] : null), sat = h => [h.ad, tl(h.kalan) + " kaldı", h.sonraki ? "sonraki " + gunAdi(h.sonraki) : ""], sr = { hafta: "haftalık", ay: "aylık", gun: "günlük" };
  if (!x && k.devam) return de(`“${k.soz}” adına bir harçlık bulamadım. Harçlıklar şunlar:`, { k: satH(l.slice(0, 8).map(sat)) });
  if (x) return de(`${x.ad}: ${sr[x.sure] ? sr[x.sure] + " " : ""}${tl(x.tutar)} harçlığından ${tl(x.kalan)} kaldı.` + (x.sonraki ? ` Sonraki harçlık ${gunAdi(x.sonraki)}.` : ""), { k: l.length > 1 ? satH(l.slice(0, 8).map(sat)) : "" });
  de(`${l.length} harçlık var: ${l.slice(0, 4).map(h => h.ad + " " + tl(h.kalan)).join(", ")} kaldı.`, { k: satH(l.slice(0, 8).map(sat)) });
}
/** kapi2Coz'un komutları; true: yapıldı. */
async function kapi2Is(k) {
  switch (k.is) {
    case "radyoIs": await radyoIs(k); return true; case "radyoUyku": await radyoUyku(k); return true; case "radyoBegen": await radyoBegen(); return true; case "radyoDurum": await radyoDurum(k); return true;
    case "harcanabilir": await harcanabilir(); return true; case "yaklasan": await yaklasan(); return true; case "hedef": await hedefIs(k); return true; case "harclik": await harclikIs(k); return true;
  }
  return false;
}
