"use strict";
/* Tatil Planım ve dönem tekrarı. Tatil günleri takvim.js'ten (tkTatiller) gelir, ayrı liste tutulmaz.
   Kayıt: K.bilgi.tatil {p: {"2027-01-25": [{m: iş, t: 1 yapıldı}]}}. Plan isteğe bağlıdır: yapılmayan iş için uyarı, eksi puan ya da seri yoktur. */
KESIFLER.push({ id: "tatil", grup: "plan", ad: "Tatil Planım", alt: "Tatil günlerini sen planla", renk: "#CDE9FF", resim: `<circle cx="72" cy="26" r="12" fill="#FFC83D" ${cizg}/><path d="M8 78q21-16 42 0t42 0v12H8z" fill="#6FC3E8" ${cizg}/><path d="M34 74V38" ${cizg}/><path d="M12 42q22-26 44 0z" fill="#E8503A" ${cizg}/><path d="M34 29v13" ${cizg}/>` });
const TTONER = [["📖", "Kitabımı oku"], ["🧠", "Dönem tekrarı yap"], ["⚽", "Dışarıda oyna"], ["👵", "Akraba ziyareti"], ["🎲", "Ailece oyun"], ["🎨", "Resim yap"], ["🏛️", "Müze ya da kütüphane gez"], ["🍳", "Mutfakta yardım et"], ["✉️", "Birine mektup yaz"], ["🎬", "Film izle"], ["🧹", "Odamı topla"], ["😴", "Hiçbir şey yapma günü"]], TTEN = 6;
const ttB = () => { const b = nesB("tatil"); if (!duzNesne(b.p)) b.p = {}; return b; }, ttGun = g => { const l = ttB().p[g]; return Array.isArray(l) ? l : []; };
GTEMIZ.push(() => { if (K.bilgi.tatil == null) return; const p = ttB().p, es = gunYaz(gunEkle(new Date(), -400)); for (const g in p) { if (!gunGec(g) || g < es || !Array.isArray(p[g])) { delete p[g]; continue; } p[g] = p[g].filter(x => duzNesne(x) && typeof x.m === "string" && x.m).slice(0, TTEN).map(x => ({ m: x.m.slice(0, 60), t: x.t ? 1 : 0 })); if (!p[g].length) delete p[g]; } });
/** İçinde bulunulan ya da en yakın tatil (hafta sonları eklenmiş): {ad, a, b, icinde}. 45 günden uzaksa yok sayılmaz, yalnız ana sayfada görünmez. */
function ttTatil() {
  const b = bugun(), git = (g, n) => gunYaz(gunEkle(gunCoz(g), n)), hs = g => haftaGun(gunCoz(g)) > 4;
  for (const x of tkTatiller()) { if (x.b < x.a || x.b < b && !hs(b)) continue; let a = x.a, s = x.b; while (hs(git(a, -1))) a = git(a, -1); while (hs(git(s, 1))) s = git(s, 1); if (s < b) continue; const n = Math.round((gunCoz(s) - gunCoz(a)) / 864e5) + 1; if (n < 4) continue; return { ad: x.ad, a, b: s, n, icinde: b >= a }; }
  return null;
}
const ttGunler = t => { const l = []; for (let g = t.a, i = 0; g <= t.b && i < 120; g = gunYaz(gunEkle(gunCoz(g), 1)), i++) l.push(g); return l; };
const ttSatir = (g, x, i) => `<div style="display:flex">${isKutu("ttok", g + "|" + i, x.t, x.m, "", "")}${yuv("ttsil", "cop", x.m + " sil", `data-v="${g}|${i}"`)}</div>`;
SAYFA.tatil = { ciz: p => {
  const t = ttTatil(); if (!t) return ust("Tatil Planım") + bos("takvim", "Önümüzde bilinen bir tatil yok", "Bir büyüğün Anne Baba Köşesi’nden okul olmayan günleri yazınca burada görünür.");
  const l = ttGunler(t), b = bugun(), yaz = l.length > 40, gl = yaz ? l.filter(g => g >= b).slice(0, 28) : l, sec = gl.includes(p.g) ? p.g : gl.includes(b) ? b : gl[0], is = ttGun(sec), kal = gunFark(t.a), son = gunFark(t.b);
  return ust("Tatil Planım") + `<div class="kart"><h2>${kac(t.ad)}</h2><p>${t.icinde ? son ? "Tatilin bitmesine " + son + " gün var. Tadını çıkar!" : "Bugün tatilin son günü." : kal === 1 ? "Yarın başlıyor!" : kal + " gün sonra başlıyor, " + t.n + " gün sürüyor."}</p><p class="not">Buraya yazdıkların söz değil, fikir. Yapmadığın iş için bir şey olmaz.</p></div>
  <div class="ttg">${Array.from({ length: haftaGun(gunCoz(gl[0])) }, () => "<span></span>").join("")}${gl.map(g => { const n = ttGun(g), d = gunCoz(g); return `<button data-a="ttgun" data-v="${g}" class="${g === sec ? "sec" : ""}${g === b ? " bg" : ""}${g < b ? " gec" : ""}" aria-label="${kac(tarihYaz(d) + " " + GUNAD[haftaGun(d)] + ", " + n.length + " iş")}"><small>${GK[haftaGun(d)]}</small><b>${d.getDate()}</b><i>${n.map(x => x.t ? "●" : "○").join("")}</i></button>`; }).join("")}</div>
  <div class="kart"><h2>${kac(tarihYaz(gunCoz(sec)) + " " + GUNAD[haftaGun(gunCoz(sec))])}</h2>${is.length ? is.map((x, i) => ttSatir(sec, x, i)).join("") : '<p class="not">Bu gün boş. Aşağıdan seç ya da boş bırak.</p>'}</div>
  ${is.length < TTEN ? `<h2 class="bs">Ne yapmak istersin?</h2><div class="cip">${TTONER.filter(x => !is.some(y => y.m === x[1])).map(x => `<button data-a="ttekle" data-g="${sec}" data-v="${kac(x[1])}">${x[0]} ${kac(x[1])}</button>`).join("")}<button data-a="ttbaska" data-g="${sec}">✏️ Kendim yazayım</button></div>` : `<p class="not">Bir güne ${TTEN} iş yeter. Biraz da boş vakit kalsın.</p>`}
  ${acikMi("dersler") ? '<button class="iki genis" data-a="dtac">Dönem tekrarı</button>' : ""}${acikMi("nesapsak") ? '<button class="iki genis" data-a="oyunac" data-v="nesapsak">Ne Yapsak? bana fikir versin</button>' : ""}`;
} };
/** Ana sayfa kartı: tatildeyken bugünün planı, tatile bir hafta kala davet. */
function ttKart() {
  if (!acikMi("tatil")) return ""; const t = ttTatil(); if (!t) return ""; const b = bugun(); if (!t.icinde) return gunFark(t.a) <= 7 ? `<button class="kart tkkart" data-a="oyunac" data-v="tatil"><span><b>${kac(t.ad)} yaklaşıyor</b>Planını yapmak ister misin?</span>${ik("ileri")}</button>` : "";
  const l = ttGun(b); if (!l.length && t.n > 40) return ""; return `<div class="kart"><div class="kbas"><h2>Bugünkü planım</h2><button class="bag" data-a="oyunac" data-v="tatil">Tatil planım</button></div>${l.length ? l.map((x, i) => isKutu("ttok", b + "|" + i, x.t, x.m, "", "")).join("") : '<p class="not">Bugün plan yok. Keyfine bak!</p>'}</div>`;
}
const ttAyir = v => { const i = v.indexOf("|"); return [v.slice(0, i), Number(v.slice(i + 1))]; };
function ttEkle(g, m) { m = String(m || "").trim().slice(0, 60); if (!m || !gunGec(g)) return false; const p = ttB().p, l = p[g] = ttGun(g); if (l.length >= TTEN) return false; l.push({ m, t: 0 }); kaydet(); ciz(); return true; }
Object.assign(EYLEM, {
  ttgun: d => { ustSayfa().p.g = d.v; ciz(); }, ttekle: d => ttEkle(d.g, d.v),
  ttbaska: d => { S.ttg = d.g; pencere("tt", `<h2>${kac(gunAdi(d.g))}</h2><form id="f_tt">${alan("tt_m", "Ne yapacaksın?", "", 'maxlength="60"')}<button class="ana genis">Ekle</button></form>`); },
  ttok: d => { const [g, i] = ttAyir(d.v), x = ttGun(g)[i]; if (!x) return; x.t = x.t ? 0 : 1; kaydet(); ciz(); },
  ttsil: d => { const [g, i] = ttAyir(d.v), l = ttGun(g), x = l[i]; if (!x) return; l.splice(i, 1); if (!l.length) delete ttB().p[g]; kaydet(); ciz(); serit("Silindi", "Geri al", () => { const y = ttGun(g).slice(); y.splice(i, 0, x); ttB().p[g] = y; kaydet(); ciz(); }); }
});
GONDER.f_tt = () => { const m = deger("tt_m"); if (!m.trim()) return; pencereKapat(); ttEkle(S.ttg, m); };

