"use strict";
/* Zil takımı: tek melodiden arama, bildirim ve alarm sesi; duruma göre (ev, iş, tatil) toplu değiştirme. Yeni köprü yöntemi istemez.
   Üç parça tek seste yan yana hazırlanır (hamAc bir kez), sonra sırayla üç dosyaya yazılır (zilYaz). K.takim: [{id, ad, z, u: {zil, bildirim, alarm: {uri, ad}}}].
   K.takimEski: ilk takımdan önceki telefon sesleri. */
Object.assign(IK, { takim: "M12 2 1 8l11 6 11-6zM3.500 12.500 1 14l11 6 11-6-2.500-1.500L12 17z" });
const TAK_TUR = ["zil", "bildirim", "alarm"], TAK_AD = { zil: "Arama", bildirim: "Bildirim", alarm: "Alarm" }, TAK_NOT = { zil: "Melodi, 12 saniyeden uzun", bildirim: "Melodinin ilk notaları", alarm: "Aynı melodi, daha hızlı" }, EN_TAKIM = 20;
function takDuzelt() {
  const nes = v => v && typeof v === "object" && !Array.isArray(v), u = (v, bic) => { const o = {}; if (nes(v)) for (const t of TAK_TUR) { const r = bic(v[t]); if (r) o[t] = r; } return o; };
  K.takim = (Array.isArray(K.takim) ? K.takim : []).filter(nes).map((x, i) => ({ id: String(x.id || "t" + i), ad: String(x.ad || "Takım").slice(0, 40), z: Number(x.z) || 0, u: u(x.u, q => nes(q) && typeof q.uri === "string" && q.uri ? { uri: q.uri, ad: String(q.ad || "") } : null) })).filter(x => Object.keys(x.u).length).slice(0, EN_TAKIM);
  K.takimKoy = nes(K.takimKoy) ? u(K.takimKoy, q => typeof q === "string" ? q : null) : {};   // takımların telefona en son koyduğu sesler: takım silinse de "önceki ses" sanılmaz
  K.takimEski = nes(K.takimEski) ? u(K.takimEski, q => typeof q === "string" && q.indexOf("content:") === 0 ? q : null) : {};
}
const uriNo = u => String(u || "").split("?")[0].split("/").pop();
/** Zilin dosyası duruyor mu? Telefon en çok 200 zil saydığı için liste doluysa var sayılır. */
const zilVar = (l, uri) => l.length >= 200 || l.some(x => x.uri === uri);
const suAn = () => { const o = {}; for (const t of TAK_TUR) { const v = String(yerel("simdiki", t) || ""); if (v.indexOf("content:") === 0) o[t] = v; } return o; };

