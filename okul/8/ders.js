"use strict";
/* Derslerim, Günün Görevi, Okuma Köşesi. İçerik: ders-icerik*.js, okuma-icerik.js; matematik üreteçleri: ders-uretec.js.
   Kayıt K.bilgi.ders: k {konu: {d, y, o: okunan kart, r: son sorulanlar}}, z {konu/tür: [d, y]}, t [{i: konu, q: soru, a: aşama, g: günü}], g {g, n, d, bit}: günün görevi, y: son yanlışlar, oku {metin: {n, g}}. */
const DDERS = ["Matematik", "Türkçe", "Fen Bilimleri", "Hayat Bilgisi", "İngilizce"], DSIMGE = { "Matematik": "➗", "Türkçe": "📖", "Fen Bilimleri": "🔬", "Hayat Bilgisi": "🌍", "İngilizce": "🔤" }, ARALIK = [1, 3, 7], TURSORU = 8;
/** Konunun okulda işlenmeye başladığı gün (2026-2027 çerçeve planları; Türkçe becerileri bütün yıla yayılır). Görev, daha işlenmemiş konuyu sormaz. */
const DBAS = { sayilar: "09-14", ritmik: "09-21", kesir: "10-26", saat: "11-23", olcme: "12-14", para: "12-14", topcik: "01-04", carpbol: "02-08", esitlik: "02-22", problem: "03-01", geometri: "04-12", tablo: "05-31", esanlam: "09-14", yazim: "09-14", nokta: "09-21", metin: "09-21", deyim: "10-12", cumle: "10-12", mecaz: "11-09", mektup: "02-08", bilim: "09-14", canli: "10-12", yer: "11-23", madde: "01-04", hareket: "02-08", elektrik: "03-15", toprak: "04-12", yasam: "05-17", okulum: "09-14", guven: "10-26", aile: "12-21", ulkem: "02-08", doga: "03-29", sanat: "05-24", school: "10-05", class: "11-09", personal: "12-21", family: "02-08", farm: "03-29", city: "05-17" };
const drSay = x => typeof x === "number" && x > 0 && isFinite(x) ? Math.floor(x) : 0, konuBul = id => KONULAR.find(k => k.id === id), konular = d => KONULAR.filter(k => k.d === d);
function drB() { let b = K.bilgi.ders; if (!duzNesne(b)) b = K.bilgi.ders = {}; ["k", "z", "oku", "g"].forEach(a => { if (!duzNesne(b[a])) b[a] = {}; }); ["t", "y"].forEach(a => { if (!Array.isArray(b[a])) b[a] = []; }); return b; }
const drK = id => { const b = drB(); let x = b.k[id]; if (!duzNesne(x)) x = b.k[id] = { d: 0, y: 0 }; x.d = drSay(x.d); x.y = drSay(x.y); if (!Array.isArray(x.r)) x.r = []; return x; };
const drGor = id => { const x = drB().k[id]; return duzNesne(x) ? { d: drSay(x.d), y: drSay(x.y), o: drSay(x.o) } : { d: 0, y: 0, o: 0 }; };
const drZ = a => { const x = drB().z[a]; return Array.isArray(x) ? [drSay(x[0]), drSay(x[1])] : [0, 0]; };
const drOz = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }, hazirAd = h => "h" + drOz(h[1] + "|" + JSON.stringify(h[2]));

