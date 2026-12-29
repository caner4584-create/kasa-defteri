"use strict";
/* Arayüz 5: sık kullanılanlar ve son kullanılanlar, her hesapta tek satır yardım, yanlış yazılanı söyleme,
   indirim ve fatura hesapları, şeridi ve gün kapanışını resim olarak paylaşma, yarım kalan kapanış. */

// ---- her hesabın tek satırlık açıklaması ---------------------------------------------------------------------------------------
const HES_YARDIM = {
  satis: "Alış fiyatını ve istediğin kârı yaz; KDV dahil satış fiyatını bulur.",
  kar: "Alış ve satış fiyatını yaz; kaç lira ve yüzde kaç kazandığını gösterir.",
  kdv: "Tutarı yaz; içindeki KDV'yi ayırır ya da üstüne ekler.",
  iskonto: "Toptancının 10+5+3 iskontosunu ve 12+1 mal fazlasını tek fiyata çevirir.",
  koli: "Koli fiyatını ve içindeki adedi yaz; tanesinin maliyetini ve satışını bulur. Çuvaldan paket yaparken de işe yarar.",
  hangi: "Birimi seçersen 500 gram ile 1 kiloyu, 330 ml ile 1 litreyi de karşılaştırır. Seçmezsen hepsini aynı birimle yaz.",
  zam: "Eski ve yeni fiyatı yaz, yüzde kaç değiştiğini gör; ya da yüzdeyi yaz, yeni fiyatı gör.",
  pos: "Komisyon düşünce eline geçeni ya da eline tam geçmesi için karttan çekeceğin tutarı bulur.",
  ustu: "Alışveriş tutarını ve müşterinin verdiğini yaz; hangi paradan kaç tane geri vereceğini gösterir.",
  kasa: "Her paradan kaç tane olduğunu yaz; kasadaki toplamı ve yazar kasayla farkı bulur.",
  vade: "Veresiye ya da taksitli satışta vade farkını, aylık taksidi ve ödeme günlerini çıkarır.",
  fire: "Kasayla aldığın meyve sebzenin darası ve çürüğü düşünce kilosunun kaça geldiğini bulur.",
  basabas: "Aylık masraflarını yaz; dükkânın dönmesi için günde kaç liralık satış gerektiğini gösterir.",
  kampanya: "3 al 2 öde gibi kampanyada tanesinin kaça geldiğini ve kârının ne olduğunu gösterir.",
  tarti: "Kilo fiyatını yaz; istenen gramın tutarını ya da istenen paranın kaç gram ettiğini bulur.",
  yuzde: "Bir tutarın yüzdesini ya da bir tutarın ötekinin yüzde kaçı olduğunu bulur.",
  toptanci: "Fiyatların hepsi KDV dahil ya da hepsi hariç olsun. İskonto ve mal fazlası yoksa boş bırak.",
  ortalama: "Elindeki malı ve yeni aldığını yaz; hepsinin ortalama maliyetini bulur.",
  indirim: "Satış fiyatından indirim yaparsan yeni fiyatı, kalan kârını ve en çok ne kadar inebileceğini gösterir.",
  fatura: "Faturadaki kalemleri KDV oranıyla yaz; matrahı, KDV'yi ve genel toplamı bulur. Faturadaki toplamı da yazarsan tutup tutmadığını söyler."
};
Object.assign(HES_EK, { indirim: "iskonto ucuzluk kampanya zarar", fatura: "kdv matrah irsaliye toptanci kontrol toplam" });
const favMi = t => K.fav.includes(t);
/** Hesap sayfasının başlığı: geri, ad, yıldız, baştan; altında tek satır açıklama. */
const hust = (p, h) => `${ust(h.ad, yuv("hfav", favMi(p.t) ? "yildiz" : "yildizbos", favMi(p.t) ? "Sık kullandıklarımdan çıkar" : "Sık kullandıklarıma ekle", `aria-pressed="${favMi(p.t)}"`) + yuv("hsifir", "yenile", "Baştan"))}${HES_YARDIM[p.t] ? `<p class="not yrd">${kac(HES_YARDIM[p.t])}</p>` : ""}`;
/** Yıldızlılar önce (yıldızlanma sırasıyla), ötekiler her zamanki yerinde. */
const hesapSira = () => K.fav.filter(t => HESAP[t]).concat(Object.keys(HESAP).filter(t => !favMi(t)));
/** Yıldızlı olmayan, en son açılan dört hesap. */
const sonKullanilan = () => Object.keys(K.sonk).filter(t => HESAP[t] && !favMi(t)).sort((a, b) => K.sonk[b] - K.sonk[a]).slice(0, 4);
const hesapAcildi = t => { K.sonk[t] = Date.now(); kaydet(); };

