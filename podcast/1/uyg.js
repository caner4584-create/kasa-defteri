"use strict";
/* Tatlı Podcast — arayüz. Android işleri window.Yerel (Kopru.java) üzerinden; çalma, indirme ve yeni bölüm denetimi orada. */
const ARAYUZ = 1;
const Y = window.Yerel || {};
const $ = (s, k) => (k || document).querySelector(s), $$ = (s, k) => Array.from((k || document).querySelectorAll(s));
const e = kac;
const yerel = (ad, ...a) => { try { return typeof Y[ad] === "function" ? Y[ad](...a) : undefined; } catch (x) { return undefined; } };
const cozJ = (m, y) => { try { const v = JSON.parse(m); return v == null ? y : v; } catch (x) { return y; } };
const SAAT = 3600000, GUN = 86400000;

// ---- kayıt ---------------------------------------------------------------------------------------------------
const VARSAYILAN = { takip: [], eski: {}, gor: {}, yen: 0, ara: [], ayar: { tema: "oto", yazi: 1, geri: 15, ileri: 30, devam: true, hiz: 1, sil: false, wifi: true, tus: "sar", guc: false, bildir: true, alfabe: true, dinlenen: true } };
const K = (() => { const k = cozJ(yerel("oku"), {}); const y = { ...VARSAYILAN, ...k, ayar: { ...VARSAYILAN.ayar, ...(k.ayar || {}) } }; y.takip = (Array.isArray(y.takip) ? y.takip : []).filter(t => t && t.id && t.feed); return y; })();
const S = { sekme: "dinle", yol: [], pencere: "", tam: false, d: {}, liste: {}, tur: "", ara: "", sonuc: null, bek: {}, no: 0, kay: {}, indir: [] };
let KON = {}, Q = { liste: [], ard: [] };
const BM = new Map(), VERI = new Map();                 // ekrandaki bölümler, okunmuş beslemeler

let kaydetZ = 0;
function kaydet() { clearTimeout(kaydetZ); kaydetZ = setTimeout(yazSimdi, 250); }
function yazSimdi() { clearTimeout(kaydetZ); if (yerel("yaz", JSON.stringify(K)) === false) serit("Kaydedilemedi. Telefonda yer kalmamış olabilir."); }
function takipYolla() { yerel("takip", JSON.stringify(K.takip.map(t => ({ id: t.id, ad: t.ad, feed: t.feed, kapak: kapakBoy(t.kapak, 600), bildir: K.ayar.bildir && t.bildir !== false, indir: !!t.indir, wifi: K.ayar.wifi })))); }
function calmaYolla() {
  const a = K.ayar, pod = {}; for (const t of K.takip) if (t.hiz || t.atla || t.son) pod[t.id] = { hiz: t.hiz || 0, atla: t.atla || 0, son: t.son || 0 };
  yerel("calmaAyar", JSON.stringify({ geri: a.geri, ileri: a.ileri, devam: a.devam, hiz: a.hiz, sil: a.sil, tus: a.tus, guc: a.guc, pod }));
}
const takip = id => K.takip.find(t => t.id === id);

// ---- bölümler --------------------------------------------------------------------------------------------------
const konumOku = () => { KON = cozJ(yerel("konumlar"), {}); };
const kuyrukOku = () => { const q = cozJ(yerel("kuyruk"), {}); Q = { liste: Array.isArray(q.liste) ? q.liste : [], ard: Array.isArray(q.ard) ? q.ard : [] }; };
const indirOku = () => { S.indir = cozJ(yerel("indirilenler"), []); };
const inen = id => S.indir.find(x => x.id === id);
const bitti = b => { const k = KON[b.id]; return k ? k[2] === 1 : !!(b.t && K.eski[b.pod] && b.t <= K.eski[b.pod]); };
const sureS = b => { const k = KON[b.id]; return k && k[1] > 0 ? k[1] / 1000 : b.s || 0; };
const konumMs = b => S.d.id === b.id ? simdiki() : (KON[b.id] && KON[b.id][2] !== 1 ? KON[b.id][0] : 0);
/** Listedeki bölüme podcast'in kimliğini ekler; sıraya girebilir hâle gelir. */
function tam(b, p) { if (b.pod) return b; const o = { id: b.id, ad: b.ad, url: b.url, t: b.t, s: b.s, pod: p.id, podAd: p.ad, kapak: kapakBoy(p.kapak, 600) || b.kapak || "" }; if (b.kapak) o.bk = b.kapak; if (b.o) o.o = b.o; return o; }
function podVeri(id) {
  if (VERI.has(id)) return VERI.get(id);
  const v = cozJ(yerel("besleme", id), null); if (!v || !Array.isArray(v.bolum)) return null;
  const t = takip(id); const p = { id, ad: v.ad || (t && t.ad) || "Adsız", yazar: v.yazar, kapak: (t && t.kapak) || (S.pk && S.pk.id === id && S.pk.kapak) || v.kapak, feed: v.feed, aciklama: v.aciklama, z: v.z };
  p.bolum = v.bolum.map(b => tam(b, p)); if (VERI.size > 2) VERI.delete(VERI.keys().next().value); VERI.set(id, p); return p;
}
function sonlar(t) { const v = cozJ(yerel("sonBolumler", t.id), null); return v && Array.isArray(v.bolum) ? v.bolum.map(b => tam(b, t)) : []; }

// ---- çalma -------------------------------------------------------------------------------------------------------
const caliyor = () => S.d.durum === "caliyor", mesgul = () => caliyor() || S.d.durum === "baglaniyor";
function simdiki() { const d = S.d; if (S.tut != null) return S.tut; let k = d.konum || 0; if (caliyor()) k += (Date.now() - d.geldi) * (d.hiz || 1); return d.sure > 0 ? Math.min(k, d.sure) : k; }
const simdiB = () => Q.liste[0] || null;
/** Sıra bitince aynı podcast'in bir sonraki (daha yeni) bölümleri. */
function ardi(b) { const v = podVeri(b.pod); if (!v) return []; const i = v.bolum.findIndex(x => x.id === b.id), y = []; for (let j = i - 1; j >= 0 && y.length < 10; j--) if (!bitti(v.bolum[j])) y.push(v.bolum[j]); return y; }
const sirali = b => { const o = { ...b }; delete o.o; return o; };
function cal(b) {
  if (S.d.id === b.id && Q.liste.length) { yerel("komut", mesgul() ? "duraklat" : "oynat"); return; }
  Q = { liste: [sirali(b)].concat(Q.liste.slice(1).filter(x => x.id !== b.id)), ard: ardi(b).map(sirali) };
  const k = KON[b.id] || [0, 0, 0]; S.d = { durum: "baglaniyor", id: b.id, konum: k[2] === 1 ? 0 : k[0], sure: k[1] || (b.s || 0) * 1000, geldi: Date.now(), hiz: 1, uyku: S.d.uyku };
  yerel("cal", JSON.stringify(Q)); calanCiz();
}
function siraYaz() { yerel("kuyrukYaz", JSON.stringify(Q)); }
function siraya(b, hemen) {
  if (S.d.id === b.id && Q.liste.length) { serit("Bu bölüm zaten çalıyor"); return; }
  const l = Q.liste.filter(x => x.id !== b.id); if (!l.length) l.push(sirali(b)); else if (hemen) l.splice(1, 0, sirali(b)); else l.push(sirali(b));
  Q.liste = l; if (l.length === 1) Q.ard = ardi(b).map(sirali); siraYaz(); durumAl(); serit(hemen ? "Sıradaki bölüm bu olacak" : "Sıraya eklendi"); ciz();
}
function durumAl() { durumGeldi(cozJ(yerel("durum"), {})); }
function durumGeldi(d) {
  const eski = S.d; S.d = { ...d, geldi: Date.now() };
  if (eski.id && eski.id !== d.id || eski.durum !== d.durum) { konumOku(); if (eski.id !== d.id) kuyrukOku(); calanCiz(); if (S.sekme === "dinle" && !S.yol.length && eski.id !== d.id) ciz(); } else tikla();
}
window.durumGeldi = durumGeldi;
window.kuyrukGeldi = () => { kuyrukOku(); calanCiz(); if (S.pencere === "sira") siraAc(); };
window.bolumBitti = id => { konumOku(); indirOku(); ciz(); };

