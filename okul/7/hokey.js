"use strict";
/* Masa Hokeyi: çok parmakla, aynı masada iki kişi ya da telefona karşı. Masa hep 240×400 birimdir; yatay ekranda 90° çevrilip çizilir.
   Kayıt: K.bilgi.hokey {g: kazanılan, sv, kisi, renk}. */
OYUNLAR.push({ id: "hokey", ad: "Masa Hokeyi", alt: "İlk yedi sayı yapan kazanır", renk: "#C5E6F5", resim: `<rect x="16" y="6" width="68" height="88" rx="14" fill="#fff" ${cizg}/><path d="M16 50h68" stroke="#E8503A" stroke-width="3"/><circle cx="50" cy="50" r="13" fill="none" stroke="#E8503A" stroke-width="3"/><path d="M36 6h28M36 94h28" stroke="#1D2540" stroke-width="7"/><circle cx="40" cy="26" r="11" fill="#2B7FE8" ${cizg}/><circle cx="40" cy="26" r="4" fill="#fff"/><circle cx="60" cy="74" r="11" fill="#E8503A" ${cizg}/><circle cx="60" cy="74" r="4" fill="#fff"/><circle cx="62" cy="46" r="7" fill="#1D2540"/>` });
const HW = 240, HH = 400, HKL = 50, HP = 12, HT = 20, HHED = 7, HSEV = [["Kolay", 130, .6, 42], ["Orta", 215, .85, 27], ["Zor", 330, 1, 17]];     /* ad, tokmak hızı, atak isteği, şaşma */
let HO = null;
/** kisi: 1 (telefona karşı) ya da 2. ins sınamada ikisini de yapay yapmak için. */
function hokYeni(kisi, sv, ins) { HO = { kisi, sv, ins: ins || [1, kisi > 1 ? 1 : 0], g: [0, 0], t: null, m: [{ x: 120, y: 340, vx: 0, vy: 0, h: null }, { x: 120, y: 60, vx: 0, vy: 0, h: null }], bek: 1.2, soz: "Hazır!", z: 0, bit: 0, dur: 0, iz: [], olay: [], sas: 0, par: {} }; hokBas(rast(2)); }
/** Top, o tarafın sahasında durur */
function hokBas(s) { HO.t = { x: 120, y: s ? 160 : 240, vx: 0, vy: 0 }; HO.dur = 0; HO.iz = []; }
const hokSaha = (s, y) => s ? sinir(y, HT, HH / 2 - HT + 8) : sinir(y, HH / 2 + HT - 8, HH - HT);
function hokYapay(s, dt) {
  const H = HO, t = H.t, m = H.m[s], [, hiz, atk, sas] = HSEV[H.sv], yo = s ? 1 : -1, kale = s ? 0 : HH; m.sasz = (m.sasz || 0) - dt; if (m.sasz <= 0) { m.sasz = .35; m.sas = (Math.random() - .5) * 2 * sas * (.6 + Math.min(1.4, Math.hypot(t.vx, t.vy) / 260)); m.ist = Math.random() < atk; m.ni = (Math.random() - .5) * (rast(3) ? 80 : 460); } m.vur = (m.vur || 0) - dt;
  const benim = s ? t.y < HH / 2 + 4 : t.y > HH / 2 - 4, uz = Math.abs(t.y - kale), gel = t.vy * yo < -20; let x, y, h = hiz;
  const nx0 = 120 + (m.ni || 0) - t.x, ny0 = HH - kale - t.y, nu = Math.hypot(nx0, ny0) || 1, nx = nx0 / nu, ny = ny0 / nu;
  if (benim && !(gel && Math.abs(t.vy) > 240) && (m.ist || H.dur > 1.4)) {                                                                                                     /* topun arkasına geç, hizalanınca kaleye doğru vur */
    const ax = t.x - nx * (HT + HP + 14), ay = t.y - ny * (HT + HP + 14), arka = (t.y - m.y) * yo > 8, hiz2 = (t.x - m.x) * nx + (t.y - m.y) * ny;
    if (m.vur > 0 || arka && hiz2 > (HT + HP) * .8 && Math.abs((t.x - m.x) * ny - (t.y - m.y) * nx) < 11 + sas * .2) { if (!(m.vur > 0)) m.vur = .28; x = t.x + nx * 40; y = t.y + ny * 40; h = hiz * 2.1; } else { x = ax; y = ay; if (!arka) { x = t.x + (t.x > 120 ? -1 : 1) * (HT + HP + 6); y = kale + yo * Math.max(HT, uz - 46); } if (uz < 46) { x = t.x + (t.x > 120 ? -1 : 1) * 30 * (arka ? 0 : 1); y = kale + yo * HT; } h = hiz * 1.2; }
  }
  else { const v = gel ? sinir(Math.abs(t.y - m.y) / Math.max(60, Math.abs(t.vy)), .05, .6) : 0; let px = t.x + t.vx * v; if (px < HP) px = 2 * HP - px; if (px > HW - HP) px = 2 * (HW - HP) - px; x = 120 + (sinir(px, 20, 220) - 120) * (gel ? .8 : .45) + m.sas; y = kale + yo * (gel ? 38 : 56); }
  const dx = x - m.x, dy = y - m.y, u = Math.hypot(dx, dy), k = u > .5 ? Math.min(h, u * 9) / u : 0; m.h = [m.x + dx * k * dt, m.y + dy * k * dt];
}
function hokAdim(dt) {
  const H = HO, t = H.t; if (!H || H.bit) return; H.z += dt; for (const s of [0, 1]) if (!H.ins[s]) hokYapay(s, dt);
  for (const s of [0, 1]) { const m = H.m[s], ex = m.x, ey = m.y; if (m.h) { const dx = sinir(m.h[0], HT, HW - HT) - m.x, dy = hokSaha(s, m.h[1]) - m.y, u = Math.hypot(dx, dy), k = u > 1100 * dt ? 1100 * dt / u : 1; m.x += dx * k; m.y += dy * k; } m.vx += ((m.x - ex) / dt - m.vx) * .35; m.vy += ((m.y - ey) / dt - m.vy) * .35; }
  if (H.bek > 0) { H.bek -= dt; if (H.bek <= 0) H.soz = ""; return; }
  t.x += t.vx * dt; t.y += t.vy * dt; const f = 1 - .16 * dt; t.vx *= f; t.vy *= f;
  const kap = Math.abs(t.x - 120) < HKL - 4;
  if (t.x < HP) { t.x = HP; if (t.vx < -60) H.olay.push("tak"); t.vx = Math.abs(t.vx) * .92; } if (t.x > HW - HP) { t.x = HW - HP; if (t.vx > 60) H.olay.push("tak"); t.vx = -Math.abs(t.vx) * .92; }
  if (!kap || t.gir === undefined) { if (t.y < HP && !kap) { t.y = HP; t.vy = Math.abs(t.vy) * .92; H.olay.push("tak"); } if (t.y > HH - HP && !kap) { t.y = HH - HP; t.vy = -Math.abs(t.vy) * .92; H.olay.push("tak"); } }
  if (t.y < -2 || t.y > HH + 2) { const s = t.y < 0 ? 0 : 1; H.g[s]++; H.olay = ["iyi"]; H.gol = s; H.soz = "Gol!"; H.bek = 1.3; if (H.g[s] >= HHED) { H.bit = 1; H.soz = "Bitti!"; return; } hokBas(1 - s); H.m[1 - s].h = null; H.m.forEach((m, i) => { if (Math.hypot(m.x - H.t.x, m.y - H.t.y) < HT + HP + 4) { m.x = 120; m.y = i ? 60 : 340; m.h = null; } }); return; }
  for (const s of [0, 1]) {
    const m = H.m[s]; let dx = t.x - m.x, dy = t.y - m.y, u = Math.hypot(dx, dy); if (u >= HT + HP) continue; if (u < .01) { dx = 0; dy = s ? 1 : -1; u = 1; } const nx = dx / u, ny = dy / u, v = (t.vx - m.vx) * nx + (t.vy - m.vy) * ny; if (v < 0) { t.vx -= 1.85 * v * nx; t.vy -= 1.85 * v * ny; if (v < -40) H.olay.push("carp"); }
    t.x = m.x + nx * (HT + HP + .1); t.y = m.y + ny * (HT + HP + .1); const k = sinir(t.x, HP, HW - HP), ky = Math.abs(t.x - 120) < HKL - 4 ? t.y : sinir(t.y, HP, HH - HP); if (k !== t.x || ky !== t.y) { t.x = k; t.y = ky; const q = Math.hypot(t.x - m.x, t.y - m.y) || 1; if (q < HT + HP) { m.x = sinir(t.x - (t.x - m.x) / q * (HT + HP + .5), HT, HW - HT); m.y = hokSaha(s, t.y - (t.y - m.y) / q * (HT + HP + .5)); } }
  }
  const h = Math.hypot(t.vx, t.vy); if (h > 560) { t.vx *= 560 / h; t.vy *= 560 / h; } if (!isFinite(t.x + t.y + t.vx + t.vy)) hokBas(0);
  /* top uzun süre durursa ya da bir sahada takılırsa ortaya alınır */
  const s = t.y < HH / 2 ? 1 : 0; if (h < 12 || H.sah !== s) { if (H.sah !== s) H.dur = 0; H.sah = s; } H.dur += dt; if (H.dur > (H.ins[s] ? 9 : 5)) { hokBas(s); H.soz = "Top ortaya"; H.bek = .9; }
  H.izz = (H.izz || 0) + dt; if (H.izz > .02) { H.izz = 0; H.iz.push([t.x, t.y]); if (H.iz.length > 9) H.iz.shift(); }
}
// ---- çizim ----
const hokYan = () => GN.en > GN.boy, hokRenk = () => { const r = krB().renk; return [KRRENK[r][0], KRRENK[r === 1 ? 0 : 1][0]]; };
/** Ekran noktası → masa noktası (yatayda alt taraf sağda durur) */
const hokYer = (x, y) => hokYan() ? [HW - y, x] : [x, y];
function hokCiz(g) {
  const H = HO, R = hokRenk(), t = H.t; g.save(); if (hokYan()) { g.translate(0, HW); g.rotate(-Math.PI / 2); }
  g.fillStyle = "#F4FAFD"; g.fillRect(0, 0, HW, HH); g.fillStyle = "rgba(29,37,64,.10)"; for (let x = 20; x < HW; x += 25) for (let y = 12; y < HH; y += 25) g.fillRect(x - 1, y - 1, 2, 2); g.strokeStyle = "#E8503A"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, HH / 2); g.lineTo(HW, HH / 2); g.stroke(); g.beginPath(); g.arc(120, HH / 2, 38, 0, 7); g.stroke(); g.strokeStyle = "#7CB8E8"; [0, HH].forEach(y => { g.beginPath(); g.arc(120, y, 62, 0, 7); g.stroke(); });
  g.strokeStyle = MRK; g.lineWidth = 8; g.strokeRect(0, 0, HW, HH); [[0, R[1]], [HH, R[0]]].forEach(q => { g.strokeStyle = q[1]; g.lineWidth = 12; g.lineCap = "butt"; g.beginPath(); g.moveTo(120 - HKL, q[0]); g.lineTo(120 + HKL, q[0]); g.stroke(); g.lineCap = "round"; });
  const yaz = (s, x, y, b, r, ters) => { g.save(); g.translate(x, y); g.rotate((hokYan() ? Math.PI / 2 : 0) + (ters && !hokYan() ? Math.PI : 0)); yazC(g, s, 0, 0, b, r); g.restore(); }; g.globalAlpha = .3; yaz(H.g[0], 200, HH / 2 + 34, 44, R[0]); yaz(H.g[1], 200, HH / 2 - 34, 44, R[1], H.kisi > 1); g.globalAlpha = 1;
  H.iz.forEach((q, i) => { g.globalAlpha = i / 30; yuvC(g, q[0], q[1], HP * i / 9, MRK, 0); }); g.globalAlpha = 1; yuvC(g, t.x, t.y, HP, "#2A3354", 2); yuvC(g, t.x, t.y, 6.5, "#FFC83D", 0);
  H.m.forEach((m, i) => { yuvC(g, m.x, m.y + 2, HT, "rgba(0,0,0,.18)", 0); yuvC(g, m.x, m.y, HT, R[i], 2.5); yuvC(g, m.x, m.y, 9, "#fff", 2); });
  if (H.kisi < 2 && !H.dok) { const m = H.m[0]; g.strokeStyle = "#FFC83D"; g.lineWidth = 4; g.beginPath(); g.arc(m.x, m.y, HT + 7 + Math.sin(H.z * 5) * 3, 0, 7); g.stroke(); yaz("Tut, kaydır", hokYan() ? m.x + 46 : m.x, hokYan() ? m.y : m.y - 40, 15, MRK); } /* ilk dokunuşa dek kendi tokmağı gösterilir */
  if (H.soz) { g.save(); g.translate(120, HH / 2); if (hokYan()) g.rotate(Math.PI / 2); yuvKut(g, -66, -19, 132, 38, 11, "rgba(255,255,255,.95)", 2.5); yazC(g, H.soz, 0, 2, H.soz.length > 8 ? 19 : 24); g.restore(); } g.restore();
}
genisSayfa("hokoyun", { olc: () => { const p = $("#shk"), k = p && p.parentNode; if (k && k.clientWidth > k.clientHeight) { GN.en = HH; GN.boy = HW; } else { GN.en = HW; GN.boy = HH; } }, baslik: () => HO && HO.kisi > 1 ? "Masa Hokeyi" : HO ? "Rakip: " + HSEV[HO.sv][0] : "", ciz: g => hokCiz(g), bitti: () => !HO || !!HO.bit, yaz: () => htmlYaz("#shs", HO.g[0] + " – " + HO.g[1]),
  adim: dt => { const H = HO, e = H.bit; hokAdim(dt); if (H.olay.length) { gnSes(H.olay.includes("iyi") ? "iyi" : H.olay[0]); if (H.olay.includes("iyi")) yerel("titre", 60); H.olay = []; }
    if (H.bit && !e) setTimeout(() => { if (HO !== H || !ustSayfa() || ustSayfa().ad !== "hokoyun") return; const [a, c] = H.g, s = a + " – " + c; if (H.kisi > 1) { turBitti("hokey", 2, (hokYan() ? a > c ? "Sağ" : "Sol" : a > c ? "Alt" : "Üst") + " taraf kazandı: " + Math.max(a, c) + " – " + Math.min(a, c) + ". İkinizin de eline sağlık!"); return; } if (a > c) { const b = nesB("hokey"); b.g = (Number(b.g) || 0) + 1; } turBitti("hokey", a > c ? H.sv ? 3 : 2 : 1, a > c ? "Kazandın! " + s : "Bu maçı telefon aldı: " + s + ". Kalenin önünde bekle, sonra ileri vur!"); }, 1200); },
  bas: (x, y, id) => { const [a, c] = hokYer(x, y), s = c < HH / 2 ? 1 : 0; if (!HO.ins[s] || Object.keys(HO.par).some(k => HO.par[k] === s)) return; HO.dok = 1; HO.par[id] = s; HO.m[s].h = [a, c]; }, sur: (x, y, id) => { if (id in HO.par) HO.m[HO.par[id]].h = hokYer(x, y); }, birak: (x, y, id) => { if (HO && id in HO.par) { HO.m[HO.par[id]].h = null; delete HO.par[id]; } }, dur: () => { HO.par = {}; HO.m.forEach(m => { m.h = null; }); } });