// ---- yanlış yazılanı söyle: harf, iki virgül, eksi sayı sessizce yok sayılmasın -----------------------------------------------
const alanKisa = ad => String(ad || "").replace(/\s*\(.*$/, "").replace(/^ya da /, "").replace(/, (KDV dahil|boş kasa|indirimse −)$/, "");
/** Yazı sayı mı? Boşsa "", değilse açıklama. */
function sayiHata(m, ad, eksi) { m = String(m == null ? "" : m).trim(); if (!m) return ""; if (/,.*\./.test(m)) return `“${alanKisa(ad)}” karışık yazılmış. Binliği noktayla, kuruşu virgülle yaz: 1.250,50`; const n = sayiOku(m); if (n == null) return `“${alanKisa(ad)}” sayı olmalı. 12,50 gibi yaz.`; if (n < 0 && !eksi) return `“${alanKisa(ad)}” eksi olamaz.`; return ""; }
const SATIR_AD = { f: "fiyat", m: "miktar", n: "miktar", t: "tutar" };
function girdiHata(p) {
  const h = HESAP[p.t], v = p.v;
  for (const a of h.alan || []) if (a.tur === "sayi") { const x = sayiHata(v[a.k], a.ad, a.eksi); if (x) return x; }
  if (Array.isArray(v.u)) for (let i = 0; i < v.u.length; i++) for (const k in SATIR_AD) { const x = sayiHata(v.u[i][k], SATIR_AD[k], false); if (x) return (i + 1) + ". satır: " + x; }
  if (p.t === "kasa") { for (const q of PARALAR) { const m = String(v.n[q] == null ? "" : v.n[q]).trim(), n = sayiOku(m); if (m && (n == null || n < 0 || n % 1)) return paraAd(q) + " adedi tam sayı olmalı."; } return sayiHata(v.bas, "Sabah kasada") || sayiHata(v.z, "Yazar kasa nakit"); }
  for (const k in h.ekad || {}) { const x = sayiHata(v[k], h.ekad[k], false); if (x) return x; } if (p.t === "recete") return sayiHata(v.kar, "Kâr oranı", false);
  if (p.t === "toptanci") return sayiHata(v.adet, "Kaç tane alacaksın"); if (p.t === "liste") return sayiHata(v.kar, "Kâr oranı", true); if (p.t === "fatura") return sayiHata(v.top, "Faturada yazan toplam");
  return "";
}

// ---- yeni hesaplar ------------------------------------------------------------------------------------------------------------------
HESAP.indirim = { ad: "İndirim yaparsam", alt: "Yeni fiyat, kalan kâr, en çok kaç inerim", i: "makas", alan: [F("s", "Satış fiyatı, KDV dahil (₺)"), F("o", "İndirim (%)"), F("alis", "Alış fiyatı (₺, istersen)"), DAHIL("ad"), KDV], ilk: { ad: "1", kdv: "10" },
  hesapla(v) {
    const s = sayiOku(v.s), o = sayiOku(v.o), m = sayiOku(v.alis); if (!(s > 0) || o == null) return null; if (o >= 100) return { hata: "İndirim %100'den az olmalı" };
    const y = yv(s * (1 - o / 100)), l = [["İndirim tutarı", pr(s - y)]]; if (!(m > 0)) return { ad: "İndirimli fiyat", tutar: y, fiyat: y, sat: l };
    const net = m / (v.ad === "1" ? kdvK(v) : 1), k1 = s / kdvK(v) - net, k2 = y / kdvK(v) - net; l.push(["Tanede kârın, indirimden önce", pr(k1)], [k2 >= 0 ? "Tanede kârın, indirimden sonra" : "Tanede zararın", pr(Math.abs(k2))]);
    if (k1 > 0 && k2 > 0 && o > 0) l.push(["Aynı kazanç için kaç kat satmalı", sayi(k1 / k2, 2)]); if (k1 > 0) l.push(["Zarar etmeden en çok indirim", yz(Math.floor((1 - net * kdvK(v) / s) * 10000 + 1e-6) / 100)]);
    return { ad: k2 < 0 ? "İndirimli fiyat, zararına" : "İndirimli fiyat", tutar: y, fiyat: y, kotu: k2 < 0, sat: l };
  } };
/** Kalemler KDV oranına göre toplanır; KDV her oranın toplamı üstünden kuruşa yuvarlanır (faturadaki gibi). */
HESAP.fatura = { ad: "Fatura toplamı", alt: "Karışık KDV'li kalemlerin toplamı", i: "yuzde", ozel: "fatura", ilk: { ad: "0", u: [{}, {}, {}], top: "" },
  hesapla(v) {
    const g = {}; let n = 0; for (const u of v.u) { const t = sayiOku(u.t); if (!(t > 0)) continue; const o = Number(u.k) || 0; g[o] = (g[o] || 0) + t; n++; } if (!n) return null;
    let mat = 0, kdv = 0; const ara = [];
    for (const o of Object.keys(g).map(Number).sort((a, b) => a - b)) { const m = v.ad === "1" ? yv(g[o] / (1 + o / 100)) : yv(g[o]), k = v.ad === "1" ? yv(g[o] - m) : yv(m * o / 100); mat += m; kdv += k; ara.push(o ? ["KDV %" + sayi(o) + " · " + pr(m) + " üstünden", pr(k)] : ["KDV'siz kalemler", pr(m)]); }
    mat = yv(mat); kdv = yv(kdv); const top = yv(mat + kdv), ft = sayiOku(v.top), f = ft == null ? null : yv(ft - top), l = [["Kalem sayısı", sayi(n, 0)], ["Matrah, KDV hariç toplam", pr(mat)]].concat(ara, [["Toplam KDV", pr(kdv)]]);
    if (f != null) l.push([f === 0 ? "Faturayla fark" : f > 0 ? "Faturada fazla yazılmış" : "Faturada eksik yazılmış", f === 0 ? "Yok, tutuyor" : pr(Math.abs(f))]);
    return { ad: "Genel toplam, KDV dahil", tutar: top, kotu: !!f, sat: l };
  } };
const OZEL5 = {
  fatura: (p, h) => `${hust(p, h)}<div class="alan">${bolme("hbol", [["0", "Tutarlar KDV hariç"], ["1", "Tutarlar KDV dahil"]], p.v.ad).replace(/data-a="hbol"/g, 'data-a="hbol" data-k="ad"')}</div>${p.v.u.map((u, i) => { if (u.k == null) u.k = String(K.ayar.kdv); return `<div class="ury">${ug(i, "t", (i + 1) + ". kalem (₺)", "decimal", u.t)}<label class="alan kdvsec"><span>KDV</span><select id="u_${i}_k" data-d="urunk" data-i="${i}" data-k="k">${[["0", "Yok"]].concat(oranlar().map(o => [String(o), "%" + sayi(o)]), oranlar().map(String).concat("0").includes(u.k) ? [] : [[u.k, "%" + sayi(Number(u.k))]]).map(x => `<option value="${x[0]}" ${x[0] === u.k ? "selected" : ""}>${x[1]}</option>`).join("")}</select></label></div>`; }).join("")}${p.v.u.length < 20 ? '<button class="bag" data-a="urunek">Bir kalem daha</button>' : ""}<label class="alan"><span>Faturada yazan toplam (₺, istersen)</span><input id="h_top" data-g="hal" data-k="top" value="${kac(p.v.top || "")}" inputmode="decimal" autocomplete="off"></label><div id="t_snc">${sonucCiz(p)}</div>`
};

// ---- resim: sonuç, şerit ve gün kapanışı aynı kartla çizilir ------------------------------------------------------------------
/** {ust, ad, kucuk, buyuk, kotu, sat: [[sol, sağ]], dip} → 1080 piksel genişliğinde PNG veri adresi. */
function kartResim(o) {
  const G = 1080, K0 = 64, sat = o.sat, Y = 150 + (o.ad ? 76 : 0) + 250 + sat.length * 84 + (o.dip ? 60 : 0) + 120, c = document.createElement("canvas"), x = c.getContext("2d"); c.width = G; c.height = Y;
  const yaz = (m, sx, sy, boy, kalin, renk, hiza, en) => { let b = boy + 2; m = String(m); x.textAlign = hiza || "left"; x.fillStyle = renk; do { b -= 2; x.font = `${kalin} ${b}px Roboto, "Noto Sans", sans-serif`; } while (en && x.measureText(m).width > en && b > 22); while (en && m.length > 4 && x.measureText(m).width > en) m = m.slice(0, -2).trim() + "…"; x.fillText(m, sx, sy); return x.measureText(m).width; };
  x.fillStyle = "#0F3D2E"; x.fillRect(0, 0, G, Y); x.fillStyle = "#F4A72C"; x.fillRect(0, 0, G, 14); let y = 104;
  yaz(o.ust, K0, y, 40, 500, "#B7D2C6", "left", G - 2 * K0); if (o.ad) { y += 76; yaz(o.ad, K0, y, 56, 700, "#fff", "left", G - 2 * K0); }
  y += 96; yaz(o.kucuk, K0, y, 40, 400, "#CFE3DA", "left", G - 2 * K0); y += 136; yaz(o.buyuk, K0, y, 128, 700, o.kotu ? "#FFD07A" : "#fff", "left", G - 2 * K0); y += 50;
  for (const s of sat) { x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(K0, y, G - 2 * K0, 2); y += 58; const w = yaz(s[1], G - K0, y, 40, 700, "#fff", "right", 620); yaz(s[0], K0, y, 36, 400, "#CFE3DA", "left", G - 2 * K0 - w - 30); y += 26; }
  if (o.dip) yaz(o.dip, K0, y + 52, 32, 400, "#CFE3DA", "left", G - 2 * K0);
  yaz("Esnaf Hesap Makinesi · " + tarihYaz(Date.now(), true), K0, Y - 48, 30, 400, "#8FB3A4", "left", G - 2 * K0); return c.toDataURL("image/png");
}
const dosyaAdi = m => String(m).replace(/[^\wığüşöçİĞÜŞÖÇ -]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
/** Kartı çizip galeriye yazar ve paylaşma penceresini açar; olmazsa söyler. Uzantıyı köprü ekler. */
function resimPaylas(ad, o) { let u = ""; try { u = kartResim(o); } catch (x) {} if (!u || yerel("resim", dosyaAdi(ad), u, true) === false) { serit("Resim hazırlanamadı. Yazı olarak paylaş."); return false; } return true; }
const SERIT_RESIM_EN = 40;
const seritToplam = () => yv(K.serit.reduce((a, x) => a + x.s, 0), 6);
const seritMetni = () => K.serit.map(x => x.a + " = " + sayi(x.s, 6)).join("\n") + (K.serit.length > 1 ? "\nToplam = " + sayi(seritToplam(), 6) : "");
function seritKart() { const l = K.serit.slice(-SERIT_RESIM_EN), tek = K.serit.length === 1; return { ust: "Hesap makinesi", kucuk: tek ? K.serit[0].a : K.serit.length + " işlemin toplamı", buyuk: sayi(tek ? K.serit[0].s : seritToplam(), 6), sat: tek ? [] : l.map(x => [x.a, sayi(x.s, 6)]), dip: K.serit.length > l.length ? "Son " + l.length + " işlem gösterildi. Toplam hepsinindir." : "" }; }
function gunKart(x) { const h = gunHesap(x); return { ust: "Kasa kapanışı", ad: gunAd(x.g), kucuk: h.fark == null ? "Günün cirosu" : h.fark === 0 ? "Fark" : h.fark > 0 ? "Kasada fazla" : "Kasada eksik", buyuk: h.fark == null ? (h.ciro == null ? "–" : pr(h.ciro)) : h.fark === 0 ? "Kasa tuttu" : pr(Math.abs(h.fark)), kotu: h.fark < 0, sat: gunSatir(x).map(q => [q[0], pr(q[1])]), dip: x.not ? "Not: " + x.not : "" }; }

// ---- kapanış: yanlış yazılan tutar, yarım kalan gün ----------------------------------------------------------------------------
const kapanisHata = v => { for (const [k, ad] of DALAN) { const x = sayiHata(v[k], ad, false); if (x) return x; } return ""; };
const taslakYaz = v => { const y = kopyaV(v); delete y.tas; K.dtas = y; kaydet(); };

const EK5_EYLEM = {
  hesap: d => { if (!HESAP[d.v]) return; hesapAcildi(d.v); sayfaAc("hesap", yeniHesap(d.v)); },
  hfav: () => { const t = suan().t, e = favMi(t); K.fav = e ? K.fav.filter(x => x !== t) : K.fav.concat(t); kaydet(); ciz(); serit(e ? "Sık kullandıklarından çıkarıldı" : "Sık kullandıklarına eklendi. Hesaplar'da en üstte durur."); },
  sonsil: () => { const e = K.sonk; K.sonk = {}; kaydet(); ciz(); serit("Temizlendi", "Geri al", () => { K.sonk = e; kaydet(); ciz(); }); },
  spaylas: () => pencere("spay", `<h2>Şeridi paylaş</h2><p class="not">${K.serit.length} işlem${K.serit.length > 1 ? ", toplamı " + sayi(seritToplam(), 6) : ""}</p><button class="ana genis" data-a="spayyazi">${ik("paylas")}Yazı olarak paylaş</button>${yerelVar("resim") ? '<button class="iki genis" data-a="spayresim">Resim olarak paylaş</button>' : ""}<button class="iki genis" data-a="spaykopya">${ik("kopya")}Kopyala</button>`),
  spayyazi: () => { pencereKapat(); yerel("paylas", seritMetni()); }, spaykopya: () => { yerel("kopyala", seritMetni()); pencereKapat(); serit("Şerit kopyalandı"); },
  spayresim: () => { pencereKapat(); if (K.serit.length) resimPaylas("Hesap " + gunNo(Date.now()), seritKart()); },
  hresim: () => { const p = suan(); if (!p || !p.r || p.r.hata) return; resimPaylas(p.ad || HESAP[p.t].ad, { ust: HESAP[p.t].ad, ad: p.ad, kucuk: p.r.ad, buyuk: p.r.yazi || pr(p.r.tutar), kotu: p.r.kotu, sat: p.r.sat.slice(0, 16) }); },
  hkopya: () => { const p = suan(); if (!p || !p.r || p.r.hata) return; yerel("kopyala", p.r.yazi || sayi(yv(p.r.tutar), 2)); serit("Sonuç kopyalandı"); },
  dgresim: () => { const p = suan(), h = kapanisHata(p.v), x = kapanisOku(p.v); if (h) { serit(h); return; } if (DALAN.every(([k]) => x[k] == null)) { serit("Önce tutarları yaz"); return; } resimPaylas("Kasa " + x.g, gunKart(x)); },
  dtassil: () => { const p = suan(); K.dtas = null; kaydet(); p.v = gunV(p.v.g); ciz(); serit("Yazdıkların silindi"); },
  etdol: () => { if (!S.etf) S.etf = {}; S.etf.n = String(ETB[K.etb][4]); ciz(); serit(ETB[K.etb][0] + " boyda bir sayfa " + ETB[K.etb][4] + " etiket alır"); }
};
const EK5_DEGIS = { urunk: x => { suan().v.u[x.dataset.i][x.dataset.k] = x.value; sonucYaz(); } };
/** Saklanmış bir hesap değiştirilip kaydedilmeden çıkılırsa haber verir. */
function hesapKapandi() {
  const p = S.hson; S.hson = null; if (!p || !p.id || !p.deg || !p.r || p.r.hata) return; const x = K.kayit.find(q => q.id === p.id); if (!x || JSON.stringify(x.v) === JSON.stringify(p.v)) return;
  S.seritKal = false; serit(`“${x.ad}” değişti ama kaydedilmedi`, "Kaydet", () => { const i = K.kayit.findIndex(q => q.id === p.id); if (i < 0) return; K.kayit[i] = Object.assign({}, K.kayit[i], { v: kopyaV(p.v), z: Date.now() }); kaydet(); ciz(); serit("Kaydedildi"); });
}
/** Arayüz 5'in eklediği kayıt alanları bozuksa düzeltir. */
function esnafDuzelt5() {
  const nes = x => x && typeof x === "object" && !Array.isArray(x);
  K.fav = (Array.isArray(K.fav) ? K.fav : []).filter((t, i, l) => typeof t === "string" && HESAP[t] && l.indexOf(t) === i);
  const s = {}; if (nes(K.sonk)) for (const t in K.sonk) if (HESAP[t] && typeof K.sonk[t] === "number" && isFinite(K.sonk[t])) s[t] = K.sonk[t]; K.sonk = s;
  if (!(nes(K.dtas) && /^\d{4}-\d\d-\d\d$/.test(K.dtas.g))) K.dtas = null;
  for (const x of K.kayit.concat(K.gecmis)) if (x.t === "fatura") x.v.u = x.v.u.map(u => Object.assign({}, u, { k: u.k == null ? String(K.ayar.kdv) : String(u.k) }));
}
