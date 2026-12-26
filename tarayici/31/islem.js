"use strict";
/* Tatlı Tarayıcı — görsel işleme. Hepsi telefonda, canvas üzerinde: kenar bulma, perspektif düzeltme, filtreler. */

const resimYukle = src => new Promise((ok, hata) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => hata(new Error("görsel açılamadı")); i.src = src; });

function tuval(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

/**
 * Sayfa görsellerinin boyut sınırı: alana göre (~4,2 milyon piksel, en uzun kenar 4200). Böylece A4 ~1700×2400 olur,
 * uzun market fişi de ~900×4200 olur — eskiden en uzun kenar 2200'dü ve fiş 500 piksel genişliğe sıkışıp yazısı okunmuyordu.
 */
const SAYFA_MP = 4.2e6, SAYFA_UZUN = 4200;
const sinirK = (w, h) => Math.min(1, Math.sqrt(SAYFA_MP / Math.max(1, w * h)), SAYFA_UZUN / Math.max(w, h));
/** Görseli sayfa sınırıyla tuvale çizer. */
function sayfaTuvali(img) { const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height; return tuvaleCiz(img, Math.max(w, h) * sinirK(w, h)); }
/** Sayfa görselinin JPEG'i (sayfa sınırıyla). */
const sayfaJpeg = (c, kalite) => jpeg(c, Math.max(c.width, c.height) * sinirK(c.width, c.height), kalite || .85);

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
 * İki yöntem denenir: (1) parlaklık eşiği ile en büyük açık bölge (koyu zeminde çok iyi), (2) kenar çizgileri
 * (Hough): açık renkli, beyaz ya da gölgeli zeminde de kâğıdın dört kenarını bulur. Hangisinin çerçevesi
 * görüntüdeki gerçek kenarların üstüne daha iyi oturuyorsa o seçilir. Bulunamazsa bulamazsaBos ? null : %4 içeride dikdörtgen.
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
  const gb = bul(bul(g)), ken = kenarHaritasi(kapama(gb, w, h, 5), w, h);
  const adaylar = [otsuKenar(gb, w, h), ...cizgiKenar(ken, w, h)].filter(Boolean);
  // Yazı satırları da güçlü çizgi verir ve kâğıdın içinde küçük dörtgenler oluşturur. Bu yüzden kenarları iyi
  // desteklenen adaylar arasından en büyüğü seçilir (kâğıdın dış çerçevesi).
  const puan = adaylar.map(q => ({q, p: cercevePuani(q, ken, w, h), a: alanOrani(q, w, h)})).filter(o => o.p >= .62);
  if (!puan.length) return varsay;
  const en = puan.sort((p, q) => (q.a + q.p * .15) - (p.a + p.p * .15))[0].q;
  return en.map(([px, py]) => [Math.min(W, Math.max(0, px / k)), Math.min(H, Math.max(0, py / k))]);
}

/** Koyu ince ayrıntıları (yazıları) siler: önce en açık, sonra en koyu komşu (yarıçap r). Kâğıdın kenarı yerinde kalır. */
function kapama(a, w, h, r) {
  const gec = (k, yatay, enb) => { const o = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = enb ? 0 : 255;
      for (let d = -r; d <= r; d++) { const xx = yatay ? Math.min(w - 1, Math.max(0, x + d)) : x, yy = yatay ? y : Math.min(h - 1, Math.max(0, y + d)), q = k[yy * w + xx]; v = enb ? Math.max(v, q) : Math.min(v, q); }
      o[y * w + x] = v; } return o; };
  return gec(gec(gec(gec(a, true, true), false, true), true, false), false, false);
}

/** Sobel kenar gücü ve yönü; eşik: güçlü kenarların alt sınırı (görüntüye göre uyarlanır). */
function kenarHaritasi(gb, w, h) {
  const m = new Float32Array(w * h), a = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, p = j => gb[j];
    const gx = p(i - w + 1) + 2 * p(i + 1) + p(i + w + 1) - p(i - w - 1) - 2 * p(i - 1) - p(i + w - 1);
    const gy = p(i + w - 1) + 2 * p(i + w) + p(i + w + 1) - p(i - w - 1) - 2 * p(i - w) - p(i - w + 1);
    m[i] = Math.hypot(gx, gy); a[i] = Math.atan2(gy, gx);
  }
  // eşik: açık zeminde kâğıt kenarı zayıftır (yazılar çok daha güçlü); bu yüzden alçak ve sınırlı tutulur
  const s = Array.from(m).sort((p, q) => q - p), esik = Math.min(60, Math.max(14, s[Math.floor(w * h * .25)] || 14));
  return {m, a, esik};
}

