"use strict";
/* Tatlı Podcast — arayüz 11: günlük dinleme hedefi, adlı bölüm listeleri, dinleme defteri (yıldız ve izlenim). uyg.js'ten çağrılır. */

const YENILIK11 = ["Kendine günlük dinleme hedefi koy: Daha › Dinleme süren. Hedefini kaç gün üst üste tuttuğun da yazar.", "Bölümlerden kendi listelerini yap (Yol, Spor, Uyku öncesi). Bölüme dokun, “Listeye ekle”yi seç; listeyi tek dokunuşla çal.", "Dinlediğin bölüme yıldız ver, aklında kalanı yaz. Hepsi Daha › Dinleme defteri sayfasında, arayıp paylaşabilirsin."];
const LISTE_EN = 50, LISTE_BOLUM = 200, DEFTER_EN = 1000, HEDEFLER = [10, 15, 20, 30, 45, 60, 90, 120];
/** Kayıttaki yeni alanlar: türü yanlış olan atılır. Hem açılışta hem yedekten dönerken kullanılır. */
const hedefTemiz = v => HEDEFLER.includes(Number(v)) ? Number(v) : 0;
function listeTemiz(l) {
  const v = new Set(); return (Array.isArray(l) ? l : []).filter(x => x && typeof x === "object" && typeof x.id === "string" && /^[a-z0-9]{1,24}$/.test(x.id) && String(x.ad || "").trim() && !v.has(x.id) && v.add(x.id))
    .map(x => { const g = new Set(); return { id: x.id, ad: String(x.ad).trim().slice(0, 40), l: (Array.isArray(x.l) ? x.l : []).filter(b => bolumGecerli(b) && !g.has(b.id) && g.add(b.id)).map(bolumDuz).slice(0, LISTE_BOLUM) }; }).slice(0, LISTE_EN);
}
function defterTemiz(l) {
  const v = new Set(); return (Array.isArray(l) ? l : []).filter(x => x && typeof x === "object" && bolumGecerli(x.b) && !v.has(x.b.id) && v.add(x.b.id)).map(x => ({ b: bolumDuz(x.b), y: Math.max(0, Math.min(5, Math.round(Number(x.y)) || 0)), n: String(x.n || "").slice(0, 1000), z: Number(x.z) || 0, ...(Number(x.d) > 0 ? { d: Number(x.d) } : {}) })).filter(x => x.y || x.n).slice(0, DEFTER_EN);
}
/** Yedekteki listeler ve defter telefondakilere eklenir; telefondaki yazı silinmez. */
function ek5Yukle(k) {
  if (!K.hedef) K.hedef = hedefTemiz(k.hedef);
  for (const x of listeTemiz(k.listeler)) { const s = K.listeler.find(y => y.id === x.id || sade(y.ad) === sade(x.ad)); if (!s) { if (K.listeler.length < LISTE_EN) K.listeler.push(x); continue; } const v = new Set(s.l.map(b => b.id)); s.l = s.l.concat(x.l.filter(b => !v.has(b.id))).slice(0, LISTE_BOLUM); }
  for (const x of defterTemiz(k.defter)) { const i = K.defter.findIndex(y => y.b.id === x.b.id); if (i < 0) K.defter.push(x); else if ((x.d || x.z) > (K.defter[i].d || K.defter[i].z)) K.defter[i] = x; }
  K.defter.sort((a, b) => b.z - a.z); K.defter = K.defter.slice(0, DEFTER_EN);
}