// ---- melodiden üç parça ------------------------------------------------------------------------------------------------------
/** "e:elise" hazır ezgi, "b:<id>" bestem, "p" açık ses. */
function takKaynak(k) { if (k === "p") return P ? { ad: P.ad, acik: true } : null; if (k[0] === "b") { const x = K.bes.find(q => "b:" + q.id === k); return x ? { ad: x.ad, vur: .3, n: x.n } : null; } const e = EZGI[k.slice(2)]; return e ? { ad: e.ad, vur: e.vur, n: e.n, kisa: kisaMi(k.slice(2)) } : null; }
/** Bir türün ezgisi: {vur, n}. */
function takEzgi(e, tur) {
  const l = e.n.trim().split(/\s+/), uz = x => { const u = x.split(":")[1]; return (u ? Number(u) : 1) * e.vur; };
  if (tur === "bildirim") { if (e.kisa) return { vur: e.vur, n: e.n }; const y = []; let t = 0; for (const x of l) { const nota = y.filter(q => q[0] !== "-").length; if (nota > 1 && t + uz(x) > 1.3) break; y.push(x); t += uz(x); } while (y.length && y[y.length - 1][0] === "-") y.pop(); return { vur: e.vur, n: y.join(" ") }; }
  const vur = tur === "alarm" ? e.vur / 1.2 : e.vur, ara = Math.max(1, Math.round((e.kisa ? 1 : .5) / vur)), bir = l.reduce((a, x) => a + uz(x), 0) * vur / e.vur + ara * vur, n = Math.max(1, Math.min(16, Math.ceil(12 / bir))); return { vur, n: Array.from({ length: n }, () => e.n.trim()).join(` -:${ara} `) };
}
const takSes = (e, tur) => melodiYap(takEzgi(e, tur), K.mel.c, 1);
/** Açık sesin seçiminden her türün aralığı. */
function takAralik(tur) { const uz = P.son - P.bas, en = tur === "bildirim" ? 2500 : 30000; return [P.bas, P.bas + Math.min(uz, en)]; }
/** Üç parçayı aralarında yarım saniyelik sessizlikle birleştirir: {ses, ar: {tur: [bas, son]}} (ms). */
function takBirles(e, turler) { const y = turler.map(t => takSes(e, t)), ara = MHZ / 2, ses = new Int16Array(y.reduce((a, x) => a + x.length + ara, 0)), ar = {}; let i = 0; y.forEach((x, k) => { ses.set(x, i); ar[turler[k]] = [Math.floor(i / MHZ * 1000), Math.floor((i + x.length) / MHZ * 1000)]; i += x.length + ara; }); return { ses, ar }; }

function takBak() { if (!S.tk) S.tk = { k: "e:damla", ad: "", t: TAK_TUR.slice() }; if (!takKaynak(S.tk.k)) S.tk.k = "e:damla"; return S.tk; }
const takyapS = { ciz: () => { const k = takBak(), e = takKaynak(k.k), op = (v, a) => `<option value="${kac(v)}" ${k.k === v ? "selected" : ""}>${kac(a)}</option>`, gr = f => Object.keys(EZGI).filter(f).map(x => op("e:" + x, EZGI[x].ad)).join(""), des = x => EZGI[x].kim === "Ritim deseni";
  return `${ust("Yeni takım")}<label class="alan"><span>Melodi</span><select id="f_tkm" data-d="tkmel">${P ? `<optgroup label="Açık ses">${op("p", P.ad)}</optgroup>` : ""}${K.bes.length ? `<optgroup label="Bestelerim">${K.bes.map(x => op("b:" + x.id, x.ad)).join("")}</optgroup>` : ""}<optgroup label="Ezgiler">${gr(x => !kisaMi(x) && !des(x))}</optgroup><optgroup label="Ritim desenleri">${gr(des)}</optgroup><optgroup label="Kısa sesler">${gr(kisaMi)}</optgroup></select></label>
  ${e.acik ? `<p class="not">Kesme ekranında seçtiğin yer kullanılır: arama ve alarm için en çok 30, bildirim için ilk 2,5 saniye.</p>` : `<div class="alan"><span>Çalgı</span>${cipler("tkcalgi", Object.keys(CALGI).map(c => [c, CALGI[c].ad]), K.mel.c, true)}</div>`}
  <div class="grp">${TAK_TUR.map(t => `<div class="hz tks"><button class="pl" data-a="tkdinle" data-v="${t}" aria-label="${S.md === "t:" + t ? "Durdur" : "Dinle"}: ${TAK_AD[t]}">${ik(S.md === "t:" + t ? "stop" : "cal")}</button><label><span><b>${TAK_AD[t]}</b><small>${e.acik ? sayi((r => r[1] - r[0])(takAralik(t)) / 1000, 1) + " sn" : TAK_NOT[t]}</small></span><input type="checkbox" data-d="tktur" data-v="${t}" ${k.t.includes(t) ? "checked" : ""} aria-label="${TAK_AD[t]} sesi yapılsın"></label></div>`).join("")}</div>
  <label class="alan"><span>Takımın adı</span><input id="f_tkad" maxlength="40" value="${kac(k.ad)}" placeholder="${kac(e.ad.slice(0, 40))}" autocomplete="off"></label><button class="ana genis" data-a="tkyap" ${S.tkB ? "disabled" : ""}>${S.tkB ? "Hazırlanıyor…" : "Takımı yap"}</button><p class="not">Sesler Zillerim'e kaydedilir. Telefonun sesleri sen “Kullan” demeden değişmez.</p>`; }, kapandi: () => takSus() };