const hokB = () => { const b = nesB("hokey"); if (!(b.sv >= 0 && b.sv < 3)) b.sv = 0; b.sv = Math.floor(b.sv); if (b.kisi !== 2) b.kisi = 1; return b; };
SAYFA.hokey = { ciz: () => { const b = hokB(); return ust("Masa Hokeyi") + `<div class="kart"><p>Tokmağını parmağınla kaydır, topu karşı kaleye it. Kendi yarı sahandan çıkamazsın. İlk <b>7</b> sayı yapan kazanır.</p></div><h2 class="bs">Kiminle?</h2>${bolme("hokkisi", [[1, "Telefona karşı"], [2, "İki kişi"]], b.kisi)}${b.kisi > 1 ? `<p class="not">Cihazı aranıza yatırın. İkiniz aynı anda dokunabilirsiniz.</p>` : `<h2 class="bs">Rakip</h2>${bolme("hoksev", HSEV.map((s, i) => [i, s[0]]), b.sv)}`}<button class="ana genis" data-a="hokbas" style="margin-top:14px">Maça başla</button>${b.g ? `<p class="dip">Şimdiye kadar ${Number(b.g) || 0} maç kazandın.</p>` : ""}`; } };
Object.assign(EYLEM, { hokkisi: d => { hokB().kisi = Number(d.v); kaydet(); ciz(); }, hoksev: d => { hokB().sv = Number(d.v); kaydet(); ciz(); }, hokbas: () => { const b = hokB(); hokYeni(b.kisi, b.sv); sayfaAc("hokoyun"); } });
ROZET.push(["hokey", "🏒", "Hokey ustası", () => duzNesne(K.bilgi.hokey) && K.bilgi.hokey.g >= 5]);
