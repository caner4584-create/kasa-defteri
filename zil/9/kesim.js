"use strict";
/* Arayüz 7: çalarken işaretleme, süreyi elle yazma, seçimi geri alma, coşkulu yerler arasında gezme; hazır melodilerde süzme, yıldız, kalınlık ve yineleme;
   bestede yazıyla nota, kaydırma, yineleme; konuşan zilde son sözler; Zillerim'de arama. Yeni köprü yöntemi istemez. */
/** "1:23,4", "83,5" ya da "12" → ms; okunamazsa null. */
function zamanOku(m) { const e = /^(?:(\d{1,3}):)?(\d{1,4})(?:[.,](\d{1,3}))?$/.exec(String(m).trim().replace(/\s*sn$/i, "")); if (!e || e[1] && Number(e[2]) > 59) return null; return Math.round((Number(e[1] || 0) * 60 + Number(e[2]) + Number("0." + (e[3] || 0))) * 1000); }

// ---- seçimi geri alma: P.gec eski seçimler, P.sm son bilinen -------------------------------------------------------------
/** Seçim değiştiyse eskisini saklar. Art arda ince ayar tek adım sayılır. */
function gecYaz(ince) { if (!P) return; const s = [P.bas, P.son], z = Date.now(); if (!P.gec) P.gec = []; if (P.sm && (P.sm[0] !== s[0] || P.sm[1] !== s[1]) && !(ince && P.gi && z - P.gi < 1500)) { P.gec.push(P.sm); if (P.gec.length > 40) P.gec.shift(); } P.gi = ince ? z : 0; P.sm = s; const d = $('[data-a="secgeri"]'); if (d) d.disabled = !P.gec.length; }
/** Görünen pencereye sığmayan seçimi ortalar. */
const secGor = () => { if (P.bas < P.g0 || P.son > P.g1) odakla(); };
/** Bir sonraki coşkulu yer: daha önce gösterilenler susturulup yeniden aranır; dört yerden sonra başa döner. */
function siradakiCosku(uz) {
  const c = P.cos; if (!c || c.uz !== uz || !c.l.length || c.l[c.l.length - 1] !== P.bas) { const a = coskulu(P.t, uz); P.cos = { uz, l: [a] }; return a; }
  if (c.l.length < 4 && P.t.length * ADIM > uz * 2) { const t = new Uint8Array(P.t); for (const a of c.l) t.fill(0, Math.floor(a / ADIM), Math.ceil((a + uz) / ADIM)); if (t.some(x => x > 0)) { const a = coskulu(t, uz); if (c.l.every(q => Math.abs(q - a) > uz / 2)) { c.l.push(a); return a; } } }
  const a = c.l[0]; P.cos = { uz, l: [a] }; return a;
}
const isaretH = () => `<div class="isr"><button class="iki" data-a="isaret" data-v="bas" disabled>Burada başlasın</button><b id="t_uz"></b><button class="iki" data-a="isaret" data-v="son" disabled>Burada bitsin</button></div>`;
/** İşaret düğmeleri yalnız ses çalarken basılır. */
function isaretYaz() { $$('[data-a="isaret"]').forEach(x => { x.disabled = !(P && P.caliyor); }); }

