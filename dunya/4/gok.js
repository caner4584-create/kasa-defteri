"use strict";
/* Gökyüzü hesapları: güneşin yeri, uzay istasyonunun yörüngesi ve üstünden geçişleri. İnternet yalnız yörünge bilgisini almak için gerekir. */
const RAD = Math.PI / 180, YER = 6378.137, MU = 398600.8, J2 = 0.001082616, YAS = 1 / 298.26;
const birim = (la, lo) => { const c = Math.cos(la * RAD); return [c * Math.sin(lo * RAD), Math.sin(la * RAD), c * Math.cos(lo * RAD)]; };
const araKm = (a, b, c, d) => { const x = birim(a, b), y = birim(c, d); return 6371 * Math.acos(Math.max(-1, Math.min(1, x[0] * y[0] + x[1] * y[1] + x[2] * y[2]))); };
/** a'dan b'ye yön (derece, kuzey 0, saat yönünde). */
const yonu = (a, b, c, d) => { const f = (d - b) * RAD; return (Math.atan2(Math.sin(f) * Math.cos(c * RAD), Math.cos(a * RAD) * Math.sin(c * RAD) - Math.sin(a * RAD) * Math.cos(c * RAD) * Math.cos(f)) / RAD + 360) % 360; };
const YONLER = ["kuzey", "kuzeydoğu", "doğu", "güneydoğu", "güney", "güneybatı", "batı", "kuzeybatı"], yonAd = y => YONLER[Math.round(((y % 360) + 360) % 360 / 45) % 8];
const boy180 = l => ((l + 540) % 360 + 360) % 360 - 180;
/** Greenwich yıldız açısı (radyan). */
const gmst = ms => { const d = ms / 864e5 + 2440587.5 - 2451545; return ((280.46061837 + 360.98564736629 * d) % 360 + 360) % 360 * RAD; };
/** Güneş: gök yönü (birim, eylemsiz) ve tam tepesinde olduğu yer. */
function gunes(ms) {
  const n = ms / 864e5 + 2440587.5 - 2451545, g = (357.528 + .9856003 * n) * RAD, l = (280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD, e = (23.439 - 4e-7 * n) * RAD, y = [Math.cos(l), Math.cos(e) * Math.sin(l), Math.sin(e) * Math.sin(l)];
  return { y, la: Math.asin(y[2]) / RAD, lo: boy180((Math.atan2(y[1], y[0]) - gmst(ms)) / RAD) };
}
/** Güneşin ufuktan yüksekliği (derece). */
const gunesYuk = (ms, la, lo) => { const g = gunes(ms), a = birim(la, lo), b = birim(g.la, g.lo); return Math.asin(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / RAD; };

/** İki satırlık yörünge bilgisi → hesap öğeleri. */
function yorunge(a, b) {
  const y = Number(a.slice(18, 20)), g = Number(a.slice(20, 32)), n = Number(b.slice(52, 63)) * 2 * Math.PI / 86400, i = Number(b.slice(8, 16)) * RAD, e = Number("0." + b.slice(26, 33).trim()); if (!(n > 0) || !(g > 0)) return null;
  const yy = Math.pow(MU / (n * n), 1 / 3), p = yy * (1 - e * e), k = 1.5 * J2 * YER * YER / (p * p) * n, dn = 1.5 * J2 * YER * YER / (yy * yy) * (1.5 * Math.cos(i) ** 2 - .5) / Math.pow(1 - e * e, 1.5) * 1, eks = yy * (1 - dn / 3);
  return { z: Date.UTC(2000 + y, 0, 1) + (g - 1) * 864e5, i, e, n, a: eks, ndot: Number(a.slice(33, 43)) * 2 * Math.PI / 86400 / 86400, O: Number(b.slice(17, 25)) * RAD, w: Number(b.slice(34, 42)) * RAD, M: Number(b.slice(43, 51)) * RAD, dO: -k * Math.cos(i), dw: k * (2 - 2.5 * Math.sin(i) ** 2) };
}
/** ms anında yer merkezli eylemsiz konum (km). */
function yorKonum(o, ms) {
  const t = (ms - o.z) / 1000, M = o.M + o.n * t + o.ndot * t * t, O = o.O + o.dO * t, w = o.w + o.dw * t; let E = M; for (let k = 0; k < 5; k++) E = M + o.e * Math.sin(E);
  const v = Math.atan2(Math.sqrt(1 - o.e * o.e) * Math.sin(E), Math.cos(E) - o.e), a = o.a * (1 - 2 / 3 * o.ndot / o.n * t) ; let r = a * (1 - o.e * Math.cos(E)), u = v + w;
  r += .5 * J2 * YER * YER / a * (.5 * Math.sin(o.i) ** 2 * Math.cos(2 * u));                                                   // yerin basıklığından gelen kısa dalga
  const cu = Math.cos(u), su = Math.sin(u), cO = Math.cos(O), sO = Math.sin(O), ci = Math.cos(o.i), si = Math.sin(o.i); return [r * (cO * cu - sO * su * ci), r * (sO * cu + cO * su * ci), r * su * si];
}
/** Altındaki yer: {la, lo, h}. */
function altNokta(k, ms) { const lo = boy180((Math.atan2(k[1], k[0]) - gmst(ms)) / RAD), p = Math.hypot(k[0], k[1]), e2 = YAS * (2 - YAS); let la = Math.atan2(k[2], p), c = 1; for (let i = 0; i < 5; i++) { c = 1 / Math.sqrt(1 - e2 * Math.sin(la) ** 2); la = Math.atan2(k[2] + YER * c * e2 * Math.sin(la), p); } return { la: la / RAD, lo, h: p / Math.cos(la) - YER * c }; }
/** Gözlemciden bakış: {yuk, yon, km}. */
function bakis(k, ms, la, lo) {
  const t = gmst(ms) + lo * RAD, f = la * RAD, e2 = YAS * (2 - YAS), c = YER / Math.sqrt(1 - e2 * Math.sin(f) ** 2), x = k[0] - c * Math.cos(f) * Math.cos(t), y = k[1] - c * Math.cos(f) * Math.sin(t), z = k[2] - c * (1 - e2) * Math.sin(f);
  const g = Math.sin(f) * Math.cos(t) * x + Math.sin(f) * Math.sin(t) * y - Math.cos(f) * z, d = -Math.sin(t) * x + Math.cos(t) * y, u = Math.cos(f) * Math.cos(t) * x + Math.cos(f) * Math.sin(t) * y + Math.sin(f) * z, r = Math.hypot(x, y, z);
  return { yuk: Math.asin(u / r) / RAD, yon: (Math.atan2(d, -g) / RAD + 360) % 360, km: r };
}
/** Uydu güneş görüyor mu (dünyanın gölgesinde değil). */
function gunesli(k, ms) { const s = gunes(ms).y, n = k[0] * s[0] + k[1] * s[1] + k[2] * s[2]; return n > 0 || Math.hypot(k[0] - n * s[0], k[1] - n * s[1], k[2] - n * s[2]) > YER; }
/** Önümüzdeki günlerde gökyüzünde çıplak gözle görülebilen geçişler. */
function gecisler(o, la, lo, bas, gun) {
  const l = []; let g = null; const bit = bas + gun * 864e5;
  for (let t = bas; t < bit; t += 20000) {
    const k = yorKonum(o, t), b = bakis(k, t, la, lo);
    if (b.yuk < 10) { if (g) { l.push(g); g = null; } if (b.yuk < -25) t += 240000; continue; }
    if (gunesYuk(t, la, lo) > -5 || !gunesli(k, t)) { if (g) { l.push(g); g = null; } continue; }
    if (!g) g = { bas: t, basYon: b.yon, enYuk: b.yuk, enYon: b.yon, enZ: t }; if (b.yuk > g.enYuk) { g.enYuk = b.yuk; g.enYon = b.yon; g.enZ = t; } g.son = t; g.sonYon = b.yon;
  }
  return l.filter(x => x.enYuk >= 15 && x.son - x.bas >= 60000);
}