// ---- soru hazırlama ----
/** Hazır soruyu üreteçlerin verdiği biçime çevirir. */
function hazirSoru(h) { const t = h[0]; return t === "sec" || t === "bos" ? { t, s: h[1], c: h[2], o: kar([h[2]].concat(h[3])), n: h[4], r: h[5] || "" } : { t, s: h[1], c: h[2], n: h[3], b: h[4] || "" }; }
const drSeviye = a => { const z = drZ(a), T = z[0] + z[1], v = z[0] < 3 ? 1 : z[0] < 8 ? 2 : 3; return Math.max(1, T > 3 && z[1] / T > .4 ? v - 1 : v); };
/** Konu ve soru adından sorulacak soruyu yapar; içerik değiştiyse null. */
function soruYap(i, q, sv) {
  const k = konuBul(i); if (!k || typeof q !== "string") return null; let s;
  if (k.s) { const h = k.s.find(x => hazirAd(x) === q); if (!h) return null; s = hazirSoru(h); } else { const u = MATU[i].find(x => x[0] === q); if (!u) return null; s = u[2](sv || drSeviye(i + "/" + q)); }
  s.i = i; s.q = q; if (s.t === "es") s.sag = kar(s.c.map((x, j) => j)); if (s.t === "sira") do s.kr = kar(s.c.map((x, j) => j)); while (s.kr.every((x, j) => x === j)); return s;
}
const adlar = k => k.s ? k.s.map(hazirAd) : MATU[k.id].map(x => x[0]);
/** Günü gelen tekrarlar; içerikte artık olmayanlar atılır. */
function tekrarlar(i) { const b = drB(); b.t = b.t.filter(x => duzNesne(x) && konuBul(x.i) && gunCoz(x.g) && adlar(konuBul(x.i)).includes(x.q)).slice(-300); return b.t.filter(x => (!i || x.i === i) && (gunFark(x.g) <= 0 || gunFark(x.g) > 8)); }
const drGunSonra = n => gunYaz(gunEkle(new Date(), n));
/** Yanlışta soru yarın döner; doğru bildikçe 3 ve 7 gün sonra, sonra listeden çıkar. */
function tekrarYaz(s, dogru) { const b = drB(), j = b.t.findIndex(x => x.i === s.i && x.q === s.q), x = b.t[j]; if (!dogru) { if (x) { x.a = 0; x.g = drGunSonra(ARALIK[0]); } else b.t.push({ i: s.i, q: s.q, a: 0, g: drGunSonra(ARALIK[0]) }); } else if (x && s.tekrar) { x.a = drSay(x.a) + 1; if (x.a >= ARALIK.length) b.t.splice(j, 1); else x.g = drGunSonra(ARALIK[x.a]); } }
function konudanSec(k, verilen) { const r = drK(k.id).r, h = adlar(k), bos = h.filter(x => !verilen.includes(k.id + x)), yeni = bos.filter(x => !r.includes(x)); const l = yeni.length ? yeni : bos.length ? bos : h; if (k.s) return l[rast(l.length)]; const tk = hfTakil(), w = l.map(x => { const z = drZ(k.id + "/" + x); return 1 + 3 * z[1] / (z[0] + z[1] + 1) + (tk.includes(k.id + "/" + x) ? 2 : 0); }); return l[agirlik(w)]; }
/** Ağırlığa göre bir sıra seçer. */
function agirlik(w) { let t = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { t -= w[i]; if (t <= 0) return i; } return w.length - 1; }
function konuSorulari(id) { const k = konuBul(id), l = [], v = []; tekrarlar(id).slice(0, 3).forEach(x => { const s = soruYap(x.i, x.q); s.tekrar = true; l.push(s); v.push(id + x.q); }); while (l.length < TURSORU) { const q = konudanSec(k, v); v.push(id + q); l.push(soruYap(id, q)); } return l; }
const okulSirasi = s => { const a = Number(s.slice(0, 2)); return (a < 9 ? a + 12 : a) * 100 + Number(s.slice(3)); };
/** Okulda işlenmiş ya da çocuğun kendi açtığı konular. Yazın hepsi. */
function gorevKonulari() { const s = bugun().slice(5), yaz = s >= "06-26" && s < "09-14", l = KONULAR.filter(k => { const x = drGor(k.id); return yaz || x.d + x.y > 0 || okulSirasi(DBAS[k.id]) <= okulSirasi(s); }); return l.length ? l : KONULAR; }
/** Zayıf konu daha sık gelir; hiç çalışılmamış konu da unutulmaz. Son iki haftada en az üç soru varsa yalnız ona bakılır: toparlanan konu eski yanlışların yükünü taşımaz. */
const konuAgirlik = k => { const h = hfTopla(14); let d = 0, y = 0; for (const a in h) if (a.split("/")[0] === k.id) { d += h[a][0]; y += h[a][1]; } if (d + y < 3) { const x = drGor(k.id); d = x.d; y = x.y; } return d + y ? 1 + 5 * y / (d + y + 1) : 1.6; };
function gorevSorulari(n) {
  const l = [], v = []; let plan = ["Matematik", "Matematik", "Matematik", "Türkçe", "Türkçe", "Fen Bilimleri", "Hayat Bilgisi", "İngilizce"]; const ko = gorevKonulari();
  kar(tekrarlar()).slice(0, Math.min(3, n)).forEach(x => { const s = soruYap(x.i, x.q), j = plan.indexOf(konuBul(x.i).d); s.tekrar = true; plan.splice(j < 0 ? 0 : j, 1); l.push(s); v.push(x.i + x.q); });
  plan = kar(plan); for (const d of plan) { if (l.length >= n) break; let a = ko.filter(k => k.d === d); if (!a.length) a = ko; const k = a[agirlik(a.map(konuAgirlik))], q = konudanSec(k, v); v.push(k.id + q); l.push(soruYap(k.id, q)); }
  return kar(l);
}

// ---- günün görevi ----
const gorevB = () => { const b = drB(); if (b.g.g !== bugun()) b.g = { g: bugun(), n: 0, d: 0 }; b.g.n = Math.min(TURSORU, drSay(b.g.n)); b.g.d = drSay(b.g.d); return b.g; };
const drTatil = () => { const s = new Date(), a = gunYaz(s).slice(5); return haftaGun(s) > 4 || tatilMi(s) || a >= "06-26" && a < "09-14"; };
/** Ana sayfadaki tek kart. */
function gorevKart() {
  if (!acikMi("dersler")) return ""; const g = gorevB(), t = drTatil();
  return `<div class="kart gorevk"><div class="kbas"><h2>Günün Görevi</h2><span class="gorevn" aria-label="${g.bit ? TURSORU : g.n} / ${TURSORU} soru">${Array.from({ length: TURSORU }, (x, i) => `<i class="${g.bit || i < g.n ? "var" : ""}"></i>`).join("")}</span></div>${g.bit ? '<p class="not"><b>Bugünkü görev tamam!</b> Eline sağlık.</p>' : `<p class="not">${t ? "Bugün tatil. Canın isterse 8 karışık soru burada." : g.n ? "Kaldığın yerden devam edebilirsin." : "8 karışık soru, beş altı dakika."}</p><button class="${t ? "iki" : "ana"} genis" data-a="drgorev">${g.n ? "Devam et" : "Başla"}</button>`}<div class="sira"><button class="iki" data-a="sayfa" data-v="derslerim">Derslerim</button><button class="iki" data-a="sayfa" data-v="okuma">Okuma Köşesi</button></div></div>`;
}
const drKapali = () => { if (acikMi("dersler")) return false; serit("Bu bölüm kapalı. Bir büyüğüne sor."); return true; };
function gorevAc() { if (drKapali()) return; const g = gorevB(); if (g.bit) { serit("Bugünkü görevin tamam!"); return; } turAc({ tur: "gorev", ad: "Günün Görevi", l: gorevSorulari(TURSORU - g.n), bas: g.n, d: g.d }); }

