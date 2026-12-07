"use strict";
/* Tatlı Tarayıcı — görsel işleme. Hepsi telefonda, canvas üzerinde: kenar bulma, perspektif düzeltme, filtreler. */

const resimYukle = src => new Promise((ok, hata) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => hata(new Error("görsel açılamadı")); i.src = src; });

function tuval(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

/** Görseli en uzun kenarı enCok olacak şekilde tuvale çizer. */
function tuvaleCiz(img, enCok) {
  const k = Math.min(1, enCok / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
  const c = tuval((img.naturalWidth || img.width) * k, (img.naturalHeight || img.height) * k);
  const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

/** Otsu eşiği: gri değer histogramını iki sınıfa en iyi ayıran değer. */
function otsu(g) {
  const h = new Array(256).fill(0); for (const v of g) h[v]++;
  const n = g.length; let top = 0; for (let i = 0; i < 256; i++) top += i * h[i];
  let wB = 0, sB = 0, enIyi = 0, esik = 127;
  for (let t = 0; t < 256; t++) {
    wB += h[t]; if (!wB) continue; const wF = n - wB; if (!wF) break;
    sB += t * h[t]; const mB = sB / wB, mF = (top - sB) / wF, ara = wB * wF * (mB - mF) * (mB - mF);
    if (ara > enIyi) { enIyi = ara; esik = t; }
  }
  return esik;
}

/**
 * Belgenin dört köşesi [[x,y] sol-üst, sağ-üst, sağ-alt, sol-alt] (tuval koordinatında).
 * Yöntem: küçültülmüş gri görüntüde Otsu ile açık renkli bölgeler, en büyük bağlı bölge (kâğıt),
 * köşeleri x+y ve x−y'nin uç değerleri. Kâğıt bulunamazsa kenarlardan %4 içeride bir dikdörtgen döner.
 */
function kenarBul(c, bulamazsaBos) {
  const W = c.width, H = c.height, varsay = bulamazsaBos ? null : [[W * .04, H * .04], [W * .96, H * .04], [W * .96, H * .96], [W * .04, H * .96]];
  const k = Math.min(1, 360 / Math.max(W, H)), w = Math.max(8, Math.round(W * k)), h = Math.max(8, Math.round(H * k));
  const t = tuval(w, h), x = t.getContext("2d"); x.drawImage(c, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = (d[i * 4] * 299 + d[i * 4 + 1] * 587 + d[i * 4 + 2] * 114) / 1000;
  // hafif bulanıklaştırma (3x3 kutu, iki kez): gürültü ve yazılar kâğıdı parçalamasın
  const bul = a => { const b = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) { let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, x2 = xx + dx; if (yy >= 0 && yy < h && x2 >= 0 && x2 < w) { s += a[yy * w + x2]; n++; } } b[y * w + xx] = s / n; } return b; };
  const gb = bul(bul(g)), es = otsu(gb);
  // en büyük açık renkli bağlı bölge
  const etiket = new Int32Array(w * h).fill(-1), kuyruk = new Int32Array(w * h);
  let enBuyuk = null;
  for (let s = 0; s < w * h; s++) {
    if (gb[s] <= es || etiket[s] >= 0) continue;
    let bas = 0, son = 0; kuyruk[son++] = s; etiket[s] = s;
    let alan = 0, ucS = 0, ucX = 0, minT = 1e9, maxT = -1e9, minF = 1e9, maxF = -1e9, kTL = 0, kBR = 0, kTR = 0, kBL = 0;
    while (bas < son) {
      const p = kuyruk[bas++], py = (p / w) | 0, px = p - py * w; alan++;
      if (px === 0 || py === 0 || px === w - 1 || py === h - 1) ucS++;
      const tt = px + py, ff = px - py;
      if (tt < minT) { minT = tt; kTL = p; } if (tt > maxT) { maxT = tt; kBR = p; } if (ff > maxF) { maxF = ff; kTR = p; } if (ff < minF) { minF = ff; kBL = p; }
      const kom = [px > 0 ? p - 1 : -1, px < w - 1 ? p + 1 : -1, py > 0 ? p - w : -1, py < h - 1 ? p + w : -1];
      for (const q of kom) if (q >= 0 && etiket[q] < 0 && gb[q] > es) { etiket[q] = s; kuyruk[son++] = q; }
    }
    if (!enBuyuk || alan > enBuyuk.alan) enBuyuk = {alan, ucS, k: [kTL, kTR, kBR, kBL]};
    ucX++;
  }
  if (!enBuyuk) return varsay;
  const oran = enBuyuk.alan / (w * h), cevre = 2 * (w + h);
  // çok küçük, neredeyse bütün resim ya da kenarların çoğuna yapışık bölge: kâğıt değil, arka plan
  if (oran < .12 || oran > .97 || enBuyuk.ucS > cevre * .55) return varsay;
  return enBuyuk.k.map(p => { const py = (p / w) | 0, px = p - py * w; return [Math.min(W, Math.max(0, (px + .5) / k)), Math.min(H, Math.max(0, (py + .5) / k))]; });
}

/** 8 bilinmeyenli denklem: hedef dikdörtgenden kaynak dörtgene homografi (Gauss eleme). */
function homografi(kaynak, hedef) {
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = hedef[i], [u, v] = kaynak[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  for (let c = 0; c < 8; c++) {
    let m = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
    [A[c], A[m]] = [A[m], A[c]]; [b[c], b[m]] = [b[m], b[c]];
    if (Math.abs(A[c][c]) < 1e-12) return null;
    for (let r = 0; r < 8; r++) { if (r === c) continue; const f = A[r][c] / A[c][c]; if (!f) continue; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
  }
  return b.map((v, i) => v / A[i][i]);
}

const uzaklik = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Dört köşeyi düz bir sayfaya açar (bilinear örnekleme). Çıktı en uzun kenarı enCok piksel. */
function duzelt(c, kose, enCok) {
  enCok = enCok || 2200;
  let W = Math.max(uzaklik(kose[0], kose[1]), uzaklik(kose[3], kose[2])), H = Math.max(uzaklik(kose[0], kose[3]), uzaklik(kose[1], kose[2]));
  const k = Math.min(1, enCok / Math.max(W, H)); W = Math.max(8, Math.round(W * k)); H = Math.max(8, Math.round(H * k));
  const hm = homografi(kose, [[0, 0], [W, 0], [W, H], [0, H]]);
  const sw = c.width, sh = c.height, src = c.getContext("2d").getImageData(0, 0, sw, sh).data;
  const out = tuval(W, H), ox = out.getContext("2d"), od = ox.createImageData(W, H), d = od.data;
  if (!hm) { ox.drawImage(c, 0, 0, W, H); return out; }
  const [a, bb, cc, dd, e, f, g, hh] = hm;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const z = g * x + hh * y + 1, u = (a * x + bb * y + cc) / z, v = (dd * x + e * y + f) / z;
    const x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0, o = (y * W + x) * 4;
    if (x0 < 0 || y0 < 0 || x0 >= sw - 1 || y0 >= sh - 1) { const xi = Math.min(sw - 1, Math.max(0, Math.round(u))), yi = Math.min(sh - 1, Math.max(0, Math.round(v))), s = (yi * sw + xi) * 4; d[o] = src[s]; d[o + 1] = src[s + 1]; d[o + 2] = src[s + 2]; d[o + 3] = 255; continue; }
    const s00 = (y0 * sw + x0) * 4, s10 = s00 + 4, s01 = s00 + sw * 4, s11 = s01 + 4;
    for (let ch = 0; ch < 3; ch++) d[o + ch] = (src[s00 + ch] * (1 - fx) + src[s10 + ch] * fx) * (1 - fy) + (src[s01 + ch] * (1 - fx) + src[s11 + ch] * fx) * fy;
    d[o + 3] = 255;
  }
  ox.putImageData(od, 0, 0);
  return out;
}

/** 90° saat yönünde döndürür. */
function dondur(c) { const o = tuval(c.height, c.width), x = o.getContext("2d"); x.translate(o.width, 0); x.rotate(Math.PI / 2); x.drawImage(c, 0, 0); return o; }

/** Kâğıdın ışığını (gölge, sararma) tahmin eder: küçültüp büyütülmüş, yazıları silinmiş arka plan. */
function arkaPlan(c) {
  const w = Math.max(4, Math.round(c.width / 24)), h = Math.max(4, Math.round(c.height / 24));
  const t = tuval(w, h), x = t.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, w, h);
  // yazıları silmek için her pikselde 5x5 komşuluğun en açığı (yazı koyu, kâğıt açık)
  const d = x.getImageData(0, 0, w, h), s = d.data, o = new Uint8ClampedArray(s.length);
  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) for (let ch = 0; ch < 3; ch++) {
    let m = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const yy = Math.min(h - 1, Math.max(0, y + dy)), x2 = Math.min(w - 1, Math.max(0, xx + dx)); m = Math.max(m, s[(yy * w + x2) * 4 + ch]); }
    o[(y * w + xx) * 4 + ch] = m;
  }
  for (let i = 3; i < o.length; i += 4) o[i] = 255;
  x.putImageData(new ImageData(o, w, h), 0, 0);
  const b = tuval(c.width, c.height), bx = b.getContext("2d"); bx.imageSmoothingQuality = "high"; bx.drawImage(t, 0, 0, b.width, b.height);
  return bx.getImageData(0, 0, b.width, b.height).data;
}

