"use strict";
/* Türk daması. Tahta 64 kare, 0 sol üst; 1 taş, 2 dama; artı beyaz (aşağıdan yukarı gider), eksi siyah. Beyaz başlar.
   Kurallar: taş ileri ve yana bir kare gider, geri ve çapraz gitmez; almak zorunludur ve en çok taş alan yol seçilir; alınan taş hemen kalkar; dama düz çizgide uçar, alırken 180° dönmez; son sıraya varan taş hamle bitince dama olur.
   Kayıt: K.bilgi.dama {oyun: {sv, renk, h: [[kare, …durak]]}, gal, ders}. */
OYUNLAR.push({ id: "dama", ad: "Dama", alt: "Türk daması: ileri, yana, hop!", renk: "#F3E0C2", resim: `<rect x="12" y="12" width="76" height="76" rx="8" fill="#F2E6CF" ${cizg}/><path d="M37 12v76M63 12v76M12 37h76M12 63h76" stroke="#1D2540" stroke-width="2"/><circle cx="50" cy="75" r="9" fill="#fff" ${cizg}/><circle cx="50" cy="50" r="9" fill="#3A3F55" ${cizg}/><path d="M50 62C30 50 34 28 48 25" ${cizg} fill="none"/><path d="M42 21l8 3-5 7" ${cizg} fill="none"/>` });
const DMY = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const damBas = () => { const b = new Int8Array(64); for (let i = 0; i < 16; i++) { b[8 + i] = -1; b[40 + i] = 1; } return b; };
/** Alma hamleleri: yalnız en çok taş alanlar. {a, l: duraklar, x: alınanlar} */
function damAl(b, s) {
  let en = 1, r = []; const l = [], x = []; const ekle = a => { if (x.length < en) return; if (x.length > en) { en = x.length; r = []; } r.push({ a, l: l.slice(), x: x.slice() }); };
  const ara = (a, k, dama, son) => {
    let dev = false; for (let d = 0; d < 4; d++) {
      if (!dama && d === (s > 0 ? 2 : 0) || son >= 0 && d === (son + 2) % 4) continue; const [dx, dy] = DMY[d]; let X = (k & 7) + dx, Y2 = (k >> 3) + dy; if (dama) while (X >= 0 && X < 8 && Y2 >= 0 && Y2 < 8 && !b[Y2 * 8 + X]) { X += dx; Y2 += dy; }
      if (X < 0 || X > 7 || Y2 < 0 || Y2 > 7) continue; const v = Y2 * 8 + X, t = b[v]; if (t * s >= 0) continue; X += dx; Y2 += dy;
      while (X >= 0 && X < 8 && Y2 >= 0 && Y2 < 8 && !b[Y2 * 8 + X]) { dev = true; const h = Y2 * 8 + X; b[v] = 0; l.push(h); x.push(v); ara(a, h, dama, d); l.pop(); x.pop(); b[v] = t; if (!dama) break; X += dx; Y2 += dy; }
    } if (!dev && x.length) ekle(a);
  };
  for (let i = 0; i < 64; i++) if (b[i] * s > 0) { const t = b[i]; b[i] = 0; ara(i, i, Math.abs(t) === 2, -1); b[i] = t; } return r;
}
function damHamle(b, s) {
  const al = damAl(b, s); if (al.length) return al; const r = []; for (let i = 0; i < 64; i++) if (b[i] * s > 0) { const dama = Math.abs(b[i]) === 2; for (let d = 0; d < 4; d++) { if (!dama && d === (s > 0 ? 2 : 0)) continue; const [dx, dy] = DMY[d]; let X = (i & 7) + dx, Y2 = (i >> 3) + dy; while (X >= 0 && X < 8 && Y2 >= 0 && Y2 < 8 && !b[Y2 * 8 + X]) { r.push({ a: i, l: [Y2 * 8 + X], x: [] }); if (!dama) break; X += dx; Y2 += dy; } } } return r;
}
/** Hamleyi yeni tahtaya uygular; son sıraya varan taş dama olur. */
function damYap(b, h) { const n = Int8Array.from(b), v = n[h.a], k = h.l[h.l.length - 1]; n[h.a] = 0; h.x.forEach(q => { n[q] = 0; }); n[k] = v === 1 && k < 8 ? 2 : v === -1 && k > 55 ? -2 : v; return n; }
const damAnah = (b, s) => Array.from(b, v => "BbxaA"[v + 2]).join("") + (s > 0 ? "+" : "-");
/** Oyunun sonu: 0 sürüyor, 1/-1 kazanan, 2 berabere. s sıradaki; gec: önceki duruşlar; bos: taş alınmadan ve düz taş oynanmadan geçen hamle */
function damDurum(b, s, gec, bos) { let p = 0, e = 0; for (const v of b) if (v > 0) p++; else if (v < 0) e++; const l = damHamle(b, s); if (!l.length) return -s; if (p === 1 && e === 1 && !l[0].x.length) return 2; if (bos >= 60) return 2; const a = gec && gec[gec.length - 1]; if (a && gec.filter(x => x === a).length >= 3) return 2; return 0; }
/** Beyazdan yana puan: taş 100, dama 480, ilerleme, ortaklaşa duruş */
function damDeger(b) { let d = 0; for (let i = 0; i < 64; i++) { const v = b[i]; if (!v) continue; const y = i >> 3, x = i & 7; if (v === 1) d += 100 + (6 - y) * (6 - y) * 1.5 + (x > 0 && b[i - 1] === 1 ? 3 : 0); else if (v === -1) d -= 100 + (y - 1) * (y - 1) * 1.5 + (x > 0 && b[i - 1] === -1 ? 3 : 0); else d += v > 0 ? 480 : -480; } return d; }
let DMSON = 0, DMN = 0;
function damAra(b, s, n, al, be, uz) {
  if (DMSON && !(++DMN & 63) && Date.now() > DMSON) throw 0; const l = damHamle(b, s); if (!l.length) return -100000 - n; if (n <= 0 && (!l[0].x.length || uz <= 0)) return s * damDeger(b); const g = {};
  for (const h of l) { if (h.x.length) { const k = h.a + "," + h.l[h.l.length - 1] + "," + h.x.slice().sort().join(); if (g[k]) continue; g[k] = 1; } const d = -damAra(damYap(b, h), -s, n - 1, -be, -al, n <= 0 ? uz - 1 : uz); if (d > al) al = d; if (al >= be) break; } return al;
}
/** Her hamlenin puanı, iyiden kötüye */
function damTart(b, s, n, l, sure) { DMSON = sure || 0; let al = -1e7; const r = (l || damHamle(b, s)).map(h => { const d = -damAra(damYap(b, h), -s, n - 1, -1e7, 1e7, 4); if (d > al) al = d; return { h, d }; }); return r.sort((p, q) => q.d - p.d); }
/** Kökte alfa beta: yalnız en iyi hamle (derin arama için) */
function damKok(b, s, n, l, son) { DMSON = son; let al = -1e7, e = l[0]; for (const h of l) { const d = -damAra(damYap(b, h), -s, n - 1, -1e7, -al, 4); if (d > al) { al = d; e = h; } } return { h: e, d: al }; }
function damSec(b, s, sv, sure) {
  let l = damHamle(b, s); if (l.length === 1) return l[0]; const bas = Date.now();
  if (sv < 3) { let t; try { t = damTart(b, s, sv === 1 ? 1 : 3, l, bas + (sure || 330)); } catch (x) { try { t = damTart(b, s, 1, l, bas + 380); } catch (y) { return l[0]; } } if (sv === 1 && Math.random() < .25) return l[rast(l.length)]; const g = sv === 1 ? 70 : 14; return t.map(q => ({ h: q.h, d: q.d + Math.random() * g })).sort((p, q) => q.d - p.d)[0].h; }
  l = kar(l); let e = l[0]; for (let n = 2; n <= 14; n++) { let k; try { k = damKok(b, s, n, l, bas + (sure || 330)); } catch (x) { break; } e = k.h; l = [e].concat(l.filter(h => h !== e)); if (Math.abs(k.d) > 90000) break; } return e;
}
/* ---- ekran ---- */
let DM = null;
const damKare = i => "ABCDEFGH"[i & 7] + (8 - (i >> 3));
const damTas = (x, y, v, ek) => `<g class="${ek || ""}"><circle cx="${x}" cy="${y + .4}" r="3.900" fill="${v > 0 ? "#C9BFA9" : "#14172A"}"/><circle cx="${x}" cy="${y}" r="3.800" fill="${v > 0 ? "#fff" : "#3A3F55"}" stroke="${MRK}" stroke-width=".6"/>${Math.abs(v) === 2 ? `<path d="M${x - 2.4} ${y + 1.5}l-.4-3.300 1.600 1.300 1.200-2 1.200 2 1.600-1.300-.4 3.300z" fill="#FFC83D" stroke="${v > 0 ? MRK : "#FFF"}" stroke-width=".35" stroke-linejoin="round"/>` : `<circle cx="${x}" cy="${y}" r="2.300" fill="none" stroke="${v > 0 ? "#B8B2A2" : "#7A82A0"}" stroke-width=".5"/>`}</g>`;
/** o: {sec, git: [], oyn: [] oynanabilen, son: [], ters} */
function damTahta(b, o, ey) {
  const yr = i => { const q = o.ters ? 63 - i : i; return [(q & 7) * 10 + 5, (q >> 3) * 10 + 5]; }; let s = `<rect width="80" height="80" fill="#F2E6CF"/>`; for (let i = 0; i < 64; i++) { const [x, y] = yr(i); if ((o.son || []).includes(i)) s += `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="#FFE08A"/>`; if (o.sec === i) s += `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="#A9DBA0"/>`; }
  for (let k = 0; k <= 8; k++) s += `<path d="M0 ${k * 10}h80M${k * 10} 0v80" stroke="#A9744B" stroke-width="${k % 8 ? .4 : 1.2}"/>`;
  for (let i = 0; i < 64; i++) { const [x, y] = yr(i); if ((o.oyn || []).includes(i)) s += `<circle cx="${x}" cy="${y}" r="4.500" fill="none" stroke="#2B8A3E" stroke-width=".9"/>`; if (b[i]) s += damTas(x, y, b[i]); if ((o.git || []).includes(i)) s += `<circle cx="${x}" cy="${y}" r="1.900" fill="#2B8A3E" stroke="#fff" stroke-width=".5"/>`; }
  for (let i = 0; i < 64; i++) { const [x, y] = yr(i); s += `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="transparent" data-a="${ey}" data-v="${i}" role="button" aria-label="${damKare(i)}${b[i] ? (b[i] > 0 ? " beyaz " : " siyah ") + (Math.abs(b[i]) === 2 ? "dama" : "taş") : ""}"/>`; } return `<svg viewBox="-.6 -.6 81.200 81.200" class="mass" aria-label="Dama tahtası">${s}</svg>`;
}
/** Adım adım seçim: p = {sec, yol}. Dokunulan kareye göre yeni p ya da tamamlanan hamle {h} döner. */
function damDokun(l, p, k) { const uy = l.filter(h => h.a === p.sec && p.yol.every((q, i) => h.l[i] === q)); if (p.sec >= 0) { const m = uy.filter(h => h.l[p.yol.length] === k); if (m.length) { const y = p.yol.concat(k), t = m.find(h => h.l.length === y.length); return t ? { h: t } : { sec: p.sec, yol: y }; } const son = uy.filter(h => h.l[h.l.length - 1] === k); if (son.length === 1) return { h: son[0] }; if (p.yol.length) return p; } return l.some(h => h.a === k) ? { sec: k === p.sec ? -1 : k, yol: [] } : { sec: -1, yol: [], bos: 1 }; }
/** Zincirleme almanın ortasında tahta nasıl görünür */
function damAra2(b, l, p) { if (p.sec < 0 || !p.yol.length) return { b, git: l.filter(h => h.a === p.sec).map(h => h.l[0]), yer: p.sec }; const uy = l.filter(h => h.a === p.sec && p.yol.every((q, i) => h.l[i] === q)), n = Int8Array.from(b), k = p.yol[p.yol.length - 1]; n[p.sec] = 0; uy[0].x.slice(0, p.yol.length).forEach(q => { n[q] = 0; }); n[k] = b[p.sec]; return { b: n, git: uy.map(h => h.l[p.yol.length]), yer: k }; }
function damKur(sv, renk, h) { const o = { sv, renk, h: [], b: damBas(), s: 1, bit: 0, bos: 0, gec: [], son: [], p: { sec: -1, yol: [] }, sn: 0 }; o.gec.push(damAnah(o.b, 1)); o.l = damHamle(o.b, 1); for (const x of h || []) { const m = Array.isArray(x) && !o.bit && o.l.find(q => q.a === x[0] && q.l.length === x.length - 1 && q.l.every((k, i) => k === x[i + 1])); if (!m) break; damKoy(o, m); } return o; }
function damKoy(o, h) { o.bos = h.x.length || Math.abs(o.b[h.a]) === 1 ? 0 : o.bos + 1; o.b = damYap(o.b, h); o.h.push([h.a].concat(h.l)); o.son = [h.a, h.l[h.l.length - 1]]; o.s = -o.s; o.gec.push(damAnah(o.b, o.s)); o.l = damHamle(o.b, o.s); o.p = { sec: -1, yol: [] }; o.bit = damDurum(o.b, o.s, o.gec, o.bos); }
const damBen = () => !DM.sv || DM.s === DM.renk;
SAYFA.dama = { ciz: () => { const b = nesB("dama"); return ust("Dama") + `<button class="${b.ders ? "iki" : "ana"} genis" data-a="damders">Kuralları öğren${b.ders ? "" : " (2 dakika)"}</button>` + masGiris("dama", "dam", ["Kuralları yeni öğrenenler için", "Açık taşı kaçırmaz", "Birkaç hamle ilerisini düşünür"]) + `<p class="dip">Türk daması: taşlar ileri ve yana gider, çapraz gitmez.</p>`; } };
const damSay = (b, s) => b.reduce((a, v) => a + (v * s > 0 ? 1 : 0), 0);
SAYFA.damoyun = { tam: true, acildi: () => { if (DM) { DM.sn++; damDevam(); } }, kapandi: () => { if (DM) DM.sn++; }, ciz: () => { if (!DM) return ust("Dama"); const o = DM, ben = damBen() && !o.bit, a = damAra2(o.b, o.l, o.p), zor = ben && o.l.length && o.l[0].x.length, y = o.bit ? o.bit === 2 ? "Berabere!" : (o.bit > 0 ? "Beyaz" : "Siyah") + " kazandı!" : (!o.sv ? (o.s > 0 ? "Beyaz" : "Siyah") + " oynuyor" : ben ? "Sıra sende" : "Telefon düşünüyor…") + (zor ? o.p.yol.length ? ". Almaya devam et!" : ". Almak zorunlu: " + o.l[0].x.length + " taş" : "");
  return ust(o.sv ? "Dama · " + MASZ[o.sv] : "Dama") + `<div class="mas"><div class="mast">${damTahta(a.b, { sec: a.yer, git: ben ? a.git : [], oyn: ben && o.p.sec < 0 && zor ? o.l.map(h => h.a) : [], son: o.son, ters: o.sv && o.renk < 0 }, "damk")}</div><div class="masp"><p class="masd" aria-live="polite"><i style="background:${(o.bit === 1 || o.bit === -1 ? o.bit : o.s) > 0 ? "#fff" : "#3A3F55"}"></i><span>${y}</span></p><p class="mass2">Beyaz ${damSay(o.b, 1)} · Siyah ${damSay(o.b, -1)}</p><button class="od genis" data-a="damgeri" ${o.h.length && ben ? "" : "disabled"}>Geri al</button></div></div>`; } };
