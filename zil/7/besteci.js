"use strict";
/* Kendi melodin: tuşlara basınca notalar sırayla yazılır. K.bes: [{id, ad, n}], n: EZGI yazımı ("C5 E5:2 -"). S.bs: açık beste {id, ad, l: [[nota, süre]]}. */
const SOL = { C: "Do", D: "Re", E: "Mi", F: "Fa", G: "Sol", A: "La", B: "Si" }, BUZ = [[.5, "Kısa"], [1, "Orta"], [2, "Uzun"], [4, "Çok uzun"]], EN_COK = 96;
const notaAd = a => a === "-" ? "Sus" : SOL[a[0]] + (a[1] === "#" ? "♯" : "");
const besYaz = l => l.map(x => x[0] + (x[1] === 1 ? "" : ":" + x[1])).join(" ");
const besOku = n => String(n || "").trim().split(/\s+/).filter(x => /^(?:-|[A-G]#?[3-6])(?::(?:\.5|0\.5|1\.5|[1-8]))?$/.test(x)).map(x => { const [a, u] = x.split(":"); return [a, u ? Number(u) : 1]; }).slice(0, EN_COK);
/** Kulağa hoş gelen rastgele ezgi: beş sesli dizi, küçük adımlar, son nota ana ses. */
function besUydur(r) {
  const D = ["C5", "D5", "E5", "G5", "A5", "C6", "D6"], K1 = [[1, 1, 2], [.5, .5, 1, 2], [2, 1, 1], [1, .5, .5, 2]], l = []; let i = Math.floor(r() * 4); const a = [];
  for (let k = 0; k < 2; k++) for (const u of K1[Math.floor(r() * K1.length)]) { a.push([D[i], u]); i = Math.max(0, Math.min(D.length - 1, i + [-2, -1, 1, 1, 2][Math.floor(r() * 5)])); }
  for (const x of a) l.push(x); for (const x of a.slice(0, -1)) l.push(x.slice()); l.push(["C5", 4]); return l;
}
if (typeof module !== "undefined") module.exports = { besYaz, besOku, besUydur };

const besEzgi = () => ({ ad: S.bs.ad || "Bestem", vur: .3, n: besYaz(S.bs.l) });
function besBak() { if (!S.bs) S.bs = { id: "", ad: "", l: [], u: 1, o: 5 }; return S.bs; }
function klavyeH() {
  const o = besBak().o, B = [["C", o], ["D", o], ["E", o], ["F", o], ["G", o], ["A", o], ["B", o], ["C", o + 1]].filter(x => x[1] < 7), w = 100 / B.length;
  return `<div class="klv" role="group" aria-label="Piyano tuşları">${B.map((x, i) => `<button class="by" data-a="bnota" data-v="${x[0]}${x[1]}" style="left:${i * w}%;width:${w}%" aria-label="${SOL[x[0]]}">${SOL[x[0]]}</button>`).join("")}${B.map((x, i) => "CDFGA".includes(x[0]) && i < B.length - 1 ? `<button class="sy" data-a="bnota" data-v="${x[0]}#${x[1]}" style="left:${(i + 1) * w - w * .31}%;width:${w * .62}%" aria-label="${SOL[x[0]]} diyez"></button>` : "").join("")}</div>`;
}
const besS = { ciz: () => { const b = besBak(); return `${ust("Kendi melodin", b.l.length ? yuv("btemiz", "cop", "Baştan başla") : "")}<div class="nots" id="t_not">${b.l.length ? b.l.map((x, i) => `<button data-a="bsil" data-i="${i}" class="${x[0] === "-" ? "sus" : ""}" style="min-width:${34 + x[1] * 12}px" aria-label="${notaAd(x[0])} notasını çıkar"><b>${notaAd(x[0])}</b></button>`).join("") : '<p class="not">Aşağıdaki tuşlara bas, notalar burada sıralansın. Notaya dokununca çıkar.</p>'}</div>
  <div class="cift" style="margin-top:0"><button class="iki" data-a="bdinle" ${b.l.length ? "" : "disabled"}>${ik(S.md === "*" ? "stop" : "cal")}${S.md === "*" ? "Durdur" : "Dinle"}</button><button class="iki" data-a="bgeri" ${b.l.length ? "" : "disabled"}>${ik("geri")}Son notayı sil</button></div>
  <div class="alan"><span>Nota uzunluğu</span>${bolme("buz", BUZ, b.u)}</div>
  <div class="bokt">${yuv("bokt", "eksi", "Kalın sesler", `data-v="-1" ${b.o < 4 ? "disabled" : ""}`)}<span>${["", "", "", "Kalın", "Orta kalın", "Orta", "İnce"][b.o]}</span>${yuv("bokt", "arti", "İnce sesler", `data-v="1" ${b.o > 5 ? "disabled" : ""}`)}<button class="iki" data-a="bsus">Sus ekle</button></div>${klavyeH()}${besAraclar(b)}
  <div class="alan"><span>Çalgı</span>${cipler("calgi", Object.keys(CALGI).map(k => [k, CALGI[k].ad]), K.mel.c, true)}</div><div class="alan"><span>Hız</span>${bolme("mhiz", [[.8, "Yavaş"], [1, "Olağan"], [1.25, "Hızlı"]], K.mel.h)}</div>
  <button class="ana genis" data-a="byap" ${b.l.length > 1 ? "" : "disabled"}>Zil yap</button><div class="cift"><button class="iki" data-a="bsakla" ${b.l.length ? "" : "disabled"}>Sakla</button><button class="iki" data-a="buydur">Benim için uydur</button></div>
  ${K.bes.length ? `<h2 class="bs">Bestelerim</h2><div class="grp">${K.bes.map(x => `<div class="hz"><button class="og" data-a="bac" data-v="${x.id}"><b>${kac(x.ad)}</b><small>${besOku(x.n).length} nota</small></button><button class="yu" data-a="bkal" data-v="${x.id}" aria-label="${kac(x.ad)} sil">${ik("cop")}</button></div>`).join("")}</div>` : ""}`; }, yenilendi() { const n = $("#t_not"); if (n) n.scrollLeft = n.scrollWidth; }, acildi() { this.yenilendi(); }, kapandi: () => melDur() };
/** Tek nota: basınca hemen duyulur, bir önceki susmaz. */
function notaCal(a) { const c = S.actx || (S.actx = new (window.AudioContext || window.webkitAudioContext)()); c.resume(); const d = melodiYap({ vur: .3, n: a }, K.mel.c, 1), b = c.createBuffer(1, d.length, MHZ), f = b.getChannelData(0); for (let i = 0; i < d.length; i++) f[i] = d[i] / 45000; const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(); }
const besEkle = a => { const b = besBak(); if (b.l.length >= EN_COK) { serit("En çok " + EN_COK + " nota olur"); return false; } melDur(); b.l.push([a, b.u]); ciz(); return true; };
const BES_EYLEM = {
  bnota: d => { if (besEkle(d.v)) notaCal(d.v); }, bsus: () => besEkle("-"), bsil: d => besDegis(S.bs.l.filter((_, i) => i !== Number(d.i)), "Nota çıktı"), bgeri: () => { melDur(); S.bs.l.pop(); ciz(); }, buz: d => { besBak().u = Number(d.v); ciz(); }, bokt: d => { const b = besBak(); b.o = Math.max(3, Math.min(6, b.o + Number(d.v))); ciz(); },
  btemiz: () => { melDur(); const e = S.bs; S.bs = null; ciz(); serit("Temizlendi", "Geri al", () => { S.bs = e; ciz(); }); }, bdinle: () => { if (S.md === "*") melDur(); else melCal("*"); ciz(); }, buydur: () => { melDur(); const e = S.bs, b = { id: "", ad: "", l: besUydur(Math.random), u: 1, o: 5 }; S.bs = b; melCal("*"); ciz(); if (e && e.l.length) serit("Yeni ezgi", "Geri al", () => { melDur(); S.bs = e; ciz(); }); },
  byap: () => { const e = besEzgi(); melDur(); window.cozuluyor(50); yerel("hamAc", e.ad, b64(melodiYap(e, K.mel.c, K.mel.h).buffer), MHZ); },
  bsakla: () => { melDur(); pencere("bsakla", `<h2>Besteyi sakla</h2><form id="g_bes">${alan("f_bad", "Adı", S.bs.ad || "Bestem " + (K.bes.length + 1), 'maxlength="40"')}<button class="ana genis">Sakla</button></form>`); },
  bac: d => { melDur(); const e = S.bs, es = e && K.bes.find(y => y.id === e.id), kay = e && e.l.length && !(es && es.n === besYaz(e.l)); const x = K.bes.find(y => y.id === d.v); S.bs = { id: x.id, ad: x.ad, l: besOku(x.n), u: 1, o: 5 }; ciz(); $("#ekran").scrollTop = 0; if (kay) serit("“" + x.ad + "” açıldı", "Öncekine dön", () => { melDur(); S.bs = e; ciz(); }); }, bkal: d => { const e = K.bes, ac = S.bs && S.bs.id === d.v; K.bes = K.bes.filter(x => x.id !== d.v); if (S.bs && S.bs.id === d.v) S.bs.id = ""; kaydet(); ciz(); serit("Silindi", "Geri al", () => { K.bes = e; if (ac && S.bs && !S.bs.id) S.bs.id = d.v; kaydet(); ciz(); }); }
};
const besSakla = () => { const ad = deger("f_bad").trim(); if (!ad) { serit("Bir ad yaz"); return; } const b = S.bs; b.ad = ad; b.id = b.id || Date.now().toString(36); K.bes = [{ id: b.id, ad, n: besYaz(b.l) }].concat(K.bes.filter(x => x.id !== b.id)); kaydet(); pencereKapat(); ciz(); serit("Saklandı"); };