// ---- sayfalar ----
const drSatir = (a, v, e, ad, alt, sag) => `<button class="sat" data-a="${a}" data-v="${v}"><span class="dremo" aria-hidden="true">${e}</span><span><b>${kac(ad)}</b><small>${kac(alt)}</small></span>${sag || ""}</button>`;
const drIlerle = id => { const x = drGor(id), T = x.d + x.y; return T ? x.d + " doğru" + (x.d >= 20 && x.d / T >= .8 ? " · iyi biliyorsun" : "") : x.o ? "Kartlarını okudun" : "Yeni"; };
SAYFA.derslerim = { ciz: () => { if (!acikMi("dersler")) return ust("Derslerim") + bos("", "Bu bölüm şimdilik kapalı", "Bir büyüğüne sorabilirsin."); const t = tekrarlar().length; return ust("Derslerim") + `<div class="drd">${DDERS.map(d => `<button data-a="sayfa" data-v="dersdal" data-p="${kac(JSON.stringify({ d }))}" style="border-left-color:${DRENK[d] || "#495057"}"><i aria-hidden="true">${DSIMGE[d]}</i><span><b>${d}</b><small>${konular(d).length} konu${konular(d).some(k => drGor(k.id).d) ? " · " + konular(d).reduce((a, k) => a + drGor(k.id).d, 0) + " doğru" : ""}</small></span></button>`).join("")}</div>${hfKart()}${t ? `<div class="kart"><h2>Hatırlama zamanı</h2><p class="not">${t} soru yeniden gelmeyi bekliyor. Tekrar edince bilgi yerleşir.</p><button class="ana genis" data-a="drtekrar">Tekrar edelim</button></div>` : ""}<button class="iki genis" data-a="sayfa" data-v="okuma">📚 Okuma Köşesi</button>`; } };
SAYFA.dersdal = { ciz: p => { let u = ""; return ust(p.d) + konular(p.d).map((k, i, l) => { const b = p.d !== "Fen Bilimleri" && p.d !== "Hayat Bilgisi" && p.d !== "İngilizce" && k.u !== u ? `${u ? "</div>" : ""}<h2 class="bs">${kac(k.u)}</h2><div class="grp">` : i ? "" : '<div class="grp">'; u = k.u; return b + drSatir("drkonu", k.id, k.e, k.ad, drIlerle(k.id)); }).join("") + "</div>" + (p.d === "İngilizce" && acikMi("ingkel") ? `<button class="ana genis" data-a="sayfa" data-v="ingkel">🔤 İngilizce Kelimelerim</button>` : ""); } };
const kartCiz = x => { const r = typeof x === "function" ? x() : x; return `<div class="dciz${r[0] === "<" ? "" : " yazi" + (r.length > 14 ? " uz" : "")}">${r[0] === "<" ? r : kac(r)}</div>`; };
SAYFA.drkonu = { ciz: p => { const k = konuBul(p.id), n = p.n || 0, x = k.k[n], son = n === k.k.length - 1; return ust(k.ad, k.d === "İngilizce" ? "" : yuv("ses1", "ses", "Oku", `data-v="${kac(x[0] + ". " + x[1])}"`)) + `<div class="kart drkart"><small>${n + 1} / ${k.k.length}</small><h2>${kac(x[0])}</h2>${kartCiz(x[2])}<p>${kac(x[1])}</p></div><div class="sira">${n ? '<button class="iki" data-a="drkart" data-v="-1">Önceki</button>' : ""}${son ? "" : '<button class="ana" data-a="drkart" data-v="1">Sonraki</button>'}</div><button class="${son ? "ana" : "iki"} genis" data-a="drbasla" data-v="${k.id}">Alıştırmaya başla</button>`; } };

// ---- soru ekranı ----
/** o: {tur, ad, konu, l: sorular, bas: önceden çözülen, d: önceden doğru, metin} */
function turAc(o) { yerel("sus"); S.dr = Object.assign({ no: 0, d: 0, bas: 0, yan: [] }, o); S.dr.top = S.dr.bas + S.dr.l.length; soruSifir(); const u = S.yol.length ? ustSayfa().ad : ""; if (u === "drsoru" || u === "drson") S.yol.pop(); sayfaAc("drsoru"); $("#ekran").scrollTop = 0; }
const soruSifir = () => { S.dr.a = { y: "", sec: null, es: {}, hata: 0, sira: [] }; S.dr.bit = null; };
const drGovde = {
  sec: (q, a, b) => `<div class="secn drsec${!q.og && q.o.some(x => x.length > 11) ? " uzunl" : ""}">${q.o.map(x => `<button data-a="drsec" data-v="${kac(x)}" ${b ? "disabled" : ""} class="${b ? x === q.c ? "dog" : x === a.sec ? "yan" : "" : ""}">${q.og ? `<b>${x}</b>` + q.og[x] : kac(x)}</button>`).join("")}</div>`,
  yaz: (q, a, b) => `<div class="dryaz${b ? b.d ? " dog" : " yan" : ""}" aria-live="polite">${a.y || "?"}${q.b ? ` <small>${kac(q.b)}</small>` : ""}</div>${b ? "" : `<div class="tuslar drtusl">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<button data-a="drtus" data-v="${i}">${i}</button>`).join("")}<button data-a="drtus" data-v="sil" aria-label="Sil">⌫</button><button data-a="drtus" data-v="0">0</button><button data-a="drtus" data-v="tamam" class="drtam" aria-label="Tamam">${ik("tamam")}</button></div>`}`,
  es: (q, a, b) => { const son = b || Object.keys(a.es).length === q.c.length, dug = (yan, j, m) => { const e = yan === "l" ? a.es[j] !== undefined : Object.keys(a.es).some(x => a.es[x] === j), no = b ? j : yan === "l" ? j : Number(Object.keys(a.es).find(x => a.es[x] === j)); return `<button data-a="dres" data-v="${yan + j}" ${e || son ? "disabled" : ""} class="${e || son ? "es" + no : a.sec === yan + j ? "sc" : ""}">${kac(m)}</button>`; }; return `<div class="dres"><div>${q.c.map((x, j) => dug("l", j, x[0])).join("")}</div><div>${(b ? q.c.map((x, j) => j) : q.sag).map(j => dug("r", j, q.c[j][1])).join("")}</div></div>${a.hata && !b ? '<p class="not" role="status">Bu ikisi eş değil, bir daha bak.</p>' : ""}`; },
  sira: (q, a, b) => `<ol class="drsira">${(b ? q.c.map((x, j) => j) : a.sira).map((j, i) => `<li><button data-a="drgeri" data-v="${i}" ${b ? "disabled" : ""} class="${b ? "dog" : ""}"><i>${i + 1}</i>${kac(q.c[j])}</button></li>`).join("")}</ol>${b ? "" : `<div class="drhavuz">${q.kr.filter(j => !a.sira.includes(j)).map(j => `<button data-a="drkoy" data-v="${j}">${kac(q.c[j])}</button>`).join("")}</div>${a.sira.length === q.c.length ? '<button class="ana genis" data-a="drsirabit">Kontrol et</button><p class="not">Değiştirmek istediğine dokun, geri gelsin.</p>' : ""}`}`
};
drGovde.bos = (q, a, b) => drGovde.sec(q, a, b);
/** Harf dizme (İngilizce sözcük): dokunulan harf sıraya girer, sıradakine dokununca geri gelir. */
drGovde.harf = (q, a, b) => `<div class="drhy${b ? b.d ? " dog" : " yan" : ""}" aria-live="polite">${b ? kac(q.c) : Array.from(q.c).map((x, i) => { const j = a.sira[i], h = j === undefined ? "" : q.c[j]; return h === "" ? "<i></i>" : `<button data-a="drhgeri" data-v="${i}" aria-label="${h === " " ? "boşluk" : h}, geri al">${h === " " ? "␣" : h}</button>`; }).join("")}</div>${b ? "" : `<div class="drhl">${q.kr.map(j => `<button data-a="drharf" data-v="${j}" ${a.sira.includes(j) ? "disabled" : ""}>${q.c[j] === " " ? "␣" : q.c[j]}</button>`).join("")}</div>`}`;
const dogruYazi = q => q.t === "es" ? q.c.map(x => x[0] + " → " + x[1]).join(", ") : q.t === "sira" ? q.c.join(" → ") : String(q.c) + (q.b ? " " + q.b : "");
const DOVGU = ["Doğru!", "Aynen öyle!", "Güzel düşündün!", "Bildin!"];
const drDinlet = () => { const t = S.dr, q = t && t.l[t.no]; if (q && q.dinle && !t.bit) enSoyle(q.dinle); };
SAYFA.drsoru = { acildi: () => drDinlet(), kapandi: () => yerel("sus"), ciz: () => {
  const t = S.dr; if (!t || !t.l[t.no]) return ust("Alıştırma") + bos("", "Bu alıştırma bitti"); const q = t.l[t.no], b = t.bit, ing = q.dil === "en" || !!konuBul(q.i) && konuBul(q.i).d === "İngilizce", n = t.bas + t.no;
  const s = q.t === "bos" ? kac(q.s).replace(/___/g, `<u class="drbos">${b ? kac(q.c) : "&nbsp;"}</u>`) : kac(q.s), ses = q.s.replace(/___/g, " nokta nokta ").replace(/×/g, " çarpı ").replace(/÷/g, " bölü ").replace(/−/g, " eksi ").replace(/ \+ /g, " artı ");
  return ust(t.ad, ing ? "" : yuv("ses1", "ses", "Soruyu oku", `data-v="${kac(ses)}"`)) + `<div class="cubuk" role="progressbar" aria-valuemin="0" aria-valuemax="${t.top}" aria-valuenow="${n}" aria-label="İlerleme"><i style="width:${n / t.top * 100}%"></i></div><div class="bilgi"><span>${Math.min(n + 1, t.top)} / ${t.top}</span>${q.yine ? "<span>Bir daha bakalım</span>" : q.tekrar ? "<span>Hatırlama sorusu</span>" : q.kolay ? "<span>Daha kolayı</span>" : ""}</div>
  <h2 class="drs${q.s.length > 90 ? " uz" : q.s.length < 24 ? " kisa" : ""}">${s}</h2>${q.dinle ? `<button class="iki genis" data-a="iksoyle" data-v="${kac(q.dinle)}">${ik("ses")}Yine dinle</button>` : ""}${q.r ? kartCiz(q.r) : ""}${drGovde[q.t](q, t.a, b)}${b ? `<div class="kart drneden ${b.d ? "d" : "y"}" role="status"><div class="bilgi"><h2>${b.d ? b.m : "Birlikte bakalım"}</h2>${ing ? q.dil && enVar() && (q.w || q.cum) ? yuv("iksoyle", "ses", "Dinle", `data-v="${kac(q.w || q.cum)}"`) : "" : yuv("ses1", "ses", "Açıklamayı oku", `data-v="${kac((b.d ? "" : "Doğrusu " + dogruYazi(q) + ". ") + q.n)}"`)}</div>${b.d || q.t === "es" || q.t === "sira" ? "" : `<p><b>Doğrusu: ${kac(dogruYazi(q))}</b></p>`}<p>${kac(q.n)}</p></div><button class="ana genis" data-a="drdevam">${t.no + 1 >= t.l.length ? "Bitir" : "Devam"}</button>` : ""}`;
} };
/** Cevabı yazar, açıklamayı gösterir. Yanlışsa konu alıştırmasında aynı bilgi sonda bir kez daha sorulur. */
function drCevap(dogru, verilen) {
  const t = S.dr, q = t.l[t.no]; if (t.bit) return; t.bit = { d: dogru, m: DOVGU[rast(DOVGU.length)] }; drTitre(dogru);
  if (!q.yine) {
    if (dogru) t.d++; else t.yan.push(q.i); if (t.cevap) t.cevap(q, dogru);
    if (t.tur !== "okuma" && t.tur !== "serbest") { const k = drK(q.i), b = drB(); k[dogru ? "d" : "y"]++; k.r = k.r.concat(q.q).slice(-6); if (!konuBul(q.i).s) { const a = q.i + "/" + q.q, z = drZ(a); z[dogru ? 0 : 1]++; b.z[a] = z; } hfYaz(konuBul(q.i).s ? q.i : q.i + "/" + q.q, dogru); hfAyar(t, q, dogru); tekrarYaz(q, dogru); if (!dogru) { b.y.push({ g: bugun(), i: q.i, q: q.q, s: q.s.slice(0, 180), v: String(verilen || "").slice(0, 80), c: dogruYazi(q).slice(0, 160) }); b.y = b.y.slice(-20); } if (t.tur === "gorev") { const g = gorevB(); if (!g.bit) { g.n = Math.min(TURSORU, t.bas + t.no + 1); g.d = t.d; } } if (!dogru && t.tur === "konu") { const y = soruYap(q.i, q.q); if (y) { y.yine = true; t.l.push(y); t.top++; } } }
    kaydet();
  }
  ciz(); const e = $(".drneden"); if (e && e.scrollIntoView) e.scrollIntoView({ block: "nearest" }); const a = $("[data-a=drdevam]"); if (a) { a.scrollIntoView({ block: "nearest" }); a.focus({ preventScroll: true }); }
}
const drTitre = d => { if (!d && yerelVar("titre")) yerel("titre", 30); };
function turBit() {
  const t = S.dr, n = t.bas + t.l.filter(x => !x.yine).length; let y = 0;
  if (t.tur === "gorev") { const g = gorevB(); if (!g.bit) { g.bit = true; g.n = TURSORU; g.d = t.d; y = 3; yildizVer(3, "gorev"); } }
  else if (t.tur === "okuma") { const o = drB().oku, x = duzNesne(o[t.metin]) ? o[t.metin] : { n: 0 }; y = drSay(x.n) ? 1 : 2; o[t.metin] = { n: drSay(x.n) + 1, g: bugun() }; yildizVer(y, "okuma"); }
  else if (t.tur === "serbest") { y = Math.max(1, turYildiz(t.d, n)); K.bilgi.oyna[t.oyun] = oynaNo(t.oyun) + 1; yildizVer(y, t.oyun); }
  else { y = t.d >= n * .75 ? 2 : 1; yildizVer(y, "ders"); }
  kaydet(); S.seritKal = true; S.yol.pop(); S.yol.push({ ad: "drson", p: { tur: t.tur, ad: t.ad, konu: t.konu || "", oyun: t.oyun || "", uyum: t.uyum || 0, tema: t.tema || "", metin: t.metin || "", d: t.d, n, y, z: t.sure || 0, k: t.yan.filter((x, i, l) => l.indexOf(x) === i && konuBul(x)) } }); S.dr = null; ciz(); $("#ekran").scrollTop = 0;
}
const sureYaz = z => (z >= 60 ? Math.floor(z / 60) + " dakika " : "") + z % 60 + " saniye";
SAYFA.drson = { ciz: p => ust(p.ad) + `<div class="sonuc">${kahBuyuk(130)}<h2>${p.tur === "gorev" ? "Görev tamam!" : p.tur === "okuma" ? "Güzel okudun!" : "Eline sağlık!"}</h2><p>${p.n} sorudan ${p.d} tanesini ilk seferde bildin.</p>${p.y ? `<p><b class="yild">${ik("yildiz")}+${p.y}</b></p>` : ""}${p.z ? `<p class="not">Okuman ${sureYaz(p.z)} sürdü.</p>` : ""}</div>${p.tur === "okuma" ? okSonKart(p) : ""}${p.k.length ? `<div class="kart"><h2>Bir daha bakabiliriz</h2><p class="not">Bunlar yarın kısa bir hatırlama sorusuyla geri gelecek.</p>${p.k.map(id => { const k = konuBul(id); return drSatir("drkonu", id, k.e, k.ad, "Kartlarını aç"); }).join("")}</div>` : ""}${p.tema ? `<button class="ana genis" data-a="ikbas" data-v="${p.tema}">Bir tur daha</button>` : p.uyum ? "" : p.tur === "konu" ? `<button class="ana genis" data-a="drbasla" data-v="${p.konu}">Bir tur daha</button>` : p.tur === "serbest" ? `<button class="ana genis" data-a="oyunac" data-v="${p.oyun}">Bir tur daha</button>` : p.tur === "okuma" ? '<button class="ana genis" data-a="drmetin">Başka metin</button>' : ""}<button class="iki genis" data-a="geri">Bitir</button>` };

// ---- okuma köşesi ----
const metinBul = id => METINLER.find(x => x.id === id), okundu = id => { const x = drB().oku[id]; return duzNesne(x) && drSay(x.n) > 0; };
SAYFA.okuma = { ciz: () => { if (!acikMi("dersler")) return ust("Okuma Köşesi") + bos("", "Bu bölüm şimdilik kapalı", "Bir büyüğüne sorabilirsin."); const n = METINLER.filter(x => okundu(x.id)).length; return ust("Okuma Köşesi") + `<p class="not">Kısa metinler. Takıldığın kelimeye dokun, sana okuyayım.${n ? " Bugüne kadar " + n + " metin okudun." : ""}</p><button class="ana genis" data-a="drmetin">Bana bir metin seç</button><button class="iki genis" data-a="sayfa" data-v="okudefter">Okuma Defterim</button>` + ["Öykü"].concat(METINLER.map(x => x.t)).filter((x, i, l) => l.indexOf(x) === i).map(t => `<h2 class="bs">${t}</h2><div class="grp">${METINLER.filter(x => x.t === t).map(x => drSatir("drmetin", x.id, x.e, x.ad, okundu(x.id) ? "Okudun" : "Yeni", okundu(x.id) ? ik("tamam") : "")).join("")}</div>`).join(""); } };
SAYFA.okumetin = { kapandi: () => { yerel("sus"); S.okSure = 0; }, ciz: p => { const m = metinBul(p.id); return ust(m.ad, yuv("ses1", "ses", "Hepsini oku", `data-v="${kac(m.m)}"`)) + `<div class="dciz yazi">${m.e}</div><div class="drmetin">${m.m.split("\n").map(x => `<p>${x.split(" ").map(w => `<span data-a="drsoz" data-v="${kac(w.replace(/[“”".,!?:;…]/g, ""))}">${kac(w)}</span>`).join(" ")}</p>`).join("")}</div>${S.okSure ? '<p class="not" role="status">Süre tutuluyor. Acele yok, anlayarak oku.</p>' : '<button class="iki genis" data-a="drsure">Okuma süremi tut</button>'}<button class="ana genis" data-a="drokudum">Okudum, sorulara geç</button>`; } };
function metinAc(id) { if (drKapali()) return; if (!metinBul(id)) { const y = METINLER.filter(x => !okundu(x.id)), l = y.length ? y : METINLER; id = l[rast(l.length)].id; } S.okSure = 0; const u = S.yol.length ? ustSayfa().ad : ""; if (u === "okumetin" || u === "drson") S.yol.pop(); sayfaAc("okumetin", { id }); }