const alanOrani = (q, w, h) => Math.abs(q.reduce((s, p, j) => { const r = q[(j + 1) % 4]; return s + p[0] * r[1] - r[0] * p[1]; }, 0)) / 2 / (w * h);

/** Çerçevenin dört kenarı boyunca güçlü kenar oranı (0..1); kötü şekilli dörtgenler 0. */
function cercevePuani(q, ken, w, h) {
  const alan = alanOrani(q, w, h);
  if (alan < .12 || alan > .985) return 0;
  // dışbükey mi
  let isaret = 0;
  for (let j = 0; j < 4; j++) { const [a, b, c] = [q[j], q[(j + 1) % 4], q[(j + 2) % 4]], z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (!z) return 0; if (isaret && Math.sign(z) !== isaret) return 0; isaret = Math.sign(z); }
  const kenarlar = [];
  for (let j = 0; j < 4; j++) {
    const [x0, y0] = q[j], [x1, y1] = q[(j + 1) % 4], n = 48; let var_ = 0, say = 0;
    for (let i = 2; i < n - 2; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      say++;
      if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) { var_ += .3; continue; }   // görüntü dışı: belirsiz, az puan
      let mx = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) mx = Math.max(mx, ken.m[(y + dy) * w + x + dx]);
      if (mx >= ken.esik) var_++;
    }
    kenarlar.push(say ? var_ / say : 0);
  }
  const ort = kenarlar.reduce((s, v) => s + v, 0) / 4, az = Math.min(...kenarlar);
  return ort * .55 + az * .45;
}

/** Yöntem 2: Hough çizgileri. Güçlü kenarlardan en belirgin çizgiler; iki paralel çift → dörtgen adayları. */
function cizgiKenar(ken, w, h) {
  const TA = 90, dT = Math.PI / TA, R = Math.ceil(Math.hypot(w, h)), RA = R * 2 + 1;
  const acc = new Float32Array(TA * RA), cs = [], sn = [];
  for (let t = 0; t < TA; t++) { cs.push(Math.cos(t * dT)); sn.push(Math.sin(t * dT)); }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x; if (ken.m[i] < ken.esik) continue;
    const m = Math.min(ken.m[i], ken.esik * 2);     // güçlü yazı kenarları uzun ama zayıf kâğıt kenarını bastırmasın
    // yalnızca kenar yönüne uyan açılar (±16°): hem hızlı hem gürültüye dayanıklı
    let t0 = Math.round(((ken.a[i] % Math.PI) + Math.PI) % Math.PI / dT);
    for (let dt = -8; dt <= 8; dt++) { const t = (t0 + dt + TA) % TA, r = Math.round(x * cs[t] + y * sn[t]) + R; acc[t * RA + r] += m; }
  }
  // tepe noktaları (yakın çizgiler bastırılır)
  const tepe = [], kopya = acc.slice();
  for (let n = 0; n < 22; n++) {
    let en = 0, ei = -1; for (let i = 0; i < kopya.length; i++) if (kopya[i] > en) { en = kopya[i]; ei = i; }
    if (ei < 0 || en <= 0) break;
    const t = Math.floor(ei / RA), r = ei % RA - R; tepe.push({t, r, g: en});
    for (let dt = -6; dt <= 6; dt++) for (let dr = -Math.round(R * .04); dr <= Math.round(R * .04); dr++) {
      let tt = t + dt, rr = r; if (tt < 0) { tt += TA; rr = -rr; } else if (tt >= TA) { tt -= TA; rr = -rr; }
      const j = tt * RA + rr + dr + R; if (j >= 0 && j < kopya.length) kopya[j] = 0;
    }
  }
  const acifark = (a, b) => { const d = Math.abs(a - b) % TA; return Math.min(d, TA - d); };
  const kes = (p, q) => { const a1 = cs[p.t], b1 = sn[p.t], a2 = cs[q.t], b2 = sn[q.t], D = a1 * b2 - a2 * b1; if (Math.abs(D) < 1e-6) return null; return [(p.r * b2 - q.r * b1) / D, (a1 * q.r - a2 * p.r) / D]; };
  const ciftler = [];
  for (let i = 0; i < tepe.length; i++) for (let j = i + 1; j < tepe.length; j++) {
    const p = tepe[i], q = tepe[j]; if (acifark(p.t, q.t) > 14) continue;
    const ayni = Math.abs(p.t - q.t) <= TA / 2 ? 1 : -1;      // açı 0/180 sınırını geçen çiftlerde r'nin işareti döner
    if (Math.abs(p.r - ayni * q.r) < Math.min(w, h) * .2) continue;
    ciftler.push([p, q]);
  }
  const adaylar = [];
  for (let i = 0; i < ciftler.length; i++) for (let j = i + 1; j < ciftler.length; j++) {
    const [a, b] = ciftler[i], [c, d] = ciftler[j]; if (acifark(a.t, c.t) < 40) continue;
    const n = [kes(a, c), kes(a, d), kes(b, c), kes(b, d)]; if (n.some(p => !p || p[0] < -w * .05 || p[1] < -h * .05 || p[0] > w * 1.05 || p[1] > h * 1.05)) continue;
    adaylar.push(siraliKose(n));
  }
  return adaylar;
}