const damSakla = () => { const b = nesB("dama"); if (DM.bit) delete b.oyun; else b.oyun = { sv: DM.sv, renk: DM.renk, h: DM.h.slice() }; kaydet(); };
function damOyna(h) { damKoy(DM, h); damSakla(); ciz(); damDevam(); }
function damDevam() { const o = DM; if (o.bit) { masSonra("damoyun", o, 1500, () => { DM = null; const k = o.bit === 2 ? 0 : o.bit === o.renk ? 1 : -1; masBitti("dama", o.sv, k, o.bit === 2 ? "Kimse üstün gelemedi. Berabere!" : !o.sv ? (o.bit > 0 ? "Beyaz" : "Siyah") + " kazandı! Elinize sağlık." : k > 0 ? "Rakibin hamlesi kalmadı. Kazandın!" : "Bu kez telefon kazandı."); }); return; } if (!damBen()) masSonra("damoyun", o, 500, () => damOyna(damSec(o.b, o.s, o.sv))); }
/* ---- kural dersi ---- */
/** b: "beyaz taşlar|beyaz damalar|siyah taşlar|siyah damalar" */
const DAMDERS = [
  ["Taşın yürüyüşü", "Taşın ileri, sağa ya da sola bir kare gider. Geri ve çapraz gitmez. Yeşil noktaya dokun.", "D3|||"],
  ["Taş almak", "Yanındaki ya da önündeki rakibin arkası boşsa üstünden atla ve onu al. Almak zorunludur!", "D3||D4|"],
  ["En çok alan yol", "Birkaç yol varsa en çok taş alanı seçmelisin. Atlaya atlaya git, ikisini de al.", "C3||C4,D5,B3,G7|"],
  ["Dama olmak", "Karşı kıyıya varan taş dama olur ve taç takar. Haydi, bir adım kaldı!", "E7|||"],
  ["Uçan dama", "Dama düz çizgide istediği kadar gider, uzaktaki taşı da alır. Taşın arkasında boş yer olmalı.", "|A1|A6|"],
  ["Kazanmak", "Rakibin taşı ya da hamlesi kalmayınca kazanırsın. Son taşı da al!", "C5|||D5"]
];
const damNo = s => "ABCDEFGH".indexOf(s[0]) + (8 - Number(s[1])) * 8;
function damDersB(i) { const b = new Int8Array(64); DAMDERS[i][2].split("|").forEach((x, j) => x.split(",").filter(y => y).forEach(y => { b[damNo(y)] = [1, 2, -1, -2][j]; })); return b; }
const damDersKur = i => { const b = damDersB(i); S.dmd = { i, b, l: damHamle(b, 1).filter(h => i !== 3 || h.l[0] < 8), p: { sec: -1, yol: [] }, ok: 0 }; S.dmd.p.sec = S.dmd.l[0].a; };
SAYFA.damders = { tam: true, ciz: () => { const d = S.dmd; if (!d) return ust("Dama dersi"); const x = DAMDERS[d.i], a = damAra2(d.b, d.l, d.p); return ust(x[0], `<b>${d.i + 1} / ${DAMDERS.length}</b>`) + `<div class="mas"><div class="mast">${damTahta(a.b, d.ok ? {} : { sec: a.yer, git: a.git }, "damdk")}</div><div class="masp genisle2"><p class="masn">${kac(d.ok ? "Aferin, tam böyle!" : x[1])}</p><button class="ana genis" data-a="damdson" ${d.ok ? "" : "disabled"}>${d.i < DAMDERS.length - 1 ? "Sonraki" : "Bitir"}</button></div></div>`; } };
Object.assign(EYLEM, {
  damyeni: d => { const v = Number(d.v); DM = damKur(v, v && oynaNo("dama") % 2 ? -1 : 1); damSakla(); sayfaAc("damoyun"); },
  damdevam: () => { const b = nesB("dama"), o = b.oyun; DM = damKur([0, 1, 2, 3].includes(o.sv) ? o.sv : 1, o.renk === -1 ? -1 : 1, Array.isArray(o.h) ? o.h : []); if (DM.bit) { DM = null; delete b.oyun; kaydet(); ciz(); return; } sayfaAc("damoyun"); },
  damk: d => { const o = DM; if (!o || o.bit || !damBen()) return; const k = Number(d.v), r = damDokun(o.l, o.p, k); if (r.h) { damOyna(r.h); return; } if (r.bos && o.b[k] * o.s > 0) serit(o.l[0].x.length ? "Önce almalısın. Halkalı taşlardan birini seç." : "Bu taşın gidecek yeri yok."); o.p = { sec: r.sec, yol: r.yol }; ciz(); },
  damgeri: () => { const o = DM; if (!o || o.bit || !damBen()) return; if (o.p.yol.length) { o.p = { sec: -1, yol: [] }; ciz(); return; } const n = o.sv ? 2 : 1; if (o.h.length < n) return; const sn = o.sn; DM = damKur(o.sv, o.renk, o.h.slice(0, -n)); DM.sn = sn + 1; damSakla(); ciz(); damDevam(); },
  damders: () => { damDersKur(0); sayfaAc("damders"); }, damdson: () => { const d = S.dmd; if (!d || !d.ok) return; if (d.i < DAMDERS.length - 1) { damDersKur(d.i + 1); ciz(); return; } const b = nesB("dama"); if (b.ders) { sayfaGeri(); return; } b.ders = 1; S.dmd = null; turBitti("dama", 2, "Damanın kurallarını öğrendin. Şimdi maç zamanı!"); },
  damdk: v => { const d = S.dmd; if (!d || d.ok) return; const r = damDokun(d.l, d.p, Number(v.v)); if (r.h) { d.b = damYap(d.b, r.h); d.l = []; d.p = { sec: -1, yol: [] }; d.ok = 1; yerel("titre", 30); } else if (r.sec >= 0) d.p = { sec: r.sec, yol: r.yol }; ciz(); }
});
ROZET.push(["dama", "👑", "Damacı", () => { const g = nesB("dama").gal; return duzNesne(g) && [1, 2, 3].some(i => g[i] > 0); }]);
