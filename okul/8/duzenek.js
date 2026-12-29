"use strict";
/* Çılgın Düzenek: parçaları diz, topu bırak, zili çaldır. Hesap sabit adımlıdır: aynı dizilim hep aynı sonucu verir. Tahta 300×400. */
OYUNLAR.push({ id: "duzenek", ad: "Çılgın Düzenek", alt: "Topu bırak, zili çaldır", renk: "#D9D2F5", resim: `<circle cx="22" cy="16" r="9" fill="#E8503A" ${cizg}/><path d="M10 34l46 16" stroke="#C98B4E" stroke-width="8" stroke-linecap="round"/><path d="M10 34l46 16" ${cizg}/><g ${cizg}><rect x="52" y="64" width="6" height="22" fill="#fff"/><rect x="64" y="64" width="6" height="22" fill="#fff" transform="rotate(14 67 86)"/></g><path d="M76 78c4-3 3-20 10-20s6 17 10 20z" fill="#FFC83D" ${cizg}/>` });
/* parça: {t, x, y, a}; rampa a: açı sırası · fan a: 1 sağa, -1 sola · man a: bekleyen topun tarafı · kova: gx, gy kapının yeri */
const DAC = [25, -25, 50, -50, 0], DAD = { rampa: "Rampa", tram: "Trambolin", fan: "Rüzgâr", dom: "Domino", man: "Mancınık", kova: "Kova", top: "Top", zil: "Zil", blok: "Duvar" };
const DR = 8, dUc = p => { if (p.t === "rampa") { const a = DAC[p.a || 0] * Math.PI / 180, x = Math.cos(a) * 34, y = Math.sin(a) * 34; return [p.x - x, p.y - y, p.x + x, p.y + y]; } if (p.t === "tram") return [p.x - 24, p.y, p.x + 24, p.y]; if (p.t === "dom") return [p.x - 46, p.y + 17, p.x + 46, p.y + 17]; return null; };
/** Bir dizilimden hareketli durum */
function duzKur(sabit, eklenen) {
  const l = sabit.concat(eklenen).map(p => Object.assign({}, p)), d = { p: l, top: [], z: 0, bit: 0, ses: [] };
  for (const p of l) { if (p.t === "top") d.top.push({ x: p.x, y: p.y, vx: 0, vy: 0, u: 0 }); if (p.t === "man") { p.e = p.a || 1; p.top = d.top.length; d.top.push({ x: p.x + p.e * 38, y: p.y - 18, vx: 0, vy: 0, u: 1, man: 1 }); } if (p.t === "dom") { p.k = 0; p.yon = 0; } if (p.t === "kova") { p.dol = 0; p.o = 0; } }
  return d;
}
function duzCarp(b, x1, y1, x2, y2, es, kal) { const dx = x2 - x1, dy = y2 - y1, m = dx * dx + dy * dy || 1, s = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / m)), ax = b.x - x1 - s * dx, ay = b.y - y1 - s * dy, u = Math.hypot(ax, ay), R = DR + (kal || 3); if (u >= R || !u) return 0; const nx = ax / u, ny = ay / u, v = b.vx * nx + b.vy * ny; b.x += nx * (R - u); b.y += ny * (R - u); if (v < 0) { const e = -v < 40 ? 0 : es; b.vx -= (1 + e) * v * nx; b.vy -= (1 + e) * v * ny; } return v < 0 ? -v : .01; }
function duzAdim(d, dt) {
  d.z += dt; const T = d.top;
  for (const p of d.p) {
    if (p.t === "dom" && p.yon) { p.k = Math.min(5, p.k + dt * 7); if (p.k >= 5 && !p.son) { p.son = 1; for (const b of T) if (Math.hypot(b.x - (p.x + p.yon * 58), b.y - (p.y + 4)) < 26) { b.u = 0; b.vx += p.yon * 150; } for (const q of d.p) if (q !== p && q.t === "dom" && !q.yon && Math.abs(q.y - p.y) < 16 && Math.abs(q.x - p.x - p.yon * 96) < 18) q.yon = p.yon; for (const q of d.p) if (q.t === "zil" && Math.hypot(q.x - (p.x + p.yon * 58), q.y - p.y) < 24) d.bit = 1; } }
    if (p.t === "kova" && p.dol) p.o = Math.min(1, p.o + dt * 1.6);
    if (p.t === "man" && p.at) p.at = Math.max(.01, p.at - dt);
  }
  T.forEach((b, bi) => {
    if (b.yok) return; if (!b.u) { b.vy += 520 * dt; for (const p of d.p) if (p.t === "fan") { const r = (b.x - p.x) * (p.a || 1); if (r > -6 && r < 130 && Math.abs(b.y - p.y) < 26) { b.vx += (p.a || 1) * 620 * (1 - r / 190) * dt; b.vy -= 120 * dt; } } b.vx *= 1 - .12 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < DR && b.vx < 0) { b.x = DR; b.vx *= -.5; } if (b.x > 300 - DR && b.vx > 0) { b.x = 300 - DR; b.vx *= -.5; } if (b.y > 430) { b.yok = 1; return; } }
    for (const p of d.p) {
      if (p.t === "zil") { if (Math.hypot(b.x - p.x, b.y - p.y) < DR + 14) d.bit = 1; continue; }
      if (b.u) continue;
      if (p.t === "blok") { duzCarp(b, p.x, p.y, p.x2, p.y2, .3, 4); continue; }
      const u = dUc(p); if (u) { if (p.t === "tram") { const vy = b.vy; if (duzCarp(b, u[0], u[1], u[2], u[3], 0) && vy > 40 && b.y < p.y) { b.vy = -Math.min(430, Math.max(330, vy)); p.zip = d.z; } } else duzCarp(b, u[0], u[1], u[2], u[3], .3); }
      if (p.t === "dom" && !p.yon && Math.abs(b.y - p.y) < 22) { const r = b.x - p.x; if (Math.abs(r) < 46 + DR) { p.yon = r < 0 ? 1 : -1; b.vx *= .3; } } if (p.t === "dom" && !p.son && Math.abs(b.y - p.y) < 20 && Math.abs(b.x - p.x) < 40) { b.x -= p.yon * 40 * dt; }
      if (p.t === "man") { const s = p.at ? -p.e : p.e, yk = 9 * s; /* bekleyen taraf aşağıda */ const x1 = p.x - 46, x2 = p.x + 46, y1 = p.y - 8 - yk, y2 = p.y - 8 + yk; const vy = b.vy; if (bi !== p.top && !p.at && (b.x - p.x) * -p.e > 6 && vy > 60 && duzCarp(b, x1, y1, x2, y2, 0)) { p.at = 5; const q = T[p.top]; q.u = 0; q.vy = -Math.min(540, 260 + vy * .7); q.vx = -p.e * 46; b.vy = 40; } else if (!(bi === p.top && b.vy < 0)) duzCarp(b, x1, y1, x2, y2, .2); }
      if (p.t === "kova") { const y = p.y + p.o * 40; if (!p.dol) { if (Math.abs(b.x - p.x) < 17 && b.y > y - 6 && b.y < y + 14 && b.vy > 0) { p.dol = 1; b.yok = 1; return; } duzCarp(b, p.x - 20, y - 12, p.x - 15, y + 16, .2, 2); duzCarp(b, p.x + 20, y - 12, p.x + 15, y + 16, .2, 2); } if (p.o < .9) duzCarp(b, p.gx, p.gy - p.o * 50, p.gx, p.gy + 50 - p.o * 50, .2, 4); }
    }
  });
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j]; if (a.yok || b.yok) continue; const dx = b.x - a.x, dy = b.y - a.y, u = Math.hypot(dx, dy); if (u >= DR * 2 || !u) continue; const nx = dx / u, ny = dy / u, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (a.man && a.u || b.man && b.u) continue; a.u = b.u = 0; const c = (DR * 2 - u) / 2; a.x -= nx * c; a.y -= ny * c; b.x += nx * c; b.y += ny * c; if (v < 0) { const q = v * .92; a.vx += q * nx; a.vy += q * ny; b.vx -= q * nx; b.vy -= q * ny; } }
}
const duzDene = (sabit, ek, sn) => { const d = duzKur(sabit, ek); for (let i = 0; i < (sn || 14) * 120 && !d.bit; i++) duzAdim(d, 1 / 120); return d.bit ? d.z : 0; };
const db = (x, y, x2, y2) => ({ t: "blok", x, y, x2, y2 }), dp = (t, x, y, a) => ({ t, x, y, a });
/* [ad, sabit parçalar, sepet, çözüm]; çözümler sınamada tek tek koşulur. */
const DUZB = [
  ["İlk Rampa", [dp("top", 60, 30), dp("zil", 210, 330)], [dp("rampa", 60, 230, 0)]],
  ["Rüzgâr Gülü", [dp("top", 60, 30), db(20, 240, 130, 240), dp("zil", 260, 300)], [dp("fan", 40, 210, 1)]],
  ["Zıpla", [dp("top", 50, 40), db(140, 400, 140, 230), dp("zil", 240, 260)], [dp("tram", 200, 340), dp("rampa", 60, 100, 0)]],
  ["Mancınık", [dp("top", 40, 30), dp("man", 160, 350, 1), dp("zil", 170, 110)], [dp("rampa", 60, 180, 2)]],
  ["Domino", [dp("top", 40, 30), db(60, 227, 168, 227), dp("dom", 120, 210), db(235, 184, 290, 184), db(290, 184, 290, 227), db(255, 227, 290, 227), dp("zil", 268, 206)], [dp("rampa", 40, 100, 0), dp("dom", 200, 210)]],
  ["Kova", [dp("top", 60, 30), dp("top", 160, 30), db(120, 190, 240, 215), Object.assign(dp("kova", 90, 320), { gx: 235, gy: 160 }), dp("zil", 270, 340)], [dp("rampa", 50, 280, 2)]],
  ["Duvarı Aş", [dp("top", 250, 40), db(150, 120, 150, 400), db(150, 120, 215, 120), dp("zil", 60, 300)], [dp("fan", 170, 110, -1), dp("tram", 220, 210)]],
  ["İki Trambolin", [dp("top", 30, 60), db(110, 400, 110, 260), db(200, 400, 200, 240), dp("zil", 260, 330)], [dp("tram", 150, 290), dp("tram", 70, 330), dp("rampa", 60, 130, 2)]],
  ["Zincir", [dp("top", 30, 30), dp("dom", 150, 190), dp("top", 208, 190), db(196, 207, 222, 207), dp("man", 235, 350, -1), dp("zil", 213, 250)], [dp("rampa", 40, 130, 2)]],
  ["Büyük Makine", [dp("top", 150, 30), dp("top", 40, 200), db(20, 214, 70, 214), Object.assign(dp("kova", 230, 250), { gx: 78, gy: 160 }), dp("dom", 150, 290), dp("zil", 250, 300)], [dp("rampa", 230, 200, 4), dp("rampa", 120, 80, 2)]]
];
let DZ = null; const DSER = ["rampa", "tram", "fan", "dom", "man", "kova", "top", "zil"], DENCOK = 24;
/** Kayıttaki tahtadan yalnız geçerli parçaları alır. */
const tahB = () => { const b = nesB("duzenek"); return (Array.isArray(b.tahta) ? b.tahta : []).filter(p => duzNesne(p) && DSER.includes(p.t) && p.x >= 0 && p.x <= 300 && p.y >= 0 && p.y <= 400).slice(0, DENCOK).map(p => kapYer({ t: p.t, x: p.x, y: p.y, a: Number.isInteger(p.a) && p.a >= -1 && p.a < DAC.length ? p.a : 0 })); };
/** Kovanın kapısı serbest tahtada kovanın sağ üstünde durur. */
function kapYer(p) { if (p.t === "fan" || p.t === "man") p.a = p.a === -1 ? -1 : 1; if (p.t === "rampa" && p.a < 0) p.a = 0; if (p.t === "kova") { p.gx = Math.min(290, p.x + 70); p.gy = Math.max(60, p.y - 60); } return p; }
const duzSerbest = () => DZ.no < 0, duzSaklaT = () => { if (duzSerbest()) { nesB("duzenek").tahta = DZ.ek.map(p => ({ t: p.t, x: p.x, y: p.y, a: p.a || 0 })); kaydet(); } };
function duzBas(no) { DZ = { no, sab: no < 0 ? [] : DUZB[no][1], ek: no < 0 ? tahB() : [], sec: -1, d: null, ip: 0, den: 0 }; }
const duzKalan = t => duzSerbest() ? DENCOK - DZ.ek.length : DUZB[DZ.no][2].filter(p => p.t === t).length - DZ.ek.filter(p => p.t === t).length;
/** Sepette kullanılmamış parça var mı */
const duzEksik = () => !duzSerbest() && DZ.ek.length < DUZB[DZ.no][2].length;
const duzAlt = () => { if (DZ.d) return `<p class="not">İzle bakalım…</p><button class="ana genis" data-a="duzdur">Durdur</button>`; const p = DZ.ek[DZ.sec], l = duzSerbest() ? DSER : DUZB[DZ.no][2].map(q => q.t).filter((t, i, a) => a.indexOf(t) === i); return `<p class="not">${DZ.mes ? `<b>${DZ.mes}</b>` : p ? DAD[p.t] + " seçili. Parmağınla taşı." : !duzSerbest() && !DZ.ek.length ? "Top zile değsin! Parçaya dokun, tahtaya gelsin." : "Parça ekle, parmağınla yerine taşı."}</p><div class="sira kay">${p ? (["rampa", "fan", "man"].includes(p.t) ? dgm("duzcevir", "", "Çevir") : "") + dgm("duzsil", "", "Kaldır") + dgm("duztamam", "", "Tamam") : l.map(t => { const n = duzKalan(t); return `<button class="od ${!duzSerbest() && !DZ.ek.length ? "vur" : ""}" data-a="duzekle" data-v="${t}" ${n > 0 ? "" : "disabled"}>${DAD[t]}${duzSerbest() ? "" : " ×" + n}</button>`; }).join("")}</div><button class="ana genis" data-a="duzbirak">Topu bırak</button>`; };
/* ---- çizim ---- */
function duzPar(g, p, z) {
  const u = dUc(p); g.save();
  if (p.t === "blok") { g.lineCap = "round"; for (const [r, k] of [[MRK, 12], ["#9AA3B8", 7]]) { g.strokeStyle = r; g.lineWidth = k; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x2, p.y2); g.stroke(); } }
  else if (p.t === "rampa") for (const [r, k] of [[MRK, 11], ["#D9A05B", 6]]) { g.strokeStyle = r; g.lineWidth = k; g.beginPath(); g.moveTo(u[0], u[1]); g.lineTo(u[2], u[3]); g.stroke(); }
  else if (p.t === "tram") { const e = p.zip !== undefined ? Math.max(0, 1 - (z - p.zip) * 5) * 6 : 0; yolC(g, [[p.x - 20, p.y], [p.x - 24, p.y + 18]], null, 3, 1); yolC(g, [[p.x + 20, p.y], [p.x + 24, p.y + 18]], null, 3, 1); g.strokeStyle = "#E8503A"; g.lineWidth = 6; g.beginPath(); g.moveTo(p.x - 24, p.y); g.quadraticCurveTo(p.x, p.y + e, p.x + 24, p.y); g.stroke(); }
  else if (p.t === "fan") { const a = p.a || 1; g.strokeStyle = "rgba(43,127,232,.45)"; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const r = (i * 23 + z * 90) % 125; g.beginPath(); g.moveTo(p.x + a * r, p.y - 20 + i * 8); g.lineTo(p.x + a * (r + 12), p.y - 20 + i * 8); g.stroke(); } yolC(g, [[p.x, p.y + 14], [p.x - 9, p.y + 28], [p.x + 9, p.y + 28]], "#9AA3B8", 2); yuvC(g, p.x, p.y, 17, "#fff", 2.5); g.translate(p.x, p.y); g.rotate(z * 9 * a); for (let i = 0; i < 3; i++) { g.rotate(2.094); g.beginPath(); g.ellipse(0, -8, 4, 7, 0, 0, 7); dolu(g, "#6FC3F0", 1.5); } g.restore(); g.save(); yolC(g, [[p.x + a * 22, p.y - 5], [p.x + a * 30, p.y], [p.x + a * 22, p.y + 5]], "#2B7FE8", 1.5); }
  else if (p.t === "dom") { yolC(g, [[u[0], u[1]], [u[2], u[3]]], null, 4, 1); for (let i = 0; i < 5; i++) { const s = p.yon < 0 ? 4 - i : i, q = Math.max(0, Math.min(1, (p.k || 0) - i)); g.save(); g.translate(p.x + (s - 2) * 18 + (p.yon || 0) * 3, p.y + 15); g.rotate((p.yon || 0) * q * 1.15); kutC(g, -3 - (p.yon || 0) * 3, -30, 6, 30, ["#E8503A", "#FFC83D", "#7BCB7B", "#6FC3F0", "#B79CF0"][s], 2); g.restore(); } }
  else if (p.t === "man") { const s = (p.at ? -1 : 1) * (p.e || p.a || 1) * 9; yolC(g, [[p.x, p.y - 4], [p.x - 13, p.y + 14], [p.x + 13, p.y + 14]], "#7BCB7B", 2.5); for (const [r, k] of [[MRK, 9], ["#D9A05B", 5]]) { g.strokeStyle = r; g.lineWidth = k; g.beginPath(); g.moveTo(p.x - 46, p.y - 8 - s); g.lineTo(p.x + 46, p.y - 8 + s); g.stroke(); } if (p.e === undefined) yuvC(g, p.x + (p.a || 1) * 38, p.y - 18, DR, "#FFC83D", 2); }
  else if (p.t === "kova") { const o = p.o || 0, y = p.y + o * 40, G = p.gy - o * 50, t = Math.min(p.gy, p.y) - 66; g.setLineDash([]); yolC(g, [[p.x, y - 14], [p.x, t], [p.gx, t], [p.gx, G - 50]], null, 1.5, 1); yuvC(g, p.x, t, 5, "#fff", 2); yuvC(g, p.gx, t, 5, "#fff", 2); g.beginPath(); g.arc(p.x, y - 10, 17, Math.PI, 0); g.lineWidth = 2; g.strokeStyle = MRK; g.stroke(); yolC(g, [[p.x - 20, y - 12], [p.x + 20, y - 12], [p.x + 15, y + 16], [p.x - 15, y + 16]], "#6FC3F0", 2.5); for (const [r, k] of [[MRK, 12], ["#B79CF0", 7]]) { g.strokeStyle = r; g.lineWidth = k; g.beginPath(); g.moveTo(p.gx, G - 50); g.lineTo(p.gx, G + 50); g.stroke(); } }
  else if (p.t === "zil") { const s = DZ && DZ.d && DZ.d.bit ? Math.sin(z * 40) * .3 : 0; g.translate(p.x, p.y); g.rotate(s); yuvC(g, 0, 12, 4, "#fff", 2); yolC(g, [[-14, 10], [-9, 2], [-8, -8], [0, -14], [8, -8], [9, 2], [14, 10]], "#FFC83D", 2.5); }
  else if (p.t === "top") yuvC(g, p.x, p.y, DR, "#E8503A", 2.5); g.restore();
}
let DZz = 0;
function duzCiz(g) {
  g.fillStyle = "#EEF3FC"; g.fillRect(0, 0, 300, 400); g.strokeStyle = "#D6DFF0"; g.lineWidth = 1; for (let i = 20; i < 400; i += 20) { g.beginPath(); g.moveTo(0, i); g.lineTo(300, i); if (i < 300) { g.moveTo(i, 0); g.lineTo(i, 400); } g.stroke(); }
  const d = DZ.d, z = d ? d.z + (DZ.kut || 0) : DZz; (d ? d.p : DZ.sab.concat(DZ.ek)).forEach(p => { if (!(d && p.t === "top")) duzPar(g, p, z); }); if (d) d.top.forEach((b, i) => { if (!b.yok) yuvC(g, b.x, b.y, DR, b.man ? "#FFC83D" : "#E8503A", 2.5); void i; }); const p = !d && DZ.ek[DZ.sec]; if (p) { g.setLineDash([6, 6]); g.strokeStyle = "#2B7FE8"; g.lineWidth = 2.5; g.beginPath(); g.arc(p.x, p.y, p.t === "top" || p.t === "zil" ? 24 : 50, 0, 7); g.stroke(); g.setLineDash([]); }
}
function duzYakin(x, y) { let e = 44, k = -1; DZ.ek.forEach((p, i) => { const u = Math.hypot(p.x - x, p.y - y) - (i === DZ.sec ? 16 : 0); if (u < e) { e = u; k = i; } }); return k; }
sahneSayfa("duzoyun", { en: 300, boy: 400, baslik: () => DZ && DZ.no >= 0 ? DUZB[DZ.no][0] : "Boş tahta", sag: "", alt: () => DZ ? duzAlt() : "", ciz: g => duzCiz(g), yaz: () => { htmlYaz("#shs", duzSerbest() ? DZ.ek.length + " parça" : `<button class="yuv" data-a="duzip" aria-label="İpucu">${ik("bilgi")}</button>`); htmlYaz("#shalt", duzAlt()); },
  adim: dt => { DZz += dt; const d = DZ.d; if (!d) return; if (d.bit) { DZ.kut = (DZ.kut || 0) + dt; if (DZ.kut > 1.3 && !DZ.son) { DZ.son = 1; duzBitti(); } return; } duzAdim(d, dt); if (d.z > 14 || d.top.every(b => b.yok || b.u)) { DZ.d = null; DZ.mes = "Zil çalmadı. " + (duzEksik() ? "Bir parça daha ekle." : "Parçaları biraz oynat."); } },
  bas: (x, y) => { if (DZ.d) return; DZ.mes = ""; const k = duzYakin(x, y); DZ.sec = k; DZ.tut = k >= 0 ? [DZ.ek[k].x - x, DZ.ek[k].y - y] : null; }, sur: (x, y) => { const p = DZ.ek[DZ.sec]; if (!DZ.tut || !p || DZ.d) return; p.x = Math.max(20, Math.min(280, Math.round((x + DZ.tut[0]) / 10) * 10)); p.y = Math.max(20, Math.min(380, Math.round((y + DZ.tut[1]) / 10) * 10)); if (p.t === "kova") kapYer(p); }, birak: () => { if (DZ.tut) { DZ.tut = null; duzSaklaT(); } }, kap: () => { if (DZ) { DZ.d = null; DZ.tut = null; } } });
