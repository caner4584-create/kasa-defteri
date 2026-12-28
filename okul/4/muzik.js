"use strict";
/* Müzik Atölyesi: bütün sesler Web Audio ile üretilir, ses dosyası yoktur. Ezgiler yalnız anonim ya da bestecisi 1910'dan önce ölmüş olanlardır; söz yazılmaz.
   Kayıt: K.sarki [{id, ad, n: adım, h: hız, m: 11 satır "0101…"}], K.bilgi.muzik {kulak: en uzun sıra, ezgi: {id: yıldız}, g: gün yıldızının günü}. */
KESIFLER.push({ id: "muzik", grup: "atolye", ad: "Müzik Atölyesi", alt: "Piyano, davul, kendi şarkın", renk: "#FFD3E4", resim: `<path d="M34 74V24l44-10v50" fill="none" ${cizg} style="stroke-width:5"/><path d="M34 38l44-10" ${cizg} style="stroke-width:5"/><ellipse cx="25" cy="76" rx="11" ry="8" fill="#E8503A" ${cizg}/><ellipse cx="69" cy="66" rx="11" ry="8" fill="#2B7FE8" ${cizg}/>` });
NESNELER.push("sarki"); Object.assign(VARSAYILAN, { sarki: [] });
/** Atölyelerde yıldız günde bir kez: serbest üretim yarışa dönmesin. */
function gunYildiz(id, n) { const b = nesB(id); if (b.g === bugun()) { kaydet(); return 0; } b.g = bugun(); yildizVer(n, id); return n; }
const NOTAAD = ["do", "do♯", "re", "re♯", "mi", "fa", "fa♯", "sol", "sol♯", "la", "la♯", "si"], NOTARENK = { 0: "#E8503A", 2: "#FF9F43", 4: "#FFD43B", 5: "#51B85A", 7: "#38A9DB", 9: "#5F6FE0", 11: "#C36BD6" }, beyazMi = m => (m % 12) in NOTARENK;