// ---- ağ --------------------------------------------------------------------------------------------------------------
function getir(adres) { return new Promise((ok, red) => { if (typeof Y.getir !== "function") { red(new Error("köprü yok")); return; } const no = ++S.no; S.bek["g" + no] = m => m == null ? red(new Error("ağ")) : ok(m); yerel("getir", no, adres); }); }
window.getirildi = (no, m) => { const f = S.bek["g" + no]; delete S.bek["g" + no]; if (f) f(m); };
function besle(id, feed) { return new Promise(ok => { const a = "b" + id, l = S.bek[a]; if (l) { l.push(ok); return; } S.bek[a] = [ok]; yerel("besle", id, feed); }); }
window.beslendi = (id, hata) => { VERI.delete(id); const l = S.bek["b" + id] || []; delete S.bek["b" + id]; l.forEach(f => f(hata)); };
function hepsiniYenile(zorla) {
  if (S.yenileniyor || !K.takip.length || !zorla && Date.now() - K.yen < SAAT) return;
  S.yenileniyor = true; S.yenZorla = zorla; yerel("yenile"); if (zorla) ciz();
}
window.yenilendi = n => {
  S.yenileniyor = false; VERI.clear(); if (n >= 0) { K.yen = Date.now(); kaydet(); } bilgiTopla();
  if (S.yenZorla) serit(n < 0 ? "Podcast'lere ulaşılamadı. İnternetini kontrol et." : n ? n + " yeni bölüm geldi" : "Yeni bölüm yok");
  if (!S.yol.length) ciz();
};
/** Beslemeden öğrenilen ad ve kapak takip listesine işlenir (RSS ya da OPML ile eklenenlerde başta bilinmez). */
function bilgiTopla() { let d = false; for (const t of K.takip) if (!t.kapak || t.ad === t.feed) { const v = cozJ(yerel("sonBolumler", t.id), null); if (v) { if (!t.kapak && v.kapak) { t.kapak = v.kapak; d = true; } if (t.ad === t.feed && v.ad) { t.ad = v.ad; d = true; } } } if (d) { kaydet(); takipYolla(); } }

// ---- takip -------------------------------------------------------------------------------------------------------------
function takipDegis(p) {
  const v = takip(p.id);
  if (v) {
    const i = K.takip.indexOf(v); K.takip.splice(i, 1);
    serit("Takipten çıkarıldı", "Geri al", () => { K.takip.splice(Math.min(i, K.takip.length), 0, v); takipBitti(); });
  } else { K.takip.push({ id: p.id, ad: p.ad, yazar: p.yazar || "", feed: p.feed, kapak: p.kapak || "", z: Date.now() }); K.gor[p.id] = Date.now(); serit("Takip ediliyor. Yeni bölüm çıkınca haber gelir."); yerel("bildirimIzni"); }
  takipBitti();
}
function takipBitti() { kaydet(); takipYolla(); calmaYolla(); ciz(); }
const yeniSayi = t => sonlar(t).filter(b => b.t > (K.gor[t.id] || t.z || 0) && !bitti(b)).length;

// ---- podcast sayfası --------------------------------------------------------------------------------------------------------
async function podAc(p) {
  if (!p.id) p = { ...p, id: p.it ? "i" + p.it : yerel("kimlik", p.feed) }; if (!p.id) { serit("Bu podcast açılamadı"); return; }
  const v = p.feed && K.takip.find(t => t.feed === p.feed) || takip(p.id); if (v) p = { ...p, ...v };
  S.pk = p; const g = { tur: "pod", p, ara: "", n: 50 }; git(g);
  await podYukle(g);
}
async function podYukle(g, zorla) {
  const p = g.p, v = podVeri(p.id); g.hata = "";
  if (v && !zorla && Date.now() - v.z < 10 * 60000) { g.p = { ...p, feed: p.feed || v.feed, ad: v.ad || p.ad }; gordu(p.id); g.yuk = false; if (gorunen() === g) ciz(); return; }
  g.yuk = true; if (gorunen() === g) ciz();
  try {
    if (!p.feed) { const l = araCoz(await getir(bulAdres(p.it))); if (!l.length) throw new Error("Bu podcast'in açık ses kaynağı yok; yalnızca Apple içinden dinlenebiliyor."); p.feed = l[0].feed; if (!p.kapak || /170x170/.test(p.kapak)) p.kapak = l[0].kapak; }
    const h = await besle(p.id, p.feed); if (h) throw new Error("");
  } catch (x) { g.hata = x.message && !/^(ağ|Unexpected|köprü)/.test(x.message) ? x.message : "Bölüm listesi alınamadı. İnternetini kontrol et ya da biraz sonra dene."; }
  g.yuk = false; const y = podVeri(p.id); if (y) { p.ad = p.ad && p.ad !== p.feed ? p.ad : y.ad; p.kapak = p.kapak || y.kapak; gordu(p.id); }
  if (gorunen() === g) ciz();
}
function gordu(id) { if (takip(id)) { K.gor[id] = Date.now(); kaydet(); } }

// ---- gezinme --------------------------------------------------------------------------------------------------------------------
const gorunen = () => S.yol[S.yol.length - 1] || null;
function kayYaz() { const g = gorunen(); if (g) g.kay = $("#ekran").scrollTop; else S.kay[S.sekme] = $("#ekran").scrollTop; }
function git(g) { kayYaz(); if (S.tam) tamKapat(); pencereKapat(); S.yol.push(g); ciz(); $("#ekran").scrollTop = 0; }
function donus() { S.yol.pop(); ciz(); const g = gorunen(); $("#ekran").scrollTop = (g ? g.kay : S.kay[S.sekme]) || 0; }
function sekme(ad) { if (S.sekme === ad && !S.yol.length) { $("#ekran").scrollTop = 0; return; } kayYaz(); S.sekme = ad; S.yol = []; ciz(); $("#ekran").scrollTop = S.kay[ad] || 0; }
window.geri = () => {
  if (S.pencere) { pencereKapat(); return true; } if (S.tam) { tamKapat(); return true; }
  if (S.yol.length) { donus(); return true; } if (S.sekme !== "dinle") { sekme("dinle"); return true; } return false;
};

// ---- parçalar -------------------------------------------------------------------------------------------------------------------
const YOL = {
  cal: "M8 5v14l11-7z", dur: "M6 19h4V5H6zM14 5v14h4V5z", geri: "M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z", ara: "M15.5 14h-.8l-.3-.3a6.5 6.5 0 1 0-.7.7l.3.3v.8l5 5 1.5-1.5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z",
  dinle: "M12 3a9 9 0 0 0-9 9v7a2 2 0 0 0 2 2h4v-8H5v-1a7 7 0 0 1 14 0v1h-4v8h4a2 2 0 0 0 2-2v-7a9 9 0 0 0-9-9z", takip: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", kesfet: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm2.2 12.2L6 18l3.8-8.2L18 6z", indir: "M19 9h-4V3H9v6H5l7 7zM5 18v2h14v-2z", daha: "M3 18h18v-2H3zm0-5h18v-2H3zm0-7v2h18V6z",
  sar: "M12 5V1L7 6l5 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z", iler: "M12 5V1l5 5-5 5V7a6 6 0 1 0 6 6h2a8 8 0 1 1-8-8z", sonraki: "M6 18l8.5-6L6 6zM16 6v12h2V6z", uc: "M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z", tik: "M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z", asagi: "M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z", carpi: "M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z",
  sira: "M3 10h11v2H3zm0-4h11v2H3zm0 8h7v2H3zm13-1v8l6-4z", ay: "M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z", yenile: "M17.6 6.4A8 8 0 1 0 19.7 14h-2.1a6 6 0 1 1-1.4-6.2L13 11h7V4z", yukari: "M4 12l1.4 1.4L11 7.8V20h2V7.8l5.6 5.6L20 12l-8-8z"
};
const ik = ad => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${YOL[ad]}"/></svg>`;
const kp = (u, ad, n) => `<span class="kp"><b>${e((ad || "?").trim().charAt(0).toLocaleUpperCase("tr"))}</b>${u ? `<img alt="" loading="lazy" src="${e(kapakBoy(u, n || 200))}">` : ""}</span>`;
document.addEventListener("error", v => { if (v.target.tagName === "IMG") v.target.remove(); }, true);

function bolumAlt(b) {
  const k = KON[b.id], top = sureS(b), l = [];
  if (bitti(b)) l.push("Dinlendi"); else if (k && k[0] > 15000 && top) l.push(sureYaz(Math.max(60, top - k[0] / 1000)) + " kaldı"); else if (top) l.push(sureYaz(top));
  const i = inen(b.id); if (i) l.push(i.durum === "tamam" ? "İndirildi" : i.durum === "hata" ? "İnmedi: " + (i.neden || "") : i.durum === "iniyor" && i.boyut ? "İniyor %" + Math.floor(100 * i.inen / i.boyut) : i.neden || "İnecek");
  return l.join(" · ");
}
function oynIk(b) { const bu = S.d.id === b.id; return bu && S.d.durum === "baglaniyor" ? '<i class="don"></i>' : ik(bu && caliyor() ? "dur" : "cal"); }
/** podlu: podcast'in adı ve kapağı da görünsün. */
function satir(b, podlu) {
  BM.set(b.id, b); const top = sureS(b), k = konumMs(b), y = !bitti(b) && top && k > 15000 ? Math.min(100, k / top / 10) : 0;
  return `<div class="bl${bitti(b) ? " eski" : ""}${S.d.id === b.id ? " bu" : ""}" data-b="${b.id}">${podlu ? kp(b.kapak, b.podAd, 120) : ""}
    <button class="bm" data-a="bolum" data-id="${b.id}"><small>${podlu ? `<em>${e(b.podAd)}</em> · ` : ""}${tarihYaz(b.t)}</small><b>${e(b.ad)}</b><small class="ba">${e(bolumAlt(b))}</small>${y ? `<i class="yol"><i style="width:${y}%"></i></i>` : ""}</button>
    <button class="oyn" data-a="cal" data-id="${b.id}" aria-label="Çal: ${e(b.ad)}">${oynIk(b)}</button></div>`;
}
const bos = (bas, yazi, dug) => `<div class="bos"><b>${bas}</b><p>${yazi}</p>${dug || ""}</div>`;
const bekle = m => `<div class="bek"><i class="don"></i>${m}</div>`;
const baslik = (ad, sag) => `<div class="bas"><h2>${ad}</h2>${sag || ""}</div>`;

