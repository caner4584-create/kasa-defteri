"use strict";
/* Anne Baba Köşesi: şifre, süre sınırı, uyku saati, bölümler, ödüller, haftalık özet.
   Şifre yedekten geri gelmez, yedek onu değiştirmez (ANNE kopyası). */
let ANNE = null;
const sifre = (t, p) => { let a = 0xdeadbeef, b = 0x41c6ce57; const m = t + ":" + p; for (let k = 0; k < 2000; k++) for (let i = 0; i < m.length; i++) { const c = m.charCodeAt(i) + k; a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const sifreVar = () => !!(ANNE && ANNE.ozet);
const anneOku = () => { const v = cozJ(yerel("okuAd", "anne"), {}) || {}; ANNE = typeof v === "object" ? v : {}; };
const anneYaz = () => yerel("yazAd", "anne", JSON.stringify(ANNE));
/** Doğru şifreden sonra is() çalışır. Şifre yoksa önce kurulur. */
function anneIste(is) { S.pin = { g: "", is, mod: sifreVar() ? "sor" : "yeni" }; pinCiz(); }
function pinCiz(not) {
  const p = S.pin, b = p.mod === "sor" ? "Anne Baba Köşesi" : p.mod === "yeni" ? "Bir şifre belirle" : "Şifreyi yeniden yaz", kal = Math.ceil(((ANNE.kilit || 0) - Date.now()) / 1000), sif = ANNE.sifirla;
  pencere("pin", `<h2 style="text-align:center">${b}</h2><p class="not" style="text-align:center">${kac(not || (p.mod === "sor" ? kal > 0 ? kal + " saniye sonra yeniden dene." : "Dört rakamlı şifreyi yaz." : "Bu şifre büyükler içindir. Çocuğunun bilmediği dört rakam seç."))}</p><div class="nokta">${[0, 1, 2, 3].map(i => `<i class="${p.g.length > i ? "d" : ""}"></i>`).join("")}</div><div class="tuslar">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="pin" data-v="${n}">${n}</button>`).join("")}<button class="bosluk"></button><button data-a="pin" data-v="0">0</button><button data-a="pinsil" aria-label="Sil">${ik("geri")}</button></div>${p.mod === "sor" ? `<button class="bag tek" data-a="pinunut">${sif ? sif <= Date.now() ? "Yeni şifre belirle" : "Şifre " + kac(tarihYaz(sif) + " " + saatYaz(sif)) + " sonrası sıfırlanabilir" : "Şifremi unuttum"}</button>` : ""}`);
}
function pinBas(n) {
  const p = S.pin; if (!p || p.g.length >= 4 || p.mod === "sor" && (ANNE.kilit || 0) > Date.now()) { pinCiz(); return; }
  p.g += n; if (p.g.length < 4) { pinCiz(); return; }
  if (p.mod === "sor") {
    if (sifre(ANNE.tuz, p.g) === ANNE.ozet) { ANNE.yanlis = 0; ANNE.kilit = 0; ANNE.sifirla = 0; anneYaz(); const f = p.is; S.pin = null; pencereKapat(); f(); return; }
    ANNE.yanlis = (ANNE.yanlis || 0) + 1; if (ANNE.yanlis >= 5) { ANNE.yanlis = 0; ANNE.kilit = Date.now() + 60000; } anneYaz(); p.g = ""; pinCiz(ANNE.kilit > Date.now() ? "Beş kez yanlış oldu. Bir dakika bekle." : "Şifre yanlış."); return;
  }
  if (p.mod === "yeni") { p.ilk = p.g; p.g = ""; p.mod = "tekrar"; pinCiz(); return; }
  if (p.g !== p.ilk) { p.mod = "yeni"; p.g = ""; pinCiz("İkisi aynı olmadı. Baştan yaz."); return; }
  const t = Math.random().toString(36).slice(2, 12); ANNE = { tuz: t, ozet: sifre(t, p.g) }; anneYaz(); const f = p.is; S.pin = null; pencereKapat(); f();
}
const anneNotu = () => ANNE && ANNE.sifirla ? `<div class="gun">Anne Baba şifresi için sıfırlama istendi (${kac(tarihYaz(ANNE.sifirla))} ${kac(saatYaz(ANNE.sifirla))}). Şifreyi bilen girince iptal olur.</div>` : "";

// ---- süre ve uyku ----
const dkCoz = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ""); return m ? m[1] * 60 + Number(m[2]) : -1; };
const ekVar = () => K.anne.ek === bugun() ? K.anne.ekdk : 0;
function uykuMu(d) { if (!K.anne.uyku) return false; if ((K.anne.uykuac || 0) > d.getTime()) return false; const n = d.getHours() * 60 + d.getMinutes(), a = dkCoz(K.anne.ubas), b = dkCoz(K.anne.ubit); if (a < 0 || b < 0 || a === b) return false; return a < b ? n >= a && n < b : n >= a || n < b; }
const EGLENCE = ["oyun", "kesif", "arkadas"];
const kalanSn = () => K.anne.sure ? Math.max(0, (K.anne.sure + ekVar()) * 60 - (K.kullan.gun === bugun() ? K.kullan.sn : 0)) : Infinity;
const kilitNeden = () => { if (!K.kur || S.yol.some(y => y.ad === "anne" || y.ad === "gelen" || y.ad === "caliyor")) return ""; if (uykuMu(new Date())) return "uyku"; return EGLENCE.includes(S.sekme) && kalanSn() <= 0 ? "sure" : ""; };
function kilitBak() {
  const n = kilitNeden(), k = $("#kilit"); if (S.kilitn === n) return; const eski = S.kilitn; S.kilitn = n; k.hidden = !n; document.body.dataset.kilit = n; if (!n) { k.innerHTML = ""; if (eski && S.yol.length) ciz(); return; }
  if (S.pencere && S.pencere !== "pin") pencereKapat(); if (typeof oyunDur === "function") oyunDur(); yerel("sus");
  k.innerHTML = n === "uyku" ? `<div><svg class="kocaman" viewBox="0 0 100 100"><path d="M62 14a38 38 0 1 0 24 56A32 32 0 0 1 62 14z" fill="#FFC83D" stroke="#1D2540" stroke-width="3"/><path d="M36 52q6 5 12 0M56 58q6 5 12 0" stroke="#1D2540" stroke-width="3" fill="none"/></svg><h1>Uyku vakti</h1><p class="not">Ben de uyuyorum. Sabah görüşürüz!</p><button class="bag tek" data-a="kilitac">Büyüğüm açsın</button></div>`
    : `<div>${kahraman("kocaman")}<h1>Bugünlük bu kadar!</h1><p class="not">Oyun süren doldu. Biraz hareket etmeye ne dersin?</p><button class="ana genis" data-a="kilitdon">Okul sayfama dön</button><button class="bag tek" data-a="kilitac">Büyüğüm 15 dakika versin</button></div>`;
}
/** 5 saniyede bir: yalnız eğlence bölümlerinde ve ekran açıkken sayılır. */
function sureSay() {
  const g = bugun(); if (K.kullan.gun !== g) { if (K.kullan.gun) { K.gecmis[K.kullan.gun] = Math.round(K.kullan.sn / 60); const l = Object.keys(K.gecmis).sort(); while (l.length > 60) delete K.gecmis[l.shift()]; } K.kullan = { gun: g, sn: 0 }; }
  if (!document.hidden && EGLENCE.includes(S.sekme) && !kilitNeden()) { K.kullan.sn += 5; S.sureYaz = (S.sureYaz || 0) + 1; if (S.sureYaz % 6 === 0) kaydet(); const k = kalanSn(); if (k === 300) serit("Oyun sürenin bitmesine 5 dakika kaldı"); }
  kilitBak();
}
// ---- sayfa ----
const ozetTopla = gun => { const b = gunYaz(gunEkle(new Date(), 1 - gun)), l = K.iz.filter(x => x && x.g >= b); return { l, say: ne => l.filter(x => x.ne === ne).length, yil: l.reduce((t, x) => t + (x.n > 0 ? x.n : 0), 0) }; };
function ozetCiz() {
  const o = ozetTopla(7), gd = [], z = Object.keys(K.bilgi.carpim).map(k => [k, K.bilgi.carpim[k]]).filter(x => x[1] && x[1].y > 0 && (x[1].k || 0) < 3).sort((a, b) => b[1].y - a[1].y).slice(0, 6);
  for (let i = 6; i >= 0; i--) { const d = gunEkle(new Date(), -i), g = gunYaz(d); gd.push([GK[haftaGun(d)], g === bugun() ? K.kullan.gun === g ? Math.round(K.kullan.sn / 60) : 0 : K.gecmis[g] || 0]); } const en = Math.max(10, ...gd.map(x => x[1]));
  const oy = OYUNLAR.concat(KESIFLER).map(x => [x.ad, o.say(x.id)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return `<div class="kart"><h2>Son 7 gün</h2><p class="not">Oyun ve keşif süresi (dakika)</p><div class="dgr">${gd.map(x => `<div>${x[1] || ""}<i style="height:${Math.round(x[1] / en * 70)}px"></i>${x[0]}</div>`).join("")}</div><p>${o.say("odev")} ödev bitirdi, çantasını ${o.say("canta")} kez hazırladı, ${o.say("is") ? o.say("is") + " iş yaptı, " : ""}${o.yil} yıldız topladı.</p>${oy.length ? `<p class="not">En çok: ${oy.map(x => kac(x[0]) + " (" + x[1] + ")").join(", ")}</p>` : ""}${z.length ? `<p class="not"><b>Çarpımda zorlandıkları:</b> ${z.map(x => x[0].replace("x", " × ")).join(", ")}</p>` : `<p class="not">Çarpım tablosunda iyi bildikleri: ${bilinen()} / 81</p>`}</div>`;
}
SAYFA.anne = { ciz: () => { const a = K.anne; return ust("Anne Baba Köşesi") + ozetCiz() + dersOzet() + `
  <h2 class="bs">Süre</h2><div class="grp">${secim("an_sure", "Günlük oyun süresi", "Okul sayfası sayılmaz", [[0, "Sınırsız"], [15, "15 dk"], [30, "30 dk"], [45, "45 dk"], [60, "1 saat"], [90, "1,5 saat"], [120, "2 saat"]], a.sure)}${a.sure ? satir("ek15", "arti", "Bugün için 15 dakika ver", "Bugün eklenen: " + ekVar() + " dakika") : ""}${anahtar("an_uyku", "Uyku saati", "Bu saatlerde uygulama kapanır, alarm yine çalar", a.uyku)}${a.uyku ? `<label class="sat"><span><b>Başlangıç</b></span><input type="time" id="an_ubas" value="${kac(a.ubas)}" class="saatg"></label><label class="sat"><span><b>Bitiş</b></span><input type="time" id="an_ubit" value="${kac(a.ubit)}" class="saatg"></label>` : ""}</div>
  ${kavKose()}
  ${notKose()}
  <h2 class="bs">Akşam hatırlatması</h2><div class="grp">${anahtar("an_aksam", "Yarının derslerini bildir", "Akşam bir bildirim gelir: ders, çanta", a.aksam)}${a.aksam ? `<label class="sat"><span><b>Saat</b></span><input type="time" id="an_aksaat" value="${kac(a.aksaat)}" class="saatg"></label>` : ""}</div>
  <h2 class="bs">Okul olmayan günler</h2><div class="grp">${K.alarm.atla.map((x, i) => `<div class="sat"><span><b>${kac(tarihYaz(gunCoz(x[0])) + (x[0] === x[1] ? "" : " – " + tarihYaz(gunCoz(x[1]))))}</b>${tkAd(x)}</span>${yuv("atlasil", "cop", "Sil", `data-v="${i}"`)}</div>`).join("")}${satir("atlaekle", "arti", "Tatil ekle", "Yarıyıl, ara tatil, bayram. Alarm bu günlerde çalmaz")}${tkKose()}</div><p class="not">Sabit resmî tatiller (23 Nisan gibi) kendiliğinden atlanır. Dinî bayramları sen ekle.</p>
  <h2 class="bs">Açık bölümler</h2><div class="grp">${OYUNLAR.concat(KESIFLER).map(x => `<label class="sat"><span><b>${kac(x.ad)}</b>${x.net ? "<small>İnternet kullanır</small>" : ""}</span><input type="checkbox" data-d="an_bol" data-v="${x.id}" ${acikMi(x.id) ? "checked" : ""}></label>`).join("")}<label class="sat"><span><b>Derslerim</b><small>Günün Görevi ve Okuma Köşesi de</small></span><input type="checkbox" data-d="an_bol" data-v="dersler" ${acikMi("dersler") ? "checked" : ""}></label><label class="sat"><span><b>Konuşan arkadaş</b><small>Ses tanımayı telefonun hizmeti yapar. Uygulama ses kaydı tutmaz</small></span><input type="checkbox" data-d="an_bol" data-v="arkadas" ${acikMi("arkadas") ? "checked" : ""}></label></div>
  <h2 class="bs">Güvenlik</h2><div class="grp">${satir("pindegis", "ayar", "Şifreyi değiştir")}</div><p class="not">Reklam, satın alma, sohbet ve serbest internet gezintisi yok. Haber açmak bu şifreyi ister. Yedekte resimler, sesler ve bu şifre bulunmaz.</p>
  <h2 class="bs">Yazı boyu</h2><div class="grp">${secim("a_yazi", "Yazı boyu", "", [[1, "Normal"], [1.12, "Büyük"], [1.25, "Çok büyük"]], K.ayar.yazi)}</div>${temelAyarlar()}${satir("sayfa", "bilgi", "Kaynaklar", "", 'data-v="kaynak"')}`; } };
SAYFA.kaynak = { ciz: () => ust("Kaynaklar") + `<div class="kart secilir"><p><b>İl haritası, dünya haritası:</b> Natural Earth, kamu malı.</p><p><b>Tarih Atlası sınırları:</b> Cliopatria, Seshat Global History Databank (CC BY 4.0). Sadeleştirildi; sınırlar yaklaşıktır.</p><p><b>Uydu görüntüsü:</b> Sentinel-2 cloudless – s2maps.eu by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 &amp; 2017), CC BY 4.0.</p><p><b>Hava:</b> Open-Meteo.com (CC BY 4.0).</p><p><b>Maçlar:</b> ESPN. <b>Haber başlıkları:</b> Google Haberler. <b>Kitap bilgisi:</b> Open Library.</p><p><b>Radyolar:</b> kendi yayıncılarının açık yayınları.</p></div>` };
Object.assign(EYLEM, {
  annegir: () => anneIste(() => sayfaAc("anne")), pin: d => pinBas(d.v), pinsil: () => { S.pin.g = S.pin.g.slice(0, -1); pinCiz(); },
  pinunut: () => { if (ANNE.sifirla && ANNE.sifirla <= Date.now()) { S.pin.mod = "yeni"; S.pin.g = ""; pinCiz(); return; } if (!ANNE.sifirla) { ANNE.sifirla = Date.now() + GUN; anneYaz(); } pinCiz("Yarın bu saatten sonra yeni şifre belirleyebilirsin. O zamana kadar ana sayfada bir not görünür."); },
  pindegis: () => { S.pin = { g: "", mod: "yeni", is: () => serit("Şifre değişti") }; pinCiz(); },
  kilitdon: () => { S.yol = []; S.sekme = "bugun"; ciz(); kilitBak(); }, kilitac: () => { const n = S.kilitn; anneIste(() => { if (n === "uyku") K.anne.uykuac = Date.now() + 15 * 60000; else ek15(); kaydet(); kilitBak(); }); },
  ek15: () => { ek15(); kaydet(); ciz(); serit("Bugün için 15 dakika eklendi"); },
  odulekle: () => pencere("odule", `<h2>Yeni ödül</h2><form id="f_odul">${alan("od_ad", "Ödül", "", 'maxlength="40"')}${alan("od_f", "Kaç yıldız?", "50", 'inputmode="numeric"')}<button class="ana genis">Ekle</button></form><p class="not">Bir oyun turu 1–3, biten ödev 2 yıldız kazandırır.</p>`),
  odulsil: d => { K.odul = K.odul.filter(x => x.id !== d.v); kaydet(); ciz(); }, odulver: d => { const o = K.odul.find(x => x.id === d.v); if (!o) return; if (K.yildiz.var < o.f) { serit("Yeterli yıldızı yok"); return; } odulAc(o); ciz(); serit("Onaylandı: " + o.ad); },
  atlaekle: () => pencere("atla", `<h2>Okul olmayan günler</h2><form id="f_atla"><div class="ikialan">${alan("at_a", "İlk gün", bugun(), 'type="date"')}${alan("at_b", "Son gün", bugun(), 'type="date"')}</div>${alan("at_ad", "Adı (istersen)", "", 'maxlength="40" placeholder="Örneğin kar tatili"')}<button class="ana genis">Ekle</button></form>`), atlasil: d => { K.alarm.atla.splice(Number(d.v), 1); kaydet(); alarmKur(); aksamKur(); ciz(); }
});
const ek15 = () => { if (K.anne.ek !== bugun()) { K.anne.ek = bugun(); K.anne.ekdk = 0; } if (kalanSn() <= 0) K.kullan.sn = Math.min(K.kullan.sn, (K.anne.sure + K.anne.ekdk) * 60); K.anne.ekdk += 15; };
GONDER.f_odul = () => { const ad = deger("od_ad").trim(), f = Math.round(sayiOku(deger("od_f")) || 0); if (!ad || f < 1 || f > 9999) { serit("Ödülü ve yıldız sayısını yaz"); return; } K.odul.push({ id: Date.now().toString(36), ad, f, ist: 0 }); pencereKapat(); kaydet(); ciz(); };
GONDER.f_atla = () => { let a = deger("at_a"), b = deger("at_b"); if (!gunCoz(a) || !gunCoz(b)) { serit("İki günü de seç"); return; } if (a > b) { const t = a; a = b; b = t; } const ad = deger("at_ad").trim().slice(0, 40); K.alarm.atla.push(ad ? [a, b, ad] : [a, b]); K.alarm.atla.sort((x, y) => x[0] < y[0] ? -1 : 1); pencereKapat(); kaydet(); alarmKur(); aksamKur(); ciz(); };
Object.assign(DEGIS, {
  an_sure: x => { K.anne.sure = Number(x.value); kaydet(); ciz(); }, an_uyku: x => { K.anne.uyku = x.checked; kaydet(); notKur(); ciz(); }, an_ubas: x => { if (x.value) K.anne.ubas = x.value; kaydet(); notKur(); }, an_ubit: x => { if (x.value) K.anne.ubit = x.value; kaydet(); notKur(); },
  an_aksam: x => { K.anne.aksam = x.checked; kaydet(); aksamKur(); if (x.checked) izin("bildirim", () => {}); ciz(); }, an_aksaat: x => { if (x.value) K.anne.aksaat = x.value; kaydet(); aksamKur(); },
  an_bol: x => { const id = x.dataset.v, i = K.anne.kapali.indexOf(id); if (x.checked && i >= 0) K.anne.kapali.splice(i, 1); else if (!x.checked && i < 0) K.anne.kapali.push(id); kaydet(); }
});