/** Dört noktayı sol-üst, sağ-üst, sağ-alt, sol-alt sırasına koyar (merkez etrafında açıya göre). */
function siraliKose(n) {
  const mx = n.reduce((s, p) => s + p[0], 0) / 4, my = n.reduce((s, p) => s + p[1], 0) / 4;
  const l = n.slice().sort((p, q) => Math.atan2(p[1] - my, p[0] - mx) - Math.atan2(q[1] - my, q[0] - mx));   // -π..π: sol-üst başta değil
  let bas = 0, en = Infinity; l.forEach((p, j) => { if (p[0] + p[1] < en) { en = p[0] + p[1]; bas = j; } });
  return [0, 1, 2, 3].map(j => l[(bas + j) % 4]);
}

/**
 * Yöntem 1 (koyu zeminde güçlü) — küçük gri görüntüde köşeler ya da null. Belgenin dört köşesi [[x,y] sol-üst, sağ-üst, sağ-alt, sol-alt] (tuval koordinatında).
 * Yöntem: küçültülmüş gri görüntüde Otsu ile açık renkli bölgeler, en büyük bağlı bölge (kâğıt),
 * köşeleri x+y ve x−y'nin uç değerleri. Kâğıt bulunamazsa kenarlardan %4 içeride bir dikdörtgen döner.
 */
