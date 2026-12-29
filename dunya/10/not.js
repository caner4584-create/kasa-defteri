"use strict";
/* Arayüz 10: kaydedilenler (deprem, doğa olayı, şehir + not) ve internet geri gelince yenileme. Kayıt yalnız telefonda durur, bir yere gitmez. */
const NOTEN = 100, NOTUZ = 500;
/** Saklanan kayıt: {id, t: deprem|olay|sehir, ad, la, lo, k: kayıt anı, not} + türüne göre {z, b, der, kay, tr} / {z, c, guc} / {u, alt, tz}. Bozuksa null. */
function notOnar(x) {
  if (!duzNesne(x) || !["deprem", "olay", "sehir"].includes(x.t) || typeof x.id !== "string" || !x.id || typeof x.ad !== "string" || !x.ad || !sonlu(x.la) || !sonlu(x.lo) || Math.abs(x.la) > 90 || Math.abs(x.lo) > 180) return null;
  if (x.t === "deprem" && !(sonlu(x.b) && sonlu(x.z)) || x.t === "olay" && !(OTUR[x.c] && sonlu(x.z))) return null; return Object.assign({}, x, { k: sonlu(x.k) ? x.k : 0, not: typeof x.not === "string" ? x.not.slice(0, NOTUZ) : "" });
}
function notlarOnar(l) { const g = {}; return (Array.isArray(l) ? l : []).map(notOnar).filter(x => x && !g[x.id] && (g[x.id] = 1)).slice(0, NOTEN); }
const notId = n => n.tur === "sehir" ? "s:" + n.s.ad + ":" + (n.s.u || "") + ":" + n.s.la.toFixed(2) + "," + n.s.lo.toFixed(2) : n.tur + ":" + n.e.id;
const notBul = id => K.not.find(x => x.id === id);
function notKur(n) {
  const id = notId(n), k = Date.now(); if (n.tur === "sehir") { const s = n.s, y = { id, t: "sehir", ad: s.ad, u: s.u || "", la: s.la, lo: s.lo, k, not: "" }; if (s.alt) y.alt = s.alt; if (s.tz) y.tz = s.tz; return y; }
  const e = n.e; return n.tur === "deprem" ? { id, t: "deprem", ad: e.ad, b: e.b, z: e.z, der: e.der, kay: e.kay, tr: !!e.tr, la: e.la, lo: e.lo, k, not: "" } : { id, t: "olay", ad: e.ad, c: e.c, z: e.z, guc: e.guc || 0, la: e.la, lo: e.lo, k, not: "" };
}
const notBas = x => x.t === "deprem" ? sayi(x.b, 1) + " büyüklüğünde deprem" : x.t === "olay" ? OTUR[x.c][0] : x.ad, notAlt = x => x.t === "sehir" ? x.alt || ulke(x.u) : x.ad + " · " + tarihYaz(x.z) + " " + saatYaz(x.z);
/** Haritadaki bilgi kartının altındaki düğme. */
const notDug = n => { const v = notBul(notId(n)); return `<button class="iki genis" data-a="notac">${ik("kalem")}${v ? "Kaydedildi, notunu aç" : "Kaydet, not düş"}</button>`; };
/** Kayıt penceresi; yeni kayıtta "Kaydet"e basılana dek hiçbir şey saklanmaz. */
function notPen(x, yeni) {
  S.nt = x; S.ntY = yeni; pencere("not", `<h2>${kac(notBas(x))}</h2><p class="not">${kac(notAlt(x))}${yeni || !x.k ? "" : "<br>" + tarihYaz(x.k) + " günü kaydettin." + (x.t === "sehir" ? "" : " Bilgiler o günkü hâliyle durur.")}</p><label class="alan"><span>Notun</span><textarea id="n_not" maxlength="${NOTUZ}" rows="4" placeholder="İstersen boş bırak">${kac(x.not)}</textarea></label><button class="ana genis" data-a="notkay">Kaydet</button>${yeni ? "" : `<div class="cift"><button class="iki" data-a="notgit">Haritada göster</button><button class="iki" data-a="notpay">${ik("paylas")}Paylaş</button></div><button class="bag tek uyari" data-a="notsil">Kaydı sil</button>`}`);
}
const notSatir = () => satir("sayfa", "kalem", "Kaydettiklerim", K.not.length ? K.not.length + " kayıt, " + K.not.filter(x => x.not).length + " notlu" : "Bir depremi, olayı ya da şehri notunla sakla", 'data-v="notlar"');
const notYeni = () => { if (S.sekme === "dunya" && !S.yol.length) bilgiYaz(); else ciz(); };
const notlarS = { ciz: () => `${ust("Kaydettiklerim")}${K.not.length ? `<div class="grp">${K.not.map((x, i) => `<button class="gk" data-a="notgor" data-i="${i}">${x.t === "deprem" ? `<span class="dep ${x.b >= 5 ? "b5" : x.b >= 4 ? "b4" : ""}">${sayi(x.b, 1)}</span>` : `<span class="ok0"${x.t === "olay" ? ` style="color:${OTUR[x.c][1]}"><svg viewBox="0 0 24 24"><path d="${OTUR[x.c][2]}"/></svg>` : ">" + ik("yildiz")}</span>`}<span><b>${kac(x.ad)}</b><small>${kac(x.t === "sehir" ? notAlt(x) : (x.t === "olay" ? OTUR[x.c][0] + " · " : "") + tarihYaz(x.z) + " " + saatYaz(x.z))}</small>${x.not ? `<small class="ntm">${kac(x.not)}</small>` : ""}</span></button>`).join("")}</div><p class="not">Kayıtlar yalnız bu telefonda ve yedeğinde durur. Deprem ve olay bilgisi kaydettiğin andaki hâlidir.</p>` : bos("kalem", "Kaydettiğin bir şey yok", "Haritada ya da Olaylar'da bir depreme, olaya ya da şehre dokun, sonra “Kaydet, not düş” de.", '<button class="ana" data-a="notolay">Olaylara bak</button>')}` };
/** Kayıttan haritada seçilecek şey: liste dışına düşmüş olsa da gösterilir. */
function notSec(x) { const v = birim(x.la, x.lo); if (x.t === "sehir") return { tur: "sehir", id: x.ad + x.u, v, s: { ad: x.ad, u: x.u, la: x.la, lo: x.lo, alt: x.alt, tz: x.tz } }; const id = x.id.slice(x.t.length + 1); if (x.t === "olay") { const e = OLAY.find(o => o.id === id) || olayKur({ id, c: x.c, ad: x.ad, z: x.z, la: x.la, lo: x.lo, guc: x.guc }); return { tur: "olay", id, v: e.v, e, sak: true }; } const e = { id, b: x.b, ad: x.ad, z: x.z, der: sonlu(x.der) ? x.der : 0, la: x.la, lo: x.lo, tr: !!x.tr, kay: x.kay || "", v }; return { tur: "deprem", id, v, e }; }
const NOT_SAYFA = { notlar: notlarS }, NOT_EYLEM = {
  notac: () => { const n = kure && kure.sec; if (!n || !(n.e || n.s)) return; const v = notBul(notId(n)); if (!v && K.not.length >= NOTEN) { serit("En çok " + NOTEN + " kayıt tutulur. Önce eskilerden sil."); return; } notPen(v || notKur(n), !v); },
  notgor: d => { const x = K.not[d.i]; if (x) notPen(x, false); }, notolay: () => { S.yol = []; S.sekme = "olay"; ciz(); },
  notkay: () => { const x = S.nt, yeni = S.ntY; if (!x) return; x.not = deger("n_not").trim().slice(0, NOTUZ); if (yeni) K.not = [x].concat(K.not.filter(y => y.id !== x.id)); kaydet(); pencereKapat(); notYeni(); serit(yeni ? "Kaydedildi" : "Not değişti", yeni && !(S.yol.length) ? "Kayıtlar" : "", () => sayfaAc("notlar")); },
  notsil: () => { const x = S.nt, i = K.not.indexOf(x); if (i < 0) return; K.not = K.not.filter(y => y !== x); kaydet(); pencereKapat(); notYeni(); serit("Kayıt silindi", "Geri al", () => { if (notBul(x.id)) return; K.not = K.not.slice(0, i).concat(x, K.not.slice(i)); kaydet(); notYeni(); }); },
  notgit: () => { const x = S.nt; pencereKapat(); if (x) git(notSec(x), x.la, x.lo, x.t === "sehir" ? 9 : x.t === "deprem" && x.tr ? 14 : 5); },
  notpay: () => { const x = S.nt; if (!x) return; const m = deger("n_not").trim(); yerel("paylas", [notBas(x), notAlt(x), m, `https://maps.google.com/?q=${x.la.toFixed(4)},${x.lo.toFixed(4)}`].filter(Boolean).join("\n")); }
};
// ---- internet geri gelince ---------------------------------------------------------------------------------------------------------
let bagZ = 0;
/** Bağlantı döndü: gelmemiş olan ne varsa hemen yeniden istenir; 15 dakikalık sıra beklenmez. Gelmiş olan yeniden istenmez. */
function baglandi(ucak) {
  if (document.hidden || Date.now() - bagZ < 10000) return; bagZ = Date.now(); if (!ucak) ucakCek(true); ustCek(true); if (S.depHata) depCek(); if (S.olayHata) olayCek(); if (S.gdHata) gdacsCek(); if (!S.kp) kpCek(); if (!ORB) gecisYenile();
  if (kure) { if (K.kat.yagmur && S.yagHata) yagCek(); if (K.kat.bulut && S.bulHata) bulCek(); if (K.kat.isik && S.isikHata) isikCek(); if (K.kat.hava && S.havaHata) havaCek(true); const n = kure.sec; if (n && n.tur === "sehir" && S.havaB && S.havaB.hata) sehirHava(n.s); }
  if (S.yerH && ustSayfa() && ustSayfa().ad === "yerler") yerCek();
}
window.addEventListener("online", () => baglandi());