Object.assign(EYLEM, {
  drgorev: () => gorevAc(), drkonu: d => { drK(d.v); if (ustSayfa().ad === "drson") S.yol.pop(); sayfaAc("drkonu", { id: d.v, n: 0 }); },
  drkart: d => { const p = ustSayfa().p, k = konuBul(p.id); yerel("sus"); p.n = Math.max(0, Math.min(k.k.length - 1, (p.n || 0) + Number(d.v))); const x = drK(p.id); if (p.n + 1 > drSay(x.o)) { x.o = p.n + 1; kaydet(); } ciz(); $("#ekran").scrollTop = 0; },
  drbasla: d => { if (drKapali()) return; const k = konuBul(d.v); turAc({ tur: "konu", ad: k.ad, konu: k.id, l: konuSorulari(k.id) }); },
  drtekrar: () => { if (drKapali()) return; const l = kar(tekrarlar()).slice(0, TURSORU).map(x => { const s = soruYap(x.i, x.q); s.tekrar = true; return s; }); if (l.length) turAc({ tur: "tekrar", ad: "Hatırlama zamanı", l }); },
  drsec: d => { const q = S.dr.l[S.dr.no]; if (S.dr.bit) return; S.dr.a.sec = d.v; drCevap(d.v === q.c, d.v); },
  drtus: d => { const t = S.dr, a = t.a; if (t.bit) return; if (d.v === "tamam") { if (!a.y) { serit("Önce sayıyı yaz"); return; } drCevap(Number(a.y) === t.l[t.no].c, a.y); return; } a.y = d.v === "sil" ? a.y.slice(0, -1) : a.y.length < 4 ? (a.y === "0" ? "" : a.y) + d.v : a.y; const e = $(".dryaz"), k = t.l[t.no].b; e.innerHTML = (a.y || "?") + (k ? ` <small>${kac(k)}</small>` : ""); },
  dres: d => { const t = S.dr, q = t.l[t.no], a = t.a; if (t.bit) return; if (!a.sec || a.sec[0] === d.v[0]) { a.sec = d.v; ciz(); return; } const l = Number((a.sec[0] === "l" ? a.sec : d.v).slice(1)), r = Number((a.sec[0] === "r" ? a.sec : d.v).slice(1)); a.sec = null; if (l === r) { a.es[l] = r; if (Object.keys(a.es).length === q.c.length) { drCevap(true); return; } } else if (++a.hata >= 2) { drCevap(false, q.c[l][0] + " → " + q.c[r][1]); return; } ciz(); },
  drkoy: d => { if (S.dr.bit) return; S.dr.a.sira.push(Number(d.v)); ciz(); }, drgeri: d => { if (S.dr.bit) return; S.dr.a.sira.splice(Number(d.v), 1); ciz(); },
  drharf: d => { const t = S.dr, q = t.l[t.no], a = t.a.sira, j = Number(d.v); if (t.bit || a.includes(j)) return; a.push(j); if (a.length === q.c.length) { const y = a.map(x => q.c[x]).join(""); drCevap(y === q.c, y); } else ciz(); }, drhgeri: d => { if (S.dr.bit) return; S.dr.a.sira.splice(Number(d.v), 1); ciz(); },
  drsirabit: () => { const q = S.dr.l[S.dr.no], a = S.dr.a.sira; if (S.dr.bit || a.length !== q.c.length) return; drCevap(a.every((x, i) => x === i), a.map(j => q.c[j]).join(" → ")); },
  drdevam: () => { const t = S.dr; if (!t || !t.bit) return; yerel("sus"); t.no++; if (t.no >= t.l.length) { turBit(); return; } soruSifir(); ciz(); $("#ekran").scrollTop = 0; drDinlet(); },
  drmetin: d => metinAc(d.v), drsure: () => { S.okSure = Date.now(); ciz(); },
  drsoz: (d, b) => { $$("[data-a=drsoz]").forEach(x => x.classList.remove("sc")); b.classList.add("sc"); if (yerelVar("soyle")) yerel("soyle", d.v, K.ayar.ses || "", K.ayar.ince || 1.1, .8); },
  drokudum: () => { const m = metinBul(ustSayfa().p.id), z = S.okSure ? Math.max(1, Math.round((Date.now() - S.okSure) / 1000)) : 0; S.okSure = 0; if (z) okYaz(m.id, z); S.yol.pop(); turAc({ tur: "okuma", ad: m.ad, metin: m.id, sure: z, l: m.s.map(h => { const s = hazirSoru(h); s.i = ""; if (s.t === "es") s.sag = kar(s.c.map((x, j) => j)); if (s.t === "sira") do s.kr = kar(s.c.map((x, j) => j)); while (s.kr.every((x, j) => x === j)); return s; }) }); }
});