function takSus() { melDur(); if (S.tkc) { S.tkc = false; if (P && P.caliyor) durdur(); } }
function takDinle(t) {
  const c0 = S.md === "t:" + t; takSus(); if (c0) { ciz(); return; } const e = takKaynak(takBak().k);
  if (e.acik) { const a = takAralik(t); S.tkc = true; P.caliyor = true; yerel("cal", a[0], a[1], a[0], JSON.stringify({ gir: 0, cik: t === "bildirim" ? .3 : 0, guc: P.guc })); S.md = "t:" + t; ciz(); return; }
  const c = S.actx || (S.actx = new (window.AudioContext || window.webkitAudioContext)()); c.resume(); const d = takSes(e, t), b = c.createBuffer(1, d.length, MHZ), f = b.getChannelData(0); for (let i = 0; i < d.length; i++) f[i] = d[i] / 32768;
  MA = c.createBufferSource(); MA.buffer = b; MA.connect(c.destination); MA.onended = () => { MA = null; S.md = ""; takCiz(); }; MA.start(); S.md = "t:" + t; ciz();
}
/** Takım sayfası açıksa ve kişi yazmıyorsa yeniler. */
const takCiz = () => { const s = ustSayfa(); if (s && (s.ad === "takyap" || s.ad === "takim") && !S.pencere && !(document.activeElement && document.activeElement.id === "f_tkad")) ciz(); };