// ---- günlük hedef ------------------------------------------------------------------------------------------------------
/** Hedefi tutan günler: bugünkü süre, üst üste gün (bugün dolmadıysa dünden sayılır) ve son 30 günde kaç gün. */
function hedefDurum(s) {
  const h = K.hedef * 60, tam = n => (s[gunAd(gunOnce(n))] || 0) >= h, bugun = s[gunAd(gunOnce(0))] || 0; let seri = 0, ay = 0;
  for (let n = tam(0) ? 0 : 1; n < 3650 && tam(n); n++) seri++;
  for (let n = 0; n < 30; n++) if (tam(n)) ay++;
  return { bugun, seri, ay, kalan: Math.max(0, h - bugun), oran: h ? Math.min(100, Math.round(100 * bugun / h)) : 0 };
}
function hedefCiz(s) {
  if (!K.hedef) return `<div class="grp"><button class="sat" data-a="hedef"><span><b>Günlük hedef koy</b><small>Günde kaç dakika dinlemek istersin?</small></span></button></div>`;
  const d = hedefDurum(s);
  return `<button class="hdf" data-a="hedef" aria-label="Günlük hedefi değiştir"><span><b>${d.kalan ? `Hedefe ${Math.ceil(d.kalan / 60)} dk kaldı` : "Bugünkü hedefin tamam"}</b><small>${Math.floor(d.bugun / 60)} / ${K.hedef} dk</small></span>
    <span class="hdc"><i style="width:${d.oran}%"></i></span><small>${[d.seri > 1 ? d.seri + " gündür üst üste tutuyorsun" : "", `son 30 günün ${d.ay} gününde tuttun`].filter(Boolean).join(", ")}</small></button>`;
}
const hedefAc = () => pencere("hedef", `<h2>Günlük hedef</h2><p>Bugün bu kadar dinleyince hedefin dolar. Bildirim gelmez, yalnız “Dinleme süren” sayfasında görünür.</p><div class="cip">${HEDEFLER.map(n => `<button data-a="hedefsec" data-n="${n}" class="${K.hedef === n ? "sec" : ""}">${n} dk</button>`).join("")}</div>${K.hedef ? '<button class="iki" data-a="hedefsec" data-n="0">Hedefi kaldır</button>' : ""}`);
function hedefSec(n) { const eski = K.hedef; K.hedef = hedefTemiz(n); kaydet(); pencereKapat(); ciz(); serit(K.hedef ? "Hedefin günde " + K.hedef + " dakika" : "Hedef kaldırıldı", eski && eski !== K.hedef ? "Geri al" : "", () => { K.hedef = eski; kaydet(); ciz(); }); }

