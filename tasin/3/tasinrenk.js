"use strict";
/* Tatlı Anahtar'daki ortak ana rengi okunur biçimde uygular. Öbür uygulamalara da bu dosya girer.
   tasinRenk("#C2185B", koyuMu) → {ana, anay}: zemine göre koyulaştırılır ya da açılır, üstündeki yazı siyah ya da beyaz seçilir. */
const tsKirmizi = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const tsIsik = r => { const [a, b, c] = r.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * a + .7152 * b + .0722 * c; };
const tsFark = (a, b) => { const x = tsIsik(a), y = tsIsik(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const tsOnalti = r => "#" + r.map(x => ("0" + Math.round(x).toString(16)).slice(-2)).join("").toUpperCase();
function tasinRenk(hex, koyu) {
  if (typeof hex !== "string" || !/^#[0-9a-f]{6}$/i.test(hex)) return null;
  const zemin = koyu ? [[13, 16, 21], [40, 46, 54]] : [[255, 255, 255], [233, 236, 238]], uc = koyu ? 255 : 0; let r = tsKirmizi(hex);
  for (let i = 0; i < 60 && zemin.some(z => tsFark(r, z) < 4.5); i++) r = r.map(x => x + (uc - x) * .06);
  const beyaz = [255, 255, 255], kara = [20, 20, 24]; return { ana: tsOnalti(r), anay: tsFark(r, beyaz) >= tsFark(r, kara) ? "#FFFFFF" : "#141418" };
}
/** esle: rengin yazılacağı CSS adları; verilmezse ortak kitin --ana ve --anay'ı. Renk boşsa uygulamanın kendi rengi geri gelir. */
function tasinRenkUygula(hex, koyu, esle) {
  const e = esle || { ana: ["--ana"], anay: ["--anay"] }, r = tasinRenk(hex, koyu), s = document.documentElement.style;
  for (const a in e) for (const ad of e[a]) if (r) s.setProperty(ad, r[a]); else s.removeProperty(ad);
}
if (typeof module !== "undefined") module.exports = { tasinRenk, tsFark, tsKirmizi };