const FILTRELER = [["belge", "Belge"], ["canli", "Canlı renk"], ["gri", "Gri"], ["sb", "Siyah-beyaz"], ["orijinal", "Orijinal"]];

/** Fotoğraf gibi sayfalar için: her kanalda en koyu/en açık %1'i uca çeker, renkleri biraz canlandırır. */
function canli(c) {
  const o = tuval(c.width, c.height), x = o.getContext("2d"); x.drawImage(c, 0, 0);
  const im = x.getImageData(0, 0, o.width, o.height), d = im.data, n = d.length / 4, alt = [], ust = [];
  for (let ch = 0; ch < 3; ch++) {
    const h = new Uint32Array(256); for (let i = ch; i < d.length; i += 4) h[d[i]]++;
    let t = 0, a = 0; while (a < 255 && (t += h[a]) < n * .01) a++;
    t = 0; let u = 255; while (u > 0 && (t += h[u]) < n * .01) u--;
    alt.push(a); ust.push(Math.max(a + 1, u));
  }
  for (let i = 0; i < d.length; i += 4) {
    const r = (d[i] - alt[0]) * 255 / (ust[0] - alt[0]), g = (d[i + 1] - alt[1]) * 255 / (ust[1] - alt[1]), b = (d[i + 2] - alt[2]) * 255 / (ust[2] - alt[2]);
    const gr = r * .299 + g * .587 + b * .114;
    d[i] = gr + (r - gr) * 1.25; d[i + 1] = gr + (g - gr) * 1.25; d[i + 2] = gr + (b - gr) * 1.25;
  }
  x.putImageData(im, 0, 0);
  return o;
}