// ---- üç dosyayı sırayla yaz ---------------------------------------------------------------------------------------------------
function takYap(tamam) {
  if (!S.tkB && !tamam && P && !P.tk && takKaynak(takBak().k) && !takKaynak(takBak().k).acik) { sor("Kesme ekranındaki ses kapansın mı?", "Takımı yap", () => takYap(true), "“" + P.ad + "” ve seçtiğin yer kapanır. Kaydettiğin ziller durur; o sesi sonra yeniden açabilirsin."); return; }
  if (S.tkB) return; if (K.takim.length >= EN_TAKIM) { serit("En çok " + EN_TAKIM + " takım olur"); return; } const k = takBak(), e = takKaynak(k.k), t = TAK_TUR.filter(x => k.t.includes(x)), ad = k.ad.trim() || e.ad.slice(0, 40); if (!t.length) { serit("En az bir ses seç"); return; } takSus();
  const is = { ad, t, i: 0, u: {}, ar: {}, guc: e.acik ? P.guc : 1, bek: !e.acik }; S.tkB = is; window.cozuluyor(10);
  if (e.acik) { for (const x of t) is.ar[x] = takAralik(x); takSira(); return; }
  setTimeout(() => { let b; try { b = takBirles(e, t); is.ar = b.ar; } catch (x) { takBitti("Takım hazırlanamadı"); return; } window.cozuluyor(30); if (yerel("hamAc", ad, b64(b.ses.buffer), MHZ) === false) takBitti("Takım hazırlanamadı"); }, 60);
}
function takSira() {
  const w = S.tkB, t = w.t[w.i]; if (!t) { takBitti(); return; } window.cozuluyor(40 + Math.round(w.i / w.t.length * 55)); const a = { gir: 0, cik: t === "bildirim" ? .3 : 0, guc: w.guc }; if (K.kalite === "kucuk") a.kalite = "kucuk";
  w.yad = bosAd(t === "zil" ? w.ad : w.ad + " " + TAK_AD[t].toLocaleLowerCase("tr")); yerel("zilYaz", w.yad, t, w.ar[t][0], Math.min(P ? P.sure : 1e9, w.ar[t][1]), JSON.stringify(a));
}
/** Hata olursa yarım kalan sesler silinir, takım kurulmaz. */
function takBitti(hata) {
  const w = S.tkB; S.tkB = null; if (S.pencere === "coz") pencereKapat(); if (!w) return; if (hata) { for (const t in w.u) yerel("zilSil", w.u[t].uri); serit(hata); takCiz(); return; }
  const y = { id: Date.now().toString(36), ad: w.ad, z: Date.now(), u: w.u }; K.takim = [y].concat(K.takim); kaydet(); S.tk = null; if (ustSayfa() && ustSayfa().ad === "takyap") sayfaGeri(); else takCiz();
  pencere("takoldu", `<h2>${kac(y.ad)} hazır</h2><p class="not">${w.t.map(t => TAK_AD[t]).join(", ")} sesi Zillerim'e kaydedildi.</p><button class="ana genis" data-a="tkkul" data-v="${y.id}">Şimdi kullan</button><button class="bag tek" data-a="kapat">Sonra</button>`);
}
/** uyg.js'in köprü yanıtlarını takım işi sürerken buraya çevirir. */
function takKur() {
  const c = window.cozuldu, y = window.yazildi, o = window.ondeGeldi, cl = window.calan;
  window.cozuldu = (v, h) => { if (!S.tkB || !S.tkB.bek) { if (S.tkB) takBitti("Araya başka ses girdi, takım yapılmadı"); c(v, h); return; } if (!v || v.ad !== S.tkB.ad) { takBitti(v ? "Araya başka ses girdi, takım yapılmadı" : h || "Takım hazırlanamadı"); if (v) c(v, h); return; } S.tkB.bek = false; sesAc(v); if (P) P.tk = 1; takSira(); };
  window.yazildi = (v, h) => { const w = S.tkB; if (!w) { y(v, h); return; } if (!v) { takBitti(h || "Yazılamadı. Telefonda yer kalmamış olabilir"); return; } w.u[w.t[w.i]] = { uri: v.uri, ad: v.ad }; w.i++; takSira(); };
  window.ondeGeldi = () => { if (S.tkBek && yerel("ayarIzni")) { const i = S.tkBek; S.tkBek = ""; takKullan(i); return; } o(); };
  window.calan = ms => { cl(ms); if (ms < 0 && S.tkc) { S.tkc = false; S.md = ""; takCiz(); } };
}

