"use strict";
/* Bowling ve Mini Golf: parmakla atış, aynı cihazda sırayla dört kişiye kadar. */
OYUNLAR.push({ id: "bowling", ad: "Bowling", alt: "Kaydır, lobutları devir", renk: "#FFD3C2", resim: `<path d="M34 22c0-10 14-10 14 0 0 8-4 10-3 18 2 10 8 14 8 26 0 8-3 16-6 20H35c-3-4-6-12-6-20 0-12 6-16 8-26 1-8-3-10-3-18z" fill="#fff" ${cizg}/><path d="M36 36h10" stroke="#E8503A" stroke-width="5"/><circle cx="66" cy="68" r="19" fill="#2B7FE8" ${cizg}/><circle cx="62" cy="60" r="2.500" fill="#1D2540"/><circle cx="70" cy="59" r="2.500" fill="#1D2540"/><circle cx="67" cy="67" r="2.500" fill="#1D2540"/>` },
  { id: "golf", ad: "Mini Golf", alt: "Dokuz delik, garip engeller", renk: "#BFE8C8", resim: `<path d="M10 74q40-22 80 0v14H10z" fill="#6DB36A" ${cizg}/><ellipse cx="62" cy="72" rx="11" ry="4" fill="#1D2540"/><path d="M62 72V18" ${cizg}/><path d="M62 18l26 9-26 9z" fill="#E8503A" ${cizg}/><circle cx="30" cy="70" r="7" fill="#fff" ${cizg}/>` });
/* ---- oyuncular ---- */
const OYRENK = ["#2B7FE8", "#E8503A", "#2B8A3E", "#8E44AD"];
const oyuncuAd = i => i ? "Oyuncu " + (i + 1) : cocuk();
S.kisi = 1; const kisiSec = () => `<h2 class="bs">Kaç kişi?</h2>${bolme("kisisec", [[1, "1"], [2, "2"], [3, "3"], [4, "4"]], S.kisi)}`;
EYLEM.kisisec = d => { S.kisi = Number(d.v); ciz(); };
const siraYaz = (i, n, ek) => `<span style="display:flex;align-items:center"><i style="width:18px;height:18px;border-radius:50%;background:${n > 1 ? OYRENK[i] : "#fff"};border:2px solid var(--murek);margin-right:8px"></i>${n > 1 ? kac(oyuncuAd(i)) + ", sıra sende" : ek || ""}</span>`;