// ---- listeler ------------------------------------------------------------------------------------------------------------
const listeBul = id => K.listeler.find(x => x.id === id), listeSure = l => l.reduce((t, b) => t + (bitti(b) ? 0 : Math.max(0, sureS(b) - konumMs(b) / 1000)), 0);
const listeAlt = x => x.l.length ? x.l.length + " bölüm" + (listeSure(x.l) >= 60 ? " · " + sureYaz(listeSure(x.l)) + " kaldı" : x.l.every(bitti) ? " · hepsi dinlendi" : "") : "Boş";
function listelerCiz() {
  let h = sayfaBas("Listelerim"); if (!K.listeler.length) return h + bos("Henüz listen yok", "Bölümleri dilediğin sırayla bir araya getir: Yol, Spor, Uyku öncesi. Podcast'leri takip etmen gerekmez.", '<button class="ana" data-a="lsyeni">Liste yap</button>');
  return h + K.listeler.map(x => `<div class="sr"><button class="sm" data-a="lsac" data-id="${x.id}"><b>${e(x.ad)}</b><small>${listeAlt(x)}</small></button><button class="oyn" data-a="lscal" data-id="${x.id}" aria-label="${e(x.ad)} listesini çal"${x.l.length ? "" : " disabled"}>${ik("cal")}</button></div>`).join("") + '<button class="iki tekd" data-a="lsyeni">Yeni liste</button>';
}
function listeCiz(g) {
  const x = listeBul(g.id); if (!x) return sayfaBas("Liste") + bos("Bu liste silinmiş", "");
  let h = sayfaBas(e(x.ad), `<button class="yu" data-a="lsduz" aria-label="Listeyi düzenle">${ik("daha")}</button>`); if (!x.l.length) return h + bos("Liste boş", "Bir bölüme dokun, “Listeye ekle”yi seç.", '<button class="ana" data-a="sekme" data-s="kesfet">Podcast bul</button>');
  h += `<p class="not">${listeAlt(x)}</p><div class="dort"><button data-a="lscal" data-id="${x.id}">${ik("cal")}<span>Listeyi çal</span></button><button data-a="lssira" data-id="${x.id}">${ik("sira")}<span>Sıraya ekle</span></button></div>`;
  return h + x.l.map((b, i) => { BM.set(b.id, b); return `<div class="sr${bitti(b) ? " eski" : ""}"><button class="sm" data-a="bolum" data-id="${b.id}"><b>${e(b.ad)}</b><small>${[e(b.podAd), e(bolumAlt(b))].filter(Boolean).join(" · ")}</small></button><button class="yu" data-a="lsyuk" data-i="${i}" data-n="-1" aria-label="Yukarı al"${i ? "" : " disabled"}>${ik("yukari")}</button><button class="yu sra" data-a="lsyuk" data-i="${i}" data-n="1" aria-label="Aşağı al"${i + 1 < x.l.length ? "" : " disabled"}>${ik("yukari")}</button><button class="yu" data-a="lscik" data-i="${i}" aria-label="Listeden çıkar">${ik("carpi")}</button></div>`; }).join("");
}
/** Dinlenmemiş bölümlerden başlar; hepsi dinlendiyse baştan. Çalan bölümün arkasındaki sıra silinmez, liste önüne girer. */
function listeCal(id) {
  const x = listeBul(id); if (!x || !x.l.length) return; const l = x.l.filter(b => !bitti(b)), c = l.length ? l : x.l; pencereKapat();
  if (S.d.id !== c[0].id || !Q.liste.length || !mesgul()) cal(c[0]);
  kuyrukOku(); const v = new Set(c.map(b => b.id)); if (Q.liste.length) { Q.liste = [Q.liste[0]].concat(c.slice(1).map(sirali), Q.liste.slice(1).filter(b => !v.has(b.id))).slice(0, 200); siraYaz(); } ciz(); serit(x.ad + " çalıyor");
}
const listeAdSor = (x, b) => { S.lsB = b || null; S.lsE = x ? x.id : ""; pencere("lsad", `<h2>${x ? "Listeyi düzenle" : "Yeni liste"}</h2><input id="f_lsad" class="yz" maxlength="40" autocomplete="off" placeholder="Yol, Spor, Uyku öncesi…" aria-label="Liste adı" value="${x ? e(x.ad) : ""}"><button class="ana" data-a="lskay">Kaydet</button>${x ? `${x.l.some(bitti) ? '<button class="iki" data-a="lstemiz">Dinlediklerimi çıkar</button>' : ""}<button class="iki" data-a="lssil">Listeyi sil</button>` : ""}`); if (!x) $("#f_lsad").focus(); };
function listeKaydet() {
  const ad = $("#f_lsad").value.replace(/\s+/g, " ").trim().slice(0, 40), x = listeBul(S.lsE), b = S.lsB; if (!ad) { serit("Listeye bir ad yaz"); return; }
  if (K.listeler.some(y => y !== x && sade(y.ad) === sade(ad))) { serit("Bu adda bir liste zaten var"); return; } if (!x && K.listeler.length >= LISTE_EN) { serit("En çok " + LISTE_EN + " liste olabilir"); return; }
  if (x) x.ad = ad; else K.listeler.push({ id: Date.now().toString(36), ad, l: b ? [bolumDuz(b)] : [] }); kaydet(); pencereKapat(); ciz(); serit(x ? "Liste kaydedildi" : b ? ad + " listesine eklendi" : ad + " listesi hazır");
}
function listeyeAc(b) {
  S.lsB = b; if (!K.listeler.length) { listeAdSor(null, b); return; }
  pencere("lsekle", `<h2>Hangi listeye?</h2>${K.listeler.map(x => { const v = x.l.some(y => y.id === b.id); return `<button class="sat" data-a="lskoy" data-id="${x.id}"${v ? ' aria-pressed="true"' : ""}><span><b>${e(x.ad)}</b><small>${v ? "Bu bölüm listede, çıkarmak için dokun" : listeAlt(x)}</small></span>${v ? `<i class="lst">${ik("tik")}</i>` : ""}</button>`; }).join("")}<button class="iki" data-a="lsyeni" data-b="1">Yeni liste</button>`);
}
/** Listeyi değiştirir, eski sırayı "Geri al"a verir. */
function listeDegis(x, f, m) { const eski = x.l.slice(); f(); kaydet(); ciz(); serit(m, "Geri al", () => { x.l = eski; kaydet(); ciz(); }); }
function listeKoy(id) {
  const x = listeBul(id), b = S.lsB; if (!x || !b) return; pencereKapat(); const i = x.l.findIndex(y => y.id === b.id);
  if (i < 0 && x.l.length >= LISTE_BOLUM) { serit("Bu liste dolu"); return; } listeDegis(x, () => { if (i >= 0) x.l.splice(i, 1); else x.l.push(bolumDuz(b)); }, x.ad + (i >= 0 ? " listesinden çıktı" : " listesine eklendi"));
}