// ---- Dinle --------------------------------------------------------------------------------------------------------------------------
function dinleCiz() {
  const l = cozJ(yerel("gecmis"), []).filter(b => b && b.id && b.id !== S.d.id && KON[b.id] && KON[b.id][2] !== 1 && KON[b.id][0] > 30000).slice(0, 12);
  const yeni = [], sinir = Date.now() - 21 * GUN; for (const t of K.takip) for (const b of sonlar(t)) if (b.t > sinir && !bitti(b) && b.id !== S.d.id) yeni.push(b);
  yeni.sort((a, b) => b.t - a.t);
  let h = `<header class="ust"><h1>Dinle</h1>${K.takip.length ? `<button class="yu" data-a="yenile" aria-label="Yeni bölümlere bak">${S.yenileniyor ? '<i class="don"></i>' : ik("yenile")}</button>` : ""}</header>` + guncelleme();
  if (!K.takip.length && !l.length && !simdiB()) return h + bos("Henüz bir podcast seçmedin", "Türkiye'de en çok dinlenenlere bak ya da adıyla ara. Beğendiğini takip et; yeni bölümleri burada çıkar.", '<button class="ana" data-a="sekme" data-s="kesfet">Podcast bul</button>');
  if (l.length) h += baslik("Devam et") + `<div class="yatay">${l.map(b => { BM.set(b.id, b); const top = sureS(b), k = KON[b.id][0] / 1000; return `<div class="dv"><button class="dk" data-a="cal" data-id="${b.id}" aria-label="Çal: ${e(b.ad)}">${kp(b.kapak, b.podAd, 300)}<span class="oyn" data-id="${b.id}">${ik("cal")}</span><i class="yol"><i style="width:${top ? Math.min(100, 100 * k / top) : 0}%"></i></i></button><button class="dy" data-a="bolum" data-id="${b.id}"><b>${e(b.ad)}</b><small>${top ? sureYaz(Math.max(60, top - k)) + " kaldı" : ""}</small></button></div>`; }).join("")}</div>`;
  if (Q.liste.length > 1) h += baslik("Sırada", '<button class="bag" data-a="sira">Düzenle</button>') + Q.liste.slice(1, 4).map(b => satir(b, true)).join("") + (Q.liste.length > 4 ? `<button class="bag tek" data-a="sira">${Q.liste.length - 4} bölüm daha</button>` : "");
  if (K.takip.length) h += baslik("Yeni bölümler") + (yeni.length ? yeni.slice(0, S.yeniN || 25).map(b => satir(b, true)).join("") + (yeni.length > (S.yeniN || 25) ? '<button class="bag tek" data-a="yenidaha">Daha fazla göster</button>' : "") : `<p class="not">${S.yenileniyor ? "Bakılıyor…" : "Son üç haftada dinlemediğin yeni bölüm yok."}</p>`);
  else h += bos("Takip ettiğin podcast yok", "Takip ettiklerinin yeni bölümleri burada çıkar.", '<button class="ana" data-a="sekme" data-s="kesfet">Podcast bul</button>');
  return h;
}
function guncelleme() { const a = yerel("apkBekleyen"); return a ? '<button class="gun" data-a="apkkur">Yeni sürüm hazır · kurmak için dokun</button>' : S.yeniArayuz ? '<button class="gun" data-a="yukle">Güncelleme indi · yenilemek için dokun</button>' : ""; }

// ---- Takip ----------------------------------------------------------------------------------------------------------------------------
function takipCiz() {
  let h = `<header class="ust"><h1>Takip</h1><button class="yu" data-a="adres" aria-label="Adresle ekle">${ik("uc")}</button></header>`;
  if (!K.takip.length) return h + bos("Takip ettiğin podcast yok", "Bir podcast'i açıp “Takip et”e dokun. Yeni bölüm çıkınca telefonuna bildirim gelir.", '<button class="ana" data-a="sekme" data-s="kesfet">Podcast bul</button>');
  const l = K.takip.map(t => { const s = sonlar(t); return { t, n: yeniSayi(t), z: s.length ? s[0].t : 0 }; }).sort((a, b) => b.z - a.z);
  return h + `<div class="izgara">${l.map(x => `<button data-a="pod" data-id="${x.t.id}">${kp(x.t.kapak, x.t.ad, 300)}${x.n ? `<span class="roz">${x.n > 9 ? "9+" : x.n} yeni</span>` : ""}<b>${e(x.t.ad)}</b></button>`).join("")}</div>`;
}

// ---- Keşfet ------------------------------------------------------------------------------------------------------------------------------
const PL = new Map();                                      // gösterilen podcast'ler (id → bilgi)
function podSatir(p, sira) {
  const id = "i" + p.it; PL.set(id, p);
  return `<button class="ps" data-a="podl" data-id="${id}">${sira ? `<i class="no">${sira}</i>` : ""}${kp(p.kapak, p.ad, 120)}<span><b>${e(p.ad)}</b><small>${e(p.yazar)}</small></span>${takip(id) ? `<em>${ik("tik")}</em>` : ""}</button>`;
}
function kesfetCiz() {
  let h = `<header class="ust"><h1>Keşfet</h1></header><form id="araf" class="ara" role="search">${ik("ara")}<input id="f_ara" type="search" enterkeyhint="search" autocomplete="off" placeholder="Podcast adı, konu ya da kişi" value="${e(S.araM == null ? S.ara : S.araM)}" aria-label="Podcast ara">${S.ara ? `<button type="button" data-a="arasil" aria-label="Aramayı sil">${ik("carpi")}</button>` : ""}</form>`;
  if (S.ara) {
    if (S.araH) return h + bos("Arama yapılamadı", "İnternetini kontrol edip yeniden dene.", '<button class="ana" data-a="yeniara">Yeniden dene</button>');
    if (!S.sonuc) return h + bekle("Aranıyor…");
    return h + (S.sonuc.length ? S.sonuc.map(p => podSatir(p)).join("") : bos("Sonuç yok", `“${e(S.ara)}” için podcast bulunamadı. Daha kısa yazmayı dene.`));
  }
  if (K.ara.length) h += `<div class="cip">${K.ara.map(x => `<button data-a="eskiara" data-m="${e(x)}">${e(x)}</button>`).join("")}<button class="sil" data-a="arageldi">Temizle</button></div>`;
  h += baslik("Türkiye'de en çok dinlenenler") + `<div class="cip kay">${TURLER.map(t => `<button data-a="tur" data-t="${t[0]}"${S.tur === t[0] ? ' class="sec" aria-pressed="true"' : ""}>${t[1]}</button>`).join("")}</div>`;
  const l = S.liste[S.tur];
  if (l === undefined || l === "bek") { if (l === undefined) listeAl(S.tur); return h + bekle("Liste geliyor…"); }
  if (l === "hata") return h + bos("Liste alınamadı", "İnternetini kontrol edip yeniden dene.", '<button class="ana" data-a="listeyeni">Yeniden dene</button>');
  const g = K.ayar.alfabe ? l.filter(p => !baskaAlfabe(p.ad)) : l;
  return h + g.map((p, i) => podSatir(p, i + 1)).join("") + `<p class="not">Liste Apple Podcasts'in Türkiye sıralamasıdır.${g.length < l.length ? ` Başka alfabeyle yazılmış ${l.length - g.length} podcast gizlendi.` : ""}</p>`;
}
async function listeAl(tur) {
  S.liste[tur] = "bek"; const a = "liste" + tur; let eski = null; try { eski = JSON.parse(localStorage.getItem(a)); } catch (x) { eski = null; }
  if (eski && Date.now() - eski.z < 12 * SAAT) { S.liste[tur] = eski.l; setTimeout(() => { if (S.sekme === "kesfet" && !S.yol.length) ciz(); }, 0); return; }
  try { const l = listeCoz(await getir(listeAdres(tur))); if (!l.length) throw new Error("boş"); S.liste[tur] = l; try { localStorage.setItem(a, JSON.stringify({ z: Date.now(), l })); } catch (x) { /* yer yok: yalnız bellekte */ } }
  catch (x) { S.liste[tur] = eski ? eski.l : "hata"; }
  if (S.sekme === "kesfet" && !S.yol.length && S.tur === tur && !S.ara) ciz();
}
async function araYap(m) {
  m = m.trim(); S.araM = null; S.ara = m; S.sonuc = null; S.araH = false; const no = S.araNo = (S.araNo || 0) + 1; if (!m) { ciz(); return; }
  const u = /^(https?|feed|pcast|podcast):\/\//i.test(m) ? baglantiCoz(m) : null; if (u) { S.ara = ""; podAc({ ...u, ad: u.feed || "Podcast" }); return; }
  K.ara = [m].concat(K.ara.filter(x => sade(x) !== sade(m))).slice(0, 6); kaydet(); ciz();
  try { const l = araCoz(await getir(araAdres(m))); if (no !== S.araNo) return; S.sonuc = l; } catch (x) { if (no !== S.araNo) return; S.araH = true; }
  if (S.sekme === "kesfet" && !S.yol.length) ciz();
}