// ---- anne baba köşesi ----
/** Ders özeti: puan ya da sıralama değil, nereye birlikte bakılabileceği. */
function dersOzet() {
  const b = drB(), l = KONULAR.map(k => [k, drGor(k.id)]).filter(x => x[1].d + x[1].y > 0), oz = ozetTopla(7);
  if (!l.length && !METINLER.some(m => okundu(m.id))) return Object.keys(hfTopla(7)).length ? haftaOzet() : `<div class="kart"><h2>Dersler</h2><p class="not">Daha ders çalışılmadı. Derslerim ve Günün Görevi ana sayfada.</p></div>`;
  const zor = []; MATU_ADI((a, k, ad) => { const z = drZ(a); if (z[1] >= 2 && z[1] / (z[0] + z[1]) >= .35) zor.push([k.ad + ": " + ad.toLocaleLowerCase("tr"), z]); }); l.forEach(x => { if (x[0].s && x[1].y >= 2 && x[1].y / (x[1].d + x[1].y) >= .35) zor.push([x[0].d + ": " + x[0].ad, [x[1].d, x[1].y]]); }); zor.sort((x, y) => y[1][1] - x[1][1]);
  const son = b.y.filter(x => duzNesne(x) && konuBul(x.i) && typeof x.s === "string").slice(-5).reverse();
  return `${haftaOzet()}<div class="kart drozet"><h2>Dersler</h2><p>Son 7 günde ${oz.say("gorev")} günün görevi, ${oz.say("ders")} alıştırma, ${oz.say("okuma")} okuma bitirdi.</p>${DDERS.map(d => { const a = l.filter(x => x[0].d === d); return a.length ? `<details><summary><b>${d}</b> ${a.reduce((t, x) => t + x[1].d, 0)} doğru, ${a.reduce((t, x) => t + x[1].y, 0)} yanlış</summary>${a.map(x => `<p>${kac(x[0].ad)}: ${x[1].d + x[1].y} sorudan ${x[1].d} doğru</p>`).join("")}</details>` : ""; }).join("")}${zor.length ? `<p><b>Başından beri en çok karıştırdıkları:</b></p><ul>${zor.slice(0, 6).map(x => `<li>${kac(x[0])} (${x[1][0] + x[1][1]} soruda ${x[1][1]} yanlış)</li>`).join("")}</ul>` : l.length ? '<p class="not">Sık karıştırdığı bir konu görünmüyor.</p>' : ""}${son.length ? `<details><summary><b>Son yanlışlar</b></summary>${son.map(x => `<p>${kac(x.s)}<br><small>Cevabı: ${kac(x.v || "-")} · Doğrusu: ${kac(x.c || "")}</small></p>`).join("")}</details>` : ""}<p class="not">${b.t.length ? b.t.length + " soru aralıklarla yeniden sorulacak. " : ""}Bu sayılar yalnız bu telefondaki alıştırmalardandır.</p></div>`;
}
const MATU_ADI = f => KONULAR.forEach(k => { if (!k.s) MATU[k.id].forEach(u => f(k.id + "/" + u[0], k, u[1])); });