// ---- dinleme defteri ----------------------------------------------------------------------------------------------------------
const defterBul = id => K.defter.find(x => x.b.id === id);
const yildizYaz = y => y ? `<i class="yld" role="img" aria-label="${y} yıldız">${"★".repeat(y)}<s>${"★".repeat(5 - y)}</s></i>` : "";
function defterCiz(g) {
  let h = sayfaBas("Dinleme defteri", K.defter.length ? `<button class="yu" data-a="dfpay" aria-label="Görünenleri paylaş">${ik("yukari")}</button>` : "");
  if (!K.defter.length) return h + bos("Defterin boş", "Bir bölüme dokunup “Deftere yaz”ı seç: yıldız ver, aklında kalanı yaz. Yalnız telefonunda durur.", '<button class="ana" data-a="gecmis">Dinlediklerime bak</button>');
  const l = defterSuz(g), n = K.defter.filter(x => x.y >= 4).length; if (K.defter.length > 5) h += araKutu("f_sayfa", "Bölüm, podcast ya da yazdığını ara", g.ara);
  if (n && n < K.defter.length) h += `<div class="cip"><button data-a="dfsuz" data-n="" class="${g.iyi ? "" : "sec"}">Hepsi ${K.defter.length}</button><button data-a="dfsuz" data-n="1" class="${g.iyi ? "sec" : ""}">4 yıldız ve üstü ${n}</button></div>`;
  if (!l.length) return h + '<p class="not">Bu aramaya uyan bir şey yok.</p>';
  return h + l.map(x => { BM.set(x.b.id, x.b); return `<button class="dfs" data-a="dfac" data-id="${x.b.id}"><small>${e(x.b.podAd)} · ${tarihYaz(x.z)}</small><b>${e(x.b.ad)}</b>${yildizYaz(x.y)}${x.n ? `<span>${e(x.n)}</span>` : ""}</button>`; }).join("");
}
const defterSuz = g => K.defter.filter(x => (!g.iyi || x.y >= 4) && (K.defter.length < 6 || uyarMi(g.ara, x.n, x.b.ad, x.b.podAd)));
function defterAc(b) {
  const x = defterBul(b.id) || { y: 0, n: "" }; S.dfB = b; S.dfY = x.y;
  pencere("defter", `<h2>${e(b.ad)}</h2><p>${e(b.podAd)}</p><div class="yls" role="group" aria-label="Yıldız">${yildizDug()}</div><textarea id="f_not" rows="4" maxlength="1000" placeholder="Aklında ne kaldı? (istersen)" aria-label="İzlenim">${e(x.n)}</textarea><button class="ana" data-a="dfkay">Kaydet</button>
    ${defterBul(b.id) ? `<div class="dort"><button data-a="cal" data-id="${b.id}">${ik("cal")}<span>Bölümü çal</span></button><button data-a="dfpay" data-b="1">${ik("yukari")}<span>Paylaş</span></button><button data-a="dfsil">${ik("carpi")}<span>Defterden sil</span></button></div>` : ""}`); BM.set(b.id, b);
}
const yildizDug = () => [1, 2, 3, 4, 5].map(n => `<button data-a="dfyil" data-n="${n}" class="${n <= S.dfY ? "sec" : ""}" aria-label="${n} yıldız" aria-pressed="${n === S.dfY}">★</button>`).join("");
function defterKaydet() {
  const n = $("#f_not").value.trim().slice(0, 1000), b = S.dfB; if (!n && !S.dfY) { serit("Yıldız ver ya da bir şey yaz"); return; }
  const x = defterBul(b.id); if (x) { x.y = S.dfY; x.n = n; x.d = Date.now(); } else K.defter = [{ b: bolumDuz(b), y: S.dfY, n, z: Date.now() }].concat(K.defter).slice(0, DEFTER_EN); kaydet(); pencereKapat(); ciz(); serit("Deftere yazıldı");
}
const defterMetin = l => l.map(x => x.b.podAd + "\n" + x.b.ad + (x.y ? "\n" + "★".repeat(x.y) + "☆".repeat(5 - x.y) : "") + (x.n ? "\n" + x.n : "")).join("\n\n");