function otsuKenar(gb, w, h) {
  const varsay = null, es = otsu(gb);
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
  return enBuyuk.k.map(p => { const py = (p / w) | 0, px = p - py * w; return [px + .5, py + .5]; });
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

/**
 * Eğik çekilmiş kâğıdın GERÇEK en/boy oranı (Zhang & He, "Whiteboard scanning"): dörtgenin kenar uzunlukları perspektifte
 * kısalır; kameranın odak uzaklığı dörtgenin kendisinden bulunup oran düzeltilir. Fotoğrafın ortası kameranın
 * ekseni sayılır (gw, gh: fotoğrafın boyutu). Perspektif yoksa ya da köşeler tutarsızsa NaN döner.
 */
function gercekOran(kose, gw, gh) {
  const m = [kose[0], kose[1], kose[3], kose[2]].map(([x, y]) => [x - gw / 2, y - gh / 2, 1]), [m1, m2, m3, m4] = m;      // sol-üst, sağ-üst, sol-alt, sağ-alt
  const cap = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const p2 = nok(cap(m2, m4), m3), p3 = nok(cap(m3, m4), m2); if (!p2 || !p3) return NaN;
  const k2 = nok(cap(m1, m4), m3) / p2, k3 = nok(cap(m1, m4), m2) / p3;
  const n2 = [k2 * m2[0] - m1[0], k2 * m2[1] - m1[1], k2 - 1], n3 = [k3 * m3[0] - m1[0], k3 * m3[1] - m1[1], k3 - 1];
  const buyuk = Math.max(gw, gh); let f2 = -(n2[0] * n3[0] + n2[1] * n3[1]) / (n2[2] * n3[2]);
  // Yalnız bir yöne eğikse (telefon öne yatık: üst ve alt kenar paralel) odak dörtgenden bulunamaz: telefon kameralarının olağan odağı (uzun kenarın 0,8 katı) varsayılır.
  // Köşeler birkaç piksel kaymışsa bulunan odak saçma çıkabilir (telefonda olmayacak kadar kısa ya da uzun): o zaman da olağan odak kullanılır.
  if (Math.abs(n2[2]) < .012 || Math.abs(n3[2]) < .012 || !(f2 > buyuk * buyuk * .16) || f2 > buyuk * buyuk * 16) f2 = buyuk * buyuk * .64;
  const o = Math.sqrt((n2[0] * n2[0] + n2[1] * n2[1] + n2[2] * n2[2] * f2) / (n3[0] * n3[0] + n3[1] * n3[1] + n3[2] * n3[2] * f2));
  return Number.isFinite(o) && o > 0 ? o : NaN;
}

/** Dört köşeyi düz bir sayfaya açar (bilinear örnekleme). Çıktı en uzun kenarı enCok piksel. */
function duzelt(c, kose, enCok) {
  let W = Math.max(uzaklik(kose[0], kose[1]), uzaklik(kose[3], kose[2])), H = Math.max(uzaklik(kose[0], kose[3]), uzaklik(kose[1], kose[2]));
  // eğik çekimde sayfa basık çıkmasın: gerçek oran bulunabiliyorsa kısa kalan kenar uzatılır (ölçüden çok uzaksa güvenilmez)
  const oran = gercekOran(kose, c.width, c.height), duz = W / H;
  if (oran > 0 && oran / duz > .6 && oran / duz < 1.67 && Math.abs(oran / duz - 1) > .03) { if (oran > duz) W = H * oran; else H = W / oran; }
  const k = enCok ? Math.min(1, enCok / Math.max(W, H)) : sinirK(W, H); W = Math.max(8, Math.round(W * k)); H = Math.max(8, Math.round(H * k));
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

const FILTRELER = [["oto", "Otomatik"], ["belge", "Belge"], ["canli", "Canlı renk"], ["gri", "Gri"], ["sb", "Siyah-beyaz"], ["net", "Buruşuk fiş"], ["orijinal", "Orijinal"]];

/**
 * Buruşuk, katlanmış, gölgeli fişler için: her nokta kendi çevresinin ortalamasıyla karşılaştırılır (yerel eşik).
 * Kat izi ve gölge yavaş değişir, silinir; yazı çevresinden belirgin koyudur, kalır. Büyük koyu alanların (logo) içi de koyu kalır.
 */
function netYazi(c) {
  const w = c.width, h = c.height, o = tuval(w, h), x = o.getContext("2d"); x.drawImage(c, 0, 0);
  const im = x.getImageData(0, 0, w, h), d = im.data, g = new Uint8Array(w * h), W1 = w + 1, top = new Uint32Array(W1 * (h + 1));
  for (let i = 0; i < w * h; i++) g[i] = (d[i * 4] * 299 + d[i * 4 + 1] * 587 + d[i * 4 + 2] * 114) / 1000;
  for (let y = 0; y < h; y++) { let s = 0; for (let xx = 0; xx < w; xx++) { s += g[y * w + xx]; top[(y + 1) * W1 + xx + 1] = top[y * W1 + xx + 1] + s; } }
  const r = Math.max(8, Math.round(Math.min(w, h) / 28));
  for (let y = 0; y < h; y++) { const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
    for (let xx = 0; xx < w; xx++) { const x0 = Math.max(0, xx - r), x1 = Math.min(w, xx + r + 1), ort = (top[y1 * W1 + x1] - top[y0 * W1 + x1] - top[y1 * W1 + x0] + top[y0 * W1 + x0]) / ((x1 - x0) * (y1 - y0));
      const v = g[y * w + xx], i = (y * w + xx) * 4, alt = ort * .74, ust = ort * .9;
      const s = (v < 64 && ort < 100) || v <= alt ? 0 : v >= ust ? 255 : (v - alt) * 255 / (ust - alt);
      d[i] = d[i + 1] = d[i + 2] = s; } }
  x.putImageData(im, 0, 0);
  return o;
}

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

/**
 * Otomatik görünüm: sayfada renkli alan (fotoğraf, logo, renkli çizim) çoksa "canli", yoksa "belge".
 * Renk ölçüsü: kanalların en büyüğü ile en küçüğü arasındaki fark; neredeyse beyaz pikseller sayılmaz.
 */
function otoFiltre(c) {
  const k = Math.min(1, 300 / Math.max(c.width, c.height)), t = tuval(c.width * k, c.height * k), x = t.getContext("2d");
  x.drawImage(c, 0, 0, t.width, t.height);
  const d = x.getImageData(0, 0, t.width, t.height).data; let renkli = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]);
    if (mn > 215) continue; n++; if (mx - mn > 55) renkli++; }
  return renkli > d.length / 4 * .06 ? "canli" : "belge";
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

