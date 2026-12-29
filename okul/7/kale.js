"use strict";
/* Kale Savunması: böreğe koşan pofuduklar kaleye varmadan gıdıklanır, gülerek evlerine döner. Kendi tasarımımız. */
OYUNLAR.push({ id: "kale", ad: "Kale Savunması", alt: "Böreği pofuduklardan koru", renk: "#D5E8B4", resim: `<path d="M18 88V40h12v8h10v-8h20v8h10v-8h12v48z" fill="#E9DCC3" ${cizg}/><path d="M42 88V70a8 8 0 0 1 16 0v18z" fill="#8A5A2B" ${cizg}/><path d="M50 40V12" ${cizg}/><path d="M50 12l22 8-22 8z" fill="#E8503A" ${cizg}/>` });
const KH = 40, KULE = { ok: { ad: "Okçu", f: 50, m: 110, b: .75, g: 10 }, man: { ad: "Mancınık", f: 90, m: 135, b: 1.9, g: 20, al: 46 }, sur: { ad: "Sur", f: 30, can: 90 } };
const POF = { nor: { can: 42, hiz: 34, r: 12, renk: "#F3A6C8", al: 8 }, hiz: { can: 26, hiz: 62, r: 9, renk: "#FFD166", al: 7 }, koc: { can: 170, hiz: 22, r: 18, renk: "#9B8CE0", al: 20 }, uc: { can: 46, hiz: 38, r: 11, renk: "#8FD3F4", al: 10, uc: 1 } };
/* yol: köşe hücreleri; dalga: "tür sayı" */
const KALELER = [
  { ad: "Çayır", para: 130, yol: [[2, 0], [2, 4], [7, 4], [7, 8], [4, 8], [4, 11]], d: ["nor6", "nor9", "nor8 hiz4"] },
  { ad: "Dere kıyısı", para: 140, yol: [[8, 0], [8, 3], [1, 3], [1, 7], [6, 7], [6, 11]], d: ["nor7", "hiz9", "nor10 hiz6", "koc2 nor6"] },
  { ad: "Kum tepeleri", para: 150, yol: [[0, 1], [8, 1], [8, 5], [2, 5], [2, 9], [7, 9], [7, 11]], d: ["nor9", "nor8 hiz8", "koc4", "koc3 hiz12"] },
  { ad: "Bulutlu tepe", para: 170, yol: [[5, 0], [5, 3], [1, 3], [1, 8], [8, 8], [8, 11]], d: ["nor9", "uc7", "nor8 uc7", "koc4 uc8"] },
  { ad: "Karlı geçit", para: 180, yol: [[1, 0], [1, 5], [5, 5], [5, 2], [8, 2], [8, 9], [3, 9], [3, 11]], d: ["hiz12", "nor12 uc6", "koc6", "hiz16 uc8", "koc6 nor12"] },
  { ad: "Eski köprü", para: 190, yol: [[9, 1], [4, 1], [4, 4], [8, 4], [8, 7], [1, 7], [1, 10], [5, 10], [5, 11]], d: ["nor12", "hiz14 uc6", "koc7", "uc16", "koc8 hiz14"] },
  { ad: "Gece bekçisi", gece: 1, para: 200, yol: [[4, 0], [4, 6], [1, 6], [1, 9], [8, 9], [8, 11]], d: ["nor14", "uc12 hiz8", "koc8", "hiz24", "koc8 uc12"] },
  { ad: "Büyük şölen", para: 220, yol: [[0, 2], [3, 2], [3, 6], [6, 6], [6, 1], [8, 1], [8, 9], [2, 9], [2, 11]], d: ["nor16", "hiz16 uc8", "koc10", "uc20", "koc8 nor16", "koc12 hiz16 uc10"] }
];
let KA = null;
const kaYol = y => { const l = []; y.forEach((p, i) => { if (!i) { l.push(p.slice()); return; } const a = y[i - 1], dx = Math.sign(p[0] - a[0]), dy = Math.sign(p[1] - a[1]); let q = a; while (q[0] !== p[0] || q[1] !== p[1]) { q = [q[0] + dx, q[1] + dy]; l.push(q); } }); return l; };
const orC = p => [p[0] * KH + KH / 2, p[1] * KH + KH / 2];
function kaleYeni(i) { const b = KALELER[i]; KA = { no: i, b, yol: kaYol(b.yol), para: b.para, can: 10, dalga: 0, sira: [], bek: 0, pof: [], kule: [], mer: [], ef: [], sec: "ok", tut: null, hiz: 1, bitti: 0, z: 0 }; }
/** Yolda d hücre ilerideki nokta */
const kaYer = d => { const y = KA.yol, i = Math.min(y.length - 1, Math.floor(d)), a = orC(y[i]), b = orC(y[Math.min(y.length - 1, i + 1)]), t = d - i; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
const kaKule = (x, y) => KA.kule.find(k => k.x === x && k.y === y), kaYolda = (x, y) => KA.yol.findIndex(p => p[0] === x && p[1] === y);
const kaGuc = k => Math.round(KULE[k.t].f * .8 * k.s), kaSat = k => Math.round((KULE[k.t].f + (k.s > 1 ? KULE[k.t].f * .8 : 0) + (k.s > 2 ? KULE[k.t].f * 1.6 : 0)) * .6);
/** Kule kurar; olmazsa nedenini söyler. */
function kaKur(t, x, y) {
  const y1 = kaYolda(x, y); if (x < 0 || y < 0 || x > 9 || y > 11 || kaKule(x, y)) return "Burası dolu";
  if (t === "sur" ? y1 < 1 || y1 > KA.yol.length - 2 : y1 >= 0) return t === "sur" ? "Sur yolun üstüne kurulur" : "Yolun yanındaki çimene kur";
  if (t !== "sur" && y > 10 && Math.abs(x - KA.yol[KA.yol.length - 1][0]) < 2) return "Kaleye yer kalsın"; if (KA.para < KULE[t].f) return "Yeterli altının yok";
  KA.para -= KULE[t].f; KA.kule.push({ t, x, y, s: 1, bek: 0, can: KULE[t].can || 0, yn: 0, i: y1 }); return "";
}
function kaGuclendir(k) { const f = kaGuc(k); if (k.s >= 3) return "Bu en güçlü hali"; if (KA.para < f) return "Yeterli altının yok"; KA.para -= f; k.s++; if (k.t === "sur") k.can = KULE.sur.can * k.s; return ""; }
function kaDalga() { if (KA.sira.length || KA.pof.length || KA.bitti || KA.dalga >= KA.b.d.length) return; const l = []; KA.b.d[KA.dalga].split(" ").forEach(s => { const m = /^([a-z]+)(\d+)$/.exec(s); for (let i = 0; i < Number(m[2]); i++) l.push(m[1]); }); KA.sira = l; KA.bek = .3; KA.dalga++; }
function kaVur(p, g) { p.can -= g; p.sar = .15; if (p.can <= 0 && !p.git) { p.git = 1; KA.para += POF[p.t].al; const [x, y] = kaYer(p.d); KA.ef.push({ x, y, z: 0, r: p.t }); } }
function kaleAdim(dt) {
  if (!KA || KA.bitti) return; dt *= KA.hiz; KA.z += dt;
  if (KA.sira.length) { KA.bek -= dt; if (KA.bek <= 0) { const t = KA.sira.shift(), o = 1 + KA.no * .1 + KA.dalga * .08; KA.pof.push({ t, d: 0, can: POF[t].can * o, tam: POF[t].can * o, sar: 0, ye: 0 }); KA.bek = t === "koc" ? 1.7 : t === "hiz" ? .55 : .85; } }
  for (const p of KA.pof) { const o = POF[p.t]; p.sar = Math.max(0, p.sar - dt); const s = !o.uc && KA.kule.find(k => k.t === "sur" && k.can > 0 && k.i > p.d && k.i - p.d < .75); if (s) { s.can -= dt * (p.t === "koc" ? 22 : 9); p.ye = 1; } else { p.ye = 0; p.d += o.hiz * dt / KH; } if (p.d >= KA.yol.length - 1) { p.git = 1; KA.can -= p.t === "koc" ? 2 : 1; KA.sars = .3; } }
  KA.pof = KA.pof.filter(p => !p.git); KA.kule = KA.kule.filter(k => k.t !== "sur" || k.can > 0 || (KA.tut === k && (KA.tut = null), false));
  for (const k of KA.kule) if (k.t !== "sur") {
    const o = KULE[k.t], [x, y] = orC([k.x, k.y]); k.bek -= dt; if (k.bek > 0) continue; const m = o.m * (1 + (k.s - 1) * .12); let h = null; for (const p of KA.pof) { if (k.t === "man" && POF[p.t].uc) continue; const q = kaYer(p.d); if (Math.hypot(q[0] - x, q[1] - y) <= m && (!h || p.d > h.d)) h = p; } if (!h) continue;
    k.bek = o.b * (1 - (k.s - 1) * .1); const su = k.t === "man" ? .7 : .22, q = kaYer(Math.min(KA.yol.length - 1, h.d + (h.ye ? 0 : POF[h.t].hiz * su / KH))); k.yn = Math.atan2(q[1] - y, q[0] - x); KA.mer.push({ t: k.t, x, y, hx: q[0], hy: q[1], p: h, z: 0, su, g: o.g * (1 + (k.s - 1) * .75) });
  }
  for (const m of KA.mer) { m.z += dt; if (m.z >= m.su) { m.bit = 1; if (m.t === "ok") kaVur(m.p, m.g); else { KA.ef.push({ x: m.hx, y: m.hy, z: 0, r: "su" }); for (const p of KA.pof) if (!POF[p.t].uc) { const q = kaYer(p.d); if (Math.hypot(q[0] - m.hx, q[1] - m.hy) < KULE.man.al) kaVur(p, m.g); } } } }
  KA.mer = KA.mer.filter(m => !m.bit); KA.pof = KA.pof.filter(p => !p.git); KA.ef.forEach(e => { e.z += dt; }); KA.ef = KA.ef.filter(e => e.z < .9); KA.sars = Math.max(0, (KA.sars || 0) - dt);
  if (KA.can <= 0) { KA.can = 0; KA.bitti = -1; } else if (KA.dalga >= KA.b.d.length && !KA.sira.length && !KA.pof.length) KA.bitti = 1;
}
/** İlk kule kurulana dek yanıp sönen yer: ilk kıvrımın iç köşesi */
function kaIlk() { const y = KA.b.yol, [a, b, c] = y, k = [b[0] - Math.sign(b[0] - a[0]) + Math.sign(c[0] - b[0]), b[1] - Math.sign(b[1] - a[1]) + Math.sign(c[1] - b[1])]; return kaYolda(k[0], k[1]) < 0 && k[0] >= 0 && k[0] < 10 && k[1] >= 0 && k[1] < 11 ? k : null; }
const kaBos = () => !KA.dalga && !KA.kule.length && KA.para >= KULE.ok.f;
const kaYildiz = () => KA.bitti < 0 ? 0 : KA.can >= 8 ? 3 : KA.can >= 4 ? 2 : 1;
function pofCiz(g, t, x, y, o, z, mut) { const p = POF[t], r = p.r * o; if (p.uc) { g.save(); g.translate(x, y - r); g.rotate(Math.sin(z * 16) * .35); g.beginPath(); g.ellipse(-r * .9, 0, r * .8, r * .4, .4, 0, 7); g.ellipse(r * .9, 0, r * .8, r * .4, -.4, 0, 7); dolu(g, "#fff", 2); g.restore(); }
  g.beginPath(); for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI * 2, q = r * (1 + .1 * Math.sin(a * 7 + z * 5)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .92); } g.closePath(); dolu(g, p.renk, 2.2); g.fillStyle = MRK; g.beginPath(); g.arc(x - r * .33, y - r * .15, r * .13 + .6, 0, 7); g.arc(x + r * .33, y - r * .15, r * .13 + .6, 0, 7); g.fill(); g.beginPath(); g.arc(x, y + r * .1, r * (mut ? .42 : .25), 0, Math.PI); g.lineWidth = 1.8; g.strokeStyle = MRK; g.stroke(); }
