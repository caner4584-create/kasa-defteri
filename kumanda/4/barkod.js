"use strict";
/* Çizgili barkod okuyucu (WebView'de BarcodeDetector yok): EAN-13, EAN-8, UPC-A, Code 128, Code 39, ITF-14.
   Gri görüntüden satırlar alınır, siyah beyaz geçişler ölçülür, kalıplara uydurulur. Karekodu jsQR okur. */
const BK = (() => {
  const L = ["3211", "2221", "2122", "1411", "1132", "1231", "1114", "1312", "1213", "3112"].map(s => s.split("").map(Number)), G = L.map(x => x.slice().reverse());
  const ILK = ["000000", "001011", "001101", "001110", "010011", "011001", "011100", "010101", "010110", "011010"];
  const C128 = ("212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232").match(/.{6}/g).map(s => s.split("").map(Number));
  const H39 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%*", K39 = [0x034, 0x121, 0x061, 0x160, 0x031, 0x130, 0x070, 0x025, 0x124, 0x064, 0x109, 0x049, 0x148, 0x019, 0x118, 0x058, 0x00D, 0x10C, 0x04C, 0x01C, 0x103, 0x043, 0x142, 0x013, 0x112, 0x052, 0x007, 0x106, 0x046, 0x016, 0x181, 0x0C1, 0x1C0, 0x091, 0x190, 0x0D0, 0x085, 0x184, 0x0C4, 0x0A8, 0x0A2, 0x08A, 0x02A, 0x094];
  const kontrol = m => { let t = 0; for (let i = m.length - 2, k = 3; i >= 0; i--, k = 4 - k) t += Number(m[i]) * k; return (10 - t % 10) % 10 === Number(m[m.length - 1]); };

  /** Bir satırın geçiş aralıkları; ilki beyazdır. Eşik yereldir (gölge, parlama), geçiş yeri ara değerle bulunur. */
  function araliklar(s) {
    const n = s.length, w = Math.max(12, n >> 5), mn = new Float32Array(n), mx = new Float32Array(n), kz = [], kx = [];
    for (let i = 0, a = 0, b = 0, j = 0; i < n; i++) {                                 // kayan en küçük ve en büyük
      for (; j < n && j <= i + w; j++) { while (kz.length > a && s[kz[kz.length - 1]] >= s[j]) kz.pop(); kz.push(j); while (kx.length > b && s[kx[kx.length - 1]] <= s[j]) kx.pop(); kx.push(j); }
      while (kz[a] < i - w) a++; while (kx[b] < i - w) b++; mn[i] = s[kz[a]]; mx[i] = s[kx[b]];
    }
    const r = []; let siyah = false, son = 0, ef = 0;
    for (let i = 0; i < n; i++) {
      const f = mx[i] - mn[i], e = (mx[i] + mn[i]) / 2, d = f < 24 ? 1 : s[i] - e, y = d < 0;
      if (y !== siyah) { const x = i ? i - 1 + (Math.abs(ef) + Math.abs(d) > 0 ? Math.abs(ef) / (Math.abs(ef) + Math.abs(d)) : .5) : 0; r.push(x - son); son = x; siyah = y; }
      ef = d;
    }
    r.push(n - son); return r;
  }
  /** r[i…]'den başlayan aralıkların kalıba uzaklığı (modül cinsinden, en kötü çizgi sınırlı). */
  function uzak(r, i, k, mod) { let t = 0, p = 0; for (let j = 0; j < k.length; j++) { t += r[i + j]; p += k[j]; } const b = t / p; if (mod && (b < mod * .7 || b > mod * 1.4)) return 9; let u = 0; for (let j = 0; j < k.length; j++) { const f = Math.abs(r[i + j] / b - k[j]); if (f > .8) return 9; u += f; } return u / p; }
  function enYakin(r, i, l, mod) { let e = .22, y = -1; for (let j = 0; j < l.length; j++) { const u = uzak(r, i, l[j], mod); if (u < e) { e = u; y = j; } } return y; }

  function ean(r) {
    for (let i = 1; i + 42 < r.length; i += 2) {
      const mod = (r[i] + r[i + 1] + r[i + 2]) / 3; if (r[i - 1] < mod * 4 || uzak(r, i, [1, 1, 1]) > .3) continue;
      for (const n of [6, 4]) {
        const boy = 3 + n * 4 + 5 + n * 4 + 3; if (i + boy > r.length - 1 + 1 || r[i + boy] == null || r[i + boy] < mod * 4) continue;
        let j = i + 3, m = "", kal = "", iyi = true;
        for (let k = 0; k < n && iyi; k++, j += 4) { const a = enYakin(r, j, n === 6 ? L.concat(G) : L, mod); if (a < 0) iyi = false; else { m += a % 10; kal += a > 9 ? 1 : 0; } }
        if (!iyi || uzak(r, j, [1, 1, 1, 1, 1], mod) > .3) continue; j += 5;
        for (let k = 0; k < n && iyi; k++, j += 4) { const a = enYakin(r, j, L, mod); if (a < 0) iyi = false; else m += a; }
        if (!iyi || uzak(r, j, [1, 1, 1], mod) > .4) continue;
        if (n === 6) { const b = ILK.indexOf(kal); if (b < 0) continue; m = b + m; }
        if (kontrol(m)) return n === 4 ? { m, f: "ean_8" } : m[0] === "0" ? { m: m.slice(1), f: "upc_a" } : { m, f: "ean_13" };
      }
    }
    return null;
  }
  function c128(r) {
    for (let i = 1; i + 24 < r.length; i += 2) {
      let t = 0; for (let j = 0; j < 6; j++) t += r[i + j]; const mod = t / 11; if (r[i - 1] < mod * 5) continue;
      const b = [103, 104, 105].map(x => [x, uzak(r, i, C128[x])]).sort((a, c) => a[1] - c[1])[0]; if (b[1] > .2) continue;
      const kod = [b[0]]; let j = i + 6, bitti = false;
      while (j + 6 < r.length) { if (uzak(r, j, [2, 3, 3, 1, 1, 1, 2], mod) < .2) { bitti = r[j + 7] == null || r[j + 7] > mod * 5; break; } const a = enYakin(r, j, C128.slice(0, 103), mod); if (a < 0 && uzak(r, j, C128[103], mod) > 1) { let k = -1; for (let x = 0; x < 3; x++) if (uzak(r, j, C128[103 + x], mod) < .2) k = 103 + x; if (k < 0) break; } if (a < 0) break; kod.push(a); j += 6; }
      if (!bitti || kod.length < 3) continue;
      const son = kod.pop(); let top = kod[0]; for (let k = 1; k < kod.length; k++) top += kod[k] * k; if (top % 103 !== son) continue;
      let tak = "ABC"[kod[0] - 103], m = "", tek = "";
      for (let k = 1; k < kod.length; k++) {
        const x = kod[k], s = tek || tak; tek = "";
        if (s === "C") { if (x < 100) m += (x < 10 ? "0" : "") + x; else if (x === 100) tak = "B"; else if (x === 101) tak = "A"; continue; }
        if (x < 96) { m += s === "A" && x >= 64 ? String.fromCharCode(x - 64) : String.fromCharCode(x + 32); continue; }
        if (x === 98) tek = s === "A" ? "B" : "A"; else if (x === 99) tak = "C"; else if (x === 100 && s === "A") tak = "B"; else if (x === 101 && s === "B") tak = "A";
      }
      if (m) return { m, f: "code_128" };
    }
    return null;
  }
  function k39(r, i) { const d = []; for (let j = 0; j < 9; j++) d.push(r[i + j]); const s = d.slice().sort((a, b) => a - b), dar = s[2], gen = s[7]; if (gen < dar * 1.6 || s[8] > gen * 1.7 || s[6] < (dar + gen) / 2 || s[5] > (dar + gen) / 2) return ""; let b = 0; for (let j = 0; j < 9; j++) if (d[j] > (dar + gen) / 2) b |= 1 << 8 - j; const y = K39.indexOf(b); return y < 0 ? "" : H39[y]; }
  function c39(r) {
    for (let i = 1; i + 28 < r.length; i += 2) {
      if (k39(r, i) !== "*") continue; let t = 0; for (let j = 0; j < 9; j++) t += r[i + j]; if (r[i - 1] < t / 4) continue;
      let m = "", j = i + 10; for (; j + 8 < r.length; j += 10) { const h = k39(r, j); if (!h) { m = ""; break; } if (h === "*") { return m.length >= 3 && (r[j + 9] == null || r[j + 9] > t / 4) ? { m, f: "code_39" } : null; } m += h; }
    }
    return null;
  }
  function itf(r) {
    const N = ["00110", "10001", "01001", "11000", "00101", "10100", "01100", "00011", "10010", "01010"];
    for (let i = 1; i + 4 + 70 + 3 < r.length + 1; i += 2) {
      const mod = (r[i] + r[i + 1] + r[i + 2] + r[i + 3]) / 4; if (r[i - 1] < mod * 5 || uzak(r, i, [1, 1, 1, 1]) > .35) continue; let m = "", j = i + 4, iyi = true;
      for (let k = 0; k < 7 && iyi; k++, j += 10) for (let y = 0; y < 2; y++) { const d = [0, 2, 4, 6, 8].map(x => r[j + x + y]), s = d.slice().sort((a, b) => a - b), e = (s[2] + s[3]) / 2; if (s[3] < s[2] * 1.4) { iyi = false; break; } const a = N.indexOf(d.map(x => x > e ? 1 : 0).join("")); if (a < 0) { iyi = false; break; } m += a; }
      if (iyi && m.length === 14 && kontrol(m) && r[j] > mod * 1.5 && (r[j + 3] == null || r[j + 3] > mod * 5)) return { m, f: "itf" };
    }
    return null;
  }
  /** Aralık dizisi, düz ve ters yönde. */
  function coz(r) {
    if (r.length < 25) return null; const t = r.slice(); if (t.length % 2 === 0) t.push(0); t.reverse();          // ters dizi de beyazla başlar
    for (const x of [r, t]) { const y = ean(x) || c128(x) || itf(x) || c39(x); if (y) return y; } return null;
  }
  /** g: gri baytlar (g × y). Ortadan dışa doğru yatay, sonra dikey satırlar. Üç satırın ortalaması gürültüyü azaltır. */
  function oku(g, w, h, satir) {
    const n = satir || 11;
    for (const dik of [false, true]) {
      const boy = dik ? h : w, en = dik ? w : h, s = new Float32Array(boy);
      for (let i = 0; i < n; i++) {
        const k = Math.round(en / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * en * .42 / Math.ceil(n / 2)); if (k < 1 || k > en - 2) continue;
        for (let j = 0; j < boy; j++) s[j] = dik ? (g[j * w + k - 1] + g[j * w + k] + g[j * w + k + 1]) / 3 : (g[(k - 1) * w + j] + g[k * w + j] + g[(k + 1) * w + j]) / 3;
        const y = coz(araliklar(s)); if (y) return y;
      }
    }
    return null;
  }
  return { oku, coz, araliklar, kontrol, L, G, ILK, C128, K39, H39 };
})();
if (typeof module !== "undefined") module.exports = BK;