/**
 * Açık kitabın cilt yeri (sütun): ortanın yakınındaki (%40–%60) en koyu dikey şerit — kitabın ortası gölgelidir.
 * Belirgin bir gölge yoksa tam orta.
 */
function ciltYeri(c) {
  const k = Math.min(1, 400 / Math.max(c.width, c.height)), w = Math.max(8, Math.round(c.width * k)), h = Math.max(8, Math.round(c.height * k));
  const t = tuval(w, h), x = t.getContext("2d"); x.drawImage(c, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, sut = new Float32Array(w);
  for (let xx = 0; xx < w; xx++) { let s = 0; for (let y = 0; y < h; y++) { const i = (y * w + xx) * 4; s += d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114; } sut[xx] = s / h; }
  const a = Math.floor(w * .4), z = Math.ceil(w * .6), duz = xx => (sut[Math.max(0, xx - 1)] + sut[xx] + sut[Math.min(w - 1, xx + 1)]) / 3; let en = Math.round(w / 2), ev = 1e9;
  for (let xx = a; xx <= z; xx++) if (duz(xx) < ev) { ev = duz(xx); en = xx; }
  const bant = Array.from(sut.slice(a, z + 1)).sort((p, q) => p - q), orta = bant[Math.floor(bant.length / 2)];
  return ev < orta * .9 ? Math.round(en / k) : Math.round(c.width / 2);
}
/** Kitap gibi iki sayfalık görüntüyü cilt yerinden (bulunamazsa ortadan) ikiye böler: [sol, sağ]. */
function ikiyeBol(c) {
  const y = ciltYeri(c);
  return [[0, y], [y, c.width - y]].map(([x0, w]) => { const t = tuval(w, c.height); t.getContext("2d").drawImage(c, x0, 0, w, c.height, 0, 0, w, c.height); return t; });
}

/** İmzaları sayfaya basar. imzalar: [{x, y, g}] sayfaya göre oran (sol-üst köşe, genişlik). */
async function imzaBas(c, imzalar, imzaUrl) {
  if (!imzalar || !imzalar.length) return c;
  const o = tuval(c.width, c.height), x = o.getContext("2d"), yuklu = new Map();
  x.drawImage(c, 0, 0);
  for (const z of imzalar) {                     // z.u: eklenen yazının resmi; yoksa kayıtlı imza
    const u = z.u || imzaUrl; if (!u) continue;
    if (!yuklu.has(u)) yuklu.set(u, await resimYukle(u));
    const im = yuklu.get(u), w = z.g * c.width, h = w * im.height / im.width; x.drawImage(im, z.x * c.width, z.y * c.height, w, h);
  }
  return o;
}

/** Sayfaya basılacak yazının saydam resmi (kaşe gibi çerçeveli olabilir). */
function yaziResmi(t, renk, cerceve) {
  const f = "700 72px system-ui, sans-serif", o = tuval(10, 10), x = o.getContext("2d"); x.font = f;
  const w = Math.ceil(x.measureText(t).width), p = cerceve ? 34 : 10, h = 96;
  const c = tuval(w + 2 * p, h + (cerceve ? 40 : 8)), k = c.getContext("2d");
  k.font = f; k.fillStyle = k.strokeStyle = renk; k.textBaseline = "middle"; k.textAlign = "center";
  if (cerceve) { k.lineWidth = 7; k.globalAlpha = .92; const r = 18, W = c.width - 8, H = c.height - 8; k.beginPath(); k.roundRect ? k.roundRect(4, 4, W, H, r) : k.rect(4, 4, W, H); k.stroke(); }
  k.fillText(t, c.width / 2, c.height / 2 + 3);
  return c.toDataURL("image/png");
}

/** Netlik ölçüsü: küçültülmüş gri görüntüde Laplace değişkenliği. Bulanık fotoğrafta düşük çıkar. */
function keskinlik(c) {
  const k = Math.min(1, 640 / Math.max(c.width, c.height)), w = Math.max(8, Math.round(c.width * k)), h = Math.max(8, Math.round(c.height * k));
  const t = tuval(w, h), x = t.getContext("2d"); x.drawImage(c, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114;
  let s = 0, s2 = 0, n = 0;
  for (let y = 1; y < h - 1; y++) for (let xx = 1; xx < w - 1; xx++) { const i = y * w + xx, l = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]; s += l; s2 += l * l; n++; }
  const m = s / n; return s2 / n - m * m;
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
  if (tur === "oto") tur = otoFiltre(c);
  if (tur === "orijinal") return c;
  if (tur === "canli") return canli(c);
  if (tur === "net") return netYazi(c);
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
/** A4 kâğıda 2 (yan yana) ya da 4 (ikişerli) sayfa dizer; sayfalar hücreye oranı bozulmadan sığdırılır. alt: numara için boşluk bırak. */
function kagidaDiz(im, adet, alt) {
  const yatay = adet === 2, W = yatay ? 2404 : 1700, H = yatay ? 1700 : 2404, c = tuval(W, H), x = c.getContext("2d"), p = 44, sut = 2, sat = adet / 2, gh = H - (alt ? 60 : 0);
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = "high";
  im.forEach((r, i) => { const hw = (W - p * (sut + 1)) / sut, hh = (gh - p * (sat + 1)) / sat, w = r.naturalWidth || r.width, h = r.naturalHeight || r.height, k = Math.min(hw / w, hh / h);
    x.drawImage(r, p + (i % sut) * (hw + p) + (hw - w * k) / 2, p + Math.floor(i / sut) * (hh + p) + (hh - h * k) / 2, w * k, h * k); });
  return c;
}
/** Alt ortaya sayfa numarası; taranmış sayfada okunsun diye arkasına beyaz zemin konur. */
function sayfaNoBas(c, t, bosAlan) {
  const x = c.getContext("2d"), boy = Math.max(12, Math.round(Math.min(c.width, c.height) / 50)); x.save(); x.font = `600 ${boy}px Roboto, system-ui, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
  const w = x.measureText(t).width + boy * 1.4, h = boy * 1.8, y = c.height - boy * 1.5; if (!bosAlan) { x.fillStyle = "rgba(255,255,255,.88)"; x.fillRect((c.width - w) / 2, y - h / 2, w, h); }
  x.fillStyle = "#222"; x.fillText(t, c.width / 2, y); x.restore(); return c;
}
/** Yazıyı sayfanın tamamına çapraz, şaşırtmalı sıralarla basar. Hem açık hem koyu zeminde görünür (yarı saydam kırmızı + ince beyaz kenar). */
function filigranBas(c, metin) {
  const x = c.getContext("2d"), W = c.width, H = c.height, kisa = Math.min(W, H), aci = -Math.PI / 7, boy = Math.max(12, Math.round(kisa / 26));
  x.save(); x.font = `700 ${boy}px Roboto, system-ui, sans-serif`; x.textBaseline = "middle"; x.textAlign = "left"; x.lineJoin = "round";
  const en = x.measureText(metin).width + boy * 2.5, yari = Math.hypot(W, H) / 2, sira = boy * 4.2;
  x.translate(W / 2, H / 2); x.rotate(aci); x.lineWidth = Math.max(1, boy / 9); x.strokeStyle = "rgba(255,255,255,.35)"; x.fillStyle = "rgba(190,24,40,.34)";
  for (let y = -yari, n = 0; y <= yari; y += sira, n++) for (let k = -yari - en + (n % 2) * en / 2; k < yari; k += en) { x.strokeText(metin, k, y); x.fillText(metin, k, y); }
  x.restore(); return c;
}
function jpeg(c, enCok, kalite) {
  const k = Math.min(1, (enCok || 99999) / Math.max(c.width, c.height));
  if (k >= 1) return c.toDataURL("image/jpeg", kalite || .88);
  const t = tuval(c.width * k, c.height * k), x = t.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, t.width, t.height);
  return t.toDataURL("image/jpeg", kalite || .8);
}