// ---- takımı kullan, geri al ------------------------------------------------------------------------------------------------------
/** {tur: uri} seslerini telefona koyar; olmayanların adını döndürür. */
const sesKoy = u => TAK_TUR.filter(t => u[t] && yerel("varsayilan", u[t], t) !== true);
function izinIste(is) { if (yerel("ayarIzni")) return true; S.tkBek = is; pencere("izin", `<h2>Bir kez izin gerekiyor</h2><p class="not">Açılan ekranda “Sistem ayarlarını değiştirmeye izin ver”i aç ve buraya geri dön. Sesler kendiliğinden ayarlanır.</p><button class="ana genis" data-a="izinver">İzin ekranını aç</button><button class="bag tek" data-a="kapat">Vazgeç</button>`, () => { S.tkBek = ""; }); return false; }
function takKullan(id) {
  if (id === "*eski") { takEskiye(); return; } const x = K.takim.find(q => q.id === id); if (!x || !izinIste(id)) return; pencereKapat(); const l = cozJ(yerel("zillerim"), []), u = {}; for (const t in x.u) if (zilVar(l, x.u[t].uri)) u[t] = x.u[t].uri; if (!Object.keys(u).length) { serit("Bu takımın sesleri silinmiş"); return; }
  const e = suAn(), esk = {}, sak = K.takimEski, bizim = K.takim.reduce((a, q) => a.concat(TAK_TUR.filter(t => q.u[t]).map(t => uriNo(q.u[t].uri))), []).concat(Object.keys(K.takimKoy || {}).map(t => uriNo(K.takimKoy[t]))); for (const t in u) if (e[t]) esk[t] = e[t];
  const yeni = Object.assign({}, sak); for (const t in esk) if (!bizim.includes(uriNo(esk[t]))) yeni[t] = esk[t]; K.takimEski = yeni; const o = sesKoy(u); K.takimKoy = Object.assign({}, K.takimKoy); for (const t in u) if (!o.includes(t)) K.takimKoy[t] = u[t]; kaydet(); takCiz();
  serit(o.length ? o.map(t => TAK_AD[t]).join(", ") + " sesi ayarlanamadı" : x.ad + " kullanılıyor", Object.keys(esk).length ? "Geri al" : "", () => { sesKoy(esk); K.takimEski = sak; kaydet(); takCiz(); });
}
function takEskiye() { const e = K.takimEski; if (!Object.keys(e).length || !izinIste("*eski")) return; pencereKapat(); const o = sesKoy(e); if (o.length) { serit(o.map(t => TAK_AD[t]).join(", ") + " sesi geri konamadı; telefonun ses ayarından seçebilirsin"); return; } K.takimEski = {}; K.takimKoy = {}; kaydet(); takCiz(); serit("Önceki sesler geri kondu"); }
/** Takımın her sesi şu an telefonda mı? */
const takSimdi = (x, s) => Object.keys(x.u).every(t => uriNo(s[t]) === uriNo(x.u[t].uri));
const takimS = { ciz: () => {
  takDuzelt(); const l = cozJ(yerel("zillerim"), []), s = suAn(), z = Object.keys(K.takimEski).length;
  return `${ust("Zil takımları")}<p class="not">Arama, bildirim ve alarm sesini birlikte değiştir: ev, iş, tatil için birer takım.</p>${K.takim.length ? `<div class="grp">${K.takim.map(x => { const yok = Object.keys(x.u).filter(t => !zilVar(l, x.u[t].uri)), hep = yok.length === Object.keys(x.u).length, sm = !hep && takSimdi(x, s); return `<div class="hz tkl"><button class="og" data-a="tkmenu" data-v="${kac(x.id)}"><b>${kac(x.ad)}</b><small>${hep ? "Sesleri silinmiş" : Object.keys(x.u).filter(t => !yok.includes(t)).map(t => TAK_AD[t]).join(", ") + (yok.length ? "; " + yok.map(t => TAK_AD[t].toLocaleLowerCase("tr")).join(", ") + " silinmiş" : "")}</small></button>${sm ? `<span class="tkk">Kullanılıyor</span>` : hep ? "" : `<button class="iki" data-a="tkkul" data-v="${kac(x.id)}" aria-label="Kullan: ${kac(x.ad)}">Kullan</button>`}</div>`; }).join("")}</div>` : bos("takim", "Henüz takım yok", "Bir melodi seç; üç ses birlikte hazırlansın.")}
  <button class="ana genis" data-a="sayfa" data-v="takyap">${ik("arti")}Melodiden takım yap</button>${l.length ? `<button class="iki genis" data-a="tkkur">Zillerimden takım kur</button>` : ""}${z ? `<div class="grp">${satir("tkeski", "gerial", "Önceki sesleri geri koy", "Takım kullanmadan önceki telefon sesleri")}</div>` : ""}<p class="not">Alarm sesi yeni kurulan alarmlarda çalar; daha önce kurduklarının sesi değişmeyebilir. WhatsApp gibi uygulamalar kendi bildirim sesini kullanır.</p>`; } };