const daha5 = () => `<button class="sat" data-a="listeler"><span><b>Listelerim</b><small>${K.listeler.length ? K.listeler.length + " liste" : "Bölümleri kendi sıranla bir araya getir"}</small></span></button><button class="sat" data-a="defter"><span><b>Dinleme defteri</b><small>${K.defter.length ? K.defter.length + " bölüme yazdın" : "Bölümlere yıldız ver, aklında kalanı yaz"}</small></span></button>`;
const EK5 = {
  hedef: hedefAc, hedefsec: d => hedefSec(d.n), listeler: () => git({ tur: "listeler" }), lsac: d => git({ tur: "liste", id: d.id }), lscal: d => listeCal(d.id), lssira: d => { const x = listeBul(d.id); if (x) topluSira(x.l.filter(b => !bitti(b))); },
  lsyeni: d => listeAdSor(null, d.b ? S.lsB : null), lsduz: () => listeAdSor(listeBul(gorunen().id)), lskay: listeKaydet, lskoy: d => listeKoy(d.id), plisteye: () => listeyeAc(S.pb),
  lsyuk: d => { const x = listeBul(gorunen().id), i = Number(d.i), j = i + Number(d.n); if (!x || !x.l[j]) return; const b = x.l[i]; x.l[i] = x.l[j]; x.l[j] = b; kaydet(); ciz(); }, lscik: d => { const x = listeBul(gorunen().id); listeDegis(x, () => x.l.splice(Number(d.i), 1), "Listeden çıktı"); },
  lstemiz: () => { const x = listeBul(S.lsE); pencereKapat(); listeDegis(x, () => { x.l = x.l.filter(b => !bitti(b)); }, "Dinlediklerin listeden çıktı"); },
  lssil: () => { const i = K.listeler.findIndex(x => x.id === S.lsE), x = K.listeler.splice(i, 1)[0]; kaydet(); pencereKapat(); if (gorunen() && gorunen().tur === "liste") donus(); else ciz(); serit(x.ad + " listesi silindi", "Geri al", () => { K.listeler.splice(i, 0, x); kaydet(); ciz(); }); },
  defter: () => git({ tur: "defter", ara: "" }), dfac: d => { const x = defterBul(d.id); if (x) defterAc(x.b); }, pdefter: () => defterAc(S.pb), dfkay: defterKaydet, dfsuz: d => { gorunen().iyi = d.n === "1"; ciz(); },
  dfyil: d => { const n = Number(d.n); S.dfY = S.dfY === n ? 0 : n; $(".yls").innerHTML = yildizDug(); }, dfpay: d => { const l = d.b ? [defterBul(S.dfB.id)].filter(Boolean) : defterSuz(gorunen()); if (l.length) yerel("paylas", defterMetin(l)); },
  dfsil: () => { const i = K.defter.findIndex(x => x.b.id === S.dfB.id), x = K.defter.splice(i, 1)[0]; kaydet(); pencereKapat(); ciz(); serit("Defterden silindi", "Geri al", () => { K.defter.splice(i, 0, x); kaydet(); ciz(); }); }
};
/** Takip olmasa da listesi, defteri ya da kaydı olan yedek alabilir. */
const yedekVar = () => !!(K.takip.length || K.kayitli.length || K.im.length || K.listeler.length || K.defter.length);
document.addEventListener("keydown", v => { if (v.key === "Enter" && v.target.id === "f_lsad") { v.preventDefault(); listeKaydet(); } });