/* ---- Bowling: 5 kare, gerçek puanlama ---- */
const PISTLER = [["Mahalle salonu", "Düz ve sakin bir pist"], ["Buz pisti", "Top çok kayar, kavis artar"], ["Ördekli pist", "Ördek geçerken atma!"], ["Direkli pist", "Direklerin arasından geçir"], ["Rüzgârlı iskele", "Rüzgâr topu iter, bayrağa bak"]];
/** Atış listesinden kareler: [{a: atışlar, p: toplam ya da null, t: bitti mi}] */
function bowlKare(r) { const l = []; let i = 0, top = 0, bel = true; for (let f = 0; f < 5; f++) { const son = f === 4, x = r[i], y = r[i + 1], z = r[i + 2]; let a, t, p = null; if (son) { a = r.slice(i, i + 3); t = a.length === 3 || a.length === 2 && x + y < 10; if (t) p = a.reduce((q, w) => q + w, 0); } else if (x === 10) { a = [10]; t = true; if (z !== undefined) p = 10 + y + z; i++; } else { a = r.slice(i, i + 2); t = a.length === 2; if (t) p = x + y < 10 ? x + y : z !== undefined ? 10 + z : null; i += 2; } if (p == null) bel = false; if (bel) top += p; l.push({ a, t, p: bel ? top : null }); } return l; }
/** Yeni atıştan önce lobutlar yeniden dizilir mi */
function bowlDiz(r) { const k = bowlKare(r), i = k.findIndex(x => !x.t); if (i < 0) return true; const a = k[i].a; return !a.length || i === 4 && (a.length === 1 && a[0] === 10 || a.length === 2 && (a[0] !== 10 || a[1] === 10)); }
let BO = null; const PK = [150, 34, 266];                                   /* pist: orta x, sol ve sağ kenar */
const lobYer = () => { const l = []; for (let s = 0; s < 4; s++) for (let i = 0; i <= s; i++) l.push({ x: 150 + (i - s / 2) * 34, y: 118 - s * 28, vx: 0, vy: 0, dus: 0, z: 0 }); return l; };
function bowlYeni(pist, n) { BO = { pist, n, r: Array.from({ length: n }, () => []), s: 0, lob: lobYer(), top: null, z: 0, bek: 0, iz: [], ruz: (Math.random() * 2 - 1) * 60, ac: "", bit: 0, yas: nesB("bowling").yas !== 0 }; }
const ordekX = z => 150 + Math.sin(z * .9) * 95;
function bowlAt(x, yon, hiz, kavis) { if (!BO || BO.top || BO.bek || BO.bit) return; const h = Math.max(230, Math.min(620, hiz)), a = Math.max(-.5, Math.min(.5, yon)); BO.top = { x: Math.max(PK[1] + 14, Math.min(PK[2] - 14, x)), y: 440, vx: Math.sin(a) * h, vy: -Math.cos(a) * h, k: Math.max(-1, Math.min(1, kavis)) * (BO.pist === 1 ? 260 : 150), oluk: 0, d: 0, z: 0 }; BO.ac = ""; }
function bowlAdim(dt) {
  if (!BO) return; BO.z += dt; const t = BO.top;
  if (t) {
    t.z += dt; t.d += Math.hypot(t.vx, t.vy) * dt;
    if (!t.oluk) { t.vx += (t.k * (t.y < 380 ? 1 : 0) + (BO.pist === 4 ? BO.ruz : 0)) * dt; if (BO.pist !== 1) { t.vy *= 1 - .12 * dt; } } t.x += t.vx * dt; t.y += t.vy * dt;
    if (!t.oluk && (t.x < PK[1] + 12 || t.x > PK[2] - 12)) { if (BO.yas) { t.x = t.x < 150 ? PK[1] + 12 : PK[2] - 12; t.vx *= -.75; t.k *= .3; } else { t.oluk = 1; t.x = t.x < 150 ? PK[1] - 8 : PK[2] + 8; t.vx = 0; } }
    const eng = BO.pist === 2 ? [[ordekX(BO.z), 270, 15]] : BO.pist === 3 ? [[100, 300, 9], [200, 300, 9], [150, 225, 9]] : []; for (const e of eng) { const dx = t.x - e[0], dy = t.y - e[1], m = Math.hypot(dx, dy), q = 13 + e[2]; if (m < q && !t.oluk) { const nx = dx / (m || 1), ny = dy / (m || 1), v = t.vx * nx + t.vy * ny; if (v < 0) { t.vx -= 1.7 * v * nx; t.vy -= 1.7 * v * ny; if (t.vy > -140) t.vy = -140; } t.x = e[0] + nx * q; t.y = e[1] + ny * q; if (BO.pist === 2 && !t.vak) { t.vak = 1; BO.ac = "Vak!"; } } }
    if (!t.oluk) for (const p of BO.lob) if (!p.al) carpC(t, p, 13, 9, 5, 1);
  }
  const l = BO.lob; for (let i = 0; i < l.length; i++) { const p = l[i]; if (p.al) continue; for (let j = i + 1; j < l.length; j++) if (!l[j].al) carpC(p, l[j], 8, 8, 1, 1); p.x += p.vx * dt; p.y += p.vy * dt; const s = Math.max(0, 1 - 1.6 * dt); p.vx *= s; p.vy *= s; if (p.dus) p.z = Math.min(1, p.z + dt * 4); }
  if (t && !BO.bek && (t.y < -30 || t.z > 5) ) { BO.bek = .9; } if (BO.bek) { BO.bek -= dt; if (BO.bek <= 0) { BO.bek = 0; bowlSay(); } }
}
function carpC(a, b, ra, rb, ma, mb) { const dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy) || .01, q = ra + rb; if (m >= q) return; const nx = dx / m, ny = dy / m, v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (v > 0) { const j = 1.75 * v / (1 / ma + 1 / mb); a.vx -= j / ma * nx; a.vy -= j / ma * ny; b.vx += j / mb * nx; b.vy += j / mb * ny; if (v > 16) { if (ma === 1 && !a.dus) { a.dus = 1; a.yn = nx < 0 ? 1 : -1; } if (!b.dus) { b.dus = 1; b.yn = nx > 0 ? 1 : -1; } } } const o = (q - m) / (ma + mb); a.x -= nx * o * mb; a.y -= ny * o * mb; b.x += nx * o * ma; b.y += ny * o * ma; }
function bowlSay() {
  const n = BO.lob.filter(p => p.dus && !p.al).length, r = BO.r[BO.s], ilk = BO.lob.every(p => !p.al); BO.lob.forEach(p => { if (p.dus) p.al = 1; else { p.vx = p.vy = 0; } }); r.push(n); BO.top = null;
  BO.ac = ilk && n === 10 ? "Hepsi birden!" : BO.lob.every(p => p.al) ? "Kalanlar tamam!" : n ? n + " lobut" : "Boş geçti"; const k = bowlKare(r), i = r.length, kb = k.some(x => x.t && x.a.length && !k.slice(k.indexOf(x) + 1).some(q => q.a.length)) && (!k.find(x => !x.t) || !k.find(x => !x.t).a.length); void i;
  if (BO.r.every(x => bowlKare(x).every(q => q.t))) { BO.bit = 1; return; }
  if (kb) { let g = 0; do { BO.s = (BO.s + 1) % BO.n; } while (bowlKare(BO.r[BO.s]).every(q => q.t) && g++ < 5); BO.lob = lobYer(); BO.ruz = (Math.random() * 2 - 1) * 60; } else if (bowlDiz(r)) BO.lob = lobYer();
}
const bowlTop = r => { const k = bowlKare(r).filter(x => x.p != null); return k.length ? k[k.length - 1].p : 0; };
const atYaz = (a, son) => a.map((x, i) => x === 10 && (!i || son && (a[i - 1] === 10 || i === 2)) ? "X" : i === 1 && a[0] !== 10 && a[0] + x === 10 || son && i === 2 && a[0] === 10 && a[1] !== 10 && a[1] + x === 10 ? "/" : x || "–").join(" ");
const bowlTablo = () => `<table class="tablo">${BO.r.map((r, i) => `<tr><td style="${i === BO.s && !BO.bit ? "background:var(--vur)" : ""}"><i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${OYRENK[i]}"></i>${BO.n > 1 ? " " + (i + 1) : ""}</td>${bowlKare(r).map((k, f) => `<td><small>${atYaz(k.a, f === 4) || "&nbsp;"}</small><br>${k.p == null ? "&nbsp;" : k.p}</td>`).join("")}</tr>`).join("")}</table>`;
function lobCiz(g, p) { if (p.al) return; g.save(); g.translate(p.x, p.y); if (p.dus) g.rotate(p.yn * p.z * 1.4); g.beginPath(); g.moveTo(-5, 7); g.quadraticCurveTo(-11, -4, -4, -15); g.quadraticCurveTo(-7, -27, 0, -27); g.quadraticCurveTo(7, -27, 4, -15); g.quadraticCurveTo(11, -4, 5, 7); g.closePath(); dolu(g, "#fff", 2); g.strokeStyle = "#E8503A"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-3.5, -15); g.lineTo(3.5, -15); g.stroke(); g.restore(); }
function bowlCiz(g) {
  const p = BO.pist, z = BO.z; g.fillStyle = p === 4 ? "#6FC3E8" : p === 1 ? "#A9C7DD" : "#6B4A63"; g.fillRect(0, 0, 300, 480); kutC(g, PK[1] - 18, -5, PK[2] - PK[1] + 36, 500, BO.yas ? "#E8503A" : "#8C93A8", 2.5); kutC(g, PK[1], -5, PK[2] - PK[1], 500, p === 1 ? "#E6F5FC" : p === 4 ? "#D9A86A" : "#F0C98B", 2.5);
  g.strokeStyle = p === 1 ? "rgba(80,150,200,.25)" : "rgba(120,70,20,.25)"; g.lineWidth = 1.5; for (let x = PK[1] + 29; x < PK[2]; x += 29) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 480); g.stroke(); } g.strokeStyle = MRK; g.lineWidth = 2; g.beginPath(); g.moveTo(PK[1], 405); g.lineTo(PK[2], 405); g.stroke(); for (let i = -2; i <= 2; i++) yolC(g, [[150 + i * 40, 340 + Math.abs(i) * 14], [145 + i * 40, 352 + Math.abs(i) * 14], [155 + i * 40, 352 + Math.abs(i) * 14]], "#C9803A", 1);
  if (p === 2) { const x = ordekX(z), y = Math.cos(z * .9) > 0 ? 1 : -1; g.save(); g.translate(x, 270); g.scale(y, 1); g.beginPath(); g.ellipse(0, 2, 16, 11, 0, 0, 7); dolu(g, "#FFD84D", 2.2); yuvC(g, 11, -11, 8, "#FFD84D", 2.2); yolC(g, [[17, -13], [27, -9], [17, -7]], "#F08A24", 2); g.fillStyle = MRK; g.beginPath(); g.arc(13, -13, 1.8, 0, 7); g.fill(); g.restore(); }
  if (p === 3) for (const e of [[100, 300], [200, 300], [150, 225]]) { yuvC(g, e[0], e[1], 9, "#2B8A3E", 2.5); yuvC(g, e[0], e[1] - 6, 9, "#5CBF6A", 2.5); }
  if (p === 4) { const r = BO.ruz / 60; yolC(g, [[150, 210], [150, 170]], null, 3, 1); yolC(g, [[150, 170], [150 + r * 46, 177 + Math.sin(z * 8) * 2], [150, 186]], "#E8503A", 2); }
  const t = BO.top; if (t && t.y < 60) topCiz(g, t); BO.lob.slice().sort((a, b) => a.y - b.y).forEach(q => lobCiz(g, q)); if (t && t.y >= 60) topCiz(g, t); if (!t && !BO.bit) { topCiz(g, { x: BO.nx || 150, y: 440, d: 0 }); if (BO.iz.length > 1) { const a = BO.iz[0], b = BO.iz[BO.iz.length - 1]; g.setLineDash([8, 8]); yolC(g, [[a[0], a[1]], [b[0], b[1]]], null, 3, 1); g.setLineDash([]); } }
  if (BO.ac) { g.globalAlpha = .9; g.fillStyle = "#fff"; g.fillRect(40, 176, 220, 44); g.globalAlpha = 1; g.strokeStyle = MRK; g.lineWidth = 2.5; g.strokeRect(40, 176, 220, 44); yazC(g, BO.ac, 150, 199, 22); }
}
function topCiz(g, t) { yuvC(g, t.x, t.y, 13, OYRENK[BO.s], 2.5); g.save(); g.beginPath(); g.arc(t.x, t.y, 12, 0, 7); g.clip(); g.fillStyle = MRK; const f = (t.d / 13) % 6.283; for (let i = 0; i < 3; i++) { const y = -Math.sin(f + 1) * 9 + (i === 2 ? 5 : 0), v = Math.cos(f + 1) > -.2; if (v) { g.beginPath(); g.arc(t.x + (i - 1) * (i === 2 ? 0 : 4) + (i === 0 ? 0 : i === 1 ? 5 : 0), t.y + y, 1.9, 0, 7); g.fill(); } } g.restore(); }
sahneSayfa("bowloyun", { en: 300, boy: 480, baslik: () => BO ? PISTLER[BO.pist][0] : "", ust: () => BO ? `<div id="btab" style="padding-bottom:8px">${bowlTablo()}</div>` : "", alt: () => BO ? `<p class="not">Topa bas, ileri doğru hızlıca kaydır. Kıvrılarak kaydırırsan top kavis alır.</p>` : "", ciz: g => bowlCiz(g),
  adim: dt => { const e = BO.bit; bowlAdim(dt); if (BO.bit && !e) { const o = BO; setTimeout(() => { if (BO !== o || !ustSayfa() || ustSayfa().ad !== "bowloyun") return; const p = o.r.map(bowlTop), en = Math.max(...p), b = nesB("bowling"); if (o.n === 1) { if (!(b.en >= p[0])) b.en = p[0]; turBitti("bowling", p[0] >= 70 ? 3 : p[0] >= 40 ? 2 : 1, p[0] + " puan topladın. En iyin: " + b.en); } else turBitti("bowling", 2, p.map((x, i) => oyuncuAd(i) + ": " + x).join(", ") + ". " + (p.filter(x => x === en).length > 1 ? "Berabere!" : "Kazanan " + oyuncuAd(p.indexOf(en)) + "!")); }, 1500); } },
  yaz: () => { htmlYaz("#shs", ""); htmlYaz("#btab", bowlTablo()); },
  bas: (x, y) => { if (BO.top || BO.bit || y < 250) return; BO.iz = [[x, y, performance.now()]]; BO.nx = Math.max(PK[1] + 14, Math.min(PK[2] - 14, x)); }, sur: (x, y) => { if (BO.iz.length) BO.iz.push([x, y, performance.now()]); },
  birak: (x, y) => { const l = BO.iz; BO.iz = []; if (l.length < 2) return; const a = l[0], s = [x, y, performance.now()], m = l[Math.floor(l.length / 2)], u = Math.hypot(s[0] - a[0], s[1] - a[1]); if (a[1] - s[1] < 30) return; const yon = Math.atan2(s[0] - a[0], a[1] - s[1]), sap = ((s[0] - a[0]) * (m[1] - a[1]) - (s[1] - a[1]) * (m[0] - a[0])) / u; bowlAt(BO.nx, yon, u / Math.max(40, s[2] - a[2]) * 700, Math.abs(sap) < 8 ? 0 : -sap / 45); } });