// ---- ses ----
const MZ = { c: null, ana: null, z: [], cal: null };
/** Ses yolunu açar (dokunuşla çağrılmalı). Ses yoksa null. */
function mzAc() {
  if (!MZ.c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { MZ.c = new A(); } catch (x) { return null; } }
  if (MZ.dur || MZ.c.state === "suspended") { MZ.dur = 0; MZ.c.resume(); }
  if (!MZ.ana) { const k = MZ.c.createDynamicsCompressor(), g = MZ.c.createGain(); g.gain.value = .55; g.connect(k); k.connect(MZ.c.destination); MZ.ana = g; }
  DURDUR = mzSus; return MZ.c;
}
/** Çalan ne varsa hemen keser: bekleyen notalar ana yoldan koparılır. */
function mzSus() { clearInterval(MZ.cal); MZ.cal = null; MZ.z.forEach(clearTimeout); MZ.z = []; if (MZ.ana) { try { MZ.ana.disconnect(); } catch (x) {} MZ.ana = null; } if (MZ.c && MZ.c.state === "running") { MZ.dur = 1; /* suspend hemen işlemez; mzAc bunu bilip yeniden açar */ MZ.c.suspend(); } if (SK) SK.cal = 0; const t = S.t; if (t && t.dinle) { t.dinle = 0; t.i = 0; } if (t && t.id === "mzkulak" && t.asama === "dinle") t.asama = "bekle"; }
const mzSonra = (f, ms) => { const z = setTimeout(() => { MZ.z = MZ.z.filter(x => x !== z); f(); }, ms); MZ.z.push(z); };
document.addEventListener("visibilitychange", () => { if (document.hidden && MZ.ana) { mzSus(); if (window.mzDurdu) window.mzDurdu(); } });
const CALGI = [["piyano", "Piyano"], ["flut", "Flüt"], ["can", "Çan"], ["kutu", "Oyun kutusu"]], frek = m => 440 * Math.pow(2, (m - 69) / 12);
function osil(tur, f, t, sn, v, atak) { const c = MZ.c, o = c.createOscillator(), g = c.createGain(); o.type = tur; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (atak || .006)); g.gain.exponentialRampToValueAtTime(.0001, t + sn); o.connect(g); g.connect(MZ.ana); o.start(t); o.stop(t + sn + .03); return o; }
/** m: MIDI numarası (60 = do), t: ses saatinde vakit, sn: süre */
function notaCal(m, t, sn, calgi) {
  if (!mzAc()) return; const f = frek(m); t = Math.max(MZ.c.currentTime, t || 0); sn = sn || .9;
  if (calgi === "flut") { osil("sine", f, t, sn + .15, .45, .05); osil("triangle", f * 2, t, sn, .05, .06); }
  else if (calgi === "can") { osil("sine", f * 2, t, sn + 1, .3); osil("sine", f * 5.4, t, .5, .09); osil("sine", f, t, sn + .6, .18); }
  else if (calgi === "kutu") osil("square", f, t, Math.max(.12, sn * .8), .13);
  else { osil("triangle", f, t, sn + .5, .5); osil("sine", f * 2, t, sn * .7 + .2, .14); osil("sine", f * 3, t, .25, .06); }
}
let GURULTU = null;
function hisir(t, sn, v, tur, f) { const c = MZ.c; if (!GURULTU) { GURULTU = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = GURULTU.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); s.buffer = GURULTU; k.type = tur; k.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + sn); s.connect(k); k.connect(g); g.connect(MZ.ana); s.start(t); s.stop(t + sn + .02); }
const VURMALI = [["bas", "Büyük davul", "#E8503A"], ["tram", "Trampet", "#FF9F43"], ["zil", "Zil", "#FFD43B"], ["aczil", "Açık zil", "#F2E27A"], ["tom1", "İnce davul", "#38A9DB"], ["tom2", "Kalın davul", "#5F6FE0"], ["carp", "Çarpma zil", "#51B85A"], ["alkis", "Alkış", "#C36BD6"]];
function vurCal(ad, t) {
  if (!mzAc()) return; t = Math.max(MZ.c.currentTime, t || 0); const in_ = (f1, f2, sn, v) => osil("sine", f1, t, sn, v, .003).frequency.exponentialRampToValueAtTime(f2, t + sn * .6);
  if (ad === "bas") in_(150, 45, .34, .95); else if (ad === "tram") { hisir(t, .18, .5, "highpass", 1400); in_(220, 150, .1, .35); } else if (ad === "zil") hisir(t, .06, .3, "highpass", 7500); else if (ad === "aczil") hisir(t, .4, .28, "highpass", 7000);
  else if (ad === "tom1") in_(260, 150, .3, .7); else if (ad === "tom2") in_(150, 85, .4, .8); else if (ad === "carp") hisir(t, 1.3, .35, "highpass", 4500); else [0, .014, .03].forEach(d => hisir(t + d, .12, .38, "bandpass", 1500));
}