function kuleCiz(g, k, x, y) {
  if (k.t === "sur") { const o = k.can / (KULE.sur.can * k.s); for (let i = 0; i < 3; i++) if (o > i / 3) { kutC(g, x - 17, y + 8 - i * 9, 17, 9, k.s > 1 ? "#C9B7E8" : "#E3D3B5", 1.8); kutC(g, x, y + 8 - i * 9, 17, 9, k.s > 2 ? "#FFC83D" : "#E3D3B5", 1.8); } return; }
  if (k.t === "ok") { kutC(g, x - 12, y - 8, 24, 24, "#E9DCC3", 2); yolC(g, [[x - 16, y - 8], [x, y - 24], [x + 16, y - 8]], ["#E8503A", "#2B7FE8", "#8E44AD"][k.s - 1], 2); g.save(); g.translate(x, y + 2); g.rotate(k.yn); g.beginPath(); g.arc(3, 0, 8, -1.2, 1.2); g.strokeStyle = "#8A5A2B"; g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(-4, 0); g.lineTo(13, 0); g.strokeStyle = MRK; g.lineWidth = 2; g.stroke(); g.restore(); }
  else { yuvC(g, x - 9, y + 12, 6, "#8A5A2B", 2); yuvC(g, x + 9, y + 12, 6, "#8A5A2B", 2); kutC(g, x - 15, y, 30, 9, ["#C98B4E", "#7FB2E5", "#B58BE0"][k.s - 1], 2); const a = -Math.PI / 2 + (k.bek > KULE.man.b - .35 ? 1 : -.8) * .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 22, y + Math.sin(a) * 22); g.strokeStyle = MRK; g.lineWidth = 4; g.stroke(); yuvC(g, x + Math.cos(a) * 22, y + Math.sin(a) * 22, 6, "#6FC3E8", 2); }
  for (let i = 1; i < k.s; i++) { yazC(g, "★", x - 12 + i * 8, y + 17, 11, "#E0A100"); }
}
function kaleCiz(g) {
  const b = KA.b; g.fillStyle = b.gece ? "#5C7A78" : KA.no === 4 ? "#E8F1F6" : KA.no === 2 ? "#F3E2B3" : "#CFE8B0"; g.fillRect(0, 0, 400, 480);
  if (KA.sec) { g.strokeStyle = "rgba(29,37,64,.10)"; g.lineWidth = 1; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(0, i * KH); g.lineTo(400, i * KH); if (i < 10) { g.moveTo(i * KH, 0); g.lineTo(i * KH, 480); } g.stroke(); } }
  const y = KA.yol.map(orC), a = y[0], a2 = y[1], ilk = [a[0] * 2 - a2[0], a[1] * 2 - a2[1]]; for (const [r, k] of [[MRK, 37], [b.gece ? "#B9A98C" : "#EBCF9C", 32]]) { g.strokeStyle = r; g.lineWidth = k; g.lineJoin = "round"; g.beginPath(); g.moveTo(ilk[0], ilk[1]); y.forEach(p => g.lineTo(p[0], p[1])); g.stroke(); }
  for (const k of KA.kule) { const [x, yy] = orC([k.x, k.y]); if (KA.tut === k) { if (k.t !== "sur") { g.beginPath(); g.arc(x, yy, KULE[k.t].m * (1 + (k.s - 1) * .12), 0, 7); g.fillStyle = "rgba(255,255,255,.35)"; g.fill(); } g.strokeStyle = "#E0A100"; g.lineWidth = 3; g.strokeRect(x - 19, yy - 19, 38, 38); } kuleCiz(g, k, x, yy); }
  KA.pof.slice().sort((p, q) => p.d - q.d).forEach((p, i) => { const [x, yy] = kaYer(p.d), r = POF[p.t].r; pofCiz(g, p.t, x, yy - (POF[p.t].uc ? 8 : 0) - Math.abs(Math.sin(KA.z * 7 + i)) * 3, p.sar ? 1.18 : 1, KA.z + i, p.ye); if (p.can < p.tam) { g.fillStyle = "#fff"; g.fillRect(x - 12, yy - r - 16, 24, 5); g.fillStyle = "#2B8A3E"; g.fillRect(x - 12, yy - r - 16, 24 * Math.max(0, p.can / p.tam), 5); g.strokeStyle = MRK; g.lineWidth = 1; g.strokeRect(x - 12, yy - r - 16, 24, 5); } });
  const s = y[y.length - 1], sx = s[0] + (KA.sars ? Math.sin(KA.z * 60) * 3 : 0), sy = 466; yolC(g, [[sx - 44, sy + 20], [sx - 44, sy - 26], [sx - 30, sy - 26], [sx - 30, sy - 18], [sx - 16, sy - 18], [sx - 16, sy - 26], [sx + 16, sy - 26], [sx + 16, sy - 18], [sx + 30, sy - 18], [sx + 30, sy - 26], [sx + 44, sy - 26], [sx + 44, sy + 20]], "#E9DCC3", 2.5); g.beginPath(); g.arc(sx, sy, 11, Math.PI, 0); g.lineTo(sx + 11, sy + 20); g.lineTo(sx - 11, sy + 20); g.closePath(); dolu(g, "#8A5A2B", 2); kahCiz(g, sx - 30, sy - 17, 30); yolC(g, [[sx + 30, sy - 26], [sx + 30, sy - 52]], null, 2.5, 1); yolC(g, [[sx + 30, sy - 52], [sx + 50, sy - 45], [sx + 30, sy - 38]], "#E8503A", 2);
  const bs = kaBos() && kaIlk(); if (bs) { const [x, yy] = orC(bs), r = 17 + Math.sin(KA.z * 5) * 3; g.fillStyle = "rgba(255,200,61,.55)"; g.beginPath(); g.arc(x, yy, r, 0, 7); g.fill(); g.strokeStyle = MRK; g.lineWidth = 2.5; g.setLineDash([6, 5]); g.stroke(); g.setLineDash([]); }
  for (const m of KA.mer) { const t = m.z / m.su, x = m.x + (m.hx - m.x) * t, yy = m.y + (m.hy - m.y) * t - (m.t === "man" ? Math.sin(t * Math.PI) * 40 : 0); if (m.t === "man") yuvC(g, x, yy, 7, "#6FC3E8", 2); else { const q = Math.atan2(m.hy - m.y, m.hx - m.x); g.strokeStyle = MRK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - Math.cos(q) * 10, yy - Math.sin(q) * 10); g.lineTo(x, yy); g.stroke(); yuvC(g, x, yy, 3, "#E8503A", 1); } }
  for (const e of KA.ef) { g.globalAlpha = Math.max(0, 1 - e.z / .9); if (e.r === "su") { for (let i = 0; i < 8; i++) { const q = i * .8; yuvC(g, e.x + Math.cos(q) * e.z * 60, e.y + Math.sin(q) * e.z * 60, 4, "#6FC3E8", 1.2); } } else { pofCiz(g, e.r, e.x, e.y - e.z * 36, 1 - e.z * .4, 0, 1); yazC(g, "hihi!", e.x, e.y - 24 - e.z * 40, 13); } g.globalAlpha = 1; }
}
function kaleAlt() {
  if (KA.tut) { const k = KA.tut, f = kaGuc(k); return `<p class="not">${KULE[k.t].ad}, ${k.s}. seviye</p><div class="sira">${k.s < 3 ? `<button class="od vur" data-a="kagu" ${KA.para < f ? "disabled" : ""}>Güçlendir<small>${f} altın</small></button>` : '<button class="od" disabled>En güçlü</button>'}<button class="od" data-a="kasat">Kaldır<small>+${kaSat(k)} altın</small></button><button class="od" data-a="kabos">Tamam</button></div>`; }
  const dv = KA.sira.length || KA.pof.length; return `<div class="sira" style="margin-bottom:8px">${Object.keys(KULE).map(t => `<button class="od ${KA.sec === t ? "sec" : ""}" data-a="kasec" data-v="${t}" ${KA.para < KULE[t].f ? 'style="opacity:.5"' : ""}>${KULE[t].ad}<small>${KULE[t].f} altın</small></button>`).join("")}</div><div class="sira">${dv ? `<button class="od" data-a="kahiz">${KA.hiz > 1 ? "Yavaşlat" : "Hızlandır"}</button>` : kaBos() ? `<button class="od" disabled>Önce çimene dokun, okçu kur</button>` : `<button class="od vur" data-a="kadalga">${KA.dalga + 1}. dalga gelsin!</button>`}</div>`;
}
sahneSayfa("kaleoyun", { en: 400, boy: 480, baslik: () => KA ? KA.b.ad : "", alt: () => KA ? kaleAlt() : "", ciz: g => kaleCiz(g),
  adim: dt => { const o = KA.bitti; kaleAdim(dt); if (KA.bitti && !o) { const k = KA; setTimeout(() => { if (KA === k && ustSayfa() && ustSayfa().ad === "kaleoyun") bolumBitti("kale", k.no, kaYildiz(), k.bitti > 0 ? "Börek kurtuldu! Kalan kalp: " + k.can : "Pofuduklar böreği yedi. Yol kıvrımlarının yanına okçu kurmayı dene."); }, 700); } },
  yaz: () => { htmlYaz("#shs", `<span style="color:#C92A2A">♥</span> ${KA.can} &nbsp;<span style="color:#B57F00">●</span> ${KA.para}`); htmlYaz("#shalt", kaleAlt()); },
  bas: (x, y) => { const cx = Math.floor(x / KH), cy = Math.floor(y / KH), k = kaKule(cx, cy); if (cx < 0 || cx > 9 || cy < 0 || cy > 11) return; if (k) { KA.tut = KA.tut === k ? null : k; return; } if (KA.tut) { KA.tut = null; return; } const h = kaKur(KA.sec, cx, cy); if (h) serit(h); else yerel("titre", 20); } });
SAYFA.kale = { ciz: () => ust("Kale Savunması") + `<div class="kart"><p>Pofuduklar kaledeki böreğin kokusunu aldı! Okçu vantuzlu ok atar, mancınık su balonu fırlatır, sur yolu keser. Gıdıklanan pofuduk gülerek evine döner.</p><p class="not">Kanatlı pofuduklar surun üstünden uçar, onları yalnız okçu yakalar.</p></div>` + bolumDug("kale", "kaleac", KALELER.map(b => b.ad)) };
Object.assign(EYLEM, { kaleac: d => { kaleYeni(Number(d.v)); sayfaAc("kaleoyun"); }, kasec: d => { KA.sec = d.v; }, kadalga: () => kaDalga(), kahiz: () => { KA.hiz = KA.hiz > 1 ? 1 : 2.5; }, kabos: () => { KA.tut = null; }, kagu: () => { const h = kaGuclendir(KA.tut); if (h) serit(h); }, kasat: () => { KA.para += kaSat(KA.tut); KA.kule = KA.kule.filter(k => k !== KA.tut); KA.tut = null; } });