/** Parlaklık ve kontrast (-50..50). İkisi de 0 ise aynı tuval döner. */
function ayarla(c, parlak, kontrast) {
  if (!parlak && !kontrast) return c;
  const o = tuval(c.width, c.height), x = o.getContext("2d"); x.drawImage(c, 0, 0);
  const im = x.getImageData(0, 0, o.width, o.height), d = im.data, k = Math.pow((100 + kontrast * 1.4) / 100, 2), p = parlak * 2.2;
  const t = new Uint8ClampedArray(256); for (let v = 0; v < 256; v++) t[v] = (v - 128) * k + 128 + p;
  for (let i = 0; i < d.length; i += 4) { d[i] = t[d[i]]; d[i + 1] = t[d[i + 1]]; d[i + 2] = t[d[i + 2]]; }
  x.putImageData(im, 0, 0);
  return o;
}

/** Kimlik kartının iki yüzü tek A4 sayfada, gerçek boyutunda (85,6 × 54 mm), alt alta. */
function kimlikBirlestir(on, arka) {
  const W = 1654, H = 2339, o = tuval(W, H), x = o.getContext("2d"), kg = Math.round(W * 85.6 / 210), kh = Math.round(W * 54 / 210);
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = "high";
  [on, arka].forEach((c, j) => {
    if (!c) return;
    const yatay = c.width >= c.height, bw = yatay ? kg : kh, bh = yatay ? kh : kg, k = Math.min(bw / c.width, bh / c.height);
    const w = c.width * k, h = c.height * k, y0 = H * .1 + j * (kh + H * .08);
    x.drawImage(c, (W - w) / 2, y0 + (bh - h) / 2, w, h);
  });
  return o;
}