// ---- hazır melodiler -----------------------------------------------------------------------------------------------------
const kisaMi = k => EZGI[k].kim === "Kısa bildirim sesi";
/** Ezgiyi seçilen kalınlığa ve yinelemeye göre çoğaltır; ezgi yazımı aynı kalır. */
function ezgiAyar(k) { const e = EZGI[k], o = K.mel.o || 0, n = K.mel.n || 1, m = o ? e.n.replace(/([A-G]#?)(\d)/g, (_, a, s) => a + (Number(s) + o)) : e.n, ara = kisaMi(k) ? Math.max(1, Math.round(.6 / e.vur)) : 2; return { ad: e.ad, vur: e.vur, n: Array.from({ length: n }, () => m).join(` -:${ara} `) }; }
function ezgiSuz() { const g = K.mel.g, y = K.mel.y; return Object.keys(EZGI).filter(k => g === "yildiz" ? y.includes(k) : g === "desen" ? EZGI[k].kim === "Ritim deseni" : g === "kisa" ? kisaMi(k) : g === "uzun" ? !kisaMi(k) : true); }

// ---- beste --------------------------------------------------------------------------------------------------------------------
const NOTA_SOZ = { do: "C", re: "D", mi: "E", fa: "F", sol: "G", la: "A", si: "B", ti: "B" };
/** "do re mi- sol2 , do6" → [[nota, süre]]; okunamayan sözler ikinci listede. Sonuna - konan uzar, . konan kısalır; sus yazılan yer boş kalır; do+ üst, do_ alt oktav. */
function notaYazisi(m, o) {
  const l = [], k = []; for (const s of String(m || "").toLocaleLowerCase("tr").replace(/ı/g, "i").split(/[\s,;|]+/).filter(Boolean)) {
    if (/^(?:sus|-+)$/.test(s)) { l.push(["-", 1]); continue; } const e = /^(do|re|mi|fa|sol|la|si|ti)(#|♯)?([+_])?(-{1,2}|\.)?$/.exec(s); if (!e || e[2] && /mi|si|ti/.test(e[1])) { k.push(s); continue; }
    const ok = Math.max(3, Math.min(6, o + (e[3] === "+" ? 1 : e[3] === "_" ? -1 : 0))); l.push([NOTA_SOZ[e[1]] + (e[2] ? "#" : "") + ok, e[4] === "." ? .5 : e[4] === "-" ? 2 : e[4] === "--" ? 4 : 1]);
  } return [l, k];
}
const YARIM = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
/** Bütün besteyi n yarım ses kaydırır; bir nota sınırı (Do3–Si6) aşarsa null. */
function besKaydir(l, n) { const r = []; for (const x of l) { if (x[0] === "-") { r.push(x.slice()); continue; } const no = YARIM.indexOf(x[0].slice(0, -1)) + 12 * Number(x[0].slice(-1)) + n, ok = Math.floor(no / 12); if (ok < 3 || ok > 6) return null; r.push([YARIM[no - ok * 12] + ok, x[1]]); } return r; }
/** Besteyi değiştirir, geri alınabilir. */
function besDegis(l, soz) { melDur(); const e = S.bs.l; S.bs.l = l; ciz(); if (soz) serit(soz, "Geri al", () => { melDur(); S.bs.l = e; ciz(); }); }
const besAraclar = b => `<div class="bar"><button class="iki" data-a="bkay" data-v="-2" ${b.l.length ? "" : "disabled"}>Kalınlaştır</button><button class="iki" data-a="bkay" data-v="2" ${b.l.length ? "" : "disabled"}>İncelt</button><button class="iki" data-a="byinele" ${b.l.length ? "" : "disabled"}>Bir daha ekle</button><button class="iki" data-a="byazi">Yazarak ekle</button></div>`;

// ---- konuşan zil -----------------------------------------------------------------------------------------------------------------
const sozlerH = () => K.konus.l.length ? `<h2 class="bs">Son söylettiklerin</h2><div class="grp">${K.konus.l.map((x, i) => `<div class="hz"><button class="og" data-a="ksoz" data-i="${i}"><b>${kac(x.m)}</b><small>${SES_TON[x.t][0]} · ${x.n} kez</small></button><button class="yu" data-a="ksozsil" data-i="${i}" aria-label="Listeden çıkar: ${kac(x.m)}">${ik("cop")}</button></div>`).join("")}</div>` : "";
const sozSakla = m => { const k = K.konus; k.l = [{ m, t: k.t, n: k.n }].concat(k.l.filter(x => x.m !== m)).slice(0, 8); kaydet(); };

function kesimDuzelt() {
  const nes = v => v && typeof v === "object" && !Array.isArray(v) ? v : {}, k = nes(K.konus), m = nes(K.mel), t = v => SES_TON[v] ? v : "olagan", n = v => [1, 2, 3, 5].includes(v) ? v : 2;
  K.konus = { ad: String(k.ad || ""), m: String(k.m || ""), t: t(k.t), n: n(k.n), l: (Array.isArray(k.l) ? k.l : []).filter(x => x && typeof x.m === "string" && x.m).slice(0, 8).map(x => ({ m: x.m.slice(0, 300), t: t(x.t), n: n(x.n) })) };
  K.mel = { c: CALGI[m.c] ? m.c : "kutu", h: [.8, 1, 1.25].includes(m.h) ? m.h : 1, o: [-1, 0, 1].includes(m.o) ? m.o : 0, n: [1, 2, 4].includes(m.n) ? m.n : 1, g: ["uzun", "kisa", "yildiz", "desen"].includes(m.g) ? m.g : "hepsi", y: (Array.isArray(m.y) ? m.y : []).filter(x => EZGI[x]) };
  K.bes = (Array.isArray(K.bes) ? K.bes : []).filter(x => x && typeof x === "object" && typeof x.n === "string" && besOku(x.n).length).map((x, i) => ({ id: String(x.id || "b" + i), ad: String(x.ad || "Bestem"), n: x.n }));
}
const KES_EYLEM = {
  secgeri: () => { const e = P.gec && P.gec.pop(); if (!e) return; P.bas = e[0]; P.son = e[1]; P.sm = e.slice(); P.gi = 0; sinirla(); secGor(); secimDegis(); $('[data-a="secgeri"]').disabled = !P.gec.length; },
  isaret: d => { const y = P.yer; if (!P.caliyor || y < 0) return; if (d.v === "bas") { if (y > P.sure - EN_AZ) return; const u = P.son - P.bas; P.bas = y; if (P.son < y + 1000) P.son = Math.min(P.sure, y + u); secimDegis(); serit("Zil buradan başlıyor"); } else { if (y - P.bas < EN_AZ) return; P.son = y; durdur(); secimDegis(); serit("Zil burada bitiyor"); } },
  sureac: () => { durdur(); pencere("sure", `<h2>Süreyi yaz</h2><form id="g_sure"><div class="ikis">${alan("f_sbas", "Başlangıç", zaman(P.bas), 'autocomplete="off"')}${alan("f_sson", "Bitiş", zaman(P.son), 'autocomplete="off"')}</div><p class="not">1:23,4 gibi yaz: 1 dakika 23,4 saniye. Sesin tamamı ${zaman(P.sure)}.</p><button class="ana genis">Uygula</button></form>`); },
  mgrup: d => { K.mel.g = d.v; kaydet(); melDur(); ciz(); }, moktav: d => { K.mel.o = Number(d.v); kaydet(); if (S.md) melCal(S.md); ciz(); }, mkez: d => { K.mel.n = Number(d.v); kaydet(); if (S.md) melCal(S.md); ciz(); },
  myildiz: d => { const y = K.mel.y, i = y.indexOf(d.v); if (i >= 0) y.splice(i, 1); else y.push(d.v); kaydet(); ciz(); },
  bkay: d => { const r = besKaydir(S.bs.l, Number(d.v)); if (!r) { serit(d.v > 0 ? "Daha ince olmuyor" : "Daha kalın olmuyor"); return; } besDegis(r); melCal("*"); ciz(); },
  byinele: () => { const l = S.bs.l; if (l.length * 2 + 1 > EN_COK) { serit("En çok " + EN_COK + " nota olur"); return; } besDegis(l.concat([["-", 1]], l.map(x => x.slice())), "Ezgi bir kez daha eklendi"); },
  byazi: () => { melDur(); pencere("byazi", `<h2>Yazarak ekle</h2><form id="g_byazi"><label class="alan"><span>Notalar</span><textarea id="f_byz" placeholder="do re mi- sol" autocapitalize="off"></textarea></label><p class="not">Araya boşluk koy. mi- uzun, mi. kısa çalar. sol+ daha ince, sol_ daha kalın, do# diyez, sus boşluk.</p><button class="ana genis">Ekle</button></form>`); $("#f_byz").focus(); },
  ksoz: d => { const x = K.konus.l[d.i]; if (!x) return; K.konus.m = x.m; K.konus.t = x.t; K.konus.n = x.n; kaydet(); ciz(); $("#ekran").scrollTop = 0; }, ksozsil: d => { const e = K.konus.l.slice(); K.konus.l.splice(d.i, 1); kaydet(); ciz(); serit("Çıkarıldı", "Geri al", () => { K.konus.l = e; kaydet(); ciz(); }); }
};
const KES_GONDER = {
  g_sure: () => { const a = zamanOku(deger("f_sbas")), b = zamanOku(deger("f_sson")); if (a == null || b == null) { serit("Süreyi 1:23,4 gibi yaz"); return; } if (a >= P.sure || b > P.sure + 100) { serit("Ses " + zaman(P.sure) + " sürüyor; bundan uzun olamaz"); return; } if (b - a < EN_AZ) { serit("Bitiş, başlangıçtan sonra olmalı"); return; } P.bas = a; P.son = b; pencereKapat(); sinirla(); secGor(); secimDegis(); },
  g_byazi: () => { const r = notaYazisi(deger("f_byz"), besBak().o), l = S.bs.l; if (r[1].length) { serit("Okunamadı: " + r[1].slice(0, 3).join(", ")); return; } if (!r[0].length) { serit("Önce notaları yaz"); return; } if (l.length + r[0].length > EN_COK) { serit("En çok " + EN_COK + " nota olur"); return; } pencereKapat(); besDegis(l.concat(r[0]), r[0].length + " nota eklendi"); }
};
const KES_GIRDI = { f_zara: x => { S.zara = x.value; $("#t_zl").innerHTML = zilListe(); } };
if (typeof module !== "undefined") module.exports = { zamanOku, notaYazisi, besKaydir };