// ---- konuşan arkadaş ----
const DSOZ = [["sayilar", / (basamak|sayilar|yuvarla)/], ["ritmik", / (ritmik|oruntu|tek (ve )?cift)/], ["kesir", / kesir/], ["olcme", / (uzunluk|olcme|metre|kilogram)/], ["topcik", / (toplama|cikarma)/], ["carpbol", / (carpma|bolme)/], ["problem", / problem/], ["geometri", / (geometri|simetri|cisim)/], ["tablo", / (grafik|cetele)/], ["deyim", / (deyim|atasoz)/], ["nokta", / noktalama/], ["yazim", / (yazim|buyuk harf)/]];
/** " kelime kelime " biçimindeki sözden ders isteğini anlar; değilse null. */
function dersSoz(m) {
  const cal = / (calis|ogren|alistirma|soru (sor|coz)|sorusu|tekrar ed)/.test(m), gir = / (ac|acsana|acar|basla|baslayalim|girelim|yapalim|coz|cozelim|gidelim|haydi|hadi) /.test(m); let y = "", ac = null;
  if (/ gunun gorev/.test(m) || / gorev(im|imi|e|i)? (ac|basla|yap|baslayalim|yapalim) /.test(m)) { const g = gorevB(); y = g.bit ? "Bugünkü görevin tamam! İstersen Derslerim'e bakalım." : "Günün görevi geliyor, haydi!"; ac = () => { sekmeGec("bugun"); if (g.bit) sayfaAc("derslerim"); else gorevAc(); }; }
  else if (/ okuma kose/.test(m)) { y = "Okuma Köşesi'ni açıyorum."; ac = () => { sekmeGec("bugun"); sayfaAc("okuma"); }; }
  else if (/ metin(ler)?(i)? /.test(m) && / (ver|oku|okuyalim|okumak|ac|sec|bul|istiyorum|goster|getir) /.test(m)) { y = "Senin için bir metin seçtim. Takıldığın kelimeye dokun, okurum."; ac = () => { sekmeGec("bugun"); metinAc(); }; }
  else {
    const d = [["Matematik", / matematik/], ["Türkçe", / turkce/], ["Fen Bilimleri", / fen( |bil)/], ["Hayat Bilgisi", / hayat bil/], ["İngilizce", / ingilizce/]].find(x => x[1].test(m)), k = cal ? DSOZ.find(x => x[1].test(m)) : null;
    if (k) { y = konuBul(k[0]).ad + " çalışalım!"; ac = () => { sekmeGec("bugun"); sayfaAc("drkonu", { id: k[0], n: 0 }); }; }
    else if (d && (cal || gir) && !/ (program|odev|ne zaman|kacta|canta)/.test(m)) { y = d[0] + " çalışalım! Bir konu seç."; ac = () => { sekmeGec("bugun"); sayfaAc("dersdal", { d: d[0] }); }; }
    else if (/ ders calis/.test(m) || / derslerim(i|e)? (ac|gir|girelim|gidelim|basla) /.test(m)) { y = "Derslerim'i açıyorum."; ac = () => { sekmeGec("bugun"); sayfaAc("derslerim"); }; }
  }
  return ac ? acikMi("dersler") ? { y, ac } : { y: "Bu bölüm şimdilik kapalı. Bir büyüğüne sorabilirsin." } : null;
}