/** Kitap gibi iki sayfalık görüntüyü ortadan ikiye böler: [sol, sağ]. */
function ikiyeBol(c) {
  const y = Math.round(c.width / 2);
  return [[0, y], [y, c.width - y]].map(([x0, w]) => { const t = tuval(w, c.height); t.getContext("2d").drawImage(c, x0, 0, w, c.height, 0, 0, w, c.height); return t; });
}

/** İmzaları sayfaya basar. imzalar: [{x, y, g}] sayfaya göre oran (sol-üst köşe, genişlik). */
async function imzaBas(c, imzalar, imzaUrl) {
  if (!imzalar || !imzalar.length || !imzaUrl) return c;
  const im = await resimYukle(imzaUrl), o = tuval(c.width, c.height), x = o.getContext("2d");
  x.drawImage(c, 0, 0);
  for (const z of imzalar) { const w = z.g * c.width, h = w * im.height / im.width; x.drawImage(im, z.x * c.width, z.y * c.height, w, h); }
  return o;
}

/** Çizilmiş imzayı kırpar (boş kenarları atar), saydam PNG data URL. */
function imzaKirp(c) {
  const x = c.getContext("2d"), d = x.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let xx = 0; xx < c.width; xx++) if (d[(y * c.width + xx) * 4 + 3] > 20) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return "";
  const p = 6, w = x1 - x0 + 1 + 2 * p, h = y1 - y0 + 1 + 2 * p, t = tuval(w, h);
  t.getContext("2d").drawImage(c, x0 - p, y0 - p, w, h, 0, 0, w, h);
  return t.toDataURL("image/png");
}

/** Filtre uygular: belge (renkli, kâğıt bembeyaz), canli (fotoğraf), gri, sb (net siyah-beyaz), orijinal. */
function filtrele(c, tur) {
  if (tur === "orijinal") return c;
  if (tur === "canli") return canli(c);
  const o = tuval(c.width, c.height), x = o.getContext("2d"); x.drawImage(c, 0, 0);
  const im = x.getImageData(0, 0, o.width, o.height), d = im.data, bg = arkaPlan(c);
  const egri = v => { v = Math.min(255, Math.max(0, v)); return v > 225 ? 255 : v < 20 ? 0 : (v - 20) * 255 / 205; };
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / Math.max(1, bg[i]) * 248, g = d[i + 1] / Math.max(1, bg[i + 1]) * 248, b = d[i + 2] / Math.max(1, bg[i + 2]) * 248;
    if (tur === "belge") { d[i] = egri(r); d[i + 1] = egri(g); d[i + 2] = egri(b); continue; }
    const gr = egri(r * .299 + g * .587 + b * .114);
    const v = tur === "sb" ? (gr < 150 ? 0 : gr > 200 ? 255 : (gr - 150) * 255 / 50) : gr;
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  x.putImageData(im, 0, 0);
  return o;
}

/** Tuvali JPEG data URL'ye çevirir (en uzun kenarı enCok). */
function jpeg(c, enCok, kalite) {
  const k = Math.min(1, (enCok || 99999) / Math.max(c.width, c.height));
  if (k >= 1) return c.toDataURL("image/jpeg", kalite || .88);
  const t = tuval(c.width * k, c.height * k), x = t.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, t.width, t.height);
  return t.toDataURL("image/jpeg", kalite || .8);
}