/** Var olan zillerden takım. */
function takKurH(x) { const l = cozJ(yerel("zillerim"), []); return `<h2>${x ? "Takımı düzenle" : "Zillerimden takım kur"}</h2><form id="g_tkur">${alan("f_tkk", "Adı", x ? x.ad : "", 'maxlength="40" placeholder="İş, ev, tatil…"')}${TAK_TUR.map(t => `<label class="alan"><span>${TAK_AD[t]}</span><select id="f_tk_${t}"><option value="">Değişmesin</option>${l.slice().sort((a, b) => (b.tur === t) - (a.tur === t)).map(z => `<option value="${kac(z.uri)}" ${x && x.u[t] && x.u[t].uri === z.uri ? "selected" : ""}>${kac(z.ad)}</option>`).join("")}</select></label>`).join("")}<button class="ana genis">Kaydet</button></form>`; }
function takKurKaydet() {
  const l = cozJ(yerel("zillerim"), []), ad = deger("f_tkk").trim(), u = {}; for (const t of TAK_TUR) { const v = $("#f_tk_" + t).value, z = v && l.find(q => q.uri === v); if (z) u[t] = { uri: z.uri, ad: z.ad }; } if (!ad) { serit("Bir ad yaz"); return; } if (!Object.keys(u).length) { serit("En az bir ses seç"); return; }
  const e = S.tkd && K.takim.find(q => q.id === S.tkd); if (!e && K.takim.length >= EN_TAKIM) { serit("En çok " + EN_TAKIM + " takım olur"); return; } const y = { id: e ? e.id : Date.now().toString(36), ad, z: Date.now(), u }; K.takim = e ? K.takim.map(q => q.id === e.id ? y : q) : [y].concat(K.takim); S.tkd = ""; kaydet(); pencereKapat(); ciz(); serit("Takım kaydedildi");
}
const TAK_EYLEM = {
  tkcalgi: d => { K.mel.c = d.v; kaydet(); takSus(); ciz(); }, tkdinle: d => takDinle(d.v), tkyap: () => takYap(), tkkul: d => takKullan(d.v), tkeski: () => takEskiye(), tkkur: () => { S.tkd = ""; pencere("tkur", takKurH()); }, tkduz: d => { S.tkd = d.v; pencere("tkur", takKurH(K.takim.find(q => q.id === d.v))); },
  tkmenu: d => { const x = K.takim.find(q => q.id === d.v); if (!x) return; const l = cozJ(yerel("zillerim"), []), var_ = x.u.zil && zilVar(l, x.u.zil.uri); pencere("tkmenu", `<h2>${kac(x.ad)}</h2><div class="grp">${Object.keys(x.u).filter(t => zilVar(l, x.u[t].uri)).map(t => satir("tkcal", "cal", TAK_AD[t] + " sesini dinle", x.u[t].ad, `data-v="${kac(x.u[t].uri)}"`)).join("")}${var_ ? satir("tkkisi", "kisi", "Bir kişiye ata", "Arama sesi yalnız o arayınca çalar", `data-v="${kac(x.id)}"`) : ""}${satir("tkduz", "kalem", "Düzenle", "", `data-v="${kac(x.id)}"`)}</div><button class="bag tek uyari" data-a="tksil" data-v="${kac(x.id)}">Takımı sil</button>`, () => yerel("dur")); },
  tkcal: d => yerel("zilCal", d.v), tkkisi: d => { const x = K.takim.find(q => q.id === d.v); if (!x) return; pencereKapat(); S.son = { uri: x.u.zil.uri, ad: x.u.zil.ad, tur: "zil" }; yerel("kisiye", S.son.uri); },
  tksil: d => { const e = K.takim; K.takim = e.filter(q => q.id !== d.v); kaydet(); pencereKapat(); ciz(); serit("Takım silindi, sesler Zillerim'de", "Geri al", () => { K.takim = e; kaydet(); takCiz(); }); }
};
const TAK_DEGIS = { tkmel: x => { takSus(); takBak().k = x.value; ciz(); }, tktur: x => { const k = takBak(); k.t = k.t.filter(q => q !== x.dataset.v); if (x.checked) k.t.push(x.dataset.v); } }, TAK_GIRDI = { f_tkad: x => { takBak().ad = x.value; } };
if (typeof module !== "undefined") module.exports = {};