// ---- dönem tekrarı ----
/** Dönemin konuları: yarıyıla kadar 1. dönem; sonra 1. ya da 2. dönem seçilir. Okulda daha işlenmemiş konu listeye girmez (yazın hepsi). */
const DTARA = "01-23", DTSORU = 10;
function dtKonular(don) { const g = okulSirasi(DTARA), is = gorevKonulari(); return is.filter(k => okulSirasi(DBAS[k.id]) < g === (don === 1)); }
const dtDurum = k => { const x = drGor(k.id), T = x.d + x.y; return !T ? 0 : x.y / T > .35 ? 1 : T < 8 ? 2 : 3; }, DTAD = ["Daha çalışmadın", "Bir daha bakalım", "Az çalıştın", "İyi gidiyor"];
/** Zayıf ve çalışılmamış konu daha sık; her konudan en az biri gelene dek aynı konu yinelenmez. */
function dtSorular(don) { const ko = dtKonular(don), l = [], v = []; let hav = []; if (!ko.length) return l; while (l.length < DTSORU) { if (!hav.length) hav = ko.slice(); const j = agirlik(hav.map(k => [2.5, 4, 1.8, 1][dtDurum(k)])), k = hav.splice(j, 1)[0], q = konudanSec(k, v); v.push(k.id + q); l.push(soruYap(k.id, q)); } return l; }
SAYFA.donem = { ciz: p => { if (!acikMi("dersler")) return ust("Dönem tekrarı") + bos("", "Derslerim bölümü şimdilik kapalı", "Bir büyüğüne sorabilirsin."); const iki2 = dtKonular(2).length, don = p.d || (iki2 && !drTatil() ? 2 : 1), l = dtKonular(don).slice().sort((a, b) => dtDurum(a) - dtDurum(b)); return ust("Dönem tekrarı") + (iki2 ? bolme("dtdon", [[1, "1. dönem"], [2, "2. dönem"]], don) : "") + `<div class="kart"><h2>Karışık ${DTSORU} soru</h2><p class="not">${don}. dönemde işlenen ${l.length} konudan gelir. Zorlandıkların biraz daha sık çıkar.</p><button class="ana genis" data-a="dtbas" data-v="${don}">Başla</button></div>${[1, 0, 2, 3].map(d => { const x = l.filter(k => dtDurum(k) === d); return x.length ? `<h2 class="bs">${DTAD[d]}</h2><div class="grp">${x.map(k => drSatir("drkonu", k.id, k.e, k.ad, k.d)).join("")}</div>` : ""; }).join("")}`; } };
Object.assign(EYLEM, { dtac: () => { if (!drKapali()) sayfaAc("donem"); }, dtdon: d => { ustSayfa().p.d = Number(d.v); ciz(); }, dtbas: d => { if (drKapali()) return; const l = dtSorular(Number(d.v)); if (l.length) turAc({ tur: "donem", ad: "Dönem tekrarı", l }); } });