// ---- podcast sayfası çizimi ------------------------------------------------------------------------------------------------------------------
function podCiz(g) {
  const p = g.p, v = podVeri(p.id), t = takip(p.id);
  let h = `<header class="ust"><button class="yu" data-a="geri" aria-label="Geri">${ik("geri")}</button><h1 class="kucuk">${e(p.ad)}</h1>${v ? `<button class="yu" data-a="podmenu" aria-label="Seçenekler">${ik("uc")}</button>` : ""}</header>
    <div class="pu">${kp(p.kapak || v && v.kapak, p.ad, 400)}<div><b>${e(p.ad)}</b><small>${e(p.yazar || v && v.yazar || "")}</small>${p.feed ? `<button class="${t ? "iki" : "ana"}" data-a="takip">${t ? ik("tik") + "Takip ediliyor" : "Takip et"}</button>` : ""}</div></div>`;
  if (!v) return h + (g.yuk ? bekle("Bölümler geliyor…") : bos("Bölümler açılamadı", e(g.hata || "Bölüm listesi alınamadı."), '<button class="ana" data-a="podyeni">Yeniden dene</button>'));
  const ac = satirlara(v.aciklama); if (ac.length) h += `<div class="ac${g.acik ? " acik" : ""}" data-a="acgoster">${satirHtml(ac, 0)}</div>`;
  let l = g.ters ? v.bolum.slice().reverse() : v.bolum; const s = sade(g.ara).trim(); if (s) l = l.filter(b => (sade(b.ad) + " " + sade(b.o)).includes(s)); if (!K.ayar.dinlenen) l = l.filter(b => !bitti(b) || b.id === S.d.id);
  const devam = !s && v.bolum.find(b => { const k = KON[b.id]; return k && k[2] !== 1 && k[0] > 30000; });
  if (g.hata) h += `<p class="not uyari">${e(g.hata)} Eldeki liste gösteriliyor.</p>`;
  if (devam && S.d.id !== devam.id) h += baslik("Kaldığın yer") + satir(devam);
  h += `<div class="arac"><div class="ara">${ik("ara")}<input id="f_bolum" type="search" autocomplete="off" placeholder="${v.bolum.length} bölümde ara" value="${e(g.ara)}" aria-label="Bölümlerde ara"></div><button class="cp" data-a="ters">${g.ters ? "Eskiden yeniye" : "Yeniden eskiye"}</button></div>`;
  return h + `<div id="bliste">${podListe(l, g)}</div>`;
}
const podListe = (l, g) => l.length ? l.slice(0, g.n).map(b => satir(b)).join("") + (l.length > g.n ? '<button class="bag tek" data-a="bdaha">Daha fazla göster</button>' : "") : `<p class="not">${g.ara ? "Bu aramaya uyan bölüm yok." : "Dinlemediğin bölüm kalmadı."}</p>`;

// ---- İndirilen ----------------------------------------------------------------------------------------------------------------------------------
const mb = n => n >= 1e9 ? (n / 1e9).toFixed(1).replace(".", ",") + " GB" : Math.max(1, Math.round(n / 1e6)) + " MB";
function indirCiz() {
  indirOku(); const l = S.indir.filter(x => x.b).slice().sort((a, b) => b.z - a.z), t = l.reduce((y, x) => y + (x.durum === "tamam" ? x.boyut : 0), 0), bit = l.filter(x => x.durum === "tamam" && bitti(x.b));
  let h = `<header class="ust"><h1>İndirilen</h1></header>`;
  if (!l.length) return h + bos("İnmiş bölüm yok", "Bir bölüme dokunup “İndir”i seç. İnternet olmadan da dinlersin, mobil internetin harcanmaz.");
  h += `<p class="not">${l.filter(x => x.durum === "tamam").length} bölüm · ${t ? mb(t) : "0 MB"}${bit.length ? ` <button class="bag" data-a="bitensil">Dinlenen ${bit.length} bölümü sil</button>` : ""}</p>`;
  return h + l.map(x => satir(x.b, true)).join("");
}
let indirZ = 0;
function indirIzle() { clearTimeout(indirZ); if (document.hidden) return; if (!S.indir.some(x => /iniyor|bekliyor|hazirlaniyor/.test(x.durum))) return; indirZ = setTimeout(() => { const o = JSON.stringify(S.indir.map(x => x.durum)); indirOku(); if (o !== JSON.stringify(S.indir.map(x => x.durum))) { if (!yaziyor()) ciz(); } else altlar(); indirIzle(); }, 1500); }
function altlar() { for (const d of $$("#ekran [data-b]")) { const b = BM.get(d.dataset.b), a = $(".ba", d); if (b && a) a.textContent = bolumAlt(b); } }
function indir(b) {
  const i = inen(b.id); if (i && i.durum !== "hata") { yerel("indirSil", b.id); indirOku(); serit(i.durum === "tamam" ? "İnen dosya silindi" : "İndirmeden vazgeçildi"); ciz(); return; }
  if (i) yerel("indirSil", b.id);
  const basla = w => { yerel("indir", JSON.stringify(sirali(b)), w); indirOku(); indirIzle(); ciz(); serit(w && yerel("sayacli") ? "Wi-Fi'ye bağlanınca inecek" : "İniyor"); };
  if (K.ayar.wifi && yerel("sayacli")) pencere("mobil", `<h2>Mobil internettesin</h2><p>Bir saatlik bölüm yaklaşık 60 MB tutar.</p><button class="ana" data-a="kapat" data-w="1">Wi-Fi'yi bekle</button><button class="iki" data-a="kapat" data-w="0">Şimdi indir</button>`, w => w != null && basla(w === "1"));
  else basla(K.ayar.wifi);
}