// ---- ezgiler ----
/** Nota: "C4:1.5" → ad, oktav, vuruş (yazılmazsa 1); "-" sus. v: bir vuruşun saniyesi. Kaynakları README'de. */
const EZGI = [
  { id: "yildiz", ad: "Küçük Yıldız", kim: "Eski Fransız ezgisi", v: .5, n: "C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2" },
  { id: "kuzu", ad: "Küçük Kuzu", kim: "Eski Amerikan ezgisi", v: .45, n: "E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:4" },
  { id: "ay", ad: "Ay Işığında", kim: "Eski Fransız ezgisi", v: .45, n: "C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4 C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4 D4 D4 D4 D4 A3:2 A3:2 D4 C4 B3 A3 G3:4 C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4" },
  { id: "cift", ad: "Çiftlik Ezgisi", kim: "Eski Amerikan halk ezgisi", v: .42, n: "G4 G4 G4 D4 E4 E4 D4:2 B4 B4 A4 A4 G4:3 D4 G4 G4 G4 D4 E4 E4 D4:2 B4 B4 A4 A4 G4:4" },
  { id: "kardes", ad: "Kardeş Jacques", kim: "Eski Fransız ezgisi", v: .45, n: "C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2" },
  { id: "londra", ad: "Londra Köprüsü", kim: "Eski İngiliz ezgisi", v: .4, n: "G4:1.5 A4:.5 G4 F4 E4 F4 G4:2 D4 E4 F4:2 E4 F4 G4:2 G4:1.5 A4:.5 G4 F4 E4 F4 G4:2 D4:2 G4:2 E4 C4:3" },
  { id: "nese", ad: "Neşeye Övgü", kim: "Beethoven, 1824", v: .42, n: "E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2" },
  { id: "aziz", ad: "Bando Geçiyor", kim: "Eski Amerikan ezgisi", v: .36, n: "C4 E4 F4 G4:4 -:1 C4 E4 F4 G4:4 -:1 C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:4 -:1 E4 E4 D4 C4:3 C4 E4:2 G4:2 G4 F4:4 E4 F4 G4:2 E4:2 C4:2 D4:2 C4:4" },
  { id: "sabah", ad: "Sabah", kim: "Grieg, 1875", v: .4, n: "G4 E4 D4 C4 D4 E4 G4 E4 D4 C4 D4:.5 E4:.5 D4:.5 E4:.5 G4 E4 G4 A4 E4 A4 G4 E4 D4 C4:3" },
  { id: "yenidunya", ad: "Yeni Dünya", kim: "Dvořák, 1893", v: .6, n: "E4:1.5 G4:.5 G4:2 E4:1.5 D4:.5 C4:2 D4 E4 G4:1.5 E4:.5 D4:4 E4:1.5 G4:.5 G4:2 E4:1.5 D4:.5 C4:2 D4 E4 D4:1.5 C4:.5 C4:4" },
  { id: "ninni", ad: "Ninni", kim: "Brahms, 1868", v: .55, n: "E4:.5 E4:.5 G4:1.5 E4:.5 E4 G4:2 E4:.5 G4:.5 C5 B4:1.5 A4:.5 A4 G4 D4:.5 E4:.5 F4 D4 D4:.5 E4:.5 F4:2 D4:.5 F4:.5 B4:.5 A4:.5 G4 B4 C5:2 C4:.5 C4:.5 C5:2 A4:.5 F4:.5 G4:2 E4:.5 C4:.5 F4 G4 A4 G4:2 C4:.5 C4:.5 C5:2 A4:.5 F4:.5 G4:2 E4:.5 C4:.5 F4 E4 D4 C4:2" }
];
const NOTA0 = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "C4:1.5 -:1" → [{m, s}] (sus: m 0) */
const ezgiCoz = n => n.split(" ").map(x => { const q = /^(-|([A-G])(#?)(\d))(?::([\d.]+))?$/.exec(x); return { m: q[1] === "-" ? 0 : 12 * (Number(q[4]) + 1) + NOTA0[q[2]] + (q[3] ? 1 : 0), s: Number(q[5] || 1) }; });
/** Beyaz tuşlar: en az 8 tane, ilk tuştan başlayarak */
function tuslar(ilk, n) { const l = []; for (let m = ilk; l.length < n; m++) if (beyazMi(m)) l.push(m); return l; }
const ezgiTus = l => { const v = l.filter(x => x.m).map(x => x.m), en = Math.min(...v, 60), son = Math.max(...v); let n = 8; while (tuslar(en, n)[n - 1] < son) n++; return tuslar(en, n); };

// ---- menü ----
SAYFA.muzik = { ciz: () => { const e = nesB("muzik").ezgi || {}; return ust("Müzik Atölyesi") + `<div class="grp">${satir("mzac", "cal", "Piyano", "Renkli tuşlar, birkaç parmakla birden", 'data-v="mzpiyano"')}${satir("mzac", "cal", "Davul takımı", "Sekiz vurmalı", 'data-v="mzdavul"')}${satir("mzac", "cal", "Şarkımı yap", "Kutuları doldur, döngü çalsın", 'data-v="mzsarki"')}${satir("mzac", "cal", "Dinle ve tekrarla", "En uzun sıran: " + (nesB("muzik").kulak || 0) + " nota", 'data-v="mzkulak"')}</div><h2 class="bs">Notayı izle, ezgiyi çal</h2><div class="grp">${EZGI.map(x => `<button class="sat" data-a="mzezgi" data-v="${x.id}"><span><b>${kac(x.ad)}</b><small>${kac(x.kim)}</small></span><b style="color:#E0A100;white-space:nowrap">${"★".repeat(e[x.id] || 0)}</b></button>`).join("")}</div>${K.sarki.length ? `<h2 class="bs">Şarkılarım</h2><div class="grp">${K.sarki.slice().reverse().map(x => `<div class="sat"><button style="flex:1;min-width:0;min-height:44px" data-a="mzsac" data-v="${x.id}"><b>${kac(x.ad)}</b><small style="display:block">${x.n} adım · aç ve çal</small></button>${yuv("mzssil", "cop", "Sil", `data-v="${x.id}"`)}</div>`).join("")}</div>` : ""}<p class="dip">Sesler telefonda üretilir, internet gerekmez. Yanındakiler rahatsız olmasın diye sesi kısık tut.</p>`; } };

// ---- piyano ----
const MP = { calgi: "piyano", okt: 0 };
function pyTus(l) { const w = 100 / l.length; return `<div class="py" id="py">${l.map(m => `<div class="by" data-n="${m}" style="background:${NOTARENK[m % 12]}" role="button" aria-label="${NOTAAD[m % 12]}"><b>${NOTAAD[m % 12]}</b></div>`).join("")}${l.slice(0, -1).map((m, i) => l[i + 1] - m === 2 ? `<div class="sy" data-n="${m + 1}" style="left:${((i + 1) * w - w * .3).toFixed(2)}%;width:${(w * .6).toFixed(2)}%" role="button" aria-label="${NOTAAD[(m + 1) % 12]}"></div>` : "").join("")}</div>`; }
/** Çoklu dokunma: her parmak kendi tuşunu tutar, kayınca yeni tuş çalar. */
function pyBagla(is) {
  const el = $("#py"); if (!el) return; const P = {}, bul = e => { const x = document.elementFromPoint(e.clientX, e.clientY), t = x && x.closest("[data-n]"); return t && el.contains(t) ? t : null; }, yak = () => { const l = Object.keys(P).map(k => P[k]); $$("[data-n]", el).forEach(t => t.classList.toggle("bas", l.includes(t))); };
  el.onpointerdown = e => { e.preventDefault(); const t = bul(e); if (!t) return; P[e.pointerId] = t; try { el.setPointerCapture(e.pointerId); } catch (x) {} yak(); is(Number(t.dataset.n)); };
  el.onpointermove = e => { if (!(e.pointerId in P)) return; const t = bul(e); if (t && t !== P[e.pointerId]) { P[e.pointerId] = t; yak(); is(Number(t.dataset.n)); } };
  el.onpointerup = el.onpointercancel = el.onlostpointercapture = e => { if (e.pointerId in P) { delete P[e.pointerId]; yak(); } }; el.oncontextmenu = () => false;
}
const pyYak = (m, ms) => { const t = $(`#py [data-n="${m}"]`); if (!t) return; t.classList.add("bas"); mzSonra(() => t.classList.remove("bas"), ms); };
SAYFA.mzpiyano = { tam: true, kapandi: mzSus, ciz: () => ust("Piyano") + `${cipler("mzcalgi", CALGI, MP.calgi, true)}<div class="pyk">${pyTus(tuslar(60 + MP.okt * 12, innerWidth >= 560 ? 15 : 8))}</div>${bolme("mzokt", [[-1, "Kalın"], [0, "Orta"], [1, "İnce"]], MP.okt)}<div style="height:8px;flex:none"></div>`, acildi: () => pyBagla(m => notaCal(m, 0, 1, MP.calgi)), yenilendi: () => pyBagla(m => notaCal(m, 0, 1, MP.calgi)) };

// ---- notayı izle ----
/** Beş çizgi: do4 = 0. basamak; bir basamak 5 birim. */
function portre(l, i) {
  const bas = Math.floor(i / 8) * 8, p = l.slice(bas, bas + 8), y = m => { const b = Math.floor((m - 60) / 12) * 7 + [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][(m % 12)]; return 80 - b * 5; };
  return `<svg class="portre" viewBox="0 0 320 116" aria-hidden="true">${[30, 40, 50, 60, 70].map(k => `<path d="M6 ${k}h308" stroke="#8C97AD" stroke-width="1.5"/>`).join("")}${p.map((x, k) => { const X = 26 + k * 38, Y2 = y(x.m), sn = bas + k; let ek = ""; for (let q = 80; q <= Y2; q += 10) ek += `<path d="M${X - 13} ${q}h26" stroke="#8C97AD" stroke-width="1.5"/>`; const bos_ = x.s >= 2, r = NOTARENK[x.m % 12]; return `${sn === i ? `<rect x="${X - 17}" y="8" width="34" height="100" rx="9" fill="#FFF0C2" stroke="#1D2540" stroke-width="2"/>${[30, 40, 50, 60, 70].map(q => `<path d="M${X - 16} ${q}h32" stroke="#8C97AD" stroke-width="1.5"/>`).join("")}` : ""}${ek}<g opacity="${sn < i ? .3 : 1}"><ellipse cx="${X}" cy="${Y2}" rx="8" ry="6" fill="${bos_ ? "#fff" : r}" stroke="${bos_ ? r : "#1D2540"}" stroke-width="${bos_ ? 3.5 : 1.5}"/>${x.s < 4 ? `<path d="M${Y2 < 50 ? X - 7.5 : X + 7.5} ${Y2}v${Y2 < 50 ? 30 : -30}" stroke="#1D2540" stroke-width="2"/>` : ""}</g>`; }).join("")}</svg>`;
}
SAYFA.mzezgi = { tam: true, kapandi: mzSus, ciz: () => { const t = S.t; if (!t || t.id !== "mzezgi") return ust("Ezgi"); return ust(t.e.ad, yuv("mzdinle", t.dinle ? "stop" : "ses", t.dinle ? "Durdur" : "Dinle")) + `<div id="mzu">${ezgiUst()}</div><div class="pyk">${pyTus(t.tus)}</div><p class="not" style="text-align:center">Parlayan tuşa bas. İçi boş notalar daha uzun sürer.</p>`; }, acildi: () => ezgiBagla(), yenilendi: () => ezgiBagla() };
const ezgiUst = () => { const t = S.t; return portre(t.l, Math.min(t.i, t.l.length - 1)) + `<div class="cubuk"><i style="width:${t.i / t.l.length * 100}%"></i></div>`; };
function ezgiIsaret() { const t = S.t, u = $("#mzu"); if (u) u.innerHTML = ezgiUst(); $$("#py [data-n]").forEach(x => x.classList.toggle("pysira", !t.dinle && t.i < t.l.length && Number(x.dataset.n) === t.l[t.i].m)); }
function ezgiBagla() {
  ezgiIsaret(); pyBagla(m => { const t = S.t; if (!t || t.id !== "mzezgi") return; if (t.dinle) { mzSus(); t.dinle = 0; t.i = 0; ciz(); return; } if (t.i >= t.l.length) return; notaCal(m, 0, .8, "piyano"); if (m === t.l[t.i].m) { t.i++; ezgiIsaret(); if (t.i === t.l.length) mzSonra(() => { if (S.t !== t || !ustSayfa() || ustSayfa().ad !== "mzezgi") return; const n = t.y <= t.l.length * .1 ? 3 : t.y <= t.l.length * .35 ? 2 : 1, b = nesB("muzik"); if (!duzNesne(b.ezgi)) b.ezgi = {}; b.ezgi[t.e.id] = Math.max(n, b.ezgi[t.e.id] || 0); turBitti("muzik", n, t.e.ad + ": " + t.l.length + " nota çaldın" + (t.y ? ", " + t.y + " kez şaşırdın." : ", hiç şaşırmadın!")); }, 700); } else { t.y++; yerel("titre", 25); } });
}
function ezgiDinle() { const t = S.t, c = mzAc(); if (!c) { serit("Bu telefonda ses açılamadı"); return; } t.dinle = 1; t.i = 0; ciz(); let z = 0; t.ham.forEach(x => { const s = x.s * t.e.v; if (x.m) { const no = t.ham.slice(0, t.ham.indexOf(x)).filter(q => q.m).length; mzSonra(() => { notaCal(x.m, 0, s * .9, "piyano"); pyYak(x.m, s * 850); t.i = no; ezgiIsaret(); }, z * 1000 + 250); } z += s; }); mzSonra(() => { t.dinle = 0; t.i = 0; ciz(); }, z * 1000 + 500); }

// ---- davul ----
SAYFA.mzdavul = { tam: true, kapandi: mzSus, ciz: () => ust("Davul takımı") + `<div class="dvl" id="dvl">${VURMALI.map(v => `<div data-v="${v[0]}" style="background:${v[2]}" role="button" aria-label="${v[1]}"><b>${v[1]}</b></div>`).join("")}</div><p class="not" style="text-align:center">Birkaç parmağınla birden vurabilirsin.</p>`, acildi: () => dvlBagla(), yenilendi: () => dvlBagla() };
function dvlBagla() { $$("#dvl [data-v]").forEach(b => { b.onpointerdown = e => { e.preventDefault(); vurCal(b.dataset.v); b.classList.remove("vur"); void b.offsetWidth; b.classList.add("vur"); }; b.oncontextmenu = () => false; }); }

// ---- şarkı yap ----
const SATIR = [["zil", "Zil", "#FFD43B"], ["tram", "Tram.", "#FF9F43"], ["bas", "Davul", "#E8503A"], [72, "do"], [71, "si"], [69, "la"], [67, "sol"], [65, "fa"], [64, "mi"], [62, "re"], [60, "do"]], HIZ = [[150, "Yavaş"], [200, "Orta"], [260, "Hızlı"]];
const bosSarki = () => ({ id: "", ad: "", n: 8, h: 200, m: SATIR.map(() => Array(16).fill(0)), calgi: "piyano" }), satirRenk = s => s[2] || NOTARENK[s[0] % 12];
let SK = null;
function sarkiTemizle() { K.sarki = K.sarki.filter(x => typeof x.id === "string" && Array.isArray(x.m) && x.m.length === SATIR.length && x.m.every(s => typeof s === "string" && /^[01]{16}$/.test(s))); K.sarki.forEach(x => { x.ad = typeof x.ad === "string" && x.ad ? x.ad.slice(0, 30) : "Şarkım"; x.n = x.n === 16 ? 16 : 8; if (!HIZ.some(h => h[0] === x.h)) x.h = 200; if (!CALGI.some(c => c[0] === x.calgi)) x.calgi = "piyano"; }); }
const genisMi = () => innerWidth >= 560, skSut = () => genisMi() || SK.n === 8 ? [0, SK.n] : SK.s ? [8, 16] : [0, 8];
SAYFA.mzsarki = { kapandi: () => { mzSus(); if (SK) SK.cal = 0; }, ciz: () => {
  if (!SK) SK = bosSarki(); const [a, b] = skSut(), u = b - a;
  return ust(SK.ad || "Şarkımı yap", yuv("mztemiz", "cop", "Hepsini sil")) + `<div class="cift" style="margin-top:0"><button class="ana" data-a="mzcal">${ik(SK.cal ? "stop" : "cal")}${SK.cal ? "Durdur" : "Çal"}</button><button class="iki" data-a="mzkay">Kaydet</button></div>${SK.n === 16 && !genisMi() ? bolme("mzbol", [[0, "1 – 8"], [1, "9 – 16"]], SK.s || 0) : ""}<div class="rtm" id="rtm">${SATIR.map((s, i) => `<div class="rs1 ${i === 3 ? "mzara" : ""}"><b>${s[1]}</b>${Array.from({ length: u }, (x, k) => { const j = a + k; return `<button data-a="mzkutu" data-v="${i}" data-n="${j}" aria-label="${s[1]} ${j + 1}. adım" aria-pressed="${!!SK.m[i][j]}" class="${j % 4 ? "" : "dort"} ${SK.m[i][j] ? "d" : ""}" style="color:${satirRenk(s)}"></button>`; }).join("")}</div>`).join("")}</div>
  ${bolme("mzadim", [[8, "8 adım"], [16, "16 adım"]], SK.n)}${bolme("mzhiz", HIZ, SK.h)}${cipler("mzsc", CALGI, SK.calgi, true)}<button class="iki genis" data-a="mzornek">Örnek ritim koy</button><p class="not">Kutuya dokun, dolsun. Üst üste gelenler birlikte çalar.</p>`; } };
function sarkiCal() {
  const c = mzAc(); if (!c) { serit("Bu telefonda ses açılamadı"); return; } SK.cal = 1; let j = 0, t = c.currentTime + .08;
  const adim = () => 60 / SK.h, is = () => { while (t < c.currentTime + .18) { if (j >= SK.n) j = 0; const k = j; SATIR.forEach((s, i) => { if (SK.m[i][k]) typeof s[0] === "string" ? vurCal(s[0], t) : notaCal(s[0], t, adim() * .95, SK.calgi); }); mzSonra(() => { if (SK.n === 16 && !genisMi() && k % 8 === 0 && (SK.s || 0) !== k / 8) { SK.s = k / 8; ciz(); } $$("#rtm button").forEach(b => b.classList.toggle("simdi", Number(b.dataset.n) === k)); }, Math.max(0, (t - c.currentTime) * 1000)); t += adim(); j++; } };
  clearInterval(MZ.cal); MZ.cal = setInterval(is, 50); is(); ciz();
}
window.mzDurdu = () => { if (S.gzcal) gzDur(); if (ustSayfa() && /^mz/.test(ustSayfa().ad)) ciz(); };

// ---- dinle ve tekrarla ----
const KLK = [60, 64, 67, 72, 62, 69];
SAYFA.mzkulak = { tam: true, kapandi: mzSus, acildi: () => { S.t = { id: "mzkulak", l: [], i: 0, hak: 3, asama: "bekle" }; ciz(); }, ciz: () => { const t = S.t; if (!t || t.id !== "mzkulak") return ust("Dinle ve tekrarla"); const n = t.l.length >= 5 ? 6 : 4; return ust("Dinle ve tekrarla", `<b aria-label="${t.hak} hak">${"♥".repeat(t.hak)}</b>`) + `<div class="bilgi"><span>${t.l.length ? t.l.length + " nota" : "Hazır mısın?"}</span><span id="klkd">${klkSoz()}</span></div><div class="dvl klk" id="klk">${KLK.slice(0, n).map(m => `<div data-n="${m}" style="background:${NOTARENK[m % 12]}" role="button" aria-label="${NOTAAD[m % 12]}"><b>${NOTAAD[m % 12]}${m === 72 ? " (ince)" : ""}</b></div>`).join("")}</div><button class="ana genis" data-a="mzkbas" style="margin-bottom:16px" ${t.asama === "dinle" ? "disabled" : ""}>${t.l.length ? "Yeniden dinle" : "Başla"}</button>`; }, yenilendi: () => klkBagla() };
const klkSoz = () => ({ bekle: "Düğmeye dokun", dinle: "Dinle…", sen: "Sıra sende!" })[S.t.asama];
const klkYak = (m, ms) => { const e = $(`#klk [data-n="${m}"]`); if (e) { e.classList.add("yan"); setTimeout(() => e.classList.remove("yan"), ms); } };
function klkCal() { const t = S.t; if (!mzAc()) { serit("Bu telefonda ses açılamadı"); return; } t.asama = "dinle"; t.i = 0; ciz(); const h = Math.max(420, 700 - t.l.length * 35); t.l.forEach((m, i) => mzSonra(() => { notaCal(m, 0, h / 1300, "piyano"); klkYak(m, h * .7); }, 450 + i * h)); mzSonra(() => { t.asama = "sen"; ciz(); }, 450 + t.l.length * h); }
function klkEkle() { const t = S.t, n = t.l.length + 1 >= 5 ? 6 : 4; let m; do m = KLK[rast(n)]; while (t.l.length > 1 && m === t.l[t.l.length - 1] && m === t.l[t.l.length - 2]); t.l.push(m); }
function klkBit() { const t = S.t, n = t.en || 0, b = nesB("muzik"); if (n > (b.kulak || 0)) b.kulak = n; turBitti("muzik", n >= 7 ? 3 : n >= 4 ? 2 : 1, n ? n + " notalık sırayı aklında tuttun." : "Bir dahaki sefere daha uzun olur."); }
function klkBagla() { $$("#klk [data-n]").forEach(b => { b.onpointerdown = e => { e.preventDefault(); const t = S.t, m = Number(b.dataset.n); if (!t || t.asama === "dinle") return; notaCal(m, 0, .6, "piyano"); klkYak(m, 180); if (t.asama !== "sen") return; if (m === t.l[t.i]) { t.i++; if (t.i === t.l.length) { t.en = Math.max(t.en || 0, t.l.length); t.asama = "bekle"; if (t.l.length >= 9) { mzSonra(klkBit, 700); return; } mzSonra(() => { klkEkle(); klkCal(); }, 900); const d = $("#klkd"); if (d) d.textContent = "Doğru!"; } } else { t.hak--; t.asama = "bekle"; yerel("titre", 60); if (t.hak <= 0) mzSonra(klkBit, 600); else { serit("Olmadı. Bir daha dinle."); mzSonra(klkCal, 900); } ciz(); } }; }); }

Object.assign(EYLEM, {
  mzac: d => { S.t = null; if (d.v === "mzsarki" && SK && SK.id) SK = null; sayfaAc(d.v); }, mzcalgi: d => { MP.calgi = d.v; ciz(); }, mzokt: d => { MP.okt = Number(d.v); ciz(); },
  mzezgi: d => { const e = EZGI.find(x => x.id === d.v), ham = ezgiCoz(e.n), l = ham.filter(x => x.m); S.t = { id: "mzezgi", e, ham, l, tus: ezgiTus(l), i: 0, y: 0, dinle: 0 }; sayfaAc("mzezgi"); }, mzdinle: () => { const t = S.t; if (t.dinle) { mzSus(); t.dinle = 0; t.i = 0; ciz(); } else ezgiDinle(); },
  mzkutu: (d, b) => { const i = Number(d.v), j = Number(d.n), v = SK.m[i][j] = SK.m[i][j] ? 0 : 1; b.classList.toggle("d", !!v); b.setAttribute("aria-pressed", !!v); if (v && !SK.cal) typeof SATIR[i][0] === "string" ? vurCal(SATIR[i][0]) : notaCal(SATIR[i][0], 0, .4, SK.calgi); },
  mzcal: () => { if (SK.cal) { mzSus(); SK.cal = 0; ciz(); } else sarkiCal(); }, mzbol: d => { SK.s = Number(d.v); ciz(); }, mzadim: d => { SK.n = Number(d.v); SK.s = 0; ciz(); }, mzhiz: d => { SK.h = Number(d.v); ciz(); }, mzsc: d => { SK.calgi = d.v; ciz(); },
  mzornek: () => { [0, 1, 2].forEach(i => SK.m[i].fill(0)); for (let j = 0; j < 16; j++) { SK.m[0][j] = j % 2 ? 0 : 1; SK.m[1][j] = j % 8 === 4 ? 1 : 0; SK.m[2][j] = j % 8 === 0 || j % 16 === 10 ? 1 : 0; } ciz(); },
  mztemiz: () => sor("Bütün kutular boşalsın mı?", "Boşalt", () => { SK.m = SATIR.map(() => Array(16).fill(0)); ciz(); }),
  mzkay: () => { if (!SK.m.some(s => s.slice(0, SK.n).some(Boolean))) { serit("Önce birkaç kutu doldur"); return; } pencere("mzkay", `<h2>Şarkını kaydet</h2><form id="f_mz">${alan("mz_ad", "Şarkının adı", SK.ad || "Şarkım " + (K.sarki.length + 1), 'maxlength="30"')}<button class="ana genis">Kaydet</button></form>`); },
  mzsac: d => { const x = K.sarki.find(y => y.id === d.v); if (!x) return; SK = { id: x.id, ad: x.ad, n: x.n, h: x.h, calgi: x.calgi, m: x.m.map(s => s.split("").map(Number)) }; sayfaAc("mzsarki"); sarkiCal(); }, mzssil: d => sor("Şarkı silinsin mi?", "Sil", () => { K.sarki = K.sarki.filter(x => x.id !== d.v); if (SK && SK.id === d.v) SK = null; kaydet(); ciz(); }),
  mzkbas: () => { const t = S.t; if (t.asama === "dinle") return; mzSus(); if (!t.l.length) { klkEkle(); klkEkle(); } klkCal(); }
});
GONDER.f_mz = () => { const ad = deger("mz_ad").trim().slice(0, 30) || "Şarkım", y = { id: SK.id || "sar" + Date.now().toString(36), ad, n: SK.n, h: SK.h, calgi: SK.calgi, m: SK.m.map(s => s.join("")) }, i = K.sarki.findIndex(x => x.id === y.id); if (i < 0 && K.sarki.length >= 30) { serit("En çok 30 şarkı saklanır. Önce birini sil."); return; } if (i < 0) K.sarki.push(y); else K.sarki[i] = y; SK.id = y.id; SK.ad = ad; pencereKapat(); const n = gunYildiz("muzik", 2); ciz(); serit(n ? "Şarkın kaydedildi! 2 yıldız senin." : "Şarkın kaydedildi!"); };
ROZET.push(["muzik", "🎵", "Küçük besteci", () => K.sarki.length >= 3 || oynaNo("muzik") >= 10]);