function duzBitti() { const n = DZ.no, e = DZ; setTimeout(() => { if (DZ !== e || !ustSayfa() || ustSayfa().ad !== "duzoyun") return; if (n < 0) { DZ.d = null; DZ.son = DZ.kut = 0; serit("Zil çaldı! Düzeneğin çalışıyor!"); const b = nesB("duzenek"), g = new Date().toDateString(); if (b.gun !== g) { b.gun = g; yildizVer(1, "duzenek"); kaydet(); } return; } bolumBitti("duzenek", n, e.ip ? 1 : e.den <= 4 ? 3 : 2, "Zili çaldırdın! " + e.den + ". denemede oldu."); }, 0); }
SAYFA.duzenek = { ciz: () => ust("Çılgın Düzenek") + `<div class="kart"><p>Parçaları tahtaya yerleştir, topu bırak. Top yuvarlansın, zıplasın, dominoları devirsin ve zili çaldırsın!</p></div>` + bolumDug("duzenek", "duzac", DUZB.map(b => b[0])) + `<button class="iki genis" data-a="duzac" data-v="-1">Boş tahta: kendi düzeneğini yap</button>` };
Object.assign(EYLEM, {
  duzac: d => { duzBas(Number(d.v)); sayfaAc("duzoyun"); }, duzbirak: () => { const l = DZ.sab.concat(DZ.ek); if (!l.some(p => p.t === "top") || !l.some(p => p.t === "zil")) { serit("Önce bir top ve bir zil koy"); return; } DZ.sec = -1; DZ.mes = ""; DZ.den++; DZ.kut = DZ.son = 0; DZ.d = duzKur(DZ.sab, DZ.ek); }, duzdur: () => { if (DZ.d && !DZ.d.bit) DZ.d = null; },
  duzekle: d => { if (duzKalan(d.v) < 1) return; DZ.mes = ""; let x = 150, y = 200; while (DZ.ek.some(p => Math.hypot(p.x - x, p.y - y) < 30) && y < 360) y += 40; DZ.ek.push(kapYer({ t: d.v, x, y, a: 0 })); DZ.sec = DZ.ek.length - 1; duzSaklaT(); }, duzcevir: () => { const p = DZ.ek[DZ.sec]; if (!p) return; p.a = p.t === "rampa" ? (p.a + 1) % DAC.length : -(p.a || 1); duzSaklaT(); }, duzsil: () => { DZ.ek.splice(DZ.sec, 1); DZ.sec = -1; duzSaklaT(); }, duztamam: () => { DZ.sec = -1; },
  duzip: () => { if (DZ.d || duzSerbest()) return; const c = DUZB[DZ.no][2]; if (DZ.ip >= c.length) { serit("Bütün parçalar yerinde. Topu bırak!"); DZ.ek = c.map(p => Object.assign({}, p)); return; } DZ.ip++; DZ.mes = ""; DZ.ek = c.slice(0, DZ.ip).map(p => Object.assign({}, p)); DZ.sec = -1; serit("Bir parçayı yerine koydum"); }
});
ROZET.push(["duzenek", "⚙️", "Mucit", () => { const b = K.bilgi.duzenek; return duzNesne(b) && DUZB.every((v, i) => b[i]); }]);