// ---- Daha ------------------------------------------------------------------------------------------------------------------------------------------
const sec = (id, l, v) => `<select id="${id}">${l.map(x => `<option value="${x[0]}"${String(x[0]) === String(v) ? " selected" : ""}>${x[1]}</option>`).join("")}</select>`;
const anahtar = (id, ad, alt, v) => `<label class="sat"><span><b>${ad}</b>${alt ? `<small>${alt}</small>` : ""}</span><input type="checkbox" id="${id}"${v ? " checked" : ""}></label>`;
const HIZLAR = [0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.5, 1.7, 2, 2.5, 3], hizYaz = h => String(h).replace(".", ",") + "×";
const saniyeler = [5, 10, 15, 20, 30, 45, 60].map(x => [x, x + " saniye"]);
function dahaCiz() {
  const a = K.ayar, g = cozJ(yerel("gunler"), {}), gun = n => { const t = new Date(Date.now() - n * GUN); return g[t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0")] || 0; };
  let hafta = 0, ay = 0; for (let i = 0; i < 30; i++) { ay += gun(i); if (i < 7) hafta += gun(i); }
  const ar = cozJ(yerel("arac"), {}), arS = Array.isArray(ar.sec) ? ar.sec : [], izin = yerel("bildirimVar") === false;
  return `<header class="ust"><h1>Daha</h1></header>${guncelleme()}
    <div class="ist"><div><b>${sureYaz(gun(0)) || "0 dk"}</b><small>bugün</small></div><div><b>${sureYaz(hafta) || "0 dk"}</b><small>7 gün</small></div><div><b>${sureYaz(ay) || "0 dk"}</b><small>30 gün</small></div></div>
    ${baslik("Çalma")}<div class="grp">
      <label class="sat"><span><b>Hız</b><small>Bir podcast'e ayrı hız da verebilirsin</small></span>${sec("f_hiz", HIZLAR.map(h => [h, hizYaz(h)]), a.hiz)}</label>
      <label class="sat"><span><b>Geri sarma</b></span>${sec("f_geri", saniyeler, a.geri)}</label><label class="sat"><span><b>İleri sarma</b></span>${sec("f_ileri", saniyeler, a.ileri)}</label>
      ${anahtar("f_devam", "Bölüm bitince devam et", "Sıradakini, sıra boşsa aynı podcast'in sonraki bölümünü açar", a.devam)}
      ${anahtar("f_guc", "Sesi yükselt", "Kısık kaydedilmiş podcast'ler için", a.guc)}
      <label class="sat"><span><b>Kulaklık ve direksiyon düğmesi</b><small>Sonraki ve önceki tuşları</small></span>${sec("f_tus", [["sar", "Sarsın"], ["gec", "Bölüm geçsin"]], a.tus)}</label>
      <button class="sat" data-a="arac"><span><b>Arabada kendiliğinden çal</b><small>${arS.length ? e(arS.map(x => x.ad).join(", ")) + " bağlanınca" : "Bluetooth'a bağlanınca kaldığın yerden sürsün"}</small></span></button></div>
    ${baslik("Yeni bölümler ve indirme")}<div class="grp">
      ${anahtar("f_bildir", "Yeni bölüm bildirimi", izin ? "Telefonun ayarlarında bildirim kapalı" : "Birkaç saatte bir bakar", a.bildir)}
      ${izin ? '<button class="sat" data-a="bildirimac"><span><b>Bildirim iznini aç</b></span></button>' : ""}
      ${anahtar("f_wifi", "Yalnız Wi-Fi ile indir", "", a.wifi)}${anahtar("f_sil", "Dinleyince indirileni sil", "", a.sil)}</div>
    ${baslik("Görünüm")}<div class="grp">
      <label class="sat"><span><b>Renk</b></span>${sec("f_tema", [["oto", "Telefona göre"], ["acik", "Açık"], ["koyu", "Koyu"]], a.tema)}</label>
      <label class="sat"><span><b>Yazı boyu</b></span>${sec("f_yazi", [[1, "Normal"], [1.15, "Büyük"], [1.3, "Çok büyük"]], a.yazi)}</label>
      ${anahtar("f_dinlenen", "Dinlenen bölümleri göster", "", a.dinlenen)}${anahtar("f_alfabe", "Başka alfabeli podcast'leri gizle", "Keşfet listesinde Rusça, Farsça gibi", a.alfabe)}
      <button class="sat" data-a="dugme"><span><b>Ana ekrana düğme ekle</b><small>Çalan bölüm, sarma ve durdurma</small></span></button></div>
    ${baslik("Takip listesi")}<div class="grp">
      <button class="sat" data-a="adres"><span><b>Adresle podcast ekle</b><small>RSS adresi ya da Apple Podcasts bağlantısı</small></span></button>
      <button class="sat" data-a="disari"${K.takip.length ? "" : " disabled"}><span><b>Listeyi dosyaya kaydet</b><small>Başka telefona ya da uygulamaya taşımak için</small></span></button>
      <button class="sat" data-a="iceri"><span><b>Dosyadan liste al</b><small>Başka podcast uygulamasından aldığın OPML dosyası</small></span></button></div>
    <div class="dip">Podcast rehberi Apple'ın herkese açık listesidir. Bölümler podcast'lerin kendi sunucularından gelir. Takip listen ve dinlediklerin yalnızca telefonunda durur.<br><br>Sürüm ${e(yerel("surum") || "tarayıcı")} · arayüz ${ARAYUZ}${yerel("guncellemeDurumu") ? "<br>" + e(yerel("guncellemeDurumu")) : ""}<br><button class="bag" data-a="bak">Güncellemeye bak</button></div>`;
}

// ---- çizim -----------------------------------------------------------------------------------------------------------------------------------------------
const SEKMELER = [["dinle", "Dinle", dinleCiz], ["takip", "Takip", takipCiz], ["kesfet", "Keşfet", kesfetCiz], ["indir", "İndirilen", indirCiz], ["daha", "Daha", dahaCiz]];
const yaziyor = () => /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName) && document.activeElement.type !== "range" && document.activeElement.type !== "checkbox";
function ciz() {
  const g = gorunen(), m = $("#ekran"), t = m.scrollTop, od = document.activeElement && document.activeElement.id, im = od && document.activeElement.selectionStart; const yt = $(".yatay", m), yk = yt ? yt.scrollLeft : 0, ck = $(".cip.kay", m), cs = ck ? ck.scrollLeft : 0;
  m.innerHTML = g ? podCiz(g) : SEKMELER.find(x => x[0] === S.sekme)[2](); m.scrollTop = t;
  const y2 = $(".yatay", m), c2 = $(".cip.kay", m); if (y2) y2.scrollLeft = yk; if (c2) c2.scrollLeft = cs;
  if (od && m.querySelector("#" + od)) { const o = $("#" + od); o.focus(); try { o.setSelectionRange(im, im); } catch (x) { /* seçilemeyen alan */ } }
  $("#alt").innerHTML = SEKMELER.map(x => `<button data-a="sekme" data-s="${x[0]}"${S.sekme === x[0] ? ' class="sec" aria-current="page"' : ""}>${ik(x[0])}<span>${x[1]}</span></button>`).join("");
}
/** Çalan bölüm ya da durumu değişti: alt şerit, büyük ekran ve satırlardaki düğmeler. */
function calanCiz() {
  const b = simdiB(), m = $("#mini"); m.hidden = !b;
  if (b) m.innerHTML = `<i class="yol"><i></i></i><button class="mm" data-a="tam">${kp(b.kapak, b.podAd, 120)}<span><b>${e(b.ad)}</b><small></small></span></button><button class="yu" data-a="komut" data-k="geri" aria-label="${K.ayar.geri} saniye geri">${ik("sar")}</button><button class="oyn" data-a="cal" data-id="${b.id}" aria-label="${mesgul() ? "Durdur" : "Çal"}">${oynIk(b)}</button>`;
  if (b) BM.set(b.id, BM.get(b.id) || b); else if (S.tam) tamKapat();
  for (const d of $$("#ekran .oyn[data-id]")) { const x = BM.get(d.dataset.id); if (x) d.innerHTML = oynIk(x); }
  for (const d of $$("#ekran [data-b]")) d.classList.toggle("bu", d.dataset.b === S.d.id);
  if (S.tam) tamCiz(); tikla();
}
function tikla() {
  const b = simdiB(); if (!b) return; const k = simdiki(), top = S.d.sure || (b.s || 0) * 1000, y = top ? Math.min(100, 100 * k / top) : 0, m = $("#mini");
  const c = $(".yol i", m); if (c) c.style.width = y + "%"; const s = $("small", m); if (s) s.textContent = S.d.hata || (S.d.durum === "baglaniyor" ? "Bağlanıyor…" : (top ? sureYaz(Math.max(0, (top - k) / 1000)) + " kaldı" : b.podAd));
  if (S.tam) tamTikla(k, top);
}
/** Ekrandaki süre kendi sayar; ses ağ yüzünden durakladıysa sapar. Beş saniyede bir gerçek yere eşitlenir. */
function esitle() { if (S.tut != null || !caliyor()) return; const d = cozJ(yerel("durum"), {}); if (d.id === S.d.id && d.durum === S.d.durum && d.konum >= 0) S.d = { ...S.d, konum: d.konum, sure: d.sure || S.d.sure, geldi: Date.now() }; else if (d.id) durumGeldi(d); }
let vurus = 0;
setInterval(() => { if (document.hidden || !caliyor() && !S.d.uyku) return; if (++vurus % 10 === 0) esitle(); tikla(); }, 500);

// ---- büyük çalar --------------------------------------------------------------------------------------------------------------------------------------------
function tamAc() { if (!simdiB()) return; S.tam = true; pencereKapat(); $("#tam").hidden = false; $("#tam").scrollTop = 0; tamCiz(); tikla(); renkler(); }
function tamKapat() { S.tam = false; S.tut = null; $("#tam").hidden = true; $("#tam").innerHTML = ""; S.tamId = ""; renkler(); }
function tamCiz() {
  const b = simdiB(); if (!b) return; const top = (S.d.sure || (b.s || 0) * 1000) / 1000;
  if (S.acId !== b.id) { S.acId = b.id; S.ac = satirlara(yerel("aciklama", b.pod, b.id) || ""); S.konu = null; }
  if (!S.konu || S.konuSure !== top) { S.konuSure = top; S.konu = konular(duz(S.ac), top); if (S.konu.length && S.konu[0].t > 0) S.konu.unshift({ t: 0, ad: "Başlangıç" }); S.tamId = ""; }
  if (S.tamId === b.id && $("#tam .tk")) { $("#tam .tcal").innerHTML = oynIk(b); $("#tam .tcal").setAttribute("aria-label", mesgul() ? "Durdur" : "Çal"); $("#tam .thiz").textContent = hizYaz(hizi(b)); return; }
  S.tamId = b.id; const p = S.konu.length ? S.konu : [{ t: 0 }], a = K.ayar;
  $("#tam").innerHTML = `<div class="tk"><header><button class="yu" data-a="tamkapat" aria-label="Küçült">${ik("asagi")}</button><button class="tp" data-a="podgit">${e(b.podAd)}</button><button class="yu" data-a="bolum" data-id="${b.id}" aria-label="Seçenekler">${ik("uc")}</button></header>
    <div class="tkapak">${kp(b.bk || b.kapak, b.podAd, 600)}</div><h2>${e(b.ad)}</h2><p class="tkonu"${S.konu.length ? "" : " hidden"}></p>
    <div class="cubuk"><div class="par">${p.map((x, i) => `<span style="flex-grow:${Math.max(1, Math.round((i + 1 < p.length ? p[i + 1].t : Math.max(top, x.t + 1)) - x.t))}"><i></i></span>`).join("")}</div><input id="f_yer" type="range" min="0" max="${Math.max(1, Math.round(top))}" step="1" aria-label="Bölümdeki yer"></div>
    <div class="tz"><span id="t_k"></span><span id="t_d"></span><span id="t_r"></span></div>
    <div class="tb"><button data-a="komut" data-k="geri" aria-label="${a.geri} saniye geri">${ik("sar")}<small>${a.geri}</small></button><button class="tcal" data-a="cal" data-id="${b.id}" aria-label="Çal">${oynIk(b)}</button><button data-a="komut" data-k="ileri" aria-label="${a.ileri} saniye ileri">${ik("iler")}<small>${a.ileri}</small></button></div>
    <div class="ta"><button data-a="hiz"><b class="thiz">${hizYaz(hizi(b))}</b><small>Hız</small></button><button data-a="uyku">${ik("ay")}<small id="t_u">Uyku</small></button><button data-a="sira">${ik("sira")}<small>Sıra</small></button><button data-a="komut" data-k="sonraki">${ik("sonraki")}<small>Sonraki</small></button></div></div>
    ${S.konu.length ? `<div class="tn"><h3>Konular</h3>${S.konu.map((x, i) => `<button class="kn" data-a="an" data-t="${x.t}" data-i="${i}"><small>${saat(x.t)}</small><span>${e(x.ad)}</span></button>`).join("")}</div>` : ""}
    ${S.ac.length ? `<div class="tn"><h3>Bölüm notu</h3>${satirHtml(S.ac, top)}</div>` : ""}`;
}
function tamTikla(k, top) {
  const t = $("#tam"), g = $("#f_yer"); if (!g) return; if (S.konuSure !== (S.d.sure || (simdiB().s || 0) * 1000) / 1000) { tamCiz(); return tamTikla(k, top); }
  if (S.tut == null) g.value = Math.round(k / 1000); g.setAttribute("aria-valuetext", saat(k / 1000));
  const p = S.konu.length ? S.konu : [{ t: 0 }], sn = k / 1000, sp = $$(".par i", t); let su = 0;
  p.forEach((x, i) => { const s = i + 1 < p.length ? p[i + 1].t : top / 1000; if (sp[i]) sp[i].style.width = (s > x.t ? Math.max(0, Math.min(100, 100 * (sn - x.t) / (s - x.t))) : 0) + "%"; if (sn >= x.t) su = i; });
  if (S.konu.length) { $(".tkonu", t).textContent = S.konu[su].ad; $$(".kn", t).forEach((d, i) => d.classList.toggle("bu", i === su)); }
  $("#t_k").textContent = saat(sn); const h = S.d.hiz || 1; $("#t_r").textContent = top ? "−" + saat((top - k) / 1000 / h) : "";
  $("#t_d").textContent = S.d.hata || (S.d.durum === "baglaniyor" ? "Bağlanıyor…" : S.d.dosya ? "İndirilenden" : "");
  $("#t_u").textContent = S.d.uykuSon ? "Bölüm sonu" : S.d.uyku > Date.now() ? Math.ceil((S.d.uyku - Date.now()) / 60000) + " dk" : "Uyku";
}
const hizi = b => { const t = takip(b.pod); return t && t.hiz || K.ayar.hiz; };

// ---- pencereler ------------------------------------------------------------------------------------------------------------------------------------------------
function pencere(ad, h, sonra) { S.pencere = ad; S.psonra = sonra || null; const p = $("#perde"); p.hidden = false; p.innerHTML = `<div class="pencere" role="dialog" aria-modal="true">${h}</div>`; }
function pencereKapat(v) { if (!S.pencere) return; const f = S.psonra; S.pencere = ""; S.psonra = null; $("#perde").hidden = true; $("#perde").innerHTML = ""; if (f) f(v); }
function bolumAc(b) {
  BM.set(b.id, b); S.pb = b; const i = inen(b.id), bu = S.d.id === b.id && Q.liste.length, a = satirlara(yerel("aciklama", b.pod, b.id) || b.o || "");
  const kon = bitti(b) || KON[b.id] && KON[b.id][0] > 0, gec = S.sekme === "dinle" && !S.yol.length && KON[b.id] && !bitti(b);
  pencere("bolum", `<div class="pb">${kp(b.bk || b.kapak, b.podAd, 200)}<div><button class="bag" data-a="podgit" data-p="1">${e(b.podAd)}</button><h2>${e(b.ad)}</h2><small>${[tarihYaz(b.t), bolumAlt(b)].filter(Boolean).map(e).join(" · ")}</small></div></div>
    <button class="ana" data-a="pcal">${ik(bu && mesgul() ? "dur" : "cal")}${bu && mesgul() ? "Durdur" : KON[b.id] && !bitti(b) && KON[b.id][0] > 15000 ? "Kaldığın yerden çal" : "Çal"}</button>
    <div class="dort">${bu ? "" : `<button data-a="psira" data-h="1">${ik("sonraki")}<span>Sıradaki yap</span></button><button data-a="psira" data-h="0">${ik("sira")}<span>Sıraya ekle</span></button>`}
      <button data-a="pindir">${ik(i && i.durum !== "hata" ? "carpi" : "indir")}<span>${!i || i.durum === "hata" ? "İndir" : i.durum === "tamam" ? "İneni sil" : "Vazgeç"}</span></button><button data-a="pdinlendi">${ik("tik")}<span>${bitti(b) ? "Dinlenmedi yap" : "Dinlendi yap"}</span></button><button data-a="ppaylas">${ik("yukari")}<span>Paylaş</span></button>
      ${kon && !bu ? `<button data-a="pbastan">${ik("sar")}<span>Baştan çal</span></button>` : ""}${gec ? `<button data-a="pgizle">${ik("carpi")}<span>Devam et'ten çıkar</span></button>` : ""}</div>
    ${a.length ? `<div class="pn">${satirHtml(a, sureS(b))}</div>` : ""}`);
}
function siraAc() {
  const l = Q.liste, ard = K.ayar.devam ? Q.ard.slice(0, 5) : [];
  pencere("sira", `<h2>Sıra</h2>${l.length > 1 ? l.slice(1).map((b, i) => `<div class="sr"><button class="sm" data-a="srcal" data-i="${i + 1}"><b>${e(b.ad)}</b><small>${e(b.podAd)}</small></button><button class="yu" data-a="sryukari" data-i="${i + 1}" aria-label="Yukarı al"${i ? "" : " disabled"}>${ik("yukari")}</button><button class="yu" data-a="srsil" data-i="${i + 1}" aria-label="Sıradan çıkar">${ik("carpi")}</button></div>`).join("") + '<button class="iki" data-a="srbos">Sırayı boşalt</button>' : "<p>Sırada bölüm yok. Bir bölüme dokunup “Sıraya ekle”yi seç.</p>"}
    ${l.length === 1 && ard.length ? `<h3>Kendiliğinden devam</h3>${ard.map(b => `<div class="sr"><span class="sm"><b>${e(b.ad)}</b><small>${tarihYaz(b.t)}</small></span></div>`).join("")}` : ""}`);
}
function hizAc() {
  const b = simdiB(), t = b && takip(b.pod), h = b ? hizi(b) : K.ayar.hiz;
  pencere("hiz", `<h2>Çalma hızı</h2><div class="cip">${HIZLAR.map(x => `<button data-a="hizsec" data-h="${x}"${x === h ? ' class="sec" aria-pressed="true"' : ""}>${hizYaz(x)}</button>`).join("")}</div>${t ? anahtar("f_phiz", "Yalnız bu podcast için", e(t.ad), S.phiz == null ? !!t.hiz : S.phiz) : '<p>Takip ettiğin podcast\'e kendine özel hız verebilirsin.</p>'}`);
}
function uykuAc() {
  const v = S.d.uyku > Date.now() || S.d.uykuSon;
  pencere("uyku", `<h2>Uyku zamanlayıcı</h2><p>${S.d.uykuSon ? "Bu bölüm bitince susacak." : S.d.uyku > Date.now() ? Math.ceil((S.d.uyku - Date.now()) / 60000) + " dakika sonra susacak." : "Süre dolunca ses yavaşça kısılır ve durur. Kaldığın yer kaydedilir."}</p><div class="cip">${[10, 15, 20, 30, 45, 60, 90].map(x => `<button data-a="uykusec" data-d="${x}">${x} dakika</button>`).join("")}<button data-a="uykusec" data-d="-1">Bölüm bitince</button></div>${v ? '<button class="iki" data-a="uykusec" data-d="0">Zamanlayıcıyı kapat</button>' : ""}`);
}
function podMenu() {
  const p = gorunen().p, t = takip(p.id), sn = [0, 10, 15, 30, 45, 60, 90, 120, 180].map(x => [x, x ? saat(x) : "Yok"]);
  pencere("podmenu", `<h2>${e(p.ad)}</h2>${t ? `${anahtar("f_tbildir", "Yeni bölüm bildirimi", K.ayar.bildir ? "" : "Daha sayfasında bildirimler kapalı", t.bildir !== false)}${anahtar("f_tindir", "Yeni bölümleri kendiliğinden indir", K.ayar.wifi ? "Yalnız Wi-Fi'de" : "", t.indir)}
    <label class="sat"><span><b>Hız</b></span>${sec("f_thiz", [[0, "Genel (" + hizYaz(K.ayar.hiz) + ")"]].concat(HIZLAR.map(h => [h, hizYaz(h)])), t.hiz || 0)}</label>
    <label class="sat"><span><b>Baştan atla</b><small>Tanıtım ve jenerik için</small></span>${sec("f_tatla", sn, t.atla || 0)}</label><label class="sat"><span><b>Sondan atla</b></span>${sec("f_tson", sn, t.son || 0)}</label>` : "<p>Takip edersen bildirim, kendiliğinden indirme ve ayrı hız seçenekleri açılır.</p>"}
    <button class="sat" data-a="hepsidin"><span><b>Bütün bölümleri dinlendi say</b></span></button><button class="sat" data-a="podpaylas"><span><b>Podcast'i paylaş</b></span></button><button class="sat" data-a="podyeni"><span><b>Listeyi yenile</b></span></button>`);
}
function adresAc() { pencere("adres", `<h2>Adresle ekle</h2><p>Podcast'in RSS adresini ya da Apple Podcasts bağlantısını yapıştır.</p><form id="adresf"><input id="f_adres" type="url" inputmode="url" autocomplete="off" placeholder="https://" aria-label="Podcast adresi"><button class="ana">Aç</button></form>`); const f = $("#f_adres"); if (f) f.focus(); }
function aracAc() {
  const a = cozJ(yerel("arac"), {}), s = Array.isArray(a.sec) ? a.sec : [], c = Array.isArray(a.cihaz) ? a.cihaz : [], l = c.concat(s.filter(x => !c.some(y => y.a === x.a))); S.aracL = l; S.aracS = s;
  pencere("arac", `<h2>Arabada kendiliğinden çal</h2><p>Seçtiğin cihaza bağlanınca son bölüm kaldığı yerden sürer. O sırada başka bir uygulama çalıyorsa karışmaz.</p>${a.var === false ? "<p>Bu telefonda Bluetooth yok.</p>" : a.izin === false ? '<button class="ana" data-a="aracizin">Bluetooth iznini ver</button>' : (l.map((x, i) => anahtar("f_ar" + i, e(x.ad), "", s.some(y => y.a === x.a))).join("") || "<p>Telefona tanıtılmış ses cihazı yok.</p>") + (a.acik === false ? '<button class="iki" data-a="btac">Bluetooth ayarını aç</button>' : "")}`);
}
window.aracIzni = (ver, ayardan) => { if (S.pencere === "arac") aracAc(); if (!ver) serit("Bluetooth izni verilmedi", ayardan ? "Ayarı aç" : "", ayardan ? () => yerel("ayarAc", "uygulama") : null); };

let seritZ = 0;
function serit(m, dug, is) { const s = $("#serit"); s.innerHTML = `<span>${e(m)}</span>${dug ? `<button>${e(dug)}</button>` : ""}`; s.hidden = false; const d = $("button", s); if (d) d.onclick = v => { v.stopPropagation(); s.hidden = true; is(); }; clearTimeout(seritZ); seritZ = setTimeout(() => { s.hidden = true; }, dug ? 6000 : 3200); }

// ---- eylemler -----------------------------------------------------------------------------------------------------------------------------------------------------
const paylasim = b => { const it = /^i\d+$/.test(b.pod || "") ? b.pod.slice(1) : ""; return b.ad + "\n" + b.podAd + "\n" + (it ? "https://podcasts.apple.com/tr/podcast/id" + it : b.url); };
const A = {
  sekme: d => sekme(d.s), geri: () => donus(), yenile: () => hepsiniYenile(true), yenidaha: () => { S.yeniN = (S.yeniN || 25) + 25; ciz(); },
  cal: d => { const b = BM.get(d.id); if (b) cal(b); }, bolum: d => { const b = BM.get(d.id); if (b) bolumAc(b); }, komut: d => yerel("komut", d.k), tam: () => tamAc(), tamkapat: () => tamKapat(),
  an: d => { const b = S.pencere === "bolum" ? S.pb : simdiB(), t = Number(d.t) * 1000; if (!b) return; if (S.d.id === b.id && Q.liste.length) { S.d.konum = t; S.d.geldi = Date.now(); yerel("git", t); if (!mesgul()) yerel("komut", "oynat"); tikla(); } else { yerel("konumYaz", b.id, t, sureS(b) * 1000, false); konumOku(); pencereKapat(); cal(b); } },
  bag: d => { if (yerel("ac", d.u) === false) serit("Bağlantı açılamadı"); }, podl: d => podAc(PL.get(d.id)), pod: d => podAc(takip(d.id)),
  podgit: d => { const b = d.p ? S.pb : simdiB(); if (!b) return; const g = gorunen(); pencereKapat(); if (S.tam) tamKapat(); if (g && g.p.id === b.pod) return; const v = podVeri(b.pod); podAc(takip(b.pod) || { id: b.pod, it: /^i\d+$/.test(b.pod) ? b.pod.slice(1) : "", ad: b.podAd, kapak: b.kapak, feed: v && v.feed }); },
  takip: () => takipDegis(gorunen().p), podmenu: podMenu, podyeni: () => { const g = gorunen(); pencereKapat(); podYukle(g, true); }, ters: () => { const g = gorunen(); g.ters = !g.ters; ciz(); }, bdaha: () => { gorunen().n += 100; ciz(); }, acgoster: () => { const g = gorunen(); g.acik = !g.acik; ciz(); },
  tur: d => { S.tur = d.t; ciz(); }, listeyeni: () => { delete S.liste[S.tur]; ciz(); }, arasil: () => { S.araM = null; S.ara = ""; S.sonuc = null; S.araNo = (S.araNo || 0) + 1; ciz(); }, eskiara: d => araYap(d.m), yeniara: () => araYap(S.ara), arageldi: () => { K.ara = []; kaydet(); ciz(); },
  kapat: d => pencereKapat(d.w), pcal: () => { const b = S.pb; pencereKapat(); cal(b); }, psira: d => { const b = S.pb; pencereKapat(); siraya(b, d.h === "1"); }, pindir: () => { const b = S.pb; pencereKapat(); indir(b); },
  pdinlendi: () => { const b = S.pb, v = bitti(b), s = sureS(b) * 1000; pencereKapat(); if (!v && S.d.id === b.id && Q.liste.length && mesgul()) yerel("komut", "duraklat"); yerel("konumYaz", b.id, v ? 0 : s, s, !v); konumOku(); durumAl(); ciz(); serit(v ? "Dinlenmedi olarak işaretlendi" : "Dinlendi olarak işaretlendi"); },
  pbastan: () => { const b = S.pb; yerel("konumYaz", b.id, 0, sureS(b) * 1000, false); konumOku(); pencereKapat(); cal(b); }, pgizle: () => { yerel("gecmisSil", S.pb.id); pencereKapat(); ciz(); }, ppaylas: () => yerel("paylas", paylasim(S.pb)),
  sira: siraAc, srcal: d => { const b = Q.liste[d.i]; Q.liste.splice(d.i, 1); pencereKapat(); cal(b); }, srsil: d => { Q.liste.splice(d.i, 1); siraYaz(); siraAc(); ciz(); }, sryukari: d => { const i = Number(d.i), b = Q.liste.splice(i, 1)[0]; Q.liste.splice(i - 1, 0, b); siraYaz(); siraAc(); ciz(); }, srbos: () => { Q.liste.length = 1; siraYaz(); siraAc(); ciz(); },
  hiz: () => { S.phiz = null; hizAc(); }, hizsec: d => { const h = Number(d.h), b = simdiB(), t = b && takip(b.pod), f = $("#f_phiz"); if (t && f && f.checked) t.hiz = h; else { if (t) delete t.hiz; K.ayar.hiz = h; } S.phiz = f ? f.checked : null; S.d.hiz = h; kaydet(); calmaYolla(); hizAc(); if (S.tam) tamCiz(); },
  uyku: uykuAc, uykusec: d => { const n = Number(d.d); if (n && !mesgul()) { serit("Önce bir bölüm çal"); pencereKapat(); return; } yerel("uyku", n); pencereKapat(); serit(!n ? "Zamanlayıcı kapandı" : n < 0 ? "Bu bölüm bitince susacak" : n + " dakika sonra susacak"); },
  bitensil: () => { S.indir.filter(x => x.durum === "tamam" && bitti(x.b)).forEach(x => yerel("indirSil", x.id)); ciz(); }, adres: adresAc, arac: aracAc, aracizin: () => yerel("aracIzin"), btac: () => yerel("ayarAc", "bluetooth"),
  bildirimac: () => yerel("ayarAc", "bildirim"), dugme: () => { if (yerel("dugmeEkle") !== true) serit("Telefonun bunu desteklemiyor. Ana ekrana basılı tutup araçlardan Tatlı Podcast'i seç."); },
  disari: () => serit(yerel("disari", "tatli-podcast-listem.opml", opmlYaz(K.takip)) ? "İndirilenler klasörüne kaydedildi" : "Kaydedilemedi"), iceri: () => yerel("dosyaSec"),
  hepsidin: () => { const p = gorunen().p, v = podVeri(p.id), eski = K.eski[p.id]; if (!v || !v.bolum.length) return; const yarim = v.bolum.filter(b => KON[b.id] && KON[b.id][2] !== 1).map(b => [b.id].concat(KON[b.id]));
    for (const y of yarim) yerel("konumYaz", y[0], y[2], y[2], true); konumOku(); K.eski[p.id] = Math.max.apply(null, v.bolum.map(b => b.t)); kaydet(); pencereKapat(); ciz(); serit("Hepsi dinlendi sayıldı", "Geri al", () => { if (eski) K.eski[p.id] = eski; else delete K.eski[p.id]; for (const y of yarim) yerel("konumYaz", y[0], y[1], y[2], false); konumOku(); kaydet(); ciz(); }); },
  podpaylas: () => { const p = gorunen().p; yerel("paylas", p.ad + "\n" + (/^i\d+$/.test(p.id) ? "https://podcasts.apple.com/tr/podcast/id" + p.id.slice(1) : p.feed)); },
  bak: () => { yerel("guncellemeBak"); serit("Bakılıyor…"); setTimeout(() => { if (S.sekme === "daha" && !S.pencere) ciz(); }, 4000); }, yukle: () => { yazSimdi(); yerel("yenidenYukle"); }, apkkur: () => { if (yerel("apkKur") === false) serit("Kurulum açılamadı"); }
};
document.addEventListener("click", v => {
  if (v.target.id === "perde") { pencereKapat(); return; }
  const d = v.target.closest("[data-a]"); if (!d || d.disabled) return; const f = A[d.dataset.a]; if (f) f(d.dataset);
});
document.addEventListener("submit", v => {
  v.preventDefault(); if (v.target.id === "araf") { const f = $("#f_ara"); f.blur(); araYap(f.value); }
  if (v.target.id === "adresf") { const u = baglantiCoz($("#f_adres").value); if (!u) { serit("Bu bir internet adresine benzemiyor"); return; } pencereKapat(); podAc({ ...u, ad: u.feed || "Podcast" }); }
});
document.addEventListener("input", v => {
  const t = v.target;
  if (t.id === "f_yer") { S.tut = Number(t.value) * 1000; tikla(); }
  if (t.id === "f_ara") S.araM = t.value;
  if (t.id === "f_bolum") { const g = gorunen(); g.ara = t.value; g.n = 50; clearTimeout(S.araZ); S.araZ = setTimeout(() => { if (gorunen() === g) ciz(); }, 200); }
});
const AYARLAR = { f_hiz: ["hiz", Number], f_geri: ["geri", Number], f_ileri: ["ileri", Number], f_tus: ["tus", String], f_tema: ["tema", String], f_yazi: ["yazi", Number], f_devam: ["devam"], f_guc: ["guc"], f_bildir: ["bildir"], f_wifi: ["wifi"], f_sil: ["sil"], f_dinlenen: ["dinlenen"], f_alfabe: ["alfabe"] };
document.addEventListener("change", v => {
  const t = v.target, a = AYARLAR[t.id];
  if (t.id === "f_yer") { const k = Number(t.value) * 1000; S.tut = null; S.d.konum = k; S.d.geldi = Date.now(); yerel("git", k); tikla(); return; }
  if (a) { K.ayar[a[0]] = a[1] ? a[1](t.value) : t.checked; kaydet(); if (/^f_(tema|yazi)$/.test(t.id)) tema(); else if (/^f_(bildir|wifi)$/.test(t.id)) { takipYolla(); if (t.id === "f_bildir" && t.checked) yerel("bildirimIzni"); } else { calmaYolla(); S.tamId = ""; calanCiz(); } return; }
  if (/^f_t(bildir|indir|hiz|atla|son)$/.test(t.id)) { const x = takip(gorunen().p.id), n = t.id.slice(3); if (!x) return; if (t.type === "checkbox") x[n] = t.checked; else if (Number(t.value)) x[n] = Number(t.value); else delete x[n]; kaydet(); takipYolla(); calmaYolla(); return; }
  if (t.id === "f_phiz") S.phiz = t.checked;
  if (/^f_ar\d+$/.test(t.id)) { const x = S.aracL[Number(t.id.slice(4))]; S.aracS = S.aracS.filter(y => y.a !== x.a); if (t.checked) S.aracS.push({ a: x.a, ad: x.ad }); if (yerel("aracKaydet", JSON.stringify({ sec: S.aracS })) !== true) serit("Kaydedilemedi"); ciz(); }
});

// ---- dışarıdan gelenler ------------------------------------------------------------------------------------------------------------------------------------------------
window.niyetGeldi = () => {
  const n = cozJ(yerel("niyetAl"), null); if (!n) return;
  if (n.bolum) { const b = cozJ(n.bolum, null); if (!b || !/^[0-9a-f]{4,40}$/.test(b.id) || !/^https?:\/\//.test(b.url) || !/^[ir][0-9a-f]{1,24}$/.test(b.pod)) return; const t = takip(b.pod); pencereKapat(); if (S.tam) tamKapat(); if (t) podAc(t); bolumAc(b); return; }
  const u = baglantiCoz(n.metin); if (u) podAc({ ...u, ad: u.feed || "Podcast" }); else serit("Paylaşılan yazıda podcast bağlantısı yok");
};
window.dosyaGeldi = m => {
  if (m == null) { serit("Dosya okunamadı"); return; } const l = opmlOku(m).filter(x => !K.takip.some(t => t.feed === x.feed)); if (!l.length) { serit("Dosyada eklenecek yeni podcast yok"); return; }
  for (const x of l) { const id = yerel("kimlik", x.feed); if (id && !takip(id)) K.takip.push({ id, ad: x.ad, yazar: "", feed: x.feed, kapak: "", z: Date.now() }); }
  takipBitti(); serit(l.length + " podcast eklendi, bölümleri geliyor"); hepsiniYenile(true); sekme("takip");
};
window.guncellemeHazir = () => { S.yeniArayuz = true; if (!S.pencere && !yaziyor()) ciz(); };
window.apkHazir = window.guncellemeHazir;
window.ondeGeldi = () => { konumOku(); kuyrukOku(); indirOku(); durumAl(); calanCiz(); if (!yaziyor() && !S.pencere) ciz(); indirIzle(); hepsiniYenile(); };
document.addEventListener("visibilitychange", () => { if (document.hidden) yazSimdi(); });

// ---- tema ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
const gece = window.matchMedia("(prefers-color-scheme: dark)");
const koyuMu = () => K.ayar.tema === "koyu" || K.ayar.tema === "oto" && gece.matches;
function renkler() { const k = koyuMu(); if (S.tam) yerel("renk", 0x351A32, false); else yerel("renk", k ? 0x1A1119 : 0xF4EEF3, !k); }
function tema() { document.documentElement.dataset.tema = koyuMu() ? "koyu" : "acik"; document.documentElement.style.fontSize = 16 * K.ayar.yazi + "px"; renkler(); }
gece.addEventListener("change", tema);

tema(); konumOku(); kuyrukOku(); indirOku(); takipYolla(); calmaYolla(); S.d = { ...cozJ(yerel("durum"), {}), geldi: Date.now() }; if (!K.takip.length && !Q.liste.length) S.sekme = "kesfet";
ciz(); calanCiz(); indirIzle(); window.niyetGeldi(); hepsiniYenile();