SAYFA.bowling = { ciz: () => { const b = nesB("bowling"); return ust("Bowling") + kisiSec() + `<h2 class="bs">Pist seç</h2><div class="grp">${PISTLER.map((p, i) => satir("bowlac", "cal", p[0], p[1], `data-v="${i}"`)).join("")}</div><div class="grp" style="margin-top:12px">${anahtar("bw_yas", "Kenar yastığı", "Top oluğa düşmez, kenardan seker", b.yas !== 0)}</div>${b.en ? `<p class="not">Tek kişilik en iyi puanın: <b>${b.en}</b></p>` : ""}<p class="dip">Beş el oynanır. Hepsini tek atışta devirirsen sonraki iki atışın da o ele eklenir.</p>`; } };
GIRDI.bw_yas = x => { nesB("bowling").yas = x.checked ? 1 : 0; kaydet(); };
EYLEM.bowlac = d => { bowlYeni(Number(d.v), S.kisi); sayfaAc("bowloyun"); };

/* ---- Mini Golf: tahta 300x440. d: duvar çizgileri, kum/su/egim: dikdörtgen, don: dönen kol [x,y,boy,hız], kay: gidip gelen kutu [x,y,en,boy,yol,hız] ---- */
const DELIK = [
  { ad: "Isınma", par: 2, b: [150, 390], h: [150, 80], d: [] },
  { ad: "Köşe", par: 2, b: [70, 390], h: [230, 70], d: [[140, 420, 140, 150]] },
  { ad: "Kum çukuru", par: 3, b: [150, 395], h: [150, 60], d: [[90, 250, 210, 250]], kum: [[20, 130, 130, 70]] },
  { ad: "Değirmen", par: 3, b: [150, 395], h: [150, 60], d: [[20, 220, 105, 220], [195, 220, 280, 220]], don: [[150, 220, 38, 1.1]] },
  { ad: "Zikzak", par: 4, b: [60, 400], h: [240, 50], d: [[20, 320, 200, 320], [100, 220, 280, 220], [20, 130, 200, 130]] },
  { ad: "Yokuş", par: 3, b: [150, 400], h: [150, 60], d: [[20, 170, 90, 170], [210, 170, 280, 170]], egim: [[90, 150, 120, 110, 0, 150]] },
  { ad: "Göl kenarı", par: 3, b: [60, 395], h: [240, 60], d: [], su: [[110, 130, 90, 190]] },
  { ad: "Kaykay", par: 3, b: [150, 400], h: [150, 60], d: [[20, 260, 80, 260], [220, 260, 280, 260]], kay: [[80, 250, 60, 18, 80, 1.2], [80, 150, 60, 18, 80, -.9]], kum: [[20, 300, 60, 60]] },
  { ad: "Büyük tur", par: 5, b: [60, 400], h: [60, 60], d: [[20, 230, 110, 230], [110, 230, 110, 330], [190, 420, 190, 330], [190, 330, 235, 330], [160, 20, 160, 160], [160, 160, 215, 160]], su: [[215, 60, 65, 50]], don: [[160, 245, 34, 1.4]] }
];
let GO = null; const GD = [[20, 20, 280, 20], [280, 20, 280, 420], [280, 420, 20, 420], [20, 420, 20, 20]];
function golfYeni(n) { GO = { n, no: 0, s: 0, p: Array.from({ length: n }, () => []), v: 0, z: 0, bit: 0, ac: "", bek: 0 }; golfDiz(); }
function golfDiz() { const d = DELIK[GO.no]; GO.d = d; GO.x = d.b[0]; GO.y = d.b[1]; GO.vx = GO.vy = 0; GO.ox = GO.x; GO.oy = GO.y; GO.v = 0; GO.gir = 0; GO.nis = null; GO.k = 1; }
const golfDur = () => !GO.vx && !GO.vy && !GO.gir && !GO.bek;
const icte = (x, y, l) => (l || []).find(r => x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]);
const kayX = (k, z) => k[0] + (Math.sin(z * k[5]) + 1) / 2 * k[4];
function golfDuvar(z) { const d = GO.d, l = GD.concat(d.d); (d.don || []).forEach(o => { for (let i = 0; i < 2; i++) { const a = z * o[3] + i * Math.PI / 2, c = Math.cos(a) * o[2], s = Math.sin(a) * o[2]; l.push([o[0] - c, o[1] - s, o[0] + c, o[1] + s]); } }); (d.kay || []).forEach(k => { const x = kayX(k, z), y = k[1], e = k[2], b = k[3]; l.push([x, y, x + e, y], [x + e, y, x + e, y + b], [x + e, y + b, x, y + b], [x, y + b, x, y]); }); return l; }
function golfVur(vx, vy) { if (!golfDur() || GO.bit) return; const m = Math.hypot(vx, vy); if (m < 25) return; const o = Math.min(1, 620 / m); GO.ox = GO.x; GO.oy = GO.y; GO.vx = vx * o; GO.vy = vy * o; GO.v++; GO.ac = ""; }
function golfAdim(dt) {
  if (!GO || GO.bit) return; GO.z += dt; if (GO.bek) { GO.bek -= dt; if (GO.bek <= 0) { GO.bek = 0; golfSonra(); } return; }
  const d = GO.d; if (GO.gir) { GO.k = Math.max(0, GO.k - dt * 4); GO.x += (d.h[0] - GO.x) * dt * 14; GO.y += (d.h[1] - GO.y) * dt * 14; if (!GO.k) { GO.gir = 0; golfBit(); } return; }
  const eg = icte(GO.x, GO.y, d.egim), dr = golfDuvar(GO.z), R = 7; let m = Math.hypot(GO.vx, GO.vy);
  if (m || eg) { if (eg) { GO.vx += eg[4] * dt; GO.vy += eg[5] * dt; m = Math.hypot(GO.vx, GO.vy); } const s = icte(GO.x, GO.y, d.kum) ? 620 : 115, y = Math.max(0, m - (s + m * .35) * dt); if (m) { GO.vx *= y / m; GO.vy *= y / m; } if (y < 3 && !eg) GO.vx = GO.vy = 0; }
  GO.x += GO.vx * dt; GO.y += GO.vy * dt; const hrk = d.don || d.kay;
  if (m || hrk) for (let t = 0; t < 2; t++) for (const w of dr) { const ex = w[2] - w[0], ey = w[3] - w[1], u = Math.max(0, Math.min(1, ((GO.x - w[0]) * ex + (GO.y - w[1]) * ey) / (ex * ex + ey * ey))), dx = GO.x - w[0] - ex * u, dy = GO.y - w[1] - ey * u, q = Math.hypot(dx, dy); if (q < R + 3) { const nx = q ? dx / q : 0, ny = q ? dy / q : 1, v = GO.vx * nx + GO.vy * ny; GO.x += nx * (R + 3 - q); GO.y += ny * (R + 3 - q); if (v < 0) { GO.vx -= 1.75 * v * nx; GO.vy -= 1.75 * v * ny; } if (hrk && w !== GD[0] && !m) { GO.vx += nx * 60; GO.vy += ny * 60; } } }
  GO.x = Math.max(28, Math.min(272, GO.x)); GO.y = Math.max(28, Math.min(412, GO.y));
  if (icte(GO.x, GO.y, d.su)) { GO.x = GO.ox; GO.y = GO.oy; GO.vx = GO.vy = 0; GO.ac = "Şlup! Top geri geldi"; if (GO.v >= 8) golfBit(); return; }
  const q = Math.hypot(GO.x - d.h[0], GO.y - d.h[1]); m = Math.hypot(GO.vx, GO.vy); if (q < 10 && m < 330) { GO.gir = 1; GO.vx = GO.vy = 0; } else if (!m && GO.v >= 8) golfBit();
}
function golfBit() { const v = Math.min(8, GO.v), p = GO.d.par; GO.vx = GO.vy = 0; GO.p[GO.s].push(v); GO.ac = v === 1 ? "Tek vuruşta! İnanılmaz!" : v < p ? "Harika!" : v === p ? "Çok güzel!" : v >= 8 ? "8 vuruş oldu, geçelim" : v + " vuruş"; GO.bek = 1.3; }
function golfSonra() { GO.ac = ""; if (GO.s < GO.n - 1) GO.s++; else if (GO.no < DELIK.length - 1) { GO.s = 0; GO.no++; } else { GO.bit = 1; return; } golfDiz(); }
const golfTop = p => p.reduce((a, x) => a + x, 0), GPAR = DELIK.reduce((a, d) => a + d.par, 0);
function golfCiz(g) {
  const d = GO.d, z = GO.z; g.fillStyle = "#8FCB86"; g.fillRect(0, 0, 300, 440); g.fillStyle = "#79BE70"; for (let y = 20; y < 420; y += 40) g.fillRect(20, y, 260, 20);
  (d.kum || []).forEach(r => { kutC(g, r[0], r[1], r[2], r[3], "#F0D99B", 1.5); g.fillStyle = "#C9A860"; for (let i = 0; i < 12; i++) g.fillRect(r[0] + 6 + i * 37 % (r[2] - 12), r[1] + 6 + i * 23 % (r[3] - 12), 2.5, 2.5); }); (d.su || []).forEach(r => { kutC(g, r[0], r[1], r[2], r[3], "#5FB3E6", 2); g.strokeStyle = "#CDEBFA"; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const y = r[1] + r[3] * (i + 1) / 4, x = r[0] + r[2] / 2 + Math.sin(z + i) * 8; g.beginPath(); g.moveTo(x - 14, y); g.quadraticCurveTo(x - 7, y - 5, x, y); g.quadraticCurveTo(x + 7, y + 5, x + 14, y); g.stroke(); } });
  (d.egim || []).forEach(r => { g.fillStyle = "rgba(29,37,64,.12)"; g.fillRect(r[0], r[1], r[2], r[3]); for (let i = 0; i < 3; i++) { const y = r[1] + (i * r[3] / 3 + z * 22) % r[3]; g.globalAlpha = .5; yolC(g, [[r[0] + r[2] / 2 - 14, y], [r[0] + r[2] / 2, y + 10], [r[0] + r[2] / 2 + 14, y]], null, 3, 1); g.globalAlpha = 1; } });
  yuvC(g, d.h[0], d.h[1], 11, MRK, 1); yuvC(g, d.b[0], d.b[1], 3, "#fff", 1);
  for (const w of golfDuvar(z)) { g.strokeStyle = MRK; g.lineWidth = 9; g.beginPath(); g.moveTo(w[0], w[1]); g.lineTo(w[2], w[3]); g.stroke(); } for (const w of golfDuvar(z)) { g.strokeStyle = GD.includes(w) || d.d.includes(w) ? "#C98B4E" : "#E8503A"; g.lineWidth = 5; g.beginPath(); g.moveTo(w[0], w[1]); g.lineTo(w[2], w[3]); g.stroke(); }
  if (GO.k > 0) { yuvC(g, GO.x, GO.y, 7 * GO.k, GO.n > 1 ? OYRENK[GO.s] : "#fff", 2); } if (golfDur() && !GO.nis) { g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(GO.x, GO.y, 13 + Math.sin(z * 4) * 3, 0, 7); g.stroke(); }
  if (GO.nis) { const [vx, vy] = GO.nis, m = Math.hypot(vx, vy), o = Math.min(1, 620 / (m || 1)); g.setLineDash([7, 7]); g.strokeStyle = m * o > 480 ? "#C92A2A" : m > 260 ? "#E0A100" : "#fff"; g.lineWidth = 4; g.beginPath(); g.moveTo(GO.x, GO.y); g.lineTo(GO.x + vx * o * .22, GO.y + vy * o * .22); g.stroke(); g.setLineDash([]); }
  const f = Math.hypot(GO.x - d.h[0], GO.y - d.h[1]) < 40 ? 22 : 0; yolC(g, [[d.h[0], d.h[1] - f], [d.h[0], d.h[1] - 44 - f]], null, 2.5, 1); yolC(g, [[d.h[0], d.h[1] - 44 - f], [d.h[0] + 20, d.h[1] - 37 - f], [d.h[0], d.h[1] - 30 - f]], "#E8503A", 2);
  if (GO.ac) { g.fillStyle = "#fff"; g.fillRect(40, 200, 220, 40); g.strokeStyle = MRK; g.lineWidth = 2.5; g.strokeRect(40, 200, 220, 40); yazC(g, GO.ac, 150, 221, 17); }
}
sahneSayfa("golfoyun", { en: 300, boy: 440, baslik: () => "Mini Golf", ust: () => `<div class="bilgi" id="gust"></div>`, alt: () => '<p class="not">Parmağını geriye çek, bırak. Ne kadar çekersen o kadar hızlı gider.</p>', ciz: g => golfCiz(g),
  adim: dt => { const e = GO.bit; golfAdim(dt); if (GO.bit && !e) { const o = GO, t = o.p.map(golfTop), en = Math.min(...t), b = nesB("golf"); setTimeout(() => { if (GO !== o || !ustSayfa() || ustSayfa().ad !== "golfoyun") return; if (o.n === 1) { if (!(b.en <= t[0])) b.en = t[0]; turBitti("golf", t[0] <= GPAR + 2 ? 3 : t[0] <= GPAR + 14 ? 2 : 1, "Dokuz delik, " + t[0] + " vuruş. En iyin: " + b.en); } else turBitti("golf", 2, t.map((x, i) => oyuncuAd(i) + ": " + x).join(", ") + ". " + (t.filter(x => x === en).length > 1 ? "Berabere!" : "Kazanan " + oyuncuAd(t.indexOf(en)) + "!")); }, 500); } },
  yaz: () => { htmlYaz("#shs", (GO.no + 1) + " / 9"); htmlYaz("#gust", siraYaz(GO.s, GO.n, kac(GO.d.ad)) + `<span>${GO.v} vuruş · hedef ${GO.d.par}</span>`); },
  bas: (x, y) => { if (golfDur()) { GO.cek = [x, y]; GO.nis = [0, 0]; } }, sur: (x, y) => { if (GO.nis && GO.cek) GO.nis = [(GO.cek[0] - x) * 5.2, (GO.cek[1] - y) * 5.2]; }, birak: () => { const n = GO.nis; GO.nis = GO.cek = null; if (n) golfVur(n[0], n[1]); } });
SAYFA.golf = { ciz: () => { const e = nesB("golf").en; return ust("Mini Golf") + kisiSec() + `<button class="ana genis" data-a="golfac" style="margin-top:14px">Başla</button><div class="kart"><p>Dokuz delik var: değirmen, yokuş, göl ve kaykay. En az vuruşla bitiren kazanır.</p>${e ? `<p class="not">Tek kişilik en iyin: <b>${e} vuruş</b> (hedef ${GPAR})</p>` : ""}</div>`; } };
EYLEM.golfac = () => { golfYeni(S.kisi); sayfaAc("golfoyun"); };
