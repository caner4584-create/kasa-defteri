"use strict";
/* Tatlı Tarayıcı — Fiyat Hafızası. Fişten okunan ürün satırları (kullanıcı düzelttikten sonra) saklanır; aynı ürünün eski fiyatı gösterilir.
   Ev alışverişi içindir; stok, satış, maliyet yoktur. Kayıt D.fiyat içindedir (belgeler.json) ve telefondan çıkmaz:
   D.fiyat = {l: [{id: belge kimliği, yer, tarih "gg.aa.yyyy", u: [{ad, a: miktar, b: "kg" | "", t: ödenen, s: 1 (emin değil)}]}], es: {okunan ad: düzeltilmiş ad}} */

const FIYAT_EN_COK = 3000, FY_DUSUK = 60;
const fySayi = s => { const v = parseFloat(String(s).replace(/\s/g, "").replace(",", ".")); return Number.isFinite(v) ? v : NaN; };
/** Ürünün karşılaştırma hâli: harf ve birim yazılışı farkı ("1 LT", "1L", "1000 ml") aynı sayılır. */
function urunAnahtar(ad) {
  return aramaSade(ad).replace(/(\d)[.,](\d)/g, "$1.$2").replace(/(\d)\s*(?:lt|ltr|litre)(?![a-z])/g, "$1l").replace(/(\d)\s*(?:gr|gram)(?![a-z])/g, "$1g").replace(/(\d)\s+(l|g|kg|ml|cl)(?![a-z])/g, "$1$2")
    .replace(/(\d+)000(ml|g)(?![a-z])/g, (_, n, b) => n + (b === "ml" ? "l" : "kg")).replace(/[^a-z0-9.]+/g, " ").replace(/(^|\s)\.+|\.+(?=\s|$)/g, "$1").trim();
}
const ayniToplam = (x, y) => Math.abs(x - y) < .055;
const fyYakin = (x, y) => Math.abs(x - y) <= Math.max(.021, Math.abs(y) * .003);

/** Kelime konumlarından satırlar: yazı okuma, fişte adı ve tutarı ayrı sütun sanıp ayırabiliyor; aynı yükseklikteki kelimeler birleştirilir. */
function kutuSatirlari(m) {
  const l = [];
  for (const k of m.slice().sort((a, b) => (a[2] + a[4] / 2) - (b[2] + b[4] / 2))) {
    const y = k[2] + k[4] / 2; let s = null;
    for (let j = l.length - 1; j >= 0 && j >= l.length - 3; j--) if (Math.abs(l[j].y - y) < Math.min(l[j].h, k[4]) * .5) { s = l[j]; break; }
    if (s) { s.k.push(k); s.y = (s.y * (s.k.length - 1) + y) / s.k.length; } else l.push({y, h: Math.max(4, k[4]), k: [k]});
  }
  return l.map(s => s.k.sort((a, b) => a[1] - b[1]).map(k => k[0]).join(" "));
}

/** Satır sonundaki bozuk okunmuş tutar: "145/75", "189, 90", "2185 ,00", "233 72" → virgüllü. Dönen: [satır, düzeltildi mi]. */
function tutarOnar(s) {
  const m = /^(.*?(?:^|[^\d.,]))((?:\d{1,3}(?:\.\d{3})+)|\d{1,5})(\s?[.,\/]\s?|\s)(\d{2})(\s*(?:tl|₺)?\s*)$/i.exec(s); if (!m || /^[.,]$/.test(m[3]) || (m[3] === " " && m[2].length < 2)) return [s, 0];
  return [m[1] + m[2] + "," + m[4] + m[5], /[.,]/.test(m[3]) ? 0 : 1];
}
/** İki tutar arasında tek okuma hatası mı var: bir rakam farklı ya da başta fazladan bir rakam ("*" işareti rakam okunur). */
function rakamYakin(x, y) {
  const a = String(Math.round(x * 100)).padStart(3, "0"), b = String(Math.round(y * 100)).padStart(3, "0"); if (a.length === b.length + 1) return a.slice(1) === b;
  const u = Math.max(a.length, b.length), p = a.padStart(u, "0"), q = b.padStart(u, "0"); let n = 0; for (let i = 0; i < u; i++) if (p[i] !== q[i]) n++; return n <= 1;
}
/**
 * Fiş satırlarından ürünler. dusuk: yazı okumanın emin olmadığı kelimeler (Set). toplam: fişin toplamı (varsa).
 * "TOPLAM"dan sonrası okunmaz. "2 AD X 12,50" satırı, tutarı tutan üründe miktar olur (fişe göre üstünde ya da altındadır).
 */
