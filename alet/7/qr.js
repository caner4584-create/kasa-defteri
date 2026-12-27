"use strict";
/* Karekod üretici (ISO/IEC 18004): bayt kipi, 1–40 sürüm, L/M/Q/H düzeltme. qrYap("metin","M") → {n, kare:[[true…]…]} */
const QR = (() => {
  const EC = { L: [1, [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30], [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25]],
    M: [0, [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28], [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49]],
    Q: [3, [13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30], [1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68]],
    H: [2, [17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30], [1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]] };
  const ham = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const h = Math.floor(v / 7) + 2; r -= (25 * h - 10) * h - 55; if (v >= 7) r -= 36; } return r; };
  const veriB = (v, e) => Math.floor(ham(v) / 8) - EC[e][1][v - 1] * EC[e][2][v - 1];
  const carp = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  const bolen = d => { const r = new Array(d).fill(0); r[d - 1] = 1; let k = 1; for (let i = 0; i < d; i++) { for (let j = 0; j < d; j++) { r[j] = carp(r[j], k); if (j + 1 < d) r[j] ^= r[j + 1]; } k = carp(k, 2); } return r; };
  const kalan = (v, b) => { const r = b.map(() => 0); for (const x of v) { const f = x ^ r.shift(); r.push(0); b.forEach((c, i) => { r[i] ^= carp(c, f); }); } return r; };
  const hizaY = v => { if (v === 1) return []; const n = Math.floor(v / 7) + 2, a = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, r = [6]; for (let p = v * 4 + 10; r.length < n; p -= a) r.splice(1, 0, p); return r; };
  function yap(metin, duzey) {
    const by = Array.from(new TextEncoder().encode(metin)); let e = duzey || "M", v = 1;
    for (;; v++) { if (v > 40) throw new Error("çok uzun"); if (4 + (v < 10 ? 8 : 16) + by.length * 8 <= veriB(v, e) * 8) break; }
    for (const d of ["M", "Q", "H"]) if ("LMQH".indexOf(d) > "LMQH".indexOf(e) && 4 + (v < 10 ? 8 : 16) + by.length * 8 <= veriB(v, d) * 8) e = d;
    const bit = [], ek = (x, n) => { for (let i = n - 1; i >= 0; i--) bit.push((x >>> i) & 1); }; ek(4, 4); ek(by.length, v < 10 ? 8 : 16); by.forEach(x => ek(x, 8));
    const top = veriB(v, e) * 8; ek(0, Math.min(4, top - bit.length)); ek(0, (8 - bit.length % 8) % 8); for (let p = 0xEC; bit.length < top; p ^= 0xEC ^ 0x11) ek(p, 8);
    const vr = []; for (let i = 0; i < bit.length; i += 8) vr.push(bit.slice(i, i + 8).reduce((a, x) => a * 2 + x, 0));
    const nb = EC[e][2][v - 1], el = EC[e][1][v - 1], hs = Math.floor(ham(v) / 8), kisa = nb - hs % nb, kl = Math.floor(hs / nb), bl = [], bo = bolen(el);
    for (let i = 0, k = 0; i < nb; i++) { const d = vr.slice(k, k + kl - el + (i < kisa ? 0 : 1)); k += d.length; const c = kalan(d, bo); if (i < kisa) d.push(null); bl.push(d.concat(c)); }
    const son = []; for (let i = 0; i < bl[0].length; i++) for (let j = 0; j < nb; j++) if (bl[j][i] !== null) son.push(bl[j][i]);
    const n = v * 4 + 17, m = [], f = []; for (let i = 0; i < n; i++) { m.push(new Array(n).fill(false)); f.push(new Array(n).fill(false)); }
    const koy = (x, y, d) => { m[y][x] = d; f[y][x] = true; };
    for (let i = 0; i < n; i++) { koy(6, i, i % 2 === 0); koy(i, 6, i % 2 === 0); }
    for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const q = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < n && y >= 0 && y < n) koy(x, y, q !== 2 && q !== 4); }
    const h = hizaY(v); h.forEach((x, i) => h.forEach((y, j) => { if (i === 0 && j === 0 || i === 0 && j === h.length - 1 || i === h.length - 1 && j === 0) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) koy(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
    const bicim = ms => { const d = EC[e][0] << 3 | ms; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = (d << 10 | r) ^ 0x5412, g = i => ((b >>> i) & 1) !== 0;
      for (let i = 0; i <= 5; i++) koy(8, i, g(i)); koy(8, 7, g(6)); koy(8, 8, g(7)); koy(7, 8, g(8)); for (let i = 9; i < 15; i++) koy(14 - i, 8, g(i));
      for (let i = 0; i < 8; i++) koy(n - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) koy(8, n - 15 + i, g(i)); koy(8, n - 8, true); };
    bicim(0);
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = v << 12 | r; for (let i = 0; i < 18; i++) { const d = ((b >>> i) & 1) !== 0, a = n - 11 + i % 3, c = Math.floor(i / 3); koy(a, c, d); koy(c, a, d); } }
    let i = 0; for (let sag = n - 1; sag >= 1; sag -= 2) { if (sag === 6) sag = 5; for (let d = 0; d < n; d++) for (let j = 0; j < 2; j++) { const x = sag - j, y = ((sag + 1) & 2) === 0 ? n - 1 - d : d; if (!f[y][x] && i < son.length * 8) { m[y][x] = ((son[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0; i++; } } }
    const MS = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
    const maske = k => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!f[y][x] && MS[k](x, y) === 0) m[y][x] = !m[y][x]; };
    const ceza = () => { let c = 0, kr = 0; const al = [(a, b) => m[a][b], (a, b) => m[b][a]];
      for (const g of al) for (let a = 0; a < n; a++) { let r = 1, s = ""; for (let b = 0; b < n; b++) { s += g(a, b) ? "1" : "0"; if (b && g(a, b) === g(a, b - 1)) { r++; if (r === 5) c += 3; else if (r > 5) c++; } else r = 1; } for (let p = 0; (p = s.indexOf("1011101", p)) >= 0; p++) { if (s.substr(p + 7, 4) === "0000" || p >= 4 && s.substr(p - 4, 4) === "0000") c += 40; } }
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (m[y][x]) kr++; if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) c += 3; }
      return c + Math.floor(Math.abs(kr * 20 - n * n * 10) / (n * n)) * 10; };
    let en = 0, enC = Infinity; for (let k = 0; k < 8; k++) { maske(k); bicim(k); const c = ceza(); if (c < enC) { enC = c; en = k; } maske(k); }
    maske(en); bicim(en); return { n, kare: m, surum: v, duzey: e };
  }
  return { yap };
})();