function fisSatirlari(satirlar, dusuk, toplam) {
  const u = []; let ad = "", bek = null;
  const SON = /^[^a-z0-9]*(?:ara\s*|genel\s*|kdv\s*)?t[o0]p(?:lam|kdv)|odenecek|^[^a-z]*tutar\s*toplam/, IND = /[i1l]nd[i1l]r[i1l]m|iskonto|kampanya|promosyon/, IPT = /(^|\s)iptal(\s|$)/;
  const ATLA = /(^|[^a-z])(kdv|nakit|kredi|banka|kart[i1]?|visa|mastercard|troy|para\s*ustu|tarih|saat|fis\s*no|belge\s*no|vergi|v\.?d\.?|mersis|tel|telefon|adres|kasiyer|kasa|eku|z\s*no|musteri|puan|provizyon|onay\s*kodu|matrah|tutar[i1]?|bakiye)([^a-z]|$)/;
  const MIK = /(^|[^\d.,])(\d{1,3}(?:[.,]\d{1,3})?)\s*(adet|ad|kg|pkt|pk|lt)?\.?\s*(?:[x×]|\*(?=\s))\s*(\d{1,3}(?:\.\d{3})+,\d{2}|\d{1,6}(?:[.,]\d{1,3})?)(?![\d])/;
  const mikKoy = (o, q) => { o.a = q.a; o.b = q.b; delete o.mk; };
  const bekBitir = () => { if (bek && bek.once) mikKoy(bek.once, bek); bek = null; };
  for (const ham of satirlar) {
    const [s, onarildi] = tutarOnar(String(ham).trim()), k = aramaSade(s); if (!s) continue;
    if (SON.test(k)) { if (u.length) break; ad = ""; continue; }
    const tl = [...yuzdesiz(s).matchAll(TUTAR_SIKI)], t = tl.length ? tutarSayi(tl[tl.length - 1][0]) : NaN;
    if (IND.test(k)) { const o = u[u.length - 1]; if (o && Number.isFinite(t) && t > 0 && t < o.t) { o.t = kurusla(o.t - t); o.ind = 1; } ad = ""; continue; }
    if (IPT.test(k)) { for (let j = u.length - 1; j >= 0; j--) if (fyYakin(u[j].t, t)) { u.splice(j, 1); break; } ad = ""; continue; }
    if (ATLA.test(k)) { ad = ""; continue; }
    const q = MIK.exec(k), m = q && {a: fySayi(q[2]), b: q[3] === "kg" ? "kg" : "", bf: /[.,]\d{3}$/.test(q[4]) ? fySayi(q[4]) : tutarSayi(q[4])};
    if (m) m.top = kurusla(m.a * m.bf);
    const harfsiz = q && (k.slice(0, q.index) + " " + k.slice(q.index + q[0].length)).replace(/\b(tl|adet|ad|kg)\b/g, "").replace(/[^a-z]/g, "").length < 2;
    if (m && harfsiz && m.a > 0 && m.bf > 0) {                     // yalnız miktar satırı
      const kuyruk = tutarSayi((k.slice(q.index + q[0].length).match(TUTAR_SIKI) || [""]).pop());
      if (ad && Number.isFinite(kuyruk) && kuyruk > 0) { bekBitir(); const tam = fyYakin(m.top, kuyruk), y = tam || rakamYakin(kuyruk, m.top);
        u.push({ad: urunAdi(ad), a: y ? m.a : 1, b: y ? m.b : "", t: tam || !y ? kuyruk : m.top, ham: ad, s: 0, ts: tam ? 0 : 1, kesin: 1}); ad = ""; continue; }
      bekBitir(); const o = u[u.length - 1]; bek = Object.assign(m, {once: o && o.a === 1 && fyYakin(o.t, m.top) ? o : null}); ad = ""; continue;
    }
    if (!Number.isFinite(t) || t <= 0) { ad = k.replace(/[^a-z]/g, "").length >= 3 && !/[:]/.test(s) ? s : ""; continue; }
    const yer = s.lastIndexOf(tl[tl.length - 1][0]), son = s.slice(yer + tl[tl.length - 1][0].length).replace(/tl|₺/gi, "");
    if (son.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü0-9]/g, "").length > 2) { ad = ""; continue; }                    // tutar satırın sonunda değil
    let isim = urunAdi(s.slice(0, yer)), o = {ad: isim, a: 1, b: "", t, ham: s.slice(0, yer), tham: s.slice(yer), ts: onarildi, yildiz: /[*#x×]\s*$/i.test(s.slice(0, yer))};
    if (m && m.a !== 1 && fyYakin(m.top, t)) { mikKoy(o, m); o.ad = urunAdi(s.slice(0, yer).replace(/\s*\d{1,3}(?:[.,]\d{1,3})?\s*(?:adet|ad|kg|pkt|pk|lt)?\.?\s*[xX*×]\s*[\d.,]+\s*[*#]?\s*$/i, "")); }
    if (o.ad.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, "").length < 2) { if (!ad) continue; o.ad = urunAdi(ad); o.ham = ad; }
    if (bek) { if (fyYakin(bek.top, t)) { mikKoy(o, bek); o.kesin = 1; bek = null; } else if (!bek.once && rakamYakin(t, bek.top)) { mikKoy(o, bek); o.t = bek.top; o.ts = o.kesin = 1; bek = null; } else { if (!bek.once) o.ts = 1; bekBitir(); } }
    ad = ""; u.push(o);
  }
  bekBitir();
  // Fişlerin çoğunda tutarın önünde "*" vardır; bazı satırda rakam (çoğu kez 2) okunur: "*22,50" → "222,50". Baştaki rakam atılınca toplam tutuyorsa düzeltilir.
  const say = l => l.reduce((n, o) => n + o.t, 0), basi = t => { const c = String(Math.round(t * 100)); return c.length > 3 ? +c.slice(1) / 100 : 0; };
  if (Number.isFinite(toplam) && !ayniToplam(say(u), toplam)) {
    const l = u.filter(o => !o.yildiz && !o.kesin && basi(o.t) > 0).slice(0, 10); let bul = null;
    for (let m = 1; m < 1 << l.length && !bul; m++) { let n = say(u); for (let j = 0; j < l.length; j++) if (m >> j & 1) n += basi(l[j].t) - l[j].t; if (ayniToplam(n, toplam)) bul = m; }
    if (bul) for (let j = 0; j < l.length; j++) if (bul >> j & 1) l[j].t = basi(l[j].t);
  }
  const tuttu = u.length > 1 && Number.isFinite(toplam) && ayniToplam(say(u), toplam), yildizli = u.filter(o => o.yildiz).length > u.length / 2;
  const emin = x => !dusuk || !String(x).split(/\s+/).some(w => dusuk.has(w) && /[A-Za-zÇĞİÖŞÜçğıöşü0-9]/.test(w) && !/%/.test(w));
  for (const o of u) {
    const h = o.ad.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, "").length, adKotu = h < 2 || h / Math.max(1, o.ad.replace(/[\s\d.,%]/g, "").length) < .6 || /[^\wÇĞİÖŞÜçğıöşüâîû\s.,%&'()\/+*-]/.test(o.ad) || !emin(o.ham || "");
    // toplam tutuyorsa tutarlar doğrudur; yalnız adı şüpheli olan işaretli kalır
    const tutarKotu = !tuttu && (o.ts || !emin(o.tham || "") || (yildizli && !o.yildiz && !o.kesin) || (Number.isFinite(toplam) && o.t > toplam + .01));
    if (adKotu || tutarKotu) o.s = 1; else delete o.s; for (const x of ["ham", "tham", "ts", "yildiz", "kesin"]) delete o[x];
  }
  return u;
}
const kurusla = v => Math.round(v * 100) / 100;
/** Satır başındaki barkod/kod, sondaki KDV oranı ve işaretler atılır. */
function urunAdi(s) {
  let y = String(s).replace(/^\s*[*#.\-–—|]*\s*\d{5,14}\s+/, " ").trim(), o;
  do { o = y; y = y.replace(/[\s*#|:;=_~“”"‘’`´.,-]+$/, "").replace(/\s+(?:%\s?\d{1,2}|\d{1,2}\s?%|yo\s?\d{1,2}|96\d{1,2}|tl|₺)$/i, ""); } while (y !== o);
  return y.replace(/^[\s*#|:;=_~“”"‘’`´.,-]+/, "").replace(/\s{2,}/g, " ").slice(0, 60);
}

const _fyOkunan = new WeakMap();
/** Belgedeki ürün satırları: okunan yazıdan ve kelime konumlarından ayrı ayrı çıkarılır; toplamı tutan (yoksa daha çok emin satırı olan) alınır. */
function belgeUrunleri(b) {
  const iz = b.sayfalar.map(s => (s.og || 0) + ":" + (s.metin || "").length + ":" + (s.m ? s.m.length : 0)).join("|") + "/" + (b.bilgi && b.bilgi.toplam), v = _fyOkunan.get(b);
  if (v && v.iz === iz) return v.u;
  const top = b.bilgi && typeof b.bilgi.toplam === "number" ? b.bilgi.toplam : NaN, dusuk = new Set(), yazi = [], kutu = [];
  for (const s of b.sayfalar) { const l = (s.metin || "").split("\n"); yazi.push(...l); kutu.push(...(s.m && s.m.length ? kutuSatirlari(s.m) : l)); for (const k of s.m || []) if (k.length > 5 && k[5] < FY_DUSUK) dusuk.add(k[0]); }
  const puan = u => (u.length && ayniToplam(u.reduce((t, o) => t + o.t, 0), top) ? 1000 : 0) + u.reduce((t, o) => t + (o.s ? .4 : 1), 0);
  const x = fisSatirlari(yazi, dusuk, top), y = fisSatirlari(kutu, dusuk, top), u = puan(y) > puan(x) ? y : x;
  _fyOkunan.set(b, {iz, u}); return u;
}
const fiyatListe = () => D.fiyat && D.fiyat.l || [];

/** Bozuk kayıt açılışı durdurmasın. */
function fiyatDuzelt(f) {
  if (!f || typeof f !== "object" || Array.isArray(f)) return null;
  const g = new Set(), l = (Array.isArray(f.l) ? f.l : []).filter(x => x && typeof x === "object" && KIMLIK_KALIP.test(String(x.id)) && !g.has(String(x.id)) && g.add(String(x.id)) && Number.isFinite(tarihSayi(x.tarih)))
    .map(x => ({id: String(x.id), yer: String(x.yer || "").slice(0, 60), tarih: x.tarih, u: (Array.isArray(x.u) ? x.u : []).filter(o => o && typeof o.ad === "string" && o.ad.trim() && +o.t > 0 && Number.isFinite(+o.t)).slice(0, 300)
      .map(o => { const y = {ad: o.ad.slice(0, 60), a: +o.a > 0 && Number.isFinite(+o.a) ? +o.a : 1, b: o.b === "kg" ? "kg" : "", t: +o.t}; if (o.s) y.s = 1; return y; })})).filter(x => x.u.length).slice(-FIYAT_EN_COK);
  const es = {}; if (f.es && typeof f.es === "object" && !Array.isArray(f.es)) for (const [k, v] of Object.entries(f.es).slice(-2000)) if (typeof v === "string" && v.trim()) es[k] = v.slice(0, 60);
  return l.length || Object.keys(es).length ? {l, es} : null;
}
/** Yedekten: burada olmayan fişler eklenir. */
function fiyatBirlestir(f) {
  const y = fiyatDuzelt(f); if (!y) return;
  if (!D.fiyat) D.fiyat = {l: [], es: {}}; const v = new Set(D.fiyat.l.map(x => x.id));
  D.fiyat.l.push(...y.l.filter(x => !v.has(x.id))); D.fiyat.es = Object.assign({}, y.es, D.fiyat.es);
}

/** Bütün ürünler: anahtar → {k, ad, l: [{z, tarih, yer, bf, b, a, s, id}]} (eskiden yeniye). haric: bu fiş sayılmaz. */
function urunler(haric) {
  const m = new Map();
  for (const f of fiyatListe()) { if (f.id === haric) continue; const z = tarihSayi(f.tarih);
    for (const o of f.u) { const k = urunAnahtar(o.ad); if (!k) continue; let x = m.get(k); if (!x) m.set(k, x = {k, ad: o.ad, l: []}); x.l.push({z, tarih: f.tarih, yer: f.yer, bf: o.t / o.a, b: o.b, a: o.a, s: o.s, id: f.id}); } }
  for (const x of m.values()) x.l.sort((a, b) => a.z - b.z);
  return m;
}
/** Yazı okuma bir harfi yanlış okumuşsa aynı ürünü bulur: rakamlar aynı, en çok bir harf farklı, ad yeterince uzun. */
function birFark(a, b) {
  if (Math.abs(a.length - b.length) > 1 || a.replace(/[^\d.]/g, "") !== b.replace(/[^\d.]/g, "")) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.length === b.length ? a.slice(i + 1) === b.slice(i + 1) : a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
function urunBul(m, ad) {
  const k = urunAnahtar(ad); if (!k) return null; if (m.has(k)) return m.get(k); if (k.replace(/[^a-z]/g, "").length < 6) return null;
  for (const x of m.values()) if (birFark(k, x.k)) return x; return null;
}
/** Ürünün verilen tarihten önceki (aynı birimli, emin olunan) son fiyatı. */
const oncekiFiyat = (x, b, z) => x ? x.l.filter(o => !o.s && o.b === b && o.z <= z).pop() || null : null;
const fyBirim = b => b ? " / kg" : "";
function fyDegisim(once, simdi) { const y = Math.round((simdi / once - 1) * 100); return y === 0 ? "aynı" : (y > 0 ? "+%" : "−%") + Math.abs(y); }

// ------------------------------------------------------------------ ekranlar
/** Belge ekranındaki satır. Yalnız fiş/fatura olduğu anlaşılan ve içinde en az iki ürün satırı bulunan belgede çıkar. */
function fiyatKarti(b) {
  const f = fiyatListe().find(x => x.id === b.id);
  if (f) return `<div class="cuzdan"><span>Fiyat Hafızası'nda <b>${f.u.length} ürün</b></span><button data-a="fiyatac">Aç</button></div>`;
  if (!b.bilgi || b.bilgi.fyYok) return ""; const l = belgeUrunleri(b), n = l.length;
  return n < 2 || l.filter(o => !o.s).length < n / 2 && !ayniToplam(l.reduce((t, o) => t + o.t, 0), b.bilgi.toplam) ? "" : `<div class="cuzdan"><span>Fişte <b>${n} ürün satırı</b> bulundu</span><button data-a="fiyatac">Fiyatları sakla</button></div>`;
}
function fiyatAc(b) {
  if (!T.fy || T.fy.id !== b.id) {
    const f = fiyatListe().find(x => x.id === b.id), x = b.bilgi || {}, m = urunler(b.id), es = D.fiyat && D.fiyat.es || {}, bugun = new Date().toLocaleDateString("tr-TR", {day: "2-digit", month: "2-digit", year: "numeric"});
    T.fy = f ? {id: b.id, yer: f.yer, tarih: f.tarih, u: f.u.map(o => Object.assign({}, o)), kayitli: 1}
      : {id: b.id, yer: x.firma || "", tarih: x.tarih || bugun, tahmin: !x.tarih, u: belgeUrunleri(b).map(o => { const y = Object.assign({}, o, {ham: o.ad}), d = es[urunAnahtar(o.ad)], v = urunBul(m, d || o.ad); if (d || v) y.ad = d || v.ad;
          const once = oncekiFiyat(v, y.b, Infinity); if (once && (y.t / y.a > once.bf * 3 || y.t / y.a < once.bf / 3)) y.s = 1; return y; })};
  }
  fiyatSayfasi();
}
const fySayiYaz = v => v.toLocaleString("tr-TR", {maximumFractionDigits: 3}), fyTutarYaz = v => v ? v.toLocaleString("tr-TR", {minimumFractionDigits: 2, maximumFractionDigits: 2}) : "";
/** Formdaki yazılanları taslağa alır; elle değişen satır artık "emin değil" sayılmaz. */
function fyOku() {
  const y = T.fy; if (!y || !$("#fy_yer")) return; y.yer = $("#fy_yer").value.trim().slice(0, 60); y.tarih = $("#fy_tarih").value.trim();
  document.querySelectorAll(".fysatir").forEach(d => { const o = y.u[+d.dataset.j]; if (!o) return; const ad = d.querySelector(".fy_ad").value.trim().slice(0, 60), a = fySayi(d.querySelector(".fy_a").value), t = tutarSayi(d.querySelector(".fy_t").value), b = d.querySelector(".fy_b").value;
    const ya = a > 0 ? a : 1, yt = t > 0 ? t : 0; if (ad !== o.ad || Math.abs(ya - o.a) > .0005 || Math.abs(yt - o.t) > .004 || b !== o.b) delete o.s; o.ad = ad; o.a = ya; o.t = yt; o.b = b; });
}
function fyIpucu(o, m, z) {
  if (!(o.t > 0)) return ""; const once = oncekiFiyat(urunBul(m, o.ad), o.b, z), bf = o.t / o.a, tane = o.a !== 1 ? `<small>${o.b ? "Kilosu" : "Tanesi"} ${paraYaz(bf)}</small>` : ""; if (!once) return tane;
  return tane + `<small class="${bf > once.bf * 1.005 ? "arti" : bf < once.bf * .995 ? "eksi" : ""}">Önceki ${paraYaz(once.bf)}${fyBirim(o.b)} · ${e(once.tarih)}${once.yer ? " · " + e(once.yer) : ""} · ${fyDegisim(once.bf, bf)}</small>`;
}
function fyToplamYazi() {
  const y = T.fy, b = belge(y.id), top = b && b.bilgi && typeof b.bilgi.toplam === "number" ? b.bilgi.toplam : null, t = kurusla(y.u.reduce((n, o) => n + (o.t || 0), 0));
  return top == null ? `Satırların toplamı <b>${paraYaz(t)}</b>` : ayniToplam(t, top) ? `Satırların toplamı fişin toplamıyla aynı: <b>${paraYaz(t)}</b>` : `<b class="kotu">Satırların toplamı ${paraYaz(t)}, fişte ${paraYaz(top)}.</b> Eksik ya da yanlış satır olabilir.`;
}
function fiyatSayfasi() {
  const y = T.fy, m = urunler(y.id), zz = tarihSayi(tarihDuzelt(y.tarih)), z = Number.isFinite(zz) ? zz : Infinity, n = y.u.filter(o => o.s).length;
  sayfaAc(`<h3>Fişteki ürünler</h3><div class="bilgi" style="margin-top:0"><b>Yanlış okunmuş olabilir.</b> Fişle karşılaştır, yanlışı düzelt.${n ? ` <b>${n} satırdan emin değilim</b>; onlar “?” ile işaretli.` : ""}</div>
    <div class="ikili"><div><label>Alındığı yer</label><input type="text" id="fy_yer" maxlength="60" value="${e(y.yer)}"></div><div><label>Tarih</label><input type="text" id="fy_tarih" inputmode="numeric" placeholder="gg.aa.yyyy" value="${e(y.tarih)}"></div></div>
    ${y.tahmin ? `<div class="not">Fişin tarihi okunamadı; bugünün tarihi yazıldı, düzelt.</div>` : ""}
    <div class="fyliste">${y.u.map((o, j) => `<div class="fysatir ${o.s ? "suphe" : ""}" data-j="${j}"><div class="fyust"><input type="text" class="fy_ad" maxlength="60" aria-label="Ürün" placeholder="Ürün" value="${e(o.ad)}">${o.s ? `<button class="fysoru" data-a="fytamam" data-j="${j}" title="Doğru, işareti kaldır">? Doğru</button>` : ""}<button class="simge" data-a="fysil" data-j="${j}" title="Satırı sil">${svg("sil")}</button></div>
      <div class="fyalt"><input type="text" class="fy_a" inputmode="decimal" aria-label="Miktar" value="${fySayiYaz(o.a)}"><select class="fy_b" aria-label="Birim"><option value="">adet</option><option value="kg" ${o.b === "kg" ? "selected" : ""}>kg</option></select><input type="text" class="fy_t" inputmode="decimal" aria-label="Ödenen" placeholder="Ödenen" value="${fyTutarYaz(o.t)}"><span>₺</span></div>${fyIpucu(o, m, z)}</div>`).join("") || `<div class="not">Ürün satırı bulunamadı. Elle ekleyebilirsin.</div>`}</div>
    <button class="dugme kucuk" data-a="fyekle">${svg("arti")}Satır ekle</button><div class="not" id="fy_top">${fyToplamYazi()}</div>
    <div class="dugmeler">${y.kayitli ? `<button class="dugme" data-a="fyunut">Unut</button>` : `<button class="dugme" data-a="fygerek">Gerek yok</button>`}<button class="dugme ana" data-a="fykaydet" style="flex:1">Kaydet</button></div>
    <div class="not">Fiyatlar yalnız bu telefonda durur. Belgeyi silsen de fiyat kaydı kalır; “Unut” ile silinir.</div>`);
}
function fyYenile() { const s = $("#sayfa"), y = s.scrollTop; fiyatSayfasi(); s.scrollTop = y; }
function fiyatKaydet() {
  fyOku(); const y = T.fy, t = tarihDuzelt(y.tarih); if (!t || !gercekGun(...t.split(".").map(Number))) return tost("Tarihi gg.aa.yyyy olarak yaz.");
  const u = y.u.filter(o => o.ad || o.t); if (!u.length) return tost("Kaydedilecek ürün yok."); if (u.some(o => !o.ad || !(o.t > 0))) return tost("Adı ya da tutarı boş satır var; doldur ya da sil.");
  if (!D.fiyat) D.fiyat = {l: [], es: {}};
  const top = l => kurusla(l.reduce((n, o) => n + o.t, 0)), es = fiyatListe().find(x => x.id !== y.id && x.tarih === t && x.u.length === u.length && ayniToplam(top(x.u), top(u)));
  if (es && !confirm("Aynı günün aynı tutarda bir fişi zaten kayıtlı. Yine de eklensin mi? (İki kez saklanırsa fiyat iki kez görünür.)")) return;
  for (const o of u) if (o.ham && urunAnahtar(o.ham) !== urunAnahtar(o.ad) && urunAnahtar(o.ham)) D.fiyat.es[urunAnahtar(o.ham)] = o.ad;       // düzeltme bir dahaki fişte kendiliğinden uygulanır
  const k = {id: y.id, yer: y.yer, tarih: t, u: u.map(o => { const r = {ad: o.ad, a: o.a, b: o.b, t: o.t}; if (o.s) r.s = 1; return r; })};
  D.fiyat.l = D.fiyat.l.filter(x => x.id !== y.id).concat([k]).slice(-FIYAT_EN_COK); T.fy = null; simdiKaydet(); sayfaKapat(); ciz(); tost(k.u.length + " ürünün fiyatı saklandı.");
}

/** Fiyat Hafızası: ürün arama. */
function fiyatHafizasi() {
  const n = fiyatListe().length;
  sayfaAc(`<h3>Fiyat Hafızası</h3>${n ? `<div class="ara-satir"><input class="ara" id="fyara" placeholder="Ürün ara: süt, ekmek…" value="${e(T.fyAra || "")}"></div><div id="fyl">${fyUrunListesi()}</div>
    <div class="not">${n} fişten. Fişten okunan ad ve fiyat yanlış olabilir; emin olunmayanlar “?” ile gösterilir ve karşılaştırmaya girmez.</div>`
    : `<div class="bilgi" style="margin-top:0">Market fişini tara, yazısı okununca belgede <b>Fiyatları sakla</b>'ya dokun. Aynı ürünü yeniden alınca eski fiyatı burada görürsün.</div><div class="not">Fiş görünüyor ama düğme çıkmıyorsa: belge › sağ üst menü › Ürün fiyatları.</div>`}`);
}
function fyUrunListesi() {
  const ara = araKelime(T.fyAra || ""), l = [...urunler().values()].filter(x => { const t = aramaSade(x.ad); return ara.every(k => t.includes(k)); }).sort((a, b) => b.l[b.l.length - 1].z - a.l[a.l.length - 1].z || a.ad.localeCompare(b.ad, "tr"));
  return l.length ? `<div class="mtablo uzun">${l.slice(0, 100).map(x => { const s = x.l[x.l.length - 1], once = s.s ? null : oncekiFiyat({l: x.l.slice(0, -1)}, s.b, s.z);
    return `<div data-a="fyurun" data-k="${e(x.k)}"><span>${e(x.ad)}${s.s ? " ?" : ""}<small>${e(s.tarih)}${s.yer ? " · " + e(s.yer) : ""} ›</small></span><b>${paraYaz(s.bf)}${fyBirim(s.b)}${once ? `<small class="${s.bf > once.bf * 1.005 ? "arti" : s.bf < once.bf * .995 ? "eksi" : ""}">${fyDegisim(once.bf, s.bf)}</small>` : ""}</b></div>`; }).join("")}</div>${l.length > 100 ? `<div class="not">ve ${l.length - 100} ürün daha; aramayı daralt.</div>` : ""}`
    : `<div class="not">“${e(T.fyAra)}” için kayıt yok.</div>`;
}
function fiyatUrun(k) {
  const x = urunler().get(k); if (!x) return fiyatHafizasi(); T.fyUrun = k;
  const son = x.l[x.l.length - 1], l = x.l.filter(o => !o.s && o.b === son.b), ucuz = l.slice().sort((a, b) => a.bf - b.bf || b.z - a.z)[0], yil = l.filter(o => o.z < son.z - 330 * 864e5).pop(), en = Math.max(...l.map(o => o.bf), .01);
  sayfaAc(`<h3>${e(x.ad)}</h3>${l.length ? `<div class="oozet"><div><small>Son fiyat</small><b>${paraYaz(l[l.length - 1].bf)}${fyBirim(son.b)}</b></div><div><small>En ucuz</small><b>${paraYaz(ucuz.bf)}</b><small>${e(ucuz.yer || ucuz.tarih)}</small></div>${yil ? `<div><small>Yaklaşık bir yılda</small><b>${fyDegisim(yil.bf, l[l.length - 1].bf)}</b></div>` : ""}</div>` : ""}
    ${l.length > 2 ? `<div class="mgrafik fygrafik">${l.slice(-10).map(o => `<div title="${e(o.tarih)}"><i style="height:${Math.max(4, o.bf / en * 64)}px"></i><em>${e(o.tarih.slice(3, 5) + "." + o.tarih.slice(8))}</em></div>`).join("")}</div>` : ""}
    <div class="mtablo uzun">${x.l.slice().reverse().slice(0, 60).map(o => { const once = o.s ? null : oncekiFiyat({l: x.l.slice(0, x.l.indexOf(o))}, o.b, o.z);
      return `<div ${belge(o.id) ? `data-a="ac" data-id="${o.id}"` : ""}><span>${e(o.tarih)}${o.s ? " ?" : ""}<small>${e(o.yer || "Yer yazılmamış")}${belge(o.id) ? " · fişe git ›" : ""}</small></span><b>${paraYaz(o.bf)}${fyBirim(o.b)}${once ? `<small class="${o.bf > once.bf * 1.005 ? "arti" : o.bf < once.bf * .995 ? "eksi" : ""}">${fyDegisim(once.bf, o.bf)}</small>` : ""}</b></div>`; }).join("")}</div>
    ${x.l.some(o => o.s) ? `<div class="not">“?” : fişten okunurken emin olunamadı; karşılaştırmaya girmez. Fişe gidip düzeltebilirsin.</div>` : ""}
    <label>Ürünün adı</label><input type="text" id="fy_yeniad" maxlength="60" value="${e(x.ad)}"><div class="not">Başka bir ürünle aynı adı yazarsan ikisi birleşir.</div>
    <div class="dugmeler"><button class="dugme" data-a="fyliste">Bütün ürünler</button><button class="dugme ana" data-a="fyadla" style="flex:1">Adı kaydet</button></div>`);
}
const FIYAT_EYLEM = {
  fiyat: () => { T.fyAra = ""; fiyatHafizasi(); }, fyliste: () => fiyatHafizasi(), fyurun: d => fiyatUrun(d.k),
  fiyatac: () => fiyatAc(belge(S.belge)), fykaydet: () => fiyatKaydet(),
  fytamam: d => { fyOku(); delete T.fy.u[+d.j].s; fyYenile(); },
  fysil: d => { fyOku(); T.fy.u.splice(+d.j, 1); fyYenile(); },
  fyekle: () => { fyOku(); T.fy.u.push({ad: "", a: 1, b: "", t: 0}); fyYenile(); const l = document.querySelectorAll(".fy_ad"); l[l.length - 1].focus(); },
  fygerek: () => { const b = belge(T.fy.id); T.fy = null; if (b && b.bilgi) { b.bilgi.fyYok = 1; simdiKaydet(); } sayfaKapat(); ciz(); tost("Bu fiş için sorulmayacak. Belge menüsünden yine açabilirsin."); },
  fyunut: () => { const f = fiyatListe().find(x => x.id === T.fy.id); T.fy = null; D.fiyat.l = D.fiyat.l.filter(x => x !== f); simdiKaydet(); sayfaKapat(); ciz(); tost("Bu fişin fiyatları silindi.", () => { if (f && !fiyatListe().some(x => x.id === f.id)) { if (!D.fiyat) D.fiyat = {l: [], es: {}}; D.fiyat.l.push(f); simdiKaydet(); ciz(); } }); },
  fyadla: () => { const v = $("#fy_yeniad").value.trim(), k = T.fyUrun, y = urunAnahtar(v); if (!y) return tost("Bir ad yaz.");
    for (const f of fiyatListe()) for (const o of f.u) if (urunAnahtar(o.ad) === k) o.ad = v; if (y !== k) D.fiyat.es[k] = v; for (const a of Object.keys(D.fiyat.es)) if (urunAnahtar(D.fiyat.es[a]) === k) D.fiyat.es[a] = v; simdiKaydet(); fiyatUrun(y); tost("Kaydedildi."); },
};
document.addEventListener("input", ev => { if (ev.target.id === "fyara") { T.fyAra = ev.target.value; $("#fyl").innerHTML = fyUrunListesi(); } else if (ev.target.classList && ev.target.classList.contains("fy_t")) { fyOku(); $("#fy_top").innerHTML = fyToplamYazi(); } });
